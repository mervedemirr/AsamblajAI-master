/**
 * SIFIR-ATIK İLHAM / PRESEDAN HAVUZU
 * ----------------------------------------------------------------------------
 * Daha önce gerçekte kurulabilen / kurulmuş türden sıfır-atık kavramsal eserlerin
 * küratöryel bir referans havuzu. Amaç: tasarım ajanını ("design.agent") ve fikir
 * ajanını ("ideas.agent") GERÇEK, yapılabilir eser mantığıyla TOPRAKLAMAK.
 *
 * Bu havuz bir şablon kütüphanesi DEĞİLDİR. Ajanlara "birebir kopyala" demez;
 * sadece "bu malzeme ailesinden şu tür formlar gerçekten kurulabiliyor" bilgisini
 * verir. Böylece çıktı saçma/imkânsız birleşimlerden uzaklaşır, malzemeyle uyumlu
 * ve sergilenebilir kalır.
 *
 * Her kayıt:
 *   - title    : Türkçe eser adı (örnek/temsilî)
 *   - what     : ne olduğu — tek cümle
 *   - formFamily: kaba form ailesi (eşleştirme için)
 *   - materials: tipik kullanılan katalog id'leri (veya genel malzeme aileleri)
 *   - approach : yapısal + kavramsal yaklaşım (TR)
 *   - styleAffinity: ilişkili usta/stil id'leri (varsa)
 */

import type { ProductStyle, WasteInventory } from './types';
import { getEntry } from './waste-catalog';

export type InspirationFormFamily =
  | 'mechanism'
  | 'architecture'
  | 'terrain-map'
  | 'mask-face'
  | 'wing-flight'
  | 'vessel-shell'
  | 'lamp-light'
  | 'totem-figure'
  | 'archive-tray'
  | 'kinetic'
  | 'memory-box'
  | 'armor-shelter';

export interface InspirationEntry {
  id: string;
  title: string;
  what: string;
  formFamily: InspirationFormFamily;
  materials: string[];
  approach: string;
  styleAffinity?: string[];
}

/* ------------------------------------------------------------------------- */

