import type { AlternativeIdea, IdeaVariations, WasteInventory } from "../types";
import { defineAgent } from "./system";
import { ZERO_WASTE_SYSTEM, jsonContract, inventoryBlock, styleBlock, labelForMaterialId } from "./skills";
import { pickInspirations, inspirationBlock } from "../inspiration-catalog";
import { getEntry } from "../waste-catalog";
import type { PipelineContext } from "./types";

/**
 * IDEAS AGENT (Zero-Waste Atelier · opsiyonel) — Alternatif Fikir Çeşitleme
 * ------------------------------------------------------------------------
 * Aynı envanterle yapılabilecek, ana tasarımdan FARKLI 2-3 alternatif eser fikri
 * üretir. Her fikir hangi mevcut malzemeleri kullandığını söyler ve gerekiyorsa
 * KÜÇÜK bir ek/opsiyonel malzeme önerir. Amaç: sanatçıya yön açmak ve "tek çıktıya
 * mahkûm olma" hissini kırmak. İlham havuzuyla topraklanır, böylece fikirler
 * gerçekten kurulabilir kalır.
 */

const MAX_IDEAS = 3;

const clampQty = (value: unknown): number => {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return 1;
  return Math.max(1, Math.round(numeric));
};

const cleanStr = (value: unknown, max = 400): string =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

const cleanStrArray = (value: unknown, max = 5): string[] =>
  Array.isArray(value)
    ? Array.from(
        new Set(
          value
            .map((item) => cleanStr(item, 60))
            .filter(Boolean),
        ),
      ).slice(0, max)
    : [];

/** LLM "materials_used" girdisini Türkçe etiket + adet çiftlerine normalize eder. */
const normalizeMaterials = (
  value: unknown,
  inventory: WasteInventory,
): { label: string; qty: number }[] => {
  if (!Array.isArray(value)) return [];
  const out: { label: string; qty: number }[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const record = raw as Record<string, unknown>;
    const rawLabel = cleanStr(record.label ?? record.id ?? record.name, 80);
    if (!rawLabel) continue;
    // LLM id verdiyse (ör. "dry_branch") Türkçe etikete çevir.
    const label = /^[a-z0-9_]+$/.test(rawLabel)
      ? labelForMaterialId(rawLabel, inventory)
      : rawLabel;
    out.push({ label, qty: clampQty(record.qty ?? record.quantity ?? 1) });
    if (out.length >= 8) break;
  }
  return out;
};

const allInventoryMaterials = (inventory: WasteInventory): { label: string; qty: number }[] =>
  inventory.items.map((item) => ({ label: item.label, qty: item.qty }));

const normalizeIdeas = (raw: any, ctx: PipelineContext): IdeaVariations => {
  const inventory = ctx.inventory ?? { items: [], total_pieces: 0 };
  const list = Array.isArray(raw?.ideas) ? raw.ideas : Array.isArray(raw) ? raw : [];
  const ideas: AlternativeIdea[] = [];

  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const title = cleanStr(record.title ?? record.name, 120);
    const summary = cleanStr(record.summary ?? record.what ?? record.description, 400);
    if (!title || !summary) continue;

    const materialsUsed = normalizeMaterials(record.materials_used ?? record.materials, inventory);
    ideas.push({
      title,
      summary,
      materials_used: materialsUsed.length ? materialsUsed : allInventoryMaterials(inventory),
      extra_materials: cleanStrArray(record.extra_materials ?? record.additional_materials, 4),
      why: cleanStr(record.why ?? record.rationale, 240),
    });
    if (ideas.length >= MAX_IDEAS) break;
  }

  return { ideas };
};

