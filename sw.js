const V="trip-v1",TILES="trip-tiles-v1",DATA="trip-data-v1";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-180.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>![V,TILES,DATA].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const isTile=u=>/tile\.opentopomap\.org|tiles\.opensnowmap\.org/.test(u.hostname);
const isLib=u=>/gstatic\.com$|cdnjs\.cloudflare\.com$|fonts\.googleapis\.com$|fonts\.gstatic\.com$/.test(u.hostname)&&!/firestore|identitytoolkit|securetoken/.test(u.href);
const isData=u=>/api\.open-meteo\.com|skimap\.skiwelt\.at|dbf\.finalrewind\.org|api\.frankfurter\.dev/.test(u.hostname);
async function trimTiles(){const c=await caches.open(TILES),k=await c.keys();if(k.length>1500)for(const r of k.slice(0,k.length-1500))await c.delete(r)}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(r.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith(".html")){
   e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put("./index.html",cp));return res}).catch(()=>caches.match("./index.html")));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));return}
 if(isTile(u)){e.respondWith(caches.open(TILES).then(c=>c.match(r.url).then(m=>m||fetch(r).then(res=>{c.put(r.url,res.clone());trimTiles();return res}))));return}
 if(isLib(u)){e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}).catch(()=>m);return m||f})));return}
 if(isData(u)){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(DATA).then(c=>c.put(r.url,cp))}return res}).catch(()=>caches.open(DATA).then(c=>c.match(r.url)).then(m=>m||Response.error())));return}
});
