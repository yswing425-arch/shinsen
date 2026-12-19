const scope=self.registration.scope
const prefix='jinroku-'+scope, cache=prefix+'0.4.4'
const entry=new URL('index.html',scope).href
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(cache)
 const html=await fetch(entry,{cache:'reload'})
 if(!html.ok||!(await html.clone().text()).includes('陣録 v0.4.4'))throw Error('公開ファイルの反映待ち')
 await c.put(entry,html)
 await Promise.all(['192.png','512.png','manifest.webmanifest'].map(path=>c.add(new URL(path,scope).href).catch(()=>{})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await clients.claim()
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cache&&/^\d+\.\d+\.\d+$/.test(k.slice(prefix.length)))await caches.delete(k)
})())
self.onfetch=e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(scope))return
 const u=new URL(r.url);u.search='';u.hash=''
 const isHome=u.href===scope||u.href===entry
 e.respondWith((async()=>{
 try{
 const c=await caches.open(cache)
 const hit=await c.match(isHome?entry:r,{ignoreSearch:true,ignoreVary:true})
 if(hit)return hit
 }catch{}
 return fetch(r)
 })())
}
