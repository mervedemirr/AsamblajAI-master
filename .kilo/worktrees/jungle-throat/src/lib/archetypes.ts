import type { DomainId, MasterArchetype, MasterId, ThemeId } from "./types";

export const ARCHETYPES: Record<MasterId, MasterArchetype> = {
  leonardo: {
    id: "leonardo",
    name: "Leonardo da Vinci",
    shortName: "Leonardo",
    period: "Rönesans",
    thesis:
      "Doğayı gözlem, çizim ve mekanik sezgiyle çözen hibrit sanat-bilim zihni.",
    genomePrinciples: [
      "Doğayı model olarak okuma",
      "Biyolojik formdan mekanik davranış çıkarma",
      "Eskizi düşüncenin laboratuvarı yapma",
      "Beden, makine ve çevreyi tek sistemde düşünme",
    ],
    domains: [
      {
        id: "flight",
        label: "Flight",
        tr: "Uçuş",
        researchSeed: "Kuş Uçuşu Kodeksi, ornitopter eskizleri ve kanat anatomisi gözlemleri.",
        conceptAngles: ["biyomimetik kanat", "öğrenen aerodinamik", "sürü zekası"],
      },
      {
        id: "defense",
        label: "Defense",
        tr: "Savunma",
        researchSeed: "Zırhlı araç, kuşatma makineleri ve savaş mühendisliği çizimleri.",
        conceptAngles: ["etik ikilem", "otonom savunma", "koruma ile şiddet arasındaki gerilim"],
      },
      {
        id: "city",
        label: "City",
        tr: "Şehir",
        researchSeed: "İdeal şehir, kanal sistemleri, hijyen ve dolaşım kurguları.",
        conceptAngles: ["kent bedeni", "sensörlü dolaşım", "yaşayan altyapı"],
      },
      {
        id: "anatomy",
        label: "Anatomy",
        tr: "Anatomi",
        researchSeed: "Anatomik kesitler, kas hareketleri ve bedenin mekanik çözümlemeleri.",
        conceptAngles: ["bedenin haritalanması", "veriye dönüşen organ", "ölçülen yaşam"],
      },
      {
        id: "water",
        label: "Water",
        tr: "Su",
        researchSeed: "Su girdapları, hidrolik makineler, kanal ve akış çizimleri.",
        conceptAngles: ["akış zekası", "sıvı hafıza", "adaptif altyapı"],
      },
    ],
    archive: {
      historical_context:
        "Leonardo için araştırma çekirdeği defter, eskiz, gözlem ve mekanik varsayım ilişkisidir; kavramsal sanat fikri bitmiş nesneden çok düşüncenin izini sergiler.",
      visual_references: [
        "sepya defter sayfası",
        "anatomik çizim katmanları",
        "mekanik plan ve ölçü çizgileri",
        "Rönesans notasyonu",
      ],
      conceptual_art_directions: [
        "Eskizin bitmemişliğini AI çağında öğrenen sisteme dönüştür.",
        "Doğa gözlemini veri gözlemine taşı; biyomimikriyi algoritmik adaptasyonla çarpıştır.",
        "İcat formunu değil, icadı doğuran soru biçimini sergile.",
      ],
      theme_lenses: {
        love: "Aşk, Leonardo'da bedenler ve makineler arasında çekim, temas ve bağ kurma hareketi olarak okunur.",
        homeland: "Vatan, doğa, kent ve bedenin ortak yaşama zemini olarak; sınırdan çok ekosistem olarak ele alınır.",
        death: "Ölüm, bedenin çözülmesi ve gözlemin kalıcılığı üzerinden defterden veriye geçen hafıza problemidir.",
      },
    },
  },
  "mimar-sinan": {
    id: "mimar-sinan",
    name: "Mimar Sinan",
    shortName: "Sinan",
    period: "Osmanlı Klasik Çağı",
    thesis:
      "Mekanı geometri, yük, ışık, akustik ve ritüel deneyim üzerinden kuran sistem mimarı.",
    genomePrinciples: [
      "Kubbeyi taşıyıcı ve kozmik merkez olarak kurma",
      "Işığı yapısal bir malzeme gibi kullanma",
      "Yük dağılımını görünmez dengeye çevirme",
      "Mekan, beden ve cemaat hareketini birlikte tasarlama",
    ],
    domains: [
      {
        id: "city",
        label: "City",
        tr: "Şehir",
        researchSeed: "Süleymaniye ve külliye mantığı: ibadet, eğitim, bakım ve kent topografyasının bütünleşmesi.",
        conceptAngles: ["külliye ağı", "kamusal ritim", "kentsel bellek"],
      },
      {
        id: "anatomy",
        label: "Anatomy",
        tr: "Anatomi",
        researchSeed: "Yapının taşıyıcı iskeleti, kubbe-kemer-payanda ilişkisi ve insan ölçeği.",
        conceptAngles: ["mimari iskelet", "taşın nefesi", "beden ölçeğinde geometri"],
      },
      {
        id: "water",
        label: "Water",
        tr: "Su",
        researchSeed: "Kırkçeşme su yolları, kemerler ve altyapının görünür/görünmez mimarisi.",
        conceptAngles: ["su hafızası", "altyapı estetiği", "akışın mimarisi"],
      },
      {
        id: "defense",
        label: "Defense",
        tr: "Savunma",
        researchSeed: "Mekanın dayanıklılığı, yangın, deprem, kalabalık ve zaman karşısında strüktürel direnç.",
        conceptAngles: ["taşıyıcı direnç", "koruyan kubbe", "afet sonrası hafıza"],
      },
      {
        id: "flight",
        label: "Flight",
        tr: "Yükseliş",
        researchSeed: "Minare, kubbe ve ışığın düşey eksende kurduğu yükselme duygusu.",
        conceptAngles: ["düşey ritim", "ışığın yükselişi", "akustik uçuş"],
      },
    ],
    archive: {
      historical_context:
        "Mimar Sinan için araştırma çekirdeği tek yapı değil; geometri, mühendislik, kent ve ritüelin aynı sistemde çözülmesidir.",
      visual_references: [
        "kubbe kesiti",
        "kemer ve payanda diyagramı",
        "taş dokusu",
        "ışık huzmesi",
        "külliye planı",
      ],
      conceptual_art_directions: [
        "Yapıyı bina olarak değil, yük ve ışık davranışını düzenleyen bir algoritma olarak ele al.",
        "Kubbeyi AI çağında kamusal hafızayı toplayan duyarlı bir yüzeye dönüştür.",
        "Altyapı, akustik ve kalabalık hareketini görünür kılan sergilenebilir bir mekan nesnesi üret.",
      ],
      theme_lenses: {
        love: "Aşk, Sinan'da taş, ışık ve insan topluluğunu aynı merkezde buluşturan çekim kuvvetidir.",
        homeland: "Vatan, Sinan'da topografya, su, ibadet, eğitim ve kamusal bakımın kurduğu ortak mekandır.",
        death: "Ölüm, Sinan'da fanilik karşısında taşın, sesin ve ışığın kalıcılık iddiası olarak belirir.",
      },
    },
  },
  "matrakci-nasuh": {
    id: "matrakci-nasuh",
    name: "Matrakçı Nasuh",
    shortName: "Nasuh",
    period: "16. yüzyıl Osmanlı",
    thesis:
      "Harita, minyatür, sefer anlatısı ve çoklu bakışı tek yüzeyde birleştiren topografik anlatıcı.",
    genomePrinciples: [
      "Perspektifsiz ama bilgi yoğun temsil kurma",
      "Yolu, kenti ve olayı aynı anlatı yüzeyinde birleştirme",
      "Haritayı ölçüm kadar hafıza ve iktidar kaydı olarak kullanma",
      "Çoklu zaman ve mekanı tek kompozisyonda sıkıştırma",
    ],
    domains: [
      {
        id: "city",
        label: "City",
        tr: "Şehir",
        researchSeed: "Beyan-ı Menazil'deki şehir tasvirleri, sefer güzergahı ve topografik bellek.",
        conceptAngles: ["perspektifsiz kent", "rotaya bağlı hafıza", "çoklu bakış"],
      },
      {
        id: "defense",
        label: "Defense",
        tr: "Sefer",
        researchSeed: "Sefer güzergahları, menzil kayıtları ve askeri lojistiğin görsel anlatımı.",
        conceptAngles: ["lojistik harita", "hareket eden sınır", "stratejik bellek"],
      },
      {
        id: "water",
        label: "Water",
        tr: "Su Yolu",
        researchSeed: "Nehir, köprü, liman ve geçitlerin minyatür harita içindeki yönlendirici rolü.",
        conceptAngles: ["akış rotası", "geçit hafızası", "haritada su izi"],
      },
      {
        id: "flight",
        label: "Flight",
        tr: "Bakış",
        researchSeed: "Kuşbakışı olmayan ama yukarıdan okunan, çok odaklı minyatür yüzey.",
        conceptAngles: ["drone bakışının eleştirisi", "perspektifsiz gözetim", "çoğul görüş"],
      },
      {
        id: "anatomy",
        label: "Anatomy",
        tr: "Gövde",
        researchSeed: "Şehrin organları: kapı, yol, meydan, su, sur ve yapı adalarının harita bedeni.",
        conceptAngles: ["kent anatomisi", "rotanın sinir sistemi", "harita gövdesi"],
      },
    ],
    archive: {
      historical_context:
        "Matrakçı Nasuh için araştırma çekirdeği haritanın sadece coğrafi ölçüm değil; yolculuk, iktidar, hafıza ve anlatı yüzeyi olmasıdır.",
      visual_references: [
        "zengin renkli Osmanlı minyatür kentsel panoraması",
        "çakışan bakış açılarından görülen derin mekansal katmanlar",
        "kalabalık şehir silueti ve mimari yoğunluk",
        "rota ve güzergah ağının üç boyutlu bellek haritası",
        "çoklu ölçek ve perspektifsiz derinlik illüzyonu",
      ],
      conceptual_art_directions: [
        "AI çağında haritayı kesin konum değil, bellek ve yorum üreten bir arayüz olarak kurgula.",
        "Uydu/drone bakışını Matrakçı'nın çoğul ve perspektifsiz temsil diliyle eleştir.",
        "Rota, sınır ve şehir verilerini minyatür mantığında katmanlı bir anlatı nesnesine dönüştür.",
      ],
      theme_lenses: {
        love: "Aşk, Nasuh'ta uzak yerleri rota, iz ve hatırlama üzerinden birbirine bağlayan harita arzusudur.",
        homeland: "Vatan, Nasuh'ta sınır çizgisinden çok menzil, şehir, yol ve kolektif hafıza ağıdır.",
        death: "Ölüm, Nasuh'ta kaybolan şehirlerin ve geçici seferlerin haritada kalıcı iz bırakma çabasıdır.",
      },
    },
  },
};

