import { GoogleGenAI } from "@google/genai";

/**
 * LLM TAŞIMA KATMANI
 * ------------------
 * Saf transport. Prompt mimarisi bilmez; sadece "sistem + kullanıcı promptunu al,
 * JSON metni döndür" işini yapar. Sağlayıcılar sırayla denenir (failover chain):
 *
 *   1. OpenRouter (birincil — ücretsiz Gemma)
 *   2. Groq (ikincil yedek)
 *   3. Gemini (en son — anahtar yenilenince devrede)
 *
 * OpenAI-uyumlu olanlar (OpenRouter, Groq) tek bir yardımcıyı paylaşır.
 */

export type ProviderName = "ollama" | "gemini" | "openrouter" | "groq";

export interface LLMRequest {
  system: string;
  user: string;
  /** 0–1 arası yaratıcılık. Belirtilmezse sağlayıcı varsayılanı kullanılır. */
  temperature?: number;
}

export interface LLMResult {
  text: string;
  provider: ProviderName;
}

/** Sağlayıcı bazında kullanılan modeller. Tek yerden yönetilir. */
export const PROVIDER_MODELS: Record<ProviderName, string> = {
  ollama: "qwen2.5:7b",
  gemini: "gemini-2.5-pro",
  openrouter: "google/gemma-4-31b-it:free",
  groq: "llama-3.3-70b-versatile",
};

/**
 * Çıktı token tavanı. Belirtilmezse OpenRouter modelin varsayılanını (65536)
 * peşinen rezerve etmeye çalışır ve ücretsiz/düşük bakiyeli hesaplarda 402 verir.
 * Ajan çıktıları küçük JSON'lar olduğundan bu tavan fazlasıyla yeterli.
 */
export const MAX_OUTPUT_TOKENS = 3000;

/* ----------------------------- Gemini ----------------------------- */

let geminiClient: GoogleGenAI | null = null;
let geminiInitialized = false;

const getGeminiClient = (): GoogleGenAI | null => {
  if (!geminiInitialized) {
    geminiInitialized = true;
    if (process.env.GEMINI_API_KEY) {
      try {
        geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      } catch (e: any) {
        console.error("[provider:gemini] init failed:", e?.message);
      }
    }
  }
  return geminiClient;
};

const callGemini = async (req: LLMRequest): Promise<string | null> => {
  const ai = getGeminiClient();
  if (!ai) return null;
  console.log("[provider:gemini] requesting…");
  const response = await ai.models.generateContent({
    model: PROVIDER_MODELS.gemini,
    contents: req.user,
    config: {
      systemInstruction: req.system,
      responseMimeType: "application/json",
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      ...(req.temperature != null ? { temperature: req.temperature } : {}),
    },
  });
  return response.text || null;
};

/* --------------------- OpenAI-uyumlu sağlayıcılar --------------------- */

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const callChatCompletions = async (
  provider: ProviderName,
  url: string,
  apiKey: string,
  model: string,
  req: LLMRequest,
  extraHeaders: Record<string, string> = {}
): Promise<string | null> => {
  let attempts = 3;
  let delay = 3000;

  while (attempts > 0) {
    console.log(`[provider:${provider}] requesting… (${attempts} attempts remaining)`);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          ...extraHeaders,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: req.system },
            { role: "user", content: req.user },
          ],
          response_format: { type: "json_object" },
          max_tokens: MAX_OUTPUT_TOKENS,
          ...(req.temperature != null ? { temperature: req.temperature } : {}),
        }),
      });

      if (response.status === 429) {
        console.warn(`[provider:${provider}] HTTP 429 Rate Limit. Retrying in ${delay}ms...`);
        await sleep(delay);
        attempts--;
        delay *= 2;
        continue;
      }

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        console.error(`[provider:${provider}] HTTP ${response.status}: ${errText}`);
        return null;
      }

      const data = await response.json();
      return data?.choices?.[0]?.message?.content || null;
    } catch (err: any) {
      console.error(`[provider:${provider}] fetch error: ${err.message}`);
      if (attempts > 1) {
        await sleep(delay);
        attempts--;
        delay *= 2;
        continue;
      }
      return null;
    }
  }
  return null;
};

/* -------------------------------- Ollama -------------------------------- */

const callOllama = async (req: LLMRequest): Promise<string | null> => {
  const base = process.env.OLLAMA_URL || "http://localhost:11434";
  console.log("[provider:ollama] requesting…");
  const response = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: PROVIDER_MODELS.ollama,
      messages: [
        { role: "system", content: req.system },
        { role: "user", content: req.user },
      ],
      response_format: { type: "json_object" },
      max_tokens: MAX_OUTPUT_TOKENS,
      ...(req.temperature != null ? { temperature: req.temperature } : {}),
    }),
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error(`[provider:ollama] HTTP ${response.status}: ${errText}`);
    return null;
  }
  const data = await response.json();
  return data?.choices?.[0]?.message?.content || null;
};

/* --------------------------- Failover chain --------------------------- */

interface ProviderAttempt {
  name: ProviderName;
  enabled: boolean;
  run: (req: LLMRequest) => Promise<string | null>;
}

// Sıra önemlidir: ilk başarılı sağlayıcı kazanır.
// Ollama (local) en önce — rate limit yok, en hızlı.
// OpenRouter (ücretsiz Gemma) ikincil; Groq üçüncül yedek; Gemini en sonda.
const buildChain = (): ProviderAttempt[] => [
  {
    name: "ollama",
    enabled: true, // her zaman dene; çalışmıyorsa hata alır ve bir sonrakine geçer
    run: callOllama,
  },
  {
    name: "openrouter",
    enabled: !!process.env.OPENROUTER_API_KEY,
    run: (req) =>
      callChatCompletions(
        "openrouter",
        "https://openrouter.ai/api/v1/chat/completions",
        process.env.OPENROUTER_API_KEY!,
        PROVIDER_MODELS.openrouter,
        req,
        { "HTTP-Referer": "http://localhost:3000", "X-Title": "Synthetic Master" }
      ),
  },
  {
    name: "groq",
    enabled: !!process.env.GROQ_API_KEY,
    run: (req) =>
      callChatCompletions(
        "groq",
        "https://api.groq.com/openai/v1/chat/completions",
        process.env.GROQ_API_KEY!,
        PROVIDER_MODELS.groq,
        req
      ),
  },
  {
    name: "gemini",
    enabled: !!process.env.GEMINI_API_KEY,
    run: callGemini,
  },
];

/**
 * Sağlayıcıları sırayla dener; ilk geçerli (boş olmayan) metni döndürür.
 * Hiçbiri çalışmazsa hata fırlatır — çağıran taraf yedeğe (fallback) düşer.
 */
export const callLLM = async (req: LLMRequest): Promise<LLMResult> => {
  const chain = buildChain();
  const enabled = chain.filter((p) => p.enabled);

  for (const attempt of enabled) {
    try {
      const text = await attempt.run(req);
      if (text && text.trim()) {
        return { text, provider: attempt.name };
      }
      console.warn(`[provider:${attempt.name}] returned empty output; trying next.`);
    } catch (e: any) {
      console.error(`[provider:${attempt.name}] threw: ${e?.message}`);
    }
  }

  const tried = enabled.map((p) => p.name).join(", ");
  const hasRemoteProvider = enabled.some((p) => p.name !== "ollama");
  if (!hasRemoteProvider) {
    throw new Error(
      "No remote LLM API keys configured (OPENROUTER / GROQ / GEMINI), and local Ollama failed or returned empty output."
    );
  }

  throw new Error(`All enabled LLM providers failed (tried: ${tried}).`);
};
