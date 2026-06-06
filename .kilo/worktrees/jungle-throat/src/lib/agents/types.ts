import type {
  MasterId,
  DomainId,
  ThemeId,
  MasterGenome,
  EvolutionMap,
  AIAgeSpeculation,
  ArtifactProposal,
  Critique,
  FinalArtwork,
  FluxPrompt,
  Storytelling,
} from "../types";

/**
 * Pipeline'daki her bir ajanın kararlı kimliği.
 * Route adlarından (ör. /api/agent/evolve) bağımsızdır; registry anahtarıdır.
 */
export type AgentId =
  | "master-genome"
  | "evolution"
  | "speculation"
  | "artifact"
  | "critic"
  | "masterpiece"
  | "prompt-optimizer"
  | "storytelling";

/**
 * Pipeline boyunca biriken paylaşılan bağlam.
 * Her ajan, kendinden önceki ajanların çıktısını buradan okur.
 */
export interface PipelineContext {
  master: MasterId;
  domain: DomainId;
  theme: ThemeId;
  genome?: MasterGenome;
  evolution?: EvolutionMap;
  speculation?: AIAgeSpeculation;
  artifact?: ArtifactProposal;
  critique?: Critique;
  masterpiece?: FinalArtwork;
  storytelling?: Storytelling;
}

/** Ajan kimliği → ürettiği tipli çıktı eşlemesi. */
export interface AgentOutputMap {
  "master-genome": MasterGenome;
  evolution: EvolutionMap;
  speculation: AIAgeSpeculation;
  artifact: ArtifactProposal;
  critic: Critique;
  masterpiece: FinalArtwork;
  "prompt-optimizer": FluxPrompt;
  storytelling: Storytelling;
}

/**
 * Bir ajanın tam sözleşmesi.
 * Persona (role), görev promptu (buildUserPrompt), çıktı doğrulaması (validate)
 * ve bağlama duyarlı yedek (fallback) tek bir yerde toplanır.
 */
export interface AgentDefinition<TOut = unknown> {
  /** Kararlı ajan kimliği (registry anahtarı). */
  id: AgentId;
  /** İnsan-okur başlık (UI, log). */
  title: string;
  /** API yanıtındaki çıktı alanının adı (ör. "genome", "evolution"). */
  responseKey: string;
  /** Bu ajana özel persona/rol eki — temel sistem promptuna eklenir. */
  role: string;
  /** Yaratıcılık seviyesi (0 = belirleyici, 1 = serbest). */
  temperature: number;
  /** Çalışmadan önce bağlamda bulunması beklenen alanlar (dokümantasyon amaçlı). */
  requires?: (keyof PipelineContext)[];
  /** LLM'e gönderilecek görev (kullanıcı) promptunu üretir. */
  buildUserPrompt: (ctx: PipelineContext) => string;
  /**
   * Ham LLM çıktısını doğrular ve normalize eder.
   * Eksik/bozuk alanları bağlama uygun güvenli değerlerle doldurur —
   * böylece downstream her zaman şema-uyumlu veri alır.
   */
  validate: (raw: any, ctx: PipelineContext) => TOut;
  /** LLM tamamen başarısız olduğunda kullanılan, bağlama duyarlı yedek çıktı. */
  fallback: (ctx: PipelineContext) => TOut;
}

export type AgentSource = "llm" | "fallback";

/** Bir ajan çalıştırmasının sonucu. */
export interface AgentRunResult<TOut = unknown> {
  output: TOut;
  /** Çıktı gerçek LLM'den mi yoksa yedekten mi geldi. */
  source: AgentSource;
  /** Başarılı olan sağlayıcı (gemini / openrouter / groq). */
  provider?: string;
}
