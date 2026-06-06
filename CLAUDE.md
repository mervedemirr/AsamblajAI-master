# 0 Atık Kavramsal Sanat Üretim Sistemi — Yeni Proje Planı

## 1. Projenin Yeni Ana Fikri

Bu proje artık yalnızca yapay zekâ ile görsel üreten bir model değildir. Proje, sanatçının elindeki veya evindeki atık malzemelerden fiziksel olarak üretilebilir kavramsal sanat eseri tasarlamasına yardımcı olan bir üretim yöntemidir.

Sistem; kullanıcının sahip olduğu atık malzemeleri analiz eder, bu malzemelerle üretilebilecek kavramsal bir eserin görselini oluşturur, kullanılan malzemeleri adetleriyle listeler, yapım talimatı üretir ve eserin kavramsal açıklamasını verir.

Ana vurgu:

> Atık, işlevini kaybetmiş bir nesne olarak bir tür ölüm hâlidir. Sanatçı bu ölümü yeni bir forma dönüştürerek yeniden doğuşa taşır. Bu nedenle proje, ölüm temasını doğrudan karanlık efektlerle değil; malzemenin eski yaşamından yeni sanat nesnesine dönüşümü üzerinden işler.

## 2. Hoca Geri Bildiriminden Çıkan Temel Dönüşüm

Önceki yaklaşımda sistem daha çok bir model veya görsel üretim aracı gibi görünüyordu. Ancak hocanın vurguladığı eksik şuydu:

* Ortada sanatçının işine yarayan üretilebilir bir eser yoktu.
* Çıktı yalnızca görseldi; eserin fiziksel karşılığı, malzeme bilgisi ve yapım yöntemi eksikti.
* Kavramsal sanat bağlamında eser; fotoğraf, bilgi, prospektüs, malzeme listesi ve kavramsal açıklama ile birlikte sunulmalıydı.

Yeni yaklaşımda proje şuna dönüşür:

> Sanatçı, yapay zekâyı bir araç olarak kullanır. Yapay zekâ sanatçının yerine sanat yapmaz; sanatçının elindeki atık malzemelerden üretilebilir bir kavramsal eser tasarlamasına yardımcı olur.

## 3. Projenin Sanatsal Konumu

Proje, kavramsal sanatın yeni bir boyutunu hedefler:

* Eser sadece görüntü değildir.
* Eser sadece fikir değildir.
* Eser sadece geri dönüşüm nesnesi değildir.
* Eser, atık malzemenin geçmiş yaşamını, dönüşüm potansiyelini ve sanatçının kavramsal niyetini birleştiren üretilebilir bir tasarımdır.

Kavramsal sanat bağlamında sistemin ürettiği her çıktı şu bileşenlerden oluşur:

1. Eser görseli
2. Malzeme listesi
3. Kullanılan atıkların adetleri
4. Eksik malzeme uyarısı
5. Yapım talimatı
6. Kavramsal açıklama
7. Prospektüs / sergi metni
8. 0 atık dönüşüm raporu

## 4. Ana Kullanıcı Senaryosu

### Senaryo A — Kullanıcı Kendi Atıklarını Girer

Kullanıcı sisteme şu tür girdiler verir:

* 4 plastik şişe
* 2 karton kutu
* 8 gazete sayfası
* 3 metal içecek kutusu
* 1 eski kumaş parçası
* 1 kırık askı

Sistem şunları üretir:

* Bu malzemelerle yapılabilecek fiziksel sanat eseri önerisi
* Görsel promptu
* Flux / görsel LLM için malzeme kontrollü üretim promptu
* Kullanılan malzemelerin adetli listesi
* Kullanılmayan malzeme varsa gerekçesi
* Eksik malzeme varsa alternatif önerisi
* Yapım talimatı
* Kavramsal sanat açıklaması
* Sergi etiketi / prospektüs metni

### Senaryo B — Kullanıcı Malzeme Seçerek Üretim Yapar

Kullanıcı hızlı seçim butonlarından malzemeleri seçer:

* Plastik şişe
* Karton
* Gazete
* Metal kutu
* Eski kumaş
* Tel
* Kapak
* Ahşap parça
* Cam kavanoz
* Eski kablo
* Yumurta kolisi
* Strafor
* Lastik
* Eski oyuncak parçası

Her malzeme için adet bilgisi girilebilir.

