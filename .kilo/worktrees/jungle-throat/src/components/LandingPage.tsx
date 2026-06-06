import { Box, ArrowDown, ArrowRight, GitBranch, ScanLine, Cpu, FileText, MessageSquareWarning, Play, Compass, Layers, Milestone, Activity } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { ARCHETYPES } from "../lib/archetypes";
import { DomainId, MasterId, ThemeId, THEMES } from "../lib/types";
import DomainSelector from "./DomainSelector";
import MasterSelector from "./MasterSelector";
import ThemeSelector from "./ThemeSelector";

interface LandingPageProps {
  onStart: (master: MasterId, theme: ThemeId, domain: DomainId) => void;
}

/* ----------------------------------------------------------------------------
 *  Shared section primitives
 * ------------------------------------------------------------------------- */

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="text-[10px] font-mono tracking-[0.25em] text-sm-gold uppercase">
        ${index}
      </span>
      <span className="text-[10px] font-mono tracking-[0.25em] text-sm-muted uppercase opacity-70">
        / {label}
      </span>
      <div className="flex-1 h-px bg-sm-border" />
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-2xl md:text-4xl font-light tracking-[0.15em] text-white uppercase mb-4">
      {children}
    </h2>
  );
}

function SectionLead({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs md:text-sm text-sm-muted font-mono tracking-wide leading-relaxed max-w-3xl opacity-70 mb-10">
      {children}
    </p>
  );
}

/* ----------------------------------------------------------------------------
 *  Comparison image helper
 * ------------------------------------------------------------------------- */

