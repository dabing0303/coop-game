const {WebSocketServer,createWebSocketStream}=require('ws');
const w=new WebSocketServer({host:'127.0.0.1',port:7001}); const subs=new Map();
const ok=(f,e)=>(!f.kinds||f.kinds.includes(e.kind))&&(!f.since||e.created_at>=f.since)&&Object.keys(f).filter(k=>k[0]=='#').every(k=>e.tags.some(t=>t[0]==k[1]&&f[k].includes(t[1])));
w.on('connection',s=>{subs.set(s,{});s.on('close',()=>subs.delete(s));s.on('message',d=>{const m=JSON.parse(d);
 if(m[0]=='REQ'){subs.get(s)[m[1]]=m.slice(2);s.send(JSON.stringify(['EOSE',m[1]]))}
 if(m[0]=='CLOSE')delete subs.get(s)[m[1]];
 if(m[0]=='EVENT'){s.send(JSON.stringify(['OK',m[1].id,true,'']));for(const[c,o]of subs)for(const i in o)if(o[i].some(f=>ok(f,m[1])))c.send(JSON.stringify(['EVENT',i,m[1]]))}})});
(async()=>{const A=require('aedes');const a=A.Aedes.createBroker?await A.Aedes.createBroker():new A.Aedes();
new WebSocketServer({host:'127.0.0.1',port:7002,handleProtocols:()=>'mqtt'}).on('connection',(s,r)=>a.handle(createWebSocketStream(s),r));console.log('relays up')})();
