#!/usr/bin/env node
// Model Citizens server. No packages needed: node server.js [--port 4040] [--host 0.0.0.0]
'use strict';
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path'),os=require('os');
const SIM=require('./web/sim.js'),ART=require('./web/art.js');
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:d};
const PORT=+arg('port',4040),HOST=arg('host','0.0.0.0');
const GAP=34,HOLD=+arg('hold',45); // mm between two screens; seconds a dropped-out machine keeps its place
const EPOCH=Date.now(),now=()=>(Date.now()-EPOCH)/1000,R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
const num=(v,lo,hi,d)=>{v=parseFloat(v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d};

// ---------- the row of machines
const M=new Map(); // id -> machine
let W={epoch:EPOCH,tz:-new Date().getTimezoneOffset(),v:0,L:0,ms:[],train:[],ws:[],evs:[],bof:null};
const row=()=>[...M.values()].sort((a,b)=>a.pos-b.pos||a.since-b.since);
function freePos(want,id){const used=new Set([...M.values()].filter(m=>m.id!==id).map(m=>m.pos));if(!used.has(want))return want;const d=want<0?-1:1;for(let i=1;i<60;i++){if(!used.has(want+d*i))return want+d*i;if(!used.has(want-d*i))return want-d*i}return want}
const shown={}; // building -> when it was last in town
// where every screen stands and what it shows. The machine `turn` gets other buildings than it has now
function arrange(turn){const list=row(),t=now();let x=0;for(const m of W.ms)for(const b of m.blds)shown[b.k]=t;
 const order=[...ART.ORDER].sort((a,b)=>(shown[a]||0)-(shown[b]||0)),used=new Set(list.map(m=>m.want).filter(k=>ART.BLD[k]));
 const ms=list.map((m,i)=>{const o={id:m.id,name:m.name,pos:m.pos,look:m.look,w:m.w,h:m.h,x0:x,first:i===0,last:list.length>1&&i===list.length-1,lost:!!m.lost};x+=m.w+GAP;
  const l=o.first?70:0,r=o.last?70:0,room=m.w-l-r,n=Math.max(1,Math.min(5,Math.floor((room+30)/225)));
  // keep what the machine already shows, so a neighbour joining doesn't change it
  let ks=m===turn?[]:m.blds.filter(k=>ART.BLD[k]);const other=k=>!ks.includes(k)&&!(m===turn&&m.blds.includes(k));if(ART.BLD[m.want])ks=[m.want,...ks.filter(k=>k!==m.want)];ks=ks.slice(0,n);while(ks.length<n){const free=order.filter(k=>!used.has(k)&&other(k)&&!list.some(q=>q!==m&&q.blds.includes(k))),k=free.find(k=>ART.BLD[k].w<=room/n+12)||free.sort((a,b)=>ART.BLD[a].w-ART.BLD[b].w)[0]||pick(order.filter(other));ks.push(k);used.add(k)}m.blds=ks;m.want=''; // a wish is only for the start
  const slot=room/n;o.blds=ks.map((k,j)=>{let c=l+slot*(j+.5);const half=ART.BLD[k].w/2;if(n===1&&half*2>room)c=l&&!r?Math.min(l-12+half,m.w-half*.62):r&&!l?Math.max(m.w-r+12-half,half*.62):c;return{k,x:Math.round(c)}});return o});
 return{ms,L:Math.max(0,x-GAP)}}
function layout(){const old=W.ms,{ms,L}=arrange();
 const shift=X=>{ // carry a world position over into the new layout
  if(!old.length)return X;const a=old.find(o=>X<o.x0+o.w+GAP/2)||old[old.length-1],b=ms.find(o=>o.id===a.id);if(b)return b.x0+(X-a.x0);
  const i=old.indexOf(a);for(let d=1;d<old.length;d++)for(const j of[i-d,i+d]){const n=old[j]&&ms.find(o=>o.id===old[j].id);if(n)return j<i?n.x0+n.w-30-R()*60:n.x0+30+R()*60}return Math.min(L/2,X)};
 const t=now(),nose=SIM.trainAt(W.train,t);
 for(const w of W.ws){const cur=SIM.walkAt(w,t),nx=shift(cur);w.x=nx;w.t=t;w.v=0;w.e=t;if(w.m!=='hid')w.m='idle';w.until=t+.05+R()*.6}
 if(nose!==null){const v=SIM.trainV(W.train,t),d=shift(Math.min(nose,W.L))-Math.min(nose,W.L),past=W.train.filter(s=>s.t<=t).map(s=>({...s,x:s.x+d}));planTrain(past,t,nose+d,Math.max(v,0),ms,L)}
 if(meet)meet.x=shift(meet.x);W.bof=hurt=null;W.ms=ms;W.L=L;W.v++;people();return shift}
// after m.turn minutes a screen changes its scene. That waits until no train, crowd or rocket is under way to or from a building
function nextScene(t){if(meet||SIM.trainAt(W.train,t)!==null||W.evs.some(e=>e.k==='launch'))return false;
 const m=[...M.values()].find(m=>m.turn&&!m.lost&&!m.gone&&t>=m.scene+m.turn*60);if(!m)return false;
 W.ms=arrange(m).ms;W.v++;m.scene=t;log(`${m.name} now shows ${m.blds.join(', ')}`);return true}

// ---------- train: comes out of the left mountain, stops at stations, leaves through the right one
const VT=96,ACC=58;
function planTrain(past,t,x,v,ms,L){const P=past.slice(-8);let T=t,X=x,V=v;const go=(a,d)=>{if(d<=0)return;P.push({t:T,x:X,v:V,a});X+=V*d+.5*a*d*d;V+=a*d;T+=d};
 const brake=VT*VT/(2*ACC),stops=[];for(const m of ms)if(!m.lost)for(const b of m.blds)if(ART.BLD[b.k].stop)stops.push(m.x0+b.x+128);
 for(const s of stops.sort((a,b)=>a-b)){if(s-X<brake+Math.max(0,(VT*VT-V*V)/(2*ACC)))continue;go(ACC,(VT-V)/ACC);go(0,(s-brake-X)/VT);V=VT;go(-ACC,VT/ACC);V=0;go(0,5.5)}
 go(ACC,(VT-V)/ACC);go(0,(L+330-X)/VT);P.push({t:T,x:X,v:0,a:0,end:1});W.train=P;nextTrain=T+4+R()*5;W.trainV=(W.trainV||0)+1}
let nextTrain=3;

// ---------- people
const SPEED=c=>[46,52,44,50,56,48,38,50,47,58,52,45,48,50,44,50,46,47,49,47,54,42,44,50,43,34,64,45,58,46][c]||47,VOL=ART.VOL,rides=w=>ART.ALL[w.c].acc==='car';
function people(){const n=M.size?Math.min(ART.ALL.length,Math.round(5+W.L/100)):0,have=new Set(W.ws.map(w=>w.c));
 const order=[0,VOL.angel,5,2,VOL.baker,3,VOL.driver,1,VOL.penguin,VOL.medic,10,VOL.dect,6,VOL.guard,8,VOL.camera,4,VOL.bands,7,VOL.barista,VOL.racer,9,17,18,11,13,12,14,15,16];for(const c of order){if(W.ws.length>=n)break;if(have.has(c))continue;const t=now();
  W.ws.push(W.ws.length<5&&W.v<2?{c,f:+(R()*4-2).toFixed(1),x:R()*W.L,t,v:0,e:t,m:'idle',d:R()<.5?1:-1,until:t+R()*1.5}:{c,f:+(R()*4-2).toFixed(1),x:R()<.5?-14:W.L+14,t,v:0,e:t,m:'hid',d:1,until:t+1+R()*6})}
 while(W.ws.length>n)W.ws.pop()}
const blocks=()=>W.ms.filter(m=>m.lost).map(m=>[m.x0-GAP/2,m.x0+m.w+GAP/2]);
function walkTo(w,X,m,sp){const t=now(),x=SIM.walkAt(w,t),dx=X-x;w.x=x;w.t=t;if(Math.abs(dx)<.5){w.v=0;w.e=t;w.m=m;return}w.d=dx>0?1:-1;w.v=w.d*(sp||SPEED(w.c));w.e=t+Math.abs(dx)/Math.abs(w.v);w.m=m;w.until=w.e}
function stand(w,s,m='idle'){const t=now();w.x=SIM.walkAt(w,t);w.t=w.e=t;w.v=0;w.m=m;w.until=t+s}
let meet=null; // everybody runs to a building with the field f, or to x. Those who are there are in mode m until the end
const place=f=>W.ms.flatMap(m=>m.lost?[]:m.blds.filter(b=>ART.BLD[b.k][f]).map(b=>m.x0+b.x)); // middles of the buildings that have the field f
const clear=(bl,x,X)=>!bl.some(([a,b])=>a<Math.max(x,X)&&b>Math.min(x,X)); // no lost screen from x to X
const treat=(w,k)=>{w.g=k;w.gt=now()+14+R()*12};
const idle=w=>(w.m==='idle'||w.m==='walk')&&!rides(w)&&(x=>x>24&&x<W.L-24)(SIM.walkAt(w,now()));
// a small session: a few people nearby meet around a sign in the middle of the screen m
let nextBof=20,nextSlip=70;
function bof(m){if(W.bof||meet||!m||m.lost)return false;const t=now(),bl=blocks(),x=m.x0+m.w/2+(R()-.5)*Math.max(0,m.w-220),at=w=>SIM.walkAt(w,t);
 const l=W.ws.filter(w=>idle(w)&&Math.abs(at(w)-x)<420&&clear(bl,at(w),x)).sort((a,b)=>Math.abs(at(a)-x)-Math.abs(at(b)-x)).slice(0,5);if(l.length<2)return false;
 W.bof={x,s:pick(ART.TOPICS),end:t+20+R()*10};const k=Math.min(1,(m.w/2-8)/51),X=[-15,15,-33,33,-51].slice(0,l.length).sort((a,b)=>a-b);l.sort((a,b)=>at(a)-at(b)).forEach((w,i)=>walkTo(w,x+X[i]*k,'tobof',80));return true}
function endBof(){W.bof=null;for(const w of W.ws)if(w.m==='bof'||w.m==='tobof')stand(w,R()*1.5)}
// somebody near x slips on the ice and waits for the medic. It is always somebody the medic can get to
let hurt=null;
const aidAt=(bl,x,p)=>[x<p?-13:13,x<p?13:-13].map(d=>p+d).find(X=>X>0&&X<W.L&&clear(bl,x,X)&&clear(bl,X,p)); // where to stand next to p, coming from x
function slip(x){if(hurt||meet)return false;const t=now(),bl=blocks(),at=w=>SIM.walkAt(w,t),d=w=>Math.abs(at(w)-x);let m=W.ws.find(w=>w.c===VOL.medic);if(m&&m.m==='stuck')return false;
 const from=X=>(m&&m.m!=='hid'?[at(m)]:X<W.L/2?[-14,W.L+14]:[W.L+14,-14]).find(a=>aidAt(bl,a,X)!==undefined),
  p=W.ws.filter(w=>idle(w)&&w.c!==VOL.medic&&w.c!==VOL.penguin&&from(at(w))!==undefined).sort((a,b)=>d(a)-d(b))[0];if(!p)return false;const s=20+W.L/125,a=from(at(p));stand(p,s,'hurt');hurt={w:p,end:t+s};
 if(!m){m={c:VOL.medic,f:0,x:a,t,v:0,e:t,m:'hid',d:1,until:t};W.ws.push(m)}if(m.m==='hid'){m.x=a;m.until=t}else stand(m,.3);return true}
function decide(w,t,bl){
 if(w.m==='hid'){w.d=w.x<W.L/2?1:-1;w.x=w.d>0?-14:W.L+14;w.t=w.e=t;const b=bl.find(([a,b])=>w.x>a-1&&w.x<b+1||(w.d>0?a<20:b>W.L-20));if(b){w.until=t+3;return}walkTo(w,w.x+w.d*(hurt&&w.c===VOL.medic?40:80+R()*260),'walk');return}
 const x=SIM.walkAt(w,t),inside=bl.find(([a,b])=>x>a&&x<b);if(inside){if(w.m!=='stuck'){stand(w,1e6,'stuck')}return}
 // the medic runs to whoever slipped
 if(hurt&&w.c===VOL.medic&&w.m!=='aid'){const p=hurt.w,X=aidAt(bl,x,p.x);if(X!==undefined){if(Math.abs(X-x)>1&&Math.abs(Math.abs(p.x-x)-13)>1)walkTo(w,X,'run',125);else{stand(w,4,'aid');w.d=x<p.x?1:-1;hurt.end=p.until=w.until}return}}
 if(meet&&t<meet.end){if(w.m!=='run'&&w.m!==meet.m){const open=X=>clear(bl,x,X),X=(place(meet.f).find(open)??meet.x)+(R()-.5)*170;if(open(X))walkTo(w,Math.max(20,Math.min(W.L-20,X)),'run',112+R()*30);else stand(w,2)}else stand(w,meet.end-t+R()*2,meet.m);return}
 if(x<0||x>W.L){w.m='hid';w.x=x<0?W.L+14:-14;w.t=w.e=t;w.v=0;w.until=t+2.5+R()*6;return}
 if(w.m==='walk'&&R()<.7&&place('dance').some(X=>Math.abs(X-x)<80)){stand(w,12+R()*18,'dance');return}
 // something to eat or drink on the way
 if(w.m==='walk'&&!rides(w)&&R()<.7){const k=['waffle','coffee'].find(f=>place(f).some(X=>Math.abs(X-x)<80));if(k){treat(w,k);stand(w,3+R()*5);return}}
 if(w.m==='walk'&&R()<(w.c===VOL.baker?.8:.24)){stand(w,1.5+R()*4);return}
 if(w.m!=='walk'&&w.m!=='q'&&R()<.3)w.d=-w.d;
 let X=x+w.d*(90+R()*420);if(X<24)X=-14;if(X>W.L-24)X=W.L+14;
 const b=bl.find(([a,b])=>w.d>0?a>=x-2&&a<X:b<=x+2&&b>X);
 if(b){const edge=w.d>0?b[0]-GAP/2:b[1]+GAP/2,q=W.ws.filter(o=>o!==w&&(o.m==='q'||o.m==='toq')&&o.d===w.d&&Math.abs((o.m==='q'?o.x:o.X)-edge)<260),n=q.length;if(n>5){w.d=-w.d;walkTo(w,x+w.d*(60+R()*200),'walk');return}w.q=n;w.X=edge-w.d*(13+n*19);walkTo(w,w.X,'toq');if(w.v===0)stand(w,1e6,'q');return}
 walkTo(w,X,'walk')}
function tick(){const t=now();let dirty=false;
 for(const m of M.values()){if(!m.lost&&t-m.seen>7)drop(m,'no answer');if(m.gone&&t>m.gone){M.delete(m.id);log(`${m.name} left`);layout();send();return}if(m.lost&&t-m.lost>HOLD){M.delete(m.id);log(`${m.name} was away for ${HOLD} s, closing the gap`);layout();send();return}}
 if(W.ms.length){const bl=blocks();
  if(hurt&&(t>=hurt.end||hurt.w.m!=='hurt'))hurt=null;
  if(W.bof&&t>=W.bof.end){W.bof=null;dirty=true}
  if(t>nextBof){nextBof=t+50+R()*60;dirty=bof(pick(W.ms))||dirty}
  if(t>nextSlip){nextSlip=t+90+R()*120;dirty=slip(R()*W.L)||dirty}
  // free waffles for everybody who comes past the baker
  const b=W.ws.find(w=>w.c===VOL.baker&&w.m==='idle');if(b)for(const w of W.ws)if(w!==b&&w.m!=='hid'&&!(w.gt>t)&&!rides(w)&&Math.abs(SIM.walkAt(w,t)-SIM.walkAt(b,t))<16){treat(w,'waffle');dirty=true}
  for(const w of W.ws){if((w.m==='q'||w.m==='stuck')&&!(w.m==='q'?bl.length:bl.some(([a,b])=>w.x>a&&w.x<b))){w.until=t+(w.q||0)*.35;w.m='idle2'}if(w.m==='toq'&&t>=w.e){stand(w,1e6,'q');dirty=true;continue}
   if(w.m==='tobof'&&t>=w.e){stand(w,W.bof?W.bof.end-t+R():.5,W.bof?'bof':'idle');if(W.bof)w.d=w.x<W.bof.x?1:-1;dirty=true;continue}
   if(w.m==='run'&&t>=w.e&&meet){stand(w,Math.max(.5,meet.end-t+R()*2),meet.m);dirty=true;continue}
   if(t>=w.until&&(t>=w.e||w.m==='hid')){decide(w,t,bl);dirty=true}}
  if(meet&&t>meet.end+3)meet=null;
  dirty=nextScene(t)||dirty;
  if(t>nextTrain&&SIM.trainAt(W.train,t)===null){planTrain([],t,-6,VT,W.ms,W.L);dirty=true}}
 const n=W.evs.length;W.evs=W.evs.filter(e=>t<e.t+30);if(dirty||n!==W.evs.length)send()}
setInterval(tick,100);

// ---------- things people can do from any keyboard
const EV=(k,o={})=>{W.evs.push({k,t:now()+.15,...o});if(W.evs.length>40)W.evs.shift()};
const CALL={t:['hall','party'],p:['food','pizza'],w:['waffle','waffle'],k:['coffee','coffee']}; // key: field of the building where everybody runs to, what they do there
function key(id,k,x,y){const m=W.ms.find(m=>m.id===id);if(!m)return;k=String(k||'').toLowerCase();const t=now();
 if(k==='click'){EV('duck',{n:1,x:m.x0+num(x,0,m.w,m.w/2),y:num(y,-20,900,90),seed:Math.floor(R()*9e4)});return send()}
 if(k==='d')EV('duck',{n:34,x:m.x0+6,w:m.w-12,seed:Math.floor(R()*9e4)});
 else if(k==='j')EV('jump');else if(k==='s')EV('storm');
 else if(k==='l'){if(!W.evs.some(e=>e.k==='launch'&&t<e.t+24))EV('launch')}
 else if(k==='a')EV('angel');else if(k==='b')bof(m);else if(k==='h')slip(m.x0+m.w/2);
 else if(Object.hasOwn(CALL,k)&&!meet){const[f,mode]=CALL[k],x=place(f)[0]??(m.x0+m.w/2);W.bof=null;
  meet={f,x,end:t+13+(k==='t'?W.L/240:Math.max(x,W.L-x)/112),m:mode}; // the slowest one gets a pizza, too
  for(const w of W.ws)if(w.m!=='hid'&&w.m!=='stuck'){stand(w,R()*.7)}}
 if(/^[a-z0-9!?]$/.test(k)){const l=W.evs.filter(e=>e.k==='type').pop();EV('type',{s:((l&&t<l.t+4?l.s:'')+k.toUpperCase()).slice(-12)})}
 send()}

// ---------- connections
const log=s=>console.log(new Date().toTimeString().slice(0,8)+'  '+s);
const pub=()=>'data: '+JSON.stringify({now:now(),W})+'\n\n';
function send(){const s=pub();for(const m of M.values())if(m.res&&!m.lost)m.res.write(s)}
function drop(m,why){if(m.lost)return;m.lost=now();{const r=m.res;m.res=null;if(r)try{r.end()}catch{}}endBof();log(`${m.name} dropped out (${why}); people queue for up to ${HOLD} s`);const t=now();W.ms.forEach(q=>{if(q.id===m.id)q.lost=true});const bl=blocks();for(const w of W.ws){const x=SIM.walkAt(w,t);if(w.m==='hid')continue;if(bl.some(([a,b])=>x>a&&x<b))stand(w,1e6,'stuck');else if(w.v)stand(w,R()*.5)}W.v++;send()}
function join(q,res){const id=String(q.get('id')||'').replace(/[^\w-]/g,'').slice(0,40);if(!id)return null;let m=M.get(id);const t=now(),inch=num(q.get('inch'),5,90,12.5),pw=num(q.get('w'),64,16000,1366),ph=num(q.get('h'),64,16000,768),mm=inch*25.4/Math.hypot(pw,ph);
 // a machine that was rebooted or reloaded takes its old place back
 if(!m){const P=Math.round(num(q.get('pos'),-99,99,0)),o=[...M.values()].find(o=>o.pos===P&&(o.gone||o.lost));if(o){M.delete(o.id);W.ms.forEach(x=>{if(x.id===o.id)x.id=id});q.set('keep',o.blds)}}
 const back=!!m,was=m&&JSON.stringify([m.pos,m.w,m.h,m.look,m.name,m.lost]);if(!m){if(M.size>=40)return null;m={id,since:t,scene:t,want:q.get('bld')||'',blds:q.get('keep')?q.get('keep').split(','):[]};M.set(id,m)}if(m.res&&m.res!==res)try{m.res.end()}catch{}
 m.name=(q.get('name')||'').replace(/[\x00-\x1f<>&"]/g,'').trim().slice(0,18)||'Screen';m.pos=freePos(Math.round(num(q.get('pos'),-99,99,0)),id);m.look=Math.round(num(q.get('look'),0,4,3));m.w=Math.round(pw*mm*10)/10;m.h=Math.round(ph*mm*10)/10;m.turn=num(q.get('turn'),0,240,10);
 m.seen=t;m.lost=0;m.gone=0;m.res=res;if(!back||was!==JSON.stringify([m.pos,m.w,m.h,m.look,m.name,0])){layout();log(`${m.name} ${back?'is back':'joined'} at position ${m.pos}, ${Math.round(m.w)} x ${Math.round(m.h)} mm`)}return m}

const FILES={'/':['index.html','text/html'],'/client.js':['client.js','text/javascript'],'/art.js':['art.js','text/javascript'],'/art3d.js':['art3d.js','text/javascript'],'/sim.js':['sim.js','text/javascript'],'/three.min.js':['three.min.js','text/javascript'],'/antix-kiosk.sh':['../server/aux/antix-kiosk.sh','text/plain'],'/antix-tinytown.sh':['../server/aux/antix-tinytown.sh','text/plain'],'/antix-wlan.sh':['../server/aux/antix-wlan.sh','text/plain'],'/tiny/tinytown.c':['../tiny/tinytown.c','text/plain'],'/tiny/tinytown-i386':['../tiny/tinytown-i386','application/octet-stream']};
// fingerprint of the files a page is made of. Pages compare it when they connect, and reload if theirs is old
const version=()=>{const h=crypto.createHash('sha1');for(const[f]of Object.values(FILES))if(!f.startsWith('..'))try{h.update(f).update(fs.readFileSync(path.join(__dirname,'web',f)))}catch{}return h.digest('hex').slice(0,12)};
const body=(req,f)=>{let s='';req.on('data',d=>{s+=d;if(s.length>4000)req.destroy()});req.on('end',()=>{let o={};try{o=JSON.parse(s)||{}}catch{}f(o)})};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://x'),p=u.pathname;
 const json=o=>{res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(o))};
 if(p.startsWith('/tiny')&&TINY(p,u,req,res))return;
 if(req.method==='POST'){return body(req,o=>{const m=M.get(String(o.id));
   if(p==='/ping'){if(m&&!m.lost)m.seen=now();return json({t:now(),ok:!!(m&&!m.lost&&m.res)})}
   if(p==='/key'&&m){key(m.id,o.k,o.x,o.y);return json({})}
   if(p==='/leave'&&m){m.gone=now()+1.5;return json({})}
   res.writeHead(404);res.end()})}
 if(p==='/row')return json({ms:row().filter(m=>!m.gone).map(m=>({id:m.id,name:m.name,pos:m.pos,look:m.look,lost:!!m.lost})),blds:ART.ORDER.map(k=>[k,ART.BLD[k].n])});
 if(p==='/events'){res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-store','x-accel-buffering':'no'});req.socket.setNoDelay(true);const m=join(u.searchParams,res);if(!m){res.end();return}
  res.write('event: you\ndata: '+JSON.stringify({id:m.id,pos:m.pos,v:version()})+'\n\n');send();req.on('close',()=>{if(m.res===res&&!m.gone)drop(m,'connection closed')});return}
 const f=FILES[p];if(!f){res.writeHead(404);return res.end('not here')}
 fs.readFile(path.join(__dirname,'web',f[0]),(e,d)=>{if(e){res.writeHead(404);return res.end('missing '+f[0])}res.writeHead(200,{'content-type':f[1]+'; charset=utf-8','cache-control':'no-cache'});res.end(p==='/'?String(d).replace('<html',`<html data-v="${version()}"`):d)})});
let TINY=()=>false;try{TINY=require('./tiny/feed.js')({M,W:()=>W,join,drop,key,now,log,send,SIM,ART})}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}
server.requestTimeout=0; // the tiny client keeps one request open for days
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?`Port ${PORT} is taken. Try: node server.js --port ${PORT+1}`:e.message);process.exit(1)});
server.listen(PORT,HOST,()=>{const ips=Object.values(os.networkInterfaces()).flat().filter(i=>i&&i.family==='IPv4'&&!i.internal).map(i=>i.address);
 console.log(`\n  Model Citizens is running.\n\n  On this machine:     http://localhost:${PORT}/`);for(const i of ips)console.log(`  On the others:       http://${i}:${PORT}/`);console.log('\n  Stop with Ctrl+C.\n')});
