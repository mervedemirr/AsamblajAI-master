import type {
  WasteInventory,
  ProductStyle,
  ArtworkDesign,
  Prospectus,
  IdeaVariations,
} from "../types";
import type { VisualPromptOutput } from "./visual-prompt.agent";

/**
 * Pipeline'daki her bir ajanın kararlı kimliği.
 * Route adlarından (ör. /api/agent/design) bağımsızdır; registry anahtarıdır.
 *
 * Zero-Waste Atelier (pivot) ajanları: waste-analyzer, design, instruction, visual-prompt.
 */
export type AgentId =
  | "waste-analyzer"
  | "design"
  | "instruction"
  | "visual-prompt"
  | "ideas";

/**
 * Pipeline boyunca biriken paylaşılan bağlam.
 * Her ajan, kendinden önceki ajanların çıktısını buradan okur.
 */
export interface PipelineContext {
  // --- Zero-Waste Atelier alanları ---
  inventory?: WasteInventory;
  style?: ProductStyle;
  design?: ArtworkDesign;
  /** design retry'sinde önceki korunum hatasını prompt'a iletmek için. */
  conservationError?: string;
  /** Sanatçının girdiği isteğe bağlı kavramsal tema veya sanatsal niyet. */
  theme?: string;
}

/** Ajan kimliği → ürettiği tipli çıktı eşlemesi. */
export interface AgentOutputMap {
  "waste-analyzer": WasteInventory;
  design: ArtworkDesign;
  instruction: Prospectus;
  "visual-prompt": VisualPromptOutput;
  ideas: IdeaVariations;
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
  /** API yanıtındaki çıktı alanının adı (ör. "inventory", "design"). */
  responseKey: string;
  /** Bu ajana özel persona/rol eki — temel sistem promptuna eklenir. */
  role: string;
  /**
   * Verilirse temel sistem promptu (sanat-tarihçi persona) yerine bunu kullanır.
   * Zero-Waste Atelier ajanları kendi (uygulamalı sıfır-atık) çerçevesini taşır.
   */
  systemOverride?: string;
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

