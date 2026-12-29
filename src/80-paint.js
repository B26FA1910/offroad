/* ================= What a vehicle can wear, and the surfaces it is made of ================= */
/* the garage lists. Everything bolted on can be seen on the car and felt on the trail */
const RIMS=['wagon','steel','lock','six','mesh','turbo','multi'],TYRES={at:{r:0,w:0},mt:{r:.020,w:.018},claw:{r:.040,w:.026},ice:{r:0,w:-.005},big:{r:.080,w:.045}};
const PAINTS=['#1d4a37','#c94a12','#a5161b','#1b4fa8','#d9dcdc','#e0a312','#23292f','#5a3391','#66703f','#b79f74','#7d8790','#101316','#1597a5','#6d2a1c','#3e5c74','#8b8f5a'],RIMC=['#b9a577','#c9ced3','#15181c','#8a6a34','#e8ebea','#9c1b1b','#5a5f66','#6b7a3a'];
/* bolt-on parts by place: which styles there are and what they cost */
/* what only changes the looks costs next to nothing; what helps the car has a price */
const PARTS={fb:[0,9e4,12e4,8e4,1e5],rb:[0,7e4,8e4,9e4],rf:[0,8e3,12e3,18e3,15e4],lt:[0,8e4,9e4,4e4,14e4],hd:[0,5e4,8e3,4e3],fl:[0,6e3,9e3],sd:[0,12e4,9e4],gl:[0,3e3,3e3,4e3,4e3]},PK=Object.keys(PARTS);
const NEWC=(id='huleg')=>({id,col:PAINTS[0],col2:PAINTS[4],wrap:'none',stk:1,rim:'steel',rimc:RIMC[2],tyre:'mt',kc:'#14171a',lc:'#fff1cf',fb:0,rb:0,rf:0,lt:0,hd:0,fl:0,sd:0,gl:1,up:{}});
const H3=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3d(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* flags: 0 rubber, plastic, painted steel  1 paint  2 second colour or rim  3 black glass  4 tail lamp  5 lamp  6 bright metal  7 amber  8 powder-coated kit
   vA: how much open sky the spot sees, how sharp the edge is. uGe [axle height, front axle, rear axle, arch radius], uFl [squareness, start of the flare, black or painted], uDn dents [place, depth] */
KIND.car={decl:'uniform float uNight,uS,uBrk,uHd,uCoz,uWr,uLo;uniform vec3 uPnt,uStr,uDirt,uFl,uKit;uniform vec4 uGe;uniform vec2 uSag;uniform sampler2D uDt,uLv;varying vec3 vO,vN;varying float vP,vDn;varying vec2 vA;\n'+H3,
 color:`shade(cameraPosition+vFogD,.8);float is1=step(.5,vP)*step(vP,1.5),is2=step(1.5,vP)*step(vP,2.5),is3=step(2.5,vP)*step(vP,3.5),is4=step(3.5,vP)*step(vP,4.5),is5=step(4.5,vP)*step(vP,5.5),is6=step(5.5,vP)*step(vP,6.5),is7=step(6.5,vP)*step(vP,7.5),is8=step(7.5,vP),gapN=0.,rust=0.;vec3 aN=abs(vN);
 float g1=n3d(vO*vec3(41.,41.,33.)),g2=n3d(vO*vec3(97.,103.,88.)),g3=n3d(vO*5.3+3.);
 diffuseColor.rgb*=mix(vec3(1.),uPnt,is1)*mix(vec3(1.),uStr,is2)*mix(vec3(1.),uKit,is8);is1+=is2;float isP=is1;
 #ifndef WHEEL
 if(is1>.5){vec2 px=vec2(1./2048.,1./1536.),q,l;float top=0.;
  if(aN.x>.60){q=vec2((vO.z+2.8)*365.,(2.25-vO.y)*365.);l=vec2((vO.z+2.8)*360.,(1.95-vO.y)*360.+(vO.x>0.?576.:0.));}
  else if(vN.y>.55){top=1.;l=vec2((vO.z+2.8)*360.,(vO.x+1.)*360.+1152.);q=vO.z<uCoz?vec2(1464.+abs(vO.x)*365.,804.+(vO.z+2.8)*365.):vec2((vO.z+2.8)*365.,(2.25-vO.y)*365.);}
  else if(vN.z<-.30){q=vec2((vO.x+1.)*365.,1534.-vO.y*365.);l=vec2(-9.);}else if(vN.z>.30){q=vec2((vO.x+3.)*365.,1534.-vO.y*365.);l=vec2((vO.x+1.)*360.,(1.26-vO.y)*360.+1874.);if(l.y<1874.)l=vec2(-9.);}else{q=vec2((vO.z+2.8)*365.,(2.25-vO.y)*365.);l=vec2(-9.);}
  float ld=log2(max(length(dFdx(vO)),length(dFdy(vO)))*365.+.001)-.3;vec3 d=textureLod(uDt,q*px,ld).rgb;gapN=(textureLod(uDt,(q+vec2(0.,1.6))*px,ld).r-textureLod(uDt,(q-vec2(0.,1.6))*px,ld).r)*(1.-smoothstep(.5,2.5,ld));
  diffuseColor.rgb=mix(diffuseColor.rgb,uStr,smoothstep(.35,.65,d.g));
  /* paint seen up close: a little deeper where it curves away, flakes in the clear coat */
  diffuseColor.rgb*=.93+.14*g2;
  if(l.x>=0.&&uLo>0.){vec4 L=textureLod(uLv,l/2048.,ld+uLo-1.);diffuseColor.rgb=mix(diffuseColor.rgb,pow(L.rgb/max(L.a,.004),vec3(2.2)),L.a*(1.-d.b)*(1.-.85*smoothstep(.70,.76,g1*.55+g2*.45+uWr*.10)));}
  /* chipped edges, branch scratches along the flanks */
  float ch=smoothstep(.60,.68,g1*.45+g2*.30+vA.y*.42*uWr)*uWr,sc=smoothstep(.80,.86,n3d(vec3(vO.x*3.,vO.y*210.,vO.z*2.2+g3)))*smoothstep(.45,.75,g3)*step(.6,aN.x)*uWr;
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.20,.19,.18),vec3(.16,.065,.028),step(.52,g3)),ch*.9);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.04,sc*.55);
  diffuseColor.rgb*=1.-.93*smoothstep(.12,.70,d.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.028,.031)*(.8+.5*g2),d.b);is1*=(1.-d.b*.85)*(1.-.8*d.r)*(1.-ch*.8);
  /* wheel arches: insides and belly black, flares plastic or painted */
  vec2 a=abs(vO.yz-uGe.xy),c=abs(vO.yz-uGe.xz);float w=min(pow(pow(a.x*.99,uFl.x)+pow(a.y,uFl.x),1./uFl.x),pow(pow(c.x*.99,uFl.x)+pow(c.y,uFl.x),1./uFl.x)),x=abs(vO.x),in1=max(1.-smoothstep(uGe.w+.006,uGe.w+.012,w),smoothstep(-.62,-.72,vN.y)),fl=smoothstep(uFl.y,uFl.y+.004,x)*(1.-smoothstep(uGe.w+.108,uGe.w+.114,w))*uFl.z;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.032,.035)*(.75+.5*g2),fl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.010,.0105,.012),in1);is1*=1.-max(in1,fl*.85);}
 if(vDn>.02){float k=n3d(vO*vec3(9.,26.,9.))*.6+n3d(vO*60.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.16,.15,.15),vec3(.045,.03,.022),n3d(vO*30.)),smoothstep(.62,.72,k+vDn*.45)*step(.01,is1));diffuseColor.rgb*=1.-.35*vDn;}
 #endif
 /* bare steel shows through the black coat where rocks and boots have been, and rusts in the corners */
 diffuseColor.rgb*=1.-(is7*.62+is4*.35);
 {float k=max(is8,0.);rust=k*smoothstep(.62,.76,g1*.5+g3*.35+(1.-vA.x)*.22)*uWr;float sf=k*smoothstep(.70,.80,g2*.45+g1*.50+vA.x*.06)*uWr;diffuseColor.rgb*=1.+k*(g2-.5)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.23,.235),sf*.75);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.19,.075,.030),vec3(.09,.034,.018),g2),rust*.8);is8=k*(1.-rust);}
 gAO*=mix(.30,1.,vA.x);diffuseColor.rgb*=mix(.52,1.,vA.x);
 float frost=0.,cake=0.;{
 #ifdef WHEEL
 float rr=length(vO.yz),R1=uSag.x,tr=smoothstep(R1-.10,R1-.07,rr);float n=g1*.35+n3d(vO*vec3(16.,13.,13.))*.65,gv=tr*smoothstep(R1-.003,R1-.017,rr);
 rust=is2*smoothstep(.55,.75,g1*.45+g3*.4+uWr*.12)*uWr;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.20,.085,.036),vec3(.10,.040,.020),g2),rust*.55);
 float a=.30+uS*.9;cake=mix(smoothstep(1.12,1.40,n+a*.72),smoothstep(.72-a*.42,1.02-a*.35,n+gv*.55),tr);cake=max(cake,smoothstep(.56,.70,n)*a*.40*(1.-tr));frost=max(cake,clamp(a*.52+(n-.5)*.7,0.,.62)*(1.-tr*(1.-gv)*.6));
 #else
 if(uSno<.5){float lo=smoothstep(uGe.x*2.75,uGe.x*.85,vO.y),f1=length(vec2((vO.y-uGe.x)*.95,(vO.z-uGe.y-.30)*.78)),f2=length(vec2((vO.y-uGe.x)*.95,(vO.z-uGe.z-.16)*.78)),sp=max(smoothstep(1.02,.42,f1),smoothstep(1.10,.42,f2)),bk=max(vN.z,0.)*smoothstep(2.3,.8,vO.y),n=n3d(vO*6.+1.7)*.46+n3d(vO*17.)*.30+g1*.24,am=uS*(.22+.95*lo+.62*sp+.60*bk+.20*max(vN.y,0.));
  float fi=n3d(vO*vec3(150.,150.,120.)),me=n3d(vO*vec3(62.,70.,52.));
  cake=smoothstep(.985,1.14,n+am*.70);float dots=max(smoothstep(.865-.22*min(am,1.),.905-.22*min(am,1.),fi),smoothstep(.90-.24*min(am,1.),.935-.24*min(am,1.),me))*smoothstep(.04,.22,am);
  float str=smoothstep(.55,.8,n3d(vec3(vO.x*30.,vO.y*2.2,vO.z*30.)))*lo*am;frost=max(max(cake,dots*.86),clamp(am*.50+(n-.5)*.5*am+str*.22+max(vN.y,0.)*uS*.16,0.,.72));frost*=1.-(is4+is5+is7+is3)*.55;}
 else{float k=n3d(vO*5.)*.5+n3d(vO*13.)*.32+n3d(vO*34.)*.18+max(vN.y,0.)*.10+smoothstep(1.35,.70,vO.y)*(.34+.2*max(vN.z,0.))-is3*.10-(is4+is5+is7)*.18,t=1.02-uS*.42;frost=smoothstep(t-.06,t+.05,k)*.96;}
 #endif
 vec3 dc=mix(uDirt*mix(1.25,1.55,g2),uDirt*mix(.62,.95,g1),cake);diffuseColor.rgb=mix(diffuseColor.rgb,dc,frost);}
 specularStrengthK=(is1*.75+is3*.05+is6*.8+is8*.16+.05*(1.-is1)*(1.-is3)*(1.-is6))*(1.-frost)*mix(.25,1.,vA.x)*(1.-.88*uNight);`,
 normal:'{float a=g2-.5;normal=normalize(normal+frost*.32*vec3(a,g1-.5,a*.5)+cake*.42*vec3(n3d(vO*31.)-.5,n3d(vO*31.+9.)-.5,g1-.5)+(is8*.10+rust*.25)*vec3(a,g1-.5,.5-g2)+isP*.030*vec3(g3-.5,n3d(vO*3.1)-.5,n3d(vO*2.7+5.)-.5)+vDn*1.1*vec3(n3d(vO*8.)-.5,n3d(vO*8.+5.)-.5,n3d(vO*8.+11.)-.5)+vec3(0.,gapN*.9,0.));if(is5>.5){vec2 c=vO.xy*52.;normal=normalize(normal+.55*vec3(fract(c.x)-.5,fract(c.y)-.5,0.));}if(is4>.5)normal=normalize(normal+.5*vec3(sin(vO.x*420.),sin(vO.y*420.),0.));}',
 out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);vec3 wp=cameraPosition+vFogD;float fr=pow(1.-max(dot(V,normal),0.),4.);
 float tl=.07+.15*texture2D(uN,vec2(atan(Rw.z,Rw.x)*.55+dot(wp.xz,vec2(.006,.004)),.3)).b;vec3 en=envL(vec3(Rw.x,max(Rw.y,.02),Rw.z)),gd=mix(uS1*uS1*.10,uS1*uS1*.42+gLit*.03,uSno);gd=mix(gd,uDirt*(gLit*.30+uS1*uS1*.55),is6*(1.-uSno)*.8);en=mix(uS1*uS1*.10*vec3(.8,1.,.9),en,smoothstep(tl-.03,tl+.03,Rw.y));en=mix(gd,en,smoothstep(-.05,.02,Rw.y));
 float ff=1.-frost,rf=(is1*(.045+.52*fr)+is3*(.06+.72*fr)+(is4+is7)*(.05+.4*fr)+is6*(.42+.4*fr)+is8*(.012+.16*fr)+(1.-min(1.,is1+is3+is4+is5+is6+is7+is8))*.10*fr)*ff*mix(.15,1.,vA.x);en=mix(en,en*diffuseColor.rgb*1.5,is6);outgoingLight=mix(outgoingLight,en*mix(.35,1.,gAO),rf);
 float ok=1.-smoothstep(.25,.5,vDn);
 /* a lamp is a reflector behind glass: it mirrors the world until it is lit */
 if(is5>.5){outgoingLight=mix(mix(en*.75+uS1*.05+gLit*.05,diffuseColor.rgb*.3,.22)*(.35+.65*diffuseColor.rgb),outgoingLight,frost)+diffuseColor.rgb*ok*uHd*2.9*(1.-frost*.6);}
 outgoingLight+=diffuseColor.rgb*ok*(is4*(.13+uBrk*3.4)+is7*(.05+uHd*.75))*(1.-frost*.6);}`};
const carMat=(u,wheelOnly)=>fx(new T.MeshPhongMaterial({vertexColors:true,specular:'#ffffff',shininess:90}),'car',{u,sharp:1,key:wheelOnly?'w3':'b3',vedit:v=>'attribute float aP;attribute vec2 aO;varying float vP,vDn;varying vec2 vA;varying vec3 vO,vN;'+(wheelOnly?'uniform vec2 uSag;':'uniform vec4 uDn[6];')+'\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vN=normal;vP=aP;vA=aO;vDn=0.;'+(wheelOnly?'':'for(int i=0;i<6;i++){float w=uDn[i].w;if(w>0.){float q=smoothstep(.62,.06,distance(position,uDn[i].xyz))*w;if(q>0.){vec3 c=normalize(vec3(position.x,(position.y-1.05)*.8,position.z*.42));transformed-=c*q*(.115+.055*sin(position.x*13.+position.y*17.)+.04*sin(position.z*23.+position.y*9.));vDn=max(vDn,q);}}}'))
  /* a tyre low on air flattens where it stands and bulges at the sides */
  .replace('#include <project_vertex>',wheelOnly?'{mat3 R3=mat3(instanceMatrix);vec3 w=R3*transformed;float k=smoothstep(uSag.x*.42,uSag.x,-w.y);float lim=-(uSag.x-uSag.y);if(w.y<lim){float o=lim-w.y;w.y=lim;}w.x*=1.+k*uSag.y*3.2;transformed=transpose(R3)*w;}\n#include <project_vertex>':'#include <project_vertex>'),
 edit:f=>(wheelOnly?'#define WHEEL\n':'')+f.replace('void main() {','float specularStrengthK=1.;\nvoid main() {').replace('#include <specularmap_fragment>','float specularStrength=specularStrengthK;')});
/* glass: tinted, dark at its edges, the sky in it, dust everywhere the wipers do not reach. uTi [colour, how dark], uWi the two wipers [x, radius] and the foot of the screen */
KIND.glass={decl:'uniform float uS;uniform vec3 uDirt;uniform vec4 uTi,uWi;varying vec3 vO,vN;varying float vE;\n'+H3,color:'shade(cameraPosition+vFogD,.6);',
 out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);float fr=pow(1.-max(dot(V,normal),0.),4.);vec3 wp=cameraPosition+vFogD;float tl=.07+.15*texture2D(uN,vec2(atan(Rw.z,Rw.x)*.55+dot(wp.xz,vec2(.006,.004)),.3)).b;
 vec3 en=envL(vec3(Rw.x,max(Rw.y,.02),Rw.z));en=mix(uS1*uS1*.10,en,smoothstep(tl-.03,tl+.03,Rw.y));en=min(en,vec3(.55));
 float fw=step(vN.z,-.25),wi=0.;if(fw>.5){float u=length(vec2(1.,vN.z/max(vN.y,.05)));vec2 p=vec2(vO.x,(vO.y-uWi.w)*1.35);float a1=length(p-vec2(uWi.x,0.)),a2=length(p-vec2(uWi.y,0.));wi=max(smoothstep(uWi.z,uWi.z-.012,a1)*smoothstep(.06,.075,a1),smoothstep(uWi.z,uWi.z-.012,a2)*smoothstep(.06,.075,a2));}
 float rf=.06+.72*fr,ti=mix(uTi.w,.97,smoothstep(.50,.80,vE)),n=n3d(vO*9.)*.5+n3d(vO*31.)*.3+n3d(vO*90.)*.2,dt=clamp(uS*(.10+.42*n)+smoothstep(.62,.84,n+uS*.30-.12+smoothstep(.3,.9,vE)*.16)*.45,0.,.80)*(1.-wi*.88);
 vec3 ba=uTi.rgb;float al=1.-(1.-ti)*(1.-rf);vec3 c=(ba*ti*(1.-rf)+en*mix(.4,1.,gAO)*rf)/al;c+=gLit*pow(max(dot(Rv,gDir),0.),300.)*.35;float a2=max(al,dt);outgoingLight=mix(c,uDirt*1.3*(gLit*.25+.18*uS1),dt);diffuseColor.a=a2;}`};
