import type { PipelineContext } from "./types";

/**
 * BAĞLAM ÇÖZÜMLEME
 * ----------------
 * Request gövdesinden tam pipeline bağlamını kurar.
 * Zero-Waste Atelier alanları (inventory/style/design) doğrudan gövdeden gelir.
 */
export const resolvePipelineContext = (body: any): PipelineContext => {
  return {
    inventory: body?.inventory,
    style: body?.style,
    design: body?.design,
    conservationError: body?.conservationError,
    theme: body?.theme ?? body?.custom_theme,
  };
};

