import { GoogleGenAI } from "@google/genai";

interface VisionRequest {
  imageUrl: string;
  inputMaterials: string[];
}

export interface VisionMaterialComplianceReport {
  unentered_materials: string[];
  missing_materials: string[];
  uncertain_materials: string[];
  ignored_tools_or_background: string[];
  realism_issues: string[];
  realism_score: number;
  material_fidelity_score: number;
  overall_pass: boolean;
  confidence_notes: string;
}

interface OpenRouterChatResponse {
  choices?: Array<{
    message?: {
      content?: unknown;
    };
  }>;
}

const EMPTY_REPORT: VisionMaterialComplianceReport = {
  unentered_materials: [],
  missing_materials: [],
  uncertain_materials: [],
  ignored_tools_or_background: [],
  realism_issues: [],
  realism_score: 5,
  material_fidelity_score: 5,
  overall_pass: true,
  confidence_notes: "",
};

const MAX_MATERIALS_PER_FIELD = 12;

const NON_MATERIAL_TERMS = [
  "ışık",
  "isik",
  "gölge",
  "golge",
  "arka plan",
  "arkaplan",
  "background",
  "masa",
  "table",
  "tezgah",
  "duvar",
  "wall",
  "zemin",
  "floor",
  "kaide",
  "plinth",
  "stand",
  "kamera",
  "camera",
  "el",
  "hand",
  "parmak",
  "finger",
  "yansıma",
  "yansima",
  "refleksiyon",
  "reflection",
  "parlama",
  "glare",
  "etiket",
  "label",
  "logo",
  "desen",
  "pattern",
];

const BROAD_MATERIAL_CATEGORIES = [
  "plastik",
  "plastic",
  "metal",
  "ahşap",
  "ahsap",
  "wood",
  "kağıt",
  "kagit",
  "paper",
  "karton",
  "cardboard",
  "cam",
  "glass",
  "kumaş",
  "kumas",
  "fabric",
  "tekstil",
  "textile",
];

