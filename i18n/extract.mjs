/* 列出所有會顯示的中文句子。變動的部分寫成 {}。  node i18n/extract.mjs --missing  只列還沒翻的 */
import fs from 'fs';import path from 'path';import * as acorn from 'acorn';
const ROOT=path.join(import.meta.dirname,'..'),CJK=/[\u3400-\u9fff]/,out=new Map();
const add=(s,f)=>{if(f.endsWith('cast.js')){const m=/^(.+?)。([^：。]+)：(.+)$/.exec(s);if(m)return add(m[1],f),add(m[3],f)}if(/(cast|data)\.js$/.test(f)&&s.length<2)return;for(let q of s.split(/<[^>]*>/)){q=q.replace(/\s+/g,' ').trim();if(CJK.test(q)&&!/^[{}\s]*$/.test(q)&&!out.has(q))out.set(q,f)}};
const flat=n=>n.type==='BinaryExpression'&&n.operator==='+'?flat(n.left)+flat(n.right):n.type==='Literal'?(typeof n.value==='string'?n.value:'{}'):n.type==='TemplateLiteral'?n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?'{}':'')).join(''):'{}';
function walk(n,f,inn){if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(q=>walk(q,f,inn));if(!n.type)return;
  if(n.type==='BinaryExpression'&&n.operator==='+'){if(!inn)add(flat(n).replace(/\u0001/g,''),f);walk(n.left,f,1);walk(n.right,f,1);return}
  if(n.type==='TemplateLiteral'){if(!inn)add(flat(n),f);n.expressions.forEach(q=>walk(q,f,0));return}
  if(n.type==='Literal'){if(!inn&&typeof n.value==='string')add(n.value,f);return}
  for(const k in n)if(k!=='type')walk(n[k],f,k==='left'||k==='right'?(n.type==='BinaryExpression'&&n.operator==='+'):0)}
export const liKey=h=>h.replace(/<(\w+)[^>]*>.*?<\/\1>/g,'{}').replace(/\s+/g,' ').trim();
const js=(f)=>walk(acorn.parse(fs.readFileSync(path.join(ROOT,f),'utf8'),{ecmaVersion:2023,allowReturnOutsideFunction:true}),f,0);
const ls=d=>fs.readdirSync(path.join(ROOT,d)).map(q=>d+'/'+q);
/* --release：不看開發中的遊戲 */
const SKIP=d=>process.argv.includes('--release')&&JSON.parse(fs.readFileSync(path.join(ROOT,d,'game.json'),'utf8')).dev;
js('i18n/ui.js');
for(const f of['shell','engine',...ls('games').filter(d=>!SKIP(d))].flatMap(ls)){
  if(f==='shell/net.js')continue;if(f.endsWith('.js'))js(f);
  else if(f.endsWith('.json')){if(f.endsWith('en.json'))continue;for(const v of Object.values(JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'))).flat())typeof v==='string'&&add(v,f)}
  else if(f.endsWith('rules.html'))for(const m of fs.readFileSync(path.join(ROOT,f),'utf8').matchAll(/<li[^>]*>(.*?)<\/li>/gs)){const k=liKey(m[1]);if(!out.has(k))out.set(k,f);for(const q of m[1].matchAll(/<(\w+)[^>]*>([^<>]+)<\/\1>/g))add(q[2],f)}
  else if(f.endsWith('.html')){const s=fs.readFileSync(path.join(ROOT,f),'utf8').replace(/<(script|style)>.*?<\/\1>/gs,'').replace(/<!--.*?-->/gs,'');add(s.replace(/\{\{\w+\}\}/g,'{}'),f);for(const m of s.matchAll(/(?:title|placeholder|aria-label)="([^"]*)"/g))add(m[1],f)}}
for(const n of JSON.parse(fs.readFileSync(path.join(ROOT,'news.json'),'utf8')))for(const[k,L]of Object.entries(n.items)){add(k,'news');L.forEach(q=>{if(!out.has(q))out.set(q,'news.json')})}
out.delete('語言 Language');out.delete('中文');
let EN={};try{EN=JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'en.json'),'utf8'))}catch{}
for(const d of ls('games'))try{Object.assign(EN,JSON.parse(fs.readFileSync(path.join(ROOT,d,'en.json'),'utf8')))}catch{}
export const all=out;
if(process.argv[1]===import.meta.filename){const L=[...out].filter(([k])=>!process.argv.includes('--missing')||!(k in EN));let p='';for(const[k,f]of L){if(f!==p)console.log('## '+(p=f));console.log(k)}console.error(L.length+' 句')}