export const INSPIRATION_CATALOG: InspirationEntry[] = [
  {
    id: 'mekanik-kanat-iskeleti',
    title: 'Mekanik Kanadın İskeleti',
    what: 'Kuş değil; kanat hareketini mümkün kılan kaburga-mafsal-gergi mekanizması.',
    formFamily: 'mechanism',
    materials: ['cardboard_box', 'wire', 'pet_bottle', 'plastic_cap', 'string'],
    approach:
      'Kartondan paralel kaburga çubukları, kapaklardan dönen eklem noktaları, telden gerilim hatları; şeffaf plastik ince membran zarları olarak gerilir. Hiç kuş silüeti yok; sadece okunur bir düzenek.',
    styleAffinity: ['davinci'],
  },
  {
    id: 'karsi-agirlikli-denge-kolu',
    title: 'Karşı Ağırlıklı Denge Kolu',
    what: 'Tek bir aks etrafında dengelenen, gergin tellerle ayakta duran masaüstü mekanizma.',
    formFamily: 'mechanism',
    materials: ['wire', 'metal_cap', 'cardboard_box', 'glass_jar', 'washer_rings'],
    approach:
      'Bir aks ve karşı ağırlık (cam kavanoz veya pul demeti) ile yerçekimini görünür kılar; izleyici yapının nasıl ayakta durduğunu okuyabilir.',
    styleAffinity: ['davinci', 'freeform'],
  },
  {
    id: 'katmanli-kabartma-arazi',
    title: 'Katmanlı Kabartma Arazi',
    what: 'Farklı yüksekliklerde basamaklanmış karton katmanlardan üç boyutlu arazi/şehir modeli.',
    formFamily: 'terrain-map',
    materials: ['cardboard_box', 'corrugated_cardboard', 'wire', 'pet_bottle', 'torn_map', 'glass_jar'],
    approach:
      'Karton üst üste basamaklanarak yükselti katmanları kurar; bükülmüş teller yol/sınır, şeffaf plastik nehir, cam parçaları işaret düğümü olur. Düz harita değil, kabartma model.',
    styleAffinity: ['nasuh'],
  },
  {
    id: 'rota-bellegi-panosu',
    title: 'Rota Belleği Panosu',
    what: 'Bilet, harita ve tel güzergâhlarından örülen çok-bakışlı kent arşivi.',
    formFamily: 'terrain-map',
    materials: ['torn_map', 'ticket_stub', 'metro_card', 'wire', 'cardboard_box', 'string'],
    approach:
      'Kentsel kâğıt kalıntıları katmanlı bir zemine tutturulur; teller geçmiş güzergâhları çizer. Bellek ve hareket, perspektifsiz bir topografyaya dönüşür.',
    styleAffinity: ['nasuh', 'hamdi'],
  },
  {
    id: 'kemer-ve-kubbe-denemesi',
    title: 'Kemer ve Işık Kubbesi',
    what: 'Karton kemerler, sütunlar ve yarı saydam bir kubbeyle yükselen küçük yapı.',
    formFamily: 'architecture',
    materials: ['cardboard_box', 'corrugated_cardboard', 'pet_bottle', 'wire', 'glass_jar'],
    approach:
      'Kemer dizileri ve sütun ayakları yük yollarını okutur; üstte şeffaf plastik/kavanoz ışığı süzer. Cami maketi değil; yük ve ışık dengesinin dürüst denemesi.',
    styleAffinity: ['sinan'],
  },
  {
    id: 'gergi-kabuk-kafesi',
    title: 'Gergi Kabuk Kafesi',
    what: 'Tel iskelet üzerine gerilmiş kumaş/plastik membranlardan oluşan ışık geçiren kabuk.',
    formFamily: 'vessel-shell',
    materials: ['wire', 'old_fabric', 'pet_bottle', 'string', 'plastic_cap'],
    approach:
      'Bükülmüş tellerden bir kafes kurulur, üzerine yarı saydam yüzeyler gerilir; içeride boşluk ve gölge yaşar. Süs değil, taşıyıcı çeper mantığı.',
    styleAffinity: ['freeform', 'sinan'],
  },
  {
    id: 'kavanoz-ici-bellek-feneri',
    title: 'Kavanoz İçi Bellek Feneri',
    what: 'Cam kavanozun içine yerleştirilmiş küçük atık parçalarından oluşan ışık/bellek odası.',
    formFamily: 'lamp-light',
    materials: ['glass_jar', 'wire', 'old_fabric', 'dry_branch', 'plastic_cap'],
    approach:
      'Cam, yük taşımayan kırılgan bir bellek odası olur; içine yerleştirilen kuru dal, tel ve kumaş, ışığı kırarak geçmişin izini saklar.',
    styleAffinity: ['freeform', 'hamdi'],
  },
  {
    id: 'kazi-vitrini-tepsisi',
    title: 'Kazı Vitrini Tepsisi',
    what: 'Sığ karton tepsi içinde farklı derinliklerde yarı gömülü, iğnelerle tutturulmuş buluntular.',
    formFamily: 'archive-tray',
    materials: ['cardboard_box', 'old_fabric', 'metal_cap', 'wire', 'button', 'newspaper'],
    approach:
      'Atık parçalar bir tortu katmanı gibi yarı gömülür; tel klipsler ve kâğıt etiketler bir arkeolojik kanıt dizini kurar. Görünen ile gömülü arasındaki gerilim.',
    styleAffinity: ['hamdi'],
  },
  {
    id: 'iple-baglanmis-ham-kutle',
    title: 'İple Bağlanmış Ham Kütle',
    what: 'İple sıkıca sarılmış, paslı metal ve ezik kartonun ağırlıkla dengelendiği parlatılmamış kütle.',
    formFamily: 'totem-figure',
    materials: ['string', 'rusted_sheet_metal', 'cardboard_box', 'old_fabric', 'tire_rubber'],
    approach:
      'Sıkıştırılmış demetler ağır bir parçayla çapalanır; pas, yırtık ve kir saklanmaz. Bağlama-sıkıştırma-asma, malzemenin kendi direnç biçimidir.',
    styleAffinity: ['povera'],
  },
  {
    id: 'islev-bozumu-duzenegi',
    title: 'İşlev Bozumu Düzeneği',
    what: 'Tanınır gündelik nesnelerin ters/yanlış ölçekte monte edilip işlevinin iptal edildiği ready-made.',
    formFamily: 'totem-figure',
    materials: ['plastic_food_tray', 'old_charger', 'metal_cap', 'wire', 'cd_disc'],
    approach:
      'Nesne hâlâ ne olduğu anlaşılır ama ne işe yaradığı tutarsızdır; endüstriyel tel/braketle yeni bir yapısal göreve sokulur. Tanıma ile işlev arasındaki boşluk.',
    styleAffinity: ['duchamp'],
  },
  {
    id: 'yuz-maskesi-asamblaji',
    title: 'Yüz Maskesi Asamblajı',
    what: 'Karton taban üzerine tel, kapak ve kumaşla kurulan, gözenekli bir yüz/maske formu.',
    formFamily: 'mask-face',
    materials: ['cardboard_box', 'plastic_cap', 'wire', 'old_fabric', 'button', 'egg_carton'],
    approach:
      'Yumurta viyolü hacim ve gölge verir; kapaklar göz/ağız ritmi kurar; tel kenar hatlarını çizer. İfade, malzemenin kendi dokusundan doğar; boyama yok.',
    styleAffinity: ['freeform', 'mualla'],
  },
  {
    id: 'ruzgar-kinetik-mobili',
    title: 'Rüzgârla Dönen Kinetik Mobil',
    what: 'İnce tellerden asılan, hava akımıyla dengesini değiştiren hafif parça kümesi.',
    formFamily: 'kinetic',
    materials: ['wire', 'plastic_cap', 'cd_disc', 'aluminum_can', 'string'],
    approach:
      'Hafif parçalar denge kollarına asılır; en küçük hava akımında kompozisyon değişir. Ağırlık dağılımı ve asma noktaları görünür biçimde hesaplanır.',
    styleAffinity: ['davinci', 'freeform'],
  },
  {
    id: 'hafiza-kutusu',
    title: 'Hafıza Kutusu',
    what: 'Bir karton kutunun içine yerleştirilen, kişisel atık kalıntılarından oluşan kapalı sahne.',
    formFamily: 'memory-box',
    materials: ['cardboard_box', 'old_fabric', 'newspaper', 'button', 'glass_vial', 'string'],
    approach:
      'Kutu bir eşik/çerçeve olur; içindeki parçalar bir anının fiziksel tortusu gibi dizilir. Dış yüzey sade, iç sahne yoğun.',
    styleAffinity: ['hamdi', 'freeform'],
  },
  {
    id: 'koruyucu-kabuk-zirhi',
    title: 'Koruyucu Kabuk Zırhı',
    what: 'Katmanlı karton, kumaş yastıklama ve tel kaburgalarla kurulan, koruyan ama kırılgan kabuk.',
    formFamily: 'armor-shelter',
    materials: ['corrugated_cardboard', 'old_fabric', 'wire', 'bubble_wrap', 'plastic_cap'],
    approach:
      'Zırh saldırgan değil; gücü emen, katlayan, yönlendiren bir kabuk. Katmanlı kırılganlık görünür kılınır; sertlik değil dayanıklılık üzerinden okunur.',
    styleAffinity: ['sinan', 'freeform'],
  },
  {
    id: 'dal-ve-tel-omurgasi',
    title: 'Kuru Dal ve Tel Omurgası',
    what: 'Kuru dalın ana taşıyıcı omurga, telin tendon, kumaşın membran olduğu biyomorfik strüktür.',
    formFamily: 'mechanism',
    materials: ['dry_branch', 'wire', 'old_fabric', 'string', 'seed_pods'],
    approach:
      'Doğal ve endüstriyel atık tek bir gerilim sisteminde buluşur; dal yükü taşır, tel bağları kurar, kumaş boşluğu tanımlar. Organik ve mekanik bellek iç içe.',
    styleAffinity: ['davinci', 'freeform'],
  },
  {
    id: 'sise-isik-difuzoru',
    title: 'Şişe Işık Difüzörü Kümesi',
    what: 'Kesilmiş PET şişe membranlarının tel iskelete dizilip ışığı katmanladığı yarı saydam küme.',
    formFamily: 'lamp-light',
    materials: ['pet_bottle', 'wire', 'plastic_cap', 'cd_disc'],
    approach:
      'Şişeler artık sıvı değil ışığı taşır; ince yarı saydam dilimler üst üste gelerek derinlik ve parıltı katmanları kurar. Tüketim kalıntısı, ışık aygıtına dönüşür.',
    styleAffinity: ['freeform', 'davinci'],
  },
  {
    id: 'kentsel-kume-kulesi',
    title: 'Sıkışık Kent Kümesi Kulesi',
    what: 'Doğal renkli atık parçaların yoğun, hafif eğik, gergin bir kule halinde sıkıştığı asamblaj.',
    formFamily: 'totem-figure',
    materials: ['aluminum_can', 'cardboard_box', 'plastic_cap', 'wire', 'tin_can'],
    approach:
      'Renkli atıklar üst üste, sıkışık ve hafif eğik dizilir; ince teller düşmeyi engelleyen gerilimi kurar. Renk, malzemenin kendi rengidir; kentin temposu hissedilir.',
    styleAffinity: ['mualla', 'freeform'],
  },
  {
    id: 'nesne-ve-bos-cerceve',
    title: 'Nesne ve Boş Çerçevesi',
    what: 'Bir atık nesnenin yanına onun boş tel çerçevesi/silüet izinin konduğu nesne-tanım düzeneği.',
    formFamily: 'archive-tray',
    materials: ['wire', 'cardboard_box', 'plastic_cap', 'newspaper', 'string'],
    approach:
      'Gerçek nesne ile "yokluğu" yan yana monte edilir; aynı nesne farklı ölçeklerde tekrar edebilir. Nesne ile tanımı arasındaki boşluk sorgulanır.',
    styleAffinity: ['kosuth'],
  },
  {
    id: 'su-yolu-kesiti',
    title: 'Su Yolu Kesiti',
    what: 'Şeffaf plastik kanallar ve tel akış çizgileriyle kurulan, kirlilik belleği taşıyan hidrolik kesit.',
    formFamily: 'terrain-map',
    materials: ['pet_bottle', 'wire', 'cardboard_box', 'glass_jar', 'plastic_bag'],
    approach:
      'Şişe kanalları akışı, tel çizgiler güzergâhı, lekeli yüzeyler kirlilik izini taşır; akış bir manzara değil, fiziksel bir altyapı denemesi olur.',
    styleAffinity: ['nasuh', 'sinan'],
  },
  {
    id: 'tohum-ve-kabuk-bahcesi',
    title: 'Tohum ve Kabuk Bahçesi',
    what: 'Yumurta viyolü hücrelerine yerleşen organik kabuk/tohum parçalarından çürüme-dönüşüm peyzajı.',
    formFamily: 'vessel-shell',
    materials: ['egg_carton', 'eggshell', 'seed_pods', 'dry_leaves', 'coffee_grounds', 'wire'],
    approach:
      'Hücreli yapı bir mikro-peyzaj kurar; her gözde farklı bir organik kalıntı çürüme yerine dönüşümü temsil eder. Biyolojik zaman fiziksel olarak okunur.',
    styleAffinity: ['freeform'],
  },
];

