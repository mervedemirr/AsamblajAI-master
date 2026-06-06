import {
  MasterGenome,
  EvolutionMap,
  AIAgeSpeculation,
  ArtifactProposal,
  Critique,
  FinalArtwork,
  FullPipelineResult,
  WasteInventory,
  ProductStyle,
  ArtworkDesign,
  Prospectus,
  WastePipelineResult,
} from './types';
import { buildAssemblagePrompt } from './flux-assemblage';
import { itemFromEntryId } from './material-engine';
import { getStyle, DEFAULT_STYLE } from './styles-catalog';

/**
 * Legacy note:
 * This module is not imported by the current UI, but it is kept as serious
 * sample data for fallback/demo usage. Do not reintroduce the former Synthetic
 * Master triptych/poster examples here; all examples must describe the current
 * Zero-Waste Atelier assemblage pipeline.
 */

const mustItem = (id: string, qty: number) => {
  const item = itemFromEntryId(id, qty, 'selection');
  if (!item) throw new Error(`Missing mock material catalog entry: ${id}`);
  return item;
};

const mustStyle = (id: string): ProductStyle => getStyle(id) ?? DEFAULT_STYLE;

const createdAt = '2026-06-02T00:00:00.000Z';

export const mockLeonardoWasteInventory: WasteInventory = {
  items: [
    mustItem('pet_bottle', 2),
    mustItem('wire', 5),
    mustItem('cardboard_box', 2),
    mustItem('old_fabric', 2),
    mustItem('glass_jar', 1),
  ],
  total_pieces: 12,
  notes:
    'COP31 demo inventory: discarded PET fragments, bent wire, crushed cardboard, worn textile and a dusty glass vessel; mechanics of flight without depicting a bird.',
};

export const mockLeonardoStyle: ProductStyle = mustStyle('davinci');

export const mockLeonardoDesign: ArtworkDesign = {
  artwork_title: 'Kaldırma Kuvvetinin Artığı',
  concept:
    'A nonfigurative biomimetic apparatus that studies flight as force, membrane, rib and counterweight rather than as a bird image. The work turns domestic waste into a visible experiment about how movement survives ecological breakdown through repair, tension and material restraint.',
  artist_note:
    'The PET fragments no longer contain water; they become translucent test membranes. Wire, cardboard, fabric and glass are not decoration but evidence of a zero-waste structure learning how to hold air without imitating life.',
  component_material_map: [
    {
      component: 'Translucent pressure membranes',
      role: 'Cut PET surfaces held under tension as aerodynamic skin fragments, visibly creased and imperfect.',
      materials_used: [{ id: 'pet_bottle', qty_used: 2 }],
    },
    {
      component: 'Rib and joint armature',
      role: 'Bent wire loops define force paths, hinge points and counter-tension without forming a literal wing or animal body.',
      materials_used: [{ id: 'wire', qty_used: 5 }],
    },
    {
      component: 'Observation planes',
      role: 'Crushed cardboard panels act as measured prototype surfaces and load-bearing test plates.',
      materials_used: [{ id: 'cardboard_box', qty_used: 2 }],
    },
    {
      component: 'Textile tension bands',
      role: 'Frayed fabric strips bind the membranes to the armature and expose the repair logic.',
      materials_used: [{ id: 'old_fabric', qty_used: 2 }],
    },
    {
      component: 'Glass balance marker',
      role: 'The dusty glass jar becomes a transparent counterweight and optical datum, not a display prop.',
      materials_used: [{ id: 'glass_jar', qty_used: 1 }],
    },
  ],
  leftover: [],
  is_zero_waste: true,
  construction_logic:
    'Build as a tabletop-scale physical test rig: cardboard planes slot into one another, wire ribs pass through punched holes, fabric binds tension points, PET membranes are folded and pierced, and the glass jar stabilizes the off-axis load.',
  structural_strategy:
    'Asymmetric suspension, visible wire load paths, fabric lashing and a low counterweight keep the object physically plausible.',
  conceptual_material_logic:
    'Every material retains evidence of discard while taking a new structural responsibility; no material is hidden as finish.',
  exhibition_reading:
    'Flight appears as a repaired system of forces, not as a romantic animal or technological product.',
  master_principle_translation:
    'Leonardo is translated into observational engineering, joints, ribs, membranes and experiment without historical drawing imitation.',
  zero_waste_strategy:
    'All listed pieces are consumed as visible components; offcuts are folded back into membranes or binding tabs.',
  risk_notes: ['Avoid literal bird silhouette.', 'Avoid cute recycling craft or polished product render.'],
  visual_identity:
    'Serious museum-scale research apparatus, rough handmade construction, translucent PET skin, bent wire ribs and restrained gallery lighting.',
};

