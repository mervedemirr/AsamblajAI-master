/**
 * ZERO-WASTE MATERIAL INTELLIGENCE CATALOG
 * ----------------------------------------------------------------------------
 * Core material intelligence for a zero-waste conceptual art multi-agent system.
 * The catalog supports bilingual free-text detection, quick-pick UI selection,
 * physical assemblage reasoning, safety-aware handling, master-specific material
 * behavior, and English prompt blocks for photoreal FLUX image generation.
 *
 * Turkish labels and aliases serve user input. Prompt-facing language is English
 * and intentionally curatorial: materials should read as real discarded objects,
 * structurally assembled, never as decorative recycling craft.
 */

import type {
  CatalogStats,
  CatalogValidationReport,
  MaterialForm,
  MaterialMasterId,
  MaterialOrigin,
  MaterialRigidity,
  MaterialSafetyLevel,
  MaterialTransparency,
  MaterialWeight,
  MasterId,
  WasteCatalogEntry,
  WasteCategory,
} from './types';

interface EntryInput {
  id: string;
  label_tr: string;
  label_en: string;
  category: WasteCategory;
  aliases_tr: string[];
  aliases_en: string[];
  form: MaterialForm;
  photoDescriptor: string;
  usedConditionDescriptor?: string;
  origin?: MaterialOrigin;
  biodegradable?: boolean;
  recyclable?: boolean;
  safetyLevel?: MaterialSafetyLevel;
  safetyWarnings?: string[];
  rigidity?: MaterialRigidity;
  transparency?: MaterialTransparency;
  weight?: MaterialWeight;
  texture?: string[];
  colors?: string[];
  fabrication?: Partial<WasteCatalogEntry['fabrication']>;
  conceptualRoles?: Partial<WasteCatalogEntry['conceptualRoles']>;
  masterBehavior?: Partial<WasteCatalogEntry['masterBehavior']>;
  highRealismDetails?: string[];
  avoid?: string[];
  typicalUnit?: string;
  quickPick?: boolean;
  priority?: number;
}

const GENERAL_AVOID_TERMS = [
  'clean new materials',
  'perfect product render',
  'school craft',
  'toy-like object',
  'decorative recycling craft',
  'too polished',
  'luxury materials',
  'brand logos',
  'text labels',
  'unrealistic material fusion',
];

const uniq = <T>(items: T[]): T[] => Array.from(new Set(items.filter(Boolean)));

const compactJoin = (parts: string[]): string => parts.filter(Boolean).join(', ');

const categoryDefaults: Record<WasteCategory, {
  origin: MaterialOrigin;
  biodegradable: boolean;
  recyclable: boolean;
  texture: string[];
  colors: string[];
  structural: string[];
  surface: string[];
  symbolic: string[];
  spatial: string[];
  avoid: string[];
}> = {
  plastic: {
    origin: 'packaging',
    biodegradable: false,
    recyclable: true,
    texture: ['scratched polymer surface', 'creased disposable skin', 'molded seams'],
    colors: ['transparent', 'milky white', 'faded consumer color'],
    structural: ['lightweight shell', 'translucent membrane', 'modular spacer'],
    surface: ['reflective highlight', 'creased synthetic skin', 'thin luminous layer'],
    symbolic: ['petrochemical afterlife', 'single-use consumption residue', 'synthetic ecological memory'],
    spatial: ['light filter', 'hollow volume', 'fragile boundary'],
    avoid: ['fresh plastic product', 'perfect glossy plastic'],
  },
  paper: {
    origin: 'packaging',
    biodegradable: true,
    recyclable: true,
    texture: ['fibrous torn edge', 'creased paper grain', 'printed ink residue'],
    colors: ['brown kraft', 'yellowed white', 'faded ink'],
    structural: ['laminated plane', 'folded support panel', 'cartographic layer'],
    surface: ['matte fiber field', 'printed memory skin', 'creased terrain'],
    symbolic: ['archival residue', 'bureaucratic memory', 'temporary civic record'],
    spatial: ['map plane', 'layered terrain', 'section cut'],
    avoid: ['clean stationery', 'flat scrapbook look'],
  },
  metal: {
    origin: 'household',
    biodegradable: false,
    recyclable: true,
    texture: ['dented metal skin', 'oxidized edge', 'crimped seam'],
    colors: ['dull silver', 'rust brown', 'scratched grey'],
    structural: ['load path', 'joint hardware', 'tension skeleton'],
    surface: ['cold reflective scar', 'oxidized highlight', 'industrial edge'],
    symbolic: ['industrial residue', 'repair culture', 'mechanical memory'],
    spatial: ['force line', 'hinge point', 'urban infrastructure trace'],
    avoid: ['new chrome hardware', 'jewelry-like metal finish'],
  },
  glass: {
    origin: 'household',
    biodegradable: false,
    recyclable: true,
    texture: ['scratched glass surface', 'chipped edge', 'dusty transparency'],
    colors: ['clear glass', 'green tint', 'amber tint'],
    structural: ['light marker', 'fragile boundary', 'transparent vessel'],
    surface: ['refracted highlight', 'memory reflection', 'glare fragment'],
    symbolic: ['fragile memory', 'domestic residue', 'broken transparency'],
    spatial: ['light aperture', 'threshold marker', 'reflective void'],
    avoid: ['perfect crystal sculpture', 'luxury glassware'],
  },
  textile: {
    origin: 'household',
    biodegradable: false,
    recyclable: true,
    texture: ['frayed fiber', 'worn weave', 'loose thread'],
    colors: ['faded textile color', 'washed blue', 'dusty neutral'],
    structural: ['tension binding', 'soft hinge', 'wrapped joint'],
    surface: ['fibrous skin', 'patched membrane', 'draped shadow'],
    symbolic: ['bodily memory', 'domestic labor trace', 'repair and care'],
    spatial: ['tied route', 'soft partition', 'suspended line'],
    avoid: ['new fashion fabric', 'cute plush craft'],
  },
  electronic: {
    origin: 'electronic',
    biodegradable: false,
    recyclable: true,
    texture: ['solder points', 'insulated wire skin', 'scratched electronic casing'],
    colors: ['circuit green', 'black insulation', 'copper orange'],
    structural: ['signal skeleton', 'technical node', 'wired connector'],
    surface: ['micro-urban circuit field', 'coded residue', 'electronic patina'],
    symbolic: ['obsolete intelligence', 'technological afterlife', 'discarded signal memory'],
    spatial: ['network node', 'data route', 'sensorial fragment'],
    avoid: ['working gadget render', 'futuristic clean circuit board'],
  },
  organic: {
    origin: 'organic',
    biodegradable: true,
    recyclable: false,
    texture: ['dry organic grain', 'brittle natural surface', 'earth dust'],
    colors: ['ochre brown', 'dry beige', 'muted green'],
    structural: ['branching armature', 'biomorphic rib', 'natural spacer'],
    surface: ['earthy texture', 'porous skin', 'seasonal residue'],
    symbolic: ['ecological cycle', 'compostable memory', 'biological time'],
    spatial: ['growth line', 'root network', 'seasonal field'],
    avoid: ['fresh garden decoration', 'floral craft arrangement'],
  },
  urban: {
    origin: 'urban',
    biodegradable: false,
    recyclable: false,
    texture: ['street-worn abrasion', 'folded public residue', 'dirty edge'],
    colors: ['faded civic color', 'asphalt grey', 'warning orange'],
    structural: ['urban trace', 'temporary connector', 'found infrastructure fragment'],
    surface: ['civic memory layer', 'weathered public skin', 'street archive'],
    symbolic: ['public movement residue', 'urban ecological memory', 'discarded civic evidence'],
    spatial: ['route marker', 'border strip', 'city fragment'],
    avoid: ['clean souvenir object', 'legible advertising design'],
  },
};

const formDefaults: Record<MaterialForm, {
  rigidity: MaterialRigidity;
  transparency: MaterialTransparency;
  weight: MaterialWeight;
  canBeCut: boolean;
  canBeBent: boolean;
  canBePierced: boolean;
  canBeTied: boolean;
  canBeGlued: boolean;
  canBeLayered: boolean;
  canHoldStructure: boolean;
  recommendedJoinery: string[];
  visibleCraftMarks: string[];
}> = {
  container: {
    rigidity: 'semi_rigid',
    transparency: 'opaque',
    weight: 'light',
    canBeCut: true,
    canBeBent: false,
    canBePierced: true,
    canBeTied: false,
    canBeGlued: true,
    canBeLayered: false,
    canHoldStructure: true,
    recommendedJoinery: ['wire wrapping', 'punched holes with string binding', 'hot glue at contact points'],
    visibleCraftMarks: ['puncture holes', 'cut rims', 'glue droplets', 'dented walls'],
  },
  sheet: {
    rigidity: 'flexible',
    transparency: 'opaque',
    weight: 'very_light',
    canBeCut: true,
    canBeBent: true,
    canBePierced: true,
    canBeTied: false,
    canBeGlued: true,
    canBeLayered: true,
    canHoldStructure: false,
    recommendedJoinery: ['layering', 'stitching', 'paper tabs', 'hot glue'],
    visibleCraftMarks: ['torn edges', 'fold lines', 'overlapping seams', 'wrinkles'],
  },
  tube: {
    rigidity: 'semi_rigid',
    transparency: 'opaque',
    weight: 'light',
    canBeCut: true,
    canBeBent: true,
    canBePierced: true,
    canBeTied: false,
    canBeGlued: true,
    canBeLayered: false,
    canHoldStructure: true,
    recommendedJoinery: ['slot joints', 'wire pins', 'string binding', 'hot glue'],
    visibleCraftMarks: ['cut tube ends', 'pin holes', 'crushed rims'],
  },
  wire: {
    rigidity: 'flexible',
    transparency: 'opaque',
    weight: 'light',
    canBeCut: true,
    canBeBent: true,
    canBePierced: false,
    canBeTied: true,
    canBeGlued: false,
    canBeLayered: false,
    canHoldStructure: true,
    recommendedJoinery: ['twisting', 'bending', 'loop joints', 'wire wrapping'],
    visibleCraftMarks: ['twisted knots', 'bent elbows', 'exposed ends', 'tension loops'],
  },
  rigid: {
    rigidity: 'rigid',
    transparency: 'opaque',
    weight: 'medium',
    canBeCut: false,
    canBeBent: false,
    canBePierced: false,
    canBeTied: false,
    canBeGlued: true,
    canBeLayered: false,
    canHoldStructure: true,
    recommendedJoinery: ['wire wrapping', 'clamping', 'hot glue', 'balanced stacking'],
    visibleCraftMarks: ['scratched edges', 'pressure marks', 'glue contact points'],
  },
  granular: {
    rigidity: 'rigid',
    transparency: 'opaque',
    weight: 'very_light',
    canBeCut: false,
    canBeBent: false,
    canBePierced: true,
    canBeTied: false,
    canBeGlued: true,
    canBeLayered: true,
    canHoldStructure: false,
    recommendedJoinery: ['threading', 'hot glue clusters', 'wire loops', 'surface embedding'],
    visibleCraftMarks: ['glue beads', 'tiny drilled holes', 'irregular spacing'],
  },
  fabric: {
    rigidity: 'soft',
    transparency: 'opaque',
    weight: 'very_light',
    canBeCut: true,
    canBeBent: true,
    canBePierced: true,
    canBeTied: true,
    canBeGlued: true,
    canBeLayered: true,
    canHoldStructure: false,
    recommendedJoinery: ['knotting', 'stitching', 'wrapping', 'weaving'],
    visibleCraftMarks: ['frayed edges', 'knots', 'loose threads', 'stitched repairs'],
  },
  organic: {
    rigidity: 'brittle',
    transparency: 'opaque',
    weight: 'very_light',
    canBeCut: true,
    canBeBent: false,
    canBePierced: true,
    canBeTied: true,
    canBeGlued: true,
    canBeLayered: true,
    canHoldStructure: true,
    recommendedJoinery: ['twine binding', 'wire wrapping', 'pinning', 'dry fitting'],
    visibleCraftMarks: ['broken tips', 'dust', 'natural cracks', 'binding marks'],
  },
  unknown: {
    rigidity: 'semi_rigid',
    transparency: 'opaque',
    weight: 'light',
    canBeCut: true,
    canBeBent: false,
    canBePierced: true,
    canBeTied: false,
    canBeGlued: true,
    canBeLayered: false,
    canHoldStructure: false,
    recommendedJoinery: ['string binding', 'wire wrapping', 'hot glue'],
    visibleCraftMarks: ['uneven edges', 'visible repairs', 'adhesive marks'],
  },
};

