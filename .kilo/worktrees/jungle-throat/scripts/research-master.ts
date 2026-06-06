/**
 * research-master.ts — Arketip DERİN ARAŞTIRMA üreticisi.
 *
 * Bir ustanın gerçek eserlerini/çizimlerini/stilini/icatlarını yapılandırılmış
 * kaynaklardan (Wikipedia, müze sayfaları) Firecrawl ile tarar, mevcut LLM
 * sağlayıcı zinciriyle (providers.ts) tek bir `MasterSkill` nesnesine sentezler
 * ve `src/lib/masters/<id>/skill.json` + `skill.md` olarak yazar.
 *
 * Bu, runtime'da DEĞİL build-time'da bir kez çalışır; çıktısı statik olarak
 * pipeline'a yüklenir ve üretilen eserde görünür bir iz bırakır.
 *
 * Kullanım:
 *   npx tsx scripts/research-master.ts leonardo
 *   npx tsx scripts/research-master.ts mimar-sinan
 *   npx tsx scripts/research-master.ts matrakci-nasuh
 */

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { Firecrawl } from "firecrawl";
import fs from "node:fs";
import path from "node:path";
import { callLLM } from "../src/lib/agents/providers";
import { ARCHETYPES } from "../src/lib/archetypes";
import type { DomainId, MasterId, MasterSkill } from "../src/lib/types";

/** Her usta için tarama kaynakları (yapılandırılmış, güvenilir URL'ler). */
const SOURCES: Record<MasterId, string[]> = {
  leonardo: [
    "https://en.wikipedia.org/wiki/Leonardo_da_Vinci",
    "https://en.wikipedia.org/wiki/Science_and_inventions_of_Leonardo_da_Vinci",
    "https://en.wikipedia.org/wiki/Codex_on_the_Flight_of_Birds",
    "https://en.wikipedia.org/wiki/Vitruvian_Man",
    "https://en.wikipedia.org/wiki/Studies_of_the_Foetus_in_the_Womb",
  ],
  "mimar-sinan": [
    "https://en.wikipedia.org/wiki/Mimar_Sinan",
    "https://en.wikipedia.org/wiki/Selimiye_Mosque",
    "https://en.wikipedia.org/wiki/S%C3%BCleymaniye_Mosque",
    "https://en.wikipedia.org/wiki/%C5%9Eehzade_Mosque",
    "https://en.wikipedia.org/wiki/K%C3%BClliye",
    "https://en.wikipedia.org/wiki/K%C4%B1rk%C3%A7e%C5%9Fme",
  ],
  "matrakci-nasuh": [
    "https://en.wikipedia.org/wiki/Matrak%C3%A7%C4%B1_Nasuh",
    "https://en.wikipedia.org/wiki/Ottoman_miniature",
    "https://en.wikipedia.org/wiki/Ottoman_cartography",
    "https://en.wikipedia.org/wiki/Suleiman_the_Magnificent",
  ],
};

/** Tek kaynaktan alınacak maksimum karakter (token bütçesini korur). */
const PER_SOURCE_CHARS = 6000;

const stripJsonFence = (text: string): string => {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  return start >= 0 && end > start ? body.slice(start, end + 1) : body;
};

async function scrapeSources(fc: Firecrawl, urls: string[]): Promise<string> {
  const chunks: string[] = [];
  for (const url of urls) {
    try {
      process.stdout.write(`  • scraping ${url} … `);
      const doc = await fc.scrape(url, { formats: ["markdown"], onlyMainContent: true });
      const md = (doc.markdown || "").slice(0, PER_SOURCE_CHARS);
      if (md.includes("Wikipedia does not have an article with this exact name")) {
        console.log("dead page (404) — skipped");
        continue;
      }
      if (md.trim()) {
        chunks.push(`### SOURCE: ${url}\n${md}`);
        console.log(`ok (${md.length} chars)`);
      } else {
        console.log("empty");
      }
    } catch (e: any) {
      console.log(`failed: ${e?.message ?? e}`);
    }
  }
  return chunks.join("\n\n---\n\n");
}

