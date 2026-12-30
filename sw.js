/* LUPA · abre al instante desde la copia guardada en el celular.
   Cada vez que se abre, busca en la red la versión nueva: si llega en 1,5 s se usa;
   si tarda más, se abre la copia guardada y, cuando la nueva termina de bajar, se avisa a la página
   (la página se actualiza sola si todavía no la has usado, o muestra «Actualizar»). */
const C="lupa-pagina-v2";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil((async()=>{try{const u=self.registration.scope,res=await fetch(u,{cache:"no-cache"});res.ok&&await (await caches.open(C)).put(new URL(u).origin+new URL(u).pathname,res)}catch{}})())});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())k!==C&&await caches.delete(k);await self.clients.claim()})()));
const marca=r=>r&&(r.headers.get("etag")||r.headers.get("last-modified")||r.headers.get("content-length"))||"";
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||r.mode!=="navigate")return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 const key=u.origin+u.pathname.replace(/index\.html$/,"");
 e.respondWith((async()=>{const c=await caches.open(C),guardada=await c.match(key);let usada=null;
  const red=fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(async res=>{if(res&&res.ok&&res.type==="basic"){await c.put(key,res.clone());
    if(usada==="guardada"&&marca(res)!==marca(guardada)){for(const cl of await self.clients.matchAll({type:"window"}))cl.postMessage({lupa:"nueva"})}}return res});
  if(!guardada)return red;
  const tope=new Promise(ok=>setTimeout(()=>ok(null),1500));
  const ganó=await Promise.race([red.catch(()=>null),tope]);
  if(ganó&&ganó.ok){usada="red";return ganó}
  usada="guardada";e.waitUntil(red.catch(()=>{}));return guardada})())});
