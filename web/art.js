// Model Citizens: everything that is drawn in 2D. Works in a browser and, for the two coarse styles, in Node.
(function(root){
const GAP=34,BOT=26;
const PAL16=['#10131f','#2a2f52','#4a4a8c','#8a6fa8','#e08a7a','#ffc48a','#ffe9a8','#f2b632','#d6402b','#7a2a2a','#2f6b4f','#5fae7a','#3f86b5','#a9cfe6','#ffffff','#8d96a8'];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hx=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return hx(A.map((v,i)=>v+(B[i]-v)*t))};
const dk=(c,t=.25)=>mix(c,'#1a1840',t), lt=(c,t=.25)=>mix(c,'#fff3dc',t);
const P16=PAL16.map(rgb), memo={};
function near(h){ if(memo[h])return memo[h]; const c=rgb(h);let b=0,bd=1e9;
 P16.forEach((p,i)=>{const d=.3*(p[0]-c[0])**2+.59*(p[1]-c[1])**2+.11*(p[2]-c[2])**2;if(d<bd){bd=d;b=i}});return memo[h]=PAL16[b];}
const five=h=>hx(rgb(h).map(v=>Math.round(v/255*31)/31*255));
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

class Pen{
 constructor(ctx,tier){this.g=ctx;this.t=tier;this.aa=tier>=3;this.ox=0;this.oy=0;this.s=1;this.f=1}
 at(ox,oy,s,f=1){const p=Object.create(Pen.prototype);Object.assign(p,this,{ox,oy,s,f});return p}
 sub(x,y,k,f=1){return this.at(this.X(x),this.Y(y),this.s*k,this.f*f)}
 X(x){return this.ox+x*this.s*this.f} Y(y){return this.oy-y*this.s}
 c(h){return h[0]!=='#'||h.length>7?h:this.t===0?near(h):this.t===1?five(h):h}
 rect(x,y,w,h,c){const g=this.g;g.fillStyle=this.c(c);let a=this.X(x),b=this.X(x+w),t=this.Y(y+h),d=this.Y(y);if(a>b)[a,b]=[b,a];
  if(this.aa){g.fillRect(a,t,b-a,d-t);return}
  a=Math.round(a);b=Math.round(b);t=Math.round(t);d=Math.round(d);if(b<=a)b=a+1;if(d<=t)t=d-1;g.fillRect(a,t,b-a,d-t)}
 rr(x,y,w,h,r,c){if(!this.aa){const q=Math.min(r,w/2,h/2);if(q*this.s<1){this.rect(x,y,w,h,c);return}
   this.rect(x+q*.5,y,w-q,h,c);this.rect(x,y+q*.5,w,h-q,c);if(q*this.s>3){this.ell(x+q,y+q,q,q,c);this.ell(x+w-q,y+q,q,q,c);this.ell(x+q,y+h-q,q,q,c);this.ell(x+w-q,y+h-q,q,q,c)}return}
  const g=this.g;g.fillStyle=this.c(c);let a=this.X(x),b=this.X(x+w);if(a>b)[a,b]=[b,a];g.beginPath();g.roundRect(a,this.Y(y+h),b-a,h*this.s,Math.min(r*this.s,(b-a)/2,h*this.s/2));g.fill()}
 ell(cx,cy,rx,ry,c){const g=this.g;g.fillStyle=this.c(c);const X=this.X(cx),Y=this.Y(cy);rx*=this.s;ry*=this.s;
  if(this.aa){g.beginPath();g.ellipse(X,Y,rx,ry,0,0,7);g.fill();return}
  if(rx<.8&&ry<.8){g.fillRect(Math.floor(X),Math.floor(Y),1,1);return}
  for(let y=Math.floor(Y-ry);y<=Y+ry;y++){const k=1-((y+.5-Y)/ry)**2;if(k<=0)continue;const q=rx*Math.sqrt(k);const a=Math.round(X-q),b=Math.round(X+q);if(b>a)g.fillRect(a,y,b-a,1)}}
 poly(pts,c){const g=this.g;g.fillStyle=this.c(c);const q=pts.map(([x,y])=>[this.X(x),this.Y(y)]);
  if(this.aa){g.beginPath();q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();return}
  const ys=q.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){const c=y+.5,xs=[];q.forEach((p,i)=>{const r=q[(i+1)%q.length];if((p[1]<=c)!==(r[1]<=c))xs.push(p[0]+(c-p[1])/(r[1]-p[1])*(r[0]-p[0]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const a=Math.round(xs[i]),b=Math.round(xs[i+1]);if(b>a)g.fillRect(a,y,b-a,1)}}}
 line(x1,y1,x2,y2,w,c){const g=this.g;const a=this.X(x1),b=this.Y(y1),d=this.X(x2),e=this.Y(y2);w*=this.s;
  if(this.aa){g.strokeStyle=this.c(c);g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.stroke();return}
  g.fillStyle=this.c(c);const n=Math.ceil(Math.max(Math.abs(d-a),Math.abs(e-b)))||1,W=Math.max(1,Math.round(w));
  for(let i=0;i<=n;i++){const x=a+(d-a)*i/n,y=b+(e-b)*i/n;g.fillRect(Math.round(x-W/2),Math.round(y-W/2),W,W)}}
 glow(x,y,r,c,al=.5){const g=this.g,X=this.X(x),Y=this.Y(y),R=r*this.s;
  if(this.aa||this.t===2){const q=rgb(c);const G=this.aa?g.createRadialGradient(X,Y,0,X,Y,R):{addColorStop(){}};G.addColorStop(0,`rgba(${q},${al})`);G.addColorStop(.4,`rgba(${q},${al*.35})`);G.addColorStop(1,`rgba(${q},0)`);if(this.aa)g.fillStyle=G;
   if(this.aa){g.fillRect(X-R,Y-R,2*R,2*R);return}
   for(let k=6;k>0;k--){g.fillStyle=`rgba(${q},${al*.13})`;const rr=R*k/6;for(let y=Math.floor(Y-rr);y<=Y+rr;y++){const h=1-((y+.5-Y)/rr)**2;if(h<=0)continue;const w=rr*Math.sqrt(h);g.fillRect(Math.round(X-w),y,Math.round(2*w),1)}}return}
  const q=rgb(this.c(c));for(let y=Math.floor(Y-R);y<=Y+R;y++)for(let x=Math.floor(X-R);x<=X+R;x++){const d=Math.hypot(x+.5-X,(y+.5-Y))/R;if(d<1&&(1-d)*al>BAY[(y&3)*4+(x&3)]){g.fillStyle=`rgb(${q})`;g.fillRect(x,y,1,1)}}}
}
// ---------- 3x5 pixel font
const F3={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55553',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247','0':'75557','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34757','7':'71122','8':'75757','9':'75716',':':'02020','.':'00002','-':'00700','>':'42124','!':'22202','?':'61202','+':'02720','/':'11244',' ':'00000'};
function text3(g,str,x,y,k,c){g.fillStyle=c;x=Math.round(x);y=Math.round(y);for(const ch of str.toUpperCase()){const f=F3[ch]||F3['?'];for(let r=0;r<5;r++)for(let i=0;i<3;i++)if(+f[r]>>(2-i)&1)g.fillRect(x+i*k,y+r*k,k,k);x+=4*k}}
const w3=(s,k)=>(s.length*4-1)*k;

const SKY=[[10,'#ffd3a0'],[34,'#ffb98f'],[58,'#e58f90'],[84,'#a673a4'],[112,'#63569a'],[145,'#343a78'],[195,'#1b2250']];
function skyAt(y){if(y<=SKY[0][0])return SKY[0][1];for(let i=1;i<SKY.length;i++)if(y<SKY[i][0])return mix(SKY[i-1][1],SKY[i][1],(y-SKY[i-1][0])/(SKY[i][0]-SKY[i-1][0]));return SKY[SKY.length-1][1]}
const hillFar=x=>44+15*Math.sin(x/61+1.2)+9*Math.sin(x/27+.4)+4*Math.sin(x/11);
const hillMid=x=>26+8*Math.sin(x/83+2.4)+5*Math.sin(x/33+2);
function hills(p,S){const g=p.g,[W,H]=S.px;
 for(let x=0;x<W;x++){const wx=S.x0+(x+.5)/p.s;const f=hillFar(wx),m=hillMid(wx);
  let y=p.Y(f),ym=p.Y(m),yg=p.Y(10);if(!p.aa){y=Math.round(y);ym=Math.round(ym);yg=Math.round(yg)}
  const cap=clamp((f-44)/3,0,7+3*Math.sin(wx/4.1)+2*Math.sin(wx/1.7));
  g.fillStyle=p.c('#7d6ba6');g.fillRect(x,y,1,yg-y);
  if(cap>0){g.fillStyle=p.c('#f3dfe6');g.fillRect(x,y,1,p.aa?cap*p.s:Math.round(cap*p.s))}
  g.fillStyle=p.c(p.t===0?'#a9cfe6':'#b4b7de');g.fillRect(x,ym,1,yg-ym);}}
const CIT=[
 {n:'Pixel', skin:'#f1b48a',hair:'#5a2e1e',top:'#d6402b',leg:'#2a2f52',hat:'beanie',hc:'#f2b632',acc:'pack', ac:'#2f6b4f'},
 {n:'Root',  skin:'#8a5638',hair:'#1c1420',top:'#f2b632',leg:'#3a3550',hat:'phones',hc:'#ffffff',acc:'laptop',ac:'#8d96a8'},
 {n:'Ada',   skin:'#f6c7a4',hair:'#c9532c',top:'#3f86b5',leg:'#7a2a2a',hat:'bun',hc:'#c9532c',acc:'balloon',ac:'#d6402b'},
 {n:'Patch', skin:'#e2a172',hair:'#2b2b33',top:'#5fae7a',leg:'#2a2f52',hat:'cone',hc:'#f07a2c',acc:'none',ac:'#ffffff'},
 {n:'Nox',   skin:'#b97a52',hair:'#22202c',top:'#2b2b3c',leg:'#4a4a8c',hat:'hood',hc:'#2b2b3c',acc:'cable',ac:'#f07a2c'},
 {n:'Mops',  skin:'#f8d2b4',hair:'#ead07a',top:'#e08a7a',leg:'#4a4a8c',hat:'cat',hc:'#8a6fa8',acc:'sled',ac:'#f2b632',kid:1},
 {n:'Opa Bit',skin:'#f1bf9a',hair:'#eef0f6',top:'#7a5a3c',leg:'#3a3550',hat:'top',hc:'#2a2f52',acc:'cane',ac:'#5a3a26'},
 {n:'Blink', skin:'#6b412c',hair:'#1c1420',top:'#8a6fa8',leg:'#2f6b4f',hat:'antenna',hc:'#8d96a8',acc:'flag',ac:'#5fae7a'},
 {n:'Lumi', skin:'#b97a52',hair:'#2b1d1a',top:'#2f9a8f',leg:'#7a2a2a',hat:'bun',hc:'#f2b632',acc:'pack',ac:'#d6402b'},
 {n:'Null', skin:'#f3c19c',hair:'#c9532c',top:'#d6402b',leg:'#3a3550',hat:'hood',hc:'#d6402b',acc:'laptop',ac:'#8d96a8'},
 {n:'Tick', skin:'#8a5638',hair:'#1c1420',top:'#f07a2c',leg:'#2a2f52',hat:'beanie',hc:'#3f86b5',acc:'balloon',ac:'#f2b632',kid:1},
];
const RES=[ // people who live indoors or wait at the station
 {skin:'#f3c19c',hair:'#2b2b33',top:'#5fae7a',leg:'#2a2f52',hat:'hood',hc:'#5fae7a',acc:'laptop',ac:'#8d96a8'},
 {skin:'#a0673f',hair:'#2b1d1a',top:'#f4f0ff',leg:'#3f86b5',hat:'bun',hc:'#d6402b',acc:'none',ac:'#ffffff'},
 {skin:'#f6cfae',hair:'#e9b04a',top:'#4a4a8c',leg:'#231f3a',hat:'phones',hc:'#f2b632',acc:'none',ac:'#ffffff'},
 {skin:'#6b412c',hair:'#1c1420',top:'#e08a7a',leg:'#7a2a2a',hat:'beanie',hc:'#5fae7a',acc:'none',ac:'#ffffff'},
 {skin:'#f1b48a',hair:'#8a3b1e',top:'#3f86b5',leg:'#2a2f52',hat:'cat',hc:'#f07a2c',acc:'none',ac:'#ffffff',kid:1},
 {skin:'#8a5638',hair:'#1c1420',top:'#f2b632',leg:'#4a4a8c',hat:'beanie',hc:'#d6402b',acc:'none',ac:'#ffffff',kid:1},
 {skin:'#f6c7a4',hair:'#7a4a2a',top:'#2f6b4f',leg:'#3a3550',hat:'beanie',hc:'#8a6fa8',acc:'pack',ac:'#d98a3a'},
 {skin:'#b97a52',hair:'#22202c',top:'#d6402b',leg:'#2a2f52',hat:'bun',hc:'#f2b632',acc:'none',ac:'#ffffff'},
 // the volunteers, in the order of VOL. mark: what is on their clothes
 {skin:'#f3c19c',hair:'#e9b04a',top:'#f4f0ff',leg:'#3f86b5',hat:'halo',hc:'#ffd23f',acc:'wings',ac:'#ffffff'},
 {skin:'#8a5638',hair:'#1c1420',top:'#f7f9ff',leg:'#7a2a2a',hat:'beanie',hc:'#d6402b',acc:'medkit',ac:'#d6402b',mark:'cross'},
 {skin:'#f1b48a',hair:'#2b2b33',top:'#f2b632',leg:'#231f3a',hat:'cap',hc:'#231f3a',acc:'stop',ac:'#d6402b',mark:'vest'},
 {skin:'#6b412c',hair:'#2b1d1a',top:'#8a6fa8',leg:'#2a2f52',hat:'halo',hc:'#ffd23f',acc:'bands',ac:'#f07a2c'},
 {skin:'#e2a172',hair:'#8a3b1e',top:'#2f6b4f',leg:'#3a3550',hat:'cap',hc:'#5fae7a',acc:'dect',ac:'#231f3a'},
 {skin:'#f6cfae',hair:'#7a4a2a',top:'#3f86b5',leg:'#7a2a2a',hat:'chef',hc:'#ffffff',acc:'waffles',ac:'#e9a84a'},
 {skin:'#f7f9ff',hair:'#231f3a',top:'#231f3a',leg:'#f2b632',hat:'none',hc:'#d6402b',acc:'none',ac:'#ffffff',bird:1},
 {skin:'#f8d2b4',hair:'#c9532c',top:'#5fae7a',leg:'#4a4a8c',hat:'beanie',hc:'#f2b632',acc:'car',ac:'#d6402b',kid:1},
 {skin:'#b97a52',hair:'#22202c',top:'#4a4a8c',leg:'#2a2f52',hat:'phones',hc:'#f07a2c',acc:'camera',ac:'#14131f'},
 {skin:'#8a5638',hair:'#1c1420',top:'#e08a7a',leg:'#2a2f52',hat:'cat',hc:'#5fae7a',acc:'car',ac:'#3f86b5',kid:1},
 {skin:'#f1bf9a',hair:'#2b2b33',top:'#7a5a3c',leg:'#231f3a',hat:'beanie',hc:'#2f9a8f',acc:'cup',ac:'#ffffff'}];
const VOL=Object.fromEntries(['angel','medic','guard','bands','dect','baker','penguin','driver','camera','racer','barista'].map((n,i)=>[n,CIT.length+8+i])); // name -> number in ALL
const BANDC=['#d6402b','#f2b632','#5fae7a','#3f86b5'];
const hoop=(p,x,y,rx,ry,w,c,a=0,b=6.2832)=>{const n=Math.max(4,Math.round(14*(b-a)/6.2832)),at=i=>{const q=a+(b-a)*i/n;return[x+rx*Math.cos(q),y+ry*Math.sin(q)]};for(let i=0;i<n;i++)p.line(...at(i),...at(i+1),w,c)}; // an ellipse, or a part of it, as a line
function fig8(p,c,ph,still,sit){ // hand-placed 14px sprite for the 128x72 screen
 const q=p.at(Math.round(p.ox),Math.round(p.oy),1,p.f),R=(x,y,w,h,k)=>q.rect(x,y,w,h,k);
 const k=c.kid?-2:0,s=still?0:Math.floor(ph*4)%4;
 const leg=[[-2,1],[-1,0],[1,-2],[0,-1]][s];
 if(c.bird){R(leg[0]-1,0,3,1,c.leg);R(leg[1],0,3,1,c.leg);R(-4,1,8,8,c.top);R(-3,9,6,5,c.top);R(0,2,4,6,c.skin);R(1,11,2,2,c.skin);R(2,11,1,1,c.top);R(3,10,3,1,c.leg);R(-3,8,7,2,c.hc);R(-3,s%2?4:3,2,4,'#4a4a8c');return}
 const b=s%2&&!still?1:0,y=sit?1:3+b;if(sit){R(-1,0,6,2,c.leg);R(5,0,1,3,'#10131f')}else{R(leg[0],0,2,y,c.leg);R(leg[1],0,2,y,dk(c.leg,.35))}
 R(-2,y,5,5+k,c.top);R(-2,y,1,5+k,dk(c.top,.35));
 const h=y+5+k;
 R(-2,h,5,4,c.skin);R(-3,h+1,2,4,c.hair);R(-2,h+3,5,2,c.hair);R(2,h+1,1,1,'#10131f');
 const a=c.acc;
 if(c.mark==='cross'){R(-1,y+2,3,1,'#d6402b');R(0,y+1,1,3,'#d6402b')}
 if(c.mark==='vest')R(-2,y+2,5,1,'#ffffff');
 if(c.hat==='halo')R(-3,h+7,7,1,'#f2b632');
 if(c.hat==='cap'){R(-3,h+4,6,2,c.hc);R(3,h+4,2,1,c.hc)}
 if(c.hat==='chef'){R(-2,h+4,5,2,'#a9cfe6');R(-3,h+6,7,3,c.hc)}
 if(c.hat==='beanie'){R(-3,h+3,6,2,c.hc);R(-1,h+5,2,1,'#ffffff')}
 if(c.hat==='phones'){R(-2,h+5,4,1,c.hc);R(-1,h+1,1,2,c.hc)}
 if(c.hat==='bun'){R(-4,h+3,2,2,c.hair)}
 if(c.hat==='cone'){const o='#d6402b';R(-3,h+4,7,1,o);R(-2,h+5,5,1,o);R(-2,h+6,5,1,'#ffffff');R(-1,h+7,3,1,o);R(0,h+8,1,2,o)}
 if(c.hat==='hood'){R(-3,h,2,5,c.hc);R(-2,h+3,5,2,c.hc)}
 if(c.hat==='cat'){R(-3,h+3,6,2,c.hc);R(-3,h+5,1,1,c.hc);R(2,h+5,1,1,c.hc)}
 if(c.hat==='top'){R(-3,h+4,7,1,c.hc);R(-2,h+5,5,3,c.hc);R(-2,h+5,5,1,'#d6402b')}
 if(c.hat==='antenna'){R(0,h+5,1,3,c.hc);R(0,h+8,1,1,(p.time*2|0)%2?'#ffe9a8':'#d6402b')}
 if(a==='pack')R(-4,y+1,2,4,c.ac);
 if(a==='laptop'){R(1,y+2,4,1,c.ac);R(4,y+3,1,2,'#a9cfe6')}else if(!still)R([2,1,-1,1][s],y+1,1,3,dk(c.top,.2));
 if(a==='balloon'){R(3,y+3,1,8,'#ffffff');R(2,y+11,4,4,c.ac);R(3,y+10,2,1,c.ac);R(4,y+13,1,1,'#ffffff')}
 if(a==='cable'){R(-5,y,3,4,'#d6402b');R(-4,y+1,1,2,'#10131f')}
 if(a==='sled'){R(-6,y+1,4,1,'#7a2a2a');R(-14,0,9,1,'#7a2a2a');R(-13,1,6,3,c.ac);R(-14,3,1,1,c.ac);R(-10,4,4,3,c.ac);R(-6,4,1,1,'#d6402b');R(-8,5,1,1,'#10131f')}
 if(a==='cane')R(4,0,1,6,c.ac);
 if(a==='wings'){R(-5,y+1,3,5,'#ffffff');R(-7,y+3,2,5,'#ffffff');R(-6,y+1,2,2,'#a9cfe6')}
 if(a==='medkit'){R(2,1,5,5,c.ac);R(4,2,1,3,'#ffffff');R(3,3,3,1,'#ffffff')}
 if(a==='stop'){R(4,y+1,1,6,'#ffffff');R(4,y+7,5,5,c.ac);R(5,y+9,3,1,'#ffffff')}
 if(a==='bands'){R(2,y+4,6,1,'#10131f');for(let i=0;i<3;i++)R(3+i*2,y,1,4,BANDC[i])}
 if(a==='dect'){R(1,h,2,4,c.ac);R(1,h+4,1,3,c.ac);R(1,h+7,1,1,(p.time*2|0)%2?'#ffe9a8':'#5fae7a')}
 if(a==='waffles'){R(1,y+3,8,1,'#8d96a8');R(2,y+4,6,2,'#f2b632');R(4,y+4,1,2,'#7a2a2a');R(6,y+4,1,2,'#7a2a2a')}
 if(a==='car'){R(-6,1,13,4,c.ac);R(-6,4,13,1,lt(c.ac,.4));R(-5,0,3,3,'#10131f');R(3,0,3,3,'#10131f');R(5,5,1,2,'#a9cfe6');R(6,3,1,1,'#ffe9a8')}
 if(a==='camera'){R(3,h,5,3,'#10131f');R(8,h,1,3,'#a9cfe6');R(4,h+3,2,1,'#d6402b')}
 if(a==='cup'){R(2,y+2,3,3,c.ac);R(5,y+3,1,1,c.ac);R(3,y+4,1,1,'#7a2a2a')}
 if(a==='flag'){R(4,y+1,1,15,'#10131f');R(-2,y+12,6,4,c.ac);R(0,y+13,2,2,'#ffffff')}
}
function penguin(q,ph,still,d,scarf='#d6402b'){ // figure units. The mascot of the town, also as a big balloon
 const tau=6.283,K='#231f3a',L='#3f3a5c',W='#f7f9ff',Y='#f2b632',s=still?0:Math.sin(ph*tau),x=s*1.1,b=still?Math.sin(ph*tau)*.2:Math.abs(s)*.8;
 for(const[k,f]of[[-1,-s],[1,s]])q.ell(k*2.6+1+f*2,1+Math.max(0,f)*1.2,3.6,1.5,k<0?dk(Y):Y);
 q.poly([[-6,5+b],[-11,2.4+b],[-6,2+b]],K);q.ell(x*.5,10.6+b,8,9.6,K);q.ell(2+x*.5,9.6+b,6,7.9,W);
 q.ell(.6+x,21.8+b,6.2,6,K);q.ell(3.4+x,22.4+b,3,3.4,W);q.ell(4.6+x,22.6+b,1,1.5,K);if(d>2)q.ell(4.9+x,23.2+b,.35,.45,W);
 q.poly([[4.6+x,20.6+b],[11.4+x,19+b],[4.8+x,17.4+b]],Y);if(d>1)q.poly([[5+x,18.6+b],[11.4+x,19+b],[4.8+x,17.4+b]],'#d98a2a');
 q.rr(-4.8+x,14.4+b,10.6,2.9,1.3,scarf);q.rr(-6.4+x,9.6+b,2.8,6,1.1,dk(scarf));
 q.poly([[-4.4,14+b],[-1.4,13+b],[-1.8-s*1.6,5.4+b],[-5.4-s*1.6,6.4+b]],L)}
function figN(p,c,ph,still,d,sit){ // d 1..3 detail. p: unit scale
 if(c.bird){penguin(p,ph,still,d,c.hc);return}
 const tau=6.283,O='#231f3a',sh=k=>dk(k,.28),hi=k=>lt(k,.22);
 const sw=still?0:Math.sin(ph*tau)*4.6,l1=still?0:Math.max(0,Math.cos(ph*tau))*2.2,l2=still?0:Math.max(0,-Math.cos(ph*tau))*2.2;
 const a=c.acc,bob=still||a==='car'?Math.sin(ph*tau)*.25:Math.abs(Math.cos(ph*tau))*1.1, K=c.kid?.78:1;
 const q=p.sub(0,sit?-6.2*K:0,K);
 const leg=(dx,l,k)=>{q.line(dx>0?.8:-.8,7.4+bob,dx*.55+.2,3.6+l*.8,3.1,k);q.line(dx*.55+.2,3.6+l*.8,dx,1.6+l,2.9,k);
  q.rr(dx-1.7,l,4.8,2.2,1,'#2b2438');if(d>1)q.rect(dx-1.7,l,4.8,.6,'#efe9f5')};
 const arm=(hx_,hy,k,w=2.7)=>{q.line(-.3,14.4+bob,(hx_)*.5-.4,(14+hy)/2+bob-.4,w,k);q.line((hx_)*.5-.4,(14+hy)/2+bob-.4,hx_,hy+bob,w*.92,k);q.ell(hx_+.2,hy+bob-.5,1.35,1.35,c.skin)};
 const b=bob;
 // behind
 if(a==='wings'){const w=Math.sin(ph*tau)*1.4;q.poly([[-2,16+b],[-9,23+b+w],[-15.6,21.6+b+w],[-16.6,14+b+w*.5],[-11,7.4+b],[-3,8+b]],c.ac);q.poly([[-3,8+b],[-11,7.4+b],[-16.4,13+b+w*.5],[-9,11.6+b]],'#b4c0e2');if(d>1)for(const k of[0,1,2])q.line(-5,14-k*1.6+b,-13.6+k,19-k*3.6+b+w*.7,.5,'#b4c0e2')}
 if(a==='sled'){q.line(-1,9+b,-12,4,.5,'#5a3a26');q.rect(-27,1.2,15,1.3,'#a5482f');q.line(-13,1.4,-11,4,1.1,'#a5482f');q.rect(-25,0,1.2,1.6,'#5a3a26');q.rect(-16,0,1.2,1.6,'#5a3a26');duck(q.sub(-20,2.4,.62),d)}
 if(a==='flag'){q.line(5.2,6,5.2,46,.9,'#b9bfcc');const w=Math.sin(p.time*8)*.8;q.poly([[5,46],[-8,45+w],[-8,36.6-w],[5,37]],c.ac);q.rect(-3.3,39.2,3.6,3.6,'#ffffff')}
 if(a==='balloon'){const w=Math.sin(p.time*2.1)*1.2;q.line(4.2,11+b,7+w,33,.35,'#ffffff');q.ell(7+w,38.5,5,5.8,c.ac);q.poly([[7+w,33.4],[5.8+w,31.8],[8.2+w,31.8]],c.ac);q.ell(5+w,40.6,1.4,1.9,hi(hi(c.ac)))}
 if(!still||a!=='laptop')arm(still?-1.6:sw*-.95,still?8:8.6,sh(c.top));
 if(sit)for(const[y,k]of[[8.9,sh(c.leg)],[8,c.leg]]){q.line(0,y,10,y-.2,3.2,k);q.rr(9.6,y-1.8,2.6,5.2,1,'#2b2438')}
 else if(a!=='car'){leg(still?-1.6:-sw,l2,sh(c.leg));leg(still?1.8:sw,l1,c.leg)}
 if(a==='pack'){q.rr(-8.6,6.6+b,5,9.4,1.8,c.ac);q.rr(-8.6,7+b,3.6,4,1.2,sh(c.ac));if(d>1)q.rect(-7.6,14+b,2.6,.7,hi(c.ac))}
 if(a==='cable'){q.ell(-5.4,11+b,4.2,4.4,c.ac);q.ell(-5.4,11+b,2.6,2.8,sh(c.ac));q.ell(-5.4,11+b,1.3,1.4,c.top)}
 // torso
 q.rr(-4.6,6+b,9.4,10.6,3,c.top);q.rr(-4.6,6+b,3.2,10,2,sh(c.top));q.rect(-4.4,6+b,9,1.2,sh(c.top));
 if(d>1){q.rect(1,7.6+b,3,2.6,hi(c.top));q.rect(1,10+b,3,.5,sh(c.top))}
 if(c.mark==='cross'){q.rect(-1.6,10.2+b,5.8,1.9,'#d6402b');q.rect(.4,8.2+b,1.9,5.9,'#d6402b')}
 if(c.mark==='vest'){q.rect(-4.6,9+b,9.3,1.6,'#f7f9ff');q.rect(-4.6,12+b,9.3,.8,'#f07a2c')}
 // head
 const hy=21.6+b;
 if(c.hat==='bun'){q.ell(-5.6,hy+3.6,2.7,2.7,c.hair);q.ell(-3.2,hy-1,3,4.6,sh(c.hair))}
 q.ell(.6,hy,6.1,5.7,c.skin);q.ell(-1.8,hy-1.4,3.4,4,mix(c.skin,c.hair,.18));
 if(d>2){q.g.globalAlpha=.35;q.ell(3.6,hy-2,1.5,1.1,'#e5604d');q.g.globalAlpha=1}else if(d>1)q.rect(2.8,hy-2.2,1.5,.9,mix(c.skin,'#e5604d',.45));
 q.ell(-2.6,hy+.6,3.3,4.6,c.hair);q.ell(-.2,hy+3.7,5.5,2.9,c.hair);
 if(d>2){q.ell(3.4,hy-.1,1.0,1.55,'#231f3a');q.ell(3.75,hy+.45,.36,.45,'#ffffff');q.ell(6.4,hy-1.2,.75,.65,mix(c.skin,'#c0563c',.3));q.line(3.6,hy-3,5,hy-2.8,.45,'#7a2f2a')}
 else{q.rect(3,hy-1.2,d>1?1.4:1.2,2.5,O);if(d>1)q.rect(3.9,hy+.5,.6,.6,'#ffffff');q.rect(6.2,hy-1.5,.9,1.1,mix(c.skin,'#c0563c',.3))}
 const H=c.hc;
 if(c.hat==='beanie'){q.ell(.1,hy+3.3,6.2,4,H);q.rect(-6,hy+1.4,12.4,2.1,hi(H));q.ell(-1,hy+8,1.9,1.9,'#ffffff');if(d>1)for(let i=-5;i<6;i+=2)q.rect(i,hy+1.4,.6,2.1,sh(H))}
 if(c.hat==='phones'){q.line(-3.4,hy+2,-2.2,hy+6.2,1.1,H);q.line(-2.2,hy+6.2,2.2,hy+6.4,1.1,H);q.line(2.2,hy+6.4,.6,hy+6.6,1.1,H);q.ell(-1.6,hy-.2,2.3,2.8,H);q.ell(-1.6,hy-.2,1.2,1.6,'#d6402b')}
 if(c.hat==='cone'){q.rr(-6.6,hy+3,14,1.6,.7,sh(H));q.poly([[-4.2,hy+4.4],[5,hy+4.4],[1.7,hy+14],[-.7,hy+14]],H);q.poly([[-3,hy+7.4],[3.8,hy+7.4],[2.9,hy+10],[-2,hy+10]],'#ffffff')}
 if(c.hat==='hood'){q.ell(-1.4,hy+.6,6.4,6.4,H);q.ell(2.3,hy-.5,4.5,4.9,c.skin);q.ell(1.8,hy+3.3,4,1.9,c.hair);if(d>2)q.ell(3.4,hy-.1,1,1.5,'#231f3a');else q.rect(3,hy-1.2,1.3,2.4,O);if(d>1){q.line(1.6,14.6+b,1.2,11.6+b,.5,'#ffffff');q.line(3,14.6+b,3.2,11.8+b,.5,'#ffffff')}}
 if(c.hat==='cat'){q.ell(.1,hy+3.1,6.3,4.2,H);q.poly([[-5.4,hy+4.6],[-5,hy+10],[-1.4,hy+6.6]],H);q.poly([[5.6,hy+4.6],[5.2,hy+10],[1.6,hy+6.6]],H);q.rect(-6,hy+1.2,12.4,1.6,hi(H));q.poly([[4.9,hy+6],[4.7,hy+8.4],[3,hy+6.8]],'#e08a7a')}
 if(c.hat==='top'){q.rr(-6.4,hy+3.4,13.4,1.5,.7,H);q.rect(-4,hy+4.6,8.6,7.4,H);q.rect(-4,hy+4.9,8.6,1.7,'#d6402b');q.rect(-4,hy+4.6,2.2,7.4,sh(H));q.ell(4.2,hy-2.9,3.2,1.5,c.hair);}
 if(c.hat==='halo')hoop(q,.4,hy+9.6+Math.sin(ph*tau)*.4,5.8,1.9,1.3,H);
 if(c.hat==='cap'){q.ell(0,hy+3.2,6.2,3.9,H);q.rr(2.6,hy+1.6,7.4,1.5,.7,sh(H))}
 if(c.hat==='chef'){q.rr(-5,hy+3,10.8,3.4,.8,'#d3dcf3');for(const[x,y]of[[-3,8.4],[3.4,8.4],[.2,10]])q.ell(x,hy+y,3.9,3.4,H)}
 if(c.hat==='antenna'){q.line(0,hy+6,0,hy+12,.8,H);const on=Math.floor(p.time*2)%2;q.ell(0,hy+12.8,1.6,1.6,on?'#ffe9a8':'#d6402b');if(on&&d>1)q.glow(0,hy+12.8,7,'#ffd36b',.7);q.rr(-2.2,hy+5.4,4.4,1.4,.5,H)}
 if(d>1&&c.hat!=='hood'){q.rr(-3.8,14.8+b,8.4,2.6,1.2,hi(H==='#ffffff'?'#d6402b':H));q.rr(-5.8,10.8+b,2.6,5.4,1.1,sh(H==='#ffffff'?'#d6402b':H))} // scarf
 // front arm / props
 if(a==='laptop'){arm(4.6,10.4,c.top);q.poly([[3,9.6+b],[10.6,9.6+b],[10.6,10.5+b],[3,10.5+b]],c.ac);q.line(10.4,10+b,12.4,16+b,1,c.ac);if(d>1)q.glow(8.4,13+b,8,'#bfe6ff',.5);q.line(9.8,10.8+b,11.6,15.6+b,.7,'#d8f2ff')}
 else if(a==='balloon')arm(4.4,10.4,c.top);
 else if(a==='medkit'){arm(5,9.6,c.top);q.rect(3,8.2+b,5,1.2,O);q.rr(.2,.8+b,10.6,7.8,1.2,c.ac);q.rect(4.6,1.9+b,1.9,5.6,'#ffffff');q.rect(2.8,3.8+b,5.5,1.9,'#ffffff')}
 else if(a==='stop'){q.line(5.8,9+b,11,19+b,1.1,'#efe9f5');q.ell(12.4,23+b,5,5,'#ffffff');q.ell(12.4,23+b,4,4,c.ac);q.rect(9.8,22.2+b,5.2,1.7,'#ffffff');arm(5.6,11.4,c.top)}
 else if(a==='bands'){for(let i=0;i<4;i++)q.rect(5+i*2.3,5.4+b+(i%2),1.6,7.6,BANDC[i]);q.line(3.6,13+b,13.4,13+b,1,O);arm(4.6,12.6,c.top)}
 else if(a==='dect'){q.line(.2,hy+3,.2,hy+8.6,1.1,c.ac);q.rr(-1.2,hy-5,3.4,8.8,.9,c.ac);q.rect(-.4,hy-.4,1.8,2.2,'#7be0c0');q.ell(.2,hy+9.4,1.2,1.2,Math.floor(p.time*2)%2?'#5fe39a':'#2f6b4f');arm(1.4,16.8,c.top)}
 else if(a==='waffles'){arm(5,11.8,c.top);q.rr(2,12.4+b,15.4,1.4,.6,'#8d96a8');for(let i=0;i<3;i++){const x=3+i*4.6;q.rr(x,13.8+b,4.2,4,.7,c.ac);if(d>1){q.rect(x+1.8,13.8+b,.6,4,'#b9752c');q.rect(x,15.5+b,4.2,.6,'#b9752c')}else q.rect(x+1.6,13.8+b,1,4,'#b9752c')}}
 else if(a==='car'){arm(6,11,c.top);q.line(6,9,8.4,12.4,1,O);q.rr(-12,2.6,25,7.6,2.8,c.ac);q.rect(-11,2.6,23,2,sh(c.ac));if(d>1)q.rect(-9,8.4,18,.9,hi(c.ac));q.line(9.4,10,7.8,14.6,.8,'#d8f2ff');q.ell(12.2,7.2,1.4,1.4,'#ffe9a8');for(const x of[-6.6,7.4])wheel(q,x,3.2,3.3,still?0:-ph*tau,d,'#c9cfe0')}
 else if(a==='camera'){arm(8,16.4,c.top);q.rr(6.4,hy-3.6,10,6.8,1,c.ac);q.rr(16,hy-2.4,3,4.6,.7,'#3a3550');q.rect(18.6,hy-1.8,1,3.4,'#a9cfe6');q.line(8,hy+4.6,14.6,hy+4.6,1.1,c.ac);q.line(8.4,hy+3,8.4,hy+4.6,1,c.ac);q.ell(8.6,hy+1.4,1,1,Math.floor(p.time*2)%2?'#ff6a5a':'#7a2a2a')}
 else if(a==='cup'){arm(5,11.4,c.top);q.ell(9.4,13.2+b,1.7,1.7,c.ac);q.rr(4.2,10.6+b,5,5.2,1.1,c.ac);q.rect(4.6,14.6+b,4.2,1,'#5a3a26')}
 else if(a==='cane'){q.line(5.2,10.4+b,5.2,0,1.1,c.ac);arm(5,10,c.top)}
 else if(a==='flag')arm(4.6,10.6,c.top);
 else if(a==='cable'&&d>0){arm(sw*.8+1,8.8,c.top)}
 else arm(still?2.6:sw*.95+.6,8.6,c.top);
}
function duck(q,d){ // ~20 units long rubber duck
 const Y='#ffc93c',S='#e29a1e';
 q.ell(0,6.5,10,6.2,Y);q.ell(-1,4.6,8.6,4,S);q.ell(-.6,7.2,9,5,Y);q.poly([[-9.6,8],[-12.4,13.4],[-6,11.6]],Y);
 q.ell(5.6,15.6,5.6,5.4,Y);q.ell(4.2,18,2,1.6,'#ffe9a8');q.rr(10,13.6,4.6,2.2,1,'#e8632c');q.rr(10,12.8,3.4,1.2,.5,'#b5451f');
 q.ell(7.6,16.8,1,1.3,'#231f3a');q.ell(-2.6,8,4.6,3,S);q.ell(-2.2,8.8,4.4,2.6,lt(Y,.3));}

function wheel(q,x,y,r,rot,d,c='#c23a28'){q.ell(x,y,r,r,'#231f3a');q.ell(x,y,r*.74,r*.74,c);if(d>0)for(let i=0;i<3;i++){const a=rot+i*2.094;q.line(x,y,x+Math.cos(a)*r*.7,y-Math.sin(a)*r*.7,.8,'#231f3a')}q.ell(x,y,r*.22,r*.22,'#ffe9a8')}
function wag(q,R,d){q.rect(-5,8,6,1.4,'#231f3a');q.rect(1,7,60,2.6,'#231f3a');for(const a of [11,19,43,51])wheel(q,a,4,4,R*1.6,0,'#8d96a8')}
// ---------- helpers on top of the pen
let mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctx2=(c,t)=>c.getContext('2d',t<3?{willReadFrequently:true}:undefined);
// text of a given height in mm, centred on x, baseline y
Pen.prototype.text=function(str,x,y,h,c,al='c'){str=String(str);const g=this.g;
 if(this.aa){g.fillStyle=this.c(c);g.font=`700 ${h*this.s*1.36}px "DejaVu Sans","Liberation Sans",Arial,sans-serif`;g.textAlign=al==='c'?'center':al==='r'?'right':'left';g.textBaseline='alphabetic';g.fillText(str,this.X(x),this.Y(y));return}
 const k=Math.max(1,Math.round(h*this.s/5)),w=w3(str,k);text3(g,str,this.X(x)-(al==='c'?w/2:al==='r'?w:0),this.Y(y)-5*k,k,this.c(c))};
// vertical gradient: smooth, or dithered bands
Pen.prototype.vgrad=function(x,y,w,h,cols){const g=this.g,a=Math.round(this.X(x)),b=Math.round(this.X(x+w)),t=Math.round(this.Y(y+h)),d=Math.round(this.Y(y)),n=cols.length-1;
 if(this.aa){const G=g.createLinearGradient(0,t,0,d);cols.forEach((c,i)=>G.addColorStop(i/n,c));g.fillStyle=G;g.fillRect(a,t,b-a,d-t);return}
 for(let Y=t;Y<d;Y++){const u=(Y+.5-t)/(d-t)*n,i=Math.min(n-1,Math.floor(u)),f=u-i,c0=this.c(cols[i]),c1=this.c(cols[i+1]);g.fillStyle=c0;g.fillRect(a,Y,b-a,1);if(c0!==c1){g.fillStyle=c1;for(let X=a;X<b;X++)if(f>BAY[(Y&3)*4+(X&3)])g.fillRect(X,Y,1,1)}}};
Pen.prototype.cut=function(x,y,w,h,r=0){const g=this.g,a=Math.round(this.X(x)),b=Math.round(this.X(x+w)),t=Math.round(this.Y(y+h)),d=Math.round(this.Y(y)),A=Math.min(a,b),B=Math.max(a,b);g.clearRect(A,t,B-A,d-t);
 const R=r*this.s;for(let j=0;j<R;j++){const q=(B-A)/2*Math.sqrt(1-((j+.5)/R)**2);g.clearRect(Math.round((A+B)/2-q),t-1-j,Math.round(2*q),1)}};
const bricks=(p,x,y,w,h,c1,c2,seed=1)=>{if(p.t===0)return;const bw=p.t===1?7:5,bh=p.t===1?4:3.4;for(let r=0;r*bh<h-bh*.7;r++)for(let i=0;i*bw<w-bw;i++){const k=rnd(seed+r*31+i);if(k>.62)p.rect(x+1+i*bw+(r%2)*bw*.4,y+1+r*bh,bw*.72,bh*.66,k>.81?c1:c2)}};
const snowcap=(p,x0,x1,y,h=3)=>{const st=p.t===0?1/p.s:1;for(let x=x0;x<x1;x+=st)p.rect(x,y,st+.1,h+h*.35*Math.sin(x/5)+h*.25*Math.sin(x/2.1),'#f4f7ff')};
function pine(p,x,y,h,dark){const c=dark?'#25506a':'#2f6b4f',d=dk(c,.35);p.rect(x-h*.04,y,h*.08+.4,h*.16,'#5a3a26');
 for(let i=0;i<3;i++){const b=y+h*(.12+i*.26),w=h*(.3-.075*i),t=b+h*.4;p.poly([[x-w,b],[x+w,b],[x,t]],c);if(p.t>0)p.poly([[x+w*.15,b],[x+w,b],[x,t]],d);p.poly([[x-w*.55,b+h*.17],[x+w*.3,b+h*.2],[x,t]],'#f4f7ff')}}
function lamp(p,x,y,h,g=16){p.rect(x-.7,y,1.6,h,'#2b2640');p.rect(x-2,y,4.2,1.6,'#2b2640');p.rect(x-2.6,y+h+4.4,5.4,1.6,'#2b2640');p.rr(x-2.2,y+h,4.6,4.6,1,'#ffe9a8');p.glow(x+.1,y+h+2,g,'#ffd772',p.t<2?.36:.5)}
function win(p,x,y,w,h,c='#ffd772',fr='#4a2c34'){p.rect(x-.9,y-.9,w+1.8,h+1.8,fr);p.rect(x,y,w,h,c);if(p.t>0||w>8){p.rect(x+w/2-.35,y,.8,h,fr);p.rect(x,y+h*.55,w,.8,fr)}if(p.t>0)p.rect(x-1.6,y-1.8,w+3.2,1.3,'#f4f7ff')}

// ---------- sprites: people and train cars are drawn once per pose and kept
const SPR=new Map();
function trim(c,g,ax,ay,out,oc){const W=c.width,H=c.height,im=g.getImageData(0,0,W,H),D=im.data,A=new Uint8Array(W*H);let x0=W,x1=0,y0=H,y1=0;
 for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j++){const a=D[j*4+3];if(a>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}A[j]=a>200?1:0}
 if(x1<x0)return null;x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(W-1,x1+1);y1=Math.min(H-1,y1+1);
 const o=mkCanvas(x1-x0+1,y1-y0+1),q=ctx2(o,0);
 if(out){q.fillStyle=oc;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const j=y*W+x;if(!A[j]&&((x>0&&A[j-1])||(x<W-1&&A[j+1])||(y>0&&A[j-W])||(y<H-1&&A[j+W])))q.fillRect(x-x0,y-y0,1,1)}}
 q.drawImage(c,-x0,-y0);return{c:o,dx:x0-ax,dy:y0-ay}}
const NPH=12;
function person(p,c,id,x,foot,ph,dir,still,o={}){ // p in mm
 const n=still?4:NPH,f=((Math.floor(ph*n)%n)+n)%n,key=id+'|'+p.t+'|'+p.s.toFixed(3)+'|'+f+(o.sit?'x':still?'s':'w')+(dir>0?'r':'l');let s=SPR.get(key);
 if(s===undefined){const u=p.t===0?1:24/29*p.s,W=Math.ceil(p.t===0?40:90*u),H=Math.ceil(p.t===0?34:64*u),cv=mkCanvas(W,H),g=ctx2(cv,0),bx=Math.round(W*(dir>0?.56:.44)),by=H-4;
  const q=new Pen(g,p.t).at(bx,by,u,dir);q.time=f/n*2;
  if(p.t===0)fig8(q,c,(f+.01)/n,still,o.sit);else figN(q,c,f/n,still,p.t,o.sit);
  s=trim(cv,g,bx,by,p.t>0&&p.t<3,p.c('#231f3a'));if(SPR.size>1400)SPR.clear();SPR.set(key,s)}
 if(!s)return;
 const Y=foot+(o.hop||0);
 if(!o.noshadow){if(p.t===0)p.rect(x-3.6,foot-1.4,7.4,1.4,o.in?'#10131f':'#8a6fa8');else if(o.in)p.rect(x-6,foot-.6,12,.8,'#231f3a');else if(p.aa){p.g.fillStyle='rgba(58,54,110,.28)';p.g.beginPath();p.g.ellipse(p.X(x),p.Y(foot-.2),9*p.s,1.5*p.s,0,0,7);p.g.fill()}else p.ell(x,foot-.3,8,1.3,'#8f97c8')}
 p.g.drawImage(s.c,Math.round(p.X(x))+s.dx,Math.round(p.Y(Y))+s.dy)}

function car(q,i,R){const d=q.t;
 if(i===3){wag(q,R,d);q.rect(3,9.6,56,3.2,'#2f6b4f');duck(q.sub(30,12.4,1.25),d);for(const a of[12,48])q.line(a,10,30+(a<30?-9:9),22,.6,'#f4f7ff');return}
 if(i===2){wag(q,R,d);q.rr(2,8,58,21,2.5,'#2f7fae');q.rect(2,8,58,5,d?'#235f86':'#2a2f52');q.rect(2,13,58,1.2,'#ffe9a8');
  for(let k=0;k<4;k++){const a=6+k*13.2;q.rr(a,15.4,10.6,9.4,1.4,'#ffd772');if(d>0)q.rect(a+5,15.4,.7,9.4,'#c98a2e');const c=RES[k];q.ell(a+3.4,18.6,d?2.2:2,2.6,c.skin);q.rect(a+1.2,20,4.4,1.8,c.hair);q.rect(a+1.4,15.4,4,1.4,c.top)}
  q.rr(0,28,62,2.6,1.2,'#eef3ff');q.rect(2,27.4,58,1,'#1d4d6e');return}
 if(i===1){wag(q,R,d);q.rect(3,9.6,56,2,'#7a5a3c');for(const a of[17,44]){const c=a<30?'#f07a2c':'#e9d24a',e=a<30?'#d9621a':'#cdb42e';q.ell(a,20,10,10,'#8a5a34');q.ell(a,20,8,8,c);if(d>0){q.ell(a,20,6.4,6.4,e);q.ell(a,20,5,5,c)}q.ell(a,20,3.2,3.2,'#8a5a34');q.ell(a,20,1,1,'#231f3a')}return}
 q.rect(2,7,80,3,'#231f3a');q.poly([[80,9.6],[88,1.4],[78,1.4]],'#c23a28');
 for(const a of[30,46,62])wheel(q,a,6.2,6.2,R,d);wheel(q,75,3.6,3.6,R*1.7,d);wheel(q,10,4.4,4.4,R*1.4,d);
 const rx=Math.cos(R)*3.2,ry=-Math.sin(R)*3.2;q.rect(30+rx,6.2+ry-.7,32,1.5,'#d8dbe6');q.line(62+rx,6.2+ry,76,9.6,1.1,'#d8dbe6');
 q.rr(24,10,54,14,3,'#d6402b');q.rect(24,10,54,3.4,'#a12c22');if(d>0)q.rect(26,20.6,50,1.3,'#ee7a5c');
 for(const a of[36,50,64])q.rect(a,10,1.3,14,'#f2b632');
 q.rr(74,9.4,8,15.4,2.4,'#2b2640');q.ell(82,20,2.2,2.2,'#ffe9a8');
 q.poly([[68,24],[74,24],[75.6,34],[66.4,34]],'#2b2640');q.rect(65.6,33.4,10.8,1.8,'#c23a28');
 q.ell(50,24.6,4.6,4,'#f2b632');q.rect(40,24,2.4,4,'#f2b632');
 q.rr(2,10,24,22,1.6,'#b5321f');q.rr(7,20,13,8.6,1,'#ffd772');const dr=CIT[6];q.ell(13.6,22.6,2.8,3,dr.skin);q.rect(10.4,24.6,6.4,2,'#2a2f52');q.rect(10.6,20,6,1.6,dr.top);q.rr(0,31.4,29,2.6,1,'#eef3ff')}
const COFF=[-86,-152,-218,-284],TRAINLEN=290;
function train(p,x,S){const R=x/6.4; // x = nose, local mm, rails at y 12
 for(let i=3;i>=0;i--){const cx=x+COFF[i];if(cx>S.w+8||cx+96<-8)continue;
  const f=((Math.floor(R/6.2832*8)%8)+8)%8,key='car'+i+'|'+p.t+'|'+p.s.toFixed(3)+'|'+f;let s=SPR.get(key);
  if(s===undefined){const W=Math.ceil(106*p.s),H=Math.ceil(54*p.s),cv=mkCanvas(W,H),g=ctx2(cv,0),bx=Math.round(8*p.s),by=H-2;car(new Pen(g,p.t).at(bx,by,p.s),i,f/8*6.2832);s=trim(cv,g,bx,by);SPR.set(key,s)}
  p.g.drawImage(s.c,Math.round(p.X(cx))+s.dx,Math.round(p.Y(12))+s.dy)}
 if(p.t>=2)p.glow(x-2,32,24,'#ffe9a8',.5)}
function smoke(p,S,t,X){ // X(t) = nose in world mm; puffs stay where they were born
 for(let k=Math.floor((t-4.2)/.1);k*.1<t;k++){const tb=k*.1,nx=X(tb);if(nx===null)continue;const v=(nx-(X(tb-.1)??nx))/.1;if(v<12&&k%5)continue;const a=t-tb;if(a<0||a>4.19)continue;const u=a/4.2,x=nx-14-S.x0+Math.sin(k)*2-a*2.4,y=49+a*10+rnd(k%997)*3;if(x<-20||x>S.w+20)continue;
  const r=(2.6+7*Math.sqrt(u))*(u>.6?1-(u-.6)/.42:1);p.ell(x,y,r,r,'#c9bcd6');p.ell(x+r*.18,y+r*.22,r*.78,r*.76,'#fff6ee')}}

// ---------- backdrop
// a real crescent, since a sky-coloured disc on top would show against the gradient
function moon(p,S){if(S.H<=150)return;const x=S.w*.16,y=S.H-28,P=[],arc=(cx,cy,r,a,b)=>{for(let i=0;i<=40;i++){const k=a+(b-a)*i/40;P.push([cx+r*Math.cos(k),cy+r*Math.sin(k)])}};
 arc(x,y,11,1.668,5.696);arc(x+5,y+3,10,5.141,2.223);p.poly(P,'#fff0c4')} // the arcs meet at the tips
function skyS(p,S){const[W,H]=S.px,g=p.g;if(p.aa){for(let y=0;y<H;y++){g.fillStyle=skyAt((p.oy-y)/p.s);g.fillRect(0,y,W,1)}}
 else{const step=p.t===0?14:p.t===1?9:4.5;for(let y=0;y<H;y++){const mm=(p.oy-y-.5)/p.s;if(mm<0)break;const lo=Math.floor(mm/step)*step,f=(mm-lo)/step,a=p.c(skyAt(lo)),b=p.c(skyAt(lo+step));g.fillStyle=a;g.fillRect(0,y,W,1);g.fillStyle=b;if(a!==b)for(let x=0;x<W;x++)if(clamp((f-.25)*2)>BAY[(y&3)*4+(x&3)])g.fillRect(x,y,1,1)}}
 const n=Math.round(S.w/7);for(let i=0;i<n;i++){const y=114+rnd(i*5+2)*Math.max(20,S.H-114);if(y<S.H)p.rect(rnd(i*3+S.x0)*S.w,y,p.aa?.5:.1,p.aa?.5:.1,i%4?'#b9b6e6':'#ffffff')}
 if(!S.d3)moon(p,S)} // 3D adds its own, in focus
function groundS(p,S){const W=S.w;
 p.rect(0,-BOT,W,BOT+14,'#e6ecfa');p.rect(0,7.5,W,4,'#8d8496');
 const st=p.t===0?4/p.s:5;for(let x=-(S.x0%st+st)%st;x<W;x+=st)p.rect(x,9.2,st*.5,1.6,'#5c4650');
 p.rect(0,11,W,1.1,'#3a3550');if(p.t>0)p.rect(0,11.7,W,.5,'#c7c9de');p.rect(0,4.5,W,3,'#c3cdea');
 p.rect(0,-4,W,5.5,p.t===0?'#a9cfe6':'#c9d3ee');if(p.t>0)for(let i=0;i<W/4;i++)p.rect(rnd(i+S.x0)*W,-3.6+rnd(i*3+7)*4.6,1.6,.8,'#b2bfe3');
 p.rect(0,-BOT,W,9,p.t===0?'#ffffff':'#f4f7ff');
 for(let i=0;i<W/9;i++)p.rect(rnd(i*5+S.x0+2)*W,-24+rnd(i*9+3)*17,p.t?3:3.6,p.t?.8:1.7,p.t?'#d3dcf3':'#a9cfe6')}

// ---------- the mountain at either end of the town. u = mm from the outer edge
const SLOPE=[[0,128],[8,117],[13,109],[21,102],[28,91],[36,86],[43,77],[51,71],[57,58],[62,47],[66,30],[71,20],[76,11]],MW=76;
const ridge=u=>{for(let i=1;i<SLOPE.length;i++)if(u<=SLOPE[i][0]){const[a,b]=SLOPE[i-1],[c,d]=SLOPE[i];return b+(d-b)*(u-a)/(c-a)}return 11};
// Tunnel mouths, seen from the side: the near pillar at u=a stands in front of the track or path, the far one at u=b behind it.
// y0, y1: their feet; h: where the arch starts, r: its rise; w: thickness of the pillars
const TUN={a:31,b:49,y0:6.8,y1:12,h:47,r:9,w:4.4},CAVE={a:11.5,b:21,y0:-5,y1:2,h:24,r:8,w:3.2};
const stone=i=>i%2?'#8d96a8':'#a9b1c4';
function pillar(p,x,w,y,h,n){for(let i=0;y<h-.5;i++,y+=4)p.rr(x,y,w,Math.min(3.5,h-y),.8,stone(i+n))}
// the stones of the arch from the near side (k=0) to the far side (k=8)
function arch(p,{a,b,h,r,w},k0,k1){const q=p.t===0?w*.45:w*.57;for(let k=k0;k<=k1;k++){const t=k/8*Math.PI;p.ell((a+b)/2-((b-a)/2+w*.36)*Math.cos(t),h+(r+w*.36)*Math.sin(t),q,q,stone(k))}}
function mouth(p,{a,b,y1,h,r}){const m=(a+b)/2,q=(b-a)/2,dark=(d,c)=>{const P=[[a,y1]];for(let i=0;i<=16;i++){const u=a+(b-d-a)*i/16;P.push([u,h+r*Math.sqrt(Math.max(0,1-((u+d-m)/q)**2))])}P.push([b-d,y1]);p.poly(P,c)};
 // the far wall catches a little light, and so does the ground, until it's dark behind the near pillar
 if(p.t>0){dark(0,'#34333f');dark(q*.3,'#22212c');dark(q*.7,'#14131f')}else dark(0,'#14131f')}
// the whole mountain; front=true leaves out what the train passes in front of
function mountain(p,front){const st=p.aa?.5:1/p.s,ex=p.aa?.15:0,end=front?TUN.b:MW,top=u=>Math.max(11.4,ridge(u)+1.6*Math.sin(u*1.9)+1.1*Math.sin(u*4.3));
 // the ground stays visible in front of the mountain and inside both mouths
 for(let u=0;u<end;u+=st){const foot=u<CAVE.a?-5:u<CAVE.b?CAVE.y1:u<TUN.a-TUN.w?CAVE.y1+(TUN.y0-CAVE.y1)*(u-CAVE.b)/(TUN.a-TUN.w-CAVE.b):u<TUN.a?TUN.y0:11.4;p.rect(u,foot,st+ex,top(u)-foot,'#4a4a8c')}
 const inside=(P)=>P.every(([x,y])=>x<end&&y<ridge(x)-3);
 for(const[P,c]of[[[[0,60],[12,96],[20,78],[9,44]],'#5a589f'],[[[20,78],[30,84],[36,62],[25,54]],'#56549b'],[[[0,30],[9,44],[25,54],[22,28]],'#403f85'],[[[36,62],[44,72],[49,64],[46,56]],'#403f85'],[[[53,12],[56,52],[62,36],[66,12]],'#56549b'],[[[66,12],[64,26],[69,18],[73,12]],'#403f85']])if(inside(P))p.poly(P,c);
 const n=p.t===0?10:54;for(let i=0;i<n;i++){const u=rnd(i*7+1)*(MW-6),y=14+rnd(i*11+2)*100,w=p.t===0?4:2+rnd(i)*4,h=p.t===0?1.8:1+rnd(i+5)*2.4,P=[[u,y],[u+w,y+h*.25],[u+w*.8,y+h],[u+w*.15,y+h*.8]];if(inside(P))p.poly(P,i%3?'#3a3a78':'#7775b4')}
 for(let u=0;u<end;u+=st){const T=top(u),c=clamp((T-24)/56)*13*(1+.35*Math.sin(u/2.2)+.2*Math.sin(u*1.3));if(c<.4)continue;p.rect(u,T-c,st+ex,c,'#f4f7ff');if(p.t>0&&c>3)p.rect(u,T-c-1.6,st+ex,1.8,'#bcc4e6')}
 if(front){p.cut(TUN.a,11.5,TUN.b-TUN.a,TUN.h-11.5,TUN.r);p.cut(TUN.b-.1,0,5,140);arch(p,TUN,0,6)}
 else{mouth(p,TUN);p.rect(TUN.a,7.5,4,4.5,'#26252f');if(p.t>0)p.rect(TUN.a+4,7.5,5,3.4,'#585762');pillar(p,TUN.b-.6,TUN.w,TUN.y1,TUN.h,1);arch(p,TUN,0,8)}
 pillar(p,TUN.a-TUN.w,TUN.w+.4,TUN.y0,TUN.h,0);
 // tunnel for people on foot. Its near side is in mountSpur, in front of them
 mouth(p,CAVE);(p.t?['#3a3a46','#7c8092','#aab1c6']:['#10131f','#8d96a8']).forEach((c,i)=>p.rect(CAVE.a+i*2.4,-4,2.5,6,c));pillar(p,CAVE.b-.4,CAVE.w,CAVE.y1,CAVE.h,1);arch(p,CAVE,4,8)}
function mountSpur(p){const st=p.aa?.5:1/p.s,e=CAVE.a-CAVE.w/2;for(let u=0;u<e;u+=st){const top=45-u*.7+1.6*Math.sin(u*1.4),foot=-12+u*.7+1.2*Math.sin(u*1.1);p.rect(u,foot,st+(p.aa?.15:0),top-foot,'#4a4a8c')}
 for(let i=0;i<9;i++)p.rect(rnd(i*3)*(e-3),-6+rnd(i*5+1)*42,2.6,1.6,i%2?'#3a3a78':'#6a68a8');p.ell(3,-12,9,2.8,'#f4f7ff');
 pillar(p,CAVE.a-CAVE.w,CAVE.w+.4,CAVE.y0,CAVE.h,0);arch(p,CAVE,0,4)}
// ---------- buildings. p: origin at the middle of the lot on the feet line; H: free height above it in mm
const BLD=Object.create(null); // names from the network are looked up here, so it has no `constructor`
const ringC=(cx,cy,r,th)=>{const P=[];for(let i=0;i<=20;i++){const a=(44+i*13.6)*Math.PI/180;P.push([cx+r*.94*Math.cos(a),cy+r*Math.sin(a)])}for(let i=20;i>=0;i--){const a=(44+i*13.6)*Math.PI/180;P.push([cx+(r-th)*.94*Math.cos(a),cy+(r-th)*Math.sin(a)])}return P};
const crowd=(p,x0,x1,y,t,hop)=>{const cs=['#5a2f63','#43264f','#2c1b3c'];for(let r=0;r<(p.t?3:2);r++)for(let x=x0+(r%2)*3.6,i=0;x<x1;x+=p.t?7.6:8.8,i++){const X=x+rnd(i+r*40)*2,b=Math.abs(Math.sin(t*(2.6+i%3*.4)+i+r))*(hop?3.4:1.6),Y=y-r*5+b,c=cs[r];p.ell(X,Y,2.5,2.8,c);p.rr(X-3.3,12,6.6,Math.max(1,Y-13.6),2.4,c);if((i*7+r)%5===0&&p.t)p.line(X+2.5,Y-4,X+4.4,Y+5,1.5,c);if((i*3+r)%11===0)p.rect(X+3.2,Y+3,2.4,3.4,'#d8f2ff')}};

// ---- Messehalle: glass vault over a stepped grid front, C C C on the roof
BLD.messe={n:'Messehalle',w:216,hall:1,st(p,S,H){
 if(H>124){const T=Math.min(H-8,172),x=-96,G='#8f9ac2',D='#6d78a6';p.poly([[x-3,12],[x+3,12],[x+1.6,T*.8],[x-1.6,T*.8]],G);p.rect(x+.6,12,1.6,T*.78-12,D);for(const[f,r]of[[.6,11],[.7,8.6]]){p.ell(x,T*f,r,2.6,D);p.rect(x-r*.92,T*f,r*1.84,3,G);p.rect(x-r*.8,T*f+.7,r*1.6,1.1,'#ffd772');p.ell(x,T*f+3,r*.92,1.6,'#f4f7ff')}p.rect(x-.8,T*.8,1.7,T*.2,'#d6402b');p.rect(x-.8,T*.86,1.7,T*.04,'#ffffff')}
 const G='#aeb6cc',L='#c9cfe0',D='#7d86a3',K='#5d6685';
 const grid=(x,y,w,h)=>{p.rect(x,y,w,h,G);p.rect(x+w*.82,y,w*.18,h,D);const c=p.t===0?7:p.t===1?5:4;for(let a=x+c;a<x+w-1;a+=c)p.rect(a,y,.6,h,K);for(let b=y+c;b<y+h-1;b+=c)p.rect(x,b,w,.6,K);p.rect(x-1,y+h,w+2,1.6,L);snowcap(p,x-1,x+w+1,y+h+1.4,2)};
 grid(-84,38,168,13);grid(-60,51,120,9.5);
 // base
 p.rect(-104,12,208,21,'#1f5f5c');p.vgrad(-102,12,204,20,['#2f8f86','#ffc66e']);
 for(let x=-104;x<=104;x+=p.t===0?14:8)p.rect(x-.4,12,.9,21,'#174744');p.rect(-104,23,208,.8,'#174744');
 for(let i=0;i<3;i++){p.rect(-106,32.6+i*2.4,212,1.5,i%2?L:'#dfe4f0');p.rect(-106,34.1+i*2.4,212,.9,K)}snowcap(p,-106,-84,39.4,2);snowcap(p,84,106,39.4,2);
 // vault
 if(S.d3)p.ell(0,59.5,21.6,18.2,'#f4f7ff');p.rect(-21,38,42,22,K);p.ell(0,59,21,17,K);p.rect(-18.6,38,37.2,21,L);p.ell(0,59,18.6,15,L);p.rect(-16.4,38,32.8,21,'#234a6c');p.ell(0,59,16.4,13,'#234a6c');p.vgrad(-16.4,38,32.8,18,['#4a86ad','#ffd08a']);
 for(const x of[-11,-5.5,0,5.5,11])p.rect(x-.35,38,.8,32-Math.abs(x)*.6,'#dfe4f0');for(const y of[46,54,62])p.rect(-16,y,32,.7,'#dfe4f0');
 if(!S.d3)for(let k=2;k<=28;k++){const a=k/30*Math.PI;p.rect(21*Math.cos(a)-1,59+17*Math.sin(a)-.4,2.2,2,'#f4f7ff')}
 p.rect(-27,24.5,54,7,'#14131f');p.text('40C3',0,25.9,4.4,'#ffd772');
 // scaffolds of the letters
 for(const x of[-46,46])for(const k of[-6,6])p.line(x+k,60,x+k,80,1.1,'#3a3550');for(const x of[-46,46])p.line(x-6,62,x+6,76,.8,'#3a3550')},
 an(p,S,H,c){const t=c.t;
 if(p.t>=2){const g=p.g;[[-72,'255,120,90',.5],[-30,'255,214,120',1.4],[30,'110,220,200',2.6],[72,'150,130,255',3.7]].forEach(([x,q,o])=>{const a=Math.sin(t*.42+o)*.34,LN=170,y=Math.abs(x)>60?54:63;if(p.aa){const X=p.X(x),Y=p.Y(y),R=LN*p.s,G=g.createLinearGradient(X,Y,X+Math.sin(a)*R,Y-Math.cos(a)*R);G.addColorStop(0,`rgba(${q},.42)`);G.addColorStop(1,`rgba(${q},0)`);g.fillStyle=G;g.beginPath();g.moveTo(X-4,Y);g.lineTo(X+Math.sin(a-.07)*R,Y-Math.cos(a-.07)*R);g.lineTo(X+Math.sin(a+.07)*R,Y-Math.cos(a+.07)*R);g.lineTo(X+4,Y);g.fill()}else for(const k of[.05,.09])p.poly([[x-.8,y],[x+Math.sin(a-k)*LN,y+Math.cos(a-k)*LN],[x+Math.sin(a+k)*LN,y+Math.cos(a+k)*LN],[x+.8,y]],`rgba(${q},.13)`)})}
 crowd(p,-98,-30,26,t,c.party);crowd(p,32,99,26,t+3,c.party);
 [[-46,80],[0,79],[46,80]].forEach(([x,y],i)=>{const r=11,on=(Math.floor(t*1.6)+i)%9!==0,cy=y+r-1;if(p.aa&&on)p.glow(x,cy,26,'#ff9a52',.5);p.poly(ringC(x+.9,cy-1,r+.6,6.4),'#7a1f22');p.poly(ringC(x,cy,r+.5,6.2),'#d6402b');p.poly(ringC(x,cy,r-.9,3.6),on?'#ffe6a6':'#c98a5a')})}};

// ---- tower whose windows are the pixels of a big lamp display
const BW=18,BH=8,DUCK8=['...OO...','..OO#O..','..OOOOO.','O.OOO...','OOOOOO..','.OOOO...'];
function lampShow(t,c){const M=new Uint8Array(BW*BH),set=(x,y,v=2)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<BW&&y>=0&&y<BH)M[y*BW+x]=v},txt=(s,x,y)=>{for(const ch of s.toUpperCase()){const f=F3[ch]||F3[' '];for(let r=0;r<5;r++)for(let i=0;i<3;i++)if(+f[r]>>(2-i)&1)set(x+i,y+r);x+=4}};
 if(c.word){const w=c.word.length*4-1;txt(c.word,w<=BW?Math.floor((BW-w)/2):BW-Math.floor(t*7)%(w+BW),1);if(Math.floor(t*3)%2)for(let x=0;x<BW;x++)set(x,7,1);return M}
 const u=t%66;
 if(u<18)txt('40C3 MODEL CITIZENS',BW-Math.floor(u*6),1);
 else if(u<28){const k=u-18,x=-8+k*2.8;DUCK8.forEach((r,y)=>[...r].forEach((q,i)=>{if(q!=='.')set(x+i,y+1+(Math.floor(k*4)%2&&0),q==='#'?1:2)}));for(let i=0;i<BW;i++)if((i+Math.floor(k*4))%4<2)set(i,7,1)}
 else if(u<42){const k=u-28,tri=(v,n)=>{const m=((v%(2*n))+2*n)%(2*n);return m<n?m:2*n-m},bx=1+tri(k*8,15),by=tri(k*5,7),py=q=>clamp(q-1,0,5);set(bx,by);const l=py(tri(Math.floor(k*8)/8*5,7)),r=l;for(let i=0;i<3;i++){set(0,l+i);set(17,r+i)}for(let y=0;y<8;y+=2)set(9,y,1)}
 else if(u<52){const k=u-42,b=(k*1.3)%1<.25;const R=['.##.##.','#######','#######','.#####.','..###..','...#...'];R.forEach((r,y)=>[...r].forEach((q,i)=>{if(q==='#'){set(5.5+i,1+y,b||Math.floor(k*1.3)%2?2:1)}}));if(b){set(3,2,1);set(14,2,1);set(3,5,1);set(14,5,1)}}
 else for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const v=Math.sin(x*.55+u*2.2)+Math.sin(y*.9-u*1.7)+Math.sin((x+y)*.4+u);if(v>.7)set(x,y,v>1.5?2:1)}
 return M}
