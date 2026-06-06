import type { MaterialItem, Prospectus, WasteInventory } from "../types";
import { deriveBOM } from "../material-engine";
import { getEntry } from "../waste-catalog";
import { defineAgent } from "./system";
import type { PipelineContext } from "./types";
import { ZERO_WASTE_SYSTEM, designBlock, inventoryBlock, jsonContract, labelForMaterialId } from "./skills";

/**
 * INSTRUCTION AGENT (Zero-Waste Atelier · 3/3) — Fabrication Prospectus
 * --------------------------------------------------------------------
 * Doğrulanmış envanter ve tasarımdan profesyonel üretim / kurulum prospektüsü
 * üretir. BOM daima deriveBOM ile deterministik gelir; LLM malzeme listesi
 * uyduramaz, yalnızca uygulanabilir üretim sırası ve sergileme rehberi yazar.
 */

const FALLBACK_TOOLS = [
  "makas veya maket bıçağı",
  "delik açmak için zımba / biz",
  "ip, tel veya mevcut bağlayıcı parçalar",
  "sıcak silikon veya uygun yapıştırıcı",
  "koruyucu eldiven",
  "cetvel ve işaret kalemi",
];

const STEP_TOPICS = [
  "malzeme temizliği ve sınıflandırma",
  "kesme / katlama / delme / bağlama hazırlığı",
  "ana taşıyıcı iskeletin kurulması",
  "ikincil yüzeylerin ve hacimlerin bağlanması",
  "eklem, taban ve denge stabilizasyonu",
  "kavramsal izlerin ve malzeme kanıtlarının görünür bırakılması",
  "son kontrol ve sergiye hazır hale getirme",
];

const FORBIDDEN_PRODUCTION_TERMS = [
  "akrilik boya",
  "acrylic paint",
  "sprey boya",
  "spray paint",
  "paint it",
  "paint the",
  "boya ile kapla",
  "boyayın",
  "boyanmış",
  "ahşap çıta",
  "wooden dowel",
  "wood strip",
  "wooden strip",
  "tahta çıta",
  "kontrplak",
  "plywood",
  "mdf",
  "pleksi",
  "plexiglass",
  "akrilik levha",
  "acrylic sheet",
  "metal profil",
  "metal profile",
  "yeni vida",
  "new screw",
  "yeni çivi",
  "new nail",
  "3d yazıcı",
  "3d printer",
  "lazer kesici",
  "laser cutter",
  "cnc",
  "kaynak makinesi",
  "welding machine",
  "matkap tezgahı",
  "drill press",
  "her şeyi yapıştır",
  "glue everything",
  "süsleyin",
  "dekoratif süs",
  "cute craft",
  "school project",
];

const PHYSICAL_PLAUSIBILITY_TERMS = [
  "denge",
  "ağırlık",
  "yük",
  "taşıyıcı",
  "armature",
  "iskelet",
  "eklem",
  "taban",
  "askı",
  "oturma",
  "bağ",
  "düğüm",
  "tel sarımı",
  "delik",
  "katlama",
  "kurum",
  "kırılgan",
  "keskin",
  "yüzey",
  "hacim",
  "stabil",
  "gölge",
  "kaide",
];

const cleanString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const cleanStringArray = (value: unknown, limit = 8): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, limit)
    : [];

const hasForbiddenProductionTerm = (value: string): boolean => {
  const normalized = value.toLocaleLowerCase("tr-TR");
  return FORBIDDEN_PRODUCTION_TERMS.some((term) => normalized.includes(term));
};

const rejectForbidden = (items: string[]): string[] =>
  items.filter((item) => !hasForbiddenProductionTerm(item));

const useIfEnough = (items: string[], minLength: number): string[] =>
  items.length >= minLength ? items : [];

