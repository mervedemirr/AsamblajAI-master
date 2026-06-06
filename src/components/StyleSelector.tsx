import { motion } from "motion/react";
import { allStyles } from "../lib/styles-catalog";
import type { ProductStyle } from "../lib/types";

/**
 * StyleSelector — ürün stili seçim kartları.
 * Da Vinci · Biyomimetik dahil stillerden biri seçilir; design ajanına geçer.
 */

interface StyleSelectorProps {
  selected: ProductStyle;
  onSelect: (style: ProductStyle) => void;
}

export default function StyleSelector({ selected, onSelect }: StyleSelectorProps) {
  const styles = allStyles();
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {styles.map((style) => {
        const active = style.id === selected.id;
        return (
          <motion.button
            key={style.id}
            onClick={() => onSelect(style)}
            whileHover={{ y: -2 }}
            className={`text-left p-3 border rounded-sm transition-colors ${
              active
                ? "border-sm-gold bg-sm-gold-soft"
                : "border-sm-border-light bg-sm-sidebar/40 hover:border-sm-gold/50"
            }`}
          >
            <div
              className={`text-xs font-semibold mb-1 ${active ? "text-sm-gold" : "text-sm-text"}`}
            >
              {style.label_tr}
            </div>
            <div className="text-[10px] text-sm-muted leading-snug">{style.example_form}</div>
          </motion.button>
        );
      })}
    </div>
  );
}