const blkGeo=(p,H)=>{const cw=Math.max(3,Math.round(6.3*p.s)),ch=Math.max(3,Math.round(7.1*p.s)),top=Math.min(H-8,116),W=BW*cw,x0=Math.round(p.X(0)-W/2),y0=Math.round(p.Y(top-3));return{cw,ch,W,x0,y0,top,gx:Math.max(1,Math.round(cw*.24)),gy:Math.max(1,Math.round(ch*.28))}};
BLD.blink={n:'Window-light tower',w:134,st(p,S,H){const q=blkGeo(p,H),g=p.g,ww=q.W/p.s/2,B='#4b5677',D='#39425f',Lg='#6b779c';
 p.rect(-ww-5,12,2*ww+10,q.top-12+2,B);p.rect(ww-1,12,6,q.top-10,D);p.rect(-ww-5,12,2,q.top-10,Lg);p.rect(-ww-7,q.top+1,2*ww+14,2.6,Lg);snowcap(p,-ww-7,ww+7,q.top+3.4,2.2);
 for(let r=0;;r++){const y=q.y0+r*q.ch;if(y+q.ch>p.Y(32))break;for(let i=0;i<BW;i++){g.fillStyle=p.c(r<BH?'#20263c':rnd(r*41+i)>.66?'#e8b765':'#262d46');g.fillRect(q.x0+i*q.cw+(q.gx>>1),y,q.cw-q.gx,q.ch-q.gy)}if(p.t>0){g.fillStyle=p.c(Lg);g.fillRect(q.x0-2,y+q.ch-q.gy,q.W+4,Math.max(1,q.gy>>2))}}
 p.rect(-ww-5,12,2*ww+10,16,'#2b3350');p.vgrad(-ww-2,13,2*ww+4,13,['#e8a65a','#ffdf9a']);for(let x=-ww;x<=ww;x+=9)p.rect(x,12,1.2,15,'#2b3350');p.rect(-ww-9,27,2*ww+18,2.4,Lg);snowcap(p,-ww-9,-ww-5,29,1.6);
 p.rect(-7,12,14,13,'#14131f');p.rect(-5.4,12,4.8,11.4,'#ffd772');p.rect(.8,12,4.8,11.4,'#ffd772');
 p.line(ww-14,q.top+3,ww-14,q.top+9,.9,'#2b2640')},
 an(p,S,H,c){const q=blkGeo(p,H),g=p.g,M=lampShow(c.t,c),a=p.c('#ffe08a'),b=p.c('#c98a3a');for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const v=M[y*BW+x];if(!v)continue;g.fillStyle=v===2?a:b;g.fillRect(q.x0+x*q.cw+(q.gx>>1),q.y0+y*q.ch,q.cw-q.gx,q.ch-q.gy);if(v===2&&p.t===3){g.fillStyle='rgba(255,214,120,.16)';g.fillRect(q.x0+x*q.cw-2,q.y0+y*q.ch-2,q.cw+4,q.ch+4)}}
 if(Math.floor(c.t)%2)p.ell(q.W/p.s/2-14,q.top+9.6,1,1,'#ff6a5a')}};

