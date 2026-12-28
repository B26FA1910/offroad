/* ================= Painted plant atlas: every needle and twig is a stroke ================= */
const TREEC=document.createElement('canvas');TREEC.width=2048;TREEC.height=1024;const TREE=new T.CanvasTexture(TREEC);TREE.colorSpace=T.SRGBColorSpace;TREE.anisotropy=8;
/* repainted for each season: snow on the boughs, needles and leaves in their colours, flowers in the grass */
function paintPlants(){const c=TREEC.getContext('2d'),w0=isW(),LF=SN().leaf,sp=SET.season==='spring',au=SET.season==='autumn',warm=w0?0:1;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,2048,1024);const r=rng(77),line=(x,y,a,l)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()};
 const need=(x,y,a,l,k)=>{const v=clamp(k,0,1.15)*(.8+r()*.4);c.strokeStyle=`rgb(${18+v*(62-warm*10)|0},${30+v*(66+warm*2)|0},${27+v*(42-warm*10)|0})`;line(x,y,a,l)};
 const snow=(x,y,rx,ry,a,o)=>{if(!w0)return;const b=r();c.fillStyle=`rgba(${184+b*50|0},${194+b*46|0},${212+b*36|0},${o})`;c.beginPath();c.ellipse(x,y,rx,ry,a,0,7);c.fill()};
 const cell=(x,y,w,h,f)=>{c.save();c.beginPath();c.rect(x+2,y+1,w-4,h-2);c.clip();c.translate(x,y);f(w,h);c.restore()};
 /* two spruces: boughs fan around the trunk, back ones first and darker, fingers of needles hanging from each */
 for(const[x0,wd,lv,load]of[[0,.47,44,.75],[384,.385,52,.55]])cell(x0,0,384,1024,(w)=>{const cx=w/2;c.fillStyle='#33291f';c.beginPath();c.moveTo(cx-9,1024);c.lineTo(cx-1,16);c.lineTo(cx+1,16);c.lineTo(cx+9,1024);c.fill();
  for(let q=0;q<lv;q++){const f=q/(lv-1),y0=lerp(948,24,Math.pow(f,.94)),R=(Math.pow(1-f,.82)*w*wd+6)*(.78+r()*.36),n=7+Math.round((1-f)*5),bs=[];
   for(let b=0;b<n;b++){const az=(b+r()*.8)/n*Math.PI*2;bs.push([Math.cos(az),Math.sin(az)])}bs.sort((a,b)=>a[1]-b[1]);
   for(const[ux,dz]of bs){const ex=ux*R*(.8+r()*.35),dr=R*(.16+.16*r())+Math.max(0,dz)*R*.2,lift=R*.10*(.5+r()),y1=y0+(r()-.5)*12+dz*5,m=5+Math.hypot(ex,dr)/5.2|0,sh=.34+.26*dz,sg=Math.sign(ex)||1;
    const pt=t=>[cx+ex*t,y1-lift*Math.sin(Math.min(1,t*1.4)*Math.PI*.8)+dr*Math.pow(t,1.7)];
    c.strokeStyle='#2b221b';c.lineWidth=1.6;c.beginPath();for(let i=0;i<=m;i++)c.lineTo(...pt(i/m));c.stroke();
    for(let i=0;i<=m;i++){const t=i/m,[x,y]=pt(t),fl=(5+15*Math.sin(Math.min(1,t*1.25+.12)*Math.PI*.9))*(1.12-f*.55);c.lineWidth=1.45;
     for(let j=0;j<5;j++){const a=Math.PI/2+(r()-.5)*1.7-sg*(.25+.35*t),l=fl*(.5+r()*.75);need(x+(r()-.5)*5,y+(r()-.3)*3,a,l,sh+t*.42);if(j<2)need(x+(r()-.5)*4+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5,a+(r()-.5)*1.5,l*.5,sh+t*.55)}
     for(let j=0;j<2;j++)need(x,y,sg>0?-.2+r()*.7:Math.PI+.2-r()*.7,6+r()*6,sh+.3+t*.4)}
    if(r()<load+dz*.2)for(let i=1;i<=m;i++){const t=i/m;if(r()<.62){const[x,y]=pt(t),[x2,y2]=pt(Math.max(0,t-.1));snow(x,y-2.5,3+r()*5.5*(1.1-f*.5),1.3+r()*2.3,Math.atan2(y-y2,x-x2),.5+r()*.5)}}}}});
 /* needle boughs seen flat */
 for(const y0 of[0,480])cell(768,y0,256,480,(w,h)=>{c.strokeStyle='#3b2f26';c.lineWidth=5;c.beginPath();c.moveTo(128,h);c.lineTo(128,14);c.stroke();
  for(let q=0;q<60;q++){const f=q/59,y=h-8-f*(h-26),l=(Math.sin(Math.min(1,f*2.4+.25)*1.57)*(1-f*.86)*112+8)*(.7+r()*.4),sd=q%2?1:-1,a=-Math.PI/2+sd*(1.05-f*.35);
   for(let i=0;i<l;i+=2.8){const x=128+Math.cos(a)*i,yy=y+Math.sin(a)*i;c.lineWidth=1.6;for(const e of[1,-1])need(x,yy,a+e*(.7+r()*.45),7+r()*8,.2+i/l*.7)}
   if(r()<.62)for(let i=6;i<l;i+=5)if(r()<.62)snow(128+Math.cos(a)*i,y+Math.sin(a)*i,3+r()*5,2+r()*3,a,.5+r()*.45)}});
 cell(768,960,256,64,()=>{for(let i=0;i<700;i++){c.fillStyle=['#43372e','#2f2721','#5a4b40','#3b322b'][i%4];c.fillRect(r()*256,r()*64,2+r()*4,8+r()*30)}});
 /* larch and birch, bare in winter */
 /* leaf paints whatever grows on the thin twigs */
 let leaf=null;const twig=(x,y,a,l,w,d,k)=>{let X=x,Y=y,A=a;const n=Math.max(3,l/9|0);for(let i=0;i<n;i++){const t=i/n;c.strokeStyle=k(t,d);c.lineWidth=Math.max(1.15,w*(1-t*.75));const q=l/n;c.beginPath();c.moveTo(X,Y);X+=Math.cos(A)*q;Y+=Math.sin(A)*q;c.lineTo(X,Y);c.stroke();if(leaf&&d<2&&t>.08)leaf(X,Y,d);if(r()<.2&&w>1.2){snow(X,Y-w*.6-.4,q*.5,.7+w*.28,A,.6)}A+=(r()-.5)*.28;
   if(d&&t>.12&&r()<.86)twig(X,Y,A+(r()<.5?1:-1)*(.45+r()*.5),l*(1-t)*(.38+r()*.3)+6,w*.55,d-1,k)}};
 const hx=h=>{const v=parseInt(h.slice(1),16);return[v>>16,v>>8&255,v&255]},tuftL=(h,n,l)=>{const q=hx(h);return(x,y,d)=>{for(let i=0;i<n;i++){const v=.55+r()*.62;c.strokeStyle=`rgb(${q[0]*v|0},${q[1]*v|0},${q[2]*v|0})`;c.lineWidth=1.5;line(x+(r()-.5)*5,y+(r()-.5)*5,r()*6.3,l*(.6+r()*.7))}}},dabL=(h,n,l)=>{const q=hx(h);return(x,y,d)=>{for(let i=0;i<n;i++){if(sp&&r()<.35)continue;const v=.50+r()*.68;c.fillStyle=`rgb(${Math.min(255,q[0]*v)|0},${Math.min(255,q[1]*v)|0},${q[2]*v|0})`;c.beginPath();c.ellipse(x+(r()-.5)*20,y+(r()-.4)*20,l*(.6+r()*.6),l*(.38+r()*.3),r()*3,0,7);c.fill()}}};
 leaf=LF?tuftL(LF[0],sp?5:8,sp?5:7.5):null;
 cell(1024,0,384,1024,w=>{const cx=w/2,k=(t,d)=>`rgb(${[126,108,84][2-d]+r()*30|0},${[104,86,66][2-d]+r()*24|0},${[78,64,52][2-d]+r()*18|0})`;for(let i=0;i<200;i++){const y=1024-i*5,q=1-i/205;c.fillStyle=`rgb(${66+r()*26|0},${50+r()*18|0},${40+r()*12|0})`;c.fillRect(cx-9*q,y-6,18*q+1,7)}
  for(let i=0;i<56;i++){const f=i/55,y=lerp(880,30,f),L0=(Math.pow(1-f,.8)*165+12)*(.7+r()*.45),s=i%2?1:-1;twig(cx,y,s>0?-.18-r()*.35+.25*(1-f):Math.PI+.18+r()*.35-.25*(1-f),L0,3.4*(1-f)+1.2,2,k)}});
 leaf=LF?dabL(LF[1],sp?3:6,sp?3.4:4.8):null;
 cell(1408,0,384,1024,w=>{const cx=w/2,k=(t,d)=>d>1?`rgb(${150+r()*50|0},${146+r()*46|0},${142+r()*40|0})`:`rgb(${84+r()*34|0},${54+r()*20|0},${50+r()*16|0})`;
  for(let i=0;i<34;i++){const f=i/33,y=lerp(800,70,f),s=i%2?1:-1;twig(cx+Math.sin(y/170)*9,y,-Math.PI/2+s*(.95-f*.55+r()*.25),(1-f)*250+50,4.6*(1-f)+1.6,2,k)}
  for(let i=0;i<256;i++){const y=1024-i*4,q=1-i/270,x=cx+Math.sin(y/170)*9*Math.min(1,(1024-y)/200);c.fillStyle=`rgb(${198+r()*36|0},${196+r()*34|0},${192+r()*32|0})`;c.fillRect(x-9*q,y-4,18*q,5);if(r()<.22){c.fillStyle='#2c2826';c.fillRect(x-9*q+r()*8*q,y-2,(4+r()*9)*q,2.4)}}});
 /* dry grass and steppe shrub */
 /* a tuft of grass, a tuft with flowers, and a steppe shrub */
 const ga=isW()?[168,134,84]:SN().gA.map((v,i)=>Math.pow(v*.45+SN().gB[i]*.55,.4545)*255*1.05);for(const x0 of[1792,1920])cell(x0,0,128,512,(w,h)=>{const fl=x0>1792&&!w0&&!au;for(let i=0;i<(fl?26:92);i++){const x=w/2+(r()-.5)*(fl?46:96),l=130+Math.pow(r(),1.4)*340,b=(r()-.5)*1.1,v=.62+r()*.62;c.strokeStyle=`rgb(${ga[0]*v|0},${ga[1]*v|0},${ga[2]*v|0})`;c.lineWidth=1.15+r()*1.0;c.beginPath();c.moveTo(x,h);const X=clamp(x+b*40,4,w-4);c.quadraticCurveTo(x+b*8,h-l*.6,X,h-l*(.82+r()*.18));c.stroke();if(!fl&&v>1.12)for(let j=0;j<6;j++)line(clamp(X-b*j*4,8,w-8),h-l*.95+j*9,-1.2+r()*2,6)}
  if(fl)for(let i=0;i<9;i++){const x=w/2+(r()-.5)*88,y=40+r()*230,q=['#f4f1e6','#e9c53a','#9a7bd0','#e58fb0','#f4f1e6','#6f8fe0'][r()*6|0];c.strokeStyle='#5d7a35';c.lineWidth=2.4;c.beginPath();c.moveTo(w/2+(x-w/2)*.3,h);c.quadraticCurveTo(x,h*.6,x,y);c.stroke();c.fillStyle=q;for(let k=0;k<6;k++){const a=k/6*6.283;c.beginPath();c.ellipse(x+Math.cos(a)*9,y+Math.sin(a)*8,8,5.5,a,0,7);c.fill()}c.fillStyle='#d99a1c';c.beginPath();c.arc(x,y,5,0,7);c.fill()}});
 leaf=LF?dabL(au?'#b8742a':sp?'#8c9a4a':'#5d7c3c',sp?2:4,5):null;
 cell(1792,512,256,512,(w,h)=>{const k=(t,d)=>`rgb(${96+d*14+r()*34|0},${78+d*10+r()*26|0},${60+d*6+r()*18|0})`;for(let i=0;i<24;i++){const a=(r()-.5)*1.7;twig(w/2+(r()-.5)*36,h,-Math.PI/2+a,(150+r()*190)*(1-.28*Math.abs(a)),5.5,2,k)}
  /* a ragged crown, not a box */c.globalCompositeOperation='destination-in';c.fillStyle='#000';c.beginPath();for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI,q=.80+.19*r();const x=w/2+Math.cos(a)*w*.49*q,y=h*.98+Math.sin(a)*h*.94*q;i?c.lineTo(x,y):c.moveTo(x,y)}c.lineTo(w*.66,h);c.lineTo(w*.34,h);c.fill();c.globalCompositeOperation='source-over'});TREE.needsUpdate=true}
