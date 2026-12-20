'use strict';
// A troca de orientação preserva a página, o filtro e o painel de edição.
const expanded=matchMedia('(min-width: 720px) and (min-height: 500px)');
const nativeApp=navigator.userAgent.includes('NexusAndroid/');
let wall=false,offlineState=nativeApp?'Incluído no APK':location.protocol==='file:'?'Arquivo local':'Verificando…';
let sampleHistory=[];
const historyFrom=list=>list.map(r=>eventFor(r,'Evidência',r.stamp)).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,50);
const eventFor=(r,label,at)=>({id:r.id,name:r.name,state:r.state,source:r.source,label,at});
const stale=r=>r.period?freshness(r.stamp,r.period)!=='Recente':r.state!==UNKNOWN&&Date.now()-Date.parse(r.stamp)>=86400000;
const alerts=()=>rows.filter(r=>r.state!==UP||stale(r)||r.alerts?.length).sort((a,b)=>Number(b.state===DOWN)-Number(a.state===DOWN)||b.stamp.localeCompare(a.stamp));
const journal=()=>demo?sampleHistory:(saved.history||historyFrom(rows));
function recordChanges(next,operation){
  const at=clock();
  const changes=[];
  for(const r of next){
    const was=by(r.id);
    if(was===r||was&&JSON.stringify(was)===JSON.stringify(r))continue;
    if(operation==='Leitura'&&was&&was.state===r.state&&was.runtime===r.runtime&&
      JSON.stringify(was.alerts?.map(a=>[a.id,a.severity,a.title]))===JSON.stringify(r.alerts?.map(a=>[a.id,a.severity,a.title])))continue;
    const transition=was&&was.state!==r.state?was.state+' → '+r.state:null;
    changes.push(eventFor(r,transition||operation||(!was?'Cadastro':'Edição'),at));
  }
  for(const r of rows) if(!next.some(n=>n.id===r.id))changes.push(eventFor(r,'Exclusão',at));
  return changes.concat(journal()).slice(0,50);
}
function when(iso){
  const date=new Date(iso);
  const local=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  return (new Date().toDateString()===date.toDateString()?'':date.toLocaleDateString('pt-BR')+' ')+local.format(date);
}
function logo(){
  return `<strong class="brand"><img src="${fixtures.mark}" alt=""><span class="word">NEXUS <b>CORE</b></span></strong>`;
}
function header(title,meta,add){
  const mode=`<button class="mode ${demo?'demo':''}" ${attrs('mode')}>${icon(demo?'flask':'phone',16)}${demo?'Demo':'Local'}${icon('down',14)}</button>`;
  const plus=add?`<button class="add" ${attrs('add')} aria-label="Adicionar item">${icon('plus',22)}<span>Adicionar</span></button>`:'';
  const alertCount=alerts().length;
  const bell=`<button class="square bell" ${attrs('alerts')} aria-label="Alertas, ${alertCount}">${icon('bell',21)}${alertCount?'<i></i>':''}</button>`;
  if(wall)return `<header class="wallbar">${logo()}<span class="wallmode">${demo?'Demo · Dados fictícios':'Local · Última evidência'}</span><time id="clock"></time><button class="wide" ${attrs('wall')} aria-label="Sair do painel">${icon('shrink',19)}<span>Sair do painel</span></button></header>`;
  return `<div class="top">${logo()}${mode}${bell}${square('settings','Ajustes','menu')}</div>
    <div class="intro"><div class="titleblock"><h1>${title}</h1><p>${meta}</p></div>
    <div class="deskTools">${bell}${mode}</div>${plus}</div>`;
}
function navigation(){
  const link=(act,id,glyph,label,active=false)=>`<button ${attrs(act,id)} ${active?'aria-current="page"':''} aria-label="${label}" title="${label}">${icon(glyph,21)}<span>${label}</span></button>`;
  return logo()+`<div class="links">${Object.entries(tabs).map(([id,[label,glyph]])=>link('nav',id,glyph,label,page===id)).join('')}</div>
    <div class="extras">${link('alerts','','bell','Alertas')}${link('log','','history','Histórico')}</div>
    <div class="railEnd">${link('wall','','expand','Modo painel')}${link('settings','','menu','Ajustes')}</div>`;
}
function ageCount(){
  const n=rows.filter(stale).length;
  return n?`<button class="ageStrip" ${attrs('alerts')}>${icon('clock',15)} ${n===1?'1 evidência antiga':n+' evidências antigas'} · Contagem pelo último estado ${icon('right',14)}</button>`:'';
}
function overviewStats(){
  const states=[UP,DOWN,UNKNOWN];
  return ageCount()+`<section class="stats">${states.map((s,i)=>{
    const count=rows.filter(r=>r.state===s).length;
    const percent=100*count/rows.length;
    return `<button ${attrs('filter',s)} ${wall?'disabled':''} class="${shade(s)}">${status(s)}<b>${count}</b>
      <span>${['Online','Indisponível','A verificar'][i]}</span>
      <div class="meter" aria-hidden="true"><div style="width:${percent}%"></div></div></button>`;
  }).join('')}</section>`;
}
function rack(hosts){
  const index=Math.max(0,hosts.findIndex(h=>h.id===current));
  const h=hosts[index]; current=h.id;
  const begin=Math.max(0,Math.min(index-1,hosts.length-3));
  const visible=hosts.slice(begin,begin+3);
  const machines=visible.map((host,i)=>{
    const active=h.id===host.id, risk=sim===host.id;
    return `<button class="node ${risk?'fault':shade(host.state)}" ${attrs('select',host.id)} aria-pressed="${active}" aria-label="Selecionar ${esc(host.name)}">
      <div class="drawing">${hardware('map'+i,(begin+i)%3)}</div>
      <div class="nameplate">${status(risk?DOWN:host.state)}<b>${esc(host.name)}</b></div>
      <small>${risk?'Queda simulada':amount(children(host.id).length,'serviço')}</small>${ageNote(host)}
    </button>`;
  }).join('');
  return `<section class="rack panel ${sim?'testing':''}" id="hero">
    <div class="panelHead"><h2>${icon('network',19)}Mapa de hosts</h2>
      <button class="selectHost" ${attrs('pick')}>${amount(hosts.length,'host')} ${icon('down',16)}</button></div>
    <div class="stage">${machines}</div>
    <footer><button ${attrs('details',h.id)}>${icon('info',16)}<strong>${esc(h.name)}</strong>${icon('right',15)}</button>
    <span>${sim?'Simulação ativa':esc(h.team)}</span>
    ${hosts.length>3?square('prev','Host anterior','left')+square('next','Próximo host','right'):''}</footer></section>`;
}
function dependencies(h){
  const list=children(h.id);
  return `<section class="deps panel"><div class="panelHead"><h2>${icon('layers',19)}${sim?'Impacto estimado':'Serviços'}</h2><span class="hostRef">${esc(h.name)}</span></div>
    ${impactNote(h)}
    <div class="related">${list.map(r=>row(r,!!sim,true)).join('')||(wall?'<p class="hint">Sem serviços vinculados.</p>':`<button class="emptyBtn" ${attrs('link',h.id)}>${icon('plus')} Vincular serviço</button>`)}</div>
    ${!wall?`<button class="simulate ${sim?'cancel':''}" ${attrs(sim?'end':h.state===DOWN?'details':'simulate',h.id)}>${icon(sim?'close':h.state===DOWN?'info':'bolt',17)}${sim?'Encerrar simulação':h.state===DOWN?'Ver evidência do host':'Simular queda'}</button>`:
    `<small class="wallStamp">Evidência do host · ${when(h.stamp)}</small>`}</section>`;
}
function alertRows(list){
  return list.map(r=>`<button ${attrs('details',r.id)} class="event ${shade(r.state)}">${symbol(r)}
    <span><b>${esc(r.name)}</b><small>${esc(by(r.parent)?.name||r.team)} · ${when(r.stamp)}</small>${sourceWarnings(r)}${ageNote(r)}</span>${pill(r.state)}</button>`).join('')||'<p class="blank">Sem pendências no inventário.</p>';
}
function eventRows(events){
  return events.map(r=>`<button class="event entry ${shade(r.state)}" ${by(r.id)?attrs('details',r.id):'disabled'}>
    ${status(r.state)}<span><b>${esc(r.name)}</b><small>${esc(r.label)} · ${esc(r.source)}${r.label.includes('→')?'':' · '+(r.state===DOWN?'Indisponível':r.state)}</small></span><time>${when(r.at)}</time></button>`).join('')||'<p class="blank">Nenhuma alteração registrada.</p>';
}
function summaries(){
  const pending=alerts();
  return `<section class="panel alerts"><div class="panelHead"><h2>${icon('bell',18)}Alertas <small>${pending.length}</small></h2>
    <button class="text" ${attrs('alerts')}>Ver todos ${icon('right',14)}</button></div>${alertRows(pending.slice(0,3))}</section>
  <section class="panel history"><div class="panelHead"><h2>${icon('history',18)}Atividade recente</h2>
    <button class="text" ${attrs('log')}>Histórico ${icon('right',14)}</button></div>${eventRows(journal().slice(0,3))}</section>`;
}
function dashboard(){
  const hosts=allHosts();
  if(!hosts.length)return phoneHome()+(rows.length?`<div class="summaries">${summaries()}</div>`:'');
  const map=rack(hosts);
  const free=rows.filter(r=>r.kind==='Serviço'&&!r.parent);
  return header('Visão geral',amount(hosts.length,'host')+' <em>·</em> '+amount(rows.length-hosts.length,'serviço')+(demo?' <em>·</em> Dados fictícios':''),true)+overviewStats()+
      `<div class="dashboard">${map}${dependencies(by(current))}${summaries()}</div>`+
      (free.length?`<div class="heading"><h2>Sem host</h2></div><div class="list">${free.map(r=>row(r)).join('')}</div>`:'');
}
function home(){
  return expanded.matches?dashboard():phoneHome()+(rows.length?`<div class="summaries">${summaries()}</div>`:'');
}
function updateClock(){
  const clock=get('#clock');
  if(clock)clock.textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',hour12:false});
}
let wake=null;
async function awake(){
  if(nativeApp || !wall || document.hidden || !navigator.wakeLock)return;
  try {
    const lock=await navigator.wakeLock.request('screen');
    if(!wall)await lock.release();else wake=lock;
  }catch{}
}
function setWall(active){
  closeSheet();
  if(nativeApp&&!demo){
    saved.wall=active;
    try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{note('Não foi possível salvar o modo painel.')}
  }
  wall=active;document.body.classList.toggle('wall',wall);
  go('home');
  if(nativeApp){location.href=active?'nexus:panel-on':'nexus:panel-off';return;}
  if(active){
    awake();
    if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  }else{
    if(wake)wake.release().catch(()=>{});
    wake=null;
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  }
}
function refreshOffline(){
  const value=document.getElementById('offlineStatus');
  if(value)value.textContent=offlineState;
}
function installInfo(){
  const standalone=nativeApp||navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  const hint=nativeApp?'O APK inclui todos os recursos necessários.':standalone?'Você está usando o aplicativo instalado.':
   window.self!==window.top?'Esta é a demonstração. Para instalar, abra a versão web do NEXUS CORE em um endereço HTTPS.':
   'No Safari do iPhone ou iPad, use Compartilhar → Adicionar à Tela de Início → Abrir como App da Web. Em outros navegadores, procure Instalar aplicativo no menu.';
  openSheet('Usar offline',`<p>${hint}</p><div class="list"><div class="event">${symbol({icon:'download'})}<span><b>Recursos do app</b><small id="offlineStatus">${esc(offlineState)}</small></span></div></div>
    <p class="hint">O inventário é local a cada instalação. Exporte uma cópia antes de trocar de aparelho ou limpar os dados.</p>`);
}
function startUniversal(){
  sampleHistory=historyFrom(sample);
  watchAges();
  expanded.addEventListener('change',()=>{if(page==='home')render();});
  document.addEventListener('visibilitychange',awake);
  document.addEventListener('fullscreenchange',()=>{if(wall&&!document.fullscreenElement)setWall(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wall&&!sheet.open)setWall(false);});
  setInterval(updateClock,15000);
  if(window.top!==window.self) offlineState='Prévia interativa';
  else if(!nativeApp&&location.protocol!=='file:'){
    if('serviceWorker' in navigator&&window.isSecureContext){
      navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
        .then(()=>navigator.serviceWorker.ready).then(()=>{offlineState='Disponíveis offline';refreshOffline();})
        .catch(()=>{offlineState='Não foi possível salvar. Reabra com conexão.';refreshOffline();});
    }else offlineState='Para instalar, abra em HTTPS.';
  }
}

