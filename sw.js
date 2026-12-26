const prefix="hdasi-v", version="hdasi-vrelease-c5de5b3e6abe14a8a3cd";
const shell=["./","./index.html","./manifest.webmanifest","./icon.svg"];
const integrity={"icon.svg":"sha256-oD55gQ+a+v0BusRc1MZeaynmAJjc+R5a3Et+lGhCgAE=","index.html":"sha256-s9fafGLihR+H3EMjnk0no22ug3X17/WdLi6nDeT5Yhc=","manifest.webmanifest":"sha256-vQmmIgOjAJBUsWIkkZatijuXdFGvmx0VqMjK0IvPTdo="};
// Only this application's declared shell may enter its own cache.
const root = new URL('./', self.location.href);
const allowed = new Set(shell.filter(p=>p!=="./").map(p => new URL(p,root).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll([...allowed].map(url=>new Request(url,{cache:'reload',redirect:'error',integrity:integrity[new URL(url).pathname.split('/').pop()]})))));
});
self.addEventListener('message',event=>{if(event.data==='skip')event.waitUntil(self.skipWaiting())});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==version).map(n=>caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  url.search='';url.hash='';
  if(url.href===root.href)url.href=new URL('index.html',root).href;
  if(!allowed.has(url.href))return;
  const index=new URL('index.html',root).href;
  const nav=req.mode==='navigate'&&(url.href===root.href||url.href===index);
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    // Serve HTML and its dependencies from one installed revision.
    if(nav)return (await cache.match(index))||fetch(req);
    return (await cache.match(url.href))||fetch(req);
  })());
});
