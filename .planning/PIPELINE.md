# PIPELINE.md — Yalın Pipeline ve Ajan Sözleşmeleri

> 4 adım. Mevcut ajan çatısı (registry + `runAgent` + içsel fallback) üzerine kurulur.
> Stil bir GİRDİdir (ajan değil). Eski 8-ajanlı evrim pipeline'ı + master-genome akıştan çıkar.
> Ortak kural: **AI sanatçı değildir; atığı yapılabilir esere çeviren alettir.**

---

## Akış

```text
analyze-waste → design(+stil, korunum doğrulama) → instruction(yapım talimatı) → generate-image(assemblage)
```
"Örnek" butonu: `pickExampleInventory()` → {inventory, style} → aynı akış (is_example=true).

| # | Route | İş | Tip |
|---|---|---|---|
| 1 | `POST /api/agent/analyze-waste` | `waste-analyzer.agent` (+ normalize) | `WasteInventory` |
| 2 | `POST /api/agent/design` | `design.agent` + `validateConservation` | `ArtworkDesign` |
| 3 | `POST /api/agent/instruction` | `instruction.agent` | `Prospectus` (BOM + talimat) |
| 4 | `POST /api/agent/generate-image` | mevcut route + `mode:"assemblage"` | `{ artwork_url }` |

---

## Ortak sistem promptu (yeni ajanlar)

```text
Sen kavramsal sanat değil, UYGULAMALI sürdürülebilir tasarım (sıfır atık) asistanısın.

Bağlam:
- Kullanıcı bir SANATÇIDIR; sen onun ALETİSİN. Eseri o fiziksel olarak inşa edecek.
- Kullanıcı bir ÜRÜN STİLİ seçer (örn. Da Vinci/biyomimetik, steampunk, minimalist...). Stile uy.
- Çerçeve: her atık bir ölümdür ama yeniden doğar. Bu yalnızca hafif bir çerçeve; abartma,
  ekstra karanlık/ölüm efekti ENJEKTE ETME.
- Eser, SADECE verilen ev atıklarıyla fiziksel olarak YAPILABİLİR olmalı: NE EKSİK NE FAZLA.

Mutlak kurallar:
- "Dijital ikiz / ustayı dirilttik / AI bilinç" ASLA deme.
- Var olmayan malzeme UYDURMA. Yalnızca verilen envanteri kullan.
- Kullanıcıya görünen metin TÜRKÇE; FLUX betimleri İNGİLİZCE.
- Her çıktı GEÇERLİ JSON, başka metin yok.
```

---

## 1. WASTE ANALYZER — `analyze-waste`

Ham girdiyi kanonik envantere çevirir. Ağırlık `normalize()`'da; LLM yalnızca `custom` öğeler için
`form`/`properties`/`photo_descriptor` tahmininde devreye girer.
```json
// Request
{ "mode":"freetext"|"selection",
  "text":"2 plastik şişe, kırık şemsiye, eski gazete",
  "selection":[{"id":"pet_bottle","qty":2}] }
// Response
{ "success":true, "inventory":{
  "items":[{"id":"pet_bottle","label":"PET şişe","qty":2,"unit":"adet","form":"container",
            "properties":["şeffaf","hafif"],"photo_descriptor":"two transparent PET water bottles",
            "source":"catalog"}],
  "total_pieces":3 } }
```

## 2. DESIGN — `design`  ★ pipeline'ın kalbi