### Senaryo C — Kullanıcı Hiç Girdi Vermez, “Örnek Üret”e Basar

Sistem kendi gömülü atık veri setinden rastgele ama anlamlı bir kombinasyon seçer.

Örneğin:

* 3 plastik şişe
* 12 şişe kapağı
* 2 karton kutu
* 1 eski telefon kablosu
* 5 gazete sayfası

Ardından bu malzemelerle bir ürün/eser üretir ve mutlaka hangi malzemeleri kullandığını adetleriyle yazar.

## 5. Arayüz Akışı

### 5.1 Giriş Alanı

Kullanıcı iki farklı şekilde giriş yapabilir:

1. Serbest metin girişi
2. Hızlı malzeme seçim butonları

Serbest metin örneği:

> Evimde 5 plastik şişe, 2 karton kutu, biraz gazete, eski bir siyah tişört ve 4 metal içecek kutusu var. Bunlarla ölüm temasını taşıyan ama yeniden doğuş hissi veren bir eser yapmak istiyorum.

### 5.2 Hızlı Malzeme Seçim Alanı

Buton örnekleri:

* Plastik şişe
* Cam kavanoz
* Metal kutu
* Gazete
* Karton
* Eski kumaş
* Şişe kapağı
* Tel
* Kablo
* Ahşap parça
* Eski oyuncak
* Yumurta kolisi
* Kırık sandalye parçası
* Eski ampul
* Pet kapak
* Kullanılmayan CD
* Ambalaj plastiği

Her buton seçildiğinde küçük adet kutusu açılır.

### 5.3 Ürün / Eser Tarzı Seçimi

Kullanıcı ürün formunu seçebilir:

* Kuş kanadı formu
* Mask / yüz formu
* Sandalye formu
* Lamba formu
* Heykel formu
* Tören nesnesi
* Mekanik kanat
* Anı objesi
* Harita / topografya formu
* Organik kabuk formu
* Sessiz makine formu
* Çürüme ve yeniden doğuş formu
* Koruyucu zırh formu
* Hafıza kutusu
* Rüzgârla hareket eden kinetik obje

### 5.4 Stil / Referans Seçimi

Da Vinci ana tema değildir. Ekstra bir stil / düşünme biçimi olarak seçilebilir.

Stil seçenekleri:

* Leonardo da Vinci — gözlemsel eskiz, mekanik kanat, anatomi ve mühendislik mantığı
* Mimar Sinan — taşıyıcı yapı, kubbe, denge, ışık ve mimari geometri
* Matrakçı Nasuh — harita gibi çoklu bakış, rota hafızası, minyatür topografya
* Osman Hamdi Bey — arkeolojik hafıza, nesne ve bakış ilişkisi
* Fikret Mualla — dışavurumcu kent ve figür duygusu
* Marcel Duchamp — ready-made ve nesnenin bağlam değişimi
* Joseph Kosuth — kavram, metin ve nesne ilişkisi
* Arte Povera — yoksul malzeme, yalınlık ve fiziksel dönüşüm

Not:

Stil seçimi görseli tamamen o sanatçıya çevirmemelidir. Sadece düşünme mantığını ve tasarım dilini desteklemelidir.

### 5.5 Butonlar

Ana butonlar:

* Oluştur
* Örnek Üret
* Malzeme Raporu Al
* Yapım Talimatı Oluştur
* Sergi Metni Oluştur
* Prospektüs Oluştur

“Oluştur” butonu kullanıcı girdilerine göre çalışır.

“Örnek Üret” butonu kullanıcı hiçbir şey yazmasa bile sistemin gömülü atık veri setinden malzeme seçerek üretim yapmasını sağlar.

## 6. Sistem Ajanları

### 6.1 Waste Parser Agent

Görevi:

Kullanıcının serbest metin girdisinden atık malzemeleri çıkarmak.

Örnek çıktı:

```json
{
  "materials": [
    { "name": "plastic_bottle", "displayName": "Plastik şişe", "quantity": 5 },
    { "name": "cardboard_box", "displayName": "Karton kutu", "quantity": 2 },
    { "name": "newspaper", "displayName": "Gazete sayfası", "quantity": 8 }
  ]
}
```

### 6.2 Waste Dataset Agent

Görevi:

Sisteme gömülü atık malzeme veri setini yönetmek.

