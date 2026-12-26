/* Examy Studio TEST page service worker (version 58 loader fix).
   Deliberately benign: the test loader unregisters service workers and
   clears caches, and this worker must never serve a stale loader or
   intercept the app58 parts. It caches nothing.
   Never touches localStorage: user exams/bank live there. */
self.addEventListener('install',e=>{
  e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',e=>{
  /* Clear every cache left by older test versions (37/47/48/58). */
  e.waitUntil(caches.keys()
    .then(keys=>Promise.allSettled(keys.map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  /* Never intercept: app58-*.txt parts, the loader/navigation, or anything
     else on this test page. Returning without respondWith lets the
     browser fetch straight from the network (loader uses cache:no-store
     plus a unique query parameter). */
  return;
});

/* Web Push: kept so the app's notification code keeps working if a
   VAPID sending server is ever connected. No private key lives here. */
self.addEventListener('push',e=>{
  let data={};
  try{data=e.data?e.data.json():{};}catch(_){data={body:e.data?e.data.text():''};}
  const title=data.title||'Examy Studio';
  const options={
    body:data.body||'يوجد جديد في Examy Studio',
    icon:'icons/icon-192.png',
    badge:'icons/icon-192.png',
    dir:'rtl',lang:'ar',
    tag:data.tag||'examy-update',
    data:{url:data.url||'./'}
  };
  e.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const target=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c)return c.focus();}
    return clients.openWindow(target);
  }));
});
