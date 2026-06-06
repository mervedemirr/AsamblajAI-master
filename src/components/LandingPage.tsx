import { Box, ArrowDown, ArrowRight, Play, Trash2, Plus, Sparkles, Check } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { ProductStyle } from "../lib/types";
import { DEFAULT_STYLE } from "../lib/styles-catalog";
import StyleSelector from "./StyleSelector";
import { WASTE_CATEGORIES, getByCategory, getCategoryLabelTr } from "../lib/waste-catalog";

interface WasteRow {
  id: string;
  name: string;
  qty: string;
  category: string;
}

const CATEGORIES = [
  "Karışık",
  "Plastik",
  "Kağıt",
  "Metal",
  "Elektronik",
  "Cam",
  "Organik",
  "Tekstil",
  "Ahşap"
];

interface LandingPageProps {
  onStart: (
    style: ProductStyle,
    mode: "quick" | "text",
    quickSelection: Record<string, number>,
    freeText: string,
    theme?: string,
    generateIdeas?: boolean
  ) => void;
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
 *  Gallery Section
 * ------------------------------------------------------------------------- */

/* ----------------------------------------------------------------------------
 *  Landing Page
 * ------------------------------------------------------------------------- */

export default function LandingPage({ onStart }: LandingPageProps) {
  const [style, setStyle] = useState<ProductStyle>(DEFAULT_STYLE);
  const [rows, setRows] = useState<WasteRow[]>([
    { id: "row-0", name: "", qty: "", category: "Karışık" }
  ]);
  const [activeCat, setActiveCat] = useState<string>(WASTE_CATEGORIES[0] || "plastic");
  const [mode, setMode] = useState<"quick" | "text">("quick");
  const [freeText, setFreeText] = useState("");
  const [theme, setTheme] = useState("");
  const [generateIdeas, setGenerateIdeas] = useState(false);

  const addRow = (name = "", qty = "", category = "Karışık") => {
    setRows(prev => [
      ...prev,
      { id: `row-${Date.now()}-${Math.random()}`, name, qty, category }
    ]);
  };

  const deleteRow = (id: string) => {
    setRows(prev => {
      const next = prev.filter(r => r.id !== id);
      return next.length > 0 ? next : [{ id: `row-${Date.now()}`, name: "", qty: "", category: "Karışık" }];
    });
  };

  const updateRow = (id: string, field: keyof WasteRow, value: string) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleQuickAdd = (name: string, qty: string, category: string) => {
    setRows(prev => {
      if (prev.length === 1 && prev[0].name.trim() === "" && prev[0].qty.trim() === "") {
        return [{ id: prev[0].id, name, qty, category }];
      }
      return [...prev, { id: `row-${Date.now()}-${Math.random()}`, name, qty, category }];
    });
  };

  const handleRandomExample = async () => {
    try {
      const res = await fetch("/api/example", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      if (data.success) {
        const formattedText = data.inventory.items
          .map((r: any) => `${r.qty} ${r.label}`)
          .join(", ");
        onStart(data.style, "text", {}, formattedText, data.theme || "", generateIdeas);
      }
    } catch (e) {
      console.error("Örnek getirme başarısız:", e);
    }
  };

  const ready = mode === "quick"
    ? rows.some(r => r.name.trim().length > 0)
    : freeText.trim().length > 0;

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
            ÜretJAM 2026 // Asamblaj.AI (Grup 24)
          </div>

          <h1 className="text-5xl md:text-7xl font-light tracking-[0.12em] text-white uppercase leading-[1.05]">
            Asamblaj.AI
          </h1>
          <span className="block mt-4 text-3xl md:text-5xl font-serif italic tracking-widest text-sm-gold">
            AI Agents ile Sıfır Atık Sanatı ÜretJam
          </span>

          <p className="mt-10 max-w-2xl text-sm md:text-base text-sm-muted font-mono tracking-wide leading-relaxed">
            Sanatçının elindeki atık malzemeleri analiz eden ve bu malzemelerle
            üretilebilir kavramsal sanat eserleri tasarlayan yapay zekâ destekli bir
            üretim sistemidir. Yapay zekâ, sanatçının yerine sanat yapmaz; eldeki atıkları
            sanata çeviren bir alettir.
          </p>

          <div className="flex flex-wrap gap-3 mt-10">
            {["Sıfır Atık", "Kavramsal Sanat", "İnsan + Ajan Ortaklığı"].map(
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
              ÜretJam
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
          <SectionTitle>Atığın Kavramsal Yeniden Doğuşu</SectionTitle>
          <SectionLead>
            ÜretJAM Grup 24 olarak geliştirdiğimiz AsamblajAI, sanatçının elindeki atık malzemeleri analiz eden ve bu malzemelerle üretilebilir kavramsal sanat eserleri tasarlayan yapay zekâ destekli bir üretim sistemidir.
          </SectionLead>

          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            {/* Core Idea Text */}
            <div className="border border-sm-border bg-sm-panel p-8 flex flex-col justify-between relative">
              <span className="absolute -top-px -left-px w-3 h-3 border-t border-l border-sm-gold" />
              <div>
                <span className="text-[10px] font-mono tracking-[0.2em] text-sm-gold uppercase block mb-6">
                  [ AsamblajAI ]
                </span>
                <p className="text-xs font-mono text-sm-muted leading-relaxed opacity-90 space-y-4">
                  Geliştirdiğimiz bu deneysel sistemde kullanıcı öncelikle sahip olduğu <strong>atık malzemeleri ve adetlerini</strong> girer.
                  Ardından eserin form dilini belirleyecek bir <strong>ürün stili (Da Vinci, Steampunk, Minimalist vb.)</strong> seçer.
                  Son aşamada ise esere kavramsal derinlik katan bir <strong>sanatsal tema</strong> belirler.
                </p>
                <p className="text-xs font-mono text-sm-muted leading-relaxed opacity-90 mt-4">
                  Yapay zekâ daha sonra sanatçının yerine sanat yapmaz; eldeki kısıtlı malzemelerin fiziksel ve kavramsal dönüşüm potansiyelini analiz ederek sanatçıya teknik ve düşünsel bir ortaklık sunar.
                </p>
              </div>
              <p className="mt-8 text-sm font-serif italic text-sm-gold leading-relaxed border-t border-sm-border pt-4">
                "Atık, işlevini kaybetmiş bir nesne olarak bir tür ölüm hâlidir. Sanatçı bu ölümü yeni bir forma dönüştürerek yeniden doğuşa taşır. Eser sadece bir görüntü değil; eldeki malzemelerle birebir üretilebilir kavramsal bir tasarımdır."
              </p>
            </div>

            {/* Steps & Flow Cards */}
            <div className="flex flex-col justify-between gap-4">
              <div className="border border-sm-border bg-sm-panel p-6">
                <span className="text-[10px] font-mono text-sm-gold block mb-2">ADIM 01 / GİRDİ VE SEÇİM</span>
                <h4 className="text-white text-xs uppercase tracking-wider font-semibold">Atık Envanteri & Stil</h4>
                <p className="text-[11px] text-sm-muted font-mono mt-2 leading-relaxed">
                  Kullanıcı elindeki malzemeleri (serbest metin veya hızlı seçimle) adetleriyle girer ve tasarım estetiğini belirleyen ürün stilini seçer.
                </p>
              </div>

              <div className="border border-sm-border bg-sm-panel p-6">
                <span className="text-[10px] font-mono text-sm-gold block mb-2">ADIM 02 / ANALİZ</span>
                <h4 className="text-white text-xs uppercase tracking-wider font-semibold">Korunum ve Form Tasarımı</h4>
                <p className="text-[11px] text-sm-muted font-mono mt-2 leading-relaxed">
                  Yapay zekâ, envanterin sınırlarını kontrol eder; her malzemenin fiziksel affordance (kesilebilirlik, bükülebilirlik, yapısal rol) analizini yaparak üretilebilir bir form tasarlar.
                </p>
              </div>

              <div className="border border-sm-border bg-sm-panel p-6">
                <span className="text-[10px] font-mono text-sm-gold block mb-2">ADIM 03 / SENTEZ</span>
                <h4 className="text-white text-xs uppercase tracking-wider font-semibold">Kavramsal Belge Paketi</h4>
                <p className="text-[11px] text-sm-muted font-mono mt-2 leading-relaxed">
                  Sonuç olarak, Flux için sadece eldeki malzemeleri içeren kontrollü bir prompt, yapım talimatı, kavramsal açıklama, sergi metni ve 0 atık raporu üretilir.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== SIFIR ATIK PROJELERİ SERGİSİ / $03 ===================== */}
        <section className="py-20 border-t border-sm-border/40">
          <SectionLabel index="03" label="Sıfır Atık Galerisi" />
          <SectionTitle>Üretilen Muazzam Asamblaj Projeleri</SectionTitle>
          <SectionLead>
            AsamblajAI'ın ve yapay zekâ iş ortaklığının ürettiği, evsel atıkların sanatsal ve kavramsal bir bedende hayat bulduğu gerçekçi asamblaj heykel sergisi.
          </SectionLead>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                src: "/comparison/sa1.png",
                title: "Yapısal Denge / Kemerler",
                style: "Mimar Sinan Stili",
                desc: "Atık karton levhalar, gazeteler ve kuru dalların statik mimari kurallarla bir araya getirildiği dikey denge heykeli.",
              },
              {
                src: "/comparison/sa2.png",
                title: "Mekanik Akış / Hazneler",
                style: "Sanayi & Steampunk Stili",
                desc: "Atık cam kavanozlar, paslı teneke kutular ve kabloların endüstriyel montaj detaylarıyla kurgulanmış makine formu.",
              },
              {
                src: "/comparison/sa3.png",
                title: "Minimalist Kompozisyon",
                style: "Arte Povera Stili",
                desc: "Yumurta kartonları, teller ve atık iplerin dürüst bir sadelikle üst üste eklenmesiyle oluşan dokulu yüzey çalışması.",
              },
              {
                src: "/comparison/sa4.png",
                title: "Aerodinamik Defter Notları",
                style: "Da Vinci Stili",
                desc: "Eski gazeteler ve şemsiye tellerinin biyomimetik uçuş kodeksleri doğrultusunda birleştiği kanat mekanizması asamblajı.",
              },
            ].map((img, i) => (
              <div key={i} className="border border-sm-border bg-sm-panel/40 p-4 rounded-sm flex flex-col justify-between hover:border-sm-gold/50 transition-all group">
                <div className="space-y-4">
                  <div className="aspect-[4/5] w-full overflow-hidden border border-sm-border bg-sm-sidebar/20 rounded-sm">
                    <img
                      src={img.src}
                      alt={img.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-sm-gold tracking-[0.15em] uppercase block mb-1">
                      {img.style}
                    </span>
                    <h4 className="text-white text-sm tracking-wide font-serif italic uppercase mb-2">
                      {img.title}
                    </h4>
                    <p className="text-[11px] font-mono text-sm-muted leading-relaxed opacity-70">
                      {img.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs font-serif italic text-sm-gold/60 max-w-xl mx-auto">
            "Atıklar sıradan çöp parçaları değil, sanatçının ellerinde ve yapay zekânın geometrik kurgusunda yeniden doğmayı bekleyen kavramsal tohumlardır."
          </p>
        </section>

        {/* ===================== FELSEFİ MANİFESTO / $04 ===================== */}
        <section className="py-24 border-t border-sm-border/40">
          <SectionLabel index="04" label="Kuramsal Temel" />
          <SectionTitle>Bir ve Üç Arketip (Atığın Üç Hâli)</SectionTitle>
          <SectionLead>
            Marcel Duchamp’ın "hazır-nesne" (ready-made) ve Joseph Kosuth'un kavramsal sanat kuramından ilham alarak: Atığın geçmiş işlevi, fiziksel dönüşümü ve kavramsal varlığı arasındaki bağı kuruyoruz.
          </SectionLead>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                n: "01",
                tag: "[ Nesnenin Ölümü ]",
                title: "Tüketim & Terk Edilme",
                body: "Gündelik nesnelerin (plastik şişe, karton, gazete) eski işlevini yitirmesi, kullanım sonrası terk edilerek bir tür ölüme mahkum olması."
              },
              {
                n: "02",
                tag: "[ Fiziksel Dönüşüm ]",
                title: "Yeniden Doğuş",
                body: "Eldeki atıkların kendi yapısal sınırları ve birleşme imkanları (kesme, delme, bağlama) ile yeni bir sanatsal formda birleşmesi."
              },
              {
                n: "03",
                tag: "[ Sergi Metni ve Belge ]",
                title: "Kavramsal Sunum",
                body: "Eserin sadece bir nesne değil; yapım prospektüsü, 0 atık raporu ve kavramsal açıklamayla birlikte bir sanat belgesine dönüşmesi."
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
            "Gerçek sanatçı nerede yaşar? Malzemenin eski yaşamının izlerinde mi, el yapımı asamblajın işçiliğinde mi, yoksa atığın kazandığı kavramsal yeni bedende mi?"
          </p>
        </section>

        {/* ===================== GÖRSEL EVRİM HATI / $05 ===================== */}
        <section className="py-24 border-t border-sm-border/40">
          <SectionLabel index="05" label="05 / Sergi Çıktısı" />
          <SectionTitle>Kavramsal Sergi Paketi</SectionTitle>
          <SectionLead>
            Sistemimizin ürettiği nihai çıktı, sadece bir görüntü değil; kavramsal sanatta eseri tanımlayan ve sergileyen tüm belgelerin birleşimidir.
          </SectionLead>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="border border-sm-border bg-sm-sidebar/40 p-6 flex flex-col relative overflow-hidden group">
              <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80">
                Phase 01: Eser Görseli
              </span>
              <div className="flex-1 flex flex-col justify-center min-h-[140px] border border-dashed border-sm-border/60 bg-sm-panel/30 p-4 text-center">
                <span className="text-[10px] font-mono text-sm-gold uppercase tracking-widest block mb-2">[ FOTOĞRAF BELGESİ ]</span>
                <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.05em]">
                  Flux için sadece envanterdeki malzemelerin kullanıldığı, fiziksel birleşim izlerinin ve seçilen stilin yansıtıldığı foto-gerçekçi stüdyo fotoğrafı.
                </p>
              </div>
            </div>

            <div className="border border-sm-border bg-sm-panel/60 p-6 flex flex-col relative overflow-hidden group">
              <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80">
                Phase 02: Yapım Prospektüsü
              </span>
              <div className="flex-1 flex flex-col justify-center min-h-[140px] border border-dashed border-sm-border/60 bg-sm-base/30 p-4 text-center">
                <span className="text-[10px] font-mono text-sm-gold uppercase tracking-widest block mb-2">[ PROSPEKTÜS / KILAVUZ ]</span>
                <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.05em]">
                  Hangi malzemenin hangi organda kullanılacağı, gereken aletler ve eserin el yardımıyla adım adım nasıl inşa edileceğine dair yapım kılavuzu.
                </p>
              </div>
            </div>

            <div className="border border-sm-border bg-sm-sidebar/40 p-6 flex flex-col relative overflow-hidden group">
              <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80">
                Phase 03: 0 Atık & Sergi Raporu
              </span>
              <div className="flex-1 flex flex-col justify-center min-h-[140px] border border-dashed border-sm-border/60 bg-sm-panel/30 p-4 text-center">
                <span className="text-[10px] font-mono text-sm-gold uppercase tracking-widest block mb-2">[ RAPOR & ETİKET ]</span>
                <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.05em]">
                  Malzeme korunum kontrolü, 0 atık verimlilik analizi, kavramsal açıklama, sergi etiketi ve küratöryel prospektüs metni.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== AJAN PİPELİNE VE SÜREÇ / $06 ===================== */}
        <section className="py-24 border-t border-sm-border/40">
          <SectionLabel index="06" label="06 / Ajan İş Akışı" />
          <SectionTitle>Malzemeden Kavrama Ajanları</SectionTitle>
          <SectionLead>
            Arka planda çalışan 6 otonom ajan, girdilerinizi okuyarak malzemenin korunumu ve sanatsal derinliğini denetleyen bir akış yürütür.
          </SectionLead>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                n: "01",
                agent: "Waste Parser Agent",
                title: "Envanter Çözümleme",
                body: "Serbest metin girdisinden malzemeleri ve adetlerini çıkarır, katalogdakilerle normalize ederek envanteri kesinleştirir."
              },
              {
                n: "02",
                agent: "Form Design Agent",
                title: "Fiziksel Tasarım",
                body: "Malzemelerin esneklik, sertlik, bükülebilirlik özelliklerini inceleyerek hangi malzemenin hangi rolde kullanılacağını planlar."
              },
              {
                n: "03",
                agent: "Concept Agent",
                title: "Kavramsal Çerçeve",
                body: "Seçilen malzemelerin geçmiş yaşamları ve çağrışımları üzerinden ölüm/yeniden doğuş ekseninde kavramsal bir sergi metni kurgular."
              },
              {
                n: "04",
                agent: "Visual Prompt Agent",
                title: "FLUX Prompt Optimizasyonu",
                body: "Görsele fazladan malzeme eklenmesini engelleyen, sadece eldeki malzemelerin görünmesini zorunlu kılan katı promptu hazırlar."
              },
              {
                n: "05",
                agent: "Instruction Agent",
                title: "Prospektüs Üretimi",
                body: "Sanatçının atölyede eseri kurabilmesi için adım adım hazırlık, birleştirme, sergileme ve güvenlik talimatlarını kaleme alır."
              },
              {
                n: "06",
                agent: "Conservation Agent",
                title: "Malzeme Korunum Raporu",
                body: "Eserde kullanılan malzemelerin girdi listesiyle 'ne eksik ne fazla' prensibine göre tam uyuşup uyuşmadığını denetler, 0 atık raporu yazar."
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
          <SectionTitle>Ajan Destekli Üretim Motoru</SectionTitle>
          <SectionLead>
            Zero-waste kavramsal sanat üretimi için özel olarak tasarlanmış, veri odaklı ve otonom ajan pipeline mimarisi.
          </SectionLead>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { title: "Core & Engine", items: ["Express + Node.js API", "React 19 SPA", "Vite Bundler"] },
              { title: "LLM Pipeline", items: ["Gemini 2.5 Pro (Primary)", "Groq API (Fallback)", "Turkish/English Translation"] },
              { title: "Image Synthesis", items: ["FLUX.1-schnell model", "Hugging Face / Replicate", "Local A1111 / Pollinations"] },
              { title: "Safety & Fallback", items: ["30s Timeout Aborts", "Material Conservation Check", "100% Zero-Waste Validation"] }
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
                * BAKIŞ AÇISI: {style ? style.label_tr.toUpperCase() : "SEÇİLMEDİ"}
              </h2>
            </div>

            <h3 className="text-2xl md:text-3xl font-light tracking-[0.15em] text-white uppercase mb-4">
              ATIKLARI GÖRSELE DÖNÜŞTÜR
            </h3>
            <p className="text-sm-muted text-xs md:text-sm font-serif italic mb-8 leading-relaxed max-w-2xl">
              Atık listesini oluştur, sonra hangi ustanın bu malzemeleri yorumlamasını istediğini seç. Sistem sıfır-atık hedefiyle önce malzeme panosunu, sonra final eseri üretecek.
            </p>

            <div className="space-y-8">
              {/* 01 - ATIK ENVANTERİ */}
              <div className="space-y-4 w-full">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-sm-dark">
                      01 - ATIK ENVANTERİ
                    </h3>
                    <p className="text-[10px] font-mono text-sm-muted opacity-70 leading-relaxed">
                      Kullanıcı elindeki atıkları satır satır girebilir ya da hızlı seç butonlarından ekleyebilir.
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {(["quick", "text"] as ("quick" | "text")[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${mode === m
                          ? "border-sm-gold text-sm-gold bg-sm-gold/5"
                          : "border-sm-border text-sm-muted hover:text-sm-text bg-sm-panel/20"
                          }`}
                      >
                        {m === "quick" ? "Hızlı Seçim" : "Serbest Metin"}
                      </button>
                    ))}
                  </div>
                </div>

                {mode === "quick" ? (
                  <>
                    {/* Kategori Sekmeleri */}
                    <div className="flex flex-wrap gap-1.5 py-1">
                      {WASTE_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCat(cat)}
                          className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded-sm border transition-colors ${activeCat === cat
                            ? "border-sm-gold text-sm-gold bg-sm-gold/5"
                            : "border-sm-border text-sm-muted hover:text-sm-text bg-sm-panel/20"
                            }`}
                        >
                          {getCategoryLabelTr(cat)}
                        </button>
                      ))}
                    </div>

