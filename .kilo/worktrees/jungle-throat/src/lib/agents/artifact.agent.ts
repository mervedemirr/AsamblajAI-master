import { getArchetype, getDomainMeta, getThemeLens } from "../archetypes";
import { THEMES } from "../types";
import type { ArtifactProposal, VisualLanguage } from "../types";
import { defineAgent } from "./system";
import {
  themeBlock,
  skillBlock,
  masterStyleTokensLine,
  industrialBlock,
  industrialMasterName,
  jsonContract,
  asContext,
  ensureString,
  ensureObject,
  SYNTHESIS_BALANCE_RULES,
} from "./skills";
import type { PipelineContext } from "./types";

/**
 * 4. ARTIFACT AGENT
 * AI çağı önerisini sergilenebilir TEK bir kavramsal sanat eserine dönüştürür:
 * başlık, manifesto, üç panelli görsel dil ve İngilizce FLUX promptu.
 */

const artifactFallback = (ctx: PipelineContext): ArtifactProposal => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);
  const t = THEMES[ctx.theme];
  const visualRefs = archetype.archive.visual_references.join(", ");
  const conceptAngles = domainMeta.conceptAngles.join(", ");
  const styleTokens = masterStyleTokensLine(ctx.master, ctx.domain);
  const styleSuffix = styleTokens ? ` Left panel rendered with the researched visual signature of ${archetype.shortName}: ${styleTokens}.` : "";
  const indName = industrialMasterName(ctx.master, ctx.domain);
  const indPrefix = indName ? `${indName} eliyle: ` : "";

  return {
    artifact_title: `${archetype.shortName}: ${domainMeta.tr} İçin ${t.tr} Atlası`,
    manifesto: `${archetype.name} burada bir stil referansı değil, düşünme motorudur. ${domainMeta.researchSeed} arşivi ${getThemeLens(
      ctx.master,
      ctx.theme
    )} gerilimiyle yeniden okunur ve AI çağında kavramsal sanat için yaşayan bir araştırma yüzeyine dönüşür.`,
    visual_language: {
      layout: "Üç panelli müze posteri: tarihsel arşiv, endüstriyel dönüşüm, AI çağı spekülasyonu.",
      past_panel: `${archetype.period} referansları: ${visualRefs}.`,
      industrial_panel: `${indPrefix}${domainMeta.tr} bilgisinin ölçü, altyapı, standart ve sistem diyagramına dönüşmüş hali.`,
      ai_panel: `${conceptAngles} kavramlarını veri katmanları, üretken yüzeyler ve tema duyarlı ışık/harita/strüktür diliyle gösteren gelecek paneli.`,
      color_logic: "Koyu müze zemini, arşiv sıcaklığı, teknik çizgi kontrastı ve AI çağını belirten kontrollü ışık vurguları.",
      composition_logic: "Soldan sağa arşivden sisteme, sistemden spekülasyona ilerleyen okunaklı evrim hattı.",
    },
    visual_prompt: `Museum-grade conceptual triptych poster about ${archetype.name}, ${domainMeta.tr}, and ${t.en}. Left panel: ${archetype.period} research archive, ${visualRefs}. Center panel: industrial transformation of ${domainMeta.label}, precise technical diagrams and infrastructure logic. Right panel: AI-age speculative conceptual art system, ${conceptAngles}, data layers, adaptive generative interface, dark museum background, high detail, no readable text.${styleSuffix}`,
  };
};

