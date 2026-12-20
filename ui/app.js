'use strict';
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const model = JSON.parse(app.dataset.model);
const {demo, states, rows} = model;
const [unknown, up, down] = states;
const paths = {
  plug:'M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0zM12 18v4',
  lock:'M6 10V8a6 6 0 0 1 12 0v2M4 10h16v11H4zM12 14v3',
  upload:'M4 15v5h16v-5M12 16V3m-5 5 5-5 5 5',
  file:'M14 2H5v20h14V7zM14 2v5h5M10 12l-2 2 2 2m4-4 2 2-2 2',
  wifi:'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0M12 20v.2',
  camera:'M3 5h12v14H3zM15 10l6-3v10l-6-3',
  power:'M3 7h17v11H3zM22 11v3M12 9l-3 4h4l-2 3',
  home:'M2 12l10-9 10 9M5 10v11h14V10M12 21v-8m-3 3 3 2 3-2',
  container:'M3 9h5v5H3zM8 9h5v5H8zM13 9h5v5h-5zM8 4h5v5H8zM2 17h20l-4 4H6z',
  radar:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8',

  overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  box:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  flask:'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  exit:'M10 4H4v16h6M9 12h13m-5-5 5 5-5 5',
  plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6',
  pulse:'M2 12h5l3-9 4 18 3-9h5', arrow:'M4 12h16m-6-6 6 6-6 6',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  shrink:'M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5',
  network:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  shield:'M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3M9 12l2 2 4-5',
  folder:'M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2zM3 10h18',
  database:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',
  cloud:'M6 18a4.5 4.5 0 0 1 0-9 6.5 6.5 0 0 1 12.5 1.5A4 4 0 0 1 18 18M12 21V12m-3 3 3-3 3 3',
  play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4z',
  image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l6-6 4 4 3-3 5 5M16 7a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  right:'M9 6l6 6-6 6', left:'M15 6l-6 6 6 6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  server:'M4 3h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M4 14h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1v-5q0-1 1-1M7 6.5h1M7 17.5h1',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',
  search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0M16 16l5 5',
  pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
  alert:'M12 3 2 20h20zM12 9v4m0 3v.2',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
  check:'M4 12l5 5L20 6',
};
const icon = (name,size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c=>'&#'+c.charCodeAt(0)+';');
const rid = r => rows.indexOf(r);
const groups = () => [...new Set(rows.map(r=>r.team))].sort((a,b)=>a.localeCompare(b));
const hosts = () => rows.filter(r=>r.kind==='Host');
const deps = h => rows.filter(r=>r.parent===h.name);
const color = s => s===up?'good':s===down?'bad':'warn';
const dot = s => `<i class="dot ${color(s)}" title="${s}" role="img" aria-label="${s}"></i>`;
const statusLabel = s => `<span class="status ${color(s)}">${dot(s)}${s}</span>`;
const symbol = r => {
  const name = r.icon || (r.kind==='Host'?'server':'box');
  return `<span class="symbol ${name}">${icon(name)}</span>`;
};
const plural = (n,what) => n+' '+what+(n===1?'':'s');
const smallBtn = (action, label, glyph) => `<button class="square" data-act="${action}" aria-label="${label}" title="${label}">${icon(glyph)}</button>`;
const sections = {geral:['Visão geral','overview'],inventario:['Inventário','box'],grupos:['Grupos','layers'],integracoes:['Integrações','plug']};
let view, simulated=null, expanded=false, filter={}, noticeTimer;
function notify(s) {
  toast.textContent=s;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>toast.textContent='',4000);
}
function header() {
  const nav = Object.entries(sections).map(([k,[label,glyph]])=>
    `<a href="#${k}" ${k===view?'aria-current="page"':''}>${icon(glyph)}${label}</a>`).join('');
  return `<header><div class="wrap bar">
    <a class="brand" href="#geral"><img src="/mark.svg" alt="" width="34" height="34">NEXUS<span>CORE</span></a>
    <nav>${nav}</nav>
    <div class="mode">${demo?`<span class="demo">${icon('flask',16)} Dados fictícios</span>
      ${model.offline?'<a href="">Reiniciar demo</a>':`<a href="/" title="Voltar ao inventário local">Sair da demo ${icon('exit',16)}</a>`}`:
      `<span class="local">${icon('server',16)} Local</span><a href="/demo">${icon('flask',16)} Abrir demo</a>`}</div>
  </div></header>`;
}
function intro() {
  if(view==='integracoes') return integrationIntro();
  const n=hosts().length;
  return `<div class="intro"><div><h1>${sections[view][0]}</h1>
    <div class="meta">${icon('server',16)}${plural(n,'host')}<b>·</b>${icon('box',16)}${plural(rows.length-n,'serviço')}<b>·</b>${icon('layers',16)}${plural(groups().length,'grupo')}</div></div>
    <div class="actions">
      ${view==='geral'&&!n?`<a class="btn" href="#integracoes">${icon('plug')}Integrações</a>`:''}
      ${n && view==='geral' ? simulated ? `<button class="danger" data-act="end">${icon('close')}Encerrar simulação</button>` :
        `<button data-act="simulate">${icon('bolt')}Simular queda</button>`:''}
      <button class="primary" data-act="add">${icon('plus',20)}Adicionar${rows.length?'':' item'}</button>
    </div></div>`;
}
function branch(h,i) {
  const risk=simulated===h;
  const services=deps(h);
  return `<article class="branch ${color(h.state)} ${risk?'risk':''}">
    <button class="host ${color(risk?down:h.state)}" data-id="${rid(h)}" title="Detalhes de ${esc(h.name)}">
      <span class="host-label">${dot(risk?down:h.state)}<strong>${esc(h.name)}</strong></span>
      ${hardware('host'+i,i%3)}
      ${risk?'<span class="fallen">Queda simulada</span>':''}
    </button>
    <div class="tree">${services.length?'<span class="flow" aria-hidden="true"></span>':''}
      ${services.length?services.map(r=>`
        <div class="twig ${color(r.state)}"><button data-id="${rid(r)}" title="${esc(r.name)} · ${r.state}">
        ${symbol(r)}<strong>${esc(r.name)}</strong>${dot(r.state)}</button></div>`).join(''):
        `<button class="associate" data-act="link" data-host="${rid(h)}">${icon('plus',16)} Vincular serviço</button>`}
    </div>
  </article>`;
}
function topology() {
  const list=hosts();
  const free=rows.filter(r=>r.kind==='Serviço'&&!r.parent);
  return `<section class="panel topology ${expanded?'expanded':''}">
    <div class="heading"><h2>${icon('network',20)}Mapa de dependências</h2>
      <div class="controls">${list.length>1?`${smallBtn('prev','Host anterior','left')}${smallBtn('next','Próximo host','right')}`:''}
      ${smallBtn('expand',expanded?'Reduzir mapa':'Ampliar mapa',expanded?'shrink':'expand')}</div></div>
    <div class="rail" tabindex="0" aria-label="Hosts e serviços">${list.map(branch).join('') || '<p>Adicione um host e depois vincule os serviços a ele.</p>'}</div>
    ${free.length?`<div class="free">Sem host ${free.map(r=>`<button data-id="${rid(r)}">${dot(r.state)}${esc(r.name)}</button>`).join('')}</div>`:''}
    ${expanded && simulated?'<button data-act="end">Encerrar simulação</button>':''}
    </section>`;
}
function gauge(order,counts) {
  const pct=Math.round(counts[0]*100/rows.length);
  let offset=0;
  const gap = counts.filter(Boolean).length>1 ? Math.min(1.65,32/rows.length):0;
  const arcs = counts.map((n,i)=>{
    const length=100*n/rows.length;
    const arc = n ? `<circle cx="80" cy="80" r="67" pathLength="100" stroke-dasharray="${length-gap} ${100-length+gap}" stroke-dashoffset="${-offset-gap/2}" class="${color(order[i])}"/>`:'';
    offset+=length;
    return arc;
  }).join('');
  return `<div class="dial"><svg viewBox="0 0 160 160" aria-hidden="true">
    <circle cx="80" cy="80" r="54" class="ticks" stroke-dasharray="1 4.65"/>${arcs}</svg>
    <div><strong>${pct}<small>%</small></strong><span>online</span></div></div>`;
}
function summary() {
  const order=[up,down,unknown];
  const counts=order.map(s=>rows.filter(r=>r.state===s).length);
  const attention=order.slice(1).flatMap(s=>rows.filter(r=>r.state===s));
  return `<section class="panel summary">
    <div class="heading"><h2>${icon('pulse',21)}Saúde do ambiente</h2>${smallBtn('help','Como os estados são calculados','info')}</div>
    <div class="health">${gauge(order,counts)}
    <div class="legend">${['Online','Indisponível','Não verificado'].map((s,i)=>
      `<button data-act="filter" data-state="${states.indexOf(order[i])}">${dot(order[i])}${s}<b>${counts[i]}</b></button>`).join('')}</div></div>
    <div class="attention"><h3>Pontos de atenção <span>${attention.length}</span></h3>
    <div class="alerts">${attention.map(r=>`
      <button class="alert ${color(r.state)}" data-id="${rid(r)}">
        ${symbol(r)}<span><strong>${esc(r.name)}</strong><small>${r.state}</small></span>${icon('right',17)}
      </button>`).join('')||`<p>${icon('check')} Todos os itens têm registro online.</p>`}</div>
    </div>
  </section>`;
}
function impact() {
  const list=deps(simulated);
  return `<section class="panel summary impact"><div class="heading"><h2>${icon('bolt')}Impacto estimado</h2></div>
    <div><span class="demo">Simulação</span><h3>${esc(simulated.name)} fora do ar</h3>
    <p>${list.length===1?'1 serviço depende':plural(list.length,'serviço')+' dependem'} diretamente deste host. A simulação preserva as evidências.</p>
    <div class="alerts">${list.map(r=>`<button class="alert warn" data-id="${rid(r)}">${symbol(r)}<span><strong>${esc(r.name)}</strong><small>${r.state===down?'Já indisponível':'Em risco'}</small></span>${icon('right')}</button>`).join('')}</div></div>
    <button data-act="end">Encerrar simulação</button></section>`;
}
function empty() {
  return `<section class="panel empty">${hardware('empty')}<h2>Seu mapa começa com um host</h2>
    <p>Cadastre o primeiro host ou explore uma rede fictícia com três hosts e nove serviços.</p>
    <div class="actions"><a class="btn" href="/demo">${icon('flask')}Abrir demo</a><button class="primary" data-act="newhost">${icon('plus')}Adicionar host</button></div></section>`;
}
function options(values, selected) {
  return values.map(x=>`<option value="${esc(x)}" ${selected===x?'selected':''}>${esc(x)}</option>`).join('');
}
function tableItems(recent) {
  let list=[...rows].sort((a,b)=>b.stamp.localeCompare(a.stamp));
  if (recent) list=list.slice(0,5);
  else list=list.filter(r=>(!filter.state||r.state===filter.state) && (!filter.team||r.team===filter.team)
    && (!filter.q||[r.name,r.parent,r.team,r.origin].join(' ').toLocaleLowerCase().includes(filter.q.toLocaleLowerCase())));
  return list.map(r=>`<button class="row" data-id="${rid(r)}">
    <span>${symbol(r)}<strong>${esc(r.name)}</strong></span>${statusLabel(r.state)}
    <span>${esc(r.team)}</span><span>${esc(r.source)}</span>
    <time title="${esc(r.stamp)}">${esc(r.stamp.slice(11,19))}<small>${esc(r.stamp.slice(0,10))}</small></time>
    ${icon('right',16)}</button>`).join('')||'<p>Nenhum item encontrado.</p>';
}
function inventory(recent=false) {
  const top=recent?`<div class="heading"><h2>${icon('history',20)}Últimas evidências</h2>
    <a href="#inventario">Ver inventário ${icon('arrow',16)}</a></div>`:
    `<div class="filters"><label>${icon('search')}<input type="search" aria-label="Buscar" placeholder="Buscar item, host ou grupo" value="${esc(filter.q||'')}"></label>
    <select aria-label="Grupo" name="team"><option value="">Todos os grupos</option>${options(groups(),filter.team)}</select>
    <select aria-label="Estado" name="state"><option value="">Todos os estados</option>${options(states,filter.state)}</select></div>`;
  return `<section class="panel inventory">${top}
    <div class="row labels"><span>Item</span><span>Estado</span><span>Grupo</span><span>Origem</span><span>Horário (UTC)</span></div>
    <div id="results">${tableItems(recent)}</div></section>`;
}
function teamCards() {
  return `<div class="groups">${groups().map((g,i)=>{
    const items=rows.filter(r=>r.team===g);
    return `<section class="panel"><div class="heading"><h2>${icon('layers')}${esc(g)}</h2>
      <button class="square" data-act="rename" data-group="${i}" aria-label="Renomear grupo">${icon('pen')}</button></div>
      ${items.map(r=>`<button class="member" data-id="${rid(r)}">${symbol(r)}<strong>${esc(r.name)}</strong>${dot(r.state)}</button>`).join('')}</section>`;
  }).join('')}</div>`;
}
function render() {
  view=Object.hasOwn(sections,location.hash.slice(1))?location.hash.slice(1):'geral';
  if(view!=='geral') { simulated=null; expanded=false; }
  document.title=sections[view][0]+' · NEXUS CORE'+(demo?' · Demo':'');
  const content=view==='integracoes'?integrationPage():!rows.length ? empty() : view==='inventario' ? inventory() : view==='grupos'?teamCards():
    `<div class="dashboard">${topology()}${simulated?impact():summary()}</div>${inventory(true)}`;
  app.innerHTML=header()+`<main class="wrap">${intro()}${content}</main><footer class="wrap">NEXUS CORE 0.3.1 · Núcleo SQLite 0.2 · ${demo?'Demonstração isolada · Dados fictícios descartados ao recarregar':'Dados locais · Atualização sob demanda'}</footer>`;
  const rail=document.querySelector('.rail');
  observer.disconnect();
  if(rail) {
    observer.observe(rail);
    focusImportedHost(rail);
    if(simulated) rail.scrollLeft=rail.querySelector('.risk').offsetLeft;
  }
}
const observer=new ResizeObserver(()=> {
  const rail=document.querySelector('.rail');
  if(rail) rail.closest('section').classList.toggle('scrollable',rail.scrollWidth>rail.clientWidth+1);
});

