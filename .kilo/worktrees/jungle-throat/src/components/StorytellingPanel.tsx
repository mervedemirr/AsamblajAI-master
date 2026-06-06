import { motion } from "motion/react";
import { Storytelling } from "../lib/types";

interface StorytellingPanelProps {
  storytelling: Storytelling;
  artworkTitle: string;
}

const chapters: {
  key: keyof Storytelling;
  label: string;
  index: string;
}[] = [
  { key: "master_origin",       label: "Kök",           index: "I"   },
  { key: "conceptual_frame",    label: "Çerçeve",       index: "II"  },
  { key: "evolution_narrative", label: "Dönüşüm",       index: "III" },
  { key: "artwork_genesis",     label: "Eserin Doğuşu", index: "IV"  },
  { key: "closing_question",    label: "Açık Soru",     index: "V"   },
];

export default function StorytellingPanel({ storytelling, artworkTitle }: StorytellingPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-10">
        <div>
          <p className="text-[9px] font-mono tracking-[0.35em] uppercase text-sm-gold/60 mb-2">
            Narrative Archive
          </p>
          <h3 className="text-lg font-serif italic text-white tracking-tight leading-snug max-w-lg">
            {artworkTitle}
          </h3>
        </div>
        <div className="shrink-0 ml-4 text-right">
          <p className="text-[8px] font-mono tracking-[0.25em] uppercase text-sm-muted/50">
            Kavramsal Anlatı
          </p>
          <p className="text-[8px] font-mono text-sm-muted/30 mt-0.5">
            {chapters.length} bölüm
          </p>
        </div>
      </div>

      {/* Chapters */}
      <div className="space-y-0 divide-y divide-sm-border-inner">
        {chapters.map(({ key, label, index }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="group py-7 grid grid-cols-[3rem_1fr] gap-6 items-start"
          >
            {/* Chapter marker */}
            <div className="text-right pt-0.5">
              <span className="text-[10px] font-mono text-sm-gold/40 group-hover:text-sm-gold/70 transition-colors duration-300 tracking-widest">
                {index}
              </span>
            </div>

            {/* Content */}
            <div>
              <p className="text-[9px] font-mono tracking-[0.3em] uppercase text-sm-muted/50 mb-3">
                {label}
              </p>

              {key === "closing_question" ? (
                /* Final question — styled as a pull-quote */
                <blockquote className="border-l-2 border-sm-gold pl-5">
                  <p className="text-sm font-serif italic text-white leading-relaxed">
                    {storytelling[key]}
                  </p>
                </blockquote>
              ) : (
                <p className="text-[13px] leading-[1.75] text-sm-text font-serif">
                  {storytelling[key]}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bottom rule */}
      <div className="mt-6 h-px bg-gradient-to-r from-sm-gold/30 via-sm-border to-transparent" />
    </motion.div>
  );
}
