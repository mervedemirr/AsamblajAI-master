import { getArchetype, getDomainMeta, getThemeLens } from "../archetypes";
import { THEMES } from "../types";
import type { MasterGenome } from "../types";
import { defineAgent } from "./system";
import {
  themeBlock,
  archiveBlock,
  skillBlock,
  jsonContract,
  ANTI_IMITATION_RULES,
  ensureString,
  ensureStringArray,
} from "./skills";
import type { PipelineContext } from "./types";

/**
 * 1. MASTER GENOME AGENT
 * Ustanın bir alandaki düşünce DNA'sını çıkarır — biyografik taklit değil,
 * üretim/düşünme mantığı.
 */

/** Ham çıktıyı her zaman tam, kanonik bir genome'a dönüştürür. */
const buildGenome = (raw: any, ctx: PipelineContext): MasterGenome => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);

  return {
    master: archetype.name,
    master_id: ctx.master,
    domain: ctx.domain,
    theme: ctx.theme,
    concept_archive: archetype.archive,
    core_principles: ensureStringArray(raw?.core_principles, archetype.genomePrinciples),
    historical_seed: ensureString(raw?.historical_seed, domainMeta.researchSeed),
    original_question: ensureString(
      raw?.original_question,
      `${archetype.shortName}, ${domainMeta.tr.toLowerCase()} alanını ${THEMES[ctx.theme].tr} temasıyla AI çağında nasıl yeni bir kavramsal sanat sistemine dönüştürür?`
    ),
    theme_tension: ensureString(raw?.theme_tension, getThemeLens(ctx.master, ctx.theme)),
  };
};

export const masterGenomeAgent = defineAgent<MasterGenome>({
  id: "master-genome",
  title: "Master Genome",
  responseKey: "genome",
  temperature: 0.55,
  requires: [],
  role: `MASTER GENOME ajanısın. Bir ustanın seçilen alandaki düşünce DNA'sını çıkarırsın.
Kişilik/biyografi simülasyonu yapmazsın; ustanın üretim ve düşünme mantığını, seçilen temayla girdiği gerilim üzerinden okursun.`,
  buildUserPrompt: (ctx) => {
    const archetype = getArchetype(ctx.master);
    const domainMeta = getDomainMeta(ctx.master, ctx.domain);
    const research = skillBlock(ctx.master, ctx.domain);
    return `${themeBlock(ctx.theme, ctx.master)}

${archiveBlock(ctx.master, ctx.domain)}${research ? `\n\n${research}` : ""}

${ANTI_IMITATION_RULES}

${archetype.name}'nin '${domainMeta.tr}' alanındaki düşünce DNA'sını çıkar. Biyografik taklit veya kişilik simülasyonu yapma.
Önemli olan: ustanın bu alandaki üretim/düşünme mantığının, '${THEMES[ctx.theme].tr}' temasıyla nasıl gerilime girdiğidir.
Araştırma arşivindeki somut tarihsel tohumları ve kavramsal sanat yönlerini kullan; alan ve tema etkisi genel süs olarak kalmasın.

${jsonContract(`{
  "core_principles": ["3-4 öz prensip, kısa ve güçlü"],
  "historical_seed": "Somut tarihsel başlangıç noktası: ${domainMeta.researchSeed}",
  "original_question": "Ustanın bu alanda sorduğu büyük, orijinal soru",
  "theme_tension": "Bu prensibin '${THEMES[ctx.theme].tr}' temasıyla kesiştiği nokta — tek güçlü cümle"
}`)}`;
  },
  validate: (raw, ctx) => buildGenome(raw, ctx),
  fallback: (ctx) => buildGenome({}, ctx),
});
