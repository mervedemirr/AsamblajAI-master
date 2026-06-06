import type {
  DomainId,
  MasterId,
  MasterIndustrialEvolution,
  MasterReferenceImage,
  MasterSkill,
  MasterSkillDomainTrace,
} from "../types";
import leonardoSkill from "./leonardo/skill.json";
import mimarSinanSkill from "./mimar-sinan/skill.json";
import matrakciNasuhSkill from "./matrakci-nasuh/skill.json";

/**
 * MASTER SKILLS — arketiplerin derin araştırma dosyaları.
 *
 * Her dosya `scripts/research-master.ts` ile Firecrawl üzerinden taranıp
 * sentezlenir ve buradan statik olarak yüklenir.
 *
 * Yeni bir usta araştırıldığında: import edip aşağıdaki haritaya eklemek yeterli.
 */
const SKILLS: Partial<Record<MasterId, MasterSkill>> = {
  leonardo: leonardoSkill as MasterSkill,
  "mimar-sinan": mimarSinanSkill as MasterSkill,
  "matrakci-nasuh": matrakciNasuhSkill as MasterSkill,
};

/** Ustanın skill dosyasını döndürür; yoksa null. */
export const getMasterSkill = (master: MasterId): MasterSkill | null =>
  SKILLS[master] ?? null;

/** Ustanın belirli bir alandaki somut izini döndürür; yoksa null. */
export const getMasterSkillDomainTrace = (
  master: MasterId,
  domain: DomainId
): MasterSkillDomainTrace | null => getMasterSkill(master)?.domain_traces[domain] ?? null;

/**
 * Ustanın bu alandaki GERÇEK public-domain referans eserini döndürür.
 * Triptiğin "Phase 01: Biological Seed" panelinde birebir gösterilir — yani
 * sol panel AI taklidi değil, gerçek tarihsel tohumdur. Yoksa null.
 */
export const getMasterReferenceImage = (
  master: MasterId,
  domain: DomainId
): MasterReferenceImage | null =>
  getMasterSkillDomainTrace(master, domain)?.reference_image ?? null;

/**
 * Bir alan için FLUX promptuna doğrudan enjekte edilecek İngilizce stil etiketleri.
 * Global usta etiketleri + alana özgü etiketleri birleştirir, tekilleştirir.
 * Skill dosyası yoksa boş dizi döner (çağıran taraf güvenle atlar).
 *
 * Bu TAM set yalnızca triptik SÜREÇ BOARD'u (sol panel, eğitsel) içindir —
 * usta orada belirgin olmalıdır. FINAL eser için bunun yerine küçük alt kümeyi
 * döndüren `getMasterTraceTokens` kullanılır.
 */
export const getFluxStyleTokens = (master: MasterId, domain: DomainId): string[] => {
  const skill = getMasterSkill(master);
  if (!skill) return [];
  const domainTokens = skill.domain_traces[domain]?.flux_style_tokens ?? [];
  return Array.from(new Set([...skill.global_flux_style_tokens, ...domainTokens]));
};

/**
 * FINAL ESER için KÜÇÜK iz: alana özgü etiketlerden en fazla `max` tanesi.
 * Amaç ustayı baskın estetik yapmak değil, yalnızca hafif bir aksan bırakmaktır;
 * bu yüzden 16 etiketlik tam set DEĞİL, alana en yakın 2-3 etiket döner.
 * Alan etiketi yoksa global etiketlerden ilk birkaçına düşer.
 */
export const getMasterTraceTokens = (
  master: MasterId,
  domain: DomainId,
  max = 3
): string[] => {
  const skill = getMasterSkill(master);
  if (!skill) return [];
  const domainTokens = skill.domain_traces[domain]?.flux_style_tokens ?? [];
  const pool = domainTokens.length > 0 ? domainTokens : skill.global_flux_style_tokens;
  // Strip paper-surface references so FLUX doesn't render the whole image as
  // a sketch floating on parchment — keep only technique/line-quality tokens.
  const cleaned = pool
    .map((t) =>
      t
        .replace(/\s+on\s+(aged\s+)?(laid\s+)?paper/gi, "")
        .replace(/\s*,\s*$/, "")
        .trim()
    )
    .filter((t) => t.length > 0);
  return cleaned.slice(0, Math.max(1, max));
};

/**
 * Ustanın bu alandaki BUGÜNKÜ TESİRİ — ideolojinin günümüzdeki gerçek karşılığı.
 * Triptiğin "Phase 03: Today's Resonance" panelinde gösterilir.
 * Üretilen AI eserine değil; gerçek çağdaş bir esere/görsele işaret eder.
 */
export const getMasterContemporaryReference = (
  master: MasterId,
  domain: DomainId
): MasterReferenceImage | null =>
  getMasterSkillDomainTrace(master, domain)?.contemporary_reference ?? null;

/** Ustanın bu alandaki endüstriyel halefi (isim + katkı + görsel). Yoksa null. */
export const getMasterIndustrialEvolution = (
  master: MasterId,
  domain: DomainId
): MasterIndustrialEvolution | null =>
  getMasterSkillDomainTrace(master, domain)?.industrial_evolution ?? null;

/** Endüstriyel dönemin mühendislik/blueprint görsel etiketleri. Yoksa boş dizi. */
export const getIndustrialTraceTokens = (
  master: MasterId,
  domain: DomainId
): string[] => getMasterIndustrialEvolution(master, domain)?.flux_style_tokens ?? [];

/**
 * Endüstriyel dönemin GERÇEK public-domain referans görseli (Phase 02 paneli).
 * Phase 01'in (`getMasterReferenceImage`) endüstriyel-çağ karşılığıdır. Yoksa null.
 */
export const getMasterIndustrialReference = (
  master: MasterId,
  domain: DomainId
): MasterReferenceImage | null =>
  getMasterIndustrialEvolution(master, domain)?.reference_image ?? null;
