'use strict';
const {createHash}=require('node:crypto');
const alias=(type,key)=>createHash('sha256').update(type+':'+key).digest('hex').slice(0,12);
function normalize(body,origin,stamp){
  if(!Array.isArray(body?.data))throw Error('invalid');
  const nodes=body.data.filter(x=>x.type==='node'&&typeof x.node==='string'&&x.node);
  if(!nodes.length)throw Error('empty');
  const hosts=new Map();
  const items=nodes.map(n=>{
    const id=alias('host',n.node);
    hosts.set(n.node,id);
    const vols=body.data.filter(d=>d.type==='storage'&&d.node===n.node&&typeof d.storage==='string');
    const storage=vols.filter(d=>d.disk!=null&&d.maxdisk>0).map(d=>({
      name:'Volume '+alias('volume',d.storage),used_bytes:d.disk,total_bytes:d.maxdisk,stamp
    }));
    return {id,name:'Host '+id,kind:'Host',team:'Nós',source:'Proxmox VE',basis:'runtime',stamp,
      state:n.status==='online'?'Online':n.status==='offline'?'Indisponível confirmado':'Não verificado',
      ...(storage.length?{storage}:{})};
  });
  for(const g of body.data){
    if(!['qemu','lxc'].includes(g.type)||g.template)continue;
    if(!Number.isSafeInteger(g.vmid)||g.vmid<1)throw Error('invalid');
    const id=alias(g.type,g.vmid),parent=hosts.get(g.node);
    items.push({id,name:(g.type==='lxc'?'CT ':'VM ')+id,kind:'Serviço',team:'Cargas virtuais',
      source:'Proxmox VE',basis:'runtime',stamp,state:'Não verificado',
      runtime:['running','stopped'].includes(g.status)?g.status:'unknown',
      ...(parent?{parent_id:parent,link:{basis:'observed',source:'Atribuição da API',stamp}}:{})});
  }
  return {version:2,origin,captured_at:stamp,items};
}
module.exports={normalize};