                    {/* Hızlı Seçim Butonları */}
                    <div className="flex flex-wrap gap-2 py-3 border-b border-sm-border-inner">
                      {getByCategory(activeCat).map((entry) => {
                        const categoryMap: Record<string, string> = {
                          plastic: "Plastik",
                          paper: "Kağıt",
                          metal: "Metal",
                          electronic: "Elektronik",
                          glass: "Cam",
                          organic: "Organik",
                          textile: "Tekstil"
                        };
                        const categoryDisplayName = categoryMap[entry.category.toLowerCase()] || "Karışık";
                        const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() =>
                              handleQuickAdd(
                                capitalize(entry.label.tr),
                                `1 ${entry.ui.typicalUnit}`,
                                categoryDisplayName
                              )
                            }
                            className="px-3 py-1.5 border border-sm-border bg-sm-panel/40 text-[9px] font-mono tracking-wider text-sm-gold uppercase hover:border-sm-gold/50 hover:bg-sm-panel transition-all rounded-sm shrink-0"
                          >
                            + {entry.label.tr.toUpperCase()}
                          </button>
                        );
                      })}
                    </div>

                    {/* Satır listesi */}
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                      {rows.map((row, index) => (
                        <div
                          key={row.id}
                          className="grid grid-cols-1 md:grid-cols-[2.2fr_1.2fr_1.2fr_auto] gap-3 items-end p-4 border border-sm-border-inner bg-sm-panel/20 relative group hover:border-sm-gold/20 transition-all rounded-sm"
                        >
                          {/* Column 1: Waste Name */}
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono tracking-[0.2em] text-sm-gold uppercase block">
                              ATIK {String(index + 1).padStart(2, "0")}
                            </label>
                            <input
                              type="text"
                              value={row.name}
                              onChange={(e) => updateRow(row.id, "name", e.target.value)}
                              placeholder="Örn. pet şişe, karton kutu, devre kartı"
                              className="w-full bg-sm-base border border-sm-border/40 text-xs px-3 py-2 text-white placeholder-sm-muted/30 focus:border-sm-gold focus:outline-none transition-colors rounded-sm"
                            />
                          </div>

                          {/* Column 2: Quantity */}
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono tracking-[0.2em] text-sm-muted uppercase block opacity-60">
                              MİKTAR
                            </label>
                            <input
                              type="text"
                              value={row.qty}
                              onChange={(e) => updateRow(row.id, "qty", e.target.value)}
                              placeholder="Örn. 12 adet"
                              className="w-full bg-sm-base border border-sm-border/40 text-xs px-3 py-2 text-white placeholder-sm-muted/30 focus:border-sm-gold focus:outline-none transition-colors rounded-sm"
                            />
                          </div>

                          {/* Column 3: Category */}
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono tracking-[0.2em] text-sm-muted uppercase block opacity-60">
                              KATEGORİ
                            </label>
                            <div className="relative">
                              <select
                                value={row.category}
                                onChange={(e) => updateRow(row.id, "category", e.target.value)}
                                className="w-full bg-sm-base border border-sm-border/40 text-xs px-3 py-2 pr-8 text-white focus:border-sm-gold focus:outline-none transition-colors appearance-none cursor-pointer rounded-sm"
                              >
                                {CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat} className="bg-sm-panel text-white">
                                    {cat}
                                  </option>
                                ))}
                              </select>
                              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-sm-muted group-hover:text-sm-gold transition-colors">
                                <ArrowDown className="w-3 h-3" />
                              </div>
                            </div>
                          </div>

                          {/* Column 4: Delete */}
                          <button
                            type="button"
                            onClick={() => deleteRow(row.id)}
                            className="p-2 border border-sm-border/40 hover:border-red-500/50 hover:bg-sm-panel text-sm-muted hover:text-red-400 bg-sm-base transition-colors self-end md:mb-[1px] rounded-sm flex items-center justify-center h-[34px] w-[34px]"
                            title="Satırı sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button
                        type="button"
                        onClick={() => addRow()}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-dashed border-sm-border hover:border-sm-gold/50 text-sm-muted hover:text-sm-gold text-[10px] font-mono uppercase tracking-wider transition-colors rounded-sm bg-sm-panel/20"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Yeni Atık Satırı Ekle
                      </button>
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setRows([{ id: "row-0", name: "", qty: "", category: "Karışık" }])}
                          className="text-red-500/50 hover:text-red-400 text-[10px] font-mono uppercase tracking-wider transition-colors"
                        >
                          Tümünü Temizle
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="space-y-1.5 pt-2">
                    <textarea
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      placeholder="Örn: Evimde 2 plastik şişe, 1 adet tuvalet rulosu, biraz gazete ve 1 adet metal kapak var."
                      className="w-full bg-sm-panel/20 border border-sm-border/40 text-xs p-4 text-white placeholder-sm-muted/30 focus:border-sm-gold focus:outline-none transition-colors rounded-sm font-mono h-32 resize-none"
                    />
                    <p className="text-[9px] font-mono text-sm-muted opacity-50">
                      Malzemeleri virgülle ayırıp adetlerini belirterek yazın (örn: "2 pet şişe, 1 rulo, 6 kapak").
                    </p>
                  </div>
                )}
              </div>

              {/* 02 — Kavramsal Tema / Sanatsal Niyet Girişi */}
              <div className="space-y-4 w-full pt-4 border-t border-sm-border-inner">
                <div className="flex flex-col gap-1">
                  <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-sm-dark">
                    02 — KAVRAMSAL TEMA / SANATSAL NİYET (OPSİYONEL)
                  </h3>
                  <p className="text-[10px] font-mono text-sm-muted opacity-70 leading-relaxed">
                    Eserin arkasında yatan metaforik veya kavramsal niyetinizi belirtin.
                  </p>
                </div>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Örn: Zamanın çürümesi, bellek kapıları, yalnızlık veya doğanın çığlığı..."
                  className="w-full bg-sm-panel/20 border border-sm-border/40 text-white text-xs px-4 py-3 rounded-sm focus:outline-none focus:border-sm-gold transition-colors font-mono"
                />
              </div>

              {/* 03 — Bakış Açısı Seç */}
              <div className="space-y-4 w-full pt-4 border-t border-sm-border-inner">
                <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-sm-dark">
                  03 — BAKIŞ AÇISI (USTA SEÇİMİ)
                </h3>
                <StyleSelector selected={style} onSelect={setStyle} />
              </div>

              {/* 04 — Çıktı Seçenekleri (Opsiyonel) */}
              <div className="space-y-4 w-full pt-4 border-t border-sm-border-inner">
                <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-sm-dark">
                  04 — ÇIKTI SEÇENEKLERİ (OPSİYONEL)
                </h3>
                <label className="flex items-start gap-2.5 cursor-pointer group select-none w-fit">
                  <input
                    type="checkbox"
                    checked={generateIdeas}
                    onChange={(e) => setGenerateIdeas(e.target.checked)}
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 w-4 h-4 border rounded-sm flex items-center justify-center shrink-0 transition-colors ${
                      generateIdeas
                        ? "border-sm-gold bg-sm-gold"
                        : "border-sm-border text-sm-muted bg-sm-panel/20 group-hover:border-sm-gold/50"
                    }`}
                  >
                    {generateIdeas && <Check className="w-3 h-3 text-black" />}
                  </span>
                  <span className="text-[11px] font-mono leading-relaxed text-sm-muted group-hover:text-sm-text transition-colors">
                    Alternatif fikirler de üret{" "}
                    <span className="opacity-60">— aynı atıklarla başka eser önerileri. Kapalıysa o ajan çalışmaz, üretim daha hızlı biter.</span>
                  </span>
                </label>
              </div>
            </div>

            <div className="mt-10 flex flex-col md:flex-row gap-4">
              <button
                type="button"
                disabled={!ready}
                onClick={() => {
                  if (ready) {
                    const wasteText = mode === "quick"
                      ? rows
                        .filter(r => r.name.trim().length > 0)
                        .map(r => {
                          const q = r.qty.trim();
                          const n = r.name.trim();
                          const c = r.category !== "Karışık" ? ` (${r.category.toLowerCase()})` : "";
                          return q ? `${q} ${n}${c}` : `${n}${c}`;
                        })
                        .join(", ")
                      : freeText;
                    onStart(style, "text", {}, wasteText, theme, generateIdeas);
                  }
                }}
                className="flex-1 inline-flex items-center justify-center gap-3 px-10 py-5 text-[11px] font-bold tracking-[0.3em] uppercase border transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:border-sm-border disabled:text-sm-muted enabled:bg-sm-gold enabled:text-black enabled:border-sm-gold enabled:hover:bg-transparent enabled:hover:text-sm-gold rounded-sm cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {ready
                  ? `ÜretJam'e Başla — ${style.label_tr.toUpperCase()}`
                  : "Önce en az bir atık girin"}
                {ready && <ArrowRight className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleRandomExample}
                className="inline-flex items-center justify-center gap-3 px-10 py-5 text-[11px] font-bold tracking-[0.3em] uppercase border border-sm-border hover:border-sm-gold/50 text-sm-muted hover:text-sm-gold bg-sm-panel/40 transition-colors rounded-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Rastgele ÜretJam
              </button>
            </div>
          </div>
        </section>

        {/* ===================== JÜRİ SORUSU / FOOTER ===================== */}
        <section className="py-24 text-center border-t border-sm-border">
          <span className="text-[10px] font-mono tracking-[0.25em] text-sm-gold uppercase">
            Final Soru
          </span>
          <p className="mt-6 text-xl md:text-3xl font-light tracking-wide text-white leading-relaxed max-w-4xl mx-auto">
            Yapay zekâ atığa yeni bir yaşam veren teknik bir alet mi, yoksa insanın kavramsal yaratıcılığını genişleten sanatsal bir ortak mı?
          </p>
          <p className="mt-12 text-[10px] font-mono tracking-[0.25em] text-sm-muted uppercase opacity-50">
            0 Atık Kavramsal Sanat Atölyesi — ÜretJAM 2026
          </p>
        </section>
      </div>
    </div>
  );
}