const TINT=[[.010,.014,.014,.34],[.006,.009,.010,.56],[.003,.004,.005,.86],[.10,.050,.010,.58],[.008,.030,.055,.60]];
const glassM=u=>fx(new T.MeshPhongMaterial({color:'#000',transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}),'glass',{u,key:'3',vedit:v=>'attribute float aP;varying vec3 vO,vN;varying float vE;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vN=normal;vE=aP;')});

/* ================= Liveries: designs and sponsors of our own invention, drawn flat and laid on the body ================= */
/* 2048 square at 360 dots a metre: left side, right side, bonnet and roof from above, tail */
const WRAPS=['none','trail','raid','topo','horse','retro','camo','peak','band','two'],SPON=[['БАРТАА 4×4','#f4f1e6','#b5191d'],['ШУУРГА ТОС','#ffd21f','#111417'],['ЧОНО WINCH','#101316','#ff7a1a'],['ХАДАН ДУГУЙ','#d8dde0','#12161a'],['ТАЛ ТҮЛШ','#1f7d3f','#ffffff'],['УУЛЫН ЖИМ','#1c4f96','#ffffff'],['ШАВАР КЛУБ','#6b4526','#ffe9c4'],['ОДОН ГЭРЭЛ','#0f1216','#ffe25a'],['БҮРГЭД РАДИО','#b5191d','#ffffff'],['СОЁО SHOCKS','#f4f1e6','#1c4f96']];
const LVK=360;
function liveryTex(s,cf,own){const c=document.createElement('canvas');c.width=c.height=2048;const g=c.getContext('2d'),{f,t,be,si,co,ws,ro,rb,zf,zr,bed,hw}=s,w=cf.wrap,A=cf.col2,I1='#0f1215',WH='#f3f1ea',F=(z,i=1)=>`${i?'italic ':''}900 ${z}px Inter,"Arial Black",Helvetica,Arial,sans-serif`;g.lineJoin='round';
 const cabR=bed?rb[0]:t,box=(k,sg)=>{g.setTransform(1,0,0,1,0,0);g.save();g.beginPath();g.rect(0,k*576,2048,576);g.clip();g.setTransform(LVK,0,0,-LVK,2.8*LVK,1.95*LVK+k*576);D(sg);g.restore()};
 /* polygons in metres along the car (z back, y up); lettering always reads the right way on either flank */
 const P=(p,k)=>{g.fillStyle=k;g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill()},ln=(p,k,wd)=>{g.strokeStyle=k;g.lineWidth=wd;g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke()};
 const word=(sg,str,z,y,h,k,mw=9,o)=>{g.save();g.translate(z,y);g.scale(sg/100,-1/100);g.font=F(h*100);g.textAlign='center';g.textBaseline='middle';if(o){g.strokeStyle=o;g.lineWidth=h*14;g.strokeText(str,0,0,mw*100)}g.fillStyle=k;g.fillText(str,0,0,mw*100);g.restore()};
 const tag=(sg,i,z,y,wd,h)=>{const q=SPON[i%SPON.length];g.save();g.translate(z,y);g.scale(sg/100,-1/100);g.fillStyle=q[1];g.beginPath();g.roundRect(-wd*50,-h*50,wd*100,h*100,h*12);g.fill();g.strokeStyle='#00000055';g.lineWidth=.35;g.stroke();g.fillStyle=q[2];g.font=F(h*66);g.textAlign='center';g.textBaseline='middle';g.fillText(q[0],0,h*4,wd*90);g.restore()};
 const D0=zf+.62,D1=zr-.62,mid=(D0+D1)/2,yl=si+.17,yh=be-.05;
 /* a horseman's knot band, the way it runs around a felt tent */
 const meander=(a,b,y,h,k)=>{const n=Math.round((b-a)/(h*1.5)),u=(b-a)/n;for(let i=0;i<n;i++){const z=a+i*u;ln([[z,y],[z,y+h],[z+u*.78,y+h],[z+u*.78,y+h*.30],[z+u*.34,y+h*.30],[z+u*.34,y+h*.66]],k,h*.13);ln([[z,y],[z+u,y]],k,h*.13)}};
 const contour=(a,b,y0,y1,k,sd)=>{const n=[[a+.4,y0+.1,1.1],[mid+.2,y1,1.3],[b-.3,y0+.25,1]],fq=(z,y)=>{let v=0;for(const[p,q,r]of n)v+=Math.exp(-((z-p)**2/(r*.55)+(y-q)**2/.10));return v+.10*Math.sin(z*5+sd)+.08*Math.sin(y*13+z*2)};g.fillStyle=k;const e=.011;for(let z=a;z<b;z+=e)for(let y=y0;y<y1;y+=e){const v=fq(z,y)*9,gx=(fq(z+.01,y)*9-v)/.01,gy=(fq(z,y+.01)*9-v)/.01,l=Math.hypot(gx,gy)||1;if(Math.abs(v-Math.round(v))/l<.0062)g.fillRect(z,y,e*1.15,e*1.15)}};
 let D=()=>{};
 if(w==='trail')D=sg=>{P([[f,be-.24],[co+.1,be-.24],[D1-.1,be-.40],[t+.1,be-.24],[t+.1,be-.17],[D1-.1,be-.33],[co+.1,be-.17],[f,be-.17]],A);P([[f,be-.150],[co+.1,be-.150],[D1-.1,be-.310],[t+.1,be-.150],[t+.1,be-.133],[D1-.1,be-.293],[co+.1,be-.133],[f,be-.133]],WH);P([[D0+.02,yl-.02],[D1-.02,yl-.02],[D1+.10,be-.42],[D0-.02,be-.30]],'#0f1215d8');word(sg,'БАРТАА',lerp(D0,D1,.40),lerp(yl,be-.34,.48),.19,'#ffc21f',(D1-D0)*.62);tag(sg,2,lerp(D0,D1,.86),yl+.16,.40,.085);tag(sg,3,lerp(D0,D1,.86),yl+.06,.40,.085)};
 if(w==='raid')D=sg=>{const c1=A,q=(a,b,k)=>P([[a,si],[b,si],[b+.62,be+.1],[a+.62,be+.1]],k);q(D1-.95,D1-.62,I1);q(D1-.60,D1-.30,c1);q(D1-.28,D1-.16,'#ffc21f');q(D1-.14,t+.4,c1);P([[f,si],[f+.9,si],[f+.4,be+.2],[f,be+.2]],c1);word(sg,'ГОВЬ RAID',lerp(D0,D1-.9,.55),be-.30,.17,I1,(D1-D0)*.55,WH);word(sg,'УЛААНБААТАР ▸ ХЭРМЭН ЦАВ',lerp(D0,D1-.9,.55),be-.44,.055,I1,(D1-D0)*.55)};
 if(w==='topo')D=sg=>{contour(f,t,si,be+.02,A,sg);word(sg,'ЗАМГҮЙ ЗАМ',mid,be-.40,.15,A,(D1-D0)*.8,cf.col);word(sg,'47°55′N 106°55′E',mid,be-.53,.050,A)};
 if(w==='horse')D=sg=>{P([[f,si+.09],[t,si+.09],[t,si+.30],[f,si+.30]],A);ln([[f,si+.315],[t,si+.315]],'#ffc21f',.012);meander(f,t,si+.125,.14,cf.col);word(sg,'МОНГОЛ УНАА',mid,be-.26,.15,A,(D1-D0)*.8)};
 if(w==='retro')D=sg=>{['#7a1d14','#c8481a','#eda21f'].forEach((k,i)=>{const y=be-.13-i*.055;P([[f,y],[mid-.2,y],[mid+.35,y-.34],[t,y-.34],[t,y-.385],[mid+.31,y-.385],[mid-.23,y-.045],[f,y-.045]],k)});word(sg,'талын салхи',mid-.55,be-.42,.10,'#c8481a',.8)};
 if(w==='camo')D=sg=>{const r=rng(31),K=[A,'#23271c','#7b6b46'];for(let i=0;i<120;i++){const z=lerp(f,t,r()),y=lerp(si,ro,r()),n=9,R0=.09+r()*.17,a0=r()*7,p=[];for(let q=0;q<n;q++){const a=a0+q/n*6.283,e=R0*(.55+r()*.75);p.push([z+Math.cos(a)*e*1.7,y+Math.sin(a)*e*.75])}g.fillStyle=K[i%3];g.beginPath();for(let q=0;q<=n;q++){const a=p[q%n],b=p[(q+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];q?g.quadraticCurveTo(a[0],a[1],m[0],m[1]):g.moveTo(m[0],m[1])}g.fill()}};
 if(w==='peak')D=sg=>{const r=rng(7),L=(y0,h,k,sd)=>{const q=rng(sd),p=[[f-.1,si-.1]];for(let z=f-.1;z<t+.2;z+=.11+q()*.13)p.push([z,y0+h*q()*(.5+.5*Math.sin((z-f)/(t-f)*3.14))]);p.push([t+.2,si-.1]);P(p,k)};L(si+.30,.34,A+'66',11);L(si+.20,.30,A+'aa',5);L(si+.08,.26,A,3);r();word(sg,'АЛТАЙ',lerp(D0,D1,.30),be-.17,.10,A,.8)};
 if(w==='band')D=sg=>{P([[f-.1,be-.115],[t+.1,be-.085],[t+.1,be-.185],[f-.1,be-.205]],A);P([[f-.1,be-.225],[t+.1,be-.205],[t+.1,be-.220],[f-.1,be-.240]],A)};
 if(w==='two')D=()=>P([[f-.2,0],[t+.2,0],[t+.2,si+.33],[f-.2,si+.30]],A);
 const D1x=D;D=sg=>{D1x(sg);const n=cf.stk;if(!n)return;const u=(z,y,i,wd=.34,h=.072)=>tag(sg,i,z,y,wd,h);
  /* front wing, behind the rear arch, along the gutter */u(zf+.02,be-.075,0,.44,.080);if(bed){u((cabR+zr)/2-.1,be-.09,4,.46,.085)}else u(zr+.05,be-.075,4,.46,.085);if(n>1){u(D0+.20,yh-.10,1,.32,.07);u(D0+.20,yh-.18,6,.32,.07);u(D0+.20,yh-.26,8,.32,.07);u(t-.30,be-.20,5,.36,.07);u(t-.30,be-.28,9,.36,.07);if(!bed&&!s.open)word(sg,'MONGOL TRAIL SERIES',(ws+rb[1])/2+.1,ro-.045,.050,WH)}};
 box(0,1);box(1,-1);
 /* from above: x is along the car, y across it, left flank on top */
 g.setTransform(LVK,0,0,LVK,2.8*LVK,1152+LVK);const bz0=f+.18,bz1=co-.10,U=(str,z,x,h,k,mw)=>{g.save();g.translate(z,x);g.rotate(-Math.PI/2);g.scale(.01,-.01);g.font=F(h*100);g.textAlign='center';g.textBaseline='middle';g.fillStyle=k;g.fillText(str,0,0,mw*100);g.restore()};
 if(cf.hd===3||w==='trail'||w==='raid')P([[bz0,-hw*.52],[bz1,-hw*.66],[bz1,hw*.66],[bz0,hw*.52]],'#111417');if(w==='raid'){P([[bz1-.02,-hw*.66],[bz1+.10,-hw*.66],[bz1+.10,hw*.66],[bz1-.02,hw*.66]],A);U('ГОВЬ',lerp(bz0,bz1,.55),0,.24,A,.95)}if(w==='trail'){U('БАРТАА',lerp(bz0,bz1,.45),0,.17,'#ffc21f',.95);U('4×4',lerp(bz0,bz1,.80),0,.13,WH,.5)}
 if(w==='camo'){const r=rng(5),K=[A,'#23271c','#7b6b46'];for(let i=0;i<90;i++){g.fillStyle=K[i%3];g.beginPath();g.ellipse(lerp(f,t,r()),(r()-.5)*2,.10+r()*.22,.05+r()*.10,r()*3,0,7);g.fill()}}if(w==='topo'){contour(f,co,-.9,.9,A,3)}if(w==='horse'){P([[f,-.20],[t,-.20],[t,.20],[f,.20]],A);meander(f,t,-.07,.14,cf.col)}if(w==='retro')['#7a1d14','#c8481a','#eda21f'].forEach((k,i)=>P([[f,-.30+i*.06],[co,-.30+i*.06],[co,-.25+i*.06],[f,-.25+i*.06]],k));
 /* tail */
 g.setTransform(LVK,0,0,LVK,LVK,1874);if(w!=='none'||cf.stk){const q=(str,x,y,h,k,mw)=>{g.save();g.translate(x,y);g.scale(.01,.01);g.font=F(h*100);g.textAlign='center';g.textBaseline='middle';g.fillStyle=k;g.fillText(str,0,0,mw*100);g.restore()};q('БАРТААТ ЗАМ',0,.30,.075,w==='trail'?'#ffc21f':cf.stk?WH:A,.8)}
 let o=c;if(!own){o=document.createElement('canvas');o.width=o.height=1024;o.getContext('2d').drawImage(c,0,0,1024,1024)}const x=new T.CanvasTexture(o);x.flipY=false;x.anisotropy=8;x.premultiplyAlpha=true;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.lod=own?1:0;return x}
