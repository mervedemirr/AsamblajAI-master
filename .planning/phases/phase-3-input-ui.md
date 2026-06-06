# Faz 3 — Giriş UI

**Goal:** Hızlı seçim + serbest metin + ürün stili seçimi + [Oluştur]/[Örnek] akışı.
**Bağımlılık:** Faz 1-2 (katalog + stil + pipeline)

> Tema seçici YOK (ölüm bir çerçeve). Usta seçici YOK (Da Vinci bir stil). Mevcut StudioPage/AgentPipeline kabuğunu kullan.

---

## Görevler

### 3.1 `src/components/WasteQuickPick.tsx`  (hızlı seçim)
- [ ] Kategoriye göre malzeme **butonları** (`waste-catalog.quickPickItems()` / `getByCategory`).
- [ ] Tıkla → seçili; miktar artır/azalt. Seçim → `WasteInventory` (selection modu).
- [ ] Kompakt, hızlı; "aklına bir şey gelmeyen" kullanıcı için birincil yol.

### 3.2 `src/components/WasteInput.tsx`  (serbest metin)
- [ ] Textarea + "Çözümle" → `analyze-waste` (freetext) → önizleme.
- [ ] Önizleme: yakalanan malzemeler `MaterialBadge`; sil / miktar / elle ekle. custom işaretli.

### 3.3 `src/components/StyleSelector.tsx`
- [ ] `styles-catalog.allStyles()` → seçilebilir kartlar (label + example_form + kısa açıklama).
- [ ] Da Vinci dahil; seçilen stil pipeline'a geçer. Varsayılan bir stil seçili gelir.

### 3.4 `src/components/GenerateBar.tsx`
- [ ] **[Oluştur]**: mevcut envanter + seçili stille pipeline'ı başlatır (envanter boşsa pasif/uyarı).
- [ ] **[Örnek]**: `material-engine.pickExampleInventory()` → {inventory, style} → tam akış (is_example).
      Sonuç adetli malzeme listesiyle gelir.

### 3.5 `src/components/MaterialBadge.tsx`
- [ ] `MaterialItem` → rozet (label + qty + form ikonu/rengi). Önizleme ve sonuçta ortak.

### 3.6 Akış — `src/components/StudioPage.tsx`
- [ ] Düzen: [Stil seç] + [Atık girişi: hızlı seçim sekmesi | metin sekmesi] + [GenerateBar].
- [ ] Pipeline state'ini tek sonuç objesinde topla. `AgentPipeline.tsx`: 4 adımı pending/running/done gösterir.

---

## Done tanımı
- Hızlı seçim ve serbest metin aynı envanteri üretiyor; önizleme düzeltilebiliyor.
- Stil seçilebiliyor; [Oluştur] seçili girdiyle, [Örnek] girdisiz pipeline'ı tetikliyor.

## Riskler
- Önizleme/normalize döngüsü. Azaltım: tek analyze-waste + lokal state düzenleme.
- Mobil yerleşim. Azaltım: tek sütun, çip/buton wrap, sticky GenerateBar.
