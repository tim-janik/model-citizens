// Model Citizens in 3D. The 2D drawings of the buildings are extruded into solid blocks;
// people, train, trees, mountains and a few buildings are real models. Units are millimetres.
(function(){const A=ART,{BLD,BOT,CIT,RES,ALL,Pen,rnd,clamp,mix,dk,lt,ridge,ctx2,mkCanvas}=A,THR=THREE,D=900,TH=14*Math.PI/180,ZT=-45;
let REN=null,LIVE=null;
function make(o){
 if(LIVE){drop(LIVE);LIVE=null}
 if(!REN){const c=document.createElement('canvas');REN=new THR.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});REN.shadowMap.enabled=true;REN.shadowMap.type=THR.PCFSoftShadowMap;REN.toneMapping=THR.ACESFilmicToneMapping;REN.toneMappingExposure=1.12;c.addEventListener('webglcontextlost',e=>{e.preventDefault();REN=null})}
 const R=REN,S={d3:1,w:o.w,h:o.h,H:o.h-BOT,px:o.px,s:4,tier:3,x0:o.x0,first:o.first,last:o.last},CX=S.w/2,O={S,R,three:true,el:R.domElement,q:1,ms:0,n:0};
 const sc=new THR.Scene();sc.fog=new THR.Fog('#b79ccb',960,1500);O.sc=sc;
 const cam=new THR.PerspectiveCamera(2*Math.atan(S.h/2/D)*180/Math.PI,S.w/S.h,50,3000),off=S.h/2-BOT;cam.position.set(CX,off*Math.cos(TH)+D*Math.sin(TH),D*Math.cos(TH)-off*Math.sin(TH));cam.rotation.x=-TH;O.cam=cam;
 const MC=new Map(),M=(c,o={})=>{const k=c+JSON.stringify(o);let m=MC.get(k);if(!m){m=new THR.MeshStandardMaterial({color:c,roughness:.82,flatShading:!!o.flat,...(o.e?{emissive:o.e,emissiveIntensity:o.ei??1}:{}),...(o.m||{})});if(!o.e)MC.set(k,m)}return m};
 const add=(g,m,x=0,y=0,z=0,P=sc)=>{const k=new THR.Mesh(g,typeof m==='string'?M(m):m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;P.add(k);return k};
 const box=(x,y,z,w,h,d,m,P)=>add(new THR.BoxGeometry(w,h,d),m,x,y+h/2,z,P);
 const cyl=(x,y,z,r1,r2,h,m,P,n=16)=>add(new THR.CylinderGeometry(r1,r2,h,n),m,x,y+h/2,z,P);
 const ball=(x,y,z,r,m,P,sx=1,sy=1,sz=1)=>{const k=add(new THR.SphereGeometry(r,16,12),m,x,y,z,P);k.scale.set(sx,sy,sz);return k};
 const winM=M('#ffd98a',{e:'#ffb84a',ei:1.5});
 // light
 sc.add(new THR.HemisphereLight('#aab8ff','#c98f86',1.15));
 const sun=new THR.DirectionalLight('#ffc08a',2.5);sun.position.set(CX-260,210,230);sun.target.position.set(CX,0,-60);sc.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const hw=S.w/2+90;Object.assign(sun.shadow.camera,{left:-hw,right:hw,top:210,bottom:-160,near:10,far:900});sun.shadow.bias=-.0006;sun.shadow.normalBias=.5;sun.shadow.radius=4;O.sun=sun;
 const rim=new THR.DirectionalLight('#8f7bff',.7);rim.position.set(CX+200,120,-200);sc.add(rim);
 // backdrop: the 2D sky and hills, slightly out of focus. The moon is drawn sharp on top
 {const k=clamp(S.px[0]/S.w,3,5),c=mkCanvas(Math.round(S.w*k),Math.round(S.h*k)),g=c.getContext('2d'),P=new Pen(g,3).at(0,c.height-BOT*k,k),SS={...S,px:[c.width,c.height]};A.skyS(P,SS);A.hillsS(P,SS);const b=mkCanvas(c.width,c.height),q=b.getContext('2d');q.drawImage(c,0,0);q.filter=`blur(${k}px)`;q.drawImage(c,0,0);q.filter='none';
  A.moon(new Pen(q,3).at(0,c.height-BOT*k,k),S);
  const t=new THR.CanvasTexture(b);t.generateMipmaps=false;t.minFilter=THR.LinearFilter; // or WebGL 1 shrinks it to a power of two
  t.colorSpace=THR.SRGBColorSpace;sc.background=t}
 // ground
 {const w=S.w+320,g=new THR.PlaneGeometry(w,560,Math.round(w/8),70);g.rotateX(-Math.PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i)+CX+S.x0,z=P.getZ(i)-190;const k=clamp((-z-150)/110),q=clamp((-z-285)/60);let y=k*k*(24+13*Math.sin(x/47+1)+7*Math.sin(x/19+z/40))-q*150+(z<-60||z>14?1.6*Math.sin(x/17+z/9)+1.2*Math.sin(x/7-z/13):0);if(z>14)y=Math.min(y,1)-.6;P.setY(i,y-1.2)}g.computeVertexNormals();add(g,M('#eef2ff',{flat:1,m:{roughness:.95}}),CX,0,-190)}
 box(CX,-1,0,S.w+160,1.1,15,'#c9d3ee');const KT=1/(D/(D+45*Math.cos(TH)));O.KT=KT;O.CX=CX;
 box(CX,-.8,ZT,S.w+160,2.4,24,M('#8d8496',{flat:1}));for(let i=0;i<(S.w+120)/8.2;i++)box(-55+i*8.2,1.4,ZT,3.4,1.2,19,'#5c4650');for(const dz of[-5.6,5.6])box(CX,2.4,ZT+dz,S.w+160,1.5,1.1,M('#c7c9de',{m:{metalness:.7,roughness:.35}}));
 const tree=(x,z,h)=>{cyl(x,-1,z,h*.045,h*.055,h*.2,'#5a3a26');for(let i=0;i<3;i++){const b=h*(.12+i*.25);add(new THR.ConeGeometry(h*(.29-.07*i),h*.42,9),M('#2f6b5a',{flat:1}),x,b+h*.21,z).rotation.y=i*.7;const s=add(new THR.ConeGeometry(h*(.2-.05*i),h*.27,9),M('#f7f9ff',{flat:1}),x+.2,b+h*.292,z+.3);s.rotation.y=i*.7+.2}};
 const B=(o.blds||[]).filter(b=>BLD[b.k]),free=(x,m=8)=>!B.some(b=>Math.abs(x-b.x)<BLD[b.k].w/2+m)&&!(S.first&&x<86)&&!(S.last&&x>S.w-86);
 for(let x=-10,i=0;x<S.w+14;x+=17,i++)if(free(x))tree(x+rnd(S.x0+i)*6,-78-rnd(i+3)*44,34+rnd(i*3)*28);
 for(let i=0;i<S.w/10;i++)tree(-40+i*11+rnd(i)*9,-232-rnd(i+4)*70,26+rnd(i+8)*18);
 const house=(x,z,w,h,d,c,rc,ry=0)=>{const g=new THR.Group();g.position.set(x,-1,z);g.rotation.y=ry;sc.add(g);box(0,0,0,w,h,d,c,g);
  const s=new THR.Shape();s.moveTo(-w/2-3,0);s.lineTo(w/2+3,0);s.lineTo(0,w*.62);s.closePath();const e=new THR.ExtrudeGeometry(s,{depth:d+6,bevelEnabled:false});add(e,rc,0,h,-d/2-3,g);
  const a=Math.atan2(w*.62,w/2+3),l=Math.hypot(w*.62,w/2+3);for(const k of[-1,1]){const r=box(0,0,0,l+2,2.4,d+9,M('#f7f9ff'),g);r.position.set(k*(w/4+1.5),h+w*.31+1,0);r.rotation.z=-k*a}
  box(w*.24,h+w*.2,-d*.1,6,w*.5,6,'#a5482f',g);box(w*.24,h+w*.7,-d*.1,7.4,2,7.4,'#f7f9ff',g);
  for(const k of[-1,1])for(const yy of[h*.22,h*.62]){if(k===1&&yy<h*.4){box(k*w*.25,0,d/2,8,h*.42,1.4,'#7a2a2a',g);continue}box(k*w*.25,yy,d/2,w*.2,h*.2,1,winM,g);box(k*w*.25,yy-1.6,d/2+.6,w*.26,1.6,2,'#f7f9ff',g);box(k*w*.25,yy,d/2+.6,.8,h*.2,.6,'#4a2c34',g)}
  ball(0,h+w*.26,d/2+3,3.4,winM,g,1,1,.2);for(const k of[-1,1])box(k*(w/2-.8),0,d/2+.1,1.8,h,1.2,'#4a2c34',g);box(0,h*.49,d/2+.1,w,1.8,1.2,'#4a2c34',g);return g}; const ddd=(P,x,y,z,k)=>{const g=new THR.Group();g.position.set(x,y,z);g.scale.setScalar(k);P.add(g);const Y=M('#ffc93c',{m:{roughness:.35}});ball(0,6.4,0,6.2,Y,g,1.6,1,1.25);const tl=add(new THR.ConeGeometry(4,8,16),Y,-9,9.6,0,g);tl.rotation.z=.9;ball(5.6,15.6,0,5.5,Y,g);const bk=ball(11,14.4,0,2.6,M('#e8632c',{m:{roughness:.4}}),g,1.2,.5,1.2);for(const s of[-1,1]){ball(9,17.2,s*2.9,1.05,M('#1c1828',{m:{roughness:.2}}),g);ball(-1,7.6,s*6.6,4.4,M('#f4b32a',{m:{roughness:.4}}),g,1.25,.8,.35)}return g};
 // ---- roofs: w x d at the eaves, w2 x d2 at the top, y at the eaves. Snow covers the upper part
 const hip=(x,y,z,w,d,w2,d2,h,m,P)=>{const V=[],c=(i,t)=>{const a=(t?w2:w)/2,b=(t?d2:d)/2;return[[-a,b],[a,b],[a,-b],[-a,-b]][i%4]},v=(i,t)=>{const[a,b]=c(i,t);V.push(a,t*h,b)};
  for(let i=0;i<4;i++){v(i,0);v(i+1,0);v(i+1,1);v(i,0);v(i+1,1);v(i,1)}for(const i of[0,1,2,0,2,3])v(i,1);
  const g=new THR.BufferGeometry();g.setAttribute('position',new THR.Float32BufferAttribute(V,3));g.computeVertexNormals();return add(g,m,x,y,z,P)};
 const roof=(x,y,z,w,d,w2,d2,h,c,snow=.4,P=sc)=>{hip(x,y,z,w,d,w2,d2,h,c,P);const t=1-snow,q=1.6;hip(x,y+h*t,z,w+(w2-w)*t+q,d+(d2-d)*t+q,w2+q,d2+q,h*snow+.9,'#f7f9ff',P);box(x,y-.9,z,w+1.4,1.9,d+1.4,'#f7f9ff',P)};
 // ---- turn a 2D building into a solid one: every column of the drawing becomes a block. Above `cut` mm it is only a thin front, standing out a little
 O.an=[];O.tiles=[];
 const solid=(b,depth=30,cut=999)=>{const d=BLD[b.k],k=4,lw=Math.min(d.w+50,320),W=Math.round(lw*k),H=2*Math.round(Math.min(S.H,205)*k/2),base=12; // H even: columns are scanned in steps of 2 and must end exactly at H
  S.bx=b.x;const mk=()=>{const c=mkCanvas(W,H);return[c,c.getContext('2d',{willReadFrequently:true}),0]};
  const[c,g]=mk(),pen=q=>new Pen(q,3).at(W/2,H+base*k,k);d.st(pen(g),S,Math.min(S.H,205));const id=g.getImageData(0,0,W,H),im=id.data,st=k,pos=[],nor=[],uv=[],col=[];
  const px=(x,y)=>{const j=(clamp(Math.round(y),0,H-1)*W+clamp(Math.round(x),0,W-1))*4;return[im[j],im[j+1],im[j+2],im[j+3]]};
  const quad=(a,b,c,d,n,u,C)=>{for(const i of[0,1,2,0,2,3]){const p=[a,b,c,d][i];pos.push(...p);nor.push(...(n[0].length?n[i]:n));uv.push(...(u?u[i]:[.0005,.9995]));col.push(...C)}};
  const lin=v=>{v/=255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4},tint=(q,f=1)=>[lin(q[0])*f,lin(q[1])*f,lin(q[2])*f];
  // upper edge of a run, in fractions of a dot, from how much the antialiased dot above it is covered
  const edge=(x,y)=>{while(y>0&&px(x,y-1)[3]>140)y--;return y-(y>0?px(x,y-1)[3]/255:0)};
  const runs=[];for(let x=0;x<W;x+=st){const r=[];let a=-1;for(let y=0;y<=H;y+=2){const on=y<H&&px(x+st/2,y)[3]>140;if(on&&a<0)a=y;if(!on&&a>=0){if(y-a>2)r.push([edge(x+st/2,a),y]);a=-1}}runs.push(r)}
  // fill half covered columns, or there is a gap between the picture and the side wall
  runs.forEach((r,i)=>r.forEach(([a,e])=>{for(let y=Math.ceil(a)+k;y<e;y++){const c=px((i+.5)*st,y);for(let x=i*st;x<(i+1)*st;x++){const j=(y*W+x)*4;if(im[j+3]<255){im[j]=c[0];im[j+1]=c[1];im[j+2]=c[2];im[j+3]=255}}}}));g.putImageData(id,0,0);
  const X=x=>b.x+(x-W/2)/k,Y=y=>(H-y)/k-1,Z0=-74;
  const wide=(x,y)=>{let a=x,b=x;while(a>0&&x-a<15*k&&px(a-3,y)[3]>140)a-=3;while(b<W-1&&b-x<15*k&&px(b+3,y)[3]>140)b+=3;return(b-a)/k};
  // [top, bottom, depth]. Narrow parts are thin, but bumps in the snow and gables (steadily wider) are as deep as what they sit on
  const cy=H-(cut-base)*k,parts=runs.map((r,i)=>r.flatMap(([a,e])=>{const x=(i+.5)*st;if(e<H-3)return[[a,e,wide(x,(a+e)/2)>=24?depth:Math.min(depth,(e-a)/k*.5+3)]];
   const w0=wide(x,a+3),thin=clamp(w0*.9,2.5,14);if(a<cy-1)return[[a,cy,Math.min(thin,7),2.8],[cy,e,depth]];if(w0>=24)return[[a,e,depth]];
   let y=a,w=w0,gable=1;for(;y<e;y+=4){const v=wide(x,y+3);if(v<w-1||v>w+6)gable=0;w=v;if(v>=24)break}return y>=e-4?[[a,e,Math.min(thin,12)]]:gable||y-a<3*k?[[a,e,depth]]:[[a,y,thin],[y,e,depth]]}));
  // tops at nearly the same height in neighbouring columns join into one slope instead of a staircase
  const mate=(i,q)=>(parts[i]||[]).find(p=>(p[3]||0)===(q[3]||0)&&Math.abs(p[0]-q[0])<=2.6*k&&Math.abs(p[2]-q[2])<3),slope=(l,q,r)=>((l||q)[0]-(r||q)[0])/st/((l?1:0)+(r?1:0)||1);
  const SN=tint([244,247,255]);
  parts.forEach((r,i)=>r.forEach(q=>{const[a,e,dp,out=0]=q,z1=Z0+out,z0=z1-dp,x0=X(i*st),x1=X((i+1)*st),y0=Y(e),l=mate(i-1,q),m=mate(i+1,q),al=l?(a+l[0])/2:a,ar=m?(a+m[0])/2:a,yl=Y(al),yr=Y(ar);
   quad([x0,y0,z1],[x1,y0,z1],[x1,yr+.4,z1],[x0,yl+.4,z1],[0,0,1],[[i*st/W,1-e/H],[(i+1)*st/W,1-e/H],[(i+1)*st/W,1-(ar-.4*k)/H],[i*st/W,1-(al-.4*k)/H]],[1,1,1]); // its own transparency trims the .4 mm on top
   const g=slope(l,q,m),up=(j,p)=>{const h=p?(g+slope(mate(j-1,p),p,mate(j+1,p)))/2:g,n=Math.hypot(h,1);return[-h/n,1/n,0]},nl=up(i-1,l),nr=up(i+1,m);
   quad([x0,yl,z1],[x1,yr,z1],[x1,yr,z0],[x0,yl,z0],[nl,nr,nr,nl],null,dp>=16?SN:tint(px((i+.5)*st,a+2)));
   // side walls, where the next column is missing, less deep or further back
   const open=(n,s,M,top)=>{const C=tint(px((i+(s>0?.8:.2))*st,(a+e)/2),.8),xx=s>0?x1:x0,wall=(t,u,z1,z0)=>{if(u-t<.01||z1-z0<.01)return;const ya=Y(t),yb=Y(u);s>0?quad([xx,yb,z1],[xx,yb,z0],[xx,ya,z0],[xx,ya,z1],[1,0,0],null,C):quad([xx,yb,z0],[xx,yb,z1],[xx,ya,z1],[xx,ya,z0],[-1,0,0],null,C)};
    let y=top;for(const p of parts[n]||[]){const c0=clamp(p===M?top:p[0],y,e),c1=clamp(p[1],c0,e),n1=Z0+(p[3]||0);wall(y,c0,z1,z0);wall(c0,c1,z1,Math.max(z0,n1));wall(c0,c1,Math.min(z1,n1-p[2]),z0);y=c1}wall(y,e,z1,z0)};open(i+1,1,m,ar);open(i-1,-1,l,al)}));
  // a spare opaque white dot for faces without a picture, and a map of what glows
  g.fillStyle='#fff';g.fillRect(0,0,3,3);const ec=mkCanvas(W,H),eg=ec.getContext('2d'),ei=g.getImageData(0,0,W,H),ed=ei.data;for(let j=0;j<ed.length;j+=4)if(!(ed[j]>225&&ed[j+1]>170&&ed[j]-ed[j+2]>80&&ed[j+3]>200)||j<W*16)ed[j]=ed[j+1]=ed[j+2]=0;eg.putImageData(ei,0,0);
  const tx=q=>{const t=new THR.CanvasTexture(q);t.colorSpace=THR.SRGBColorSpace;t.anisotropy=4;return t},G=new THR.BufferGeometry();for(const[n,a,s]of[['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])G.setAttribute(n,new THR.Float32BufferAttribute(a,s));
  const m=new THR.Mesh(G,new THR.MeshStandardMaterial({map:tx(c),emissiveMap:tx(ec),emissive:'#ffffff',emissiveIntensity:.95,vertexColors:true,roughness:.85,alphaTest:.5,side:THR.DoubleSide}));m.castShadow=m.receiveShadow=true;sc.add(m);
  const[ac,ag]=mk(),at=tx(ac),am=new THR.Mesh(new THR.PlaneGeometry(W/k,H/k),new THR.MeshBasicMaterial({map:at,transparent:true,depthWrite:false,toneMapped:false}));am.position.set(b.x,H/k/2-1,Z0+.5);am.renderOrder=2;sc.add(am);O.an.push({d,g:ag,c:ac,t:at,p:pen(ag),b})};
 for(const b of B){const X=b.x;
  if(b.k==='square'){house(X-60,-104,36,34,28,'#f3e4c6','#c23a28',.12);house(X-18,-136,32,46,26,'#7fb4d6','#7a2f3a',-.04);house(X+66,-118,40,36,30,'#f2b24a','#3d5a80',-.16);
   const h=78;tree(X+22,-92,h);O.bulbs=[];for(let i=0;i<26;i++){const f=i/26,r=h*.27*(1-f)+1.5,a=i*2.4,m=M(['#ffd772','#ff6a5a','#7be0c0','#8fc6ff'][i%4],{e:['#ffc04a','#ff4a3a','#4ad0a8','#6aa8ff'][i%4],ei:2});const k=ball(X+22+Math.sin(a)*r,h*(.16+f*.68),-92+Math.abs(Math.cos(a))*r,1.5,m);k.castShadow=false;O.bulbs.push(k)}const s=add(new THR.OctahedronGeometry(4),M('#ffd23f',{e:'#ffb020',ei:2}),X+22,h+1,-92);s.scale.z=.5;
   const g=new THR.Group();g.position.set(X+50,-1,-76);sc.add(g);box(0,0,0,30,12,12,'#8a5a34',g);for(const x of[-14,14])box(x,0,5,1.4,27,1.4,'#5a3a26',g);for(let i=0;i<6;i++){const a=box(-13+i*5.2,26,2,5.2,1.2,19,i%2?'#f7f9ff':'#d6402b',g);a.rotation.x=.3}for(let i=0;i<7;i++)cyl(-11+i*3.6,12,2,.9,1.1,4.6,i%2?'#7a4a1e':'#d98a3a',g,10);continue}
  if(b.k==='rocket'){const g=new THR.Group(),k=Math.min(1.1,(S.H+14)/112);g.position.set(X,-1,-98);g.scale.setScalar(k);sc.add(g);const base=g;{const g=new THR.Group();base.add(g);O.rk=g;const pad=new THR.Group();base.add(pad);{const g=pad;cyl(0,0,0,23,25,3.4,'#8d96a8',g,32);cyl(0,3.2,0,20,20,1,'#f2b632',g,32)}
  const pts=[[0,0],[8,0],[11,10],[13,26],[12.4,44],[9.6,60],[5,73],[0,80]].map(([x,y])=>new THR.Vector2(x,y));
  const b=add(new THR.LatheGeometry(new THR.SplineCurve(pts).getPoints(40),40),M('#2fa39a',{m:{roughness:.38,metalness:.1,side:THR.DoubleSide}}),0,14,0,g);
  const ring=(y,r,h,c)=>cyl(0,y,0,r,r,h,M(c,{m:{roughness:.4}}),g,40);ring(34,13.1,4,'#fff3dc');ring(60,12.1,3,'#fff3dc');
  const nose=add(new THR.LatheGeometry(new THR.SplineCurve(pts.slice(5)).getPoints(20),40),M('#f07a2c',{m:{roughness:.4}}),0,14,0,g);nose.scale.set(1.05,1.006,1.05);
  for(let i=0;i<3;i++){const s=new THR.Shape();s.moveTo(0,24);s.quadraticCurveTo(15,18,16,-9);s.lineTo(11,-9);s.quadraticCurveTo(9,4,0,4);const f=new THR.Group();f.rotation.y=i*2.094+1.571;g.add(f);add(new THR.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:true,bevelSize:.6,bevelThickness:.6}),M('#d6402b',{m:{roughness:.45}}),8,13,-1.2,f)}
  for(const [y,r] of[[50,4.6],[66,0]]){if(!r)continue;const t=add(new THR.TorusGeometry(r,1.2,12,30),M('#fff3dc'),0,y,12.6,g);ball(0,y,12,r,winM,g,1,1,.3)}
  cyl(0,8,0,6,8,6,'#3a3550',g);

   box(0,15,12.6,9,14,2,'#fff3dc',g);box(0,15,13.2,6.6,12.4,1.6,'#7a2a2a',g);ball(0,24.5,14,1.5,winM,g,1,1,.4);O.lad=new THR.Group();pad.add(O.lad);for(const x of[-2.6,2.6])box(x,3,17,.8,13,.8,'#e8d3ab',O.lad);for(let i=0;i<5;i++)box(0,4+i*2.5,17,5,.7,.8,'#e8d3ab',O.lad);
   O.flame=new THR.Group();g.add(O.flame);for(let i=0;i<5;i++){const f=add(new THR.ConeGeometry(3.4-i*.4,20,10),new THR.MeshBasicMaterial({color:['#f0592a','#ffb02e','#ffe9a8','#ffb02e','#f0592a'][i]}),(i-2)*2.4,0,0,O.flame);f.rotation.x=Math.PI;f.castShadow=false}O.flame.visible=false;
   O.chute=new THR.Group();g.add(O.chute);for(let i=0;i<8;i++){const q=add(new THR.SphereGeometry(27,6,10,i*Math.PI/4,Math.PI/4,0,1.25),new THR.MeshStandardMaterial({color:i%2?'#f4f0ff':'#d6402b',side:THR.DoubleSide,roughness:.8}),0,110,0,O.chute)}for(let i=0;i<6;i++){const a=i*1.047,l=cyl(0,0,0,.2,.2,44,'#f4f0ff',O.chute,5);l.position.set(Math.cos(a)*13,100,Math.sin(a)*13);l.rotation.set(Math.sin(a)*.56,0,-Math.cos(a)*.56)}O.chute.visible=false;
   O.dust=[];for(let i=0;i<14;i++){const q=add(new THR.IcosahedronGeometry(1,1),M('#fff4ec'),0,0,0,base);q.visible=false;O.dust.push(q)}}
   {const g=base;  const T=new THR.Group();T.position.set(-25,3,-4);g.add(T);for(const x of[-5,5])for(const z of[-5,5])box(x,0,z,1.4,84,1.4,'#d6402b',T);for(let i=0;i<8;i++){const y=i*10.4+4;box(0,y,5,10,1,1,'#d6402b',T);box(0,y,-5,10,1,1,'#d6402b',T);const q=box(0,0,5,1,14.6,.9,'#d6402b',T);q.position.y=y+5.4;q.rotation.z=(i%2?1:-1)*.76}box(0,84,0,13,1.4,13,'#f7f9ff',T);box(13,56,0,17,2,4,'#f2b632',T);box(12,30,0,15,2,4,'#f2b632',T);
O.beacon=ball(0,88,0,2,M('#ff6a5a',{e:'#ff3a2a',ei:2}),T)}
   for(let x=34;x<64;x+=4)box(X+x,-1,-74,1.6,9,1,'#f4f0ff');box(X+48,1.4,-74,30,1.2,.8,'#f4f0ff');box(X+48,5,-74,30,1.2,.8,'#f4f0ff');continue}
  solid(b,b.k==='blink'?44:b.k==='messe'?52:34,b.k==='court'?56:999);
  // roofs that slope backwards. `st` leaves them out for 3D; y is 13 less than there
  if(b.k==='station')roof(X+86,Math.max(58,Math.min(138,Math.min(S.H,205)-46))-9,-91,50,42,1,1,32,'#3d5a80',.45);
  if(b.k==='hut'){hip(X-3,20,-91,50,34,.6,34,19.6,'#5a3a26');for(let i=0;i<4;i++)box(X-3,21.6+i*4.4,-73.8,42-i*11.4,1.2,.6,'#8a5a34'); // dark wood, or the snow roof is lost in front of the snow
   for(const s of[-1,1]){const r=box(0,0,0,35.4,3.6,41,'#f4f7ff');r.position.set(X-3+s*13.4,31.4,-91);r.rotation.z=-s*Math.atan2(21,27)}box(X+9,24,-86,6,20,7,'#7a2a2a');box(X+9,43,-86,8,2,9,'#f4f7ff')}
  if(b.k==='court'){const R='#46527a',St='#ecd9ae',Au=M('#f2b632',{m:{roughness:.35,metalness:.3}});
   for(const s of[-1,1]){roof(X+s*72,36,-91,73,37,70,3,13,R,.35);
    for(let i=0;i<3;i++){const x=X+(s<0?-99:45)+i*21;box(x,36.6,-78,4.8,6.4,9,St);box(x,38.2,-73.4,2.6,3.4,.6,winM);hip(x,43,-78,6.6,10.4,.6,9,3.6,'#f7f9ff')}
    const x=X+s*38,z=-77.2;box(x,50,z,13,1.8,13,'#fff4d6');hip(x,51.8,z,10.6,10.6,3.8,3.8,13.2,R);hip(x,51.6,z,11.6,11.6,10.4,10.4,2,'#f7f9ff');
    box(x,65,z,4.8,4.6,4.8,St);box(x,65.8,z,2.2,3,5.2,winM);ball(x,70.6,z,3,R,sc,1,.85,1);cyl(x,72,z,.4,.4,5.4,'#2b2640',sc,6);ball(x,74.4,z,1.1,Au)}
   // the scrolls and the gold ball on the gable
   for(const[w,y]of[[17.4,52.8],[12.8,61.2],[8.4,68.6]])for(const s of[-1,1])cyl(X+s*w,y-2.5,-75.2,2.3,2.3,5,St,sc,14).rotation.x=Math.PI/2;cyl(X,72.4,-75,.8,1.1,3.6,St);ball(X,77.2,-75,1.7,Au);
   roof(X,43,-91,74,37,52,14,24,R,.3)}
  if(b.k==='station'){const x=X-52,z=40;for(const a of[-17,17])box(x+a,-1,z,2,9,8,'#3a3550');box(x,8,z,42,1.4,9,'#a5703f');for(const y of[11.4,15.4])box(x,y,z-4.6,42,2.6,1.2,'#a5703f');for(const a of[-17,17])box(x+a,7,z-5,2,11,1.2,'#3a3550');box(X-17,-1,44,13,11,6,'#3f86b5');box(X-17,10,44,5,2,1.4,'#235f86');box(X-3,-1,46,10,8,5,'#d6402b')}
  if(b.k==='pizza'){const r=A.pieR(Math.min(S.H,205)),y=55+r,z=-82,Wd='#a5703f',Ch=M('#f2b632',{e:'#f2b632',ei:.35}),disc=(r,h,m,x,y,z,a=0,l=2*Math.PI)=>{const k=add(new THR.CylinderGeometry(r,r,h,40,1,false,a,l),m,x,y,z);k.rotation.x=Math.PI/2;return k};
   cyl(X-38,51,z,1,1,6,'#2b2640'); // the big pizza on the truck, one slice pulled out
   for(const[a,l,o]of[[2.72,5.48,0],[1.92,.8,r*.2]]){const m=a+l/2,px=X-38+o*Math.sin(m),py=y-o*Math.cos(m);disc(r,3,Wd,px,py,z,a,l);disc(r*.82,1,Ch,px,py,z+1.4,a,l)}
   for(const[a,d]of[[.75,.76],[1.7,.55],[2.7,.5],[3.6,.58],[4.6,.52],[5.7,.5]])disc(r*.15,1,'#d6402b',X-38+r*d*Math.cos(a),y+r*d*Math.sin(a),z+1.8);
   for(const x of[-58,-4]){cyl(X+x,-1,46,5,6,1.4,'#2b2640');cyl(X+x,0,46,1,1,12,'#2b2640');cyl(X+x,12,46,10,10,1.4,Wd,sc,28);cyl(X+x,13.4,46,6,6,.8,'#8a5a34',sc,24);cyl(X+x,13.8,46,5,5,.8,'#f2b632',sc,24)}
   for(let i=0;i<5;i++)box(X+69+rnd(i)*2,-1+i*2.6,46,19,2.4,19,i%2?'#e8d3ab':'#f3e4c6').rotation.y=rnd(i)*.2}
  if(b.k==='kids')for(let i=0;i<78;i++)ball(X+5.5+i%13*4.2+rnd(i),32+rnd(i+5)*2.4,-78-Math.floor(i/13)*5-rnd(i+9)*2,2.7,A.PIT[Math.floor(rnd(i*7)*6)]);
  if(b.k==='lounge')for(let i=0;i<10;i++)O.tiles.push(box(X-72.4+i*16,-.6,0,15.2,1.1,15,M('#ffffff',{e:'#ffffff',ei:.3})));
  if(b.k==='hack'){const c='#f07a2c',x=X-6,z=46;ball(x,3.4,z,5,c,sc,1.3,.8,.8);ball(x+6.4,8.2,z,3.4,c);for(const s of[-1,1]){const e=add(new THR.ConeGeometry(1.1,2.6,4),c,x+6.2,11.6,z+s*1.7);e.rotation.x=s*.2}for(const s of[-1,1])ball(x+9.4,8.6,z+s*1.3,.5,'#1c1828');const t=cyl(x-7.4,2,z,.7,.9,9,c);t.rotation.z=.7;O.cat=t;for(let i=0;i<5;i++)box(X+59+rnd(i)*2,-1+i*2.4,46,17,2.2,15,i%2?'#e8d3ab':'#f3e4c6').rotation.y=rnd(i)*.2}
  if(b.k==='hut'){tree(X-56,-84,40);tree(X-42,-92,28);tree(X+42,-88,50);tree(X+60,-80,34);const l=cyl(X+34,-1.2,52,39,40,1.1,M('#a9cfe6',{m:{roughness:.18,metalness:.1}}),sc,40);l.scale.z=.62;cyl(X+52,-.1,56,4.6,4.6,.2,'#2a2f52',sc,20);const x=X-46,z=34,w='#ffffff';ball(x,6,z,8,w);ball(x,16.4,z,5.8,w);cyl(x,20.6,z,5.6,5.6,1,'#2a2f52');cyl(x,21,z,3.8,3.8,5.4,'#2a2f52');const n=add(new THR.ConeGeometry(.9,6,8),'#f07a2c',x+1,16.4,z+7);n.rotation.x=1.57;for(const s of[-1,1])ball(x+s*2,18,z+5.2,.7,'#1c1828');const t=add(new THR.TorusGeometry(4.4,1.2,8,20),'#d6402b',x,12,z);t.rotation.x=1.57;
   box(X+33,-.4,50,8,4,8,'#7a2a2a');ball(X+33,9,50,4.6,'#5fae7a',sc,1,1.25,1);ball(X+34,17.4,50,4.2,'#f1b48a');const h=add(new THR.SphereGeometry(4.6,16,10,0,6.3,0,1.35),'#d6402b',X+33.6,18.2,50);ball(X+33.6,23,50,1.3,'#ffffff');for(const s of[-1,1])ball(X+37.8,17.6,50+s*1.6,.6,'#1c1828');const q=cyl(0,0,0,.35,.5,22,'#7a2a2a');q.position.set(X+45,15,53);q.rotation.z=-1.05;cyl(X+54.4,0,54,.12,.12,20,'#ffffff',sc,5)}}
 // mountains at the ends of the town: snow on high and level faces, three tones of rock elsewhere. Faces towards the town
 // get a single warm one: on the left only the violet rim light reaches them, which turned the tones into blue stripes
 const ROCK=new THR.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95,side:THR.DoubleSide,shadowSide:THR.BackSide}),
  facet=G=>{const C=[],Q=G.attributes.position;for(let i=0;i<Q.count;i+=3){const y=(Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3,ax=Q.getX(i+1)-Q.getX(i),ay=Q.getY(i+1)-Q.getY(i),az=Q.getZ(i+1)-Q.getZ(i),bx=Q.getX(i+2)-Q.getX(i),by=Q.getY(i+2)-Q.getY(i),bz=Q.getZ(i+2)-Q.getZ(i),len=Math.hypot(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx),nx=Math.abs(ay*bz-az*by)/len,ny=Math.abs(az*bx-ax*bz)/len,c=new THR.Color(y>84+14*rnd(i)||(ny>.52&&y>16)?'#f7f9ff':nx>.7?'#c4b2ae':['#b0a6c4','#a89ebc','#b8aecb'][i/3%3]);for(let k=0;k<3;k++)C.push(c.r,c.g,c.b)}G.setAttribute('color',new THR.Float32BufferAttribute(C,3));G.computeVertexNormals();return G};
 for(const[e,f]of[[S.first&&0,1],[S.last&&S.w,-1]]){if(e===false)continue;
  const nu=26,nz=26,g=new THR.PlaneGeometry(1,1,nu,nz),P=g.attributes.position,gr=g.index.array;for(let i=0;i<P.count;i++){const iu=i%(nu+1),iz=Math.floor(i/(nu+1)),u=-70+iu*150/nu,z=-190+iz*178/nz;const r=u<0?130-u*.35:ridge(Math.min(u,76)),q=clamp((z+190)/60),fr=clamp((-12-z)/20),sh=Math.min(1,q*1.15)*Math.pow(fr,.6);let h=(r-9)*(z>-30?Math.min(.5,sh*.62):sh)+((iu+iz)%2?5:-3)*(r>30?1:.3)*rnd(i);if(u>26&&z>-64&&z<-26)h=-3;if(u>26&&z>=-26)h=-3;if(u>78)h=-3;const jx=(u<20||u>64||z<-66)?(rnd(i*3)-.5)*6:0,jz=(z<-66||u<20)&&z<-18?(rnd(i*5)-.5)*6:0;P.setXYZ(i,e+f*(u+jx),Math.max(-3,h),z+jz)}
  if(f<0)for(let i=0;i<gr.length;i+=3){const t=gr[i];gr[i]=gr[i+1];gr[i+1]=t}
  add(facet(g.toNonIndexed()),ROCK);
  // tunnel mouth, seen from the side the train comes out of
  const mouth=new THR.Shape(),r=16,h=36,portal=new THR.Group();
  portal.position.set(e+f*32,0,ZT);portal.rotation.y=-f*.27;sc.add(portal);
  mouth.moveTo(-r,-1);mouth.lineTo(r,-1);mouth.lineTo(r,h);mouth.absarc(0,h,r,0,Math.PI,false);mouth.closePath();
  const dark=add(new THR.ShapeGeometry(mouth),new THR.MeshBasicMaterial({color:'#14131f'}),0,0,0,portal);
  dark.rotation.y=f*Math.PI/2;dark.castShadow=false;
  for(let i=0;i<=10;i++){const a=i/10*Math.PI,y=h+r*Math.sin(a),z=r*Math.cos(a);const b=box(-f*6,y-3,z,14,6,6,i%2?'#8d96a8':'#a9b1c4',portal);b.rotation.x=-a}
  for(const s of[-r,r])for(let i=0;i<7;i++)box(-f*6,-1+i*5.2,s,14,4.8,6,i%2?'#a9b1c4':'#8d96a8',portal);
  // tunnel for people on foot. It lies across the path and faces the town like the rail portal, in a spur of rock that hides them
  {const r=11,rows=6,h=rows*3.8,u0=15,turn=.27,q=new THR.Group();q.position.set(e+f*u0,-1,0);q.rotation.y=-f*turn;sc.add(q);
   const nu=9,z=[-34,-24,-15,-6,3,12,19,25,31],top=[46,46,45,44,43,41,29,13,-3],V=[],p=(i,j)=>{const w=i===nu,k=Math.min(i,nu-1)/(nu-1),j1=j>0&&j<z.length-1,n=i+j*17,edge=u0-1.5-Math.tan(turn)*z[j];
    return[e+f*(-72+(edge+72)*k+(k>0&&k<1&&j1?(rnd(n*3)-.5)*7:0)),w?-3:top[j]+(j1?(1-k)*(j>5?6:26)+(rnd(n)-.5)*(j>5?5:9):0),z[j]+(k<1&&j1?(rnd(n*5)-.5)*4:0)]};
   for(let i=0;i<nu;i++)for(let j=0;j<z.length-1;j++){const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);for(const t of(i+j)%2?[[a,d,b],[b,d,c]]:[[a,d,c],[a,c,b]])V.push(...(f>0?t:[t[0],t[2],t[1]]).flat())}
   const g=new THR.BufferGeometry();g.setAttribute('position',new THR.Float32BufferAttribute(V,3));add(facet(g),ROCK);
   const sh=new THR.Shape();sh.moveTo(-r,0);sh.lineTo(r,0);sh.lineTo(r,h);sh.absarc(0,h,r,0,Math.PI,false);sh.closePath();
   const d=add(new THR.ShapeGeometry(sh),new THR.MeshBasicMaterial({color:'#14131f'}),0,0,0,q);d.rotation.y=f*Math.PI/2;d.castShadow=false;
   for(let i=0;i<=8;i++){const a=i/8*Math.PI,b=box(0,0,0,5,4,3.6,i%2?'#8d96a8':'#a9b1c4',q);b.position.set(f*.6,h+(r+1.4)*Math.sin(a),(r+1.4)*Math.cos(a));b.rotation.x=-a;b.scale.y=1.3}
   for(const k of[-1,1])for(let i=0;i<rows;i++)box(f*.6,i*3.8,k*(r+1.4),4.8,i===rows-1?1.2:3.6,3.5,(i+(k>0))%2?'#8d96a8':'#a9b1c4',q)}
  // boulders at its foot
  for(const[u,y,z,r]of[[1,2,30,8],[-10,3,31,10],[9,0,24,4]]){const k=add(new THR.IcosahedronGeometry(r,0),M('#b0a6c4',{flat:1}),e+f*u,y,z);k.rotation.set(r,u,z)}}
 // lamps
 // unlit colours, since tone mapping bleaches bright yellow to white
 const bulb=new THR.MeshBasicMaterial({color:'#ffd772',toneMapped:false,fog:false}),halo=(()=>{const c=mkCanvas(64,64),g=c.getContext('2d'),G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(255,200,90,.75)');G.addColorStop(.4,'rgba(255,190,80,.27)');G.addColorStop(1,'rgba(255,180,70,0)');g.fillStyle=G;g.fillRect(0,0,64,64);const t=new THR.CanvasTexture(c);t.colorSpace=THR.SRGBColorSpace;return new THR.SpriteMaterial({map:t,toneMapped:false,fog:false,depthWrite:false})})();
 O.lamps=[];for(const b of B)for(const d of[-1,1]){const x=b.x+d*Math.min(BLD[b.k].w*.46,S.w/2-9);if((S.first&&x<86)||(S.last&&x>S.w-86)||O.lamps.some(l=>Math.abs(l-x)<40))continue;O.lamps.push(x);const z=-22;cyl(x,-1,z,.8,1,40,'#2b2640');cyl(x,-1,z,2.4,3,2,'#2b2640');ball(x,42,z,3,bulb).castShadow=false;{const s=new THR.Sprite(halo);s.position.set(x,42,z-4);s.scale.set(40,40,1);s.renderOrder=3;sc.add(s)}cyl(x,44.2,z,.6,3.6,2.4,'#2b2640');if(O.lamps.length<4){const l=new THR.PointLight('#ff9a2e',1500,90,1.7);l.position.set(x,38,z+6);sc.add(l)}}
 // ---- people
 const man=(c)=>{const g=new THR.Group(),k=24/29*(c.kid?.78:1);g.scale.setScalar(k);const o={g,c};
  const pl=(h,r=.6)=>M(h,{m:{roughness:r}});
  const cap=(r,l,m,x,y,z,P)=>add(new THR.CapsuleGeometry(r,l,8,14),m,x,y,z,P);
  const limb=(x,y,z,r,l,m,P)=>{const j=new THR.Group();j.position.set(x,y,z);P.add(j);cap(r,l,m,0,-l/2,0,j);return j};
  const food=P=>{o.food={};for(const[k,f]of Object.entries({
    pizza(s){const k=add(new THR.CylinderGeometry(7.4,7.4,1,10,1,false,-.45,.9),pl('#f2b632'),0,0,0,s);k.rotation.x=Math.PI/2;box(0,-9,0,6.8,2,2,pl('#8a5a34'),s);ball(0,-5,.5,1.1,pl('#d6402b'),s,1,1,.4)},
    waffle(s){const k=cyl(0,0,0,4.6,4.6,1.6,pl('#e9a84a'),s,20);k.position.y=-4;k.rotation.x=Math.PI/2;for(const a of[-2.4,0,2.4]){box(a,-7.8,0,.8,7.6,2.2,pl('#b9752c'),s);box(0,a-4.4,0,7.6,.8,2.2,pl('#b9752c'),s)}},
    coffee(s){const k=cyl(0,-7,0,2.4,1.9,5,pl('#ffffff'),s);k.rotation.z=-.3;ball(1,-2.2,0,1.9,pl('#5a3a26'),s,1,.3,1)}})){const s=new THR.Group();s.position.set(0,-5.6,-2);P.add(s);f(s);o.food[k]=s}};
  const halo=(P,x,y,m='#ffd23f')=>{const t=add(new THR.TorusGeometry(5.4,.7,8,28),M(m,{e:'#ffb020',ei:.9}),x,y,0,P);t.rotation.x=1.571;t.castShadow=false;return t};
  if(c.bird){ // the penguin: feet, wings and head move like those of everybody else
   const K=pl(c.top,.45),W=pl(c.skin,.5),Y=pl(c.leg,.5);o.leg=[-1,1].map(s=>{const j=new THR.Group();j.position.set(0,4,s*3.2);g.add(j);ball(2.4,-3.4,0,2.6,Y,j,1.5,.45,1);return j});
   o.up=new THR.Group();g.add(o.up);const U=o.up;ball(0,10.4,0,8,K,U,.95,1.2,1);ball(2.3,9.8,0,6.6,W,U,.98,1.2,.98);const tl=add(new THR.ConeGeometry(2.6,6,10),K,-8,3.4,0,U);tl.rotation.z=1.2;
   o.arm=[-1,1].map(s=>{const j=new THR.Group();j.position.set(-.6,14.6,s*7);U.add(j);const w=ball(0,-4.6,0,5,K,j,.55,1.05,.28);w.rotation.x=-s*.16;return j});food(o.arm[1]);
   ball(.4,21.8,0,6,K,U);for(const s of[-1,1]){ball(4,22.6,s*2.5,2.5,W,U,.75,1.15,.9);ball(5.8,22.6,s*2.6,.9,pl('#1c1828',.2),U,.5,1.4,1)}const b=add(new THR.ConeGeometry(2.1,6.4,12),Y,8,19.6,0,U);b.rotation.z=-1.571;b.scale.set(.6,1,1.2);
   const t=add(new THR.TorusGeometry(4.9,1.5,10,24),pl(c.hc),.3,16.4,0,U);t.rotation.x=1.571;box(-4,9.6,4.4,1.4,7,3,pl(dk(c.hc)),U);o.halo=halo(U,.4,30.6);sc.add(g);return o}
  o.leg=[-1,1].map(s=>{const j=limb(0,8,s*2.1,1.75,5,pl(c.leg),g);ball(.9,-7,0,1.9,'#2b2438',j,1.5,.8,1.05);return j});
  o.up=new THR.Group();g.add(o.up);const U=o.up;cap(4.5,4.4,pl(c.top),0,11.2,0,U).scale.set(1,1,1.08);
  o.arm=[-1,1].map(s=>{const j=limb(0,14,s*5.1,1.45,4.6,pl(c.top),U);ball(0,-6.2,0,1.6,pl(c.skin),j);return j});
  food(o.arm[1]);
  if(c.mark==='cross')for(const s of[-1,1]){box(0,10.4,s*4.6,5.4,1.8,.8,pl('#d6402b'),U);box(0,8.6,s*4.6,1.8,5.4,.8,pl('#d6402b'),U)}
  if(c.mark==='vest'){cyl(0,9,0,4.75,4.75,1.6,pl('#f7f9ff'),U,28).scale.z=1.08;cyl(0,12.2,0,4.7,4.7,.9,pl('#f07a2c'),U,28).scale.z=1.08}
  const H=new THR.Group();H.position.set(.5,21.8,0);U.add(H);o.head=H;ball(0,0,0,6,pl(c.skin,.5),H,1,.95,1);const hr=c.hat==='hood'?c.hc:c.hair;const hh=add(new THR.SphereGeometry(6.35,24,16,0,6.3,0,1.75),pl(hr),-.5,.3,0,H);hh.rotation.z=.5;
  for(const s of[-1,1]){ball(5.35,-.4,s*2.2,.92,pl('#1c1828',.2),H,.5,1.45,1);ball(5.1,-2.3,s*3.3,.95,pl('#ee8a74'),H,.35,.6,1)}ball(6,-1.4,0,.7,pl(mix(c.skin,'#c0563c',.25)),H);
  const hc=pl(c.hc,.7);
  if(c.hat==='beanie'){const b=add(new THR.SphereGeometry(6.6,24,14,0,6.3,0,1.4),hc,-.3,1,0,H);const t=add(new THR.TorusGeometry(6.2,1.1,10,28),pl(lt(c.hc,.3)),-.3,2,0,H);t.rotation.x=1.571;ball(-.3,8,0,1.9,pl('#ffffff'),H)}
  if(c.hat==='phones'){const t=add(new THR.TorusGeometry(6.6,.7,10,30,3.1416),hc,-.4,.4,0,H);t.rotation.y=1.571;for(const s of[-1,1]){const e=cyl(0,0,0,2.4,2.4,2,hc,H);e.position.set(-.4,-.2,s*6.4);e.rotation.x=1.571;const f=cyl(0,0,0,1.5,1.5,2.4,pl('#d6402b'),H);f.position.set(-.4,-.2,s*6.5);f.rotation.x=1.571}}
  if(c.hat==='bun'){ball(-5.6,4.4,0,2.8,hc,H);ball(-2.6,-1,0,5,pl(c.hair),H,.9,1.1,1.16)}
  if(c.hat==='cone'){box(0,3.6,0,13.4,1.2,13.4,pl(dk(c.hc,.2)),H);cyl(0,4.6,0,1.1,4.6,10,hc,H,24);cyl(0,7.4,0,2.82,3.75,2.8,pl('#ffffff'),H,24)}
  if(c.hat==='hood'){const b=ball(-1,.4,0,6.8,hc,H);const t=add(new THR.TorusGeometry(4.9,1.1,10,28),hc,2.8,0,0,H);t.rotation.y=1.571;ball(2.3,0,0,5.1,pl(c.skin,.5),H,.75,1,1)}
  if(c.hat==='cat'){add(new THR.SphereGeometry(6.7,24,14,0,6.3,0,1.35),hc,-.3,.9,0,H);for(const s of[-1,1]){const e=add(new THR.ConeGeometry(1.9,4.4,4),hc,-.2,8,s*3.5,H);e.rotation.x=s*.28}}
  if(c.hat==='top'){cyl(0,3.6,0,7,7,1,hc,H,30);cyl(0,4.4,0,4.6,4.4,8,hc,H,30);cyl(0,4.6,0,4.7,4.6,1.8,pl('#d6402b'),H,30);ball(3.6,-3.4,0,3.4,pl(c.hair),H,.8,.7,1.15)}
  if(c.hat==='halo')halo(H,0,9.8,c.hc);else o.halo=halo(U,.4,(A.HATH[c.hat]||27.5)*29/24+1);
  if(c.hat==='cap'){add(new THR.SphereGeometry(6.6,24,14,0,6.3,0,1.35),hc,-.3,1,0,H);const b=cyl(5.4,1.8,0,4.6,4.6,.9,pl(dk(c.hc,.2)),H,24);b.scale.set(1.1,1,1.05)}
  if(c.hat==='chef'){cyl(0,3.4,0,5.6,5.8,4,pl('#d3dcf3'),H,28);for(const[x,y,z]of[[-2.6,9,-2.4],[2.8,9,-2],[-2.4,9,2.6],[2.6,9.4,2.4],[0,10.6,0]])ball(x,y,z,3.8,hc,H,1,.85,1)}
  if(c.hat==='antenna'){cyl(0,5.4,0,.4,.4,6.6,hc,H,8);o.blink=ball(0,12.6,0,1.7,M('#ff6a5a',{e:'#ff3a2a',ei:1.5}),H);ball(0,5.4,0,2.2,hc,H,1,.5,1)}
  if(c.hat!=='hood'){const t=add(new THR.TorusGeometry(3.6,1.45,10,24),pl(c.hc==='#ffffff'?'#d6402b':lt(c.hc,.2)),.1,16.2,0,U);t.rotation.x=1.571}
  const a=c.acc,AC=pl(c.ac);
  if(a==='wings')for(const s of[-1,1]){const w=new THR.Group();w.position.set(-4,14,s*1.6);w.rotation.y=s*.55;U.add(w);for(const[x,y,r,l,z]of[[-4.6,4,2.6,8,1.15],[-5.6,.6,2.4,7,1.6],[-4.6,-2.6,2,5,2.1]]){const f=cap(r,l,AC,x,y,0,w);f.rotation.z=z;f.scale.z=.35}}
  if(a==='medkit'){box(4.4,2.4,7.4,10.4,7.4,4,AC,U);box(4.4,9.8,7.4,4.4,1,1,'#2b2640',U);box(4.4,5.2,9.4,5.6,1.8,.6,'#ffffff',U);box(4.4,3.3,9.4,1.8,5.6,.6,'#ffffff',U)}
  if(a==='stop'){cyl(6.4,9,5,.5,.5,10,'#efe9f5',U,8);for(const[r,h,m]of[[5,1.2,'#ffffff'],[4,1.6,AC]]){const k=cyl(6.4,0,5,r,r,h,m,U,28);k.position.y=22.4;k.rotation.x=1.571}box(6.4,21.6,5,5.4,1.7,2,'#ffffff',U)}
  if(a==='bands'){const r=cyl(6.4,0,4.6,.5,.5,10.6,'#231f3a',U,8);r.position.y=12.6;r.rotation.z=1.571;for(let i=0;i<4;i++)box(3+i*2.4,4.8+i%2,4.6,1.5,7.6,.9,A.BANDC[i],U)}
  if(a==='dect'){box(1.2,17.6,6.9,3,8.4,1.6,AC,U);cyl(.4,26,6.9,.5,.5,5,AC,U,8);o.blink=ball(.4,31.6,6.9,1.2,M('#5fe39a',{e:'#3fe08a',ei:1.5}),U)}
  if(a==='waffles'){box(8,11.6,0,12,1,13,pl('#8d96a8'),U);for(let i=0;i<6;i++){const x=5+i%2*5.6,z=(Math.floor(i/2)-1)*4.2;box(x,12.6,z,4.6,3,3.6,AC,U);box(x,12.7,z,.8,3.2,3.7,pl('#b9752c'),U);box(x,12.7,z,4.7,3.2,.8,pl('#b9752c'),U)}}
  if(a==='car'){const p=M(c.ac,{m:{roughness:.35}});const b=cap(5,14,p,0,6,0,g);b.rotation.z=1.571;b.scale.set(.8,1,1.35);box(-10,5,0,1.4,6,12,p,g);box(7,9.4,0,.8,4.6,10,'#d8f2ff',g);for(const s of[-1,1]){ball(11.4,6.6,s*3.6,1.4,winM,g);for(const x of[-7,7.4]){const w=cyl(x,0,s*7,3.4,3.4,2,'#231f3a',g,20);w.position.y=3.4;w.rotation.x=1.571;const h=cyl(x,0,s*7.2,1.7,1.7,2,'#c9cfe0',g,16);h.position.y=3.4;h.rotation.x=1.571}}}
  if(a==='camera'){box(9.4,17.6,4.4,11,7,5.4,AC,U);const l=cyl(16,0,4.4,2.6,2.2,3.4,'#3a3550',U,20);l.position.y=21;l.rotation.z=1.571;const e=cyl(17.8,0,4.4,1.8,1.8,.4,M('#bfe6ff',{e:'#8fd0ff',ei:.8}),U,20);e.position.y=21;e.rotation.z=1.571;box(9.4,26,4.4,7,1.2,1.4,AC,U);for(const x of[6.6,12.2])box(x,24.6,4.4,1,1.8,1.2,AC,U);o.blink=ball(5.4,22.8,7.2,.9,M('#ff6a5a',{e:'#ff3a2a',ei:1.5}),U)}
  if(a==='cup'){cyl(7,10.4,3.4,2.6,2,5.2,AC,U);cyl(7,15.2,3.4,2.2,2.2,.6,'#5a3a26',U);const t=add(new THR.TorusGeometry(1.5,.5,8,16),AC,10,13,3.4,U)}
  if(a==='pack'){const b=cap(2.9,4,AC,-5.6,11.4,0,U);b.scale.set(.8,1,1.5);box(-7.4,8.6,0,1.6,4,5.4,pl(dk(c.ac,.2)),U)}
  if(a==='laptop'){box(7,10.2,0,7,.8,8,AC,U);const b=box(10.8,10.8,0,.7,6.4,8,AC,U);b.rotation.z=-.3;const f=box(10.9,11.4,0,.4,5.2,7,M('#bfe6ff',{e:'#8fd0ff',ei:1.6}),U);f.rotation.z=-.3}
  if(a==='balloon'){cyl(5.4,10,3,.14,.14,24,pl('#ffffff'),U,6);ball(5.4,39,3,5.4,M(c.ac,{m:{roughness:.18}}),U,.96,1.1,.96);o.bal=1}
  if(a==='cable'){for(let i=0;i<3;i++){const t=add(new THR.TorusGeometry(3.6-.1*i,.9,10,26),AC,-5.6-i*.9,11.4,0,U);t.rotation.y=1.571}}
  if(a==='cane'){cyl(6.4,0,4.6,.5,.5,10.6,AC,g,8)}
  if(a==='flag'){cyl(5,5,4,.45,.45,41,pl('#b9bfcc'),U,8);const f=box(-1.6,37,4,12.6,8,.5,AC,U);ball(-1.6,41,4.3,2,pl('#ffffff'),U,1,1,.25)}
  if(a==='sled'){box(-20,1.2,0,16,1,8,pl('#a5482f'),g);for(const s of[-1,1])box(-20,0,s*3.4,18,1.2,.8,pl('#5a3a26'),g);const r=cyl(-7,4,2,.2,.2,13,pl('#5a3a26'),g,6);r.rotation.z=1.15;r.position.set(-6.6,5.6,2);ddd(g,-20,2,0,.62)}
  sc.add(g);return o};
 O.man=man;O.men=new Map();O.ddd=ddd;O.karts=B.filter(b=>b.k==='kids').map(b=>({x:b.x,m:[0,1].map(i=>mergeMan(man(ALL[A.karts(0)[i].c])))}));
 // the big penguin of the free software stalls is the same model as the small one, with lids to blink
 O.big=B.filter(b=>b.k==='libre').map(b=>{const m=man(ALL[A.VOL.penguin]),g=m.g,lid=new THR.Group();
  g.traverse(k=>{const q=k.geometry;if(q&&q.type==='SphereGeometry'&&q.parameters.radius>=5){k.geometry=new THR.SphereGeometry(q.parameters.radius,40,28);q.dispose()}}); // or its size shows the corners
  mergeMan(m);g.position.set(b.x-2,9.4,-88);g.rotation.y=-.85;g.scale.setScalar(A.bigK(Math.min(S.H,205)));
  m.up.add(lid);for(const s of[-1,1])ball(4.1,22.6,s*2.55,2.8,M(m.c.top,{m:{roughness:.45}}),lid,.85,1.1,.9);return{g,lid}});
 // ---- train
 const tr=new THR.Group();sc.add(tr);tr.position.set(0,3.9,ZT);tr.scale.setScalar(KT);O.tr=tr;const wheels=O.wheels=[];
 const wh=(P,x,r,c='#c23a28',sp=1)=>{for(const s of[-1,1]){const g=new THR.Group();g.position.set(x,r,s*5.6);P.add(g);const w=cyl(0,0,0,r,r,1.6,'#231f3a',g,28);w.position.y=0;w.rotation.x=1.571;const i=cyl(0,0,0,r*.76,r*.76,2,c,g,28);i.position.y=0;i.rotation.x=1.571;if(sp)for(let k=0;k<3;k++){const b=box(0,0,0,r*1.5,.8,2.3,'#231f3a',g);b.position.y=0;b.rotation.z=k*1.047}wheels.push([g,r])}};
 const car=x=>{const g=new THR.Group();g.position.x=x;tr.add(g);return g};
 {const g=car(-86);box(42,7,0,80,3,11,'#231f3a',g);for(const a of[30,46,62])wh(g,a,6.2);wh(g,75,3.6);wh(g,10,4.4);
  O.rods=[-1,1].map(s=>box(46,5.5,s*7.2,33,1.5,.9,M('#d8dbe6',{m:{metalness:.6,roughness:.3}}),g));
  const red=M('#d6402b',{m:{roughness:.36}}),yel=M('#f2b632',{m:{roughness:.3,metalness:.3}}),blk=M('#2b2640',{m:{roughness:.45}});
  const b=cyl(50,0,0,7,7,54,red,g,36);b.position.y=17;b.rotation.z=1.571;for(const a of[36,50,64]){const r=cyl(a,0,0,7.2,7.2,1.3,yel,g,36);r.position.y=17;r.rotation.z=1.571}
  const sb=cyl(78,0,0,7.5,7.5,7,blk,g,36);sb.position.y=17;sb.rotation.z=1.571;ball(82.6,20,0,2.6,M('#fff3c8',{e:'#ffe08a',ei:4}),g);
  cyl(71,23,0,4.4,3,11,blk,g,28);cyl(71,33.2,0,5.2,5.2,1.8,'#c23a28',g,28);ball(50,24,0,4.8,yel,g);
  const cp=add(new THR.ConeGeometry(8,10,4),'#c23a28',83,5,0,g);cp.rotation.set(0,.785,0);cp.scale.set(.8,.9,1);
  box(13,10,0,22,10,15,M('#b5321f',{m:{roughness:.4}}),g);for(const x of[3,23])for(const s of[-1,1])box(x,20,s*6.8,2,11,1.4,'#b5321f',g);box(13.5,31,0,30,2.4,18,'#b5321f',g);box(13.5,33,0,30,1.4,18.4,'#f7f9ff',g);box(5,20,0,1,10,13,winM,g);
  const l=new THR.PointLight('#ffe0a0',1100,120,1.6);l.position.set(100,20,6);O.hl=l;g.add(l)}
 {const g=car(-152);box(31,7,0,62,3,11,'#231f3a',g);for(const a of[13,49])wh(g,a,4,'#8d96a8',0);box(31,9.8,0,57,1.6,15,'#7a5a3c',g);for(const[a,c]of[[17,'#f07a2c'],[45,'#e9d24a']])for(const s of[0]){const r=cyl(a,0,0,8,8,9,c,g,36);r.position.y=21;r.rotation.x=1.571;for(const z of[-5.2,5.2]){const f=cyl(a,0,0,10,10,1.4,'#8a5a34',g,36);f.position.set(a,21,z);f.rotation.x=1.571;const h=cyl(a,0,0,2.4,2.4,1.8,'#5a3a26',g,20);h.position.set(a,21,z);h.rotation.x=1.571;const q=cyl(a,0,0,7.4,7.4,1.6,c,g,36);q.position.set(a,21,z);q.rotation.x=1.571}}}
 {const g=car(-218);box(31,7,0,62,2.6,11,'#231f3a',g);for(const a of[13,49])wh(g,a,4,'#8d96a8',0);box(31,9,0,58,19,15,M('#2f7fae',{m:{roughness:.4}}),g);box(31,13.4,0,58.4,1.2,15.4,'#ffe9a8',g);box(31,28,0,62,2,17.4,'#1d4d6e',g);box(31,30,0,61,1.6,16.6,'#f7f9ff',g);for(let i=0;i<4;i++)for(const s of[-1,1]){box(11.3+i*13.2,16,s*7.3,10,8.6,.8,winM,g);const c=RES[i];ball(11.3+i*13.2,19,s*7.9,2.4,c.skin,g,1,1,.2)}}
 {const g=car(-284);box(31,7,0,62,2.6,11,'#231f3a',g);for(const a of[13,49])wh(g,a,4,'#8d96a8',0);box(31,9.6,0,57,3,15,'#2f6b4f',g);ddd(g,30,12,0,1.25)}

 const pm=M('#fff4ec',{e:'#8a6a90',ei:.28});O.puffs=[];for(let i=0;i<46;i++){const k=new THR.Mesh(new THR.IcosahedronGeometry(1,2),pm);sc.add(k);O.puffs.push(k)}
 {const n=Math.round(S.w*.5),g=new THR.SphereGeometry(.55,5,4),m=new THR.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85});O.flakes=new THR.InstancedMesh(g,m,n*3);O.flakes.frustumCulled=false;O.nf=n;sc.add(O.flakes)}
 O.ducks=[];for(let i=0;i<40;i++){const g=ddd(sc,0,-99,0,.5);g.visible=false;O.ducks.push(g)}
 O.ask={};for(const[k,n]of[['?',2],['+',1],['OK',1],['...',2]]){const c=mkCanvas(64,64),g=c.getContext('2d');g.fillStyle='#231f3a';g.beginPath();g.roundRect(2,2,60,50,10);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(5,5,54,44,8);g.fill();g.beginPath();g.moveTo(26,48);g.lineTo(38,48);g.lineTo(32,60);g.fill();g.fillStyle=A.ASKC[k];g.font=`700 ${k.length>1?30:40}px sans-serif`;g.textAlign='center';g.fillText(k,32,k.length>1?38:42);const t=new THR.CanvasTexture(c);t.colorSpace=THR.SRGBColorSpace;O.ask[k]=Array.from({length:n},()=>{const s=new THR.Sprite(new THR.SpriteMaterial({map:t,depthTest:false}));s.scale.set(17,17,1);s.visible=false;sc.add(s);return s})}
 // the sign of a small session, painted again when the topic changes
 {const c=mkCanvas(256,72),t=new THR.CanvasTexture(c),g=new THR.Group();t.colorSpace=THR.SRGBColorSpace;sc.add(g);cyl(0,-1,0,.9,.9,50,'#8a5a34',g,8);cyl(0,-1,0,4,5,2,'#5a3a26',g,16);const b=box(0,49,0,1,12,2,'#231f3a',g),f=add(new THR.PlaneGeometry(1,10),new THR.MeshBasicMaterial({map:t,toneMapped:false}),0,55,1.2,g);f.castShadow=false;g.visible=false;
  O.bof={g,set(s){if(this.s===s)return;this.s=s;const w=s.length*5+7,q=c.getContext('2d');b.scale.x=w;f.scale.x=w-2;q.fillStyle='#fff3dc';q.fillRect(0,0,256,72);q.fillStyle='#7a2a2a';q.font='700 50px "DejaVu Sans","Liberation Sans",Arial,sans-serif';q.textAlign='center';q.save();q.scale(256/(w-2)/7.2,1);q.fillText(s,(w-2)*3.6,54);q.restore();t.needsUpdate=true}}}
 merge(sc,new Set([O.tr,O.bof.g,...O.karts.flatMap(k=>k.m.map(m=>m.g)),...O.big.map(k=>k.g),O.rk,O.flakes,O.cat,...O.tiles,...O.ducks,...O.puffs,...Object.values(O.ask).flat(),...(O.bulbs||[]),...(O.dust||[]),...O.an.map(a=>a.t),O.beacon].filter(Boolean)));for(const d of O.ducks)merge(d);merge(O.tr,new Set([...wheels.map(w=>w[0]),...O.rods]));for(const[g]of wheels)merge(g);if(O.rk)merge(O.rk,new Set([O.flame,O.chute]));
 size(O);LIVE=O;return O}
