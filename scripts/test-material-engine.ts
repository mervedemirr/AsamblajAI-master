/* Geçici doğrulama scripti — material-engine "ne eksik ne fazla" kanıtı. */
import { normalize, validateConservation, pickExampleInventory } from '../src/lib/material-engine.ts';
import { ArtworkDesign } from '../src/lib/types.ts';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, extra?: unknown) => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`, extra ?? ''); }
};

console.log('\n[1] normalize (freetext)');
const inv = normalize({ mode: 'freetext', text: '2 plastik şişe, kırık şemsiye, eski gazete' });
console.log('   ->', inv.items.map(i => `${i.label} x${i.qty} [${i.id}]`).join(' | '));
ok('PET şişe qty=2', inv.items.some(i => i.id === 'pet_bottle' && i.qty === 2));
ok('şemsiye teli yakalandı', inv.items.some(i => i.id === 'umbrella_rib'));
ok('gazete yakalandı', inv.items.some(i => i.id === 'newspaper'));
ok('total_pieces doğru', inv.total_pieces === inv.items.reduce((s,i)=>s+i.qty,0));

console.log('\n[2] normalize (selection)');
const selInv = normalize({ mode: 'selection', selection: [{ id: 'tin_can', qty: 3 }, { id: 'wire', qty: 4 }] });
ok('teneke x3', selInv.items.some(i => i.id === 'tin_can' && i.qty === 3));
ok('custom üretmedi', selInv.items.every(i => !i.id.startsWith('custom:')));

console.log('\n[3] custom (eşleşmeyen)');
const cInv = normalize({ mode: 'freetext', text: 'uzaylı kristali' });
ok('custom item üretti', cInv.items.some(i => i.id.startsWith('custom:')));

console.log('\n[4] validateConservation — geçerli & sıfır atık');
const goodDesign: ArtworkDesign = {
  artwork_title: 't', concept: 'c', artist_note: 'n',
  component_material_map: [
    { component: 'iskelet', role: 'r', materials_used: [{ id: 'umbrella_rib', qty_used: 1 }] },
    { component: 'zar', role: 'r', materials_used: [{ id: 'pet_bottle', qty_used: 2 }, { id: 'newspaper', qty_used: 1 }] },
  ],
  leftover: [], is_zero_waste: false,
};
const r1 = validateConservation(inv, goodDesign);
ok('valid=true', r1.valid, r1.errors);
ok('is_zero_waste=true', r1.is_zero_waste, r1.leftover);

console.log('\n[5] validateConservation — uydurma malzeme');
const fakeDesign: ArtworkDesign = { ...goodDesign,
  component_material_map: [{ component: 'x', role: 'r', materials_used: [{ id: 'diamond', qty_used: 1 }] }] };
const r2 = validateConservation(inv, fakeDesign);
ok('valid=false (uydurma yakalandı)', r2.valid === false, r2.errors);

console.log('\n[6] validateConservation — aşım');
const overDesign: ArtworkDesign = { ...goodDesign,
  component_material_map: [{ component: 'x', role: 'r', materials_used: [{ id: 'pet_bottle', qty_used: 99 }] }] };
const r3 = validateConservation(inv, overDesign);
ok('valid=false (aşım yakalandı)', r3.valid === false, r3.errors);

console.log('\n[7] pickExampleInventory');
const ex = pickExampleInventory();
ok('envanter dolu', ex.inventory.items.length > 0);
ok('miktarlar pozitif', ex.inventory.items.every(i => i.qty > 0));
ok('stil geçerli', !!ex.style?.id);
console.log('   ->', ex.style.label_tr, '|', ex.inventory.items.map(i=>`${i.label} x${i.qty}`).join(', '));

console.log(`\n=== ${pass} geçti, ${fail} kaldı ===`);
process.exit(fail === 0 ? 0 : 1);
