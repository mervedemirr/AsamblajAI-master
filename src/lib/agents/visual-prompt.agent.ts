import { defineAgent } from "./system";
import { ZERO_WASTE_SYSTEM, jsonContract, inventoryBlock, styleBlock, themeBlock, designBlock } from "./skills";
import { buildAssemblagePrompt } from "../flux-assemblage";
import {
  buildMaterialNegativePrompt,
  buildMaterialPromptBlock,
  getHighRealismMaterialDetails,
  getMaterialAvoidTerms,
  getMasterMaterialBehavior,
} from "../waste-catalog";
import type { MaterialItem, MaterialMasterId, ProductStyle } from "../types";
import type { PipelineContext } from "./types";

export interface VisualPromptOutput {
  flux_prompt: string;
  negative_prompt: string;
}

type PromptMaster = "leonardo" | "matrakciNasuh" | "mimarSinan";

const MASTER_ALIASES: Record<PromptMaster, string[]> = {
  leonardo: ["leonardo", "davinci", "da-vinci"],
  matrakciNasuh: ["matrakci-nasuh", "matrakciNasuh", "nasuh"],
  mimarSinan: ["mimar-sinan", "mimarSinan", "sinan"],
};

const uniq = (items: string[]): string[] =>
  Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));

const normalizeLoose = (value?: string): string =>
  (value || "").trim().toLowerCase().replace(/[_\s]+/g, "-");

const hasTurkishChars = (value: string): boolean => /[çğıİöşüÇĞÖŞÜ]/.test(value);

const englishOrFallback = (value: string | undefined, fallback: string): string => {
  const trimmed = value?.trim();
  return trimmed && !hasTurkishChars(trimmed) ? trimmed : fallback;
};

const normalizeMasterId = (styleId?: string): PromptMaster | undefined => {
  const normalized = normalizeLoose(styleId);
  if (!normalized || normalized === "freeform") return undefined;

  for (const [master, aliases] of Object.entries(MASTER_ALIASES) as [PromptMaster, string[]][]) {
    if (aliases.map(normalizeLoose).includes(normalized)) return master;
  }

  return undefined;
};

const styleMaterialMasterId = (style?: ProductStyle, master?: PromptMaster): MaterialMasterId | undefined => {
  if (style?.materialMasterId) return style.materialMasterId;
  if (style?.masterId === "mimar-sinan") return "mimarSinan";
  if (style?.masterId === "matrakci-nasuh") return "matrakciNasuh";
  if (style?.masterId === "leonardo") return "leonardo";
  return master;
};

const numberWords = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

const quantityPhrase = (qty: number): string => {
  const count = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;
  const word = count < numberWords.length ? numberWords[count] : String(count);
  return `exactly ${word} (${count}) separate individual`;
};

const itemDescriptor = (item: MaterialItem): string => {
  const descriptor = englishOrFallback(item.photo_descriptor, "discarded material fragment");
  const condition = englishOrFallback(item.used_condition_descriptor, "");
  return condition && !descriptor.toLowerCase().includes(condition.toLowerCase())
    ? `${descriptor}, ${condition}`
    : descriptor;
};

const buildExactMaterialList = (items: MaterialItem[]): string =>
  items.length
    ? items.map((item) => `${quantityPhrase(item.qty)} ${itemDescriptor(item)}`).join("; ")
    : "no visible materials beyond the declared discarded inventory";

const inventoryIds = (items: MaterialItem[]): string[] =>
  uniq(items.map((item) => item.id).filter((id) => !id.startsWith("custom:")));

const customRealismDetails = (items: MaterialItem[]): string[] =>
  uniq(items.flatMap((item) => item.high_realism_details || []));

const customAvoidTerms = (items: MaterialItem[]): string[] =>
  uniq(items.flatMap((item) => item.avoid_terms || []));

const customMasterBehavior = (items: MaterialItem[], master?: PromptMaster): string[] => {
  if (!master) return [];
  return uniq(items.flatMap((item) => item.master_behavior_hints?.[master] || []));
};

