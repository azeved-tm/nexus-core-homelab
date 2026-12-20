#!/usr/bin/env node
// NEXUS CORE Homelab · Mantenedor editorial: Douglas Lima de Azevedo (@azeved-tm)
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {randomUUID}=require('node:crypto');
const {Writable}=require('node:stream');
const https=require('node:https');
const {createInterface}=require('node:readline/promises');
const {snapshot,byteLimit,waitForCapture}=require('./mobile/inventory.js');
const {normalize}=require('./connectors/proxmox.cjs');
const messages={
  tls:'TLS recusado. Confira nome, validade e cadeia. Use uma CA autorizada. A verificação é obrigatória.',
  denied:'401/403. Confira o token e os privilégios de leitura. Sessão interrompida.',
  route:'404. A origem respondeu, mas falta a rota de leitura. Confira o caminho no servidor autorizado.',
  redirect:'Redirecionamento bloqueado. Informe diretamente a origem autorizada.',
  network:'Fonte inacessível. Confira rede, porta e DNS. Nenhum estado foi inferido.',
  clock:'Hora da fonte adiantada além da espera máxima de 3 s. Sincronize os relógios antes de retomar. Nenhum horário foi alterado.',
  invalid:'Resposta inválida. Confira JSON, horários, vínculos e limite de 250 itens ou 255 KiB.',
  stale:'Coleta atrasada ou divergente. Confira relógios e origem. Cópia anterior preservada.',
  empty:'Nenhum nó visível. Confira o escopo de leitura e a API de gestão.',
  config:'Revise a origem HTTPS, o intervalo, o segredo local e as permissões do diretório privado.',
  target:'Destino ocupado por outra origem ou arquivo inválido. Use uma pasta privada separada.',
  storage:'Não foi possível gravar. Confira espaço e permissões locais.'
};
const fail=key=>{throw Error(key)};
const now=()=>new Date().toISOString().slice(0,19)+'Z';
function target(url){
  if(typeof url!=='string'||!/^https:\/\/[^/?#@\s\\]+(?:\/(?:nexus-feed\.json|api2\/json\/cluster\/resources)?)?$/.test(url))fail('config');
  let u;try{u=new URL(url)}catch{fail('config')}
  if(u.port==='0')fail('config');
  if(u.pathname==='/')u.pathname='/api2/json/cluster/resources';
  return u;
}
function directory(file){
  const info=fs.lstatSync(file);
  if(!info.isDirectory()||info.uid!==process.getuid()||(info.mode&0o077)!==0)fail('config');
}
function privateFile(file){
  const info=fs.lstatSync(file);
  if(!info.isFile()||info.uid!==process.getuid()||(info.mode&0o077)!==0||info.size>byteLimit)fail('config');
  return fs.readFileSync(file,'utf8').trim();
}
function options(c){
  if(!c||Object.keys(c).some(k=>!['url','origin','interval','tokenFile','caFile','directory'].includes(k)))fail('config');
  const url=target(c.url),pve=url.pathname!=='/nexus-feed.json',interval=c.interval??15;
  if(![5,15,30,60].includes(interval)||typeof c.origin!=='string'||!c.origin.trim()||c.origin.length>80)fail('config');
  const ca=c.caFile?fs.readFileSync(c.caFile):undefined;
  const token=privateFile(c.tokenFile);
  if(!(pve?/^[^\s=!]+@[^\s=!]+![^\s=!]+=[\x21-\x7e]+$/:/^[\w.~+/-]+=*$/).test(token)||token.length>2048)fail('config');
  return {url,pve,interval,origin:c.origin.trim(),ca,authorization:(pve?'PVEAPIToken=':'Bearer ')+token};
}
function request(opts,get=https.get){
  return new Promise((resolve,reject)=>{
    const error=k=>reject(Error(k));
    let end;
    const req=get(opts.url,{rejectUnauthorized:true,minVersion:'TLSv1.2',ca:opts.ca,agent:false,
       headers:{Accept:'application/json','Cache-Control':'no-store',Authorization:opts.authorization}},
    r=>{
      const s=r.statusCode;
      if(s!==200){
        r.destroy();return error(s===401||s===403?'denied':s===404?'route':s>=300&&s<400?'redirect':'network');
      }
      if(!/^application\/json(?:\s*;|$)/i.test(r.headers['content-type']||'')){r.destroy();return error('invalid')}
      const buf=[];let len=0;
      r.on('data',data=>{
        len+=data.length;
        if(len>(opts.pve?1024*1024:byteLimit)){error('invalid');r.destroy()}else buf.push(data);
      });
      r.on('error',()=>error('network'));
      r.on('end',()=>{try{resolve(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(buf))))}
        catch{error('invalid')}});
    });
    end=setTimeout(()=>{error('network');req.destroy()},10000);
    req.once('close',()=>clearTimeout(end));
    req.once('error',e=>error(/CERT|TLS|SSL|VERIFY|ISSUER|SELF_SIGNED/.test(e.code||'')?'tls':'network'));
  });
}
function validate(doc,origin){
  try{
    if(doc?.version!==2||doc.origin!==origin||Buffer.byteLength(JSON.stringify(doc))>byteLimit)fail('invalid');
    snapshot(doc,[]);
    return doc;
  }catch{fail('invalid')}
}
function publish(folder,doc){
  directory(folder);
  const target=path.join(folder,'nexus-feed.json');
  if(fs.existsSync(target)){
    let prev;
    try{prev=validate(JSON.parse(privateFile(target)),doc.origin)}catch{fail('target')}
    if(prev.captured_at>doc.captured_at||prev.captured_at===doc.captured_at&&JSON.stringify(doc)!==JSON.stringify(prev))fail('stale');
    const index=new Map(prev.items.map(r=>[r.id,r]));
    for(const item of doc.items){
      const old=index.get(item.id);
      if(!old)continue;
      if(old.stamp>item.stamp||old.link?.stamp>item.link?.stamp||
        old.stamp===item.stamp&&old.state!==item.state)fail('stale');
    }
    if(prev.captured_at===doc.captured_at)return false;
  }
  const tmp=path.join(folder,'.'+randomUUID()+'.tmp');
  try{
    fs.writeFileSync(tmp,JSON.stringify(doc),{mode:0o600,flag:'wx'});
    fs.renameSync(tmp,target);
  }catch{try{fs.unlinkSync(tmp)}catch{}fail('storage')}
  return true;
}
async function wizard(){
  if(!process.stdin.isTTY||!process.getuid)fail('config');
  const rl=createInterface({input:process.stdin,output:process.stdout});
  let url,origin,interval,caFile;
  try{
    url=(await rl.question('Origem HTTPS autorizada do Proxmox ou URL terminada em /nexus-feed.json > ')).trim();
    target(url);
    origin=(await rl.question('Alias estável da origem (para v2, copie origin) > ')).trim();
    interval=Number(await rl.question('Intervalo em segundos [5 / 15 / 30 / 60, padrão 15] > ')||15);
    caFile=(await rl.question('Caminho do certificado CA em PEM (Enter para confiança padrão) > ')).trim();
  }finally{rl.close()}
  const folder=path.join(os.homedir(),'.nexus-privado');
  fs.mkdirSync(folder,{mode:0o700,recursive:true});directory(folder);
  const file=path.join(folder,'config.json'),tokenFile=path.join(folder,'leitura');
  if(fs.existsSync(file)||fs.existsSync(tokenFile))fail('config');
  console.log('O segredo de leitura ficará em arquivo local restrito. Confira a origem antes de continuar.');
  const muted=new Writable({write(c,e,cb){cb()}});
  const hidden=createInterface({input:process.stdin,output:muted,terminal:true,historySize:0});
  let key;
  try{
    if(!process.stdin.isRaw)fail('config');
    const pending=hidden.question('');
    process.stdout.write(target(url).pathname==='/nexus-feed.json'?'Token de leitura da ponte > ':'Identificação e segredo no formato usuário@realm!token=segredo > ');
    key=await pending;
  }finally{hidden.close();console.log()}
  const config={url,origin,interval,caFile,tokenFile,directory:folder};
  fs.writeFileSync(tokenFile,key.trim(),{flag:'wx',mode:0o600});
  fs.writeFileSync(file,JSON.stringify(config,null,2),{flag:'wx',mode:0o600});
  return config;
}
async function main(args){
  if(!process.getuid)fail('config');
  process.umask(0o077);
  const demo=args.includes('--demo'),once=args.includes('--uma');
  const other=args.filter(x=>!['--demo','--uma'].includes(x));
  if(other.length&&!(other.length===2&&other[0]==='--config'&&!demo))fail('config');
  const file=other[1]||path.join(os.homedir(),'.nexus-privado','config.json');
  if(other[1]&&!fs.existsSync(file))fail('config');
  const config=demo?null:fs.existsSync(file)?JSON.parse(privateFile(file)):await wizard();
  const settings=demo?{interval:5,origin:'Laboratório de papel',pve:true}:options(config);
  const folder=demo?path.resolve('.nexus-ficticio'):config.directory;
  if(demo)fs.mkdirSync(folder,{recursive:true,mode:0o700});
  directory(folder);
  console.log((demo?'DEMO FICTÍCIA':settings.pve?'Proxmox VE':'NEXUS v2')+' · leitura a cada '+settings.interval+' s · Ctrl+C encerra');
  let pass=0;
  do{
    try{
      const data=demo?JSON.parse(fs.readFileSync(path.join(__dirname,'tests/cluster.json'))):await request(settings);
      if(demo&&pass++%2)data.data[0].status='offline';
      const doc=validate(settings.pve?normalize(data,settings.origin,now()):await waitForCapture(data),settings.origin);
      const updated=publish(folder,doc);
      const hosts=doc.items.filter(i=>i.kind==='Host').length;
      const n=doc.items.filter(i=>i.parent_id).length;
      const alerts=doc.items.reduce((v,i)=>v+(i.alerts?.length||0),0);
      const vols=doc.items.reduce((v,i)=>v+(i.storage?.length||0),0);
      const age=Math.floor((Date.now()-Date.parse(doc.captured_at))/1000);
      const itemWord=doc.items.length-hosts===1?' serviço/carga':' serviços/cargas';
      const volumeWord=vols===1?' volume':' volumes';
      console.log(doc.captured_at+' · '+(updated?'Gravado':'Sem alteração')+' · '+hosts+' hosts · '+(doc.items.length-hosts)+itemWord+' · '+n+' vínculos · '+vols+volumeWord+' · '+alerts+' alertas recebidos · idade '+age+' s'+(age>=4*settings.interval?' · EXPIRADA':''));
      if(settings.pve)console.log('Execução de VM/CT não comprova saúde. A API consultada não inclui alertas externos.');
    }catch(e){
      if(once||!['network','stale'].includes(e.message))throw e;
      console.error(messages[e.message]+' Nova tentativa após o intervalo.');
    }
    if(!once)await new Promise(r=>setTimeout(r,settings.interval*1000));
  }while(!once);
}
module.exports={waitForCapture,options,target,request,validate,publish,messages};
if(require.main===module)main(process.argv.slice(2)).catch(e=>{
  console.error(Object.hasOwn(messages,e.message)?messages[e.message]:messages.config);
  process.exitCode=1;
});