export const mockLeonardoProspectus: Prospectus = {
  bill_of_materials: [
    { label: 'PET şişe', qty: 2, unit: 'piece' },
    { label: 'tel', qty: 5, unit: 'piece' },
    { label: 'karton kutu', qty: 2, unit: 'piece' },
    { label: 'eski kumaş', qty: 2, unit: 'piece' },
    { label: 'cam kavanoz', qty: 1, unit: 'piece' },
  ],
  tools_needed: ['maket bıçağı', 'delgeç veya çivi ucu', 'kargaburun', 'koruyucu eldiven', 'sıcak silikon'],
  steps: [
    { n: 1, instruction: 'PET şişeleri yıkayıp kurutun; keskin kenarları içe kıvırılabilecek uzun, düzensiz membran parçalarına kesin.' },
    { n: 2, instruction: 'Kartonları iki taşıyıcı plaka ve bir eğik taban olarak kesin; delik noktalarını wire load path okuyacak şekilde işaretleyin.' },
    { n: 3, instruction: 'Telleri kaburga ve mafsal çizgileri gibi bükün; uçları kartondan geçirip arkada kıvırarak sabitleyin.' },
    { n: 4, instruction: 'PET membranları tel kaburgalara geçirip eski kumaş şeritlerle bağlayın; yüzeyleri simetrik kanat formuna zorlamayın.' },
    { n: 5, instruction: 'Cam kavanozu alçak bir karşı ağırlık ve ışık işareti olarak yerleştirin; temas noktasını kumaşla yastıklayın.' },
    { n: 6, instruction: 'Tüm artan küçük kesikleri bağlantı tırnağı veya basınç rondelası olarak geri kullanın; görünür artık bırakmayın.' },
  ],
  estimated_time: '2.5-3.5 saat',
  dimensions_hint: 'Yaklaşık 55 x 38 x 24 cm; masa üstünde dengelenebilir tek fiziksel asamblaj.',
  safety_and_prep: [
    'PET ve cam kenarlarını kontrol edin; keskin alanları kıvırın veya kumaşla sarın.',
    'Tel uçlarını dışarı açık bırakmayın.',
  ],
  structural_checks: [
    'Cam kavanoz devrilme momentini azaltacak kadar alçakta kalmalı.',
    'PET yüzeyler sadece tel ve kumaş bağlantılara yaslanmalı; görünmez ekstra destek kullanılmamalı.',
  ],
  exhibition_label_hint:
    'Mechanics of flight reconstructed from household waste; no animal image, no product fantasy, only repaired force.',
  repair_and_disassembly_notes: [
    'Bağlar kesilmeden çözülebiliyorsa malzemeler ayrıştırılıp tekrar kullanılabilir.',
  ],
};

export const mockMatrakciWasteInventory: WasteInventory = {
  items: [
    mustItem('cardboard_box', 3),
    mustItem('wire', 4),
    mustItem('pet_bottle', 2),
    mustItem('glass_jar', 1),
    mustItem('dry_leaves', 2),
  ],
  total_pieces: 12,
  notes:
    'COP31 demo inventory: cardboard strata, wire routes, plastic overlays, glass memory node and dry leaves for a city archive rebuilt from its own waste.',
};

export const mockMatrakciStyle: ProductStyle = mustStyle('nasuh');