// ---- the criminal court at U Messehallen: warm brick, sandstone, slate roofs, stepped gable
BLD.court={n:'Strafjustizgebäude',w:220,st(p,S,H){const B='#c4714a',B2='#a95a3b',B3='#d58a5e',St='#ecd9ae',Sd='#c7ae80',R='#39425f',R2='#2a3150',W='#ffd772',Wd='#33415f';
 const wing=(x0,x1)=>{p.rect(x0,12,x1-x0,37,B);bricks(p,x0,12,x1-x0,36,B2,B3,x0+300);for(const y of[12,23.4,35.4,47])p.rect(x0,y,x1-x0,1.5,St);const st=p.t===0?14:10.6;for(let x=x0+5;x<x1-5;x+=st)[[14.6,6.6],[26,7],[38,6]].forEach(([y,h],r)=>{const w=p.t===0?4:4.6;p.rect(x-1,y-.8,w+2,h+2,St);p.rect(x,y,w,h,rnd(x*3+r*7)>.42?W:Wd);if(p.t>1)p.rect(x+w/2-.25,y,.6,h,'#4a3a34')});
  if(S.d3)return; // the roofs are models there
  p.poly([[x0-1,49],[x1+1,49],[x1-1,62],[x0+1,62]],R);p.poly([[x0-1,49],[x1+1,49],[x1+.6,51],[x0-.6,51]],'#f4f7ff');for(let x=x0+9;x<x1-6;x+=21){p.rect(x-2,51.6,4.4,4.4,St);p.poly([[x-3,56],[x+3.4,56],[x+.2,60]],'#f4f7ff');p.rect(x-1,52.2,2.4,3,W)}snowcap(p,x0+1,x1-1,61.4,2)};
 wing(-108,-36);wing(36,108);
 if(!S.d3){p.poly([[-37,56],[37,56],[26,80],[-26,80]],R);p.poly([[12,56],[37,56],[26,80],[12,80]],R2);snowcap(p,-26,26,79.4,2.4);p.poly([[-37,56],[-30,56],[-24,69],[-26.6,69]],'#f4f7ff')}
 p.rect(-38,12,76,44,B);bricks(p,-38,12,76,42,B2,B3,9);for(const y of[12,23.4,35.4,53.4])p.rect(-38,y,76,1.6,St);for(const x of[-38,-20,17.6,35.4])p.rect(x,12,2.6,44,St);
 for(const x of[-30,26.4])for(const[y,h]of[[14.6,6.8],[26,7.6],[38.4,9]]){p.rect(x-1,y-.8,5.6,h+2,St);p.rect(x,y,3.6,h,y>30?W:Wd)}
 for(const x of[-13,-2.6,7.8]){p.rect(x-1,36.4,7.2,13,St);p.rect(x,37.2,5.2,11,W);p.rect(x+2.3,37.2,.7,11,'#8a5a34');p.rect(x-1,24.6,7.2,9.4,St);p.rect(x,25.4,5.2,7.8,rnd(x)>.5?W:Wd)}
 // portal
 p.rect(-16,12,32,11.6,Sd);for(const x of[-15,-5.6,3.4,12.6])p.rr(x,12,2.6,10.6,1,St);for(const x of[-11.4,-2,7])p.rect(x,12,4.6,8.6,'#3a2430');p.rect(-18,21.8,36,2.4,St);
 // stepped gable with scrolls
 [[17,55,9],[12.4,64,8.4],[8,72.4,7.4],[4,79.8,6]].forEach(([w,y,h],i)=>{p.rect(-w,y,2*w,h,St);p.rect(w-1.6,y,1.6,h,Sd);p.rect(-w-1,y+h-.6,2*w+2,1.3,'#fff4d6');if(i<3&&!S.d3){p.ell(-w-.4,y+h+1.8,1.9,2.3,St);p.ell(w+.4,y+h+1.8,1.9,2.3,St);p.rect(-w+.6,y+h+.6,1.2,4.6,St);p.rect(w-1.8,y+h+.6,1.2,4.6,St)}});
 for(const x of[-11.4,-3.4,4.6])p.rect(x,56.6,5.4,5.6,W);for(const x of[-5.6,1.8])p.rect(x,74,3,4,Wd);p.ell(0,68.4,3.6,3.6,'#fff7df');p.rect(-.3,68.4,.8,2.7,'#231f3a');p.rect(0,68.1,2,.8,'#231f3a');if(!S.d3){p.rect(-1,85.8,2,3.4,St);p.ell(0,90,1.5,1.6,'#f2b632')}p.rect(-4,85.4,8,1,'#f4f7ff');
 // turrets
 for(const x of[-38,38]){p.rect(x-5.4,55,10.8,10,St);p.rect(x-2,57,4,6.4,Wd);if(S.d3)continue;p.rect(x-6.4,64.4,12.8,1.8,'#fff4d6');p.poly([[x-5,66],[x+5,66],[x+1.8,79],[x-1.8,79]],R);p.poly([[x+.6,66],[x+5,66],[x+1.8,79]],R2);p.poly([[x-5,66],[x-2,66],[x-1.6,74]],'#f4f7ff');p.rect(x-2.4,79,4.8,4.6,St);p.rect(x-1,79.6,2,3.4,W);p.ell(x,84.6,2.8,2.4,R);p.rect(x-.4,86,.9,5.4,'#2b2640');p.ell(x,88.4,1,1,'#f2b632')}
 // underground sign
 const ux=62;p.rect(ux-.8,4,1.7,30,'#2b2640');p.rr(ux-6,32,12,12,1,'#1c5fb0');if(p.t===0)text3(p.g,'U',p.X(ux)-1.5,p.Y(38)-2,1,'#ffffff');else p.text('U',ux,34.6,6.6,'#ffffff');if(p.t>0){p.rect(ux-17,25.4,34,5.4,'#1c5fb0');p.text('MESSEHALLEN',ux,26.7,p.t===1?4:2.9,'#ffffff')}},
 an(){}};

