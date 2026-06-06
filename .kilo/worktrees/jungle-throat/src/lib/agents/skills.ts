import { getArchetype, getDomainMeta, getThemeLens } from "../archetypes";
import {
  getMasterSkill,
  getFluxStyleTokens,
  getMasterTraceTokens,
  getMasterIndustrialEvolution,
} from "../masters";
import { THEMES } from "../types";
import type { DomainId, MasterId, ThemeId } from "../types";

/**
 * SKILLS — Ajanların paylaştığı yeniden kullanılabilir prompt blokları,
 * çıktı doğrulama yardımcıları ve görsel-prompt sarmalayıcıları.
 *
 * Her ajan bu "skill"leri kompoze ederek kendi görev promptunu kurar.
 * Böylece tema mantığı, arşiv mantığı ve JSON disiplini tek yerden yönetilir.
 */

/* ============================ PROMPT SKILLS ============================ */

/** Seçilen temayı ve (varsa) arketipin tema merceğini tanıtan blok. */
export const themeBlock = (theme: ThemeId, master?: MasterId): string => {
  const t = THEMES[theme];
  const lens = master ? `\nARKETİPİN TEMA MERCEĞİ: ${getThemeLens(master, theme)}` : "";
  return `SEÇİLEN TEMA: ${t.tr} (${t.en})\nTEMANIN ÖZÜ: ${t.essence}${lens}`;
};

/** Arketipin araştırma arşivini (dönem, tez, prensipler, alan tohumu) tanıtan blok. */
export const archiveBlock = (master: MasterId, domain: DomainId): string => {
  const archetype = getArchetype(master);
  const domainMeta = getDomainMeta(master, domain);
  return `ARKETİP ARAŞTIRMA ARŞİVİ:
- Dönem: ${archetype.period}
- Kavramsal tez: ${archetype.thesis}
- Genom prensipleri: ${archetype.genomePrinciples.join("; ")}
- Alan araştırma tohumu: ${domainMeta.researchSeed}
- Alan kavram açıları: ${domainMeta.conceptAngles.join("; ")}
- Görsel referanslar: ${archetype.archive.visual_references.join("; ")}
- Kavramsal sanat yönleri: ${archetype.archive.conceptual_art_directions.join("; ")}
- Arşiv bağlamı: ${archetype.archive.historical_context}`;
};

/**
 * DERİN ARAŞTIRMA bloğu — Firecrawl ile taranmış `skill.json`'dan üretilir.
 * Ustanın GERÇEK eserlerini, görsel imzasını ve tekniklerini prompta taşır;
 * böylece üretilen eserde somut tarihsel iz kalır. Skill yoksa boş string döner
 * ve ajan mevcut `archiveBlock` ile zarifçe çalışmaya devam eder.
 */
export const skillBlock = (master: MasterId, domain: DomainId): string => {
  const skill = getMasterSkill(master);
  if (!skill) return "";
  const works = skill.signature_works
    .slice(0, 6)
    .map((w) => `${w.title}${w.year ? ` (${w.year})` : ""}: ${w.why_it_matters}`)
    .join("; ");
  const trace = skill.domain_traces[domain];
  const domainLine = trace
    ? `\n- Bu alandaki somut eserler/çizimler: ${trace.key_artifacts.join("; ")}`
    : "";
  return `DERİN ARAŞTIRMA ARŞİVİ (taranmış kaynaklardan — ${skill.display_name}):
- Özet: ${skill.summary}
- İmza eserler: ${works}
- Teknik imza: ${skill.technique_notes.slice(0, 4).join("; ")}
- Düşünme prensipleri: ${skill.thinking_principles.join("; ")}${domainLine}
Bu somut tarihsel malzemeyi kullan; genel/soyut süs üretme. Eserin gerçek bir tarihsel kökü olsun.`;
};

