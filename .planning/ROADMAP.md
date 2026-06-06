# ROADMAP.md — Fazlar (sergi-kalite araç)

> Brownfield: mevcut Vite+React+Express app üzerine. Sıra: temizlik → atık+stil motoru (teknik kalp)
> → ajanlar → giriş UI (hızlı seçim + stil + Oluştur/Örnek) → foto görsel + sonuç → cila. Detay: `phases/`.

| # | Faz | Hedef (tek cümle) | Çıktı |
|---|-----|-------------------|-------|
| 0 | **Hazırlık & temizlik** | Pivot iskeleti: tipler, eski akış (master/tema/evrim) devre dışı, dev çalışır | Yeni tipler + sade akış |
| 1 | **Atık + Stil Motoru** | Katalog + stil kataloğu + normalize + korunum + örnek-üretici (+test) | `waste-catalog` + `styles-catalog` + `material-engine` |
| 2 | **Ajanlar** | analyze-waste / design(+stil) / instruction(talimat), route'lar | Çalışan pipeline (görselsiz) |
| 3 | **Giriş UI** | Hızlı seçim + serbest metin + stil seçici + [Oluştur]/[Örnek] | Atık+stil → pipeline tetikler |
| 4 | **Foto Görsel + Sonuç** | flux-assemblage + assemblage modu + AssemblyResult | Foto + adetli BOM + not + talimat |
| 5 | **Cila & Sergi** | Foto-kalite, kaydet/yazdır, fallback provası, pitch | Sunulabilir, çökmeyen araç |

---

## Faz 0 — Hazırlık & temizlik
**Goal:** Pivot zemini: yeni tipler eklensin, eski akış (MasterSelector/ThemeSelector/evrim/triptik/
master-genome) devre dışı, dev sorunsuz koşsun.
**Success criteria:**
- `src/lib/types.ts`'e ARCHITECTURE §4 tipleri eklendi (`tsc --noEmit` temiz).
- Eski ajanlar/route'lar/bileşenler (master-genome dahil, ThemeSelector/MasterSelector dahil) **akıştan** çıkarıldı.
- `npm run dev` (tsx watch server.ts) hatasız ayağa kalkıyor.
**Detay:** [phases/phase-0-prep.md](phases/phase-0-prep.md)

## Faz 1 — Atık + Stil Motoru (teknik kalp)
**Goal:** "Ne eksik ne fazla" altyapısı + stil kataloğu + örnek-üretici çalışsın ve test edilsin.
**Success criteria:**
- `waste-catalog.ts` ≥40 ev atığı, kategorili, alias + photo_descriptor + affordances + quick_pick.
- `styles-catalog.ts` ≥6 ürün stili (Da Vinci dahil), her biri form_logic + EN flux_style_descriptor.
- `normalize()`: "2 plastik şişe, eski gazete" → doğru `WasteInventory` (qty dahil).
- `validateConservation()`: uydurma/fazla/eksik yakalar (birim test yeşil).
- `pickExampleInventory()`: tutarlı, yapılabilir {inventory, style} döndürür.
**Detay:** [phases/phase-1-waste-engine.md](phases/phase-1-waste-engine.md)

## Faz 2 — Ajanlar
**Goal:** 3 ajan (analyze-waste, design+stil, instruction) uçtan uca JSON üretsin; fallback'li, korunum-doğrulamalı.
**Success criteria:**
- analyze-waste → design → instruction zinciri çalışır.
- `design` stili dikkate alır ve korunum doğrulamasından geçer; geçmezse 1 retry sonra mock.
- `instruction` adetli BOM (deterministik) + anlaşılır adım adım talimat üretir.
- LLM kapalıyken pipeline mock'la tamamlanır. Eski route'lar (master-genome dahil) kaldırıldı.
**Detay:** [phases/phase-2-agents.md](phases/phase-2-agents.md)

## Faz 3 — Giriş UI
**Goal:** Hızlı seçim + serbest metin + stil seçimi + [Oluştur]/[Örnek] akışı.
**Success criteria:**
- `WasteQuickPick` (kategorili malzeme butonları + miktar) ve `WasteInput` (metin + "Çözümle" önizleme)
  aynı `WasteInventory`'yi üretir; kullanıcı önizlemede düzeltebilir.
- `StyleSelector` ürün stilini seçtirir (Da Vinci dahil kartlar).
- `GenerateBar`: **[Oluştur]** seçili girdiyle; **[Örnek]** girdisiz → `pickExampleInventory` → tam akış.
- `StudioPage` akışı bağlı; `AgentPipeline` 4 adımı gösterir.
**Detay:** [phases/phase-3-input-ui.md](phases/phase-3-input-ui.md)

## Faz 4 — Foto Görsel + Sonuç
**Goal:** Foto-gerçekçi asamblaj görseli (seçilen stilde) + tam sonuç paketi tek ekranda.
**Success criteria:**
- `flux-assemblage.build()` envanterdeki her malzemeyi + `style.flux_style_descriptor`'ı içerir;
  foto-gerçekçi + negatif prompt; **ölüm efekti enjekte edilmez**.
- `generate-image` `mode:"assemblage"`: foto-kalite sağlayıcı önceliği, triptik sarma bypass.
- En az 1 başarılı foto-gerçekçi render; başarısızsa fallback.
- `AssemblyResult`: görsel + sanatçı notu + **adetli BOM** + **yapım talimatı** + `MaterialBadge` + "Sıfır atık ✓ / kalan: X".
**Detay:** [phases/phase-4-photo-result.md](phases/phase-4-photo-result.md)

## Faz 5 — Cila & Sergi
**Goal:** Sergi-kalite: güvenilir, kaydedilebilir, anlatısı net.
**Success criteria:**
- Foto kalite ayarı + "yeniden üret" (yeni seed). localStorage eser geçmişi. Kaydet/yazdır (eser kartı).
- 4 fallback senaryosu (LLM yok / görsel yok / eşleşmeyen atık / korunum ihlali) test edildi.
- CLAUDE.md + PITCH.md yeni yönü yansıtır; pitch + jüri cümlesi hazır; canlı prova.
**Detay:** [phases/phase-5-polish.md](phases/phase-5-polish.md)

---

## Her fazda geçerli ilkeler
- Mevcut kodu **yeniden kullan** (reuse haritası: ARCHITECTURE §2).
- Her ajan içsel fallback'li (`runAgent`); final ekran her koşulda açılır.
- Asla "Da Vinci'yi dirilttik / AI bilinç"; her zaman "alet + sıfır atık + yapılabilir eser".
- Da Vinci = stil, ölüm = hafif çerçeve (efekt yok). Kullanıcı metni TR, FLUX betimleri EN.

## Kapsam dışı (bu pivotta YOK)
Auth · DB · admin · çoklu kullanıcı · ödeme · eski evrim/triptik/manifesto/öz-eleştiri akışı ·
tema-seçici · usta-seçici · kavramsal-sanat (Kosuth) paketlemesi.
