# PROJECT.md — Synthetic Master · Zero-Waste Atelier

> **Pivot (2026-05-31, Okan hoca geri bildirimi sonrası).**
> Eski proje "model üretiyordu, eser değil". Yeni proje: sanatçının **evindeki atıkla**
> fiziksel olarak yapılabilir bir eser üretmesi için kullandığı bir **ARAÇ**.

---

## 0. Pivotun gerekçesi (hoca notları)

- "Yaptığınız bir eser değil, bir nevi **model**." Sanatçının işine yaramıyor.
- Sanatçı bizi **alet olarak kullanıp** kendi eserini üretmeli. Eseri AI değil, sanatçı yapar.
- Projeyi **SIFIR ATIK**'a döndür: evdeki malzemelerden çıkacak atık potansiyelini ver,
  "bu atıklarla şunu yapabilirsin" de.
- Hedef örnek: **"Evdeki atıkla, sıfır atıkla yapılabilir bir eser nasıl çıkar?"**

## 1. Kilitlenen kararlar (bu pivotun çerçevesi)

| Karar | Seçim |
|---|---|
| **Çekirdek fikir** | Atık → yapılabilir eser. AI = alet, sanatçı = yaratıcı |
| **Da Vinci** | ❗ Eksen DEĞİL. Seçilebilir **ürün stillerinden biri** (biyomimetik/kuş kanadı). Örnekleri katalog doldurur |
| **Ölüm teması** | ❗ Yalnızca **kavramsal çerçeve**: "atık bir ölümdür ama yeniden doğar". **Ekstra efekt/görsel katman YOK.** Tema seçici yok |
| **Kapsam** | **Sergi-kalite araç** (48s MVP değil) — cilalı, güvenilir, sunulabilir |
| **Görsel** | **Foto-gerçekçi montaj/asamblaj** render (seçilen ürün stilinde) |
| **Çıktı paketi** | Foto-gerçekçi eser görseli **+** malzeme listesi (adetli BOM) **+** kısa sanatçı notu **+** **yapım talimatı (adım adım)** |
| **Giriş** | Hızlı seçim (malzeme butonları) **veya** serbest metin **+** ürün stili seçimi |
| **"Örnek" butonu** | Girdisi olmayan kullanıcıya sistem gömülü atıklardan ürün çıkarır; kullanılan malzemeleri adetleriyle listeler |
| **Kaldırılanlar** | evrim/spekülasyon/triptik/uzun manifesto/öz-eleştiri/tema-seçici akıştan çıkar |

## 2. Ana tez (yeni)

> Sanatçı evindeki atıkları girer (veya hızlı seçimle butonlardan seçer) ve bir **ürün stili** belirler.
> Sistem, **tam da o atıklarla — ne eksik ne fazla —** seçilen stilde fiziksel olarak inşa edilebilir
> bir eserin **foto-gerçekçi görselini**, **adetli malzeme listesini** ve **adım adım yapım talimatını** üretir.
>
> AI burada sanatçı değil; **atığı esere çeviren alettir.**
> Felsefi çerçeve: her atık bir ölümdür; bu araç onu yeniden doğurur. (Bu bir slogan/çerçevedir,
> görsele efekt olarak yansımaz.)

## 3. Kullanıcı vaadi (tek cümle)

> "Evindeki çöpü göster (ya da 'Örnek'e bas), bir stil seç; **tam o malzemelerle** yapabileceğin bir
> eserin foto-gerçekçi görselini, adetli malzeme listesini ve yapım talimatını vereyim. Ne eksik, ne fazla."

## 4. Bu pivot mevcut kod üzerine kurulur (greenfield DEĞİL)

Proje zaten çalışan bir **Vite + React + Express** uygulamasıdır. Pivot, var olan altyapıyı
**yeniden kullanır**, sıfırdan yazmaz:
- LLM failover (Ollama→OpenRouter→Groq→Gemini) — `src/lib/agents/providers.ts` ✅ aynen
- 5 katmanlı görsel üretim (ComfyUI→HF FLUX→Replicate→Pollinations→mock) — `server.ts` ✅ yeni mod ekle
- Ajan çatısı (registry + runAgent + içsel fallback) — `src/lib/agents/` ✅ yeni ajanlar ekle
- Leonardo `skill.json` (görsel DNA) ✅ **"Da Vinci stili"**nin foto-gerçekçi stil betimini besler
- App kabuğu (LandingPage / StudioPage / AgentPipeline) ✅ akışı değiştir

Detaylı yeniden-kullanım haritası: [ARCHITECTURE.md](ARCHITECTURE.md) §2.

## 5. Kabul kriterleri (proje "başardı" demek için)

1. Kullanıcı atık girer (**hızlı seçim butonları** / **serbest metin**) + **ürün stili** seçer →
   sistem **tam o malzemelerle yapılabilir** bir eser üretir.
2. **"Örnek" butonu** girdisiz çalışır: gömülü atıklardan bir ürün + **adetli malzeme listesi** çıkarır.
3. Çıktı: **foto-gerçekçi görsel + adetli BOM + kısa sanatçı notu + adım adım yapım talimatı**.
4. "Ne eksik ne fazla" **doğrulanabilir**: malzeme korunum kontrolü geçer (uydurma/fazla/eksik yakalanır).
5. Sergi-kalite: görsel foto-gerçekçi, yeniden-üret, kaydet/yazdır.
6. Görsel/LLM çökse bile final ekran ayakta kalır (mevcut fallback zinciri).
7. Jüri cümlesi: *"AI sanatçı değil; atığı yapılabilir esere çeviren alettir — sıfır atık, ne eksik ne fazla."*

---

## İlgili belgeler
- [ARCHITECTURE.md](ARCHITECTURE.md) — gerçek stack, reuse haritası, ne-eksik-ne-fazla motoru, stil kataloğu, foto-gerçekçi FLUX, örnek-üretici
- [PIPELINE.md](PIPELINE.md) — yeni yalın pipeline ve ajan sözleşmeleri (talimat ajanı dahil)
- [ROADMAP.md](ROADMAP.md) — fazlar ve başarı kriterleri
- [phases/](phases/) — adım adım faz planları
