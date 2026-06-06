import { motion } from "motion/react";
import { FullPipelineResult } from "../lib/types";
import { Award, Compass, Eye, ShieldAlert, Sparkles, HelpCircle } from "lucide-react";

interface ArtifactCardProps {
  result: FullPipelineResult;
}

export default function ArtifactCard({ result }: ArtifactCardProps) {
  const { artifact, critique, speculation } = result;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-12 border border-sm-border bg-sm-panel p-6 md:p-8 rounded relative overflow-hidden"
    >
      {/* Decorative Technical Background Elements */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-[0.02] pointer-events-none">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" className="text-sm-gold w-full h-full">
          <circle cx="50" cy="50" r="40" strokeWidth="0.5" />
          <path d="M50,0 L50,100 M0,50 L100,50" strokeWidth="0.5" />
        </svg>
      </div>

      {/* 1. Header Section */}
      <div className="border-b border-sm-border pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-sm-gold px-2 py-0.5 border border-sm-gold/20 bg-sm-gold/5 rounded-sm inline-block mb-2">
            Synthesized Conceptual Atlas
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white font-serif">
            {artifact.artifact_title}
          </h2>
          <p className="text-[10px] md:text-xs text-sm-muted uppercase tracking-widest mt-1">
            Tarihsel düşünce prensiplerinden türetilmiş kavramsal veri atlası
          </p>
        </div>
        <div className="text-left md:text-right font-mono text-[9px] text-sm-dark bg-sm-sidebar/60 border border-sm-border p-2 rounded">
          <div>ATLAS_TYPE: {speculation.ai_age_artifact.type}</div>
          <div>SYNTH_VER: v1.0.4-neural</div>
        </div>
      </div>

      {/* 2. Manifesto & Speculation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Manifesto */}
        <div className="space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-sm-gold flex items-center gap-2 border-b border-sm-border pb-2">
            <Compass className="w-3.5 h-3.5" />
            Kavramsal Manifesto
          </h3>
          <p className="text-lg leading-relaxed font-light text-gray-300 italic font-serif">
            "{artifact.manifesto}"
          </p>
        </div>

        {/* Right: AI Age Speculation */}
        <div className="space-y-4 bg-sm-sidebar/30 border border-sm-border-inner p-5 rounded">
          <h3 className="text-xs uppercase tracking-widest text-white flex items-center gap-2 border-b border-sm-border-inner pb-2">
            <Sparkles className="w-3.5 h-3.5 text-sm-gold" />
            AI Çağı Spekülasyonu
          </h3>
          <div className="space-y-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-sm-dark block">Kavramsal Nesne:</span>
              <p className="text-sm font-semibold text-white">{speculation.ai_age_artifact.title}</p>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-sm-dark block">Tanım:</span>
              <p className="text-xs text-sm-text leading-relaxed">{speculation.ai_age_artifact.description}</p>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-sm-dark block">AI Çağı Gerekçesi:</span>
              <p className="text-xs text-sm-muted leading-relaxed italic">{speculation.ai_age_artifact.why_it_is_ai_age}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Visual Language Specification */}
      <div className="space-y-4">
        <h3 className="text-xs uppercase tracking-widest text-sm-gold flex items-center gap-2 border-b border-sm-border pb-2">
          <Eye className="w-3.5 h-3.5" />
          Görsel Dil Parametreleri
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-sm-border-inner bg-sm-sidebar/20 rounded">
            <p className="text-[10px] font-mono uppercase tracking-wider text-sm-dark mb-1">Yerleşim & Yapı</p>
            <p className="text-xs text-sm-text leading-relaxed">{artifact.visual_language.layout}</p>
          </div>
          <div className="p-4 border border-sm-border-inner bg-sm-sidebar/20 rounded">
            <p className="text-[10px] font-mono uppercase tracking-wider text-sm-dark mb-1">Renk Mantığı</p>
            <p className="text-xs text-sm-text leading-relaxed">{artifact.visual_language.color_logic}</p>
          </div>
          <div className="p-4 border border-sm-border-inner bg-sm-sidebar/20 rounded">
            <p className="text-[10px] font-mono uppercase tracking-wider text-sm-dark mb-1">Kompozisyon Mantığı</p>
            <p className="text-xs text-sm-text leading-relaxed">{artifact.visual_language.composition_logic}</p>
          </div>
        </div>
      </div>

      {/* 4. Critique & Analytical Reflection */}
      <div className="space-y-4 pt-4 border-t border-sm-border">
        <h3 className="text-xs uppercase tracking-widest text-sm-gold flex items-center gap-2 border-b border-sm-border pb-2">
          <Award className="w-3.5 h-3.5" />
          Eleştirel Değerlendirme
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-sm-dark flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-sm-gold" />
              Yenilik Değeri
            </span>
            <p className="text-xs text-sm-text leading-relaxed">{critique.is_it_new}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-sm-dark flex items-center gap-1.5">
              <ShieldAlert className="w-3 h-3 text-red-400" />
              Potansiyel Riskler
            </span>
            <p className="text-xs text-sm-text leading-relaxed">{critique.risk}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-sm-dark flex items-center gap-1.5">
              <Award className="w-3 h-3 text-green-400" />
              Güçlü Yönler
            </span>
            <p className="text-xs text-sm-text leading-relaxed">{critique.strength}</p>
          </div>
        </div>

        {/* Closing Question / Terminal Inquiry integrated nicely */}
        <div className="mt-6 p-6 border-l-2 border-sm-gold bg-sm-gold/5 rounded-r text-center space-y-2">
          <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-sm-gold flex items-center justify-center gap-1">
            <HelpCircle className="w-3 h-3" />
            Nihai Kışkırtıcı Soru
          </span>
          <p className="text-lg italic font-light text-white leading-relaxed font-serif">
            "{critique.final_question}"
          </p>
        </div>
      </div>
    </motion.div>
  );
}
