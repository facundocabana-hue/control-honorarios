// Service worker: deja la app instalable y guarda una copia de la pantalla para que abra rápido.
// Los datos NO se guardan acá: siempre vienen de Supabase. Estrategia: red primero, caché como respaldo.
const CACHE='control-honorarios-v2.4.0';
const ARCHIVOS=['./','./index.html','./manifest.webmanifest','./icono-192.png','./icono-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || u.hostname.endsWith('supabase.co')) return;   // la base siempre en vivo
  e.respondWith(fetch(e.request).then(r=>{ if(r.ok && (u.origin===location.origin || u.hostname==='cdn.jsdelivr.net')){ const copia=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copia)); } return r; }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
