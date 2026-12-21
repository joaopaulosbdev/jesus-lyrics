const version='jesus-remote-1'
const shell=['/','/app.js','/app.css','/manifest.webmanifest','/192x192.png','/512x512.png']
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(version).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jesus-remote-')&&k!==version)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(url.origin!==location.origin||!shell.includes(url.pathname)) return
  e.respondWith(fetch(e.request).catch(()=>caches.match(url.pathname)))
})
