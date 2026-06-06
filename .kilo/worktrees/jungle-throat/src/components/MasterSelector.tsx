import { ARCHETYPES } from "../lib/archetypes";
import type { MasterId } from "../lib/types";

interface MasterSelectorProps {
  selected: MasterId | null;
  onSelect: (master: MasterId) => void;
}

export default function MasterSelector({ selected, onSelect }: MasterSelectorProps) {
  const archetypes = Object.values(ARCHETYPES);

  return (
    <div className="space-y-4 w-full">
      <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-sm-dark">
        02 — Arketip Seç
      </h3>
      <div className="grid md:grid-cols-3 gap-3">
        {archetypes.map((archetype) => {
          const isActive = selected === archetype.id;
          return (
            <button
              key={archetype.id}
              onClick={() => onSelect(archetype.id)}
              className={`p-5 border text-left relative overflow-hidden transition-all group ${
                isActive
                  ? "border-sm-gold bg-sm-gold/5"
                  : "border-sm-border-inner bg-sm-base hover:border-sm-border-light"
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h4
                    className={`text-base font-serif italic tracking-wide transition-colors ${
                      isActive ? "text-sm-gold" : "text-white group-hover:text-sm-gold"
                    }`}
                  >
                    {archetype.name}
                  </h4>
                  <p className="text-[9px] font-mono text-sm-dark uppercase tracking-widest mt-1">
                    {archetype.period}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-sm-gold opacity-70">
                  {String(archetypes.indexOf(archetype) + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="text-[11px] font-mono text-sm-muted leading-relaxed opacity-75">
                {archetype.thesis}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