const uvR={A:[.002,.1855,0,1],B:[.1895,.373,0,1],t1:[.377,.499,.533,.998],t2:[.377,.499,.064,.529],bark:[.385,.49,.004,.055],larch:[.502,.6855,0,1],birch:[.6895,.873,0,1],grass:[.8765,.9355,.502,.999],flower:[.9395,.998,.502,.999],shrub:[.877,.998,0,.498]};
class Leafer{constructor(){this.p=[];this.n=[];this.u=[];this.i=[]}
 v(x,y,z,a,b,c,U0,V0){const l=Math.hypot(a,b,c)||1;this.p.push(x,y,z);this.n.push(a/l,b/l,c/l);this.u.push(U0,V0);return this.p.length/3-1}
 /* crossed full-height pictures */
 planes(R,w,h,n,sink=.03,a0=.3){for(let i=0;i<n;i++){const a=i/n*Math.PI+a0,cx=Math.cos(a),cz=Math.sin(a),q=[];for(const[sx,y]of[[-1,0],[1,0],[1,1],[-1,1]])q.push(this.v(cx*sx*w/2,y*h-h*sink,cz*sx*w/2,cx*sx*.9-cz*.25,.55,cz*sx*.9+cx*.25,sx<0?R[0]:R[1],lerp(R[2],R[3],y)));this.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}}
 trunk(r0,r1,h){const B=uvR.bark;for(let i=0;i<=7;i++){const a=i/7*Math.PI*2,c=Math.cos(a),s=Math.sin(a);this.v(c*r0,-.4,s*r0,c,.1,s,lerp(B[0],B[1],i/7),B[2]);this.v(c*r1,h,s*r1,c,.1,s,lerp(B[0],B[1],i/7),B[3]);if(i){const k=this.p.length/3;this.i.push(k-4,k-3,k-2,k-3,k-1,k-2)}}}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setIndex(this.i);return g}}