function openDialog(title, body) {
  toast.textContent='';
  dialog.classList.remove('hub-modal');
  dialog.innerHTML=`<div class="heading"><h2 id="dialog-title">${esc(title)}</h2>${smallBtn('close','Fechar','close')}</div>${body}`;
  if(!dialog.open) dialog.showModal();
}
function form(action, fields, submit='Salvar') {
  return `<form data-action="${action}">${fields}
    ${demo?'<small>Dados fictícios. As alterações duram até recarregar a demo.</small>':''}
    <p role="alert"></p><div class="actions"><button type="button" data-act="close">Cancelar</button>
    <button class="primary" type="submit">${submit}</button></div></form>`;
}
function iconPicker(selected) {
  const choices={box:'Aplicativo',globe:'Web',network:'Rede',shield:'Proteção',folder:'Arquivos',
    database:'Banco de dados',cloud:'Backup',play:'Vídeo',image:'Fotos',music:'Áudio'};
  return `<fieldset class="picker"><legend>Ícone do serviço</legend>
    ${Object.entries(choices).map(([name,label])=>`<label title="${label}">
      <input type="radio" name="icon" aria-label="${label}" value="${name}" ${name===selected?'checked':''}>
      ${symbol({icon:name})}</label>`).join('')}</fieldset>`;
}
function itemDialog(r=null,kind='Serviço',parent='') {
  const manual=!r||['Manual','Demonstração'].includes(r.source);
  const type=r?.kind||kind;
  const details=r?`<div class="detail">${statusLabel(r.state)}
    <p>${r.kind} · ${esc(r.source)}${r.origin?' · '+esc(r.origin):''}<br><time>${esc(r.stamp)}</time></p>
    ${type==='Host'?`<p>${plural(deps(r).length,'serviço')} com dependência direta</p>
      <button data-act="fall" data-host="${rid(r)}">${icon('bolt')}Simular queda</button>`:''}</div>`:'';
  const fields=`<input type="${r?'hidden':'text'}" name="name" required maxlength="80" aria-label="Nome" placeholder="Nome do item" value="${esc(r?.name||'')}">
    ${r?'':`<label>Tipo<select name="kind">${options(['Serviço','Host'],type)}</select></label>`}
    <label>Grupo<input name="team" required maxlength="80" list="teams" placeholder="Escolha ou crie um grupo" value="${esc(r?.team||'')}"></label>
    <datalist id="teams">${options(groups())}</datalist>
    ${manual?`<div id="parent" ${type==='Host'?'hidden':''}>${iconPicker(r?.icon||'box')}<label>Depende de<select name="parent"><option value="">Sem host</option>${options(hosts().map(h=>h.name),r?.parent||parent)}</select></label></div>
      <label>${r?'Registrar nova evidência':'Estado inicial'}<select name="state">${r?'<option value="">Manter última evidência</option>':''}${options(states)}</select></label>
      <small>Confirme a indisponibilidade apenas com evidência direta.</small>`:''}`;
  openDialog(r?.name||'Adicionar item',details+form(r?'edit':'add',fields,r?'Salvar':'Cadastrar'));
}
function demoChange(data) {
  const {name,team,action,state,parent}=data;
  const item=rows.find(r=>r.name===name);
  if(action==='rename') {
    for(const row of rows) if(row.team===name) row.team=team;
    return;
  }
  if(action==='add'&&item) throw Error('Esse nome já está em uso.');
  if(item && action==='edit' && item.demoKey) { item.team=team; return; }
  const row=item||{name,kind:data.kind,source:'Demonstração'};
  Object.assign(row,{team,parent,icon:row.kind==='Host'?'server':data.icon});
  if(state) {
    row.state=state;
    row.stamp=new Date().toISOString().slice(0,19).replace('T',' ')+' UTC';
  }
  if(!item) rows.push(row);
}
async function save(data) {
  if(demo) demoChange(data);
  else {
    const response=await fetch('/',{method:'POST',headers:{Accept:'application/json'},body:new URLSearchParams(data)});
    const result=await response.json();
    if(!response.ok) throw Error(result.message);
    rows.splice(0,rows.length,...result.rows);
    if(result.message) { render(); notify(result.message); return; }
  }
  dialog.close();
  filter={}; simulated=null;
  render();
  notify(demo?'Demonstração atualizada':'Alterações salvas');
}
dialog.addEventListener('submit',async e=>{
  e.preventDefault();
  const f=e.target;
  if(f.dataset.integration) return integrationSubmit(f, e.submitter);
  const data=Object.fromEntries(new FormData(f));
  data.action=f.dataset.action;
  data.name=data.name.trim();
  data.team=data.team.trim();
  const error=f.querySelector('[role=alert]');
  if(!data.name||!data.team) {error.textContent='Preencha o nome e o grupo.';return;}
  if(data.kind==='Host') data.parent='';
  e.submitter.disabled=true;
  try { await save(data); }
  catch(err) { error.textContent=err.message; e.submitter.disabled=false; }
});
dialog.addEventListener('change',e=>{
  if(e.target.name==='kind') document.querySelector('#parent').hidden=e.target.value==='Host';
});
app.addEventListener('input',e=>{
  if(!e.target.closest('.filters')) return;
  filter[e.target.name||'q']=e.target.value;
  document.querySelector('#results').innerHTML=tableItems(false);
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b) return;
  if(b.dataset.hub) return integrationClick(b);
  const {id,act,group,host,state}=b.dataset;
  if(id!==undefined) return itemDialog(rows[id]);
  const rail=document.querySelector('.rail');
  switch(act) {
    case 'add': itemDialog(); break;
    case 'newhost': itemDialog(null,'Host'); break;
    case 'link': itemDialog(null,'Serviço',rows[host].name); break;
    case 'close': dialog.close(); break;
    case 'rename': {
      const g=esc(groups()[group]);
      openDialog('Renomear grupo',form('rename',`<input type="hidden" name="name" value="${g}"><label>Novo nome<input name="team" value="${g}" required maxlength="80"></label><small>Um nome existente reúne os itens dos dois grupos.</small>`));
      break;
    }
    case 'help':
      openDialog('Saúde do ambiente','<p>A porcentagem representa os itens online entre todos os hosts e serviços, segundo a última evidência de cada um.</p><p>Uma dependência em risco não confirma uma falha. Uma consulta sem resposta deixa o estado não verificado.</p><p>Os horários estão em UTC. Não há monitoramento contínuo.</p>');
      break;
    case 'filter':
      filter={state:states[state]};
      location.hash='inventario';
      break;
    case 'expand': {
      const left=rail.scrollLeft;
      expanded=!expanded; render();
      document.querySelector('.rail').scrollLeft=left;
      document.querySelector('[data-act=expand]').focus();
      break;
    }
    case 'prev': case 'next':
      rail.scrollBy({left:(act==='next'?1:-1)*rail.querySelector('.branch').offsetWidth,behavior:'smooth'});
      break;
    case 'simulate':
      openDialog('Simular queda','<p>Escolha um host para ver quais serviços ficariam em risco. Nenhum estado será alterado.</p>'+
        hosts().map(h=>`<button class="member" data-act="fall" data-host="${rid(h)}">${symbol(h)}<strong>${esc(h.name)}</strong><small>${plural(deps(h).length,'serviço')}</small>${icon('right')}</button>`).join(''));
      break;
    case 'fall':
      dialog.close();
      simulated=rows[host]; expanded=false;
      if(view!=='geral') location.hash='geral';
      else render();
      window.scrollTo(0,0);
      break;
    case 'end': simulated=null; render(); break;
  }
});
window.addEventListener('hashchange',()=>{
  if(view==='inventario') filter={};
  if(view==='integracoes') resetCatalog();
  dialog.close(); render(); window.scrollTo(0,0);
});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !dialog.open && expanded) {expanded=false; render();}
});
render();
if(model.message) notify(model.message);
