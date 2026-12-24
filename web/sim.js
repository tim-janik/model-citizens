// Motion shared by the server and every screen. Everything is a function of the server's clock,
// so the screens only need to agree on the time.
(function(root){
const segAt=(plan,t)=>{let s=null;for(const q of plan){if(q.t<=t)s=q;else break}return s};
const trainAt=(plan,t)=>{const s=plan&&segAt(plan,t);if(!s||s.end)return null;const d=t-s.t;return s.x+s.v*d+.5*s.a*d*d};
const trainV=(plan,t)=>{const s=plan&&segAt(plan,t);return!s||s.end?0:s.v+s.a*(t-s.t)};
const walkAt=(w,t)=>w.x+w.v*(Math.max(w.t,Math.min(t,w.e))-w.t);
const ascii=s=>String(s||'').toUpperCase().replace(/Ä/g,'AE').replace(/Ö/g,'OE').replace(/Ü/g,'UE').replace(/ß|ẞ/g,'SS').replace(/[^A-Z0-9:.\-+\/!? ]/g,' ').trim();
const FOOD=['pizza','waffle','coffee']; // modes of people who have something in their hand
const two=n=>String(n).padStart(2,'0');
// what one screen needs to draw at server time t (seconds)
function stateAt(W,t){const d=new Date(W.epoch+t*1000),loc=new Date(d.getTime()+W.tz*60000),hour=loc.getUTCHours(),min=loc.getUTCMinutes();
 const jump=W.evs.find(e=>e.k==='jump'&&t>=e.t&&t<e.t+3),la=W.evs.filter(e=>e.k==='launch'&&t>=e.t&&t<e.t+23).pop(),ty=W.evs.filter(e=>e.k==='type'&&t>=e.t&&t<e.t+9).pop();
 const talk=W.bof?W.ws.filter(w=>w.m==='bof'):[],voice=talk[Math.floor(t/2.4)%talk.length],aid=W.ws.some(w=>w.m==='aid'); // who speaks in a small session; is the medic there?
 const walkers=[];for(const w of W.ws){if(w.m==='hid')continue;const x=walkAt(w,t),mv=t<w.e&&w.v!==0,dn=w.m==='dance',beat=t*2+w.c*.25,st=w.m==='run'?25:17.5;
  walkers.push({c:w.c,x,foot:w.f,d:dn&&Math.floor(beat/4)%2?-w.d:w.d,still:!mv&&!dn,ph:dn?(t+w.c*.17)%1:mv?((x*w.d/st)%1+1)%1:(t*.45+w.c*.17)%1,hop:jump?Math.abs(Math.sin((t-jump.t)*7+w.c))*9:w.m==='party'?Math.abs(Math.sin(t*6+w.c))*5:dn?Math.abs(Math.sin(beat*Math.PI))*3:0,eat:FOOD.includes(w.m)?w.m:w.g&&t<w.gt?w.g:'',sit:w.m==='hurt',ask:w.m==='q'&&w.q===0&&!mv?'?':w.m==='hurt'?(aid?'OK':'+'):w===voice&&t%2.4>.4?'...':''})}
 const live=W.ms.filter(m=>!m.lost),rows=live.map((m,i)=>{const k=new Date(loc.getTime()+(i+1)*60000);return[two(k.getUTCHours())+':'+two(k.getUTCMinutes()),ascii(m.name)||'SCREEN','GL '+(i%3+1)]});
 if(rows.length>4){const o=Math.floor(t/6)%(rows.length);rows.push(...rows.splice(0,o))}
 {const k=new Date(loc.getTime()+(live.length+1)*60000);if(rows.length<4)rows.push([two(k.getUTCHours())+':'+two(k.getUTCMinutes()),'MOUNTAIN','GL 1'])}
 return{t,L:W.L,X:q=>trainAt(W.train,q),walkers,rows,hour,min,clock:two(hour)+':'+two(min),launch:la?t-la.t:null,word:ty?ty.s:'',party:W.ws.some(w=>w.m==='party'),pizza:W.ws.some(w=>w.m==='pizza'),waffle:W.ws.some(w=>w.m==='waffle'),bof:W.bof&&t<W.bof.end?W.bof:null,angels:W.evs.some(e=>e.k==='angel'&&t>=e.t&&t<e.t+15),ducks:W.evs.filter(e=>e.k==='duck'&&t<e.t+17),storm:W.evs.some(e=>e.k==='storm'&&t>=e.t&&t<e.t+12)}}
const A={segAt,trainAt,trainV,walkAt,stateAt,ascii};if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.SIM=A;
})(typeof globalThis!=='undefined'?globalThis:this);
