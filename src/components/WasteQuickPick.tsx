import { useState } from "react";
import { WASTE_CATEGORIES, getByCategory, getEntry, getCategoryLabelTr } from "../lib/waste-catalog";

/**
 * WasteQuickPick — hızlı seçim: kategorili malzeme butonları + miktar.
 * "Aklına bir şey gelmeyen" kullanıcı için birincil giriş yolu.
 *
 * Durumu üst bileşen tutar: selection = { [catalogId]: qty }.
 */

interface WasteQuickPickProps {
  selection: Record<string, number>;
  onChange: (next: Record<string, number>) => void;
}

export default function WasteQuickPick({ selection, onChange }: WasteQuickPickProps) {
  const [activeCat, setActiveCat] = useState<string>(WASTE_CATEGORIES[0]);

  const toggle = (id: string) => {
    const next = { ...selection };
    if (next[id]) delete next[id];
    else next[id] = 1;
    onChange(next);
  };
  const setQty = (id: string, delta: number) => {
    const next = { ...selection };
    const q = (next[id] ?? 0) + delta;
    if (q <= 0) delete next[id];
    else next[id] = q;
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {/* Kategori sekmeleri */}
      <div className="flex flex-wrap gap-1.5">
        {WASTE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded-sm border transition-colors ${
              activeCat === cat
                ? "border-sm-gold text-sm-gold bg-sm-gold-soft"
                : "border-sm-border-light text-sm-muted hover:text-sm-text"
            }`}
          >
            {getCategoryLabelTr(cat)}
          </button>
        ))}
      </div>

      {/* Aktif kategorinin malzemeleri */}
      <div className="flex flex-wrap gap-2">
        {getByCategory(activeCat).map((entry) => {
          const qty = selection[entry.id] ?? 0;
          const active = qty > 0;
          return (
            <div
              key={entry.id}
              className={`inline-flex items-center gap-2 border rounded-sm px-2.5 py-1.5 text-xs transition-colors ${
                active
                  ? "border-sm-gold bg-sm-gold-soft"
                  : "border-sm-border-light bg-sm-sidebar/40 hover:border-sm-gold/50"
              }`}
            >
              <button
                onClick={() => toggle(entry.id)}
                className={active ? "text-sm-gold" : "text-sm-text"}
              >
                {entry.label.tr}
              </button>
              {active && (
                <span className="inline-flex items-center gap-1">
                  <button
                    onClick={() => setQty(entry.id, -1)}
                    className="w-5 h-5 leading-none border border-sm-border-light text-sm-muted hover:text-sm-gold rounded-sm"
                  >
                    −
                  </button>
                  <span className="min-w-[1.25rem] text-center font-mono text-sm-gold">{qty}</span>
                  <button
                    onClick={() => setQty(entry.id, +1)}
                    className="w-5 h-5 leading-none border border-sm-border-light text-sm-muted hover:text-sm-gold rounded-sm"
                  >
                    +
                  </button>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Seçili özet */}
      {Object.keys(selection).length > 0 && (
        <div className="text-[10px] font-mono text-sm-muted">
          Seçili: {Object.entries(selection).map(([id, q]) => `${getEntry(id)?.label.tr ?? id}×${q}`).join("  ·  ")}
        </div>
      )}
    </div>
  );
}