function incident(){
  const ago=seconds=>new Date(Date.now()-1000*seconds).toISOString().slice(0,19)+'Z';
  return {version:1,origin:'Incidente fictício',items:[
    {kind:'Host',name:'Pulsar-04',team:'Laboratório',id:'pulsar',state:DOWN,stamp:ago(45)},
    {kind:'Serviço',name:'Catálogo',team:'Aplicações',parent_id:'pulsar',id:'catalog',icon:'globe',state:UP,stamp:ago(93000)},
    {kind:'Serviço',name:'Fila de tarefas',team:'Aplicações',parent_id:'pulsar',id:'queue',icon:'database',state:UNKNOWN,stamp:ago(60)}
  ]};
}
function ageNote(r){
  if(r.period)return statusLag(r);
  return stale(r)?'<small class="aged">Evidência antiga · ≥ 24 h</small>':'';
}
function impactNote(h){
  if(sim)return '<small class="simHint">Simulação sem alterar as evidências.</small>';
  if(h.state!==DOWN)return ageNote(h);
  return `<small class="impactNote">${stale(h)?'Registro antigo de host indisponível.':'Host indisponível na última evidência.'} Impacto potencial nos serviços. Confirme cada estado separadamente.</small>`;
}
function hasRisk(r){
  const host=by(r.parent);
  return host?.state===DOWN&&!stale(host)&&r.state!==DOWN;
}
function watchAges(){
  let last=rows.filter(stale).length;
  function refresh(){
    const next=rows.filter(stale).length;
    if(next!==last&&!sheet.open&&page==='home'){last=next;render();}
  }
  setInterval(refresh,5000);
  document.addEventListener('visibilitychange',refresh);
}