Her malzeme şu bilgilerle tutulur:

* Malzeme adı
* Kategori
* Fiziksel özellik
* Görsel doku
* Dayanıklılık
* Kesilebilirlik
* Bükülebilirlik
* Bağlanabilirlik
* Güvenlik notu
* Kullanım önerileri
* Sanatsal çağrışımlar

Örnek:

```json
{
  "id": "plastic_bottle",
  "name": "Plastik şişe",
  "category": "plastic",
  "texture": "yarı saydam, hafif, kıvrılabilir",
  "structuralUse": ["gövde", "kanat zarı", "kabuk", "ışık difüzörü"],
  "safeOperations": ["kesme", "delme", "bağlama", "ısıtmadan şekillendirme"],
  "unsafeOperations": ["yakma", "yüksek ısıda eritme"],
  "conceptualMeaning": ["tüketim", "geçicilik", "boşluk", "yeniden doğuş"]
}
```

### 6.3 Concept Agent

Görevi:

Malzemelerden kavramsal sanat fikri üretmek.

Ölüm teması burada doğrudan korku, kan, karanlık veya gotik efekt olarak ele alınmaz. Tema şu şekilde işlenir:

* Atığın eski işlevinin ölümü
* Nesnenin tüketimden sonra terk edilmesi
* Malzemenin yeni bir bedene dönüşmesi
* Yeniden doğuş
* Bellek
* Çürüme yerine dönüşüm

### 6.4 Form Design Agent

Görevi:

Seçilen malzemelerle fiziksel olarak yapılabilecek formu tasarlamak.

Sistem şunları kontrol eder:

* Malzeme yeterli mi?
* Seçilen form yapılabilir mi?
* Hangi malzeme hangi parçada kullanılır?
* Eksik malzeme var mı?
* Alternatif bağlantı yöntemi gerekir mi?

### 6.5 Visual Prompt Agent

Görevi:

Flux veya benzeri görsel model için kontrollü prompt üretmek.

Önemli kural:

Görsel prompt, kullanıcının sahip olmadığı malzemeleri eklememelidir.

Prompt içinde mutlaka şu bölüm olmalıdır:

* Only use these visible materials: ...
* Do not add extra materials.
* Physical handmade zero-waste art object.
* Materials must be visibly recognizable.

### 6.6 Instruction Agent

Görevi:

Eserin nasıl yapılacağını adım adım anlatmak.

Çıktı:

1. Hazırlık
2. Malzeme temizliği
3. Ana gövde kurulumu
4. Bağlantı yöntemi
5. Yüzey düzenleme
6. Sergileme önerisi
7. Güvenlik notları

### 6.7 Material Report Agent

Görevi:

0 atık raporu oluşturmak.

Rapor şunları içerir:

* Kullanılan malzemeler
* Kullanılan adetler
* Kullanılmayan malzemeler
* Alternatif malzeme önerileri
* Tahmini atık dönüşüm etkisi
* Eserin üretilebilirlik skoru
* Güvenlik uyarıları

### 6.8 Exhibition Text Agent

Görevi:

Sanatçı için sergi metni, eser etiketi ve prospektüs üretmek.

Örnek eser etiketi formatı:

```text
Eser Adı: Sessiz Kanat
Malzemeler: 4 plastik şişe, 2 karton kutu, 8 gazete sayfası, 12 şişe kapağı
Teknik: 0 atık assemblage, el yapımı bağlantı, düşük müdahaleli dönüştürme
Tema: Ölüm / yeniden doğuş / atığın ikinci yaşamı
Açıklama: Bu eser, işlevini kaybetmiş gündelik nesnelerin yeni bir bedene dönüşmesini temsil eder.
```

## 7. Görsel Üretim Kuralları

Flux veya görsel LLM için temel kurallar:

1. Sadece verilen malzemeler görünmeli.
2. Malzemeler fiziksel olarak tanınabilir olmalı.
3. Ekstra lüks, metal, cam, led, kablo vb. malzeme eklenmemeli.
4. Ürün gerçek hayatta yapılabilir görünmeli.
5. Stil referansı yardımcı olmalı ama baskın olmamalı.
6. Da Vinci seçilmişse yalnızca mekanik düşünce, kanat, eskiz mantığı veya anatomi düzeni gibi tasarım etkisi vermeli.
7. Ölüm teması efekt olarak değil, dönüşüm fikri olarak işlenmeli.
8. Çıktı bir sanat nesnesi gibi sunulmalı: fotoğraf + prospektüs + malzeme bilgisi.