export const mockMatrakciDesign: ArtworkDesign = {
  artwork_title: 'Kentin Kendi Artığından Haritası',
  concept:
    'A three-dimensional topographic memory structure where city memory is reconstructed from discarded cardboard, wire, plastic, glass and brittle organic traces. It is not a flat miniature, tourist map or toy city; it is an archive of routes, pressure and loss held in real materials.',
  artist_note:
    'The city is not represented from above; it is rebuilt from residues that once moved through it. Waste becomes a simultaneous record of route, collapse, repair and civic memory.',
  component_material_map: [
    {
      component: 'Layered terrain strata',
      role: 'Crushed cardboard plates rise as uneven topographic memory layers and load-bearing terraces.',
      materials_used: [{ id: 'cardboard_box', qty_used: 3 }],
    },
    {
      component: 'Route network armature',
      role: 'Bent wire routes cross the terrain as paths, borders and compressed itineraries.',
      materials_used: [{ id: 'wire', qty_used: 4 }],
    },
    {
      component: 'Plastic memory overlays',
      role: 'Cut transparent PET fragments hover over selected zones as damaged urban data veils.',
      materials_used: [{ id: 'pet_bottle', qty_used: 2 }],
    },
    {
      component: 'Glass memory chamber',
      role: 'A dusty glass jar marks a civic void and refracts the route network without becoming a decorative container.',
      materials_used: [{ id: 'glass_jar', qty_used: 1 }],
    },
    {
      component: 'Seasonal decay fields',
      role: 'Dry leaves are pressed into gaps as brittle evidence of time, weather and neglected public ground.',
      materials_used: [{ id: 'dry_leaves', qty_used: 2 }],
    },
  ],
  leftover: [],
  is_zero_waste: true,
  construction_logic:
    'Stack and notch cardboard strata, stitch wire routes through punched holes, lay PET overlays as partial veils, use glass as an anchor node, and embed dry leaves in protected depressions.',
  structural_strategy:
    'Low layered mass, pinned wire, trapped PET edges and a glass anchor keep the work physically stable.',
  conceptual_material_logic:
    'The work treats waste as urban memory: packaging becomes land, wire becomes route, plastic becomes overlay, glass becomes void and leaves become time.',
  exhibition_reading:
    'A city is read through the discarded matter it produces, moves and fails to repair.',
  master_principle_translation:
    'Matrakci Nasuh is translated into route intelligence, non-perspective simultaneity and layered material archive without flat miniature language.',
  zero_waste_strategy:
    'All listed materials are visible as terrain, route, overlay, marker or temporal surface.',
  risk_notes: ['Avoid flat map poster.', 'Avoid toy city model, mosque replica or classroom diorama.'],
  visual_identity:
    'Low topographic assemblage, rough cardboard strata, bent wire paths, translucent plastic overlays and restrained archival lighting.',
};

export const mockMatrakciProspectus: Prospectus = {
  bill_of_materials: [
    { label: 'karton kutu', qty: 3, unit: 'piece' },
    { label: 'tel', qty: 4, unit: 'piece' },
    { label: 'PET şişe', qty: 2, unit: 'piece' },
    { label: 'cam kavanoz', qty: 1, unit: 'piece' },
    { label: 'kurumuş yaprak', qty: 2, unit: 'handful' },
  ],
  tools_needed: ['maket bıçağı', 'delgeç', 'kargaburun', 'koruyucu eldiven', 'az miktarda sıcak silikon'],
  steps: [
    { n: 1, instruction: 'Kartonları farklı yüksekliklerde strata parçalarına kesin; kusurlu ezik köşeleri yüzey belleği olarak koruyun.' },
    { n: 2, instruction: 'Katmanları düşük bir topografik kütle halinde üst üste getirin ve tel geçişleri için delikler açın.' },
    { n: 3, instruction: 'Telleri rota ve sınır hatları olarak büküp kartondan geçirin; uçları altta kıvırarak kilitleyin.' },
    { n: 4, instruction: 'PET parçalarını seçili bölgeler üzerinde şeffaf örtü gibi yerleştirin; temiz dijital harita görünümü vermeyin.' },
    { n: 5, instruction: 'Cam kavanozu bir bellek boşluğu olarak alçak ve sabit noktaya alın; dry leaves parçalarını korunaklı aralıklara sıkıştırın.' },
    { n: 6, instruction: 'Kalan karton ve PET kırpıntılarını küçük yükselti, işaret veya kenar kilidi olarak kullanın.' },
  ],
  estimated_time: '3-4 saat',
  dimensions_hint: 'Yaklaşık 65 x 45 x 18 cm; alçak masa veya kaide üzerinde sergilenebilir.',
  safety_and_prep: ['Cam kavanozu çatlak açısından kontrol edin.', 'Kuru yaprakları tamamen kuru ve temiz kullanın.'],
  structural_checks: [
    'Karton katmanlar alttan en az üç noktada birbirine kilitlenmeli.',
    'Tel uçları yüzeyden dışarı batıcı şekilde kalmamalı.',
  ],
  exhibition_label_hint:
    'City memory reconstructed from its own waste: route, layer, void and seasonal decay.',
};