const inventorySearchText = (items: MaterialItem[]): string =>
  items.map((item) => [
    item.id,
    item.form,
    item.label,
    item.photo_descriptor,
    item.used_condition_descriptor,
    ...(item.properties || []),
    ...(item.fabrication_affordances || []),
  ].join(" ")).join(" ").toLowerCase();

const buildAssemblyLogic = (items: MaterialItem[]): string => {
  const search = inventorySearchText(items);
  const details = [
    "visible load paths",
    "friction-fit slots",
    "folded tabs",
    "puncture holes",
    "cut edges",
    "compression points",
    "suspension balance",
    "layered surfaces",
  ];

  if (/wire|tel|metal wire|cable|kablo/.test(search)) {
    details.push("bent wire ties made from the listed inventory");
  }
  if (/string|thread|rope|cord|yarn|fabric|textile|ip|kumas|kumaş/.test(search)) {
    details.push("fiber bindings made from the listed inventory");
  }
  if (/tape|bant/.test(search)) {
    details.push("visible tape seams made from the listed inventory");
  }
  if (/glue|adhesive|hot glue|yapistirici|yapıştırıcı|silikon/.test(search)) {
    details.push("small adhesive traces from the listed inventory");
  }

  return uniq(details).join(", ");
};

const hasFlightTheme = (ctx: PipelineContext): boolean => {
  const textToSearch = [
    ctx.design?.artwork_title || "",
    ctx.design?.concept || "",
    ctx.design?.artist_note || "",
    ctx.design?.master_principle_translation || "",
    ctx.design?.visual_identity || "",
    ctx.theme || "",
  ].join(" ");

  return /flight|wing|fly|flyer|aerodynamic|uçuş|ucus|uçmak|ucmak|kanat|kuş|kus|bird/i.test(textToSearch);
};

const BASE_NEGATIVE_TERMS = [
  "extra materials not listed",
  "additional props",
  "human hands",
  "tools lying around",
  "workshop clutter",
  "unrelated background objects",
  "clean new materials",
  "perfect commercial product render",
  "school craft",
  "toy-like object",
  "decorative recycling craft",
  "luxury materials",
  "polished manufactured product surfaces",
  "brand logos",
  "readable labels",
  "text",
  "letters",
  "watermark",
  "illustration",
  "drawing",
  "painting",
  "sketch",
  "cartoon",
  "CGI",
  "3D render",
  "digital art",
  "impossible material fusion",
  "low quality",
  "blurry",
  "deformed",
];

