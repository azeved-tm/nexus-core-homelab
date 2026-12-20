const test=require('node:test');
const assert=require('node:assert/strict');
const {snapshot,autoMerge,asFile,mergePreview}=require('../mobile/inventory.js');
const fixture=()=>structuredClone(require('../mobile/evidence.json'));
function session(){
  const doc=fixture();
  const rows=mergePreview([],snapshot(doc,[]),[0,1,2]);
  for(const r of rows)r.period=5;
  return {doc,rows,s:{origin:doc.origin,ids:rows.map(r=>r.id),period:5}};
}
test('v2 separa execução, saúde, alertas, métricas e vínculos explícitos',()=>{
  const {rows}=session();
  assert.equal(rows[2].runtime,'running');assert.equal(rows[2].state,'Não verificado');
  assert.equal(rows[2].parent,'');assert.equal(rows[1].parent,rows[0].id);
  assert.equal(rows[1].link.basis,'observed');assert.equal(rows[0].alerts[0].severity,'warning');
  assert.equal(rows[0].storage[0].available_bytes,15032385536);
});
test('execução isolada nunca confirma serviço online ou fora',()=>{
  for(const state of ['Online','Indisponível confirmado']){
    const doc=fixture();doc.items[2].state=state;delete doc.items[2].runtime;
    assert.equal(snapshot(doc,[])[2].item.state,'Não verificado');
  }
});
test('v2 preserva evidências no retorno e permite redução explícita para v1',()=>{
  const {rows}=session();
  const restored=snapshot(JSON.parse(asFile(rows,'Revisão',2)),[]).map(r=>r.item);
  for(const [i,r] of rows.entries())for(const k of ['link','alerts','storage','stamp','source','state','runtime','basis'])assert.deepEqual(restored[i][k],r[k]);
  assert.equal(restored[1].parent,restored[0].id);
  const old=JSON.parse(asFile(rows,'Revisão',1));
  assert.equal(old.version,1);assert.equal(old.items[2].state,'Não verificado');
  assert.equal(snapshot(old,[])[1].item.link.basis,'declared');
  assert.ok(!('storage' in old.items[0]));
});
test('repetição não duplica e troca de estado mantém vínculo e grupo local',()=>{
  const {rows,s,doc}=session();
  rows[0].team='Novo grupo';rows[1].name='Nome local';
  assert.deepEqual(autoMerge(doc,rows,s),rows);
  doc.captured_at=doc.items[0].stamp='2026-04-12T10:21:00Z';doc.items[0].state='Indisponível confirmado';
  const next=autoMerge(doc,rows,s);
  assert.equal(next[0].state,doc.items[0].state);assert.equal(next[1].state,'Online');
  assert.equal(next[0].team,rows[0].team);assert.equal(next[1].name,rows[1].name);
  assert.equal(rows[0].state,'Online');
});
test('omissão não limpa alertas nem discos, lista vazia confirma resolução',()=>{
  const {rows,s,doc}=session();doc.captured_at='2026-04-12T10:21:00Z';
  delete doc.items[0].alerts;delete doc.items[0].storage;
  const r=autoMerge(doc,rows,s)[0];assert.deepEqual(r.alerts,rows[0].alerts);assert.deepEqual(r.storage,rows[0].storage);
  doc.items[0].alerts=[];assert.deepEqual(autoMerge(doc,rows,s)[0].alerts,[]);
});
test('mudanças de conjunto, de vínculo, origem e dados antigos exigem revisão atômica',()=>{
  const {rows,s}=session(),before=JSON.stringify(rows);
  for(const mutate of [
    d=>d.items.pop(),d=>d.items.push({...d.items[2],id:'outro',name:'Novo'}),
    d=>d.origin='Outra',d=>{delete d.items[1].link;delete d.items[1].parent_id},
    d=>d.items[1].link.source='Outra',d=>d.items[1].stamp='2021-01-01T10:00:00Z',
    d=>d.items[0].storage[0].stamp='2021-01-01T10:00:00Z',
    d=>d.items[0].alerts[0].stamp='2021-01-01T10:00:00Z',
    d=>d.items[0].alerts=[],d=>d.items[1].link.stamp='2021-01-01T10:00:00Z',
    d=>d.captured_at='2026-04-12T10:19:59Z'
  ]){
    const doc=fixture();mutate(doc);assert.throws(()=>autoMerge(doc,rows,s));
    assert.equal(JSON.stringify(rows),before);
  }
});
test('contrato rejeita valores inválidos, dados extras e vínculo sem evidência',()=>{
  for(const mutate of [
    d=>delete d.items[1].link,d=>delete d.items[1].link.source,d=>d.items[1].parent_id='s2',
    d=>d.items[2].runtime='incerto',d=>d.items[0].storage[0].used_bytes=-1,
    d=>d.items[0].storage[0].total_bytes=1,d=>d.items[0].storage[0].available_bytes=2**53,
    d=>d.items[0].alerts[0].severity='anônimo',d=>d.items[0].alerts[0].token='proibido',
    d=>d.items[0].alerts.push(d.items[0].alerts[0]),d=>d.items[1].basis='unknown',
    d=>delete d.captured_at,d=>d.captured_at='2099-12-10T00:00:00Z',
    d=>d.items[0].alerts[0].stamp='2026-04-13T10:21:00Z',d=>d.items[0].storage[0].name='',
    d=>d.extra=1
  ]){
    const doc=fixture();mutate(doc);assert.throws(()=>snapshot(doc,[]));
  }
});
test('v1 sem horário não substitui estado observado e não rebaixa uma origem v2',()=>{
  const {rows}=session(),doc=fixture();
  const input={version:1,origin:doc.origin,items:[{id:'n1',name:'Nebulosa-01',team:'Estúdio',kind:'Host'}]};
  assert.notEqual(snapshot(input,rows)[0].status,'Vinculado');
  const prev=snapshot({...input,items:[{...input.items[0],state:'Online',stamp:doc.captured_at}]},[])[0].item;
  assert.equal(snapshot(input,[prev])[0].status,'Mais antigo');
});
