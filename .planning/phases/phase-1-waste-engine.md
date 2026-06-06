# Faz 1 — Atık + Stil Motoru (teknik kalp)

**Goal:** "Ne eksik ne fazla" altyapısı + ürün stili kataloğu + örnek-üretici; test edilir.
**Bağımlılık:** Faz 0 (tipler)
**Durum:** ✅ DOĞRULANDI (2026-05-31) — 14/14 test geçti; waste-catalog 43 giriş, styles-catalog 8 stil.

> Hoca'nın "teknik kusursuz çalışsın" beklentisi burada kanıtlanır. Deterministik; LLM'e güvenmez.

---

## Görevler

### 1.1 Atık veriseti — `src/lib/waste-catalog.ts`
- [x] `WasteCatalogEntry[]` (ARCHITECTURE §5). Sergi-kalite için **≥40** giriş, 7 kategori. → **43 giriş / 7 kategori**
- [x] Her giriş: `label_tr`, `aliases[]` (TR çoğul/eş anlam), `form`, `properties[]`, `affordances[]`,
      `photo_descriptor` (İngilizce, tanınır), `category`, `typical_unit`, `quick_pick`.
- [x] Yardımcılar: `findByAlias`, `getByCategory`, `quickPickItems()`, `allCatalog()`, `getEntry(id)`. (+ `foldTr`)

### 1.2 Stil kataloğu — `src/lib/styles-catalog.ts`
- [x] `ProductStyle[]` (ARCHITECTURE §6): davinci, steampunk, minimal, brutalist, organic, kinetic, origami, totem. → **8 stil**
- [x] Her biri: `label_tr`, `description` (TR), `example_form`, `form_logic` (TR), `flux_style_descriptor` (EN).
- [x] Da Vinci stili biyomimetik FORM mantığıyla zenginleştirildi (sepya/sketch token YOK — foto-gerçekçi).
- [x] Yardımcılar: `allStyles()`, `getStyle(id)`, `randomStyle()`. (+ `DEFAULT_STYLE`)

### 1.3 normalize — `src/lib/material-engine.ts`
- [x] `normalize(input)`: lowercase + TR katlama + tokenize + alias eşleştirme + miktar yakalama.
- [x] Eşleşmeyen → `custom:<slug>` (form unknown, photo_descriptor boş). Aynı id birleştir.
- [x] Seçim/hızlı seçim modu: `{id,qty}[]` → catalog'tan `MaterialItem[]`.

### 1.4 validateConservation — `material-engine.ts`
- [x] R1 fazla yok / R2 sıfır atık+leftover / R3 aşım yok (ARCHITECTURE §7).
- [x] Çıktı `ConservationReport`. (+ bonus: `sanitizeDesign` korunumu yapısal garanti eder, `deriveBOM` adetli BOM)

### 1.5 pickExampleInventory — `material-engine.ts`  ("Örnek" butonu)
- [x] Katalogdan tutarlı, yapılabilir alt küme (3-5 öğe, kategori çeşitliliği, makul qty) + uygun rastgele stil.
- [x] Birkaç elle küratörlü "reçete" + hafif rastgelelik (6 reçete: davinci/steampunk/minimal/organic/totem/kinetic).

### 1.6 Test (kanıt) — `scripts/test-material-engine.ts`
- [x] normalize: "2 plastik şişe, eski gazete, kırık şemsiye" → pet_bottle(2)+newspaper(1)+umbrella_rib(1).
- [x] validate: geçerli / uydurma id / aşım senaryoları doğru sınıflanır.
- [x] pickExampleInventory: dönen envanter boş değil, miktarlar pozitif, stil geçerli.

---

## Done tanımı
- [x] Envanter doğru çıkıyor; validateConservation 3 senaryoyu doğru sınıflıyor; örnek-üretici makul sonuç veriyor.

## Doğrulama kaydı (2026-05-31)
- `npx tsx scripts/test-material-engine.ts` → **14 geçti, 0 kaldı** (exit 0).
- Faz 1 dosyaları (`waste-catalog.ts`, `styles-catalog.ts`, `material-engine.ts`) tip-temiz.
- Not: `tsc --noEmit` proje genelinde 7 hata gösteriyor — **hepsi Faz 2** (waste-analyzer/design/instruction
  ajanları `skills.ts`'te henüz olmayan prompt bloklarını import ediyor: `ZERO_WASTE_SYSTEM`, `inventoryBlock`,
  `styleBlock`, `conservationErrorBlock`, `designBlock`). Faz 1 kapsamı dışı.

## Riskler
- TR alias kapsama eksikliği → fazla custom. Azaltım: geniş alias + Faz 2 LLM custom doldurma.
- Yanlış eşleşme. Azaltım: Faz 3 önizlemede kullanıcı düzeltir.
