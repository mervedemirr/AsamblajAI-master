# Faz 5 — Cila & Sergi

**Goal:** Sergi-kalite: güvenilir, kaydedilebilir, anlatısı net araç.
**Bağımlılık:** Faz 4 (çalışan sonuç ekranı)

---

## Görevler

### 5.1 Foto kalite ayarı
- [ ] Replicate flux-dev parametreleri (step/aspect/guidance) foto-gerçekçilik için ayarla.
- [ ] Gerekirse "yeniden üret" (yeni seed) butonu; sanatçı varyant alabilsin (sergi-kalite beklenti).

### 5.2 Kaydetme / dışa aktarma
- [ ] localStorage: son N `WastePipelineResult` ("önceki eserler" — landing veya studio'da).
- [ ] "Eser kartı" kaydet/yazdır: görsel + sanatçı notu + BOM + adımlar tek sayfa (`window.print` / dışa aktarım).

### 5.3 Fallback provası (kritik — demo çökmesin)
- [ ] A: LLM anahtarı yok → pipeline mock'la tamamlanıyor mu?
- [ ] B: görsel servisi kapalı → fallback görsel/prompt geliyor mu?
- [ ] C: eşleşmeyen/garip atık girişi → custom item + üretim yine çalışıyor mu?
- [ ] D: korunum ihlali test envanteri → design retry→mock zinciri çalışıyor mu?

### 5.4 Cila
- [ ] motion animasyon geçişleri; boş/hata durum metinleri (TR).
- [ ] Mobil/küçük ekran kontrolü.
- [ ] CLAUDE.md güncelle: yeni "Zero-Waste Atelier" yönünü yansıt (eski evrim-motoru metni revize).

### 5.5 Anlatı / pitch
- [ ] Pitch (≤90 sn): "Bu bir AI görsel üreticisi değil; sanatçının **aleti**. Evdeki çöpü
      gösterirsin; Leonardo'nun gözü ve ölüm atmosferiyle, **tam o malzemelerle** yapılabilir bir
      eserin foto-gerçekçi görselini, malzeme listesini ve yapım adımlarını veririz. Ne eksik, ne
      fazla — ve sıfır atık." (PITCH.md güncelle.)
- [ ] Jüri cümlesi: "Atılmış bir şey hâlâ bir eser olabiliyorsa, onu çöp yapan neydi — madde mi, biz mi?"

---

## Done tanımı
- 4 fallback senaryosu geçti (hiçbir koşulda boş ekran yok).
- 3 hazır çıktı + ekran görüntüleri; kaydet/yazdır çalışıyor.
- CLAUDE.md + PITCH.md yeni yönü yansıtıyor; canlı prova yapıldı.

## Riskler
- Canlı demoda ağ. Azaltım: tamamen offline mock modu bayrağı.
- Süre baskısı. Öncelik: çalışan tek akış + 1 foto-gerçekçi görsel > çok özellik.
