/* Versioned same-origin offline shell. No API responses are cached.
   /viewer/ assets (3D model bundles, GLB/webp files) are cached separately,
   on demand as each exercise/anatomy view is actually opened, rather than
   bundled into the install step — the full viewer asset library is tens of
   megabytes and most of it is never opened by a given user. */
const CACHE='sculpt-bodybuilding-release-v4-20261204-02';
const VIEWER_CACHE='sculpt-viewer-assets-v1';
const ASSETS=['./','./index.html','./legacy.html','./hybrid/style.css?v=20261204-2','./hybrid/program.js?v=20261204-2','./hybrid/refined.css?v=20261204-2','./hybrid/main.js?v=20261204-2','./hybrid/food-parser.js?v=20261204-2','./hybrid/exercise-visuals.js?v=20261204-2','./hybrid/muscle-visuals.js?v=20261204-2','./hybrid/logo.svg?v=20261204-2','./hybrid/logo.svg','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-512-maskable.png','./apple-touch-icon.png','./core.js','./nutrition-core.js','./nutrition.js','./nutrition.css','./app.js','./program-data.js','./storage.js','./upgrade.js','./theme.css','./program-source.md'];
self.addEventListener('install',e=>e.waitUntil((async()=>{let c=await caches.open(CACHE);await c.addAll(ASSETS.map(a=>new Request(a,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('sculpt-')&&k!==CACHE&&k!==VIEWER_CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/'))return;
  if(u.pathname.includes('/viewer/')){
    // Cache-on-first-view, then stale-while-revalidate: instant offline replay of any
    // exercise/anatomy view the user has already opened, without pre-downloading the rest.
    e.respondWith((async()=>{
      const c=await caches.open(VIEWER_CACHE);
      const hit=await c.match(e.request);
      if(hit){e.waitUntil(fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r)}).catch(()=>{}));return hit}
      try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}
      catch{return Response.error()}
    })());
    return;
  }
  let known=ASSETS.some(a=>new URL(a,self.registration.scope).href===u.href);
  if(!known&&e.request.mode!=='navigate')return;
  e.respondWith((async()=>{
    let c=await caches.open(CACHE);
    if(e.request.mode==='navigate'){
      let path=u.pathname.endsWith('/legacy.html')?'./legacy.html':'./index.html';
      try{let r=await fetch(e.request,{cache:'no-store'});if(r.ok)return r}catch{}
      return (await c.match(path))||Response.error()
    }
    let hit=await c.match(e.request);return hit||fetch(e.request)
  })());
});
