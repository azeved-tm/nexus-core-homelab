const vm = require('node:vm');
const fs = require('node:fs');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const src = (file) => fs.readFileSync(path.join(__dirname, '../mobile', file), 'utf8');
const inventory = JSON.parse(src('inventory.json'));
const context = {crypto:require('node:crypto').webcrypto, Blob, fixtures:{demo:JSON.parse(src('demo.json'))}};
const api = vm.runInNewContext(src('inventory.js')+';({snapshot,mergePreview,asFile,demoRows})',context);
const read = (payload=inventory,items=[]) => api.snapshot(payload,items);
test('demo isolada com três hosts e dependências existentes',()=>{
  const rows=api.demoRows();
  assert.equal(rows.length,12);
  assert.equal(rows.filter(r=>r.kind==='Host').length,3);
  assert.equal(rows.filter(r=>r.parent==='demo1').length,3);
  rows.pop();assert.equal(api.demoRows().length,12);
});
test('revisão não grava e exige o host de cada serviço novo',()=>{
  const items=[];
  const list=read(inventory,items);
  assert.throws(()=>api.mergePreview(items,list,[1]));
  assert.throws(()=>api.mergePreview(items,list,[]));
  assert.equal(items.length,0);
  const merged=api.mergePreview(items,list,[0,1]);
  assert.equal(merged[1].parent,merged[0].id);
});
test('reimportação preserva nomes e grupos locais',()=>{
  const rows=api.mergePreview([],read(),[0,1,2]);
  rows[0].name='Boreal';rows[1].team='Coleção';
  const next=read(inventory,rows);
  assert.equal(next[0].status,'Vinculado');
  assert.equal(next[0].item.name,'Boreal');
  assert.equal(next[1].item.team,'Coleção');
  const other=read({...inventory,origin:'Outra origem'},rows);
  assert.equal(other[1].status,'Conflito');
  rows[0].stamp='2099-01-01T00:00:00Z';
  assert.equal(read(inventory,rows)[0].status,'Mais antigo');
});
test('rejeita formatos, datas, ciclos, controles e nomes repetidos',()=>{
  const [host,child]=inventory.items;
  for(const entry of [{stamp:'2100-01-01T00:00:00Z'},{stamp:'2024-02-31T12:00:00Z'},
    {parent_id:'ausente'},{parent_id:child.id},{id:host.id},{name:host.name},{extra:1},
    {name:'PVE / Exemplo'},{team:'\u0001'},{state:'talvez'},{icon:'constructor'}]){
      assert.throws(()=>read({...inventory,items:[host,{...child,...entry}]}));
  }
  assert.throws(()=>read({...inventory,version:2}));
  assert.throws(()=>read({...inventory,items:Array(251).fill(host)}));
});
test('ida e volta mantém vínculo e evidência',()=>{
  const initial=api.mergePreview([],read(),[0,1,2]);
  const exported=JSON.parse(api.asFile(initial,'Origem móvel'));
  const next=read(exported);
  assert.equal(next[1].item.stamp,initial[1].stamp);
  assert.equal(next[1].item.parent,next[0].item.id);
  assert.throws(()=>api.asFile([],'Vazio'));
});
