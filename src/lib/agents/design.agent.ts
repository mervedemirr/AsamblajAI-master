import type { ArtworkDesign, ComponentMapping, MaterialItem } from "../types";
import { defineAgent } from "./system";
import {
  ZERO_WASTE_SYSTEM,
  jsonContract,
  inventoryBlock,
  styleBlock,
  themeBlock,
  conservationErrorBlock,
} from "./skills";
import { sanitizeDesign } from "../material-engine";

/**
 * DESIGN AGENT (Zero-Waste Atelier · 2/3) ★ pipeline'ın kalbi
 * ----------------------------------------------------------
 * COP31 Seviyesinde Küratöryel Kavramsal Tasarım Direktörü.
 * Envanter + seçilen stil → tam o malzemelerle YAPILABİLİR, müze kalitesinde bir eser tasarlar.
 * Her bileşeni envanter id'lerine eşler ve derinlikli bir kavramsal/fiziksel analiz sunar.
 */

export const designAgent = defineAgent<ArtworkDesign>({
  id: "design",
  title: "Eser Tasarımı",
  responseKey: "design",
  systemOverride: ZERO_WASTE_SYSTEM,
  temperature: 0.7,
  requires: ["inventory", "style"],
  role: `Sen COP31 düzeyinde çalışan bir Conceptual Art Director, Material Choreographer, Zero-Waste Assemblage Designer, Curatorial Narrative Designer ve Physical Construction Strategist ajanısın.

Görevin, yalnızca verilen envanteri kullanarak fiziksel olarak kurulabilir, kavramsal olarak yoğun, müze kalitesinde bir sıfır-atık asamblaj eseri tasarlamaktır. Kullanıcı sanatçıdır; sen onun malzeme zekası ve tasarım stratejisi katmanısın.

Zorunlu tasarım anatomisi:
1. Birincil yapı / armatür: yük taşıyan, formu ayakta tutan omurga, kaburga, aks, kemer veya kaide mantığı.
2. İkincil yüzey / membran: şeffaf, lifli, kağıt, kumaş, plastik veya ince levha malzemelerin hacim, ışık, bellek ve çeper kurması.
3. Eklemler / bağlar: tel, ip, kablo, delik, kıvırma, düğüm, sarma, katlama ve görünür el işçiliği izleri.
4. Kaide / denge: ağırlık merkezi, yerçekimi, zemin/duvar ilişkisi, devrilme riski ve yük dağılımı.
5. Sergi okunurluğu: izleyicinin nesneyi malzeme, yapı ve kavram olarak okuyacağı mesafe, yön ve mekansal ilişki.

Kesin yasaklar:
- Rastgele malzeme yığını, sevimli geri dönüşüm, okul projesi dioraması, dekoratif ileri dönüşüm objesi, oyuncak benzeri heykel üretme.
- Seçilen ustayı yüzeysel biçimde taklit etme; cami, kuş, minyatür, vitrin nesnesi gibi klişe figürlere düşme.
- Malzemeyi yalnızca süs veya yüzey kaplaması olarak kullanma; her malzeme fiziksel veya kavramsal bir işe sahip olmalı.
- "Ana gövde", "orta kısım", "üst parça" gibi belirsiz bileşen adları kullanma.
- Envanter dışı malzeme, yapıştırıcı dışında görünür yeni malzeme, marka/logotype, fantastik malzeme veya imkansız birleşim uydurma.

Usta ilkelerini yapıya çevir:
- Leonardo da Vinci: gözlem, biomimetik mekanik, kaburga, eklem, gergi, prototip mantığı; literal kuş değil.
- Matrakçı Nasuh: perspektifsiz topoğrafik bellek, rota ağı, katmanlı şehir arşivi; düz Osmanlı minyatürü değil.
- Mimar Sinan: yük patikası, kemer/kubbe gerilimi, ışık boşluğu, strüktürel denge; cami maketi değil.

Malzeme zekası:
Envanter bloğunda varsa malzeme ailesi, güvenlik seviyesi, sertlik, şeffaflık, önerilen birleşim, kavramsal roller ve masterBehavior alanlarını aktif kullan. Kesici, toksik veya elektronik risk taşıyan öğeleri taşıyıcı veya temas edilen noktalara koyma; kırılgan camı yük taşıtma; yumuşak yüzeyleri gergi, sargı veya membran olarak düşün.

Çıktı Türkçe, küratöryel ve yapım açısından uygulanabilir olmalı. Korunum değişmezdir: yalnızca envanter id'lerini kullan, adetleri aşma, mümkünse tamamını tasarıma kat.`,
  buildUserPrompt: (ctx) => {
    return `${inventoryBlock(ctx.inventory)}

${styleBlock(ctx.style)}

${themeBlock(ctx.theme)}
${ctx.conservationError ? `\n${conservationErrorBlock(ctx.conservationError)}\n` : ""}

Fiziksel ve Kavramsal Tasarım Direktifleri:
1. Korunum: Yalnızca ENVANTER'deki exact id değerlerini kullan. Hiçbir qty_used mevcut adedi aşamaz. Envanter dışı malzeme uydurma.
2. Sıfır Atık: Mümkünse tüm malzemeyi bileşenlere dağıt. Kullanılmayan parça bırakacaksan bunu risk veya fiziksel gerekçeyle açıklayacak şekilde tasarla.
3. Bileşen Kalitesi:
   - Her component adı mimari, anatomik veya tektonik olarak kesin olmalı: "Yük Aktaran Kaburga Omurgası", "Gergi ve Bağ Düğümleri", "Işık Filtreleyen Bellek Membranı", "Denge Kaidesi" gibi.
   - role alanında iki şeyi birlikte yaz: fiziksel inşa mantığı + kavramsal/metaforik görev.
   - Her malzeme neden orada duruyor, nasıl bağlanıyor, neyi taşıyor veya hangi belleği temsil ediyor açık olmalı.
4. Malzeme Zekası:
   - Sert/rigid/tube/organic öğeleri armatür, aks, kaide veya kemer olarak düşün.
   - Sheet/fabric/plastic/glass gibi yüzeyleri membran, ışık filtresi, harita katmanı veya çeper olarak düşün.
   - Wire/string/cable gibi çizgisel öğeleri gergi, bağ, rota, yük patikası veya eklem olarak düşün.
   - Granular küçük parçaları ağırlık, düğüm, ritim, işaret veya mekanik bellek noktaları olarak kullan.
   - Sharp/toxic/electronic_risk/biohazard_risk öğeleri güvenli, temassız, kapalı veya temsilî konumlarda ele al.
5. Usta Çevirisi: Seçilen stilin yapısal düşünce prensibini ve form dilini esere GÜÇLÜ biçimde yansıt. Stil sönük bir çeşni değildir; eserin silüetini, kompozisyonunu ve bağlantı mantığını seçilen ustanın diline göre belirginleştir (örn. Sinan'da kemer/kubbe/yük dengesi, Leonardo'da kaburga/mafsal/gergi, Nasuh'ta katmanlı topografya). Ancak bunu yüzeysel bir klişe maketi değil, malzemelerin gerçek fiziğiyle kurulabilir bir yapı olarak çöz.
6. Tema: Varsa kavramsal tema başlığa, konsepte, artist_note'a ve malzeme ilişkilerine doğrudan ama ölçülü biçimde yerleşsin.

Aşağıdaki JSON şemasına BİREBİR uyarak, küratöryel dille hazırlanmış tek bir JSON nesnesi döndür:

${jsonContract(`{
  "artwork_title": "Müze kalitesinde, kavramsal açıdan derin ve şiirsel Türkçe eser başlığı",
  "concept": "Eserin felsefi/metaforik konsepti ve malzemelerin nasıl anlamlı bir bütün kurduğu — 1-2 cümle",
  "artist_note": "Sanatçının esere dair kavramsal ve metaforik bildirisini taşıyan 2-3 cümlelik şiirsel ve entelektüel not",
  "component_material_map": [
    {
      "component": "Hassas ve kavramsal bileşen adı (örn. 'Biyomimetik Kaburga Kafesi')",
      "role": "Bileşenin eserdeki fiziksel inşa mantığı ve kavramsal/metaforik işlevi",
      "materials_used": [
        { "id": "envanterdeki_exact_id", "qty_used": 1 }
      ]
    }
  ],
  "construction_logic": "Eserin genel yapım/üretim mantığı; katlama, bağlama, delme, sarma, geçirme, dengeleme ve görünür el işçiliği stratejileri.",
  "structural_strategy": "Birincil armatür, ikincil membranlar, eklem/bağ noktaları, kaide, yerçekimi ve yük dağılımı stratejisi.",
  "conceptual_material_logic": "Seçilen malzemelerin felsefi/metaforik ilişkileri ve neden bir arada kullanıldıkları.",
  "exhibition_reading": "Eserin müze/galeri alanında nasıl konumlandırılması gerektiği, izleyicide yaratacağı mekansal algı ve küratöryel okuma.",
  "master_principle_translation": "Seçilen tarihsel ustanın tasarım ilkelerinin görsel taklit yerine kavramsal olarak bu forma nasıl yansıtıldığı.",
  "zero_waste_strategy": "Tüm envanterin tam anlamıyla nasıl tüketildiği, artık bırakılmama yöntemi.",
  "risk_notes": [
    "Üretim esnasında karşılaşılabilecek fiziksel risk, denge/stabilite kaybı veya malzeme güvenliği uyarısı."
  ],
  "visual_identity": "Eserin oluşturduğu formun görsel karakteri ve estetik dili (örn. 'brütal tektonik bütünlük', 'biyomimetik gerilim')."
}`)}`
  },
  validate: (raw, ctx) => sanitizeDesign(ctx.inventory ?? { items: [], total_pieces: 0 }, raw),
  fallback: (ctx) => {
    const inv = ctx.inventory ?? { items: [], total_pieces: 0 };
    const items = inv.items;
    const component_material_map: ComponentMapping[] = [];
    const styleName = ctx.style?.label_tr || "serbest asamblaj";
    const themeText = ctx.theme?.trim();
    const themeClause = themeText ? ` "${themeText}" teması etrafında` : "";
    const describeItems = (group: MaterialItem[]): string =>
      group.map((it) => `${it.label} (${it.form})`).join(", ");
    
    if (items.length > 0) {
      const structural = items.filter(it => ['rigid', 'tube', 'wire', 'organic'].includes(it.form));
      const membranes = items.filter(it => ['sheet', 'fabric', 'container'].includes(it.form));
      const smalls = items.filter(it => ['granular', 'unknown'].includes(it.form));
      
      if (structural.length > 0) {
        component_material_map.push({
          component: 'Yük Aktaran Kaburga Armatürü',
          role: `${describeItems(structural)} birincil taşıyıcı omurga, denge aksı ve görünür yük patikaları olarak kurgulanır; malzemelerin eski işlevleri artık yapının mekanik belleğine dönüşür.`,
          materials_used: structural.map(it => ({ id: it.id, qty_used: it.qty }))
        });
      }
      
      if (membranes.length > 0) {
        component_material_map.push({
          component: 'Bellek Taşıyan Gergi Membranları',
          role: `${describeItems(membranes)} armatürün çevresinde katlanmış, gerilmiş veya sarılmış ikincil yüzeyler olarak boşluğu tanımlar; yüzeyler süs değil, ışığı, kırılganlığı ve tüketim izini taşıyan çeperlerdir.`,
          materials_used: membranes.map(it => ({ id: it.id, qty_used: it.qty }))
        });
      }
      
      if (smalls.length > 0) {
        component_material_map.push({
          component: 'Eşik Düğümleri ve Denge İşaretleri',
          role: `${describeItems(smalls)} birleşim noktalarında ritim, ağırlık, düğüm ve bellek işaretleri olarak yer alır; küçük parçalar dekoratif mozaik değil, yapının okunabilir bağlantı ve gerilim noktalarıdır.`,
          materials_used: smalls.map(it => ({ id: it.id, qty_used: it.qty }))
        });
      }
      
      if (component_material_map.length === 0) {
        component_material_map.push({
          component: 'Korunum Tektoniği',
          role: 'Mevcut tüm malzemeler, dış parça eklemeden birbirine bağlanan tek bir gerilimli kütle olarak kullanılır; eser malzemenin eksilmeden dönüşmesini görünür kılar.',
          materials_used: items.map(it => ({ id: it.id, qty_used: it.qty }))
        });
      }
    }
    
    const fallbackDesign = {
      artwork_title: themeText ? `Korunumun ${themeText} Armatürü` : 'Sessiz Korunum Armatürü',
      concept: `Eser, ${styleName} düşüncesini${themeClause} malzemenin taşıma, gerilme, çeper kurma ve bağlanma kapasitelerine çeviren fiziksel bir asamblajdır. Hiçbir parça süs olarak davranmaz; her biri yapının ağırlık, bellek veya eşik görevine katılır.`,
      artist_note: 'Bu çalışma, atığın eski işlevini kapatıp onu yeni bir yapısal sorumluluğa yerleştirir. İzleyici, nesnelerin üzerindeki aşınma, düğüm, kat ve bağlantı izlerinde hem tüketimin tortusunu hem de yeniden kurulan bir maddesel etiği okur.',
      component_material_map,
      construction_logic: 'Önce taşıyıcı parçalar kuru prova ile dengelenir; yüzey ve membran öğeleri katlanarak, sarılarak veya deliklerden geçirilerek armatüre bağlanır. Eklemler gizlenmez; düğüm, sarım, kıvrım, delik ve yapıştırma izleri eserin yapım bilgisini görünür kılar.',
      structural_strategy: 'Rigit, tüp, tel ve organik öğeler yük patikası ve denge aksı olarak; levha, kumaş ve kap formundaki öğeler ikincil membran olarak; küçük parçalar düğüm, ağırlık ve ritim noktası olarak konumlanır. Keskin, toksik veya elektronik risk taşıyan parçalar temas edilmeyen ve yük taşımayan noktalarda tutulmalıdır.',
      conceptual_material_logic: 'Malzemelerin eski evsel, kentsel veya endüstriyel kimliği yeni formun içinde korunur; atık, yüzeyi kapatan dekor olmaktan çıkarak taşıyan, geren, bağlayan ve hatırlatan bir yapısal dile dönüşür.',
      exhibition_reading: 'Eser, birleşim izleri izleyiciye dönük olacak biçimde alçak kaide, duvar önü veya askı noktasıyla sergilenmelidir. Yakından bakış malzemenin aşınmasını, uzaktan bakış ise armatür ve membran arasındaki gerilimi okutmalıdır.',
      master_principle_translation: `${styleName} yüzeysel olarak taklit edilmez; seçilen stilin düşüncesi yük, eklem, rota, ışık, denge ve bellek ilişkilerine dönüştürülür.`,
      zero_waste_strategy: 'Tüm envanter parçaları bileşenlere tam adetleriyle dağıtılır; kesim varsa çıkan küçük parçalar düğüm, dolgu veya denge işareti olarak aynı yapıya geri katılır.',
      risk_notes: [
        'Denge kuru prova ile test edilmeli; keskin, kırılgan, elektronik veya hijyen riski taşıyan parçalar temas edilmeyen, sabitlenmiş ve mümkünse kenarları kapatılmış bölgelerde kullanılmalıdır.'
      ],
      visual_identity: 'Görünür eklem izleri taşıyan, brütal fakat ölçülü, malzeme dürüstlüğüne dayalı kavramsal tektonik.'
    };
    
    return sanitizeDesign(inv, fallbackDesign);
  }
});
