/**
 * FOTO-GERÇEKÇİ ASAMBLAJ PROMPTU (FLUX)
 * ----------------------------------------------------------------------------
 * Envanter + tasarım + ürün stilinden, FLUX için foto-gerçekçi bir asamblaj
 * heykeli promptu üretir.
 *
 * İLKE (kanıtlanmış, "eski iyi çıktı" sürümü):
 *   - KISA ve GÜÇLÜ tut. FLUX uzun "kural" paragraflarını OKUMAZ; dikkatini ilk/
 *     baskın somut sinyale verir.
 *   - Her malzeme tek tek, ADETİYLE listelenir ("exactly two (2) separate
 *     individual ...") — sayısal kesinlik FLUX için kritik.
 *   - SEÇİLEN USTA/STİL GÜÇLÜ biçimde uygulanır ("Style framework: ...").
 *     Ustanın etkisi ZAYIFLATILMAZ; eserin form dilini o belirler.
 *   - El işçiliği izleri + müze fotoğrafçılığı parametreleri eklenir.
 */

import type {
  AssemblagePrompt,
  WasteInventory,
  ArtworkDesign,
  ProductStyle,
  MaterialItem,
} from './types';
import { getEntry } from './waste-catalog';

const NUM_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five',
  'six', 'seven', 'eight', 'nine', 'ten',
];

const hasTurkishChars = (value: string): boolean => /[çğıİöşüÇĞÖŞÜ]/.test(value);

/**
 * Kısa, tanınır İngilizce malzeme adı.
 * Öncelik katalog `label.en` ("PET plastic bottle"); böylece liste, eski iyi
 * çıktılardaki gibi temiz kalır (uzun doku betimleri sayım ifadesini bozmaz).
 */
const descriptorFor = (item: MaterialItem): string => {
  const en = getEntry(item.id)?.label.en;
  if (en && en.trim()) return en.trim().toLowerCase();
  const pd = item.photo_descriptor?.trim();
  if (pd && !hasTurkishChars(pd)) return pd;
  return 'a discarded household object';
};

/** Bir kalemi "exactly two (2) separate individual PET plastic bottles" yapar. */
const itemPhrase = (item: MaterialItem): string => {
  const qty = Number.isFinite(item.qty) && item.qty > 0 ? Math.floor(item.qty) : 1;
  const numStr = qty <= 10 ? NUM_WORDS[qty] : String(qty);
  return `exactly ${numStr} (${qty}) separate individual ${descriptorFor(item)}`;
};

export const buildAssemblagePrompt = (
  inventory: WasteInventory,
  design: ArtworkDesign,
  style?: ProductStyle | null,
): AssemblagePrompt => {
  const materials = inventory.items.map(itemPhrase).join(', ');
  const title = design.artwork_title || 'untitled assemblage';

  // Stil/usta GÜÇLÜ uygulanır. Stil seçilmemişse sade serbest asamblaj.
  const styleDesc =
    style && style.id !== 'freeform' && style.flux_style_descriptor
      ? style.flux_style_descriptor
      : 'a handcrafted conceptual zero-waste assemblage sculpture with visible joints, raw strings, wires and honest materials';

  const flux_prompt =
    `A professional award-winning studio photograph of a handmade conceptual zero-waste assemblage art sculpture titled "${title}". ` +
    `The sculpture is constructed ENTIRELY and ONLY from these exact discarded items, with absolute strict count and visibility, every single listed item clearly present and used in the piece: ${materials}. ` +
    `Do not depict any other extra objects or luxury materials. ` +
    `Style framework: ${styleDesc}. ` +
    `Visible craftsmanship details: raw metal wire joints, hot glue droplets, visible binding strings, authentic rough upcycled textures, honest rustic connections. ` +
    `Housed in a neutral art gallery museum setting, soft natural studio lighting, neutral seamless background, shallow depth of field, ` +
    `ultra photorealistic, sharp focus on the details, 50mm lens, product photography.`;

  // Not: "visible wire/string unless listed" gibi terimler negatife KONMAZ; listede
  // gerçekten tel/ip varsa onları da bastırır. Yalnızca alakasız/ekstra olanları engelle.
  const negative_prompt =
    'additional materials not listed, extra invented objects, paint covering the materials, ' +
    'new manufactured product, led lights, luxury metal, polished glass, ' +
    'sketch, drawing, illustration, painting, cartoon, render look, cgi, text, watermark, ' +
    'people, hands, low quality, blurry, deformed';

  return { flux_prompt, negative_prompt };
};
