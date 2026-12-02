const V="studio-pro-v1.5.1";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  // Static lazy tool packs & icons: Cache-First (0ms instant repeat load!)
  if(/pack-[\w-]+\.js|icon-\d+/.test(u.pathname)){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{
      if(r&&r.ok){const cl=r.clone();caches.open(V).then(c=>c.put(e.request,cl))}
      return r;
    })));
    return;
  }
  // index.html & manifest: Stale-While-Revalidate (instant open + silent background update!)
  e.respondWith(caches.match(e.request).then(m=>{
    const net=fetch(e.request).then(r=>{
      if(r&&r.ok){const cl=r.clone();caches.open(V).then(c=>c.put(e.request,cl))}
      return r;
    }).catch(()=>m||caches.match("index.html"));
    return m||net;
  }));
});
