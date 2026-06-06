import { getArchetype, getDomainMeta } from "../archetypes";
import { THEMES } from "../types";
import type { Critique } from "../types";
import { defineAgent } from "./system";
import { themeBlock, jsonContract, asContext, ensureString } from "./skills";
import type { PipelineContext } from "./types";

/**
 * 5. CRITIC AGENT
 * Üretilen eseri dürüstçe eleştirir: gerçekten yeni mi yoksa remix mi,
 * tema derinlik mi kattı yoksa süs mü kaldı, AI burada sanatçı mı araç mı.
 */

const critiqueFallback = (ctx: PipelineContext): Critique => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);
  const t = THEMES[ctx.theme];

  return {
    is_it_new: `Tamamen sıfırdan yeni değildir; ${archetype.name}, ${domainMeta.tr} ve ${t.tr} ayrı ayrı bilinen katmanlardır. Yenilik, bu üç katmanın araştırma arşivi üzerinden tek bir AI çağı kavramsal sanat sisteminde bağlanmasıdır.`,
    risk: "Arketipi yalnızca görsel stile indirgeme ve temayı dekoratif atmosfer olarak kullanma riski vardır. Bu yüzden çıktı arşiv, alan ve tema ilişkisini açıkça göstermelidir.",
    strength: `${archetype.shortName} seçimi alan bilgisini değiştirir; ${domainMeta.researchSeed} doğrudan kavramsal yönü belirler ve tema sistemin gerilimini kurar.`,
    final_question: `${archetype.shortName} için ${domainMeta.tr.toLowerCase()} alanında ${t.tr} teması gerçekten yapıyı değiştiriyor mu, yoksa sadece yüzey estetiği mi ekliyor?`,
  };
};

export const criticAgent = defineAgent<Critique>({
  id: "critic",
  title: "Self Critique",
  responseKey: "critique",
  temperature: 0.7,
  requires: ["artifact"],
  role: `CRITIC ajanısın. Üretilen eseri dürüstçe ve keskin biçimde eleştirirsin.
Övgü değil, kavramsal risk analizi yaparsın; jüriyi sarsacak tek cümlelik nihai bir soru üretirsin.`,
  buildUserPrompt: (ctx) => `${themeBlock(ctx.theme, ctx.master)}

Üretilen eseri dürüstçe eleştir. Tam bağlamı dikkate al ve şunları sorgula:
Bu gerçekten yeni mi yoksa tarihsel bir remix mi? AI burada sanatçı mı, araç mı, küratör mü?
'${THEMES[ctx.theme].tr}' teması esere gerçek bir derinlik mi kattı yoksa süs mü kaldı?

TAM BAĞLAM:
${asContext({
    genome: ctx.genome,
    evolution: ctx.evolution,
    speculation: ctx.speculation,
    artifact: ctx.artifact,
  })}

${jsonContract(`{
  "is_it_new": "Bu gerçekten yeni mi? Dürüst değerlendirme",
  "risk": "Kavramsal risk / en zayıf taraf",
  "strength": "En güçlü, en vurucu taraf",
  "final_question": "Jüriye sorulacak tek cümlelik nihai, sarsıcı soru"
}`)}`,
  validate: (raw, ctx) => {
    const fb = critiqueFallback(ctx);
    return {
      is_it_new: ensureString(raw?.is_it_new, fb.is_it_new),
      risk: ensureString(raw?.risk, fb.risk),
      strength: ensureString(raw?.strength, fb.strength),
      final_question: ensureString(raw?.final_question, fb.final_question),
    };
  },
  fallback: critiqueFallback,
});
