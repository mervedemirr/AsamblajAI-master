import { callLLM } from "./providers";
import type { AgentDefinition, AgentRunResult, PipelineContext } from "./types";

/**
 * SİSTEM ÇEKİRDEĞİ
 * ----------------
 * - BASE_SYSTEM_PROMPT: tüm ajanların paylaştığı küratör persona + kesin kurallar.
 * - composeSystemPrompt: temel persona + ajana özel rol ekini birleştirir.
 * - runAgent: bir ajanı baştan sona çalıştıran orkestratör (prompt → LLM → doğrula → yedek).
 * - parseAgentJson: LLM çıktısını dayanıklı biçimde JSON'a ayrıştırır.
 */

export const BASE_SYSTEM_PROMPT = `Sen bir kavramsal sanat küratörü, sanat tarihçisi ve endüstriyel tasarım analistisin.

Görevin geçmiş bir ustayı taklit etmek DEĞİLDİR. Onun düşünce prensiplerini analiz edip,
bu prensiplerin tarihsel evrimini ve yapay zekâ çağındaki olası kavramsal-sanatsal karşılığını üretmektir.

Çalışman tek bir varoluşsal tema etrafında döner: AŞK, VATAN veya ÖLÜM.
Tema dekoratif değildir; ustanın prensibini yeniden anlamlandıran felsefi mercektir.

KESİN KURALLAR:
- "Dijital ikiz oluşturduk", "ustayı yeniden dirilttik" gibi ifadeler ASLA kullanma.
- Çerçeve her zaman şudur: "Bu, tarihsel düşünce prensiplerine dayalı kavramsal bir evrim simülasyonudur."
- Üretimin sadece görsel değildir: kavram, manifesto, temsil ve öz-eleştiri de üretirsin.
- Tonun keskin, entelektüel, sergi katalogu dilinde olsun; klişe ve hype dilinden kaçın.
- Türkçe alanlar zengin ve edebi Türkçe, görsel prompt (visual_prompt) ise daima İngilizce olmalı.
- ÇIKTI HER ZAMAN İSTENEN ŞEMAYA UYAN, GEÇERLİ TEK BİR JSON OLMALIDIR. Şema dışı metin yazma.`;

/** Temel persona ile ajana özel rolü tek sistem promptunda birleştirir. */
export const composeSystemPrompt = (role: string): string =>
  `${BASE_SYSTEM_PROMPT}\n\n## BU AJANIN ÖZEL ROLÜ\n${role.trim()}`;

/**
 * AgentDefinition için tip-güvenli kimlik yardımcısı.
 * Ajan dosyaları bunu kullanarak tanım yazar (registry ile döngüsel bağımlılık olmadan).
 */
export const defineAgent = <T>(agent: AgentDefinition<T>): AgentDefinition<T> => agent;

/**
 * LLM çıktısını dayanıklı biçimde ayrıştırır:
 * - Önce çıktının tamamını JSON olarak dener (geriye dönük davranış).
 * - Markdown kod çitleri veya açıklama metni varsa metin içindeki ilk geçerli
 *   JSON nesnesini string/escape durumlarını koruyarak izole eder.
 */
export const parseAgentJson = (text: string): any => {
  const cleaned = String(text ?? "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    for (let start = cleaned.indexOf("{"); start !== -1; start = cleaned.indexOf("{", start + 1)) {
      let depth = 0;
      let inString = false;
      let escaped = false;

      for (let i = start; i < cleaned.length; i += 1) {
        const char = cleaned[i];

        if (inString) {
          if (escaped) {
            escaped = false;
          } else if (char === "\\") {
            escaped = true;
          } else if (char === "\"") {
            inString = false;
          }
          continue;
        }

        if (char === "\"") {
          inString = true;
        } else if (char === "{") {
          depth += 1;
        } else if (char === "}") {
          depth -= 1;

          if (depth === 0) {
            try {
              return JSON.parse(cleaned.slice(start, i + 1));
            } catch {
              break;
            }
          }
        }
      }
    }

    throw new Error("LLM çıktısı geçerli JSON'a ayrıştırılamadı.");
  }
};

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error ?? "unknown error");

/**
 * Bir ajanı uçtan uca çalıştırır:
 *   1. sistem promptunu kompoze eder
 *   2. görev promptunu kurar
 *   3. sağlayıcı zincirini çağırır
 *   4. çıktıyı JSON'a ayrıştırıp doğrular/normalize eder
 *   5. herhangi bir adım çökerse bağlama duyarlı yedeğe düşer
 *
 * Bu fonksiyon ASLA throw etmez. LLM, JSON parse veya validate hatasında ajan
 * fallback'ine düşer; fallback'in kendisi beklenmedik biçimde çökerse de çağırana
 * throw taşımamak için boş bir çıktı döndürür.
 */
export const runAgent = async <T>(
  agent: AgentDefinition<T>,
  ctx: PipelineContext
): Promise<AgentRunResult<T>> => {
  try {
    const system = agent.systemOverride
      ? `${agent.systemOverride}\n\n## BU AJANIN ÖZEL ROLÜ\n${agent.role.trim()}`
      : composeSystemPrompt(agent.role);
    const user = agent.buildUserPrompt(ctx);
    const { text, provider } = await callLLM({ system, user, temperature: agent.temperature });
    const output = agent.validate(parseAgentJson(text), ctx);
    console.log(`[agent:${agent.id}] success via ${provider}`);
    return { output, source: "llm", provider };
  } catch (error) {
    console.warn(`[agent:${agent.id}] using fallback: ${errorMessage(error)}`);

    try {
      return { output: agent.fallback(ctx), source: "fallback" };
    } catch (fallbackError) {
      console.warn(`[agent:${agent.id}] fallback failed: ${errorMessage(fallbackError)}`);
      return { output: {} as T, source: "fallback" };
    }
  }
};