Envanter + seçilen **stil** → tam o malzemelerle yapılabilir eser. Her bileşeni envanter id'lerine eşler;
kısa `artist_note` yazar. Çıktı `validateConservation()`'dan geçer; geçmezse hata prompt'a + 1 retry → mock.
```json
// Request  { "inventory":{...}, "style":{ "id":"davinci", "form_logic":"...", ... } }
// Response
{ "success":true, "design":{
  "artwork_title":"Düşen Kanat",
  "concept":"Şişeler kanat zarı kaburgası, şemsiye telleri iskelet, gazete tüy dokusu — biyomimetik bir kanat.",
  "artist_note":"Her parçası başka bir nesnenin ömrünü tamamladı; bu kanat onlardan yeniden doğuyor.",
  "component_material_map":[
    {"component":"iskelet","role":"taşıyıcı çatı","materials_used":[{"id":"umbrella_wire","qty_used":6}]},
    {"component":"kanat zarı","role":"yüzey","materials_used":[{"id":"pet_bottle","qty_used":2},{"id":"newspaper","qty_used":1}]}],
  "leftover":[], "is_zero_waste":true } }
```

## 3. INSTRUCTION (Yapım Talimatı) — `instruction`

Doğrulanmış design → **adetli BOM** + araçlar + **adım adım yapım talimatı**. Kullanıcının asıl ihtiyacı:
"nasıl yapılacağını anlatsın." BOM, design.component_material_map'ten **deterministik** türetilir
(LLM uydurmasın); LLM yalnızca anlaşılır, sıralı `steps` + `tools_needed` + süre + boyut yazar.
```json
// Request  { "design":{...}, "inventory":{...} }
// Response
{ "success":true, "prospectus":{
  "bill_of_materials":[{"label":"PET şişe","qty":2,"unit":"adet"},
                       {"label":"şemsiye teli","qty":6,"unit":"parça"},
                       {"label":"gazete","qty":1,"unit":"tabaka"}],
  "tools_needed":["makas","sıcak silikon","ip"],
  "steps":[{"n":1,"instruction":"Şemsiye tellerini yelpaze biçiminde aç ve uçlarını iple bağlayarak iskeleti kur."},
           {"n":2,"instruction":"PET şişeleri uzunlamasına kesip kaburga şeritleri çıkar; tellere silikonla sabitle."},
           {"n":3,"instruction":"Gazeteyi ince şeritler hâlinde yırtıp tüy dokusu olacak şekilde yapıştır."}],
  "estimated_time":"45 dk","dimensions_hint":"~60cm açıklık" } }
```

## 4. GENERATE-IMAGE — `generate-image` (mode:"assemblage")

`flux-assemblage.build(inventory, design, style)` → foto-gerçekçi FLUX (ölüm efekti YOK).
Foto-kalite sağlayıcı önceliği (Replicate flux-dev / ComfyUI). Triptik/artwork sarmalayıcıları bypass.
```json
// Request  { "mode":"assemblage", "inventory":{...}, "design":{...}, "style":{...} }
// Response { "success":true, "image_url":"data:image/...", "source":"replicate", "flux_prompt":"A professional studio photograph..." }
```

---

## "Örnek" butonu akışı

```text
[Örnek] → material-engine.pickExampleInventory() → { inventory, style }
        → analyze-waste(selection) (custom yoksa doğrudan) → design → instruction → generate-image
        → AssemblyResult (is_example=true). Adetli malzeme listesi her zaman gösterilir.
```
İstemci tarafında zincirleme yeterli; istenirse tek `POST /api/example` kestirmesi eklenebilir.

---

## Ajan ekleme deseni (mevcut çatıya uyarak)

Her yeni ajan `src/lib/agents/<name>.agent.ts` → `AgentDefinition` döner (mevcutları örnek al):
`id`, `responseKey`, `buildPrompt(ctx)`, `validate(json)`, `fallback(ctx)`. `registry.ts`'e eklenir,
`index.ts`'ten export edilir, `server.ts`'te `agentRoute(...)` ile bağlanır. `runAgent` failover +
mock fallback'i yönetir (asla throw etmez).

---

## İlgili belgeler
- [ARCHITECTURE.md](ARCHITECTURE.md) — tipler, material-engine, styles-catalog, flux-assemblage, reuse haritası
- [phases/phase-2-agents.md](phases/phase-2-agents.md) — uygulama adımları
