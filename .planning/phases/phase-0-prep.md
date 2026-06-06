# Faz 0 — Hazırlık & Temizlik

**Goal:** Pivot zemini: yeni tipler, eski akışın (usta/tema/evrim/master-genome) devre dışı bırakılması, sorunsuz dev.
**Bağımlılık:** yok · **Tür:** brownfield (mevcut Vite+React+Express app)
**Durum:** ✅ BACKEND tarafı tamam (2026-05-31) — tipler eklendi, server eski route'lardan arındırıldı, yeni route'lar bağlı, `npm run dev` çalışıyor. NOT: UI (App.tsx/StudioPage.tsx) hâlâ eski (kaldırılan) route'ları çağırıyor → tarayıcı akışı Faz 3-4'te yeniden yazılana kadar kırık. Eski ajan DOSYALARI repoda duruyor (yalnızca akıştan/route'tan çıkarıldı).

> Reuse haritası: ARCHITECTURE.md §2. Dosya silmiyoruz; akıştan çıkarıyoruz (geri dönülebilir).

---

## Görevler

### 0.1 Tipler
- [ ] `src/lib/types.ts`'e ARCHITECTURE §4 tiplerini ekle: `MaterialForm`, `MaterialItem`,
      `WasteInventory`, `WasteCatalogEntry`, **`ProductStyle`**, `ComponentMapping`, `ArtworkDesign`,
      `Prospectus`, `ConservationReport`, `WastePipelineResult`.
- [ ] Mevcut `MasterId`, `DomainId`, `ThemeId`, `THEMES` korunur (silme); yeni akışta seçim olarak kullanılmaz.
- [ ] Eski evrim/triptik tipleri silinmez; kullanılmaz.

### 0.2 Akıştan çıkarma (server + UI)
- [ ] `server.ts`: route listesinden master-genome/evolve/speculate/artifact/critic/masterpiece/
      optimize-prompt/storytelling'i kaldır (yorum/sil). generate-image kalsın.
- [ ] `src/lib/agents/registry.ts`: yeni akışta kullanılmayan ajanları kayıttan düşür (dosyalar dursun).
- [ ] `App.tsx` / `StudioPage.tsx`: triptik/evrim/masterpiece/critique/storytelling/**ThemeSelector**/
      **MasterSelector** import & render'larını devre dışı bırak. StudioPage geçici "yapım aşamasında"
      yer tutucuya inebilir (gerçek akış Faz 3-4).

### 0.3 Dev doğrulama
- [ ] `npm run dev` → server ayağa kalkıyor, landing açılıyor.
- [ ] `npm run lint` (`tsc --noEmit`) temiz (yeni tipler derleniyor, kırık import yok).

---

## Done tanımı
- Yeni tipler derleniyor; eski akış UI'da/route'ta görünmüyor; `npm run dev` çalışıyor.

## Riskler
- Eski bileşen çıkarınca StudioPage/App kırılır. Azaltım: geçici yer tutucu; gerçek akış Faz 3.
- `.js` import deseni (server.ts `index.js` import eder; tsconfig allowImportingTsExtensions):
  yeni dosyaları aynı desene uydur.
