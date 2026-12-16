const C='seyyah-plan-v1',FOTO='https://foto.roadislife.com',SINIR=600;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('seyyah-plan-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function kirp(){const c=await caches.open(C),k=await c.keys();for(let i=0;i<k.length-SINIR;i++)await c.delete(k[i]);}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(q.mode==='navigate'&&/\/planla\/$/.test(u.pathname)){e.respondWith(fetch(q).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(u.pathname,k));return r}).catch(()=>caches.match(u.pathname).then(r=>r||Response.error())));return;}
 if(u.origin===FOTO||u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com')||(u.origin===location.origin&&u.pathname.includes('/varlik/'))){
  e.respondWith(caches.match(q).then(h=>{const ag=fetch(q).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(q,k)).then(kirp)}return r}).catch(()=>h);return h||ag}));}
});