/** İlham havuzundan deterministik, malzemeyle topraklanmış yedek fikirler. */
const fallbackIdeas = (ctx: PipelineContext): IdeaVariations => {
  const inventory = ctx.inventory ?? { items: [], total_pieces: 0 };
  if (!inventory.items.length) return { ideas: [] };

  const invIds = new Set(inventory.items.map((it) => it.id));
  const inspirations = pickInspirations(inventory, ctx.style, MAX_IDEAS);

  const ideas: AlternativeIdea[] = inspirations.map((entry) => {
    const used = inventory.items
      .filter((it) => entry.materials.includes(it.id))
      .map((it) => ({ label: it.label, qty: it.qty }));
    const extra = entry.materials
      .filter((mat) => !invIds.has(mat))
      .map((mat) => getEntry(mat)?.label.tr ?? mat.replace(/_/g, " "))
      .slice(0, 3);

    return {
      title: entry.title,
      summary: `${entry.what} ${entry.approach}`.slice(0, 400),
      materials_used: used.length ? used : allInventoryMaterials(inventory),
      extra_materials: extra,
      why: "Bu form, envanterindeki malzeme ailelerinin fiziksel özellikleriyle (taşıma, gerilme, membran, ışık) uyumludur.",
    };
  });

  return { ideas };
};

export const ideasAgent = defineAgent<IdeaVariations>({
  id: "ideas",
  title: "Alternatif Fikirler",
  responseKey: "ideas",
  systemOverride: ZERO_WASTE_SYSTEM,
  temperature: 0.85,
  requires: ["inventory"],
  role: `ALTERNATİF FİKİR ÇEŞİTLEME ajanısın.

Görevin: Aynı atık envanteriyle yapılabilecek, birbirinden ve ana tasarımdan FARKLI 2-3 alternatif sıfır-atık kavramsal eser fikri önermek. Sanatçıya yön açan, ilham veren bir "başka neler yapılabilir?" panosu üretirsin.

Kurallar:
- Her fikir gerçekten kurulabilir olmalı; saçma, imkânsız veya dekoratif craft olmamalı.
- Her fikir, mevcut envanterdeki malzemelerin fiziksel mantığına dayanmalı (taşıma, gerilme, membran, ışık, denge, eklem).
- Bir fikir ek malzeme gerektiriyorsa bunu KÜÇÜK ve makul tut (örn. "biraz ip", "bir avuç tutkal"), extra_materials alanında açıkça belirt; envanterdekileri buraya yazma.
- materials_used alanında malzemeleri DAİMA Türkçe görünen adıyla yaz ("kuru dal", "plastik kapak"); İngilizce/snake_case kimlik yazma.
- Fikirler ana tasarımı tekrarlamasın; farklı form aileleri (mekanizma, kabuk, ışık, arazi, maske, kinetik, hafıza kutusu) dener.
- Ton ciddi ve küratöryel; hobi/okul projesi dili kullanma.`,
  buildUserPrompt: (ctx) => {
    const inspirations = pickInspirations(ctx.inventory, ctx.style, 4);
    const mainTitle = ctx.design?.artwork_title?.trim();
    return `${inventoryBlock(ctx.inventory)}

${styleBlock(ctx.style)}
${mainTitle ? `\n## ANA TASARIM (tekrarlama)\nKullanıcının ana eseri: "${mainTitle}". Alternatif fikirler bundan belirgin biçimde farklı olmalı.\n` : ""}
${inspirationBlock(inspirations)}

Yukarıdaki envanterle yapılabilecek 2-3 ALTERNATİF eser fikri üret. Her fikir farklı bir form/yaklaşım denesin.

${jsonContract(`{
  "ideas": [
    {
      "title": "Kısa, çağrışımlı Türkçe başlık",
      "summary": "Eserin ne olduğu ve nasıl kurulacağı — 1-2 cümle",
      "materials_used": [ { "label": "kuru dal", "qty": 1 }, { "label": "tel", "qty": 4 } ],
      "extra_materials": ["biraz ip"],
      "why": "Bu fikrin malzemelerle neden uyumlu olduğu — 1 cümle"
    }
  ]
}`)}`;
  },
  validate: (raw, ctx) => {
    const normalized = normalizeIdeas(raw, ctx);
    return normalized.ideas.length ? normalized : fallbackIdeas(ctx);
  },
  fallback: (ctx) => fallbackIdeas(ctx),
});
