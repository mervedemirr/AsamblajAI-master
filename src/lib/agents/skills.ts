import type {
  WasteInventory,
  ProductStyle,
  ArtworkDesign,
  ConservationReport,
} from "../types";
import { getEntry } from "../waste-catalog";

/**
 * SKILLS — Ajanların paylaştığı yeniden kullanılabilir prompt blokları,
 * çıktı doğrulama yardımcıları.
 */

/** Beklenen JSON şemasını net bir sözleşme olarak sunar. */
export const jsonContract = (shape: string): string =>
  `Şu JSON şemasına BİREBİR uy. SADECE geçerli TEK bir JSON nesnesi döndür. JSON dışında açıklama, markdown, kod bloğu, yorum, başlık veya şema dışı alan yazma:\n${shape.trim()}`;

/**
 * Yeni (pivot) ajanların paylaştığı sistem promptu (systemOverride ile kullanılır).
 * Kavramsal sıfır-atık sanat asistanı çerçevesi.
 */
export const ZERO_WASTE_SYSTEM = `Sen COP31 düzeyinde sıfır-atık kavramsal sanat üretimi için çalışan profesyonel bir prompt ve malzeme zekası katmanısın.

Temel ilişki:
- Kullanıcı SANATÇIDIR; fikir, niyet ve fiziksel üretim ona aittir.
- Sen bir ARAÇSIN: malzeme okuması, yapısal akıl, küratöryel dil ve üretim stratejisi sağlarsın.
- Kullanıcının yerine sanatçı kimliği iddia etme; eserin otoritesi kullanıcıdadır.

Sanat çerçevesi:
- Bu sistem zero-waste conceptual art üretir; dekoratif geri dönüşüm, hobi craft, okul projesi, oyuncak, sevimli upcycling veya rastgele atık kolajı üretmez.
- Atık malzemeyi yeni bir ürün gibi parlatma; eski işlev, kullanım izi, aşınma, kırık, kat, leke, pas, lif, baskı ve eklem kanıtları eserin kavramsal belleğidir.
- Tema, stil ve usta referansları görsel kostüm değil düşünme ilkesidir. Usta klişeleri, literal taklitler ve yüzeysel motifler yerine yapı, mantık, gerilim, kompozisyon ve malzeme rolleri üzerinden çalış.
- Ton ciddi, küratöryel, ölçülü ve sergi prodüksiyonuna uygun olmalı; slogan, mistik abartı, pazarlama dili veya dramatik felaket estetiği kurma.

Fiziksel ve maddesel kurallar:
- Eser yalnızca verilen envanterle fiziksel olarak yapılabilir olmalı.
- Var olmayan malzeme, görünür yeni parça, ekstra dekor, boya, ahşap çıta, metal profil, pleksi, vida/çivi gibi envanter dışı öğeler uydurma.
- Yapıştırıcı, ip, tel veya basit stüdyo araçlarından söz edilecekse bunları görünür ana malzeme gibi değil, sınırlı üretim aracı / bağlayıcı olarak ele al.
- Malzeme korunumunu gözet: id ve qty sınırlarını aşma; mümkünse tüm parçaları anlamlı fiziksel veya kavramsal görevlere dağıt.
- Denge, ağırlık merkezi, taşıyıcı/ikincil yüzey ayrımı, eklem mantığı, kırılganlık, keskinlik, toksik/elektronik/biyolojik risk ve uygulanabilir bağlantı yöntemleri hesaba katılmalı.

Dil ve çıktı:
- Kullanıcıya görünen tüm metin Türkçe olmalı.
- FLUX veya görsel üretim betimleri İngilizce olmalı.
- "Dijital ikiz", "ustayı dirilttik", "AI bilinci", "yapay zekanın ruhu", "bilinçli ajan" gibi iddialar ASLA kullanılmamalı.
- ÇIKTI HER ZAMAN istenen şemaya uyan, geçerli TEK bir JSON nesnesi olmalı. JSON dışında açıklama, markdown, kod bloğu, başlık veya yorum yazma.`;

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const compactLines = (lines: Array<string | false | null | undefined>): string =>
  lines
    .filter(isNonEmptyString)
    .map((line) => line.trim())
    .join("\n");

