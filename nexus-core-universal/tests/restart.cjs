const test=require('node:test');
const assert=require('node:assert/strict');
const {snapshot,autoMerge,asFile,approvedSession,waitForCapture}=require('../mobile/inventory.js');
function sample(){
  const doc=structuredClone(require('../mobile/evidence.json'));
  const rows=snapshot(doc,[]).map(r=>({...r.item,period:15}));
  const last={ticket:require('node:crypto').randomBytes(12).toString('hex'),origin:doc.origin,ids:rows.map(r=>r.id),captured:doc.captured_at,period:15};
  return {doc,rows,last};
}
test('0 a 3000 ms aguardam o relógio local sem reescrever nenhuma observação',async()=>{
  for(const ms of [-100,0,1,1000,2000,2999,3000]){
    const {doc}=sample(),original=structuredClone(doc);
    const at=Date.parse(doc.captured_at);
    let local=at-ms;
    await waitForCapture(doc,()=>local,async t=>{local+=t});
    assert.ok(local>=at);assert.deepEqual(doc,original);
  }
});
test('desvio de 3001 ms é rejeitado sem esperar, ordem interna continua obrigatória',async()=>{
  const {doc}=sample(),at=Date.parse(doc.captured_at);
  await assert.rejects(waitForCapture(doc,()=>at-3001,async()=>assert.fail()),/clock/);
  doc.items[0].stamp=new Date(at+1000).toISOString().replace('.000Z','Z');
  assert.throws(()=>snapshot(doc,[]),/UTC/);
});
test('sem autorização salva não há retomada, nem segredo ou identificador de sessão na exportação',()=>{
  const {rows,last}=sample();
  assert.equal(approvedSession(null,rows),null);
  assert.equal(approvedSession({...last,ticket:undefined},rows),null);
  assert.ok(!asFile(rows,'Cópia',2).includes(last.ticket));
  assert.ok(!asFile(rows,'Cópia',1).includes(last.ticket));
});
test('reabertura só recupera os itens revistos, com vínculo e identidade preservados',()=>{
  const {rows,last,doc}=sample();
  const saved=JSON.parse(JSON.stringify({last,rows}));
  const session=approvedSession(saved.last,saved.rows);
  assert.ok(session.restoring);assert.deepEqual(autoMerge(doc,saved.rows,session),rows);
  doc.captured_at=doc.items[0].stamp='2026-04-12T10:21:00Z';doc.items[0].state='Indisponível confirmado';
  const next=autoMerge(doc,rows,session);
  assert.equal(next.length,3);assert.equal(next[1].parent,rows[0].id);assert.equal(next[1].state,'Online');
});
test('mudanças na origem, na seleção ou no vínculo impedem a retomada indevida',()=>{
  const {rows,last,doc}=sample();
  for(const patch of [{origin:'Outra origem'},{ids:[rows[1].id]},{period:30},{ticket:'inválido'},{ids:[rows[0].id,rows[0].id]},{captured:'2026-04-12T10:19:00Z'}])
    assert.throws(()=>approvedSession({...last,...patch},rows));
  const resumed=approvedSession(last,rows);
  assert.throws(()=>autoMerge({...doc,origin:'Outra fonte'},rows,resumed));
  doc.items.pop();assert.throws(()=>autoMerge(doc,rows,resumed));
});

test('mudanças na identificação remota exigem revisão e a exportação preserva os nomes locais',()=>{
  const {rows,last,doc}=sample();
  const resumed=approvedSession(last,rows);
  rows[1].team='Outro grupo local';rows[1].name='Nome local';
  assert.deepEqual(autoMerge(doc,rows,resumed),rows);
  for(const key of ['name','team','source','basis']){
    const next=structuredClone(doc);
    next.captured_at='2026-04-12T10:21:00Z';
    next.items[1][key]=key==='basis'?'manual':'Mudou';
    assert.throws(()=>autoMerge(next,rows,resumed),/Revise/);
  }
  const copy=JSON.parse(asFile(rows,'Cópia',2));
  assert.equal(copy.items[1].name,'Nome local');
  assert.equal(copy.items[1].team,'Outro grupo local');
  assert.ok(!('reported' in copy.items[1]));
});