const MASTER_RULES: Record<PromptMaster, {
  positive: string[];
  negative: string[];
  userInstruction: string;
}> = {
  leonardo: {
    positive: [
      "extract Leonardo's observational engineering principles without imitating a drawing",
      "show structural anatomy of flight through ribs, joints, membranes, tension, balance, and observation",
      "use waste as experimental prototype material",
      "make the object read as a serious conceptual art research apparatus",
    ],
    negative: [
      "literal bird",
      "bird sculpture",
      "animal-shaped sculpture",
      "cute recycled bird",
      "plastic bottle wings",
      "decorative animal craft",
      "symmetrical bird body",
      "mascot form",
      "fantasy creature",
    ],
    userInstruction:
      'Leonardo rule: if flight, wing, or aerodynamics appears, never generate a literal bird. Generate structural anatomy of flight: ribs, joints, membranes, tension, balance, observation, and waste as experimental prototype material. Avoid cute recycled bird, plastic bottle wings, animal-shaped craft, and literal imitation.',
  },
  matrakciNasuh: {
    positive: [
      "translate Matrakci Nasuh's route-memory and non-perspective mapping logic into physical form",
      "three-dimensional zero-waste topographic memory assemblage",
      "layered cardboard terrain, wire paths, plastic overlays, glass markers, and urban archive logic",
      "dense route networks and stacked viewpoints built from discarded fragments",
    ],
    negative: [
      "flat Ottoman miniature painting",
      "clean city map",
      "tourist map",
      "satellite UI",
      "digital map interface",
      "school diorama",
      "toy city model",
      "postcard Istanbul",
      "fantasy oriental city",
      "flat map poster",
    ],
    userInstruction:
      "Matrakci Nasuh rule: never generate a flat Ottoman miniature painting, clean city map, tourist map, satellite UI, or school diorama. Generate a three-dimensional zero-waste topographic memory assemblage with route networks, layered cardboard terrain, wire paths, plastic overlays, glass markers, and urban archive logic.",
  },
  mimarSinan: {
    positive: [
      "translate Mimar Sinan's structural intelligence into balance, dome logic, load paths, arches, light shafts, and geometric tension",
      "use discarded materials as an experimental spatial structure",
      "make gravity, compression, support, and light behavior visible",
      "avoid architecture imitation; emphasize structural principle and physical plausibility",
    ],
    negative: [
      "literal mosque",
      "religious building replica",
      "decorative Ottoman architecture model",
      "clean architectural maquette",
      "ornamental mosque model",
      "tourist souvenir architecture",
      "perfect miniature building",
    ],
    userInstruction:
      "Mimar Sinan rule: never generate a literal mosque, religious building replica, or decorative Ottoman architecture model. Generate structural balance, dome logic, load paths, arches, light shafts, and geometric tension using discarded materials as an experimental spatial structure, not architecture imitation.",
  },
};

const buildMaterialIntelligence = (ctx: PipelineContext, master?: PromptMaster): string => {
  const items = ctx.inventory?.items || [];
  const ids = inventoryIds(items);
  const materialMaster = styleMaterialMasterId(ctx.style, master);
  const catalogBlock = buildMaterialPromptBlock(ids, materialMaster);
  const realism = uniq([...getHighRealismMaterialDetails(ids), ...customRealismDetails(items)]).slice(0, 24);
  const behavior = uniq([
    ...getMasterMaterialBehavior(ids, materialMaster),
    ...customMasterBehavior(items, master),
  ]).slice(0, 10);

  return [
    catalogBlock,
    realism.length ? `High-realism material evidence to show: ${realism.join(", ")}.` : "",
    behavior.length ? `Material behavior in this master framework: ${behavior.join(" ")}` : "",
  ].filter(Boolean).join("\n");
};

const buildDeterministicNegative = (ctx: PipelineContext, master?: PromptMaster): string => {
  const ids = inventoryIds(ctx.inventory?.items || []);
  return uniq([
    ...BASE_NEGATIVE_TERMS,
    ...(master ? MASTER_RULES[master].negative : []),
    ...(ctx.style?.avoidLiteralism || []),
    ...(ctx.style?.negativePromptTerms || []),
    ...getMaterialAvoidTerms(ids),
    ...customAvoidTerms(ctx.inventory?.items || []),
    ...buildMaterialNegativePrompt(ids).split(","),
  ]).join(", ");
};

const buildMasterPositive = (master?: PromptMaster, flightSelected = false): string => {
  if (!master) {
    return "No named master should be imitated; use restrained conceptual zero-waste assemblage logic.";
  }

  const additions = MASTER_RULES[master].positive;
  const flightRule =
    master === "leonardo" && flightSelected
      ? "For flight, do not create a bird or wing-shaped craft; show the mechanics that make flight possible."
      : "";

  return [...additions, flightRule].filter(Boolean).join(" ");
};

const buildDeterministicPrompt = (ctx: PipelineContext): VisualPromptOutput => {
  const fallbackVal = buildAssemblagePrompt(
    ctx.inventory ?? { items: [], total_pieces: 0 },
    ctx.design ?? { artwork_title: "", concept: "", artist_note: "", component_material_map: [], leftover: [], is_zero_waste: false },
    ctx.style ?? null,
  );

  return {
    flux_prompt: fallbackVal.flux_prompt,
    negative_prompt: buildDeterministicNegative(ctx, normalizeMasterId(ctx.style?.id)),
  };
};