## 8. Örnek Flux Prompt Şablonu

```text
A handmade zero-waste conceptual art object created only from the following visible waste materials: {materials_with_quantities}. The object form is {selected_form}. The conceptual theme is death as the end of an object's previous function and rebirth as a new artistic body. Materials must remain visibly recognizable: plastic bottles, cardboard, newspaper, bottle caps, old wires, fabric scraps. Do not add any extra materials. Do not use luxury materials, polished metal, glass, LEDs, or futuristic surfaces unless they are explicitly listed by the user. Physical, buildable, museum documentation photograph, neutral studio background, realistic scale, handmade construction, visible joints and assembly logic, conceptual art exhibition object, high detail, natural light.

Optional style influence: {style_reference}. The style influence should affect composition and structural logic only, not dominate the image.
```

## 9. Örnek Üret Butonu İçin Gömülü Malzeme Havuzu

Sistem şu havuzdan anlamlı kombinasyonlar seçebilir:

```json
[
  { "id": "plastic_bottle", "name": "Plastik şişe", "defaultQty": [2, 6] },
  { "id": "bottle_cap", "name": "Şişe kapağı", "defaultQty": [6, 20] },
  { "id": "cardboard", "name": "Karton", "defaultQty": [1, 4] },
  { "id": "newspaper", "name": "Gazete sayfası", "defaultQty": [4, 20] },
  { "id": "aluminum_can", "name": "Metal içecek kutusu", "defaultQty": [1, 8] },
  { "id": "fabric_scrap", "name": "Eski kumaş parçası", "defaultQty": [1, 5] },
  { "id": "old_wire", "name": "Eski kablo", "defaultQty": [1, 4] },
  { "id": "egg_carton", "name": "Yumurta kolisi", "defaultQty": [1, 3] },
  { "id": "cd_disc", "name": "Kullanılmayan CD", "defaultQty": [1, 6] },
  { "id": "wood_piece", "name": "Küçük ahşap parça", "defaultQty": [1, 5] }
]
```

## 10. Örnek Tam Çıktı

### Kullanıcı Girdisi

```text
3 plastik şişe, 2 karton kutu, 10 gazete sayfası, 8 şişe kapağı var. Kuş kanadı gibi bir eser istiyorum. Da Vinci etkisi olabilir.
```

### Sistem Çıktısı

#### Eser Adı

Sessiz Kanadın İkinci Yaşamı

#### Kullanılan Malzemeler

* 3 plastik şişe: kanat zarları ve yarı saydam yüzeyler
* 2 karton kutu: ana taşıyıcı iskelet
* 10 gazete sayfası: katmanlı yüzey ve kavramsal metin dokusu
* 8 şişe kapağı: eklem noktaları ve ritmik bağlantılar

#### Kullanılmayan Malzeme

Yok.

#### Kavramsal Açıklama

Bu eser, tüketim sonrası işlevini kaybeden malzemelerin yeni bir bedende birleşmesini temsil eder. Plastik şişeler artık sıvı taşımaz; ışığı ve hafızayı taşır. Karton kutular artık ürün saklamaz; kırılgan bir kanadın omurgasına dönüşür. Atığın ölümü, burada yeni bir biçimin doğumuna dönüşür.

#### Görsel Prompt

```text
A handmade zero-waste conceptual art object shaped like a mechanical bird wing, created only from 3 plastic bottles, 2 cardboard boxes, 10 newspaper sheets, and 8 bottle caps. The cardboard forms the main wing skeleton, plastic bottles are cut into translucent feather-like membranes, newspaper sheets create layered surface texture, and bottle caps form visible joint points. Conceptual theme: death of the object's old function and rebirth as a new artistic body. Optional Leonardo da Vinci influence through observational mechanical wing structure and anatomical construction logic, but not as a drawing or sketch. Do not add extra materials. Museum documentation photograph, realistic handmade object, visible joints, neutral background, physical buildable scale, high detail.
```

#### Yapım Talimatı

