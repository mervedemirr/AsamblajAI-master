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

export { masterGenomeAgent } from "./master-genome.agent";
export { evolutionAgent } from "./evolution.agent";
export { speculationAgent } from "./speculation.agent";
export { artifactAgent } from "./artifact.agent";
export { criticAgent } from "./critic.agent";
export { masterpieceAgent } from "./masterpiece.agent";
export { promptOptimizerAgent } from "./prompt-optimizer.agent";
export { storytellingAgent } from "./storytelling.agent";
