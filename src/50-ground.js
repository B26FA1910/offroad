/* ================= World building ================= */
const M4=new T.Matrix4(),QQ=new T.Quaternion(),V=new T.Vector3(),W=new T.Vector3(),EU=new T.Euler(),tc=new T.Color();
function cvs(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
/* small mesh writer: flat faces with a colour each */
const col=new T.Color();
class Mesher{
 constructor(){this.p=[];this.c=[]}
 tri(a,b,c,k){this.p.push(...a,...b,...c);col.set(k);for(let i=0;i<3;i++)this.c.push(col.r,col.g,col.b)}
 quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
 /* frustum between two rectangles: [half width, front z, rear z] */
 fr(y0,y1,[x0,f0,r0],[x1,f1,r1],k,ox=0){
  const A=[ox-x0,y0,r0],B=[ox+x0,y0,r0],C=[ox+x0,y0,f0],D=[ox-x0,y0,f0],E=[ox-x1,y1,r1],F=[ox+x1,y1,r1],G=[ox+x1,y1,f1],H=[ox-x1,y1,f1];
  this.quad(A,B,F,E,k);this.quad(B,C,G,F,k);this.quad(C,D,H,G,k);this.quad(D,A,E,H,k);this.quad(E,F,G,H,k);this.quad(D,C,B,A,k)}
 box(x,y,z,w,h,l,k){this.fr(y-h/2,y+h/2,[w/2,z-l/2,z+l/2],[w/2,z-l/2,z+l/2],k,x)}
 geo(g,k){g=g.index?g.toNonIndexed():g;const p=g.attributes.position.array;for(let i=0;i<p.length;i++)this.p.push(p[i]);col.set(k);for(let i=0;i<p.length/3;i++)this.c.push(col.r,col.g,col.b)}
 build(crease=35){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('normal',new T.Float32BufferAttribute(creased(this.p,crease),3));return g}
}
/* smooth across shallow angles, sharp across real edges */
function creased(p,deg){const n=p.length/9,fn=new Float32Array(n*3),out=new Float32Array(p.length),cs=Math.cos(deg*Math.PI/180),map=new Map();
 for(let i=0;i<n;i++){const o=i*9,ax=p[o+3]-p[o],ay=p[o+4]-p[o+1],az=p[o+5]-p[o+2],bx=p[o+6]-p[o],by=p[o+7]-p[o+1],bz=p[o+8]-p[o+2];fn[i*3]=ay*bz-az*by;fn[i*3+1]=az*bx-ax*bz;fn[i*3+2]=ax*by-ay*bx}
 for(let v=0;v<n*3;v++){const o=v*3,k=Math.round(p[o]*2000)+'_'+Math.round(p[o+1]*2000)+'_'+Math.round(p[o+2]*2000);let a=map.get(k);if(!a)map.set(k,a=[]);a.push(v/3|0)}
 for(let v=0;v<n*3;v++){const o=v*3,f=(v/3|0)*3,k=Math.round(p[o]*2000)+'_'+Math.round(p[o+1]*2000)+'_'+Math.round(p[o+2]*2000),l=Math.hypot(fn[f],fn[f+1],fn[f+2])||1;let x=0,y=0,z=0;
  for(const t of map.get(k)){const q=t*3,m=Math.hypot(fn[q],fn[q+1],fn[q+2])||1;if((fn[q]*fn[f]+fn[q+1]*fn[f+1]+fn[q+2]*fn[f+2])/(l*m)>=cs){x+=fn[q];y+=fn[q+1];z+=fn[q+2]}}
  const m=Math.hypot(x,y,z)||1;out[o]=x/m;out[o+1]=y/m;out[o+2]=z/m}
 return out}

/* ================= The ground on the graphics chip: textures of the land, tiles that get finer toward the camera ================= */
const dtex=(a,w,f,t,o={})=>{const x=new T.DataTexture(a,w,w,f,t);x.magFilter=x.minFilter=T.LinearFilter;Object.assign(x,o);x.needsUpdate=true;return x};
let HD=null,GEN=0;const LOH=[],LON=SPAN/64; /* lowest and highest ground, and whether there is water, under every 64 m tile, then every 128, 256 ... */
function genTextures(){HD=HD||new Float32Array(NC*2);for(let k=0;k<NC;k++){HD[k*2]=H[k];HD[k*2+1]=AM[k]}
 const half=T.DataUtils.toHalfFloat,near={magFilter:T.NearestFilter,minFilter:T.NearestFilter};
 let a=new Float32Array(NC*2);for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const k=j*GN+i;a[k*2]=(H[j*GN+Math.min(GN-1,i+1)]-H[j*GN+Math.max(0,i-1)])/(2*CELL);a[k*2+1]=(H[Math.min(GN-1,j+1)*GN+i]-H[Math.max(0,j-1)*GN+i])/(2*CELL)}
 const mips=[];for(let n=GN;;){const h=new Uint16Array(n*n*2);for(let k=0;k<h.length;k++)h[k]=half(a[k]);mips.push({data:h,width:n,height:n});if(n===1)break;const m=n>>1,b=new Float32Array(m*m*2);for(let j=0;j<m;j++)for(let i=0;i<m;i++)for(let c=0;c<2;c++){const k=(j*2*n+i*2)*2+c;b[(j*m+i)*2+c]=(a[k]+a[k+2]+a[k+n*2]+a[k+n*2+2])/4}a=b;n=m}
 for(const k of['uHT','uNM','uWM','uWQ','uWL'])U[k].value?.dispose();
 U.uHT.value=dtex(HD,GN,T.RGFormat,T.FloatType,near);U.uDT.value=U.uDT.value||dtex(NTH,256,T.RedFormat,T.FloatType,near);U.uWL.value=dtex(WL,HN,T.RedFormat,T.FloatType,near);
 U.uNM.value=dtex(mips[0].data,GN,T.RGFormat,T.HalfFloatType,{mipmaps:mips,minFilter:T.LinearMipmapLinearFilter,anisotropy:4});const mm={generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4};U.uWM.value=dtex(WMA,GN,T.RGBAFormat,T.UnsignedByteType,mm);U.uWQ.value=dtex(WMB,HN,T.RGBAFormat,T.UnsignedByteType,mm);
 LOH.length=0;const cw=64/CELL;let q=new Float32Array(LON*LON*3);for(let z=0;z<LON;z++)for(let x=0;x<LON;x++){let lo=1e9,hi=-1e9,w=0;for(let b=Math.floor(z*cw)-1;b<=Math.ceil((z+1)*cw)+1;b++)for(let c=Math.floor(x*cw)-1;c<=Math.ceil((x+1)*cw)+1;c++){const k=clamp(b,0,GN-1)*GN+clamp(c,0,GN-1),h=H[k];if(h<lo)lo=h;if(h>hi)hi=h;if(IC[k]>.35)w=1}const o=(z*LON+x)*3;q[o]=lo-1.4;q[o+1]=hi+2;q[o+2]=w}
 LOH.push(q);for(let n=LON/2;n>=8;n>>=1){const p=new Float32Array(n*n*3),w=n*6;for(let z=0;z<n;z++)for(let x=0;x<n;x++){const k=(z*2*n*2+x*2)*3,o=(z*n+x)*3;p[o]=Math.min(q[k],q[k+3],q[k+w],q[k+w+3]);p[o+1]=Math.max(q[k+1],q[k+4],q[k+w+1],q[k+w+4]);p[o+2]=Math.max(q[k+2],q[k+5],q[k+w+2],q[k+w+5])}LOH.push(p);q=p}}