// ---- a rocket somebody lives in
const RK=[[0,80],[5,73],[9.4,61],[12.4,45],[13.2,28],[11.4,11],[8,0]];
function rocketBody(p){const T='#2fa39a',D='#1f7d77',Lr=[...RK.map(([w,y])=>[-w,y]),...RK.slice().reverse().map(([w,y])=>[w,y])];
 p.poly([[-9,13],[-21,-1],[-21,-11],[-15,-8],[-9,2]],'#d6402b');p.poly([[9,13],[21,-1],[21,-11],[15,-8],[9,2]],'#a12c22');
 p.poly(Lr,T);p.poly([[2,79],...RK.slice(1).map(([w,y])=>[w,y]),...RK.slice(1).reverse().map(([w,y])=>[w*.42,y])],D);
 p.poly([[0,81],[5.2,73],[9.8,60],[-9.8,60],[-5.2,73]],'#f07a2c');p.poly([[1.6,79],[5.2,73],[9.8,60],[4,60]],'#c95a18');
 for(const[y,w]of[[58.4,9.9],[33,13.2],[9.4,11.2]])p.rect(-w,y,2*w,2.2,'#fff3dc');
 p.ell(0,49,5.8,5.8,'#fff3dc');p.ell(0,49,4.2,4.2,'#ffd772');p.rect(-.4,45,.9,8,'#c98a2e');p.rect(-4,48.6,8,.9,'#c98a2e');p.rr(-6.4,41.4,12.8,2.2,.8,'#8a5a34');for(const x of[-4.6,-1.4,1.8,4.4])p.ell(x,44.4,1.3,1.3,x>0?'#e08a7a':'#5fae7a');
 p.rr(-5,11.6,10,16.4,4,'#fff3dc');p.rr(-3.8,11.6,7.6,15,3,'#7a2a2a');p.ell(0,21.6,1.7,1.7,'#ffd772');p.ell(2.4,17,.7,.7,'#f2b632');
 p.poly([[-1.8,9],[1.8,9],[2.4,-11],[-2.4,-11]],'#e8573f');p.poly([[-7,0],[7,0],[8.6,-5],[-8.6,-5]],'#3a3550')}
const flightY=u=>u==null||u<3?0:u<9?Math.min(260,9*(u-3)**2):u<13?260:u<21?260*(1-(u-13)/8)**2:0;
BLD.rocket={n:'Rocket house',w:130,st(p,S,H){const k=Math.min(1.32,(H-27)/82);
 p.ell(0,13,40,4,'#8d96a8');p.rect(-40,10.4,80,2.6,'#767f94');p.ell(0,13.6,33,2.8,'#f2b632');p.ell(0,13.8,26,2,'#b9821c');
 const tx=-34,ht=66*k;for(const x of[tx-5,tx+4])p.rect(x,12,1.6,ht,'#d6402b');for(let y=14;y<ht+4;y+=10){p.rect(tx-5,y,10.6,1.1,'#d6402b');p.line(tx-4,y+1,tx+4.6,y+9.4,.8,'#a12c22')}p.rect(tx-8,12+ht,17,2,'#8d96a8');snowcap(p,tx-8,tx+9,13.6+ht,1.8);
 // garden: fence, letter box, washing line
 for(let x=34;x<64;x+=4){p.rect(x,12,1.6,8,'#f4f0ff');if(p.t>0)p.rect(x+.3,20,1,1,'#f4f0ff')}p.rect(34,14,30,1.2,'#f4f0ff');p.rect(34,17.4,30,1.2,'#f4f0ff');p.rect(52,12,1.4,13,'#8a5a34');p.rr(48.6,24,8.6,5.4,1.6,'#3f86b5');p.rect(49.6,26,4,.9,'#1c3f5c');
 p.rect(-60,12,1.4,30,'#8a5a34');p.line(-59,41,tx-4,38,.5,'#231f3a');[[-56,'#d6402b'],[-51,'#f2b632'],[-46,'#3f86b5']].forEach(([x,c],i)=>{p.rect(x,33.4-i*.4,3.8,6,c);if(i===1)p.rect(x-1.4,37,6.6,2.2,c)})},
 an(p,S,H,c){const t=c.t,k=Math.min(1.32,(H-27)/82),u=c.launch,y=flightY(u),r=p.sub(0,27+y,k);r.time=t;
 const shake=u!=null&&u>1&&u<3.4?Math.sin(t*60)*.6:0,key='rocket|'+p.t+'|'+p.s.toFixed(3)+'|'+k.toFixed(3);let s=SPR.get(key);if(s===undefined){const W=Math.ceil(60*k*p.s),h=Math.ceil(104*k*p.s),cv=mkCanvas(W,h),g=ctx2(cv,0),bx=W>>1,by=Math.round(86*k*p.s);rocketBody(new Pen(g,p.t).at(bx,by,k*p.s));s=trim(cv,g,bx,by,p.t===1||p.t===2,p.c('#231f3a'));SPR.set(key,s)}
 if(u!=null&&u<22&&u>1){const burn=u<9||(u>13.4&&u<20.6);if(burn)for(let i=0;i<9;i++){const h=12+9*rnd(i+Math.floor(t*14)*3),x=-5+i*1.25;r.poly([[x-2.2,-4],[x+2.2,-4],[x,-4-h]],['#f0592a','#ffb02e','#ffe9a8'][i%3])}
  if(y<30)for(let i=0;i<16;i++){const a=(t*1.4+i/16)%1,d=i%2?1:-1,q=4+10*a;p.ell(d*(8+a*58*(.5+rnd(i)*.6)),15+rnd(i+4)*8*a+a*6,q*(1-a*.4),q*.8*(1-a*.4),i%3?'#fff6ee':'#c9bcd6')}}
 if(u!=null&&u<3){const n=3-Math.floor(u);p.rr(22,62,17,17,2.4,'#14131f');p.text(n,30.5,66,9,'#ffd772')}
 if(u!=null&&u>=13&&u<21){const w=3*Math.sin(t*1.4);r.line(-6,74,-20+w,104,.6,'#f4f0ff');r.line(6,74,20+w,104,.6,'#f4f0ff');r.line(0,80,w,104,.6,'#f4f0ff');const dome=(k,c)=>{const P=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;P.push([w+k*Math.cos(a),103+17*Math.sin(a)])}r.poly(P,c)};dome(26,'#d6402b');dome(17,'#f4f0ff');dome(7,'#d6402b')}
 p.g.drawImage(s.c,Math.round(r.X(shake))+s.dx,Math.round(r.Y(0))+s.dy);
 if(u==null||u>22)for(let i=0;i<5;i++){const a=(t*.22+i/5)%1;p.ell((i%2?1:-1)*(10+a*16),18+a*9,2+4*a*(1-a)*2.4,1.6+3*a*(1-a)*2.4,'#f4f7ff')}
 if(u==null||u>21.5){const d=27+11.6*k;for(const x of[-2.6,2])p.rect(x,14,.9,d-14,'#e8d3ab');for(let y2=16;y2<d;y2+=2.6)p.rect(-2.6,y2,5.4,.8,'#e8d3ab')}
 p.ell(-34,12+66*k+4,1.3,1.3,Math.floor(t*1.5)%2?'#ff6a5a':'#7a2a2a')}};

// ---- the old station
BLD.station={n:'Station',w:216,stop:1,st(p,S,H){const B=p.t?'#b5614a':'#7a2a2a',D=p.t?'#8c4438':'#2a2f52',Lt=p.t?'#d98a66':'#e08a7a',q=p.sub(-112,0,1),rt=Math.min(50,H-62);q.time=0;
 // only the upper half of the arch, or it shows below the building
 const half=(rx,ry,c)=>{const P=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI;P.push([88+rx*Math.cos(a),56+ry*Math.sin(a)])}q.poly(P,c)};
 if(S.d3)half(57.4,rt+2,'#f4f7ff');q.rect(6,12,164,66,B);bricks(q,9,12,158,64,'#a65441','#c26e54');q.rect(6,12,3,66,D);q.rect(167,12,3,66,D);q.rect(2,76,172,5,Lt);q.rect(2,74.6,172,1.6,D);
 half(56,rt,Lt);half(52,rt-4,'#ffc861');half(40,(rt-4)*.75,'#ffdd92');for(let a=0;a<=8;a++){const k=a/8*Math.PI;q.line(88,56,88+52*Math.cos(k),56+(rt-4)*Math.sin(k),1,'#7a3a34')}
 q.rect(32,12,112,44,Lt);q.rect(36,12,104,44,'#ffc861');q.rect(48,12,80,44,'#ffdd92');for(let i=0;i<9;i++)q.rect(36+i*13,12,1.2,44,'#7a3a34');q.line(36,56,140,56,1.4,'#7a3a34');
 q.rect(6,12,26,44,B);q.rect(144,12,26,44,B);bricks(q,9,12,22,42,'#a65441','#c26e54',4);bricks(q,145,12,22,42,'#a65441','#c26e54',5);
 for(let x=2;x<174;x+=1.6)if(Math.abs(x-88)>(S.d3?49:57))q.rect(x,80.6,1.7,S.d3?3:3+1.4*Math.sin(x/5)+Math.sin(x/2.3),'#f4f7ff');if(!S.d3)for(let k=8;k<=40;k++){const A=k/48*Math.PI;if(56+rt*Math.sin(A)>80)q.rect(88+56*Math.cos(A)-1.4,56+rt*Math.sin(A)-.6,3.2,2.4+Math.sin(k*1.7),'#f4f7ff')}
 const th=Math.max(58,Math.min(138,H-46)),cy=th-18;q.rect(178,12,40,th-12,B);bricks(q,180,12,36,th-16,'#a65441','#c26e54',8);q.rect(178,12,4,th-12,D);q.rect(213,12,5,th-12,Lt);if(cy>80)win(q,191,cy-58>12?cy-56:30,14,20);q.rect(174,th,48,4,Lt);q.rect(174,cy-21,48,3,Lt);q.rect(174,cy-18.4,48,1.8,'#f4f7ff');
 if(!S.d3){q.poly([[172,th+4],[224,th+4],[198,th+40]],'#3d5a80');q.poly([[198,th+40],[198,th+4],[224,th+4]],'#2c4466');q.poly([[180,th+15],[194,th+22],[198,th+40]],'#f4f7ff');q.poly([[172,th+4],[224,th+4],[220,th+8],[176,th+8]],'#f4f7ff')}
 q.ell(198,cy,15,15,'#7a3a34');q.ell(198,cy,12.8,12.8,'#fff3d6');for(let i=0;i<12;i++){const a=i*Math.PI/6;q.rect(198+10*Math.sin(a)-.6,cy+10*Math.cos(a)-.6,i%3?1:1.8,i%3?1:1.8,'#3a3550')}},
 an(p,S,H,c){const q=p.sub(-112,0,1),th=Math.max(58,Math.min(138,H-46)),cy=th-18,m=(c.min||0)/60*6.2832,h=((c.hour||0)%12+(c.min||0)/60)/12*6.2832;q.line(198,cy,198+9.2*Math.sin(m),cy+9.2*Math.cos(m),1,'#231f3a');q.line(198,cy,198+6*Math.sin(h),cy+6*Math.cos(h),1.8,'#231f3a');q.ell(198,cy,1.3,1.3,'#d6402b');
 const g=p.g,W=Math.round(114*p.s),bh=Math.round(40*p.s),bx=Math.round(q.X(31)),by=Math.round(q.Y(74)),k=Math.max(1,Math.min(Math.floor(W/92),Math.floor(bh/41))),rh=8*k;
 g.fillStyle=p.c('#3a3550');g.fillRect(bx-2,by-2,W+4,bh+4);g.fillStyle=p.c('#14131f');g.fillRect(bx,by,W,bh);const head=p.t>0?rh+k:0;if(head){g.fillStyle=p.c('#2a2f52');g.fillRect(bx,by,W,head);text3(g,'ABFAHRT',bx+3*k,by+2*k,k,'#ffffff');text3(g,c.clock||'',bx+W-w3('00:00',k)-3*k,by+2*k,k,p.c('#f2b632'))}
 const rows=c.rows||[],n=Math.floor((bh-head)/rh),cols=Math.floor((W-4*k)/(4*k));for(let i=0;i<n&&i<rows.length;i++){const y=by+head+k*2+i*rh,r=rows[i];if(p.t>0){text3(g,r[0],bx+3*k,y,k,p.c('#ffd772'));text3(g,r[1].slice(0,cols-13),bx+27*k,y,k,p.c('#ffe9a8'));text3(g,r[2],bx+W-w3(r[2],k)-3*k,y,k,p.c('#ffd772'))}else text3(g,r[1].slice(0,cols),bx+2,y,k,'#ffe9a8')}},
 fg(p){const q=p.sub(-112,0,1);q.rect(40,-12,42,2,'#8a5a34');q.rect(40,-6,42,1.8,'#a5703f');q.rect(40,-3,42,1.8,'#a5703f');q.rect(43,-18,2,15,'#3a3550');q.rect(77,-18,2,15,'#3a3550');q.rect(40,-1.2,42,1,'#f4f7ff');q.rr(88,-18,13,11,1.6,'#3f86b5');q.rect(92,-7,5,2,'#235f86');q.rect(88,-14,13,1,'#235f86');q.rr(103,-18,10,8,1.4,'#d6402b');q.rect(106,-10,4,1.4,'#7a2a2a')}};

