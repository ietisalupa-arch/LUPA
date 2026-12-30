/* LUPA · abre al instante desde la copia guardada en el celular.
   Cada vez que se abre, busca en la red la versión nueva: si llega en 1,5 s se usa;
   si tarda más, se abre la copia guardada y la nueva queda lista para la próxima vez. */
const C="lupa-pagina-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||r.mode!=="navigate")return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 const key=u.origin+u.pathname.replace(/index\.html$/,"");
 e.respondWith((async()=>{const c=await caches.open(C),guardada=await c.match(key);
  const red=fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(res=>{if(res&&res.ok&&res.type==="basic")return c.put(key,res.clone()).then(()=>res);return res});
  if(!guardada)return red;
  const tope=new Promise(ok=>setTimeout(()=>ok(null),1500));
  const ganó=await Promise.race([red.catch(()=>null),tope]);
  if(ganó&&ganó.ok)return ganó;
  e.waitUntil(red.catch(()=>{}));return guardada})())});
