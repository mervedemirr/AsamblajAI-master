import type { AgentDefinition, AgentId } from "./types";
import { wasteAnalyzerAgent } from "./waste-analyzer.agent";
import { designAgent } from "./design.agent";
import { instructionAgent } from "./instruction.agent";
import { visualPromptAgent } from "./visual-prompt.agent";
import { ideasAgent } from "./ideas.agent";

/**
 * AJAN REGISTRY'Sİ
 * ----------------
 * Tüm aktif ajanların tek doğruluk kaynağı.
 */
export const AGENTS: Record<AgentId, AgentDefinition<any>> = {
  "waste-analyzer": wasteAnalyzerAgent,
  design: designAgent,
  instruction: instructionAgent,
  "visual-prompt": visualPromptAgent,
  ideas: ideasAgent,
};

/** Zero-Waste Atelier pipeline'ının kanonik çalışma sırası. */
export const PIPELINE_ORDER: AgentId[] = ["waste-analyzer", "design", "instruction", "visual-prompt", "ideas"];

export const getAgent = (id: AgentId): AgentDefinition<any> => AGENTS[id];


