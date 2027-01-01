/* 打包：把 shell（大廳與連線）、engine（共用引擎）、games/*（每款遊戲）合成一個 index.html
   node build.mjs          → index.html
   node build.mjs --release → 上版用：不含開發中的遊戲（game.json 有 "dev":true）。它的公告（news）和英文（en.json）也放在自己的資料夾，不會一起出去
   node build.mjs --test   → 另外產生 test/test.html（連本機的配對服務，並開放 __E 讓測試讀寫遊戲內部） */
import fs from 'fs';import path from 'path';import {buildSync,transformSync} from 'esbuild';import {ESLint} from 'eslint';import globals from 'globals';
const ROOT=import.meta.dirname,rd=(...p)=>fs.readFileSync(path.join(ROOT,...p),'utf8'),has=(...p)=>fs.existsSync(path.join(ROOT,...p));
const esc=s=>s.replace(/<\/script/g,'<\\/script');
/* 載入順序：遊戲設定 → 引擎 → 遊戲內容 → 啟動。全部在同一個範圍裡，彼此可以直接呼叫 */
const ENGINE=['core','audio','path','map','scene','cast','fx','input','touch','vision','human','body','tasks','shrine','park','train','rides','ui','view','lobby','net'];
const GAME=['data','art','skills','input','ai','sim','view','hud','lobby','net'];
/* 所有 px 字級都乘上「字體大小」 */
const FSZ=css=>css.replace(/font-size:\s*([^;}!]*px[^;}!]*)/g,(m,v)=>`font-size:calc((${v.trim()})*var(--fs,1))`).replace(/font:\s*((?:\d{3} )?)([\d.]+px)/g,(m,w,v)=>`font:${w}calc(${v}*var(--fs,1))`);
const REL=process.argv.includes('--release');
const EN=()=>JSON.stringify(Object.assign(JSON.parse(rd('i18n','en.json')),...games.filter(g=>has('games',g.id,'en.json')).map(g=>JSON.parse(rd('games',g.id,'en.json')))));
const NEWS=()=>{const L=JSON.parse(rd('news.json')),D=games.filter(g=>g.meta.dev&&g.meta.news);if(D.length){if(L[0].v)L.unshift({v:'',items:{}});L[0].items={...Object.fromEntries(D.map(g=>[g.meta.name,g.meta.news])),...L[0].items}}return L};
const lint=new ESLint({overrideConfigFile:true,overrideConfig:[{languageOptions:{ecmaVersion:2023,sourceType:'script',globals:{...globals.browser,Net:'readonly'}},rules:{'no-undef':'error','no-redeclare':'error','no-dupe-keys':'error','no-unreachable':'error','no-const-assign':'error'}}]});
async function check(parts,name){      // 找出打錯的名字，並指出在哪個檔案的哪一行
  const code=parts.map(p=>p[1]).join('\n'),[r]=await lint.lintText(code);if(name!=='shell')for(const[f,t]of parts)t.split('\n').forEach((l,n)=>{const m=/(?<![\w$.])(?:const|let|var) (?:[^;(]*,)?(T|W|H|G)=/.exec(l);if(m&&!/^(let|const|var) /.test(l))r.messages.push({line:0,where:`${f}:${n+1}`,message:`${m[1]} 是共用變數（格子大小、地圖寬高、遊戲狀態），區域變數請換個名字`})});if(!r.messages.length)return code;
  for(const m of r.messages){if(m.where){console.error(`${m.where}  ${m.message}`);continue}let l=m.line;for(const[f,s]of parts){const n=s.split('\n').length;if(l<=n){console.error(`${f}:${l}  ${m.message}`);break}l-=n}}
  console.error(`✖ ${name} 有 ${r.messages.length} 個問題，沒有產生檔案`);process.exit(1)}
async function game(id){
  const dir='games/'+id,meta=JSON.parse(rd(dir,'game.json')),part=(...p)=>[p.join('/'),rd(...p)];
  const code=await check([['(自動)',`const META=${JSON.stringify({id,...meta})};`],part('i18n','ui.js'),part('engine','rules.js'),part(dir,'config.js'),...ENGINE.map(f=>part('engine',f+'.js')),...GAME.filter(f=>has(dir,f+'.js')).map(f=>part(dir,f+'.js')),...(meta.use||[]).map(f=>part('engine',f+'.js')),part('engine','main.js')],id);
  const js=transformSync(code,{format:'iife',minifyWhitespace:true,treeShaking:true,charset:'utf8',logLevel:'error'}).code;
  const css=transformSync(FSZ(rd('engine','base.css')+(has(dir,'style.css')?rd(dir,'style.css'):'')),{loader:'css',minifyWhitespace:true,charset:'utf8',logLevel:'error'}).code;
  const html=rd('engine','page.html').replace(/\{\{(\w+)\}\}/g,(m,k)=>k==='rules'?rd(dir,'rules.html').trim():meta[k]).replace('/*CSS*/',()=>css).replace('/*JS*/',()=>esc(js));
  return{id,meta,html}}
const games=(await Promise.all(fs.readdirSync(path.join(ROOT,'games')).filter(d=>has('games',d,'game.json')&&!(REL&&JSON.parse(rd('games',d,'game.json')).dev)).map(game))).sort((a,b)=>a.meta.order-b.meta.order);
const net=buildSync({entryPoints:[path.join(ROOT,'shell/net.js')],bundle:true,minify:true,format:'iife',globalName:'Net',write:false,logLevel:'error'}).outputFiles[0].text;
const shellParts=fs.readdirSync(path.join(ROOT,'shell')).filter(f=>/^\d.*\.js$/.test(f)).sort().map(f=>['shell/'+f,rd('shell',f)]);
/* 地圖預覽圖：engine/maps/0.webp、1.webp…，順序跟 MAPS 一樣 */
const shots=[];while(has('engine','maps',shots.length+'.webp'))shots.push('data:image/webp;base64,'+fs.readFileSync(path.join(ROOT,'engine','maps',shots.length+'.webp')).toString('base64'));
const list=Object.fromEntries(games.map(g=>[g.id,{name:g.meta.name,desc:g.meta.desc,max:g.meta.max,cover:has('games',g.id,'cover.webp')?'data:image/webp;base64,'+fs.readFileSync(path.join(ROOT,'games',g.id,'cover.webp')).toString('base64'):'',src:g.id+'Src'}]));
const shell=await check([['(自動)',"'use strict';"],['i18n/ui.js',rd('i18n','ui.js')],...shellParts],'shell'),VER=new Date(Date.now()+288e5).toISOString().replace(/\D/g,'').slice(2,12);
const page=(tag,sh)=>rd('shell','page.html').replace(/<style>[^]*?<\/style>/,FSZ).replace('<!--GAMES-->',()=>games.map(g=>`<script type="text/plain" id="${g.id}Src">${esc(tag(g.html))}</script>`).join('\n')).replace('/*NETLIB*/',()=>esc(net)).replace('/*GAME*/',()=>sh.replace('/*GAMES*/{}',()=>JSON.stringify(list)).replace('/*SHOTS*/[]',()=>JSON.stringify(shots)).replace('/*NEWS*/[]',()=>esc(JSON.stringify(NEWS()))).replace('/*VER*/0',VER).replace('"@@EN@@"',()=>esc(EN())));
fs.writeFileSync(path.join(ROOT,'index.html'),page(s=>s,shell));
console.log(`✔ index.html ${(fs.statSync(path.join(ROOT,'index.html')).size/1024).toFixed(0)}KB　版本 ${VER}　遊戲：${games.map(g=>g.meta.name).join('、')}`);
if(process.argv.includes('--test')){
  const T=page(s=>s.replace('window.__G=','window.__E=s=>eval(s);window.__G='),shell);if(!T.includes('__E=s=>eval'))throw Error('測試入口沒有放進去');
  fs.writeFileSync(path.join(ROOT,'test/test.html'),T.replace(/wss:\/\/[a-z0-9.-]+\.[a-z]+(:\d+)?(\/[a-z]+)?/g,u=>u.includes('mqtt')?'ws://127.0.0.1:7002/mqtt':u.includes('track')||u.includes('ftorrent')?'ws://127.0.0.1:9':'ws://127.0.0.1:7001'));
  for(const f of fs.readdirSync(path.join(ROOT,'test')))if(f.endsWith('.html')&&f!=='test.html')fs.unlinkSync(path.join(ROOT,'test',f));
  for(const g of games)fs.writeFileSync(path.join(ROOT,`test/${g.id}.html`),g.html.replace('window.__G=','window.__E=s=>eval(s);window.__G=').replace('"@@EN@@"',()=>esc(EN())))}