function spruce(v,H0,near,sd){const r=rng(sd),m=new Leafer(),wd=H0*.375*(v==='A'?1.05:.98);m.planes(uvR[v],wd,H0,near?3:2);
 if(near){m.trunk(.24,.05,H0*.8);const lv=13;for(let q=0;q<lv;q++){const f=q/(lv-1),y=lerp(H0*.09,H0*.9,f),len=(Math.pow(1-f,.82)*H0*(v==='A'?.205:.165)+.3),k=f>.85?3:5,o=r()*6;
   for(let b=0;b<k;b++){const a=o+b/k*Math.PI*2+(r()-.5)*.5,cx=Math.cos(a),cz=Math.sin(a),l=len*(.85+r()*.35),w=l*.36+.16,ro=(r()<.5?-1:1)*(.35+r()*.75),X=-cz*Math.cos(ro),Y=Math.sin(ro),Z=cx*Math.cos(ro),dr=l*(.28+r()*.2),y0=y+(r()-.5)*.35,T1=uvR[r()<.5?'t1':'t2'],id=[];
    for(let j=0;j<3;j++){const t=j/2;for(const e of[-1,1])id.push(m.v(cx*l*t+X*w*e,y0+l*.1*t-dr*t*t+Y*w*e,cz*l*t+Z*w*e,cx*.8,.65,cz*.8,e<0?T1[0]:T1[1],lerp(T1[2],T1[3],t)))}
    for(let j=0;j<2;j++){const z=id[j*2],y2=id[j*2+1],x2=id[j*2+2],w2=id[j*2+3];m.i.push(z,y2,x2,y2,w2,x2)}}}}
 return m.geo()}