// one view at a time: free what the last one left on the graphics chip, which every new layout used to fill up
function drop(O){O.sc.traverse(k=>{if(k.geometry)k.geometry.dispose();for(const m of[].concat(k.material||[])){for(const v of Object.values(m))if(v&&v.isTexture)v.dispose();m.dispose()}if(k.isLight||k.isInstancedMesh)k.dispose()});if(O.sc.background)O.sc.background.dispose();O.R.renderLists.dispose()}
function merge(root,stop=new Set()){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map(),gone=[];
 const walk=o=>{for(const k of o.children){if(stop.has(k))continue;const m=k.material;if(k.isMesh&&!k.isInstancedMesh&&m.isMeshStandardMaterial&&!m.map&&!m.vertexColors&&!m.transparent&&m.side===THR.FrontSide){const key=[m.flatShading,m.emissiveIntensity*(m.emissive.getHex()?1:0),m.emissive.getHex(),m.roughness,m.metalness].join();if(!by.has(key))by.set(key,{m,l:[]});by.get(key).l.push(k);gone.push(k)}walk(k)}};walk(root);
 for(const{m,l}of by.values()){const P=[],N=[],C=[],v=new THR.Vector3(),nm=new THR.Matrix3(),mx=new THR.Matrix4();for(const k of l){mx.multiplyMatrices(inv,k.matrixWorld);nm.getNormalMatrix(mx);const g=k.geometry,ix=g.index,p=g.attributes.position,n=g.attributes.normal,c=k.material.color,cnt=ix?ix.count:p.count,flip=mx.determinant()<0;for(let i=0;i<cnt;i++){const j0=flip?i-i%3+[0,2,1][i%3]:i,j=ix?ix.getX(j0):j0;v.fromBufferAttribute(p,j).applyMatrix4(mx);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,j).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}}
  const G=new THR.BufferGeometry();G.setAttribute('position',new THR.Float32BufferAttribute(P,3));G.setAttribute('normal',new THR.Float32BufferAttribute(N,3));G.setAttribute('color',new THR.Float32BufferAttribute(C,3));const q=m.clone();q.color.set('#ffffff');q.vertexColors=true;const M=new THR.Mesh(G,q);M.castShadow=M.receiveShadow=true;root.add(M)}
 for(const k of gone){const p=k.parent;for(const c of[...k.children])p.attach(c);p.remove(k)}}
