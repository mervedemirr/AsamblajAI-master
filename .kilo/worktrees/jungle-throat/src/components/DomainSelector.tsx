import { ReactNode } from "react";
import { ARCHETYPES } from "../lib/archetypes";
import { DomainId, MasterId } from "../lib/types";
import { Wind, Shield, Building2, Dna, Waves } from "lucide-react";

interface DomainSelectorProps {
  master: MasterId;
  selected: DomainId | null;
  onSelect: (domain: DomainId) => void;
}

const icons: Record<DomainId, ReactNode> = {
  flight: <Wind className="w-4 h-4" />,
  defense: <Shield className="w-4 h-4" />,
  city: <Building2 className="w-4 h-4" />,
  anatomy: <Dna className="w-4 h-4" />,
  water: <Waves className="w-4 h-4" />,
};

export default function DomainSelector({ master, selected, onSelect }: DomainSelectorProps) {
  const archetype = ARCHETYPES[master];

  return (
    <div className="space-y-4 w-full">
      <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-sm-dark">
        03 — {archetype.shortName} İçin Alan Seç
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {archetype.domains.map((domain) => {
          const isActive = selected === domain.id;
          return (
            <button
              key={domain.id}
              onClick={() => onSelect(domain.id)}
              className={`p-4 border text-left relative overflow-hidden transition-all group ${
                isActive
                  ? "border-sm-gold bg-sm-gold/5"
                  : "border-sm-border-inner bg-sm-base hover:border-sm-border-light"
              }`}
            >
              <div
                className={`mb-3 transition-colors ${
                  isActive ? "text-sm-gold" : "text-sm-muted group-hover:text-sm-gold"
                }`}
              >
                {icons[domain.id]}
              </div>
              <h4
                className={`text-sm font-serif italic tracking-wide transition-colors ${
                  isActive ? "text-sm-gold" : "text-white group-hover:text-sm-gold"
                }`}
              >
                {domain.tr}
              </h4>
              <p className="text-[9px] font-mono text-sm-dark uppercase tracking-widest mt-1">
                {domain.id}
              </p>
              <p className="mt-3 text-[10px] font-mono text-sm-muted leading-relaxed opacity-60 line-clamp-3">
                {domain.researchSeed}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
