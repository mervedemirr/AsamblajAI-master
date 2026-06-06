import { getArchetype, getDomainMeta, getThemeLens } from "../archetypes";
import { THEMES } from "../types";
import type { AIAgeSpeculation } from "../types";
import { defineAgent } from "./system";
import { themeBlock, jsonContract, asContext, ensureString, ensureObject } from "./skills";
import type { PipelineContext } from "./types";

/**
 * 3. AI AGE SPECULATION AGENT
 * Genom + evrimden yola çıkarak AI çağında ortaya çıkabilecek
 * spekülatif, sergilenebilir kavramsal sanat nesnesini önerir.
 */

const speculationFallback = (ctx: PipelineContext): AIAgeSpeculation => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);
  const t = THEMES[ctx.theme];

  return {
    ai_age_artifact: {
      title: `${archetype.shortName} / ${domainMeta.tr} / ${t.tr} Spekülasyonu`,
      type: "Araştırma tabanlı kavramsal sanat sistemi",
      description: `${domainMeta.researchSeed} bilgisini ${getThemeLens(
        ctx.master,
        ctx.theme
      )} merceğiyle okuyan; geçmiş arşivi, endüstriyel dönüşümü ve AI çağındaki veri davranışını aynı yüzeyde birleştiren spekülatif çalışma.`,
      why_it_is_ai_age:
        "Çünkü eser sabit bir temsil yerine arşiv, tema ve alan bilgisini modelleyen; değişken veri katmanlarıyla yeniden yorumlanabilen bir düşünce sistemi olarak kurulur.",
      conceptual_question: `${archetype.shortName} bugün ${domainMeta.tr.toLowerCase()} alanını üretseydi, ${t.tr} temasını hangi veri, mekan ve bellek davranışına dönüştürürdü?`,
    },
  };
};

export const speculationAgent = defineAgent<AIAgeSpeculation>({
  id: "speculation",
  title: "AI Age Speculation",
  responseKey: "speculation",
  temperature: 0.8,
  requires: ["genome", "evolution"],
  role: `AI AGE SPECULATION ajanısın. Genom ve evrim haritasından yola çıkarak AI çağında doğabilecek
spekülatif bir kavramsal-endüstriyel sanat NESNESİ önerirsin. Gerçek ürün olmak zorunda değil; sergilenebilir bir artifact olmalı.`,
  buildUserPrompt: (ctx) => `${themeBlock(ctx.theme, ctx.master)}

Aşağıdaki genom ve evrim haritasından yola çıkarak, AI çağında ortaya çıkabilecek kavramsal-endüstriyel SANAT NESNESİNİ öner.
Nesne sergilenebilir spekülatif bir artifact olmalı ve '${THEMES[ctx.theme].tr}' temasını taşımalı.

GENOM:
${asContext(ctx.genome)}

EVRİM HARİTASI:
${asContext(ctx.evolution)}

${jsonContract(`{
  "ai_age_artifact": {
    "title": "Eserin çarpıcı adı",
    "type": "Eserin türü (örn. conceptual industrial art object)",
    "description": "Teknik + sanatsal tanım, 2-3 cümle",
    "why_it_is_ai_age": "Neden salt mekanik/dijital değil de spesifik olarak AI çağı düşüncesi olduğu",
    "conceptual_question": "İzleyiciyi sarsacak kışkırtıcı felsefi soru"
  }
}`)}`,
  validate: (raw, ctx) => {
    const fb = speculationFallback(ctx).ai_age_artifact;
    const obj = ensureObject(raw?.ai_age_artifact, {} as Record<string, any>);
    return {
      ai_age_artifact: {
        title: ensureString(obj.title, fb.title),
        type: ensureString(obj.type, fb.type),
        description: ensureString(obj.description, fb.description),
        why_it_is_ai_age: ensureString(obj.why_it_is_ai_age, fb.why_it_is_ai_age),
        conceptual_question: ensureString(obj.conceptual_question, fb.conceptual_question),
      },
    };
  },
  fallback: speculationFallback,
});
