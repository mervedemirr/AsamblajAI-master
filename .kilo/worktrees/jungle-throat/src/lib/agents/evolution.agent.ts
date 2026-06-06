import { getArchetype, getDomainMeta } from "../archetypes";
import { THEMES } from "../types";
import type { EvolutionMap, EvolutionStage } from "../types";
import { defineAgent } from "./system";
import {
  themeBlock,
  jsonContract,
  asContext,
  ensureString,
  industrialBlock,
  industrialMasterName,
} from "./skills";
import type { PipelineContext } from "./types";

/**
 * 2. HISTORICAL EVOLUTION AGENT
 * Genomdaki prensibin tarihsel/endüstriyel evrimini üç aşamada çıkarır.
 */

/** Bağlama duyarlı, üç aşamalı yedek evrim haritası. */
const evolutionFallback = (ctx: PipelineContext): EvolutionMap => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);
  const t = THEMES[ctx.theme];
  const indName = industrialMasterName(ctx.master, ctx.domain);

  return {
    industrial_evolution: [
      {
        era: archetype.period,
        form: `${archetype.shortName} araştırma zemini: ${domainMeta.researchSeed}`,
        principle_shift: `${archetype.genomePrinciples[0]} prensibi ${domainMeta.tr.toLowerCase()} alanında okunur.`,
      },
      {
        era: indName ? `19-20. yüzyıl: ${indName}` : "19-20. yüzyıl endüstriyel ölçek",
        form: `${indName ? `${indName} eliyle ` : ""}${domainMeta.tr} bilgisinin standart, ölçülebilir ve altyapısal sisteme dönüşmesi.`,
        principle_shift:
          "Tekil ustalık bilgisinden tekrar edilebilir mühendislik ve kurumsal üretim mantığına geçiş.",
      },
      {
        era: "AI çağı",
        form: `${domainMeta.tr} alanının sensör, veri, model ve üretken simülasyonla yaşayan bir arayüze dönüşmesi.`,
        principle_shift: `${t.tr} teması artık dekoratif değil; sistemin hangi bağı, hafızayı veya çözülmeyi önemseyeceğini belirleyen seçim mantığıdır.`,
      },
    ],
    evolution_summary: `${archetype.name} için ${domainMeta.tr} alanı, tarihsel araştırma arşivinden endüstriyel sisteme ve oradan AI çağında tema duyarlı kavramsal sanat nesnesine evrilir.`,
  };
};

const normalizeStages = (value: unknown): EvolutionStage[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((s: any) => ({
      era: ensureString(s?.era, ""),
      form: ensureString(s?.form, ""),
      principle_shift: ensureString(s?.principle_shift, ""),
    }))
    .filter((s) => s.era || s.form);
};

export const evolutionAgent = defineAgent<EvolutionMap>({
  id: "evolution",
  title: "Historical Evolution",
  responseKey: "evolution",
  temperature: 0.6,
  requires: ["genome"],
  role: `HISTORICAL EVOLUTION ajanısın. Genomdaki düşünce prensibinin tarihsel ve endüstriyel evrimini
ciddi bir tasarım-tarihi perspektifiyle çıkarırsın. Eğlence değil, kanıtlı dönüşüm anlatısı kurarsın.`,
  buildUserPrompt: (ctx) => {
    const industrial = industrialBlock(ctx.master, ctx.domain);
    const industrialLine = industrial
      ? `\n\n${industrial}\nENDÜSTRİYEL standartlaşma aşamasında bu GERÇEK halefi ADIYLA an; jenerik "endüstriyel dönem" yazma.`
      : "";
    return `${themeBlock(ctx.theme, ctx.master)}${industrialLine}

Aşağıdaki düşünce prensibinin tarihsel/endüstriyel evrimini çıkar. Evrimi '${THEMES[ctx.theme].tr}' teması ışığında oku.

GEÇMİŞ USTA GENOMU:
${asContext(ctx.genome)}

Tam olarak şu üç aşamayı içermeli:
- erken deneysel aşama (yaklaşık 18-19. yy)
- endüstriyel standartlaşma (20. yy)
- dijital/otonom sistemlere geçiş (21. yy başı)

${jsonContract(`{
  "industrial_evolution": [
    { "era": "Dönem adı", "form": "Aldığı somut endüstriyel/tasarımsal form", "principle_shift": "Düşünsel kayma ve vardığı nokta" }
  ],
  "evolution_summary": "Evrimin tek cümlelik, vurucu özeti"
}`)}`;
  },
  validate: (raw, ctx) => {
    const stages = normalizeStages(raw?.industrial_evolution);
    if (!stages.length) return evolutionFallback(ctx);
    return {
      industrial_evolution: stages,
      evolution_summary: ensureString(
        raw?.evolution_summary,
        evolutionFallback(ctx).evolution_summary
      ),
    };
  },
  fallback: evolutionFallback,
});