/* ------------------------------------------------------------------------- */

const FAMILY_BY_STYLE: Record<string, InspirationFormFamily[]> = {
  davinci: ['mechanism', 'kinetic', 'wing-flight'],
  sinan: ['architecture', 'armor-shelter', 'vessel-shell'],
  nasuh: ['terrain-map'],
  hamdi: ['archive-tray', 'memory-box'],
  mualla: ['totem-figure'],
  duchamp: ['totem-figure', 'archive-tray'],
  kosuth: ['archive-tray'],
  povera: ['totem-figure', 'armor-shelter'],
  freeform: ['mechanism', 'vessel-shell', 'lamp-light', 'mask-face'],
};

const inventoryIdSet = (inventory?: WasteInventory): Set<string> =>
  new Set((inventory?.items ?? []).map((it) => it.id));

const inventoryCategorySet = (inventory?: WasteInventory): Set<string> => {
  const cats = new Set<string>();
  for (const it of inventory?.items ?? []) {
    const cat = getEntry(it.id)?.category ?? it.material_family_guess;
    if (cat) cats.add(String(cat));
  }
  return cats;
};

/**
 * Envanter ve seçili stile en uygun ilham presedanlarını puanlayıp seçer.
 * Puan = doğrudan malzeme örtüşmesi (×3) + kategori örtüşmesi (×1) + stil/form
 * yakınlığı (×2) + küçük rastgelelik (tekrarı kırmak için).
 */
