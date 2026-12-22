/* 我家漫遊：離線版本（2026-10-27.22 使用者：「這有沒有離線模式？就是網頁整個存到手機裡面這樣」）
   第一次有網路打開時，把遊戲（index.html、3D 引擎 three.js、死亡騎士模型、圖示）存到手機瀏覽器的「網站資料」（Cache Storage：home-app-v1），之後沒網路也能打開。
   - 網頁本身（index.html）：先上網抓最新的（4 秒抓不到才用手機裡的），抓到就順便更新手機裡那份 → 有網路時一定是新版。
   - three.js（固定 0.170.0 版，不會變）：先用手機裡的，沒有才上網抓。
   - 其他自己網站的檔案（模型、圖示）：先用手機裡的，同時在背景上網更新。
   - 不管的：樂器音色 gm/（遊戲自己存在 home-gm-v1）、檢查新版本（網址有 ?_=，一定上網）、連線用的 PeerJS（離線本來就不能連線）。
   - 2026-12-06 加 RPG《星火領主傳》（rpg/index.html）：跟遊戲首頁一樣先上網抓（4 秒），抓不到才用手機裡的。它的樂器也共用 home-gm-v1。
   - 2026-12-17 加《騎腳踏車上學》（bike/index.html）：跟 RPG 一樣。地圖資料在網頁裡面；12-17.2 起真實房子另外一個檔 bike/dadu_bld.bin（1.3 MB）也存。12-18.5 起地面照國土利用調查圖（國土測繪中心）自己畫，那張圖也不大量存，離線時改用開放街圖的土地使用畫。
   - 2026-12-22 加《砲砲車大作戰》（pao/index.html）：跟 RPG 一樣。
   改了這個檔案（例如要多存新的檔案），瀏覽器會自己重裝；要整個重存就把 C 的 v1 改成 v2（舊的會刪掉）。 */
/* 2026-12-20 甩尾卡丁車音效 sfx/kt/（7 個 MP3、約 250 KB，使用者用 AI 生成的）也先存，沒開過卡丁車也能離線玩 */
const C='home-app-v1';
const T3='https://cdn.jsdelivr.net/npm/three@0.170.0/';
const CORE=['./','./rpg/index.html','./bike/index.html','./bike/dadu_bld.bin','./pao/index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./models/dk.glb',...['KT-MINI-a','KT-MINI-b','KT-NITRO','KT-JET','KT-DRIFT-a','KT-DSTART','KT-ENGINE'].map(n=>'./sfx/kt/'+n+'.mp3'),
  T3+'build/three.module.js',T3+'examples/jsm/objects/Sky.js',T3+'examples/jsm/controls/OrbitControls.js',T3+'examples/jsm/objects/Reflector.js',
  T3+'examples/jsm/utils/BufferGeometryUtils.js',T3+'examples/jsm/loaders/GLTFLoader.js',T3+'examples/jsm/loaders/DRACOLoader.js',
  T3+'examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js',T3+'examples/jsm/libs/draco/gltf/draco_decoder.wasm'];
const scope=()=>self.registration.scope,IV={ignoreVary:true};
const keyOf=u=>{const x=new URL(u,scope());if(x.origin===location.origin){x.search='';if(x.href===scope()+'index.html')return scope();if(x.href===scope()+'rpg/')return scope()+'rpg/index.html';if(x.href===scope()+'bike/')return scope()+'bike/index.html';if(x.href===scope()+'pao/')return scope()+'pao/index.html';}return x.href;};   /* 自己網站的檔案不管 ?v= 都存同一份；index.html＝首頁 */
const warm=()=>caches.open(C).then(c=>Promise.all(CORE.map(u=>fetch(new URL(u,scope()).href,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(keyOf(u),r);}).catch(()=>{}))));   /* 把要存的全部抓一次 */
self.addEventListener('install',e=>{e.waitUntil(warm().then(()=>self.skipWaiting()));});
self.addEventListener('message',e=>{if(e.data==='warm')e.waitUntil(warm());});   /* 遊戲發現沒存齊（例如按了「只清離線資料」）：再存一次 */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('home-app-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const put=(k,r)=>{if(r&&r.ok&&(r.type==='basic'||r.type==='cors'))caches.open(C).then(c=>c.put(k,r)).catch(()=>{});};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin){
    if(!u.href.startsWith(scope()))return;
    if(u.pathname.includes('/gm/')||u.searchParams.has('_'))return;   /* 音色、檢查新版本：不管 */
    const bare=u.href.split('?')[0],rpg=bare===scope()+'rpg/'||bare===scope()+'rpg/index.html',bike=bare===scope()+'bike/'||bare===scope()+'bike/index.html',pao=bare===scope()+'pao/'||bare===scope()+'pao/index.html',page=rpg||bike||pao||bare===scope()||bare===scope()+'index.html';   /* 2026-12-17 騎腳踏車上學（bike/index.html）也算網頁 */if(!page&&q.mode==='navigate')return;   /* 2026-12-06 RPG 網頁也算「網頁」 */   /* 只有遊戲首頁算「網頁」；打開資料夾裡別的頁面不管（不然會被存成遊戲） */
    if(page){e.respondWith((async()=>{const k=rpg?scope()+'rpg/index.html':bike?scope()+'bike/index.html':pao?scope()+'pao/index.html':scope();
      try{const r=await Promise.race([fetch(q),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),4000))]);if(r.ok){put(k,r.clone());return r;}const hit=await caches.match(k,IV);return hit||r;}
      catch(_){const hit=await caches.match(k,IV);if(hit)return hit;return new Response('<meta charset="utf-8"><h3 style="font-family:sans-serif">📴 沒有網路，手機裡也還沒存好離線版本：有網路的時候打開一次就會存好</h3>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});}})());return;}   /* 網頁：先上網（4 秒），沒有才用手機裡的 */
    const k=keyOf(q.url);e.respondWith(caches.match(k,IV).then(hit=>{const net=fetch(q).then(r=>{put(k,r.clone());return r;});if(hit){net.catch(()=>{});return hit;}return net;}));return;}   /* 模型、圖示：先用手機裡的，背景更新 */
  if(u.href.startsWith(T3)){e.respondWith(caches.match(u.href,IV).then(hit=>hit||fetch(q).then(r=>{put(u.href,r.clone());return r;})));}   /* three.js：版本固定，存了就一直用 */
});
