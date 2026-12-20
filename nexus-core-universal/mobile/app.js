'use strict';
const get=s=>document.querySelector(s);
const app=get('#root'), nav=get('#nav'), sheet=get('#sheet'), toast=get('#toast');
const KEY=window.self===window.top?'nexus.mobile.1':'nexus.preview.2';
let saved={origin:'NEXUS Mobile '+code().slice(0,8),rows:[],local:false};
let blocked=false;
try { const data=localStorage.getItem(KEY); if(data) saved=JSON.parse(data); } catch {blocked=true;}
let demo=window.self!==window.top||!saved.local, sample=demoRows(), rows=demo?sample:saved.rows, current=demo?'demo1':'', focusId='', page='home', sim='', q='', stateFilter='', group='', preview=[], timer;
const by=id=>rows.find(r=>r.id===id);
const allHosts=()=>rows.filter(r=>r.kind==='Host');
const children=id=>rows.filter(r=>r.parent===id);
const teams=()=>[...new Set(rows.map(r=>r.team))].sort();
const shade=s=>s===UP?'up':s===DOWN?'down':'pending';
const amount=(n,v)=>n+' '+v+(n===1?'':'s');
const itemCount=n=>n===1?'1 item':n+' itens';
const status=s=>'<i class="led '+shade(s)+'" role="img" aria-label="'+s+'"></i>';
const pill=s=>`<span class="status ${shade(s)}">${status(s)}${s===DOWN?'Indisponível':s}</span>`;
const tabs={home:['Início','overview'],items:['Inventário','box'],groups:['Grupos','layers'],hub:['Integrações','plug']};
const attrs=(act,id='')=>`data-act="${act}" data-key="${esc(id)}"`;
const square=(act,title,glyph,id='')=>`<button ${attrs(act,id)} class="square" title="${title}" aria-label="${title}">${icon(glyph,21)}</button>`;
function note(t) {
  toast.textContent=t;clearTimeout(timer);timer=setTimeout(()=>toast.textContent='',3600);
}
function save(rowsNext,operation,lastRead=saved.lastRead) {
  const history=recordChanges(rowsNext,operation);
  if(demo) {sampleHistory=history;sample=rows=rowsNext;return;}
  if(blocked) throw Error('Armazenamento local indisponível.');
  const next={...saved,lastRead,history,rows:rowsNext,local:true};
  try {localStorage.setItem(KEY,JSON.stringify(next));} catch {throw Error('Não foi possível salvar. Verifique o espaço no aparelho.');}
  saved=next;rows=saved.rows;
}
function changeMode() {
  endLive();
  if(blocked) return note('O armazenamento local está indisponível.');
  try {
    localStorage.setItem(KEY,JSON.stringify({...saved,local:demo}));
    saved.local=demo;
  }catch{return note('Não foi possível trocar de modo.');}
  demo=!demo;sample=demoRows();sampleHistory=historyFrom(sample);rows=demo?sample:saved.rows;
  current=demo?'demo1':'';go('home');
}
function head(title,meta,add=true){return header(title,meta,add);}
function hero() {
  const hosts=allHosts();
  if(!hosts.length) return '';
  const n=hosts.findIndex(h=>h.id===current);
  const i=Math.max(0,n), h=hosts[i]; current=h.id;
  const risk=sim===h.id;
  const serviceCount=children(h.id).length;
  return `<section class="hero ${risk?'fault':shade(h.state)}" id="hero">
    <div class="hero-top"><span>${icon('network',16)} MAPA DE HOSTS</span>
      <button ${attrs('pick')}> ${String(i+1).padStart(2,'0')} / ${String(hosts.length).padStart(2,'0')} ${icon('down',15)}</button></div>
    <div class="machineStage">
     ${hosts.length>1?square('prev','Host anterior','left'):''}
     <button class="host" ${attrs('details',h.id)} aria-label="Abrir ${esc(h.name)}">${hardware('nodeArt',i%3)}</button>
     ${hosts.length>1?square('next','Próximo host','right'):''}
    </div>
    <div class="hostTitle">${status(risk?DOWN:h.state)}<strong>${esc(h.name)}</strong></div>
    <div class="hostMeta">${risk?'Queda simulada':esc(h.team)} <em>·</em> ${amount(serviceCount,'serviço')}</div>
    <div class="dots">${hosts.length>1&&hosts.length<=12?hosts.map((r,j)=>'<i class="'+(i===j?'sel':'')+'"></i>').join(''):''}</div>
    </section>`;
}
function row(r,risk=false,compact=false) {
  const hint=risk?(r.state===DOWN?'Já indisponível':'Em risco'):(r.state===DOWN?'Indisponível':r.state);
  return `<button ${attrs('details',r.id)} class="row ${risk?'risk':''}">${symbol(r)}
    <span class="item"><strong>${esc(r.name)}</strong>${ageNote(r)}${serviceNote(r)?'<small>'+serviceNote(r)+'</small>':''}${r.alerts?.length?'<small class="potential">Alertas da origem · '+r.alerts.length+'</small>':''}${risk?`<small>Registro · ${r.state===DOWN?'Indisponível':r.state}</small>`:hasRisk(r)?'<small class="potential">Impacto potencial</small>':''}${compact?'':`<small>${esc(r.team)} · ${r.kind}</small>`}</span>
    <span class="brief ${shade(risk&&r.state!==DOWN?UNKNOWN:r.state)}">${status(risk&&r.state!==DOWN?UNKNOWN:r.state)}${hint}</span>${icon('right',16)}</button>`;
}
function stats(){return overviewStats();}
function phoneHome() {
  const hosts=allHosts(),n=hosts.length;
  const map=hero(), host=by(current);
  const free=rows.filter(r=>r.kind==='Serviço'&&!r.parent);
  const services=host?children(host.id):[];
  return head('Visão geral',amount(n,'host')+' <em>·</em> '+amount(rows.length-n,'serviço')+(demo?' <em>·</em> Dados fictícios':''))+
    (rows.length?stats():'')+map+
    (host?`<div class="heading"><h2>${sim?'Impacto estimado':'Serviços'} <small>${services.length}</small></h2>
      <button class="text ${sim?'cancel':''}" ${attrs(sim?'end':host.state===DOWN?'details':'simulate',host.id)}>${icon(sim?'close':host.state===DOWN?'info':'bolt',16)}${sim?'Encerrar':host.state===DOWN?'Ver evidência':'Simular queda'}</button></div>
      ${impactNote(host)}
      <section class="list">${services.map(r=>row(r,!!sim,true)).join('')||`<button class="emptyBtn" ${attrs('link',host.id)}>${icon('plus')} Vincular serviço</button>`}</section>`:
      `<section class="empty"><div>${hardware('empty',0)}</div><h2>Monte seu primeiro mapa</h2><p>Adicione uma máquina e conecte os serviços que ela hospeda.</p><button class="primary" ${attrs('addHost')}>${icon('plus')} Adicionar host</button><button class="text" ${attrs('nav','hub')}>Importar inventário ${icon('arrow')}</button></section>`)+
    (free.length?`<div class="heading"><h2>Sem host</h2></div><div class="list">${free.map(r=>row(r)).join('')}</div>`:'');
}
function filtered() {
  return rows.filter(r=>(!group||r.team===group)&&(!stateFilter||r.state===stateFilter)&&fold([r.name,r.team,by(r.parent)?.name||''].join(' ')).includes(fold(q)));
}
function renderList() {
  return filtered().map(r=>row(r)).join('')||'<p class="blank">Nenhum item encontrado.</p>';
}
function inventory() {
  return head('Inventário',group?esc(group):itemCount(rows.length))+
    `<label class="search">${icon('search')}<input type="search" aria-label="Buscar" placeholder="Buscar item, host ou grupo" value="${esc(q)}"></label>
    <div class="chips">${['',UP,DOWN,UNKNOWN].map((s,i)=>`<button class="${s===stateFilter?'active':''}" ${attrs('chip',s)}>${['Todos','Online','Indisponível','A verificar'][i]}</button>`).join('')}</div>
    ${group?`<button class="text" ${attrs('allgroups')}>${icon('close')} Limpar grupo</button>`:''}
    <section class="list" id="results">${renderList()}</section>`;
}
function groupsView() {
  return head('Grupos',amount(teams().length,'grupo'))+
    (teams().map(g=>{
      const list=rows.filter(r=>r.team===g);
      return `<section class="list group"><div class="heading"><button class="gname" ${attrs('group',g)}>${icon('layers')}<strong>${esc(g)}</strong><small>${list.length}</small></button>${square('rename','Renomear grupo','pen',g)}</div>
        ${list.map(r=>row(r,false,true)).join('')}</section>`;
    }).join('')||'<p class="blank">Crie um grupo ao cadastrar o primeiro item.</p>');
}
function actionRow(act,glyph,title,hint,id='') {
  return `<button class="tool" ${attrs(act,id)}>${symbol({icon:glyph})}<span><b>${title}</b><small>${hint}</small></span>${icon('right')}</button>`;
}
function hub() {
  return head('Integrações',demo?'Demonstração com dados fictícios':'Leitura periódica ou arquivo local',false)+
  `<section class="list">${actionRow('live','pulse',demo?'Leitura simulada':'Atualização contínua',live?'Gerenciar a sessão':demo?'Estado, alertas, volumes e reconexão':'Consultar uma fonte privada NEXUS v2')}</section>`+
  `<article class="feature"><div class="eyebrow">${icon('file')} NEXUS JSON V1 E V2</div><h2>${demo?'Estúdio Aurora':'Trazer do computador'}</h2>
    <p>${demo?'Teste a importação de um host e dois serviços sem acessar a rede.':'Escolha um arquivo JSON do NEXUS e revise os itens antes de salvar.'}</p>
    <button class="primary" ${attrs(demo?'sample':'import')}>${icon('upload')}${demo?'Explorar exemplo':'Escolher JSON'}</button></article>
    <section class="list">
    ${demo?actionRow('incident','alert','Queda de host','Importar um incidente fictício'):''}
    ${demo?actionRow('proxmox','server','Proxmox VE','Simular descoberta de nós'):actionRow('export','download','Exportar inventário','JSON v2 completo ou v1 compatível')}
    ${actionRow('transfer','layers','Como transferir dados','Entre este aparelho e o computador')}
    ${!demo?actionRow('mode','flask','Abrir demonstração','Testar exemplos isolados'):''}</section>
    <p class="hint">O mapa funciona offline. A consulta ao Proxmox fica no computador. Leituras periódicas exigem uma fonte configurada.</p>`;
}
function render() {
  app.innerHTML=({home,items:inventory,groups:groupsView,hub})[page]();
  const title=app.querySelector('.intro,.wallbar');
  if(title)title.insertAdjacentHTML('afterend','<div id="readStatus"></div>');
  if(page==='home')app.insertAdjacentHTML('beforeend',sourcePanel());
  nav.innerHTML=navigation();updateBar();app.dataset.page=page;updateClock();
}
function go(next) {
  closeSheet();page=next;sim='';q=group=stateFilter='';render();app.scrollTop=0;
}
function closeSheet() { if(live?.pending){endLive();updateBar();} if(sheet.open)sheet.close();sheet.replaceChildren(); }
function openSheet(title,html) {
  toast.textContent='';
  sheet.innerHTML=`<div class="sheetHead"><h2 id="sheetTitle">${esc(title)}</h2>${square('close','Fechar','close')}</div>${html}`;
  if(!sheet.open) sheet.showModal();sheet.scrollTop=0;
}
function details(r) {
  const kids=children(r.id),host=by(r.parent);
  openSheet(r.name,`<div class="detail" data-detail="${r.id}">${symbol(r)}<div><b>${r.kind} · ${esc(r.team)}</b>${pill(r.state)}</div></div>
    <dl><dt>Origem</dt><dd>${esc(r.source)}${r.origin?' · '+esc(r.origin):''}</dd>
    <dt>${r.basis==='unknown'?'Registro':'Evidência'}</dt><dd>${stamp(r.stamp)}${ageNote(r)}</dd>
    <dt>${r.kind==='Host'?'Serviços':'Depende de'}</dt><dd>${r.kind==='Host'?esc(kids.map(x=>x.name).join(', ')||'Nenhum'):esc(host?.name||'Sem host')}</dd></dl>
    ${observations(r)}${hasRisk(r)?'<p class="hint">Impacto potencial pela queda registrada do host. Verifique este serviço diretamente.</p>':''}
    ${r.kind==='Host'?`<button class="wide" ${attrs('select',r.id)}>${icon('network')} Ver mapa do host</button>`:''}
    ${r.state===DOWN?'<p class="hint">Indisponível confirmado na última evidência.</p>':''}
    ${r.kind==='Host'&&r.state!==DOWN?`<button class="wide" ${attrs('simulate',r.id)}>${icon('bolt')} Simular queda</button>`:''}
    <div class="actions"><button class="danger" ${attrs('remove',r.id)} aria-label="Excluir item">${icon('trash')}</button><button class="primary" ${attrs('edit',r.id)}>${icon('pen')} Editar item</button></div>`);
}
function editor(r,kind='Serviço',parent='') {
  const type=r?r.kind:kind;
  const select=(pairs,value)=>pairs.map(([v,t])=>`<option value="${esc(v)}" ${value===v?'selected':''}>${esc(t)}</option>`).join('');
  openSheet(r?'Editar item':'Adicionar item',`<form data-edit="${r?r.id:''}">
    <label>Nome<input name="name" maxlength="80" required value="${esc(r?.name||'')}" placeholder="Nome do item"></label>
    ${r?'':`<label>Tipo<select name="kind">${select([['Host','Host'],['Serviço','Serviço']],type)}</select></label>`}
    <label>Grupo<input name="team" maxlength="80" list="teams" required placeholder="Escolha ou crie um grupo" value="${esc(r?.team||group)}"></label>
    <datalist id="teams">${select(teams().map(g=>[g,g]))}</datalist>
    <div id="service" ${type==='Host'?'hidden':''}>
      <label>Depende de<select name="parent">${select([['','Sem host'],...allHosts().map(h=>[h.id,h.name])],r?.parent||parent)}</select></label>
      <label>Vínculo<select name="proof"><option value="">Manter declaração atual</option><option value="confirm">Confirmei o vínculo manualmente</option></select></label>
      <small>Escolher um novo host registra confirmação manual. Sem evidência, use Sem host.</small>
      <fieldset><legend>Ícone</legend>${Object.entries(icons).map(([key,title])=>`<label class="picker"><input type="radio" name="icon" value="${key}" ${(r?.icon||'box')===key?'checked':''} aria-label="${title}">${symbol({icon:key})}</label>`).join('')}</fieldset>
    </div>
    <label>Evidência manual<select name="state">${select([...(r?[['','Manter evidência atual']]:[]),...states.map(s=>[s,s])],'')}</select></label>
    ${demo?'<small>Somente na demo. Os dados fictícios são descartados ao sair.</small>':''}
    <p role="alert"></p><button type="submit" class="primary">${r?'Salvar alterações':'Cadastrar'}</button></form>`);
}

