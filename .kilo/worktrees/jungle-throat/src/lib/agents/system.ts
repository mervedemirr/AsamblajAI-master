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
 * markdown çitlerini temizler, gerekirse ilk { ... } bloğunu izole eder.
 */
export const parseAgentJson = (text: string): any => {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("LLM çıktısı geçerli JSON'a ayrıştırılamadı.");
  }
};

/**
 * Bir ajanı uçtan uca çalıştırır:
 *   1. sistem promptunu kompoze eder
 *   2. görev promptunu kurar
 *   3. sağlayıcı zincirini çağırır
 *   4. çıktıyı JSON'a ayrıştırıp doğrular/normalize eder
 *   5. herhangi bir adım çökerse bağlama duyarlı yedeğe düşer
 *
 * Bu fonksiyon ASLA throw etmez — her zaman kullanılabilir bir çıktı döndürür.
 */
export const runAgent = async <T>(
  agent: AgentDefinition<T>,
  ctx: PipelineContext
): Promise<AgentRunResult<T>> => {
  try {
    const system = composeSystemPrompt(agent.role);
    const user = agent.buildUserPrompt(ctx);
    const { text, provider } = await callLLM({ system, user, temperature: agent.temperature });
    const output = agent.validate(parseAgentJson(text), ctx);
    console.log(`[agent:${agent.id}] success via ${provider}`);
    return { output, source: "llm", provider };
  } catch (e: any) {
    console.warn(`[agent:${agent.id}] using fallback: ${e?.message}`);
    return { output: agent.fallback(ctx), source: "fallback" };
  }
};
