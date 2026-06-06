# `agents/` — Çok-Ajanlı Sentez Çekirdeği

Synthetic Master'ın kavramsal üretim pipeline'ı. Geçmiş bir ustanın **düşünce
prensibini** alır, onu altı ajanlık bir zincirden geçirir ve sergilenebilir bir
kavramsal sanat eserine dönüştürür.

> Bu bir "AI görsel üretici" değildir. Her ajan, sürecin görünür kılınan bir
> halkasıdır: usta → prensip → evrim → spekülasyon → eser → öz-eleştiri → sentez.

## Mimari

| Dosya | Sorumluluk |
|-------|-----------|
| `types.ts` | Ajan sözleşmeleri: `AgentDefinition`, `PipelineContext`, `AgentRunResult`. |
| `providers.ts` | LLM **taşıma** katmanı. Gemini → OpenRouter → Groq failover. Prompt bilmez. |
| `system.ts` | Temel sistem promptu (persona) + `runAgent` orkestratörü + JSON ayrıştırma. |
| `skills.ts` | Yeniden kullanılabilir **prompt blokları** (`themeBlock`, `archiveBlock`, `jsonContract`), guard'lar, doğrulama yardımcıları ve görsel-prompt sarmalayıcıları. |
| `context.ts` | Ham HTTP gövdesini güvenli bir `PipelineContext`'e çözer. |
| `registry.ts` | Tüm ajanların tek kaydı (`AGENTS`) ve kanonik sıra (`PIPELINE_ORDER`). |
| `*.agent.ts` | Her ajanın **rolü, promptu, doğrulaması ve yedeği** tek dosyada. |
| `index.ts` | Tek giriş noktası (barrel). Sunucu yalnızca buradan import eder. |

## Ajan zinciri

```
master-genome → evolution → speculation → artifact → critic → masterpiece
```

Her ajan, kendinden öncekilerin çıktısını `PipelineContext` üzerinden okur.

## Bir ajanın anatomisi

Her `*.agent.ts` dört şeyi tek yerde toplar:

```ts
export const xAgent = defineAgent<Output>({
  id, title, responseKey, temperature,
  role,               // temel persona'ya eklenen özel rol
  buildUserPrompt,    // skills'leri kompoze ederek görev promptu kurar
  validate,           // ham LLM çıktısını normalize eder (eksik alanları doldurur)
  fallback,           // LLM tamamen çökerse bağlama duyarlı yedek üretir
});
```

`runAgent` her zaman kullanılabilir bir çıktı döndürür: LLM başarısızsa sessizce
`fallback`'e düşer. Bu yüzden demo, API kotası dolsa bile asla bozulmaz.

## Çalıştırma akışı (`runAgent`)

1. `composeSystemPrompt(role)` → temel persona + ajan rolü
2. `buildUserPrompt(ctx)` → görev promptu
3. `callLLM` → sağlayıcı zinciri (ilk başarılı yanıt kazanır)
4. `parseAgentJson` → dayanıklı JSON ayrıştırma
5. `validate` → şema-uyumlu, tam çıktı
6. Herhangi bir adım çökerse → `fallback(ctx)`

## Yeni ajan eklemek

1. `yeni.agent.ts` oluştur, `defineAgent({...})` ile tanımla.
2. `registry.ts` içindeki `AGENTS` haritasına ekle.
3. `server.ts` içinde bir route bağla: `app.post("/api/agent/yeni", agentRoute("yeni"))`.

## Yeni usta / alan eklemek

Ajan kodu **veriden bağımsızdır**. Usta, alan ve tema bilgisi
`../archetypes.ts` ve `../types.ts` (`THEMES`) içinde yaşar. Yeni bir usta için
yalnızca `ARCHETYPES` kaydını genişletmek yeterlidir; ajanlar otomatik çalışır.

## Sağlayıcı yapılandırması

`.env.local` içinde en az biri yeterlidir (sırayla denenir):

```
GEMINI_API_KEY=
OPENROUTER_API_KEY=
GROQ_API_KEY=
```

Modeller `providers.ts → PROVIDER_MODELS` içinden tek yerden yönetilir.
