/**
 * ÜRÜN STİLİ KATALOĞU (Zero-Waste Atelier — COP31) — SOMUT SÜRÜM
 * ---------------------------------------------------------------
 * ÖNEMLİ AYRIM (eski sürümdeki temel hata buydu):
 *
 *   form_logic            → İNSAN / TASARIM AJANI için. Burada soyut, kavramsal,
 *                           "usta gibi düşün" dili SERBEST. FLUX bunu görmez.
 *
 *   flux_style_descriptor → FLUX için. KISA, SOMUT, GÖRSEL bir "stil çeşnisi"
 *                           cümlesidir. Soyut kavram (entropy, research apparatus,
 *                           anatomy of movement...) YASAK. Sadece kameranın
 *                           görebileceği şeyler: gerçek malzeme, tanınır parça,
 *                           bağlantı tipi, yüzey, ışık.
 *
 * KURAL 1: flux_style_descriptor TEK BAŞINA prompt DEĞİLDİR. Prompt'u
 *          buildFluxPrompt() birleştirir ve MALZEMELERİ EN BAŞA koyar.
 * KURAL 2: negativePromptTerms en fazla 2-4 GERÇEKTEN yıkıcı terim. FLUX'ta
 *          uzun negatif liste o nesneyi ÇAĞIRIR (no bird -> kuş gelir).
 * KURAL 3: flux_style_descriptor ~25 kelimeyi geçmesin. Malzeme baskın kalsın.
 */

import { ProductStyle } from './types';