export const mockSinanWasteInventory: WasteInventory = {
  items: [
    mustItem('cardboard_box', 4),
    mustItem('pet_bottle', 1),
    mustItem('wire', 6),
    mustItem('old_fabric', 2),
    mustItem('glass_jar', 1),
  ],
  total_pieces: 14,
  notes:
    'COP31 demo inventory: cardboard arches, translucent plastic shell, wire load paths, textile tension and glass light chamber for structural balance after ecological collapse.',
};

export const mockSinanStyle: ProductStyle = mustStyle('sinan');

export const mockSinanDesign: ArtworkDesign = {
  artwork_title: 'Onarım Sonrası Yük Çizgisi',
  concept:
    'An experimental zero-waste load-and-light assemblage that translates structural balance into cardboard arches, wire thrust paths, translucent plastic shell and textile tension. It refuses mosque replica, landmark model or clean architectural maquette language.',
  artist_note:
    'The work asks how a damaged material culture can still carry weight and admit light. Collapse is not illustrated; it is negotiated through compression, repair and visible load transfer.',
  component_material_map: [
    {
      component: 'Compression arch rhythm',
      role: 'Cardboard sections form repeated imperfect arches and buttress planes under visible compression.',
      materials_used: [{ id: 'cardboard_box', qty_used: 4 }],
    },
    {
      component: 'Translucent repaired shell',
      role: 'A cut PET bottle becomes an irregular light-filtering surface, not a dome or sacred building symbol.',
      materials_used: [{ id: 'pet_bottle', qty_used: 1 }],
    },
    {
      component: 'Wire load-path diagram',
      role: 'Bent wire traces thrust, counterforce and repair lines across the arch structure.',
      materials_used: [{ id: 'wire', qty_used: 6 }],
    },
    {
      component: 'Textile tension field',
      role: 'Old fabric strips tie opposing supports and expose the structure as repaired rather than pristine.',
      materials_used: [{ id: 'old_fabric', qty_used: 2 }],
    },
    {
      component: 'Glass light chamber',
      role: 'A glass jar receives and refracts light at the base as a transparent load marker.',
      materials_used: [{ id: 'glass_jar', qty_used: 1 }],
    },
  ],
  leftover: [],
  is_zero_waste: true,
  construction_logic:
    'Cut cardboard into interlocking arch ribs and support planes, bind them with wire thrust paths, stretch fabric across opposing supports, place PET as a translucent shell fragment, and use glass as a low light chamber.',
  structural_strategy:
    'Compression ribs, lateral wire bracing, fabric tension and a low glass mass distribute load without hidden supports.',
  conceptual_material_logic:
    'Discarded packaging, textile, plastic, wire and glass become a civic structure of repair rather than an architectural replica.',
  exhibition_reading:
    'The work frames ecological collapse as a problem of load, light and responsibility.',
  master_principle_translation:
    'Sinan is translated into balance, compression, light and load paths without religious or landmark imitation.',
  zero_waste_strategy:
    'All pieces are assigned to structural, optical or tension roles; small offcuts become wedges and contact pads.',
  risk_notes: ['Avoid literal mosque.', 'Avoid ornamental architecture or clean miniature building.'],
  visual_identity:
    'Open structural test frame, cardboard compression rhythm, visible wire forces, textile lashing, PET light shell and dusty glass optical base.',
};

