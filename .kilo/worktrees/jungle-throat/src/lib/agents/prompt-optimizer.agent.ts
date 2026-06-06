import { getArchetype, getDomainMeta, DOMAIN_EN_MOTIF } from "../archetypes";
import { getIndustrialTraceTokens } from "../masters";
import { THEMES } from "../types";
import type { FluxPrompt } from "../types";
import { defineAgent } from "./system";
import {
  jsonContract,
  asContext,
  ensureString,
  ensureObject,
  masterTraceLine,
  industrialBlock,
  industrialMasterName,
  SYNTHESIS_BALANCE_RULES,
  FORBIDDEN_SINGLE_FRAME_WORDS,
  AI_AGE_FUTURE_CLAUSE,
  AI_AGE_FUTURE_HINT,
} from "./skills";
import type { PipelineContext } from "./types";

/**
 * 7. PROMPT OPTIMIZER AGENT (FLUX MÜHENDİSİ)
 * Masterpiece sentezi ile FLUX görsel üretimi ARASINDA durur.
 *
 * Görevi: önceki tüm ajan çıktılarını (arketip × alan × evrim × AI çağı + tema)
 * tek bir somut özneye yoğunlaştırıp, FLUX.1 modeli kendi içsel promptunu kurmadan
 * ÖNCE ona zenginleştirilmiş, profesyonel, DAİMA İNGİLİZCE bir prompt vermek.
 *
 * En kritik kuralı SENTEZ DENGESİ: tema baskın olamaz; özne arketip prensibinin
 * alandaki formu ve evrimidir, tema yalnızca atmosferdir.
 */

const FLUX_NEGATIVE =
  "text, letters, words, watermark, signature, caption, ui, frame, border, collage, grid, split panels, low quality, blurry, deformed, extra limbs, oversaturated, flat lighting, plain paper background, parchment background, aged paper surface, white paper, isolated sketch on blank background, floating object on void, flat map on paper, empty black void background, illustration, 2d art, drawing style, sketch style, painterly, anime, cartoon, flat design, digital painting, vector art, concept art illustration, cel shading, comic style, watercolor wash";

const optimizerFallback = (ctx: PipelineContext): FluxPrompt => {
  const archetype = getArchetype(ctx.master);
  const domainMeta = getDomainMeta(ctx.master, ctx.domain);
  const t = THEMES[ctx.theme];
  const motif = DOMAIN_EN_MOTIF[ctx.domain];
  const base = ctx.masterpiece?.visual_prompt;
  const trace = masterTraceLine(ctx.master, ctx.domain); // KÜÇÜK iz (2-3 token)
  const industrialTokens = getIndustrialTraceTokens(ctx.master, ctx.domain);
  const industrialName = industrialMasterName(ctx.master, ctx.domain);
  const industrialClause =
    industrialTokens.length > 0
      ? ` A faint engineered undertone grounds its core (${industrialTokens
          .slice(0, 2)
          .join(", ")}).`
      : "";

  // The artwork is FIRST a contemporary AI-age form; the master is only a faint
  // trace. We DO NOT lead with the master's visual signature anymore (that turned
  // the whole image into a sepia Renaissance sketch). When the masterpiece prompt
  // exists it is already a clean, atmosphere-only English prompt — prefer it.
  const baseFlux =
    base && base.trim().length > 0
      ? base
      : `Hyperrealistic museum-quality photograph of a single physical sculptural form filling the frame edge to edge: an adaptive structure born from ${motif}, realized in cast metal, oxidized stone, and precision-engineered composite material — surfaces that appear grown rather than manufactured, yet too precise for nature alone — ${AI_AGE_FUTURE_CLAUSE}; one continuous form embedded within a richly layered atmospheric environment — deep spatial fog, volumetric ambient glow, multi-plane depth, textured environmental haze.${industrialClause} Atmosphere only — ${t.promptHook}. Dramatic single-source light, photorealistic material texture, cinematic depth, intimate close composition, museum-grade fine art photography, highly detailed, photographic quality, not illustration, not drawing, not sketch style.`;

  // Append the master ONLY as a small, subordinate accent (2-3 tokens), never as
  // the dominant aesthetic.
  const flux = trace ? `${baseFlux} ${trace}` : baseFlux;

  return {
    flux_prompt: flux,
    negative_prompt: FLUX_NEGATIVE,
    breakdown: {
      subject: `A single contemporary AI-age form born from ${domainMeta.label.toLowerCase()} — adaptive, generative, data-driven; the dominant visual register.`,
      archetype_logic: `${archetype.shortName}'s thinking principle (not his style) shapes the logic of the form; his visual signature survives only as a faint ~15% accent.`,
      domain_signal: `Concrete ${domainMeta.label.toLowerCase()} imagery and material as the literal subject matter.`,
      evolution_tension: `Renaissance seed → industrial system (${industrialName || "engineered standardisation"}) → adaptive AI form, fused in one object with the AI-age layer dominant.`,
      theme_atmosphere: `${t.en.toUpperCase()} handled ONLY as light, color temperature and mood — never a literal object: ${t.promptHook}.`,
      composition: "One subject filling the frame edge to edge, intimate close framing.",
      style_medium: "Museum-grade conceptual art, cinematic photorealistic render; contemporary, not a historical sketch.",
      lighting_color: "Dramatic single-source light, deep contrast, controlled palette.",
    },
    balance_rationale: `The subject is the AI-age evolution of ${archetype.shortName}'s ${domainMeta.label.toLowerCase()} principle; the master is a faint trace, the industrial layer (${industrialName || "engineering"}) a quiet undertone, and the ${t.en} theme only atmosphere — never the literal subject.`,
  };
};