// ---- the hackspace, cut open like a dolls' house
const ROOMS=[ // each draws in a 60 x 40 box at x,y
 {w:'#c98a3a',f:'#8a5a34',r:1,st(p,x,y){p.rect(x+7,y+22,34,12,'#8a5a34');for(const[a,b,c]of[[10,2,'#d6402b'],[14,2,'#3f86b5'],[18,3,'#5fae7a'],[24,2,'#ffffff'],[28,4,'#8d96a8'],[35,2,'#f2b632']])p.rect(x+a,y+24,b,8,c);p.rect(x+5,y+13,36,2,'#d9a866');p.rect(x+7,y+2,2,11,'#8a5a34');p.rect(x+37,y+2,2,11,'#8a5a34');p.rect(x+10,y+15,9,6,'#2b2640');p.rect(x+11,y+16,7,4,'#7be0c0');p.rect(x+24,y+15,10,1,'#2f6b4f');p.rect(x+26,y+16,2,1.4,'#14131f');p.line(x+30,y+38,x+30,y+33,.6,'#2b2640');p.poly([[x+25,y+31],[x+35,y+31],[x+32,y+34],[x+28,y+34]],'#d6402b');p.glow(x+30,y+29,17,'#ffe9a8',.5)},
  an(p,x,y,t){const k=(t*1.2)%1;p.ell(x+36+k*2,y+18+k*12,.8+k*1.8,.8+k*1.8,'#f0d8c4')}},
 {w:'#3b2f5e',f:'#5a3a26',r:4,r2:5,st(p,x,y){for(const[a,c]of[[6,'#d6402b'],[22,'#3f86b5']]){p.rect(x+a,y+2,12,28,c);p.rect(x+a,y+2,2,28,dk(c,.3));p.rect(x+a+1,y+26,10,3,'#ffe9a8');p.rect(x+a+2,y+15,8,9,'#14131f');p.rect(x+a+1,y+11.4,12,2.4,dk(c,.45));p.rect(x+a+3,y+13.6,1,1.8,'#f2b632')}p.line(x+2,y+36,x+58,y+36,.5,'#14131f')},
  an(p,x,y,t){for(const a of[6,22]){const q=Math.floor(t*3+a)%3;p.rect(x+a+3+q*2,y+17,1.4,1.4,'#5fe39a');p.rect(x+a+4,y+21,3,1,'#ff6a5a')}for(let k=0;k<9;k++)p.ell(x+5+k*6.4,y+34.8,1.2,1.2,['#ffd772','#ff6a5a','#5fe39a'][(k+Math.floor(t*2))%3])}},
 {w:'#23405c',f:'#8d96a8',r:0,st(p,x,y){for(let k=0;k<3;k++){const a=x+4+k*13;p.rect(a,y+2,11.4,33,'#14131f');p.rect(a+.8,y+3,9.8,31,'#262a3f');if(p.t>0)for(let r=0;r<10;r++)p.rect(a+1.4,y+4+r*3,8.6,2.2,'#191c2c')}p.line(x+9,y+37.6,x+52,y+37.6,1,'#f07a2c')},
  an(p,x,y,t){for(let k=0;k<3;k++)for(let r=0;r<10;r+=p.t?1:2)for(let j=0;j<4;j+=p.t?1:2)if(rnd(Math.floor(t*(3+j)+r*7+k*31+j*13))>.45)p.rect(x+6+k*13+j*1.7,y+4.8+r*3,.9,.7,['#5fe39a','#5fe39a','#ffb02e','#4ec4ff'][(j+r)%4])}},
 {w:'#2f7a70',f:'#d8c9a8',r:3,st(p,x,y){for(let r=0;r<3;r++)for(let k=0;k<2;k++){const a=x+4+k*12,b=y+2+r*7.6;for(let j=0;j<4;j++){p.rect(a+1+j*2.4,b+4.4,1.6,3,'#7a4a1e');if(p.t)p.rect(a+1+j*2.4,b+6.6,1.6,.9,'#ffd772')}p.rect(a,b,11,4.8,'#f2b632');p.rect(a+3,b+2.4,5,1.2,'#b9821c')}p.rect(x+33,y+2,11,26,'#eef1f8');p.rect(x+33,y+19,11,.8,'#aab2c8');p.rect(x+41.6,y+10,1,5,'#8d96a8');p.rect(x+35,y+22,3,3,'#d6402b');p.rect(x+35,y+14,2,2.6,'#5fae7a')},an(){}},
 {w:'#7a3d5c',f:'#5a3a26',r:2,st(p,x,y){p.rect(x+6,y+14,36,21,'#f4f0ff');p.rect(x+7,y+15,34,19,'#f6be3b');for(let k=0;k<5;k++){const a=x+9+k*6.3;p.rect(a,y+20,5,k===1?6.5:4.4,'#231f3a');p.rect(a+.6,y+20.8,3.8,k===1?5:3,'#6fa5cf');p.rect(a-.3,y+19,5.6,1,'#14131f')}p.ell(x+13,y+5,9,5,'#3f86b5');p.ell(x+33,y+5,9,5,'#f07a2c');p.ell(x+11,y+7,5,3,'#5aa0cc');p.ell(x+31,y+7,5,3,'#ff9a52')},an(p,x,y,t){p.rect(x+9+(t*3)%30,y+21,1.2,1.2,'#d6402b')}},
 {w:'#b4553f',f:'#5a3a26',r:-1,st(p,x,y){p.rect(x+4,y+2,1.6,24,'#8a5a34');p.rect(x+46,y+2,1.6,24,'#8a5a34');for(const b of[6,18]){p.rect(x+4,y+b,43,2,'#a5703f');p.rect(x+6,y+b+2,40,3,'#f4f0ff')}p.rr(x+15,y+20,31,5,2,'#3f86b5');p.ell(x+11,y+24,4,3.4,'#f6c7a4');p.ell(x+9,y+25,3,3.2,'#ead07a');p.rect(x+12,y+23.6,1.6,.6,'#231f3a');p.rr(x+15,y+8,31,5,2,'#5fae7a');p.rr(x+6,y+8.6,8,3.6,1.4,'#ffffff');p.rect(x+50,y+2,7,9,'#8a5a34');p.rect(x+51.6,y+11,3.6,4,'#ffe9a8')},an(p,x,y,t){const z=(t*.5)%1;p.text('Z',x+16+z*6,y+29+z*5,3.4,'#ffffff')}}];
const hackGeo=H=>H>=146?2:1;
BLD.hack={n:'Hackspace',w:208,st(p,S,H){const X0=-100,W=200,n=hackGeo(H),top=49+n*43.5,Br='#3c5a72',Tr='#f2e3c8';p.rect(X0,12,W,top-12,Br);bricks(p,X0,12,W,32,'#46677f','#34506a');
 p.rect(X0-3,top,W+6,4.4,Tr);p.rect(X0-3,top-.8,W+6,1.2,'#b99f7a');snowcap(p,X0-3,X0+W+3,top+4,2.6);p.rect(X0,45,W,3.6,Tr);if(n>1)p.rect(X0,89.4,W,3,Tr);
 for(let i=0;i<n*3;i++){const R=ROOMS[n>1?[3,4,5,2,0,1][i]:i],x=X0+3+(i%3)*67,y=48.6+Math.floor(i/3)*43.8;p.rect(x,y,60,40.4,R.w);p.rect(x,y+38.8,60,1.6,dk(R.w,.4));p.rect(x,y,1.2,40,dk(R.w,.3));p.rect(x,y,60,2,R.f);if(p.t>1)for(let k=0;k<14;k++)p.rect(x+3+k*4.2,y+2,.5,36,lt(R.w,.07));R.st(p,x,y)}
 p.rect(X0+14,12,52,29,'#1f3246');for(let k=0;k<9;k++)p.rect(X0+16,13+k*3,48,2.2,k%2?'#6c8296':'#7b91a5');p.rect(-10,12,20,28,'#2a1d2c');p.rect(-8,12,16,26,'#d6402b');p.rect(-5.5,24,11,11,'#ffd772');p.rect(5,20,1.4,3,'#f2b632');p.rect(-19,40.5,38,2,'#f4f7ff');for(const[a,c]of[[24,'#ffd772'],[40,'#7be0c0'],[56,'#e08a7a']]){p.rect(a,20,12,16,c);p.rect(a+2,30,8,1.4,'#231f3a');p.rect(a+2,24,8,4,dk(c,.3))}win(p,78,20,14,14);
 if(!S.d3)p.ell(-40,top+6,10,3,'#ffffff');duck(p.sub(-40,top+6.6,Math.min(.5,(H-top-8)/22>0?.5:.2)),p.t);p.line(56,top+4,56,top+10,1.4,'#2b2640');p.ell(58,top+12,6.4,6.4,'#c9cfe0');p.ell(60,top+13.6,5,5.2,'#8f97b4')},
 an(p,S,H,c){const n=hackGeo(H);for(let i=0;i<n*3;i++){const R=ROOMS[n>1?[3,4,5,2,0,1][i]:i],x=-97+(i%3)*67,y=48.6+Math.floor(i/3)*43.8;R.an(p,x,y,c.t);if(R.r>=0)person(p,RES[R.r],'R'+R.r,x+50,y+2.2,c.t*.4+i*.3,-1,true,{in:1});if(R.r2)person(p,RES[R.r2],'R'+R.r2,x+40,y+2.2,c.t*.5,-1,true,{in:1})}},
 fg(p){p.ell(-6,-16.4,6,4,'#f07a2c');p.ell(-.4,-12,3.4,3.2,'#f07a2c');p.poly([[-3,-10],[-2.6,-6.8],[-.6,-9]],'#f07a2c');p.poly([[2.6,-10],[2.2,-6.8],[0,-9]],'#f07a2c');p.rect(.6,-12,.9,1.2,'#231f3a');p.line(-11.4,-16,-16,-11,1.6,'#f07a2c');for(let k=0;k<5;k++){p.rect(50+rnd(k)*2,-19+k*2.6,18,2.2,k%2?'#e8d3ab':'#f3e4c6');p.rect(50+rnd(k)*2,-19+k*2.6,18,.5,'#b99a68')}}};

// ---- the old town square
const gableHouse=(p,x,w,h,wall,roof)=>{const T='#4a2c34',rh=w*.62;p.rect(x-w/2,12,w,h,wall);p.poly([[x-w/2-3,12+h],[x+w/2+3,12+h],[x,12+h+rh]],roof);const st=p.t===0?1/p.s:.8;for(let u=-w/2-4;u<w/2+4;u+=st){const y=12+h+rh*(1-Math.abs(u)/(w/2+3));p.rect(x+u,y-1,st+.1,3.4,'#f4f7ff')}
 for(const y of[12,12+h*.48,11+h])p.rect(x-w/2,y,w,1.6,T);for(const u of[-w/2,w/2-1.6,-.8])p.rect(x+u,12,1.6,h,T);if(p.t>0){p.line(x-w/2+1,12+h*.5,x-w*.2,11+h,1.1,T);p.line(x+w/2-1,12+h*.5,x+w*.2,11+h,1.1,T)}
 win(p,x-w*.32,12+h*.6,w*.2,h*.24);win(p,x+w*.13,12+h*.6,w*.2,h*.24);win(p,x-w*.32,12+h*.14,w*.2,h*.24);p.rect(x+w*.13,12,w*.22,h*.4,'#7a2a2a');p.ell(x,12+h+rh*.34,w*.085,w*.085,'#ffd772')};
BLD.square={n:'Town square',w:178,st(p,S,H){const k=Math.min(1.15,(H-14)/86);gableHouse(p,-66,36,34*k,'#f3e4c6','#c23a28');gableHouse(p,-24,32,46*k,'#7fb4d6','#7a2f3a');gableHouse(p,64,40,36*k,'#f2b24a','#3d5a80');p.rect(-58,12+34*k+16,6,12,'#a5482f');p.rect(-59,12+34*k+27,8,2,'#f4f7ff');
 const h=78*k;pine(p,20,12,h,0);
 p.rect(40,12,1.6,26,'#5a3a26');p.rect(66,12,1.6,26,'#5a3a26');p.rect(38,12,32,11,'#8a5a34');for(let i=0;i<6;i++)p.poly([[37+i*5.8,34],[42.8+i*5.8,34],[42+i*5.4,40],[38+i*5.4,40]],i%2?'#f7f9ff':'#d6402b');for(let i=0;i<6;i++)p.rect(40+i*4.8,23,2.4,4.4,i%2?'#d98a3a':'#7a4a1e')},
 an(p,S,H,c){const k=Math.min(1.15,(H-14)/86),h=78*k,cs=['#ffd772','#ff6a5a','#7be0c0','#8fc6ff'];for(let i=0;i<22;i++){const f=i/22,w=h*.27*(1-f)+1,x=20+Math.sin(i*2.4)*w*.86,y=12+h*(.17+f*.66);if((i+Math.floor(c.t*2))%4)p.ell(x,y,1.4,1.4,cs[i%4])}p.poly([[20,12+h*.94],[17,12+h*1.02],[23,12+h*1.02]],'#ffd23f');p.poly([[20,12+h*1.06],[17,12+h*.97],[23,12+h*.97]],'#ffd23f');if(p.t>1)p.glow(20,12+h,10,'#ffe9a8',.5);
 for(let j=0;j<4;j++){const a=((c.t/4+j/4)%1);p.ell(-55+a*8+Math.sin(a*8)*1.5,12+34*k+31+a*22,1.6+a*3,1.4+a*2.6,a<.5?'#f4f7ff':'#c9bcd6')}}};

// ---- log hut by the frozen lake
BLD.hut={n:'Hut and lake',w:140,st(p,S,H){if(!S.d3){p.ell(44,50,13,13,'#ffe9a8');p.ell(44,50,10,10,'#ffffff');const g=hillMid;for(let x=26;x<62;x+=.8)p.rect(x,10,.9,Math.max(0,g(S.x0+x+S.bx)-10),p.t===0?'#a9cfe6':'#b4b7de');
 pine(p,-56,12,36,1);pine(p,-44,12,24);pine(p,56,12,46,1);pine(p,66,12,30);}
 p.rect(-24,12,42,22,'#7a3a2e');for(let i=0;i<(p.t?5:4);i++)p.rect(-24,14+i*4.4,42,p.t?1.4:1.8,'#b5704a');if(!S.d3){p.poly([[-30,33],[24,33],[-3,54]],'#f4f7ff');p.poly([[-30,33],[24,33],[20,37],[-26,37]],'#bcd0ea');p.rect(6,42,6,15,'#7a2a2a');p.rect(5,56,8,2,'#f4f7ff')}win(p,-18,19,9,9);p.rect(2,12,9,15,'#2a2f52');p.rect(8.6,19,1.2,1.8,'#f2b632')},
 an(p,S,H,c){for(let k=0;k<5;k++){const a=((c.t/4+k/5)%1);p.ell(9+a*11+Math.sin(a*9)*2,59+a*28,1.8+a*4,1.6+a*3.4,a<.5?'#ffffff':'#c9d3ee')}},
 fg(p,S,H,c){p.ell(34,-17,40,6.6,'#3f86b5');p.ell(34,-16.6,37,5.4,'#a9cfe6');p.rect(18,-18,10,1.2,'#ffffff');p.rect(46,-14,14,1.2,'#ffffff');p.ell(52,-18.4,4.4,1.6,'#2a2f52');
 p.ell(-46,-11,9,7.6,'#8a8fc4');p.ell(-46,-1,7,6.4,'#8a8fc4');p.ell(-46,-11,7.6,6.4,'#ffffff');p.ell(-46,-1,5.6,5,'#ffffff');p.rect(-50,4,8,4.4,'#2a2f52');p.rect(-52,3.6,12,1.6,'#2a2f52');p.rect(-44.6,0,1.6,1.6,'#10131f');p.rect(-48.4,0,1.6,1.6,'#10131f');p.poly([[-45,-2.4],[-45,-.6],[-39,-2]],'#f07a2c');p.rect(-51.4,-5,11,1.8,'#d6402b')},
 fa(p,S,H,c){const t=c.t,b=(t%10)>8.4;p.rect(30,-18,9,3,'#7a2a2a');p.rr(30.6,-15.4,8,8.4,2,'#5fae7a');p.ell(35,-4.6,3.4,3.2,'#f1b48a');p.rr(30.8,-3,8.6,3,1.2,'#d6402b');p.ell(34.6,.6,1.3,1.3,'#ffffff');p.rect(37,-5,1.1,1.6,'#10131f');p.line(38,-11,52,-1-(b?2:0),1.1,'#7a2a2a');p.line(52,-1-(b?2:0),52,-17+(b?5:0),.35,'#ffffff');if(b){p.ell(52.4,-12,3,1.7,'#f2b632');p.poly([[49.6,-12],[47,-10],[47,-14]],'#f2b632')}}};
// ---- pizza truck and pizzeria, as they stand outside the congress. Everybody runs here on P
const COOKS=[{skin:'#e2a172',hair:'#2b2b33',top:'#f4f0ff',leg:'#3a3550',hat:'beanie',hc:'#ffffff',acc:'none',ac:'#ffffff'},{skin:'#8a5638',hair:'#1c1420',top:'#f4f0ff',leg:'#3a3550',hat:'beanie',hc:'#d6402b',acc:'none',ac:'#ffffff'}];
const pieR=H=>clamp((H-78)/2,6,20); // the big pizza on the truck grows with the screen
function pie(p,x,y,r){for(const[a,b,o]of[[1.15,6.63,0],[.35,1.15,r*.2]]){const m=(a+b)/2,X=x+o*Math.cos(m),Y=y+o*Math.sin(m);
  for(const[R,c]of[[r,'#a5703f'],[r*.82,'#f2b632']]){const P=[[X,Y]];for(let i=0;i<=20;i++){const q=a+(b-a)*i/20;P.push([X+R*Math.cos(q),Y+R*Math.sin(q)])}p.poly(P,c)}}
 for(const[a,d]of[[.75,.76],[1.7,.55],[2.7,.5],[3.6,.58],[4.6,.52],[5.7,.5]])p.ell(x+r*d*Math.cos(a),y+r*d*Math.sin(a),r*.15,r*.15,'#d6402b')}
// a slice in the hand of somebody who faces d, tip towards the mouth
function slice(p,x,y,d){p.poly([[x,y],[x+d*6.4,y+3],[x+d*6.4,y-3]],'#f2b632');p.poly([[x+d*6,y+3.4],[x+d*8,y+3],[x+d*8,y-3],[x+d*6,y-3.4]],'#8a5a34');if(p.t>0)p.ell(x+d*4.4,y,1,1,'#d6402b')}
const awning=(p,x,w,y,h,n,c)=>{for(let i=0;i<n;i++){const a=x+w*i/n,b=x+w*(i+1)/n,m=x+w/2,q=u=>m+(u-m)*.94;p.poly([[a,y],[b,y],[q(b),y+h],[q(a),y+h]],i%2?'#f7f9ff':c)}};
BLD.pizza={n:'Pizza corner',w:208,food:1,st(p,S,H){const C='#f2e3c8',I='#2b2640',B='#b5614a',D='#8c4438',Wd='#8a5a34',r=pieR(H),ch=Math.min(H-12,100);
 // truck: cab, box, bumper, wheels
 p.poly([[-100,18],[-72,18],[-72,55],[-87,55],[-97,38],[-100,36]],C);p.poly([[-94.6,38],[-78,38],[-78,51],[-87,51]],'#2a2f52');p.rect(-74,18,72,47,C);p.rect(-8,18,6,47,dk(C));
 p.rect(-100,18,98,8,'#2f6b4f');p.rect(-100,26,98,1.4,'#d6402b');p.rect(-102,15.6,101,3,I);p.rect(-100.6,29,3.6,4,'#ffe9a8');
 for(const x of[-84,-20]){p.ell(x,19,7,7,I);p.ell(x,19,3.6,3.6,'#8d96a8')}
 p.rect(-75,64,74,2.4,'#fff4d6');snowcap(p,-75,-1,66,2.2);snowcap(p,-87,-75,55,1.8);
 // its hatch: warm light, the oven, a shelf
 p.rect(-67,33,54,24,'#4a2c34');p.vgrad(-65.6,34,51.2,22,['#ffc861','#ffe9a8']);p.rect(-63,34,16,15,'#8d96a8');p.rect(-63,47.4,16,1.6,'#c9cfe0');p.rect(-24,44,10,1.4,Wd);for(let i=0;i<3;i++)p.rect(-23+i*3,45.4,2,3.6,['#d6402b','#5fae7a','#f07a2c'][i]);
 p.rect(-69,32,58,2,Wd);awning(p,-70,60,55,8,8,'#d6402b');
 if(!S.d3){p.rect(-39,66,2,6,I);pie(p,-38,68+r,r)} // a model in 3D
 // pizzeria: brick, an open front with a stone oven, chimney, sign
 p.rect(79,74,11,ch-74,D);p.rect(77.6,ch,13.8,2.4,B);snowcap(p,78,91,ch+2.2,1.8);
 p.rect(14,12,84,63,B);bricks(p,14,12,84,62,'#a65441','#c26e54',33);p.rect(91,12,7,63,D);p.rect(11,75,90,2.6,'#fff4d6');snowcap(p,11,101,77.4,2.2);
 p.rect(22,29,66,34,'#4a2c34');p.rect(23.4,30,63.2,32,'#c98a3a');p.rect(23.4,52,24,1.4,Wd);for(let i=0;i<4;i++)p.rect(25+i*5.4,53.4,3.6,5,['#5fae7a','#d6402b','#fff3dc','#8a6fa8'][i]);
 {const half=(rx,ry,c)=>{const P=[];for(let i=0;i<=16;i++)P.push([70+rx*Math.cos(i/16*Math.PI),30+ry*Math.sin(i/16*Math.PI)]);p.poly(P,c)};half(15,21,'#8d96a8');half(13,18.6,'#c9cfe0');half(8,11,'#14131f')}
 p.rect(19,12,72,15.6,Wd);if(p.t>0)for(let x=23;x<91;x+=6)p.rect(x,12,.7,15.6,'#5a3a26');p.rect(17,27.6,76,2.6,'#a5703f');awning(p,17,76,61,7,9,'#2f6b4f');
 p.rr(32,69,46,12,1.4,'#14131f');p.text('PIZZA',55,70.8,6.6,'#ffd772');p.rect(32,80.6,46,1.6,'#f4f7ff')},
 an(p,S,H,c){const t=c.t,ch=Math.min(H-12,100);
 p.rect(-61,37,12,7,'#14131f');p.rect(-60,37,10,2.6+Math.sin(t*3),'#f07a2c');person(p,COOKS[0],'cook0',-35,28,t*.4,-1,true,{noshadow:1});mask(p,S,-44,27.4,18,5,'#f2e3c8');mask(p,S,-44,32,18,2,'#8a5a34');
 person(p,COOKS[1],'cook1',37,23,t*.4,1,true,{noshadow:1});mask(p,S,28,21,18,6.8,'#8a5a34');mask(p,S,28,27.6,18,2.6,'#a5703f');
 // dough in the air, fire in the oven, smoke above
 {const u=t*.8%1,y=43+(c.pizza?16:11)*4*u*(1-u),k=1.1+1.5*Math.abs(Math.sin(t*4));p.ell(47,y,5.6,k+.6,'#a5703f');p.ell(47,y+.2,5,k,'#fff3dc')}
 for(let i=0;i<3;i++){const h=5+2*Math.sin(t*5+i*2),x=66+i*4;p.poly([[x-3,30.2],[x+3,30.2],[x,30+h]],['#f0592a','#ffb02e','#f0592a'][i])}if(p.t>1)p.glow(70,34,16,'#ff9a52',.4);
 for(let j=0;j<4;j++){const a=(t/4+j/4)%1;p.ell(84.5+a*8+Math.sin(a*8)*1.5,ch+4+a*18,1.6+a*3,1.4+a*2.6,a<.5?'#f4f7ff':'#c9bcd6')}
 // fairy lights. All of them are on while people eat
 for(let i=0;i<20;i++)if(c.pizza||(i+Math.floor(t*2))%4)p.ell(i<9?-70+i*8:19+(i-9)*7.4,i<9?63.4:68.4,1.1,1.1,['#ffd772','#ff6a5a','#7be0c0'][i%3])},
 fg(p){for(const x of[-58,-4]){p.ell(x,-21,6,1.6,'#2b2640');p.rect(x-1,-21,2,13,'#2b2640');p.ell(x,-8.4,11,2.6,'#5a3a26');p.ell(x,-7.4,11,2.4,'#a5703f');p.ell(x-1,-6.6,6.4,1.8,'#8a5a34');p.ell(x-1,-6.2,5.4,1.3,'#f2b632')}
 for(let k=0;k<5;k++){const x=60+rnd(k)*2;p.rect(x,-20+k*2.8,19,2.4,k%2?'#e8d3ab':'#f3e4c6');p.rect(x,-20+k*2.8,19,.6,'#b99a68');p.rect(x+13,-20+k*2.8,2,2.4,'#d6402b')}}};