export const mockSinanProspectus: Prospectus = {
  bill_of_materials: [
    { label: 'karton kutu', qty: 4, unit: 'piece' },
    { label: 'PET şişe', qty: 1, unit: 'piece' },
    { label: 'tel', qty: 6, unit: 'piece' },
    { label: 'eski kumaş', qty: 2, unit: 'piece' },
    { label: 'cam kavanoz', qty: 1, unit: 'piece' },
  ],
  tools_needed: ['maket bıçağı', 'cetvel', 'delgeç', 'kargaburun', 'koruyucu eldiven', 'sıcak silikon'],
  steps: [
    { n: 1, instruction: 'Kartonlardan farklı kalınlıkta kemer ve destek parçaları kesin; ezik yüzeyleri saklamayın.' },
    { n: 2, instruction: 'Kemerleri birbirine geçecek yarıklarla kurun; tabanda geniş ve düşük bir denge alanı bırakın.' },
    { n: 3, instruction: 'Telleri yük yolu gibi büküp kemer uçlarından geçirin; karşı kuvvetleri görünür bırakın.' },
    { n: 4, instruction: 'PET şişeyi tek parça düzensiz ışık kabuğu olarak kesin ve üst açıklığa bağlayın; kubbe maketine çevirmeyin.' },
    { n: 5, instruction: 'Kumaş şeritlerle karşılıklı destekleri gerin; cam kavanozu alçak ışık haznesi ve denge kütlesi olarak yerleştirin.' },
    { n: 6, instruction: 'Artan karton kırpıntılarını takoz, temas pedi veya tel rondelası olarak kullanarak sıfır artık sağlayın.' },
  ],
  estimated_time: '3-4.5 saat',
  dimensions_hint: 'Yaklaşık 50 x 42 x 32 cm; açık strüktür olarak tek parça sergilenir.',
  safety_and_prep: ['Cam ve tel uçları için eldiven kullanın.', 'PET kesim kenarlarını içe kıvırın.'],
  structural_checks: [
    'Kemer ritmi kendi başına ayakta durmalı; PET parça taşıyıcı ana eleman olmamalı.',
    'Kumaş gergiler yükü çekerken kartonu yırtmayacak geniş temasla bağlanmalı.',
  ],
  exhibition_label_hint:
    'Load, light and repair after ecological collapse; structural balance without architectural replica.',
};

const leonardoPrompt = buildAssemblagePrompt(mockLeonardoWasteInventory, mockLeonardoDesign, mockLeonardoStyle);
const matrakciPrompt = buildAssemblagePrompt(mockMatrakciWasteInventory, mockMatrakciDesign, mockMatrakciStyle);
const sinanPrompt = buildAssemblagePrompt(mockSinanWasteInventory, mockSinanDesign, mockSinanStyle);

export const mockLeonardoWastePipelineResult: WastePipelineResult = {
  inventory: mockLeonardoWasteInventory,
  style: mockLeonardoStyle,
  design: mockLeonardoDesign,
  prospectus: mockLeonardoProspectus,
  flux_prompt: leonardoPrompt.flux_prompt,
  is_example: true,
  created_at: createdAt,
};

export const mockMatrakciWastePipelineResult: WastePipelineResult = {
  inventory: mockMatrakciWasteInventory,
  style: mockMatrakciStyle,
  design: mockMatrakciDesign,
  prospectus: mockMatrakciProspectus,
  flux_prompt: matrakciPrompt.flux_prompt,
  is_example: true,
  created_at: createdAt,
};

export const mockSinanWastePipelineResult: WastePipelineResult = {
  inventory: mockSinanWasteInventory,
  style: mockSinanStyle,
  design: mockSinanDesign,
  prospectus: mockSinanProspectus,
  flux_prompt: sinanPrompt.flux_prompt,
  is_example: true,
  created_at: createdAt,
};

export const mockZeroWasteAtelierResults: WastePipelineResult[] = [
  mockLeonardoWastePipelineResult,
  mockMatrakciWastePipelineResult,
  mockSinanWastePipelineResult,
];

export const mockNegativePrompts = {
  leonardo: leonardoPrompt.negative_prompt,
  matrakci: matrakciPrompt.negative_prompt,
  sinan: sinanPrompt.negative_prompt,
};