/** Helper to convert image URL or base64 data URI to base64 buffer & mime type */
async function prepareImage(imageUrl: string): Promise<{ data: string; mimeType: string } | null> {
  try {
    if (imageUrl.startsWith("data:")) {
      const matches = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (matches) {
        return {
          mimeType: matches[1],
          data: matches[2],
        };
      }
    } else if (imageUrl.startsWith("http")) {
      const res = await fetch(imageUrl);
      if (!res.ok) throw new Error(`Fetch image failed: ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      const mimeType = res.headers.get("content-type") || "image/jpeg";
      const base64Data = Buffer.from(arrayBuffer).toString("base64");
      return {
        mimeType,
        data: base64Data,
      };
    }
  } catch (e: unknown) {
    console.error("[vision-analyzer] prepareImage failed:", getErrorMessage(e));
  }
  return null;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function normalizeForComparison(value: string): string {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeReturnedString(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const normalized = value
    .normalize("NFKC")
    .replace(/^[\s"'`.,;:!?-]+|[\s"'`.,;:!?-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return null;
  return normalized.toLocaleLowerCase("tr-TR");
}

function isObviousNonMaterial(value: string): boolean {
  const normalized = normalizeForComparison(value);
  return NON_MATERIAL_TERMS.some((term) => {
    const normalizedTerm = normalizeForComparison(term);
    if (normalized === normalizedTerm) return true;
    if (normalizedTerm.includes(" ")) return normalized.includes(normalizedTerm);

    const words = normalized.split(" ");
    return words.includes(normalizedTerm);
  });
}

function isCoveredByInput(value: string, inputMaterials: string[]): boolean {
  const normalizedValue = normalizeForComparison(value);
  if (!normalizedValue) return false;

  return inputMaterials.some((material) => {
    const normalizedInput = normalizeForComparison(material);
    if (!normalizedInput) return false;

    if (normalizedValue === normalizedInput) return true;
    if (normalizedInput.includes(normalizedValue) || normalizedValue.includes(normalizedInput)) return true;

    return BROAD_MATERIAL_CATEGORIES.some((category) => {
      const normalizedCategory = normalizeForComparison(category);
      return normalizedValue === normalizedCategory && normalizedInput.includes(normalizedCategory);
    });
  });
}

function sanitizeStringList(values: unknown, inputMaterials: string[], filterCoveredInputs: boolean): string[] {
  if (!Array.isArray(values)) return [];

  const result: string[] = [];
  const seen = new Set<string>();

  for (const value of values) {
    const normalized = normalizeReturnedString(value);
    if (!normalized) continue;
    if (isObviousNonMaterial(normalized)) continue;
    if (filterCoveredInputs && isCoveredByInput(normalized, inputMaterials)) continue;

    const key = normalizeForComparison(normalized);
    if (seen.has(key)) continue;

    seen.add(key);
    result.push(normalized);

    if (result.length >= MAX_MATERIALS_PER_FIELD) break;
  }

  return result;
}

function safeParseJsonObject(text: string): Record<string, unknown> | null {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const candidates = [cleaned];
  const objectStart = cleaned.indexOf("{");
  const objectEnd = cleaned.lastIndexOf("}");

  if (objectStart !== -1 && objectEnd > objectStart) {
    candidates.push(cleaned.slice(objectStart, objectEnd + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Try the next candidate.
    }
  }

  return null;
}

function clampScore(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(1, Math.min(10, Math.round(value)));
}

function normalizeComplianceReport(
  parsed: Record<string, unknown> | null,
  inputMaterials: string[]
): VisionMaterialComplianceReport {
  if (!parsed) return { ...EMPTY_REPORT };

  const missingMaterials = sanitizeStringList(parsed.missing_materials, inputMaterials, false);
  const unenteredMaterials = sanitizeStringList(parsed.unentered_materials, inputMaterials, true);
  const realismScore = clampScore(parsed.realism_score, 5);
  const materialFidelityScore = clampScore(parsed.material_fidelity_score, 5);

  // Compute overall_pass: pass only if no missing materials AND scores are acceptable
  const computedPass =
    missingMaterials.length === 0 &&
    realismScore >= 6 &&
    materialFidelityScore >= 6;

  return {
    missing_materials: missingMaterials,
    unentered_materials: unenteredMaterials,
    uncertain_materials: sanitizeStringList(parsed.uncertain_materials, inputMaterials, true),
    ignored_tools_or_background: sanitizeStringList(parsed.ignored_tools_or_background, inputMaterials, false),
    realism_issues: sanitizeStringList(parsed.realism_issues, [], false),
    realism_score: realismScore,
    material_fidelity_score: materialFidelityScore,
    overall_pass: computedPass,
    confidence_notes:
      typeof parsed.confidence_notes === "string" ? parsed.confidence_notes.replace(/\s+/g, " ").trim() : "",
  };
}

function extractOpenRouterText(data: OpenRouterChatResponse): string | null {
  const content = data.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;

  if (Array.isArray(content)) {
    const textParts = content
      .map((part) => {
        if (part && typeof part === "object" && "text" in part) {
          const text = (part as { text?: unknown }).text;
          return typeof text === "string" ? text : "";
        }
        return "";
      })
      .filter(Boolean);

    return textParts.length > 0 ? textParts.join("\n") : null;
  }

  return null;
}

function buildVisionPrompt({ inputMaterials }: VisionRequest): string {
  const materialList =
    inputMaterials.length > 0
      ? inputMaterials.map((material, i) => `${i + 1}. ${material}`).join("\n")
      : "- Kullanıcı malzeme girmedi.";

  return `Sen kıdemli bir multimodal görsel denetçi, sıfır-atık malzeme uygunluk analisti ve fiziksel gerçekçilik uzmanısın.

Görevin ÜÇ KATMANLI bir denetim yapmaktır:
  A) EKSİK MALZEME DENETİMİ — kullanıcının girdiği ama görselde GÖRÜNMEYEN malzemeleri bul.
  B) FAZLA MALZEME DENETİMİ — kullanıcının envanterinde olmayan ama görselde GÖRÜNEN ekstra malzemeleri bul.
  C) GERÇEKÇİLİK DENETİMİ — görselin fiziksel olarak mümkün ve fotoğraf-gerçekçi olup olmadığını değerlendir.

Bu bir sanat yorumu değil, KATİ bir görsel malzeme ve fiziksel uygunluk denetimidir.

═══════════════════════════════════════
KULLANICININ BEYAN ETTİĞİ MALZEMELER:
═══════════════════════════════════════
${materialList}

═══════════════════════════════════════
A) EKSİK MALZEME DENETİMİ (missing_materials)
═══════════════════════════════════════
KRİTİK GÖREV: Yukarıdaki listedeki HER bir malzemeyi görselde ara. Görselde açıkça görünmeyen malzemeleri "missing_materials" alanına yaz.

Kurallar:
- Kullanıcı "cam şişe" girdiyse, görselde CAM şişe olmalı — plastik şişe kabul edilmez. Malzeme türü eşleşmeli.
- Kullanıcı "gazete" girdiyse, görselde gazete kağıdı belirgin olmalı — beyaz kağıt veya karton gazete değildir.
- Kullanıcı "ampul" girdiyse, görselde tanınabilir ampul formu olmalı.
- Kullanıcı "tel" girdiyse, görselde tel/metal tel görünmelidir.
- Her malzeme İÇİN ayrı ayrı değerlendir: görselde gerçekten bu malzeme var mı?
- Malzemenin gerçek fiziksel özelliklerini kontrol et: cam camsa şeffaf/yansıtıcı olmalı, metal metalle parlak/mat metalik olmalı, kağıt kağıtsa lifli/katlanabilir görünmelidir.
- Eğer bir malzeme görselde farklı bir malzeme olarak temsil edilmişse (örn. cam şişe yerine plastik şişe), bunu missing_materials'a ekle ve confidence_notes'ta açıkla.

═══════════════════════════════════════
B) FAZLA MALZEME DENETİMİ (unentered_materials)
═══════════════════════════════════════
- Görselde fiziksel olarak görünen ama kullanıcı listesinde OLMAYAN malzemeleri bul.
- Aynı malzemenin genel/özel adı listede kapsanıyorsa ekstra sayma.
- Araçları, arka planı, kaideyi, ışığı, gölgeyi yok say.
- Makas, pense gibi araçları "ignored_tools_or_background"a koy.
- Yapıştırıcı, ip, misina gibi montaj yardımcılarını küçükse sayma.
- Emin değilsen "uncertain_materials"a yaz.

═══════════════════════════════════════
C) GERÇEKÇİLİK DENETİMİ (realism_issues + realism_score)
═══════════════════════════════════════
Görselin bir GERÇEK FOTOĞRAF gibi görünüp görünmediğini değerlendir. Şu sorunları ara:

1. FİZİKSEL İMKANSIZLIK:
   - Havada asılı kalan parçalar (destek olmadan)
   - Yerçekimine aykırı yapılar
   - İmkansız malzeme birleşimleri (cam ile kağıdın eriyerek kaynaşması gibi)
   - Bir malzemenin fiziksel özelliklerine aykırı davranışı (kağıdın metal gibi katı durması)

2. AI-GENERATED ARTIFACTS:
   - Tekrarlayan/klonlanmış dokular
   - Tutarsız gölgeler veya ışık kaynakları
   - Bulanık veya eriyik görünen kenarlar
   - Anatomik olarak imkansız bağlantı noktaları
   - Aşırı simetri (el yapımı bir eser için doğal olmayan)

3. MALZEME ALDATMACASI:
   - Cam denen ama plastik gibi görünen malzeme
   - Metal denen ama karton gibi görünen malzeme  
   - Gazete denen ama düz kağıt gibi görünen malzeme
   - Malzeme yüzeylerinin gerçek atık gibi görünmemesi (çok temiz, çok parlak, çok düzgün)

4. ÖLÇEK TUTARSIZLIĞI:
   - Malzemelerin birbirine göre orantısız boyutları
   - Bir ampulün bir şişeden büyük görünmesi gibi

PUANLAMA:
- realism_score: 1-10 arası (10 = profesyonel stüdyo fotoğrafından ayırt edilemez, 1 = açıkça CGI/AI)
- material_fidelity_score: 1-10 arası (10 = tüm malzemeler doğru ve aslına uygun, 1 = malzemeler yanlış/eksik)
- overall_pass: true ancak VE ANCAK realism_score >= 6 VE material_fidelity_score >= 6 VE missing_materials boş ise

═══════════════════════════════════════
ÇIKTI FORMATI
═══════════════════════════════════════
Sonuç isimleri Türkçe olmalı. Yalnızca geçerli JSON döndür. Markdown, açıklama veya şema dışı metin yazma.

JSON şeması:
{
  "missing_materials": ["cam şişe", "tel"],
  "unentered_materials": ["ahşap levha"],
  "uncertain_materials": ["muhtemelen reçine"],
  "ignored_tools_or_background": ["makas"],
  "realism_issues": ["Cam şişe plastik gibi görünüyor", "Kağıt parçası havada asılı"],
  "realism_score": 7,
  "material_fidelity_score": 5,
  "overall_pass": false,
  "confidence_notes": "Cam şişe görselde yok veya plastik olarak temsil edilmiş. Gazete kağıdı doğru görünüyor."
}`;
}

async function requestGeminiComplianceReport(
  imgData: { data: string; mimeType: string },
  prompt: string,
  inputMaterials: string[]
): Promise<VisionMaterialComplianceReport | null> {
  if (!process.env.GEMINI_API_KEY) return null;

  try {
    console.log("[vision-analyzer] Requesting Gemini for vision analysis...");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          inlineData: {
            data: imgData.data,
            mimeType: imgData.mimeType,
          },
        },
        prompt,
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return null;

    const parsed = safeParseJsonObject(text);
    if (!parsed) {
      console.warn("[vision-analyzer] Gemini returned invalid JSON.");
      return null;
    }

    return normalizeComplianceReport(parsed, inputMaterials);
  } catch (e: unknown) {
    console.error("[vision-analyzer] Gemini vision failed:", getErrorMessage(e));
    return null;
  }
}

async function requestOpenRouterComplianceReport(
  imgData: { data: string; mimeType: string },
  prompt: string,
  inputMaterials: string[]
): Promise<VisionMaterialComplianceReport | null> {
  if (!process.env.OPENROUTER_API_KEY) return null;

  try {
    console.log("[vision-analyzer] Requesting OpenRouter for vision analysis...");
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompt,
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${imgData.mimeType};base64,${imgData.data}`,
                },
              },
            ],
          },
        ],
        max_tokens: 1500,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("[vision-analyzer] OpenRouter vision HTTP error:", response.status, errText);
      return null;
    }

    const data = (await response.json()) as OpenRouterChatResponse;
    const text = extractOpenRouterText(data);
    if (!text) return null;

    const parsed = safeParseJsonObject(text);
    if (!parsed) {
      console.warn("[vision-analyzer] OpenRouter returned invalid JSON.");
      return null;
    }

    return normalizeComplianceReport(parsed, inputMaterials);
  } catch (e: unknown) {
    console.error("[vision-analyzer] OpenRouter vision failed:", getErrorMessage(e));
    return null;
  }
}

/**
 * Analyzes the generated image and returns a conservative visual material compliance report.
 */
export async function analyzeImageMaterialCompliance(
  imageUrl: string,
  inputMaterials: string[]
): Promise<VisionMaterialComplianceReport> {
  console.log("[vision-analyzer] starting material compliance analysis for image...");
  const imgData = await prepareImage(imageUrl);
  if (!imgData) {
    console.warn("[vision-analyzer] Could not prepare image for vision analysis.");
    return { ...EMPTY_REPORT };
  }

  const prompt = buildVisionPrompt({ imageUrl, inputMaterials });

  const geminiReport = await requestGeminiComplianceReport(imgData, prompt, inputMaterials);
  if (geminiReport) {
    console.log("[vision-analyzer] Gemini compliance report:", geminiReport);
    return geminiReport;
  }

  const openRouterReport = await requestOpenRouterComplianceReport(imgData, prompt, inputMaterials);
  if (openRouterReport) {
    console.log("[vision-analyzer] OpenRouter compliance report:", openRouterReport);
    return openRouterReport;
  }

  return { ...EMPTY_REPORT };
}

/**
 * Analyzes the generated image to detect materials that the user did not input.
 * Backward-compatible wrapper: callers receive only clearly extra materials.
 */
export async function analyzeImageForExtraMaterials(
  imageUrl: string,
  inputMaterials: string[]
): Promise<string[]> {
  const report = await analyzeImageMaterialCompliance(imageUrl, inputMaterials);
  return report.unentered_materials;
}

/**
 * Full compliance analysis: checks for extra materials, missing materials,
 * realism issues, and provides quality scores.
 */
export async function analyzeImageFullCompliance(
  imageUrl: string,
  inputMaterials: string[]
): Promise<VisionMaterialComplianceReport> {
  return analyzeImageMaterialCompliance(imageUrl, inputMaterials);
}
