import type { WasteInventory, MaterialItem, MaterialSafetyLevel } from "../types";
import { defineAgent } from "./system";
import { ZERO_WASTE_SYSTEM, jsonContract } from "./skills";
import type { PipelineContext } from "./types";

/**
 * MATERIAL INTELLIGENCE ANALYZER AGENT (Zero-Waste Atelier · 1/3)
 * ----------------------------------------------------------------
 * Raw input has already been normalized into a canonical WasteInventory by
 * material-engine.normalize(). This agent enriches only existing "custom:" items
 * that were not found in the material catalog.
 *
 * It adds conservative material intelligence for physical plausibility, safety
 * awareness, conceptual interpretation, and photoreal prompt generation. It must
 * never add, remove, rename, or re-quantify inventory items.
 */

const FORM_VALUES = new Set([
  "container", "sheet", "tube", "wire", "rigid", "granular", "fabric", "organic", "unknown",
]);

const SAFETY_VALUES = new Set([
  "safe", "handle_with_care", "sharp", "toxic_risk", "electronic_risk", "biohazard_risk",
]);

const MASTER_KEYS = ["leonardo", "matrakciNasuh", "mimarSinan"] as const;

const WEAK_DESCRIPTOR_PATTERNS = [
  /^a discarded object$/i,
  /^discarded object$/i,
  /^some material$/i,
  /^unknown material$/i,
  /^waste material$/i,
  /^trash$/i,
  /^garbage$/i,
  /toy-like/i,
  /school craft/i,
  /brand logo/i,
];

type MasterBehaviorHints = NonNullable<MaterialItem["master_behavior_hints"]>;

const safeString = (value: unknown, fallback: string, maxLength = 180): string => {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLength);
};

const safeStringArray = (value: unknown, fallback: string[], max = 6, maxLength = 120): string[] => {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((item) => item.slice(0, maxLength));
  return Array.from(new Set(cleaned)).slice(0, max);
};

const safeForm = (value: unknown, fallback: MaterialItem["form"]): MaterialItem["form"] =>
  typeof value === "string" && FORM_VALUES.has(value)
    ? value as MaterialItem["form"]
    : fallback;

const safeSafetyLevel = (value: unknown): MaterialSafetyLevel | undefined =>
  typeof value === "string" && SAFETY_VALUES.has(value)
    ? value as MaterialSafetyLevel
    : undefined;

const safeMasterBehaviorHints = (value: unknown): MasterBehaviorHints | undefined => {
  if (!value || typeof value !== "object") return undefined;
  const source = value as Record<string, unknown>;
  const hints: MasterBehaviorHints = {};

  for (const key of MASTER_KEYS) {
    const lines = safeStringArray(source[key], [], 3, 160);
    if (lines.length) hints[key] = lines;
  }

  return Object.keys(hints).length ? hints : undefined;
};

const defaultProperties = (item: MaterialItem): string[] =>
  item.properties.length ? item.properties : ["used", "discarded", "imperfect"];

const defaultPhotoDescriptor = (item: MaterialItem): string =>
  item.photo_descriptor || `a used custom discarded material labeled "${item.label}" with worn, imperfect surfaces`;

const safeDescriptor = (value: unknown, fallback: string, maxLength = 180): string => {
  const descriptor = safeString(value, fallback, maxLength);
  return WEAK_DESCRIPTOR_PATTERNS.some((pattern) => pattern.test(descriptor))
    ? fallback
    : descriptor;
};

/** Safely applies raw LLM enrichment only to existing custom inventory items. */
const applyCustomFills = (raw: unknown, ctx: PipelineContext): WasteInventory => {
  const inventory = ctx.inventory ?? { items: [], total_pieces: 0 };
  const fills: Record<string, Record<string, unknown>> = {};
  const rawObject = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};

  if (Array.isArray(rawObject.items)) {
    for (const fill of rawObject.items) {
      if (!fill || typeof fill !== "object") continue;
      const fillObject = fill as Record<string, unknown>;
      if (typeof fillObject.id === "string" && fillObject.id.startsWith("custom:")) {
        fills[fillObject.id] = fillObject;
      }
    }
  }

  const items: MaterialItem[] = inventory.items.map((it) => {
    if (!it.id.startsWith("custom:")) return it;
    const f = fills[it.id];
    const form = safeForm(f?.form, it.form || "unknown");
    const properties = safeStringArray(f?.properties, defaultProperties(it), 6, 60);
    const photo = safeDescriptor(f?.photo_descriptor, defaultPhotoDescriptor(it), 180);
    const usedCondition = safeString(
      f?.used_condition_descriptor,
      it.used_condition_descriptor || `used, worn, imperfect ${photo}`,
      220,
    );

    return {
      ...it,
      form,
      properties,
      photo_descriptor: photo,
      used_condition_descriptor: usedCondition,
      material_family_guess: safeString(
        f?.material_family_guess,
        it.material_family_guess || "unknown",
        40,
      ),
      safety_level: safeSafetyLevel(f?.safety_level) || it.safety_level,
      fabrication_affordances: safeStringArray(
        f?.fabrication_affordances,
        it.fabrication_affordances || ["can be integrated with visible handmade joints"],
        6,
        120,
      ),
      conceptual_roles: safeStringArray(
        f?.conceptual_roles,
        it.conceptual_roles || ["discarded material memory", "zero-waste assemblage element"],
        6,
        120,
      ),
      high_realism_details: safeStringArray(
        f?.high_realism_details,
        it.high_realism_details || ["worn edges", "dust", "scratches", "uneven surface"],
        8,
        100,
      ),
      avoid_terms: safeStringArray(
        f?.avoid_terms,
        it.avoid_terms || ["clean new object", "perfect product render", "toy-like object"],
        8,
        100,
      ),
      master_behavior_hints: safeMasterBehaviorHints(f?.master_behavior_hints) || it.master_behavior_hints,
    };
  });

  return {
    items,
    total_pieces: items.reduce((s, it) => s + it.qty, 0),
    notes: inventory.notes,
  };
};

