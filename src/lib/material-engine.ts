/**
 * MALZEME MOTORU - "NE EKSIK NE FAZLA"nın kanıtı
 * ------------------------------------------------
 * Deterministik çekirdek; LLM'e GUVENMEZ.
 *   1. normalize()            -> ham girdiyi kanonik WasteInventory'ye çevirir.
 *   2. validateConservation() -> tasarımın yalnızca mevcut malzemeleri kullandığını doğrular.
 *   3. sanitizeDesign()       -> LLM tasarımını envantere göre güvenli hale getirir.
 *   4. deriveBOM()            -> malzeme listesini deterministik türetir.
 *   5. pickExampleInventory() -> tutarlı, yapılabilir demo envanteri üretir.
 */

import {
  MaterialItem,
  WasteInventory,
  ArtworkDesign,
  ComponentMapping,
  Prospectus,
  ConservationReport,
  NormalizeInput,
  ProductStyle,
  WasteCatalogEntry,
} from './types';
import { allCatalog, findManyByAliases, foldTr, getEntry } from './waste-catalog';
import { getStyle, randomStyle, DEFAULT_STYLE } from './styles-catalog';

/* --------------------------------------------------------------------------
 * Güvenli küçük yardımcılar
 * ------------------------------------------------------------------------ */

const MAX_TEXT = 800;
const MAX_ARRAY_ITEMS = 12;

export const clampPositiveInt = (value: unknown, fallback = 1): number => {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return Math.max(1, Math.round(fallback));
  return Math.max(1, Math.round(numeric));
};

const clampNonNegativeInt = (value: unknown): number => {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.round(numeric));
};

export const cleanString = (value: unknown, fallback = '', maxLength = MAX_TEXT): string => {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/\s+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, maxLength) : fallback;
};

export const cleanStringArray = (
  value: unknown,
  fallback: string[] = [],
  maxItems = MAX_ARRAY_ITEMS,
  maxLength = 180,
): string[] => {
  const raw = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
  const cleaned = raw
    .map((item) => cleanString(item, '', maxLength))
    .filter(Boolean);
  const result = Array.from(new Set(cleaned)).slice(0, maxItems);
  return result.length ? result : fallback;
};

const cleanOptionalString = (value: unknown, maxLength = MAX_TEXT): string | undefined => {
  const cleaned = cleanString(value, '', maxLength);
  return cleaned || undefined;
};

const cleanOptionalStringArray = (value: unknown): string[] | undefined => {
  const cleaned = cleanStringArray(value, []);
  return cleaned.length ? cleaned : undefined;
};

export const normalizeId = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

const uniq = <T>(items: T[]): T[] => Array.from(new Set(items.filter(Boolean)));

/* --------------------------------------------------------------------------
 * Miktar ayrıştırma
 * ------------------------------------------------------------------------ */

