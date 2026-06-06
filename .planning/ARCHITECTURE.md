# ARCHITECTURE.md — Teknik Omurga (gerçek koda dayalı)

> Hoca'nın asıl talebi: teknik boyut **kusursuz** çalışsın. Kalbi:
> (a) "ne eksik ne fazla"nın doğrulanabilir motoru, (b) foto-gerçekçi "tam bu malzemeler" render'ı,
> (c) stil kataloğu (Da Vinci dahil), (d) "Örnek" üretici, (e) mevcut kodu yeniden kullanma haritası.

---

## 1. Gerçek stack (DOĞRULANMIŞ — Next.js DEĞİL)

```text
Framework : Vite 6 + React 19 (SPA)  — src/main.tsx, src/App.tsx
Sunucu    : Express  — server.ts  (Vite middleware + /api route'ları)
Çalıştırma: npm run dev → tsx watch server.ts   (build: vite build + esbuild server → dist/server.cjs)
Dil       : TypeScript (~5.8) — allowImportingTsExtensions; server.ts ajanları "./...index.js" ile import eder
Styling   : Tailwind v4 (@tailwindcss/vite) — sm-base/sm-gold/sm-text token'ları (App.tsx)
Animasyon : motion (framer-motion v12) · İkon: lucide-react
LLM       : src/lib/agents/providers.ts → Ollama → OpenRouter → Groq → Gemini
Görsel    : server.ts /api/agent/generate-image → ComfyUI → HF FLUX.1-schnell → Replicate flux-dev → Pollinations → mock
Anahtarlar: .env.local (dolu)
```

---

## 2. YENİDEN-KULLANIM HARİTASI (reuse / change / remove / add)

### ✅ REUSE
| Dosya | Neden |
|---|---|
| `src/lib/agents/providers.ts` | LLM failover — aynen |
| `src/lib/agents/system.ts` (`runAgent`) | Ajan orkestratörü + içsel fallback — aynen |
| `src/lib/agents/skills.ts` | Prompt blokları / JSON doğrulama — ekleme yapılır |
| `src/lib/agents/registry.ts` | Ajan kaydı — kayıt listesi güncellenir |
| `src/lib/agents/context.ts` | `resolvePipelineContext` — `inventory`/`style`/`design` taşır |
| `server.ts` generate-image (5 katman) | Görsel fallback — "assemblage" modu eklenir |
| `src/lib/masters/leonardo/skill.json` | **"Da Vinci stili"**nin foto-gerçekçi stil betimi (form mantığı) |
| `LandingPage.tsx`, `StudioPage.tsx`, `AgentPipeline.tsx` | Kabuk korunur, akış değişir |

