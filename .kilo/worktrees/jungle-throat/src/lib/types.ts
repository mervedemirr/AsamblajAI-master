export type MasterId = 'leonardo' | 'mimar-sinan' | 'matrakci-nasuh';

export type DomainId = 'flight' | 'defense' | 'city' | 'anatomy' | 'water';

export type ThemeId = 'love' | 'homeland' | 'death';

export interface ThemeMeta {
  id: ThemeId;
  /** Türkçe sergi başlığı (AŞK / VATAN / ÖLÜM) */
  tr: string;
  /** İngilizce anahtar (love / homeland / death) */
  en: string;
  /** Tek cümlelik kavramsal öz */
  essence: string;
  /** FLUX görsel yönlendirme kancası (İngilizce) */
  promptHook: string;
}

export interface DomainMeta {
  id: DomainId;
  label: string;
  tr: string;
  researchSeed: string;
  conceptAngles: string[];
}

export interface ConceptArchive {
  historical_context: string;
  visual_references: string[];
  conceptual_art_directions: string[];
  theme_lenses: Record<ThemeId, string>;
}

export interface MasterArchetype {
  id: MasterId;
  name: string;
  shortName: string;
  period: string;
  thesis: string;
  genomePrinciples: string[];
  domains: DomainMeta[];
  archive: ConceptArchive;
}

/**
 * MASTER SKILL — bir arketipin DERİN ARAŞTIRMA dosyası.
 * Firecrawl ile taranan kaynaklardan (Wikipedia, müze sayfaları, eser arşivleri)
 * sentezlenir ve `src/lib/masters/<id>/skill.json` olarak saklanır.
 *
 * Amaç: ustanın gerçek eserlerinin, çiziminin, stilinin ve düşünme biçiminin
 * pipeline'a girip ÜRETİLEN ESERDE GÖRÜNÜR BİR İZ bırakmasıdır. Bunun için en
 * kritik alanlar İngilizce `*_flux_style_tokens` listeleridir: doğrudan FLUX
 * görsel promptuna enjekte edilir.
 */
export interface MasterSkillWork {
  title: string;
  year?: string;
  medium?: string;
  /** Bu eserin ustanın düşünce DNA'sı için neden önemli olduğu (TR). */
  why_it_matters: string;
}

/**
 * GERÇEK (public-domain) referans görsel — ustanın bu alandaki ASIL eseri.
 * Üretilen AI triptiğinin yanında "Phase 01: Biological Seed" panelinde birebir
 * gösterilir; yani sol panel AI taklidi değil, gerçek tarihsel tohumdur.
 */
export interface MasterReferenceImage {
  /** Hotlink-dostu görsel URL'si (Wikimedia Special:FilePath). */
  url: string;
  /** Eserin adı (TR/EN). */
  title: string;
  /** Telif/atıf satırı. */
  attribution: string;
  /** Kaynak sayfa (Commons dosya sayfası). */
  source_page: string;
}

/**
 * ENDÜSTRİYEL DÖNEM HALEFİ — ustanın bu alandaki düşünce prensibini
 * endüstri çağında sürdüren GERÇEK figür(ler). Triptiğin "Phase 02:
 * Industrial Blueprint" panelinde ad + gerçek görsel olarak gösterilir ve
 * final eserin orta (mühendislik) register'ına FAINT bir iz olarak girer.
 */
export interface MasterIndustrialEvolution {
  /** Prensibi endüstri çağında sürdüren gerçek usta/figür(ler). */
  master_name: string;
  /** Yaklaşık dönem (örn. "19.–20. yüzyıl"). */
  era: string;
  /** Bu figürün katkısı — TR tek cümle. */
  contribution: string;
  /** Endüstriyel/blueprint görsel register'ı — İngilizce FLUX etiketleri (3-4). */
  flux_style_tokens: string[];
  /** Bu dönemin gerçek public-domain referans görseli (Phase 02 paneli için). */
  reference_image?: MasterReferenceImage;
}

