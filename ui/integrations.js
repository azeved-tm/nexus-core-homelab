'use strict';

const roadmap = [
  ['Home Assistant','home','Automação','Sensores, entidades e mudanças de estado.','#61c9fe'],
  ['Docker','container','Infraestrutura','Contêineres e serviços por host.','#629fff'],
  ['UniFi','wifi','Rede','Switches, pontos de acesso e clientes.','#b4c1ff'],
  ['MQTT','radar','Automação','Telemetria e disponibilidade de dispositivos.','#d594f1'],
  ['Prometheus','pulse','Monitoramento','Métricas de recursos e resultados de coleta.','#ff8d66'],
  ['Frigate','camera','Monitoramento','Câmeras e eventos de detecção.','#74dacc'],
  ['TrueNAS','database','Infraestrutura','Volumes, discos e armazenamento.','#74c1e4'],
  ['NUT','power','Monitoramento','Carga de bateria e autonomia de nobreaks.','#e7c46a']
];
const providers = {proxmox:'Proxmox VE',json:'Arquivo JSON'};
const reviewLabels = {new:'Novo',update:'Vinculado',missing:'Ausente',conflict:'Conflito',older:'Mais antigo'};
let catalogFilter='', catalogQuery='', review=null, importedHost='';
function resetCatalog() { catalogQuery=catalogFilter=''; }
function integrationIntro() {
  return `<div class="intro hub-intro"><div><h1>Integrações</h1>
    <p>Conecte uma fonte e escolha o que entra no seu mapa.</p></div>
    <button data-hub="about">${icon('info')}Como funciona</button></div>`;
}
function artwork(provider) {
  const machine = provider==='proxmox';
  const file = `<svg class="document" viewBox="0 0 220 202" aria-hidden="true">
    <defs>
      <linearGradient id="glass" x2="1" y2="1"><stop stop-color="#bfb3ff"/><stop offset="1" stop-color="#594899"/></linearGradient>
      <linearGradient id="slate" x2=".4" y2="1"><stop stop-color="#544b87"/><stop offset="1" stop-color="#1b183c"/></linearGradient>
    </defs>
    <path d="M12 146l97-39 99 40-99 41z" fill="#231f46" stroke="#8870cb"/>
    <path d="M23 146l86-34 88 35-88 35z" fill="#47317e" stroke="#b190fa"/>
    <path d="M46 146l63-26 65 27-65 25z" fill="#1e1b45" stroke="#866ada"/>
    <g transform="translate(49 10) skewY(16)">
      <rect x="36" y="-8" width="93" height="118" rx="8" fill="#211e48" stroke="#7564b1"/>
      <rect x="20" y="0" width="94" height="118" rx="8" fill="#393266" stroke="#9182cf"/>
      <path d="M8 9h60l31 26v83q0 9-9 9H8q-8 0-8-9V18q0-9 8-9" fill="url(#slate)" stroke="url(#glass)" stroke-width="3"/>
      <path d="M68 9v20q0 7 7 7h24" stroke="#b4a1f1" stroke-width="2" fill="#9484d7"/>
      <path d="M37 47c-17 0-2 17-17 20 15 3 0 21 17 21m25-41c17 0 2 17 17 20-15 3 0 21-17 21" stroke="#d4cbff" fill="none" stroke-width="5" stroke-linecap="round"/>
      <path d="M24 104h51" stroke="#a48ae8" stroke-width="4" stroke-linecap="round"/>
    </g></svg>`;
  return `<div class="hub-art ${provider}">${machine?hardware('pve-stack',0):file}</div>`;
}
function sourceCard(provider) {
  const pve=provider==='proxmox';
  const source=pve?'Proxmox':'JSON';
  const linked=rows.filter(r=>r.source===source).length;
  const configured=pve&&(model.session||model.proxmox);
  const cta=pve?(demo?'Testar na demo':configured?'Consultar nós':'Conectar'):(demo?'Explorar exemplo':'Importar arquivo');
  return `<section class="panel source-card ${provider}">
    ${artwork(provider)}
    <div class="source-body">
      <div class="source-tag">${icon(pve?'shield':'file',15)} ${pve?'Somente leitura':'Importação local'}</div>
      <h2>${providers[provider]}</h2>
      <p>${pve?'Descubra os nós do cluster e confira o estado de cada host.':'Traga hosts, serviços e dependências de outros sistemas.'}</p>
      <div class="source-ctas">
        <button data-hub="${provider}" class="${pve?'primary':''}">${icon(pve?'plug':'upload',17)}${cta}</button>
        ${pve?(model.session?'<button class="link-btn" data-hub="forget">Desconectar</button>':''):
        demo?'':`<a download="modelo-nexus.json" href="/inventory.json">Baixar modelo</a>`}
      </div>
    </div>
    ${linked||configured?`<div class="source-foot">${icon('layers',15)}${linked===1?'1 item vinculado':linked+' itens vinculados'} ${configured?' · '+(model.session?'Acesso em memória':'Configuração local'):''}
      ${linked?'<a href="#inventario">Inventário '+icon('arrow',15)+'</a>':''}</div>`:''}
  </section>`;
}
function roadmapCards() {
  return roadmap.map(([name,glyph,category,summary,tint])=>{
    if(catalogFilter && catalogFilter!==category) return '';
    const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(!normalize([name,summary,category].join(' ')).includes(normalize(catalogQuery.trim()))) return '';
    return `<article class="panel future">
      <div><span class="symbol" style="--tint:${tint}">${icon(glyph,23)}</span>
      <div><h3>${name}</h3><span>${category}</span></div></div><p>${summary}</p>
    </article>`;
  }).join('') || '<p>Nenhuma integração prevista corresponde à busca.</p>';
}
function integrationPage() {
  const categories=[...new Set(roadmap.map(r=>r[2]))];
  return `<div class="sources">${sourceCard('proxmox')}${sourceCard('json')}</div>
    <div class="roadmap-bar"><div><h2>Planejadas <span>${roadmap.length}</span></h2>
    <p>Estas integrações ainda não estão disponíveis.</p></div>
    <div class="hub-filter"><label>${icon('search',17)}<input type="search" aria-label="Buscar planejadas" placeholder="Buscar integração" value="${esc(catalogQuery)}"></label>
    <select aria-label="Categoria"><option value="">Todas as categorias</option>${options(categories,catalogFilter)}</select></div>
    </div>
    <div class="roadmap-list">${roadmapCards()}</div>`;
}
function showStep(provider,step,body) {
  const steps=[provider==='json'?'Arquivo':'Conexão','Revisão','Resultado'];
  openDialog(providers[provider],`<div class="steps">${steps.map((s,i)=>
    `<span class="${i===step?'current':i<step?'done':''}"><b>${i<step?icon('check',14):i+1}</b>${s}</span>`).join('')}</div>${body}`);
  dialog.classList.add('hub-modal');
  dialog.scrollTop=0;
}
function hubActions(submit,back='Cancelar') {
  return `<p role="alert"></p><div class="actions">
    <button type="button" data-hub="${back==='Cancelar'?'cancel':'back'}">${back}</button>
    <button class="primary" type="submit">${submit}</button></div>`;
}
function startReview(provider) {
  review={provider};
  const pve=provider==='proxmox';
  const modes=[model.session?'<option value="session">Usar acesso em memória</option>':'',
    model.proxmox?'<option value="file">Usar configuração local</option>':'',
    '<option value="form">Informar acesso</option>'].join('');
  let body;
  if(demo) {
    body=`<div class="hub-hint">${icon('flask',20)}<div><b>Simulação com dados fictícios</b>
      <p>${pve?'Veja como o NEXUS encontra três hosts de um cluster simulado.':'Revise um host e dois serviços de um arquivo de exemplo.'} Nenhum equipamento será acessado.</p></div></div>
      ${pve?`<label>Cenário<select name="scenario"><option value="ok">Conexão bem-sucedida</option><option value="denied">Acesso recusado</option><option value="timeout">Sem resposta</option></select></label>`:''}`;
  } else if(pve) {
    body=`<div class="hub-hint">${icon('lock')}<div><b>HTTPS · Porta 8006 · TLS verificado</b>
      <p>Use uma conta dedicada com token de privilégios separados. Comece sem permissões extras. Para certificados privados, consulte o guia.</p></div></div>
      <label ${model.session||model.proxmox?'':'hidden'}>Origem do acesso<select name="mode">${modes}</select></label>
      <fieldset class="credentials">
        <label>Nome DNS do servidor<input name="host" autocomplete="off" placeholder="Nome presente no certificado" required maxlength="253"></label>
        <label>ID do token<input name="token_id" autocomplete="off" spellcheck="false" placeholder="usuário@domínio!nome" required maxlength="200"></label>
        <label>Segredo do token<input name="secret" type="password" autocomplete="new-password" required maxlength="512"></label>
        <label class="choice"><input name="remember" type="checkbox">Manter acesso na memória do servidor até desconectar ou encerrar o processo</label>
        <small>Desmarcado, o acesso é usado só nesta consulta. O formulário não salva credenciais em disco.</small>
      </fieldset>`;
  } else {
    body=`<p>Selecione um arquivo no formato NEXUS v1. O processamento ocorre no servidor local. Inclua apenas os campos do modelo.</p>
      <label class="drop">${icon('file',28)}Arquivo JSON<input type="file" name="file" accept=".json,application/json" required></label>
      <small>Até 250 itens e 255 KiB. Mantenha a origem e os IDs estáveis nas próximas versões.</small>
      <a download="modelo-nexus.json" href="/inventory.json">${icon('file')} Baixar exemplo fictício</a>`;
  }
  showStep(provider,0,`<form data-integration="discover" autocomplete="off">${body}${hubActions(pve?'Testar conexão':'Verificar arquivo')}</form>`);
  toggleMode();
}
function toggleMode() {
  const fields=dialog.querySelector('.credentials');
  if(fields) fields.disabled=fields.hidden=dialog.querySelector('[name=mode]').value!=='form';
}
function reviewStep() {
  const {provider,items}=review;
  const conflicts=items.some(i=>i.status==='conflict'||i.status==='older');
  const absent=items.some(i=>i.status==='missing');
  showStep(provider,1,`<form data-integration="apply">
    <div class="hub-hint ok">${icon('check',20)}<div><b>${provider==='proxmox'?'Conexão verificada':'Arquivo validado'}${demo?' · Simulação':''}</b>
      <p>${items.length===0?'Nenhum item disponível. Verifique as permissões de leitura.':'Escolha o que importar ou atualizar. Os grupos existentes serão mantidos.'}</p></div></div>
    ${review.origin?`<small>Origem declarada no arquivo · <b>${esc(review.origin)}</b></small>`:''}
    ${items.length?`<div class="review-heading"><label class="choice"><input type="checkbox" name="all">Selecionar todos</label><small id="selection" aria-live="polite"></small></div>
    <div class="review-list">${items.map((r,i)=>`<label class="candidate">
      <input type="checkbox" value="${i}" name="item" ${['conflict','older'].includes(r.status)?'disabled':''}>
      ${symbol(r)}
      <span class="entry"><strong>${esc(r.name)}</strong>
        <small>${r.kind}${r.parent?' · '+esc(r.parent):''} · ${reviewLabels[r.status]}</small>
        <time>${esc(r.stamp)}</time></span>${statusLabel(r.state)}
    </label>`).join('')}</div>`:''}
    ${conflicts?'<small>Conflitos de nome, tipo ou dependência e registros mais antigos ficam bloqueados.</small>':''}
    ${absent?'<small>Um nó ausente da resposta só muda para Não verificado se você o selecionar.</small>':''}
    ${items.length?`<small>${demo?'Apenas na demo. Recarregar descarta as alterações.':'Prévia válida por dez minutos. Uma nova consulta substitui a anterior.'}</small>`:''}
    ${hubActions('Aplicar seleção','Voltar')}
  </form>`);
  updateSelection();
}
function updateSelection(target) {
  const boxes=[...dialog.querySelectorAll('input[name=item]:enabled')];
  const all=dialog.querySelector('[name=all]');
  if(all && target===all) boxes.forEach(b=>b.checked=all.checked);
  if(target?.name==='item') {
    const row=review.items[target.value];
    for(const box of boxes) {
      const other=review.items[box.value];
      if(target.checked && other.key===row.parentKey && other.status==='new') box.checked=true;
      if(!target.checked && row.status==='new' && other.parentKey===row.key) box.checked=false;
    }
  }
  const count=boxes.filter(b=>b.checked).length;
  if(all) {
    all.disabled=!boxes.length;
    all.checked=count>0 && count===boxes.length;
    all.indeterminate=count>0 && count<boxes.length;
    dialog.querySelector('#selection').textContent=count+' de '+boxes.length+' selecionados';
  }
  dialog.querySelector('[type=submit]').disabled=!count;
}
function focusImportedHost(rail) {
  if(!importedHost) return;
  const index=hosts().findIndex(r=>r.name===importedHost);
  importedHost='';
  const branch=rail.querySelectorAll('.branch')[index];
  if(branch) {
    rail.scrollLeft=branch.offsetLeft-(rail.clientWidth-branch.offsetWidth)/2;
    branch.querySelector('.host').focus({preventScroll:true});
  }
}
function showResult() {
  const {provider,items,selected}=review;
  const added=selected.filter(i=>items[i].status==='new').length;
  const updated=selected.length-added;
  showStep(provider,2,`<div class="result"><span>${icon('check',30)}</span>
    <h3>${demo?'Simulação concluída':'Inventário atualizado'}</h3>
    <p>${added} ${added===1?'inclusão':'inclusões'} · ${updated} ${updated===1?'atualização':'atualizações'}</p>
    ${demo?'<small>Dados fictícios. Recarregar reinicia a demonstração.</small>':''}
    <div class="actions"><button data-act="close">Concluir</button><button class="primary" data-hub="map">Ver mapa ${icon('arrow')}</button></div>
  </div>`);
}
function simulatedDiscovery(provider,data) {
  if(data.scenario==='denied') throw Error('Simulação de acesso recusado. Confira as permissões de leitura ou escolha outro cenário.');
  if(data.scenario==='timeout') throw Error('Simulação sem resposta. Nenhuma evidência foi alterada.');
  const sample=model.samples[provider];
  return sample.map(r=>{
    const existing=rows.find(x=>x.name.toLowerCase()===r.name.toLowerCase());
    const status=!existing?'new':existing.demoKey===provider+'/'+r.key?'update':'conflict';
    const parent=sample.find(i=>i.key===r.parentKey)?.name||'';
    const blocked=parent&&rows.some(x=>x.name.toLowerCase()===parent.toLowerCase()&&x.demoKey!==provider+'/'+r.parentKey);
    return {...r,status:blocked?'conflict':status,parent};
  });
}
function applyDemo() {
  for(const index of review.selected) {
    const item=review.items[index];
    const existing=rows.find(r=>r.name===item.name);
    if(existing) {existing.state=item.state; existing.stamp=item.stamp;}
    else rows.push({...item,demoKey:review.provider+'/'+item.key,origin:review.origin,source:review.provider==='json'?'JSON':'Proxmox'});
  }
}
async function requestHub(data) {
  const response=await fetch('/integrations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const result=await response.json();
  if(!response.ok) throw Error(result.message);
  model.session=result.session;
  return result;
}
async function integrationSubmit(form,submit) {
  const current=review;
  const {provider}=current;
  const action=form.dataset.integration;
  const error=form.querySelector('[role=alert]');
  const label=submit.textContent;
  error.textContent='';
  submit.disabled=true;
  submit.textContent=action==='discover'?'Verificando…':'Aplicando…';
  try {
    if(action==='discover') {
      const data=Object.fromEntries(new FormData(form));
      if(demo) {
        current.items=simulatedDiscovery(provider,data);
        if(provider==='json') current.origin=model.sampleOrigin;
      }
      else {
        if(provider==='json') {
          if(data.file.size>255*1024) throw Error('O arquivo deve ter até 255 KiB.');
          try { data.payload=JSON.parse(await data.file.text()); }
          catch {throw Error('Não foi possível ler o JSON. Confira o formato do arquivo.');}
          delete data.file;
        } else data.remember=!!data.remember;
        if(!form.isConnected||!dialog.open) return;
        const result=await requestHub({action,provider,...data});
        Object.assign(current,result);
        if(view==='integracoes') render();
      }
      if(dialog.open && form.isConnected) reviewStep();
    } else {
      current.selected=new FormData(form).getAll('item').map(Number);
      if(demo) applyDemo();
      else {
        const result=await requestHub({action,ticket:current.ticket,selected:current.selected});
        rows.splice(0,rows.length,...result.rows);
      }
      render();
      if(dialog.open && form.isConnected) showResult();
    }
  } catch(err) {
    error.textContent=err instanceof TypeError?'O servidor local não respondeu.':err.message;
    submit.disabled=false;
    submit.textContent=label;
  }
}
async function integrationClick(button) {
  const action=button.dataset.hub;
  if(Object.hasOwn(providers,action)) return startReview(action);
  if(action==='map') {
    const first=review.items[review.selected[0]];
    importedHost=first.kind==='Host'?first.name:first.parent;
    location.hash='geral';
    return;
  }
  if(action==='back') return startReview(review.provider);
  if(action==='cancel') return dialog.close();
  if(action==='about') return openDialog('Como funciona',
    '<p>1. Escolha Proxmox para consultar os nós disponíveis ou envie um arquivo JSON de inventário.</p><p>2. Revise as evidências. Um ID já vinculado à mesma fonte atualiza o item existente. Um nome em uso por outra fonte fica bloqueado.</p><p>3. Aplique a seleção e abra o mapa. A atualização é manual. Nenhum comando é enviado aos dispositivos.</p>');
  if(action==='forget' && !demo) {
    try {await requestHub({action:'disconnect'});render();notify('Acesso removido da memória. Inventário preservado.');}
    catch {notify('Não foi possível desconectar.');}
  }
}
document.addEventListener('input',e=>{
  if(!e.target.closest('.hub-filter')) return;
  if(e.target.type==='search') catalogQuery=e.target.value;
  else catalogFilter=e.target.value;
  document.querySelector('.roadmap-list').innerHTML=roadmapCards();
});
document.addEventListener('change',e=>{
  if(e.target.name==='mode') toggleMode();
  if(e.target.closest('[data-integration=apply]')) updateSelection(e.target);
});
document.addEventListener('close',e=>{
  if(e.target===dialog && !dialog.open && dialog.classList.contains('hub-modal')) {
    dialog.replaceChildren();
    review=null;
  }
},true);
