import { useState } from "react";
import { motion } from "motion/react";
import { Check, Wrench, Clock, Ruler, ImageOff, Copy, Lightbulb, PlusCircle, ChevronDown } from "lucide-react";
import type { WastePipelineResult } from "../lib/types";
import MaterialBadge from "./MaterialBadge";

/**
 * AssemblyResult — sonuç paketi: foto-gerçekçi görsel + sanatçı notu +
 * adetli malzeme listesi (BOM) + adım adım yapım talimatı + sıfır atık rozeti.
 */

interface AssemblyResultProps {
  result: WastePipelineResult;
}

export default function AssemblyResult({ result }: AssemblyResultProps) {
  const { design, prospectus, inventory, style, artwork_url, flux_prompt, is_example, alternative_ideas } = result;
  const leftoverTotal = (design.leftover ?? []).reduce((s, l) => s + l.qty, 0);
  const [copied, setCopied] = useState(false);
  const [analysisOpen, setAnalysisOpen] = useState(false);

  const handleCopy = () => {
    if (flux_prompt) {
      navigator.clipboard.writeText(flux_prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const hasMissing = !!(result.detected_missing_materials && result.detected_missing_materials.length > 0);
  const hasUnentered = !!(result.detected_unentered_materials && result.detected_unentered_materials.length > 0);
  const hasAnalysis = hasMissing || hasUnentered;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto w-full space-y-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* SOL: görsel (büyük, kare) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="aspect-square w-full border border-sm-border bg-sm-center rounded-sm overflow-hidden flex items-center justify-center">
            {artwork_url ? (
              <img src={artwork_url} alt={design.artwork_title} className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-8 space-y-3">
                <ImageOff className="w-8 h-8 text-sm-dark mx-auto" />
                <p className="text-[11px] font-mono text-sm-muted uppercase tracking-wider">
                  Görsel üretilemedi
                </p>
                {flux_prompt && (
                  <p className="text-[10px] text-sm-dark leading-relaxed max-h-40 overflow-y-auto custom-scrollbar">
                    {flux_prompt}
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-muted">
              {style.label_tr}
            </span>
            {is_example && (
              <span className="text-[9px] font-mono uppercase tracking-wider text-sm-gold border border-sm-gold/40 px-2 py-0.5 rounded-sm">
                Örnek üretim
              </span>
            )}
          </div>

          {flux_prompt && (
            <div className="border border-sm-border bg-sm-panel/30 p-4 rounded-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-sm-gold">
                  AI Görsel Prompt Optimizasyonu
                </span>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-sm-muted hover:text-sm-gold transition-colors px-2 py-0.5 border border-sm-border rounded-sm bg-sm-sidebar/40"
                >
                  {copied ? (
                    <>
                      <Check className="w-2.5 h-2.5 text-green-400" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-2.5 h-2.5" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>
              <p className="text-[10.5px] text-sm-text font-mono leading-relaxed bg-sm-sidebar/50 p-3 border border-sm-border/40 rounded-sm select-all break-words max-h-48 overflow-y-auto custom-scrollbar">
                {flux_prompt}
              </p>
            </div>
          )}

          {/* Alternatif Fikirler — aynı malzemelerle yapılabilecek başka eserler */}
          {alternative_ideas && alternative_ideas.length > 0 && (
            <div className="border border-sm-border bg-sm-panel/30 p-4 rounded-sm space-y-3">
              <div className="flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-sm-gold" />
                <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-sm-gold">
                  Bu Malzemelerle Alternatif Fikirler
                </span>
              </div>
              <p className="text-[10px] text-sm-muted leading-relaxed">
                Ana eserin yanında, aynı atıklarla deneyebileceğin başka yönler. İlham amaçlıdır; istersen bunlardan birini de üretebilirsin.
              </p>
              <div className="space-y-3">
                {alternative_ideas.map((idea, idx) => (
                  <div
                    key={idx}
                    className="border border-sm-border/60 bg-sm-sidebar/30 rounded-sm p-3 space-y-2"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="text-[9px] font-mono text-sm-gold border border-sm-gold/40 px-1.5 py-0.5 rounded-sm shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h4 className="text-[13px] font-serif italic text-white leading-tight">{idea.title}</h4>
                    </div>
                    <p className="text-[11px] text-sm-text leading-relaxed">{idea.summary}</p>
                    {idea.materials_used && idea.materials_used.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {idea.materials_used.map((m, i) => (
                          <span
                            key={i}
                            className="text-[9px] font-mono text-sm-muted border border-sm-border/60 bg-black/20 px-1.5 py-0.5 rounded-sm"
                          >
                            {m.label} ×{m.qty}
                          </span>
                        ))}
                      </div>
                    )}
                    {idea.extra_materials && idea.extra_materials.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 pt-0.5">
                        <span className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-amber-400">
                          <PlusCircle className="w-2.5 h-2.5" />
                          Ek malzeme
                        </span>
                        {idea.extra_materials.map((m, i) => (
                          <span
                            key={i}
                            className="text-[9px] font-mono text-amber-300 border border-amber-800/40 bg-amber-950/20 px-1.5 py-0.5 rounded-sm"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    )}
                    {idea.why && (
                      <p className="text-[10px] text-sm-muted/80 italic leading-relaxed border-l border-sm-gold/30 pl-2">
                        {idea.why}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SAĞ: metin paketi */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-2xl font-serif italic text-white mb-2">{design.artwork_title}</h2>
            <p className="text-sm text-sm-text leading-relaxed">{design.artist_note}</p>
          </div>

          {/* Sıfır atık rozeti */}
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs ${
              design.is_zero_waste
                ? "border-green-700/60 text-green-400 bg-green-900/10"
                : "border-sm-border-light text-sm-muted"
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {design.is_zero_waste
              ? "Sıfır atık: tüm malzemeler kullanıldı"
              : `Kullanılmayan: ${leftoverTotal} parça`}
          </div>

          {/* Malzeme listesi (BOM) */}
          <div>
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold mb-3">
              Malzeme Listesi
            </h3>
            <div className="border border-sm-border rounded-sm divide-y divide-sm-border">
              {prospectus.bill_of_materials.map((b, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span className="text-sm-text">{b.label}</span>
                  <span className="font-mono text-sm-gold">
                    {b.qty} {b.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Araçlar + süre */}
          <div className="flex flex-wrap gap-4 text-xs text-sm-muted">
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-sm-gold" />
              {prospectus.tools_needed.join(", ")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sm-gold" />
              {prospectus.estimated_time}
            </span>
            {prospectus.dimensions_hint && (
              <span className="inline-flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-sm-gold" />
                {prospectus.dimensions_hint}
              </span>
            )}
          </div>

          {/* Yapım talimatı */}
          <div>
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold mb-3">
              Nasıl Yapılır
            </h3>
            <ol className="space-y-3">
              {prospectus.steps.map((s) => (
                <li key={s.n} className="flex gap-3 text-sm text-sm-text">
                  <span className="shrink-0 w-6 h-6 flex items-center justify-center border border-sm-gold/50 text-sm-gold font-mono text-xs rounded-sm">
                    {s.n}
                  </span>
                  <span className="leading-relaxed pt-0.5">{s.instruction}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Kurulum ve Sergileme Kılavuzu */}
          {prospectus.installation_steps && prospectus.installation_steps.length > 0 && (
            <div>
              <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold mb-3">
                Kurulum ve Sergileme Kılavuzu
              </h3>
              <ul className="space-y-2.5">
                {prospectus.installation_steps.map((step, idx) => (
                  <li key={idx} className="flex gap-2.5 text-sm text-sm-text">
                    <span className="shrink-0 w-1.5 h-1.5 border border-sm-gold bg-sm-gold rounded-full mt-1.5" />
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Hazırlık ve Güvenlik Önerileri */}
          {prospectus.safety_and_prep && prospectus.safety_and_prep.length > 0 && (
            <div>
              <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-sm-gold mb-3">
                Hazırlık ve Güvenlik Önerileri
              </h3>
              <ul className="space-y-2.5">
                {prospectus.safety_and_prep.map((tip, idx) => (
                  <li key={idx} className="flex gap-2.5 text-sm text-sm-text opacity-90">
                    <span className="shrink-0 w-1.5 h-1.5 border border-red-500 rounded-sm rotate-45 mt-1.5" />
                    <span className="leading-relaxed text-sm-muted">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Kullanılan malzeme rozetleri */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-sm-border">
            {inventory.items.map((it) => (
              <MaterialBadge key={it.id} label={it.label} qty={it.qty} form={it.form} />
            ))}
          </div>
        </div>
      </div>

      {/* EN ALT: Görsel Malzeme Analizi — açılır/kapanır (eksik + ilave malzemeler) */}
      {hasAnalysis && (
        <div className="border border-sm-border bg-sm-panel/30 rounded-sm overflow-hidden">
          <button
            onClick={() => setAnalysisOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-sm-sidebar/20 transition-colors cursor-pointer"
          >
            <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-sm-gold">
              Görsel Malzeme Analizi
              <span className="text-sm-muted ml-2 normal-case tracking-normal">
                (yapay zekânın görselde tespit ettiği eksik / ilave malzemeler)
              </span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-sm-muted shrink-0 transition-transform ${analysisOpen ? "rotate-180" : ""}`}
            />
          </button>

          {analysisOpen && (
            <div className="px-4 pb-4 pt-1 space-y-4 border-t border-sm-border">
              {/* Görselde Tespit Edilen Eksik Malzemeler */}
              {hasMissing && (
                <div className="border border-red-900/50 bg-red-950/20 p-4 rounded-sm space-y-2">
                  <h4 className="text-[10px] font-mono uppercase tracking-[0.15em] text-red-400">
                    ⛔ Görselde Eksik Malzemeler (Görünmeyenler)
                  </h4>
                  <p className="text-xs text-sm-muted leading-relaxed">
                    Yapay zekâ görsel analizi, envanterinizde belirttiğiniz halde görselde görünmeyen/tespit edilemeyen şu malzemeleri belirledi:
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {result.detected_missing_materials!.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-red-950/40 border border-red-800/40 text-red-300 rounded-sm text-xs font-mono"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Görselde Tespit Edilen İlave Malzemeler */}
              {hasUnentered && (
                <div className="border border-amber-900/50 bg-amber-950/20 p-4 rounded-sm space-y-2">
                  <h4 className="text-[10px] font-mono uppercase tracking-[0.15em] text-amber-400">
                    ⚠️ Görselde Tespit Edilen İlave Malzemeler (Girmedikleriniz)
                  </h4>
                  <p className="text-xs text-sm-muted leading-relaxed">
                    Yapay zekâ görsel analizi, envanterinizde belirtilmeyen ancak üretilen görselde görünen şu malzemeleri tespit etti:
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {result.detected_unentered_materials!.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-amber-950/40 border border-amber-800/40 text-amber-300 rounded-sm text-xs font-mono"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
