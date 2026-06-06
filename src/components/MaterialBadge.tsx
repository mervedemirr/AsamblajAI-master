import { Package, Square, Cable, Shirt, Leaf, HelpCircle } from "lucide-react";
import type { MaterialForm } from "../lib/types";

/**
 * MaterialBadge — bir malzeme kalemini adetiyle gösteren rozet.
 * Hem giriş önizlemesinde hem sonuç ekranında kullanılır.
 */

const ICONS: Record<MaterialForm, typeof Package> = {
  container: Package,
  rigid: Package,
  granular: Package,
  sheet: Square,
  tube: Cable,
  wire: Cable,
  fabric: Shirt,
  organic: Leaf,
  unknown: HelpCircle,
};

interface MaterialBadgeProps {
  key?: string | number;
  label: string;
  qty: number;
  form?: MaterialForm;
  /** Düzenlenebilir modda miktar/silme kontrolleri gösterilir. */
  editable?: boolean;
  onInc?: () => void;
  onDec?: () => void;
  onRemove?: () => void;
  /** custom (katalogda eşleşmeyen) öğe vurgusu. */
  custom?: boolean;
}

export default function MaterialBadge({
  label,
  qty,
  form = "unknown",
  editable = false,
  onInc,
  onDec,
  onRemove,
  custom = false,
}: MaterialBadgeProps) {
  const Icon = ICONS[form] ?? HelpCircle;
  return (
    <div
      className={`inline-flex items-center gap-2 border bg-sm-sidebar/60 px-2.5 py-1.5 rounded-sm text-xs ${
        custom ? "border-sm-gold/50" : "border-sm-border-light"
      }`}
    >
      <Icon className={`w-3.5 h-3.5 shrink-0 ${custom ? "text-sm-gold" : "text-sm-muted"}`} />
      <span className="text-sm-text">{label}</span>
      {editable ? (
        <span className="inline-flex items-center gap-1 ml-1">
          <button
            onClick={onDec}
            className="w-5 h-5 leading-none border border-sm-border-light text-sm-muted hover:text-sm-gold hover:border-sm-gold rounded-sm"
            aria-label="azalt"
          >
            −
          </button>
          <span className="min-w-[1.25rem] text-center font-mono text-sm-gold">{qty}</span>
          <button
            onClick={onInc}
            className="w-5 h-5 leading-none border border-sm-border-light text-sm-muted hover:text-sm-gold hover:border-sm-gold rounded-sm"
            aria-label="artır"
          >
            +
          </button>
          {onRemove && (
            <button
              onClick={onRemove}
              className="ml-1 text-sm-dark hover:text-red-400"
              aria-label="kaldır"
            >
              ✕
            </button>
          )}
        </span>
      ) : (
        <span className="font-mono text-sm-gold">×{qty}</span>
      )}
      {custom && (
        <span className="text-[8px] font-mono uppercase tracking-wider text-sm-gold/70 ml-0.5">
          özel
        </span>
      )}
    </div>
  );
}