const safetyMessages: Record<MaterialSafetyLevel, string[]> = {
  safe: [],
  handle_with_care: ['Handle with care; clean and dry the material before studio use.'],
  sharp: ['Sharp edges are possible; use gloves, eye protection, and blunt exposed points before assembly.'],
  toxic_risk: ['Do not cut, crush, heat, or puncture batteries or chemically contaminated parts; isolate them from hands-on student handling.'],
  electronic_risk: ['Use e-waste as inert sculptural material only after power is removed; avoid heat, cutting dust, and exposed sharp solder points.'],
  biohazard_risk: ['Used hygiene materials should be represented with clean stand-ins or sealed samples; avoid direct handling of contaminated items.'],
};

const masterDefaults = (
  input: EntryInput,
  structural: string[],
  spatial: string[],
): WasteCatalogEntry['masterBehavior'] => ({
  leonardo: [
    `Use ${input.photoDescriptor} as observed mechanical evidence: ${structural[0]}, joints, ribs, counterweights, or prototype surfaces.`,
    'Expose trial-and-error construction, tension, pins, and imperfect handmade connection logic; avoid literal animal or machine copying.',
  ],
  matrakciNasuh: [
    `Translate ${input.photoDescriptor} into non-perspective route systems, layered city memory, borders, and itinerary marks.`,
    `Use the material for ${spatial[0]} and civic archive logic, not as flat decorative miniature patterning.`,
  ],
  mimarSinan: [
    `Use ${input.photoDescriptor} to express load, light, vault rhythm, compression, or balanced structural geometry.`,
    'Make the assembly read as spatial engineering and luminous massing, never as a simple mosque imitation.',
  ],
});

const inferSafety = (input: EntryInput): MaterialSafetyLevel => {
  if (input.safetyLevel) return input.safetyLevel;
  if (input.id.includes('battery')) return 'toxic_risk';
  if (input.category === 'electronic') return 'electronic_risk';
  if (input.id.includes('broken') || input.id.includes('shard') || input.id.includes('nail') || input.id.includes('screw') || input.id.includes('rusted')) {
    return 'sharp';
  }
  if (input.id.includes('mask') || input.id.includes('glove')) return 'biohazard_risk';
  if (input.category === 'glass' || input.category === 'metal') return 'handle_with_care';
  return 'safe';
};

const buildEntry = (input: EntryInput): WasteCatalogEntry => {
  const cat = categoryDefaults[input.category];
  const form = formDefaults[input.form];
  const safetyLevel = inferSafety(input);
  const texture = uniq([...(input.texture || []), ...cat.texture]);
  const colors = uniq([...(input.colors || []), ...cat.colors]);
  const structural = uniq([...(input.conceptualRoles?.structural || []), ...cat.structural]);
  const surface = uniq([...(input.conceptualRoles?.surface || []), ...cat.surface]);
  const symbolic = uniq([...(input.conceptualRoles?.symbolic || []), ...cat.symbolic]);
  const spatial = uniq([...(input.conceptualRoles?.spatial || []), ...cat.spatial]);
  const defaultMaster = masterDefaults(input, structural, spatial);

  return {
    id: input.id,
    label: { tr: input.label_tr, en: input.label_en },
    category: input.category,
    aliases: {
      tr: uniq([input.label_tr, ...input.aliases_tr]),
      en: uniq([input.label_en, ...input.aliases_en]),
    },
    material: {
      family: input.category,
      subtype: input.id,
      origin: input.origin || cat.origin,
      biodegradable: input.biodegradable ?? cat.biodegradable,
      recyclable: input.recyclable ?? cat.recyclable,
      safetyLevel,
    },
    physical: {
      form: input.form,
      rigidity: input.rigidity || form.rigidity,
      transparency: input.transparency || form.transparency,
      weight: input.weight || form.weight,
      texture,
      colors,
    },
    fabrication: {
      canBeCut: input.fabrication?.canBeCut ?? form.canBeCut,
      canBeBent: input.fabrication?.canBeBent ?? form.canBeBent,
      canBePierced: input.fabrication?.canBePierced ?? form.canBePierced,
      canBeTied: input.fabrication?.canBeTied ?? form.canBeTied,
      canBeGlued: input.fabrication?.canBeGlued ?? form.canBeGlued,
      canBeLayered: input.fabrication?.canBeLayered ?? form.canBeLayered,
      canHoldStructure: input.fabrication?.canHoldStructure ?? form.canHoldStructure,
      recommendedJoinery: uniq([...(input.fabrication?.recommendedJoinery || []), ...form.recommendedJoinery]),
      visibleCraftMarks: uniq([...(input.fabrication?.visibleCraftMarks || []), ...form.visibleCraftMarks]),
    },
    conceptualRoles: { structural, surface, symbolic, spatial },
    masterBehavior: {
      leonardo: uniq([...(input.masterBehavior?.leonardo || []), ...(defaultMaster.leonardo || [])]),
      matrakciNasuh: uniq([...(input.masterBehavior?.matrakciNasuh || []), ...(defaultMaster.matrakciNasuh || [])]),
      mimarSinan: uniq([...(input.masterBehavior?.mimarSinan || []), ...(defaultMaster.mimarSinan || [])]),
    },
    prompting: {
      photoDescriptor: input.photoDescriptor,
      usedConditionDescriptor: input.usedConditionDescriptor || `used, worn, imperfect ${input.photoDescriptor}`,
      highRealismDetails: uniq([
        ...(input.highRealismDetails || []),
        ...form.visibleCraftMarks,
        'dust caught in seams',
        'uneven handmade alignment',
      ]),
      avoid: uniq([...(input.avoid || []), ...cat.avoid]),
    },
    ui: {
      typicalUnit: input.typicalUnit || 'piece',
      quickPick: input.quickPick || false,
      priority: input.priority || (input.quickPick ? 50 : 0),
    },
  };
};

