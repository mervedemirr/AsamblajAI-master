/**
 * AGENTS — Synthetic Master çok-ajanlı sentez çekirdeği.
 *
 * Tek giriş noktası (barrel). Sunucu yalnızca buradan import eder:
 *
 *   import { AGENTS, getAgent, runAgent, resolvePipelineContext } from "./src/lib/agents/index.js";
 *
 * Mimari:
 *   types.ts      → ajan sözleşmeleri (AgentDefinition, PipelineContext)
 *   providers.ts  → LLM taşıma katmanı (Gemini → OpenRouter → Groq failover)
 *   system.ts     → temel sistem promptu + runAgent orkestratörü
 *   skills.ts     → yeniden kullanılabilir prompt blokları + doğrulama yardımcıları
 *   context.ts    → request gövdesi → PipelineContext çözümleme
 *   registry.ts   → tüm ajanların kaydı
 *   *.agent.ts    → her ajanın rolü, promptu, doğrulaması ve yedeği
 */

export * from "./types";
export * from "./providers";
export * from "./system";
export * from "./skills";
export * from "./context";
export * from "./registry";

export { wasteAnalyzerAgent } from "./waste-analyzer.agent";
export { designAgent } from "./design.agent";
export { instructionAgent } from "./instruction.agent";
export { visualPromptAgent } from "./visual-prompt.agent";
export { ideasAgent } from "./ideas.agent";
export { analyzeImageForExtraMaterials, analyzeImageMaterialCompliance, analyzeImageFullCompliance } from "./vision-analyzer.js";