function modeSheet() {
  openSheet(demo?'Demonstração':'Inventário local',
    `<p>${demo?'Todos os dados são fictícios. Suas alterações na demo serão descartadas ao sair.':'Os dados ficam neste aparelho e são preservados enquanto você explora a demo.'}</p>
    <button class="primary" ${attrs('switch')}>${icon(demo?'phone':'flask')}${demo?'Usar inventário local':'Entrar na demo'}</button>
    ${demo?`<button class="wide" ${attrs('reset')}>${icon('refresh')} Restaurar exemplo</button>`:''}`);
}
function review(data,proxmox=false,stream=false) {
  preview=snapshot(data,rows);
  if(stream){
    check(preview.every(p=>['Novo','Vinculado'].includes(p.status)),'Há conflitos na primeira coleta.');
    for(const p of preview)p.item.period=live.period;
  }
  if(proxmox) preview.forEach(p=>p.item.source='Proxmox VE · Demo');
  openSheet('Revisar importação',`<p>${esc(data.origin)} · v${data.version} · ${itemCount(preview.length)}${demo?' fictícios':''}</p>
    ${stream?`<p>Leitura a cada ${live.period} s após confirmar todos os itens. Coleta de ${stamp(data.captured_at)}.</p>`:''}
    <small>Itens vinculados mantêm o nome e grupo locais. A importação atualiza a evidência e o vínculo com o host.</small>
    <form id="review">${preview.map(({item:r,status},i)=>{
      const parent=preview.find(p=>p.item.id===r.parent);
      return `<label class="choice"><input type="checkbox" value="${i}" ${['Novo','Vinculado'].includes(status)?stream?'checked disabled':'checked':'disabled'}><span><b>${esc(r.name)}</b>${r.reported?`<small>Na origem · ${esc(r.reported.name)} · ${esc(r.reported.team)}</small>`:''}<small>${esc(parent?.item.name||r.kind)} · ${r.state}</small><small>${timeLabel(r)}</small><small>${esc(r.source)} · ${evidenceNames[r.basis]}${r.link?' · Vínculo '+linkNames[r.link.basis].toLowerCase()+' · '+esc(r.link.source)+(r.link.stamp?' · '+stamp(r.link.stamp):''):''}</small>${sourceWarnings(r)}${ageNote(r)}</span><i>${status}</i></label>`;
    }).join('')}<p role="alert"></p><button class="primary">${stream?'Iniciar leitura':'Importar seleção'}</button></form>`);
}
function fail(err) {
  const box=get('#sheet [role="alert"]');
  if(box) box.textContent=err.message;
  else {closeSheet();note(err.message);}
}
function applyEditor(f,form) {
  const old=by(form.dataset.edit),kind=old?.kind||f.get('kind'),name=field(f.get('name'));
  check(!fold(name).startsWith('pve / '),'O prefixo PVE / é reservado.');
  check(!rows.some(r=>r!==old&&fold(r.name)===fold(name)),'Esse nome já está em uso.');
  const item={...old,id:old?.id||code(),name,kind,team:field(f.get('team')),
     parent:kind==='Host'?'':f.get('parent'),icon:kind==='Host'?'server':f.get('icon')};
  if(f.get('state')) {
    Object.assign(item,{state:f.get('state'),basis:'manual',stamp:clock(),source:demo?'Demonstração':'Manual'});
    delete item.runtime;delete item.period;
  }
  if(!item.parent)delete item.link;
  else if(old?.parent!==item.parent||f.get('proof')==='confirm')item.link={basis:'manual',source:'Cadastro local',stamp:clock()};
  if(live?.ids?.includes(item.id)&&(item.parent!==old?.parent||f.get('proof')||f.get('state')))endLive('Leitura encerrada pela edição local');
  check(old||rows.length<250,'O inventário móvel comporta até 250 itens.');
  save(old?rows.map(r=>r===old?item:r):[...rows,item]);
  current=item.parent||(kind==='Host'?item.id:current);
  go(page);note(demo?'Salvo na demonstração':'Salvo no aparelho');
}
document.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target,f=new FormData(form);
  try {
    if(form.hasAttribute('data-edit')) applyEditor(f,form);
    if(form.id==='rename') {
      const team=field(f.get('team'));
      check(!teams().some(g=>g!==focusId&&fold(g)===fold(team)),'Grupo já existente.');
      save(rows.map(r=>r.team===focusId?{...r,team}:r));go('groups');note('Grupo atualizado');
    }
    if(form.id==='review') {
      const selected=Array.from(form.querySelectorAll('input:checked'),el=>Number(el.value));
      const merged=mergePreview(rows,preview,selected);
      check(merged.length<=250,'O inventário móvel comporta até 250 itens.');
      const stream=live?.pending;
      if(stream)asFile(merged,saved.origin,2);
      save(merged,'Importação',stream?meta(live):saved.lastRead);
      if(stream)acceptLive(live);
      const first=preview[selected[0]].item;
      current=first.parent||first.id;
      go(stream||demo&&first.origin==='Incidente fictício'?'home':'items');note('Importação concluída · '+itemCount(selected.length));
    }
  } catch(err){fail(err);}
});
document.addEventListener('input',e=>{
  if(e.target.type==='search') {q=e.target.value;get('#results').innerHTML=renderList();}
});
document.addEventListener('change',async e=>{
  const el=e.target;
  if(el.name==='kind') get('#service').hidden=el.value==='Host';
  if(el.type==='checkbox'){
    const item=preview[+el.value].item;
    sheet.querySelectorAll('input[type="checkbox"]:enabled').forEach(box=>{
      const r=preview[+box.value].item;
      if(el.checked&&r.id===item.parent) box.checked=true;
      if(!el.checked&&r.parent===item.id) box.checked=false;
    });
  }
  if(el.type==='file'&&el.files.length&&!demo) {
    try {
      const file=el.files[0];
      check(file.size>0&&file.size<=255*1024,'Escolha um JSON de até 255 KiB.');
      const text=await file.text();
      const data=JSON.parse(text);
      if(data?.version===2){
        try{await waitForCapture(data)}catch(e){throw Error(e.message==='clock'?liveErrors.clock:liveErrors.invalid)}
      }
      if(sheet.open&&el.isConnected&&!demo)review(data);
    } catch(err){fail(err instanceof SyntaxError?Error('JSON inválido. Confira o arquivo.'):err);}
  }
});
let exportVersion=1;
window.exportSnapshot=()=>demo?'':asFile(rows,saved.origin,exportVersion);
function download() {
  const text=window.exportSnapshot();
  if(!text) return;
  if(navigator.userAgent.includes('NexusAndroid/')) {location.href='nexus:export';return;}
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download='nexus-mobile.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function move(step) {
  const h=allHosts();if(!h.length)return;
  current=h[(h.findIndex(x=>x.id===current)+step+h.length)%h.length].id;
  sim='';render();
}
function run(act,id='') {
  const r=by(id);
  if(wall&&!['select','pick','prev','next','alerts','log','details','close','wall','end','live','stopLive','poll','interrupt'].includes(act))return;
  switch(act) {
    case 'live':return liveSheet();
    case 'startLive':return startLive();
    case 'follow':if(nativeApp&&!demo)return startLive(true);return;
    case 'stopLive':endLive();closeSheet();render();return;
    case 'interrupt':if(live?.mock)live.offline=!live.offline;else return;
    case 'poll':closeSheet();return poll(live);
    case 'nav':return go(id);
    case 'install':return installInfo();
    case 'wall':return setWall(!wall);
    case 'alerts':return openSheet('Alertas','<p><span id="showAlerts">Alertas da origem, indisponibilidade, itens sem verificação e evidências antigas. Horário local.</span></p>'+alertRows(alerts()));
    case 'log':return openSheet('Histórico','<p id="showLog">Até 50 registros deste inventário, em horário local.</p>'+eventRows(journal()));
    case 'close':return closeSheet();
    case 'mode':return modeSheet();
    case 'switch':closeSheet();return changeMode();
    case 'reset':if(demo){endLive();sample=rows=demoRows();sampleHistory=historyFrom(sample);current='demo1';go('home');}return;
    case 'settings':return openSheet('Ajustes',`<div class="list">
      ${actionRow('wall','expand','Modo painel','Ver o mapa sem controles de edição')}
      ${actionRow('log','history','Histórico','Alterações e evidências recentes')}
      ${actionRow('install','download','Usar offline','Instalação e disponibilidade')}
      ${actionRow('mode',demo?'flask':'phone',demo?'Demonstração':'Inventário local','Trocar de ambiente')}
      ${actionRow('nav','plug','Integrações','Importação e transferência','hub')}</div>
      <p>Os contadores usam o último estado registrado. Na leitura contínua, os registros expiram após quatro intervalos. Arquivos manuais usam o aviso de 24 h.</p>
      <p>O inventário e as últimas 50 atividades ficam no aparelho. O JSON leva apenas o inventário e as evidências mais recentes. Exporte uma cópia antes de limpar os dados ou desinstalar.</p>
      <small>NEXUS CORE · Universal 0.3.1 · Candidata</small>`);
    case 'pick':return openSheet('Selecionar host',`<div class="list">${allHosts().map(h=>actionRow('select','server',esc(h.name),amount(children(h.id).length,'serviço'),h.id)).join('')}</div>`);
    case 'select':current=id;return go('home');
    case 'prev':return move(-1);
    case 'next':return move(1);
    case 'details':return details(r);
    case 'simulate':current=id;go('home');sim=id;render();return;
    case 'end':sim='';render();return;
    case 'filter':go('items');stateFilter=id;render();return;
    case 'chip':stateFilter=id;render();return;
    case 'allgroups':group='';render();return;
    case 'group':go('items');group=id;render();return;
    case 'rename':focusId=id;return openSheet('Renomear grupo',`<form id="rename"><label>Grupo<input name="team" value="${esc(id)}" maxlength="80" required></label><p role="alert"></p><button class="primary">Salvar alterações</button></form>`);
    case 'edit':return editor(r);
    case 'addHost':return editor(null,'Host');
    case 'link':return editor(null,'Serviço',id);
    case 'add':return editor(null,allHosts().length?'Serviço':'Host',page==='home'?current:'');
    case 'remove':
      if(children(id).length)return openSheet('Host em uso','<p>Transfira ou desvincule os serviços antes de excluir este host.</p>');
      return openSheet('Excluir item?',`<p>${esc(r.name)} será removido ${demo?'da demonstração':'do aparelho'}.</p>
        <div class="actions"><button class="wide" ${attrs('close')}>Cancelar</button><button class="danger" ${attrs('delete',id)}>Excluir</button></div>`);
    case 'delete':check(!children(id).length);if(live?.ids?.includes(id))endLive('Leitura encerrada pela exclusão local');save(rows.filter(x=>x!==r));if(current===id)current='';go(page);note('Item removido');return;
    case 'incident':if(demo)review(incident());return;
    case 'sample':if(demo) review(fixtures.inventory);return;
    case 'proxmox':if(demo) review({origin:'Proxmox VE · Demo',version:1,items:fixtures.proxmox.data.map(v=>({
      name:v.node,id:v.node,kind:'Host',team:'Laboratório',stamp:clock(),state:v.status==='online'?UP:v.status==='offline'?DOWN:UNKNOWN
    }))},true);return;
    case 'transfer':return openSheet('Transferir inventário',`<p>Use o v2 para guardar métricas, alertas e evidências dos vínculos. Para o computador 0.2, escolha v1.</p>
      <h3>Do aparelho para o computador</h3><p>No modo Local, abra Integrações e exporte o inventário. Transfira o JSON em segurança e importe pelo painel de integrações do computador.</p>
      <h3>Do computador para o aparelho</h3><p>Gere um JSON v1 com o utilitário desktop_export.py. Transfira o arquivo para o aparelho. Em Local → Integrações, toque em Escolher JSON e revise os vínculos.</p>
      <small>O arquivo contém nomes e estados em texto legível. Mantenha-o privado.</small>`);
    case 'import':if(live)return note('Encerre a leitura antes de importar outro arquivo.');if(!demo)openSheet('Escolher JSON',`<p>Escolha um arquivo NEXUS v1 ou v2 de até 255 KiB e 250 itens.</p>
      <label class="file primary">${icon('file')} Abrir arquivos<input type="file" accept=".json,application/json,text/plain"></label><p role="alert"></p>`);return;
    case 'export':if(!demo){check(rows.length,'Adicione um item antes de exportar.');openSheet('Exportar inventário',`<p>O JSON contém ${itemCount(rows.length)} em texto legível. O histórico e os vínculos de origem da importação ficam no app. Guarde a cópia em local privado.</p><button class="primary" ${attrs('download2')}>${icon('download')} Salvar JSON v2</button><p class="hint">O v1 para computador 0.2 omite métricas, alertas, tipo de evidência e comprovação do vínculo.</p><button class="wide" ${attrs('download')}>Salvar JSON v1</button>`);}return;
    case 'download2':case 'download':exportVersion=act==='download2'?2:1;closeSheet();return download();
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-act]');
  if(btn) {e.preventDefault();try{run(btn.dataset.act,btn.dataset.key);}catch(err){fail(err);}}
  else if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top) closeSheet();
});
window.goBack=()=>{
  if(sheet.open)closeSheet();
  else if(wall) setWall(false);
  else if(sim) run('end');
  else if(page!=='home') go('home');
  else return false;
  return true;
};
let finger;
app.addEventListener('touchstart',e=>{finger=e.target.closest('#hero')?e.touches[0]:null;},{passive:true});
app.addEventListener('touchend',e=>{
  if(!finger||e.touches.length) return;
  const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
  finger=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5) {if(e.cancelable)e.preventDefault();move(dx>0?-1:1);}
},{passive:false});
watchLive();
startUniversal();
render();
window.addEventListener('load',restartNative,{once:true});
