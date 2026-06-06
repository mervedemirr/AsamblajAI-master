# Faz 2 — Ajanlar

**Goal:** 3 ajan (analyze-waste, design+stil, instruction) uçtan uca JSON üretsin; fallback'li, korunum-doğrulamalı.
**Bağımlılık:** Faz 1 (envanter + stil + material-engine)
**Durum:** ✅ DOĞRULANDI (2026-05-31) — tsc temiz; offline 12/12; canlı LLM ile design ("Uçuşun Hayaleti", sıfır atık) + instruction (BOM + 5 adım) çalışıyor.

> Mevcut ajan çatısını izle: `AgentDefinition` döndür, registry'e ekle, index'ten export et,
> server.ts'te `agentRoute(...)` ile bağla. `runAgent` failover + mock fallback'i yönetir.

---

## Görevler

### 2.1 Prompt blokları — `src/lib/agents/skills.ts` (mevcut dosyaya ekle)
- [ ] Yeni ortak sistem promptu (PIPELINE.md): atık + sıfır atık + alet + stil + ölüm-hafif-çerçeve.
- [ ] `inventoryBlock(inventory)`, `styleBlock(style)`, `conservationErrorBlock(report)` yardımcıları.

### 2.2 waste-analyzer — `src/lib/agents/waste-analyzer.agent.ts`
- [ ] `normalize()` çağır; custom item varsa LLM ile `form`/`properties`/`photo_descriptor` doldur.
- [ ] `validate`: her item'da `photo_descriptor` dolu mu. `fallback`: normalize çıktısı.
- [ ] `responseKey:"inventory"`.

### 2.3 design — `src/lib/agents/design.agent.ts`  ★
- [ ] `buildPrompt(ctx)`: inventory + **style** → eser tasarımı; her bileşeni envanter id'lerine eşle;
      `style.form_logic`'e uy; `artist_note` 2-3 cümle (hafif çerçeve, ölüm efekti abartma); SADECE verilen malzemeler.
- [ ] route/agent içinde `validateConservation(inventory, design)`: invalid → `conservationErrorBlock`
      ile 1 retry → yine invalid → `fallback` mock design. `is_zero_waste`/`leftover` rapordan yazılır.
- [ ] `responseKey:"design"`.

### 2.4 instruction (Yapım Talimatı) — `src/lib/agents/instruction.agent.ts`
- [ ] BOM'u doğrulanmış design.component_material_map'ten **deterministik** türet (LLM uydurmasın).
- [ ] LLM yalnızca anlaşılır, sıralı `steps` (her adım net bir eylem) + `tools_needed` + `estimated_time` + `dimensions_hint`.
- [ ] `responseKey:"prospectus"`.

### 2.5 Bağlama
- [ ] `registry.ts`: 3 ajanı kaydet; eski ajanları (master-genome dahil) kayıttan çıkar. `index.ts`: export.
- [ ] `context.ts`: `PipelineContext`'e `inventory`, `style`, `design` ekle; `resolvePipelineContext` doldursun.
- [ ] `server.ts`: `agentRoute("waste-analyzer",[...])`, `("design",["inventory","style"])`,
      `("instruction",["design","inventory"])`.

---

## Done tanımı
- analyze→design→instruction zinciri dolu JSON üretiyor (stil dikkate alınıyor).
- design korunum doğrulamasından geçiyor; bozuk envanterde retry→mock devreye giriyor.
- instruction adetli BOM + anlaşılır talimat veriyor. Anahtarsız ortamda mock'la tamamlanıyor.

## Riskler
- LLM bozuk JSON. Azaltım: katı prompt + JSON doğrulama + retry + mock.
- design "ne eksik ne fazla"yı ihlal. Azaltım: deterministik validate + retry + mock.
- BOM/design tutarsızlığı. Azaltım: BOM'u motordan türet, LLM'den alma.
