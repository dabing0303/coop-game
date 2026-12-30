/* 語言和字體大小：每個人自己設自己的。外殼和每款遊戲都會載入這個檔案。
   遊戲裡和連線傳的文字一律是中文，顯示的那一刻才翻譯，所以朋友之間可以各用各的語言。
   英文在 i18n/en.json；變動的部分是 {}，英文語序不同時用 {0} {1} 指定。node i18n/extract.mjs --missing 列出還沒翻的 */
const UI18=(()=>{
  const CJK=/[\u3400-\u9fff]/,SIZES=[[.9,'小'],[1,'標準'],[1.15,'大'],[1.3,'特大']],nm=s=>s.replace(/\s+/g,' ').trim();
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  let up=null;try{up=parent!==window&&parent.UI18||null}catch(e){}
  let EN="@@EN@@";if(typeof EN==='string')EN=up?up.EN:{};
  let lang=up?up.lang():get('mini-lang')==='en'?'en':'zh',fs=up?up.size():SIZES.some(q=>q[0]===+get('mini-fs'))?+get('mini-fs'):1;
  /* ---------- 翻譯 ---------- */
  const miss=new Set();let pats=null,cache=new Map();
  const compile=()=>{pats=Object.entries(EN).filter(([k])=>/\{\w*\}/.test(k)).map(([k,v])=>{const L=k.split(/\{\w*\}/);return{v,lit:L.reduce((a,b)=>b.length>a.length?b:a).trim(),n:L.join('').length,re:new RegExp('^'+L.map(q=>q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('(.*?)')+'$')}}).sort((a,b)=>b.n-a.n)};
  const fill=(v,a)=>{let i=0;const r=v.replace(/\{(\d*)\}/g,(m,k)=>a[k===''?i++:+k]??'');return v[0]==='{'?r.replace(/^[a-z]/,c=>c.toUpperCase()):r};
  const PUN={'，':', ','、':', ','・':' · ','：':': ','／':' / ','｜':' | '};
  function one(s){const k=nm(s);if(!k||!CJK.test(k))return s;if(Object.hasOwn(EN,k))return EN[k];
    for(const p of pats)if(k.includes(p.lit)){const m=p.re.exec(k);if(m&&!(p.n<4&&m.slice(1).some(q=>/[，。：]/.test(q))))return fill(p.v,m.slice(1).map(tr))}      // 太短的句型不可以吃掉一整句
    if(s.includes('\u3000'))return s.split('\u3000').map(tr).join('   ');
    const e=/^(.+?)\s*([。！？…；]+)$/.exec(k);if(e&&!/[。！？…；]/.test(e[1]))return tr(e[1])+({'。':'.','！':'!','？':'?','；':';'}[e[2]]||e[2]);
    let q=k.split(/(?<=[。！？…；])\s*/).filter(Boolean);if(q.length>1)return q.map(tr).join(' ');
    for(const R of[/(（[^）]*）)/,/([：｜])/,/([，、・／])/]){q=k.split(R).filter(Boolean);if(q.length>1)break}if(q.length>1)return q.map((x,i)=>PUN[x]||(i&&/^（/.test(x)?' ':'')+tr(x)).join('').replace(/ +/g,' ').trim();
    q=k.split(' ');if(q.length>1)return q.map(tr).join(' ');
    miss.add(k);return s}
  function tr(s){s=String(s);if(!CJK.test(s))return s;let r=cache.get(s);if(r!==undefined)return r;if(!pats)compile();const a=/^\s*/.exec(s)[0],b=/\s*$/.exec(s)[0];r=a+one(s).trim()+b;if(/^ /.test(EN[nm(s)]||''))r=' '+r.trimStart();if(cache.size>4000)cache.clear();cache.set(s,r);return r}
  /* ---------- 套到畫面 ---------- */
  const was=new WeakMap(),ATT=['title','placeholder','aria-label'],SKIP=/^(SCRIPT|STYLE|TEXTAREA)$/;
  const swap=(o,cur,set)=>{const zh=o.en===cur?o.zh:cur;if(!CJK.test(zh))return;const v=lang==='en'?tr(zh):zh;o.zh=zh;o.en=lang==='en'?v:null;if(v!==cur)set(v)};
  const text=n=>{let o=was.get(n);if(!o)was.set(n,o={});swap(o,n.data,v=>n.data=v)};
  const attrs=e=>{for(const a of ATT)if(e.hasAttribute(a)){let o=was.get(e);if(!o)was.set(e,o={});swap(o[a]||(o[a]={}),e.getAttribute(a),v=>e.setAttribute(a,v))}};
  /* 規則裡夾著按鍵、數字的句子：整句翻，把中間的小方塊依英文語序放回去 */
  const line=e=>{if(!e._zh){if(!e.children.length||!CJK.test(e.textContent))return;e._zh=[...e.childNodes]}
    if(lang!=='en')return e.replaceChildren(...e._zh);const els=e._zh.filter(n=>n.nodeType===1),v=EN[nm(e._zh.map(n=>n.nodeType===1?'{}':n.data).join(''))];if(v===undefined)return;
    let i=0;e.replaceChildren(...v.split(/(\{\d*\})/).filter(Boolean).map(q=>{const m=/^\{(\d*)\}$/.exec(q);return m?els[m[1]===''?i++:+m[1]]:document.createTextNode(q)}))};
  function walk(n){if(n.nodeType===3)return text(n);if(n.nodeType!==1||SKIP.test(n.tagName)||n.dataset.raw)return;if(n.tagName==='LI')line(n);attrs(n);for(const c of[...n.childNodes])walk(c)}
  const raw=n=>{const e=n.nodeType===1?n:n.parentElement;return!e||e.closest('[data-raw],script,style')};
  const ob=new MutationObserver(R=>{for(const r of R){if(r.type==='childList'){for(const n of r.addedNodes)if(n.isConnected&&!raw(n))walk(n)}else if(!raw(r.target)){if(r.type==='attributes')attrs(r.target);else text(r.target)}}});
  /* 畫布上的字 */
  const CP=CanvasRenderingContext2D.prototype;
  for(const k of['fillText','strokeText']){const f=CP[k];CP[k]=function(t,...a){return f.call(this,lang==='en'?tr(t):t,...a)}}
  {const d=Object.getOwnPropertyDescriptor(CP,'font');Object.defineProperty(CP,'font',{...d,set(v){d.set.call(this,fs!==1&&this.canvas.id==='c'?v.replace(/([\d.]+)px/,(m,n)=>+n<30*(window.devicePixelRatio||1)?(n*fs).toFixed(2)+'px':m):v)}})}
  /* ---------- 設定 ---------- */
  const rows=new Set();
  function draw(box){const seg=(name,L,cur,pick,rawL)=>{const r=document.createElement('div'),s=document.createElement('span'),g=document.createElement('div');r.className='urow';g.className='useg';s.textContent=name;if(rawL)r.dataset.raw=1;
      g.append(...L.map(([v,t])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.v=v;b.className=v===cur?'on':'';b.setAttribute('aria-pressed',v===cur);b.onclick=()=>pick(v);return b}));r.append(s,g);return r};
    box.replaceChildren(seg('字體大小',SIZES,fs,v=>set(lang,v)),seg('語言 Language',[['zh','中文'],['en','English']],lang,v=>set(v,fs),true))}
  function show(){const R=document.documentElement;R.lang=lang==='en'?'en':'zh-Hant';R.style.setProperty('--fs',fs);R.style.setProperty('--fc',Math.min(fs,1.05));rows.forEach(draw);ob.disconnect();walk(R);if(lang==='en')ob.observe(R,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATT})}
  function set(l,f){lang=l;fs=f;if(up)up.set(l,f);else{put('mini-lang',l);put('mini-fs',f)}show();dispatchEvent(new Event('resize'))}
  show();
  return{EN,tr,miss,set,lang:()=>lang,size:()=>fs,rows:b=>{rows.add(b);draw(b);if(lang==='en')walk(b)}}})();
window.UI18=UI18;