1. Plastik şişeleri temizle ve etiketlerini çıkar.
2. Karton kutuları açarak düz levha hâline getir.
3. Kartondan ana kanat omurgasını kes.
4. Plastik şişeleri ince yarı saydam parçalar hâlinde keserek kanat yüzeyi oluştur.
5. Gazete sayfalarını katmanlar hâlinde karton omurganın üzerine yerleştir.
6. Şişe kapaklarını eklem noktaları gibi kullanarak ritmik bağlantılar oluştur.
7. Parçaları ip, bant veya mevcut bağlantı yöntemiyle sabitle.
8. Eseri duvara asılabilir veya masa üstünde sergilenebilir şekilde konumlandır.

#### Prospektüs Metni

Sessiz Kanadın İkinci Yaşamı, atığın yalnızca yok oluş değil, yeni bir düşünsel beden kazanma ihtimali olduğunu gösterir. Eserde kullanılan her malzeme önceki işlevini kaybetmiştir; fakat bu kayıp, sanatçının müdahalesiyle kavramsal bir yeniden doğuşa dönüşür.

## 11. Teknik Mimari

### Frontend

* Malzeme seçim paneli
* Serbest metin girişi
* Ürün / form seçimi
* Stil seçimi
* Tema gösterimi
* Oluştur butonu
* Örnek üret butonu
* Sonuç ekranı
* Malzeme raporu bölümü
* Yapım talimatı bölümü
* Prospektüs bölümü

### Backend

Ana servisler:

* `/api/parse-waste-input`
* `/api/generate-concept`
* `/api/generate-visual-prompt`
* `/api/generate-instructions`
* `/api/generate-material-report`
* `/api/generate-example`
* `/api/generate-exhibition-text`

### Data Layer

* `waste-materials.json`
* `style-references.json`
* `form-archetypes.json`
* `prompt-templates.json`

## 12. .planning Klasörü İçin Yeni Dosya Yapısı

Eski `.planning` klasörü tamamen kaldırılıp şu yapı kurulmalıdır:

```text
.planning/
  00-project-pivot.md
  01-artistic-positioning.md
  02-user-flow.md
  03-agent-architecture.md
  04-waste-dataset-schema.md
  05-visual-prompt-rules.md
  06-ui-requirements.md
  07-output-format.md
  08-demo-scenarios.md
  09-technical-roadmap.md
  10-presentation-narrative.md
```

## 13. Dosya İçerik Planları

### 00-project-pivot.md

Amaç:

Projeyi görsel model üretiminden 0 atık kavramsal sanat üretim yöntemine dönüştürmek.

İçerik:

* Hoca geri bildirimi
* Eski yaklaşımın eksikleri
* Yeni yaklaşımın farkı
* Sanatçının ihtiyacı
* Projenin yeni tanımı

### 01-artistic-positioning.md

Amaç:

Projeyi kavramsal sanat bağlamında konumlandırmak.

İçerik:

* Kavramsal sanatta fikir + nesne + belge ilişkisi
* Atığın ölümü ve yeniden doğuşu
* Sanatçının AI'yı araç olarak kullanması
* Da Vinci'nin yalnızca opsiyonel stil olması

### 02-user-flow.md

Amaç:

Kullanıcı deneyimini netleştirmek.

İçerik:

* Serbest atık girişi
* Hızlı malzeme seçimi
* Adet belirleme
* Ürün tarzı seçimi
* Stil seçimi
* Oluştur
* Örnek üret
* Sonuç ekranı

### 03-agent-architecture.md

Amaç:

Ajanları tanımlamak.

İçerik:

* Waste Parser Agent
* Dataset Agent
* Concept Agent
* Form Design Agent
* Visual Prompt Agent
* Instruction Agent
* Material Report Agent
* Exhibition Text Agent

### 04-waste-dataset-schema.md

Amaç:

Atık veri seti yapısını oluşturmak.

İçerik:

* Malzeme kategorileri
* JSON şeması
* Örnek veri kayıtları
* Güvenlik alanları
* Fiziksel kullanım alanları

### 05-visual-prompt-rules.md

Amaç:

Flux prompt üretim kurallarını belirlemek.

İçerik:

* Ekstra malzeme eklememe kuralı
* Malzeme görünürlüğü
* Fiziksel üretilebilirlik
* Stil etkisinin sınırlandırılması
* Negatif prompt kuralları

### 06-ui-requirements.md

Amaç:

Arayüz gereksinimlerini tanımlamak.

İçerik:

