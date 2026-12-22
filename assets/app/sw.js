// La red va siempre primero, para tener la última versión; la copia guardada solo se usa sin cobertura. Los datos de Supabase nunca se guardan.
const COPIA="truskulus-1", LIB="https://cdn.jsdelivr.net/npm/@supabase/";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("truskulus-")&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request, propia=r.url.startsWith(self.registration.scope); if(r.method!=="GET"||!(propia||r.url.startsWith(LIB))) return;
  const pagina=r.mode==="navigate", clave=pagina?self.registration.scope:r;
  e.respondWith((pagina?fetch(r.url,{cache:"no-cache"}):fetch(r)).then(res=>{
    if(res.ok||res.type==="opaque"){const c=res.clone();e.waitUntil(caches.open(COPIA).then(k=>k.put(clave,c)))}
    return res;
  }).catch(async()=>await caches.match(clave)||Response.error()));
});

/* Avisos: se muestran aunque la app esté cerrada; al tocarlos se abre la pantalla que toca */
self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(_){}
  e.waitUntil(self.registration.showNotification(d.t||"Fantasy Truskulus",{body:d.b||"",icon:"icono-192.png",badge:"insignia-96.png",tag:d.g||"truskulus",lang:"es",data:{u:d.u||""}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close(); const url=self.registration.scope+(e.notification.data&&e.notification.data.u||"");
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(async cs=>{
    const c=cs.find(x=>x.url.startsWith(self.registration.scope)); if(!c) return self.clients.openWindow(url);
    await c.focus().catch(()=>{}); return c.navigate(url).catch(()=>self.clients.openWindow(url));
  }));
});
