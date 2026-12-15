const C="rafiq-v3",CORE=["./","index.html","manifest.json","icon-192.png","icon-512.png","quran.txt"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("rafiq-v")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const net=r=>fetch(r).then(x=>{if(x.ok||x.type==="opaque"){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url),font=/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname);
  const mine=u.origin===location.origin&&u.pathname.startsWith(new URL(self.registration.scope).pathname);
  if(!font&&!mine)return;
  const first=font||/\.(txt|png)$/.test(u.pathname);
  e.respondWith(first?caches.match(r).then(m=>m||net(r)):net(r).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))));
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():self.clients.openWindow("./")))});
self.addEventListener("periodicsync",e=>{if(e.tag==="rem")e.waitUntil(remCheck())});
async function remCheck(){
  const c=await caches.open("rafiq-cfg"),r=await c.match("cfg");if(!r)return;
  const cfg=await r.json(),now=new Date(),p=n=>String(n).padStart(2,"0"),today=now.getFullYear()+"-"+p(now.getMonth()+1)+"-"+p(now.getDate());
  for(const k in cfg.REMS){const m=cfg.rem[k];if(!m||!m.on)continue;
    const[H,M]=m.t.split(":").map(Number),d=now.getHours()*60+now.getMinutes()-(H*60+M),key=today+k;
    if(d>=0&&d<180&&!cfg.fired[key]){cfg.fired[key]=1;await self.registration.showNotification(cfg.REMS[k][0],{body:cfg.REMS[k][2],icon:"icon-192.png",badge:"icon-192.png",tag:k,data:{url:"./"}})}}
  await c.put("cfg",new Response(JSON.stringify(cfg)));
}