function buildSynthesisPrompt(master: MasterId, corpus: string): { system: string; user: string } {
  const archetype = ARCHETYPES[master];
  const domainIds = archetype.domains.map((d) => `${d.id} (${d.tr})`).join(", ");

  const system = `Sen bir sanat tarihi + kavramsal sanat + endüstriyel tasarım araştırmacısısın.
Görevin: aşağıdaki taranmış kaynaklardan bir ustanın GERÇEK eserlerini, çizim/stil imzasını ve
düşünme prensiplerini çıkarıp tek bir geçerli JSON nesnesine sentezlemek.
KURALLAR:
- Biyografik özgeçmiş yazma; üretim/düşünme mantığına ve GÖRSEL imzaya odaklan.
- "flux_style_tokens" ve "global_flux_style_tokens" alanları DAİMA İNGİLİZCE ve FLUX görsel modelinin
  anlayacağı somut görsel etiketler olmalı (malzeme, çizgi, doku, ışık, kompozisyon). Türkçe yazma.
- "visual_dna" alanları da DAİMA İNGİLİZCE betimleyici cümleler olmalı.
- summary, why_it_matters, technique_notes, thinking_principles alanları TÜRKÇE olmalı.
- Uydurma. Yalnızca kaynaklardaki bilgiyi ve genel kabul görmüş sanat tarihi bilgisini kullan.
- SADECE tek bir geçerli JSON nesnesi döndür; şema dışı hiçbir metin yazma.`;

  const user = `USTA: ${archetype.name} (id: ${master})
DOLDURULACAK ALANLAR (domain_traces içine bu alan id'lerini kullan): ${domainIds}

Aşağıdaki JSON şemasına BİREBİR uy:
{
  "master_id": "${master}",
  "display_name": "${archetype.name}",
  "summary": "TR, 2-3 cümle: ustanın düşünme/üretme biçiminin özü",
  "signature_works": [
    { "title": "...", "year": "...", "medium": "...", "why_it_matters": "TR tek cümle" }
  ],
  "visual_dna": {
    "line_quality": "EN",
    "palette": "EN",
    "composition": "EN",
    "texture": "EN",
    "medium": "EN"
  },
  "technique_notes": ["TR madde", "..."],
  "thinking_principles": ["TR madde", "..."],
  "global_flux_style_tokens": ["EN token", "EN token", "..."],
  "domain_traces": {
    "<domain_id>": {
      "key_artifacts": ["bu alandaki somut eser/çizim/icat adları"],
      "visual_motifs": ["EN görsel motif"],
      "flux_style_tokens": ["EN FLUX etiketi"],
      "industrial_evolution": {
        "master_name": "bu prensibi ENDÜSTRİ çağında sürdüren GERÇEK figür(ler) — gerçek isim",
        "era": "yaklaşık dönem (örn. 19.–20. yüzyıl)",
        "contribution": "TR tek cümle: bu figürün katkısı",
        "flux_style_tokens": ["EN mühendislik/blueprint görsel etiketi"]
      }
    }
  },
  "sources": ${JSON.stringify(SOURCES[master])}
}

İçerik kuralları:
- signature_works: en az 5 gerçek eser.
- global_flux_style_tokens: 8-12 güçlü İngilizce etiket.
- domain_traces: yukarıda listelenen TÜM alan id'leri için bir giriş üret; her birinde 3-5 flux_style_tokens.
- industrial_evolution: her alan için, ustanın prensibini endüstri çağında sürdüren GERÇEK figürü ADIYLA ver (master_name) + 3-4 mühendislik/blueprint flux_style_tokens. UYDURMA isim verme.
- reference_image alanlarını ÜRETME: hem geçmiş hem endüstriyel referans görsel URL'leri executor tarafından elle doğrulanıp eklenir/korunur (LLM güvenilir Wikimedia URL'si üretemez).

TARANMIŞ KAYNAKLAR:
${corpus}`;

  return { system, user };
}

function toMarkdown(skill: MasterSkill): string {
  const works = skill.signature_works
    .map((w) => `- **${w.title}**${w.year ? ` (${w.year})` : ""} — ${w.why_it_matters}`)
    .join("\n");
  const domains = Object.entries(skill.domain_traces)
    .map(([id, t]) => {
      const ind = t!.industrial_evolution;
      const indLine = ind
        ? `\n- **Industrial successor:** ${ind.master_name} (${ind.era}) — ${ind.contribution}\n- **Industrial FLUX tokens:** \`${ind.flux_style_tokens.join("`, `")}\``
        : "";
      return `### ${id}\n- **Artifacts:** ${t!.key_artifacts.join("; ")}\n- **Visual motifs:** ${t!.visual_motifs.join(
        "; "
      )}\n- **FLUX tokens:** \`${t!.flux_style_tokens.join("`, `")}\`${indLine}`;
    })
    .join("\n\n");

  return `# ${skill.display_name} — Skill Dosyası

> Otomatik üretildi: ${skill.generated_at} · Kaynaklar Firecrawl ile tarandı.

${skill.summary}

## İmza Eserler
${works}

## Görsel DNA
- **Line:** ${skill.visual_dna.line_quality}
- **Palette:** ${skill.visual_dna.palette}
- **Composition:** ${skill.visual_dna.composition}
- **Texture:** ${skill.visual_dna.texture}
- **Medium:** ${skill.visual_dna.medium}

## Teknik Notlar
${skill.technique_notes.map((n) => `- ${n}`).join("\n")}

## Düşünme Prensipleri
${skill.thinking_principles.map((p) => `- ${p}`).join("\n")}

## Global FLUX Stil Etiketleri
\`${skill.global_flux_style_tokens.join("`, `")}\`

## Alan İzleri
${domains}

## Kaynaklar
${skill.sources.map((s) => `- ${s}`).join("\n")}
`;
}