* Malzeme butonları
* Adet inputları
* Form seçimi
* Stil seçimi
* Oluştur / Örnek Üret butonları
* Sonuç kartları

### 07-output-format.md

Amaç:

Sistemin üretmesi gereken çıktıları standartlaştırmak.

İçerik:

* Eser adı
* Görsel prompt
* Malzeme listesi
* Kullanım adetleri
* Yapım talimatı
* Kavramsal açıklama
* Prospektüs
* 0 atık raporu

### 08-demo-scenarios.md

Amaç:

Sunumda kullanılacak örnekleri hazırlamak.

Örnek senaryolar:

1. Da Vinci etkili kuş kanadı
2. Mimar Sinan etkili atık kubbe formu
3. Matrakçı Nasuh etkili şehir/hafıza haritası
4. Duchamp etkili sandalye dönüşümü
5. Arte Povera etkili ölüm/yeniden doğuş objesi

### 09-technical-roadmap.md

Amaç:

Geliştirme sırasını belirlemek.

Aşamalar:

1. Dataset oluşturma
2. UI hızlı seçim alanı
3. Waste Parser
4. Prompt Generator
5. Instruction Agent
6. Report Agent
7. Example Generator
8. Demo akışı

### 10-presentation-narrative.md

Amaç:

Hocaya ve jüriye anlatılacak hikâyeyi yazmak.

Ana cümle:

> Bu proje yapay zekânın sanat üretmesi değil; sanatçının atıkla çalışırken yapay zekâyı kavramsal, teknik ve üretimsel bir ortak araç olarak kullanmasıdır.

## 14. Öncelikli Geliştirme Planı

### Aşama 1 — Kavramı Sabitle

* Proje açıklamasını değiştir.
* “AI art generator” ifadesini kaldır.
* “Zero-waste conceptual art production assistant” ifadesini merkeze al.

### Aşama 2 — Dataset Hazırla

* Minimum 20 atık malzeme tanımla.
* Her malzeme için fiziksel ve kavramsal özellikleri yaz.
* Güvenlik notlarını ekle.

### Aşama 3 — UI Akışını Kur

* Serbest metin alanı
* Hızlı seçim butonları
* Adet inputları
* Form seçimi
* Stil seçimi
* Oluştur / Örnek Üret

### Aşama 4 — Ajanları Bağla

* Parser
* Concept
* Prompt
* Instruction
* Report
* Exhibition Text

### Aşama 5 — Demo Hazırla

Sunumda tek güçlü demo gösterilmeli:

Girdi:

```text
4 plastik şişe, 2 karton kutu, 8 gazete sayfası, 6 şişe kapağı, 1 eski kablo
```

Seçimler:

* Form: Kuş kanadı
* Stil: Leonardo da Vinci
* Tema: Ölüm / yeniden doğuş

Çıktı:

* Eser görseli
* Malzeme listesi
* Yapım talimatı
* Prospektüs
* 0 atık raporu

## 15. Sunumda Kullanılacak Ana Argüman

Bu proje, sanatçının yapay zekâyı yalnızca görüntü üretmek için değil, fiziksel ve kavramsal bir üretim sürecini planlamak için kullanmasını sağlar.

Sistem, sanatçının elindeki atık malzemeleri:

* okur,
* sınıflandırır,
* kavramsal olarak yorumlar,
* fiziksel forma dönüştürür,
* görselleştirir,
* üretim talimatına çevirir,
* sergi metniyle belgelendirir.

Bu nedenle çıktı yalnızca bir görsel değil; üretilebilir bir kavramsal sanat eserinin tam tasarım dosyasıdır.

## 16. Yeni Proje Tanımı — Kısa Versiyon

> Bu proje, sanatçıların evsel atık malzemeleri kullanarak 0 atık kavramsal sanat eserleri tasarlamasına yardımcı olan yapay zekâ destekli bir üretim sistemidir. Kullanıcı elindeki atıkları girer veya hazır malzeme seçeneklerinden seçim yapar. Sistem bu malzemelerle üretilebilir bir eser fikri, görsel tasarım, malzeme listesi, yapım talimatı, kavramsal açıklama, prospektüs ve 0 atık raporu üretir. Ölüm teması, atığın eski işlevinin son bulması ve yeni bir sanat nesnesi olarak yeniden doğması üzerinden ele alınır.
