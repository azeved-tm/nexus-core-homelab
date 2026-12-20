'use strict';
// A single foreground session. The source never receives the local inventory.
const lagSeconds=iso=>Math.max(0,Math.floor((Date.now()-Date.parse(iso))/1000));
function freshness(iso,interval){
  const age=lagSeconds(iso);
  return age>=interval*4?'Expirada':age>=interval*2?'Atrasada':'Recente';
}
const elapsed=n=>n<60?n+' s':n<3600?Math.floor(n/60)+' min':n<86400?Math.floor(n/3600)+' h':Math.floor(n/86400)+' d';
const severity={critical:'Crítico',warning:'Atenção',info:'Informação'};
const evidenceNames={direct:'Consulta direta',manual:'Declaração manual',declared:'Declaração da origem',unknown:'Sem observação',runtime:'Execução'};
const linkNames={observed:'Observado',manual:'Confirmado manualmente',declared:'Declarado na origem'};
const liveErrors={clock:'O relógio excede a espera de 3 s. Confira a sincronização.',vault:'A sessão protegida não pôde ser recuperada. Conecte e revise novamente.',file:'Acesso ao documento expirou. Escolha o arquivo novamente.',denied:'Acesso negado (401/403). Sessão encerrada.',tls:'TLS recusado. Confira certificado e nome.',route:'Rota ausente (404). Confira a ponte.',invalid:'Resposta inválida. Revise o contrato v2.',network:'Sem resposta da fonte. Nova tentativa automática.',review:'Alteração de inventário ou conflito. Revise a fonte.',cancel:'Conexão cancelada.',save:'Falha ao salvar. Preserve a cópia anterior.'};
let live=null, lastIssue='', nativePending=null;
function timeLabel(r){
  return (r.basis==='unknown'?'Registro · ':'')+stamp(r.stamp);
}
function serviceNote(r){
  return r.runtime?'Execução '+({running:'ativa',stopped:'parada',unknown:'desconhecida'})[r.runtime]+' · Saúde não verificada':
    (r.basis==='declared'||!r.basis&&r.origin)&&r.kind==='Serviço'?'Estado declarado · sem teste direto':'';
}
const bytes=n=>{
  const i=Math.min(5,Math.max(0,Math.floor(Math.log2(n||1)/10)));
  return (n/1024**i).toLocaleString('pt-BR',{maximumFractionDigits:2})+' '+['B','KiB','MiB','GiB','TiB','PiB'][i];
};
function observations(r){
  const link=r.parent&&(r.link||{basis:'declared',source:r.origin||r.source});
  const more=serviceNote(r);
  return `<div class="observation">
    <strong>${evidenceNames[r.basis]||'Registro anterior'}</strong>
    ${more?'<small>'+more+'</small>':''}
    ${link?`<small>Vínculo · ${linkNames[link.basis]} · ${esc(link.source)}${link.stamp?' · '+stamp(link.stamp):' · sem horário próprio'}</small>`:''}
    ${r.captured?`<small>Coleta · ${stamp(r.captured)}</small>`:''}
    ${(r.alerts||[]).map(a=>`<div class="signal ${a.severity}"><b>${severity[a.severity]} · ${esc(a.title)}</b><small>Alerta da origem · ${stamp(a.stamp)}</small></div>`).join('')}
    ${(r.storage||[]).map(v=>{
      const pct=100*v.used_bytes/v.total_bytes;
      return `<div class="volume"><b>${esc(v.name)} · ${pct.toLocaleString('pt-BR',{maximumFractionDigits:1})}% em uso</b>
      <meter min="0" max="100" value="${pct}"></meter>
      <small>${bytes(v.used_bytes)} de ${bytes(v.total_bytes)} · ${v.available_bytes==null?bytes(v.total_bytes-v.used_bytes)+' sem uso':bytes(v.available_bytes)+' disponíveis'}</small>
      <small>${stamp(v.stamp)} · há ${elapsed(lagSeconds(v.stamp))}</small></div>`;
    }).join('')}
  </div>`;
}
function sourceWarnings(r){
  return (r.alerts||[]).map(a=>`<small class="signal ${a.severity}">${severity[a.severity]} · ${esc(a.title)}</small>`).join('');
}
function sourcePanel(){
  const affected=rows.filter(r=>r.alerts?.length||r.storage?.length);
  if(!affected.length)return '';
  return `<div class="heading"><h2>Dados da origem</h2></div><section class="list">${affected.map(r=>`<button class="tool" ${attrs('details',r.id)}>${symbol(r)}<span><b>${esc(r.name)}</b>${sourceWarnings(r)}
    ${(r.storage||[]).map(v=>`<small>${esc(v.name)} · ${bytes(v.used_bytes)} de ${bytes(v.total_bytes)}</small>`).join('')}</span>${icon('right')}</button>`).join('')}</section>`;
}
function simulatedFeed(s){
  if(s.offline)throw Error('network');
  const doc=JSON.parse(JSON.stringify(fixtures.evidence));
  const now=clock(), phase=Math.floor((Date.now()-s.began)/10000)%2;
  doc.captured_at=now;
  for(const item of doc.items){
    item.stamp=now;
    if(item.link)item.link.stamp=now;
    for(const entry of [...(item.alerts||[]),...(item.storage||[])])entry.stamp=now;
  }
  doc.items[0].state=phase?DOWN:UP;
  doc.items[0].storage[0].used_bytes=phase?91268055040:64424509440;
  if(!phase)doc.items[0].alerts=[];
  doc.items[1].state=phase?DOWN:UP;
  doc.items[2].runtime=phase?'stopped':'running';
  return doc;
}
function clearTicket(){
  if(!saved.lastRead?.ticket)return;
  delete saved.lastRead.ticket;delete saved.lastRead.ids;
  try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{note('Não foi possível limpar as preferências.')}
}
window.vaultError=ticket=>{
  if(ticket&&ticket!==live?.ticket)return;
  if(live)delete live.ticket;
  clearTicket();note('Falha ao atualizar o acesso protegido. Confira a sessão antes de sair.');
};
window.nexusReply=(id,reason,data,remember=false)=>{
  if(id!==nativePending?.id)return;
  if(remember&&!reason&&live&&!live.file&&!live.ids)live.ticket=id;
  const {resolve,reject,timeout}=nativePending;nativePending=null;clearTimeout(timeout);
  if(reason)reject(Error(reason));else resolve(data);
};
async function readFeed(s,first){
  if(s.mock)return simulatedFeed(s);
  let text;
  if(nativeApp){
    text=await new Promise((resolve,reject)=>{
      const id=code();
      nativePending={id,resolve,reject,timeout:setTimeout(()=>window.nexusReply(id,'network',''),first?180000:22000)};
      const restore=s.restoring;s.restoring=false;
      location.href='nexus:'+(restore?'resume-'+s.ticket+'-':first?(s.file?'document-':'setup-'):'read-')+id;
    });
  }else{
    if(location.protocol!=='https:'||window.self!==window.top)throw Error('tls');
    const controller=s.controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
    try{
      const r=await fetch('/nexus-feed.json',{method:'GET',mode:'same-origin',credentials:'same-origin',
        cache:'no-store',redirect:'error',headers:{Accept:'application/json'},signal:controller.signal});
      if(r.status===401||r.status===403)throw Error('denied');
      if(r.status===404)throw Error('route');
      if(r.status!==200)throw Error('network');
      if(!/^application\/json(?:\s*;|$)/i.test(r.headers.get('Content-Type')||'')||Number(r.headers.get('Content-Length'))>byteLimit||!r.body)throw Error('invalid');
      const reader=r.body.getReader(),data=new Uint8Array(byteLimit);
      let n=0;
      for(;;){
        const {done,value}=await reader.read();if(done)break;
        if(n+value.byteLength>byteLimit){controller.abort();throw Error('invalid')}
        data.set(value,n);n+=value.byteLength;
      }
      try{text=new TextDecoder('utf-8',{fatal:true}).decode(data.slice(0,n))}catch{throw Error('invalid')}
    }finally{clearTimeout(timeout)}
  }
  try{
    check(new Blob([text]).size<=byteLimit);
    const doc=JSON.parse(text);check(doc.version===2);
    await waitForCapture(doc);snapshot(doc,[]);
    return doc;
  }catch(e){throw Error(e.message==='clock'?'clock':'invalid')}
}
function endLive(issue='',leaving=false){
  const s=live;live=null;lastIssue=issue;
  if(!s)return;
  clearTimeout(s.timer);s.controller?.abort();
  if(!s.mock&&nativeApp&&!leaving){
    clearTicket();
    if(nativePending)window.nexusReply(nativePending.id,'cancel','');
    location.href='nexus:forget';
  }
}
function sessionLabel(){
  const s=live;
  if(!s)return lastIssue||'Desconectado · consulta local';
  if(s.pending)return 'Revisão pendente';
  if(!s.ids)return 'Conectando…';
  if(s.issue)return 'Desconectado · '+s.issue;
  if(document.hidden||sim||sheet.querySelector('form'))return 'Leitura pausada';
  return freshness(s.captured,s.period)==='Recente'?(s.file?'Leitura local':'Conectado'):'Fonte sem dados recentes';
}
function liveBar(){
  const s=live, latest=s?.ids?s:demo?null:saved.lastRead;
  if(!s&&!latest&&!lastIssue)return '';
  const stampInfo=latest?`<small>${esc(latest.origin)} · ${stamp(latest.captured)} · há ${elapsed(lagSeconds(latest.captured))} · ${freshness(latest.captured,latest.period)}</small>`:'';
  const ok=s?.ids&&!s.issue&&freshness(s.captured,s.period)==='Recente';
  return `<button ${attrs('live')} class="stream ${ok?'ok':''}">${icon('pulse',20)}<span><b>${s?.mock?'Fictício · ':s?.file?'Arquivo · ':''}${esc(sessionLabel())}</b>${stampInfo}</span>${icon('right',16)}</button>`;
}
function updateBar(){
  const bar=get('#readStatus');
  if(bar)bar.innerHTML=liveBar();
  const status=get('#liveState');if(status)status.textContent=sessionLabel();
  for(const label of document.querySelectorAll('[data-lag]')){
    label.textContent=freshness(label.dataset.lag,+label.dataset.period)+' · há '+elapsed(lagSeconds(label.dataset.lag));
  }
}
function statusLag(r){
  if(!r.period)return '';
  return `<small class="lag" data-lag="${r.stamp}" data-period="${r.period}">${freshness(r.stamp,r.period)} · há ${elapsed(lagSeconds(r.stamp))}</small>`;
}
function liveSheet(){
  const s=live;
  if(wall&&!s)return openSheet('Atualização contínua',
    `<p>${esc(sessionLabel())}</p><p>Saia do painel para escolher a fonte e revisar os dados.</p>
     <button class="primary" ${attrs('wall')}>Sair do painel</button>`);
  const allowed=demo||nativeApp||location.protocol==='https:'&&window.self===window.top;
  openSheet(demo?'Leitura simulada':'Atualização contínua',
    `<p id="liveState">${esc(sessionLabel())}</p>${s?
      `<p>Intervalo de ${s.period} s. A leitura pausa ao sair do app, durante uma edição ou ao simular uma queda.</p>
      ${s.received?`<small>Última resposta · ${stamp(s.received)}</small>`:''}
      ${s.ids?`<button class="wide liveControl" ${attrs('poll')}>Atualizar agora</button>`:''}
      ${s.ids&&s.mock?`<button class="wide liveControl" ${attrs('interrupt')}>${s.offline?'Reconectar fonte fictícia':'Simular desconexão'}</button>`:''}
      <button class="danger" ${attrs('stopLive')}>${s.ticket?'Encerrar e esquecer acesso':'Encerrar leitura'}</button>`:
      `<p>${demo?'Fonte fictícia sem rede. A cada 10 segundos variam a execução, o uso de disco e o resultado de uma consulta direta.':
         nativeApp?'Consulte uma ponte NEXUS v2 privada por HTTPS. Use apenas o token de leitura da ponte. Por padrão, o token só fica na memória. Para retomar, marque a opção no diálogo nativo e aprove a coleta.':
         allowed?'Leitura de /nexus-feed.json na origem HTTPS desta instalação. Use uma sessão privada autenticada.':'Abra a instalação web em HTTPS ou use o APK de piloto. A importação por arquivo funciona offline.'}</p>
      ${allowed?`<label>Intervalo<select id="period">${[5,15,30,60].map(n=>`<option value="${n}" ${n===(demo?5:15)?'selected':''}>${n} segundos</option>`).join('')}</select></label>
        <p>Revise a primeira coleta. Enquanto o app estiver aberto, as próximas leituras atualizarão os itens aprovados. Alterações de vínculo exigem revisão.</p>
        <button class="primary" ${attrs('startLive')}>${demo?'Iniciar demonstração':'Conectar e revisar'}</button>
        ${nativeApp&&!demo?`<button class="wide" ${attrs('follow')}>Acompanhar arquivo v2</button><small>Releia o mesmo documento no aparelho. A cópia do computador só muda aqui se um meio privado autorizado atualizar o documento.</small>`:''}`:''}`}
      <small>Após dois intervalos a evidência fica atrasada. Após quatro, expira. O estado mostrado é o último registro.</small>`);
}
function schedule(s){
  clearTimeout(s.timer);
  if(live===s&&s.ids&&!document.hidden)s.timer=setTimeout(()=>poll(s),s.period*1000);
}
function startLive(file=false){
  const period=Number(get('#period').value);
  check([5,15,30,60].includes(period));
  closeSheet();lastIssue='';
  live={mock:demo,file,began:Date.now(),period};updateBar();poll(live,true);
}
function acceptLive(s){
  s.pending=false;
  s.ids=preview.map(p=>p.item.id);
  if(s.ticket&&nativeApp)location.href='nexus:approve-'+s.ticket;
  s.received=clock();schedule(s);
}
function meta(s){
  const keep=s.ticket&&nativeApp&&!demo&&!s.file;
  return {origin:s.origin,period:s.period,captured:s.captured,...(keep?{ticket:s.ticket,ids:s.ids||preview.map(p=>p.item.id)}:{})};
}
function restartNative(){
  if(!nativeApp||demo||blocked)return;
  if(saved.wall)setWall(true);
  try{
    live=approvedSession(saved.lastRead,rows);
    if(live){const session=live;updateBar();setTimeout(()=>poll(session),180)}
  }catch{
    lastIssue='Desconectado · Revise novamente o conjunto salvo.';
    clearTicket();setTimeout(()=>{if(!live)location.href='nexus:forget'},180);updateBar();
  }
}
async function poll(s,first=false){
  if(!s||live!==s||s.busy||s.pending||document.hidden)return;
  clearTimeout(s.timer);
  if(!first&&(sim||sheet.querySelector('form'))){schedule(s);return}
  s.busy=true;
  try{
    const doc=await readFeed(s,first);
    if(live!==s||demo!==s.mock)return;
    if(!first&&(document.hidden||sim||sheet.querySelector('form')))return;
    if(first){
      s.origin=doc.origin;s.captured=doc.captured_at;
      if(sheet.open)closeSheet();
      review(doc,false,true);
      s.pending=true;
      return;
    }
    let next;
    try{next=autoMerge(doc,rows,s)}catch{throw Error('review')}
    s.captured=doc.captured_at;
    for(const r of next)if(s.ids.includes(r.id))r.period=s.period;
    const changed=next.some((r,i)=>JSON.stringify(rows[i])!==JSON.stringify(r));
    if(changed){
      try{save(next,'Leitura',meta(s))}catch{throw Error('save')}
      const scroll=app.scrollTop;
      const active=sheet.querySelector('[data-detail]')?.dataset.detail;
      const top=sheet.scrollTop;
      if(page==='items')get('#results').innerHTML=renderList();else render();
      app.scrollTop=scroll;
      if(active&&by(active))details(by(active));
      else if(sheet.querySelector('#showAlerts'))run('alerts');
      else if(sheet.querySelector('#showLog'))run('log');
      sheet.scrollTop=top;
    }
    s.received=clock();s.issue='';
  }catch(e){
    if(live!==s)return;
    const k=Object.hasOwn(liveErrors,e.message)?e.message:'network';
    if(first||k!=='network'){
      const issue=k==='network'?'Sem resposta. Confira a origem e conecte novamente.':liveErrors[k];
      endLive('Desconectado · '+issue);note(issue);
    }else s.issue=liveErrors[k];
  }finally{s.busy=false;schedule(s);updateBar()}
}
function watchLive(){
  setInterval(updateBar,1000);
  document.addEventListener('visibilitychange',()=>{
    if(!live)return;
    if(document.hidden)clearTimeout(live.timer);
    else if(live.ids)poll(live);
  });
  window.addEventListener('pagehide',()=>endLive('',true));
  sheet.addEventListener('cancel',()=>{if(live?.pending)endLive()});
}
