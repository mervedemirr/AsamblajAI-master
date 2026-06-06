import { FullPipelineResult } from "../lib/types";
import { getMasterReferenceImage, getMasterIndustrialReference, getMasterContemporaryReference } from "../lib/masters";

export default function TriptychPoster({ result }: { result: FullPipelineResult }) {
  const { artifact, critique } = result;
  // Phase 01: ustanın bu alandaki gerçek tarihsel eseri.
  const pastRef = getMasterReferenceImage(result.master, result.domain);
  // Phase 02: prensibi endüstri çağında sürdüren gerçek ustanın görseli.
  const industrialRef = getMasterIndustrialReference(result.master, result.domain);
  // Phase 03: ustanın ideolojisinin BUGÜN yaşadığı gerçek çağdaş eser/görsel.
  // Üretilen AI eseri BURADA YER ALMAZ — o yarının eseridir, ayrıca sergilenir.
  const contemporaryRef = getMasterContemporaryReference(result.master, result.domain);

  return (
    <div className="w-full h-full max-w-5xl mx-auto flex flex-col justify-start">
      {/* Background SVG simulation from design */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
        <svg width="600" height="600" viewBox="0 0 100 100" stroke="#C2A370" strokeWidth="0.1" fill="none">
          <circle cx="50" cy="50" r="45" />
          <path d="M10,50 L90,50 M50,10 L50,90 M20,20 L80,80 M20,80 L80,20" />
          <rect x="25" y="25" width="50" height="50" transform="rotate(45 50 50)" />
        </svg>
      </div>

      <div className="z-10 flex justify-between mb-8">
        <div>
          <h2 className="text-4xl md:text-5xl font-serif italic text-white mb-2 tracking-tight">{artifact.artifact_title}</h2>
          <p className="text-[10px] md:text-xs text-sm-gold tracking-[0.2em] uppercase">Synthesized Artefact Concept</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-mono text-sm-dark">LAT: 43.7696° N</p>
          <p className="text-[10px] font-mono text-sm-dark">LNG: 11.2558° E</p>
        </div>
      </div>

      {/* Generated Image Section */}
      {result.image_url && (
        <div className="z-10 mb-8 w-full flex justify-center">
          <div className="w-full max-w-3xl border border-sm-gold/20 bg-sm-panel p-2 shadow-2xl relative group">
            {/* Corner styling elements to make it premium */}
            <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-sm-gold"></div>
            <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-sm-gold"></div>
            <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-sm-gold"></div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-sm-gold"></div>
            
            <img 
              src={result.image_url} 
              alt={artifact.artifact_title} 
              className="w-full h-auto object-cover max-h-[480px] rounded-[2px]"
            />
          </div>
        </div>
      )}

      {/* Triptych Board */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 mb-8 h-auto min-h-[300px]">
        {/* Panel 1: Past */}
        <div className="flex-1 border border-sm-border-inner bg-sm-sidebar p-4 flex flex-col relative overflow-hidden group">
          <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80 group-hover:opacity-100 transition-opacity flex justify-between items-center">
            <span>Phase 01: Biological Seed</span>
            {pastRef && <span className="text-[8px] text-sm-gold/70 normal-case tracking-normal">● GERÇEK ESER</span>}
          </span>
          {pastRef ? (
            <figure className="flex-1 flex flex-col border border-sm-border-light bg-black/40 overflow-hidden">
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                <img
                  src={pastRef.url}
                  alt={pastRef.title}
                  loading="lazy"
                  className="w-full h-full object-contain max-h-[260px]"
                />
              </div>
              <figcaption className="p-2 border-t border-sm-border-light bg-sm-panel/60">
                <p className="text-[10px] font-serif italic text-white leading-snug">{pastRef.title}</p>
                <p className="text-[8px] font-mono text-sm-muted uppercase tracking-[0.1em] mt-1">
                  {pastRef.attribution}
                </p>
              </figcaption>
            </figure>
          ) : (
            <div className="flex-1 flex items-center justify-center border border-dashed border-sm-border-light bg-sm-panel/50 p-6 text-center">
              <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.1em]">
                {artifact.visual_language.past_panel}
              </p>
            </div>
          )}
          <div className="absolute bottom-4 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-sm-border-light to-transparent opacity-20"></div>
        </div>

        {/* Panel 2: Industrial */}
        <div className="flex-1 border border-sm-border-inner bg-sm-panel p-4 flex flex-col relative overflow-hidden group shadow-2xl">
          <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80 group-hover:opacity-100 transition-opacity flex justify-between items-center">
            <span>Phase 02: Industrial Blueprint</span>
            {industrialRef && <span className="text-[8px] text-sm-gold/70 normal-case tracking-normal">● GERÇEK ESER</span>}
          </span>
          {industrialRef ? (
            <figure className="flex-1 flex flex-col border border-sm-border-light bg-black/40 overflow-hidden">
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                <img
                  src={industrialRef.url}
                  alt={industrialRef.title}
                  loading="lazy"
                  className="w-full h-full object-contain max-h-[260px]"
                />
              </div>
              <figcaption className="p-2 border-t border-sm-border-light bg-sm-panel/60">
                <p className="text-[10px] font-serif italic text-white leading-snug">{industrialRef.title}</p>
                <p className="text-[8px] font-mono text-sm-muted uppercase tracking-[0.1em] mt-1">
                  {industrialRef.attribution}
                </p>
              </figcaption>
            </figure>
          ) : (
            <div className="flex-1 flex items-center justify-center border border-dashed border-sm-border-light bg-sm-base/50 p-6 text-center">
              <p className="text-[11px] font-mono leading-relaxed text-sm-muted uppercase tracking-[0.1em]">
                 {artifact.visual_language.industrial_panel}
              </p>
            </div>
          )}
           <div className="absolute top-4 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-sm-border-light to-transparent opacity-20"></div>
        </div>

        {/* Panel 3: Today's Resonance — gerçek çağdaş eser, ideolojinin bugünkü tezahürü */}
        <div className="flex-1 border border-sm-border-inner bg-sm-sidebar p-4 flex flex-col relative overflow-hidden group">
          <span className="text-[10px] text-sm-gold uppercase tracking-[0.2em] mb-4 border-b border-sm-border pb-2 opacity-80 group-hover:opacity-100 transition-opacity flex justify-between items-center">
            <span>Phase 03: Today&apos;s Resonance</span>
            {contemporaryRef && <span className="text-[8px] text-sm-gold/70 normal-case tracking-normal">● GERÇEK ESER</span>}
          </span>
          {contemporaryRef ? (
            <figure className="flex-1 flex flex-col border border-sm-border-light bg-black/40 overflow-hidden">
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                <img
                  src={contemporaryRef.url}
                  alt={contemporaryRef.title}
                  loading="lazy"
                  className="w-full h-full object-contain max-h-[260px]"
                />
              </div>
              <figcaption className="p-2 border-t border-sm-border-light bg-sm-panel/60">
                <p className="text-[10px] font-serif italic text-white leading-snug">{contemporaryRef.title}</p>
                <p className="text-[8px] font-mono text-sm-muted uppercase tracking-[0.1em] mt-1">
                  {contemporaryRef.attribution}
                </p>
              </figcaption>
            </figure>
          ) : (
            <div className="flex-1 flex items-center justify-center border border-dashed border-sm-border-light bg-sm-panel/50 p-6 text-center">
              <p className="text-[11px] font-mono leading-relaxed text-sm-text uppercase tracking-[0.1em]">
                {artifact.visual_language.ai_panel}
              </p>
            </div>
          )}
          <div className="absolute bottom-4 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-sm-gold to-transparent opacity-30"></div>
        </div>
      </div>

      {/* Meta Grid below Triptych */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 z-10 shrink-0">
        <div className="p-5 border border-sm-border-inner bg-sm-panel shadow-sm">
          <span className="text-[10px] text-sm-gold uppercase tracking-widest block mb-3 border-b border-sm-border-inner pb-2">Generation Prompt</span>
          <code className="text-[10px] sm:text-[11px] font-mono leading-relaxed text-sm-muted block h-24 overflow-y-auto custom-scrollbar pr-2">
            {artifact.visual_prompt}
          </code>
        </div>
        <div className="p-5 border border-sm-border-inner bg-sm-panel shadow-sm flex flex-col justify-between">
          <span className="text-[10px] text-sm-gold uppercase tracking-widest block mb-3 border-b border-sm-border-inner pb-2">Manifesto Excerpt</span>
          <p className="text-xs sm:text-sm font-serif italic text-white leading-relaxed flex-1 flex items-center">
            "{artifact.manifesto}"
          </p>
        </div>
      </div>

      <div className="mt-8 border-t border-sm-border pt-6 z-10 grid grid-cols-1 md:grid-cols-2 gap-8 shrink-0">
        <div>
          <h3 className="text-[11px] uppercase tracking-[0.2em] text-sm-gold mb-3">Self-Critique</h3>
          <p className="text-[11px] leading-relaxed italic text-sm-muted font-serif">
            {critique.is_it_new} {critique.risk}
          </p>
        </div>
        <div>
          <h3 className="text-[11px] uppercase tracking-[0.2em] text-sm-gold mb-3 text-right">Terminal Inquiry</h3>
          <p className="text-[11px] font-serif italic text-white text-right border-r-2 border-sm-gold pr-3">
             "{critique.final_question}"
          </p>
        </div>
      </div>
    </div>
  );
}