/**
 * İNGİLİZCE GÖRSEL SÖZLÜĞÜ (fallback için)
 * ----------------------------------------
 * Fallback prompt'ları LLM olmadan da DAİMA İngilizce ve usta/alan-duyarlı
 * üretebilmek için. Türkçe `conceptAngles`/`researchSeed` görsel prompta
 * ASLA gömülmemeli; bunun yerine bu İngilizce karşılıklar kullanılır.
 */
export const MASTER_EN_SIGNATURE: Record<MasterId, string> = {
  leonardo:
    "Leonardo da Vinci's observational sketch logic — anatomical line studies dissolving into mechanism, sepia notebook geometry",
  "mimar-sinan":
    "Mimar Sinan's structural geometry — load, dome and shafts of light treated as architectural material",
  "matrakci-nasuh":
    "Matrakçı Nasuh's multi-focal spatial intelligence — richly inhabited urban panoramas seen from overlapping vantage points, dense city skylines, layered architectural topography and living route-memory rendered as a deep inhabited landscape",
};

export const DOMAIN_EN_MOTIF: Record<DomainId, string> = {
  flight: "aerial flight and the elevated, map-like gaze",
  defense: "defense, fortification and the ethics of protection",
  city: "the living city and its circulation",
  anatomy: "the mapped human body",
  water: "water flow, currents and hydraulic systems",
};

/** Usta × alan için tek cümlelik İngilizce özne ifadesi (fallback prompt çekirdeği). */
export const getEnSubject = (master: MasterId, domain: DomainId): string =>
  `${DOMAIN_EN_MOTIF[domain]} reimagined through ${MASTER_EN_SIGNATURE[master]}`;

export const getArchetype = (id: MasterId) => ARCHETYPES[id];

export const getDomainMeta = (master: MasterId, domain: DomainId) =>
  ARCHETYPES[master].domains.find((item) => item.id === domain) ?? ARCHETYPES[master].domains[0];

export const getThemeLens = (master: MasterId, theme: ThemeId) =>
  ARCHETYPES[master].archive.theme_lenses[theme];