const bare=(R,H0,near)=>{const m=new Leafer();m.planes(R,H0*.375*1.12,H0,near?4:2,.02);if(near)m.trunk(.17,.04,H0*.7);return m.geo()};
const tuft=(R,w,h)=>{const m=new Leafer();m.planes(R,w,h,3,.06);return m.geo()};
const PLANTS=[[spruce('A',12,1,3),spruce('A',12,0,3),12,2.1],[spruce('B',15,1,8),spruce('B',15,0,8),15,2.1],[spruce('A',9.5,1,5),spruce('A',9.5,0,5),9.5,1.8],[bare(uvR.larch,14,1),bare(uvR.larch,14,0),14,1.5],[bare(uvR.birch,10.5,1),bare(uvR.birch,10.5,0),10.5,1.5]];
const GRASS=tuft(uvR.grass,.62,1),SHRUB=tuft(uvR.shrub,1.5,1.3);
const lumpy=(d,a,b,k=1,cr=70)=>{const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=1+a*noise(x*1.3+y*1.7+5*k,z*1.4-y*1.1)+b*noise(x*3.7+y*3,z*3.9+y*k);p.setXYZ(i,x*e,y*e,z*e)}g.setAttribute('normal',new T.Float32BufferAttribute(creased(p.array,cr),3));return g};
/* split stone: a ball cut by a dozen flat breaks, so that it has faces and edges */
const crag=(d,sd,n=13)=>{const r=rng(sd),pl=[];for(let i=0;i<n;i++){const y=r()*2-1,a=r()*6.283,q=Math.sqrt(1-y*y);pl.push([Math.cos(a)*q,y,Math.sin(a)*q,.66+r()*.30])}const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let e=1.02;for(const q of pl){const c=x*q[0]+y*q[1]+z*q[2];if(c>.1)e=Math.min(e,q[3]/c)}e+=.035*noise(x*3.1+sd,z*3.3+y*2.7)+.02*noise(x*7+y*5,z*7+sd);p.setXYZ(i,x*e,y*e,z*e)}g.setAttribute('normal',new T.Float32BufferAttribute(creased(p.array,32),3));return g};
const ROCKG=crag(2,5),CLODG=lumpy(1,.4,.25,3);