function ComparisonImg({
  src,
  alt,
  variant,
  index,
  desaturate = true,
}: {
  src: string;
  alt: string;
  variant: "sm" | "ai";
  index: number;
  desaturate?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: "3/4" }}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-contain transition-all duration-500${
            variant === "ai" && desaturate ? " grayscale opacity-55" : variant === "ai" ? " opacity-90" : ""
          }`}
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className={`absolute inset-0 flex items-center justify-center${
            variant === "sm" ? " bg-sm-base" : " bg-sm-base/50"
          }`}
          style={{
            backgroundImage:
              variant === "sm"
                ? "linear-gradient(rgba(212,175,55,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(212,175,55,0.05) 1px,transparent 1px)"
                : "linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <span
            className={`text-[9px] font-mono tracking-[0.2em] uppercase${
              variant === "sm" ? " text-sm-gold/40" : " text-sm-muted/25"
            }`}
          >
            {variant === "sm" ? `SM — ${index + 1}` : `REF — ${index + 1}`}
          </span>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 *  Landing Page
 * ------------------------------------------------------------------------- */

export default function LandingPage({ onStart }: LandingPageProps) {
  const [master, setMaster] = useState<MasterId | null>("leonardo");
  const [theme, setTheme] = useState<ThemeId | null>(null);
  const [selected, setSelected] = useState<DomainId | null>(null);
  const [aiGrayscale, setAiGrayscale] = useState(true);
  const ready = master !== null && theme !== null && selected !== null;

  const selectMaster = (nextMaster: MasterId) => {
    setMaster(nextMaster);
    setSelected(null);
  };

  return (
    <div className="min-h-screen overflow-y-auto bg-sm-base relative">
      {/* Faint blueprint grid background */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-10">
        {/* ===================== HERO / $01 ===================== */}
        <section className="min-h-screen flex flex-col justify-center py-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-sm-border text-[10px] font-mono text-sm-muted mb-10 tracking-[0.2em] uppercase bg-sm-panel w-fit">
            <Box className="w-3 h-3 text-sm-gold animate-pulse" />
            ÜretJAM 2026 // Grup 24 Projesi
          </div>

          <h1 className="text-5xl md:text-7xl font-light tracking-[0.12em] text-white uppercase leading-[1.05]">
            Synthetic Master
          </h1>
          <span className="block mt-4 text-3xl md:text-5xl font-serif italic tracking-widest text-sm-gold">
            Evolution Engine
          </span>

          <p className="mt-10 max-w-2xl text-sm md:text-base text-sm-muted font-mono tracking-wide leading-relaxed">
            Geçmiş ustaların düşünce prensiplerinden, AI çağı için
            kavramsal-endüstriyel sanat eserleri üretir. Bu bir “AI görsel
            üreticisi” değil; bir düşünce çizgisinin çağlar boyunca nasıl
            evrildiğini görünür kılan bir üretim sistemidir.
          </p>

          <div className="flex flex-wrap gap-3 mt-10">
            {["Kavramsal Sanat", "Endüstriyel Tasarım", "İnsan + Ajan"].map(
              (tag) => (
                <span
                  key={tag}
                  className="px-4 py-2 border border-sm-border text-[10px] font-mono tracking-[0.2em] uppercase text-sm-gold bg-sm-panel"
                >
                  {tag}
                </span>
              )
            )}
          </div>

          <div className="mt-16 flex flex-wrap items-center gap-6">
            <a
              href="#start"
              className="inline-flex items-center gap-3 px-8 py-4 bg-sm-gold text-black text-[11px] font-bold tracking-[0.25em] uppercase border border-sm-gold hover:bg-transparent hover:text-sm-gold transition-colors"
            >
              <Play className="w-4 h-4" />
              Deneyi Başlat
            </a>
            <a
              href="#manifesto"
              className="inline-flex items-center gap-3 text-[10px] font-mono tracking-[0.25em] uppercase text-sm-muted hover:text-sm-gold transition-colors"
            >
              <ArrowDown className="w-4 h-4 animate-bounce" />
              Projenin Özü & Süreç
            </a>
          </div>
        </section>

        {/* ===================== PROJE TANIMI / $02 ===================== */}
        <section id="manifesto" className="py-24 border-t border-sm-border/40">
          <SectionLabel index="02" label="Proje Tanımı" />
          <SectionTitle>Düşüncenin Zamansal Dönüşümü</SectionTitle>
          <SectionLead>
            ÜretJAM Grup 24 olarak geliştirdiğimiz Synthetic Master, geçmiş ustaların sanatını taklit etmekten ziyade düşünce miraslarını yapay zeka çağında yeniden canlandırmayı hedefler.
          </SectionLead>

          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            {/* Core Idea Text */}
            <div className="border border-sm-border bg-sm-panel p-8 flex flex-col justify-between relative">
              <span className="absolute -top-px -left-px w-3 h-3 border-t border-l border-sm-gold" />
              <div>
                <span className="text-[10px] font-mono tracking-[0.2em] text-sm-gold uppercase block mb-6">
                  [ ÜretJAM Grup 24 ]
                </span>
                <p className="text-xs font-mono text-sm-muted leading-relaxed opacity-90 space-y-4">
                  Geliştirdiğimiz bu deneysel sistemde kullanıcı öncelikle bir <strong>usta sanatçı</strong> seçer. 
                  Ardından sanatın evrensel temalarından biri olan <strong>Aşk, Vatan veya Ölüm</strong> temalarından birini belirler. 
                  Son aşamada ise seçilen sanatçının öne çıktığı alan veya geliştirdiği <strong>düşünce odağı</strong> seçilir.
                </p>
                <p className="text-xs font-mono text-sm-muted leading-relaxed opacity-90 mt-4">
                  Yapay zeka daha sonra sanatçının düşünce yapısını, üretim yaklaşımını ve sanatsal bakış açısını analiz eder. 
                  Seçilen tema ve alan, üç farklı zaman katmanında yeniden yorumlanır: <strong>Dün, Bugün ve Yarın.</strong>
                </p>
              </div>
              <p className="mt-8 text-sm font-serif italic text-sm-gold leading-relaxed border-t border-sm-border pt-4">
                "Son aşamada bu üç yorum tek bir eser içerisinde birleştirilir. Böylece ortaya yalnızca bir görsel değil; seçilen sanatçının düşünce dünyasının, seçilen temanın ve zamanın dönüşümünü aynı anda yansıtan kavramsal bir sanat eseri çıkar."
              </p>
            </div>

            {/* Steps & Flow Cards */}
            <div className="flex flex-col justify-between gap-4">
              <div className="border border-sm-border bg-sm-panel p-6">
                <span className="text-[10px] font-mono text-sm-gold block mb-2">ADIM 01 / SEÇİM</span>
                <h4 className="text-white text-xs uppercase tracking-wider font-semibold">Sanatçı, Tema ve Alan</h4>
                <p className="text-[11px] text-sm-muted font-mono mt-2 leading-relaxed">
                  Ustanın mirası, evrensel bir sergi teması (Aşk, Vatan, Ölüm) ve belirli bir pratik alanla (örn. Uçuş, Şehir) kesiştirilir.
                </p>
              </div>

              <div className="border border-sm-border bg-sm-panel p-6">
                <span className="text-[10px] font-mono text-sm-gold block mb-2">ADIM 02 / ANALİZ</span>
                <h4 className="text-white text-xs uppercase tracking-wider font-semibold">Üçlü Zaman Katmanı</h4>
                <p className="text-[11px] text-sm-muted font-mono mt-2 leading-relaxed">
                  Yapay zeka, ustanın düşünme biçimini sökerek <strong>Dün</strong> (tarihsel tohum), <strong>Bugün</strong> (endüstriyel sistemler) ve <strong>Yarın</strong> (otonom AI organizmaları) katmanlarını oluşturur.
                </p>
              </div>

              <div className="border border-sm-border bg-sm-panel p-6">
                <span className="text-[10px] font-mono text-sm-gold block mb-2">ADIM 03 / SENTEZ</span>
                <h4 className="text-white text-xs uppercase tracking-wider font-semibold">Bütünsel Kavramsal Eser</h4>
                <p className="text-[11px] text-sm-muted font-mono mt-2 leading-relaxed">
                  Tarihsel ve felsefi dönüşüm tek bir triptik posterde ve tema ile arketipin sentezlendiği asıl sanat eserinde (masterpiece) hayat bulur.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== KARŞILAŞTIRMA / $03 ===================== */}
        <section className="py-20 border-t border-sm-border/40">
          <SectionLabel index="03" label="Kavramsal Fark" />
          <SectionTitle>Aynı Prompt. İki Farklı Derinlik.</SectionTitle>
          <SectionLead>
            Genel modeller görsel üretir. Synthetic Master kavramsal bir zinciri — ustanın
            düşünce DNA&apos;sından AI çağına uzanan evrimi — görünür kılar. Her çıktı bir
            manifesto, bir tarihsel harita ve bir spekülatif soruyla birlikte gelir.
          </SectionLead>

          <div className="space-y-2">
            {/* Column headers */}
            <div className="hidden md:grid md:grid-cols-[1fr_1fr_9rem] gap-3 mb-2">
              <div className="border border-sm-gold/40 bg-sm-panel/60 px-3 py-1.5 flex items-center gap-2">
                <span className="w-1 h-1 bg-sm-gold rounded-full animate-pulse" />
                <span className="text-[10px] font-mono text-sm-gold tracking-[0.2em] uppercase">
                  Synthetic Master
                </span>
              </div>
              <div className="border border-sm-border/30 bg-sm-panel/20 px-3 py-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-sm-muted opacity-30" />
                  <span className="text-[10px] font-mono text-sm-muted/50 tracking-[0.2em] uppercase">
                    Diğer AI Modeli
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAiGrayscale((g) => !g)}
                  className="flex items-center gap-1.5 px-2 py-0.5 border border-sm-border/40 hover:border-sm-gold/50 transition-colors group"
                >
                  <span
                    className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                      aiGrayscale ? "bg-sm-muted/40" : "bg-sm-gold"
                    }`}
                  />
                  <span className="text-[9px] font-mono tracking-[0.15em] uppercase text-sm-muted/50 group-hover:text-sm-gold/70 transition-colors">
                    {aiGrayscale ? "Rengi Göster" : "Griyi Göster"}
                  </span>
                </button>
              </div>
              <div />
            </div>

            {[
              {
                smSrc: "/comparison/sm-1.png",
                aiSrc: "/comparison/ai-1.png",
                domain: "UÇUŞ — Dördüncü Kanat",
                label: "Dördüncü Kanat",
                desc: "Ornitopter eskizinden otonom biyomimetik organizmaya — uçuş artık hareket değil, karar verme biçimidir",
              },
              {
                smSrc: "/comparison/sm-2.png",
                aiSrc: "/comparison/ai-2.png",
                domain: "YÜKSELİŞ — Yükselen Ruh",
                label: "Yükselen Ruh",
                desc: "Sinan'ın taş ve ışık geometrisinden yükselen bir eşiğe — beden çözülür, ruh kubbenin ışığında yukarı taşınır",
              },
              {
                smSrc: "/comparison/sm-3.png",
                aiSrc: "/comparison/ai-3.png",
                domain: "SU YOLU — Suyun Hafızası",
                label: "Suyun Hafızası",
                desc: "Matrakçı'nın perspektifsiz su rotasından kendi kendini hatırlayan akış ağına — su, uzak yerleri birbirine bağlayan canlı bir hafızaya dönüşür",
              },
            ].map((row, i) => (
              <div
                key={i}
                className="grid grid-cols-1 md:grid-cols-[1fr_1fr_9rem] gap-3 items-stretch"
              >
                <div className="border border-sm-gold/30 overflow-hidden">
                  <div className="px-2 py-1 bg-sm-panel border-b border-sm-gold/20 flex items-center gap-1.5">
                    <span className="w-1 h-1 bg-sm-gold rounded-full shrink-0" />
                    <span className="text-[9px] font-mono text-sm-gold/70 tracking-[0.18em] uppercase truncate">
                      {row.domain}
                    </span>
                  </div>
                  <ComparisonImg
                    src={row.smSrc}
                    alt={`Synthetic Master çıktısı ${i + 1}`}
                    variant="sm"
                    index={i}
                  />
                </div>
                <div className="border border-sm-border/20 overflow-hidden opacity-75">
                  <div className="px-2 py-1 bg-sm-panel/30 border-b border-sm-border/20">
                    <span className="text-[9px] font-mono text-sm-muted/30 tracking-[0.18em] uppercase">
                      GPT / Midjourney
                    </span>
                  </div>
                  <ComparisonImg
                    src={row.aiSrc}
                    alt={`AI referans çıktısı ${i + 1}`}
                    variant="ai"
                    index={i}
                    desaturate={aiGrayscale}
                  />
                </div>
                <div className="md:pl-4 md:border-l md:border-sm-border/30 flex flex-col justify-center pt-2 md:pt-0">
                  <ArrowRight className="w-3 h-3 text-sm-gold mb-1.5 hidden md:block" />
                  <span className="text-[10px] font-mono text-sm-gold tracking-[0.15em] uppercase block mb-1">
                    {row.label}
                  </span>
                  <p className="text-[10px] font-mono text-sm-muted leading-relaxed opacity-60">
                    {row.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs font-serif italic text-sm-gold/60 max-w-xl mx-auto">
            &quot;Bir görsel üretmek yeterli değildir. Düşüncenin çağlar boyunca evrimini
            tek bir eserde anlatmak — işte bu sistem bunu yapar.&quot;
          </p>
        </section>

        {/* ===================== FELSEFİ MANİFESTO / $04 ===================== */}
        <section className="py-24 border-t border-sm-border/40">
          <SectionLabel index="04" label="Kuramsal Temel" />
          <SectionTitle>Bir ve Üç Arketip</SectionTitle>
          <SectionLead>
            Joseph Kosuth’un “Bir ve Üç Sandalye” kavramsal sanat tezinden ilham alarak:
            Tarihsel gerçeklik, endüstriyel standartlaşma ve algoritmik gelecek arasındaki bağı sorguluyoruz.
          </SectionLead>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                n: "01",
                tag: "[ Biyolojik Tohum ]",
                title: "Geçmiş / Dün",
                body: "Ustanın orijinal public-domain eskizleri, gözlem notları ve tasarım ilkeleri."
              },
              {
                n: "02",
                tag: "[ Endüstriyel Karşılık ]",
                title: "Şimdi / Bugün",
                body: "Prensibin sanayi devriminde bulduğu standartlaşmış, ölçülebilir mühendislik karşılıkları."
              },
              {
                n: "03",
                tag: "[ Nöral Sentez ]",
                title: "Gelecek / Yarın",
                body: "Prensibin AI çağında kazandığı otonom öğrenme, davranış ve algoritmik karar mekanizması."
              }
            ].map((c) => (
              <div key={c.n} className="border border-sm-border bg-sm-panel p-8 hover:border-sm-gold transition-colors">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-[10px] font-mono text-sm-gold">{c.n}</span>
                  <span className="text-[10px] font-mono tracking-[0.2em] text-sm-muted uppercase">{c.tag}</span>
                </div>
                <h3 className="text-base font-light tracking-wide text-white uppercase mb-4">{c.title}</h3>
                <p className="text-xs font-mono text-sm-muted leading-relaxed opacity-70">{c.body}</p>
              </div>
            ))}
          </div>

          <p className="mt-10 text-center text-sm md:text-base font-serif italic text-sm-gold max-w-3xl mx-auto">
            "Gerçek sanatçı nerede yaşar? Tarihin tozlu sayfalarında mı, endüstrinin çelik gövdelerinde mi, yoksa yapay zekanın nöral ağlarında mı?"
          </p>
        </section>

        {/* ===================== GÖRSEL EVRİM HATI / $05 ===================== */}
        <section className="py-24 border-t border-sm-border/40">
          <SectionLabel index="05" label="Görsel Evrim Hattı" />
          <SectionTitle>Tarihsel Triptik Yapısı</SectionTitle>
          <SectionLead>
            Görsel kompozisyonumuz, soldan sağa doğru ilerleyen tarihsel bir düşünce köprüsüdür.
            Her panel, ustanın prensibinin farklı bir zamandaki temsilidir.
          </SectionLead>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="border border-sm-border bg-sm-sidebar/40 p-6 flex flex-col relative overflow-hidden group">
              <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80">
                Phase 01: Biological Seed
              </span>
              <div className="flex-1 flex flex-col justify-center min-h-[140px] border border-dashed border-sm-border/60 bg-sm-panel/30 p-4 text-center">
                <span className="text-[10px] font-mono text-sm-gold uppercase tracking-widest block mb-2">[ SOL PANEL ]</span>
                <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.05em]">
                  Rönesans defter notları, sepya parşömen, anatomik çizgiler ve biyomimikri eskizleri.
                </p>
              </div>
            </div>

            <div className="border border-sm-border bg-sm-panel/60 p-6 flex flex-col relative overflow-hidden group">
              <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80">
                Phase 02: Industrial Blueprint
              </span>
              <div className="flex-1 flex flex-col justify-center min-h-[140px] border border-dashed border-sm-border/60 bg-sm-base/30 p-4 text-center">
                <span className="text-[10px] font-mono text-sm-gold uppercase tracking-widest block mb-2">[ ORTA PANEL ]</span>
                <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.05em]">
                  Sanayi devrimi teknik çizimleri, blueprint mavi arka plan, standartlar, ölçü çizgileri ve motor şemaları.
                </p>
              </div>
            </div>

            <div className="border border-sm-border bg-sm-sidebar/40 p-6 flex flex-col relative overflow-hidden group">
              <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80">
                Phase 03: Neural Synthesis
              </span>
              <div className="flex-1 flex flex-col justify-center min-h-[140px] border border-dashed border-sm-border/60 bg-sm-panel/30 p-4 text-center">
                <span className="text-[10px] font-mono text-sm-gold uppercase tracking-widest block mb-2">[ SAĞ PANEL ]</span>
                <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.05em]">
                  Algoritmik gelecek tasarımı, veri katmanları, üretken yüzeyler, otonom sürü zekası ve tema uyarlı ışık vurguları.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== AJAN PİPELİNE VE SÜREÇ / $06 ===================== */}
        <section className="py-24 border-t border-sm-border/40">
          <SectionLabel index="06" label="Ajan İş Akışı" />
          <SectionTitle>Otonom Karar Mekanizması</SectionTitle>
          <SectionLead>
            Sistemimiz "prompt gir, görsel al" mantığıyla çalışmaz. Arka planda 5 farklı otonom ajan, 
            birbirinin çıktısını analiz ederek sinematik bir iş akışını tetikler.
          </SectionLead>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                n: "01",
                agent: "Genome Agent",
                title: "DNA Ayrıştırma",
                body: "Ustanın tarihsel kaynaklarını süzerek öz üretim prensiplerini çıkarır. Biyografik kopyalama yapmaz."
              },
              {
                n: "02",
                agent: "Evolution Agent",
                title: "Tarihsel Köprü",
                body: "Çıkarılan prensiplerin Sanayi Devrimi ve 20. yüzyıldaki endüstriyel karşılıklarını ve felsefi kaymalarını haritalandırır."
              },
              {
                n: "03",
                agent: "Speculation Agent",
                title: "AI Çağı Spekülasyonu",
                body: "Prensibin, yapay zekanın 'karar verme ve otonom öğrenme' dinamikleriyle birleştiğinde ne tür bir varlığa dönüşeceğini kurgular."
              },
              {
                n: "04",
                agent: "Synthesis & Visual Agent",
                title: "Artifact Tasarımı",
                body: "Fikri tek bir kavramsal sanat nesnesine bağlar. Eserin adını, manifestosunu yazar ve triptik görsel dilini oluşturur."
              },
              {
                n: "05",
                agent: "Prompt Optimizer",
                title: "FLUX Prompt Mühendisliği",
                body: "Tüm ajanların felsefi ve teknik verilerini birleştirip, tema atmosferinin eserin konusunu ezmediği dengeli bir FLUX promptu üretir."
              },
              {
                n: "06",
                agent: "Critic Agent",
                title: "Öz Eleştiri",
                body: "Üretilen eserin gerçekten yeni olup olmadığını, geçmişin sıradan bir remix'i olma riskini ve AI'ın buradaki rolünü sorgular."
              }
            ].map((step) => (
              <div key={step.n} className="border border-sm-border bg-sm-panel p-6 flex flex-col justify-between hover:border-sm-gold transition-colors">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-mono text-sm-gold">{step.n}</span>
                    <span className="text-[10px] font-mono tracking-[0.1em] text-sm-muted uppercase">{step.agent}</span>
                  </div>
                  <h3 className="text-base font-light tracking-wide text-white uppercase mb-3">{step.title}</h3>
                  <p className="text-xs font-mono text-sm-muted leading-relaxed opacity-75">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===================== SİSTEM MİMARİSİ / $07 ===================== */}
        <section className="py-24 border-t border-sm-border/40">
          <SectionLabel index="07" label="Sistem Mimarisi" />
          <SectionTitle>Hafif & Güvenli Ajan Modeli</SectionTitle>
          <SectionLead>
            48 saatte ayağa kaldırılmış, tamamen veri odaklı, hata toleranslı ve hızlı prototipleme mimarisi.
          </SectionLead>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { title: "Core & Engine", items: ["Express + Node.js API", "React 19 SPA", "Vite Bundler"] },
              { title: "LLM Pipeline", items: ["Gemini 2.5 Pro (Primary)", "Groq API (Fallback)", "Turkish/English Translation"] },
              { title: "Image Synthesis", items: ["FLUX.1-schnell model", "Hugging Face / Replicate", "Local A1111 / Pollinations"] },
              { title: "Safety & Fallback", items: ["30s Timeout Aborts", "Domain Mock Assets", "100% Offline Capability"] }
            ].map((spec) => (
              <div key={spec.title} className="border border-sm-border bg-sm-panel p-6">
                <span className="text-[10px] font-mono text-sm-gold uppercase tracking-widest block mb-4">{spec.title}</span>
                <ul className="space-y-2">
                  {spec.items.map((item) => (
                    <li key={item} className="text-[11px] font-mono text-sm-muted opacity-80 flex items-center gap-2">
                      <span className="w-1 h-1 bg-sm-gold rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ===================== CTA / DOMAIN SELECTOR ===================== */}
        <section id="start" className="py-24 border-t border-sm-border/40">
          <div className="border border-sm-gold bg-sm-sidebar p-8 md:p-12 relative">
            <span className="absolute -top-px -left-px w-4 h-4 border-t border-l border-sm-gold" />
            <span className="absolute -top-px -right-px w-4 h-4 border-t border-r border-sm-gold" />
            <span className="absolute -bottom-px -left-px w-4 h-4 border-b border-l border-sm-gold" />
            <span className="absolute -bottom-px -right-px w-4 h-4 border-b border-r border-sm-gold" />

            <div className="flex items-center gap-3 mb-6 border-b border-sm-border pb-4">
              <div className="w-1.5 h-1.5 bg-sm-gold rounded-full animate-pulse" />
              <h2 className="text-[11px] font-mono tracking-[0.2em] uppercase text-sm-gold">
                Archetype: {master ? ARCHETYPES[master].name : "Seçilmedi"}
              </h2>
            </div>

            <h3 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-white uppercase mb-4">
              Deneyi Başlat
            </h3>
            <p className="text-sm-muted text-xs md:text-sm font-serif italic mb-8 leading-relaxed max-w-2xl">
              Önce arketipi, sonra varoluşsal temayı (AŞK, VATAN, ÖLÜM) ve alanı
              seç. Sistem ilgili araştırma arşivini kullanarak ustanın öz düşünce
              prensibini çıkaracak, bunu seçtiğin tema ışığında modern endüstride
              izleyecek ve AI çağında hangi kavramsal sanat formuna dönüşebileceğini
              speküle edecektir.
            </p>

            <div className="space-y-8">
              <MasterSelector selected={master} onSelect={selectMaster} />
              <ThemeSelector selected={theme} onSelect={setTheme} />
              {master && (
                <DomainSelector master={master} selected={selected} onSelect={setSelected} />
              )}
            </div>

            <button
              type="button"
              disabled={!ready}
              onClick={() => ready && onStart(master!, theme!, selected!)}
              className="mt-10 w-full md:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 text-[11px] font-bold tracking-[0.3em] uppercase border transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:border-sm-border disabled:text-sm-muted enabled:bg-sm-gold enabled:text-black enabled:border-sm-gold enabled:hover:bg-transparent enabled:hover:text-sm-gold"
            >
              <Play className="w-4 h-4" />
              {ready
                ? `Deneyi Başlat — ${ARCHETYPES[master!].shortName} × ${THEMES[theme!].tr} × ${selected!.toUpperCase()}`
                : "Önce arketip, tema ve alan seç"}
              {ready && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </section>

        {/* ===================== JÜRİ SORUSU / FOOTER ===================== */}
        <section className="py-24 text-center border-t border-sm-border">
          <span className="text-[10px] font-mono tracking-[0.25em] text-sm-gold uppercase">
            Final Soru
          </span>
          <p className="mt-6 text-xl md:text-3xl font-light tracking-wide text-white leading-relaxed max-w-4xl mx-auto">
            Yapay zekâ geçmişi kopyalayan bir araç mı, yoksa insanlık tarihinde
            yeni bir sanat akımının başlangıcı mı?
          </p>
          <p className="mt-12 text-[10px] font-mono tracking-[0.25em] text-sm-muted uppercase opacity-50">
            Synthetic Master: Evolution Engine — ÜretJAM 2026
          </p>
        </section>
      </div>
    </div>
  );
}