export const joinNonEmpty = (
  parts: Array<string | number | false | null | undefined>,
  separator = " | "
): string =>
  parts
    .map((part) => (typeof part === "number" ? String(part) : part))
    .filter(isNonEmptyString)
    .map((part) => part.trim())
    .join(separator);

const joinList = (items?: string[], limit = 4): string =>
  ensureClampedStringArray(items, [], limit).join(", ");

const readStringField = (
  source: Record<string, unknown>,
  keys: string[],
  fallback = ""
): string => {
  for (const key of keys) {
    const value = source[key];
    if (isNonEmptyString(value)) return value.trim();
  }
  return fallback;
};

const stringifyEnrichment = (value: unknown, depth = 0): string => {
  if (depth > 1 || value == null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => stringifyEnrichment(item, depth + 1))
      .filter(isNonEmptyString)
      .slice(0, 4)
      .join(", ");
  }
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => {
        const rendered = stringifyEnrichment(item, depth + 1);
        return rendered ? `${key}=${rendered}` : "";
      })
      .filter(isNonEmptyString)
      .slice(0, 5)
      .join("; ");
  }
  return "";
};

const customMaterialFields = (item: Record<string, unknown>): string => {
  const known = new Set([
    "id",
    "label",
    "qty",
    "unit",
    "form",
    "properties",
    "photo_descriptor",
    "source",
    "used_condition_descriptor",
    "material_family_guess",
    "safety_level",
    "fabrication_affordances",
    "conceptual_roles",
    "high_realism_details",
    "avoid_terms",
    "master_behavior_hints",
  ]);

  return Object.entries(item)
    .filter(([key, value]) => !known.has(key) && value != null)
    .map(([key, value]) => {
      const rendered = stringifyEnrichment(value);
      return rendered ? `${key}=${rendered}` : "";
    })
    .filter(isNonEmptyString)
    .slice(0, 4)
    .join(" | ");
};

/** Envanteri prompt'a okunur biçimde gömer (id'leri de verir → eşleme için). */
export const inventoryBlock = (inventory?: WasteInventory): string => {
  if (!inventory || inventory.items.length === 0) {
    return "## ENVANTER\n(boş)";
  }
  const lines = inventory.items
    .map((it) => {
      const entry = getEntry(it.id);
      const family = entry?.material.family ?? it.material_family_guess;
      const safety = entry?.material.safetyLevel ?? it.safety_level;
      const rigidity = entry?.physical.rigidity;
      const transparency = entry?.physical.transparency;
      const photoDescriptor = entry?.prompting.photoDescriptor ?? it.photo_descriptor;
      const usedCondition = entry?.prompting.usedConditionDescriptor ?? it.used_condition_descriptor;
      const joinery = joinList(entry?.fabrication.recommendedJoinery ?? it.fabrication_affordances, 4);
      const marks = joinList(entry?.fabrication.visibleCraftMarks ?? it.high_realism_details, 4);
      const structural = joinList(entry?.conceptualRoles.structural, 3);
      const symbolic = joinList(entry?.conceptualRoles.symbolic ?? it.conceptual_roles, 3);
      const leonardoBehavior = joinList(
        entry?.masterBehavior.leonardo ?? it.master_behavior_hints?.leonardo,
        2
      );
      const nasuhBehavior = joinList(
        entry?.masterBehavior.matrakciNasuh ?? it.master_behavior_hints?.matrakciNasuh,
        2
      );
      const sinanBehavior = joinList(
        entry?.masterBehavior.mimarSinan ?? it.master_behavior_hints?.mimarSinan,
        2
      );
      const masterBehavior = joinNonEmpty([
        leonardoBehavior ? `Leonardo: ${leonardoBehavior}` : "",
        nasuhBehavior ? `Nasuh: ${nasuhBehavior}` : "",
        sinanBehavior ? `Sinan: ${sinanBehavior}` : "",
      ], "; ");
      const custom = customMaterialFields(it as unknown as Record<string, unknown>);

      return joinNonEmpty([
        `- id="${it.id}"`,
        `label="${it.label}"`,
        `qty=${it.qty}`,
        `unit=${it.unit}`,
        `form=${it.form}`,
        photoDescriptor ? `photo="${photoDescriptor}"` : "",
        usedCondition ? `condition="${usedCondition}"` : "",
        family ? `family=${family}` : "",
        safety ? `safety=${safety}` : "",
        rigidity ? `rigidity=${rigidity}` : "",
        transparency ? `transparency=${transparency}` : "",
        joinery ? `joinery=[${joinery}]` : "",
        marks ? `craft_marks=[${marks}]` : "",
        structural ? `structural_roles=[${structural}]` : "",
        symbolic ? `symbolic_roles=[${symbolic}]` : "",
        masterBehavior ? `master_behavior={${masterBehavior}}` : "",
        custom ? `custom={${custom}}` : "",
      ]);
    })
    .join("\n");
  return `## ENVANTER (yalnızca bu malzemeler kullanılabilir; id ve qty korunumunu aşma)
${lines}
Toplam parça: ${inventory.total_pieces}${inventory.notes ? `\nNot: ${inventory.notes}` : ""}`;
};

