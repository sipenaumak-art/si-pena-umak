// Network-first for same-scope application files; never cache authenticated data.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;if(e.request.mode==='navigate'||/\.(html|js|webmanifest)$/.test(u.pathname)){e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>new Response('SI PENA UMAK memerlukan koneksi internet.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})));}});
