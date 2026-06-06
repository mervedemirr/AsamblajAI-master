import { ArrowLeft, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ARCHETYPES, getDomainMeta } from "../lib/archetypes";
import { DomainId, MasterId, ThemeId, FullPipelineResult, THEMES } from "../lib/types";
import AgentPipeline from "./AgentPipeline";
import MasterpieceReveal from "./MasterpieceReveal";
import TriptychPoster from "./TriptychPoster";
import StorytellingPanel from "./StorytellingPanel";
import ArtifactCard from "./ArtifactCard";

interface StudioPageProps {
  master: MasterId;
  domain: DomainId;
  theme: ThemeId;
  onBack: () => void;
}

export default function StudioPage({ master, domain, theme, onBack }: StudioPageProps) {
  const [pipelineState, setPipelineState] = useState<'idle' | 'running' | 'completed' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<FullPipelineResult | null>(null);

  const startPipeline = async () => {
    setPipelineState('running');
    setResult(null);
    setErrorMsg("");
  };

  const resetStudio = () => {
    setPipelineState('idle');
    setResult(null);
    setErrorMsg("");
  };

  useEffect(() => {
    // Auto-start on mount
    startPipeline();
  }, [master, domain, theme]);

  const archetype = ARCHETYPES[master];
  const domainMeta = getDomainMeta(master, domain);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-sm-base">
      {/* Top Header */}
      <header className="h-20 border-b border-sm-border flex items-center justify-between px-8 bg-sm-panel shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="text-sm-muted hover:text-sm-gold transition-colors flex items-center justify-center p-2 border border-sm-border bg-sm-sidebar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex flex-col">
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-muted opacity-50 mb-1">Active Archetype</span>
            <span className="text-sm font-serif italic tracking-wide text-white">{archetype.name}</span>
          </div>

          <div className="h-8 w-px bg-sm-border mx-2"></div>
          
          <div className="flex flex-col">
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-muted opacity-50 mb-1">Domain</span>
            <span className="text-xs font-mono font-medium tracking-widest text-sm-gold uppercase">{domainMeta.tr}</span>
          </div>
        </div>

        {pipelineState === 'completed' && (
          <button 
            onClick={startPipeline}
            className="border border-sm-gold bg-sm-gold text-black px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-transparent hover:text-sm-gold transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-3 h-3" />
            Evolve Next
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left/Top: Pipeline Terminal */}
        <aside
          className={`w-80 border-r border-sm-border bg-sm-sidebar flex flex-col transition-all duration-700 ease-in-out shrink-0 ${
            pipelineState === 'idle' ? 'opacity-0 w-0' : 'opacity-100 w-80'
          }`}
        >
          <AgentPipeline
            master={master}
            domain={domain}
            theme={theme}
            isRunning={pipelineState === 'running'}
            onComplete={(data) => {
              setResult(data);
              setPipelineState('completed');
            }}
            onError={(msg) => {
              setErrorMsg(msg);
              setPipelineState('error');
            }}
          />
        </aside>

        {/* Right/Bottom: Results Display or Domain Selector */}
        <section
          className={`flex-1 bg-sm-center relative flex flex-col transition-opacity duration-1000 ease-in-out ${
            pipelineState === 'completed'
              ? 'opacity-100'
              : 'opacity-0 hidden lg:flex items-center justify-center'
          }`}
        >
          {pipelineState === 'error' && (
            <div className="text-center space-y-6 m-auto p-12 border border-sm-border bg-sm-panel">
              <p className="text-[#ff6b6b] font-mono text-[11px] tracking-widest uppercase border-l-2 border-[#ff6b6b] pl-4 inline-block text-left">
                System Error<br />
                <br />
                <span className="text-sm-muted">{errorMsg}</span>
              </p>
              <div>
                <button
                  onClick={startPipeline}
                  className="px-6 py-3 bg-sm-base border border-sm-border-light hover:border-sm-gold hover:text-sm-gold transition-colors text-[10px] text-sm-muted font-mono uppercase tracking-[0.2em]"
                >
                  Retry Evolution
                </button>
              </div>
            </div>
          )}

          {pipelineState === 'completed' && result && (
            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col h-full w-full">
              {/* Scrollable Results Section */}
              <div className="px-8 py-12 space-y-16 max-w-5xl mx-auto w-full flex-1">
                
                {/* The actual, singular work — the arrival point of the whole pipeline */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="pb-16 border-b border-sm-border"
                >
                  <MasterpieceReveal result={result} />
                </motion.div>

                {/* Process visualization — real scraped reference images: master's original work, industrial successor, AI synthesis */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.05 }}
                  className="pb-16 border-b border-sm-border"
                >
                  <div className="flex items-center gap-3 mb-8 max-w-5xl mx-auto">
                    <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-sm-gold">
                      Process Visualization
                    </span>
                    <div className="flex-1 h-px bg-sm-border" />
                    <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-muted">
                      Concept Board · Not the Work
                    </span>
                  </div>
                  <TriptychPoster result={result} />
                </motion.div>

                {/* Storytelling — narrative layer that gives the artwork conceptual and emotional depth */}
                {result.storytelling && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.05 }}
                    className="pb-16 border-b border-sm-border"
                  >
                    <div className="flex items-center gap-3 mb-10 max-w-5xl mx-auto">
                      <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-sm-gold">
                        Storytelling
                      </span>
                      <div className="flex-1 h-px bg-sm-border" />
                      <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-muted">
                        Kavramsal Anlatı Katmanı
                      </span>
                    </div>
                    <StorytellingPanel
                      storytelling={result.storytelling}
                      artworkTitle={result.masterpiece?.title ?? result.artifact.artifact_title}
                    />
                  </motion.div>
                )}

                {/* Conceptual breakdown section header */}
                <div className="pt-4">
                  <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-sm-gold block mb-2">
                    Conceptual Genesis & Thinking Evolution
                  </span>
                  <p className="text-xs text-sm-muted font-mono leading-relaxed uppercase tracking-wider">
                    Arketip, tema ve alan arasındaki kavramsal uyum ve sentezlenen atlas yapısı.
                  </p>
                </div>

                {/* Arketip, Tema ve Alan Uyumu */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="border border-sm-border bg-sm-panel/40 p-6 md:p-8 space-y-6 relative overflow-hidden backdrop-blur-md rounded"
                >
                  <div className="flex items-center justify-between border-b border-sm-border pb-4">
                    <div>
                      <h3 className="text-lg font-serif italic text-white tracking-wide">
                        Arketip, Tema ve Alan Uyumu
                      </h3>
                      <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold mt-0.5">
                        Harmony of Archetype, Theme & Domain
                      </p>
                    </div>
                    <span className="text-[9px] font-mono text-sm-muted uppercase border border-sm-border px-2.5 py-1 bg-sm-sidebar/60 rounded-sm">
                      Conceptual Alignment
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Column 1: Archetype */}
                    <div className="space-y-3 p-5 border border-sm-border-inner bg-sm-sidebar/40 rounded flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono uppercase tracking-widest text-sm-dark">
                            01 · Arketip
                          </span>
                          <span className="text-[9px] font-mono text-sm-gold">{archetype.period}</span>
                        </div>
                        <h4 className="text-base font-serif italic text-white">{archetype.name}</h4>
                        <div className="space-y-1.5 pt-2">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-sm-muted block">Öz Prensipler:</span>
                          <ul className="space-y-1.5">
                            {result.genome.core_principles.map((principle, index) => (
                              <li key={index} className="text-xs text-sm-text flex items-start gap-2">
                                <span className="text-sm-gold mt-1.5 shrink-0 block w-1.5 h-1.5 bg-sm-gold rounded-full" />
                                <span>{principle}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Theme */}
                    <div className="space-y-3 p-5 border border-sm-border-inner bg-sm-sidebar/40 rounded flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono uppercase tracking-widest text-sm-dark">
                            02 · Tema
                          </span>
                          <span className="text-[9px] font-mono text-sm-gold uppercase">{THEMES[result.theme].tr}</span>
                        </div>
                        <h4 className="text-base font-serif italic text-white">Tarihsel Gerilim</h4>
                        <p className="text-xs text-sm-text leading-relaxed">
                          {THEMES[result.theme].essence}
                        </p>
                      </div>
                      {result.genome.theme_tension && (
                        <div className="border-t border-sm-border-inner pt-3 mt-2">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-sm-gold block mb-1">Kesişim Noktası:</span>
                          <p className="text-xs text-sm-text font-serif italic leading-relaxed">
                            "{result.genome.theme_tension}"
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Column 3: Domain */}
                    <div className="space-y-3 p-5 border border-sm-border-inner bg-sm-sidebar/40 rounded flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono uppercase tracking-widest text-sm-dark">
                            03 · Alan
                          </span>
                          <span className="text-[9px] font-mono text-sm-gold uppercase">{domainMeta.tr}</span>
                        </div>
                        <h4 className="text-base font-serif italic text-white">Somut Tohum</h4>
                        <div className="space-y-2.5 text-xs text-sm-text">
                          <div>
                            <span className="text-[9px] font-mono uppercase tracking-wider text-sm-muted block mb-0.5">Tarihsel Başlangıç:</span>
                            <span className="leading-relaxed">{result.genome.historical_seed}</span>
                          </div>
                        </div>
                      </div>
                      <div className="border-t border-sm-border-inner pt-3 mt-2">
                        <span className="text-[9px] font-mono uppercase tracking-wider text-sm-muted block mb-0.5">Orijinal Soru:</span>
                        <span className="text-xs text-sm-text italic leading-relaxed">"{result.genome.original_question}"</span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Geliştirilmiş Atlas Section */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  <ArtifactCard result={result} />
                </motion.div>
                
                {/* Start Over Button - Inside scroll container at the absolute bottom */}
                <div className="pt-8 pb-16 text-center border-t border-sm-border">
                  <button
                    onClick={resetStudio}
                    className="border border-sm-border-light hover:border-sm-gold hover:text-sm-gold text-sm-muted px-6 py-3 text-[10px] font-mono uppercase tracking-[0.2em] bg-sm-panel transition-all duration-300 flex items-center gap-2 mx-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Start Over
                  </button>
                </div>
              </div>
            </div>
          )}

          {pipelineState === 'idle' && (
            <div className="m-auto text-center flex flex-col items-center gap-6">
              <div className="w-12 h-12 rounded-full border border-sm-gold flex items-center justify-center">
                <div className="w-2 h-2 bg-sm-gold rounded-full animate-pulse" />
              </div>
              <div className="text-sm-muted font-serif italic text-lg tracking-wider">
                Select a domain to begin...
              </div>
            </div>
          )}

          {pipelineState === 'running' && (
            <div className="m-auto text-center flex flex-col items-center gap-6">
              <div className="w-12 h-12 rounded-full border border-sm-gold flex items-center justify-center">
                <div className="w-2 h-2 bg-sm-gold rounded-full animate-pulse" />
              </div>
              <div className="text-sm-muted font-serif italic text-lg tracking-wider">
                Analyzing original codex patterns...
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-10 bg-sm-panel border-t border-sm-border flex items-center px-8 justify-between text-[10px] font-mono tracking-wider text-[#444] shrink-0">
        <div className="flex gap-6">
          <span>ENGINE STATUS: {pipelineState === 'running' ? 'SYNTHESIZING' : pipelineState === 'completed' ? 'STABLE' : 'IDLE'}</span>
          <span>LATENCY: 14ms</span>
          <span>SYNTH_DEPTH: 0.92</span>
        </div>
        <div className="uppercase">
          © 2026 EVOLUTION ENGINE / CONCEPTUAL ART UNIT
        </div>
      </footer>
    </div>
  );
}