/* ================= What stands on the land: grown cell by cell, always the same in the same place ================= */
/* A cell is 64 m; a wood is 4 x 4 cells drawn as one mesh of simple trees. Close to the camera a short list of detailed plants takes over. */
const CS=64,WS=256,cells=new Map(),woods=new Map(),treeM=()=>once('tree',()=>fx(new T.MeshLambertMaterial({map:TREE,alphaTest:.42,side:T.DoubleSide}),'tree'));
const keep=[]; /* round places kept clear of plants: camps, houses */
function cell(cx,cz){const key=cx+','+cz;let c=cells.get(key);if(c)return c;c={t:[],r:[],g:[],l:[],s:[]};cells.set(key,c);const x0=cx*CS,z0=cz*CS;if(Math.max(Math.abs(x0+32),Math.abs(z0+32))>HALF-40)return c;
 const r=rng((cx*73856093)^(cz*19349663)^((MD.seed||SET.seed)*83492791)),free=(x,z,p)=>{for(const k of keep)if((k[0]-x)**2+(k[1]-z)**2<(k[2]+p)**2)return false;return true},spot=()=>[x0+r()*CS,z0+r()*CS],larchy=sm(-.12,.25,noise(x0/330+9,z0/330));
 for(let q=0;q<54;q++){const[x,z]=spot(),f=wm(1,x,z),u=r(),v=r(),w=r(),yaw=r()*6.3,a=r();if(u>f||!free(x,z,1.5))continue;const h=terr(x,z),low=f<.4&&a<.25,kd=v<lerp(.93,.42,larchy)?[0,1,2][w*3|0]:h<62&&w<.45?4:3,k=low?.18+w*.3:(.72+w*.68)*(1-.42*sm(110,205,h));
  c.t.push({x,y:snowY(x,z)-.25,z,k,yaw,t:kd,h:PLANTS[kd][2]*k,tint:a,hy:.88+r()*.35})}
 for(let q=0;q<11;q++){const[x,z]=spot(),e=8,s=Math.hypot(terr(x+e,z)-terr(x-e,z),terr(x,z+e)-terr(x,z-e))/(2*e),u=r(),v=r(),w=r(),yaw=r()*6.3;const td=wm(0,x,z)*32;if(u>.10+s*1.5||td<5.4||wm(2,x,z)>.2||!free(x,z,2))continue;
  const k=.32+Math.pow(v,2.4)*2.1;c.r.push({x,y:snowY(x,z)+k*.22,z,k,yaw,a:1+w*.5,b:.6+r()*.35})}
 /* rock gardens: many stones a wheel can just climb, a few it cannot */
 {const n0=stoneAt(x0+32,z0+32)+stoneAt(x0+12,z0+12)+stoneAt(x0+52,z0+52)+stoneAt(x0+12,z0+52)+stoneAt(x0+52,z0+12);if(n0>.05)for(let q=0;q<340;q++){const[x,z]=spot(),st=stoneAt(x,z),u=r(),v=r(),w=r(),yaw=r()*6.3;if(u>st*1.05||!free(x,z,0))continue;const td=wm(0,x,z)*32,k=td<5?.11+Math.pow(v,1.9)*.33:.18+Math.pow(v,2.6)*.95;c.r.push({x,y:snowY(x,z)+k*.12,z,k,yaw,a:1+w*.5,b:.62+r()*.4})}}
 for(const l of LOGS.get(key)||[])c.l.push(l);
 for(const b of BCELL.get(key)||[]){const y=snowY(b.x,b.z);if(b.log){c.l.push(b);continue}const o={x:b.x,z:b.z,k:b.k,yaw:b.yaw,a:b.a,b:b.b,big:b.big};o.y=b.flat!==undefined?y+b.flat-b.k*b.b*.93:y+b.k*b.b*(b.big?.22:.10);c.r.push(o);if(b.big){o.solid=1;c.s.push({x:b.x,z:b.z,r:b.k*.84*Math.sqrt(b.a),h:b.k*b.b*1.1,y})}}
 const ng=6+46*wb(0,x0+32,z0+32);for(let q=0;q<ng;q++){const[x,z]=spot(),b=wb(0,x,z),td=wm(0,x,z)*32,u=r(),v=r(),yaw=r()*6.3;if(u>.12+b*1.3||td<2.6||wm(2,x,z)>.15||!free(x,z,0))continue;c.g.push({x,y:snowY(x,z)-.08,z,k:.45+v*.75,yaw,s:r()<.4?1:0})}
 return c}
