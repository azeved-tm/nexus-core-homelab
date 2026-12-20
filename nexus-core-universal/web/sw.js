'use strict';
const base=self.registration.scope;
const prefix='nexus-core@'+base+'#';
const name=prefix+'3d79d8585a384ef7';
const files=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(file=>new URL(file,base).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(name).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';url.hash='';
  const key=url.href===base?files[0]:url.href;
  if(!files.includes(key))return;
  event.respondWith(caches.open(name).then(cache=>cache.match(key)).then(hit=>hit||fetch(event.request)));
});
