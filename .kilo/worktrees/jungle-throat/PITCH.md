# Jury Pitch Guide — Synthetic Master: Evolution Engine
## 48-Hour Hackathon Presentation Framework (2–3 Minutes)

This guide provides the presentation flow, talking points, and Q&A strategies for showcasing **Synthetic Master: Evolution Engine** (Leonardo Future Engine) before the ÜretJAM 2026 jury.

---

## ⏱️ Presentation Outline (2:30 Max)

### 1. The Hook: What It Is NOT (0:00 - 0:30)
* **Action:** Start on the Landing Page.
* **Talking Points:**
  * *"Jürideki en büyük risk, projemizin sıradan bir 'AI görsel üreticisi' veya Leonardo taklidi yapan bir chatbot sanılmasıdır."*
  * *"Bu proje bir AI görsel üreticisi değildir. Bu proje, geçmiş ustaların düşünce prensiplerini analiz edip onların tarih boyunca ve AI çağında nasıl evrildiğini görünür kılan kavramsal ve endüstriyel bir sanat üretimidir."*
  * *"Biz Leonardo'nun fırçasını taklit etmiyoruz; onun düşünce sistemini geleceğe taşıyoruz."*

### 2. The Art Thesis: One and Three Futures (0:30 - 1:00)
* **Action:** Click "Enter Studio" to show the selection page. Select **UÇUŞ (Flight)** as it has the strongest narrative.
* **Talking Points:**
  * *"Sanat tarihindeki Joseph Kosuth'un 'Bir ve Üç Sandalye' (One and Three Chairs) yapıtından ilham aldık. Kosuth, sandalyenin nesnesi, fotoğrafı ve tanımı arasındaki bağı sorguluyordu."*
  * *"Biz de Leonardo'nun düşüncesini 3 katmanda sorguluyoruz: Geçmişteki biyolojik gözlem (kuş kanadı), Sanayi Çağı'ndaki standardizasyon (uçak kanadı) ve Yapay Zekâ Çağı'ndaki otonom davranış (kendi kendine uçmayı öğrenen drone sürüsü zekâsı)."*

### 3. The Live Demo: Chaining the Agents (1:00 - 1:45)
* **Action:** Trigger the evolution and watch the 6-step terminal logs run.
* **Talking Points:**
  * *"Sistemimiz 6 farklı otonom adımda çalışıyor. Önce ustanın 'genomunu' yani düşünce kodunu çıkarıyor, ardından bunu sanayi çağına haritalandırıyor, AI çağında nasıl bir spekülatif nesneye dönüşeceğini tasarlıyor, manifestosunu ve görsel promptunu yazıyor, kendi eserine felsefi ve temsilsel bir 'öz-eleştiri' getiriyor ve son olarak görsel triptych'i (üçlemeyi) üretiyor."*

### 4. The Final Masterpiece (1:45 - 2:15)
* **Action:** Scroll down to display the final generated Triptych Poster (with the gold corner frames).
* **Talking Points:**
  * *"Karşımızda duran eser sadece sağdaki görsel değil; visual, manifesto, tarihsel evrim ve jüriye sorulan son felsefi sorunun tamamıdır: 'Makine kuştan öğrendi, AI kimden öğrenecek?'"*

### 5. Wrap Up & Technical Robustness (2:15 - 2:30)
* **Talking Points:**
  * *"Teknik olarak Gemini Pro 2.5 ve Flux Schnell ile çalışıyoruz. Ancak demo güvenliği bizim için kritikti. Sistemimiz internet kopmalarına, API çökmelerine ve hız limitlerine karşı failover (otomatik yedek) mekanizmalarına sahip. Sıfır hata riski ile çalışan, müze kalitesinde bir spekülatif tasarım motoru geliştirdik."*

---

## 💡 Key Talking Points to Memorize

* **"Process is the Art (Süreç Sanattır):"** Görsel sadece bir çıktıdır. Asıl sanat eseri, Leonardo'nun kuş gözleminden başlayıp AI sürü zekâsına kadar uzanan o 600 yıllık düşünce zincirinin ta kendisidir.
* **"We Don't Recreate (Yeniden Diriltmiyoruz):"** Leonardo'yu diriltmiyoruz veya onun taklidini yapmıyoruz. Onun bıraktığı yerden fikirlerin gelecekteki olası formlarını tahmin ediyoruz.
* **"Industrial Conceptualism (Endüstriyel Kavramsalcılık):"** Ürettiğimiz nesneler sadece estetik değil; mühendislik, aerodinamik ve kodlama içeren endüstriyel spekülasyonlardır.

---

## ❓ Critical Q&A Preparation

#### Q: "Görseli zaten Flux üretiyor, sizin rolünüz nedir?"
* **A:** *"Flux sadece bizim yazdığımız promptu çizen bir fırçadır. Bizim rolümüz, sisteme Leonardo gibi düşünmeyi öğreterek o promptu oluşturan 5 adımlık felsefi ve kavramsal pipeline'ı tasarlamaktır. Flux'a 'triptych çiz' deseydiniz bu kavramsal evrimi kuramazdı. Biz düşüncenin tasarım şemasını çizdik, Flux ise bunu görselleştirdi."*

#### Q: "Neden sadece Leonardo da Vinci?"
* **A:** *"Projenin vizyonu Mimar Sinan, Bauhaus ve Dieter Rams gibi diğer ustaları da içeriyor (bunu studio sayfasındaki placeholder'larda görebilirsiniz). Ancak hackathon'un 48 saatlik kısıtında derinleşmek ve jüriye en güçlü dikey dikey kesiti (Uçuş/Anatomi) sunabilmek adına MVP'de Leonardo'ya odaklandık."*

#### Q: "API limitleri veya internet kesintilerinde demo nasıl çalışacak?"
* **A:** *"Sistemimiz tam demo güvenliğiyle inşa edildi. Gemini API yanıt vermezse otomatik olarak Groq API'ye geçiş yapar; o da çökerse local JSON veri tabanındaki Türkçe mock verileri devreye sokar. Görsel üretimi 30 saniye içinde bitmezse sistem askıda kalmaz, önceden ürettiğimiz müze kalitesindeki triptych fallback resimlerini yükleyerek demonun kesintisiz tamamlanmasını sağlar."*