/* simple trees: two crossed pictures; aU picks the picture for each tree */
const WOODG=(()=>{const g=new T.BufferGeometry(),p=[],n=[],u=[],ix=[];for(let i=0;i<2;i++){const a=i/2*Math.PI+.3,cx=Math.cos(a),cz=Math.sin(a);for(const[s,y]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(cx*s/2,y-.03,cz*s/2);const N=[(cx*s*.9-cz*.25)*4.5,.55*12,(cz*s*.9+cx*.25)*4.5],l=Math.hypot(...N);n.push(N[0]/l,N[1]/l,N[2]/l);u.push(s*.5+.5,y)}const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g})();
const WOODW=[4.72,5.51,3.74,5.88,4.41],WOODU=[uvR.A,uvR.B,uvR.A,uvR.larch,uvR.birch];
const woodM=once('wood',()=>fx(new T.MeshLambertMaterial({map:TREE,alphaTest:.42,side:T.DoubleSide}),'tree',{vert:'wood',key:'far',vedit:v=>'attribute vec4 aU;\n'+v.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(mix(aU.x,aU.y,uv.x),mix(aU.z,aU.w,uv.y));')}));
const treeMat4=(o,w,h)=>M4.compose(V.set(o.x,o.y,o.z),QQ.setFromAxisAngle(V3Y,o.yaw),W.set(w,h,w));
const tintOf=t=>{const q=.85+t*.5;return tc.setRGB(q*(.95+((t*37)%1)*.12),q,q*(.94+((t*91)%1)*.1))};
function wood(wx,wz){const key=wx+','+wz,L0=[];for(let b=0;b<4;b++)for(let a=0;a<4;a++)L0.push(...cell(wx*4+a,wz*4+b).t);const o={m:null,s:null,n:L0.length};woods.set(key,o);if(!L0.length)return;
 const g=WOODG.clone(),U0=new Float32Array(L0.length*4),m=new T.InstancedMesh(g,woodM,L0.length);L0.forEach((t,i)=>{t.w=m;t.i=i;m.setMatrixAt(i,t.dead?M4.makeScale(0,0,0):treeMat4(t,WOODW[t.t]*t.k,PLANTS[t.t][2]*t.k*t.hy));m.setColorAt(i,tintOf(t.tint));U0.set(WOODU[t.t],i*4)});
 g.setAttribute('aU',new T.InstancedBufferAttribute(U0,4));m.computeBoundingSphere();m.receiveShadow=true;S.add(m);const s=new T.InstancedMesh(SHQ,TSHM,L0.length);s.instanceMatrix=m.instanceMatrix;s.frustumCulled=false;TMS.add(s);o.m=m;o.s=s;tmDirty=true}
function dropWood(key,o){if(o.m){S.remove(o.m);o.m.geometry.dispose();o.m.dispose();TMS.remove(o.s)}woods.delete(key)}
/* bring woods in as they come into range (n at most), forget those left behind */
function woodStep(n){const x=U.uEye.value.x,z=U.uEye.value.z,r=QL.far+WS*.75,cx=Math.floor(x/WS),cz=Math.floor(z/WS),k=Math.ceil(r/WS),want=[];
 for(let b=-k;b<=k;b++)for(let a=-k;a<=k;a++){const X=cx+a,Z=cz+b,d=Math.hypot((X+.5)*WS-x,(Z+.5)*WS-z);if(d<r&&Math.abs(X+.5)<HALF/WS&&Math.abs(Z+.5)<HALF/WS&&!woods.has(X+','+Z))want.push([d,X,Z])}
 want.sort((a,b)=>a[0]-b[0]);for(const[,X,Z]of want.slice(0,n))wood(X,Z);
 for(const[key,o]of woods){const[X,Z]=key.split(',').map(Number);if(Math.hypot((X+.5)*WS-x,(Z+.5)*WS-z)>r+260)dropWood(key,o)}
 if(cells.size>1400)for(const key of cells.keys()){const[X,Z]=key.split(',').map(Number);if(Math.hypot((X+.5)*CS-x,(Z+.5)*CS-z)>r+700)cells.delete(key)}}
/* detailed plants and stones around the camera */
const near=(geo,mat,n,cast)=>{const m=new T.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;m.castShadow=!!cast;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);return m};
/* grass and shrubs keep their gaps at a distance, where trees fill theirs */
/* the meadow carpet: uGr = tufts per side, spacing, share of flowers */
let GRASSM=null;function meadow(){const on=!isW()&&QL.meadow>0;if(GRASSM)GRASSM.visible=on;if(!on)return;const n=QL.meadow;if(GRASSM?.n!==n){if(!GRASSM){const m=fx(new T.MeshLambertMaterial({map:TREE,alphaTest:.42,side:T.DoubleSide}),'tree',{vert:'grass',key:'gr',
   vedit:v=>v.replace('#include <uv_vertex>',`#include <uv_vertex>\nvMapUv=vec2(mix(${uvR.grass[0]},${uvR.grass[1]},uv.x),mix(${uvR.grass[2]},${uvR.grass[3]},uv.y));`).replace('#include <project_vertex>',`vMapUv.x+=vGu*${(uvR.flower[0]-uvR.grass[0]).toFixed(4)};\n#include <project_vertex>`),
   edit:f=>'varying vec3 vGc;varying float vGu;\n'+f.replace('#include <map_fragment>',`#include <map_fragment>\n{float uy=(vMapUv.y-${uvR.grass[2]})*2.015;diffuseColor.rgb=mix(vGc*(.55+.95*uy)*(.55+2.2*dot(diffuseColor.rgb,vec3(.36,.5,.14))),diffuseColor.rgb,vGu);}`).replace('min(vFogDepth*.011,1.2)','min(vFogDepth*.012,.5)')});GRASSM=new T.Mesh(MEADOW,m);GRASSM.frustumCulled=false;GRASSM.receiveShadow=true;S.add(GRASSM)}
  const a=new Float32Array(n*n*2);for(let i=0;i<n*n;i++){a[i*2]=i%n;a[i*2+1]=i/n|0}MEADOW.setAttribute('aG',new T.InstancedBufferAttribute(a,2));MEADOW.instanceCount=n*n;GRASSM.n=n}U.uGr.value.set(n,.60,SET.season==='autumn'?0:SET.season==='spring'?.022:.03)}
const tuftM=()=>once('tuft',()=>fx(new T.MeshLambertMaterial({map:TREE,alphaTest:.42,side:T.DoubleSide}),'tree',{key:'tf',edit:f=>f.replace('min(vFogDepth*.011,1.2)','min(vFogDepth*.002,.12)')}));
/* bark: long plates with dark cracks between, lichen here and there */
const BARK=()=>cvs(128,256,(c,w,h)=>{const r=rng(5);c.fillStyle='#4b3828';c.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=r()*w,y=r()*h,l=14+r()*46,v=60+r()*62|0;c.fillStyle=`rgb(${v+22},${v*.86+8|0},${v*.66|0})`;c.beginPath();c.moveTo(x,y);c.lineTo(x+3+r()*5,y+4);c.lineTo(x+2+r()*5,y+l);c.lineTo(x-2,y+l-5);c.fill()}for(let i=0;i<170;i++){c.strokeStyle=`rgba(18,11,7,${.5+r()*.4})`;c.lineWidth=1+r()*1.6;c.beginPath();let x=r()*w,y=r()*h;c.moveTo(x,y);for(let k=0;k<5;k++)c.lineTo(x+=(r()-.5)*9,y+=6+r()*11);c.stroke()}for(let i=0;i<34;i++){c.fillStyle=['#7d8562','#5f6a48','#8f9478'][i%3];c.globalAlpha=.5;c.beginPath();c.ellipse(r()*w,r()*h,2+r()*6,1+r()*4,r()*3,0,7);c.fill()}c.globalAlpha=1});
/* a tree that came down: tapering trunk, snapped branches, the torn root plate still full of earth. x is stretched to its length when drawn */
const TRUNKG=()=>{const g=new T.CylinderGeometry(.62,1,2,14,14,true).rotateZ(Math.PI/2),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),e=1+.10*noise(x*6,Math.atan2(y,z)*1.6)+(x<-.8?.32*sm(-.8,-1,x):0);P.setXYZ(i,x,y*e+.10*Math.sin(x*2.2),z*e+.12*Math.sin(x*2.7+1))}g.computeVertexNormals();const L=[g],r=rng(21),add=(a,sx)=>L.push(a);
 for(let i=0;i<15;i++){const x=-.35+i*.085+r()*.04,a=r()*6.283,l=1.0+r()*2.4,q=new T.CylinderGeometry(.05,.17,l,5,1);q.translate(0,l/2+.45,0);q.rotateZ(.35-r()*.8);q.scale(.22,1,1);q.rotateX(a);q.translate(x,0,0);L.push(q)}for(let i=0;i<13;i++){const a=i/13*6.283+r()*.3,l=1.1+r()*1.3,q=new T.CylinderGeometry(.04,.22,l,5,1);q.translate(0,l/2+.5,0);q.rotateZ(-.25+r()*.5);q.scale(.22,1,1);q.rotateX(a);q.translate(-1.0,0,0);L.push(q)}{const q=new T.SphereGeometry(1,10,8);q.scale(.055,1.55,1.55);q.translate(-1.0,0,0);L.push(q)}
 /* one geometry */const p=[],n=[],u=[];for(let q of L){q=q.index?q.toNonIndexed():q;for(const[A,k]of[[p,'position'],[n,'normal'],[u,'uv']])for(const v of q.attributes[k].array)A.push(v)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));return o};