const TMAX=900,TILE=(()=>{const n=16,p=[],nn=[],ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){p.push(i/n,0,j/n);nn.push(0,1,0);if(i<n&&j<n){const o=j*(n+1)+i,w=n+1;(i+j)%2?ix.push(o,o+w,o+1,o+1,o+w,o+w+1):ix.push(o,o+w,o+w+1,o,o+w+1,o+1)}}
 const g=new T.InstancedBufferGeometry(),a=new T.InstancedBufferAttribute(new Float32Array(TMAX*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('aN',a);g.setIndex(ix);g.instanceCount=0;
 const m=new T.Mesh(g,fx(new T.MeshLambertMaterial({color:'#eef1f6'}),'land'));m.frustumCulled=false;m.receiveShadow=true;S.add(m);return m})();
/* ---- rivers and lakes: the same tiles once more, lifted to the level of the water ---- */
const WATER=(()=>{const g=new T.InstancedBufferGeometry(),b=TILE.geometry,a=new T.InstancedBufferAttribute(new Float32Array(TMAX*4),4);a.setUsage(T.DynamicDrawUsage);for(const k of['position','normal'])g.setAttribute(k,b.attributes[k]);g.setAttribute('aN',a);g.setIndex(b.index);g.instanceCount=0;
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,fogColor:{value:new T.Color()},fogDensity:{value:0}},fog:true,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  vertexShader:`${GL}uniform vec3 uEye;uniform highp sampler2D uWL;uniform float uWLv;${GEO}attribute vec4 aN;varying vec3 vP;varying float vD;varying vec2 vF;\n#include <fog_pars_vertex>
  float lev(vec2 p){vec2 u=(p+${HALF.toFixed(1)})/${HC},i=floor(u+.5),f=u-i;vec3 a=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),b=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));ivec2 c=ivec2(i);float s=0.;for(int y=0;y<3;y++)for(int x=0;x<3;x++)s+=texelFetch(uWL,clamp(c+ivec2(x-1,y-1),ivec2(0),ivec2(${HN-1})),0).r*a[x]*b[y];return s;}
  void main(){vec2 g=position.xz,wp=aN.xy+g*aN.z;float dE=distance(wp,uEye.xz),k=clamp((dE/aN.w-.76)/.22,0.,1.);wp-=fract(g*8.)*2.*aN.z/16.*k;float y=lev(wp),h=land2(wp).x;vF=dE<240.?vec2(lev(wp-vec2(4.,0.))-lev(wp+vec2(4.,0.)),lev(wp-vec2(0.,4.))-lev(wp+vec2(0.,4.)))/8.:vec2(0.);
   vD=y+uWLv-h;y+=uWLv+dE*.0012;vP=vec3(wp.x,y,wp.y);vec4 mvPosition=viewMatrix*vec4(vP,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader:`#include <common>\n#include <fog_pars_fragment>\n${GL}${LITE}uniform vec3 uWaC,uSun,uHem;uniform float uRain;varying vec3 vP;varying float vD;varying vec2 vF;
  void main(){if(vD<-.12)discard;shade(vP,.7);vec3 e=cameraPosition-vP;float ds=length(e);vec3 V=e/ds;float sp=length(vF);vec2 fl=vF/max(sp,.0001)*min(1.5,.12+sp*9.)*step(.0008,sp)+uWind.xy*.05*step(sp,.0008);
   float a=fract(uT*.21),b=fract(uT*.21+.5);vec2 q=vP.xz*.115;vec4 t1=texture2D(uN,q-fl*a*2.2),t2=texture2D(uN,q+.37-fl*b*2.2);float mx=abs(a*2.-1.);vec4 t=mix(t1,t2,mx);vec2 n=(t.rg-.5)*(.22+min(sp*1.6,.34))+(texture2D(uN,vP.xz*.021+uT*.004).rg-.5)*.14+(texture2D(uN,vP.xz*.47-fl*uT*.35).rg-.5)*(.10+min(sp*1.2,.22));/* seen flat along the surface, only the crests show */n*=mix(.34,1.,smoothstep(.02,.45,V.y));n+=(texture2D(uN,vP.xz*.9+vec2(uT*.7,-uT*.6)).rg-.5)*uRain*.5;n*=exp(-ds*.006);
   vec3 N=normalize(vec3(-n.x,1.,-n.y)),Rf=reflect(-V,N);Rf.y=max(Rf.y,.02);float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.),d=max(vD,0.),ab=1.-exp(-d*1.7/max(V.y,.22));vec3 li=uSun*max(uSD.y,0.)*gSun*.32+uHem*.42;
   vec3 body=mix(uWaC*1.6+vec3(.026,.022,.010),uWaC*.8+vec3(.004,.005,.002),smoothstep(.1,2.0,d))*li;vec3 sky=envL(Rf);sky=mix(sky,vec3(dot(sky,vec3(.3,.55,.15))),.42);/* banks and woods stand in the water upside down */sky=mix(sky*vec3(.17,.20,.15),sky,smoothstep(.03,.26,Rf.y+(texture2D(uN,vP.xz*.012).b-.5)*.22));
   float fo=smoothstep(.62,.80,t.b+smoothstep(.10,.0,vD)*.30+smoothstep(.035,.11,sp)*.26+(.5-mx)*0.)*smoothstep(-.02,.05,vD);fo*=smoothstep(.22,.02,vD)*.8+smoothstep(.035,.09,sp);
   float al=clamp(ab*(1.-fr)+fr,0.,1.);vec3 c=(body*ab*(1.-fr)+sky*fr)/max(al,.02);c+=uSun*gSun*pow(max(dot(Rf,uSD),0.),420.)*1.3;fo*=smoothstep(.30,.62,texture2D(uN,vP.xz*.6-fl*uT*.5).b);c=mix(c,vec3(.60,.63,.64)*li,clamp(fo,0.,1.)*.72);al=max(al,clamp(fo,0.,1.)*.72);al*=smoothstep(-.12,.02,vD);
   gl_FragColor=vec4(tm(c),al);\n#include <fog_fragment>\n}`}));m.frustumCulled=false;m.renderOrder=1;S.add(m);return m})();
/* ---- the meadow ---- */
U.uGr={value:new T.Vector3(96,.62,.05)};U.uGb={value:new T.Vector3(96,.17,0)};
/* a clump of single blades: position = which edge, how far up; aR = root, direction, length */
const BLADES=(()=>{const g=new T.InstancedBufferGeometry(),p=[],n=[],u=[],q=[],ix=[],r=rng(91);for(let b=0;b<7;b++){const v=r(),R=[r()-.5,r()-.5,r()*6.283,.55+r()*.75],o=p.length/3;for(const[x,y]of[[-1,0],[1,0],[-1,.5],[1,.5],[0,1]]){p.push(x,y,0);n.push(0,1,0);u.push(v,y);q.push(...R)}ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}for(const[k,a,s]of[['position',p,3],['normal',n,3],['uv',u,2],['aR',q,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(ix);return g})();
const MEADOW=(()=>{const g=new T.InstancedBufferGeometry(),p=[],nn=[],u=[],ix=[];for(let i=0;i<2;i++){const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);for(const[x,y]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(c*x*.5,y,s*x*.5);nn.push(0,1,0);u.push(x*.5+.5,y)}const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g})();
const FR=new T.Frustum(),BX=new T.Box3(),PM4=new T.Matrix4(),REACH=5.7;
/* split a tile while the camera is close to it, skip it when it is out of sight */
const TNEAR=[];function tiles(){const water=!isW(),wa=WATER.geometry.attributes.aN,w0=wa.array;let nw=0;const a=TILE.geometry.attributes.aN,o=a.array,Q=TNEAR,ex=U.uEye.value.x,ez=U.uEye.value.z,b0=QL.b0;let n=0;FR.setFromProjectionMatrix(PM4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const rec=(x,z,s,lo,hi,wt)=>{const l=Math.log2(s/64);if(l>=0){const q=LOH[l],m=LON>>l,k=(Math.round((z+HALF)/s)*m+Math.round((x+HALF)/s))*3;lo=q[k];hi=q[k+1];wt=q[k+2]}
  BX.min.set(x,lo,z);BX.max.set(x+s,hi,z+s);if(!FR.intersectsBox(BX))return;const dx=Math.max(x-ex,0,ex-x-s),dz=Math.max(z-ez,0,ez-z-s),h=s/2;
  if(s>b0&&dx*dx+dz*dz<(h*REACH)**2){rec(x,z,h,lo,hi,wt);rec(x+h,z,h,lo,hi,wt);rec(x,z+h,h,lo,hi,wt);rec(x+h,z+h,h,lo,hi,wt);return}if(n<TMAX){const q=Q[n]||(Q[n]=[0,0,0,0]);q[0]=dx*dx+dz*dz;q[1]=x;q[2]=z;q[3]=s;n++;if(wt&&water){const k=nw*4;w0[k]=x;w0[k+1]=z;w0[k+2]=s;w0[k+3]=s*REACH;nw++}}};
 for(let z=0;z<8;z++)for(let x=0;x<8;x++)rec(x*1024-HALF,z*1024-HALF,1024,0,0,0);
 /* the nearest first, so that what stands behind a hill is never painted */Q.length=n;Q.sort((a,b)=>a[0]-b[0]);for(let i=0;i<n;i++){const q=Q[i];o[i*4]=q[1];o[i*4+1]=q[2];o[i*4+2]=q[3];o[i*4+3]=q[3]*REACH}
 WATER.visible=nw>0;WATER.geometry.instanceCount=nw;if(nw){wa.clearUpdateRanges();wa.addUpdateRange(0,nw*4);wa.needsUpdate=true}TILE.geometry.instanceCount=n;a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}
/* mountains beyond the edge of the map */
let RING=null;function genRing(){if(RING){S.remove(RING);RING.geometry.dispose()}const p=[],c=[],ix=[],A=180,B=11,snow=new T.Color('#e8edf4'),rock=new T.Color('#5d646e'),s0=SN(),green=new T.Color().setRGB(...(isW()?[1,1,1]:s0.gA.map((v,i)=>(v*.45+s0.gB[i]*.55)*.9)));
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A*Math.PI*2,q=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),r=j===0?(HALF-60)*q:lerp((HALF+10)*q,8300,Math.pow((j-1)/(B-1),1.2)),x=Math.cos(a)*r,z=Math.sin(a)*r,b=Math.sin(j/B*Math.PI*.66),e=Math.min(1,q),y=j===0?-60:120*b+640*b*Math.pow(ridged(x/1500+7,z/1500+2,5,.46),1.5);p.push(x,y,z);const sl=isW()?0:SN().snw[0]+60;
  tc.copy(snow).lerp(rock,clamp(sm(.25,.62,.5+noise(x/180,z/180)*.6+noise(x/63,y/48)*.35-.10)*sm(60,180,y),0,.85));if(sl)tc.lerp(green,(1-sm(sl-30,sl+120,y+noise(x/90,z/90)*80))*.92);c.push(tc.r,tc.g,tc.b);if(i<A&&j<B){const o=j*(A+1)+i;ix.push(o,o+1,o+A+1,o+1,o+A+2,o+A+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();RING=new T.Mesh(g,once('ring',()=>fx(new T.MeshLambertMaterial({vertexColors:true}),'plain')));RING.frustumCulled=false;S.add(RING)}

/* ================= Baked light: the shadow line of every hill follows the sun, a few rows of the map per frame ================= */
const LG=HN,LC=HC,HL=new Float32Array(LG*LG),LAO=new Uint16Array(LG*LG),LMS=[0,1].map(()=>dtex(new Uint16Array(LG*LG*2),LG,T.RGFormat,T.HalfFloatType)),hs=new Float32Array(LG*LG);
let bake=null,bakeOld=null,bakeK=1,bakeI=0;const BSUN=new T.Vector3();U.uLM.value=LMS[0];U.uLN.value=LMS[1];
function genAO(){for(let j=0;j<LG;j++)for(let i=0;i<LG;i++){HL[j*LG+i]=H[j*2*GN+i*2]}
 const t=new Float32Array(LG*LG),b=new Float32Array(LG*LG),r=5;for(let j=0;j<LG;j++){let s=0;for(let i=-r;i<=r;i++)s+=HL[j*LG+clamp(i,0,LG-1)];for(let i=0;i<LG;i++){t[j*LG+i]=s/(2*r+1);s+=HL[j*LG+Math.min(LG-1,i+r+1)]-HL[j*LG+Math.max(0,i-r)]}}
 for(let i=0;i<LG;i++){let s=0;for(let j=-r;j<=r;j++)s+=t[clamp(j,0,LG-1)*LG+i];for(let j=0;j<LG;j++){b[j*LG+i]=s/(2*r+1);s+=t[Math.min(LG-1,j+r+1)*LG+i]-t[Math.max(0,j-r)*LG+i]}}
 for(let k=0;k<LG*LG;k++)LAO[k]=T.DataUtils.toHalfFloat(clamp(1.04-(b[k]-HL[k])*.018,.55,1.1))}
/* sweep the land from the sunny side, carrying the height of the shadow with it */
function*sweep(v){const X=v.x,Z=v.z,xm=Math.abs(X)>=Math.abs(Z),d=Math.sign(xm?X:Z)||1,ra=xm?Z/Math.abs(X):X/Math.abs(Z),drop=LC*Math.hypot(1,ra)*v.y/Math.hypot(X,Z),to=LMS[bakeI^1],A=to.image.data,half=T.DataUtils.toHalfFloat;hs.fill(-400);
 for(let n=1;n<LG;n++){const i=d>0?LG-1-n:n,pi=i+d;for(let j=0;j<LG;j++){const q=clamp(j+ra,0,LG-1.001),a=Math.floor(q),f=q-a,P=xm?a*LG+pi:pi*LG+a,B=xm?P+LG:P+1,h=HL[P]+(HL[B]-HL[P])*f,s=hs[P]+(hs[B]-hs[P])*f,k=xm?j*LG+i:i*LG+j;hs[k]=Math.max(h,s)-drop;A[k*2]=half(hs[k]);A[k*2+1]=LAO[k]}if(n%6===0)yield}
 /* to the chip in bands, one to a picture: all at once it could be felt */if(bakeAll){to.needsUpdate=true;return}for(let y=0;y<LG;y+=32){if(!texRows(to,y,32)){to.needsUpdate=true;return}yield 1}}
let bakeAll=false;function bakeNow(){bakeAll=true;BSUN.copy(SUN);for(let q=0;q<2;q++){bakeI=q;for(const _ of sweep(SUN));}bake=null;bakeK=1;U.uLK.value=0;bakeI=0;bakeAll=false}
function bakeStep(dt){if(bake){const t=performance.now();while(performance.now()-t<1){const q=bake.next();if(q.done){bake=null;bakeK=0;break}if(q.value)break}return}
 if(bakeK<1){bakeK=Math.min(1,bakeK+dt/2.5);U.uLK.value=bakeI?1-bakeK:bakeK;if(bakeK>=1)bakeI^=1;return}
 if(BSUN.dot(SUN)<(QL.mk>6?.9985:.9994)){BSUN.copy(SUN);bake=sweep(BSUN.clone())}}

/* ================= Tracks: the snow remembers every wheel ================= */
/* Two maps wrap around the world like wallpaper, 4 x 4 slots each; a slot is repainted when another piece of land moves into it: first the trails, then every wheel mark ever left there. */
const FMAP=[{s:32,k:'uF0'},{s:128,k:'uF1'}],TRK=new Map(),TKEY=(x,z)=>x*4096+z;
for(const f of FMAP){f.n=QL.lq||f.s>64&&QL.mk>6?1024:2048;f.rt=new T.WebGLRenderTarget(f.n,f.n,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});const t=f.rt.texture;t.wrapS=t.wrapT=T.RepeatWrapping;sharp1(t);f.rt.scissorTest=true;f.slot=Array(16).fill('');U[f.k].value=t;f.mip=0}
/* trail surface as relief: rg slope across and along, b how much snow is left, a where the trail is */
function trailTex(){const w=256,h=1024,W0=8,z=new Float32Array(w*h),o=new Uint8Array(w*h*4),r=rng(9),U1=w/W0,ruts=[[-1.02,.062,.10],[-.66,.040,.18],[.74,.058,.12],[1.10,.040,.12]];
 for(let y=0;y<h;y++){const wv=Math.sin(y/h*Math.PI*2),dv=ruts.map((q,i)=>.62+.9*smp(i*37+5,y*.0625+i*50)+.35*smp(i*11,y*.125));for(let x=0;x<w;x++){const l=(x+.5)/U1-4,f1=smp(x*2,y),f2=smp(x+31,y*.5),f3=smp(x*.25,y*.125+50);let v=.0045*f1+.012*f2+.018*f3;
   for(let q=0;q<4;q++){const c=ruts[q][0],d=ruts[q][1]*clamp(dv[q],.12,1.2),e=Math.abs(l-c-wv*ruts[q][2]+.03*f2);if(e<.8){v-=d*Math.exp(-((e/.20)**4));v+=d*.6*Math.exp(-(((e-.32)/.09)**2))*(.5+1.7*Math.max(0,f2+.18));if(e<.17)v+=((y%14<8)!==((x>>2)%2>0)?.0045:-.002)*(1-e/.17)}}
   z[y*w+x]=v+.05*sm(2.4,3.4,Math.abs(l))*(1+f2)}}
 for(let i=0;i<1300;i++){const q=ruts[r()*4|0],l=q[0]+(r()<.5?-1:1)*(.24+r()*.3),R0=1+Math.pow(r(),2.2)*3,ht=R0*(.005+r()*.004),X=(l+4)*U1,Y=r()*h|0,b=z[Y*w+clamp(X|0,0,w-1)];for(let j=-Math.ceil(R0);j<=R0;j++)for(let k=-Math.ceil(R0);k<=R0;k++){const d=(k*k+j*j*.7)/(R0*R0),x=(X|0)+k,y=(Y+j+h)%h;if(d<1&&x>=0&&x<w)z[y*w+x]=Math.max(z[y*w+x],b+ht*Math.sqrt(1-d))}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,l=Math.abs((x+.5)/U1-4),dx=(z[y*w+Math.min(w-1,x+1)]-z[y*w+Math.max(0,x-1)])*U1/2,dy=(z[((y+1)%h)*w+x]-z[((y-1+h)%h)*w+x])*h/48,n=smp(x*.5+7,y*.5+90);
  o[k*4]=clamp(128+dx*127/1.6,0,255);o[k*4+1]=clamp(128+dy*127/1.6,0,255);o[k*4+2]=clamp(sm(-.046,.016,z[k]+n*.030+.014*smp(x*3+20,y*1.5))*lerp(.66,.92,sm(1.6,3.2,l))+.10,0,1)*255;o[k*4+3]=sm(3.9,2.7,l+.6*smp(x*.25+3,y*.0625)+.25*n)*250}
 const t=new T.DataTexture(o,w,h);t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;sharp1(t);t.needsUpdate=true;return t}
const FS=new T.Scene(),FU={uO:v3(),tT:{value:null}},FV='uniform vec3 uO;vec4 put(vec2 p){return vec4((p-uO.xy)/uO.z*2.-1.,0.,1.);}\n',fmat=o=>new T.ShaderMaterial({uniforms:FU,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,...o});
const FCLEAR=new T.Mesh(new T.PlaneGeometry(2,2),fmat({blending:T.NoBlending,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.5,.5,1.,0.);}'}));
const TRAILM=fmat({vertexShader:FV+'attribute vec2 aT;varying vec2 u,t;void main(){u=uv;t=aT;gl_Position=put(position.xz);}',fragmentShader:'uniform sampler2D tT;varying vec2 u,t;void main(){vec4 q=texture2D(tT,u);vec2 s=q.rg-.5,d=normalize(t);gl_FragColor=vec4(.5+vec2(-d.y,d.x)*s.x+d*s.y,q.b,q.a);}'});
let TRAILG=null;const SMAX=4096,STG=(()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const[k,n]of[['aA',4],['aB',4]]){const a=new T.InstancedBufferAttribute(new Float32Array(SMAX*n),n);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;return g})();
/* one wheel mark: aA = x, z, direction; aB = half width, half length, depth, distance rolled */
const STAMPS=new T.Mesh(STG,fmat({vertexShader:FV+'attribute vec4 aA,aB;varying vec4 q;varying vec2 d;varying float dp;void main(){d=aA.zw;dp=aB.z;float a=position.x*1.9,b=position.y*1.15;q=vec4(a,b,aB.x*a,aB.w+position.y*1.15*aB.y);gl_Position=put(aA.xy+vec2(-d.y,d.x)*a*aB.x+d*b*aB.y);}',
 fragmentShader:`varying vec4 q;varying vec2 d;varying float dp;void main(){float a=abs(q.x),in1=smoothstep(1.06,.94,a),lug=smoothstep(.30,.62,abs(fract(q.w*4.6+a*.55+step(0.,q.x)*.5)-.5)*2.)*smoothstep(1.0,.8,a);
 float s=sign(q.x)*(smoothstep(.80,1.0,a)*smoothstep(1.22,1.02,a)*.62-smoothstep(1.24,1.42,a)*smoothstep(1.9,1.5,a)*.30)*dp,l=(lug-.5)*.20*in1*dp;
 float b=mix(.97,mix(.80,.40,dp)+lug*.16,in1),al=mix(smoothstep(1.9,1.3,a)*.55,.90,in1)*smoothstep(1.15,.75,abs(q.y));gl_FragColor=vec4(.5+vec2(-d.y,d.x)*s*.32+d*l*.32,b,al);}`}));
FCLEAR.renderOrder=-1;STAMPS.renderOrder=1;FCLEAR.frustumCulled=STAMPS.frustumCulled=false;
/* trails as ribbons of quads, 8 m wide */
function genTrailMesh(){if(TRAILG){TRAILG.geometry.dispose()}const p=[],u=[],t=[],ix=[];for(const r of TRAILS){let s=0;const n=r.p.length;for(let i=0;i<n;i++){const a=r.p[Math.max(0,i-1)],b=r.p[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,[x,z]=r.p[i];if(i)s+=Math.hypot(x-r.p[i-1][0],z-r.p[i-1][1]);
   for(const e of[-1,1]){p.push(x-dz*4*e,0,z+dx*4*e);u.push(e*.5+.5,s/24);t.push(dx,dz)}if(i){const o=p.length/3;ix.push(o-4,o-3,o-2,o-3,o-1,o-2)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('aT',new T.Float32BufferAttribute(t,2));g.setIndex(ix);FU.tT.value=FU.tT.value||trailTex();TRAILG=new T.Mesh(g,TRAILM);TRAILG.frustumCulled=false}
const fpaint=(f,X,Z,objs)=>{const q=f.n/4,x=((X%4)+4)%4*q,y=((Z%4)+4)%4*q;f.rt.viewport.set(x,y,q,q);f.rt.scissor.set(x,y,q,q);FU.uO.value.set(X*f.s,Z*f.s,f.s);FS.children.length=0;for(const o of objs){o.parent=null;FS.children.push(o)}R.setRenderTarget(f.rt);R.render(FS,PC)};
const fill=(list,from,n)=>{const A=STG.attributes.aA,B=STG.attributes.aB;for(let i=0;i<n;i++)for(let c=0;c<4;c++){A.array[i*4+c]=list[(from+i)*8+c];B.array[i*4+c]=list[(from+i)*8+4+c]}for(const a of[A,B]){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}STG.instanceCount=n};
let newMarks=[],rolled=0,mipN=0;
function mark(x,z,dx,dz,w,l,dp){const m=[x,z,dx,dz,w,l,dp,rolled];newMarks.push(...m);const k=TKEY(Math.floor(x/32),Math.floor(z/32));let a=TRK.get(k);if(!a)TRK.set(k,a=[]);a.push(...m);if(a.length>8*2600)a.splice(0,8*600)}
function resetTracks(all){if(all)TRK.clear();newMarks=[];for(const f of FMAP)f.slot.fill('')}
function trackMaps(x,z){R.autoClear=false;let any=false;mipN++;
 for(const f of FMAP){f.rt.texture.generateMipmaps=false;const cx=Math.floor(x/f.s-.5),cz=Math.floor(z/f.s-.5);let left=f.s===32?4:2;/* slots per frame, nearest first */
  const need=[];for(let b=-1;b<3;b++)for(let a=-1;a<3;a++){const X=cx+a,Z=cz+b,i=((Z%4)+4)%4*4+((X%4)+4)%4,k=X+','+Z;if(f.slot[i]!==k)need.push([Math.hypot((X+.5)*f.s-x,(Z+.5)*f.s-z),X,Z,i,k])}
  need.sort((a,b)=>a[0]-b[0]);if(f.first){left=16;f.first=0}for(const[,X,Z,i,k]of need.slice(0,left)){f.slot[i]=k;fpaint(f,X,Z,[FCLEAR,TRAILG]);const r=f.s/32,L=[];for(let b=-1;b<=r;b++)for(let a=-1;a<=r;a++){const l=TRK.get(TKEY(X*r+a,Z*r+b));if(l)L.push(l)}
   for(const l of L)for(let o=0;o<l.length/8;o+=SMAX){fill(l,o,Math.min(SMAX,l.length/8-o));fpaint(f,X,Z,[STAMPS])}any=true}
  if(newMarks.length){const n=newMarks.length/8;fill(newMarks,0,n);const hit=new Set;for(let i=0;i<n;i++)for(const e of[-1,1])for(const g of[-1,1])hit.add(Math.floor((newMarks[i*8]+e)/f.s)+','+Math.floor((newMarks[i*8+1]+g)/f.s));for(const h of hit){const[X,Z]=h.split(',').map(Number);if(f.slot[((Z%4)+4)%4*4+((X%4)+4)%4]===h)fpaint(f,X,Z,[STAMPS])}f.dirty=1}
  if(any||f.dirty&&(mipN+(f.s>>5))%(QL.mk||6)===0){f.dirty=0;f.rt.texture.generateMipmaps=true;FS.children.length=0;f.rt.viewport.set(0,0,1,1);R.setRenderTarget(f.rt);R.render(FS,PC)}}
 newMarks=[];U.uFC.value.set(x,0,z);R.autoClear=true;R.setRenderTarget(null)}
FMAP[0].first=FMAP[1].first=1;

/* ================= Tree shadows: seen from above, drawn into one map around the camera ================= */
const TMR=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),TMS=new T.Scene();TMR.texture.anisotropy=4;U.uTM.value=TMR.texture;const TMU={uO:v3(),uD:{value:new T.Vector4()}},TMSUN=new T.Vector3();let tmDirty=true;
const TSHM=new T.ShaderMaterial({uniforms:TMU,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,side:T.DoubleSide,
 vertexShader:'uniform vec3 uO;uniform vec4 uD;varying vec4 q;void main(){vec3 o=instanceMatrix[3].xyz;float w=length(instanceMatrix[0].xyz)*.47,h=length(instanceMatrix[1].xyz),l=min(h*uD.z,58.),y=mix(-w*1.4,l,position.y);vec2 p=vec2(position.x*w*1.4,y);q=vec4(p/w,y/l,1.);p=o.xz+uD.xy*p.y+vec2(-uD.y,uD.x)*p.x;gl_Position=vec4((p-uO.xy)/uO.z*2.,0.,1.);}',
 fragmentShader:'varying vec4 q;void main(){float a=(1.-smoothstep(.55,1.05,abs(q.x)/max(.12,1.02-q.z)))*step(0.,q.z)*step(q.z,1.),f=smoothstep(1.35,.1,length(q.xy));gl_FragColor=vec4(1.-.74*a,1.-.52*f,1.,1.);}'});
const SHQ=new T.BufferGeometry();SHQ.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));SHQ.setIndex([0,1,2,0,2,3]);
function treeMap(){const e=U.uEye.value,o=TMU.uO.value;if(!tmDirty&&Math.hypot(e.x-o.x,e.z-o.y)<110&&TMSUN.dot(SUN)>.99993)return;tmDirty=false;TMSUN.copy(SUN);const l=Math.hypot(SUN.x,SUN.z)||1;o.set(e.x,e.z,1000);TMU.uD.value.set(-SUN.x/l,-SUN.z/l,l/Math.max(.05,SUN.y),0);U.uTC.value.set(e.x,e.z,1000);
 R.setRenderTarget(TMR);R.setClearColor('#ffffff',1);R.clear();R.render(TMS,PC);R.setClearColor('#000000',1);R.setRenderTarget(null)}