export const pickInspirations = (
  inventory?: WasteInventory,
  style?: ProductStyle | null,
  limit = 3,
): InspirationEntry[] => {
  const invIds = inventoryIdSet(inventory);
  const invCats = inventoryCategorySet(inventory);
  const styleId = style?.id;
  const preferredFamilies = styleId ? FAMILY_BY_STYLE[styleId] ?? [] : [];

  const scored = INSPIRATION_CATALOG.map((entry) => {
    let score = 0;
    for (const mat of entry.materials) {
      if (invIds.has(mat)) score += 3;
      else {
        const cat = getEntry(mat)?.category;
        if (cat && invCats.has(cat)) score += 1;
      }
    }
    if (styleId && entry.styleAffinity?.includes(styleId)) score += 2;
    if (preferredFamilies.includes(entry.formFamily)) score += 2;
    score += Math.random() * 0.9;
    return { entry, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, limit))
    .map((s) => s.entry);
};

/** İlham presedanlarını tasarım ajanı promptu için okunur Türkçe bloğa çevirir. */
export const inspirationBlock = (entries: InspirationEntry[]): string => {
  if (!entries.length) return '';
  const lines = entries
    .map((e) => {
      const mats = e.materials
        .map((m) => getEntry(m)?.label.tr ?? m.replace(/_/g, ' '))
        .slice(0, 5)
        .join(', ');
      return `- "${e.title}" — ${e.what} Yaklaşım: ${e.approach} (Bu türde sık kullanılan malzemeler: ${mats}.)`;
    })
    .join('\n');

  return `## İLHAM / PRESEDAN HAVUZU (yalnızca düşünsel referans)
Aşağıdaki sıfır-atık eserler, benzer malzemelerle GERÇEKTE kurulabilen örneklerdir. Bunları bir şablon gibi BİREBİR KOPYALAMA; kullanıcının envanterini, malzeme korunumunu ve seçilen stili koru. Sadece form mantığı, bağlantı stratejisi ve kavramsal çerçeve için ilham al — saçma veya fiziksel olarak imkânsız birleşimlerden kaçınmana yardımcı olsun.
${lines}`;
};