export interface MasterSkillDomainTrace {
  /** Bu alandaki somut tarihsel eser/çizim/icat adları. */
  key_artifacts: string[];
  /** Bu alana özgü, İngilizce görsel motifler (FLUX için). */
  visual_motifs: string[];
  /** Doğrudan FLUX promptuna giren, İngilizce stil etiketleri. */
  flux_style_tokens: string[];
  /** Bu alandaki gerçek public-domain referans eser (sol panel için). */
  reference_image?: MasterReferenceImage;
  /** Prensibi endüstri çağında sürdüren gerçek halef + görseli. */
  industrial_evolution?: MasterIndustrialEvolution;
  /**
   * BUGÜNÜN ESERİ — ustanın düşünce prensibini GÜNÜMÜZDE taşıyan gerçek eser/görsel.
   * Triptiğin "Phase 03: Today's Resonance" panelinde birebir gösterilir.
   * Üretilen AI eseri değil; ideolojinin bugünkü canlı tesiridır.
   */
  contemporary_reference?: MasterReferenceImage;
}

export interface MasterSkill {
  master_id: MasterId;
  display_name: string;
  /** Araştırmanın çalıştırıldığı ISO tarih. */
  generated_at: string;
  /** Ustanın kim olduğu / nasıl düşündüğüne dair kısa düzyazı özet (TR). */
  summary: string;
  signature_works: MasterSkillWork[];
  /** Ustanın görsel imzası — İngilizce, FLUX'un anlayacağı betimleyici dil. */
  visual_dna: {
    line_quality: string;
    palette: string;
    composition: string;
    texture: string;
    medium: string;
  };
  /** Teknik notlar (sfumato, ayna yazısı, çapraz tarama vb.) — TR/EN serbest. */
  technique_notes: string[];
  /** Ustanın üretim/düşünme prensipleri (TR). */
  thinking_principles: string[];
  /** Usta düzeyinde, İngilizce, daima geçerli stil etiketleri (FLUX'a enjekte). */
  global_flux_style_tokens: string[];
  /** Alan bazında somut izler. Her alan zorunlu değildir. */
  domain_traces: Partial<Record<DomainId, MasterSkillDomainTrace>>;
  /** Araştırmada kullanılan kaynak URL'leri. */
  sources: string[];
}

export interface MasterGenome {
  master: string;
  master_id?: MasterId;
  domain: DomainId;
  theme: ThemeId;
  concept_archive?: ConceptArchive;
  core_principles: string[];
  historical_seed: string;
  original_question: string;
  /** Ustanın prensibinin seçilen temayla kesiştiği nokta */
  theme_tension?: string;
}

export interface EvolutionStage {
  era: string;
  form: string;
  principle_shift: string;
}

export interface EvolutionMap {
  industrial_evolution: EvolutionStage[];
  evolution_summary: string;
}

export interface AIAgeSpeculation {
  ai_age_artifact: {
    title: string;
    type: string;
    description: string;
    why_it_is_ai_age: string;
    conceptual_question: string;
  };
}

export interface VisualLanguage {
  layout: string;
  past_panel: string;
  industrial_panel: string;
  ai_panel: string;
  color_logic: string;
  composition_logic: string;
}

export interface ArtifactProposal {
  artifact_title: string;
  manifesto: string;
  visual_language: VisualLanguage;
  visual_prompt: string;
}

export interface Critique {
  is_it_new: string;
  risk: string;
  strength: string;
  final_question: string;
}

/**
 * STORYTELLING — Pipeline'ın ürettiği esere kavramsal ve duygusal derinlik katan
 * anlatı katmanı. Ustanın kim olduğu, hangi gerilimi taşıdığı, bu eserin nasıl
 * doğduğu ve izleyiciye ne sorduğu; bölüm bölüm insan sesine dönüşür.
 */
export interface Storytelling {
  /** Ustanın hikayesi: kim, ne arıyordu, hangi düşünce onu yönlendirdi (2-3 cümle) */
  master_origin: string;
  /** Kavramsal sanat çerçevesi: bu eser hangi felsefi sorudan doğuyor (2-3 cümle) */
  conceptual_frame: string;
  /** Evrim anlatısı: geçmişten endüstriye, endüstriden AI çağına geçişin dramatik öyküsü (3-4 cümle) */
  evolution_narrative: string;
  /** Eserin doğuşu: bu spesifik eser neden ve nasıl ortaya çıktı (2-3 cümle) */
  artwork_genesis: string;
  /** İzleyiciye soru: eseri gören kişide bırakması istenen iz / açık soru (1-2 cümle) */
  closing_question: string;
}

/**
 * Pipeline'ın sonunda, tüm bağlamı (usta + alan + tema + tüm ajan çıktıları)
 * sentezleyen son ajanın ürettiği TEK, bütünlüklü eser.
 * Bu bir süreç görselleştirmesi (triptik board) değil; sergilenebilir asıl eserdir.
 */
