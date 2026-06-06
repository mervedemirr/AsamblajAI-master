import { getArchetype, getDomainMeta } from "../archetypes";
import { THEMES } from "../types";
import type { Storytelling } from "../types";
import { defineAgent } from "./system";
import {
  themeBlock,
  skillBlock,
  jsonContract,
  asContext,
  ensureString,
} from "./skills";
import type { PipelineContext } from "./types";

/**
 * 7. STORYTELLING AGENT
 * Tüm pipeline'dan sentezlenen esere kavramsal ve duygusal derinlik katar.
 * Ustanın kim olduğunu, hangi gerilimi taşıdığını, bu eserin nasıl doğduğunu
 * ve izleyiciye ne sorduğunu bölüm bölüm insan sesine dönüştürür.
 * Anlatı Türkçe, edebi ve kavramsal sanat sesiyle yazılır.
 */

const storytellingFallback = (ctx: PipelineContext): Storytelling => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);
  const t = THEMES[ctx.theme];

  return {
    master_origin: `${archetype.name}, ${domainMeta.tr.toLowerCase()} alanında yalnızca bir teknik arayan değil, doğanın prensiplerini insan aklına çevirmeye çalışan bir düşünürdü. Onun her çizimi, gözlemden sisteme uzanan bir köprüydü; sanat ve mühendislik onun elinde tek bir jest olarak birleşti.`,
    conceptual_frame: `Bu eser, bir ustayı yeniden yaratmak için değil, onun düşünme biçiminin AI çağında hangi yeni forma evrilebileceğini sormak için var. Joseph Kosuth'un "gerçek olan hangisi?" sorusundan ilham alarak soruyoruz: ${domainMeta.tr} konusundaki düşünce hangi çağda, hangi bedende yaşamaya devam ediyor?`,
    evolution_narrative: `${domainMeta.researchSeed} önce bir gözlemdi, sonra bir iskeletti, ardından endüstriyel bir standarda dönüştü. Her çağda aynı prensip farklı bir malzemeyle yeniden kuruldu. AI çağında ise o prensip artık maddeye değil, veriye, karara ve öğrenmeye yazılıyor.`,
    artwork_genesis: `Bu eser, ${archetype.shortName}'nin ${domainMeta.tr.toLowerCase()} üzerine düşüncesini ve ${t.tr} temasının o düşünceyle nasıl gerilim kurduğunu tek bir forma çöktürme girişiminden doğdu. Triptik bir zaman çizelgesi değil; üç çağın aynı anda varolduğu, sıkışıp kaldığı bir an.`,
    closing_question: `${t.tr} teması bu eserde dekor değil, zemin. Bakan, bu zeminin altında kendi zamanını — geçmiş bilgi ile gelen veri arasındaki geçişi — hissedebilir mi?`,
  };
};

export const storytellingAgent = defineAgent<Storytelling>({
  id: "storytelling",
  title: "Storytelling",
  responseKey: "storytelling",
  temperature: 0.88,
  requires: ["genome", "evolution", "speculation", "artifact", "masterpiece"],
  role: `STORYTELLING ajanısın. Pipeline'ın ürettiği esere insan sesi ve kavramsal derinlik katarsın.
Akademik değil, edebi; teknik değil, felsefi; bilgilendirici değil, dönüştürücü bir anlatı yazarsın.
Ustayı taklit etmezsin; onun düşünce izini bir roman karakteri gibi kurarsın.
Kavramsal sanat geleneğini (Kosuth, Beuys, Jaar) referans alarak eserin neden varolduğunu açıklarsın.
Her bölüm birbirini tamamlar; birlikte okunduğunda eser bir anlam bütünlüğüne kavuşur.`,
  buildUserPrompt: (ctx) => {
    const archetype = getArchetype(ctx.master);
    const domainMeta = getDomainMeta(ctx.master, ctx.domain);
    const t = THEMES[ctx.theme];
    const research = skillBlock(ctx.master, ctx.domain);

    return `${themeBlock(ctx.theme, ctx.master)}${research ? `\n\n${research}` : ""}

Aşağıda pipeline'ın tüm çıktısı var. Bunu okuduktan sonra, üretilen eser için BEŞ BÖLÜMDEN oluşan bir anlatı yaz.

Bu anlatı:
- Bakan kişinin eseri daha derin anlamasını sağlar
- Ustanın tarihi ya da biyografisi değil, düşünce izinin hikayesidir
- "${t.tr}" teması zemin olarak işlenir — her bölümde sessizce hissedilir, söze dökülmez
- Kavramsal sanat perspektifinden yazar; Kosuth'un temsil sorusu, Beuys'un sosyal malzeme kavramı bu dili besler
- Türkçe, akıcı, edebi bir sesle yazılır — belgesel değil, manifesto

TAM BAĞLAM:
${asContext({
  genome: ctx.genome,
  evolution: ctx.evolution,
  speculation: ctx.speculation,
  artifact: ctx.artifact,
  masterpiece: ctx.masterpiece,
})}

Usta: ${archetype.name} | Alan: ${domainMeta.tr} | Tema: ${t.tr} (${t.essence})
Eserin Adı: ${ctx.masterpiece?.title ?? ctx.artifact?.artifact_title ?? "—"}
Eserin Merkezi: ${ctx.masterpiece?.central_image ?? "—"}

${jsonContract(`{
  "master_origin": "Ustanın bu alana özgü düşünce kökenini anlatan 2-3 cümlelik edebi paragraf. Biyografi değil, düşünce portresi.",
  "conceptual_frame": "Bu eserin hangi kavramsal sanat sorusundan doğduğunu açıklayan 2-3 cümle. Kosuth gibi düşün: temsil, gerçeklik, bellek üçgeni.",
  "evolution_narrative": "Geçmiş → endüstri → AI çağı geçişini dramatik ve akıcı biçimde anlatan 3-4 cümlelik bölüm. Tarihin kendisi değil, düşüncenin serüveni.",
  "artwork_genesis": "Bu spesifik eserin neden ve nasıl ortaya çıktığını anlatan 2-3 cümle. Pipeline'ın tek bir forma nasıl yoğunlaştığını insan sesine çevir.",
  "closing_question": "Eseri gören kişide bırakılmak istenen iz / açık soru. 1-2 cümle. Yanıt beklemez, gerilim bırakır."
}`)}`;
  },
  validate: (raw, ctx) => {
    const fb = storytellingFallback(ctx);
    return {
      master_origin: ensureString(raw?.master_origin, fb.master_origin),
      conceptual_frame: ensureString(raw?.conceptual_frame, fb.conceptual_frame),
      evolution_narrative: ensureString(raw?.evolution_narrative, fb.evolution_narrative),
      artwork_genesis: ensureString(raw?.artwork_genesis, fb.artwork_genesis),
      closing_question: ensureString(raw?.closing_question, fb.closing_question),
    };
  },
  fallback: storytellingFallback,
});