export const wasteAnalyzerAgent = defineAgent<WasteInventory>({
  id: "waste-analyzer",
  title: "Malzeme Zekası Çözümleyici",
  responseKey: "inventory",
  systemOverride: ZERO_WASTE_SYSTEM,
  temperature: 0.2,
  requires: ["inventory"],
  role: `You are the MATERIAL INTELLIGENCE ANALYZER for a serious zero-waste conceptual art pipeline.
You analyze ONLY inventory items whose id starts with "custom:" because they were not matched by the catalog.

Your job is to enrich unknown discarded materials with physically plausible, safety-aware, prompt-ready metadata:
form, material qualities, English photoreal descriptors, fabrication affordances, conceptual roles, realism details,
negative avoid terms, and master-specific behavior hints.

Hard constraints:
- Do not add inventory items.
- Do not remove inventory items.
- Do not change ids, labels, quantities, or units.
- Do not rename canonical catalog items.
- Do not enrich non-custom items.
- Avoid generic "discarded object", fantasy material, impossible fusion, childish recycling craft language,
  decorative-only readings, brand names, readable logos, and toy-like descriptions.`,
  buildUserPrompt: (ctx) => {
    const customs = (ctx.inventory?.items ?? []).filter((it) => it.id.startsWith("custom:"));
    const list = customs.map((it) => [
      `- id="${it.id}"`,
      `label="${it.label}"`,
      `qty=${it.qty}`,
      `unit="${it.unit}"`,
      `current_form="${it.form}"`,
      `current_photo_descriptor="${it.photo_descriptor || ""}"`,
    ].join(" | ")).join("\n");

    return `The following custom materials were not matched in the waste catalog. Enrich ONLY these existing ids.
Labels may be Turkish. All prompt-facing fields must be English and concrete.

${list || "(custom yok)"}

Allowed form values: container, sheet, tube, wire, rigid, granular, fabric, organic, unknown.
Allowed safety_level values: safe, handle_with_care, sharp, toxic_risk, electronic_risk, biohazard_risk.

Material reasoning standards:
- photo_descriptor must be short, English, recognizable, and visually inspectable.
- used_condition_descriptor should include wear, dirt, dents, stains, oxidation, tears, scratches, or age when plausible.
- fabrication_affordances must describe real assemblage actions: tying, wiring, layering, piercing, acting as a joint, shell, membrane, spacer, weight, armature, or surface.
- conceptual_roles must support serious zero-waste conceptual art: ecological memory, industrial residue, civic trace, bodily memory, repair culture, obsolete technology, structural symbol.
- high_realism_details should help FLUX show real material evidence.
- avoid_terms must prevent clean products, school craft, decorative recycling craft, toy-like objects, logos, readable labels, and impossible material fusion.
- master_behavior_hints must be specific to:
  leonardo: mechanics, joints, ribs, observation, prototype logic, not literal birds.
  matrakciNasuh: route memory, non-perspective topographic layers, urban archive, not flat decorative miniature.
  mimarSinan: load paths, arches, domes, light filtering, structural rhythm, not mosque imitation.

Return one object per provided custom id. Do not invent ids.

${jsonContract(`{
  "items": [
    {
      "id": "custom:...",
      "form": "rigid",
      "properties": ["rigid", "metallic", "worn"],
      "photo_descriptor": "a rusted metal gear",
      "used_condition_descriptor": "used, scratched, oxidized, dusty rusted metal gear",
      "material_family_guess": "metal",
      "safety_level": "handle_with_care",
      "fabrication_affordances": ["can be wired as a joint", "can act as a small weight", "can be tied through openings"],
      "conceptual_roles": ["mechanical memory", "industrial residue", "load-bearing symbol"],
      "high_realism_details": ["rust patches", "scratched edges", "dust in grooves", "uneven worn surface"],
      "avoid_terms": ["clean new gear", "perfect product render", "toy-like object"],
      "master_behavior_hints": {
        "leonardo": ["use as a mechanical joint or prototype detail, not as decoration"],
        "matrakciNasuh": ["use as a route marker or urban memory node"],
        "mimarSinan": ["use as a small structural rhythm or load marker"]
      }
    }
  ]
}`)}`;
  },
  validate: (raw, ctx) => applyCustomFills(raw, ctx),
  fallback: (ctx) => applyCustomFills({}, ctx),
});
