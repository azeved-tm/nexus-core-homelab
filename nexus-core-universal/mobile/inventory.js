'use strict';
const UP='Online', DOWN='Indisponível confirmado', UNKNOWN='Não verificado';
const states=[UNKNOWN,UP,DOWN];
const icons={box:'Aplicativo',globe:'Web',network:'Rede',shield:'Proteção',folder:'Arquivos',database:'Banco',cloud:'Backup',play:'Vídeo',image:'Fotos',music:'Áudio'};
const clock=()=>new Date().toISOString().slice(0,19)+'Z';
const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
const stamp=t=>t.slice(0,10).split('-').reverse().join('/')+' · '+t.slice(11,19)+' UTC';
const fold=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function check(ok,msg='Confira o formato e os campos do JSON NEXUS.') {
  if(!ok) throw Error(msg);
}
function field(s) {
  check(typeof s==='string' && s.trim() && s.length<=80 && !/[\p{C}\p{Zl}\p{Zp}]/u.test(s) && !/[^\S ]/u.test(s),'Use textos de 1 a 80 caracteres.');
  return s.trim();
}
function demoRows() {
  const now=Date.now();
  return fixtures.demo.map(([name,kind,team,host,state,icon,age],i)=>({
    id:'demo'+i,name,kind,team,state,icon,source:'Demonstração',stamp:new Date(now-age*1000).toISOString().slice(0,19)+'Z',
    parent:host?'demo'+fixtures.demo.findIndex(r=>r[0]===host):''
  }));
}
const byteLimit=255*1024;
const bases=['direct','runtime','manual','unknown','declared'];
const exact=(v,keys)=>check(v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k)));
function utc(t,until=clock()){
  check(typeof t==='string'&&/^[1-9]\d{3}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t)&&
    Number.isFinite(Date.parse(t))&&new Date(t).toISOString().replace('.000Z','Z')===t&&t<=until,
    'Revise os horários UTC e a hora de coleta.');
  return t;
}
function readings(values,type,at){
  const seen=new Set(),alerts=type==='alerts';
  check(Array.isArray(values)&&values.length<=32,'Cada lista admite até 32 registros.');
  return values.map(o=>{
    exact(o,alerts?['id','severity','title','stamp']:['name','used_bytes','total_bytes','available_bytes','stamp']);
    const key=field(alerts?o.id:o.name),stamp=utc(o.stamp,at);
    check(!seen.has(key),'Há medições repetidas.');seen.add(key);
    if(alerts){
      check(['critical','warning','info'].includes(o.severity));
      return {id:key,severity:o.severity,title:field(o.title),stamp};
    }
    const {used_bytes:used,total_bytes:total,available_bytes:avail}=o;
    check(Number.isSafeInteger(used)&&Number.isSafeInteger(total)&&used>=0&&total>0&&used<=total&&
      (avail===undefined||Number.isSafeInteger(avail)&&avail>=0&&avail<=total-used),'Revise a capacidade e o uso dos volumes.');
    return {name:key,used_bytes:used,total_bytes:total,...(avail===undefined?{}:{available_bytes:avail}),stamp};
  });
}
function evidence(v,at){
  check(bases.includes(v.basis)&&states.includes(v.state),'Declare a base da evidência de cada item.');
  const item={basis:v.basis,source:field(v.source),stamp:utc(v.stamp,at),state:v.state};
  if(v.basis==='runtime'&&v.kind==='Serviço'){
    item.runtime=v.runtime??(v.state===UP?'running':v.state===DOWN?'stopped':'unknown');
    check(['running','stopped','unknown'].includes(item.runtime));
    item.state=UNKNOWN;
  }else check(v.runtime===undefined);
  if(v.basis==='unknown')check(v.state===UNKNOWN);
  if(v.parent_id!==undefined){
    exact(v.link,['basis','source','stamp']);
    check(['observed','manual','declared'].includes(v.link.basis),'O vínculo exige evidência própria.');
    item.link={basis:v.link.basis,source:field(v.link.source)};
    if(v.link.basis!=='declared'||v.link.stamp!==undefined)item.link.stamp=utc(v.link.stamp,at);
  }else check(v.link===undefined,'O vínculo precisa de um host.');
  for(const key of ['alerts','storage'])if(v[key]!==undefined){
    check(key!=='storage'||v.kind==='Host','Associe o armazenamento ao host.');
    item[key]=readings(v[key],key,at);
  }
  return item;
}
function snapshot(input, rows) {
  const v2=input?.version===2;
  exact(input,v2?['version','origin','items','captured_at']:['version','origin','items']);
  check((v2||input.version===1)&&Array.isArray(input.items));
  const origin=field(input.origin),at=v2?utc(input.captured_at):clock();
  check(input.items.length>0&&input.items.length<=250,'Escolha um arquivo com 1 a 250 itens.');
  const used=new Set(),names=new Set();
  const common=['id','kind','name','team','icon','parent_id','state','stamp'];
  const list=input.items.map(v=>{
    exact(v,v2?[...common,'basis','source','link','alerts','storage','runtime']:common);
    const ref=field(v.id),name=field(v.name),team=field(v.team),kind=v.kind;
    check(!fold(name).startsWith('pve / '),'O prefixo PVE / é reservado.');
    check(['Host','Serviço'].includes(kind));
    check(v.icon===undefined||typeof v.icon==='string'&&Object.prototype.hasOwnProperty.call(icons,v.icon));
    check(kind!=='Host'||v.parent_id===undefined);
    check(!used.has(ref)&&!names.has(fold(name)),'O arquivo tem nomes ou IDs repetidos.');
    used.add(ref);names.add(fold(name));
    const old=rows.find(r=>r.ref===ref&&r.origin===origin);
    const parent=v.parent_id===undefined?'':field(v.parent_id);
    const state=v.state===undefined?UNKNOWN:v.state;
    check(states.includes(state));
    const missing=v.stamp===undefined&&state===UNKNOWN;
    const obs=v2?evidence(v,at):{state,source:'JSON v1',basis:missing?'unknown':'declared',
      stamp:missing?(old?.basis==='unknown'?old.stamp:at):utc(v.stamp,at),
      ...(parent?{link:{basis:'declared',source:origin}}:{})};
    let status=old ? old.kind!==kind?'Conflito':old.stamp>obs.stamp||missing&&old.state!==UNKNOWN?'Mais antigo':'Vinculado' :
      rows.some(r=>fold(r.name)===fold(name))?'Conflito':'Novo';
    const item={id:old?old.id:code(),name:old?old.name:name,team:old?old.team:team,kind,origin,ref,
      icon:old?old.icon:(kind==='Host'?'server':v.icon||'box'),parent:'',...obs};
    if(old&&old.stamp===item.stamp&&old.state!==item.state)status='Conflito';
    if(v2){
      item.captured=at;
      // Preserve source identity separately from local edits to name and group.
      item.reported={name,team,linkSource:obs.link?.source||'',linkBasis:obs.link?.basis||''};
      if(old?.captured>at||old?.link?.stamp>at||item.link?.stamp&&old?.link?.stamp>item.link.stamp)status='Mais antigo';
      for(const key of ['alerts','storage']){
        const id=key==='alerts'?'id':'name';
        if(item[key]?.some(x=>old?.[key]?.find(y=>x[id]===y[id])?.stamp>x.stamp))status='Mais antigo';
      }
    }else if(old?.captured)status='Conflito';
    for(const key of ['alerts','storage'])if(item[key]===undefined&&old?.[key])item[key]=old[key];
    return {item,status,parent};
  });
  for (const r of list) {
    if(r.parent){
      const host=list.find(h=>h.item.ref===r.parent&&h.item.kind==='Host');
      check(host,'Inclua no arquivo o host de cada serviço.');
      if(host.status==='Conflito')r.status='Conflito';
      r.item.parent=host.item.id;
    }
    const old=rows.find(x=>x.id===r.item.id);
    if(old?.link?.basis==='manual'&&r.item.parent!==old.parent)r.status='Conflito';
    if(old?.link?.basis==='manual'&&r.item.parent===old.parent)r.item.link=old.link;
  }
  return list;
}
function mergePreview(rows,list,selected) {
  const merged=new Map(rows.map(r=>[r.id,r]));
  check(selected.length,'Selecione pelo menos um item.');
  for(const i of selected) {
    check(list[i]&&['Vinculado','Novo'].includes(list[i].status),'Confira os itens selecionados.');
    merged.set(list[i].item.id,list[i].item);
  }
  const values=Array.from(merged.values());
  check(values.length<=250,'O inventário móvel comporta até 250 itens.');
  check(values.every(r=>!r.parent||merged.get(r.parent)?.kind==='Host'),'Selecione também o host.');
  return values;
}
function asFile(items,origin,version=1) {
  check(items.length>0&&items.length<=250,'O arquivo aceita de 1 a 250 itens.');
  const payload={version,origin,...(version===2?{captured_at:clock()}:{}),items:items.map(r=>{
    const v={id:r.id,name:r.name,team:r.team,kind:r.kind,stamp:r.stamp,state:r.state};
    if(r.parent) v.parent_id=r.parent;
    if(v.kind==='Serviço') v.icon=r.icon;
    if(version===2){
      v.source=r.source;v.basis=r.basis||'declared';
      if(r.runtime)v.runtime=r.runtime;
      if(r.parent)v.link=r.link||{basis:'declared',source:r.origin||r.source};
      for(const key of ['alerts','storage'])if(r[key]!==undefined)v[key]=r[key];
    }
    return v;
  })};
  const json=JSON.stringify(payload);
  check(new Blob([json]).size<=byteLimit,'O arquivo excede 255 KiB.');
  snapshot(payload,[]);
  return json;
}
function autoMerge(input,rows,session){
  check(input.version===2&&input.origin===session.origin,'Origem diferente. Revise novamente.');
  const list=snapshot(input,rows);
  check(list.length===session.ids.length&&list.every(p=>session.ids.includes(p.item.id)&&p.status==='Vinculado'),
    'Mudança de inventário ou evidência anterior. Revise o arquivo.');
  for(const {item} of list){
    const was=rows.find(r=>r.id===item.id);
    if(was.reported)check(Object.keys(item.reported).every(k=>was.reported[k]===item.reported[k]),
      'A identificação na origem mudou. Revise novamente.');
    check(was.source===item.source&&was.basis===item.basis,'A evidência mudou de origem ou tipo. Revise novamente.');
    check(was.parent===item.parent&&was.link?.basis===item.link?.basis&&was.link?.source===item.link?.source,'Origem, vínculo ou tipo mudou. Revise o arquivo.');
    if(was.period)item.period=was.period;
    check(was.captured!==item.captured||JSON.stringify(was)===JSON.stringify(item),'Coletas divergentes no mesmo instante.');
  }
  return mergePreview(rows,list,list.map((_,i)=>i));
}
// Guard the boundary between two UTC seconds without rewriting source evidence.
async function waitForCapture(doc,time=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms))){
  if(typeof doc?.captured_at!=='string')throw Error('invalid');
  const at=Date.parse(doc.captured_at);
  const ahead=at-time();
  if(!Number.isFinite(ahead))throw Error('invalid');
  if(ahead>3000)throw Error('clock');
  if(ahead>0){
    await sleep(ahead+2);
    if(time()<at)throw Error('clock');
  }
  return doc;
}
// Only a previously reviewed, intact set of rows can initiate a native reconnect.
function approvedSession(last,rows) {
  if(!last?.ticket)return null;
  check(typeof last.ticket==='string'&&/^[0-9a-f]{24}$/.test(last.ticket));
  check([5,15,30,60].includes(last.period)&&Array.isArray(last.ids)&&last.ids.length&&last.ids.length<=250);
  check(new Set(last.ids).size===last.ids.length&&field(last.origin)===last.origin);
  check(typeof last.captured==='string'&&Number.isFinite(Date.parse(last.captured)));
  const records=new Map(rows.map(r=>[r.id,r]));
  check(last.ids.every(id=>{
    const r=records.get(id);
    return r&&r.origin===last.origin&&r.ref&&r.captured===last.captured&&r.period===last.period&&
      (!r.parent||last.ids.includes(r.parent)&&records.get(r.parent)?.kind==='Host');
  }));
  return {ticket:last.ticket,ids:[...last.ids],origin:last.origin,period:last.period,captured:last.captured,
    mock:false,file:false,restoring:true,issue:'Retomando a fonte revisada…'};
}
if(typeof module!=='undefined')module.exports={snapshot,mergePreview,asFile,autoMerge,byteLimit,waitForCapture,approvedSession};