export const WASTE_CATALOG: WasteCatalogEntry[] = [
  buildEntry({
    id: 'pet_bottle', label_tr: 'PET şişe', label_en: 'PET plastic bottle', category: 'plastic',
    aliases_tr: ['pet şişe', 'plastik şişe', 'su şişesi', 'pet', 'şişe', 'plastik şişeler', 'pet şişeler'],
    aliases_en: ['pet bottle', 'plastic bottle', 'water bottle', 'transparent bottle', 'discarded plastic bottle'],
    form: 'container', transparency: 'transparent', photoDescriptor: 'cut and creased transparent PET plastic bottle fragments',
    typicalUnit: 'piece', quickPick: true, priority: 100,
    conceptualRoles: {
      structural: ['transparent shell fragment', 'lightweight aerodynamic membrane'],
      surface: ['water-like lens distortion', 'translucent ecological skin'],
      symbolic: ['bottled water culture', 'disposable transparency'],
      spatial: ['water path overlay', 'light-filtering boundary'],
    },
    masterBehavior: {
      leonardo: ['Use as translucent membrane fragments connected to wire ribs; never turn them into literal bird wings.'],
      matrakciNasuh: ['Use as transparent route layers, water paths, or map overlays in a non-perspective urban archive.'],
      mimarSinan: ['Use as light-filtering shell fragments or translucent dome skin with visible seams and load logic.'],
    },
    highRealismDetails: ['crushed bottle neck rings', 'creased transparent highlights', 'cut label scars'],
    avoid: ['intact supermarket bottle hero object'],
  }),
  buildEntry({ id: 'plastic_cap', label_tr: 'plastik kapak', label_en: 'plastic bottle caps', category: 'plastic', aliases_tr: ['plastik kapak', 'şişe kapağı', 'kapak', 'mavi kapak'], aliases_en: ['plastic cap', 'bottle cap', 'plastic caps', 'bottle lids'], form: 'granular', photoDescriptor: 'small mismatched plastic bottle caps with scuffed rims', typicalUnit: 'piece', quickPick: true, priority: 88, conceptualRoles: { structural: ['modular node', 'spacer disk'], spatial: ['coded point field'] } }),
  buildEntry({ id: 'plastic_bag', label_tr: 'plastik poşet', label_en: 'plastic shopping bag', category: 'plastic', aliases_tr: ['plastik poşet', 'naylon poşet', 'market poşeti', 'poşet', 'naylon torba'], aliases_en: ['plastic bag', 'shopping bag', 'plastic bags', 'grocery bag'], form: 'sheet', rigidity: 'soft', transparency: 'translucent', photoDescriptor: 'crumpled translucent plastic shopping bag film', typicalUnit: 'piece', quickPick: true, priority: 82, conceptualRoles: { surface: ['ghostly translucent veil', 'wrinkled synthetic atmosphere'], spatial: ['soft suspended partition'] } }),
  buildEntry({ id: 'yogurt_cup', label_tr: 'yoğurt kabı', label_en: 'plastic yogurt tub', category: 'plastic', aliases_tr: ['yoğurt kabı', 'plastik kap', 'margarin kabı', 'ayran kabı', 'plastik kase'], aliases_en: ['yogurt cup', 'yogurt tub', 'plastic container', 'margarine tub'], form: 'container', photoDescriptor: 'empty white plastic yogurt tub with stained rim', typicalUnit: 'piece', conceptualRoles: { structural: ['shallow volume module'], spatial: ['domestic hollow body'] } }),
  buildEntry({ id: 'straw', label_tr: 'pipet', label_en: 'plastic drinking straw', category: 'plastic', aliases_tr: ['pipet', 'kamış', 'plastik pipet', 'pipetler'], aliases_en: ['straw', 'drinking straw', 'straws', 'plastic straws'], form: 'tube', rigidity: 'flexible', photoDescriptor: 'thin colorful plastic drinking straws cut into structural tubes', typicalUnit: 'piece', conceptualRoles: { structural: ['micro-column', 'lightweight conduit'], spatial: ['flow line'] } }),
  buildEntry({ id: 'cd_disc', label_tr: 'CD/DVD', label_en: 'CD or DVD disc', category: 'plastic', aliases_tr: ['cd', 'dvd', 'disk', 'plak', 'eski cd'], aliases_en: ['cd', 'dvd', 'compact disc', 'dvd disc', 'cds'], form: 'rigid', transparency: 'reflective', photoDescriptor: 'scratched iridescent compact disc fragments', typicalUnit: 'piece', conceptualRoles: { surface: ['spectral reflection', 'obsolete data mirror'], symbolic: ['dead media memory'] }, avoid: ['perfect rainbow disk logo'] }),
  buildEntry({ id: 'styrofoam', label_tr: 'strafor köpük', label_en: 'styrofoam packaging foam', category: 'plastic', aliases_tr: ['strafor', 'köpük', 'ambalaj köpüğü', 'eps', 'beyaz köpük'], aliases_en: ['styrofoam', 'packaging foam', 'foam block', 'polystyrene'], form: 'rigid', weight: 'very_light', photoDescriptor: 'chipped white styrofoam packaging blocks with bead texture', typicalUnit: 'piece', conceptualRoles: { structural: ['lightweight mass block'], surface: ['porous artificial geology'] } }),
  buildEntry({ id: 'bubble_wrap', label_tr: 'balonlu naylon', label_en: 'bubble wrap', category: 'plastic', aliases_tr: ['balonlu naylon', 'kabarcıklı naylon', 'patpat', 'hava kabarcıklı naylon'], aliases_en: ['bubble wrap', 'bubble pack', 'air bubble sheet'], form: 'sheet', rigidity: 'flexible', transparency: 'translucent', photoDescriptor: 'transparent bubble wrap sheet with crushed air pockets', typicalUnit: 'piece', conceptualRoles: { surface: ['cellular translucent skin'], spatial: ['protective air membrane'] } }),
  buildEntry({ id: 'plastic_food_tray', label_tr: 'plastik gıda tepsisi', label_en: 'plastic food tray', category: 'plastic', aliases_tr: ['gıda tepsisi', 'plastik tepsi', 'köpük tabak', 'hazır yemek kabı'], aliases_en: ['plastic food tray', 'food tray', 'takeaway tray', 'disposable tray'], form: 'container', photoDescriptor: 'shallow black plastic food tray with greasy scratches', typicalUnit: 'piece', conceptualRoles: { structural: ['shallow plinth', 'modular tray volume'] } }),
  buildEntry({ id: 'packaging_blister', label_tr: 'şeffaf blister ambalaj', label_en: 'transparent packaging blister', category: 'plastic', aliases_tr: ['blister', 'şeffaf ambalaj', 'plastik blister', 'ürün ambalajı'], aliases_en: ['packaging blister', 'transparent blister', 'clear plastic packaging'], form: 'container', transparency: 'transparent', photoDescriptor: 'thin transparent packaging blister with molded cavities and cut edges', typicalUnit: 'piece', conceptualRoles: { surface: ['molded transparent relief'], spatial: ['negative product cavity'] } }),
  buildEntry({ id: 'detergent_bottle', label_tr: 'deterjan şişesi', label_en: 'detergent bottle', category: 'plastic', aliases_tr: ['deterjan şişesi', 'temizlik şişesi', 'çamaşır suyu bidonu'], aliases_en: ['detergent bottle', 'cleaner bottle', 'laundry bottle'], form: 'container', photoDescriptor: 'opaque detergent bottle cut into thick colored plastic panels', typicalUnit: 'piece', safetyLevel: 'handle_with_care', conceptualRoles: { structural: ['thick load-bearing plastic panel'], symbolic: ['domestic chemical residue'] } }),
  buildEntry({ id: 'shampoo_bottle', label_tr: 'şampuan şişesi', label_en: 'shampoo bottle', category: 'plastic', aliases_tr: ['şampuan şişesi', 'kozmetik şişesi', 'duş jeli şişesi'], aliases_en: ['shampoo bottle', 'cosmetic bottle', 'shower gel bottle'], form: 'container', photoDescriptor: 'flattened shampoo bottle pieces with pearly scratched plastic', typicalUnit: 'piece', conceptualRoles: { surface: ['pearly domestic skin'], symbolic: ['body-care residue'] } }),
  buildEntry({ id: 'plastic_cutlery', label_tr: 'plastik çatal kaşık', label_en: 'plastic spoon and fork', category: 'plastic', aliases_tr: ['plastik kaşık', 'plastik çatal', 'kullan at çatal', 'kullan at kaşık'], aliases_en: ['plastic spoon', 'plastic fork', 'plastic cutlery', 'disposable cutlery'], form: 'rigid', weight: 'very_light', photoDescriptor: 'snapped disposable plastic spoons and forks with rough broken handles', typicalUnit: 'piece', conceptualRoles: { structural: ['thin rib element', 'repeated utensil spine'] } }),
  buildEntry({ id: 'plastic_mesh_bag', label_tr: 'file meyve torbası', label_en: 'plastic mesh fruit bag', category: 'plastic', aliases_tr: ['file torba', 'meyve filesi', 'soğan filesi', 'plastik file'], aliases_en: ['plastic mesh bag', 'fruit mesh bag', 'onion net bag'], form: 'fabric', transparency: 'translucent', photoDescriptor: 'stretched plastic mesh fruit bag netting with torn knots', typicalUnit: 'piece', conceptualRoles: { structural: ['tension net'], spatial: ['porous boundary'] } }),
  buildEntry({ id: 'broken_plastic_toy', label_tr: 'kırık plastik oyuncak parçası', label_en: 'broken plastic toy fragment', category: 'plastic', aliases_tr: ['kırık oyuncak', 'oyuncak parçası', 'plastik oyuncak kırığı'], aliases_en: ['broken toy', 'toy fragment', 'broken plastic toy'], form: 'rigid', safetyLevel: 'handle_with_care', photoDescriptor: 'broken colored plastic toy fragments with snapped tabs', typicalUnit: 'piece', conceptualRoles: { symbolic: ['discarded childhood commodity', 'failed playful object'] }, avoid: ['cute toy scene'] }),
  buildEntry({ id: 'plastic_label_strip', label_tr: 'plastik etiket şeridi', label_en: 'plastic label strip', category: 'plastic', aliases_tr: ['etiket şeridi', 'plastik etiket', 'ambalaj şeridi'], aliases_en: ['plastic label strip', 'packaging label strip', 'label film'], form: 'sheet', photoDescriptor: 'thin torn plastic label strips with faded ink residue', typicalUnit: 'piece', conceptualRoles: { surface: ['consumer text scar'], spatial: ['thin route strip'] }, avoid: ['readable brand label'] }),
  buildEntry({ id: 'disposable_cup_lid', label_tr: 'kullan at bardak kapağı', label_en: 'disposable cup lid', category: 'plastic', aliases_tr: ['bardak kapağı', 'kahve kapağı', 'plastik bardak kapağı'], aliases_en: ['cup lid', 'coffee cup lid', 'disposable lid'], form: 'container', photoDescriptor: 'creased disposable coffee cup lids with sip openings', typicalUnit: 'piece', conceptualRoles: { structural: ['shallow circular module'], spatial: ['small aperture'] } }),

  buildEntry({ id: 'cardboard_box', label_tr: 'karton kutu', label_en: 'cardboard box', category: 'paper', aliases_tr: ['karton kutu', 'karton', 'koli', 'mukavva', 'kutu', 'kargo kutusu'], aliases_en: ['cardboard box', 'cardboard', 'carton', 'shipping box'], form: 'sheet', rigidity: 'semi_rigid', photoDescriptor: 'flattened brown cardboard box panels with crushed corners', typicalUnit: 'piece', quickPick: true, priority: 96, conceptualRoles: { structural: ['prototype panel', 'architectural massing plane'], spatial: ['non-perspective terrain slab'] }, masterBehavior: { leonardo: ['Use as prototype panels, cut diagrams, anatomical support planes, and measured trial surfaces.'], matrakciNasuh: ['Use as layered terrain, city blocks, route terraces, and non-perspective map surfaces.'], mimarSinan: ['Use as vault sections, dome geometry studies, buttress planes, and architectural massing.'] } }),
  buildEntry({ id: 'corrugated_cardboard', label_tr: 'oluklu mukavva', label_en: 'corrugated cardboard', category: 'paper', aliases_tr: ['oluklu mukavva', 'oluklu karton', 'kargo kartonu'], aliases_en: ['corrugated cardboard', 'corrugated carton', 'shipping cardboard'], form: 'sheet', rigidity: 'semi_rigid', photoDescriptor: 'torn corrugated cardboard terrain layers exposing fluted ribs', typicalUnit: 'piece', quickPick: true, priority: 90, conceptualRoles: { structural: ['ribbed section model', 'terrain contour layer'], surface: ['exposed paper fluting'] } }),
  buildEntry({ id: 'newspaper', label_tr: 'gazete', label_en: 'newspaper sheets', category: 'paper', aliases_tr: ['gazete', 'eski gazete', 'gazete kağıdı', 'gazeteler'], aliases_en: ['newspaper', 'old newspaper', 'newsprint', 'newspapers'], form: 'sheet', rigidity: 'soft', photoDescriptor: 'crumpled yellowed newspaper sheets with fragmented print texture', typicalUnit: 'sheet', quickPick: true, priority: 76, conceptualRoles: { symbolic: ['public memory archive', 'dated civic information'], surface: ['fragmented newsprint field'] }, avoid: ['readable newspaper headline'] }),
  buildEntry({ id: 'magazine', label_tr: 'dergi sayfaları', label_en: 'magazine pages', category: 'paper', aliases_tr: ['dergi', 'broşür', 'katalog', 'dergiler'], aliases_en: ['magazine', 'brochure', 'catalog', 'magazine sheets'], form: 'sheet', rigidity: 'soft', photoDescriptor: 'torn glossy magazine pages with color fragments and crease glare', typicalUnit: 'piece', conceptualRoles: { surface: ['glossy consumer image residue'], symbolic: ['advertising afterimage'] }, avoid: ['legible fashion advertisement'] }),
  buildEntry({ id: 'egg_carton', label_tr: 'yumurta viyolü', label_en: 'egg carton', category: 'paper', aliases_tr: ['yumurta viyolü', 'yumurta kabı', 'viyol', 'yumurta kartonu'], aliases_en: ['egg carton', 'egg tray', 'egg crate', 'molded pulp carton'], form: 'sheet', rigidity: 'semi_rigid', photoDescriptor: 'molded grey egg carton pulp with crater-like cells', typicalUnit: 'piece', conceptualRoles: { structural: ['cellular relief module'], spatial: ['repeated hollow basin'] } }),
  buildEntry({ id: 'toilet_roll', label_tr: 'tuvalet/havlu rulosu', label_en: 'toilet paper roll', category: 'paper', aliases_tr: ['tuvalet rulosu', 'havlu rulosu', 'karton rulo', 'rulo', 'tuvalet kağıdı rulosu'], aliases_en: ['toilet roll', 'toilet paper roll', 'paper tube', 'cardboard tube'], form: 'tube', photoDescriptor: 'cardboard paper tube rolls with compressed rims', typicalUnit: 'piece', quickPick: true, priority: 72, conceptualRoles: { structural: ['paper column', 'hollow conduit'] } }),
  buildEntry({ id: 'paper_bag', label_tr: 'kağıt torba', label_en: 'paper bag', category: 'paper', aliases_tr: ['kağıt torba', 'kağıt poşet', 'kese kağıdı'], aliases_en: ['paper bag', 'kraft bag', 'paper sack'], form: 'sheet', rigidity: 'soft', photoDescriptor: 'wrinkled brown paper bag with torn folded base', typicalUnit: 'piece', conceptualRoles: { surface: ['creased kraft membrane'], spatial: ['collapsed domestic volume'] } }),
  buildEntry({ id: 'kraft_paper', label_tr: 'kraft kağıt', label_en: 'kraft paper', category: 'paper', aliases_tr: ['kraft', 'kraft kağıt', 'ambalaj kağıdı', 'paket kağıdı'], aliases_en: ['kraft paper', 'wrapping paper', 'brown paper sheet'], form: 'sheet', rigidity: 'soft', photoDescriptor: 'creased brown kraft paper sheets with fibrous torn edges', typicalUnit: 'sheet', conceptualRoles: { surface: ['matte earth-toned field'] } }),
  buildEntry({ id: 'receipt_paper', label_tr: 'fiş kağıdı', label_en: 'receipt paper', category: 'paper', aliases_tr: ['fiş', 'market fişi', 'fiş kağıdı', 'termal fiş'], aliases_en: ['receipt', 'receipt paper', 'thermal receipt'], form: 'sheet', rigidity: 'soft', recyclable: false, photoDescriptor: 'curled faded thermal receipt paper strips with pale ink ghosts', typicalUnit: 'piece', conceptualRoles: { symbolic: ['micro-economy trace', 'purchase memory'], spatial: ['thin timeline strip'] }, avoid: ['readable receipt text'] }),
  buildEntry({ id: 'notebook_pages', label_tr: 'eski defter sayfaları', label_en: 'old notebook pages', category: 'paper', aliases_tr: ['defter sayfası', 'eski defter', 'not kağıdı', 'çizgili kağıt'], aliases_en: ['notebook pages', 'old notebook', 'lined paper', 'note paper'], form: 'sheet', photoDescriptor: 'old notebook pages with torn binder holes and faint handwriting traces', typicalUnit: 'sheet', conceptualRoles: { symbolic: ['learning residue', 'private annotation memory'] }, avoid: ['legible handwriting'] }),
  buildEntry({ id: 'envelope', label_tr: 'zarf', label_en: 'used envelope', category: 'paper', aliases_tr: ['zarf', 'eski zarf', 'mektup zarfı'], aliases_en: ['envelope', 'used envelope', 'mail envelope'], form: 'sheet', photoDescriptor: 'opened used envelopes with torn flaps and postal abrasion', typicalUnit: 'piece', conceptualRoles: { symbolic: ['communication shell', 'private-public threshold'] } }),
  buildEntry({ id: 'paper_cup', label_tr: 'kağıt bardak', label_en: 'paper cup', category: 'paper', aliases_tr: ['kağıt bardak', 'karton bardak', 'kahve bardağı'], aliases_en: ['paper cup', 'coffee cup', 'cardboard cup'], form: 'container', recyclable: false, photoDescriptor: 'used paper coffee cup with stained waxed interior and crushed rim', typicalUnit: 'piece', conceptualRoles: { structural: ['waxed paper vessel'], symbolic: ['takeaway ritual residue'] }, avoid: ['clean branded coffee cup'] }),
  buildEntry({ id: 'torn_poster', label_tr: 'yırtık afiş', label_en: 'torn poster', category: 'paper', aliases_tr: ['afiş', 'yırtık afiş', 'poster', 'duvar ilanı'], aliases_en: ['torn poster', 'poster fragment', 'street poster'], form: 'sheet', origin: 'urban', photoDescriptor: 'torn street poster fragments with layered paste and weathered ink', typicalUnit: 'piece', conceptualRoles: { symbolic: ['public image decay'], surface: ['weathered civic skin'] }, avoid: ['readable event poster'] }),
  buildEntry({ id: 'packaging_label', label_tr: 'ambalaj etiketi', label_en: 'packaging label', category: 'paper', aliases_tr: ['ambalaj etiketi', 'etiket', 'kargo etiketi'], aliases_en: ['packaging label', 'shipping label', 'paper label'], form: 'sheet', photoDescriptor: 'peeled paper packaging labels with adhesive stains and torn barcodes', typicalUnit: 'piece', conceptualRoles: { symbolic: ['logistics residue'], surface: ['adhesive paper scar'] }, avoid: ['readable barcode', 'brand logo'] }),
  buildEntry({ id: 'book_page_fragments', label_tr: 'kitap sayfası parçaları', label_en: 'book page fragments', category: 'paper', aliases_tr: ['kitap sayfası', 'eski kitap', 'sayfa parçası'], aliases_en: ['book page', 'book fragments', 'old book pages'], form: 'sheet', photoDescriptor: 'aged book page fragments with deckled torn edges and softened typography texture', typicalUnit: 'piece', conceptualRoles: { symbolic: ['knowledge ruin', 'archival time'] }, avoid: ['readable literary text'] }),

  buildEntry({ id: 'tin_can', label_tr: 'teneke kutu', label_en: 'tin can', category: 'metal', aliases_tr: ['teneke kutu', 'teneke', 'konserve kutusu', 'konserve', 'metal kutu'], aliases_en: ['tin can', 'can', 'tin', 'rusted can', 'metal can'], form: 'container', rigidity: 'rigid', photoDescriptor: 'empty dented metal tin can with crimped rim and oxidation marks', typicalUnit: 'piece', quickPick: true, priority: 86, conceptualRoles: { structural: ['cylindrical load-bearing vessel'], surface: ['dented industrial skin'] } }),
  buildEntry({ id: 'aluminum_can', label_tr: 'alüminyum içecek kutusu', label_en: 'aluminum beverage can', category: 'metal', aliases_tr: ['içecek kutusu', 'alüminyum kutu', 'kola kutusu', 'soda kutusu'], aliases_en: ['aluminum can', 'beverage can', 'soda can', 'drink can'], form: 'container', rigidity: 'semi_rigid', photoDescriptor: 'crushed aluminum beverage can sheets with sharp folded highlights', typicalUnit: 'piece', quickPick: true, priority: 74, safetyLevel: 'sharp', conceptualRoles: { structural: ['thin metallic shell'], surface: ['creased reflective skin'] }, avoid: ['readable soda branding'] }),
  buildEntry({ id: 'metal_cap', label_tr: 'metal kapak', label_en: 'metal jar lids', category: 'metal', aliases_tr: ['metal kapak', 'kavanoz kapağı', 'metal kavanoz kapağı', 'metal kapaklar'], aliases_en: ['metal jar lid', 'metal lid', 'jar lid', 'metal lids'], form: 'granular', photoDescriptor: 'bent metal jar lids with scratched enamel and crimped edges', typicalUnit: 'piece', conceptualRoles: { structural: ['small crimped node'], spatial: ['punctuation marker'] } }),
  buildEntry({ id: 'aluminum_foil', label_tr: 'alüminyum folyo', label_en: 'aluminum foil', category: 'metal', aliases_tr: ['folyo', 'alüminyum folyo', 'alüminyum', 'metal folyo'], aliases_en: ['aluminum foil', 'foil', 'tin foil', 'metal foil'], form: 'sheet', rigidity: 'soft', transparency: 'reflective', photoDescriptor: 'crinkled aluminum foil with dull reflective ridges and grease stains', typicalUnit: 'piece', conceptualRoles: { surface: ['unstable light reflector'], spatial: ['thin luminous skin'] } }),
  buildEntry({ id: 'wire', label_tr: 'tel', label_en: 'bendable metal wire', category: 'metal', aliases_tr: ['tel', 'metal tel', 'bağlama teli', 'teller'], aliases_en: ['wire', 'metal wire', 'bendable wire', 'wires'], form: 'wire', rigidity: 'flexible', photoDescriptor: 'bent metal wire joints with twisted loops and exposed ends', typicalUnit: 'piece', quickPick: true, priority: 98, conceptualRoles: { structural: ['rib line', 'tension skeleton', 'joint armature'], spatial: ['force path', 'route network'] }, masterBehavior: { leonardo: ['Use as ribs, tension lines, joints, counterweights, and prototype skeleton.'], matrakciNasuh: ['Use as route networks, borders, itinerary lines, and non-perspective city paths.'], mimarSinan: ['Use as load paths, arch outlines, thrust diagrams, and structural force lines.'] } }),
  buildEntry({ id: 'cable', label_tr: 'elektrik kablosu', label_en: 'electrical cable', category: 'metal', aliases_tr: ['kablo', 'elektrik kablosu', 'eski kablo', 'kablolar'], aliases_en: ['cable', 'electrical cable', 'insulated cable', 'power cord'], form: 'wire', rigidity: 'flexible', safetyLevel: 'electronic_risk', photoDescriptor: 'coiled discarded electrical cable with colored insulation and cut copper ends', typicalUnit: 'piece', conceptualRoles: { structural: ['insulated tension line'], symbolic: ['dead power route'] } }),
  buildEntry({ id: 'umbrella_rib', label_tr: 'şemsiye teli', label_en: 'umbrella ribs', category: 'metal', aliases_tr: ['şemsiye teli', 'şemsiye', 'kırık şemsiye', 'şemsiye iskeleti', 'şemsiye çubukları'], aliases_en: ['umbrella rib', 'umbrella ribs', 'metal ribs', 'umbrella skeletal frame'], form: 'wire', photoDescriptor: 'thin metal umbrella ribs from a broken umbrella skeleton', typicalUnit: 'piece', conceptualRoles: { structural: ['pre-made radial rib system'], spatial: ['collapsed canopy geometry'] } }),
  buildEntry({ id: 'paperclip', label_tr: 'ataç', label_en: 'paperclips', category: 'metal', aliases_tr: ['ataç', 'kağıt maşası', 'ataçlar'], aliases_en: ['paperclip', 'paperclips', 'clips'], form: 'granular', photoDescriptor: 'bent metal paperclips used as tiny loop joints', typicalUnit: 'piece', conceptualRoles: { structural: ['small reversible connector'] } }),
  buildEntry({ id: 'nail', label_tr: 'çivi / vida', label_en: 'nails and screws', category: 'metal', aliases_tr: ['çivi', 'vida', 'civata', 'çiviler', 'vidalar'], aliases_en: ['nail', 'screw', 'nails', 'screws', 'bolts'], form: 'granular', safetyLevel: 'sharp', photoDescriptor: 'assorted used nails and screws with worn heads and rust traces', typicalUnit: 'piece', conceptualRoles: { structural: ['puncturing fastener', 'weight anchor'] } }),
  buildEntry({ id: 'soda_tab', label_tr: 'kutu halkası', label_en: 'can pull tabs', category: 'metal', aliases_tr: ['kutu halkası', 'konserve halkası', 'içecek halkası', 'açacak halkası'], aliases_en: ['pull tab', 'can tab', 'soda tabs', 'ring pull'], form: 'granular', photoDescriptor: 'aluminum can pull tabs threaded into small metallic chains', typicalUnit: 'piece', conceptualRoles: { structural: ['repeating hinge scale'], surface: ['chainmail-like residue'] } }),
  buildEntry({ id: 'bottle_crown_caps', label_tr: 'taç kapaklar', label_en: 'bottle crown caps', category: 'metal', aliases_tr: ['taç kapak', 'gazoz kapağı', 'bira kapağı', 'metal şişe kapağı'], aliases_en: ['bottle crown caps', 'crown caps', 'beer caps', 'soda caps'], form: 'granular', photoDescriptor: 'flattened bottle crown caps with serrated crimped edges', typicalUnit: 'piece', safetyLevel: 'sharp', conceptualRoles: { surface: ['serrated metallic scale field'] }, avoid: ['readable beverage logos'] }),
  buildEntry({ id: 'metal_mesh', label_tr: 'metal ağ', label_en: 'metal mesh', category: 'metal', aliases_tr: ['metal ağ', 'tel örgü', 'metal file', 'ızgara teli'], aliases_en: ['metal mesh', 'wire mesh', 'metal netting'], form: 'sheet', rigidity: 'semi_rigid', photoDescriptor: 'bent metal mesh fragment with warped grid and cut wire ends', typicalUnit: 'piece', safetyLevel: 'sharp', conceptualRoles: { structural: ['porous load plane'], spatial: ['gridded boundary'] } }),
  buildEntry({ id: 'old_key', label_tr: 'eski anahtar', label_en: 'old key', category: 'metal', aliases_tr: ['anahtar', 'eski anahtar', 'kırık anahtar'], aliases_en: ['old key', 'key', 'discarded key'], form: 'rigid', photoDescriptor: 'old scratched metal key with dulled teeth', typicalUnit: 'piece', conceptualRoles: { symbolic: ['access memory', 'obsolete threshold'] } }),
  buildEntry({ id: 'small_hinge', label_tr: 'küçük menteşe', label_en: 'small metal hinge', category: 'metal', aliases_tr: ['menteşe', 'küçük menteşe', 'metal menteşe'], aliases_en: ['small hinge', 'metal hinge', 'old hinge'], form: 'rigid', photoDescriptor: 'small worn metal hinge with screw holes and oxidized knuckle', typicalUnit: 'piece', conceptualRoles: { structural: ['articulated joint', 'folding threshold'] } }),
  buildEntry({ id: 'washer_rings', label_tr: 'pul rondela', label_en: 'washer rings', category: 'metal', aliases_tr: ['rondela', 'pul', 'metal halka', 'somun pulu'], aliases_en: ['washer rings', 'washers', 'metal washers'], form: 'granular', photoDescriptor: 'flat metal washer rings with scratched circular holes', typicalUnit: 'piece', conceptualRoles: { structural: ['spacing ring', 'load distribution washer'] } }),
  buildEntry({ id: 'rusted_sheet_metal', label_tr: 'paslı sac parçası', label_en: 'rusted sheet metal fragment', category: 'metal', aliases_tr: ['paslı sac', 'sac parçası', 'paslı metal', 'metal levha parçası'], aliases_en: ['rusted sheet metal', 'sheet metal fragment', 'rusty metal fragment'], form: 'sheet', rigidity: 'semi_rigid', safetyLevel: 'sharp', photoDescriptor: 'rusted sheet metal fragment with flaking orange oxidation and sharp torn edge', typicalUnit: 'piece', conceptualRoles: { surface: ['oxidized industrial skin'], symbolic: ['urban corrosion memory'] } }),

  buildEntry({ id: 'glass_jar', label_tr: 'cam kavanoz', label_en: 'glass jar', category: 'glass', aliases_tr: ['cam kavanoz', 'kavanoz', 'reçel kavanozu', 'turşu kavanozu', 'kavanozlar'], aliases_en: ['glass jar', 'jar', 'glass jars', 'empty jar'], form: 'container', transparency: 'transparent', photoDescriptor: 'clear empty glass jar with dusty rim and faint label glue', typicalUnit: 'piece', quickPick: true, priority: 70, conceptualRoles: { structural: ['transparent vessel', 'light chamber'], spatial: ['memory container'] } }),
  buildEntry({ id: 'glass_bottle', label_tr: 'cam şişe', label_en: 'glass bottle', category: 'glass', aliases_tr: ['cam şişe', 'şarap şişesi', 'cam şişeler', 'içki şişesi'], aliases_en: ['glass bottle', 'wine bottle', 'glass bottles'], form: 'container', transparency: 'transparent', photoDescriptor: 'empty glass bottle with scratched surface and greenish transparent wall', typicalUnit: 'piece', conceptualRoles: { structural: ['vertical light vessel'], spatial: ['narrow transparent tower'] } }),
  buildEntry({ id: 'broken_glass', label_tr: 'kırık cam', label_en: 'broken glass shards', category: 'glass', aliases_tr: ['kırık cam', 'cam parçası', 'cam kırığı', 'cam parçaları'], aliases_en: ['broken glass', 'glass shard', 'shards', 'glass fragments'], form: 'granular', safetyLevel: 'sharp', transparency: 'transparent', photoDescriptor: 'small broken clear glass shards with chipped reflective edges', typicalUnit: 'piece', conceptualRoles: { surface: ['dangerous light scatter'], symbolic: ['fractured domestic memory'] }, avoid: ['loose unsafe glass on floor'] }),
  buildEntry({ id: 'light_bulb', label_tr: 'ampul', label_en: 'light bulb', category: 'glass', aliases_tr: ['ampul', 'eski ampul', 'lamba', 'edison ampul', 'ampuller'], aliases_en: ['light bulb', 'bulb', 'lightbulbs', 'old bulb'], form: 'rigid', transparency: 'transparent', photoDescriptor: 'clear incandescent light bulb with dusty glass and visible filament', typicalUnit: 'piece', safetyLevel: 'handle_with_care', conceptualRoles: { symbolic: ['spent illumination', 'fragile idea vessel'] } }),
  buildEntry({ id: 'mirror_fragment', label_tr: 'ayna parçası', label_en: 'mirror fragment', category: 'glass', aliases_tr: ['ayna parçası', 'kırık ayna', 'ayna kırığı'], aliases_en: ['mirror fragment', 'broken mirror', 'mirror shard'], form: 'rigid', transparency: 'reflective', safetyLevel: 'sharp', photoDescriptor: 'scratched mirror fragment with chipped silver backing and sharp edge', typicalUnit: 'piece', conceptualRoles: { surface: ['fragmented self-reflection'], spatial: ['broken visual aperture'] } }),
  buildEntry({ id: 'ceramic_shard', label_tr: 'seramik parçası', label_en: 'ceramic shard', category: 'glass', aliases_tr: ['seramik parçası', 'kırık seramik', 'porselen kırığı'], aliases_en: ['ceramic shard', 'broken ceramic', 'porcelain shard'], form: 'rigid', rigidity: 'brittle', safetyLevel: 'sharp', photoDescriptor: 'broken ceramic shard with glazed face and rough clay body edge', typicalUnit: 'piece', recyclable: false, conceptualRoles: { surface: ['glazed archaeological fragment'], symbolic: ['domestic ruin'] } }),
  buildEntry({ id: 'broken_tile', label_tr: 'kırık fayans', label_en: 'broken tile', category: 'glass', aliases_tr: ['kırık fayans', 'fayans parçası', 'seramik karo'], aliases_en: ['broken tile', 'tile fragment', 'ceramic tile'], form: 'rigid', safetyLevel: 'sharp', photoDescriptor: 'broken ceramic tile pieces with dusty grout traces and chipped glaze', typicalUnit: 'piece', recyclable: false, conceptualRoles: { structural: ['heavy planar fragment'], surface: ['architectural skin remnant'] } }),
  buildEntry({ id: 'perfume_bottle', label_tr: 'parfüm şişesi', label_en: 'perfume bottle', category: 'glass', aliases_tr: ['parfüm şişesi', 'kolonya şişesi', 'cam parfüm'], aliases_en: ['perfume bottle', 'small perfume bottle', 'cologne bottle'], form: 'container', transparency: 'transparent', photoDescriptor: 'small empty perfume bottle with thick glass base and metallic sprayer residue', typicalUnit: 'piece', conceptualRoles: { symbolic: ['evaporated scent memory'], spatial: ['intimate glass chamber'] } }),
  buildEntry({ id: 'glass_vial', label_tr: 'küçük cam şişecik', label_en: 'small glass vial', category: 'glass', aliases_tr: ['cam tüp', 'cam şişecik', 'küçük cam şişe', 'vial'], aliases_en: ['glass vial', 'small vial', 'tiny glass bottle'], form: 'container', transparency: 'transparent', photoDescriptor: 'small clear glass vial with narrow neck and dusty transparent wall', typicalUnit: 'piece', conceptualRoles: { spatial: ['micro-vessel', 'archive capsule'] } }),

  buildEntry({ id: 'old_fabric', label_tr: 'eski kumaş', label_en: 'old fabric scraps', category: 'textile', aliases_tr: ['eski kumaş', 'kumaş', 'bez', 'kumaş parçası', 'parça bez', 'kumaşlar'], aliases_en: ['fabric scrap', 'fabric', 'cloth scrap', 'rag', 'fabrics'], form: 'fabric', photoDescriptor: 'frayed old fabric scraps with worn weave and uneven cut edges', typicalUnit: 'piece', quickPick: true, priority: 80, conceptualRoles: { structural: ['soft binding membrane'], symbolic: ['bodily domestic trace'] } }),
  buildEntry({ id: 'sock', label_tr: 'çorap', label_en: 'old sock', category: 'textile', aliases_tr: ['çorap', 'eski çorap', 'tek çorap', 'çoraplar'], aliases_en: ['sock', 'socks', 'old sock', 'worn sock'], form: 'fabric', photoDescriptor: 'old worn sock fabric with stretched ribbing and faded heel', typicalUnit: 'piece', conceptualRoles: { symbolic: ['absent body trace'], surface: ['elastic worn textile skin'] } }),
  buildEntry({ id: 'denim', label_tr: 'kot parçası', label_en: 'denim scrap', category: 'textile', aliases_tr: ['kot', 'jean', 'kot parçası', 'eski kot', 'kot kumaşı'], aliases_en: ['denim scrap', 'denim', 'jeans scrap', 'blue denim'], form: 'fabric', photoDescriptor: 'worn blue denim scraps with frayed seams and faded creases', typicalUnit: 'piece', conceptualRoles: { structural: ['tough textile hinge'], surface: ['indigo workwear memory'] } }),
  buildEntry({ id: 'string', label_tr: 'ip / sicim', label_en: 'twine string', category: 'textile', aliases_tr: ['ip', 'sicim', 'urgan', 'halat', 'iplik', 'ipler'], aliases_en: ['string', 'twine', 'rope', 'thread', 'cord', 'strings'], form: 'fabric', photoDescriptor: 'natural twine string with loose fibers and tight knots', typicalUnit: 'piece', quickPick: true, priority: 94, conceptualRoles: { structural: ['visible binding system', 'tension connector'], spatial: ['drawn route line'] } }),
  buildEntry({ id: 'button', label_tr: 'düğme', label_en: 'buttons', category: 'textile', aliases_tr: ['düğme', 'düğmeler'], aliases_en: ['button', 'buttons'], form: 'granular', photoDescriptor: 'assorted used buttons with thread holes and scratched surfaces', typicalUnit: 'piece', conceptualRoles: { structural: ['small fastening node'], spatial: ['coded textile point'] } }),
  buildEntry({ id: 'zipper', label_tr: 'fermuar', label_en: 'zipper', category: 'textile', aliases_tr: ['fermuar', 'eski fermuar', 'fermuarlar'], aliases_en: ['zipper', 'metal zipper', 'zippers'], form: 'granular', photoDescriptor: 'old zipper strip with metal teeth and worn fabric tape', typicalUnit: 'piece', conceptualRoles: { structural: ['linear closure mechanism'], spatial: ['opening boundary'] } }),
  buildEntry({ id: 'shoelace', label_tr: 'ayakkabı bağı', label_en: 'shoelace', category: 'textile', aliases_tr: ['ayakkabı bağı', 'bağcık', 'eski bağcık'], aliases_en: ['shoelace', 'shoe lace', 'old lace'], form: 'fabric', photoDescriptor: 'worn shoelace with dirty woven fibers and frayed plastic aglet', typicalUnit: 'piece', conceptualRoles: { structural: ['lashing cord'], symbolic: ['walking residue'] } }),
  buildEntry({ id: 'leather_scrap', label_tr: 'deri parçası', label_en: 'leather scrap', category: 'textile', aliases_tr: ['deri parçası', 'eski deri', 'suni deri parçası'], aliases_en: ['leather scrap', 'old leather', 'faux leather scrap'], form: 'fabric', rigidity: 'semi_rigid', biodegradable: false, photoDescriptor: 'creased leather scrap with cracked surface and worn stitched edge', typicalUnit: 'piece', conceptualRoles: { surface: ['cracked protective skin'], symbolic: ['body-object threshold'] } }),
  buildEntry({ id: 'tshirt_fabric', label_tr: 'eski tişört kumaşı', label_en: 'old t-shirt fabric', category: 'textile', aliases_tr: ['tişört kumaşı', 'eski tişört', 'penye kumaş'], aliases_en: ['t-shirt fabric', 'old t-shirt', 'jersey fabric'], form: 'fabric', photoDescriptor: 'soft old t-shirt jersey fabric strips curling at cut edges', typicalUnit: 'piece', conceptualRoles: { surface: ['soft bodily membrane'] } }),
  buildEntry({ id: 'curtain_fabric', label_tr: 'perde kumaşı', label_en: 'curtain fabric', category: 'textile', aliases_tr: ['perde', 'perde kumaşı', 'eski perde', 'tül perde'], aliases_en: ['curtain fabric', 'old curtain', 'sheer curtain'], form: 'fabric', transparency: 'translucent', photoDescriptor: 'old curtain fabric with translucent weave and dusty folds', typicalUnit: 'piece', conceptualRoles: { surface: ['domestic light filter'], spatial: ['soft threshold'] } }),
  buildEntry({ id: 'carpet_thread', label_tr: 'halı ipliği', label_en: 'carpet thread', category: 'textile', aliases_tr: ['halı ipliği', 'halı püskülü', 'kilim ipi'], aliases_en: ['carpet thread', 'rug yarn', 'carpet fringe'], form: 'fabric', photoDescriptor: 'coarse carpet threads and rug fringe with dusty fibers', typicalUnit: 'piece', conceptualRoles: { surface: ['coarse woven terrain'], structural: ['short fiber tie'] } }),
  buildEntry({ id: 'yarn', label_tr: 'yün ip', label_en: 'yarn', category: 'textile', aliases_tr: ['yün ip', 'örgü ipi', 'ip yumağı', 'yarn'], aliases_en: ['yarn', 'wool yarn', 'knitting yarn'], form: 'fabric', photoDescriptor: 'loose yarn strands with fuzzy fibers and tangled loops', typicalUnit: 'piece', conceptualRoles: { structural: ['soft line drawing'], spatial: ['woven route'] } }),
  buildEntry({ id: 'elastic_band', label_tr: 'lastik bant', label_en: 'elastic band', category: 'textile', aliases_tr: ['lastik bant', 'paket lastiği', 'esnek bant'], aliases_en: ['elastic band', 'rubber band', 'stretch band'], form: 'fabric', rigidity: 'flexible', photoDescriptor: 'stretched elastic bands with surface cracks and tension marks', typicalUnit: 'piece', conceptualRoles: { structural: ['elastic tension member'], spatial: ['compressed loop'] } }),

  buildEntry({ id: 'circuit_board', label_tr: 'devre kartı', label_en: 'circuit board', category: 'electronic', aliases_tr: ['devre kartı', 'anakart', 'pcb', 'elektronik kart', 'devre'], aliases_en: ['circuit board', 'pcb', 'motherboard', 'electronic board'], form: 'rigid', safetyLevel: 'electronic_risk', photoDescriptor: 'green electronic circuit board with solder points, copper traces, and clipped edges', typicalUnit: 'piece', conceptualRoles: { surface: ['micro-city circuit map'], symbolic: ['obsolete computation memory'] } }),
  buildEntry({ id: 'earphones', label_tr: 'kulaklık', label_en: 'wired earphones', category: 'electronic', aliases_tr: ['kulaklık', 'eski kulaklık', 'kablolu kulaklık', 'kulaklıklar'], aliases_en: ['earphones', 'headphones', 'earbuds', 'wired earphones'], form: 'wire', safetyLevel: 'electronic_risk', photoDescriptor: 'tangled wired earphones with small speaker buds and kinked cable', typicalUnit: 'piece', conceptualRoles: { symbolic: ['discarded listening device'], spatial: ['tangled signal route'] } }),
  buildEntry({ id: 'old_charger', label_tr: 'eski şarj aleti', label_en: 'old charger', category: 'electronic', aliases_tr: ['şarj aleti', 'şarj adaptörü', 'adaptör', 'şarj', 'eski şarj'], aliases_en: ['charger', 'phone charger', 'power adapter', 'wall charger'], form: 'wire', safetyLevel: 'electronic_risk', photoDescriptor: 'old phone charger with coiled cable, scuffed adapter block, and bent plug', typicalUnit: 'piece', conceptualRoles: { structural: ['power tether'], symbolic: ['exhausted energy source'] } }),
  buildEntry({ id: 'battery', label_tr: 'pil', label_en: 'batteries', category: 'electronic', aliases_tr: ['pil', 'kalem pil', 'eski pil', 'piller'], aliases_en: ['battery', 'batteries', 'used batteries', 'cells'], form: 'granular', safetyLevel: 'toxic_risk', photoDescriptor: 'used cylindrical batteries with scratched wrappers and dull metal terminals', typicalUnit: 'piece', conceptualRoles: { structural: ['small weight module'], symbolic: ['contained toxic energy'] }, avoid: ['leaking battery close-up'] }),
  buildEntry({ id: 'keyboard_keys', label_tr: 'klavye tuşları', label_en: 'keyboard keys', category: 'electronic', aliases_tr: ['klavye tuşu', 'klavye tuşları', 'tuş', 'eski klavye'], aliases_en: ['keyboard keys', 'keycaps', 'keyboard buttons'], form: 'granular', photoDescriptor: 'loose keyboard keys with worn letters and dusty underside clips', typicalUnit: 'piece', conceptualRoles: { surface: ['language debris field'], symbolic: ['obsolete interface residue'] }, avoid: ['readable word made of keys'] }),
  buildEntry({ id: 'usb_cable', label_tr: 'USB kablo', label_en: 'USB cable', category: 'electronic', aliases_tr: ['usb kablo', 'usb', 'veri kablosu', 'telefon kablosu'], aliases_en: ['usb cable', 'data cable', 'charging cable'], form: 'wire', safetyLevel: 'electronic_risk', photoDescriptor: 'discarded USB cable with bent connector and frayed insulation', typicalUnit: 'piece', conceptualRoles: { structural: ['data tether', 'connector line'] } }),
  buildEntry({ id: 'small_speaker_part', label_tr: 'küçük hoparlör parçası', label_en: 'small speaker part', category: 'electronic', aliases_tr: ['hoparlör parçası', 'küçük hoparlör', 'speaker'], aliases_en: ['speaker part', 'small speaker', 'speaker component'], form: 'rigid', safetyLevel: 'electronic_risk', photoDescriptor: 'small speaker driver part with black cone, magnet back, and solder tabs', typicalUnit: 'piece', conceptualRoles: { symbolic: ['silent sound residue'], structural: ['circular acoustic node'] } }),
  buildEntry({ id: 'led_strip', label_tr: 'LED şerit parçası', label_en: 'LED strip fragment', category: 'electronic', aliases_tr: ['led şerit', 'led parçası', 'ışık şeridi'], aliases_en: ['led strip', 'LED strip fragment', 'light strip'], form: 'sheet', safetyLevel: 'electronic_risk', photoDescriptor: 'cut LED strip fragment with tiny diodes, copper pads, and adhesive backing', typicalUnit: 'piece', conceptualRoles: { surface: ['broken light code'], spatial: ['dotted illumination route'] }, avoid: ['glowing functional LED installation'] }),
  buildEntry({ id: 'phone_case', label_tr: 'telefon kılıfı', label_en: 'phone case', category: 'electronic', aliases_tr: ['telefon kılıfı', 'eski kılıf', 'cep telefonu kılıfı'], aliases_en: ['phone case', 'old phone case', 'mobile case'], form: 'container', safetyLevel: 'safe', photoDescriptor: 'old flexible phone case with scratched corners and yellowed transparent plastic', typicalUnit: 'piece', conceptualRoles: { structural: ['protective shell memory'], symbolic: ['personal device imprint'] } }),
  buildEntry({ id: 'broken_screen_glass', label_tr: 'kırık ekran camı', label_en: 'broken screen glass', category: 'electronic', aliases_tr: ['kırık ekran', 'ekran camı', 'telefon camı', 'çatlak ekran'], aliases_en: ['broken screen glass', 'cracked screen', 'phone screen glass'], form: 'rigid', transparency: 'reflective', safetyLevel: 'sharp', photoDescriptor: 'cracked phone screen glass with spiderweb fractures and black reflective backing', typicalUnit: 'piece', conceptualRoles: { surface: ['fractured digital mirror'], symbolic: ['broken interface memory'] } }),
  buildEntry({ id: 'copper_coil', label_tr: 'bakır bobin', label_en: 'copper coil', category: 'electronic', aliases_tr: ['bakır bobin', 'bobin', 'bakır tel sarımı'], aliases_en: ['copper coil', 'coil', 'copper winding'], form: 'wire', safetyLevel: 'electronic_risk', photoDescriptor: 'salvaged copper coil with tight orange windings and dark insulating core', typicalUnit: 'piece', conceptualRoles: { structural: ['electromagnetic spiral'], surface: ['copper signal memory'] } }),
  buildEntry({ id: 'sensor_module', label_tr: 'sensör modülü', label_en: 'small sensor module', category: 'electronic', aliases_tr: ['sensör', 'sensör modülü', 'elektronik sensör'], aliases_en: ['sensor module', 'small sensor', 'electronic sensor'], form: 'rigid', safetyLevel: 'electronic_risk', photoDescriptor: 'small sensor module with tiny components, pin headers, and scratched circuit surface', typicalUnit: 'piece', conceptualRoles: { symbolic: ['obsolete perception node'], spatial: ['small sensing marker'] } }),

  buildEntry({ id: 'dry_branch', label_tr: 'kuru dal', label_en: 'dry branches', category: 'organic', aliases_tr: ['kuru dal', 'dal', 'çubuk', 'ağaç dalı', 'çalı', 'dallar'], aliases_en: ['dry branch', 'dry branches', 'wood branch', 'branch pieces'], form: 'rigid', rigidity: 'brittle', photoDescriptor: 'dry branches with cracked bark, broken tips, and natural bends', typicalUnit: 'piece', quickPick: true, priority: 84, conceptualRoles: { structural: ['biomorphic armature', 'branching rib system'], spatial: ['growth route'] } }),
  buildEntry({ id: 'twigs', label_tr: 'ince çalı çırpı', label_en: 'twigs', category: 'organic', aliases_tr: ['çalı çırpı', 'ince dal', 'küçük dallar', 'çırpı'], aliases_en: ['twigs', 'small twigs', 'thin branches'], form: 'organic', photoDescriptor: 'thin dry twigs gathered into brittle branching lines', typicalUnit: 'piece', conceptualRoles: { structural: ['fine natural rib'], spatial: ['root-like network'] } }),
  buildEntry({ id: 'pinecone', label_tr: 'kozalak', label_en: 'pine cone', category: 'organic', aliases_tr: ['kozalak', 'çam kozalağı', 'kozalaklar'], aliases_en: ['pinecone', 'pine cone', 'cones'], form: 'organic', photoDescriptor: 'natural pine cones with layered woody scales and dust in crevices', typicalUnit: 'piece', conceptualRoles: { structural: ['scaled organic module'], surface: ['spiral seed geometry'] } }),
  buildEntry({ id: 'eggshell', label_tr: 'yumurta kabuğu', label_en: 'eggshells', category: 'organic', aliases_tr: ['yumurta kabuğu', 'kabuk', 'yumurta kabukları'], aliases_en: ['eggshell', 'eggshells', 'cracked eggshells'], form: 'organic', rigidity: 'brittle', photoDescriptor: 'cracked eggshell fragments with chalky white inner surfaces', typicalUnit: 'piece', conceptualRoles: { surface: ['chalky fragile membrane'], symbolic: ['birth residue'] } }),
  buildEntry({ id: 'coffee_grounds', label_tr: 'kahve telvesi', label_en: 'coffee grounds', category: 'organic', aliases_tr: ['kahve telvesi', 'telve', 'kahve posası', 'kahve'], aliases_en: ['coffee grounds', 'used coffee grounds', 'coffee residue'], form: 'granular', rigidity: 'soft', photoDescriptor: 'used coffee grounds forming dark granular stains and earthy texture', typicalUnit: 'handful', conceptualRoles: { surface: ['dark sediment field'], symbolic: ['daily ritual residue'] } }),
  buildEntry({ id: 'dry_leaves', label_tr: 'kurumuş yaprak', label_en: 'dry leaves', category: 'organic', aliases_tr: ['kurumuş yaprak', 'kuru yaprak', 'yaprak', 'yapraklar'], aliases_en: ['dry leaves', 'autumn leaves', 'foliage'], form: 'organic', rigidity: 'brittle', photoDescriptor: 'dry autumn leaves with curled edges, veins, and brittle cracks', typicalUnit: 'handful', conceptualRoles: { surface: ['seasonal veined skin'], symbolic: ['decay and renewal'] } }),
  buildEntry({ id: 'seed_pods', label_tr: 'tohum kapsülleri', label_en: 'seed pods', category: 'organic', aliases_tr: ['tohum kapsülü', 'tohum kabuğu', 'çekirdek kabuğu'], aliases_en: ['seed pods', 'seed husks', 'pods'], form: 'organic', photoDescriptor: 'dry seed pods with hollow shells and split seams', typicalUnit: 'piece', conceptualRoles: { spatial: ['tiny biological vessel'], symbolic: ['stored future life'] } }),
  buildEntry({ id: 'orange_peel', label_tr: 'portakal kabuğu', label_en: 'orange peel', category: 'organic', aliases_tr: ['portakal kabuğu', 'mandalina kabuğu', 'narenciye kabuğu'], aliases_en: ['orange peel', 'citrus peel', 'mandarin peel'], form: 'organic', rigidity: 'soft', photoDescriptor: 'dried orange peel curls with porous orange skin and pale pith', typicalUnit: 'piece', conceptualRoles: { surface: ['porous citrus skin'], symbolic: ['perishable consumption trace'] } }),
  buildEntry({ id: 'nutshells', label_tr: 'kuruyemiş kabukları', label_en: 'nutshells', category: 'organic', aliases_tr: ['ceviz kabuğu', 'fındık kabuğu', 'kabuklu yemiş kabuğu', 'kuruyemiş kabuğu'], aliases_en: ['nutshells', 'walnut shells', 'hazelnut shells'], form: 'granular', rigidity: 'brittle', photoDescriptor: 'broken nutshells with rough woody interiors and hard curved shells', typicalUnit: 'handful', conceptualRoles: { structural: ['small hard organic cups'], surface: ['woody broken texture'] } }),
  buildEntry({ id: 'cork_stopper', label_tr: 'mantar tıpa', label_en: 'cork stopper', category: 'organic', aliases_tr: ['mantar tıpa', 'şarap mantarı', 'tıpa'], aliases_en: ['cork stopper', 'wine cork', 'cork'], form: 'rigid', weight: 'very_light', recyclable: true, photoDescriptor: 'used cork stoppers with stained ends and porous bark texture', typicalUnit: 'piece', conceptualRoles: { structural: ['lightweight plug module'], symbolic: ['sealed celebration residue'] } }),
  buildEntry({ id: 'dried_flower_stems', label_tr: 'kurumuş çiçek sapları', label_en: 'dried flower stems', category: 'organic', aliases_tr: ['kurumuş çiçek', 'çiçek sapı', 'kuru sap'], aliases_en: ['dried flower stems', 'dry stems', 'flower stems'], form: 'organic', photoDescriptor: 'dried flower stems with brittle joints and faded petals remnants', typicalUnit: 'piece', conceptualRoles: { structural: ['delicate organic line'], symbolic: ['faded ceremony memory'] } }),
  buildEntry({ id: 'bark_pieces', label_tr: 'ağaç kabuğu parçaları', label_en: 'bark pieces', category: 'organic', aliases_tr: ['ağaç kabuğu', 'kabuk parçası', 'odun kabuğu'], aliases_en: ['bark pieces', 'tree bark', 'bark fragments'], form: 'organic', photoDescriptor: 'rough bark pieces with layered cracks, dust, and dark ridges', typicalUnit: 'piece', conceptualRoles: { surface: ['natural architectural cladding'], symbolic: ['protective ecological skin'] } }),
  buildEntry({ id: 'coconut_fiber', label_tr: 'hindistan cevizi lifi', label_en: 'coconut fiber', category: 'organic', aliases_tr: ['hindistan cevizi lifi', 'coco fiber', 'lif'], aliases_en: ['coconut fiber', 'coir fiber', 'coco fiber'], form: 'fabric', photoDescriptor: 'coarse coconut fiber strands tangled into dry brown mats', typicalUnit: 'piece', conceptualRoles: { structural: ['fibrous natural binding'], surface: ['coarse vegetal mat'] } }),
  buildEntry({ id: 'tea_leaves', label_tr: 'çay posası', label_en: 'used tea leaves', category: 'organic', aliases_tr: ['çay posası', 'çay yaprağı', 'demlenmiş çay'], aliases_en: ['tea leaves', 'used tea leaves', 'tea residue'], form: 'granular', rigidity: 'soft', photoDescriptor: 'used tea leaves forming dark damp-looking organic sediment', typicalUnit: 'handful', conceptualRoles: { surface: ['dark organic staining'], symbolic: ['domestic ritual sediment'] } }),

  buildEntry({ id: 'ticket_stub', label_tr: 'bilet parçası', label_en: 'ticket stub', category: 'urban', aliases_tr: ['bilet', 'bilet parçası', 'sinema bileti', 'otobüs bileti'], aliases_en: ['ticket stub', 'ticket', 'used ticket'], form: 'sheet', photoDescriptor: 'creased ticket stubs with torn perforated edges and faded ink blocks', typicalUnit: 'piece', conceptualRoles: { symbolic: ['movement permission residue'], spatial: ['journey marker'] }, avoid: ['readable ticket text'] }),
  buildEntry({ id: 'metro_card', label_tr: 'metro kartı', label_en: 'metro card', category: 'urban', aliases_tr: ['metro kartı', 'ulaşım kartı', 'akbil', 'istanbulkart'], aliases_en: ['metro card', 'transit card', 'travel card'], form: 'rigid', recyclable: false, photoDescriptor: 'scratched expired metro card with worn plastic corners and obscured graphics', typicalUnit: 'piece', conceptualRoles: { symbolic: ['urban access memory'], spatial: ['route credential'] }, avoid: ['legible transit branding'] }),
  buildEntry({ id: 'street_flyer', label_tr: 'sokak ilanı', label_en: 'street flyer', category: 'urban', aliases_tr: ['sokak ilanı', 'el ilanı', 'sokak broşürü', 'flyer'], aliases_en: ['street flyer', 'flyer', 'handbill'], form: 'sheet', biodegradable: true, recyclable: true, photoDescriptor: 'weathered street flyer fragments with rain stains and torn staple holes', typicalUnit: 'piece', conceptualRoles: { surface: ['public announcement residue'], symbolic: ['temporary urban voice'] }, avoid: ['readable phone numbers'] }),
  buildEntry({ id: 'torn_map', label_tr: 'yırtık harita', label_en: 'torn map', category: 'urban', aliases_tr: ['harita', 'yırtık harita', 'eski harita', 'şehir haritası'], aliases_en: ['torn map', 'old map', 'map fragment', 'city map'], form: 'sheet', biodegradable: true, recyclable: true, photoDescriptor: 'torn city map fragments with folded route lines and softened paper creases', typicalUnit: 'piece', quickPick: true, priority: 66, conceptualRoles: { spatial: ['literal route archive', 'cartographic terrain'], symbolic: ['lost orientation memory'] }, avoid: ['fully readable map labels'] }),
  buildEntry({ id: 'parking_receipt', label_tr: 'otopark fişi', label_en: 'parking receipt', category: 'urban', aliases_tr: ['otopark fişi', 'park fişi', 'park makbuzu'], aliases_en: ['parking receipt', 'parking ticket', 'parking slip'], form: 'sheet', biodegradable: false, recyclable: false, photoDescriptor: 'small curled parking receipt with smudged thermal print and dirty fold', typicalUnit: 'piece', conceptualRoles: { symbolic: ['stored urban waiting time'] }, avoid: ['readable license plate'] }),
  buildEntry({ id: 'used_mask', label_tr: 'kullanılmış maske', label_en: 'used mask', category: 'urban', aliases_tr: ['maske', 'kullanılmış maske', 'cerrahi maske', 'tıbbi maske'], aliases_en: ['used mask', 'surgical mask', 'disposable mask'], form: 'fabric', safetyLevel: 'biohazard_risk', recyclable: false, photoDescriptor: 'clean stand-in disposable surgical mask with pleated blue fabric and elastic ear loops', typicalUnit: 'piece', conceptualRoles: { symbolic: ['public health residue', 'breath boundary'], spatial: ['soft protective membrane'] }, avoid: ['dirty contaminated medical waste'] }),
  buildEntry({ id: 'disposable_glove', label_tr: 'kullan at eldiven', label_en: 'disposable glove', category: 'urban', aliases_tr: ['eldiven', 'kullan at eldiven', 'lateks eldiven', 'tek kullanımlık eldiven'], aliases_en: ['disposable glove', 'latex glove', 'nitrile glove', 'used glove'], form: 'fabric', transparency: 'translucent', safetyLevel: 'biohazard_risk', recyclable: false, photoDescriptor: 'clean stand-in translucent disposable glove collapsed into wrinkled hand-shaped membrane', typicalUnit: 'piece', conceptualRoles: { symbolic: ['absent touch trace'], spatial: ['collapsed hand boundary'] }, avoid: ['contaminated clinical waste'] }),
  buildEntry({ id: 'packaging_strap', label_tr: 'ambalaj çemberi', label_en: 'packaging strap', category: 'urban', aliases_tr: ['ambalaj çemberi', 'plastik çember', 'paket şeridi', 'koli çemberi'], aliases_en: ['packaging strap', 'plastic strap', 'packing band'], form: 'sheet', rigidity: 'flexible', photoDescriptor: 'bent plastic packaging strap loops with stress whitening and cut ends', typicalUnit: 'piece', conceptualRoles: { structural: ['tension band', 'industrial binding loop'] } }),
  buildEntry({ id: 'rope_fragment', label_tr: 'halat parçası', label_en: 'rope fragment', category: 'urban', aliases_tr: ['halat parçası', 'ip parçası', 'kalın ip', 'eski halat'], aliases_en: ['rope fragment', 'old rope', 'rope piece'], form: 'fabric', photoDescriptor: 'frayed rope fragment with dirty braided fibers and cut end', typicalUnit: 'piece', quickPick: true, priority: 68, conceptualRoles: { structural: ['heavy lashing element'], spatial: ['thick route boundary'] } }),
  buildEntry({ id: 'rubber_band', label_tr: 'kauçuk paket lastiği', label_en: 'aged rubber band', category: 'urban', aliases_tr: ['kauçuk paket lastiği', 'kauçuk bant', 'eski lastik halka'], aliases_en: ['aged rubber band', 'old rubber band', 'rubber loop'], form: 'fabric', rigidity: 'flexible', recyclable: false, photoDescriptor: 'aged rubber bands with stretched loops, cracks, and dull tan surface', typicalUnit: 'piece', conceptualRoles: { structural: ['elastic compression loop'] } }),
  buildEntry({ id: 'bicycle_inner_tube', label_tr: 'bisiklet iç lastiği', label_en: 'bicycle inner tube', category: 'urban', aliases_tr: ['bisiklet iç lastiği', 'iç lastik', 'bisiklet lastiği'], aliases_en: ['bicycle inner tube', 'inner tube', 'bike tube'], form: 'fabric', rigidity: 'flexible', recyclable: false, photoDescriptor: 'cut bicycle inner tube rubber strips with matte black worn surface and valve scar', typicalUnit: 'piece', conceptualRoles: { structural: ['rubber tension strap'], symbolic: ['mobility residue'] } }),
  buildEntry({ id: 'tire_rubber', label_tr: 'lastik kauçuk parçası', label_en: 'tire rubber fragment', category: 'urban', aliases_tr: ['araç lastiği parçası', 'lastik parçası', 'kauçuk parçası'], aliases_en: ['tire rubber', 'rubber tire fragment', 'tire piece'], form: 'rigid', rigidity: 'semi_rigid', weight: 'medium', recyclable: false, photoDescriptor: 'tire rubber fragment with worn tread texture and dusty black edge', typicalUnit: 'piece', conceptualRoles: { structural: ['heavy rubber base', 'shock-absorbing block'], symbolic: ['road friction memory'] } }),
  buildEntry({ id: 'construction_net', label_tr: 'inşaat filesi parçası', label_en: 'construction net fragment', category: 'urban', aliases_tr: ['inşaat filesi', 'güvenlik filesi', 'turuncu file', 'şantiye ağı'], aliases_en: ['construction net', 'safety net fragment', 'orange construction mesh'], form: 'fabric', transparency: 'translucent', photoDescriptor: 'orange construction safety net fragment with torn plastic grid and dusty edges', typicalUnit: 'piece', conceptualRoles: { structural: ['warning-colored porous membrane'], spatial: ['temporary construction boundary'] }, avoid: ['clean sports net'] }),
];

