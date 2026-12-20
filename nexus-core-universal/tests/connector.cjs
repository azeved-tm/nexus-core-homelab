const assert=require('node:assert/strict'),test=require('node:test');
const {Readable}=require('node:stream');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {target,request,options,validate,publish}=require('../integrar.cjs');
const {normalize}=require('../connectors/proxmox.cjs');
const fake=()=>structuredClone(require('../mobile/evidence.json'));
function scratch(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nexus-check-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;
}
test('a única consulta é GET com TLS estrito, sem credenciais na URL',async()=>{
 const url=target('https://gestao.invalid:8006');
 assert.equal(url.pathname,'/api2/json/cluster/resources');
 assert.equal(target('https://fonte.invalid/nexus-feed.json').pathname,'/nexus-feed.json');
 for(const url of ['http://fonte.invalid','https://x:senha@x.invalid','https://x.invalid/a','https://x.invalid/?t=x','https://x.invalid/#x','https://x.invalid/../','https://x.invalid:0/'])assert.throws(()=>target(url));
 const data=await request({url},(u,opts,reply)=>{
    assert.equal(u,url);assert.equal(opts.rejectUnauthorized,true);assert.equal(opts.minVersion,'TLSv1.2');
    assert.equal(opts.headers['Cache-Control'],'no-store');
    return makeRequest(reply,200,JSON.stringify(fake()));
 });
 assert.deepEqual(data,fake());
});
function makeRequest(reply,status,body='{}',mime='application/json',code){
 const req=new (require('node:events').EventEmitter)();
 req.destroy=()=>req.emit('close');
 setImmediate(()=>{
   if(code){req.emit('error',{code});req.destroy();return}
   const r=Readable.from([Buffer.from(body)]);
   r.statusCode=status;r.headers={'content-type':mime};
   r.on('close',()=>req.destroy());reply(r);
 });
 return req;
}
test('diagnóstico separado de TLS, recusa, rota, redirecionamento e interrupção',async()=>{
 for(const [status,label,code] of [[401,'denied'],[403,'denied'],[404,'route'],[302,'redirect'],[503,'network'],[0,'tls','CERT_HAS_EXPIRED'],[0,'network','ECONNRESET']]){
   await assert.rejects(request({},(a,b,f)=>makeRequest(f,status,'{}','application/json',code)),new RegExp(label));
 }
 for(const [body,mime] of [['{','application/json'],['{}','text/html'],['a'.repeat(256*1024),'application/json']])
   await assert.rejects(request({},(a,b,f)=>makeRequest(f,200,body,mime)),/invalid/);
});
test('descoberta por API usa apenas recursos visíveis, sem inferir serviço ou vínculo',()=>{
 const data=normalize(require('./cluster.json'),'Oficina',fake().captured_at);
 validate(data,'Oficina');
 assert.equal(data.items.length,5);
 assert.equal(data.items.filter(r=>r.parent_id).length,2);
 assert.equal(data.items[2].runtime,'running');assert.equal(data.items[2].state,'Não verificado');
 assert.equal(data.items[0].storage.length,1);assert.equal(data.items[4].parent_id,undefined);
 assert.ok(!JSON.stringify(data).includes('fio-de-luz'));
 assert.throws(()=>normalize({data:[]},'Oficina',fake().captured_at),/empty/);
});
test('segredo privado, nenhum desvio de TLS por configuração',t=>{
 const dir=scratch(t),tokenFile=path.join(dir,'credencial-temporaria');
 fs.writeFileSync(tokenFile,require('node:crypto').randomUUID(),{mode:0o600});
 const c={url:'https://origem.invalid/nexus-feed.json',origin:'Local',tokenFile};
 assert.equal(options(c).interval,15);assert.throws(()=>options({...c,interval:0}));
 assert.throws(()=>options({...c,rejectUnauthorized:false}));
 fs.chmodSync(tokenFile,0o644);assert.throws(()=>options(c));
});
test('escrita privada atômica e retomada sem substituir uma coleta mais nova',t=>{
 const dir=scratch(t),doc=fake(),file=path.join(dir,'nexus-feed.json');
 assert.equal(publish(dir,doc),true);assert.equal(publish(dir,doc),false);
 assert.equal(fs.statSync(file).mode&0o777,0o600);
 const old=fs.readFileSync(file);
 assert.throws(()=>publish(dir,{...doc,origin:'Outra'}));
 assert.throws(()=>publish(dir,{...doc,captured_at:'2026-04-12T10:19:59Z'}));
 assert.deepEqual(fs.readFileSync(file),old);
});
test('espera a virada de segundo sem alterar evidências, recusa desvio maior e relógio parado',async()=>{
 const {waitForCapture}=require('../integrar.cjs');
 const doc=fake(),before=JSON.stringify(doc),at=Date.parse(doc.captured_at);
 let local=at-125,waited=0;
 const read=()=>local;
 const delay=async ms=>{waited+=ms;local+=ms};
 assert.equal(await waitForCapture(doc,read,delay),doc);assert.equal(waited,127);
 assert.equal(JSON.stringify(doc),before);
 await waitForCapture(doc,read,delay);assert.equal(waited,127);
 local=at-3001;await assert.rejects(waitForCapture(doc,read,delay),/clock/);
 local=at-1;await assert.rejects(waitForCapture(doc,read,async()=>{}),/clock/);
 assert.equal(JSON.stringify(doc),before);
});
