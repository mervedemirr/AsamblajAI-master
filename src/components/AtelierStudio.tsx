import { useState, useEffect } from "react";
import { ArrowLeft, RotateCcw, Loader2, Check } from "lucide-react";
import { motion } from "motion/react";
import type { WasteInventory, ProductStyle, ArtworkDesign, Prospectus, WastePipelineResult, AlternativeIdea } from "../lib/types";
import { DEFAULT_STYLE } from "../lib/styles-catalog";
import StyleSelector from "./StyleSelector";
import WasteQuickPick from "./WasteQuickPick";
import WasteInput from "./WasteInput";
import AssemblyResult from "./AssemblyResult";

/**
 * AtelierStudio — Zero-Waste Atelier ana akışı.
 * Stil seç + atık gir (hızlı seçim / serbest metin) + tema gir (opsiyonel) → [Oluştur]/[Örnek] →
 * Left Sidebar: AI Agent Pipeline (Waste Parser → Design → Instruction → Visual Prompt → Image Render)
 * Right Area: inputs / results.
 */

interface AtelierStudioProps {
  onBack: () => void;
  initialStyle?: ProductStyle;
  initialMode?: "quick" | "text";
  initialQuickSelection?: Record<string, number>;
  initialFreeText?: string;
  initialTheme?: string;
  initialGenerateIdeas?: boolean;
  autoStart?: boolean;
  autoStartToken?: number;
}

type StepId = "analyze" | "design" | "instruction" | "render";
type StepStatus = "pending" | "running" | "done" | "error";
type InputMode = "quick" | "text";

const STEP_LABELS: Record<StepId, string> = {
  analyze: "1 · Atıklar çözümleniyor",
  design: "2 · Eser tasarlanıyor",
  instruction: "3 · Yapım talimatı yazılıyor",
  render: "4 · Görsel üretiliyor",
};

const consumedAutoStartTokens = new Set<number>();

const postJson = async (url: string, body: unknown) => {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error(`${url} başarısız`);
  return data;
};