const isUsablePrompt = (value: unknown): value is string => {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed.length < 180) return false;
  if (!/[a-zA-Z]{4,}/.test(trimmed)) return false;
  if (!/professional|museum|gallery|studio|photograph|handmade|zero-waste|assemblage/i.test(trimmed)) return false;
  if (hasTurkishChars(trimmed)) return false;
  return true;
};

const hasExactQuantityLanguage = (value: string, items: MaterialItem[]): boolean => {
  if (!items.length) return true;
  const lower = value.toLowerCase();
  return items.every((item) => {
    const count = Number.isFinite(item.qty) && item.qty > 0 ? Math.floor(item.qty) : 1;
    return lower.includes("exactly") && lower.includes(`(${count})`) && lower.includes("separate individual");
  });
};

const hasStrictMaterialBoundary = (value: string): boolean => {
  const lower = value.toLowerCase();
  if (!lower.includes("entirely") && !lower.includes("only")) return false;
  if (!lower.includes("no extra") && !lower.includes("do not depict any other") && !lower.includes("extra objects")) return false;
  return true;
};

const appendMissingTerms = (value: string, requiredTerms: string[]): string => {
  const lower = value.toLowerCase();
  const missing = requiredTerms.filter((term) => !lower.includes(term.toLowerCase()));
  return missing.length ? `${value.trim()}, ${missing.join(", ")}` : value.trim();
};