export const STYLE_CATALOG: ProductStyle[] = [
  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'freeform',
    label_tr: 'Serbest Asamblaj · Malzeme Zekası',
    description:
      'Belirli bir usta referansı olmadan, atık malzemelerin kendi fiziksel mantığıyla (ağırlık, kırık, aşınma, bağlantı) kurulan ciddi elde-yapım asamblaj.',
    example_form: 'tel ve bantla bağlanmış, dengede duran küçük açık strüktür heykeli',
    form_logic:
      'Malzemenin kendi yapısal mantığını oku. Her parçanın eski işlevini kapat, yeni taşıyıcı görevini ver. Tasarım ajanı somut talimat üretsin: hangi parça gövde, hangi parça bağlantı, hangi yöntemle (tel, bant, sürtünme, sıkıştırma) tutulacak. Dekoratif geri dönüşüm objesi, oyuncak veya rastgele yığın olmasın; elde tutulabilir, gerçek ölçekli bir nesne olsun.',
    // SOMUT stil çeşnisi (kısa):
    flux_style_descriptor:
      'a raw conceptual zero-waste assemblage sculpture, honest placement, exposed connections, no specific artist style influence',
    aliases: ['neutral', 'raw', 'material-intelligence'],
    positivePrinciples: [
      'material honesty',
      'visible joints and load paths',
      'real buildable hand-made object',
    ],
    avoidLiteralism: ['decorative craft object', 'toy', 'random pile'],
    negativePromptTerms: ['cartoon', 'digital render', '3d render'],
    constructionBias: ['friction-fit contact', 'wire tie closure', 'tape binding', 'gravity stacking'],
    conceptualFocus: ['gerçekten yapılabilir nesne', 'malzeme dürüstlüğü'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'davinci',
    label_tr: 'Leonardo da Vinci · Mekanik Düzenek',
    description:
      'Leonardo mantığını "kuş/kanat süsü" olarak değil; gerçek bir atölye düzeneği gibi — kaburga çubuklar, mafsallar, gergin teller, karşı ağırlık — somut bir mekanizma olarak kurar.',
    example_form: 'kartondan kaburga çubukları, kapaklardan mafsallar ve gergin tellerden oluşan elde yapılmış mekanik düzenek',
    form_logic:
      'Tasarım ajanı bunu gerçek, dokunulabilir bir mekanizma gibi kurgulasın: kartondan paralel kaburga çubuklar, şişe kapaklarından dönen eklem noktaları, telden gerilim hatları, küçük bir karşı ağırlık. Tanınır bir "düzenek" silüeti olsun — soyut "araştırma aparatı" değil. Kuş, hayvan, kanat süsü ASLA çizilmesin; sadece çubuk-mafsal-tel mekaniği.',
    flux_style_descriptor:
      "a biomimetic mechanical sculpture inspired by Leonardo da Vinci's engineering drawing logic, wing-like ribbed structure, anatomical skeletal framework, organic-machine fusion, functional handcrafted joints",
    aliases: ['leonardo', 'da-vinci', 'mechanism'],
    masterId: 'leonardo',
    positivePrinciples: ['visible pivot joints', 'taut wire tension lines', 'rib-bar frame', 'counterweight balance'],
    avoidLiteralism: ['bird shape', 'animal shape', 'decorative wing'],
    negativePromptTerms: ['bird', 'animal', 'wings'],
    constructionBias: ['cap pivot joints', 'rib-bar frame', 'wire tension lines', 'counterweight'],
    conceptualFocus: ['gerçek mekanizma hissi', 'mafsal ve gerilimin görünür olması'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'sinan',
    label_tr: 'Mimar Sinan · Yük ve Işık Dengesi',
    description:
      'Sinan mantığını cami maketi olarak değil; kemerler, sütunlar ve bir kubbe çatıyla yükselen küçük bir mimari yapı asamblajı olarak kurar.',
    example_form: 'karton kemerler, sütunlar ve plastikten ışık geçiren bir kubbeyle yükselen küçük mimari yapı',
    form_logic:
      'Kemer ve kubbeyi taşıyıcı eleman olarak kullan. Tasarım ajanı somut yapı versin: kartondan kemer dizileri, sütun ayakları, üstte tek bir kubbe/çatı; aralardan ışık sızdıran yarı saydam plastik pencere boşlukları. Yük yolları okunsun. Plastik maket ya da ticari ürün değil; dürüst elde-yapım mimari yapı.',
    flux_style_descriptor:
      "a structural assembly inspired by Mimar Sinan's architectural logic, domed geometry, self-supporting arches, balanced columns, structural symmetry, honest exposed joints",
    aliases: ['mimar-sinan', 'structural-balance', 'load-bearing'],
    masterId: 'mimar-sinan',
    positivePrinciples: ['readable arches and columns', 'one clear dome', 'light through translucent gaps', 'visible load path'],
    avoidLiteralism: ['plastic toy mosque', 'commercial model', 'tourist souvenir'],
    negativePromptTerms: ['plastic toy', 'commercial product', 'illustration'],
    constructionBias: ['arch bracing', 'column stacking', 'void light gaps', 'compressive stacking'],
    conceptualFocus: ['yük dağılımı', 'boşluktan sızan ışık', 'fiziksel denge'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'nasuh',
    label_tr: 'Matrakçı Nasuh · Katmanlı Arazi Modeli',
    description:
      'Nasuh mantığını düz minyatür olarak değil; farklı yüksekliklerde dizilmiş karton katmanlardan oluşan, üç boyutlu bir kabartma arazi/şehir modeli olarak kurar.',
    example_form: 'farklı yüksekliklerde dizilmiş karton katmanlar, telden yollar ve şeffaf plastikten nehirlerle kabartma arazi modeli',
    form_logic:
      'Tasarım ajanı gerçek bir kabartma (relief) model kursun: kartonu farklı yüksekliklerde üst üste basamaklayarak arazi katmanları yap; bükülmüş telleri yol/sınır çizgileri olarak yapıştır; yarı saydam plastiği nehir/göl olarak yerleştir; cam-metal parçaları işaret düğümleri olarak kullan. Tanınır bir "3B harita modeli" olsun — düz minyatür resim değil.',
    flux_style_descriptor:
      "a miniature topography assemblage inspired by Matrakci Nasuh's map art, layered landscape representation, bird's-eye conceptual map structure, intricate routing traces",
    aliases: ['matrakci-nasuh', 'relief-map', 'terrain-model'],
    masterId: 'matrakci-nasuh',
    positivePrinciples: ['stepped cardboard elevation layers', 'wire roads and borders', 'translucent plastic water', 'marker nodes'],
    avoidLiteralism: ['flat painting', 'flat map poster', 'toy city'],
    negativePromptTerms: ['flat painting', 'map poster', 'illustration'],
    constructionBias: ['stepped layer stacking', 'wire route tracing', 'plastic overlay', 'marker node placement'],
    conceptualFocus: ['katmanlı arazi belleği', 'rota izleri', 'çok katmanlı topografya'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'hamdi',
    label_tr: 'Osman Hamdi Bey · Kazı Vitrini',
    description:
      'Hamdi mantığını oryantalist tablo olarak değil; sığ bir kutu/tepsi içinde yarı gömülü parçalar, iğneyle tutturulmuş buluntular ve etiketlerle bir kazı-vitrini olarak kurar.',
    example_form: 'sığ karton kutu içinde yarı gömülü atık parçalar, iğnelerle tutturulmuş buluntular ve kağıt etiketler',
    form_logic:
      'Tasarım ajanı gerçek bir kazı sergisi düzeneği kursun: sığ bir karton kutu/tepsi taban; içinde farklı derinliklerde yarı gömülü atık parçalar (kumaş, metal, plastik), iğne/tel klipslerle tutturulmuş; küçük kağıt etiket kartları yanlarında. Tanınır bir "kazı/müze tepsisi" olsun — antik heykel ya da tablo sahnesi değil.',
    flux_style_descriptor:
      "an archaeological relic assemblage inspired by Osman Hamdi Bey's historicist art, layered artifact traces, ancient relic look, weathered textures",
    aliases: ['osman-hamdi', 'excavation-tray', 'archive-layer'],
    positivePrinciples: ['half-buried fragments', 'pins and clips holding finds', 'paper tags', 'layered sediment look'],
    avoidLiteralism: ['antique statue', 'orientalist painting', 'fake ruin'],
    negativePromptTerms: ['antique statue', 'painting scene', 'illustration'],
    constructionBias: ['layered burial', 'pin and clip attachment', 'tray base', 'tag indexing'],
    conceptualFocus: ['kültürel kanıt katmanları', 'görünen-gömülü gerilimi', 'zamanın izi'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'mualla',
    label_tr: 'Fikret Mualla · Sıkışık Kent Kümesi',
    description:
      'Mualla mantığını boyalı figür olarak değil; renkli atık parçaların yoğun, hafif eğik, sıkışık bir küme/kule halinde bir araya geldiği gergin bir asamblaj olarak kurar.',
    example_form: 'renkli atık parçaların yoğun, hafif eğik şekilde bir araya geldiği sıkışık küçük kule/küme',
    form_logic:
      'Tasarım ajanı yoğun, kalabalık bir küçük "kent bloğu" hissi kursun: doğal renkli atık parçaları (eski boyalı metal, renkli plastik, baskılı kutu) üst üste, hafif eğik, sıkışık dizilsin; ince tellerle gergin bağlansın; düşecek gibi ama ayakta dursun. Üzerine BOYAMA yapılmaz — renk malzemenin kendi rengidir. Resim/karikatür değil, gergin bir küme heykeli.',
    flux_style_descriptor:
      "an expressive dynamic urban-resonance sculpture inspired by Fikret Mualla's art style, chaotic rhythmic placement, emotional abstract-figurative connections",
    aliases: ['fikret-mualla', 'urban-cluster', 'dense-stack'],
    positivePrinciples: ['dense tilted cluster', 'natural material colors', 'thin wire tension', 'precarious balance'],
    avoidLiteralism: ['painting', 'cartoon figures', 'chaotic pile'],
    negativePromptTerms: ['painting', 'cartoon', 'chaotic pile'],
    constructionBias: ['tight cluster grouping', 'tilted-axis lean', 'wire tension', 'precarious stacking'],
    conceptualFocus: ['kentin sıkışık temposu', 'gerilim ve dengesizlik', 'malzemenin kendi rengi'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'duchamp',
    label_tr: 'Marcel Duchamp · İşlev Bozumu',
    description:
      'Duchamp mantığını pisuvar klişesi olarak değil; tanınır gündelik atık nesnelerin ters/yanlış ölçekte bir altlığa monte edilip işlevinin iptal edildiği bir ready-made asamblaj olarak kurar.',
    example_form: 'tanınır gündelik nesnelerin ters çevrilip yanlış ölçekte bir altlığa monte edildiği düzenek',
    form_logic:
      'Tasarım ajanı tanınır nesneleri bilerek yanlış kullansın: bir nesneyi ters çevir, askıya al, yanlış ölçekte birleştir, eski işlevini görünür biçimde iptal et. Nesneler hâlâ NE OLDUĞU anlaşılsın ama NE İŞE YARADIĞI tutarsız olsun. Endüstriyel braket/tel ile yeni yapısal göreve sok. Şaka prop değil; nesne-işlev okumasını bozan ciddi düzenek.',
    flux_style_descriptor:
      'a conceptual ready-made dadaist assemblage inspired by Marcel Duchamp, altered object context, witty ironical combination of consumer waste',
    aliases: ['ready-made', 'readymade', 'function-dislocation'],
    positivePrinciples: ['recognizable objects displaced', 'inverted / wrong-scale mounting', 'visible brackets', 'use disabled'],
    avoidLiteralism: ['urinal cliché', 'joke prop', 'plain object on pedestal'],
    negativePromptTerms: ['urinal', 'joke prop', 'illustration'],
    constructionBias: ['inverted suspension', 'wrong-scale mounting', 'bracket fixing', 'cut-and-reconnect'],
    conceptualFocus: ['"bu ne işe yarar?" sorusu', 'bağlam kayması', 'tanıma ile işlev arasındaki boşluk'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'kosuth',
    label_tr: 'Joseph Kosuth · Nesne ve Boş Çerçeve',
    description:
      'Kosuth mantığını okunaklı yazı/poster olarak değil; bir atık nesnenin yanına onun boş çerçevesi/gölge izi yerleştirilen, kağıt etiketlerle bir araya getirilen fiziksel bir nesne-tanım düzeneği olarak kurar.',
    example_form: 'bir atık nesne ile onun boş çerçevesinin yan yana monte edildiği, kağıt etiketli pano düzeneği',
    form_logic:
      'Tasarım ajanı nesne ile "yokluğunu" yan yana koysun: gerçek atık nesne + onun boş telden çerçevesi / kağıttan silüet izi, bir karton panoya monte. Aynı nesneyi farklı ölçeklerde tekrarlayabilir. Kağıt etiket/şeritler FİZİKSEL malzeme olarak kullanılır, OKUNAKLI YAZI olarak DEĞİL (FLUX zaten düzgün yazı üretemez). Poster/tipografi değil; üç boyutlu nesne-boşluk düzeneği.',
    flux_style_descriptor:
      'a conceptual text-and-object installation inspired by Joseph Kosuth, printed text fragments integrated with raw objects, minimalist idea-focused composition',
    aliases: ['conceptual-text', 'definition-object', 'object-and-void'],
    positivePrinciples: ['object beside its empty frame', 'paper-cut silhouette / shadow trace', 'blank paper tags', 'repeated pairs'],
    avoidLiteralism: ['readable text', 'typography poster', 'neon sign'],
    negativePromptTerms: ['text', 'typography', 'poster'],
    constructionBias: ['empty frame placement', 'silhouette tracing', 'board mounting', 'tag clipping'],
    conceptualFocus: ['nesne ile tanımı arasındaki boşluk', 'yokluğun varlığı', 'tekrarla sorgulama'],
  },

  /* ──────────────────────────────────────────────────────────────────────── */
  {
    id: 'povera',
    label_tr: 'Arte Povera · Bağlanmış Ham Kütle',
    description:
      'Arte Povera mantığını şık minimalizm olarak değil; iple sıkıca sarılmış, paslı metal ve ezik kartonun ağırlıkla dengelendiği, parlatılmamış ham bir madde kütlesi olarak kurar.',
    example_form: 'kalın iple sıkıca sarılmış, paslı metal ve ezik kartonun ağırlıkla dengelendiği ham kütle',
    form_logic:
      'Tasarım ajanı malzemeyi güzelleştirmesin: ip/halatla sık sık sarılmış sıkıştırılmış demetler, paslı/oksitlenmiş metal, ezik karton, yıpranmış kumaş; ağır bir parça (taş/beton/metal) çapa olarak. Bağlama-sıkıştırma-asma-dengeleme malzemenin kendi direnç biçimidir. Kir, pas, yırtık SAKLANMAZ. Parlak yüzey, lüks minimalizm, temiz kesim YASAK; ham, dürüst, gergin bir kütle.',
    flux_style_descriptor:
      'a raw rustic Arte Povera assemblage, impoverished materials, exposed rough strings, heavy rope and rust, pure minimal material transformation',
    aliases: ['arte-povera', 'poor-materials', 'bound-mass'],
    positivePrinciples: ['tight rope binding', 'rust and wear kept visible', 'compression under gravity', 'no polish, no decoration'],
    avoidLiteralism: ['luxury minimalism', 'polished product', 'shabby chic decor'],
    negativePromptTerms: ['polished', 'luxury', 'clean product'],
    constructionBias: ['rope binding', 'compression bundling', 'suspension', 'heavy-fragment anchoring'],
    conceptualFocus: ['yoksul malzemenin direnci', 'entropi/aşınma içerik olarak', 'parlatmaya ret'],
  },
];

const BY_ID = new Map(STYLE_CATALOG.map((s) => [s.id, s]));

export const allStyles = (): ProductStyle[] => STYLE_CATALOG;
export const getStyle = (id: string): ProductStyle | undefined => BY_ID.get(id);
export const DEFAULT_STYLE: ProductStyle = STYLE_CATALOG[0];
export const randomStyle = (): ProductStyle =>
  STYLE_CATALOG[Math.floor(Math.random() * STYLE_CATALOG.length)];