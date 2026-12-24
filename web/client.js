'use strict';
{const $=i=>document.getElementById(i),A=ART,Q=new URLSearchParams(location.search);
const LOOKS=[['Chunky','Big blocks, 16 colours'],['16-bit','Like an old console'],['Fine pixels','Good for a Core 2 Duo'],['Smooth','2D with soft light'],['3D','Needs a working graphics driver']];
const PPM=[.57,1.22,2.08,5.2,5.2]; // how many picture dots per mm each style aims for
const post=(p,o)=>fetch(p,{method:'POST',body:JSON.stringify(o),keepalive:true}).then(r=>r.json());
const clampN=(v,a,b,d)=>{v=parseFloat(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};
let saved={};try{saved=JSON.parse(localStorage.getItem('citizens')||'{}')}catch{}
const local=/^(localhost|127\.|\[::1\])/.test(location.hostname);
const cfg={pos:Q.has('pos')?Math.round(clampN(Q.get('pos'),-99,99,0)):saved.pos??(local?0:1),look:Math.round(clampN(Q.get('look')??saved.look,0,4,3)),name:(Q.get('name')??saved.name??(local?'Server':'')).slice(0,18),inch:clampN(Q.get('inch')??saved.inch,5,90,12.5),bld:Q.get('bld')??saved.bld??'',turn:clampN(Q.get('turn')??saved.turn,0,240,10),fps:clampN(Q.get('fps'),2,60,0)};
let row={ms:[],blds:[]};

// ---------- setup page
function thumb(i){const s=PPM[i];if(i===4)return null;
 const W=Math.ceil(28*s),H=Math.ceil(31*s),o=A.mkCanvas(W,H);A.person(new A.Pen(o.getContext('2d'),i).at(W/2,H-Math.ceil(3*s),s),A.CIT[0],'t0',0,0,.13,1,false);const z=Math.min(104/W,116/H),d=A.mkCanvas(208,232),q=d.getContext('2d');q.imageSmoothingEnabled=i>2;q.drawImage(o,(208-W*z*2)/2,232-H*z*2,W*z*2,H*z*2);return d}
function drawLooks(){const box=$('looks');LOOKS.forEach(([n,d],i)=>{const l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small');r.type='radio';r.name='look';r.value=i;r.checked=i===cfg.look;r.onchange=()=>{cfg.look=i;changed()};b.textContent=n;m.textContent=d;s.append(thumb(i)||thumb3(),b,m);l.append(r,s);box.append(l)})}
function thumb3(){const c=A.mkCanvas(208,232),g=c.getContext('2d');const s=4.6,x=104,y=214;const e=(X,Y,r,c1,c2,ry=r)=>{const G=g.createRadialGradient(x+X*s-r*s*.35,y-Y*s-ry*s*.45,r*s*.1,x+X*s,y-Y*s,r*s*1.15);G.addColorStop(0,c1);G.addColorStop(1,c2);g.fillStyle=G;g.beginPath();g.ellipse(x+X*s,y-Y*s,r*s,ry*s,0,0,7);g.fill()};
 g.fillStyle='rgba(20,26,64,.25)';g.beginPath();g.ellipse(x+18,y+2,60,10,0,0,7);g.fill();e(-4,5,3,'#4a5490','#1d2140',6);e(5,5,3,'#4a5490','#1d2140',6);e(-9,15,4.5,'#4b9a72','#1c4632',6);e(0,16,7.4,'#ff6a50','#8f2015',8.6);e(1,31,9.4,'#ffd2a8','#c97f55',9);e(5,31,1,'#333','#111',1.7);e(9,31,.9,'#333','#111',1.7);e(0,37,9.6,'#ffd970','#c98a14',6.4);e(0,34.6,10.2,'#ffe28a','#d89a20',2.4);e(0,45,3,'#fff','#ccc');return c}
function drawSlots(){const box=$('slots'),by=new Map(row.ms.map(m=>[m.pos,m])),lo=Math.min(-3,...row.ms.map(m=>m.pos-1)),hi=Math.max(3,...row.ms.map(m=>m.pos+1));const foc=document.activeElement&&document.activeElement.name==='pos';box.textContent='';
 if(by.has(cfg.pos)&&!by.get(cfg.pos).lost){for(let d=1;d<99;d++){if(!by.has(cfg.pos+d)){cfg.pos+=d;break}if(!by.has(cfg.pos-d)){cfg.pos-=d;break}}}
 for(let i=lo;i<=hi;i++){const m=by.get(i),taken=m&&!m.lost,l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span'),b=document.createElement('b'),t=document.createElement('small');r.type='radio';r.name='pos';r.value=i;r.disabled=!!taken;r.checked=i===cfg.pos;r.onchange=()=>{cfg.pos=i;changed()};b.textContent=i>0?'+'+i:i<0?'−'+-i:'0';t.textContent=m?(m.lost?m.name+' (away)':m.name):i===0?'server':'free';if(taken)l.className='taken';s.append(b,t);l.append(r,s);box.append(l);if(foc&&r.checked)r.focus()}}
const query=()=>{const q=new URLSearchParams({pos:cfg.pos,look:cfg.look,name:cfg.name||'Screen',inch:cfg.inch,turn:cfg.turn});if(cfg.bld)q.set('bld',cfg.bld);return q};
let pv=null;
function changed(){pv=null;$('url').textContent=location.origin+'/?'+query();try{localStorage.setItem('citizens',JSON.stringify(cfg))}catch{}}
for(const k of['name','inch','bld','turn'])$(k).addEventListener('input',()=>{cfg[k]=k==='inch'?clampN($(k).value,5,90,cfg.inch):k==='turn'?clampN($(k).value,0,240,cfg.turn):$(k).value;changed()});
async function poll(){if($('setup').hidden)return;try{const r=await(await fetch('/row')).json();if($('setup').hidden)return;r.ms=r.ms.filter(m=>m.id!==me);const s=JSON.stringify(r.ms);if(!row.blds.length){for(const[k,n]of r.blds){const o=document.createElement('option');o.value=k;o.textContent=n;$('bld').append(o)}$('bld').value=cfg.bld}if(s!==JSON.stringify(row.ms)||!$('slots').children.length){row=r;drawSlots();changed()}$('err').hidden=true}catch{$('err').textContent="The server isn't answering. Is it still running?";$('err').hidden=false}}
function preview(){if($('setup').hidden||document.hidden)return;const L=Math.min(3,cfg.look),c=$('pre'),w=430,h=126;const lows=row.ms.filter(m=>m.pos<cfg.pos).length,highs=row.ms.filter(m=>m.pos>cfg.pos).length;
 if(!pv){const s=[.57,1.22,2.08,4.4][L],px=[Math.round(w*s),Math.round(h*s)];c.width=px[0];c.height=px[1];c.className=L>2?'soft':'';const first=!lows,last=!!(lows&&!highs);pv={v:A.makeView({w,h,px,tier:L,x0:first?0:310,first,last,blds:[{k:cfg.bld||'messe',x:first?180:last?105:110},{k:cfg.bld==='blink'?'rocket':'blink',x:first?352:last?275:330}]}),x0:first?0:310}}
 const t=performance.now()/1000+20,T=t%16,ws=[0,5,2,3,8,10].map((i,n)=>{const d=n%3===1?-1:1,x=pv.x0-30+((n*61+d*t*46)%(w+60)+(w+60))%(w+60);return{c:i,x,foot:(n%3)-1,d,still:false,ph:((x*d/17.5)%1+1)%1}});
 A.drawView(pv.v,c.getContext('2d'),{t,L:900,X:q=>{const u=(q-20)%16;return pv.x0-6+u*96<pv.x0+w+420?pv.x0-6+u*96:null},walkers:ws,rows:[['','X61','GL 1'],['','X200','GL 2'],['','X220','GL 3']],hour:20,min:40,clock:'20:40',launch:null,word:'',ducks:[],storm:false})}

// ---------- the running town
let ES=null,W=null,me='',view=null,vkey='',off=null,best=[],ren3=null,lastMsg=0,dead=0,raf=0,bad=0,look=cfg.look,wantFull=Q.has('full'); // look: the style in use, 3 instead of cfg.look=4 if there is no 3D

const tSrv=()=>performance.now()/1000+(off?.v??0);
function sample(t0,t1,srv){const rtt=t1-t0,o=srv+rtt/2-t1;best.push({rtt,o});if(best.length>12)best.shift();const b=best.reduce((a,b)=>a.rtt<b.rtt?a:b);if(!off)off={v:b.o,to:b.o};off.to=b.o;if(Math.abs(off.to-off.v)>.6)off.v=off.to}
function dims(){const d=window.devicePixelRatio||1,DW=Math.max(64,Math.round(innerWidth*d)),DH=Math.max(64,Math.round(innerHeight*d));return{d,DW,DH,mm:cfg.inch*25.4/Math.hypot(DW,DH)}}
const newId=()=>'m'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
// the server has other files than this page was made of: load them and move straight back in. `v` in the address stops a second try
function renew(v){const V=document.documentElement.dataset.v;if(!V||!v||v===V||v===Q.get('v'))return;const q=query();if(cfg.fps)q.set('fps',cfg.fps);if(document.fullscreenElement||wantFull)q.set('full',1);q.set('v',v);location.replace('/?'+q)}
function connect(){if(ES)ES.close();const q=query(),D=dims();q.set('look',look);q.set('id',me);q.set('w',D.DW);q.set('h',D.DH);ES=new EventSource('/events?'+q);
 ES.addEventListener('you',e=>{const o=JSON.parse(e.data);cfg.pos=o.pos;renew(o.v)});
 ES.onmessage=e=>{const o=JSON.parse(e.data);if(!off){off={v:o.now-performance.now()/1000,to:0};off.to=off.v}W=o.W;lastMsg=performance.now();dead=0;$('nolink').hidden=true};
 ES.onerror=()=>{if(!dead)dead=performance.now();if(ES.readyState===2)setTimeout(()=>{if(!$('stage').hidden)connect()},2000)}}
async function ping(){if($('stage').hidden)return;const t0=performance.now()/1000;try{const r=await post('/ping',{id:me}),t1=performance.now()/1000;sample(t0,t1,r.t);bad=0;if(!r.ok&&performance.now()-lastMsg>3000&&!(ES&&ES.readyState===0))connect()}catch{if(++bad>1&&!dead)dead=performance.now()}}
async function start(full){look=cfg.look;me=newId();off=null;best=[];W=null;view=null;vkey='';bad=dead=0;if(look===4&&!window.ART3D){try{for(const s of['three.min.js','art3d.js'])await new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)})}catch{look=3}}
 $('setup').hidden=true;$('stage').hidden=false;if(full&&document.documentElement.requestFullscreen)try{await document.documentElement.requestFullscreen()}catch{}
 connect();ping();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function stop(){post('/leave',{id:me}).catch(()=>{}).then(poll);if(ES)ES.close();ES=null;cancelAnimationFrame(raf);$('stage').hidden=true;$('setup').hidden=false;if(document.fullscreenElement)document.exitFullscreen();row.ms=[]}
let prev=0,acc=0,cnt=0,fpsT=0,cost=0;
function loop(n){raf=requestAnimationFrame(loop);const want=cfg.fps||(look===4?30:24);if(n-prev<1000/want-4)return;prev=n;
 if(dead&&n-dead>1800)$('nolink').hidden=false;if(!W)return;if(off)off.v+=Math.max(-.004,Math.min(.004,off.to-off.v));
 const m=W.ms.find(q=>q.id===me);if(!m)return;const D=dims(),cv=$('town'),lk=look;
 const key=JSON.stringify([m.x0,m.w,m.h,m.first,m.last,m.blds,lk,D.DW,D.DH]);const t0=performance.now();
 if(key!==vkey){vkey=key;const ppm=1/D.mm,k=Math.max(1,lk>=3?Math.ceil(ppm/PPM[lk]-.15):Math.round(ppm/PPM[lk])),px=[Math.ceil(D.DW/k),Math.ceil(D.DH/k)];
  if(cv.width!==px[0]||cv.height!==px[1]){cv.width=px[0];cv.height=px[1]}cv.style.width=px[0]*k/D.d+'px';cv.style.height=px[1]*k/D.d+'px';cv.className=lk>=3?'soft':'';
  const o={w:px[0]*k*D.mm,h:px[1]*k*D.mm,px,tier:Math.min(3,lk),x0:m.x0,first:m.first,last:m.last,blds:m.blds};
  const old=$('town3');if(old)old.remove();cv.hidden=false;if(lk===4&&window.ART3D){try{view=ART3D.make(o);view.el.id='town3';view.el.style.cssText=cv.style.cssText+'position:absolute;left:0;bottom:0;pointer-events:none';cv.after(view.el)}catch(e){console.warn('no 3D here, drawing smooth instead',e);look=3;vkey='';return}}else view=A.makeView(o)}
 const st=SIM.stateAt(W,tSrv());(lk===4&&view.three?ART3D:A)[lk===4&&view.three?'draw':'drawView'](view,cv.getContext('2d'),st);
 cost+=performance.now()-t0;cnt++;if(n-fpsT>1000){if(!$('fps').hidden)$('fps').textContent=`${Math.round(cnt*1000/(n-fpsT))} fps, ${(cost/cnt).toFixed(1)} ms per picture, ${cv.width} x ${cv.height}`;fpsT=n;cnt=0;cost=0}}

// ---------- controls
$('form').onsubmit=e=>{e.preventDefault();start(true)};$('back').onclick=stop;$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
let barT=0,kT=0;const show=()=>{$('bar').classList.remove('off');$('stage').classList.remove('idle');clearTimeout(barT);barT=setTimeout(()=>{$('bar').classList.add('off');$('stage').classList.add('idle')},2500)};
$('stage').addEventListener('pointermove',show);
$('town').addEventListener('pointerdown',e=>{const D=dims(),mm=D.mm*D.d;post('/key',{id:me,k:'click',x:e.clientX*mm,y:(innerHeight-e.clientY)*mm-A.BOT}).catch(()=>{})});
// F9 goes back and forth between the town and its settings
addEventListener('keydown',e=>{if(e.key!=='F9'||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();if(e.repeat)return;if($('stage').hidden)$('form').requestSubmit();else stop()});
addEventListener('keydown',e=>{if($('stage').hidden||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='F2'){e.preventDefault();$('fps').hidden=!$('fps').hidden;return}if(e.key.length!==1||e.repeat)return;e.preventDefault();const n=performance.now();if(n-kT<70)return;kT=n;post('/key',{id:me,k:e.key}).catch(()=>{})});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!$('stage').hidden)connect()},500)});
addEventListener('pagehide',()=>{if(!$('stage').hidden)navigator.sendBeacon('/leave',JSON.stringify({id:me}))});
$('name').value=cfg.name;$('inch').value=cfg.inch;$('turn').value=cfg.turn;drawLooks();changed();poll();setInterval(poll,2000);setInterval(ping,2000);setInterval(preview,100);
if(Q.has('pos'))start(false);
// a reload ends full screen, and browsers only allow it again after a key or click
if(wantFull){const ks=['pointerdown','keydown'],off=()=>{wantFull=false;for(const k of ks)removeEventListener(k,again)};
 const again=()=>{if(document.fullscreenElement||$('stage').hidden||!document.documentElement.requestFullscreen)return off();Promise.resolve(document.documentElement.requestFullscreen()).then(off,()=>{})};for(const k of ks)addEventListener(k,again)}
window.__town=()=>({W,off,view,t:tSrv(),me});
}