function mergeMan(o){const F=Object.values(o.food),st=new Set([...o.leg,...o.arm,o.up,o.blink,o.halo,...F].filter(Boolean));for(const j of[...o.leg,...o.arm])merge(j,st);for(const f of F){merge(f);f.visible=false}if(o.halo)o.halo.visible=false;merge(o.up,new Set([...o.arm,o.blink,o.halo].filter(Boolean)));merge(o.g,st);return o}
function size(O){O.R.setPixelRatio(1);O.R.setSize(Math.round(O.S.px[0]*O.q),Math.round(O.S.px[1]*O.q),false)}
const pose=(o,x,y,z,ph,dir,still,t,sit)=>{const g=o.g;g.visible=true;g.position.set(x,y,z);g.rotation.y=dir>0?-.32:Math.PI+.32;const a=ph*6.283,sw=still||o.c.acc==='car'?0:Math.sin(a)*.72;o.leg[0].rotation.z=-sw;o.leg[1].rotation.z=sw;o.arm[0].rotation.z=sw*.8;o.arm[1].rotation.z=-sw*.8;const A=o.c.acc;if(A==='laptop')o.arm[0].rotation.z=o.arm[1].rotation.z=1.1;if(A==='balloon'||A==='flag')o.arm[1].rotation.z=.95;if(A==='cane')o.arm[1].rotation.z=.9;if(A==='sled')o.arm[0].rotation.z=-.5;if(A==='waffles'||A==='car')o.arm[0].rotation.z=o.arm[1].rotation.z=1.2;if(A==='stop'||A==='bands'||A==='cup')o.arm[1].rotation.z=1.1;if(A==='camera')o.arm[1].rotation.z=1.5;if(A==='dect')o.arm[1].rotation.z=2.7;if(A==='medkit')o.arm[1].rotation.z=.5;
 g.rotation.x=o.c.bird&&!still?Math.sin(a)*.13:0;o.up.position.y=still?Math.sin(a)*.2:Math.abs(Math.cos(a))*1.1;if(sit){o.leg[0].rotation.z=o.leg[1].rotation.z=1.5;g.position.y=y-5.6}if(o.blink)o.blink.material.emissiveIntensity=Math.floor(t*2)%2?3.5:.4};