const rockM=()=>once('rock',()=>fx(new T.MeshLambertMaterial({color:'#e9edf3'}),'rock'));
const LOGM=new T.CylinderGeometry(.92,1,1,14,1).rotateZ(Math.PI/2),NLG=near(LOGM,once('log',()=>fx(new T.MeshLambertMaterial({map:BARK()}),'thing')),90,1),NFT=near(TRUNKG(),MC.log,40,1);
/* logs that fell across the trail: [x, z, half length, radius, direction] by cell */
const LOGS=new Map(),BCELL=new Map();function genLogs(){LOGS.clear();BCELL.clear();for(const b of BOULD){if(b.log){b.c=Math.cos(b.yaw);b.s=Math.sin(b.yaw);b.y=0}const k=Math.floor(b.x/CS)+','+Math.floor(b.z/CS);(BCELL.get(k)||BCELL.set(k,[]).get(k)).push(b)}const r=rng(MD.seed||SET.seed+9);for(const o of OBST){if(o.k!=='logs')continue;for(let i=2;i<o.p.length-1;i+=1+(r()*(MD.wall?2:4)|0)){const a=o.p[i-1],b=o.p[i+1]||o.p[i],yaw=Math.atan2(b[0]-a[0],b[1]-a[1])+(r()-.5)*.5,x=o.p[i][0],z=o.p[i][1],R1=.11+r()*(.09+(MD.wall?.13:.09)*o.hard),hl=2.6+r()*2.2,l={x,z,y:0,hl,R:R1,yaw,c:Math.cos(yaw),s:Math.sin(yaw)};const k=Math.floor(x/CS)+','+Math.floor(z/CS);(LOGS.get(k)||LOGS.set(k,[]).get(k)).push(l)}}}
const NT5=PLANTS.map(p=>near(p[0],treeM(),420,1)),NR3=[near(ROCKG,rockM(),800,1),near(crag(2,17,11),rockM(),800,1),near(crag(2,29,16),rockM(),800,1)],NRB=[near(crag(3,41,15),rockM(),90,1),near(crag(3,53,12),rockM(),90,1)],NGR=near(GRASS,tuftM(),900),NSH=near(SHRUB,tuftM(),500);
let nearX=1e9,nearZ=1e9;const upN=m=>{m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
function nearStep(force){const x=U.uEye.value.x,z=U.uEye.value.z;if(!force&&Math.hypot(x-nearX,z-nearZ)<7)return;nearX=x;nearZ=z;const NR=QL.near;U.uNC.value.set(x,z,NR);for(const m of NT5)m.count=0;NGR.count=NSH.count=NLG.count=NFT.count=0;for(const m of[...NR3,...NRB])m.count=0;
 const R0=230,g0=QL.fx?95:60,a0=Math.floor((x-R0)/CS),a1=Math.floor((x+R0)/CS),b0=Math.floor((z-R0)/CS),b1=Math.floor((z+R0)/CS);
 for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const dx=Math.max(a*CS-x,0,x-(a+1)*CS),dz=Math.max(b*CS-z,0,z-(b+1)*CS),d0=Math.hypot(dx,dz);if(d0>R0)continue;const c=cell(a,b);
  if(d0<NR)for(const t of c.t){if(t.dead||Math.hypot(t.x-x,t.z-z)>=NR)continue;const m=NT5[t.t];if(m.count>=420)continue;m.setMatrixAt(m.count,treeMat4(t,t.k,t.k*t.hy));m.setColorAt(m.count++,tintOf(t.tint))}
  for(const r of c.r){const d=Math.hypot(r.x-x,r.z-z);if(d>46+r.k*130)continue;const h9=Math.abs(r.yaw*977|0),m=r.k>.72&&d<90&&NRB[h9&1].count<90?NRB[h9&1]:NR3[h9%3];if(m.count>=m.instanceMatrix.count)continue;m.setMatrixAt(m.count++,M4.compose(V.set(r.x,r.y,r.z),QQ.setFromAxisAngle(V3Y,r.yaw),W.set(r.k*r.a,r.k*r.b,r.k)))}
  if(d0<130)for(const l of c.l){const m=l.log?NFT:NLG;if(m.count>=m.instanceMatrix.count)continue;l.y=snowY(l.x,l.z)+l.R*.55;m.setMatrixAt(m.count++,M4.compose(V.set(l.x,l.y,l.z),QQ.setFromAxisAngle(V3Y,l.yaw),l.log?W.set(l.hl,l.R,l.R):W.set(l.hl*2,l.R,l.R)))}
  if(d0<g0)for(const g of c.g){const m=g.s?NSH:NGR;if(Math.hypot(g.x-x,g.z-z)>g0||m.count>=(g.s?500:900)||(g.yaw*7%1)>QL.grass)continue;m.setMatrixAt(m.count,treeMat4(g,g.k,g.k));m.setColorAt(m.count++,tintOf(g.k-.4))}}
 for(const m of[...NT5,...NR3,...NRB,NGR,NSH,NLG,NFT])upN(m)}