// ---- the Congress Lounge, cut open: blue wall behind the DJ, red light on the floor. People on the path in front dance too
const loungeTop=H=>Math.min(H-21,112),SPOTS=[[-82,'255,106,90'],[-54,'255,176,46'],[-24,'111,180,255'],[24,'111,180,255'],[54,'255,106,90'],[82,'255,176,46']];
const tile=(t,i)=>['#e08a7a','#f2b632','#8a6fa8','#3f86b5','#5fae7a'][Math.floor(rnd(i*7+Math.floor(t+i*.3)*3)*5)]; // colour of a square of the dance floor outside
BLD.lounge={n:'Congress Lounge',w:200,dance:1,st(p,S,H){const W='#4b5677',Lg='#6b779c',I='#14131f',top=loungeTop(H);
 // foyer
 p.rect(-98,12,196,top-10,W);p.rect(92,12,6,top-10,'#39425f');p.rect(-98,12,2,top-10,Lg);for(const x of[-86,-64,-42,30,52,74])win(p,x,17,12,8.6);
 p.rect(-14,12,28,17.6,I);for(const x of[-12,.8]){p.rect(x,12,11.2,16,'#7a2a2a');p.rect(x+3,19,5.2,6,'#ffd772')}p.rect(-18,29,36,2,'#f4f7ff');
 // hall
 p.rect(-95,31.6,187,top-31,I);p.vgrad(-93,34,183,top-34,['#231f3a','#3b2f5e','#8a3148']);p.vgrad(-37,34,74,top-46,['#2a2f52','#3f7fb5','#4f9acb']);if(p.t>0)for(let x=-37;x<=37;x+=9.25)p.rect(x-.4,34,.8,top-46,'#2a4a78');
 p.rect(-32,34,64,2.4,'#3a3550');for(const x of[-44,44]){p.rect(x-7,34,14,33,I);p.rect(x-6,35,12,31,'#262a3f')}
 // truss with spotlights, two mirror balls
 for(const y of[top-5,top-10])p.rect(-93,y,183,1.3,'#8d96a8');if(p.t>0)for(let x=-93;x<86;x+=7)p.line(x,top-9.4,x+3.5,top-4.6,.6,'#8d96a8');for(const[x]of SPOTS)p.rr(x-2.6,top-16,5.2,6.4,1,'#3a3550');for(const x of[-68,68])p.rect(x-.3,top-13,.7,4,'#8d96a8');
 p.rect(-101,top,202,11,'#2a2f52');p.rect(-101,top,202,1.2,Lg);p.text('LOUNGE',0,top+(p.t<2?1.4:2.6),6.2,'#ffd772');snowcap(p,-101,101,top+10.6,2.2)},
 an(p,S,H,c){const t=c.t,top=loungeTop(H);
 SPOTS.forEach(([x,q],i)=>{const a=Math.sin(t*.7+i*1.7)*.35,l=top-50;if(p.t>=2)for(const k of[.06,.13]){const e=v=>x+Math.tan(v)*l;p.poly([[x-1,top-16],[clamp(e(a-k),-93,90),34],[clamp(e(a+k),-93,90),34],[x+1,top-16]],`rgba(${q},.15)`)}p.ell(x,top-16,2.4,1.8,'#'+q.split(',').map(v=>(+v).toString(16).padStart(2,'0')).join(''))});
 for(const x of[-68,68]){p.ell(x,top-17,4.6,4.6,'#8d96a8');for(let i=0;i<7;i++)if(rnd(Math.floor(t*2)+i*5+x)>.4)p.rect(x-3.4+rnd(i)*5.6,top-20.4+rnd(i+9)*5.6,1.2,1.2,'#ffffff');
  if(p.t>0)for(let i=0;i<7;i++){const u=(i/7+t*.03)%1;p.rect(x-22+u*44,38+rnd(i+x)*(top-62),1.1,1.1,'#ffe9a8')}}
 // loudspeakers move with the beat, 2 per second
 const beat=Math.abs(Math.sin(t*2*Math.PI));for(const x of[-44,44])for(const y of[42,57]){p.ell(x,y,4.6+beat*.6,4.6+beat*.6,'#5c6685');p.ell(x,y,2,2,'#14131f')}
 person(p,RES[2],'R2',0,37,t,Math.floor(t/4)%2?1:-1,true,{noshadow:1});p.rect(-19,34,38,13,'#2b2640');p.rect(-20,46.4,40,1.6,'#8d96a8');for(const x of[-12,12])p.ell(x,48.4,5,1.2,'#14131f');
 for(let i=0;i<8;i++)p.rect(-15.6+i*4,36,2.6,2+7*Math.abs(Math.sin(t*(1.6+i%3*.5)+i)),i%2?'#ffd772':'#f07a2c');
 [[-84,3],[-70,6],[-57,7],[57,1],[70,0],[83,4]].forEach(([x,k],i)=>{const b=t*2+i*.25;person(p,RES[k],'R'+k,x,34.6,t+i*.17,Math.floor(b/4)%2?1:-1,false,{in:1,hop:3*Math.abs(Math.sin(b*Math.PI))})});
 for(let i=0;i<10;i++)p.rect(-80+i*16,-4,15.2,5.5,tile(t,i))}};
// ---------- more places of a congress, all run by volunteers. What matters is above y 47, where the train doesn't hide it
const roofY=(H,m)=>Math.min(H-21,m); // where the wall ends if a sign stands on the roof
// somebody from ALL who works here
const who=(p,k,x,y,t,d=-1,o={})=>person(p,ALL[k],k,x,y,t*.4+k*.3,d,!o.go,{noshadow:1,...o});
// hide the legs of somebody behind a counter. In 3D the moving picture lies on the front, so cut a hole into it
const mask=(p,S,x,y,w,h,c)=>S.d3?p.cut(x,y,w,h):p.rect(x,y,w,h,c);
const sign=(p,x,y,w,str,c='#ffd772',bg='#14131f')=>{p.rr(x-w/2,y,w,12,1.4,bg);p.text(str,x,y+(p.t===0?1.6:p.t===1?3:3.2),5.8,c);p.rect(x-w/2,y+11.4,w,1.6,'#f4f7ff')};
// a counter from x0 to x1: `hide` paints it again over the person who stands at x
const counter=(p,x0,x1,y,c)=>{p.rect(x0,34,x1-x0,y-34,c);p.rect(x0-2,y-.6,x1-x0+4,2.6,'#a5703f')};
const hide=(p,S,x,y,c,w=22)=>{mask(p,S,x-w/2,34.2,w,y-34.8,c);mask(p,S,x-w/2,y-.6,w,2.6,'#a5703f')};
// ground floor: wall, darker right side, windows, a door and the floor of the storey above
const ground=(p,x0,x1,c,door=0)=>{p.rect(x0,12,x1-x0,21,c);p.rect(x1-5,12,5,21,dk(c,.4));for(let x=x0+7;x<x1-15;x+=p.t===0?22:18)if(Math.abs(x+5-door)>15)win(p,x,18,10,8.6);
 p.rect(door-8,12,16,17,'#14131f');for(const a of[-6.8,.6]){p.rect(door+a,12,6.2,15.4,'#7a2a2a');p.rect(door+a+1.4,18,3.2,6.4,'#ffd772')}p.rect(x0-2,32,x1-x0+4,2.2,lt(c,.4))};
const steam=(p,x,y,t,n=4,h=18,k=1)=>{for(let j=0;j<n;j++){const a=(t/4+j/n)%1;p.ell(x+(a*7+Math.sin(a*8)*1.5)*k,y+a*h,(1.3+a*2.6)*k,(1.1+a*2.2)*k,a<.5?'#f4f7ff':'#c9bcd6')}};
// a speech bubble whose tip points at x,y-4
function bubble(p,x,y,str,c='#d6402b'){const k=p.t===0?1.4:1,l=str.length>1;p.rr(x-8.5*k,y,17*k,15*k,2,'#231f3a');p.rr(x-7.6*k,y+.9,15.2*k,13.2*k,1.6,'#ffffff');p.poly([[x-2,y+1],[x+3,y+1],[x,y-4]],'#ffffff');p.text(str,x,y+(l?5:3),l?5.6:8.4,c)}
const TOPICS=['LOETEN','MESH','RUST','VIM','EMACS','FUNK','TEE','LINUX','SYNTHS','RISC-V','GNU','RETRO','MODEM','ROBOTS','3D']; // of the small sessions, at most 6 letters

// ---- coffee lab: a moka pot one can live in, and a bar for hand ground beans, poured by hand, by siphon or by machine
const mokaK=H=>(Math.min(H-13,112)-12)/77;
function carafe(p,x,y,c='#a9cfe6'){p.poly([[x-4,y],[x+4,y],[x+1.4,y+6.4],[x-1.4,y+6.4]],c);p.poly([[x-4,y],[x+4,y],[x+2.6,y+3],[x-2.6,y+3]],'#5a3a26')}
BLD.coffee={n:'Coffee lab',w:176,coffee:1,st(p,S,H){const top=roofY(H,96),D='#5a3a26',q=p.sub(-58,12,mokaK(H)),A='#8d96a8',B='#626c8c',L='#c9cfe0';
 for(const[y0,y1,a,b]of[[0,30,21,16],[34,64,15,21]]){q.poly([[-a,y0],[a,y0],[b,y1],[-b,y1]],A);q.poly([[a*.4,y0],[a,y0],[b,y1],[b*.4,y1]],B);q.poly([[-a,y0],[-a*.55,y0],[-b*.55,y1],[-b,y1]],L)}
 q.rect(-17,30,34,4,'#4b5677');q.poly([[-19.6,60],[-28,67],[-16.8,44]],L);q.poly([[18,63],[31,63],[29,35],[24.4,35],[25.4,57.6],[18,57.6]],'#14131f');q.poly([[-21,64],[21,64],[5,71],[-5,71]],A);q.poly([[-21,64],[-17,64],[-3,69],[10,69],[5,72],[-5,72]],'#f4f7ff');q.ell(0,74,3.4,3.2,'#14131f');
 q.rr(-6,0,12,19,5,'#4a2c34');q.rr(-4.4,0,8.8,17.2,4,'#ffd772');q.ell(0,48,7.4,7.4,'#4a2c34');q.ell(0,48,5.6,5.6,'#ffd772');q.rect(-.5,42.6,1,11,'#4a2c34');q.rect(-5.6,47.6,11,1,'#4a2c34');q.ell(-13,15,2.2,2.2,'#f2b632');
 // the bar
 p.rect(-22,12,106,top-12,'#7a5a3c');p.rect(79,12,5,top-12,D);p.rect(-22,12,44,21,'#8a5a34');ground(p,20,84,'#8a5a34',58);p.rect(-24,32,48,2.2,lt('#8a5a34',.4));p.rect(-18,34,97,top-38,'#4a2c34');p.vgrad(-16.6,45,94,top-50,['#e8a65a','#ffdf9a']);
 for(const[x,c]of[[-15,'#c9a878'],[-4,'#d9b98a'],[-9.6,'#b9986a']]){const y=x===-9.6?20:12;p.rr(x,y,12,9.4,3,c);p.rect(x+3,y+3,6,3,D)} // sacks of beans
 for(let y=top-13,r=0;y>64;y-=13,r++){p.rect(-16.6,y,94,1.6,'#8a5a34');for(let i=0;i<(p.t===0?7:11);i++){const w=p.t===0?13:8.4,x=-14+i*w;if(x>40&&!r)break;p.rect(x,y+1.6,w*.62,6.4,rnd(i+r*9)>.3?'#5a3a26':'#a5703f');p.rect(x,y+7,w*.62,1.4,['#d6402b','#2f6b4f','#3f86b5'][i%3])}}
 counter(p,-20,81,46,D);
 // hand filter, siphon, grinder, espresso machine
 p.rect(-17,48,11,1.4,'#3a3550');p.rect(-17,48,1.4,15,'#3a3550');p.rect(-17,61.6,8,1.4,'#3a3550');carafe(p,-9.4,49.4);p.poly([[-14,63],[-4.8,63],[-8.4,56.6],[-10.6,56.6]],'#ffffff');
 p.rect(14.4,48,8,1.4,'#3a3550');p.rect(21.4,48,1.2,18,'#3a3550');p.ell(17,54,3.8,3.6,'#a9cfe6');p.rect(16.2,57,1.6,4,'#a9cfe6');p.ell(17,63.4,3.6,3.6,'#a9cfe6');
 p.rr(43,48,8,9,1,'#3a3550');p.poly([[42,63],[52,63],[49,57],[45,57]],'#a9cfe6');p.poly([[43,61.6],[51,61.6],[49,57],[45,57]],D);
 p.rr(54,48,23,15,2,'#d6402b');p.rect(54,57.4,23,3,'#f4f7ff');p.rect(56,48,19,5.6,'#14131f');for(const x of[60,69]){p.rect(x-1.6,53.4,4,2.2,'#c9cfe0');p.rect(x+1,54,5,1.2,D)}for(let i=0;i<4;i++)p.rect(56+i*5,63,3.6,2.6,'#ffffff');
 sign(p,30,top,58,'KAFFEE');snowcap(p,-22,1,top,2.2);snowcap(p,59,84,top,2.2)},
 an(p,S,H,c){const t=c.t,top=roofY(H,96),k=mokaK(H);steam(p,-58-27*k,12+68*k,t,4,16,1.2);
 // pouring in slow circles; the water runs through into the jug
 const a=Math.sin(t*1.6),x=-9.4+a*1.4;who(p,VOL.barista,4,39,t,-1);hide(p,S,4,46,'#5a3a26');p.rr(-3.4+a,64,6.4,6,1.4,'#c9cfe0');p.line(-3+a,66,x-.4,69.6,1,'#c9cfe0');p.line(x,69,x,62,.6,'#a9cfe6');p.line(-9.4,56.4,-9.4,52,.5,'#5a3a26');
 who(p,14,32,39,t,1);hide(p,S,32,46,'#5a3a26');p.line(47,63,47+3.6*Math.cos(t*5),65+1.1*Math.sin(t*5),1,'#3a3550');
 p.rect(15.4,49.4,3.2,1.4+Math.abs(Math.sin(t*6)),'#6fb4ff');for(let i=0;i<3;i++)p.ell(16+rnd(i)*2.4,52+((t*3+i*1.4)%4),.5,.5,'#ffffff');p.rect(14.6,61,4.8,1+2*(.5+.5*Math.sin(t*.7)),'#5a3a26');
 for(const x of[60.2,69.2])p.line(x,53,x,49.6,.6,'#c98a5a');for(const x of[58.6,67.6])p.rect(x,48,3.4,2.2,'#ffffff');steam(p,64,65,t+1,3,8,.6);if(p.t>1)p.glow(30,top-8,26,'#ffe9a8',.25)}};

// ---- kids space: two towers of a toy castle, a slide into the ball pit. Pedal cars race in the snow in front of it
const PIT=['#d6402b','#f2b632','#3f86b5','#5fae7a','#f7f9ff','#8a6fa8'],slideY=(u,T)=>46+(T-56)*Math.pow(1-u,1.5);
// where the pedal cars are, seen from the middle of the building; y as for the feet of a person
const karts=t=>[0,1].map(i=>{const a=t*(i?.33:.42)+i*2.6,x=72*Math.sin(a),d=Math.cos(a)<0?-1:1;return{c:i?VOL.racer:VOL.driver,x,y:i?-13:-21,d,ph:((x*d/17.5)%1+1)%1}});
BLD.kids={n:'Kids space',w:178,st(p,S,H){const T=Math.min(H-31,92);
 const tower=(x,w,y,c,r)=>{p.rect(x-w/2,12,w,y-12,c);p.rect(x+w/2-4,12,4,y-12,dk(c,.3));p.rect(x-w/2-2,y-4,w+4,4,lt(c,.5));p.poly([[x-w/2-4,y],[x+w/2+4,y],[x,y+w*.72]],r);p.poly([[x+2,y],[x+w/2+4,y],[x,y+w*.72]],dk(r));p.poly([[x-w/2-4,y],[x-w/2+2,y],[x,y+w*.72]],'#f4f7ff')};
 tower(-69,28,T,'#e9a24a','#d6402b');tower(73,24,T-11,'#6fa5cf','#2f6b4f');
 p.rr(-75,12,12,17,5,'#4a2c34');win(p,-74,36,10,9);p.rr(-70,T-14,14,13,4,'#4a2c34');win(p,68,T-29,9,9);p.rect(68,12,10,14,'#4a2c34');
 // slide with its posts, then the pit
 for(const u of[.25,.62]){const x=-54+u*58;p.rect(x,12,2,slideY(u,T)-12,'#f2b632')}
 {const a=[],b=[],r=[];for(let i=0;i<=12;i++){const x=-57+i*5.1,y=slideY(i/12,T);a.push([x,y+1]);b.unshift([x,y-4]);r.unshift([x,y+3.6])}p.poly([...a,...r],'#a12c22');p.poly([...a,...b],'#d6402b')}
 p.rect(3,12,56,32,'#3f86b5');for(let i=0;i<4;i++){p.rect(3+i*14,12,14,32,i%2?'#f2e3c8':'#3f86b5');p.ell(10+i*14,28,4.6,4.6,['#f2b632','#d6402b','#d6402b','#5fae7a'][i])}p.rect(1,42.4,60,2.6,'#f7f9ff');
 if(!S.d3)for(let r=2;r>=0;r--)for(let i=0;i<(p.t===0?9:13);i++){const w=p.t===0?6:4.2;p.ell(5.5+i*w+(r%2)*2,46+r*2.5-(r===2?Math.abs(i/(p.t===0?8:12)-.5)*4:0),2.7,2.6,PIT[Math.floor(rnd(i*7+r*31)*6)])}
 p.line(-54,T+7,62,T-3,.7,'#2b2640');for(const x of[-22,30])p.line(x,T+7-(x+54)*.086,x,T-1,.7,'#2b2640');sign(p,4,T-9,62,'KIDSPACE','#ffffff','#8a5fa0')},
 an(p,S,H,c){const t=c.t,T=Math.min(H-31,92),v=t%5;
 // one after the other comes down the slide and lands in the balls
 const K=[15,16][Math.floor(t/5)%2],u=v/1.7;if(u<1){const e=u*u*.5+u*.5;who(p,K,-52+e*57,slideY(e,T)+1,t,1,{sit:1})}
 for(const[k,x,o]of[[31-K,45,0],[10,29,1.7],[K,12,3.1]]){if(k===K&&u<1)continue;const b=Math.max(0,Math.sin(t*2.4+o))*3;who(p,k,x,37+b,t,x>30?-1:1);mask(p,S,x-10,30,20,12.4,'#3f86b5')}
 if(!S.d3)for(let i=0;i<4;i++){p.rect(3+i*14,28,14,14.4,i%2?'#f2e3c8':'#3f86b5');p.ell(10+i*14,28,4.6,4.6,['#f2b632','#d6402b','#d6402b','#5fae7a'][i])}
 p.rect(3,42.4,56,2.6,'#f7f9ff');for(let i=0;i<(p.t===0?9:13);i++)p.ell(5.5+i*(p.t===0?6:4.2),46.4+Math.abs(Math.sin(t*2.4+i*1.9))*1.4,2.7,2.6,PIT[(i*5+1)%6]);
 for(let i=0;i<4;i++){const a=(t*.7+i*.27)%1;p.ell(12+i*12+a*6*(i%2?1:-1),47+34*a*(1-a)*(.6+rnd(i+Math.floor(t*.7+i*.27)*4)),2.3,2.3,PIT[(i*2+Math.floor(t*.7+i*.27))%6])}},
 fa(p,S,H,c){for(const k of karts(c.t).reverse())person(p,ALL[k.c],k.c,k.x,k.y,k.ph,k.d,false)}};

// ---- waffle bakery: a market hut where visitors bake pancakes and waffles themselves
// In a hand there is only room for a few bars, as in 3D. Everything snaps to whole dots, so the bars stay evenly spaced
function waffle(p,x,y,r){const big=r>8,n=big?p.t===0?2:3:p.t===0?0:1,s=p.s,dots=v=>p.aa?v:Math.round(v*s)/s,rad=v=>p.aa?v:dots(v)+.35/s,mid=v=>p.aa?v:Math.floor(v)+.5;
 const q=p.at(mid(p.X(x)),mid(p.Y(y)),s),R=p.aa||!n?rad(r*.9):Math.min(rad(r*.9),rad(r)-1/s),w=Math.max(dots(big?1.2:.8),p.aa?0:1/s);q.ell(0,0,rad(r),rad(r),'#8a5a34');q.ell(0,0,R,R,'#e9a84a');
 for(let i=-n;i<=n;i++){const a=dots(i*R/(n+.6)),l=Math.sqrt(Math.max(0,R*R-a*a));q.rect(a-w/2,-l,w,2*l,'#b9752c');q.rect(-l,a-w/2,2*l,w,'#b9752c')}}
const heart=(p,x,y,k,c)=>p.poly([[x,y-k],[x-k*1.2,y+k*.4],[x-k*.6,y+k],[x,y+k*.5],[x+k*.6,y+k],[x+k*1.2,y+k*.4]],c);
const HOTPAN=[[-22,0],[14,1.3],[56,2.4]];
BLD.waffle={n:'Waffle bakery',w:164,waffle:1,st(p,S,H){const e=Math.min(H-33,84),D='#5a3a26',r=clamp((H-e+2)/2-5,12,22);
 p.rect(-74,12,148,e-12,'#8a5a34');p.rect(68,12,6,e-12,D);if(p.t>0)for(let x=-68;x<68;x+=8)p.rect(x,12,.7,22,D);p.rect(-68,34,136,e-34,'#4a2c34');p.vgrad(-66,45,132,e-47,['#ffc861','#ffe9a8']);
 for(const x of[-54,-30,24,48])heart(p,x,22.4,4.8,'#d6402b');p.rr(-9,14,18,15,1,'#14131f');if(p.t>0)for(const y of[18,21.4,24.8])p.rect(-6.4,y,rnd(y)*4+8,1.1,'#f4f7ff'); // hearts, a slate with the prices
 // shelf with jars and ladles, the counter, bowls, irons and stoves
 p.rect(-66,e-8,132,1.4,'#8a5a34');for(let i=0;i<9;i++)if(i%4!==3)p.rect(-62+i*14,e-6.6,6,4.6,['#d6402b','#fff3dc','#8a6fa8','#5fae7a'][i%4]);counter(p,-72,72,46,'#a5482f');
 p.poly([[-68,53.4],[-54,53.4],[-57,48],[-65,48]],'#a9cfe6');p.rect(-67,52.6,12,1.4,'#fff3dc');p.line(-59,53,-55,60,1,D);
 for(const[x]of HOTPAN)p.rr(x-8,48,16,3,.8,'#3a3550');for(let i=0;i<4;i++)p.rect(29,48+i*1.8,11,1.5,i%2?'#e9a84a':'#f2c879');
 // roof with a waffle that grows with the screen
 p.poly([[-80,e],[80,e],[64,e+13],[-64,e+13]],'#7a2f3a');p.poly([[46,e],[80,e],[64,e+13],[46,e+13]],dk('#7a2f3a'));p.rect(-81,e-1.6,162,3,'#f4f7ff');snowcap(p,-64,64,e+12.4,2.6);
 sign(p,-20,e+(H>112?14:9),62,'WAFFELN');p.rect(44,e+12,3,8,D);waffle(p,45.6,e+6+r,r)},
 an(p,S,H,c){const t=c.t,C='#a5482f';
 [[VOL.baker,-42,1],[17,-4,-1],[18,33,1]].forEach(([k,x,d])=>{who(p,k,x,39,t,d);hide(p,S,x,46,C,20)});
 // irons open and close, a pancake flies
 HOTPAN.forEach(([x,o],i)=>{const u=(t/5+o)%1;if(i<2){const open=u>.7;p.rect(x-7,50.6,14,1.6,open||u<.06?'#f2b632':'#3a3550');if(open){p.line(x-7,51.6,x-9,63,2.2,'#3a3550');p.rect(x-6,51.4,12,1.4,'#e9a84a')}else p.rr(x-8,51,16,3.2,1,'#3a3550');if(u>.45)steam(p,x,54,t+i,3,12,.7)}
  else{p.line(x+7,51,x+15,53,1.3,'#14131f');p.rect(x-7.4,50.4,15,1.8,'#14131f');const v=(t/2.4)%1,y=v<.5?52+88*v*(.5-v)*4*.36:52,w=v<.5?Math.abs(Math.cos(v*12.6)):1;p.ell(x,y+.4,1.6+4.8*w,1+2.4*(1-w),'#e9a84a');for(let k=0;k<3;k++)p.rect(x-5+k*4,47+Math.abs(Math.sin(t*7+k)),2.2,1.6,'#6fb4ff')}});
 // hearts of everybody who likes them
 for(let i=0;i<(c.waffle?6:2);i++){const a=(t/5+i/(c.waffle?6:2))%1,x=-46+i*24+Math.sin(a*7+i)*3,y=66+a*(H-74),k=a<.8?2.2:2.2*(1-a)*5;if(k>.4)heart(p,x,y,k,'#ff6a5a')}}};

