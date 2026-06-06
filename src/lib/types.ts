/* ============================================================================
 * Active Zero-Waste Atelier types
 * ----------------------------------------------------------------------------
 * Professional material-intelligence contracts for the active waste catalog,
 * material engine, agent pipeline, style catalog, and FLUX prompt generation.
 * Keep these independent from implementation modules to avoid circular imports.
 * ========================================================================== */

export type MasterId = 'leonardo' | 'mimar-sinan' | 'matrakci-nasuh';

export type WasteCategory =
  | 'plastic'
  | 'paper'
  | 'metal'
  | 'glass'
  | 'textile'
  | 'electronic'
  | 'organic'
  | 'urban';

export type MaterialOrigin =
  | 'household'
  | 'urban'
  | 'industrial'
  | 'organic'
  | 'electronic'
  | 'packaging';

export type MaterialSafetyLevel =
  | 'safe'
  | 'handle_with_care'
  | 'sharp'
  | 'toxic_risk'
  | 'electronic_risk'
  | 'biohazard_risk';

export type MaterialRigidity = 'soft' | 'flexible' | 'semi_rigid' | 'rigid' | 'brittle';

export type MaterialTransparency = 'opaque' | 'translucent' | 'transparent' | 'reflective';

export type MaterialWeight = 'very_light' | 'light' | 'medium' | 'heavy';

/** Bir malzemenin kabaca yapısal biçimi — affordance ve foto betim için. */
export type MaterialForm =
  | 'container'
  | 'sheet'
  | 'tube'
  | 'wire'
  | 'rigid'
  | 'granular'
  | 'fabric'
  | 'organic'
  | 'unknown';

export type MaterialMasterId = 'leonardo' | 'matrakciNasuh' | 'mimarSinan';

export type MasterMaterialBehavior = Record<MaterialMasterId, string[]>;

export interface CatalogValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface CatalogStats {
  total: number;
  byCategory: Record<WasteCategory, number>;
  quickPickCount: number;
  safetyLevels: Record<MaterialSafetyLevel, number>;
}

/** Atık verisetindeki (waste-catalog) tek bir tür kaydı (MATERIAL_INTELLIGENCE_CATALOG). */
export interface WasteCatalogEntry {
  id: string;

  label: {
    tr: string;
    en: string;
  };

  category: WasteCategory;

  aliases: {
    tr: string[];
    en: string[];
  };

  material: {
    family: WasteCategory;
    subtype?: string;
    origin: MaterialOrigin;
    biodegradable: boolean;
    recyclable: boolean;
    safetyLevel: MaterialSafetyLevel;
  };

  physical: {
    form: MaterialForm;
    rigidity: MaterialRigidity;
    transparency: MaterialTransparency;
    weight: MaterialWeight;
    texture: string[];
    colors: string[];
  };

  fabrication: {
    canBeCut: boolean;
    canBeBent: boolean;
    canBePierced: boolean;
    canBeTied: boolean;
    canBeGlued: boolean;
    canBeLayered: boolean;
    canHoldStructure: boolean;
    recommendedJoinery: string[];
    visibleCraftMarks: string[];
  };

  conceptualRoles: {
    structural: string[];
    surface: string[];
    symbolic: string[];
    spatial: string[];
  };

  masterBehavior: MasterMaterialBehavior;

  prompting: {
    photoDescriptor: string;
    usedConditionDescriptor: string;
    highRealismDetails: string[];
    avoid: string[];
  };

  ui: {
    typicalUnit: string;
    quickPick: boolean;
    priority: number;
  };
}

/** Envanterdeki tek bir kanonik malzeme kalemi (pipeline'ın tek doğruluk noktası). */
export interface MaterialItem {
  /** catalog id veya eşleşmeyenler için "custom:<slug>" */
  id: string;
  /** Türkçe görünen ad ("şeffaf PET şişe") */
  label: string;
  qty: number;
  unit: string;
  form: MaterialForm;
  properties: string[];
  /** FOTO-GERÇEKÇİ FLUX promptuna girecek İngilizce, tanınır betim. */
  photo_descriptor: string;
  source: 'catalog' | 'freetext' | 'selection';
  /** Optional material-intelligence enrichment for unmatched custom items. */
  used_condition_descriptor?: string;
  material_family_guess?: WasteCategory | string;
  safety_level?: MaterialSafetyLevel;
  fabrication_affordances?: string[];
  conceptual_roles?: string[];
  high_realism_details?: string[];
  avoid_terms?: string[];
  master_behavior_hints?: Partial<MasterMaterialBehavior>;
}

export interface WasteInventory {
  items: MaterialItem[];
  total_pieces: number;
  notes?: string;
}

export interface NormalizeInput {
  mode: 'freetext' | 'selection';
  text?: string;
  selection?: { id: string; qty?: number }[];
}

/** Kullanıcının seçtiği ürün stili. Da Vinci bunlardan yalnızca biridir. */
export interface ProductStyle {
  id: string;
  label_tr: string;
  /** Kullanıcıya görünen kısa açıklama (TR). */
  description: string;
  /** Somut örnek form ("eklemli gerilim düzeneği"). */
  example_form: string;
  /** design ajanına forma dair yön (TR). */
  form_logic: string;
  /** Foto-gerçekçi FLUX promptuna giren İngilizce stil izi. */
  flux_style_descriptor: string;
  aliases?: string[];
  masterId?: MasterId;
  materialMasterId?: MaterialMasterId;
  avoidLiteralism?: string[];
  positivePrinciples?: string[];
  negativePromptTerms?: string[];
  constructionBias?: string[];
  conceptualFocus?: string[];
}