function clearScatter(){for(const[k,o]of[...woods])dropWood(k,o);cells.clear();nearX=1e9}
/* the surface a wheel feels: snow, or the top of a stone lying in it */
function ground(x,z){let y=snowY(x,z);const a=Math.floor((x-3.2)/CS),b=Math.floor((x+3.2)/CS),c=Math.floor((z-3.2)/CS),d=Math.floor((z+3.2)/CS);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)for(const r of cell(i,j).r){if(r.solid)continue;const dx=x-r.x,dz=z-r.z,R1=r.k*r.a*.96;if(dx>R1||dx<-R1||dz>R1||dz<-R1)continue;const cs=Math.cos(r.yaw),sn=Math.sin(r.yaw),u=(dx*cs-dz*sn)/R1,v=(dx*sn+dz*cs)/(r.k*.96),q=1-u*u-v*v;if(q>0)y=Math.max(y,r.y+r.k*r.b*.93*Math.sqrt(q))}
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)for(const l of cell(i,j).l){const dx=x-l.x,dz=z-l.z,u=dx*l.c-dz*l.s,v=dx*l.s+dz*l.c;if(Math.abs(u)<l.hl&&Math.abs(v)<l.R)y=Math.max(y,snowY(l.x,l.z)+l.R*.55+Math.sqrt(l.R*l.R-v*v))}return y}
