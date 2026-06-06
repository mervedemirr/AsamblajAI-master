# Phase 4 Research — Visual Generation & Integration

This document outlines the technical research and architecture plan for integrating real image generation into the Synthetic Master Evolution Engine during Phase 4.

---

## 1. Technical Approaches

We will implement a multi-provider image generation system that attempts to call the **Hugging Face Inference API** (primary) and falls back to **Replicate** (secondary), with a final graceful fallback to mock local assets if both APIs are unavailable, error out, or time out.

### Primary: Hugging Face Inference API (black-forest-labs/FLUX.1-schnell)

- **Endpoint**: `https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell`
- **Method**: `POST`
- **Headers**:
  ```json
  {
    "Authorization": "Bearer <HF_TOKEN>",
    "Content-Type": "application/json"
  }
  ```
- **Body**:
  ```json
  {
    "inputs": "<prompt>"
  }
  ```
- **Response**: Binary image buffer (JPEG/PNG).
- **Node.js Implementation**:
  ```javascript
  const response = await fetch(
    "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",
    {
      headers: { Authorization: `Bearer ${process.env.HF_TOKEN}` },
      method: "POST",
      body: JSON.stringify({ inputs: prompt }),
      signal: AbortSignal.timeout(30000) // 30s timeout
    }
  );
  if (!response.ok) throw new Error("Hugging Face API returned error status");
  const arrayBuffer = await response.arrayBuffer();
  const base64Image = Buffer.from(arrayBuffer).toString("base64");
  const dataUrl = `data:image/jpeg;base64,${base64Image}`;
  ```

### Secondary Fallback: Replicate API (black-forest-labs/flux-schnell)

- **Library**: `replicate` npm package (or direct HTTP POST request to avoid installing new packages).
- **HTTP Endpoint**: `https://api.replicate.com/v1/predictions`
- **Method**: `POST`
- **Headers**:
  ```json
  {
    "Authorization": "Token <REPLICATE_API_TOKEN>",
    "Content-Type": "application/json"
  }
  ```
- **Body**:
  ```json
  {
    "version": "black-forest-labs/flux-schnell", 
    "input": {
      "prompt": "<prompt>",
      "aspect_ratio": "1:1",
      "output_format": "webp"
    }
  }
  ```
- **Alternative (via replicate SDK)**:
  ```javascript
  import Replicate from "replicate";
  const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });
  const output = await replicate.run("black-forest-labs/flux-schnell", {
    input: { prompt }
  });
  // output[0] is the file URL or buffer
  ```
Since we want to keep dependencies minimal (avoiding the extra package installation overhead if possible), we can either use the `replicate` package already listed in some notes or perform a simple `fetch` request, or use the `replicate` package since it's already a well-supported library. Let's list the package installation as an option.

### Local Storing vs. Base64 Data URL
For local developer execution and smooth Vercel serverless functions, transferring a base64 Data URL directly in the JSON response is highly resilient:
- No file system write access required (serverless environments like Vercel have read-only filesystems except for `/tmp`).
- Client can immediately render the data URL inside standard `<img>` tags.
- No need to host/serve dynamically generated files from static directories.
- We will return a response of the shape:
  ```json
  {
    "success": true,
    "image_url": "data:image/jpeg;base64,...",
    "fallback": false
  }
  ```
- If APIs fail or keys are absent, we fallback to returning:
  ```json
  {
    "success": true,
    "image_url": "/mock-images/flight-triptych.jpg", // or domain specific fallback
    "fallback": true
  }
  ```

---

## 2. API Route & Backend Updates

We will update the `/api/agent/generate-image` endpoint inside `server.ts` to implement the above resolution logic.