async function main() {
  const master = (process.argv[2] || "leonardo") as MasterId;
  if (!SOURCES[master]) {
    console.error(`Bilinmeyen usta: ${master}. Geçerli: ${Object.keys(SOURCES).join(", ")}`);
    process.exit(1);
  }
  if (!process.env.FIRECRAWL_API_KEY) {
    console.error("FIRECRAWL_API_KEY tanımlı değil (.env.local).");
    process.exit(1);
  }

  console.log(`\n🔬 Araştırma başlıyor: ${master}`);
  const fc = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

  const cachePath = path.join("scripts", `.cache-${master}.md`);
  let corpus: string;
  if (process.argv.includes("--from-cache") && fs.existsSync(cachePath)) {
    console.log(`→ Önbellekten okunuyor: ${cachePath}`);
    corpus = fs.readFileSync(cachePath, "utf8");
  } else {
    console.log("→ Kaynaklar taranıyor (Firecrawl):");
    corpus = await scrapeSources(fc, SOURCES[master]);
    if (!corpus.trim()) {
      console.error("Hiçbir kaynak taranamadı. Çıkılıyor.");
      process.exit(1);
    }
    fs.writeFileSync(cachePath, corpus);
    console.log(`  taranan içerik önbelleğe yazıldı: ${cachePath}`);
  }

  console.log("→ LLM ile sentezleniyor…");
  const { system, user } = buildSynthesisPrompt(master, corpus);
  const { text, provider } = await callLLM({ system, user, temperature: 0.4 });
  console.log(`  sağlayıcı: ${provider}`);

  let parsed: MasterSkill;
  try {
    parsed = JSON.parse(stripJsonFence(text));
  } catch (e: any) {
    console.error("JSON parse başarısız. Ham çıktı kaydediliyor: scripts/.last-research-raw.txt");
    fs.writeFileSync(path.join("scripts", ".last-research-raw.txt"), text);
    process.exit(1);
  }

  const skill: MasterSkill = {
    ...parsed,
    master_id: master,
    display_name: ARCHETYPES[master].name,
    generated_at: new Date().toISOString().slice(0, 10),
    sources: SOURCES[master],
  };

  const outDir = path.join("src", "lib", "masters", master);
  fs.mkdirSync(outDir, { recursive: true });

  // CURATED REFERANS GÖRSELLERİ KORU. LLM güvenilir public-domain Wikimedia URL'si
  // üretemediği için reference_image'lar elle doğrulanır. Yeniden araştırma
  // çalıştırıldığında bu curated görselleri (hem geçmiş hem endüstriyel) eski
  // skill.json'dan taşıyıp üzerine yazılmasını önlüyoruz.
  const existingPath = path.join(outDir, "skill.json");
  if (fs.existsSync(existingPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(existingPath, "utf8")) as MasterSkill;
      for (const id of Object.keys(skill.domain_traces) as DomainId[]) {
        const trace = skill.domain_traces[id];
        const old = prev.domain_traces?.[id];
        if (!trace || !old) continue;
        if (old.reference_image && !trace.reference_image) {
          trace.reference_image = old.reference_image;
        }
        if (old.industrial_evolution?.reference_image && trace.industrial_evolution) {
          trace.industrial_evolution.reference_image = old.industrial_evolution.reference_image;
        }
      }
      console.log("  curated referans görseller eski skill.json'dan korundu.");
    } catch {
      console.warn("  uyarı: eski skill.json okunamadı; referans görseller korunamadı.");
    }
  }
  fs.writeFileSync(path.join(outDir, "skill.json"), JSON.stringify(skill, null, 2) + "\n");
  fs.writeFileSync(path.join(outDir, "skill.md"), toMarkdown(skill));

  console.log(`\n✅ Yazıldı:`);
  console.log(`   ${path.join(outDir, "skill.json")}`);
  console.log(`   ${path.join(outDir, "skill.md")}`);
  console.log(
    `\n   İmza eser: ${skill.signature_works.length} · Alan izi: ${Object.keys(skill.domain_traces).length} · Global token: ${skill.global_flux_style_tokens.length}`
  );
}

main().catch((e) => {
  console.error("Araştırma hatası:", e);
  process.exit(1);
});
