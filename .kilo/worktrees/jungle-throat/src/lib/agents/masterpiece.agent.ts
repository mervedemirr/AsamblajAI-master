import { getArchetype, getDomainMeta, getEnSubject } from "../archetypes";
import { THEMES } from "../types";
import type { FinalArtwork } from "../types";
import { defineAgent } from "./system";
import {
  themeBlock,
  skillBlock,
  jsonContract,
  asContext,
  ensureString,
  SINGLE_FRAME_RULES,
  SYNTHESIS_BALANCE_RULES,
  AI_AGE_FUTURE_CLAUSE,
  AI_AGE_FUTURE_HINT,
} from "./skills";
import type { PipelineContext } from "./types";

/**
 * 6. MASTERPIECE AGENT (SON AJAN)
 * Tüm pipeline'ı sentezleyip TEK, bütünlüklü asıl eseri üretir.
 * Bu bir süreç görselleştirmesi (triptik board) DEĞİL; üç çağın gerilimini
 * tek bir forma çökerten, sergilenebilir eserin kendisidir.
 */

const masterpieceFallback = (ctx: PipelineContext): FinalArtwork => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);
  const t = THEMES[ctx.theme];
  const enSubject = getEnSubject(ctx.master, ctx.domain);

  return {
    title: `${domainMeta.tr} / ${t.tr}: Tek Beden`,
    medium: "Tek kareli kavramsal sanat eseri",
    artist_statement: `${archetype.name} arketipinin ${domainMeta.tr.toLowerCase()} düşüncesi, ${t.tr} merceğiyle tek bir bütünlüklü forma yoğunlaşır; bir süreç şeması değil, varış noktasının kendisidir.`,
    central_image: `${domainMeta.researchSeed} bilgisinin, ${t.tr} gerilimiyle yüklü tek bir yaşayan forma dönüştüğü an.`,
    visual_prompt: `Hyperrealistic museum-quality photograph of a single physical form filling the frame edge to edge: ${enSubject}; realized in cast metal and weathered stone — surfaces that appear grown rather than manufactured, yet too precise for nature alone — ${AI_AGE_FUTURE_CLAUSE}; one continuous sculptural presence embedded within a richly layered atmospheric environment — deep spatial fog, volumetric ambient glow, environmental haze, multi-plane depth. Dramatic single-source light, photorealistic material texture, cinematic depth, intimate close composition. Atmospheric undertone only: ${t.promptHook}. Not illustration, not drawing, not sketch style.`,
  };
};

export const masterpieceAgent = defineAgent<FinalArtwork>({
  id: "masterpiece",
  title: "Masterpiece Synthesis",
  responseKey: "masterpiece",
  temperature: 0.7,
  requires: ["artifact"],
  role: `MASTERPIECE ajanısın — son sentez. Tüm pipeline'ı (geçmiş → endüstri → AI evrimini) okur,
ama onu anlatan bir poster/triptik üretmezsin. Üç çağın gerilimini TEK bir fiziksel nesneye/sahneye/forma çökertirsin.`,
  buildUserPrompt: (ctx) => {
    const archetype = getArchetype(ctx.master);
    const domainMeta = getDomainMeta(ctx.master, ctx.domain);
    const t = THEMES[ctx.theme];
    const research = skillBlock(ctx.master, ctx.domain);
    return `${themeBlock(ctx.theme, ctx.master)}${research ? `\n\n${research}` : ""}

Aşağıda şimdiye kadarki TÜM pipeline var. DİKKAT: bu pipeline baştan sona "üç çağlık evrim" (geçmiş → endüstri → AI) anlatısıdır. Bu yapı bir SÜREÇ AÇIKLAMASIDIR, eserin kendisi DEĞİLDİR.

Senin görevin bu üç çağı yan yana dizen bir poster/triptik/diyagram üretmek DEĞİLDİR. Tam tersi:
Üç çağın gerilimini TEK BİR fiziksel nesneye/sahneye/forma ÇÖKERT. Evrimi anlatma — onu tek bir imgede yoğunlaştır.

Şöyle düşün: eğer bu kavramı bir heykel, tek bir fotoğraf ya da tek bir tablo olarak görseydin, kareyi dolduran O TEK ŞEY ne olurdu? Bir tek özne seç ve onu betimle.

${SINGLE_FRAME_RULES}

${SYNTHESIS_BALANCE_RULES}
- '${archetype.name}' arketipinin düşünce DNA'sını taklit değil, dönüştürerek taşı. Eserin BASKIN görsel kaydı AI çağının çağdaş, adaptif formudur; usta yalnızca hafif bir izdir (sepya/Rönesans eskizi DEĞİL). '${t.tr}' teması bu tek formu saran atmosfer/ışık/gerilim katmanıdır — literal konu değildir.

TAM BAĞLAM:
${asContext({
      genome: ctx.genome,
      evolution: ctx.evolution,
      speculation: ctx.speculation,
      artifact: ctx.artifact,
      critique: ctx.critique,
    })}

${jsonContract(`{
  "title": "Eserin kendi adı — başka her başlıktan farklı, eserin kendisine ait, edebi Türkçe",
  "medium": "Eserin türü/medyumu (örn. tek kareli kavramsal sanat eseri, generatif heykel etüdü)",
  "artist_statement": "Eserin kendi sesinden, 1-2 cümlelik sanatçı bildirimi (Türkçe)",
  "central_image": "Kareyi dolduran TEK öznenin tek cümlelik betimi (Türkçe)",
  "visual_prompt": "İngilizce, tek özneli FLUX promptu. ZORUNLU BAŞLANGIÇ: 'Hyperrealistic museum-quality photograph of...' veya 'Photorealistic fine art photograph of...'. ÖZNE: ustanın prensibinin '${domainMeta.tr}' alanındaki AI-çağı çağdaş formu, gerçek fiziksel malzemede ifade edilmiş (cast bronze / oxidized stone / weathered concrete / tempered glass — birini seç, somut yaz). GELECEK ZORUNLU: bu nesne net biçimde bir yakın-gelecek / AI-çağı eseri olmalı — şu imzayı malzeme ve ışık diliyle prompta yedir: ${AI_AGE_FUTURE_HINT}. Yani taban malzeme korunur ama üstüne ileri-malzeme + gömülü sensör + hafif holografik veri ışığı + AI tarafından büyütülmüş gibi üretken/parametrik geometri eklenir; zamansız bir antika DEĞİL, 2045 yılına ait yaşayan bir AI nesnesi. Usta yalnızca hafif iz — ama onun referansını 'sketch' veya 'drawing' diliyle değil, malzeme diliyle yaz (ör. 'surfaces bearing the memory of hand-drawn studies'). Tema yalnızca atmosfer/ışık: ${t.promptHook}. Sona MUTLAKA ekle: 'Not illustration, not drawing, not sketch style.' Yasaklı kelimeler kullanma."
}`)}`;
  },
  validate: (raw, ctx) => {
    const fb = masterpieceFallback(ctx);
    return {
      title: ensureString(raw?.title, fb.title),
      medium: ensureString(raw?.medium, fb.medium),
      artist_statement: ensureString(raw?.artist_statement, fb.artist_statement),
      central_image: ensureString(raw?.central_image, fb.central_image),
      visual_prompt: ensureString(raw?.visual_prompt, fb.visual_prompt),
    };
  },
  fallback: masterpieceFallback,
});