export interface FinalArtwork {
  /** Eserin kendi adı (triptik başlığından farklı, eserin kendisine ait) */
  title: string;
  /** Eserin türü / medyumu — örn. "tek kareli kavramsal sanat eseri" */
  medium: string;
  /** Eserin kendi sesinden, kısa sanatçı bildirimi (1-2 cümle) */
  artist_statement: string;
  /** Eseri tek bir bütünlüklü görüntüye bağlayan kavramsal çekirdek */
  central_image: string;
  /** TEK kareli, triptik OLMAYAN, İngilizce FLUX promptu */
  visual_prompt: string;
  /** Üretilen asıl eser görseli */
  artwork_url?: string;
}

/**
 * PROMPT OPTIMIZER çıktısı.
 * Masterpiece sentezini alır ve FLUX'a gönderilmeden önce zenginleştirilmiş,
 * profesyonel, DAİMA İNGİLİZCE bir görsel prompt üretir. Yapısal kırılım, dört
 * sentez katmanını (arketip × alan × evrim × AI çağı) tema baskın olmadan dengeler.
 */
export interface FluxPrompt {
  /** FLUX'a gönderilecek, zenginleştirilmiş, tek paragraf İngilizce prompt. */
  flux_prompt: string;
  /** Görselde istenmeyenler (negatif prompt). */
  negative_prompt: string;
  /** Şeffaflık için katman katman kırılım — UI'da gösterilir. */
  breakdown: {
    /** Kareyi dolduran tek somut özne. */
    subject: string;
    /** Ustanın düşünce prensibinin forma nasıl yansıdığı. */
    archetype_logic: string;
    /** Alana özgü somut görsel/malzeme sinyali. */
    domain_signal: string;
    /** Geçmiş → endüstri → AI geriliminin tek formdaki izi. */
    evolution_tension: string;
    /** Temanın YALNIZCA atmosfer/ışık/duygu olarak işlenişi. */
    theme_atmosphere: string;
    /** Kompozisyon ve kadraj. */
    composition: string;
    /** Stil / medyum / sanat yönetimi etiketleri. */
    style_medium: string;
    /** Işık ve renk paleti. */
    lighting_color: string;
  };
  /** TR: katmanların nasıl dengelendiği — temanın ezmediğinin gerekçesi. */
  balance_rationale: string;
}

export interface FullPipelineResult {
  genome: MasterGenome;
  evolution: EvolutionMap;
  speculation: AIAgeSpeculation;
  artifact: ArtifactProposal;
  critique: Critique;
  masterpiece: FinalArtwork;
  storytelling?: Storytelling;
  /** Masterpiece promptunun FLUX için zenginleştirilmiş İngilizce hali */
  flux_prompt?: FluxPrompt;
  /** Süreç görselleştirmesi (triptik board) görseli */
  image_url?: string;
  /** Asıl eserin görseli */
  artwork_url?: string;
  master: MasterId;
  domain: DomainId;
  theme: ThemeId;
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  love: {
    id: 'love',
    tr: 'AŞK',
    en: 'love',
    essence: 'Bağ kurma, çekim, birleşme ve kaybın hareketi.',
    // ATMOSFER-ONLY: yalnızca ışık/ton/ruh hali. Somut nesne ("organic
    // structures", "circulatory networks") YOK — yoksa tema literal özneye
    // dönüşüp eseri ele geçiriyor. Kavramsal derinlik `essence`'tedir.
    promptHook:
      'a warm intimate atmosphere, soft magnetic glow, tender amber-and-crimson rim light, the close hush of attraction and longing',
  },
  homeland: {
    id: 'homeland',
    tr: 'VATAN',
    en: 'homeland',
    essence: 'Aidiyet, toprak, sınır ve kolektif bellek.',
    promptHook:
      'a grounded solemn atmosphere, deep-rooted ochre and earthen light, the still gravity of belonging, quiet layered dust in the air',
  },
  death: {
    id: 'death',
    tr: 'ÖLÜM',
    en: 'death',
    essence: 'Çözülme, dönüşüm, belleğin veriye geçişi ve kalıcılık.',
    promptHook:
      'a hushed transformative mood, cold luminous glow bleeding into deep shadow, the quiet atmosphere of memory turning to light, entropic stillness',
  },
};
