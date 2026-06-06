import type { DomainId, MasterId, ThemeId } from "../types";
import type { PipelineContext } from "./types";

/**
 * BAĞLAM ÇÖZÜMLEME
 * ----------------
 * Ham HTTP gövdesini güvenli, normalize edilmiş bir PipelineContext'e çevirir.
 * Geçersiz/eksik değerler güvenli varsayılanlara düşer; downstream her zaman
 * geçerli bir master/domain/theme alır.
 */

export const resolveTheme = (theme: unknown): ThemeId =>
  theme === "love" || theme === "homeland" || theme === "death" ? theme : "death";

export const resolveMaster = (master: unknown): MasterId =>
  master === "leonardo" || master === "mimar-sinan" || master === "matrakci-nasuh"
    ? master
    : "leonardo";

export const resolveDomain = (domain: unknown): DomainId =>
  domain === "flight" ||
  domain === "defense" ||
  domain === "city" ||
  domain === "anatomy" ||
  domain === "water"
    ? domain
    : "flight";

/**
 * Request gövdesinden tam pipeline bağlamını kurar.
 * master/domain/theme; doğrudan gövdeden ya da içerilen genome'dan türetilir.
 */
export const resolvePipelineContext = (body: any): PipelineContext => {
  const genome = body?.genome;
  return {
    master: resolveMaster(body?.master ?? genome?.master_id),
    domain: resolveDomain(genome?.domain ?? body?.domain),
    theme: resolveTheme(body?.theme ?? genome?.theme),
    genome,
    evolution: body?.evolution,
    speculation: body?.speculation,
    artifact: body?.artifact,
    critique: body?.critique,
    masterpiece: body?.masterpiece,
  };
};