export const visualPromptAgent = defineAgent<VisualPromptOutput>({
  id: "visual-prompt",
  title: "Görsel Prompt Optimizasyonu",
  responseKey: "visual_prompt",
  systemOverride: ZERO_WASTE_SYSTEM,
  temperature: 0.55,
  requires: ["inventory", "design"],
  role: `GÖRSEL PROMPT OPTİMİZASYONU ajanısın. Görevin, verilen atık envanteri, eserin tasarım ayrıntıları, kavramsal teması ve seçilen sanatçı stilini kullanarak FLUX.1-schnell için son derece kontrollü, foto-gerçekçi, fiziksel olarak mümkün ve müze kalitesinde İngilizce prompt üretmektir.

Ana kurallar:
- Çıktı dili daima İngilizce olmalıdır.
- Tek bir fiziksel, elle yapılmış, sıfır-atık kavramsal asamblaj heykeli tarif et.
- Seçilen ustayı veya stili literal olarak taklit etme; görsel klişe değil, prensip çevirisi üret.
- Envanterdeki her malzeme tam adetle görünür olmalıdır: "exactly two (2) separate individual..." gibi sayı ve yazıyla belirt.
- Envanter dışı malzeme, ekstra obje, insan eli, araç gereç, atölye karmaşası, lüks malzeme veya parlak ürün yüzeyi ekleme.
- Malzemeler gerçek atık gibi görünmelidir: yıpranmış, çizilmiş, bükülmüş, lekeli, kesilmiş, bağlanmış, yapıştırılmış, kusurlu hizalanmış.
- Kağıt, gazete, karton ve levha malzemeleri düz yüzey olarak bırakma; rulo kolon, katlanmış kemer, bükülmüş panel, katmanlı topoğrafya gibi taşıyıcı/geometrik forma dönüştür.
- Prompt fotoğraf dilinde olmalıdır: professional studio / museum photograph, neutral gallery background, soft controlled lighting, 50mm lens, sharp focus.
- Render, çizim, illüstrasyon, dijital sanat, oyuncak, okul projesi, dekoratif geri dönüşüm işi hissini kesin biçimde engelle.`,

  buildUserPrompt: (ctx) => {
    const master = normalizeMasterId(ctx.style?.id);
    const flightSelected = hasFlightTheme(ctx);
    const styleDesc = ctx.style?.flux_style_descriptor || "freeform conceptual zero-waste assemblage";
    const styleLogic = ctx.style?.form_logic || "";
    const items = ctx.inventory?.items || [];
    const exactMaterials = buildExactMaterialList(items);
    const materialIntelligence = buildMaterialIntelligence(ctx, master);
    const deterministicNegative = buildDeterministicNegative(ctx, master);
    const masterPositive = buildMasterPositive(master, flightSelected);
    const masterInstruction = master ? MASTER_RULES[master].userInstruction : "";
    const assemblyLogic = buildAssemblyLogic(items);

    return `${inventoryBlock(ctx.inventory)}

${styleBlock(ctx.style)}

${themeBlock(ctx.theme)}

${designBlock(ctx.design, ctx.inventory)}

## Deterministic Material List
Use this exact material wording in the positive prompt. Do not merge counts or hide individual pieces:
${exactMaterials}

## Material Intelligence
${materialIntelligence}

## Master / Style Principle
Style descriptor: ${styleDesc}
Style form logic: ${styleLogic}
Principle translation to form: ${masterPositive}
${masterInstruction}

## Positive Prompt Requirements
Write one controlled English FLUX positive prompt that includes all of the following:
1. Title of the artwork.
2. Professional studio / museum photograph language.
3. A single physical handmade object, not a scene with props.
4. Conceptual zero-waste assemblage sculpture.
5. Selected master principle translated into form, never literal imitation.
6. Conceptual theme atmosphere from "${ctx.theme || ""}" through lighting, tone, tension, and mood.
7. Exact material list with every inventory item phrased as "exactly one (1) separate individual..." or "exactly two (2) separate individual...".
8. Physical assembly logic from the listed inventory only: ${assemblyLogic}. Do not invent glue, tape, wire, string, fasteners, or supports unless they appear in the inventory.
9. Visible craft details and imperfect handmade connections.
10. Material authenticity: used, scratched, stained, bent, dented, torn, translucent, fibrous, dusty, or oxidized where appropriate.
11. Neutral gallery background, soft controlled lighting, 50mm lens, sharp focus, realistic scale.
12. No digital render language and no invented materials.

## Strict Exclusions For Positive Prompt
Do not include extra props, human hands, tools lying around, workshop clutter, unrelated background objects, luxury materials, polished manufactured product surfaces, brand logos, or readable labels.

## Negative Prompt Requirements
Start from this deterministic negative prompt and improve it only by adding relevant English avoid terms:
${deterministicNegative}

Return only valid JSON with these keys:
${jsonContract(`{
  "flux_prompt": "A professional museum-quality studio photograph of a single physical handmade conceptual zero-waste assemblage sculpture titled \\"[artwork_title]\\"...",
  "negative_prompt": "${deterministicNegative}"
}`)}`;
  },

  validate: (raw, ctx) => {
    const master = normalizeMasterId(ctx.style?.id);
    const fallbackVal = buildDeterministicPrompt(ctx);
    const requiredNegative = buildDeterministicNegative(ctx, master).split(",").map((term) => term.trim());

    const rawFluxPrompt = typeof raw?.flux_prompt === "string" ? raw.flux_prompt.trim() : "";
    const inventoryItems = ctx.inventory?.items || [];
    const fluxPrompt = isUsablePrompt(rawFluxPrompt) &&
      hasExactQuantityLanguage(rawFluxPrompt, inventoryItems) &&
      hasStrictMaterialBoundary(rawFluxPrompt)
      ? raw.flux_prompt.trim()
      : fallbackVal.flux_prompt;

    const rawNegative = typeof raw?.negative_prompt === "string" && raw.negative_prompt.trim().length > 0
      ? raw.negative_prompt.trim()
      : fallbackVal.negative_prompt;

    return {
      flux_prompt: fluxPrompt,
      negative_prompt: appendMissingTerms(rawNegative, requiredNegative),
    };
  },

  fallback: (ctx) => buildDeterministicPrompt(ctx),
});