// ---- round table: a small stage under a dome, two people on it, and an audience that joins in
BLD.round={n:'Round table',w:192,st(p,S,H){const h=Math.min(H-13,118)-34,half=(rx,ry,c,y=34)=>{const P=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI;P.push([rx*Math.cos(a),y+ry*Math.sin(a)])}p.poly(P,c)};
 half(95,h+2.4,'#f4f7ff');half(94,h,'#3f7a8a');half(86,h-5,'#2a2f52');half(80,h-9,'#3b2f5e');p.poly([[-5,34+h-8],[5,34+h-8],[34,34],[-34,34]],'#6a4a6e');if(p.t>0)p.poly([[-3,34+h-8],[3,34+h-8],[21,34],[-21,34]],'#8a5f6a');
 p.rect(-95,12,190,20,'#2f5f6c');p.rect(88,12,7,20,'#224450');p.rect(-96,31,192,3,'#8fc0c8');for(let i=0;i<13;i++)p.ell(-84+i*14,15.6,1.4,1.4,'#ffd772');p.rr(-46,17.6,92,12,1.4,'#14131f');p.text('RUNDER TISCH',0,p.t===0?19:21,5.4,'#ffd772');
 for(const[x,y,w]of[[-73,8,24],[-55,4,14],[49,8,24],[41,4,14]])p.rect(x,34,w,y,'#7a3d5c'); // steps for the audience
 p.rr(-27,33.6,54,4,1.6,'#a5703f');p.rect(-27,33.6,54,1.4,'#5a3a26');p.line(0,34+h-6,0,34+h-13,.7,'#14131f');p.poly([[-7,34+h-17],[7,34+h-17],[3,34+h-12],[-3,34+h-12]],'#d6402b');p.rect(-.6,34+h,1.4,8,'#2b2640')},
 an(p,S,H,c){const t=c.t,h=Math.min(H-13,118)-34,turn=Math.floor(t/3),k=turn%4,w=Math.sin(t*3)*1.2;p.poly([[.6,42+h],[11,40+h+w],[.6,37+h]],'#f2b632');p.ell(0,34+h-17,4.6,1.6,'#ffe9a8');if(p.t>1)p.glow(0,34+h-19,20,'#ffe9a8',.4);
 const seat=[[-65,42,11],[-49,38,1],[-35,34,13],[35,34,8],[49,38,14],[65,42,3]],ask=Math.floor(rnd(turn)*6); // who from the audience has the word
 seat.forEach(([x,y,n],i)=>{const on=k%2&&i===ask,d=x<0?1:-1;who(p,n,x,y,t+i,d,{hop:on?Math.abs(Math.sin(t*5))*1.2:0});if(on)p.line(x+d*3,y+12,x+d*6,y+25,2,ALL[n].top)});
 for(const[x,n,d]of[[-14,17,1],[14,6,-1]])who(p,n,x,37.4,t,d);p.ell(0,46.4,8,1.8,'#5a3a26');p.ell(0,47.2,8,1.6,'#a5703f');p.rect(-1,37.4,2.2,8.6,'#5a3a26');p.rect(-3.4,48,2,2.8,'#a9cfe6');p.rect(2,48,2,2.8,'#d6402b');
 if(t%3>.4){if(k%2){const[x,y]=seat[ask];bubble(p,x*.93,Math.min(y+30,H-17),'?')}else bubble(p,k?14:-14,Math.min(68,H-17),k?'!':'...','#3f86b5')}}};

// ---- birds of a feather: nesting boxes for people. Whoever has a topic hangs out a sign, and a flock drops in
const NEST=[[-57,0,'#5fae7a','#2f6b4f'],[0,9,'#e08a7a','#7a2f3a'],[57,3,'#6fa5cf','#39425f']],nestY=(H,i)=>46+NEST[i][1]*clamp((H-94)/9,.6,2.4)+clamp((H-110)*.3,0,20);
BLD.bof={n:'Birds of a feather',w:176,st(p,S,H){NEST.forEach(([x,,c,r],i)=>{const y=nestY(H,i),D='#5a3a26';p.rect(x-3,12,6,y-12,'#8a5a34');p.rect(x+1,12,2,y-12,D);p.poly([[x-3,y-10],[x-14,y],[x-10,y],[x-3,y-6]],D);p.poly([[x+3,y-10],[x+14,y],[x+10,y],[x+3,y-6]],D);
  for(const a of[-19,-12])p.rect(x+a,12,1.2,y-12,D);for(let k=16;k<y-2;k+=5)p.rect(x-19,k,8,1.2,D);
  p.rect(x-25,y,50,27,c);p.rect(x+20,y,5,27,dk(c,.35));if(p.t>0)for(let k=1;k<4;k++)p.rect(x-25,y+k*6.8,50,.6,dk(c,.25));p.rr(x-21,y+2,39,26.4,12,D);p.rr(x-19.6,y+3,36.2,24,11,'#ffd08a');p.rect(x-21,y+1.6,39,2.2,D);
  p.poly([[x-30,y+26],[x+30,y+26],[x,y+39]],r);p.poly([[x,y+26],[x+30,y+26],[x,y+39]],dk(r));p.poly([[x-30,y+26],[x-24,y+26],[x,y+36.4],[x+24,y+26],[x+30,y+26],[x,y+40.4]],'#f4f7ff');p.rect(x-26,y-2,52,2.6,'#a5703f')});
  p.poly([[-31,12],[-27,12],[-29,26]],'#8a5a34');p.rr(-40,14,22,13,1.4,'#14131f');p.text('BOF',-29,p.t===0?16:18,5.4,'#ffd772');for(const x of[27,31])p.rect(x-4,12,1.4,7,'#5a3a26');p.rect(20,18,16,1.8,'#a5703f')},
 an(p,S,H,c){const t=c.t;NEST.forEach(([x,,,r],i)=>{const y=nestY(H,i),s=t/23+i*.37,m=Math.floor(s),u=(s-m)*23,n=2+Math.floor(rnd(m*5+i)*2),first=Math.floor(rnd(m*3+i*11)*9);
  // they come one by one and leave together
  for(let k=0;k<n;k++)if(u>k*1.4+.6&&u<21.4){const X=n>2?x-13+k*12:x-9+k*16;who(p,[1,13,8,14,2,18,0,11,9,17,4][first+k],X-1,y+3.4,t+k,k<n/2?1:-1,{hop:u<k*1.4+1?3:0})}
  if(u>4&&u<21&&t%2.4>.5){const k=Math.floor(t/2.4)%n,X=n>2?x-13+k*12:x-9+k*16;for(let j=0;j<3;j++)p.ell(X-2.6+j*2.8,y+31+Math.abs(Math.sin(t*4+j))*1.2,p.t===0?1:1.1,1.1,'#ffffff')}
  if(u>.6&&u<21.4){for(const a of[-12,12])p.rect(x+a,y-4,.8,4,'#2b2640');p.rr(x-22,y-14.4,44,11,1.2,'#14131f');p.text(TOPICS[Math.floor(rnd(m*7+i*13)*TOPICS.length)],x,y-(p.t===0?13.4:11.8),5,'#ffe9a8')}});
 // the feathered ones sit on the roofs, always next to their own kind
 for(let i=0;i<7;i++){const h=i<3?0:i<5?1:2,[x]=NEST[h],y=nestY(H,h),a=(i%3-1)*7+3,b=Math.max(0,Math.sin(t*3+i*2.3)-.6)*5,X=x+a,Y=y+39-Math.abs(a)*.43+b,C=['#d6402b','#3f86b5','#f2b632'][h],d=rnd(Math.floor(t/2)+i)>.5?1:-1;if(Y>H-3)continue;p.ell(X,Y+2.2,2.5,2,C);p.ell(X+d*1.8,Y+4.2,1.6,1.5,C);if(p.t>0){p.poly([[X+d*3,Y+4.8],[X+d*5,Y+4],[X+d*3,Y+3.4]],'#f07a2c');p.poly([[X-d*2,Y+2.6],[X-d*5.4,Y+3.6],[X-d*2,Y+1.4]],dk(C))}}}};

// ---- heaven: where the angels sign up for their shifts, on a cloud
BLD.heaven={n:'Heaven',w:184,st(p,S,H){const top=roofY(H-5,92),W='#dfe5f6',G='#e0a52c',puffs=[[-84,24,11],[-70,30,13],[-52,26,15],[-30,24,14],[-8,26,14],[16,24,14],[38,27,15],[60,25,14],[76,29,12],[87,22,9]];
 for(const x of[-60,-24,24,60])p.rect(x-1.4,12,2.8,12,'#8a6fa8');for(const[x,y,r]of puffs)p.ell(x,y-3,r+1,r*.8,'#aebae0');for(const[x,y,r]of puffs)p.ell(x-1,y,r,r*.82,'#f4f7ff');
 // hall: columns, a sky blue wall, gold on the edges
 p.rect(-70,36,140,top-36,'#aebae0');p.vgrad(-68,37,136,top-41,['#2a4a78','#4f9acb','#a9cfe6']);for(const[x,y,r]of[[-22,top-12,5],[-15,top-10,6],[52,top-10,5]])p.ell(x,y,r*1.5,r*.6,'#d8e6f6');
 for(const x of[-70,-4,64]){p.rect(x-1,36,9,3,W);p.rect(x,36,7,top-40,W);p.rect(x+5,36,2,top-40,'#aebae0');p.rect(x-1,top-7,9,3,W)}
 p.rect(-75,34,150,3,W);p.rect(-75,34,150,1,G);p.rect(-75,top-4,150,5,W);p.rect(-75,top-4,150,1.4,G);snowcap(p,-75,75,top+.8,2.2);
 p.rr(6,49,54,Math.min(24,top-55),1.2,'#14131f'); // the board with the shifts
 p.rr(-59,37,36,12,1.4,'#8a5a34');p.rect(-61,48,40,2.4,'#a5703f');heart(p,-41,42.6,4.2,'#d6402b');
 for(let i=0;i<5;i++)p.rect(-96+i*3.6,12+i*4.4,9,1.8,'#c9cfe0');sign(p,0,top+1,60,'HIMMEL','#ffe9a8','#2f5f96')},
 an(p,S,H,c){const t=c.t,top=roofY(H-5,92),G='#ffd23f';
 hoop(p,0,Math.min(H-4,top+17)+Math.sin(t)*.6,36,3.2,p.t===0?1.8:2.2,G);if(p.t>1)p.glow(0,top+14,34,G,.22);
 // the desk: one signs up, one gets a wrist band
 who(p,VOL.angel,-49,38,t,1);who(p,VOL.bands,-31,38,t,-1);mask(p,S,-61,36.6,40,11.4,'#8a5a34');mask(p,S,-61,48,40,2.4,'#a5703f');if(!S.d3)heart(p,-41,42.6,4.2,'#d6402b');
 // shifts fill up, a full one turns green
 const h=Math.min(24,top-55),n=Math.max(2,Math.floor((h-3)/5.4));for(let i=0;i<n;i++){const f=Math.floor((t*.5+i*3.7)%7),y=49+h-6.4-i*5.4,C=f>3?'#5fe39a':'#ffb02e';if(p.t>1)p.text(['BAR','EINLASS','KABEL','PUTZEN'][i%4],8.4,y,3.2,'#ffe9a8','l');else p.rect(9,y,14+rnd(i)*8,p.t?1.8:2.4,'#ffe9a8');for(let k=0;k<4;k++)p.rect(39+k*5,y,3.6,3.2,k<f?C:'#3a3550')}
 // one is off duty
 who(p,VOL.angel,46,37,t*.3,1,{sit:1});{const z=(t*.4)%1;p.text('Z',54+z*3,56+z*4,3.4,'#ffffff')}
 // and one on the way to the next job
 {const a=t*.35,w=4*Math.sin(t*1.3),up=H>top+56;person(p,ALL[VOL.angel],VOL.angel,up?84*Math.sin(a):85,up?top+20+w:46+w,t*.9,up&&Math.cos(a)>0?1:-1,false,{noshadow:1})}}}; // above the roof if there is room

// ---- phone operation centre: a cordless phone as tall as a house. It rings with the digits typed on any keyboard
const DIAL=['1337','2342','112','4040','0815','3825'];
BLD.poc={n:'Phone operation centre',w:150,st(p,S,H){const T=Math.min(H-17,112),B='#39425f',D='#2a3150',Lg='#5d6a90';
 for(const s of[-1,1]){const x0=s<0?-72:26,x1=x0+46;p.rect(x0,12,46,22,'#b5614a');bricks(p,x0,12,46,20,'#a65441','#c26e54',50+s);p.rect(x1-4,12,4,22,'#8c4438');win(p,x0+8,18,9,9);win(p,x0+27,18,9,9);p.rect(x0+2,34,42,36,'#4a2c34');p.vgrad(x0+3.4,35,39,34,['#e8a65a','#ffdf9a']);p.rect(x0-1,33,48,2.2,'#f2e3c8');p.rect(x0-2,69,50,3,'#f2e3c8');snowcap(p,x0-2,x1+2,71.6,2.4)}
 counter(p,-70,-29,46,'#8a5a34');for(let r=0;r<3;r++)for(let i=0;i<4;i++){const x=46+i*5.6,y=39+r*9.6;p.rect(x-.8,y-1.4,4.6,1.4,'#8a5a34');p.rr(x,y,3,6.4,.6,'#14131f');p.rect(x+.6,y+3.4,1.8,1.8,'#7be0c0')} // phones to borrow
 p.rr(12,T-6,7,H>108?20:15,3,'#14131f');p.rr(-24,12,48,T-12,9,B);p.rect(-24,12,48,12,B);p.rr(15,12,9,T-14,5,D);p.rect(-24,18,2,T-34,Lg);p.rr(-9,T-7,18,2.6,1.2,'#14131f');p.rr(-19,T-29,38,19,2,'#14131f');p.rr(-17.4,T-27.6,34.8,16.2,1.4,'#7be0c0');snowcap(p,-16,10,T-.6,2.2);p.rect(-7,12,14,14,'#14131f');p.rect(-5.4,12,10.8,12.6,'#ffd772')},
 an(p,S,H,c){const t=c.t,T=Math.min(H-17,112),w=(c.word||'').replace(/\D/g,''),v=t%9,no=w?w.slice(-6):DIAL[Math.floor(t/9)%DIAL.length].slice(0,Math.floor(v/.7)),ring=w?1:v>4&&v<8,rows=4,g=(T-34-28)/rows;
 for(let r=0;r<rows;r++)for(let i=0;i<3;i++){const k='#0*987654321'[r*3+i],d='123456789*0#'[(3-r)*3+i],on=v<3.5&&no[no.length-1]===d&&(w||v%.7<.4);p.rr(-17+i*11.6,28+r*g,10,g*.72,1,on?'#ffffff':'#ffd08a');if(p.t>1&&g>7)p.text(d.replace('*','+').replace('#','-'),-12+i*11.6,28+r*g+g*.14,g*.4,'#3a3550')}
 p.text(no||'DECT',0,T-(p.t===0?24:23.4),7,'#1f3b3a');
 // it rings: waves run from the aerial, and somebody answers
 const ax=15.5,ay=T+(H>108?13:8);if(ring)for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;for(const s of[0,Math.PI])hoop(p,ax,ay,5+u*17,5+u*17,p.t===0?1.8:1.3,u<.6?'#ffe9a8':'#c98a8a',s-.6,s+.6)}p.ell(ax,ay,2,2,ring&&Math.floor(t*4)%2?'#ff6a5a':'#5fe39a');
 who(p,VOL.dect,-59,39,t,1);who(p,VOL.angel,-40,38,t,-1);hide(p,S,-50,46,'#8a5a34',40);p.rect(-52,48,3,6,'#14131f');p.rect(-51.4,51,1.8,1.6,'#7be0c0');who(p,VOL.dect,36,35,t,-1,{hop:ring?Math.abs(Math.sin(t*8)):0})}};

// ---- video operation centre: every talk goes through this control room
const BARS=['#f7f9ff','#f2b632','#4ec4ff','#5fae7a','#8a6fa8','#d6402b'];
BLD.voc={n:'Video operation centre',w:172,st(p,S,H){const top=roofY(H,94),W='#39425f';ground(p,-82,82,'#4b5677',-50);p.rect(-82,34,164,top-34,W);p.rect(77,34,5,top-34,'#2a3150');p.rect(-82,34,2,top-34,'#6b779c');p.rect(-77,35,152,top-39,'#1b1a2e');p.vgrad(-77,35,152,14,['#3b2f5e','#1b1a2e']);
 counter(p,-60,66,42,'#2b2640');for(let x=-54;x<60;x+=p.t===0?10:6)p.rect(x,44,3,1.4,['#d6402b','#5fe39a','#ffb02e'][Math.floor(rnd(x)*3)]);
 p.rect(-85,top,170,3,'#6b779c');snowcap(p,-85,85,top+2.8,2.2);sign(p,-44,top+2,40,'VOC');
 p.line(39,top+2,33,top+9,1.4,'#14131f');p.line(39,top+2,45,top+9,1.4,'#14131f');p.rect(37.8,top+2,2.4,8,'#14131f');p.rect(66,top+2,1.4,12,'#2b2640');p.ell(66.6,top+15,4,3.4,'#c9cfe0')},
 an(p,S,H,c){const t=c.t,top=roofY(H,94),y0=52,h=Math.min(top-y0-5,37),sm=(h-2)/2;
 // small screens: test picture, speaker, sound, slides
 const scr=(x,y,w,h,k,live)=>{p.rect(x-1,y-1,w+2,h+2,live?'#d6402b':'#4b5677');p.rect(x,y,w,h,'#14131f');if(k===0)BARS.forEach((c,i)=>p.rect(x+i*w/6,y,w/6+.1,h,c));
  if(k===1){p.vgrad(x,y,w,h,['#3f7fb5','#2a2f52']);const X=x+w/2+Math.sin(t*.9)*w*.16,q=h/24;p.rect(x,y,w,h*.16,'#8a5a34');p.rr(X-4*q,y+h*.14,8*q,10*q,2*q,'#d6402b');p.ell(X,y+h*.14+13*q,3.4*q,3.6*q,'#f1b48a');p.rect(X-3.4*q,y+h*.14+14.6*q,6.8*q,2.6*q,'#5a2e1e');p.rect(X+5*q,y,6*q,10*q,'#a5703f')}
  if(k===2)for(let i=0;i<6;i++)p.rect(x+1+i*(w-1)/6,y+1,(w-1)/6-.8,Math.max(1,(h-2)*Math.abs(Math.sin(t*(1.3+i%3*.6)+i*1.7))),i%2?'#5fe39a':'#ffb02e');
  if(k===3){p.rect(x,y,w,h,'#f4f7ff');const s=Math.floor(t/4);for(let i=0;i<3;i++)p.rect(x+w*.12,y+h*(.68-i*.24),w*(.3+.45*rnd(s*3+i)),h*.12,i?'#8d96a8':'#d6402b')}};
 const cut=Math.floor(t/5);for(let i=0;i<8;i++){const x=(i%4<2?-72:41)+(i%2)*17;scr(x,y0+(i>3?sm+3:0),14.4,sm-1,(i+(i>5?cut:0))%4,i===cut%8)}scr(-34,y0,68,h,c.party?1:cut%4===3?3:1,true);
 {const u=(t/40)%1;p.rect(-32,y0+1.4,64,1.8,'#3a3550');p.rect(-32,y0+1.4,64*u,1.8,'#d6402b');if(Math.floor(t*1.5)%2)p.ell(29,y0+h-3.4,1.8,1.8,'#ff6a5a')}
 for(const[k,x,d]of[[13,-20,1],[VOL.camera,14,-1],[8,52,-1]])who(p,k,x,34,t,d);mask(p,S,-60,34.2,126,8.4,'#2b2640');mask(p,S,-60,41.4,126,2.6,'#a5703f');
 // the camera on the roof looks around
 const a=Math.sin(t*.5),d=a<0?-1:1,w=11*Math.max(.45,Math.abs(a));p.rr(39-w,top+9,2*w,9.4,1.4,'#14131f');p.rect(39+d*w-(d<0?4:0),top+10.6,4,6,'#3a3550');p.rect(39+d*(w+3.4)-.8,top+11.4,1.6,4.4,'#a9cfe6');if(Math.floor(t*1.5)%2)p.ell(39-d*w*.6,top+16,1.4,1.4,'#ff6a5a')}};

// ---- network operation centre: patch panel below, traffic above, wireless for everybody from the roof
const PORT=i=>[-68+i%8*13.4,i<8?31:18.6],PATCH=[[0,11,'#f07a2c'],[2,9,'#4ec4ff'],[5,14,'#f2b632'],[7,12,'#5fae7a'],[3,6,'#d6402b'],[8,13,'#f7f9ff']];
const patch=([a,b],u)=>{const[x,y]=PORT(a),[X,Y]=PORT(b),s=1-u;return[x*s+X*u,y*s+Y*u-Math.sin(u*Math.PI)*(5+Math.abs(X-x)*.07)]};
BLD.noc={n:'Network operation centre',w:176,st(p,S,H){const top=roofY(H,92),A='#c9692f',U='#3b6f8f';
 // lower container is a switch, its ports are windows
 p.rect(-80,12,132,30,A);p.rect(46,12,6,30,dk(A));if(p.t>0)for(let x=-78;x<46;x+=4)p.rect(x,12,.8,30,dk(A,.18));p.rect(-76,15,116,23,'#2b2640');for(let i=0;i<16;i++){const[x,y]=PORT(i);p.rect(x-4,y-3.4,8.4,6.4,'#8d96a8');p.rect(x-3,y-2.6,6.4,4.4,rnd(i+3)>.45?'#ffd772':'#14131f')}
 p.rect(54,12,28,30,'#5d6685');p.rect(77,12,5,30,'#39425f');p.rect(58,12,14,21,'#14131f');p.rect(59.4,12,11,19,'#d6402b');p.rect(68,20,1.4,3,'#f2b632');
 p.rect(-82,41,134,1.6,'#f4f7ff');p.rect(-66,43,150,top-43,U);p.rect(78,43,6,top-43,dk(U));if(p.t>0)for(let x=-64;x<78;x+=4)p.rect(x,43,.8,top-43,dk(U,.18));p.rect(-61,45,136,top-49,'#1f2440');p.rect(-61,45,136,1.8,'#8d96a8');
 for(const x of[52,64]){p.rect(x,46.6,10.4,top-52,'#14131f');for(let y=49;y<top-8;y+=3.4)p.rect(x+1,y,8.4,2,'#3a3550')}
 p.rect(-68,top,154,2.6,lt(U,.4));snowcap(p,-68,86,top+2.4,2.2);sign(p,14,top+2,38,'NOC');
 p.rect(-45.8,top+2,1.8,7,'#2b2640');p.poly([[-56,top+13],[-49,top+4],[-37,top+7]],'#c9cfe0');p.line(-46,top+8,-50,top+13,.8,'#2b2640');p.rect(60,top+2,1.6,9,'#2b2640');p.rr(54,top+9,14,5,2,'#f4f7ff')},
 an(p,S,H,c){const t=c.t,top=roofY(H,92);
 // packets on the cables
 PATCH.forEach((q,i)=>{let a=patch(q,0);for(let k=1;k<=6;k++){const b=patch(q,k/6);p.line(...a,...b,1.3,q[2]);a=b}const[x,y]=patch(q,(t*(.3+rnd(i)*.3)+i*.3)%1);p.ell(x,y,1.6,1.6,'#ffffff')});
 for(let i=0;i<16;i++)if(rnd(Math.floor(t*3+i*.7)+i*9)>.4){const[x,y]=PORT(i);p.rect(x-3.4,y+3.2,1.6,1,'#5fe39a')}
 // traffic of the last minutes; it rises when a talk starts and everybody streams it
 const w=p.t===0?6:3.4,n=Math.floor(62/w),h=top-70,s=Math.floor(t*2);p.rect(-21,64,66,h+1,'#14131f');for(let i=0;i<n;i++){const k=s-n+i,v=clamp(.45+.25*Math.sin(k*.21)+.3*rnd(k)+(c.party?.25:0));p.rect(-19+i*w,65,w*.74,Math.max(1,v*(h-1)),v>.85?'#ff6a5a':v>.6?'#ffb02e':'#5fe39a')}
 for(const[k,x,d]of[[VOL.dect,-50,1],[11,-31,1],[4,38,-1]])who(p,k,x,46.6,t,d);p.rect(-24,46.6,48,9,'#3a3550');p.rect(-26,55,52,1.8,'#a5703f');for(const x of[-18,-4,10]){p.rect(x,56.8,9,6.2,'#14131f');p.rect(x+1,57.8,7,4.2,'#4ec4ff')}
 for(const x of[52,64])for(let y=49,r=0;y<top-8;y+=3.4,r++)for(let j=0;j<3;j+=p.t?1:2)if(rnd(Math.floor(t*(2+j)+r*7)+x+j*13)>.45)p.rect(x+2+j*2.4,y+.5,1.1,1,j===1?'#ffb02e':'#5fe39a');
 for(let i=0;i<2;i++){const u=(t*.45+i/2)%1;hoop(p,61,top+12,6+u*14,3+u*7,p.t===0?1.8:1,u<.6?'#ffe9a8':'#c98a8a',.5,2.64)}}};