export const mockMasterGenome: MasterGenome = {
  master: 'Leonardo da Vinci',
  master_id: 'leonardo',
  domain: 'flight',
  theme: 'death',
  theme_tension:
    'Atığın eski işlevinin ölümü, uçuşun romantik imgesine değil, hareketi mümkün kılan maddi kuvvetlerin onarımına çevrilir.',
  core_principles: [
    'Doğayı kopyalamadan hareketin yapısal anatomisini inceleme',
    'Membran, kaburga, mafsal, gerilim ve karşı ağırlığı görünür kılma',
    'Sanat, deney ve mühendisliği tek fiziksel test düzeneğinde birleştirme',
    'Sıfır atık korunumunu estetik değil yapısal zorunluluk olarak kullanma',
  ],
  historical_seed:
    'Leonardo düşüncesindeki gözlem, deney, ölçüm ve hareket anatomisi; güncel sıfır-atık asamblajda fiziksel malzeme zekası olarak yeniden kurulur.',
  original_question:
    'Uçuşu bir kuş imgesine çevirmeden, yalnızca atık malzemelerin taşıdığı gerilim, yüzey ve yük ilişkileriyle görünür kılabilir miyiz?',
};

export const mockEvolutionMap: EvolutionMap = {
  industrial_evolution: [
    {
      era: 'Atık sonrası malzeme okuması',
      form: 'PET, karton, tel, cam ve tekstil kendi eski işlevlerini açıkça taşıyan ham bileşenler olarak kalır.',
      principle_shift:
        'Temsil üretmekten malzemenin gerçek fiziksel davranışını okumaya geçiş.',
    },
    {
      era: 'Korunum ve yapım protokolü',
      form: 'Her parça adetli envanter, görünür bağlantı ve yapısal rol ile kullanılır; artık saklanmaz.',
      principle_shift:
        'Dekoratif geri dönüşümden denetlenebilir sıfır-atık asamblaj protokolüne geçiş.',
    },
    {
      era: 'COP31 kavramsal sanat düzeyi',
      form: 'Eser; ekolojik çöküş, onarım, yük, ışık, bellek ve hareket sorularını fiziksel olarak taşır.',
      principle_shift:
        'Poster veya görsel hikayeden sergilenebilir tekil malzeme yapısına geçiş.',
    },
  ],
  evolution_summary:
    'Pipeline artık tarihsel triptik üretmez; kullanıcı envanterindeki atıkları korunum ilkesiyle ciddi, yapılabilir ve foto-gerçekçi kavramsal asamblaja dönüştürür.',
};

export const mockAIAgeSpeculation: AIAgeSpeculation = {
  ai_age_artifact: {
    title: mockLeonardoDesign.artwork_title,
    type: 'Sıfır-atık kavramsal asamblaj için çok-ajanlı envanter, tasarım ve yapım protokolü',
    description:
      'AI, sanatçı yerine imge uyduran bir poster motoru değil; atık envanterini normalize eden, malzeme korunumunu denetleyen, yapılabilir asamblaj tasarlayan ve FLUX için tek fiziksel eseri tarif eden bir stüdyo altyapısıdır.',
    why_it_is_ai_age:
      'Sistem malzemeyi veri olarak sayar ama sonucu veri estetiğine indirgemez; fiziksel adet, bağlantı, güvenlik, prompt ve yapım talimatı aynı zincirde korunur.',
    conceptual_question:
      'Bir yapay zeka atık malzemeyi eksiltmeden yeni bir yapısal sorumluluğa çeviriyorsa, üretim mi yapıyor yoksa tüketim sonrası sorumluluğu görünür mü kılıyor?',
  },
};

export const mockArtifactProposal: ArtifactProposal = {
  artifact_title: mockLeonardoDesign.artwork_title,
  manifesto:
    'Bu proje geri dönüşümü sevimli bir el işi olarak değil, tüketim sonrası maddenin kamusal sorumluluğu olarak ele alır. Her parça sayılır, görünür kalır ve yeni görevini fiziksel olarak taşır; sanat, atığın üstünü kapatmaz, atığın artık kaçamadığı bir yapı kurar.',
  visual_language: {
    layout: 'single physical zero-waste assemblage, not a poster, not a triptych, not an illustration',
    past_panel:
      'discarded material memory: crushed cardboard, dusty glass, worn fabric, cut PET and bent wire remain visibly used',
    industrial_panel:
      'construction logic: load paths, punched holes, tension ties, folded tabs, compression points and repair marks',
    ai_panel:
      'multi-agent protocol: inventory conservation, serious product style, fabrication prospectus and photorealistic FLUX prompt',
    color_logic:
      'muted material palette from actual waste: transparent PET, brown cardboard, dull metal wire, dusty glass and faded textile',
    composition_logic:
      'The work is read as one physically plausible assemblage where every listed item has a visible structural or conceptual role.',
  },
  visual_prompt: leonardoPrompt.flux_prompt,
};