### 🔧 CHANGE
| Dosya | Değişiklik |
|---|---|
| `src/lib/types.ts` | Yeni tipler (§4). Eski evrim/triptik tipleri durur, akışta kullanılmaz |
| `src/components/StudioPage.tsx` | Akış: **stil seç + atık girişi (hızlı seçim/metin)** → pipeline → **asamblaj sonucu** |
| `src/components/AgentPipeline.tsx` | Yeni 4 adımlı pipeline'ı gösterir |
| `server.ts` route listesi | evolve/speculate/artifact/critic/masterpiece/optimize-prompt/storytelling/**master-genome** kaldırılır; analyze-waste/design/instruction eklenir; generate-image kalır |

### ➖ REMOVE FROM FLOW (dosya silinmez, geri dönülebilir)
```text
Ajanlar : master-genome, evolution, speculation, artifact, critic, storytelling, masterpiece, prompt-optimizer
Bileşen : TriptychPoster, TriptychPreview, EvolutionTimeline, MasterpieceReveal, CritiquePanel,
          StorytellingPanel, ArtifactCard, ThemeSelector, MasterSelector
Route'lar: /api/agent/{master-genome,evolve,speculate,artifact,critic,masterpiece,optimize-prompt,storytelling}
```
> ÖLÜM teması bir SEÇİM değil; kavramsal çerçeve. Bu yüzden ThemeSelector akıştan çıkar.
> Da Vinci de bir USTA seçimi değil; bir STİL. Bu yüzden MasterSelector akıştan çıkar.

### ➕ ADD
```text
src/lib/waste-catalog.ts            ATIK VERİSETİ (§5) — hızlı seçim + normalize + foto betim
src/lib/styles-catalog.ts           ÜRÜN STİLİ kataloğu (§6) — Da Vinci dahil örnek stiller
src/lib/material-engine.ts          normalize() + validateConservation() + pickExampleInventory() (§7)
src/lib/flux-assemblage.ts          envanter+stil → foto-gerçekçi FLUX promptu (§8) — ölüm efekti YOK
src/lib/agents/waste-analyzer.agent.ts   ham girdi → kanonik envanter (custom için LLM)
src/lib/agents/design.agent.ts           envanter+stil → ArtworkDesign + artist_note (+ korunum doğrulama)
src/lib/agents/instruction.agent.ts      doğrulanmış design → BOM + araçlar + adım adım YAPIM TALİMATI
src/components/WasteQuickPick.tsx         hızlı seçim: kategorili malzeme butonları + miktar
src/components/WasteInput.tsx             serbest metin + "Çözümle" önizleme (hızlı seçimle ortak)
src/components/StyleSelector.tsx          ürün stili seçimi (kartlar)
src/components/GenerateBar.tsx            [Oluştur] + [Örnek] butonları
src/components/AssemblyResult.tsx         foto + sanatçı notu + adetli BOM + talimat + sıfır-atık rozeti
src/components/MaterialBadge.tsx          kullanılan malzeme rozeti (adetli)
server.ts                                 + /api/agent/analyze-waste, /design, /instruction; generate-image mode:"assemblage"; + /api/example (opsiyonel)
```

---

## 3. Veri akışı (uçtan uca)

```text
[Kullanıcı]  ürün stili (Da Vinci / Steampunk / Minimalist ...) seç
   + ATIK GİRİŞİ:  (a) HIZLI SEÇİM butonları + miktar   VEYA   (b) serbest metin
   — VEYA — [ÖRNEK] butonu: sistem gömülü atıklardan otomatik envanter + rastgele uygun stil
        │
        ▼
[1] /api/agent/analyze-waste  → WasteInventory  (KANONİK KAYNAK)
        ▼
[2] /api/agent/design  → ArtworkDesign (başlık, konsept, artist_note, component_material_map)
        │                  ⮑ material-engine.validateConservation() → ne eksik ne fazla?
        │                     geçersizse hata prompt'a → 1 retry → yine olmazsa mock design
        ▼
[3] /api/agent/instruction  → Prospectus (adetli BOM + araçlar + adım adım yapım talimatı)
        ▼
[4] /api/agent/generate-image  mode:"assemblage"
        │   flux-assemblage.build(inventory, design, style) → foto-gerçekçi FLUX (ölüm efekti YOK)
        ▼
[Final] AssemblyResult: [foto] + [sanatçı notu] + [adetli BOM] + [yapım talimatı] + [sıfır atık ✓ / kalan: X]
```
> Not: master-genome akıştan çıktı. Stil bir GİRDİdir (styles-catalog'tan), ajan değil — design ajanı
> stil profilini doğrudan alır. Bu pipeline'ı 4 adıma indirir.

---

## 4. Tip eklemeleri (`src/lib/types.ts`)

```ts
export type MaterialForm =
  | "container" | "sheet" | "tube" | "wire" | "rigid" | "granular" | "fabric" | "organic" | "unknown";

export interface MaterialItem {
  id: string; label: string; qty: number; unit: string;
  form: MaterialForm; properties: string[];
  photo_descriptor: string;                 // İngilizce, foto-gerçekçi, tanınır
  source: "catalog" | "freetext" | "selection";
}
export interface WasteInventory { items: MaterialItem[]; total_pieces: number; notes?: string; }

export interface WasteCatalogEntry {
  id: string; label_tr: string; aliases: string[];
  form: MaterialForm; properties: string[]; affordances: string[];
  photo_descriptor: string; category: string; typical_unit: string;
  quick_pick?: boolean;     // hızlı seçim butonlarında öne çıkar
}

export interface ProductStyle {
  id: string;               // "davinci" | "steampunk" | ...
  label_tr: string;         // "Da Vinci · Biyomimetik"
  description: string;      // kullanıcıya görünen kısa açıklama (TR)
  example_form: string;     // somut örnek ("kuş kanadı iskeleti")
  form_logic: string;       // design ajanına forma dair yön (TR)
  flux_style_descriptor: string;  // foto-gerçekçi prompta giren İngilizce stil izi
}

export interface ComponentMapping {
  component: string; role: string;
  materials_used: { id: string; qty_used: number }[];
}
export interface ArtworkDesign {
  artwork_title: string;
  concept: string;          // eser ne; kısa
  artist_note: string;      // 2-3 cümle kısa not (atık→yeniden doğuş çerçevesi, hafif)
  component_material_map: ComponentMapping[];
  leftover: { id: string; qty: number }[];
  is_zero_waste: boolean;
}
export interface Prospectus {                 // = yapım talimatı paketi
  bill_of_materials: { label: string; qty: number; unit: string }[];
  tools_needed: string[];
  steps: { n: number; instruction: string }[];   // adım adım TALİMAT
  estimated_time: string; dimensions_hint?: string;
}
export interface ConservationReport {
  valid: boolean; errors: string[];
  leftover: { id: string; qty: number }[]; is_zero_waste: boolean;
}
export interface WastePipelineResult {
  inventory: WasteInventory;
  style: ProductStyle;
  design: ArtworkDesign;
  prospectus: Prospectus;
  flux_prompt?: string; artwork_url?: string;
  is_example?: boolean;          // "Örnek" butonuyla mı üretildi
  created_at: string;
}
```
> Eski `MasterGenome`/evrim/triptik tipleri silinmez; yeni akışta kullanılmaz. `ThemeId`/`THEMES`
> repoda kalır ama akışta seçim olarak kullanılmaz.

---

## 5. ATIK VERİSETİ — `src/lib/waste-catalog.ts`

≥40 yaygın ev atığı, kategorili. `quick_pick:true` olanlar hızlı seçim butonlarında öne çıkar.
```text
Plastik : PET şişe, plastik kapak, poşet, yoğurt kabı, pipet, CD/DVD, köpük, ambalaj filesi
Kağıt   : karton kutu, gazete, dergi, yumurta viyolü, tuvalet/havlu rulosu, kağıt torba, kraft
Metal   : teneke kutu, metal kapak, alüminyum folyo, tel, kablo, şemsiye teli, ataç, çivi, konserve halkası
Cam     : cam kavanoz, cam şişe, kırık cam, ampul camı
Tekstil : eski kumaş, çorap, kot parçası, ip/sicim, düğme, fermuar
Elektronik: kablo, devre kartı, kulaklık, ampul, eski şarj
Organik : kuru dal, kozalak, yumurta kabuğu, kahve telvesi, kurumuş yaprak
```
`photo_descriptor` İngilizce + tanınır ("a rusted metal can", "crumpled yellowed newspaper") — sketch dili YOK.
Yardımcılar: `findByAlias`, `getByCategory`, `quickPickItems()`, `allCatalog()`.

---

## 6. ÜRÜN STİLİ KATALOĞU — `src/lib/styles-catalog.ts`

Da Vinci = stillerden biri. Örnek stiller (genişletilebilir):

| id | label_tr | example_form | flux_style_descriptor (EN, foto-gerçekçi) |
|---|---|---|---|
| `davinci` | Da Vinci · Biyomimetik | kuş kanadı iskeleti, anatomik mekanik | `biomimetic mechanical structure inspired by Leonardo da Vinci's anatomical engineering, wing-like ribbing, organic-machine fusion` |
| `steampunk` | Steampunk · Mekanik | dişli/boru düzeneği | `steampunk retro-mechanical assembly, gears pipes and rivets, brass-and-iron industrial look` |
| `minimal` | Minimalist · Sade | temiz geometrik obje | `minimalist clean geometric object, few elements, calm functional Scandinavian aesthetic` |
| `brutalist` | Brütalist · Heykel | kütlesel soyut heykel | `brutalist sculptural mass, raw heavy abstract form, monolithic` |
| `organic` | Organik · Biyomorfik | tohum/kabuk benzeri akışkan form | `organic biomorphic flowing form, seed-pod and shell-like curves, natural growth aesthetic` |
| `kinetic` | Kinetik · Mobil | asılı dengeli hareketli | `kinetic hanging mobile, balanced suspended elements, Calder-like movement` |
| `origami` | Geometrik · Origami | katlı açısal modüller | `folded angular geometric modules, faceted origami-like construction` |
| `totem` | Totem · Ritüel | dikey sembolik figür | `vertical totem figure, stacked symbolic ritual object` |

Her giriş: `description` + `form_logic` (TR, design ajanına yön) + yukarıdaki EN betim.
> Da Vinci stilinin `flux_style_descriptor`'ı + `form_logic`'i, `leonardo/skill.json`'dan zenginleştirilebilir
> (form mantığı; foto-gerçekçi istediğimiz için sepya/sketch token'ları DEĞİL).

---

## 7. "NE EKSİK NE FAZLA" MOTORU + ÖRNEK ÜRETİCİ — `src/lib/material-engine.ts`

### normalize(input) → WasteInventory  (deterministik)
```text
- serbest metin: lowercase + TR katlama (ç/ş/ğ/ı/ö/ü) + tokenize → alias eşleştirme; miktar yakala.
- eşleşmeyen → custom:* (form unknown, photo_descriptor boş → Faz 2 LLM doldurur).
- seçim/hızlı seçim modu: {id,qty}[] → catalog'tan MaterialItem[].
```
### validateConservation(inventory, design) → ConservationReport
```text
R1 fazla yok : design'daki her materials_used.id envanterde olmalı (değilse error "uydurma malzeme").
R2 sıfır atık: Σqty_used vs qty → leftover; boşsa is_zero_waste=true.
R3 aşım yok  : Σqty_used ≤ qty.
invalid → design 1 retry (hata prompt'a) → yine invalid → mock design (akış çökmez).
```
### pickExampleInventory() → { inventory, style }   ("Örnek" butonu)
```text
- Katalogdan tutarlı, yapılabilir bir alt küme seç (3-5 öğe, kategori çeşitliliği, makul miktar).
- Rastgele uygun bir ProductStyle seç.
- Çıktı envanteri normal pipeline'a girer → sonuç adetli malzeme listesiyle gelir.
- Birkaç elle küratörlü "reçete" + hafif rastgelelik (demo'da hep mantıklı sonuç).
```

---

## 8. FOTO-GERÇEKÇİ FLUX STRATEJİSİ — `src/lib/flux-assemblage.ts`

Kesinlik BOM'da; görsel foto-gerçekçi çağrışım verir. **ÖLÜM efekti/atmosferi EKLENMEZ** (kullanıcı kararı).
Stil, seçilen `ProductStyle.flux_style_descriptor`'dan gelir.
```text
buildAssemblagePrompt(inventory, design, style):
POZİTİF:
"A professional studio photograph of a handmade assemblage sculpture titled '{title}',
 constructed ENTIRELY from these discarded household objects, each clearly recognizable:
 {items: qty + photo_descriptor}.
 {style.flux_style_descriptor}.
 visible joints, glue, wire and seams, raw upcycled craft, real materials,
 soft museum studio lighting, neutral background, shallow depth of field,
 photorealistic, high detail, 50mm lens."
NEGATİF:
"no additional materials, no paint hiding materials, no new manufactured product,
 no sketch, no drawing, no illustration, no cartoon, no text, no watermark, no people, low quality"
```
Sağlayıcı önceliği (foto): Replicate flux-dev (28 step, 4:5/1:1) / ComfyUI > Pollinations flux-realism.
`generate-image` `mode:"assemblage"`: triptik/artwork sarmalayıcıları BYPASS (çift sarma temayı baskınlaştırıyordu).

---

## 9. Fallback zinciri (mevcut + korunur)
```text
LLM   : Ollama → OpenRouter → Groq → Gemini → ajan içi mock
Görsel: ComfyUI → HF FLUX → Replicate → Pollinations → mock
Final : her durumda WastePipelineResult (gerekirse mock) → AssemblyResult render olur
```

---

## İlgili belgeler
- [PIPELINE.md](PIPELINE.md) — ajan rolleri ve I/O sözleşmeleri
- [PROJECT.md](PROJECT.md) — vizyon ve kilitli kararlar
- [ROADMAP.md](ROADMAP.md) — fazlar
