// 只缓存本站的应用和识别模型，不接触用户的媒体与项目。
const key='adframe-955e709cc402',root=new URL('./',location.href).href;
const paths=[root,root+'index.html',root+'vision.js'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const store=await caches.open(key);
  const result=await fetch(new Request(root,{cache:'no-cache'}));
  if(!result.ok)throw Error('加载离线界面失败');
  await store.put(root,result);
  const model=await fetch(root+'vision.js');
  if(model.ok)await store.put(root+'vision.js',model);
  await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith('adframe-')&&k!==key)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const url=e.request.url.split('?')[0];
 if(e.request.method!=='GET'||!paths.includes(url))return;
 e.respondWith((async()=>{
  const saved=await (await caches.open(key)).match(url===paths[1]?root:url);
  return saved||fetch(e.request)
 })())
});