```typescript
// Proposed pseudocode for server.ts updates
import Replicate from "replicate";

app.post("/api/agent/generate-image", async (req, res) => {
  try {
    const { visual_prompt } = req.body;
    if (!visual_prompt) return respondError(res, "Missing visual_prompt", 400);

    // 1. Try Hugging Face
    if (process.env.HF_TOKEN) {
      try {
        console.log("Attempting Hugging Face FLUX.1-schnell generation...");
        const response = await fetch("https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell", {
          headers: { 
            "Authorization": `Bearer ${process.env.HF_TOKEN}`,
            "Content-Type": "application/json"
          },
          method: "POST",
          body: JSON.stringify({ inputs: visual_prompt }),
          signal: AbortSignal.timeout(30000)
        });
        if (response.ok) {
          const buffer = await response.arrayBuffer();
          const b64 = Buffer.from(buffer).toString("base64");
          return res.json({
            success: true,
            image_url: `data:image/jpeg;base64,${b64}`,
            fallback: false
          });
        }
        console.warn("HF generation returned non-200 status:", response.status);
      } catch (e: any) {
        console.warn("HF generation failed:", e.message);
      }
    }

    // 2. Try Replicate
    if (process.env.REPLICATE_API_TOKEN) {
      try {
        console.log("Attempting Replicate FLUX.1-schnell generation...");
        const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });
        const output = await replicate.run("black-forest-labs/flux-schnell", {
          input: {
            prompt: visual_prompt,
            aspect_ratio: "1:1",
            output_format: "webp"
          }
        }) as any;
        if (output && output[0]) {
          // Replicate returns a readable stream/URL or buffer
          const imageUrl = typeof output[0] === 'string' ? output[0] : output[0].toString();
          return res.json({
            success: true,
            image_url: imageUrl,
            fallback: false
          });
        }
      } catch (e: any) {
        console.warn("Replicate generation failed:", e.message);
      }
    }

    // 3. Final Fallback to Mock Data
    console.warn("All image APIs failed or tokens absent. Using mock fallback.");
    res.json({
      success: true,
      image_url: "/mock-images/flight-triptych.jpg",
      fallback: true
    });
  } catch (error: any) {
    console.error("Critial image route error:", error);
    res.json({
      success: true,
      image_url: "/mock-images/flight-triptych.jpg",
      fallback: true
    });
  }
});
```

---

## 3. UI Display Integration

The frontend UI components must display the generated image:
1. **TriptychPreview.tsx**: In Phase 3, this component was built with a preview grid and an `imageUrl` property. It should display the real `result.image_url` if present, with a loader placeholder when it is loading.
2. **TriptychPoster.tsx**: Currently, `TriptychPoster` displays a conceptual board containing text panels representing visual instructions. We should update `TriptychPoster` to render the actual generated image prominently at the top, and position the text-based conceptual panel descriptions alongside or underneath it. This matches the Kosuth "Three Chairs" approach where the visual representation is shown alongside the conceptual text and the definition (manifesto).
3. **App.tsx / StudioPage.tsx**: Update to trigger `/api/agent/generate-image` POST as part of the pipeline. Wait, `AgentPipeline.tsx` currently does NOT call `/api/agent/generate-image` as a blocking step in the main pipeline. Let's see: `AgentPipeline.tsx` has `generate-image` commented out or omitted?
Let's check `AgentPipeline.tsx` lines 91-98:
```typescript
        // 5. Critic
        const critique = await fetchStep('critic', { artifact }, 'critic', 'critique');
        if (!isMounted) return;

        if (isMounted) {
          onComplete({ genome, evolution, speculation, artifact, critique });
        }
```
Wait! It does NOT invoke image generation inside `AgentPipeline.tsx`!
Let's see if `StudioPage.tsx` or `AgentPipeline.tsx` should trigger it, or if it should be run after the pipeline completes.
In `server.ts`, we see that `/api/agent/generate-image` takes `visual_prompt` and returns `image_url`.
In `AgentPipeline.tsx`, let's see if we want to run image generation as a step.
Let's add a step `6. Visual Representation Generation` or let `AgentPipeline` trigger it automatically.
Yes, let's include image generation as the 6th step in the pipeline in `AgentPipeline.tsx`:
- Step ID: `image`
- Label: `6. Visual Representation Synthesis`
- Call endpoint `/api/agent/generate-image` with `{ visual_prompt: artifact.visual_prompt }`
- Return `image_url` and merge it into the `onComplete` payload.
This is extremely clean! It ensures that the client-side pipeline handles image generation as an integrated step, showing a loading state for it, and then passes the complete result (including `image_url`) to `onComplete`.

---

## ## Validation Architecture

We will implement the following verification tests to ensure that the image generation provider is robust:

- **Unit tests for image generation helper** in `src/lib/providers/image.ts`.
- **API route verification**: Send POST requests to `/api/agent/generate-image` and verify that a JSON payload containing `success: true` and an `image_url` (starting with `data:image` or `http`) is returned.
- **Graceful fallback verification**: Verify that if `HF_TOKEN` and `REPLICATE_API_TOKEN` are undefined, the endpoint still returns success with the `/mock-images/flight-triptych.jpg` URL.

---

## 4. UI Polish & Aesthetics

The final presentation should look like a premium gallery exhibition poster:
- Dark background (e.g. `bg-black` or `bg-gray-950`).
- Thin gold border overlays (`border-amber-700/30`).
- Font family: Serif (`font-serif`) for titles and manifesto, and Mono (`font-mono`) for coordinates and technical specifications.
- Image display: Set max-width and include hover micro-animations (e.g., zoom-in transitions).
- Layout: Side-by-side or stacked grid that shows the generated triptych image alongside the manifesto, evolution stages, and self-critique.