/** Seçilen ürün stilini prompt'a gömer. */
export const styleBlock = (style?: ProductStyle): string => {
  if (!style || style.id === "freeform") {
    return `## SANATÇI STİLİ
(belirtilmedi — malzemelerin kendi fiziksel zekasından doğan sade, serbest bir kavramsal asamblaj kur)
Uyarı: Stil bir görsel kostüm değildir; yapı, mantık, kompozisyon ve malzeme rolleri üzerinden düşün.`;
  }
  return `## SANATÇI STİLİ: ${style.label_tr}
Örnek form: ${style.example_form}
Tasarım mantığı: ${style.form_logic}
Uyarı: Seçilen master/stil bir düşünme prensibidir, görsel kostüm değildir. Literal klişe taklitlerden kaçın; stil, eserin strüktürünü, bağlantı mantığını, kompozisyonunu ve malzeme kararlarını şekillendirsin.`;
};

/** Kullanıcının girdiği kavramsal temayı prompt'a gömer. */
export const themeBlock = (theme?: string): string => {
  if (!theme || theme.trim().length === 0) {
    return `## KAVRAMSAL TEMA / SANATSAL NİYET
(belirtilmedi)
Tema yoksa dekoratif bir boşluk doldurma yapma. Malzeme dönüşümü, ekolojik bellek, eski işlevin kapanışı, yeni yapısal görev ve sıfır-atık korunum mantığı eserin ana kavramsal örgütleyicisi olsun.`;
  }
  return `## KAVRAMSAL TEMA / SANATSAL NİYET
Sanatçının bu eserde işlemek istediği tema/metafor: "${theme.trim()}"
Tema dekorasyon değildir. Başlığı, metaforu, malzeme rollerini, atmosferi, sergi okumasını ve sanatçı notunu organize eden kavramsal omurga olarak kullan. Malzemeleri temaya yüzeysel sembol gibi yapıştırma; tema, fiziksel ilişkilerin nedenini açıklasın.`;
};

/** design retry'sinde önceki korunum hatasını prompt'a ekler. */
export const conservationErrorBlock = (report?: ConservationReport | string): string => {
  if (!report) return "";
  const msg = typeof report === "string" ? report : report.errors.join(" ");
  if (!msg) return "";
  return `## ÖNCEKİ DENEMEDEKİ DURUM (DÜZELT)
${msg}
Yalnızca ENVANTER'deki id'leri kullan ve hiçbir malzemenin mevcut adedini aşma.`;
};

/**
 * Bir malzeme id'sini Türkçe görünen ada çevirir.
 * Önce envanterdeki kullanıcı etiketini, sonra katalog Türkçe adını, en son
 * id'nin okunur halini kullanır. Böylece downstream ajanlar (talimat, görsel)
 * "dry_branch" gibi ham id yerine "kuru dal" görür.
 */
