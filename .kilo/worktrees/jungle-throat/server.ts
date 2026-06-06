import dotenv from "dotenv";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Replicate from "replicate";

// Load secrets from .env.local. Without this, HF_TOKEN / REPLICATE_API_TOKEN /
// GEMINI_API_KEY etc. are all undefined at runtime, silently forcing every agent
// onto its mock fallback and every image onto the flaky keyless Pollinations path.
dotenv.config({ path: ".env.local" });
import {
  AgentId,
  AGENTS,
  getAgent,
  runAgent,
  resolvePipelineContext,
  resolveTheme,
  wrapVisualPrompt,
  wrapArtworkPrompt,
  wrapOptimizedPrompt,
} from "./src/lib/agents/index.js";

/**
 * Minimal ComfyUI API workflow for FLUX.1-schnell GGUF.
 * Requires ComfyUI-GGUF custom node (github.com/city96/ComfyUI-GGUF).
 * Model files expected in ComfyUI/models/{unet,clip,vae}/.
 */
function buildFluxWorkflow(
  prompt: string,
  modelName: string,
  clipName2: string,
  width: number,
  height: number,
  seed: number,
  isCheckpoint: boolean
): Record<string, unknown> {
  if (isCheckpoint) {
    // Single checkpoint loader workflow (e.g. for all-in-one safetensors models)
    return {
      "1": { 
        class_type: "CheckpointLoaderSimple", 
        inputs: { ckpt_name: modelName } 
      },
      "4": { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["1", 1] } },
      "5": { class_type: "RandomNoise", inputs: { noise_seed: seed } },
      "6": { class_type: "BasicGuider", inputs: { model: ["1", 0], conditioning: ["4", 0] } },
      "7": { class_type: "KSamplerSelect", inputs: { sampler_name: "euler" } },
      "8": {
        class_type: "BasicScheduler",
        inputs: { scheduler: "simple", steps: 4, denoise: 1, model: ["1", 0] },
      },
      "9": {
        class_type: "SamplerCustomAdvanced",
        inputs: {
          noise: ["5", 0],
          guider: ["6", 0],
          sampler: ["7", 0],
          sigmas: ["8", 0],
          latent_image: ["10", 0],
        },
      },
      "10": {
        class_type: "EmptySD3LatentImage",
        inputs: { width, height, batch_size: 1 },
      },
      "11": { class_type: "VAEDecode", inputs: { samples: ["9", 0], vae: ["1", 2] } },
      "12": {
        class_type: "SaveImage",
        inputs: { filename_prefix: "synthmaster_api", images: ["11", 0] },
      },
    };
  }

  // Split UNET + CLIP + VAE workflow
  const isGGUF = modelName.endsWith(".gguf");
  return {
    "1": { 
      class_type: isGGUF ? "UnetLoaderGGUF" : "UNETLoader", 
      inputs: { 
        unet_name: modelName,
        ...(isGGUF ? {} : { weight_dtype: "default" })
      } 
    },
    "2": {
      class_type: "DualCLIPLoader",
      inputs: {
        clip_name1: "clip_l.safetensors",
        clip_name2: clipName2,
        type: "flux",
      },
    },
    "3": { class_type: "VAELoader", inputs: { vae_name: "ae.safetensors" } },
    "4": { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["2", 0] } },
    "5": { class_type: "RandomNoise", inputs: { noise_seed: seed } },
    "6": { class_type: "BasicGuider", inputs: { model: ["1", 0], conditioning: ["4", 0] } },
    "7": { class_type: "KSamplerSelect", inputs: { sampler_name: "euler" } },
    "8": {
      class_type: "BasicScheduler",
      inputs: { scheduler: "simple", steps: 4, denoise: 1, model: ["1", 0] },
    },
    "9": {
      class_type: "SamplerCustomAdvanced",
      inputs: {
        noise: ["5", 0],
        guider: ["6", 0],
        sampler: ["7", 0],
        sigmas: ["8", 0],
        latent_image: ["10", 0],
      },
    },
    "10": {
      class_type: "EmptySD3LatentImage",
      inputs: { width, height, batch_size: 1 },
    },
    "11": { class_type: "VAEDecode", inputs: { samples: ["9", 0], vae: ["3", 0] } },
    "12": {
      class_type: "SaveImage",
      inputs: { filename_prefix: "synthmaster_api", images: ["11", 0] },
    },
  };
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  // Middleware for JSON parsing
  app.use(express.json());

  // --- API ROUTES (AGENT PIPELINE) ---

  const respondError = (res: express.Response, msg: string, status = 500) => {
    res.status(status).json({ success: false, error: msg });
  };

  /**
   * Generic agent route handler.
   * Resolves the pipeline context, runs the registered agent (which never throws —
   * it falls back internally), and returns the output under the agent's responseKey.
   */
  const agentRoute =
    (id: AgentId, requiredBodyKeys: string[] = []) =>
    async (req: express.Request, res: express.Response) => {
      for (const key of requiredBodyKeys) {
        if (!req.body?.[key]) return respondError(res, `Missing ${key} payload`, 400);
      }
      const agent = getAgent(id);
      const ctx = resolvePipelineContext(req.body);
      const { output, source } = await runAgent(agent, ctx);
      res.json({ success: true, [agent.responseKey]: output, fallback: source === "fallback" });
    };

  // The 7-stage conceptual synthesis pipeline. Each route maps to a registered agent.
  app.post("/api/agent/master-genome", agentRoute("master-genome", ["domain"]));
  app.post("/api/agent/evolve", agentRoute("evolution", ["genome"]));
  app.post("/api/agent/speculate", agentRoute("speculation", ["genome", "evolution"]));
  app.post("/api/agent/artifact", agentRoute("artifact", ["genome", "evolution", "speculation"]));
  app.post("/api/agent/critic", agentRoute("critic", ["artifact"]));
  app.post("/api/agent/masterpiece", agentRoute("masterpiece", ["artifact"]));
  app.post("/api/agent/optimize-prompt", agentRoute("prompt-optimizer", ["masterpiece"]));
  app.post("/api/agent/storytelling", agentRoute("storytelling", ["masterpiece"]));

  app.post("/api/agent/generate-image", async (req, res) => {
    try {
      const { visual_prompt, domain, theme, mode, optimized } = req.body;
      if (!visual_prompt) return respondError(res, "Missing visual_prompt", 400);

      const resolvedTheme = resolveTheme(theme);
      const isArtwork = mode === "artwork";
      // When the prompt is already the prompt-optimizer's balanced output
      // (optimized=true), do NOT re-wrap it with theme/style/render directives —
      // that double-wrapping let the theme dominate and buried the subject.
      // Only the legacy masterpiece.visual_prompt path still gets wrapped.
      const finalPrompt = isArtwork
        ? optimized
          ? wrapOptimizedPrompt(visual_prompt as string)
          : wrapArtworkPrompt(visual_prompt as string, resolvedTheme)
        : wrapVisualPrompt(visual_prompt as string, resolvedTheme);

      let imageUrl: string | null = null;
      let source = "mock";

      // 0. Local ComfyUI (FLUX.1-schnell) — no rate limits, no token required
      if (!imageUrl && process.env.COMFYUI_URL) {
        const comfyBase = process.env.COMFYUI_URL.replace(/\/$/, "");
        const modelName = process.env.COMFYUI_MODEL || process.env.COMFYUI_GGUF_MODEL || "flux1-schnell-fp8.safetensors";
        const clipName2 = process.env.COMFYUI_CLIP2 || "t5xxl_fp8_e4m3fn.safetensors";
        const isCheckpoint = process.env.COMFYUI_IS_CHECKPOINT === "true";
        const width = isArtwork ? 832 : 1216;
        const height = isArtwork ? 1216 : 832;
        console.log(`Attempting local ComfyUI FLUX generation (${width}x${height}) using model: ${modelName}, checkpoint mode: ${isCheckpoint}...`);
        try {
          const seed = Math.floor(Math.random() * 1_000_000_000);
          const workflow = buildFluxWorkflow(finalPrompt, modelName, clipName2, width, height, seed, isCheckpoint);

          // Submit workflow
          const submitRes = await fetch(`${comfyBase}/prompt`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: workflow }),
          });

          if (!submitRes.ok) throw new Error(`ComfyUI submit failed: ${submitRes.status}`);
          const { prompt_id } = await submitRes.json();
          console.log(`[ComfyUI] prompt_id: ${prompt_id}`);

          // Poll until complete (max 3 min)
          const deadline = Date.now() + 180_000;
          let outputFilename: string | null = null;
          while (Date.now() < deadline) {
            await new Promise((r) => setTimeout(r, 2000));
            const histRes = await fetch(`${comfyBase}/history/${prompt_id}`);
            if (!histRes.ok) continue;
            const hist = await histRes.json();
            const entry = hist[prompt_id];
            if (!entry) continue;
            if (entry.status?.status_str === "error") throw new Error("ComfyUI execution error");
            const outputs = entry.outputs;
            if (outputs) {
              for (const nodeId of Object.keys(outputs)) {
                const images = outputs[nodeId]?.images;
                if (images?.length > 0) {
                  outputFilename = images[0].filename;
                  break;
                }
              }
              if (outputFilename) break;
            }
          }

          if (!outputFilename) throw new Error("ComfyUI timed out or produced no output");

          // Fetch image bytes
          const imgRes = await fetch(
            `${comfyBase}/view?filename=${encodeURIComponent(outputFilename)}&type=output`
          );
          if (!imgRes.ok) throw new Error(`ComfyUI image fetch failed: ${imgRes.status}`);
          const arrayBuffer = await imgRes.arrayBuffer();
          imageUrl = `data:image/png;base64,${Buffer.from(arrayBuffer).toString("base64")}`;
          source = "comfyui";
          console.log("Local ComfyUI FLUX GGUF generation successful.");
        } catch (comfyErr: any) {
          console.warn("ComfyUI not available:", comfyErr.message);
        }
      }

      // 1. Try Hugging Face Inference Providers (router) — only if a token exists
      if (process.env.HF_TOKEN) {
        console.log("Attempting Hugging Face FLUX.1-schnell generation...");
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

          const response = await fetch(
            "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${process.env.HF_TOKEN}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ inputs: finalPrompt }),
              signal: controller.signal,
            }
          );

          clearTimeout(timeoutId);

          if (response.ok) {
            const arrayBuffer = await response.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const base64Image = buffer.toString("base64");
            imageUrl = `data:image/jpeg;base64,${base64Image}`;
            source = "huggingface";
            console.log("Hugging Face FLUX.1-schnell generation successful.");
          } else {
            const errorText = await response.text();
            console.error("Hugging Face Inference API failed:", errorText);
          }
        } catch (hfError: any) {
          console.error("Hugging Face Inference API call encountered an error:", hfError.message);
        }
      }

      // 2. If Hugging Face fails or is skipped, try Replicate
      if (!imageUrl && process.env.REPLICATE_API_TOKEN) {
        console.log("Attempting Replicate flux-dev generation...");
        try {
          const replicate = new Replicate({
            auth: process.env.REPLICATE_API_TOKEN,
          });

          const generatePromise = replicate.run(
            "black-forest-labs/flux-dev",
            {
              input: {
                prompt: finalPrompt,
                aspect_ratio: isArtwork ? "4:5" : "16:9",
                output_format: "webp",
                num_inference_steps: 28,
              },
            }
          );

          const timeoutPromise = new Promise<null>((_, reject) =>
            setTimeout(() => reject(new Error("Timeout")), 15000)
          );

          const output = await Promise.race([generatePromise, timeoutPromise]);
          if (output) {
            let url = "";
            if (Array.isArray(output)) {
              url = output[0];
            } else if (typeof output === "object" && output !== null) {
              if ("url" in output && typeof (output as any).url === "function") {
                url = (output as any).url();
              } else if (typeof (output as any).toString === "function") {
                url = (output as any).toString();
              }
            } else if (typeof output === "string") {
              url = output;
            }

            if (url && url.startsWith("http")) {
              imageUrl = url;
              source = "replicate";
              console.log("Replicate flux-schnell generation successful. URL:", imageUrl);
            } else {
              console.error("Replicate output could not be parsed to a valid URL. Raw output:", output);
            }
          }
        } catch (repError: any) {
          console.error("Replicate API call encountered an error:", repError.message);
        }
      }

      // 3. Pollinations (keyless FLUX) — real generative image without any API token.
      //    The URL itself renders on GET, so we return it optimistically: even if the
      //    server-side warm fetch is slow or fails, the browser still loads a fresh,
      //    unique image (random seed + this run's prompt). This guarantees the
      //    masterpiece never reuses an earlier/mock image.
      if (!imageUrl) {
        const encoded = encodeURIComponent(finalPrompt.slice(0, 3500));
        const seed = Math.floor(Math.random() * 1_000_000);
        const dims = isArtwork ? "width=896&height=1152" : "width=1280&height=720";
        const pollModel = isArtwork ? "flux-realism" : "flux";
        const pollUrl =
          `https://image.pollinations.ai/prompt/${encoded}` +
          `?${dims}&seed=${seed}&model=${pollModel}&nologo=true`;

        source = "pollinations";

        // Fetch the bytes server-side and return them inline as a base64 data URI.
        // Pollinations generates on-demand, so a raw URL handed to the browser often
        // loads slowly or times out → the <img> onError fires and the user sees
        // "görsel üretilemedi". Returning the actual bytes guarantees the image
        // displays. Only if this fetch fails do we fall back to the bare URL.
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 45000);
          const pollRes = await fetch(pollUrl, { signal: controller.signal });
          clearTimeout(timeoutId);

          const contentType = pollRes.headers.get("content-type") || "";
          if (pollRes.ok && contentType.startsWith("image/")) {
            const arrayBuffer = await pollRes.arrayBuffer();
            const base64Image = Buffer.from(arrayBuffer).toString("base64");
            imageUrl = `data:${contentType};base64,${base64Image}`;
            console.log("Pollinations FLUX image fetched and inlined.");
          } else {
            imageUrl = pollUrl;
            console.warn(
              `Pollinations returned non-image (${pollRes.status} ${contentType}); returning URL.`
            );
          }
        } catch (pollErr: any) {
          imageUrl = pollUrl;
          console.warn("Pollinations fetch failed; returning bare URL:", pollErr.message);
        }
      }

      // 4. Mock fallback (only if URL construction somehow failed).
      //    The artwork must NEVER fall back to the triptych process board image.
      if (!imageUrl) {
        if (isArtwork) {
          console.warn("Artwork generation unavailable; returning no image so the prompt is shown instead.");
        } else {
          const resolvedDomain = (domain || "flight") as string;
          console.warn(`Real image generation unavailable; using mock fallback for domain: ${resolvedDomain}`);
          imageUrl = `/mock-images/${resolvedDomain}-triptych.png`;
        }
      }

      res.json({
        success: true,
        image_url: imageUrl,
        source,
        fallback: !!imageUrl && imageUrl.startsWith("/mock-images/"),
      });
    } catch (error: any) {
      console.warn("Image generation endpoint failed, using fallback:", error.message);
      // The artwork must never fall back to the triptych board image.
      if (req.body?.mode === "artwork") {
        res.json({ success: true, image_url: null, fallback: true });
      } else {
        const resolvedDomain = (req.body?.domain || "flight") as string;
        res.json({
          success: true,
          image_url: `/mock-images/${resolvedDomain}-triptych.png`,
          fallback: true,
        });
      }
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