const normalizeSteps = (value: unknown): { n: number; instruction: string }[] => {
  const source = typeof value === "string"
    ? value
        .split(/\n+/)
        .map((line) => line.replace(/^\d+[\.\)\s\-]+/, "").trim())
        .filter(Boolean)
    : value;

  if (!Array.isArray(source)) return [];

  return source
    .map((step: unknown, index: number) => {
      if (typeof step === "string") {
        return { n: index + 1, instruction: step.trim() };
      }
      if (!step || typeof step !== "object") {
        return { n: index + 1, instruction: "" };
      }
      const record = step as Record<string, unknown>;
      const instruction = cleanString(record.instruction) ?? cleanString(record.step) ?? "";
      const n = typeof record.n === "number" && Number.isFinite(record.n) ? record.n : index + 1;
      return { n, instruction };
    })
    .filter((step) => step.instruction)
    .map((step, index) => ({ n: index + 1, instruction: step.instruction }));
};

const materialNames = (inventory: WasteInventory): string =>
  inventory.items.map((item) => item.label).join(", ") || "envanterdeki atık malzemeler";

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Talimat metnine sızabilecek ham malzeme id'lerini ("dry_branch", "Elastic_band",
 * "sock") Türkçe görünen adlarıyla ("kuru dal", "lastik bant", "çorap") değiştirir.
 * LLM, tasarım bileşen haritasındaki id'leri yanlışlıkla kopyalarsa bu ağ devreye
 * girer; böylece kullanıcı asla teknik kimlik görmez.
 */
const buildIdLabelMap = (ctx: PipelineContext): Map<string, string> => {
  const map = new Map<string, string>();
  for (const item of ctx.inventory?.items ?? []) {
    if (item.id) map.set(item.id, item.label);
  }
  for (const comp of ctx.design?.component_material_map ?? []) {
    for (const material of comp.materials_used ?? []) {
      if (material.id && !map.has(material.id)) {
        map.set(material.id, labelForMaterialId(material.id, ctx.inventory));
      }
    }
  }
  return map;
};

const relabelText = (text: string, idMap: Map<string, string>): string => {
  if (!text) return text;
  // Önce uzun id'leri değiştir ki "plastic_cap" kısmen "cap"e bölünmesin.
  const pairs = Array.from(idMap.entries())
    .filter(([id, label]) => Boolean(id) && Boolean(label))
    .sort((a, b) => b[0].length - a[0].length);
  let out = text;
  for (const [id, label] of pairs) {
    const rx = new RegExp(`\\b${escapeRegExp(id)}\\b`, "gi");
    out = out.replace(rx, label);
  }
  return out;
};

const relabelArray = (items: string[], idMap: Map<string, string>): string[] =>
  items.map((item) => relabelText(item, idMap));

