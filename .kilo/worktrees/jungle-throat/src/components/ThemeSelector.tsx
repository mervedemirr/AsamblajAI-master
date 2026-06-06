import React from "react";
import { ThemeId, THEMES } from "../lib/types";
import { Heart, Flag, Skull } from "lucide-react";

interface ThemeSelectorProps {
  selected: ThemeId | null;
  onSelect: (theme: ThemeId) => void;
}

const icons: Record<ThemeId, React.ReactNode> = {
  love: <Heart className="w-4 h-4" />,
  homeland: <Flag className="w-4 h-4" />,
  death: <Skull className="w-4 h-4" />,
};

const order: ThemeId[] = ["love", "homeland", "death"];

export default function ThemeSelector({ selected, onSelect }: ThemeSelectorProps) {
  return (
    <div className="space-y-4 w-full">
      <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-sm-dark">
        01 — Tema Seç
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {order.map((id) => {
          const t = THEMES[id];
          const isActive = selected === id;
          return (
            <button
              key={id}
              onClick={() => onSelect(id)}
              className={`p-5 border text-left relative overflow-hidden transition-all group ${
                isActive
                  ? "border-sm-gold bg-sm-gold/5"
                  : "border-sm-border-inner bg-sm-base hover:border-sm-border-light"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`text-lg font-serif italic tracking-wide transition-colors ${
                    isActive ? "text-sm-gold" : "text-white group-hover:text-sm-gold"
                  }`}
                >
                  {t.tr}
                </span>
                <span className={isActive ? "text-sm-gold" : "text-sm-muted"}>
                  {icons[id]}
                </span>
              </div>
              <p className="text-[10px] font-mono leading-relaxed text-sm-muted tracking-wide">
                {t.essence}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
