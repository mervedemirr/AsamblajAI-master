import { useState } from "react";
import { FullPipelineResult, THEMES } from "../lib/types";

/**
 * Pipeline'ın varış noktası: süreç görselleştirmesi (triptik board) değil,
 * tüm bağlamdan sentezlenen TEK, bütünlüklü asıl eser.
 */
export default function MasterpieceReveal({ result }: { result: FullPipelineResult }) {
  const { masterpiece, theme, domain, flux_prompt } = result;
  const artworkUrl = result.artwork_url ?? masterpiece.artwork_url;
  const themeMeta = THEMES[theme];
  const fluxText = flux_prompt?.flux_prompt || masterpiece.visual_prompt;

  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const showError = errored || !artworkUrl;
  const canDownload = !!artworkUrl && !errored;

  const handleDownload = async () => {
    if (!artworkUrl) return;
    const slug =
      (masterpiece.title || "synthetic-master")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "synthetic-master";

    setDownloading(true);
    try {
      const res = await fetch(artworkUrl);
      const blob = await res.blob();
      const ext = blob.type.includes("png")
        ? "png"
        : blob.type.includes("webp")
        ? "webp"
        : "jpg";
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = `${slug}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      // Fallback (ör. cross-origin fetch engellenirse): doğrudan aç
      const a = document.createElement("a");
      a.href = artworkUrl;
      a.download = `${slug}.jpg`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Section eyebrow */}
      <div className="flex items-center gap-3 mb-8">
        <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-sm-gold">
          The Work Itself
        </span>
        <div className="flex-1 h-px bg-sm-border" />
        <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-muted">
          {themeMeta.tr} · {domain}
        </span>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Artwork */}
        <div className="w-full md:w-[55%] shrink-0">
          <div className="relative border border-sm-gold/30 bg-sm-panel p-2 shadow-2xl">
            <span className="absolute -top-px -left-px w-3 h-3 border-t border-l border-sm-gold" />
            <span className="absolute -top-px -right-px w-3 h-3 border-t border-r border-sm-gold" />
            <span className="absolute -bottom-px -left-px w-3 h-3 border-b border-l border-sm-gold" />
            <span className="absolute -bottom-px -right-px w-3 h-3 border-b border-r border-sm-gold" />

            <div className="relative w-full aspect-[4/5] bg-sm-base overflow-hidden">
              {!loaded && !showError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="w-10 h-10 rounded-full border border-sm-gold/40 flex items-center justify-center">
                    <div className="w-2 h-2 bg-sm-gold rounded-full animate-pulse" />
                  </div>
                  <p className="text-[10px] font-mono tracking-[0.25em] uppercase text-sm-muted">
                    Eser dokunuyor…
                  </p>
                </div>
              )}

              {artworkUrl && !errored && (
                <img
                  src={artworkUrl}
                  alt={masterpiece.title}
                  onLoad={() => setLoaded(true)}
                  onError={() => setErrored(true)}
                  className={`w-full h-full object-cover transition-opacity duration-1000 ${
                    loaded ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}

              {showError && (
                <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                  <p className="text-[11px] font-mono text-sm-muted leading-relaxed max-w-xs">
                    Eser görseli üretilemedi — kavramsal çekirdek ve prompt yanda korunuyor.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Statement */}
        <div className="flex-1 flex flex-col gap-6 pt-2">
          <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-muted">
            {masterpiece.medium}
          </p>

          <h2 className="text-3xl md:text-4xl font-serif italic text-white leading-[1.1] tracking-tight">
            {masterpiece.title}
          </h2>

          <p className="text-sm md:text-base font-serif italic text-sm-gold/90 leading-relaxed border-l border-sm-gold pl-5">
            {masterpiece.central_image}
          </p>

          <p className="text-[12px] leading-relaxed text-sm-muted">
            {masterpiece.artist_statement}
          </p>

          {canDownload && (
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="group/dl mt-1 inline-flex items-center gap-2.5 self-start border border-sm-gold bg-sm-gold/10 px-5 py-2.5 text-[10px] font-mono tracking-[0.25em] uppercase text-sm-gold transition-colors hover:bg-sm-gold hover:text-sm-base disabled:opacity-50 disabled:cursor-wait"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={downloading ? "animate-pulse" : "transition-transform group-hover/dl:translate-y-0.5"}
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {downloading ? "İndiriliyor…" : "Eseri İndir"}
            </button>
          )}

          <details className="group mt-2">
            <summary className="cursor-pointer list-none flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] uppercase text-sm-muted hover:text-sm-gold transition-colors">
              <span className="group-open:rotate-90 transition-transform">▸</span>
              Optimize Edilmiş FLUX Promptu
            </summary>

            <p className="mt-4 text-[9px] font-mono tracking-[0.25em] uppercase text-sm-gold/70">
              English prompt → FLUX.1
            </p>
            <code className="mt-2 block border border-sm-border-inner bg-sm-panel p-4 text-[11px] font-mono leading-relaxed text-sm-muted">
              {fluxText}
            </code>

            {flux_prompt?.negative_prompt && (
              <>
                <p className="mt-4 text-[9px] font-mono tracking-[0.25em] uppercase text-sm-muted/70">
                  Negative prompt
                </p>
                <code className="mt-2 block border border-sm-border-inner bg-sm-panel p-3 text-[10px] font-mono leading-relaxed text-sm-muted/80">
                  {flux_prompt.negative_prompt}
                </code>
              </>
            )}

            {flux_prompt && (
              <>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    ["Subject", flux_prompt.breakdown.subject],
                    ["Archetype Logic", flux_prompt.breakdown.archetype_logic],
                    ["Domain Signal", flux_prompt.breakdown.domain_signal],
                    ["Evolution Tension", flux_prompt.breakdown.evolution_tension],
                    ["Theme (Atmosphere)", flux_prompt.breakdown.theme_atmosphere],
                    ["Composition", flux_prompt.breakdown.composition],
                    ["Style / Medium", flux_prompt.breakdown.style_medium],
                    ["Lighting / Color", flux_prompt.breakdown.lighting_color],
                  ].map(([label, value]) => (
                    <div key={label} className="border border-sm-border-inner bg-sm-panel/60 p-2.5">
                      <p className="text-[9px] font-mono tracking-[0.2em] uppercase text-sm-gold/60">{label}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-sm-muted">{value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 border-l border-sm-gold pl-4 text-[11px] italic leading-relaxed text-sm-muted">
                  {flux_prompt.balance_rationale}
                </p>
              </>
            )}
          </details>
        </div>
      </div>
    </div>
  );
}