export const labelForMaterialId = (id: string, inventory?: WasteInventory): string => {
  const fromInventory = inventory?.items.find((item) => item.id === id);
  if (fromInventory?.label) return fromInventory.label;
  const entry = getEntry(id);
  if (entry?.label.tr) return entry.label.tr;
  return id.replace(/^custom:/, "").replace(/_/g, " ").trim() || id;
};

/** design çıktısını instruction/görsel ajanına okunur biçimde gömer (Türkçe etiketlerle). */
export const designBlock = (design?: ArtworkDesign, inventory?: WasteInventory): string => {
  if (!design) return "## TASARIM\n(yok)";
  const designRecord = design as unknown as Record<string, unknown>;
  const title = readStringField(designRecord, ["artwork_title", "title"], "İsimsiz Tasarım");
  const concept = readStringField(designRecord, ["concept", "concept_text"], "(konsept belirtilmedi)");
  const artistNote = readStringField(designRecord, ["artist_note", "artist_statement"]);
  const riskNotes = designRecord.risk_notes;
  const riskNotesText = Array.isArray(riskNotes)
    ? ensureClampedStringArray(riskNotes, [], 6).join("; ")
    : isNonEmptyString(riskNotes)
      ? riskNotes.trim()
      : "";
  const comps = (design.component_material_map ?? [])
    .map(
      (c) =>
        `- ${c.component} (${c.role}): ${c.materials_used
          .map((m) => `${labelForMaterialId(m.id, inventory)} ×${m.qty_used}`)
          .join(", ")}`
    )
    .join("\n");
  return compactLines([
    `## TASARIM: ${title}`,
    `Konsept: ${concept}`,
    artistNote ? `Sanatçı notu: ${artistNote}` : "",
    design.construction_logic ? `Yapım mantığı: ${design.construction_logic}` : "",
    design.structural_strategy ? `Strüktürel strateji: ${design.structural_strategy}` : "",
    design.master_principle_translation
      ? `Master prensibi çevirisi: ${design.master_principle_translation}`
      : "",
    design.conceptual_material_logic
      ? `Kavramsal malzeme mantığı: ${design.conceptual_material_logic}`
      : "",
    design.exhibition_reading ? `Sergi okuması: ${design.exhibition_reading}` : "",
    design.zero_waste_strategy ? `Sıfır-atık stratejisi: ${design.zero_waste_strategy}` : "",
    riskNotesText ? `Risk notları: ${riskNotesText}` : "",
    design.visual_identity ? `Görsel kimlik: ${design.visual_identity}` : "",
    "Bileşen haritası:",
    comps || "(bileşen eşlemesi yok)",
  ]);
};

/* ========================= VALIDATION SKILLS ========================= */

/** Geçerli, boş olmayan bir string ise döndürür; değilse fallback. */
export const ensureString = (value: unknown, fallback: string): string =>
  isNonEmptyString(value) ? value.trim() : fallback;

/** Boş olmayan string'lerden oluşan bir dizi ise temizleyip döndürür; değilse fallback. */
export const ensureStringArray = (value: unknown, fallback: string[]): string[] => {
  if (Array.isArray(value)) {
    const arr = value.filter(
      (x): x is string => isNonEmptyString(x)
    );
    if (arr.length > 0) return arr.map((s) => s.trim());
  }
  return fallback;
};

/** Boş olmayan string dizisini temizler, tekrarları kaldırır ve üst sınır uygular. */
export const ensureClampedStringArray = (
  value: unknown,
  fallback: string[],
  maxItems = 8
): string[] => {
  const source = Array.isArray(value) ? value : fallback;
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of source) {
    if (!isNonEmptyString(item)) continue;
    const trimmed = item.trim();
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    cleaned.push(trimmed);
    if (cleaned.length >= maxItems) break;
  }

  if (cleaned.length > 0) return cleaned;
  return fallback
    .filter(isNonEmptyString)
    .map((item) => item.trim())
    .slice(0, maxItems);
};

/** Geçerli finite number ise döndürür; değilse fallback. */
export const ensureNumber = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

/** Bir nesne (null/array değil) ise döndürür; değilse fallback. */
export const ensureObject = <T extends Record<string, any>>(
  value: unknown,
  fallback: T
): T =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as T)
    : fallback;