const mat=new THR.Matrix4();
function draw(O,_,c){const{S,R,sc,cam,KT,CX}=O,t=c.t,t0=performance.now();
 for(const m of O.men.values())m.g.visible=false;const used={};for(const l of Object.values(O.ask))for(const s of l)s.visible=false;
 for(const w of c.walkers){const x=w.x-S.x0;if(x<-45||x>S.w+45)continue;let m=O.men.get(w.c);if(!m)O.men.set(w.c,m=mergeMan(O.man(ALL[w.c])));pose(m,x,w.hop||0,-w.foot*2.6,w.ph,w.d,w.still,t,w.sit);for(const k in m.food)m.food[k].visible=k===w.eat||k==='pizza'&&w.eat===true;if(m.halo)m.halo.visible=!!c.angels;if(w.eat)m.arm[1].rotation.z=1.3+.7*clamp(.5+2*Math.sin(t*1.6+w.c));if(w.ask){const n=used[w.ask]=(used[w.ask]||0)+1,s=O.ask[w.ask][n-1];if(s){s.visible=true;s.position.set(x,42,4)}}}
 for(const k of O.karts)A.karts(t).forEach((q,i)=>pose(k.m[i],k.x+q.x,0,-q.y*2.6,q.ph,q.d,false,t));
 {const x=c.bof?c.bof.x-S.x0:-999;if(O.bof.g.visible=x>-40&&x<S.w+40){O.bof.set(c.bof.s);O.bof.g.position.set(x,0,-9)}}
 const n=c.X(t),tx=n===null?-999:n-S.x0;O.tr.visible=tx>-10&&tx<S.w+320;if(O.tr.visible){O.tr.position.x=CX+(tx-CX)*KT;const rot=-tx/6.2;for(const[g,r]of O.wheels)g.rotation.z=rot*6.2/r;O.rods.forEach(q=>{q.position.x=46+Math.cos(rot)*3.2;q.position.y=6.2+Math.sin(rot)*3.2})}
 O.puffs.forEach(p=>p.visible=false);let k=0;for(let i=Math.floor((t-4.2)/.1);i*.1<t&&k<O.puffs.length;i++){const tb=i*.1,nx=c.X(tb);if(nx===null)continue;const v=(nx-(c.X(tb-.1)??nx))/.1;if(v<12&&i%5)continue;const a=t-tb;if(a<0||a>4.19)continue;const u=a/4.2,x=nx-14-S.x0+Math.sin(i)*2-a*2.4;if(x<-25||x>S.w+25)continue;const p=O.puffs[k++];p.visible=true;p.position.set(CX+(x-CX)*KT,40+a*10+rnd(i%997)*3,ZT+Math.sin(i*2)*3);p.scale.setScalar((2.6+7*Math.sqrt(u))*(u>.6?1-(u-.6)/.42:1)*1.05)}
 for(let i=0;i<O.nf*3;i++){if(i>=O.nf&&!c.storm){mat.makeScale(0,0,0)}else{const f=9+rnd(i+9)*14,H=S.h+50,w=S.w+60;mat.makeTranslation(((rnd(i*13)*w+5*Math.sin(t*(.4+i%3*.2)+i)-(c.storm?80*t*(.7+rnd(i)*.6):0))%w+w)%w-30,((rnd(i*7)*H-f*(c.storm?3:1)*t)%H+H)%H-12,60-rnd(i*3)*220)}O.flakes.setMatrixAt(i,mat)}O.flakes.instanceMatrix.needsUpdate=true;
 O.ducks.forEach(d=>d.visible=false);k=0;for(const e of c.ducks)for(let i=0;i<e.n&&k<O.ducks.length;i++){const a=t-e.t-rnd(e.seed+i*3)*(e.n>1?2.6:0);if(a<0||a>13)continue;const x=e.x+(e.n>1?rnd(e.seed+i*7)*e.w:0)-S.x0;if(x<-14||x>S.w+14)continue;const y0=e.y??S.H+30,T=Math.sqrt(2*Math.max(1,y0)/240),d=O.ducks[k++];let y=0;if(a<T)y=y0-120*a*a;else if(a-T<.5)y=60*(a-T)*(1-(a-T)/.5)*.5;const z=(e.n>1?.4+rnd(e.seed+i)*.5:.7)*(a>11.5?Math.max(.05,1-(a-11.5)/1.5):1);d.visible=true;d.position.set(x,y-.6,e.n>1?14+rnd(e.seed+i*11)*62:44);d.scale.setScalar(z);d.rotation.y=rnd(e.seed+i*5)*6.28}
 if(O.rk){const u=c.launch,y=A.flightY(u);O.rk.position.set(u!=null&&u>1&&u<3.4?Math.sin(t*60)*.5:0,y,0);const burn=u!=null&&u>1&&(u<9||(u>13.4&&u<20.6));O.flame.visible=burn;if(burn)O.flame.children.forEach((f,i)=>{const h=.8+.9*rnd(i+Math.floor(t*16)*5);f.scale.y=h;f.position.y=12-10*h});O.chute.visible=u!=null&&u>=13&&u<21;O.lad.visible=u==null||u>21.5;O.dust.forEach((q,i)=>{const on=burn&&y<30;q.visible=on;if(on){const a=(t*1.4+i/14)%1,g=i*2.4;q.position.set(Math.cos(g)*(8+a*52),4+rnd(i)*8*a+a*6,Math.sin(g)*(8+a*30));q.scale.setScalar((4+9*a)*(1-a*.5))}});O.beacon.material.emissiveIntensity=Math.floor(t*1.5)%2?4:.3}
 if(O.bulbs)O.bulbs.forEach((b,i)=>b.visible=!!((i+Math.floor(t*2))%4));O.tiles.forEach((k,i)=>{k.material.color.set(A.tile(t,i%10));k.material.emissive.copy(k.material.color)});for(const k of O.big)k.lid.visible=t%4<.18;if(O.cat)O.cat.rotation.z=.7+Math.sin(t*2)*.2;
 if(O.an.length&&(!(O.at>t-.09)||O.at>t)){O.at=t;for(const a of O.an){a.g.clearRect(0,0,a.c.width,a.c.height);a.p.time=t;S.bx=a.b.x;a.d.an(a.p,S,Math.min(S.H,205),c);a.t.needsUpdate=true}}
 R.render(sc,cam);
 // slow graphics chip: first fewer dots, then no shadows
 const now=performance.now();if(O.last){const d=now-O.last;if(d<400){O.ms=O.ms?O.ms*.95+d*.05:d;O.n++}}O.last=now;if(O.n>70&&O.ms>62){O.n=0;O.ms=0;if(O.q>.55){O.q*=.75;size(O)}else if(R.shadowMap.enabled){R.shadowMap.enabled=false;O.sun.castShadow=false;sc.traverse(m=>{if(m.material)m.material.needsUpdate=true})}}}
window.ART3D={make,draw,info:()=>REN&&REN.info.render}})();