export const promptOptimizerAgent = defineAgent<FluxPrompt>({
  id: "prompt-optimizer",
  title: "Prompt Optimizer",
  responseKey: "flux",
  temperature: 0.65,
  requires: ["artifact", "masterpiece"],
  role: `PROMPT OPTIMIZER ajanısın — bir FLUX.1 prompt mühendisi. Sentez ile görsel üretim arasındaki son halkasın.
Önceki ajanların kavramını tek somut özneye yoğunlaştırır ve FLUX için profesyonel, zenginleştirilmiş, DAİMA İNGİLİZCE bir prompt yazarsın.
Süslü edebiyat değil; FLUX'un anladığı dilde güçlü görsel sıfatlar, malzeme, ışık, kompozisyon ve sanat-yönetimi etiketleri kullanırsın.`,
  buildUserPrompt: (ctx) => {
    const archetype = getArchetype(ctx.master);
    const domainMeta = getDomainMeta(ctx.master, ctx.domain);
    const t = THEMES[ctx.theme];
    const trace = masterTraceLine(ctx.master, ctx.domain); // KÜÇÜK iz, 2-3 token
    const industrial = industrialBlock(ctx.master, ctx.domain);
    const traceBlock = trace
      ? `\n\nUSTA AKSANI (KÜÇÜK İZ — flux_prompt'a yalnızca hafif, ikincil bir aksan olarak dök):\n${trace}`
      : "";
    const industrialSection = industrial ? `\n\n${industrial}` : "";

    // Zayıf birincil modelin boğulmaması için TÜM ajan JSON'unu değil, damıtılmış
    // bir alt küme veriyoruz. Odak: masterpiece'in tek öznesi + AI-çağı katkısı.
    const distilled = {
      central_form: ctx.masterpiece?.central_image,
      masterpiece_prompt: ctx.masterpiece?.visual_prompt,
      core_principles: ctx.genome?.core_principles,
      theme_tension: ctx.genome?.theme_tension,
      ai_age_form: ctx.speculation?.ai_age_artifact?.description,
      ai_age_behaviour: ctx.speculation?.ai_age_artifact?.why_it_is_ai_age,
      evolution_summary: ctx.evolution?.evolution_summary,
    };

    return `${SYNTHESIS_BALANCE_RULES}${traceBlock}${industrialSection}

Aşağıdaki damıtılmış bağlamı, FLUX.1 görsel modeline gönderilecek TEK, zenginleştirilmiş, profesyonel bir İNGİLİZCE prompt'a dönüştür.
FLUX kendi içsel yorumunu kurmadan önce ona en işlevsel, en görsel, en somut girdiyi sen vereceksin.

KATMAN AĞIRLIĞI — flux_prompt şu sırayla kurulmalı (ağırlık yüksekten düşüğe):
1) BİRİNCİL (BASKIN GÖRSEL) — AI ÇAĞI FORMU: prensibin AI çağında kazandığı çağdaş, adaptif, veri-güdümlü, üretken form. Kare bununla dolmalı. Bu bir Rönesans eskizi DEĞİL; net biçimde bir YAKIN-GELECEK / AI nesnesidir. Bu katmanı şu imzayla GÜÇLENDİR: ${AI_AGE_FUTURE_HINT}. Yani taban fiziksel malzemenin (cast metal/stone/concrete) ÜSTÜNE ileri-malzeme + gömülü sensör + ince holografik veri ışığı + AI tarafından büyütülmüş gibi üretken/parametrik geometri yedir. Zamansız bir antika gibi DURMASIN; 2040-2050 arasına ait, algılayan-karar veren bir AI eseri gibi dursun — ama photorealizm ve malzeme gerçekçiliği korunur.
2) İKİNCİL — ALAN (${domainMeta.tr} / ${domainMeta.label}): somut konu ve malzeme — ${domainMeta.researchSeed}; kavram açıları: ${domainMeta.conceptAngles.join(", ")}.
3) ÜÇÜNCÜL (HAFİF UNDERTONE) — ENDÜSTRİYEL MÜHENDİSLİK register'ı (yukarıdaki halef bloğundan) + USTA AKSANI (yukarıdaki küçük iz, ~%15). İkisi de baskın olamaz.
4) ATMOSFER — TEMA (${t.tr} / ${t.en}): YALNIZCA ışık, renk ısısı, ruh hali: ${t.promptHook}. Literal konu/nesne OLAMAZ.

PROMPT KURALLARI:
- DAİMA İngilizce. Tek somut özne, kareyi kenardan kenara dolduran tek sürekli görüntü.
- Şu kelimeleri ASLA kullanma: ${FORBIDDEN_SINGLE_FRAME_WORDS.join(", ")}.
- Görselde okunabilir yazı/etiket/çerçeve YOK.
- Güçlü FLUX dili: somut özne + malzeme + kompozisyon + ışık + renk + stil/medyum + kalite etiketleri.
- central_form'u çıkış noktası al; onu çağdaş AI-çağı formuna zenginleştir. Usta yalnızca iz olarak kalsın, eseri ele geçirmesin.
- Tema, breakdown.theme_atmosphere ve balance_rationale'da KAVRAMSAL olarak derinleşebilir; ama flux_prompt'ta yalnızca atmosfer/ışık olarak görünür.
- REALİZM ZORUNLU: flux_prompt "hyperrealistic" veya "photorealistic" ile başlamalı ya da içermeli. Mutlaka gerçek bir fiziksel malzeme adı geçmeli (cast bronze, oxidized stone, weathered concrete, tempered glass vb.). "not illustration, not drawing, not sketch style" ifadesi prompta dahil edilmeli.
- Tarihsel referansları MALZEME DİLİNE çevir: "sketch logic" → "surfaces bearing the memory of hand-drawn studies, realized in physical material". "anatomical lines" → "structural ribs referencing anatomical logic, cast in metal".

DAMITILMIŞ BAĞLAM:
${asContext(distilled)}

TÜM ALANLAR İNGİLİZCE OLMALI (flux_prompt, negative_prompt, breakdown alanları ve balance_rationale dahil). Türkçe yazma.

${jsonContract(`{
  "flux_prompt": "Enriched, single-paragraph, ENGLISH FLUX prompt (four layers balanced, theme only as atmosphere)",
  "negative_prompt": "English, comma-separated list of things to avoid",
  "breakdown": {
    "subject": "The single concrete subject filling the frame (ENGLISH)",
    "archetype_logic": "How the master's thinking principle shapes the form (ENGLISH)",
    "domain_signal": "Domain-specific concrete imagery and material (ENGLISH)",
    "evolution_tension": "Past → industrial → AI tension fused in one form (ENGLISH)",
    "theme_atmosphere": "How the theme is handled ONLY as atmosphere/light (ENGLISH)",
    "composition": "Composition and framing (ENGLISH)",
    "style_medium": "Style / medium / art direction (ENGLISH)",
    "lighting_color": "Lighting and color palette (ENGLISH)"
  },
  "balance_rationale": "How the layers are balanced and why the theme does not dominate (ENGLISH, one sentence)"
}`)}`;
  },
  validate: (raw, ctx) => {
    const fb = optimizerFallback(ctx);
    const bd = ensureObject(raw?.breakdown, {} as Record<string, any>);
    return {
      flux_prompt: ensureString(raw?.flux_prompt, fb.flux_prompt),
      negative_prompt: ensureString(raw?.negative_prompt, fb.negative_prompt),
      breakdown: {
        subject: ensureString(bd.subject, fb.breakdown.subject),
        archetype_logic: ensureString(bd.archetype_logic, fb.breakdown.archetype_logic),
        domain_signal: ensureString(bd.domain_signal, fb.breakdown.domain_signal),
        evolution_tension: ensureString(bd.evolution_tension, fb.breakdown.evolution_tension),
        theme_atmosphere: ensureString(bd.theme_atmosphere, fb.breakdown.theme_atmosphere),
        composition: ensureString(bd.composition, fb.breakdown.composition),
        style_medium: ensureString(bd.style_medium, fb.breakdown.style_medium),
        lighting_color: ensureString(bd.lighting_color, fb.breakdown.lighting_color),
      },
      balance_rationale: ensureString(raw?.balance_rationale, fb.balance_rationale),
    };
  },
  fallback: optimizerFallback,
});
