import { useState } from "react";
import { motion } from "motion/react";
import { ARCHETYPES } from "../lib/archetypes";
import { FullPipelineResult, THEMES } from "../lib/types";
import { Feather, Cog, Cpu, ArrowRight, Quote } from "lucide-react";

interface ArtifactGalleryProps {
  result: FullPipelineResult;
}

/** Tek, bütünlüklü sergi-galeri çıktısı. Hiçbir bölüm tekrar etmez. */
export default function ArtifactGallery({ result }: ArtifactGalleryProps) {
  const { genome, evolution, speculation, artifact, critique, image_url, theme, domain } = result;
  const themeMeta = THEMES[theme];
  const archetype = ARCHETYPES[result.master];
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const stages = evolution.industrial_evolution || [];
  const industrialStage = stages[1] ?? stages[stages.length - 1] ?? null;

  // Üç temsil — Kosuth'un üçlü mantığı
  const triptych = [
    {
      icon: <Feather className="w-4 h-4" />,
      phase: "01 — Tohum",
      era: `${archetype.period} · ${archetype.shortName}`,
      title: genome.historical_seed,
      body: genome.original_question,
    },
    {
      icon: <Cog className="w-4 h-4" />,
      phase: "02 — Endüstriyel Karşılık",
      era: industrialStage?.era ?? "Sanayi Çağı",
      title: industrialStage?.form ?? evolution.evolution_summary,
      body: industrialStage?.principle_shift ?? "",
    },
    {
      icon: <Cpu className="w-4 h-4" />,
      phase: "03 — AI Çağı Yorumu",
      era: speculation.ai_age_artifact.type,
      title: speculation.ai_age_artifact.title,
      body: speculation.ai_age_artifact.description,
    },
  ];

  const reflections = [
    { label: "Güç", body: critique.strength },
    { label: "Risk", body: critique.risk },
    { label: "Gerçekten Yeni mi?", body: critique.is_it_new },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-16 space-y-20">
      {/* ===== HEADER ===== */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 bg-sm-gold text-black text-[10px] font-bold tracking-[0.2em] uppercase">
            Tema · {themeMeta.tr}
          </span>
          <span className="px-3 py-1 border border-sm-border text-sm-gold text-[10px] font-mono tracking-[0.2em] uppercase">
            Alan · {domain}
          </span>
          <span className="px-3 py-1 border border-sm-border text-sm-muted text-[10px] font-mono tracking-[0.2em] uppercase">
            {archetype.name}
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-serif italic text-white leading-[1.05] tracking-tight">
          {artifact.artifact_title}
        </h1>

        <p className="text-[11px] font-mono tracking-[0.25em] uppercase text-sm-muted">
          Kavramsal Artifact · Tarihsel düşünce prensiplerinden türetilmiştir
        </p>

        {genome.theme_tension && (
          <p className="text-sm md:text-base font-serif italic text-sm-gold/90 max-w-3xl leading-relaxed border-l border-sm-gold pl-5">
            {genome.theme_tension}
          </p>
        )}
      </motion.header>

      {/* ===== HERO ARTWORK ===== */}
      <motion.section
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="space-y-5"
      >
        <div className="relative border border-sm-gold/30 bg-sm-panel p-2 shadow-2xl">
          {/* corner ticks */}
          <span className="absolute -top-px -left-px w-3 h-3 border-t border-l border-sm-gold" />
          <span className="absolute -top-px -right-px w-3 h-3 border-t border-r border-sm-gold" />
          <span className="absolute -bottom-px -left-px w-3 h-3 border-b border-l border-sm-gold" />
          <span className="absolute -bottom-px -right-px w-3 h-3 border-b border-r border-sm-gold" />

          <div className="relative w-full aspect-video bg-sm-base overflow-hidden">
            {/* shimmer while loading */}
            {!imgLoaded && !imgError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 rounded-full border border-sm-gold/40 flex items-center justify-center">
                  <div className="w-2 h-2 bg-sm-gold rounded-full animate-pulse" />
                </div>
                <p className="text-[10px] font-mono tracking-[0.25em] uppercase text-sm-muted">
                  Görsel sentezleniyor…
                </p>
              </div>
            )}

            {image_url && !imgError && (
              <img
                src={image_url}
                alt={artifact.artifact_title}
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover transition-opacity duration-1000 ${
                  imgLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            )}

            {imgError && (
              <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                <p className="text-[11px] font-mono text-sm-muted leading-relaxed max-w-md">
                  Görsel üretilemedi — kavramsal prompt aşağıda korunuyor.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* caption = conceptual question */}
        <p className="text-center text-sm md:text-base font-serif italic text-sm-text/80 max-w-3xl mx-auto leading-relaxed">
          “{speculation.ai_age_artifact.conceptual_question}”
        </p>
      </motion.section>

      {/* ===== MANIFESTO ===== */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="relative max-w-3xl mx-auto text-center"
      >
        <Quote className="w-6 h-6 text-sm-gold/60 mx-auto mb-6" />
        <p className="text-xl md:text-2xl font-serif italic text-white leading-relaxed">
          {artifact.manifesto}
        </p>
      </motion.section>

      {/* ===== EVOLUTION TRIPTYCH ===== */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="space-y-8"
      >
        <SectionHeading label="Düşüncenin Evrimi" sub="Tek prensibin üç çağdaki temsili" />

        <div className="grid md:grid-cols-3 gap-4 relative">
          {triptych.map((p, i) => (
            <div key={i} className="relative">
              <div className="h-full border border-sm-border-inner bg-sm-panel p-6 flex flex-col gap-4 hover:border-sm-gold/50 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-sm-gold">{p.icon}</span>
                  <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-sm-muted">
                    {p.phase}
                  </span>
                </div>
                <span className="text-[10px] font-mono tracking-[0.15em] uppercase text-sm-dark">
                  {p.era}
                </span>
                <h4 className="text-sm font-serif italic text-white leading-snug">
                  {p.title}
                </h4>
                {p.body && (
                  <p className="text-[11px] font-mono text-sm-muted leading-relaxed opacity-80 mt-auto">
                    {p.body}
                  </p>
                )}
              </div>
              {i < triptych.length - 1 && (
                <ArrowRight className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2 w-4 h-4 text-sm-gold/50 z-10" />
              )}
            </div>
          ))}
        </div>

        <p className="text-sm md:text-base font-serif italic text-sm-gold text-center max-w-3xl mx-auto leading-relaxed pt-2">
          {evolution.evolution_summary}
        </p>
      </motion.section>

      {/* ===== CRITICAL REFLECTION ===== */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="space-y-8"
      >
        <SectionHeading label="Eleştirel Yansıma" sub="Eserin kendi üzerine düşünmesi" />

        <div className="grid md:grid-cols-3 gap-4">
          {reflections.map((r) => (
            <div key={r.label} className="border-l-2 border-sm-gold/40 bg-sm-panel/50 pl-5 py-4 pr-4">
              <h5 className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-gold mb-3">
                {r.label}
              </h5>
              <p className="text-[12px] leading-relaxed text-sm-muted">{r.body}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* ===== FINAL INQUIRY ===== */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7 }}
        className="text-center py-10 border-t border-b border-sm-border"
      >
        <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-sm-gold">
          Nihai Soru
        </span>
        <p className="mt-6 text-2xl md:text-3xl font-serif italic text-white leading-relaxed max-w-4xl mx-auto">
          {critique.final_question}
        </p>
      </motion.section>

      {/* ===== VISUAL PROMPT (process transparency) ===== */}
      <details className="group max-w-3xl mx-auto">
        <summary className="cursor-pointer list-none flex items-center justify-center gap-2 text-[10px] font-mono tracking-[0.25em] uppercase text-sm-muted hover:text-sm-gold transition-colors">
          <span className="group-open:rotate-90 transition-transform">▸</span>
          Üretim Promptu &amp; Görsel Dil
        </summary>
        <div className="mt-6 space-y-5">
          <div className="border border-sm-border-inner bg-sm-panel p-5">
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-gold block mb-3">
              FLUX Prompt
            </span>
            <code className="text-[11px] font-mono leading-relaxed text-sm-muted block">
              {artifact.visual_prompt}
            </code>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <PromptMeta label="Renk Mantığı" body={artifact.visual_language.color_logic} />
            <PromptMeta label="Kompozisyon" body={artifact.visual_language.composition_logic} />
          </div>
        </div>
      </details>
    </div>
  );
}

function SectionHeading({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="flex items-center gap-4">
      <div>
        <h3 className="text-lg md:text-xl font-light tracking-[0.15em] text-white uppercase">
          {label}
        </h3>
        <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-muted opacity-70 mt-1">
          {sub}
        </p>
      </div>
      <div className="flex-1 h-px bg-sm-border" />
    </div>
  );
}

function PromptMeta({ label, body }: { label: string; body: string }) {
  return (
    <div className="border border-sm-border-inner bg-sm-panel p-4">
      <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-sm-gold block mb-2">
        {label}
      </span>
      <p className="text-[11px] font-mono text-sm-muted leading-relaxed">{body}</p>
    </div>
  );
}