const includesAny = (item: MaterialItem, terms: string[]): boolean => {
  const entry = getEntry(item.id);
  const haystack = [
    item.id,
    item.label,
    item.form,
    item.safety_level,
    entry?.category,
    entry?.material.safetyLevel,
    entry?.physical.rigidity,
    entry?.prompting.photoDescriptor,
    ...(entry?.aliases.tr ?? []),
    ...(entry?.aliases.en ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("tr-TR");

  return terms.some((term) => haystack.includes(term));
};

const safetyFlags = (inventory: WasteInventory) => ({
  sharp: inventory.items.some((item) =>
    includesAny(item, ["sharp", "keskin", "cam", "glass", "metal", "çivi", "vida", "nail", "screw", "shard", "kırık", "rust", "pas"])
  ),
  glass: inventory.items.some((item) => includesAny(item, ["glass", "cam", "mirror", "ayna", "seramik"])),
  metal: inventory.items.some((item) => includesAny(item, ["metal", "alüminyum", "teneke", "tel", "çivi", "vida"])),
  electronic: inventory.items.some((item) =>
    includesAny(item, ["electronic", "elektronik", "kablo", "devre", "pcb", "charger", "usb", "sensor", "led"])
  ),
  battery: inventory.items.some((item) => includesAny(item, ["battery", "batter", "pil"])),
  hygiene: inventory.items.some((item) => includesAny(item, ["biohazard", "maske", "mask", "glove", "eldiven"])),
  fragile: inventory.items.some((item) => includesAny(item, ["brittle", "kırılgan", "cam", "glass", "eggshell", "yumurta"])),
  heavy: inventory.items.some((item) => includesAny(item, ["heavy", "ağır", "tire", "lastik", "glass", "cam", "metal"])),
});

const defaultStudioPreparation = (inventory: WasteInventory): string[] => [
  `${materialNames(inventory)} malzemelerini işlev, ağırlık, kırılganlık ve yüzey karakterine göre ayrı gruplara ayırın; kir, yağ ve nem kalıntılarını temizleyip tamamen kurutun.`,
  "Tasarım bileşenlerini çalışma masasında kuru prova ile yerleştirin; hangi parçanın taşıyıcı, hangi parçanın yüzey veya kavramsal iz olacağını işaretleyin.",
  "Kesilecek veya delinecek bölgeleri önce kalemle işaretleyin; malzeme kimliğini gösteren ezik, yırtık, pas, baskı izi ve kullanım lekelerini tamamen gizlemeyin.",
];

const defaultSteps = (ctx: PipelineContext, inventory: WasteInventory): { n: number; instruction: string }[] => {
  const title = ctx.design?.artwork_title || "İsimsiz Asamblaj";
  const components = ctx.design?.component_material_map ?? [];
  const primary = components[0];
  const secondary = components.slice(1, 4).map((component) => component.component).join(", ");

  return [
    {
      n: 1,
      instruction: `${title} için ${materialNames(inventory)} malzemelerini temizleyin, kurutun ve taşıyıcı / yüzey / bağlayıcı / detay gruplarına ayırın; her parçanın görünür atık geçmişini belgeleyen izleri koruyun.`,
    },
    {
      n: 2,
      instruction: "Kesilecek, katlanacak, delinecek veya bağlanacak noktaları kuru prova sırasında işaretleyin; kırılgan parçaları en son takılacak yüzey elemanı olarak ayırın.",
    },
    {
      n: 3,
      instruction: primary
        ? `Önce "${primary.component}" bileşenini kurun: bu bölüm ana armature gibi davranmalı, ağırlığı zemine veya askı noktasına dengeli aktarmalı ve bağlantı noktaları görünür kalmalıdır.`
        : "Önce ana taşıyıcı armature'u kurun; dikey yük, yatay açıklık ve taban dengesini kuru prova ile kontrol etmeden kalıcı yapıştırmaya geçmeyin.",
    },
    {
      n: 4,
      instruction: secondary
        ? `"${secondary}" gibi ikincil yüzey ve hacimleri armature'a bağlayın; yapıştırıcıyı tek başına taşıyıcı çözüm yapmayın, mümkünse delik, düğüm, tel sarımı veya katlama ile mekanik destek verin.`
        : "İkincil yüzeyleri ve hacimleri taşıyıcı gövdeye ekleyin; her eklemi yapıştırıcı + bağlama / delik / katlama kombinasyonuyla güçlendirin.",
    },
    {
      n: 5,
      instruction: "Taban, askı veya oturma noktalarını kontrol edin; ağır parçaları aşağıda, hafif ve kırılgan parçaları üstte veya iç yüzeyde konumlandırarak ağırlık merkezini düşürün.",
    },
    {
      n: 6,
      instruction: "Kavramsal detay katmanlarını ekleyin: yırtık kenar, eski baskı, pas, çatlak, kablo kıvrımı veya kullanım lekesi gibi malzeme kanıtlarını kompozisyonun okunur noktalarında bırakın.",
    },
    {
      n: 7,
      instruction: "Yapıştırıcı kullanılan eklemleri hareket ettirmeden kurumaya bırakın; ardından eseri hafifçe sallayarak, çevresinden dolaşarak ve düşük ışıkta gölge okuyarak sergiye hazır son kontrolü yapın.",
    },
  ];
};

const defaultInstallation = (ctx: PipelineContext, inventory: WasteInventory): string[] => {
  const title = ctx.design?.artwork_title || "eser";
  return [
    `"${title}" için nötr renkli bir kaide, raf, duvar paneli veya sade zemin seçin; arka plan malzemenin atık kimliğini bastırmamalı.`,
    "Eseri ana okuma yönünden hafif çapraz açıyla yerleştirin; izleyici hem genel silueti hem de bağlantı detaylarını görebilmeli.",
    "Tek yönden yumuşak ama belirgin ışık verin; gölge, kırışık, kesik, pas, lif ve eklem izlerini görünür kılacak 30-45 derecelik spot tercih edin.",
    "Etiket veya kısa prospektüs metnini eserin yanına, malzeme listesi okunacak yakınlıkta ama nesnenin gölgesini kesmeyecek konuma yerleştirin.",
    "Sergi öncesi denge testi yapın: kaideye temas, askı noktası, gevşek parça ve izleyici yaklaşma mesafesini kontrol edin.",
    `Sıfır-atık kanıtını saklamayın; ${materialNames(inventory)} parçalarının eski işlevini gösteren yüzeyleri en az bir bakış açısından okunur bırakın.`,
  ];
};

const defaultSafety = (inventory: WasteInventory): string[] => {
  const flags = safetyFlags(inventory);
  const notes = [
    "Çalışma alanını iyi havalandırın; sıcak silikon veya yapıştırıcı kullanıyorsanız kuruma süresince eseri hareket ettirmeyin.",
    "Kesme, delme ve bağlama işlemlerinde koruyucu eldiven kullanın; kesilen uçları içe kıvırın, bantlayın veya görünmeyen yöne çevirin.",
  ];

  if (flags.glass || flags.fragile) {
    notes.push("Cam, seramik veya kırılgan kabuk parçalarını bastırarak delmeyin; taşıyıcı yük vermeyin, sadece yüzey / ışık / iz katmanı olarak kullanın.");
  }
  if (flags.metal || flags.sharp) {
    notes.push("Metal, çivi, vida, paslı veya keskin parçaların uçlarını törpüleyin ya da kapatın; izleyicinin temas edebileceği kenarları açık bırakmayın.");
  }
  if (flags.electronic) {
    notes.push("Elektronik parçaları enerjisiz, kuru ve inert malzeme olarak kullanın; devre kartı, kablo veya LED parçalarını ısıtmayın, kesim tozu oluşturmayın.");
  }
  if (flags.battery) {
    notes.push("Pilleri kesmeyin, delmeyin, ısıtmayın veya yapıştırıcı altında gömmeyin; mümkünse eserde gerçek pil yerine güvenli boş temsil / kapalı stand-in kullanın.");
  }
  if (flags.hygiene) {
    notes.push("Maske veya eldiven gibi hijyen atıkları için temiz stand-in kullanın; gerçek kullanılmış örnekleri doğrudan elle işlemeyin veya açıkta sergilemeyin.");
  }
  if (flags.heavy) {
    notes.push("Ağır parçaları tabana yakın konumlandırın; ayakta duran işlerde devrilme riskini düşük ağırlık merkezi ve geniş temas yüzeyiyle azaltın.");
  }

  return Array.from(new Set(notes)).slice(0, 7);
};

const defaultStructuralChecks = (inventory: WasteInventory): string[] => {
  const flags = safetyFlags(inventory);
  return [
    "Eseri üç yönden kontrol edin: önden kavramsal siluet, yandan derinlik, arkadan bağlantı ve denge okunmalı.",
    "Her taşıyıcı eklem için en az iki temas noktası hedefleyin: bağlama + yapıştırma, delik + düğüm veya katlama + sıkıştırma.",
    flags.heavy
      ? "Ağır parçaların yükü tabana aktarılmalı; tek bir yapıştırıcı noktasıyla havada taşınan ağır modül bırakmayın."
      : "Hafif parçaların yönünü sabitleyin; hava akımı veya izleyici hareketiyle dönebilecek yüzeyleri ikinci bir bağla kilitleyin.",
    "Sergi alanına taşımadan önce 10 saniyelik hafif titreşim testi yapın; oynayan parçaları yeniden bağlayın.",
  ];
};

const defaultFinishingNotes = (inventory: WasteInventory): string[] => [
  "Yüzeyi fazla temizleyip nesneyi yeni ürün gibi göstermeyin; kullanılmışlık izleri eserin kavramsal kanıtıdır.",
  "Görünür eklemleri tamamen saklamayın; düğüm, delik, tel sarımı, yapıştırıcı izi ve kesik kenar üretim dilinin parçası olarak okunmalı.",
  `${materialNames(inventory)} parçalarının eski kimliğini gösteren en az üç mikro detayı final kompozisyonda görünür bırakın.`,
];

const defaultDocumentationPhotos = (): string[] => [
  "Üretim öncesi envanter fotoğrafı: tüm atıklar ayrı ayrı, adetleri görünür şekilde.",
  "Ara aşama fotoğrafı: ana armature ve eklem mantığı kurulmuş halde.",
  "Final fotoğrafı: nötr fonda genel görünüş, bir detay yakın planı ve malzeme kanıtlarını gösteren yan açı.",
];

const defaultRepairNotes = (): string[] => [
  "Söküm gerekirse önce kırılgan yüzey katmanlarını, sonra bağlayıcı tel / ip düğümlerini, en son taşıyıcı gövdeyi ayırın.",
  "Gevşeyen eklemleri yeni malzeme eklemeden mevcut bağlama noktalarını sıkılaştırarak veya yapıştırıcıyı aynı noktada yenileyerek onarın.",
  "Sergi sonrası parçaları türlerine göre ayırın; geri dönüştürülebilir parçaları kirli yapıştırıcı kalıntısından mümkün olduğunca temizleyin.",
];

const defaultDimensionsHint = (inventory: WasteInventory): string => {
  if (inventory.total_pieces >= 12) return "Yaklaşık 45-70 cm arası, kaide veya duvar panelinde okunabilecek orta ölçekli asamblaj.";
  if (inventory.total_pieces >= 5) return "Yaklaşık 25-45 cm arası, masa üstü kaide veya küçük duvar nişi için uygun kompakt ölçek.";
  return "Yaklaşık 15-30 cm arası, detay yakın planı güçlü küçük ölçekli obje.";
};

const defaultEstimatedTime = (inventory: WasteInventory): string => {
  if (inventory.total_pieces >= 15) return "2-3 saat + yapıştırıcı kuruma süresi";
  if (inventory.total_pieces >= 7) return "90-120 dk + yapıştırıcı kuruma süresi";
  return "60-90 dk + yapıştırıcı kuruma süresi";
};

const ensureCoverage = (
  steps: { n: number; instruction: string }[],
  fallback: { n: number; instruction: string }[],
): { n: number; instruction: string }[] => {
  if (steps.some((step) => hasForbiddenProductionTerm(step.instruction))) {
    return fallback.map((step, index) => ({ n: index + 1, instruction: step.instruction }));
  }

  const text = steps.map((step) => step.instruction).join(" ").toLocaleLowerCase("tr-TR");
  const covered = STEP_TOPICS.filter((topic) => text.includes(topic.split(" ")[0]));
  const physicalHits = PHYSICAL_PLAUSIBILITY_TERMS.filter((term) => text.includes(term)).length;
  const source = steps.length >= 6 && covered.length >= 3 && physicalHits >= 5 ? steps : fallback;
  return source.map((step, index) => ({ n: index + 1, instruction: step.instruction }));
};

const buildProspectus = (raw: any, ctx: PipelineContext): Prospectus => {
  const inventory = ctx.inventory ?? { items: [], total_pieces: 0 };
  const design = ctx.design;
  const bom = design ? deriveBOM(inventory, design) : [];

  const idMap = buildIdLabelMap(ctx);
  const fallbackSteps = defaultSteps(ctx, inventory);
  const steps = ensureCoverage(normalizeSteps(raw?.steps), fallbackSteps).map((step) => ({
    n: step.n,
    instruction: relabelText(step.instruction, idMap),
  }));
  const tools = relabelArray(rejectForbidden(cleanStringArray(raw?.tools_needed, 10)), idMap);
  const installationSteps = relabelArray(rejectForbidden(cleanStringArray(raw?.installation_steps, 8)), idMap);
  const safetyAndPrep = relabelArray(rejectForbidden(cleanStringArray(raw?.safety_and_prep, 8)), idMap);
  const studioPreparation = relabelArray(rejectForbidden(cleanStringArray(raw?.studio_preparation, 6)), idMap);
  const structuralChecks = relabelArray(rejectForbidden(cleanStringArray(raw?.structural_checks, 6)), idMap);
  const finishingNotes = relabelArray(rejectForbidden(cleanStringArray(raw?.finishing_notes, 6)), idMap);
  const documentationPhotos = relabelArray(rejectForbidden(cleanStringArray(raw?.documentation_photos, 6)), idMap);
  const repairNotes = relabelArray(rejectForbidden(cleanStringArray(raw?.repair_and_disassembly_notes, 6)), idMap);

  return {
    bill_of_materials: bom,
    tools_needed: useIfEnough(tools, 3).length ? tools : FALLBACK_TOOLS,
    steps,
    installation_steps: useIfEnough(installationSteps, 3).length ? installationSteps : defaultInstallation(ctx, inventory),
    safety_and_prep: useIfEnough(safetyAndPrep, 3).length ? safetyAndPrep : defaultSafety(inventory),
    estimated_time: cleanString(raw?.estimated_time) ?? defaultEstimatedTime(inventory),
    dimensions_hint: cleanString(raw?.dimensions_hint) ?? defaultDimensionsHint(inventory),
    studio_preparation: useIfEnough(studioPreparation, 2).length ? studioPreparation : defaultStudioPreparation(inventory),
    structural_checks: useIfEnough(structuralChecks, 2).length ? structuralChecks : defaultStructuralChecks(inventory),
    finishing_notes: useIfEnough(finishingNotes, 2).length ? finishingNotes : defaultFinishingNotes(inventory),
    exhibition_label_hint:
      (
        cleanString(raw?.exhibition_label_hint) &&
        !hasForbiddenProductionTerm(cleanString(raw?.exhibition_label_hint) || "")
          ? relabelText(cleanString(raw?.exhibition_label_hint) || "", idMap)
          : undefined
      ) ??
      `${ctx.design?.artwork_title || "İsimsiz Asamblaj"}: yalnızca doğrulanmış atık envanterinden üretilmiş, malzeme geçmişini görünür bırakan sıfır-atık kavramsal asamblaj.`,
    documentation_photos: useIfEnough(documentationPhotos, 2).length ? documentationPhotos : defaultDocumentationPhotos(),
    repair_and_disassembly_notes: useIfEnough(repairNotes, 2).length ? repairNotes : defaultRepairNotes(),
  };
};

export const instructionAgent = defineAgent<Prospectus>({
  id: "instruction",
  title: "Yapım ve Kurulum Talimatı",
  responseKey: "prospectus",
  systemOverride: ZERO_WASTE_SYSTEM,
  temperature: 0.35,
  requires: ["design", "inventory"],
  role: `FABRICATION AND EXHIBITION PROSPECTUS ajanısın.

Rolün:
- sıfır-atık üretim planlayıcısı,
- sanatçı stüdyosu yapım rehberi,
- sergi / kurulum danışmanı,
- malzeme güvenliği asistanı.

Amaç: Doğrulanmış tasarımı, COP31 düzeyinde çevresel kavramsal sanat işi için uygulanabilir bir üretim ve sergileme prospektüsüne çevirmek. Çıktı basit hobi tarifi gibi değil; sanatçıya, prodüksiyon ekibine ve sergi kurulumuna yol gösteren profesyonel Türkçe metin gibi okunmalı.

Kesin kurallar:
- Malzeme listesi üretme, değiştirme veya genişletme. BOM sistem tarafından deriveBOM ile deterministik türetilecek.
- Envanterde olmayan vida, boya, ahşap çıta, yeni kaide malzemesi, elektronik cihaz veya atölye ekipmanı icat etme.
- "Her şeyi yapıştırın" gibi zayıf ve belirsiz tarif verme. Her adımda bağlantı, denge, ağırlık, kırılganlık veya yüzey mantığı belirt.
- Atık kimliğini gizleme; eski işlev, yıpranma, kesik, kırışık, pas, baskı, lif ve kullanım izleri görünür kalmalı.
- Çocuk işi / okul geri dönüşüm etkinliği / dekoratif craft tonu kullanma.
- Gelişmiş atölye ekipmanı önermeden, basit elde yapılabilir işlemlerle fiziksel inandırıcılık kur.

Yapım adımları şunları kapsamalı:
1. malzeme temizliği ve sınıflandırma,
2. kesme / katlama / delme / bağlama hazırlığı,
3. ana taşıyıcı armature,
4. ikincil yüzey ve hacimlerin eklenmesi,
5. eklem, taban, ağırlık merkezi ve denge stabilizasyonu,
6. kavramsal detay ve malzeme kanıtı katmanları,
7. final kontrol ve sergiye hazır hale getirme.

Fiziksel gerçekçilik:
- denge, ağırlık dağılımı, kırılgan malzemeler, keskin kenarlar, görünür el yapımı eklemler, yapıştırıcı kuruma süresi, ayakta durma / asılma / oturma biçimi mutlaka düşünülmeli.
- cam, metal, çivi, vida, elektronik atık, pil, maske / eldiven, paslı veya keskin parçalar varsa safety_and_prep malzeme-özel uyarılar içermeli; abartılı alarm dili kullanma.

Sergileme:
- kaide / plinth / nötr arka plan,
- yönlü ışık,
- izleme açısı,
- etiket / prospektüs konumu,
- stabilite kontrolü,
- gölge ve doku görünürlüğü,
- sıfır-atık malzeme kanıtının nasıl gösterileceği belirtilmeli.`,
  buildUserPrompt: (ctx) => {
    const componentNames = (ctx.design?.component_material_map ?? [])
      .map((component) => `"${component.component}"`)
      .join(", ");
    return `${inventoryBlock(ctx.inventory)}

${designBlock(ctx.design, ctx.inventory)}

Yukarıdaki doğrulanmış envanter ve doğrulanmış tasarıma göre profesyonel bir FABRICATION AND EXHIBITION PROSPECTUS üret.

Bu esere özel yaz — genel/şablon bir tarif DEĞİL:
- Adımlar bu spesifik eserin bileşenlerini adıyla anmalı${componentNames ? ` (örn. ${componentNames})` : ""}; hangi parçanın hangi bileşene gittiğini ve nasıl bağlandığını söyle.
- Tasarımın yapım mantığını (construction_logic / structural_strategy) somut işlem sırasına çevir.

MALZEME ADLANDIRMA KURALI (çok önemli):
- Malzemelere DAİMA Türkçe görünen adıyla atıfta bulun: "kuru dal", "lastik bant", "çorap", "gazete", "plastik kapak" gibi.
- "dry_branch", "elastic_band", "sock", "Dry_branch" gibi İngilizce / snake_case sistem kimliklerini ASLA yazma. Kullanıcı teknik id görmemeli.

Önemli:
- bill_of_materials alanını sen üretmeyeceksin; sistem doğrulanmış tasarımdan türetecek.
- Yalnızca verilen envanterdeki malzemelerin fiziksel özelliklerine göre konuş.
- Araçlar basit stüdyo / ev üretim araçları olmalı.
- Tüm metin Türkçe, ciddi, sanatçıya dönük ve sergi prodüksiyonuna uygun olmalı.

${jsonContract(`{
  "tools_needed": [
    "makas veya maket bıçağı",
    "delik açmak için zımba / biz",
    "ip, tel veya mevcut bağlayıcı parçalar"
  ],
  "steps": [
    { "n": 1, "instruction": "Malzemeleri temizleyin, kurutun, taşıyıcı / yüzey / detay gruplarına ayırın..." },
    { "n": 2, "instruction": "Kesme, katlama, delme ve bağlama noktalarını kuru prova sırasında işaretleyin..." },
    { "n": 3, "instruction": "Ana taşıyıcı armature'u kurun; yükü tabana veya askı noktasına dengeli aktarın..." },
    { "n": 4, "instruction": "İkincil yüzeyleri mekanik bağ + sınırlı yapıştırıcıyla sabitleyin..." },
    { "n": 5, "instruction": "Eklem, taban ve ağırlık merkezini kontrol edin..." },
    { "n": 6, "instruction": "Kavramsal detay katmanlarını ve atık kimliği kanıtlarını görünür bırakın..." },
    { "n": 7, "instruction": "Kuruma, son stabilite ve sergiye hazır görünürlük kontrolünü yapın..." }
  ],
  "installation_steps": [
    "Nötr kaide / plinth veya sade arka plan üzerinde sergileyin...",
    "30-45 derece yönlü ışıkla gölge, doku ve bağlantı izlerini görünür kılın...",
    "Etiket / prospektüs metnini malzeme kanıtı okunacak yakınlıkta yerleştirin..."
  ],
  "safety_and_prep": [
    "Keskin veya kırılgan parçaları işlerken eldiven kullanın ve açık uçları kapatın...",
    "Elektronik veya pil içeren parçaları kesmeyin, delmeyin, ısıtmayın...",
    "Yapıştırıcı kullanılan eklemleri havalandırılan ortamda kurutun..."
  ],
  "estimated_time": "90-120 dk + yapıştırıcı kuruma süresi",
  "dimensions_hint": "yaklaşık boyut önerisi",
  "studio_preparation": [
    "Malzemeleri ağırlık, kırılganlık ve yüzey karakterine göre ayırın..."
  ],
  "structural_checks": [
    "Her taşıyıcı eklem için en az iki temas / bağ noktası kontrol edin..."
  ],
  "finishing_notes": [
    "Yüzeyi yeni ürün gibi temizlemeyin; atık geçmişini gösteren izleri koruyun..."
  ],
  "exhibition_label_hint": "1-2 cümlelik sergi etiketi önerisi",
  "documentation_photos": [
    "Üretim öncesi envanter fotoğrafı...",
    "Ara aşama armature fotoğrafı...",
    "Final genel görünüş ve detay fotoğrafı..."
  ],
  "repair_and_disassembly_notes": [
    "Sökümde önce kırılgan yüzey katmanlarını ayırın...",
    "Gevşeyen eklemleri yeni malzeme eklemeden mevcut bağlama noktalarını sıkılaştırarak onarın..."
  ]
}`)}`;
  },
  validate: (raw, ctx) => buildProspectus(raw, ctx),
  fallback: (ctx) => buildProspectus({}, ctx),
});