export const mockCritique: Critique = {
  is_it_new:
    'Yenilik, atığı temsili bir sürdürülebilirlik görseline çevirmek değil; adetli envanteri, sıfır artık denetimini, yapım prospektüsünü ve foto-gerçekçi tek eser promptunu aynı üretim disiplininde birleştirmektir.',
  risk:
    'Malzeme sayımı gevşerse eser yeniden jenerik eko-dekor veya eski poster mantığına düşer. Leonardo için literal kuş, Matrakçı için düz minyatür, Sinan için cami maketi özellikle engellenmelidir.',
  strength:
    'Örnekler fiziksel olarak yapılabilir atıklara dayanır; kavramsal dil ciddi, malzeme rolleri açık ve negatif promptlar eski demo estetiğini dışlayacak kadar nettir.',
  final_question:
    'Sıfır-atık sanat, malzemeyi güzelleştirmekle mi yetinir, yoksa tüketim sonrası sorumluluğun ağırlığını gerçekten taşıyan bir yapı kurabilir mi?',
};

export const mockFinalArtwork: FinalArtwork = {
  title: mockLeonardoDesign.artwork_title,
  medium: 'Tekil sıfır-atık kavramsal asamblaj; PET, tel, karton, eski kumaş ve cam',
  artist_statement: mockLeonardoDesign.artist_note,
  central_image:
    'Kuşa benzemeyen, fakat uçuşun mekanik koşullarını PET membran, tel kaburga, karton plaka, tekstil gerilim ve cam karşı ağırlıkla görünür kılan fiziksel araştırma aparatı.',
  visual_prompt: leonardoPrompt.flux_prompt,
};

export const mockFullPipelineResult: FullPipelineResult = {
  genome: mockMasterGenome,
  evolution: mockEvolutionMap,
  speculation: mockAIAgeSpeculation,
  artifact: mockArtifactProposal,
  critique: mockCritique,
  masterpiece: mockFinalArtwork,
  master: 'leonardo',
  domain: 'flight',
  theme: 'death',
};

export const mockDataByDomain: Record<string, FullPipelineResult> = {
  flight: mockFullPipelineResult,
  defense: {
    ...mockFullPipelineResult,
    artifact: {
      ...mockArtifactProposal,
      artifact_title: 'Savunmasız Malzemenin Taşıyıcı Hattı',
      manifesto:
        'Savunma burada silah veya zırh değil; kırılgan atıkların birbirini taşıyacak şekilde sorumluluk üstlenmesidir.',
    },
  },
  city: {
    ...mockFullPipelineResult,
    artifact: {
      ...mockArtifactProposal,
      artifact_title: mockMatrakciDesign.artwork_title,
      visual_prompt: matrakciPrompt.flux_prompt,
    },
    masterpiece: {
      ...mockFinalArtwork,
      title: mockMatrakciDesign.artwork_title,
      artist_statement: mockMatrakciDesign.artist_note,
      central_image:
        'Karton katmanlar, tel rotalar, plastik örtüler, cam düğüm ve kuru yapraklarla kurulan üç boyutlu kent belleği.',
      visual_prompt: matrakciPrompt.flux_prompt,
    },
    master: 'matrakci-nasuh',
    domain: 'city',
  },
  anatomy: mockFullPipelineResult,
  water: {
    ...mockFullPipelineResult,
    artifact: {
      ...mockArtifactProposal,
      artifact_title: mockSinanDesign.artwork_title,
      visual_prompt: sinanPrompt.flux_prompt,
    },
    masterpiece: {
      ...mockFinalArtwork,
      title: mockSinanDesign.artwork_title,
      artist_statement: mockSinanDesign.artist_note,
      central_image:
        'Karton kemer, PET ışık kabuğu, tel yük yolları, kumaş gerilim ve cam ışık haznesiyle kurulan onarım sonrası denge.',
      visual_prompt: sinanPrompt.flux_prompt,
    },
    master: 'mimar-sinan',
    domain: 'water',
  },
};