/** Eserin bir bileşeninin hangi envanter kalemlerinden yapıldığı. */
export interface ComponentMapping {
  component: string;
  role: string;
  materials_used: { id: string; qty_used: number }[];
}

export interface ArtworkDesign {
  artwork_title: string;
  /** Eserin ne olduğu — kısa. */
  concept: string;
  /** 2-3 cümle kısa sanatçı notu (atık→yeniden doğuş çerçevesi, hafif). */
  artist_note: string;
  component_material_map: ComponentMapping[];
  /** Sıfır atık ideali: boş olmalı. */
  leftover: { id: string; qty: number }[];
  is_zero_waste: boolean;
  construction_logic?: string;
  structural_strategy?: string;
  conceptual_material_logic?: string;
  exhibition_reading?: string;
  master_principle_translation?: string;
  zero_waste_strategy?: string;
  risk_notes?: string[];
  visual_identity?: string;
}

/** Yapım talimatı paketi (BOM + araçlar + adım adım talimat). */
export interface Prospectus {
  bill_of_materials: { label: string; qty: number; unit: string }[];
  tools_needed: string[];
  steps: { n: number; instruction: string }[];
  estimated_time: string;
  dimensions_hint?: string;
  installation_steps?: string[];
  safety_and_prep?: string[];
  studio_preparation?: string[];
  structural_checks?: string[];
  finishing_notes?: string[];
  exhibition_label_hint?: string;
  documentation_photos?: string[];
  repair_and_disassembly_notes?: string[];
}

/**
 * Seçilen malzemelerle yapılabilecek ALTERNATİF bir eser fikri.
 * Ana tasarımdan farklı bir yön sunar; opsiyonel ek malzeme önerebilir.
 */
export interface AlternativeIdea {
  /** Fikrin kısa, çağrışımlı Türkçe başlığı. */
  title: string;
  /** Eserin ne olduğu ve nasıl kurulacağı — 1-2 cümle. */
  summary: string;
  /** Bu fikrin kullandığı mevcut envanter malzemeleri (Türkçe etiket + adet). */
  materials_used: { label: string; qty: number }[];
  /** Varsa önerilen ek/opsiyonel malzemeler (envanterde yok; Türkçe ad). */
  extra_materials: string[];
  /** Bu fikrin malzemelerle neden uyumlu / kavramsal gerekçesi — 1 cümle. */
  why: string;
}

/** Fikir ajanının çıktısı: 2-3 alternatif eser fikri. */
export interface IdeaVariations {
  ideas: AlternativeIdea[];
}

/** "Ne eksik ne fazla" korunum doğrulamasının çıktısı. */
export interface ConservationReport {
  valid: boolean;
  errors: string[];
  leftover: { id: string; qty: number }[];
  is_zero_waste: boolean;
}

/** FLUX'a gönderilen deterministik asamblaj prompt sözleşmesi. */
export interface AssemblagePrompt {
  /** FLUX'a gönderilecek tek paragraf İngilizce pozitif prompt. */
  flux_prompt: string;
  /** Negatif prompt (destekleyen sağlayıcılar için). */
  negative_prompt: string;
}

/** Pipeline'ın ürettiği bütünlüklü sonuç. */
export interface WastePipelineResult {
  inventory: WasteInventory;
  style: ProductStyle;
  design: ArtworkDesign;
  prospectus: Prospectus;
  flux_prompt?: string;
  artwork_url?: string;
  /** "Örnek" butonuyla mı üretildi. */
  is_example?: boolean;
  created_at: string;
  detected_unentered_materials?: string[];
  detected_missing_materials?: string[];
  realism_issues?: string[];
  realism_score?: number;
  material_fidelity_score?: number;
  image_quality_pass?: boolean;
  /** Aynı malzemelerle yapılabilecek alternatif eser fikirleri (opsiyonel panel). */
  alternative_ideas?: AlternativeIdea[];
}

/* ============================================================================
 * Legacy / research pipeline types
 * ----------------------------------------------------------------------------
 * Synthetic Master research artifacts are preserved for existing imports and
 * historical pipeline screens. The active system above should be preferred for
 * new zero-waste material-intelligence code.
 * ========================================================================== */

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
  generationConstraints?: string[];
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
  visualRules?: {
    avoidLiteralism: string[];
    enforceConceptualRealism: string[];
  };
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
    essence: 'Malzemeler arasında fiziksel ve kavramsal bağ kurma, birleşim noktaları.',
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
    essence: 'Yerel aidiyet, kolektif bellek ve malzemenin geçmiş kökeni.',
    promptHook:
      'a grounded solemn atmosphere, deep-rooted ochre and earthen light, the still gravity of belonging, quiet layered dust in the air',
  },
  death: {
    id: 'death',
    tr: 'ÖLÜM',
    en: 'death',
    essence: 'Atığın eski işlevinin son bulması (nesnesel ölüm) ve sanatsal gövdede yeniden doğması.',
    promptHook:
      'a hushed transformative mood, cold luminous glow bleeding into deep shadow, the quiet atmosphere of memory turning to light, entropic stillness',
  },
};
