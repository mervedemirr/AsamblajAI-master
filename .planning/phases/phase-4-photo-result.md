# Faz 4 — Foto Görsel + Sonuç

**Goal:** Foto-gerçekçi asamblaj görseli (seçilen stilde) + tam sonuç paketi tek ekranda.
**Bağımlılık:** Faz 2-3 (design/instruction + akış)

> Görsel foto-gerçekçi; kesinlik BOM'da. **Ölüm efekti/atmosferi EKLENMEZ.** Stil = ProductStyle.flux_style_descriptor.

---

## Görevler

### 4.1 FLUX prompt — `src/lib/flux-assemblage.ts`
- [ ] `buildAssemblagePrompt(inventory, design, style)` (ARCHITECTURE §8):
      pozitif = "professional studio photograph of a handmade assemblage ... constructed ENTIRELY from:
      " + her item (`qty` + `photo_descriptor`) + `style.flux_style_descriptor` + foto-gerçekçi etiketler.
- [ ] Negatif: "no additional materials, no paint hiding materials, no sketch, no drawing,
      no illustration, no text, no people, low quality". (Ölüm/karanlık atmosfer enjekte ETME.)
- [ ] `flux_prompt` sonuç objesine yazılır (şeffaflık).

### 4.2 Görsel route — `server.ts /api/agent/generate-image`
- [ ] `mode:"assemblage"` dalı: prompt = `flux-assemblage.build(...)`; triptik/artwork sarmalayıcıları BYPASS.
- [ ] Foto-kalite sağlayıcı önceliği: Replicate **flux-dev** (28 step, 4:5/1:1) / ComfyUI > Pollinations **flux-realism**.
- [ ] Mevcut 5-katman fallback korunur. Başarısızsa görseli boş bırak + prompt göster, veya `public/mock-images/` foto örnek.

### 4.3 Sonuç UI — `src/components/AssemblyResult.tsx`
- [ ] Üst: foto-gerçekçi eser görseli (yoksa fallback + "demo görsel" rozeti).
- [ ] Başlık + 2-3 cümle **sanatçı notu** (design.artist_note).
- [ ] **Malzeme listesi (adetli BOM)** tablosu (prospectus.bill_of_materials) — net, sayılı.
- [ ] **Yapım talimatı** (numaralı adımlar) + araçlar + süre + boyut ipucu.
- [ ] Alt bant: kullanılan malzemeler `MaterialBadge` + "Sıfır atık ✓" / "kalan: X".
- [ ] is_example ise küçük "Örnek üretim" rozeti.

### 4.4 Entegrasyon
- [ ] Pipeline bitince `generate-image` (assemblage) → `artwork_url`.
- [ ] StudioPage final bölgesi `AssemblyResult` render eder.

---

## Done tanımı
- En az 1 gerçek foto-gerçekçi render; malzemeler görselde tanınır biçimde çağrışıyor; stil hissediliyor.
- Görsel servisi kapalıyken sonuç paketi (foto hariç) yine eksiksiz.
- Tek ekranda foto + sanatçı notu + adetli BOM + talimat + malzeme bandı.

## Riskler
- FLUX yanlış/fazla malzeme uydurur. Kabul: kesinlik BOM'da; görsel çağrışımsal.
- Foto-gerçekçilik tutmaz (sketch'e kayar). Azaltım: negatif prompt + flux-dev/realism + step.
- Replicate/HF kota/gecikme. Azaltım: çok-katmanlı fallback + Pollinations.