/**
 * FLUX STİL ETİKETLERİ satırı — İngilizce, doğrudan görsel prompta enjekte edilir.
 * Ustanın görsel DNA'sını (sepya mürekkep, çapraz tarama, metalpoint, sfumato vb.)
 * üretilen esere GÖRÜNÜR bir iz olarak taşır. Skill yoksa boş string döner.
 *
 * DİKKAT: bu TAM seti (16 etiket) döndürür — yalnızca triptik SÜREÇ BOARD'unun
 * sol panelinde (eğitsel) kullan. FINAL eserde usta baskın olmamalı; orada
 * `masterTraceLine`'ı (küçük iz) kullan.
 */
export const masterStyleTokensLine = (master: MasterId, domain: DomainId): string => {
  const tokens = getFluxStyleTokens(master, domain);
  if (tokens.length === 0) return "";
  return tokens.join(", ");
};

/**
 * FINAL eser için USTA AKSANI satırı — KÜÇÜK iz.
 * 16 etiketlik tam seti değil, alana en yakın 2-3 etiketi alır ve bunları açıkça
 * "yalnızca hafif, ikincil bir aksan; baskın register çağdaş AI-çağı formudur"
 * çerçevesine yerleştirir. Böylece eser sepya eskize dönüşmez. Skill yoksa "".
 */
export const masterTraceLine = (master: MasterId, domain: DomainId): string => {
  const tokens = getMasterTraceTokens(master, domain, 3);
  if (tokens.length === 0) return "";
  const archetype = getArchetype(master);
  return `Only a faint secondary trace of ${archetype.shortName} (${tokens.join(
    ", "
  )}) — kept subordinate, roughly 15% of the visual; the dominant register is the contemporary AI-age form, NOT a Renaissance sketch.`;
};

/**
 * ENDÜSTRİYEL DÖNEM bloğu — prensibin endüstri çağındaki GERÇEK halefini
 * (isim + katkı) ve mühendislik/blueprint görsel register'ını prompta taşır.
 * Bu, eserin ORTA katmanıdır (geçmiş usta → endüstri → AI). Veri yoksa "".
 */
export const industrialBlock = (master: MasterId, domain: DomainId): string => {
  const ind = getMasterIndustrialEvolution(master, domain);
  if (!ind) return "";
  return `ENDÜSTRİYEL DÖNEM HALEFİ (taranmış araştırmadan):
- Usta/figür: ${ind.master_name} (${ind.era})
- Katkı: ${ind.contribution}
- Görsel register (orta katman, İngilizce): ${ind.flux_style_tokens.join(", ")}`;
};

/** Endüstriyel halefin adını tek satırda döndürür (ajan promptlarına gömmek için). */
export const industrialMasterName = (master: MasterId, domain: DomainId): string =>
  getMasterIndustrialEvolution(master, domain)?.master_name ?? "";

/** Beklenen JSON şemasını net bir sözleşme olarak sunar. */
export const jsonContract = (shape: string): string =>
  `Şu JSON şemasına BİREBİR uy ve SADECE geçerli tek bir JSON nesnesi döndür (şema dışı metin yazma):
${shape.trim()}`;

/** Geçmiş ajan çıktısını prompt içine gömmek için kompakt JSON'a çevirir. */
export const asContext = (value: unknown): string => JSON.stringify(value ?? {});

/** Taklit/diriltme dilini yasaklayan ortak guard. */
export const ANTI_IMITATION_RULES = `KESİN ÇERÇEVE:
- Ustayı taklit etme, "yeniden dirilttik" / "dijital ikiz" deme.
- Bu, tarihsel düşünce prensiplerine dayalı kavramsal bir evrim simülasyonudur.
- Alan ve tema etkisi dekoratif süs olarak kalmasın; yapıyı gerçekten değiştirsin.`;

/**
 * SENTEZ DENGESİ guard'ı.
 * En sık görülen hata: temanın eseri ele geçirip alanı/arketipi/evrimi ezmesi.
 * Bu kural, öznenin tema DEĞİL; arketip prensibi × alan × evrim olduğunu zorlar.
 * Tema yalnızca atmosfer/mercek katmanıdır.
 */