export const artifactAgent = defineAgent<ArtifactProposal>({
  id: "artifact",
  title: "Artifact Concept",
  responseKey: "artifact",
  temperature: 0.85,
  requires: ["genome", "evolution", "speculation"],
  role: `ARTIFACT ajanısın. Spekülasyonu sergilenebilir TEK bir kavramsal sanat eserine dönüştürürsün:
güçlü başlık, sarsıcı manifesto, üç zamanı tek triptik kompozisyonda birleştiren görsel dil ve bütünlüklü bir İngilizce FLUX promptu.`,
  buildUserPrompt: (ctx) => {
    const domainMeta = getDomainMeta(ctx.master, ctx.domain);
    const research = skillBlock(ctx.master, ctx.domain);
    const styleTokens = masterStyleTokensLine(ctx.master, ctx.domain);
    const styleLine = styleTokens
      ? `\n\nSOL PANEL GÖRSEL İMZASI (taranmış araştırmadan — past_panel ve visual_prompt'un sol panelinde kullan): ${styleTokens}`
      : "";
    const industrial = industrialBlock(ctx.master, ctx.domain);
    const industrialLine = industrial
      ? `\n\n${industrial}\nORTA PANEL (industrial_panel) bu GERÇEK halefi ADIYLA anmalı; jenerik "endüstriyel dönem" deme.`
      : "";
    return `${themeBlock(ctx.theme, ctx.master)}${research ? `\n\n${research}` : ""}${styleLine}${industrialLine}

${SYNTHESIS_BALANCE_RULES}

Aşağıdaki AI çağı önerisini, SERGİLENEBİLİR TEK BİR KAVRAMSAL SANAT ESERİNE dönüştür.
Eser üç zamanı (geçmiş ustanın tohumu / endüstriyel karşılık / AI çağı) tek bir triptik kompozisyonda birleştirmeli.
Görsel dilin MERKEZİNDE ustanın düşünce prensibinin '${domainMeta.tr}' alanındaki formu ve evrimi olmalı; '${THEMES[ctx.theme].tr}' teması bu formu saran atmosfer/ışık/duygu katmanı olarak işlenmeli — literal konu olarak değil.

GENOM: ${asContext(ctx.genome)}
EVRİM: ${asContext(ctx.evolution)}
SPEKÜLASYON: ${asContext(ctx.speculation)}

visual_prompt çok önemli: tek, bütünlüklü, İngilizce bir FLUX promptu olmalı. Üç panelli müze posteri estetiği,
güçlü sanat yönetimi, net ışık, derinlik, OKUNABİLİR METİN İÇERMESİN (sadece soyut etiketler).

${jsonContract(`{
  "artifact_title": "Eser Başlığı (Türkçe, edebi)",
  "manifesto": "Kısa, iddialı, sarsıcı manifesto (3-4 cümle)",
  "visual_language": {
    "layout": "three-panel triptych museum poster",
    "past_panel": "Sol panel: geçmiş ustanın tohumu — görsel açıklama",
    "industrial_panel": "Orta panel: endüstriyel karşılık — GERÇEK halefi adıyla anan görsel açıklama",
    "ai_panel": "Sağ panel: AI çağı nesnesi — görsel açıklama",
    "color_logic": "Renk paletinin temayla ilişkili mantığı",
    "composition_logic": "Kompozisyonun felsefi mantığı (soldan sağa evrim)"
  },
  "visual_prompt": "Detaylı, bütünlüklü İngilizce FLUX promptu. ÖZNE: ustanın prensibi × '${domainMeta.tr}' alanı × evrim. Tema yalnızca atmosfer kancası: ${THEMES[ctx.theme].promptHook}"
}`)}`;
  },
  validate: (raw, ctx) => {
    const fb = artifactFallback(ctx);
    const vl = ensureObject(raw?.visual_language, {} as Partial<VisualLanguage>);
    return {
      artifact_title: ensureString(raw?.artifact_title, fb.artifact_title),
      manifesto: ensureString(raw?.manifesto, fb.manifesto),
      visual_language: {
        layout: ensureString(vl.layout, fb.visual_language.layout),
        past_panel: ensureString(vl.past_panel, fb.visual_language.past_panel),
        industrial_panel: ensureString(vl.industrial_panel, fb.visual_language.industrial_panel),
        ai_panel: ensureString(vl.ai_panel, fb.visual_language.ai_panel),
        color_logic: ensureString(vl.color_logic, fb.visual_language.color_logic),
        composition_logic: ensureString(vl.composition_logic, fb.visual_language.composition_logic),
      },
      visual_prompt: ensureString(raw?.visual_prompt, fb.visual_prompt),
    };
  },
  fallback: artifactFallback,
});
