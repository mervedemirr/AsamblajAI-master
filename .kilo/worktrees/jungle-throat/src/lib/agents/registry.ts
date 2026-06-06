import type { AgentDefinition, AgentId } from "./types";
import { masterGenomeAgent } from "./master-genome.agent";
import { evolutionAgent } from "./evolution.agent";
import { speculationAgent } from "./speculation.agent";
import { artifactAgent } from "./artifact.agent";
import { criticAgent } from "./critic.agent";
import { masterpieceAgent } from "./masterpiece.agent";
import { promptOptimizerAgent } from "./prompt-optimizer.agent";
import { storytellingAgent } from "./storytelling.agent";

/**
 * AJAN REGISTRY'Sİ
 * ----------------
 * Tüm ajanların tek doğruluk kaynağı. Route'lar buradan ajan çeker;
 * yeni bir ajan eklemek için tek yapılması gereken bu haritaya kaydetmektir.
 */
export const AGENTS: Record<AgentId, AgentDefinition<any>> = {
  "master-genome": masterGenomeAgent,
  evolution: evolutionAgent,
  speculation: speculationAgent,
  artifact: artifactAgent,
  critic: criticAgent,
  masterpiece: masterpieceAgent,
  "prompt-optimizer": promptOptimizerAgent,
  storytelling: storytellingAgent,
};

/** Pipeline'ın kanonik çalışma sırası. */
export const PIPELINE_ORDER: AgentId[] = [
  "master-genome",
  "evolution",
  "speculation",
  "artifact",
  "critic",
  "masterpiece",
  "prompt-optimizer",
  "storytelling",
];

export const getAgent = (id: AgentId): AgentDefinition<any> => AGENTS[id];