export const SYNTHESIS_BALANCE_RULES = `SENTEZ DENGESİ (KRİTİK):
Eserin ASIL ÖZNESİ tema değildir. Dört katmanı dengele, hiçbiri diğerini ezmesin:
- BİRİNCİL — ARKETİP PRENSİBİ: ustanın düşünme/üretme mantığı formu nasıl doğurur.
- İKİNCİL — ALAN (DOMAIN): somut görsel konu, malzeme ve mühendislik içeriği buradan gelir.
- ÜÇÜNCÜL — TARİHSEL EVRİM: geçmiş tohum → endüstriyel sistem → AI çağı dönüşümünün tek formdaki gerilimi.
- DÖRDÜNCÜL — AI ÇAĞI KATKISI: prensibin AI çağında kazandığı yeni davranış/öğrenme/veri boyutu.
TEMA yalnızca atmosfer, ışık, renk ısısı, duygu ve kavramsal mercektir; sahnenin LİTERAL konusu OLAMAZ.
- USTA STİLİ (BEŞİNCİL — yalnızca FAINT iz): geçmiş ustanın görsel imzası eseri ELE GEÇİRMEZ;
  yüzeyde yalnızca hafif bir aksan (~%15) bırakır. Görsel olarak BASKIN olan, AI çağının çağdaş
  formudur — sepya/Rönesans eskizi DEĞİL. Usta küçük bir iz; çağdaş form öznedir.
Eğer çıktı sadece temayı anlatıyor, alanı/arketibi/evrimi göstermiyorsa YANLIŞTIR.
Eğer çıktı baştan sona bir Rönesans/usta eskizi gibi görünüyorsa da YANLIŞTIR — usta yalnızca izdir.`;

/**
 * Asıl eser (masterpiece) için TEK-KARE guard'ı.
 * Triptik/poster/diyagram diline kaymayı açıkça yasaklar.
 */
export const FORBIDDEN_SINGLE_FRAME_WORDS = [
  "triptych",
  "panel",
  "panels",
  "three",
  "left/center/right",
  "evolution",
  "timeline",
  "past/present/future",
  "era",
  "diagram",
  "blueprint",
  "poster",
  "exhibition",
  "gallery wall",
  "labels",
  "chart",
];

export const SINGLE_FRAME_RULES = `visual_prompt için KESİN KURALLAR:
- Tek bir özne, tek bir sahne, kareyi kenardan kenara dolduran bütünlüklü tek bir görüntü.
- Şu kelimeleri ASLA kullanma: ${FORBIDDEN_SINGLE_FRAME_WORDS.join(", ")}.
- Bölünme, çerçeve içinde çerçeve, kenarlık veya yazı YOK.`;

/**
 * AI ÇAĞI / GELECEK (≈2045) GÖRSEL İMZASI — İngilizce, doğrudan FLUX promptuna
 * enjekte edilir. Sorun şuydu: eser çok iyi ama "nereye ait olduğu belirsiz",
 * zamansız bir heykel gibi duruyordu; yakın-gelecek + AI-ajan havası zayıftı.
 * Bu cümle BİRİNCİL katmana net bir 2040-2050 / otonom AI estetiği yedirir.
 *
 * KRİTİK: photorealizm ve malzeme gerçekçiliği KORUNUR — taban malzeme (cast
 * metal / stone / concrete) yok edilmez; üstüne ileri-malzeme, gömülü sensör,
 * veri ışığı ve "AI tarafından büyütülmüş gibi" üretken geometri eklenir.
 * Böylece mevcut çıktı bozulmaz, yalnızca geleceğe taşınır.
 */