export const WASTE_CATEGORIES: string[] = Array.from(new Set(WASTE_CATALOG.map((e) => e.category)));

export const getCategoryLabelTr = (cat: string): string => {
  const map: Record<string, string> = {
    plastic: 'Plastik',
    paper: 'Kağıt',
    metal: 'Metal',
    glass: 'Cam / Seramik',
    textile: 'Tekstil',
    electronic: 'Elektronik',
    organic: 'Organik',
    urban: 'Kentsel Buluntu',
  };
  return map[cat] || cat;
};

const BY_ID = new Map(WASTE_CATALOG.map((e) => [e.id, e]));

export const getEntry = (id: string): WasteCatalogEntry | undefined => BY_ID.get(id);

export const allCatalog = (): WasteCatalogEntry[] => WASTE_CATALOG;

export const getByCategory = (category: string): WasteCatalogEntry[] =>
  WASTE_CATALOG.filter((e) => e.category === category);

export const quickPickItems = (): WasteCatalogEntry[] =>
  WASTE_CATALOG.filter((e) => e.ui.quickPick).sort((a, b) => b.ui.priority - a.ui.priority);

export const foldTr = (s: string): string =>
  s
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/[’']/g, '')
    .trim();

interface FoldedAlias {
  entry: WasteCatalogEntry;
  folded: string;
  len: number;
}

const FOLDED_ALIASES: FoldedAlias[] = WASTE_CATALOG.flatMap((entry) =>
  [entry.label.tr, entry.label.en, ...entry.aliases.tr, ...entry.aliases.en].map((a) => {
    const folded = foldTr(a);
    return { entry, folded, len: folded.length };
  })
)
  .filter((a) => a.folded.length > 1)
  .sort((a, b) => b.len - a.len);

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const aliasMatches = (foldedText: string, foldedAlias: string): boolean => {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(foldedAlias)}($|[^a-z0-9])`, 'i');
  return pattern.test(foldedText);
};

export const findByAlias = (segment: string): WasteCatalogEntry | undefined => {
  const folded = foldTr(segment);
  if (!folded) return undefined;
  return FOLDED_ALIASES.find((fa) => aliasMatches(folded, fa.folded))?.entry;
};

export const findManyByAliases = (text: string): WasteCatalogEntry[] => {
  const folded = foldTr(text);
  if (!folded) return [];

  const found = new Map<string, WasteCatalogEntry>();
  for (const fa of FOLDED_ALIASES) {
    if (!found.has(fa.entry.id) && aliasMatches(folded, fa.folded)) {
      found.set(fa.entry.id, fa.entry);
    }
  }
  return Array.from(found.values());
};

const entriesForIds = (ids: string[]): WasteCatalogEntry[] =>
  uniq(ids).map((id) => getEntry(id)).filter((entry): entry is WasteCatalogEntry => Boolean(entry));

export const getPromptMaterialDescriptor = (id: string): string =>
  getEntry(id)?.prompting.photoDescriptor || '';

export const getUsedConditionDescriptor = (id: string): string =>
  getEntry(id)?.prompting.usedConditionDescriptor || '';

export const getHighRealismMaterialDetails = (ids: string[]): string[] =>
  uniq(entriesForIds(ids).flatMap((entry) => entry.prompting.highRealismDetails));

export const getMaterialAvoidTerms = (ids: string[]): string[] =>
  uniq(entriesForIds(ids).flatMap((entry) => entry.prompting.avoid));

const normalizeMasterKey = (masterId?: MasterId | MaterialMasterId): MaterialMasterId => {
  if (masterId === 'mimar-sinan' || masterId === 'mimarSinan') return 'mimarSinan';
  if (masterId === 'matrakci-nasuh' || masterId === 'matrakciNasuh') return 'matrakciNasuh';
  return 'leonardo';
};

export const getMasterMaterialBehavior = (
  ids: string[],
  masterId?: MasterId | MaterialMasterId,
): string[] => {
  const key = normalizeMasterKey(masterId);
  return uniq(entriesForIds(ids).flatMap((entry) => entry.masterBehavior[key] || []));
};

export const buildMaterialPromptBlock = (
  ids: string[],
  masterId?: MasterId | MaterialMasterId,
): string => {
  const entries = entriesForIds(ids);
  if (!entries.length) {
    return 'Materials must be visibly real discarded objects with rough handmade assembly, structural logic, and ecological memory.';
  }

  const descriptors = entries.map((entry) => entry.prompting.photoDescriptor);
  const realism = getHighRealismMaterialDetails(ids).slice(0, 18);
  const behavior = getMasterMaterialBehavior(ids, masterId).slice(0, 6);

  return [
    `Materials must be visibly real discarded objects: ${compactJoin(descriptors)}.`,
    `Show ${compactJoin(realism)}, rough handmade assembly, dents, stains, wrinkles, dust, exposed joints, and imperfect alignment.`,
    'Use these materials structurally and conceptually, not as decoration.',
    behavior.length ? `Master-specific material behavior: ${behavior.join(' ')}` : '',
  ].filter(Boolean).join(' ');
};

export const buildMaterialNegativePrompt = (ids: string[]): string =>
  uniq([...getMaterialAvoidTerms(ids), ...GENERAL_AVOID_TERMS]).join(', ');

export const getSafetyWarnings = (ids: string[]): string[] =>
  uniq(entriesForIds(ids).flatMap((entry) => [
    ...safetyMessages[entry.material.safetyLevel],
    ...(
      entry.id === 'detergent_bottle'
        ? ['Rinse detergent or chemical containers thoroughly and keep residue out of skin contact.']
        : []
    ),
  ]));

export const getCatalogStats = (): CatalogStats => {
  const byCategory: Record<string, number> = {};
  const safetyLevels: Record<string, number> = {};
  for (const entry of WASTE_CATALOG) {
    byCategory[entry.category] = (byCategory[entry.category] || 0) + 1;
    safetyLevels[entry.material.safetyLevel] = (safetyLevels[entry.material.safetyLevel] || 0) + 1;
  }
  return {
    total: WASTE_CATALOG.length,
    byCategory,
    quickPickCount: quickPickItems().length,
    safetyLevels,
  };
};

export const validateCatalog = (): CatalogValidationReport => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();
  const aliasOwners = new Map<string, string>();

  for (const entry of WASTE_CATALOG) {
    if (ids.has(entry.id)) errors.push(`Duplicate id: ${entry.id}`);
    ids.add(entry.id);

    if (!entry.label.tr.trim() || !entry.label.en.trim()) errors.push(`Empty label: ${entry.id}`);
    if (!entry.prompting.photoDescriptor.trim()) errors.push(`Empty photo descriptor: ${entry.id}`);
    if (!entry.aliases.tr.length || !entry.aliases.en.length) errors.push(`Missing aliases: ${entry.id}`);
    if (entry.ui.quickPick && entry.ui.priority <= 0) errors.push(`Quick-pick item has no positive priority: ${entry.id}`);

    const roleCount = Object.values(entry.conceptualRoles).flat().length;
    if (roleCount === 0) errors.push(`Missing conceptual roles: ${entry.id}`);
    if (!entry.prompting.usedConditionDescriptor.trim() || !entry.prompting.highRealismDetails.length) {
      errors.push(`Incomplete prompt descriptors: ${entry.id}`);
    }

    for (const alias of [entry.label.tr, entry.label.en, ...entry.aliases.tr, ...entry.aliases.en]) {
      const folded = foldTr(alias);
      if (!folded) continue;
      const owner = aliasOwners.get(folded);
      if (owner && owner !== entry.id) {
        warnings.push(`Alias conflict "${alias}" appears in both ${owner} and ${entry.id}`);
      } else {
        aliasOwners.set(folded, entry.id);
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
};