export default function AtelierStudio({
  onBack,
  initialStyle,
  initialMode = "quick",
  initialQuickSelection = {},
  initialFreeText = "",
  initialTheme = "",
  initialGenerateIdeas = false,
  autoStart = false,
  autoStartToken,
}: AtelierStudioProps) {
  const [mode, setMode] = useState<InputMode>(initialMode);
  const [quickSelection, setQuickSelection] = useState<Record<string, number>>(initialQuickSelection);
  const [freeText, setFreeText] = useState(initialFreeText);
  const [style, setStyle] = useState<ProductStyle>(initialStyle ?? DEFAULT_STYLE);
  const [customTheme, setCustomTheme] = useState(initialTheme);
  const [generateIdeas, setGenerateIdeas] = useState(initialGenerateIdeas);
  const [ideasRequested, setIdeasRequested] = useState(false);

  const [steps, setSteps] = useState<Record<StepId, StepStatus>>({
    analyze: "pending",
    design: "pending",
    instruction: "pending",
    render: "pending",
  });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<WastePipelineResult | null>(null);
  const [error, setError] = useState<string>("");

  // Ajan çıktı izleyicileri (sol panelde canlı görüntüleme için)
  const [parsedInventory, setParsedInventory] = useState<WasteInventory | null>(null);
  const [generatedDesign, setGeneratedDesign] = useState<ArtworkDesign | null>(null);
  const [generatedProspectus, setGeneratedProspectus] = useState<Prospectus | null>(null);
  const [generatedIdeas, setGeneratedIdeas] = useState<AlternativeIdea[] | null>(null);
  const [optimizedPrompt, setOptimizedPrompt] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageSource, setImageSource] = useState<string | null>(null);
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({
    analyze: false,
    design: false,
    instruction: false,
    visual_prompt: false,
    render: false,
    ideas: false,
  });

  const canGenerate =
    mode === "quick" ? Object.keys(quickSelection).length > 0 : freeText.trim().length > 0;

  const setStep = (id: StepId, status: StepStatus) =>
    setSteps((prev) => ({ ...prev, [id]: status }));

  const resetSteps = () => {
    setSteps({ analyze: "pending", design: "pending", instruction: "pending", render: "pending" });
    setParsedInventory(null);
    setGeneratedDesign(null);
    setGeneratedProspectus(null);
    setGeneratedIdeas(null);
    setOptimizedPrompt(null);
    setImageUrl(null);
    setImageSource(null);
  };

  /** Ortak pipeline: envanter + stil + tema → tasarım → talimat → görsel. */
  const runPipeline = async (
    inventory: WasteInventory,
    chosenStyle: ProductStyle,
    isExample: boolean,
    themeValue: string,
    withIdeas: boolean
  ) => {
    setIdeasRequested(withIdeas);
    // 2. design
    setStep("design", "running");
    const dRes = await postJson("/api/agent/design", { inventory, style: chosenStyle, theme: themeValue });
    const design: ArtworkDesign = dRes.design;
    setGeneratedDesign(design);
    setStep("design", "done");

    // 3. instruction
    setStep("instruction", "running");
    const iRes = await postJson("/api/agent/instruction", { inventory, design });
    const prospectus: Prospectus = iRes.prospectus;
    setGeneratedProspectus(prospectus);
    setStep("instruction", "done");

    // 3.5 alternatif fikirler — sadece kullanıcı istediyse çalışır (zamandan tasarruf)
    let alternative_ideas: AlternativeIdea[] | undefined;
    if (withIdeas) {
      try {
        const ideasRes = await postJson("/api/agent/ideas", {
          inventory,
          design,
          style: chosenStyle,
          theme: themeValue,
        });
        alternative_ideas = ideasRes.ideas?.ideas ?? undefined;
        setGeneratedIdeas(alternative_ideas ?? null);
      } catch {
        // alternatif fikir opsiyoneldir; sessizce geç
      }
    }

    // 4. render (assemblage)
    setStep("render", "running");
    let artwork_url: string | undefined;
    let flux_prompt: string | undefined;
    let detected_unentered_materials: string[] | undefined;
    let detected_missing_materials: string[] | undefined;
    let realism_issues: string[] | undefined;
    let realism_score: number | undefined;
    let material_fidelity_score: number | undefined;
    let image_quality_pass: boolean | undefined;
    try {
      const gRes = await postJson("/api/agent/generate-image", {
        mode: "assemblage",
        inventory,
        design,
        style: chosenStyle,
        theme: themeValue,
      });
      artwork_url = gRes.image_url ?? undefined;
      flux_prompt = gRes.flux_prompt ?? undefined;
      detected_unentered_materials = gRes.detected_unentered_materials ?? undefined;
      detected_missing_materials = gRes.detected_missing_materials ?? undefined;
      realism_issues = gRes.realism_issues ?? undefined;
      realism_score = gRes.realism_score ?? undefined;
      material_fidelity_score = gRes.material_fidelity_score ?? undefined;
      image_quality_pass = gRes.image_quality_pass ?? undefined;
      
      setOptimizedPrompt(flux_prompt ?? null);
      setImageUrl(artwork_url ?? null);
      setImageSource(gRes.source ?? null);
      setStep("render", artwork_url ? "done" : "error");
    } catch {
      setStep("render", "error"); // görsel başarısız → sonuç yine gösterilir
    }

    setResult({
      inventory,
      style: chosenStyle,
      design,
      prospectus,
      artwork_url,
      flux_prompt,
      is_example: isExample,
      created_at: new Date().toISOString(),
      detected_unentered_materials,
      detected_missing_materials,
      realism_issues,
      realism_score,
      material_fidelity_score,
      image_quality_pass,
      alternative_ideas,
    });
  };

  const handleGenerate = async () => {
    setBusy(true);
    setError("");
    setResult(null);
    resetSteps();
    try {
      // 1. analyze
      setStep("analyze", "running");
      const payload =
        mode === "quick"
          ? { mode: "selection", selection: Object.entries(quickSelection).map(([id, qty]) => ({ id, qty })) }
          : { mode: "freetext", text: freeText };
      const aRes = await postJson("/api/agent/analyze-waste", payload);
      const inventory: WasteInventory = aRes.inventory;
      if (!inventory.items.length) throw new Error("Hiç malzeme bulunamadı. Girişini kontrol et.");
      setParsedInventory(inventory);
      setStep("analyze", "done");
      await runPipeline(inventory, style, false, customTheme, generateIdeas);
    } catch (e: any) {
      setError(e?.message ?? "Bir hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  const handleExample = async () => {
    setBusy(true);
    setError("");
    setResult(null);
    resetSteps();
    try {
      setStep("analyze", "running");
      const ex = await postJson("/api/example", {});
      const inventory: WasteInventory = ex.inventory;
      const exStyle: ProductStyle = ex.style ?? style;
      const exTheme: string = ex.theme ?? "";

      // UI girdilerini doldur
      setStyle(exStyle);
      setCustomTheme(exTheme);
      
      // Hızlı seçim envanter listesini UI'a aktar
      const selectionRecord: Record<string, number> = {};
      for (const item of inventory.items) {
        selectionRecord[item.id] = item.qty;
      }
      setQuickSelection(selectionRecord);
      setMode("quick");
      setFreeText("");

      setParsedInventory(inventory);
      setStep("analyze", "done");
      await runPipeline(inventory, exStyle, true, exTheme, generateIdeas);
    } catch (e: any) {
      setError(e?.message ?? "Bir hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  const startOver = () => {
    setResult(null);
    setError("");
    resetSteps();
  };

  useEffect(() => {
    if (autoStart && autoStartToken !== undefined && !consumedAutoStartTokens.has(autoStartToken)) {
      consumedAutoStartTokens.add(autoStartToken);
      handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, autoStartToken]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-sm-base">
      {/* Header */}
      <header className="h-16 border-b border-sm-border flex items-center justify-between px-6 bg-sm-panel shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-sm-muted hover:text-sm-gold transition-colors p-2 border border-sm-border bg-sm-sidebar rounded-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex flex-col">
            <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-sm-muted opacity-60">
              AsamblajAI
            </span>
            <span className="text-sm font-serif italic text-white">AsamblajAI Atölyesi</span>
          </div>
        </div>
        {result && (
          <button
            onClick={startOver}
            className="inline-flex items-center gap-2 border border-sm-border-light hover:border-sm-gold hover:text-sm-gold text-sm-muted px-4 py-2 text-[10px] font-mono uppercase tracking-[0.2em] rounded-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Yeniden
          </button>
        )}
      </header>

      {/* Main Split Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Sidebar: AI Agent Pipeline Tracker */}
        {(busy || result) && (
          <aside className="w-full lg:w-96 border-b lg:border-b-0 lg:border-r border-sm-border bg-sm-panel/40 flex flex-col overflow-hidden shrink-0">
            <div className="p-4 border-b border-sm-border bg-sm-sidebar/20 flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-gold">
                AI AGENT PIPELINE
              </span>
              {busy ? (
                <div className="w-1.5 h-1.5 bg-sm-gold rounded-full animate-ping" />
              ) : (
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              <p className="text-[10px] text-sm-muted leading-relaxed font-mono">
                Aşağıda, sıfır atık sanat tasarımı ve görsel üretim sürecinde aktif ajanların girdi okuma, karar verme ve çıktı üretme adımlarını canlı olarak izleyebilirsiniz.
              </p>
              
              <div className="space-y-3">
                {/* 1. Waste Analyzer Agent */}
                <div className="border border-sm-border bg-sm-sidebar/10 rounded-sm p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[11px] font-semibold text-white font-mono">1. Waste Analyzer Agent</h4>
                      <p className="text-[9px] text-sm-muted">Atık Çözümleme ve Kanonizasyon</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {parsedInventory && (
                        <button
                          onClick={() => setExpandedSteps(prev => ({ ...prev, analyze: !prev.analyze }))}
                          className="text-[9px] font-mono text-sm-gold hover:underline cursor-pointer"
                        >
                          {expandedSteps.analyze ? "[-] Gizle" : "[+] Göster"}
                        </button>
                      )}
                      <span className="w-2 h-2 rounded-full shrink-0 mt-1">
                        {steps.analyze === "running" && <span className="block w-2 h-2 bg-sm-gold rounded-full animate-pulse" />}
                        {steps.analyze === "done" && <span className="block w-2 h-2 bg-green-500 rounded-full" />}
                        {steps.analyze === "error" && <span className="block w-2 h-2 bg-red-500 rounded-full" />}
                        {steps.analyze === "pending" && <span className="block w-2 h-2 bg-sm-dark rounded-full border border-sm-border" />}
                      </span>
                    </div>
                  </div>
                  {expandedSteps.analyze && parsedInventory && (
                    <pre className="text-[9px] font-mono p-2 bg-black/60 rounded text-sm-text overflow-x-auto max-h-48 custom-scrollbar">
                      {JSON.stringify(parsedInventory, null, 2)}
                    </pre>
                  )}
                </div>

                {/* 2. Form Design Agent */}
                <div className="border border-sm-border bg-sm-sidebar/10 rounded-sm p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[11px] font-semibold text-white font-mono">2. Form Design Agent</h4>
                      <p className="text-[9px] text-sm-muted">Sanatsal Tasarım ve Metafor Kurgusu</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {generatedDesign && (
                        <button
                          onClick={() => setExpandedSteps(prev => ({ ...prev, design: !prev.design }))}
                          className="text-[9px] font-mono text-sm-gold hover:underline cursor-pointer"
                        >
                          {expandedSteps.design ? "[-] Gizle" : "[+] Göster"}
                        </button>
                      )}
                      <span className="w-2 h-2 rounded-full shrink-0 mt-1">
                        {steps.design === "running" && <span className="block w-2 h-2 bg-sm-gold rounded-full animate-pulse" />}
                        {steps.design === "done" && <span className="block w-2 h-2 bg-green-500 rounded-full" />}
                        {steps.design === "error" && <span className="block w-2 h-2 bg-red-500 rounded-full" />}
                        {steps.design === "pending" && <span className="block w-2 h-2 bg-sm-dark rounded-full border border-sm-border" />}
                      </span>
                    </div>
                  </div>
                  {expandedSteps.design && generatedDesign && (
                    <pre className="text-[9px] font-mono p-2 bg-black/60 rounded text-sm-text overflow-x-auto max-h-48 custom-scrollbar">
                      {JSON.stringify(generatedDesign, null, 2)}
                    </pre>
                  )}
                </div>

                {/* 3. Instruction Agent */}
                <div className="border border-sm-border bg-sm-sidebar/10 rounded-sm p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[11px] font-semibold text-white font-mono">3. Instruction Agent</h4>
                      <p className="text-[9px] text-sm-muted">Yapım ve Kurulum Prospektüsü</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {generatedProspectus && (
                        <button
                          onClick={() => setExpandedSteps(prev => ({ ...prev, instruction: !prev.instruction }))}
                          className="text-[9px] font-mono text-sm-gold hover:underline cursor-pointer"
                        >
                          {expandedSteps.instruction ? "[-] Gizle" : "[+] Göster"}
                        </button>
                      )}
                      <span className="w-2 h-2 rounded-full shrink-0 mt-1">
                        {steps.instruction === "running" && <span className="block w-2 h-2 bg-sm-gold rounded-full animate-pulse" />}
                        {steps.instruction === "done" && <span className="block w-2 h-2 bg-green-500 rounded-full" />}
                        {steps.instruction === "error" && <span className="block w-2 h-2 bg-red-500 rounded-full" />}
                        {steps.instruction === "pending" && <span className="block w-2 h-2 bg-sm-dark rounded-full border border-sm-border" />}
                      </span>
                    </div>
                  </div>
                  {expandedSteps.instruction && generatedProspectus && (
                    <pre className="text-[9px] font-mono p-2 bg-black/60 rounded text-sm-text overflow-x-auto max-h-48 custom-scrollbar">
                      {JSON.stringify(generatedProspectus, null, 2)}
                    </pre>
                  )}
                </div>

                {/* 4. Visual Prompt Agent */}
                <div className="border border-sm-border bg-sm-sidebar/10 rounded-sm p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[11px] font-semibold text-white font-mono">4. Visual Prompt Agent</h4>
                      <p className="text-[9px] text-sm-muted">FLUX Prompt Optimizasyonu</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {optimizedPrompt && (
                        <button
                          onClick={() => setExpandedSteps(prev => ({ ...prev, visual_prompt: !prev.visual_prompt }))}
                          className="text-[9px] font-mono text-sm-gold hover:underline cursor-pointer"
                        >
                          {expandedSteps.visual_prompt ? "[-] Gizle" : "[+] Göster"}
                        </button>
                      )}
                      <span className="w-2 h-2 rounded-full shrink-0 mt-1">
                        {steps.render === "running" && !optimizedPrompt && <span className="block w-2 h-2 bg-sm-gold rounded-full animate-pulse" />}
                        {optimizedPrompt && <span className="block w-2 h-2 bg-green-500 rounded-full" />}
                        {steps.render === "error" && !optimizedPrompt && <span className="block w-2 h-2 bg-red-500 rounded-full" />}
                        {steps.render === "pending" && <span className="block w-2 h-2 bg-sm-dark rounded-full border border-sm-border" />}
                      </span>
                    </div>
                  </div>
                  {expandedSteps.visual_prompt && optimizedPrompt && (
                    <pre className="text-[9px] font-mono p-2 bg-black/60 rounded text-sm-text overflow-x-auto max-h-48 custom-scrollbar">
                      {JSON.stringify({ flux_prompt: optimizedPrompt }, null, 2)}
                    </pre>
                  )}
                </div>

                {/* 5. Image Generator (Flux) */}
                <div className="border border-sm-border bg-sm-sidebar/10 rounded-sm p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[11px] font-semibold text-white font-mono">5. Image Generator (Flux)</h4>
                      <p className="text-[9px] text-sm-muted">Eser Görselleştirme Motoru</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {imageUrl && (
                        <button
                          onClick={() => setExpandedSteps(prev => ({ ...prev, render: !prev.render }))}
                          className="text-[9px] font-mono text-sm-gold hover:underline cursor-pointer"
                        >
                          {expandedSteps.render ? "[-] Gizle" : "[+] Göster"}
                        </button>
                      )}
                      <span className="w-2 h-2 rounded-full shrink-0 mt-1">
                        {steps.render === "running" && <span className="block w-2 h-2 bg-sm-gold rounded-full animate-pulse" />}
                        {steps.render === "done" && <span className="block w-2 h-2 bg-green-500 rounded-full" />}
                        {steps.render === "error" && <span className="block w-2 h-2 bg-red-500 rounded-full" />}
                        {steps.render === "pending" && <span className="block w-2 h-2 bg-sm-dark rounded-full border border-sm-border" />}
                      </span>
                    </div>
                  </div>
                  {expandedSteps.render && imageUrl && (
                    <pre className="text-[9px] font-mono p-2 bg-black/60 rounded text-sm-text overflow-x-auto max-h-48 custom-scrollbar">
                      {JSON.stringify({ image_url: imageUrl.startsWith("data:") ? "data:image/jpeg;base64,...(inlined)" : imageUrl, source: imageSource }, null, 2)}
                    </pre>
                  )}
                </div>

                {/* 6. Ideas Agent (Alternatif Fikirler) */}
                <div className="border border-sm-border bg-sm-sidebar/10 rounded-sm p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[11px] font-semibold text-white font-mono">6. Ideas Agent</h4>
                      <p className="text-[9px] text-sm-muted">
                        {ideasRequested ? "Alternatif Fikir Çeşitleme" : "Alternatif Fikir Çeşitleme (pas geçildi)"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {ideasRequested && generatedIdeas && generatedIdeas.length > 0 && (
                        <button
                          onClick={() => setExpandedSteps(prev => ({ ...prev, ideas: !prev.ideas }))}
                          className="text-[9px] font-mono text-sm-gold hover:underline cursor-pointer"
                        >
                          {expandedSteps.ideas ? "[-] Gizle" : "[+] Göster"}
                        </button>
                      )}
                      <span className="w-2 h-2 rounded-full shrink-0 mt-1">
                        {ideasRequested && busy && steps.instruction === "done" && !generatedIdeas && <span className="block w-2 h-2 bg-sm-gold rounded-full animate-pulse" />}
                        {ideasRequested && generatedIdeas && generatedIdeas.length > 0 && <span className="block w-2 h-2 bg-green-500 rounded-full" />}
                        {(!ideasRequested || (!busy && !generatedIdeas)) && <span className="block w-2 h-2 bg-sm-dark rounded-full border border-sm-border" />}
                      </span>
                    </div>
                  </div>
                  {expandedSteps.ideas && generatedIdeas && generatedIdeas.length > 0 && (
                    <pre className="text-[9px] font-mono p-2 bg-black/60 rounded text-sm-text overflow-x-auto max-h-48 custom-scrollbar">
                      {JSON.stringify(generatedIdeas, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Right Area: Workspace / Results */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto w-full px-6 py-8 space-y-8">
            {!result && (
              <>
                {/* Stil seçimi */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold">
                      1 · Sanatçı Stili (Opsiyonel)
                    </h3>
                    {style.id !== "freeform" && (
                      <button
                        onClick={() => setStyle(DEFAULT_STYLE)}
                        className="text-[9px] font-mono text-sm-muted hover:text-sm-gold cursor-pointer"
                      >
                        Seçimi Temizle
                      </button>
                    )}
                  </div>
                  <StyleSelector selected={style} onSelect={setStyle} />
                </section>

                {/* Kavramsal Tema / Sanatsal Niyet Girişi */}
                <section className="space-y-3">
                  <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold">
                    2 · Kavramsal Tema / Sanatsal Niyet (Opsiyonel)
                  </h3>
                  <div className="relative">
                    <input
                      type="text"
                      value={customTheme}
                      onChange={(e) => setCustomTheme(e.target.value)}
                      placeholder="Örn: Zamanın çürümesi, bellek kapıları, yalnızlık veya doğanın çığlığı..."
                      className="w-full bg-sm-sidebar/40 border border-sm-border-light text-white text-xs px-4 py-3 rounded-sm focus:outline-none focus:border-sm-gold transition-colors font-mono"
                    />
                  </div>
                </section>

                {/* Atık girişi */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold">
                      3 · Elindeki Atıklar
                    </h3>
                    <div className="flex gap-1">
                      {(["quick", "text"] as InputMode[]).map((m) => (
                        <button
                          key={m}
                          onClick={() => setMode(m)}
                          className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
                            mode === m
                              ? "border-sm-gold text-sm-gold bg-sm-gold-soft"
                              : "border-sm-border-light text-sm-muted hover:text-sm-text"
                          }`}
                        >
                          {m === "quick" ? "Hızlı Seçim" : "Serbest Metin"}
                        </button>
                      ))}
                    </div>
                  </div>
                  {mode === "quick" ? (
                    <WasteQuickPick selection={quickSelection} onChange={setQuickSelection} />
                  ) : (
                    <WasteInput value={freeText} onChange={setFreeText} />
                  )}
                </section>

                {/* Üret */}
                <section className="space-y-4">
                  {/* Opsiyonel: alternatif fikirler */}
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
                          : "border-sm-border-light bg-sm-sidebar/40 group-hover:border-sm-gold/50"
                      }`}
                    >
                      {generateIdeas && <Check className="w-3 h-3 text-black" />}
                    </span>
                    <span className="text-[11px] font-mono leading-relaxed text-sm-muted group-hover:text-sm-text transition-colors">
                      Alternatif fikirler de üret{" "}
                      <span className="opacity-60">— aynı atıklarla başka eser önerileri. Kapalıysa o ajan çalışmaz, üretim daha hızlı biter.</span>
                    </span>
                  </label>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      disabled={!canGenerate || busy}
                      onClick={handleGenerate}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-sm-gold bg-sm-gold text-black hover:bg-transparent hover:text-sm-gold disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
                    >
                      {busy ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Oluşturuluyor...
                        </>
                      ) : (
                        <>
                          Eser Tasarla ve Görselleştir
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleExample}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-sm-border hover:border-sm-gold/50 text-sm-muted hover:text-sm-gold disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs font-bold uppercase tracking-wider rounded-sm bg-sm-panel/40 cursor-pointer"
                    >
                      Rastgele Örnek Üret
                    </button>
                  </div>
                  {!canGenerate && !busy && (
                    <p className="text-[10px] font-mono text-sm-muted text-center">
                      Atık malzemelerini seç veya yaz — ya da "Rastgele Örnek Üret"e basarak hazır bir kurguyu çalıştır.
                    </p>
                  )}
                </section>

                {error && (
                  <div className="border border-red-900/50 bg-red-900/10 text-red-300 text-xs font-mono p-4 rounded-sm">
                    {error}
                  </div>
                )}
              </>
            )}

            {result && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <AssemblyResult result={result} />
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