export const AI_AGE_FUTURE_CLAUSE =
  "unmistakably an artifact of the near-future AI age (circa 2045): the cast metal/stone core is overgrown with advanced engineered materials — self-assembling composite, electroactive responsive skin, photonic glass and a fine carbon-fibre lattice — while embedded sensor arrays, thin bioluminescent data filaments and a soft volumetric holographic glow trace autonomous decision pathways across its surface; parametric, generative geometry that looks grown and optimised by an AI agent rather than drawn by a human hand — a structure that visibly senses, adapts and decides";

/** Talimat metnine gömmek için kısa, yoğun gelecek-AI ipucu (İngilizce). */
export const AI_AGE_FUTURE_HINT =
  "near-future 2040-2050 AI-age design language: autonomous, sensor-laden, generative/parametric, faint holographic data glow, advanced responsive materials — alive and decision-making, not a timeless antique";

/* ============================ IMAGE SKILLS ============================ */

/**
 * Süreç görselleştirmesi (triptik board) için sarmalayıcı.
 * Bilinçli olarak üç panelli sergi posteri estetiğini garantiler.
 */
export const wrapVisualPrompt = (basePrompt: string, theme: ThemeId): string => {
  const t = THEMES[theme];
  return `${basePrompt}

Overarching theme — ${t.en.toUpperCase()}: ${t.promptHook}.
Format: museum-grade conceptual art triptych poster, three vertical panels reading left-to-right as historical evolution (Renaissance sketch → industrial blueprint → AI-age speculative organism). Dark gallery background, thin gold framing lines, dramatic exhibition lighting, cinematic depth, high detail, no readable text, only abstract labels.`;
};

/**
 * Asıl eser (single masterpiece) için sarmalayıcı — YALNIZCA legacy yol için.
 * Optimize edilmiş prompt YOKKEN (yalnızca `masterpiece.visual_prompt` varken)
 * kullanılır. Tema artık atmosferik (kısa) olduğundan tek kez, hafifçe eklenir.
 * Optimize edilmiş prompt varsa `wrapOptimizedPrompt` kullan (çift sarmalama yok).
 */
export const wrapArtworkPrompt = (basePrompt: string, theme: ThemeId): string => {
  const t = THEMES[theme];
  return `A single subject filling the whole frame, one continuous image edge to edge, no divisions, no borders, no text. ${basePrompt}

Atmosphere only (NOT the literal subject) — ${t.promptHook}. Render as one fine-art object: dramatic single-source lighting, shallow depth of field, rich material texture, cinematic color, intimate close composition on one form.`;
};

/**
 * Optimize edilmiş (prompt-optimizer çıktısı) için sarmalayıcı.
 * Optimizer zaten dört katmanı dengelenmiş, atmosfer-only temalı, tam bir FLUX
 * promptu üretti — bu yüzden tema/stil/render direktiflerini TEKRAR EKLEME
 * (çift sarmalama eseri bozuyordu). Yalnızca hijyen: trim + minimal "no text"
 * güvencesi. Asıl ağırlık optimizer promptunda; öznesi başta kalsın diye karışma.
 */
export const wrapOptimizedPrompt = (fluxPrompt: string): string => {
  const p = fluxPrompt.trim();
  return /no\s+(readable\s+)?text|no\s+lettering/i.test(p) ? p : `${p} No readable text.`;
};

/* ========================= VALIDATION SKILLS ========================= */

/** Geçerli, boş olmayan bir string ise döndürür; değilse fallback. */
export const ensureString = (value: unknown, fallback: string): string =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;

/** Boş olmayan string'lerden oluşan bir dizi ise temizleyip döndürür; değilse fallback. */
export const ensureStringArray = (value: unknown, fallback: string[]): string[] => {
  if (Array.isArray(value)) {
    const arr = value.filter(
      (x): x is string => typeof x === "string" && x.trim().length > 0
    );
    if (arr.length > 0) return arr.map((s) => s.trim());
  }
  return fallback;
};

/** Bir nesne (null/array değil) ise döndürür; değilse fallback. */
export const ensureObject = <T extends Record<string, any>>(
  value: unknown,
  fallback: T
): T =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as T)
    : fallback;
