// Draws the town for machines that can't run a browser and sends them only the dots that changed.
'use strict';
class Ctx{constructor(c){this.c=c;this.globalAlpha=1;this._f='#000000';this.r=this.g=this.b=0;this.a=255}
 set fillStyle(v){if(v===this._f)return;this._f=v;let q=Ctx.memo.get(v);if(!q){if(v[0]==='#')q=v.length===4?[1,2,3].map(i=>parseInt(v[i]+v[i],16)).concat(255):[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)).concat(255);else{const n=v.slice(v.indexOf('(')+1,-1).split(',').map(Number);q=[n[0],n[1],n[2],n.length>3?Math.round(n[3]*255):255]}if(Ctx.memo.size>5000)Ctx.memo.clear();Ctx.memo.set(v,q)}[this.r,this.g,this.b,this.a]=q}
 get fillStyle(){return this._f}
 fillRect(x,y,w,h){const{width:W,height:H,d}=this.c,x0=Math.max(0,Math.round(x)),y0=Math.max(0,Math.round(y)),x1=Math.min(W,Math.round(x+w)),y1=Math.min(H,Math.round(y+h)),a=this.a*this.globalAlpha/255;if(x1<=x0||y1<=y0||a<=0)return;
  if(a>=.999){const v=(255<<24|this.b<<16|this.g<<8|this.r)>>>0;for(let j=y0;j<y1;j++)d.fill(v,j*W+x0,j*W+x1);return}
  for(let j=y0;j<y1;j++)for(let i=j*W+x0,e=j*W+x1;i<e;i++){const o=d[i],k=1-a;d[i]=((Math.max(o>>>24,a*255)&255)<<24|((o>>>16&255)*k+this.b*a)<<16|((o>>>8&255)*k+this.g*a)<<8|((o&255)*k+this.r*a))>>>0}}
 clearRect(x,y,w,h){const{width:W,height:H,d}=this.c,x0=Math.max(0,Math.round(x)),x1=Math.min(W,Math.round(x+w)),y1=Math.min(H,Math.round(y+h));if(x1>x0)for(let j=Math.max(0,Math.round(y));j<y1;j++)d.fill(0,j*W+x0,j*W+x1)}
 drawImage(s,x,y){const{width:W,height:H,d}=this.c,sw=s.width,sh=s.height,q=s.d;x=Math.round(x);y=Math.round(y);if(s.solid===undefined&&sw===W&&sh===H&&!x&&!y){let t=1;for(let i=0;i<q.length;i++)if(q[i]>>>24<255){t=0;break}s.solid=t}if(s.solid&&!x&&!y&&sw===W&&sh===H){d.set(q);return}
  const a=Math.max(0,-x),b=Math.min(sw,W-x);for(let j=Math.max(0,-y),e=Math.min(sh,H-y);j<e;j++){let i=j*sw+a,o=(j+y)*W+x+a;for(let k=a;k<b;k++,i++,o++){const v=q[i],al=v>>>24;if(al===255)d[o]=v;else if(al){const p=d[o],f=al/255,g=1-f;d[o]=((Math.max(p>>>24,al))<<24|((p>>>16&255)*g+(v>>>16&255)*f)<<16|((p>>>8&255)*g+(v>>>8&255)*f)<<8|((p&255)*g+(v&255)*f))>>>0}}}}
 getImageData(x,y,w,h){return{data:new Uint8Array(this.c.d.buffer,0,w*h*4)}}
 save(){}restore(){}}
Ctx.memo=new Map();
class Canvas{constructor(w,h){this.width=w;this.height=h;this.d=new Uint32Array(w*h);this.x=null}getContext(){return this.x||(this.x=new Ctx(this))}}

const PPM=[.57,1.22,2.08];
module.exports=({W,join,drop,log,now,SIM,ART})=>{ART.useCanvas((w,h)=>new Canvas(w,h));
 return(p,u,req,res)=>{if(p!=='/tiny/feed')return false;const q=u.searchParams,look=Math.max(0,Math.min(2,parseInt(q.get('look'))||0));q.set('look',look);
  let m;const pipe={write(){},end(){res.destroy()}};m=join(q,pipe);if(!m){res.writeHead(400);res.end();return true}
  const pw=Math.max(64,Math.min(4096,+q.get('w')||1024)),ph=Math.max(64,Math.min(4096,+q.get('h')||576)),ppm=pw/m.w,k=Math.max(1,Math.round(ppm/PPM[look])),w=Math.ceil(pw/k),h=Math.ceil(ph/k),fps=Math.max(2,Math.min(30,+q.get('fps')||[12,12,10][look]));
  res.writeHead(200,{'content-type':'application/octet-stream','cache-control':'no-store','connection':'close'});req.socket.setNoDelay(true);const H=Buffer.alloc(10);H.write('TT1\n',0,'latin1');H.writeUInt16LE(w,4);H.writeUInt16LE(h,6);H.writeUInt16LE(k,8);res.write(H);
  const c=new Canvas(w,h),g=c.getContext(),old=new Int32Array(w*h).fill(-1),out=Buffer.alloc(w*h*6+64);let view=null,vk='',sent=0,bytes=0,ms=0,t1=now();
  const timer=setInterval(()=>{if(res.writableLength>60000)return;const S=W(),o=S.ms.find(x=>x.id===m.id);if(!o)return;const a=performance.now(),key=JSON.stringify([o.x0,o.first,o.last,o.blds]);
   if(key!==vk){vk=key;view=ART.makeView({w:w*k/ppm,h:h*k/ppm,px:[w,h],tier:look,x0:o.x0,first:o.first,last:o.last,blds:o.blds})}
   ART.drawView(view,g,SIM.stateAt(S,now()));
   // [skip u16][count u16][count x rgb565] ...
   let n=4,i=0;const d=c.d,N=d.length,c16=v=>(v&248)<<8|(v>>>8&252)<<3|(v>>>19&31);while(i<N){let s=i;while(i<N&&i-s<65535&&c16(d[i])===old[i])i++;if(i>=N)break;const skip=i-s,at=n;n+=4;let j=i,same=0;while(j<N&&j-i<65000){const v=c16(d[j]);if(v===old[j]){if(++same>3)break}else same=0;old[j]=v;out.writeUInt16LE(v,n);n+=2;j++}if(same>3){j-=3;n-=6}out.writeUInt16LE(skip,at);out.writeUInt16LE(j-i,at+2);i=j}
   out.writeUInt32LE(n-4,0);ms+=performance.now()-a;sent++;bytes+=n;res.write(Buffer.from(out.subarray(0,n)));
   if(now()-t1>60){log(`${m.name}: ${(sent/(now()-t1)).toFixed(1)} pictures/s, ${(bytes/1024/(now()-t1)).toFixed(0)} kB/s, ${(ms/sent).toFixed(1)} ms each`);t1=now();sent=bytes=ms=0}},1000/fps);
  req.on('data',()=>{m.seen=now()}); // the client sends one byte a second to say it is alive
  res.on('close',()=>{clearInterval(timer);if(m.res===pipe&&!m.gone)drop(m,'connection closed')});return true}};