// ---- interpreters: whatever is said on a stage leaves their booths in more languages
const PHRASE=[['HALLO','HELLO','SALUT'],['ENTE','DUCK','CANARD'],['DANKE','THANKS','MERCI'],['STROM','POWER','JUS'],['KUCHEN','CAKE','GATEAU'],['SCHNEE','SNOW','NEIGE']],BOOTHC=['#d6402b','#3f86b5','#5fae7a'],
 VOICE={skin:'#8a5638',hair:'#1c1420',top:'#d6402b',leg:'#2a2f52',hat:'phones',hc:'#5fae7a',acc:'none',ac:'#ffffff'};
BLD.lingo={n:'Interpreters',w:166,st(p,S,H){const top=roofY(H,90)-2;
 for(const x of[-74,-26,22,70])p.rect(x-1.6,12,4,24,'#5a3a26');for(const[a,b]of[[-72,-28],[-24,20],[24,68]]){p.line(a,14,b,32,1.2,'#8a5a34');if(p.t>0)p.line(a,32,b,14,1.2,'#8a5a34')}p.rr(-47,16,94,12,1.4,'#14131f');p.text('DOLMETSCHER',0,p.t===0?17.6:19.4,5.4,'#ffd772');
 p.rect(-79,34,158,4,'#a5703f');p.rect(-79,34,158,1.4,'#5a3a26');
 for(let i=0;i<3;i++){const x=-76+i*51,c=BOOTHC[i];p.rect(x,38,49,top-38,c);p.rect(x+44,38,5,top-38,dk(c,.35));p.rect(x+3,44,40,top-48,'#2a2438');p.vgrad(x+4.4,45,37,top-50,['#c98a3a','#ffdf9a']);p.rect(x-1,top-1,51,2.4,lt(c,.5));
  // bubble as a roof
  p.poly([[x+18,top+6],[x+30,top+6],[x+22+i*2,top-2]],'#f4f7ff');p.rr(x+.6,top+4,48,H-top-9>18?18:H-top-9,4,'#aebae0');p.rr(x+.6,top+5,46.6,H-top-9>18?17:H-top-10,4,'#f4f7ff')}},
 an(p,S,H,c){const t=c.t,top=roofY(H,90)-2,s=t/4.5,h=H-top-9>18?17:H-top-10;
 for(let i=0;i<3;i++){const x=-76+i*51,k=Math.floor(s-i*.16),on=(s-i*.16)%1<.62,d=i===2?-1:1,X=x+(d>0?17:31);person(p,[ALL[13],ALL[1],VOICE][i],['voice',1,'voice2'][i],X,36,t*.4+i*.3,d,true,{noshadow:1,hop:on?Math.abs(Math.sin(t*7+i))*.7:0});
  // desk, microphone, lamp that says who is on air
  mask(p,S,x+3,35,40,9,BOOTHC[i]);p.rect(x+3,43.4,40,3,'#5a3a26');p.line(X+d*14,46,X+d*8,53,1,'#14131f');p.ell(X+d*7.4,53.4,1.7,1.7,'#14131f');p.ell(x+39,top-7,1.9,1.9,on?'#ff6a5a':'#5a3a40');
  if(on){p.text(PHRASE[((k%6)+6)%6][i],x+23.6,top+5+h/2-(p.t===0?4.6:2.7),5.4,'#2a2f52');for(let j=0;j<3;j++)hoop(p,X+d*8,57,2+j*2.4,2+j*2.4,p.t===0?1.8:.8,'#8a3b1e',d>0?-.5:2.64,d>0?.5:3.64)}
  else for(let j=0;j<3;j++)p.ell(x+17+j*6.4,top+5+h/2,1.3,1.3,'#aebae0')}}};

// ---- free software: stalls of the two foundations, between them a penguin full of air
const bigK=H=>(Math.min(H-13,124)-22)/28.4; // scale of the penguin
BLD.libre={n:'Free software stalls',w:196,st(p,S,H){
 [[-62,'FSFE','#3f7fae','#2f5f86'],[62,'FSF','#a5482f','#7a2f3a']].forEach(([x,n,c,d],s)=>{p.rect(x-33,12,66,24,c);p.rect(x+28,12,5,24,d);for(let i=0;i<4;i++){const X=x-28+i*14;p.rr(X,16,10,13,.8,['#f4f7ff','#f2b632','#5fae7a','#f2e3c8'][(i+s)%4]);p.rect(X+2,24,6,2,'#2a2f52');p.rect(X+2,19.6,4.4,1.6,'#d6402b')}
  p.rect(x-32,34,64,33,'#4a2c34');p.vgrad(x-30.6,45,61,22,['#e8a65a','#ffdf9a']);for(const a of[-33,30])p.rect(x+a,34,3,34,'#f2e3c8');counter(p,x-34,x+34,46,d);
  // shirts on a line, tent roof in stripes
  for(let i=0;i<2;i++){const X=x+(s?-22:12)+i*11,C=['#5fae7a','#14131f','#d6402b','#3f86b5'][i+s*2];p.poly([[X-4.6,64],[X+4.6,64],[X+4.6,60],[X+2.6,61],[X+2.6,54],[X-2.6,54],[X-2.6,61],[X-4.6,60]],C);p.ell(X,58.4,1.1,1.1,'#ffffff')}
  for(let i=0;i<8;i++){const a=-36+i*9;p.poly([[x+a,66],[x+a+9,66],[x+(a+9)*.16,H>112?94:88],[x+a*.16,H>112?94:88]],i%2?'#f7f9ff':c);p.ell(x+a+4.5,66,4.5,2.6,i%2?'#f7f9ff':c)}p.rr(x-20,68.6,40,12,1.4,'#14131f');p.text(n,x,p.t===0?70.2:72,5.8,'#ffd772')});
 p.rr(-20,12,40,10,2,'#8a5a34');p.rect(-20,12,40,2,'#5a3a26');p.rect(-20,20.6,40,2,'#f4f7ff');if(!S.d3)penguin(p.sub(-2,22,bigK(H)),0,true,p.t)}, // a model in 3D
 an(p,S,H,c){const t=c.t;[[14,-70,1,'#2f5f86'],[17,-46,-1,'#2f5f86'],[13,56,-1,'#7a2f3a'],[11,80,-1,'#7a2f3a']].forEach(([k,x,d,C])=>{who(p,k,x,38,t,d);hide(p,S,x,46,C,20)});
 // on the tables: stickers, books, discs, and a gnu to cuddle
 for(let i=0;i<4;i++)p.rect(-90+i*4.4,48,3.4,1.6+i%2,['#d6402b','#f2b632','#5fae7a','#3f86b5'][i]);p.rect(-60,48,8,2,'#d6402b');p.rect(-59,50,8,2,'#f4f7ff');
 {const b=Math.abs(Math.sin(t*1.2))*.8,x=68;p.ell(x,50.4,3.6,2.8,'#8a5a34');p.ell(x,54+b,2.6,3,'#a5703f');p.ell(x,52.4+b,1.6,1.5,'#e8d3ab');for(const s of[-1,1])p.line(x+s*1.8,56+b,x+s*4.4,57.6+b,1.1,'#f2e3c8')}
 // hearts for free software
 for(let i=0;i<3;i++){const a=(t/6+i/3)%1,x=(i%2?52:-56)+Math.sin(a*6+i*2)*4;if(a<.92)heart(p,x,60+a*(H-68),a<.8?2.6:2.6*(.92-a)*8,'#ff6a5a')}
 if(p.t>0&&!S.d3&&t%4<.18)p.sub(-2,22,bigK(H)).rect(3.2,20.6,2.6,3.8,'#231f3a')}}; // it blinks

// ---- the entrance: security looks into the bags, angels put on the wrist bands
BLD.entrance={n:'Entrance',w:186,st(p,S,H){const T=Math.min(H-15,104),C='#4b5677',D='#39425f';
 p.rect(-62,12,124,22,'#5d6685');p.rect(-62,32,124,2.4,'#c9cfe0');for(let i=0;i<4;i++)p.rect(-44+i*3,12+i*5.4,88-i*6,5.4,i%2?'#8d96a8':'#a9b1c4');
 p.rect(-62,34,124,T-46,'#2a2438');p.vgrad(-62,34,124,T-54,['#c97a4a','#ffc861','#ffe9a8']);for(const x of[-40,-14,12,38])p.rect(x,34,1,T-50,'#a5603a');
 for(const x of[-78,78]){p.rect(x-14,12,28,T-12,C);p.rect(x+9,12,5,T-12,D);p.rect(x-14,12,2,T-12,'#6b779c');for(let y=20,i=0;y<T-14;y+=15,i++)win(p,x-6,y,11,8);p.rect(x-16,T,32,3.4,'#6b779c');snowcap(p,x-16,x+16,T+3,2.4)}
 p.rect(-64,T-14,128,13,'#d6402b');p.rect(-64,T-14,128,1.6,'#a12c22');p.text('EINLASS',0,T-(p.t===0?12:10.6),6.4,'#ffffff');snowcap(p,-64,64,T-1.4,2.2);
 counter(p,20,48,45,'#8a5a34');for(let i=0;i<4;i++)p.rect(23+i*6,47,3.4,2.6,BANDC[i])},
 an(p,S,H,c){const t=c.t,T=Math.min(H-15,104);
 // lamps on the towers
 for(const x of[-78,78]){p.rect(x-2.4,T+3,5,2,'#2b2640');p.ell(x,T+6.4,2.4,2.4,Math.floor(t*1.3+(x>0?.5:0))%2?'#ffd772':'#c98a3a')}
 // everybody walks through the arch; it lights up, then there is a band for the wrist
 const Q=9,arch=on=>{for(const x of[-16,2]){p.rect(x-1.4,34.4,3,30,'#c9cfe0');p.rect(x+.6,34.4,1,30,'#8d96a8')}p.rect(-17.4,63,20.4,4,'#c9cfe0');p.ell(-7,65,1.6,1.6,on?'#5fe39a':'#ff6a5a')};
 who(p,VOL.bands,34,34.4,t,-1);hide(p,S,34,45,'#8a5a34',26);if(!S.d3)for(let i=0;i<4;i++)p.rect(23+i*6,47,3.4,2.6,BANDC[i]);
 let on=false;for(let i=0;i<2;i++){const s=t/Q+i*.5,m=Math.floor(s),u=(s-m)*Q,k=[0,1,2,4,7,8,9,14,17,18][Math.floor(rnd(m*3+i*17)*10)],x=u<3?-58+u*11:u<4.2?-25:u<6.4?-25+(u-4.2)*17:u<7.6?12.4:12.4+(u-7.6)*34,go=!(u>=3&&u<4.2||u>=6.4&&u<7.6);if(Math.abs(x+7)<8)on=true;
  person(p,ALL[k],k,x,34.4,go?((x/17.5)%1+1)%1:t*.45%1,1,!go,{noshadow:1});if(u>6.8)p.ell(x+2.4,44,1.9,1.4,BANDC[((m%4)+4)%4])}
 arch(on);who(p,VOL.guard,-42,34.4,t,1);if(p.t>1&&on)p.glow(-7,65,9,'#5fe39a',.5)}};

// ---------- what people on the path get: something to eat or drink, a halo, a sign to meet at
// a waffle or a cup in the hand of somebody who faces d; pizza is a slice()
function snack(p,k,x,y,d){if(k==='waffle')waffle(p,x+d*4,y,p.t===0?3.6:4);
 else if(k==='coffee'){p.rr(d>0?x+1.4:x-6,y-3,4.6,5.4,1,'#ffffff');p.rect(d>0?x+1.8:x-5.6,y+1.2,3.8,1.2,'#5a3a26');if(p.t>0)p.line(x+d*4,y+3.4,x+d*5,y+6,.6,'#ffffff')}
 else slice(p,x,y,d)}
function placard(p,x,s){const w=s.length*(p.t===0?7:5)+7;p.rect(x-.9,1,1.8,50,'#8a5a34');p.rect(x-5,0,10,1.8,'#5a3a26');p.rr(x-w/2,50,w,12,1.4,'#231f3a');p.rr(x-w/2+1,51,w-2,10,1,'#fff3dc');p.text(s,x,p.t===0?52:53.2,5.4,'#7a2a2a')}
const ORDER=['messe','station','heaven','coffee','blink','kids','pizza','poc','lounge','bof','hack','waffle','rocket','voc','round','noc','libre','court','lingo','entrance','square','hut'];
// ---------- one screen of the town
function makeView(o){const S={w:o.w,h:o.h,H:o.h-BOT,px:o.px,s:o.px[0]/o.w,tier:o.tier,x0:o.x0,first:o.first,last:o.last,blds:o.blds||[]},[W,H]=S.px,v={S};
 const mk=(w=W,h=H)=>{const c=mkCanvas(w,h);return[c,ctx2(c,S.tier)]},pen=(g,ox=0,oy=0)=>{const p=new Pen(g,S.tier).at(ox,Math.round(H-BOT*S.s)+oy,S.s);p.time=0;return p};
 const[base,bg]=mk();let p=pen(bg);v.base=base;skyS(p,S);hills(p,S);groundS(p,S);
 const ends=[];if(S.first)ends.push([0,1]);if(S.last)ends.push([S.w,-1]);
 const nearEnd=x=>(S.first&&x<80)||(S.last&&x>S.w-80),cov=x=>S.blds.some(b=>Math.abs(x-b.x)<(BLD[b.k]||BLD.hut).w/2+7);
 for(let x=-4,i=0;x<S.w+8;x+=15,i++)if(!cov(x)&&!nearEnd(x)){const r=rnd(S.x0+i*3.7);pine(p,x+r*6,12,24+r*26,r>.4)}
 v.b=S.blds.filter(b=>BLD[b.k]).map(b=>{S.bx=b.x;const q=p.at(Math.round(p.X(b.x)),p.oy,S.s);BLD[b.k].st(q,S,S.H);return{d:BLD[b.k],k:b.k,x:b.x}});
 for(const[x,f]of ends)mountain(p.at(Math.round(p.X(x)),p.oy,S.s,f),false);
 // things in front of the train
 const mw=Math.ceil(56*S.s);v.mt=ends.map(([x,f])=>{const[c,g]=mk(mw,H),[c2,g2]=mk(mw,H),ox=f>0?0:mw;mountain(pen(g,ox).at(ox,Math.round(H-BOT*S.s),S.s,f),true);mountSpur(pen(g2,ox).at(ox,Math.round(H-BOT*S.s),S.s,f));return{c,c2,x:f>0?0:W-mw}});
 v.lamps=[];for(const b of v.b)for(const d of[-1,1]){const x=b.x+d*(Math.min(b.d.w*.46,S.w/2-9));if(!nearEnd(x)&&!v.lamps.some(l=>Math.abs(l-x)<40))v.lamps.push(x)}
 const lw=Math.ceil(56*S.s),[lc,lg]=mk(lw,Math.ceil(84*S.s));lamp(new Pen(lg,S.tier).at(lw>>1,lc.height-2,S.s),0,0,42,20);v.lamp=lc;
 const fh=Math.ceil(60*S.s),[fc,fg]=mk(W,fh);v.fg=fc;v.fy=H-fh;p=pen(fg,0,-(H-fh));for(const b of v.b)if(b.d.fg)b.d.fg(p.at(Math.round(p.X(b.x)),p.oy,S.s),S,S.H,{});
 return v}

function drawView(v,g,c){const S=v.S,[W,H]=S.px,t=c.t,p=new Pen(g,S.tier).at(0,Math.round(H-BOT*S.s),S.s);p.time=t;g.globalAlpha=1;if(S.tier<3)g.imageSmoothingEnabled=false;
 g.drawImage(v.base,0,0);
 if(S.H>=158){const len=(c.L||S.w)+300,x=((t*7)%len)-140-S.x0,y=S.H-34+1.5*Math.sin(t*.8);if(x>-50&&x<S.w+50){p.ell(x,y,34,10.5,'#8d96a8');p.ell(x,y+1.4,33,8.6,'#d8dbe6');p.ell(x-2,y+4.6,24,3.6,'#f4f7ff');p.poly([[x-26,y],[x-41,y+10],[x-36,y]],'#d6402b');p.poly([[x-26,y],[x-41,y-10],[x-36,y]],'#a12c22');p.rect(x-40,y-.8,11,2,'#d6402b');p.rr(x-9,y-14.4,20,5,1.6,'#3a3550');for(let k=0;k<4;k++)p.rect(x-6+k*4.4,y-12.6,2.4,1.8,'#ffd772');p.text('HELLO WORLD',x,y-1.6,p.t===1?4:3.6,'#2a2f52');if(Math.floor(t*2)%2)p.rect(x+33,y,1.6,1.6,'#ff6a5a')}}
 for(const b of v.b)b.d.an(p.at(Math.round(p.X(b.x)),p.oy,S.s),S,S.H,c);
 if(c.X){smoke(p,S,t,c.X);const n=c.X(t);if(n!==null){const x=n-S.x0;if(x>-10&&x-TRAINLEN<S.w+10)train(p,x,S)}}
 for(const m of v.mt)g.drawImage(m.c,m.x,0);
 for(const x of v.lamps)g.drawImage(v.lamp,Math.round(p.X(x)-v.lamp.width/2),Math.round(p.Y(4))-v.lamp.height+2);
 if(c.bof&&Math.abs(c.bof.x-S.x0-S.w/2)<S.w/2+40)placard(p,c.bof.x-S.x0,c.bof.s);
 const ws=(c.walkers||[]).filter(w=>w.x-S.x0>-45&&w.x-S.x0<S.w+45).sort((a,b)=>b.foot-a.foot);
 for(const w of ws){const x=w.x-S.x0;person(p,ALL[w.c],w.c,x,w.foot,w.ph,w.d,w.still,{hop:w.hop,sit:w.sit});
  if(c.angels&&ALL[w.c].hat!=='halo')hoop(p,x,w.foot+(w.hop||0)+(ALL[w.c].kid?.78:1)*(HATH[ALL[w.c].hat]||27.5),5,1.7,p.t===0?1.8:1.2,'#ffd23f');
  if(w.eat)snack(p,w.eat,Math.round(p.X(x))/p.s+w.d*4.6,w.foot+(w.hop||0)+(ALL[w.c].kid?.78:1)*(11+5*clamp(.5+2*Math.sin(t*1.6+w.c))),w.d);
  if(w.ask){bubble(p,x,w.foot+32,w.ask,ASKC[w.ask])}}
 for(const m of v.mt)g.drawImage(m.c2,m.x,0);
 for(const b of v.b)if(b.d.fa)b.d.fa(p.at(Math.round(p.X(b.x)),p.oy,S.s),S,S.H,c);
 g.drawImage(v.fg,0,v.fy);
 for(const e of c.ducks||[])for(let i=0;i<e.n;i++){const a=t-e.t-rnd(e.seed+i*3)*(e.n>1?2.6:0);if(a<0||a>13)continue;const x=e.x+(e.n>1?rnd(e.seed+i*7)*e.w:0)-S.x0;if(x<-14||x>S.w+14)continue;const z=e.n>1?.4+rnd(e.seed+i)*.5:.7,fy=e.n>1?-23+rnd(e.seed+i*11)*24:-16,y0=e.y??S.H+14,T=Math.sqrt(2*Math.max(1,y0-fy)/240);let y=fy;if(a<T)y=y0-120*a*a;else{const b=a-T;if(b<.5)y=fy+60*b*(1-b/.5)*.5}const k=a>11.5?Math.max(.05,1-(a-11.5)/1.5):1;duck(p.sub(x,y,z*k,rnd(e.seed+i*5)>.5?1:-1),p.t)}
 const n=Math.round(S.w*S.h/(p.t===0?1100:420)*(c.storm?4:1)),wind=c.storm?70:0;for(let i=0;i<n;i++){const k=9+rnd(i+9)*14,yy=S.h+12,y=((rnd(i*7+S.x0)*yy-k*(c.storm?3:1)*t)%yy+yy)%yy-BOT-4,x=((rnd(i*13+S.x0*3)*S.w+4*Math.sin(t*(.4+i%3*.2)+i)-wind*t*(.7+rnd(i)*.6))%S.w+S.w)%S.w;
  if(p.aa){g.globalAlpha=.35+.5*rnd(i);const r=.3+.5*rnd(i*3);g.fillStyle='#ffffff';g.beginPath();g.arc(p.X(x),p.Y(y),r*p.s,0,7);g.fill()}else p.rect(x,y,.1,.1,'#ffffff')}g.globalAlpha=1}
const ALL=CIT.concat(RES),HATH={cone:33,top:31,antenna:33,chef:32,bun:28,cat:29,beanie:30}, // how high a halo floats, by hat
 ASKC={'?':'#d6402b','+':'#d6402b','OK':'#2f6b4f','...':'#3f86b5'}; // colours of what is in a bubble
const A={makeView,drawView,BLD,ORDER,CIT,RES,ALL,Pen,person,duck,BOT,GAP,hillFar,hillMid,skyAt,ridge,mix,dk,lt,rnd,clamp,ctx2,mkCanvas:(w,h)=>mkCanvas(w,h),useCanvas:f=>{mkCanvas=f},BW,BH,lampShow,flightY,pieR,bigK,tile,karts,PIT,VOL,BANDC,TOPICS,HATH,ASKC,SPR,hillsS:hills,skyS,moon,TUN};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.ART=A;
})(typeof globalThis!=='undefined'?globalThis:this);
