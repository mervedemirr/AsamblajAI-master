/* Zero-Waste pipeline mantığı — offline doğrulama (ağ yok, ajan fallback'leri + motor). */
import { normalize, validateConservation, deriveBOM } from '../src/lib/material-engine.ts';
import { buildAssemblagePrompt } from '../src/lib/flux-assemblage.ts';
import { getStyle } from '../src/lib/styles-catalog.ts';
import { wasteAnalyzerAgent } from '../src/lib/agents/waste-analyzer.agent.ts';
import { designAgent } from '../src/lib/agents/design.agent.ts';
import { instructionAgent } from '../src/lib/agents/instruction.agent.ts';
import { visualPromptAgent } from '../src/lib/agents/visual-prompt.agent.ts';
import type { PipelineContext } from '../src/lib/agents/types.ts';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, extra?: unknown) => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`, extra ?? ''); }
};

console.log('\n[A] analyze (custom doldurma — fallback)');
const invRaw = normalize({ mode: 'freetext', text: '2 pet şişe, gazete, uzaylı kristali' });
const ctxA: PipelineContext = { inventory: invRaw };
const inv = wasteAnalyzerAgent.validate({}, ctxA); // LLM yokmuş gibi
const custom = inv.items.find(i => i.id.startsWith('custom:'));
ok('custom item korundu', !!custom);
ok('custom photo_descriptor dolduruldu', !!custom && custom.photo_descriptor.length > 0, custom?.photo_descriptor);
ok('katalog öğeleri yerinde', inv.items.some(i => i.id === 'pet_bottle') && inv.items.some(i => i.id === 'newspaper'));

console.log('\n[B] design (LLM uydurma + aşım denese bile sanitize)');
const style = getStyle('davinci')!;
const ctxB: PipelineContext = { ...ctxA, inventory: inv, style };
const evilRaw = {
  artwork_title: 'Test Kanat', concept: 'x', artist_note: 'y',
  component_material_map: [
    { component: 'iskelet', role: 'çatı', materials_used: [{ id: 'diamond', qty_used: 5 }, { id: 'pet_bottle', qty_used: 99 }] },
    { component: 'zar', role: 'yüzey', materials_used: [{ id: 'newspaper', qty_used: 1 }] },
  ],
};
const design = designAgent.validate(evilRaw, ctxB);
const report = validateConservation(inv, design);
ok('uydurma malzeme atıldı (korunum geçerli)', report.valid, report.errors);
ok('pet_bottle aşımı kırpıldı (≤ mevcut)', design.component_material_map
   .flatMap(c => c.materials_used).filter(m => m.id === 'pet_bottle')
   .every(m => m.qty_used <= (inv.items.find(i => i.id === 'pet_bottle')?.qty ?? 0)));
console.log('   tasarım:', design.component_material_map.map(c => `${c.component}[${c.materials_used.map(m=>m.id+'×'+m.qty_used).join('+')}]`).join(' '));

console.log('\n[C] design fallback (LLM tamamen düşmüş)');
const dFallback = designAgent.fallback(ctxB);
ok('fallback envanteri kullanır', dFallback.component_material_map.length > 0);
ok('fallback korunum-geçerli', validateConservation(inv, dFallback).valid);

console.log('\n[D] instruction (BOM tasarımdan deterministik)');
const ctxD: PipelineContext = { ...ctxB, design };
const prospectus = instructionAgent.validate({ steps: [{ n: 1, instruction: 'kes' }], tools_needed: ['makas'] }, ctxD);
const bom = deriveBOM(inv, design);
ok('BOM boş değil', prospectus.bill_of_materials.length > 0);
ok('BOM = deriveBOM (tutarlı)', JSON.stringify(prospectus.bill_of_materials) === JSON.stringify(bom));
ok('installation steps fallback dolduruldu', prospectus.installation_steps!.length > 0);
ok('safety and prep fallback dolduruldu', prospectus.safety_and_prep!.length > 0);
console.log('   BOM:', prospectus.bill_of_materials.map(b => `${b.label}×${b.qty}`).join(', '));
console.log('   adımlar:', prospectus.steps.length, '| süre:', prospectus.estimated_time);

console.log('\n[E] deterministic assemblage prompt');
const ap = buildAssemblagePrompt(inv, design, style);
ok('prompt malzemeleri içerir (PET)', /PET/i.test(ap.flux_prompt));
ok('prompt stili içerir (Leonardo)', /Leonardo/i.test(ap.flux_prompt));

console.log('\n[F] visual-prompt agent (dynamic LLM optimization & fallback)');
const ctxF: PipelineContext = { ...ctxD, style };
const vpo = visualPromptAgent.validate({ flux_prompt: 'Optimized PET wing', negative_prompt: 'blurry' }, ctxF);
ok('custom validation is applied', vpo.flux_prompt === 'Optimized PET wing');

const vFallback = visualPromptAgent.fallback(ctxF);
ok('fallback contains style elements', /Leonardo/i.test(vFallback.flux_prompt));
ok('fallback contains materials (PET)', /PET/i.test(vFallback.flux_prompt));

console.log(`\n=== ${pass} geçti, ${fail} kaldı ===`);
process.exit(fail === 0 ? 0 : 1);