const NUMBER_WORDS: Record<string, number> = {
  bir: 1,
  iki: 2,
  uc: 3,
  dort: 4,
  bes: 5,
  alti: 6,
  yedi: 7,
  sekiz: 8,
  dokuz: 9,
  on: 10,
  birkac: 2,
  several: 2,
  few: 2,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

const QUANTITY_WORD_PATTERN = [
  'bir',
  'iki',
  'uc',
  'dort',
  'bes',
  'alti',
  'yedi',
  'sekiz',
  'dokuz',
  'on',
  'birkac',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'several',
  'few',
].join('|');

const parseQty = (foldedText: string): number => {
  const digit = foldedText.match(/(?:^|[^a-z0-9])(\d+)(?:[^a-z0-9]|$)/);
  if (digit) return clampPositiveInt(digit[1]);

  const word = foldedText.match(new RegExp(`(?:^|[^a-z0-9])(${QUANTITY_WORD_PATTERN})(?:[^a-z0-9]|$)`));
  if (word && NUMBER_WORDS[word[1]] != null) return NUMBER_WORDS[word[1]];

  return 1;
};

const stripLeadingQuantity = (value: string): string => {
  const folded = foldTr(value);
  const first = folded.split(/\s+/)[0];
  const hasLeadingNumber = /^\s*\d+/.test(value);
  const hasLeadingWord = Boolean(first && NUMBER_WORDS[first] != null);
  if (!hasLeadingNumber && !hasLeadingWord) return value.trim();

  return value
    .replace(/^\s*\d+\s*/i, '')
    .replace(new RegExp(`^\\s*(?:${QUANTITY_WORD_PATTERN})\\s+`, 'i'), '')
    .replace(/^\s*(adet|tane|parca|parça|piece|pieces|pcs)\s+/i, '')
    .trim();
};

const slugify = (s: string): string =>
  foldTr(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';

/* --------------------------------------------------------------------------
 * Katalog -> MaterialItem dönüşümü
 * ------------------------------------------------------------------------ */

const fabricationAffordances = (entry: WasteCatalogEntry): string[] =>
  uniq([
    entry.fabrication.canBeCut ? 'can be cut' : '',
    entry.fabrication.canBeBent ? 'can be bent' : '',
    entry.fabrication.canBePierced ? 'can be pierced' : '',
    entry.fabrication.canBeTied ? 'can be tied' : '',
    entry.fabrication.canBeGlued ? 'can be glued' : '',
    entry.fabrication.canBeLayered ? 'can be layered' : '',
    entry.fabrication.canHoldStructure ? 'can hold structure' : '',
    ...entry.fabrication.recommendedJoinery,
    ...entry.fabrication.visibleCraftMarks,
  ]);

const conceptualRoles = (entry: WasteCatalogEntry): string[] =>
  uniq([
    ...entry.conceptualRoles.structural,
    ...entry.conceptualRoles.surface,
    ...entry.conceptualRoles.symbolic,
    ...entry.conceptualRoles.spatial,
  ]);

/** Katalog kaydından MaterialItem üretir. */
export const itemFromEntryId = (
  id: string,
  qty: number,
  source: MaterialItem['source'],
): MaterialItem | null => {
  const entry = getEntry(id);
  if (!entry) return null;

  return {
    id: entry.id,
    label: entry.label.tr,
    qty: clampPositiveInt(qty),
    unit: entry.ui.typicalUnit || 'adet',
    form: entry.physical.form,
    properties: uniq([
      entry.physical.rigidity,
      entry.physical.transparency,
      entry.physical.weight,
      ...entry.physical.texture,
      ...entry.physical.colors,
    ]),
    photo_descriptor: entry.prompting.photoDescriptor,
    source,
    used_condition_descriptor: entry.prompting.usedConditionDescriptor,
    safety_level: entry.material.safetyLevel,
    fabrication_affordances: fabricationAffordances(entry),
    conceptual_roles: conceptualRoles(entry),
    high_realism_details: entry.prompting.highRealismDetails,
    avoid_terms: entry.prompting.avoid,
    master_behavior_hints: entry.masterBehavior,
    material_family_guess: entry.material.family,
  };
};

const consolidate = (items: MaterialItem[], notes?: string): WasteInventory => {
  const byId = new Map<string, MaterialItem>();

  for (const it of items) {
    const qty = clampPositiveInt(it.qty);
    const existing = byId.get(it.id);
    if (existing) {
      existing.qty += qty;
    } else {
      byId.set(it.id, { ...it, qty });
    }
  }

  const merged = Array.from(byId.values());
  return {
    items: merged,
    total_pieces: merged.reduce((sum, it) => sum + it.qty, 0),
    notes,
  };
};

/* --------------------------------------------------------------------------
 * Free-text katalog eşleştirme
 * ------------------------------------------------------------------------ */

interface AliasNeedle {
  entry: WasteCatalogEntry;
  folded: string;
  length: number;
}

interface AliasMatch {
  entry: WasteCatalogEntry;
  start: number;
  end: number;
  length: number;
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const CATALOG_ALIAS_NEEDLES: AliasNeedle[] = allCatalog()
  .flatMap((entry) =>
    [entry.label.tr, entry.label.en, ...entry.aliases.tr, ...entry.aliases.en].map((alias) => ({
      entry,
      folded: foldTr(alias),
      length: foldTr(alias).length,
    })),
  )
  .filter((alias) => alias.folded.length > 1)
  .sort((a, b) => b.length - a.length);

const aliasRegex = (foldedAlias: string): RegExp =>
  new RegExp(`(^|[^a-z0-9])(${escapeRegExp(foldedAlias)})($|[^a-z0-9])`, 'gi');

const findAliasMatches = (text: string): AliasMatch[] => {
  const folded = foldTr(text);
  if (!folded) return [];

  const candidates: AliasMatch[] = [];
  const allowedIds = new Set(findManyByAliases(text).map((entry) => entry.id));
  if (!allowedIds.size) return [];

  for (const needle of CATALOG_ALIAS_NEEDLES) {
    if (!allowedIds.has(needle.entry.id)) continue;
    const rx = aliasRegex(needle.folded);
    let match: RegExpExecArray | null;
    while ((match = rx.exec(folded)) !== null) {
      const prefix = match[1] || '';
      const start = match.index + prefix.length;
      const end = start + match[2].length;
      candidates.push({ entry: needle.entry, start, end, length: needle.length });
      if (rx.lastIndex === match.index) rx.lastIndex += 1;
    }
  }

  candidates.sort((a, b) => a.start - b.start || b.length - a.length);

  const selected: AliasMatch[] = [];
  for (const candidate of candidates) {
    const overlaps = selected.some((match) => candidate.start < match.end && match.start < candidate.end);
    if (overlaps) continue;
    if (selected.some((match) => match.entry.id === candidate.entry.id)) continue;
    selected.push(candidate);
  }

  return selected.sort((a, b) => a.start - b.start);
};

const qtyForMatch = (foldedSegment: string, match: AliasMatch, previousEnd: number, isSingle: boolean): number => {
  if (isSingle) return parseQty(foldedSegment);

  const before = foldedSegment.slice(Math.max(0, previousEnd), match.start).trim();
  const local = before.slice(Math.max(0, before.length - 48));
  const localQty = parseQty(local);
  return localQty > 0 ? localQty : 1;
};

const customItem = (label: string, qty: number): MaterialItem => {
  const cleanLabel = cleanString(stripLeadingQuantity(label), cleanString(label, 'özel malzeme'), 120);
  return {
    id: `custom:${slugify(cleanLabel)}`,
    label: cleanLabel,
    qty: clampPositiveInt(qty),
    unit: 'adet',
    form: 'unknown',
    properties: [],
    photo_descriptor: '',
    source: 'freetext',
  };
};

const normalizeFreeTextSegment = (segment: string): MaterialItem[] => {
  const matches = findAliasMatches(segment);
  if (!matches.length) {
    const parts = segment
      .split(/\s+(?:ve|and)\s+/i)
      .map((part) => part.trim())
      .filter(Boolean);
    return (parts.length ? parts : [segment]).map((part) => customItem(part, parseQty(foldTr(part))));
  }

  const folded = foldTr(segment);
  const single = matches.length === 1;
  let previousEnd = 0;

  return matches
    .map((match) => {
      const qty = qtyForMatch(folded, match, previousEnd, single);
      previousEnd = match.end;
      return itemFromEntryId(match.entry.id, qty, 'freetext');
    })
    .filter((item): item is MaterialItem => Boolean(item));
};

/* --------------------------------------------------------------------------
 * normalize
 * ------------------------------------------------------------------------ */

export const normalize = (input: NormalizeInput): WasteInventory => {
  if (input.mode === 'selection') {
    const items: MaterialItem[] = [];
    for (const sel of input.selection ?? []) {
      const item = itemFromEntryId(normalizeId(sel.id), sel.qty ?? 1, 'selection');
      if (item) items.push(item);
    }
    return consolidate(items);
  }

  const raw = cleanString(input.text ?? '', '', 5000);
  const segments = raw
    .split(/[,;\n]+/g)
    .map((s) => s.trim())
    .filter(Boolean);

  const items = segments.flatMap(normalizeFreeTextSegment);
  return consolidate(items);
};

/* --------------------------------------------------------------------------
 * validateConservation - "ne eksik ne fazla"
 * ------------------------------------------------------------------------ */

export const validateConservation = (
  inventory: WasteInventory,
  design: ArtworkDesign,
): ConservationReport => {
  const errors: string[] = [];
  const available = new Map<string, number>();

  for (const item of inventory.items ?? []) {
    const id = normalizeId(item.id);
    if (!id) continue;
    available.set(id, (available.get(id) ?? 0) + clampPositiveInt(item.qty));
  }

  const used = new Map<string, number>();
  for (const comp of design.component_material_map ?? []) {
    for (const material of comp.materials_used ?? []) {
      const id = normalizeId(material.id);
      if (!id) continue;
      used.set(id, (used.get(id) ?? 0) + clampNonNegativeInt(material.qty_used));
    }
  }

  for (const [id, usedQty] of used) {
    const label = inventory.items?.find((item) => item.id === id)?.label ?? getEntry(id)?.label.tr ?? id;
    if (!available.has(id)) {
      errors.push(`Uydurma malzeme: envanterde olmayan "${label}" kullanıldı.`);
    } else if (usedQty > (available.get(id) ?? 0)) {
      errors.push(
        `Fazla kullanım: "${label}" için ${usedQty} istendi ama envanterde ${available.get(id)} var.`,
      );
    }
  }

  const leftover: { id: string; qty: number }[] = [];
  for (const [id, availQty] of available) {
    const remaining = availQty - (used.get(id) ?? 0);
    if (remaining > 0) leftover.push({ id, qty: remaining });
  }

  return {
    valid: errors.length === 0,
    errors,
    leftover,
    is_zero_waste: errors.length === 0 && leftover.length === 0,
  };
};

/* --------------------------------------------------------------------------
 * sanitizeDesign - "ne eksik ne fazla"yı yapısal olarak garanti eder
 * ------------------------------------------------------------------------ */

export const safeComponentMap = (
  inventory: WasteInventory,
  rawComponents: unknown,
): ComponentMapping[] => {
  const remaining = new Map<string, number>();
  for (const item of inventory.items ?? []) {
    remaining.set(item.id, (remaining.get(item.id) ?? 0) + clampPositiveInt(item.qty));
  }

  const rawArray = Array.isArray(rawComponents) ? rawComponents : [];
  const components: ComponentMapping[] = [];

  for (const rawComp of rawArray) {
    const comp = rawComp && typeof rawComp === 'object' ? rawComp as Record<string, unknown> : {};
    const rawUsed = Array.isArray(comp.materials_used) ? comp.materials_used : [];
    const used: { id: string; qty_used: number }[] = [];

    for (const rawMaterial of rawUsed) {
      const material = rawMaterial && typeof rawMaterial === 'object'
        ? rawMaterial as Record<string, unknown>
        : {};
      const id = normalizeId(material.id);
      if (!remaining.has(id)) continue;

      const want = clampNonNegativeInt(material.qty_used);
      if (want <= 0) continue;

      const avail = remaining.get(id) ?? 0;
      const take = Math.min(want, avail);
      if (take <= 0) continue;

      remaining.set(id, avail - take);
      used.push({ id, qty_used: take });
    }

    if (used.length) {
      components.push({
        component: cleanString(comp.component, 'bileşen', 120),
        role: cleanString(comp.role, 'yapısal öğe', 500),
        materials_used: used,
      });
    }
  }

  return components;
};

export const sanitizeDesign = (
  inventory: WasteInventory,
  raw: any,
): ArtworkDesign => {
  try {
    const rawObject = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
    let components = safeComponentMap(inventory, rawObject.component_material_map);

    if (components.length === 0 && (inventory.items ?? []).length > 0) {
      components = [{
        component: 'Korunum Armatürü',
        role: 'Envanterdeki tüm parçaları görünür bağlantı, denge ve malzeme belleği üzerinden bir araya getiren deterministik korunum yapısı.',
        materials_used: inventory.items.map((item) => ({ id: item.id, qty_used: clampPositiveInt(item.qty) })),
      }];
    }

    const draft: ArtworkDesign = {
      artwork_title: cleanString(rawObject.artwork_title, 'İsimsiz Asamblaj', 160),
      concept: cleanString(
        rawObject.concept,
        'Atık malzemelerden kurulan, envanter korunumunu fiziksel biçimde görünür kılan bir asamblaj.',
        1200,
      ),
      artist_note: cleanString(
        rawObject.artist_note,
        'Her parça önceki işlevini geride bırakır; eser, atığın eksilmeden yeni bir yapısal sorumluluk kazanmasını görünür kılar.',
        1200,
      ),
      component_material_map: components,
      leftover: [],
      is_zero_waste: false,
      construction_logic: cleanOptionalString(rawObject.construction_logic, 1200),
      structural_strategy: cleanOptionalString(rawObject.structural_strategy, 1200),
      conceptual_material_logic: cleanOptionalString(rawObject.conceptual_material_logic, 1200),
      exhibition_reading: cleanOptionalString(rawObject.exhibition_reading, 1200),
      master_principle_translation: cleanOptionalString(rawObject.master_principle_translation, 1200),
      zero_waste_strategy: cleanOptionalString(rawObject.zero_waste_strategy, 1200),
      risk_notes: cleanOptionalStringArray(rawObject.risk_notes),
      visual_identity: cleanOptionalString(rawObject.visual_identity, 500),
    };

    const report = validateConservation(inventory, draft);
    return {
      ...draft,
      leftover: report.leftover,
      is_zero_waste: report.is_zero_waste,
    };
  } catch {
    const fallback: ArtworkDesign = {
      artwork_title: 'İsimsiz Asamblaj',
      concept: 'Atık malzemelerden kurulan deterministik korunum asamblajı.',
      artist_note: 'Tasarım çıktısı temizlenemediği için envanter, korunum ilkesiyle tek bir güvenli yapıda toplandı.',
      component_material_map: (inventory.items ?? []).length
        ? [{
          component: 'Korunum Armatürü',
          role: 'Envanterdeki tüm parçaları eksiltmeden kullanan güvenli fallback yapı.',
          materials_used: inventory.items.map((item) => ({ id: item.id, qty_used: clampPositiveInt(item.qty) })),
        }]
        : [],
      leftover: [],
      is_zero_waste: false,
    };
    const report = validateConservation(inventory, fallback);
    return { ...fallback, leftover: report.leftover, is_zero_waste: report.is_zero_waste };
  }
};

/* --------------------------------------------------------------------------
 * deriveBOM - malzeme listesini tasarımdan deterministik türetir
 * ------------------------------------------------------------------------ */

export const deriveBOM = (
  inventory: WasteInventory,
  design: ArtworkDesign,
): Prospectus['bill_of_materials'] => {
  const inventoryById = new Map(inventory.items.map((item) => [item.id, item]));
  const usedById = new Map<string, number>();

  for (const comp of design.component_material_map ?? []) {
    for (const material of comp.materials_used ?? []) {
      const id = normalizeId(material.id);
      if (!inventoryById.has(id)) continue;
      const qty = clampNonNegativeInt(material.qty_used);
      if (qty <= 0) continue;
      usedById.set(id, (usedById.get(id) ?? 0) + qty);
    }
  }

  return Array.from(usedById.entries())
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = inventoryById.get(id);
      return {
        label: item?.label ?? id,
        qty,
        unit: item?.unit || 'adet',
      };
    });
};

/* --------------------------------------------------------------------------
 * pickExampleInventory - "Örnek" butonu
 * ------------------------------------------------------------------------ */

interface ExampleRecipe {
  styleId: string;
  theme: string;
  items: { id: string; qty: number }[];
}

const EXAMPLE_RECIPES: ExampleRecipe[] = [
  {
    styleId: 'davinci',
    theme: 'Leonardo tipi biomimetik gözlem aparatı: şeffaf PET membranlar, tel kaburgalar ve tekstil gergilerle kurulan mekanik bellek.',
    items: [
      { id: 'pet_bottle', qty: 2 },
      { id: 'wire', qty: 5 },
      { id: 'cardboard_box', qty: 2 },
      { id: 'glass_jar', qty: 1 },
      { id: 'old_fabric', qty: 2 },
    ],
  },
  {
    styleId: 'nasuh',
    theme: 'Matrakçı Nasuh topografik rota arşivi: katmanlı karton zemin, şeffaf PET su yolları, tel güzergahlar ve cam bellek odakları.',
    items: [
      { id: 'torn_map', qty: 2 },
      { id: 'cardboard_box', qty: 3 },
      { id: 'pet_bottle', qty: 2 },
      { id: 'wire', qty: 4 },
      { id: 'old_fabric', qty: 1 },
      { id: 'glass_jar', qty: 1 },
    ],
  },
  {
    styleId: 'sinan',
    theme: 'Sinan tipi yük ve ışık denemesi: karton kemer kesitleri, cam ışık hacmi, tel yük patikaları ve kumaş gergiler.',
    items: [
      { id: 'cardboard_box', qty: 4 },
      { id: 'wire', qty: 6 },
      { id: 'glass_jar', qty: 1 },
      { id: 'old_fabric', qty: 2 },
      { id: 'pet_bottle', qty: 1 },
    ],
  },
  {
    styleId: 'duchamp',
    theme: 'Kentsel tüketim kalıntılarının ciddi readymade armatürü: hazır nesne mantığı, görünür bağlantı ve malzeme sorumluluğu.',
    items: [
      { id: 'pet_bottle', qty: 2 },
      { id: 'cable', qty: 2 },
      { id: 'cardboard_box', qty: 2 },
      { id: 'glass_jar', qty: 1 },
      { id: 'old_fabric', qty: 2 },
    ],
  },
];

export const pickExampleInventory = (): { inventory: WasteInventory; style: ProductStyle; theme: string } => {
  const recipe = EXAMPLE_RECIPES[Math.floor(Math.random() * EXAMPLE_RECIPES.length)];
  const inventory = normalize({ mode: 'selection', selection: recipe.items });
  const style = getStyle(recipe.styleId) ?? randomStyle() ?? DEFAULT_STYLE;
  return { inventory, style, theme: recipe.theme };
};
