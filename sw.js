// works without internet: the app opens from the phone, and its outside libraries are kept too
const C='sajilha-v40';
const F=['./','index.html','texts.js?v=30','shop.js?v=1','scan.js?v=1','wordmark-light.png','wordmark-dark.png','manifest.webmanifest','favicon.png','logo.png','logo-mark.png','icon-192.png','icon-512.png'];
const X=['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;700&family=Aref+Ruqaa:wght@700&display=swap'];
const KEEP=/^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(async c=>{await c.addAll(F);await Promise.all(X.map(u=>fetch(u,{mode:'cors'}).then(r=>r.ok&&c.put(u,r)).catch(()=>0)))}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const put=(req,r)=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 // outside libraries and fonts: from the phone first
 if(KEEP.test(q.url)){e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>put(q,r))));return}
 if(u.origin!==location.origin)return;
 // the page itself: try the network for 3 s (to get updates), otherwise open from the phone
 if(q.mode==='navigate'){e.respondWith(new Promise(ok=>{let done=false;const fb=()=>caches.match(q,{ignoreSearch:true}).then(h=>h||(/\/(index\.html)?$/.test(u.pathname)?caches.match('index.html'):null)).then(h=>{if(!done&&h){done=true;ok(h)}});
  const t=setTimeout(fb,3000);fetch(q).then(r=>{clearTimeout(t);put(q,r);if(!done){done=true;ok(r)}}).catch(()=>{clearTimeout(t);fb().then(()=>{if(!done){done=true;ok(new Response('offline',{status:503}))}})})}));return}
 // other files: from the phone at once, refreshed in the background
 e.respondWith(caches.match(q).then(h=>{const n=fetch(q).then(r=>put(q,r)).catch(()=>h);return h||n}))});
