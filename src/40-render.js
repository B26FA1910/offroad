/* ================= Renderer and quality levels ================= */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:SET.gfx==='high'?'high-performance':SET.gfx==='low'?'low-power':'default'});
/* a picture already on the chip only needs a new setting, not to be sent again */
function aniSet(t,a){t.anisotropy=a;const q=R.properties.get(t).__webglTexture,x=R.extensions.get('EXT_texture_filter_anisotropic');if(!q||!x)return;const gl=R.getContext();R.state.bindTexture(gl.TEXTURE_2D,q);gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a,R.capabilities.getMaxAnisotropy()))}
/* hand on only some rows of a picture made of numbers; false while the chip has never seen it */
function texRows(t,y,h){const q=R.properties.get(t).__webglTexture,gl=R.getContext(),{width:w,height:H,data}=t.image;if(!q||t.version!==R.properties.get(t).__version)return false;h=Math.min(h,H-y);if(h<=0)return true;const c=data.length/(w*H);R.state.bindTexture(gl.TEXTURE_2D,q);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,w,h,c===4?gl.RGBA:gl.RG,gl.HALF_FLOAT,data.subarray(y*w*c,(y+h)*w*c));return true}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.info.autoReset=false;
/* mp: how many million points the picture may have, whatever the screen; near: full-detail trees, far: any trees, b0: size of the finest ground tile, lq: plain ground, mk: how many frames pass between two tidyings of the wheel tracks */
const QUAL={high:{mp:3.6,pr:2,ms:4,sh:2048,near:touch?64:92,far:700,b0:8,fx:1,flakes:1,grass:1,meadow:touch?120:168,blade:touch?90:150,mk:6},
 mid:{mp:1.55,pr:2,ms:2,sh:1536,near:60,far:540,b0:8,fx:1,flakes:.7,grass:.7,meadow:120,blade:touch?64:96,mk:12},
 low:{mp:.80,pr:1.5,ms:2,sh:1024,near:38,far:400,b0:16,fx:0,flakes:.4,grass:.35,meadow:52,blade:0,lq:1,mk:18}};
/* how far the ground stays crisp when seen flat: each step more is another look at every texture, for every point */
const ANI=[],anOf=()=>QL.mk>6?QL.lq?3:4:8,sharp1=(t,k=1)=>{ANI.push([t,k]);t.anisotropy=Math.max(1,Math.round(anOf()*k));return t};
/* chosen piece by piece: sharpness, shadows, grass, distance, lens effects */
const OWN={mp:[.6,1,1.6,2.6,4.7],sh:[0,1024,1536,2048],gr:[0,1,2,3],vw:[0,1,2],fx:[0,1]};SET.gq={mp:2,sh:2,gr:2,vw:1,fx:1,...(SET.gq&&typeof SET.gq==='object'?SET.gq:{})};for(const k in OWN)if(!(SET.gq[k]>=0&&SET.gq[k]<OWN[k].length))SET.gq[k]=1;
const ownQ=()=>{const g=SET.gq;return{mp:OWN.mp[g.mp],pr:2,ms:g.mp>2?4:2,sh:OWN.sh[g.sh]||512,nosh:!g.sh,near:[34,58,92][g.vw],far:[380,540,700][g.vw],b0:g.vw?8:16,fx:g.fx,flakes:g.fx?1:.5,grass:[.15,.4,.7,1][g.gr],meadow:[0,60,104,168][g.gr],blade:[0,0,touch?64:96,touch?90:150][g.gr],lq:g.vw||g.fx?0:1,mk:12}};
const qualOf=k=>k==='own'?ownQ():QUAL[k];if(!['auto','low','mid','high','own'].includes(SET.gfx))SET.gfx='auto';if(![30,60,0].includes(SET.fps))SET.fps=60;
let QL=qualOf(SET.gfx)||QUAL.mid,pr=1;

/* ================= Shared shader pieces ================= */
/* Every colour is written display-ready into one target, then graded in the post pass. The sky and the haze use one function. */
const v3=()=>({value:new T.Vector3()}),U={uT:{value:0},/* dirt and water on my windscreen, by the angle of the wipers, and on the rest of it */uWB:{value:new Float32Array(48)},uWO:{value:new T.Vector4()},uX:{value:1.2},uN:{value:null},uLM:{value:null},uLN:{value:null},uLK:{value:0},uTM:{value:null},uTC:{value:new T.Vector3(0,0,1000)},uSh:v3(),uSD:v3(),uS0:v3(),uS1:v3(),uS2:v3(),uS3:v3(),uSK:{value:new T.Vector4()},uMist:v3(),uNight:{value:0},uAur:{value:0},uCl:{value:.5},uAmb:v3(),uWind:v3(),uCR:{value:null},uRLo:{value:new T.Vector3(.125,.135,.158)},
 uHT:{value:null},uDT:{value:null},uNM:{value:null},uWM:{value:null},uEye:v3(),uF0:{value:null},uF1:{value:null},uFC:v3(),uFR:{value:new T.Vector2(46,186)},uNC:v3(),uFar:{value:700},
 /* season: grass lush and dry, soil dark and light, far woods, ledges on rock, snow line [height, blend, dusting], how snowy, rain, mud, cloud shadows, height of the ploughed bank */
 uWQ:{value:null},uWL:{value:null},/* turf, earth, gravel, rock */uG0:{value:null},uG1:{value:null},uG2:{value:null},uG3:{value:null},uG4:{value:null},uGA:v3(),uGB:v3(),uSA:v3(),uSB:v3(),uFo:v3(),uLe:v3(),uSnw:v3(),uSno:{value:1},/* how much of a desert this country is where it is dry */uAr:{value:0},uWet:{value:0},uMud:{value:0},uCs:{value:0},uBk:{value:.5},uRain:{value:0},uWaC:v3(),uWLv:{value:0},uSun:v3(),uHem:v3(),
 /* headlights: where the light on the road begins, is full and ends, and 1 for high beam; up of the car as the camera sees it */
 uBm:{value:new T.Vector4(4,14,44,0)},uBu:{value:new T.Vector3(0,1,0)}};
/* places on the map as texture coordinates */
const uvG=v=>`(${v}+${(HALF+CELL/2).toFixed(3)})/${SPAN.toFixed(1)}`,uvH=v=>`(${v}+${(HALF+HC/2).toFixed(3)})/${SPAN.toFixed(1)}`;
const SKY=`uniform vec3 uSD,uS0,uS1,uS2,uS3,uMist;uniform vec4 uSK;
vec3 skyc(vec3 n){float h=max(n.y,0.),m=max(dot(n,uSD),0.);
 vec3 c=mix(uS0,uS1,smoothstep(0.,.2,h));c=mix(c,uS2,smoothstep(.15,.8,h));
 c=mix(c,uS3,pow(m,4.)*uSK.x*(1.-.5*smoothstep(.1,.7,h)));return mix(c,mix(uS3,vec3(1.),.62),pow(m,24.)*uSK.y);}
`;
const GL=`uniform float uT;
vec2 h2(vec2 p){float a=fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453)*6.2832;return vec2(cos(a),sin(a));}
float pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
`;
/* baked light: height of the terrain's shadow, open sky, and the long shadows of every tree around */
const LITE=`uniform sampler2D uLM,uLN,uTM,uWM,uN;uniform vec3 uSh,uTC,uWind;uniform float uLK,uCs;
void shade(vec3 p,float k){vec2 q=${uvH('p.xz')},a=mix(texture2D(uLM,q).rg,texture2D(uLN,q).rg,uLK),t=(p.xz-uTC.xy)/uTC.z,b=vec2(1.);float e=smoothstep(.5,.46,max(abs(t.x),abs(t.y)));if(e>0.)b=texture2D(uTM,t+.5).rg;
 b=mix(vec2(1.-.42*texture2D(uWM,q).g),b,e);
 gSun=smoothstep(-1.5,2.5,p.y-a.r)*mix(1.,b.r,k*smoothstep(uSh.z-20.,uSh.z-4.,distance(p.xz,uSh.xy)));gAO=a.g*mix(1.,b.g,k);
 if(uCs>0.)gSun*=1.-uCs*smoothstep(.49,.60,texture2D(uN,(p.xz+uT*uWind.xy*(4.+uWind.z))*.00036).b);}
/* a picture laid on from three sides; g = its slope in the world */
vec4 tri(sampler2D t,vec3 p,vec3 n,out vec3 g){vec3 w=max(abs(n)-.22,0.);w*=w;w/=w.x+w.y+w.z+1e-4;vec4 a=texture2D(t,p.zy),b=texture2D(t,p.xz),c=texture2D(t,p.xy);g=vec3(0.,a.g-.5,a.r-.5)*w.x+vec3(b.r-.5,0.,b.g-.5)*w.y+vec3(c.rg-.5,0.)*w.z;return a*w.x+b*w.y+c*w.z;}
vec3 envL(vec3 d){vec3 c=pow(skyc(d),vec3(2.2))*.95;return c*mix(.38,1.,smoothstep(-.01,.14,d.y));}
`;
T.ShaderChunk.common+=`
uniform float uX;uniform vec4 uBm;uniform vec3 uBu;
/* film response: bright things lose colour gently, dark ones keep their drawing */
vec3 tm(vec3 x){/* the film of Snow Rally */x*=uX;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);return pow(x,vec3(1./2.2));}
float gSun=1.,gAO=1.;vec3 gLit=vec3(0.),gDir=vec3(0.,1.,0.);
`;
{const c=T.ShaderChunk.lights_fragment_begin,k='getDirectionalLightInfo( directionalLight, directLight );',i=c.indexOf(k)+k.length,j=c.indexOf('RE_Direct(',i);
 T.ShaderChunk.lights_fragment_begin=c.slice(0,i)+'directLight.color*=gSun;'+c.slice(i,j)+'gLit=directLight.color;gDir=directLight.direction;'+c.slice(j)}
/* headlights throw their light far down the road instead of burning a spot at the bumper */
{const k='getSpotLightInfo( spotLight, geometryPosition, directLight );';T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(k,k+'{float d=length(spotLight.position-geometryPosition);float hh=dot(uBu,geometryPosition-spotLight.position);directLight.color*=(.05+.95*smoothstep(uBm.x,uBm.y,d))*(1.-smoothstep(uBm.z,uBm.z*1.9,d))*mix(smoothstep(-1.75,-3.05,hh+d*.004)*.97+.03,1.,uBm.w);}')}
Object.assign(T.ShaderChunk,{tonemapping_fragment:'gl_FragColor.rgb=tm(gl_FragColor.rgb);',colorspace_fragment:'',aomap_fragment:'reflectedLight.indirectDiffuse*=gAO;',
 fog_pars_vertex:'#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogD;\n#endif',
 fog_vertex:'#ifdef USE_FOG\nvFogDepth=length(mvPosition.xyz);vFogD=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif',
 fog_pars_fragment:'#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogD;uniform float fogDensity;\n'+SKY+'\n#endif',
 fog_fragment:'#ifdef USE_FOG\nvec3 fd=normalize(vFogD);float fm=uMist.z*exp(-max(cameraPosition.y+vFogD.y*.6-uMist.x,0.)*uMist.y),ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth-fm*max(vFogDepth-14.,0.)*.0042);/* clear air lends its own blue to what is far; only mist and rain are as pale as the sky behind them */float cr=clamp(1.-uMist.z*2.4-max(fogDensity-.0011,0.)*900.,0.,1.);ff*=1.-.15*cr;gl_FragColor.rgb=mix(gl_FragColor.rgb,skyc(vec3(fd.x,max(fd.y,0.)*.5,fd.z))*mix(vec3(1.),mix(vec3(.70,.84,1.03),vec3(.80,.90,1.02),ff),cr),ff);\n#ifdef OPAQUE\ngl_FragColor.a=mix(1.,.56,smoothstep(30.,170.,vFogDepth));\n#endif\n#endif'});

/* tiling noise baked once: rg = slope, b = height */
rnd=rng(56);shuffle();
const NTH=new Float32Array(65536),NT=(()=>{const n=256,h=new Float32Array(n*n),d=new Uint8Array(n*n*4),f=t=>t*t*t*(t*(t*6-15)+10),g=(X,Y,a,b,p,i,j)=>{const q=PM[PM[((X+i)%p+p)%p]+((Y+j)%p+p)%p];return GX[q]*(a-i)+GY[q]*(b-j)},
  tn=(x,y,p)=>{const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,u=f(a);return lerp(lerp(g(X,Y,a,b,p,0,0),g(X,Y,a,b,p,1,0),u),lerp(g(X,Y,a,b,p,0,1),g(X,Y,a,b,p,1,1),u),f(b))};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=1;for(const p of[6,13,27,55]){v+=a*tn(x/n*p,y/n*p,p);a*=.52}h[y*n+x]=v}
 NTH.set(h); for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,w=(i,j)=>h[((y+j+n)%n)*n+(x+i+n)%n];
  d[k]=clamp(128+(w(1,0)-w(-1,0))*900,0,255);d[k+1]=clamp(128+(w(0,1)-w(0,-1))*900,0,255);d[k+2]=clamp(128+w(0,0)*150,0,255);d[k+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;sharp1(t,.25);t.needsUpdate=true;return t})();
U.uN.value=NT;
const smp=(u,v)=>{const X=Math.floor(u),Y=Math.floor(v),a=u-X,b=v-Y,x0=X&255,x1=(X+1)&255,y0=(Y&255)<<8,y1=((Y+1)&255)<<8,p=NTH[y0+x0],q=NTH[y1+x0],m=p+(NTH[y0+x1]-p)*a;return m+(q+(NTH[y1+x1]-q)*a-m)*b};
/* clouds, baked once, closing at the edges. r: heaps made of smaller heaps, on a slow swell; g: the small heaps alone; b: where the sky is open, where it is crowded */
U.uCT={value:(()=>{const n=256,d=new Uint8Array(n*n*4),r=rng(31),nets=[7,14,29,58].map(c=>({c,p:Float32Array.from({length:c*c*2},()=>.12+r()*.76)})),A=new Float32Array(n*n),G=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let w=0,k=.50,q=0;for(const{c,p}of nets){const X=x/n*c,Y=y/n*c,ix=Math.floor(X),iy=Math.floor(Y);let m=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const o=(((iy+j+c)%c)*c+(ix+i+c)%c)*2,a=ix+i+p[o]-X,b=iy+j+p[o+1]-Y,e=a*a+b*b;if(e<m)m=e}const v=1-Math.min(1,Math.sqrt(m)*1.02);w+=v*k;if(c>10)q+=v*k*2;k*=.52}
  const o=y*n+x,s=smp(x,y)*.5+.5;A[o]=s*.52+w*.62;G[o]=q}
 const norm=a=>{const b=Float32Array.from(a).sort(),l=b[n*n*.005|0],h=b[n*n*.995|0];for(let i=0;i<a.length;i++)a[i]=clamp((a[i]-l)/(h-l),0,1)};norm(A);norm(G);
 for(let i=0;i<n*n;i++){const x=i%n,y=i/n|0;d[i*4]=A[i]*255;d[i*4+1]=G[i]*255;d[i*4+2]=clamp(.5+smp(x*.5+(x>=128?0:0),y*.5)*.0+(Math.sin(x/n*6.283*2+1.3)*Math.cos(y/n*6.283)+Math.sin(y/n*6.283*2+Math.cos(x/n*6.283)*1.4))*.25,0,1)*255;d[i*4+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})()};
/* cracks in lake ice: distance to the edges of two warped Voronoi nets, built when a lake is first driven */
U.uCR.value=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);U.uCR.value.needsUpdate=true;let cracked=false;
function genCracks(){if(cracked)return;cracked=true;const n=512,d=new Uint8Array(n*n*4),r=rng(5),nets=[6,17].map(c=>({c,p:Float32Array.from({length:c*c*2},()=>r())}));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,wx=smp(x*.5,y*.5)*.020+smp(x*.125+40,y*.125)*.05,wy=smp(x*.5+90,y*.5+70)*.020+smp(x*.125,y*.125+90)*.05;
  for(let q=0;q<2;q++){const{c,p}=nets[q],X=(x/n+wx/(q+1))*c,Y=(y/n+wy/(q+1))*c,ix=Math.floor(X),iy=Math.floor(Y);let a=9,b=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const o=((((iy+j)%c+c)%c)*c+((ix+i)%c+c)%c)*2,e=Math.hypot(ix+i+p[o]-X,iy+j+p[o+1]-Y);if(e<a){b=a;a=e}else if(e<b)b=e}d[k+q]=clamp((b-a)*(q?900:1250),0,255)}d[k+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;U.uCR.value=t}


/* ================= Snow, ice, rock and dry grass on the ground; the ground itself is drawn from the height texture ================= */
const GEO=`uniform highp sampler2D uHT,uDT;uniform sampler2D uWM;uniform float uBk;
vec2 land2(vec2 p){vec2 u=(p+${HALF.toFixed(1)})/${CELL},i=floor(u+.5),f=u-i;vec3 a=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),b=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));
 ivec2 c=ivec2(i);vec2 s=vec2(0.);for(int y=0;y<3;y++)for(int x=0;x<3;x++)s+=texelFetch(uHT,clamp(c+ivec2(x-1,y-1),ivec2(0),ivec2(${GN-1})),0).rg*a[x]*b[y];return s;}
float drift(vec2 u){vec2 i=floor(u),f=u-i;ivec2 a=ivec2(i)&255,b=(a+1)&255;return mix(mix(texelFetch(uDT,a,0).r,texelFetch(uDT,ivec2(b.x,a.y),0).r,f.x),mix(texelFetch(uDT,ivec2(a.x,b.y),0).r,texelFetch(uDT,b,0).r,f.x),f.y);}
float bank(vec2 p){vec4 w=textureLod(uWM,${uvG('p')},0.);float e=(w.r*32.-4.9)/1.3,s=max(0.,1.004-w.a*2.);return (e*e>9.?0.:uBk*exp(-e*e)*(.45+abs(drift(p*5.+vec2(31.,0.))))*(1.-smoothstep(.1,.4,w.b)))+(s>0.?s*.42*drift(p*4.+77.):0.);}
`;
/* the paint both rock and land share: tilted strata, snow lying on ledges */
const STRATA=(ro,wn,le='1.')=>`{rq=vec2(abs(${wn}.x)>abs(${wn}.z)?vW.y:vW.x,wp.y)+(texture2D(uN,vW*.005).b-.5)*vec2(15.,10.);float s1=texture2D(uN,rq*vec2(.021,.0075)).b;r1=texture2D(uN,rq*vec2(.052,.030));r2=texture2D(uN,rq*vec2(.19,.12)+.4);
 ro=${ro};float ly=sin((wp.y+rq.x*.22+r1.b*5.)*.95)*.5+.5;
 if(ro>.01){vec3 g9;rk=tri(uG3,wp*.36,${wn},rkn);
 #ifndef LOWQ
 vec4 k2=tri(uG3,wp.zxy*.071+.21,${wn}.zxy,g9);rk.b=mix(rk.b,k2.b,.40);rkn=rkn*.85+g9.yzx*.80;
 #endif
 }
 vec3 rc=mix(mix(vec3(.345,.325,.300),vec3(.315,.305,.295),smoothstep(.35,.65,n3.b)),vec3(.350,.275,.215),smoothstep(.55,.80,n3.b*.55+r1.b*.45)*.6);rc*=(.10+1.42*rk.b)*mix(.72,1.18,r1.b);rc*=mix(1.,.80+.4*ly,.35);
 /* crusts of lichen: grey-green, here and there ochre */rc=mix(rc,mix(vec3(.30,.305,.225),vec3(.34,.225,.070),smoothstep(.60,.72,n2.b))*(.5+.9*rk.b),rk.a*.62*(1.-uSno));
 rc=mix(rc,uLe*mix(.8,1.1,n1.b),smoothstep(.62,.78,r1.b*.42+(r2.b-.5)*.25*fade+${wn}.y*.62)*.8*(${le}));diffuseColor.rgb=mix(diffuseColor.rgb*mix(.86,1.06,n1.b),rc,ro);sn*=1.-ro;}`;
/* wind-blown spindrift crossing the ground, and crystals that catch the light */
const DRIFTS=`
 #if !defined(LOWQ)&&!defined(GREEN)
 vec2 w=vec2(dot(vW,uWind.xy),dot(vW,vec2(-uWind.y,uWind.x)));float gust=smoothstep(.5,.75,texture2D(uN,vW*.006+uT*.004*uWind.z).b),sk=texture2D(uN,vec2(w.x*.008-uT*.03*uWind.z,w.y*.07)).b;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9),gust*smoothstep(.5,.8,sk)*min(.2+uWind.z*.05,.8)*exp(-vFogDepth*.012)*uSno);
 #endif
 vec2 gc=floor(vW*14.);float gh=fract(sin(dot(gc,vec2(12.99,78.23)))*43758.5),ga=fract(gh*91.7);
 float spk=sn*step(.972,gh)*pow(max(0.,sin(ga*6.28+dot(vViewPosition.xy,vec2(1.7,2.3)))),14.)*smoothstep(.3,.1,length(fract(vW*14.)-.5))*exp(-vFogDepth*.08);`;
/* light bleeds through snow past the shadow line, crust glistens toward the sun */
const GLISTEN=`{float nd=dot(normal,gDir);vec3 V=normalize(vViewPosition);reflectedLight.directDiffuse+=diffuseColor.rgb*gLit*RECIPROCAL_PI*sn*(max(0.,(nd+.4)/1.4)-max(0.,nd))*.42*vec3(.86,.9,1.08);
 reflectedLight.directDiffuse+=gLit*(spk*.9+pow(max(dot(normal,normalize(gDir+V)),0.),40.)*.035*sn);}`;
const TOPN='vec4 n1=texture2D(uN,vW*.13),n2=texture2D(uN,vW*.47+.31),n3=texture2D(uN,vW*.017);float fade=exp(-vFogDepth*.02),ro=0.,ic=0.,sn=uSno;vec2 rq=vec2(0.);vec4 r1=vec4(.5),r2=vec4(.5),rk=vec4(.5),dt=vec4(.5,.5,.5,0.);vec3 rkn=vec3(0.);float gls=0.;';
const ROCKN='if(ro>.01){vec2 t=normalize(vec2(-wn.z,wn.x)+1e-4);vec2 q=(r1.rg-.5)*.9+(r2.rg-.5)*.4;vec3 b9=vec3(t.x*q.x,q.y,t.y*q.x)+rkn*3.0*(.30+.70*exp(-vFogDepth*.012));normal=normalize(normal-ro*(viewMatrix*vec4(b9,0.)).xyz);}';
const KIND={
 mud:{decl:'uniform sampler2D uMH,uG1,uG2,uG4,uNM,uWQ;uniform vec4 uMS;uniform vec3 uSA,uSB;uniform float uWet,uMud;varying vec4 vM;',
  color:`vec3 wp=cameraPosition+vFogD;vec2 vW=wp.xz;shade(wp,1.);vec4 n1=texture2D(uN,vW*.13),n2=texture2D(uN,vW*.47+.31),n3=texture2D(uN,vW*.017);float fade=exp(-vFogDepth*.03);
 vec2 px=1./uMS.xy,tq=vM.xy;vec4 m=texture2D(uMH,tq);float hL=texture2D(uMH,tq-vec2(px.x,0.)).r,hR=texture2D(uMH,tq+vec2(px.x,0.)).r,hD=texture2D(uMH,tq-vec2(0.,px.y)).r,hU=texture2D(uMH,tq+vec2(0.,px.y)).r;
 vec2 gd=vec2((hR-hL)/(2.*uMS.z),(hU-hD)/(2.*uMS.w)),sd=normalize(vM.zw),al9=vec2(sd.y,-sd.x);
 float av=.25*(texture2D(uMH,tq-vec2(px.x*5.,px.y*2.)).r+texture2D(uMH,tq+vec2(px.x*5.,px.y*2.)).r+texture2D(uMH,tq+vec2(px.x*2.,-px.y*6.)).r+texture2D(uMH,tq+vec2(-px.x*2.,px.y*6.)).r),fr9=m.b;
 /* clods and slime, finer than the shape itself */
 vec4 md=texture2D(uG4,vW*.37),m2=texture2D(uG1,vW*.71+.3);float bm=m.a*uMud;{/* ragged at its ends and edges, so that no line shows where it stops */float s=tq.y*uMS.y*uMS.w,l=uMS.y*uMS.w,k9=(n1.b-.5)*2.2+(md.b-.5)*1.6;bm*=smoothstep(.1,1.9,s+k9)*smoothstep(.1,1.9,l-s+k9)*smoothstep(7.1,5.9,abs(tq.x*2.-1.)*7.2-k9*.6);}float ed=smoothstep(.17,.42,bm+(n1.b-.5)*.30+(md.b-.5)*.26);if(ed<.5)discard;
 float h=m.r+(md.b-.5)*.060*(1.-.75*fr9)+(m2.b-.5)*.014,dw=m.g-h,pud=smoothstep(-.003,.010,dw),dmp=clamp(max(max(smoothstep(.115,.012,-dw),fr9*.92),uWet),0.,1.);dmp=max(dmp,mix(.42,.74,smoothstep(.30,.62,n1.b*.8+n2.b*.4-.10)));
 float ao=clamp(1.-(av-m.r)*4.2,.34,1.08)*mix(.62,1.12,md.b);
 #ifndef LOWQ
 {vec2 q=vec2(dot(uSD.xz,sd),dot(uSD.xz,al9));float l=length(q),e=max(uSD.y,.05)/max(l,.01),s9=0.;q/=max(l,.01);for(int i=1;i<6;i++){float d=.11*float(i)*(1.+float(i)*.12);s9=max(s9,texture2D(uMH,tq+q*d/(uMS.zw*uMS.xy)).r-max(m.r,m.g)-d*e);}gSun*=1.-.92*smoothstep(.0,.035,s9);}
 #endif
 vec3 so=mix(uSA,uSB,.30+.35*n3.b),mc=mix(mix(so,vec3(dot(so,vec3(.3,.5,.2))),.30)*.78,mix(so*.24,vec3(.066,.046,.029),.62),dmp)*vec3(1.08,1.,.90)*mix(.80,1.18,n2.b)*(.34+1.02*md.b)*mix(.70,1.22,m2.b)*ao;
 /* straw and gravel trodden in */{vec4 g9=texture2D(uG2,vW*.40);mc=mix(mc,vec3(.21,.19,.165)*(.3+1.1*g9.b)*mix(1.,.45,dmp),smoothstep(.50,.62,g9.a)*smoothstep(.60,.74,n1.b)*(1.-fr9)*.55);}
 diffuseColor.rgb=mix(mc,mix(vec3(.098,.072,.046),vec3(.046,.034,.022),smoothstep(.0,.16,dw))*mix(.9,1.1,n1.b),pud);`,
  normal:`{vec2 sl=texture2D(uNM,${uvG('vW')}).rg,g=(sd*gd.x+al9*gd.y)*(1.-pud)+(md.rg-.5)*(.35+.65*fade)*1.5*(1.-pud)*(1.-.70*fr9)+(m2.rg-.5)*1.25*fade*(1.-pud)*(1.-.6*fr9);sl*=1.-pud;g+=(texture2D(uN,vW*.55+uT*.02).rg-.5)*.035*pud*(1.+uWind.z*.15);normal=normalize((viewMatrix*vec4(-sl.x-g.x,1.,-sl.y-g.y,0.)).xyz);}`,
  out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);float f5=pow(1.-max(dot(V,normal),0.),5.),k=pud*(.035+.95*f5)+(1.-pud)*dmp*(.040+.46*f5);vec3 ev=envL(vec3(Rw.x,max(Rw.y,.02),Rw.z));ev=mix(ev,vec3(dot(ev,vec3(.3,.55,.15)))*vec3(1.03,1.,.95),.45);
 /* the lower sky is hidden by grass, banks and woods */ev*=mix(vec3(.13,.13,.095),vec3(1.),smoothstep(.02,.40,Rw.y+(texture2D(uN,vW*.021).b-.5)*.34));float nh=max(dot(normal,normalize(gDir+V)),0.);
 outgoingLight=mix(outgoingLight,ev,min(k,1.)*gAO*mix(ao,1.,pud))+gLit*(pow(max(dot(Rv,gDir),0.),520.)*1.5*pud+(1.-pud)*dmp*(pow(nh,120.)*.16+pow(nh,22.)*.034)*(.35+.9*dmp*dmp));}`},
 rock:{decl:'uniform vec3 uGA,uGB,uSA,uSB;uniform float uWet;uniform sampler2D uWQ,uG3;varying float vOy;',color:`vec3 wp=cameraPosition+vFogD,wn=normalize((vec4(vNormal,0.)*viewMatrix).xyz);shade(wp,1.);vec2 vW=wp.xz;${TOPN}${STRATA('mix(1.,smoothstep(.62,.38,wn.y+(n2.b-.5)*.7+(n1.b-.5)*.4),uSno)','wn','uSno')}if(uSno<.5){vec4 w9=texture2D(uWQ,${uvH('vW')});vec3 so9=mix(uSA,uSB,.45+.4*w9.r)*(.35+1.2*rk.b);so9=mix(so9,vec3(.42,.20,.112)*(.35+1.2*rk.b),smoothstep(.10,.5,w9.a));/* red country stains its stones */diffuseColor.rgb=mix(diffuseColor.rgb,so9,smoothstep(.10,.5,w9.a)*.62);/* dust lies on top, earth splashes up from the ground, damp gathers underneath */diffuseColor.rgb=mix(diffuseColor.rgb,so9,smoothstep(.72,.98,wn.y)*.30*smoothstep(.35,.62,n1.b+rk.b*.3));diffuseColor.rgb=mix(diffuseColor.rgb,so9*.72,smoothstep(.02,-.34,vOy+(n2.b-.5)*.22)*.78);diffuseColor.rgb*=mix(.58,1.,smoothstep(-.60,.10,wn.y))*(1.-.30*uWet);gls=uWet*.5;}${DRIFTS}`,
  normal:`{vec2 g=(n1.rg-.5)*.75+(n2.rg-.5)*.7*fade*1.8;g*=1.-ro*.7;normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz);${ROCKN}}`,light:GLISTEN},
 land:{decl:'uniform sampler2D uCR,uNM,uF0,uF1,uWQ,uG0,uG1,uG2,uG3,uG4;uniform vec3 uRLo,uFC,uGA,uGB,uSA,uSB,uFo,uSnw;uniform vec2 uFR;uniform float uFar,uWet,uMud,uAr;varying float vAmp;varying vec2 vBk;',
  color:`vec3 wp=cameraPosition+vFogD;vec2 vW=wp.xz,gq=${uvG('vW')};vec4 wm=texture2D(uWM,gq);${TOPN}
 float rd=0.;float st=max(0.,1.004-wm.a*2.),bg=max(0.,wm.a*2.-1.004),mu=0.,pud=0.,wa=0.;
 /* slope of the land + of the drifts on it + of the bumps between stones + of the ploughed bank */
 vec2 sl=texture2D(uNM,gq).rg+(texture2D(uN,vW*.008984375+.001953).rg*255.-128.)*.001278*vAmp+vBk;if(st>0.)sl+=(texture2D(uN,vW*.015625+.302734).rg*255.-128.)*.000933*st;vec3 wn=normalize(vec3(-sl.x,1.,-sl.y));shade(wp,1.);
 /* tracks: rg slope, b how much of the surface is left, a how much it was touched. Fine map near the car, coarse one further out, the trail alone beyond */
 vec4 rt=vec4(.5,.5,1.,0.);float far=max(abs(vW.x-uFC.x),abs(vW.y-uFC.z)),e1=smoothstep(uFR.y,uFR.y*.9,far),e0=smoothstep(uFR.x,uFR.x*.8,far);
 if(e1>0.)rt=mix(rt,texture2D(uF1,vW/512.),e1);
 if(e0>0.){vec4 f=texture2D(uF0,vW/128.);
 #ifndef LOWQ
 vec2 q=vFogD.xz/max(-vFogD.y,.3*length(vFogD.xz)+.01)*(1.-f.b)*f.a*(.13+.10*bg);f=texture2D(uF0,(vW+q)/128.);
 #endif
 rt=mix(rt,f,e0);}
 {float t=smoothstep(4.4,1.8,wm.r*32.)*(1.-e1);rt.a=max(rt.a,t*.85);rt.b=mix(rt.b,.66,t);}
 #ifdef GREEN
 {vec4 wq=texture2D(uWQ,${uvH('vW')}),tf=texture2D(uG0,vW*.37),ds=texture2D(uG1,vW*.43+.2),gv=texture2D(uG2,vW*.36+.6);
 #ifndef LOWQ
 /* a second layout, turned, so that the eye finds no repeat */
 {vec2 q=vec2(vW.x*.8+vW.y*.6,vW.y*.8-vW.x*.6)*.31+.37;float k=smoothstep(.42,.58,n1.b);tf=mix(tf,texture2D(uG0,q),k);ds=mix(ds,texture2D(uG1,q*1.2),1.-k);gv=mix(gv,texture2D(uG2,q*1.1),k*.0+.0);}
 #endif
 vec4 n0=texture2D(uN,vW*.0043+.11);float dry=clamp(wq.r+(n3.b-.5)*.62+(n0.b-.5)*.75+.06,0.,1.),sand=smoothstep(.22,.62,wq.g+(n1.b-.5)*.22);
 vec3 c=mix(uGA,uGB,clamp(dry*.95+(tf.a-.40)*.85+(n1.b-.5)*.40+(n3.b-.5)*.55-wq.b*.42+.20,0.,1.))*(.26+1.62*tf.b)*mix(.82,1.18,n2.b)*mix(.80,1.20,n3.b)*mix(.86,1.12,n0.b);dt=vec4(tf.rg,0.,0.);
 /* further off, where no blade is drawn any more, turf keeps its tussocks and hollows */{float k9=smoothstep(12.,34.,vFogDepth)*(1.-smoothstep(170.,420.,vFogDepth));if(k9>.01){vec4 t9=texture2D(uG0,vW*.061+.13);c*=mix(1.,.62+.86*t9.b,k9*.85);dt.rg=mix(dt.rg,t9.rg,k9*.7);}}
 vec3 so=mix(uSA,uSB,clamp(n1.b*.7+n2.b*.5-.1+dry*.3,0.,1.))*(.36+1.22*ds.b);
 float ar=uAr*smoothstep(.30,.72,wq.r),ex=smoothstep(.50,.68,(1.-wn.y)*1.5+dry*.30+ar*.30+(n3.b-.5)*.22+(n0.b-.5)*.18+st*.42+wm.g*.10+(n2.b-.5)*.55+(n1.b-.5)*.45+.10+(.44-tf.b)*.34);c=mix(c,mix(vec3(dot(c,vec3(.4,.5,.1))),c,.75)*vec3(1.16,1.0,.88),ar*.75);so=mix(so,so*vec3(1.05,1.02,1.0)+.02,ar);c=mix(c,so,ex);dt.rg=mix(dt.rg,ds.rg,ex);c=mix(c,vec3(.082,.058,.036)*(.4+1.2*ds.b),wm.g*.42);
 /* river stones and splinters: grey, sand-coloured, a few dark; earth between them */vec3 sg=mix(uSB*(.25+1.3*gv.b),mix(mix(vec3(.335,.325,.310),vec3(.365,.295,.225),smoothstep(.62,.80,gv.a)),vec3(.150,.145,.145),smoothstep(.90,.95,gv.a))*(.10+1.45*gv.b),smoothstep(.30,.48,gv.a));
 if(st>.01){float pb=smoothstep(.40,.58,smoothstep(.30,.48,gv.a)*.24+n2.b*.42+st*.34+.02)*smoothstep(0.,.3,st);c=mix(c,sg,pb);dt.rg=mix(dt.rg,gv.rg,pb);}
 /* the gravel plains of the south */if(ar>.02){float pb=ar*smoothstep(.36,.62,smoothstep(.30,.48,gv.a)*.42+n3.b*.40+n1.b*.25)*.80*(1.-sand);c=mix(c,sg*vec3(1.06,.98,.88),pb);dt.rg=mix(dt.rg,gv.rg,pb);}
 /* red clay: soft bands of rust, ochre and bone, washed by the rain */
 rd=smoothstep(.12,.62,wq.a+(n1.b-.5)*.22);if(rd>0.){float hh=wp.y*.42+(n3.b-.5)*5.+(n1.b-.5)*1.1,b1=fract(hh*.21),b2=fract(hh*.093+.3);vec3 k=mix(vec3(.40,.135,.060),vec3(.56,.255,.115),smoothstep(.2,.8,b2));k=mix(k,vec3(.60,.44,.31),smoothstep(.70,.80,b1)*smoothstep(1.,.92,b1)*.85);k=mix(k,vec3(.26,.10,.085),smoothstep(.30,.38,b1)*smoothstep(.56,.46,b1)*.6);k*=(.42+1.12*ds.b)*mix(.85,1.12,n2.b);c=mix(c,k,rd*(1.-.35*smoothstep(.62,.80,wn.y+n2.b*.25)*(1.-dry)));so=mix(so,k*.95,rd);}
 vec3 sc=mix(vec3(.50,.375,.225),vec3(.52,.27,.13),rd)*mix(.86,1.10,n1.b);
 #ifndef LOWQ
 sc*=1.+.07*fade*sin(dot(vW,vec2(3.4,2.1))+(n1.b-.5)*10.+(n3.b-.5)*22.);
 #endif
 c=mix(c,sc,sand);
 vec3 du=mix(uSA*.72,uSB*1.04,clamp(rt.b*1.2-.14,0.,1.))*mix(.74,1.22,n2.b)*mix(.86,1.12,n1.b)*(.22+1.50*ds.b);du=mix(du,mix(vec3(.31,.30,.285),vec3(.34,.27,.205),smoothstep(.6,.85,ds.a))*(.15+1.3*ds.b),smoothstep(.30,.48,ds.a)*.55*fade);du=mix(du,sc*mix(.62,.96,rt.b),max(sand,rd*.9));du=mix(du,so*.9,st*.5);vec2 dg=ds.rg;if(st>.01){float pb=smoothstep(.40,.58,smoothstep(.30,.48,gv.a)*.24+n2.b*.42+st*.30)*smoothstep(0.,.35,st)*.94;du=mix(du,sg,pb);dg=mix(dg,gv.rg,pb);}c=mix(c,du,rt.a*.94);dt.rg=mix(dt.rg,dg,rt.a);dt.rg=mix(dt.rg,vec2(.5),sand*.75);
 /* mud: wet brown, with water standing where wheels have dug */
 if(bg*uMud>.02){vec2 mq=vW*.29;vec4 md=texture2D(uG4,mq);
 #ifndef LOWQ
 {vec2 pv=vFogD.xz/max(-vFogD.y,.26*length(vFogD.xz)+.01);mq+=pv*(md.b-.62)*.030*fade;md=texture2D(uG4,mq);md.b=mix(md.b,texture2D(uG4,vec2(vW.x*.8+vW.y*.6,vW.y*.8-vW.x*.6)*.083+.4).b,.34);}
 #endif
 float bm=bg*uMud;mu=smoothstep(.16,.44,bm+(n1.b-.5)*.32+(md.b-.5)*.30);/* trodden, damp soil round the edge of it */c=mix(c,mix(uSA,uSB,.35+.3*n3.b)*(.30+.80*md.b)*mix(.8,1.15,n2.b),smoothstep(.03,.24,bm+(n1.b-.5)*.16+(n2.b-.5)*.10)*.80);
 /* water stands in whatever is lowest: old ruts, the marks of the wheels, hollows */
 float hh=(md.b-.5)*.62+(n1.b-.5)*.34+(n3.b-.5)*.30-rt.a*(1.-rt.b)*.85,lv=mix(-.62,-.20,smoothstep(.12,.85,bm)),e9=hh-lv,dmp=max(smoothstep(.30,.0,e9),uWet);pud=smoothstep(.012,-.022,e9)*mu;
 dmp=max(dmp,.55);vec3 mc=mix(mix(uSA,uSB,.30+.35*n3.b)*.74,mix(uSA*.32,vec3(.066,.046,.029),.62),dmp)*(.34+1.02*md.b)*mix(.80,1.18,n2.b)*mix(.80,1.1,rt.b);
 c=mix(c,mc,mu);dt.rg=mix(dt.rg,(md.rg-.5)*1.45+.5,mu);c=mix(c,mix(vec3(.050,.037,.025),vec3(.088,.067,.045),smoothstep(.0,-.12,e9)*n1.b),pud);gls=mu*(.16+.84*dmp);}
 /* rain darkens and glazes bare earth */
 gls=max(gls,uWet*.42*rt.a);c*=1.-.30*uWet*(1.-mu);
 float sh=smoothstep(.20,.46,wm.b);c=mix(c,mix(vec3(.070,.062,.050),vec3(.27,.255,.23),pow(gv.b,1.4)),sh*.88);dt.rg=mix(dt.rg,gv.rg,sh);diffuseColor.rgb=c;sn=0.;}
 #endif
 ${STRATA('smoothstep(.0,.13,(1.-wn.y)*1.5+(s1-.5)*1.15+(r1.b-.5)*.7-.47)*smoothstep(.05,.15,1.-wn.y)*(1.-rt.a)*(1.-rd*.9)','wn')}
 #ifdef GREEN
 /* the snow line */
 {float k=smoothstep(uSnw.x,uSnw.x+uSnw.y,wp.y+(n3.b-.5)*80.+(n1.b-.5)*26.)*smoothstep(.62,.80,wn.y+(n1.b-.5)*.2);k=max(k,uSnw.z*smoothstep(.55,.70,n3.b*.6+n1.b*.5)*(1.-rt.a));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90)*mix(.86,1.06,n1.b),k*(1.-mu));sn=k*(1.-mu);}
 wa=smoothstep(.47,.53,wm.b)*smoothstep(260.,420.,vFogDepth);
 #else
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(uRLo*mix(.7,1.3,n2.b),vec3(.60,.645,.72)*mix(.84,1.16,n1.b)*mix(.92,1.12,n2.b),rt.b),rt.a);sn*=mix(1.,smoothstep(.3,.75,rt.b),rt.a);
 {float B=texture2D(uWQ,${uvH('vW')}).r*.62;if(B>.01){float b=smoothstep(1.02-B,1.2-B,n3.b*.75+n1.b*.42+(1.-wn.y)*.9-rt.a*.12);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.055,.034),vec3(.30,.205,.105),clamp(n2.b*1.3-.2+n1.g*.3,0.,1.)),b*.92*(1.-ro));sn*=1.-b;}}
 #endif
 /* needles on the forest floor; far off, where single trees are no longer drawn, the woods stay dark */
 {float f=smoothstep(uFar*.80,uFar*1.02,vFogDepth),c=texture2D(uN,vW*.031).b*.6+texture2D(uN,vW*.11).b*.4;diffuseColor.rgb*=1.-wm.g*.16*(1.-f);diffuseColor.rgb=mix(diffuseColor.rgb,uFo*(.5+1.3*n1.b),wm.g*f*smoothstep(.72-wm.g*.5,.80-wm.g*.4,c)*.9);}
 #ifndef GREEN
 ic=smoothstep(.455,.545,wm.b+(n1.b-.5)*.10+(n3.b-.5)*.12)*step(.7,wn.y);
 if(ic>0.){ic*=1.-.93*smoothstep(.56,.63,texture2D(uN,vW*.0113+.3).b+(n1.b-.5)*.16);vec2 pv=vFogD.xz/max(-vFogD.y,.22*length(vFogD.xz)+.01);vec2 k0=texture2D(uCR,vW*.047).rg,k1=texture2D(uCR,vW.yx*.019+.37).rg,k2=texture2D(uCR,(vW+pv*.30)*.047).rg,k3=texture2D(uCR,(vW+pv*.62)*.036+.21).rg;float c4=texture2D(uN,(vW+pv*.8)*.031+.6).b;
  vec3 ice=mix(vec3(.004,.030,.044),vec3(.016,.112,.142),smoothstep(.3,.8,n3.b*.7+c4*.5));ice+=vec3(.05,.13,.15)*smoothstep(.60,.05,k3.r)*.7+vec3(.07,.15,.17)*smoothstep(.34,.0,k2.r)+vec3(.20,.27,.30)*smoothstep(.66,.9,c4)*.5;
  float cr=max(smoothstep(.15,.02,k0.r)*smoothstep(.28,.5,n1.b+.12),smoothstep(.075,.01,k1.r)*.85);cr=max(cr,smoothstep(.13,.02,k0.g)*.30*smoothstep(.4,.65,n1.b));
  ice=mix(ice,vec3(.62,.72,.77),cr*(.5+.5*n2.b));ice+=vec3(.10,.12,.13)*smoothstep(.55,.95,n2.b)*.5+vec3(.20,.23,.25)*rt.a*(.4+.6*n1.b);diffuseColor.rgb=mix(diffuseColor.rgb,ice,ic);sn*=1.-ic;}
 #endif
 ${DRIFTS}`,
  normal:`{vec2 g=(n1.rg-.5)*.75+(n2.rg-.5)*.7*fade+(n3.rg-.5)*.45;g*=mix(1.,.42,rt.a);g=g*(1.-ic*.93)*(1.-ro*.7)*(1.-mu*.35)+(rt.rg-.5)*3.2*exp(-vFogDepth*.010)*(1.-ic*.8);
 #ifdef GREEN
 g*=.62;g*=1.-mu*.5;g+=(dt.rg-.5)*(.30+.70*fade)*2.5*(1.-ro);g*=1.-pud;sl*=1.-pud;
 #endif
normal=normalize((viewMatrix*vec4(-sl.x-g.x,1.,-sl.y-g.y,0.)).xyz);${ROCKN}}`,
  light:GLISTEN,
  out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);float fr=pow(1.-max(dot(V,normal),0.),5.),k=ic*(.05+.95*fr)+(1.-ic)*(.02+.98*fr)*.5*rt.a*(1.-rt.b)*uSno+pud*(.035+.95*fr)+gls*(1.-pud)*(.030+.62*fr)*.62;
 /* the lower sky is hidden by banks, grass and woods, so water shows them, not blue */vec3 ev=envL(vec3(Rw.x,max(Rw.y,.02),Rw.z));float w5=max(pud,gls);ev=mix(ev,vec3(dot(ev,vec3(.3,.55,.15)))*vec3(1.03,1.,.95),.55*w5);ev*=mix(vec3(1.),mix(vec3(.15,.15,.11),vec3(1.),smoothstep(.03,.38,Rw.y+(texture2D(uN,vW*.021).b-.5)*.30)),w5);outgoingLight=mix(outgoingLight,ev,min(k,1.)*gAO*(1.-.22*pud))+gLit*(pow(max(dot(Rv,gDir),0.),520.)*1.6+pow(max(dot(Rv,gDir),0.),40.)*.045)*(ic+.2*rt.a*(1.-rt.b)*uSno+pud+gls*.10)+gLit*pow(max(dot(normal,normalize(gDir+V)),0.),46.)*.085*gls*(1.-pud);
 if(wa>0.){vec3 r=envL(vec3(Rw.x,max(Rw.y,.05),Rw.z));outgoingLight=mix(outgoingLight,mix(vec3(.010,.030,.034),r,.10+.75*fr),wa);}}`},
 tree:{color:'shade(cameraPosition+vFogD,.75);',light:'reflectedLight.directDiffuse+=diffuseColor.rgb*gLit*RECIPROCAL_PI*max(0.,.25-dot(normal,gDir)*.9)*.55*vec3(1.1,1.05,.7);'},
 thing:{decl:'uniform sampler2D uG1,uG3;\n',color:`vec3 wq=cameraPosition+vFogD;shade(wq,.8);
 #if defined(USE_COLOR)&&!defined(USE_MAP)
 {vec3 n9=abs(normalize((vec4(vNormal,0.)*viewMatrix).xyz));vec2 s9=n9.y>.6?wq.xz:vec2(n9.x>n9.z?wq.z:wq.x,wq.y);float a9=texture2D(uG1,s9*.55).b,b9=texture2D(uN,vec2(s9.x*.8,s9.y*(n9.y>.6?.8:.07))).b,c9=texture2D(uN,s9*.11).b;diffuseColor.rgb*=(.62+.76*a9)*(.74+.52*b9)*(.86+.28*c9);}
 #endif
 `},
 /* still water in a basin */
 pool:{color:`vec3 wq=cameraPosition+vFogD;shade(wq,.8);vec2 rp9=(vPu-.5)*2.;float rr=length(rp9);diffuseColor.rgb=mix(vec3(.050,.066,.044),vec3(.008,.020,.020),smoothstep(1.,.35,rr));diffuseColor.a=smoothstep(1.,.84,rr+(texture2D(uN,wq.xz*.09).b-.5)*.18);`,decl:'varying vec2 vPu;\n',
  normal:`{vec2 g=(texture2D(uN,wq.xz*.23+uT*.03).rg-.5)*.34+(texture2D(uN,wq.xz*.6-uT*.05).rg-.5)*.26;normal=normalize((viewMatrix*vec4(-g.x,1.,-g.y,0.)).xyz);}`,
  out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);float fr=.03+.97*pow(1.-max(dot(V,normal),0.),5.);vec3 e=envL(vec3(Rw.x,max(Rw.y,.03),Rw.z));e*=mix(vec3(.26,.28,.26),vec3(1.),smoothstep(.05,.45,Rw.y+(texture2D(uN,wq.xz*.05).b-.5)*.2));outgoingLight=mix(outgoingLight,e,fr*.9)+gLit*pow(max(dot(Rv,gDir),0.),300.)*1.2;}`},plain:{}};
const VERT={inst:'vec3 transformed=position;',far:'vec3 transformed=position;',
 /* one tile of ground: a 16 x 16 grid placed by aN (x, z, size, reach); odd vertices slide onto the coarser grid before the next size takes over */
 land:`vec2 g=position.xz,wp=aN.xy+g*aN.z;float dE=distance(wp,uEye.xz),k=clamp((dE/aN.w-.76)/.22,0.,1.);wp-=fract(g*8.)*2.*aN.z/16.*k;vec2 hh=land2(wp);float df=smoothstep(190.,110.,dE);vAmp=hh.y;vBk=vec2(0.);
 vec3 transformed=vec3(wp.x,hh.x,wp.y);if(df>0.){transformed.y+=(hh.y*drift(wp*2.3)+bank(wp))*df;if(dE<90.)vBk=vec2(bank(wp+vec2(.45,0.))-bank(wp-vec2(.45,0.)),bank(wp+vec2(0.,.45))-bank(wp-vec2(0.,.45)))/.9;}
 /* where the deep mud has a surface of its own, the ground goes down under it */
 for(int i=0;i<6;i++)if(uMP[i].w>0.&&distance(wp,uMP[i].xy)<uMP[i].z){float b=textureLod(uWM,${uvG('wp')},0.).a*2.-1.004,s0=0.,bd=1e9,bs=0.;int n=int(uMP[i].w);for(int j=0;j<n-1;j++){vec2 a=uMQ[i*18+j],d=uMQ[i*18+j+1]-a;float l=max(length(d),.01),f=clamp(dot(wp-a,d)/(l*l),0.,1.),q=distance(wp,a+d*f);if(q<bd){bd=q;bs=s0+f*l;}s0+=l;}transformed.y-=.95*smoothstep(.30,.56,b*uMud)*smoothstep(6.2,5.2,bd)*smoothstep(1.6,2.8,bs)*smoothstep(1.6,2.8,s0-bs);}`,
 mud:'vec4 m9=textureLod(uMH,uv,0.);vec3 transformed=position;transformed.y+=max(m9.r,m9.g);vM=vec4(uv,aD);',
 tree:'vec3 transformed=position;{float b=instanceMatrix[3].x*.7+instanceMatrix[3].z,a=position.y*position.y*.00055*(1.+uWind.z*.12);transformed.x+=sin(uT*(1.1+uWind.z*.05)+b)*a;transformed.z+=cos(uT*1.4+b*1.3)*a*.7;}',
 /* distant trees: hidden where the detailed ones stand, rising out of the ground at the far edge */

 /* the meadow: a carpet of tufts that is always around the camera; each finds its own place, height and colour from the land maps */
 grass:`vec3 transformed=vec3(0.);float gst=0.;{float n=uGr.x,sp=uGr.y;vec2 c=floor(uEye.xz/sp),id=c+aG.xy,q=mod(id,977.);vec4 h=fract(sin(vec4(dot(q,vec2(12.99,78.23)),dot(q,vec2(39.35,11.14)),dot(q,vec2(73.16,52.24)),dot(q,vec2(27.17,61.7))))*vec4(43758.5,22578.1,19642.3,31415.9));
  vec2 p=(id+.5+(h.xy-.5)*.95)*sp;float d=distance(p,uEye.xz),R=n*sp*.5;vec4 w=textureLod(uWM,${uvG('p')},0.),s=textureLod(uWQ,${uvH('p')},0.),f=textureLod(uF0,p/128.,0.);
  float k=smoothstep(R*.98,R*.66,d)*(1.-smoothstep(.10,.26,w.b))*(1.-smoothstep(.10,.40,s.g))*(1.-.9*smoothstep(.25,.7,f.a))*(1.-smoothstep(.54,.70,w.a)*.85)*(1.-smoothstep(.40,.15,w.a)*.55)*smoothstep(1.,3.2,w.r*32.)*(1.-.5*w.g);
  vec2 hh=land2(p);float y=hh.x,sl=length(textureLod(uNM,${uvG('p')},0.).rg);k*=1.-smoothstep(.45,.75,sl);k*=1.-smoothstep(uSnw.x-20.,uSnw.x+uSnw.y*.6,y);float dry=s.r;float ar=uAr*smoothstep(.30,.72,dry);k*=step(h.z,1.05-dry*.45-ar*.34);k*=1.-.85*smoothstep(.55,1.35,(uEye.y-y)/max(d,.1));
  y+=hh.y*drift(p*2.3)+bank(p);float a=h.w*6.283,ca=cos(a),sa=sin(a),sc=(.62+.38*k)*(.23+.32*h.z*h.z*h.z)*(1.-.18*dry)*(.72+.6*s.b),fp=textureLod(uN,p*.0043+.23,0.).b,fc=fract(floor(textureLod(uN,p*.0019+.61,0.).b*13.)*.381),fl=step(1.-uGr.z*(.35+26.*smoothstep(.560,.68,fp)*(1.-smoothstep(.55,.95,dry))),h.w)*step(h.y,.8);vGf=fc<.2?vec3(.15,.11,.52):fc<.4?vec3(.62,.40,.02):fc<.58?vec3(.60,.59,.54):fc<.78?vec3(.50,.10,.27):vec3(.62,.17,.02);vGf=mix(vGf,vec3(.60,.59,.54),step(.88,h.x)*.8);sc*=1.+fl*.80;vec3 o=position;o.xz=vec2(ca*o.x+sa*o.z,ca*o.z-sa*o.x)*mix(1.15+.5*h.x,.62,fl);
  o.x+=o.y*o.y*(.16+.10*sin(uT*(1.4+uWind.z*.12)+p.x*.6+p.y*.35))*(.5+uWind.z*.06);transformed=vec3(p.x,y-.03,p.y)+o*sc;if(k<.06+.62*fract(h.z*7.31+h.x))transformed=vec3(p.x,-900.,p.y);
  vGc=mix(mix(mix(uGA,uGB,clamp(dry*.95+(h.z-.45)*.9-s.b*.42+.20,0.,1.)),vec3(.25,.205,.125),clamp(s.a*1.1+s.g*.9,0.,.85))*(.70+.42*h.x),vec3(1.),fl);vGu=fl;gst=(1.-fl)*step(h.y,.22+.5*dry);}`,
 wood:'vec3 transformed=position;{vec2 o=instanceMatrix[3].xz;transformed*=step(uNC.z,distance(o,uNC.xy))*smoothstep(uFar,uFar*.86,distance(o,uEye.xz));}'};
/* single blades close to the eye: the same rules of growth as the meadow, on a finer grid; each clump holds seven blades that bend their own way */
VERT.blade=VERT.grass.replaceAll('uGr','uGb').replace(/vec3 o=position;[\s\S]*?transformed=vec3\(p\.x,y-\.03,p\.y\)\+o\*sc;/,`float H9=sc*aR.w*(.80+.9*s.b),t9=position.y,a2=aR.z+a,le=(.30+.75*uv.x)*(1.+.12*sin(uT*(1.6+uWind.z*.12)+p.x*.8+p.y*.5+aR.z))*(.8+uWind.z*.03),wd=position.x*(.0034+.0030*uv.x+d*.00042)*(1.-t9*t9*.92);vec2 di=vec2(cos(a2),sin(a2)),rt=vec2(ca*aR.x+sa*aR.y,ca*aR.y-sa*aR.x)*sp*1.5;
  vec3 o=vec3(rt+di*le*H9*t9*t9+vec2(-di.y,di.x)*wd,H9*t9*(1.-.30*le*t9)).xzy;transformed=vec3(p.x,y-.01,p.y)+o;vBt=t9+uv.x*.25;`).replace('vGc=','vGc=(.78+.5*uv.x)*').replace('k<.06+.62*fract(h.z*7.31+h.x)','k<.10+.40*fract(h.z*7.31+h.x)').replace(/fp=textureLod[\s\S]*?step\(\.86,h\.x\)\*\.8\);/,'fl=0.;');
function fx(m,kind='plain',o={}){const k=KIND[kind]||{},vert=o.vert||{land:'land',tree:'tree'}[kind];
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u);
  if(vert)s.vertexShader=GL+'uniform vec3 uWind,uEye,uNC;uniform float uFar;\n'+(vert==='land'||vert==='grass'||vert==='blade'?GEO:'')+(vert==='grass'||vert==='blade'?(vert==='blade'?'attribute vec4 aR;uniform vec3 uGb;varying float vBt;':'')+'attribute vec2 aG;uniform sampler2D uWQ,uF0,uNM;uniform vec3 uGr,uGA,uGB,uSnw;uniform float uAr;uniform sampler2D uN;varying vec3 vGc,vGf;varying float vGu;\n':'')+(vert==='land'?'attribute vec4 aN;uniform vec4 uMP[6];uniform vec2 uMQ[108];uniform float uMud;varying float vAmp;varying vec2 vBk;\n':'')+(vert==='mud'?'attribute vec2 aD;uniform sampler2D uMH;varying vec4 vM;\n':'')+s.vertexShader.replace('#include <begin_vertex>',VERT[vert]);
  if(kind==='rock')s.vertexShader='varying float vOy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOy=position.y;');
  let f=s.fragmentShader;const put=(a,b,after)=>{if(b)f=f.replace(a,after?a+'\n'+b:b+'\n'+a)};
  if(k.color)f=f.replace('void main() {',GL+LITE+'uniform float uSno;uniform vec3 uLe;\n'+(k.decl||'')+'\nvoid main() {');
  put('#include <color_fragment>',k.color,1);put('#include <normal_fragment_maps>',k.normal,1);put('#include <aomap_fragment>',k.light,1);put('#include <opaque_fragment>',k.out);
  if(kind==='tree')f=f.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   /* needles keep their mass in the distance */
   .replace('#include <alphatest_fragment>','diffuseColor.a*=(1.+min(vFogDepth*.011,1.2))*smoothstep(1.2,4.2,vFogDepth);if(diffuseColor.a<.42)discard;');
  if(o.sharp)f=f.replace('#include <dithering_fragment>','gl_FragColor.a=0.;');
  if(o.edit)f=o.edit(f);s.fragmentShader=f;if(o.vedit)s.vertexShader=o.vedit(s.vertexShader)};
 m.customProgramCacheKey=()=>'o2-'+kind+(vert||'')+(o.sharp?'s':'')+(o.key||'');return m}

const MC={},once=(k,f)=>MC[k]||(MC[k]=f());

/* ================= Scene, sun, moon and headlights ================= */
const S=new T.Scene();S.fog=new T.FogExp2('#fff',.001);
const cam=new T.PerspectiveCamera(60,1,.25,9000),SUN=new T.Vector3(0,1,0);
const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),beam=new T.SpotLight('#ffe9c6',0,240,.56,.9,1);
const SHR=62;sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-SHR,right:SHR,top:SHR,bottom:-SHR,near:1,far:300});sun.shadow.bias=-.0007;sun.shadow.normalBias=.09;
S.add(hemi,sun,sun.target);
const sx=new T.Vector3(),sy=new T.Vector3();
S.add(beam,beam.target);let LT=null;
function setLight(l){LT=l;SUN.set(...l.sv).normalize();sx.crossVectors(V3Y,SUN).normalize();sy.crossVectors(SUN,sx);
 sun.color.setRGB(...l.sc);sun.intensity=l.sp;hemi.color.setRGB(...l.h0);hemi.groundColor.setRGB(...l.h1);hemi.intensity=l.hp;S.fog.density=l.fog;
 U.uSun.value.set(...l.sc).multiplyScalar(l.sp);U.uHem.value.set(...l.h0).multiplyScalar(l.hp);U.uCs.value=SN().cs*(1-l.night)*sm(1.5,3.5,l.sp);U.uRain.value=l.rain||0;U.uSD.value.copy(SUN);l.sky.forEach((c,i)=>U['uS'+i].value.set(...c));U.uSK.value.set(...l.gk,0,0);U.uMist.value.set(...l.mist);U.uX.value=l.exp;U.uCl.value=l.cloud;U.uNight.value=l.night;U.uAur.value=l.aurora;
 const a=lerp(.8,.40,l.night);U.uAmb.value.set(a*lerp(1,l.sky[0][0],.5),a*lerp(1,l.sky[0][1],.5),a*lerp(1,l.sky[0][2],.4));U.uWind.value.set(.8,.6,l.wind);
 {const L=lampK(),hi=L===2,x=hi?[0,.8,.9,.45,1.4][me.cf.lt||0]:0;/* by day the eye hardly sees the beam */beam.intensity=L?(hi?235:150)*(1+x)*(isW()?1:2.3)*(.06+.94*darkK()):0;beam.angle=hi?.50:.66;U.uBm.value.set(5.2,hi?17:9.5,hi?95+x*45:36,hi?1:0)}GU.sat.value=l.sat;GU.ts.value.set(...l.ts);GU.th.value.set(...l.th)}
/* lamps: 0 off, 1 low beam, 2 high beam. Until the driver touches the switch they come on by themselves in the dark */
const V3Y=new T.Vector3(0,1,0),darkK=()=>Math.min(1,sm(.2,.65,LT.night)+(LT.flakes>.7||LT.rain>.6?.25:0)+(LT.fog>.006?.34:0)+.35*sm(2.6,1.0,LT.sp)),lampK=()=>SET.lamp<0?(darkK()>.3?1:0):SET.lamp,headOn=()=>[0,.72,1][lampK()];
/* sky: heaped clouds with white heads and flat grey undersides, a veil of ice high above them, sun or moon, stars and northern lights at night */
{const m=new T.Mesh(new T.SphereGeometry(3000,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:GL+SKY+`varying vec3 d;uniform float uCl,uNight,uAur;uniform sampler2D uN,uCT;
 void main(){vec3 n=normalize(d);float h=max(n.y,0.),m=max(dot(n,uSD),0.),cv=uCl;vec3 c=skyc(n);
 /* the layer they float in, bent down to the horizon as the earth bends */
 vec2 q=n.xz/(h+.105)*.150+vec2(uT*.00090,uT*.00035);vec3 t0=texture2D(uCT,q).rgb;float fi=texture2D(uCT,q*3.7+.21).g,ar=texture2D(uCT,q*.19+.4).b,th=.81-.99*cv*cv+(ar-.5)*.36*(1.-cv);
 float a=t0.r-(1.-fi)*mix(.20,.12,cv),cl=smoothstep(th,th+.055+cv*.10,a)*smoothstep(.0,.05,h);
 /* light: from the side of the sun, and from above. What stands higher in the picture is the top of the cloud */
 float s1=texture2D(uCT,q+uSD.xz*.020).r,s2=texture2D(uCT,q*(1.-.042*smoothstep(.80,.1,h))).r;
 if(uNight>.02){vec2 g=n.xz/(1.+n.y)*150.;vec2 id=floor(g);float s=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),t=fract(s*77.);vec2 o=fract(g)-.5-(vec2(t,fract(s*311.))-.5)*.6;
  c+=vec3(.9,.95,1.)*uNight*step(.955,s)*smoothstep(.16,.0,length(o))*(.35+.9*t*t)*(.75+.25*sin(uT*(1.+t*3.)+s*90.))*(1.-cl)*smoothstep(.02,.2,h);
  if(uAur>0.){vec3 e=vec3(0.);for(int i=0;i<7;i++){float z=.52+float(i)*.075;vec2 r=n.xz/max(n.y,.03)*z;float w=pn(r*.55+vec2(uT*.02,0.)),f=abs(pn(vec2(r.x*.35+w*1.5+uT*.012,r.y*.9+w)));float st=.55+.45*pn(vec2(r.x*3.+w*3.,uT*.15)*2.);e+=mix(vec3(.10,.95,.52),vec3(.55,.22,.85),float(i)/6.)*smoothstep(.13,.0,f)*st*exp(-float(i)*.28);}
   c+=e*.34*smoothstep(.05,.3,h)*(1.-smoothstep(.75,1.,h))*uAur*(1.-cl*.7);}}
 /* the veil: long combed threads of ice */
 {vec2 r=n.xz/(h+.20);float b=texture2D(uN,vec2(r.x*.8+r.y*.6,(r.y*.8-r.x*.6)*5.)*.045+vec2(uT*.0004,.2)).b*.62+texture2D(uN,vec2(r.x*.8+r.y*.6,(r.y*.8-r.x*.6)*3.)*.15+.5).b*.38;c=mix(c,mix(uS0,vec3(1.),.45),smoothstep(.50,.78,b+cv*.10)*.40*smoothstep(.05,.35,h)*(1.-uNight*.8));}
 float tk=smoothstep(th+.02,th+.36,a),sd=clamp((t0.r-s1)*2.8+.52,0.,1.),up=clamp((t0.r-s2)*4.6+.50,0.,1.);sd=mix(sd,up,.72*smoothstep(.70,.14,h));sd=clamp(sd+(fi-.5)*.24,0.,1.);
 vec3 hi=mix(uS3,vec3(1.),.72)*mix(1.02,.93,cv),lo=mix(uS0*.62,uS1*.72,.45)*mix(1.,.90,cv*cv);
 vec3 lit=mix(lo,hi,clamp(sd*(1.-tk*.46)+(1.-tk)*.34,0.,1.));lit=mix(lit,mix(uS0*.92,uS1*.9,.4),uNight*.7);/* the rim that the sun shines through */lit+=mix(uS3,vec3(1.),.5)*pow(m,10.)*(1.-tk)*.42;
 c=mix(c,lit,cl*mix(.96,.985,cv)*(1.-.62*smoothstep(.15,.0,h)));
 float disc=uNight>.5?smoothstep(.99962,.99976,m):smoothstep(.99935,.99965,m);c+=mix(uS3,vec3(1.),.4)*(pow(m,420.)*.55+pow(m,60.)*.16)*(1.-cl*.55);c=mix(c,vec3(1.,.995,.96),disc*(1.-cl*.45));gl_FragColor=vec4(c,.54);}`}));
 m.renderOrder=-2;m.frustumCulled=false;S.add(m);S.sky=m}

/* ================= Post: bloom, sun shafts, speed blur, grade ================= */
const RTZ=new T.DepthTexture(4,4,T.UnsignedIntType),RT=new T.WebGLRenderTarget(4,4,{samples:QL.ms,depthTexture:RTZ}),RO=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),RA=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),RB=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),RM=new T.WebGLRenderTarget(420,120,{samples:4});
const PC=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),PS=new T.Scene();quad.frustumCulled=false;PS.add(quad);
const pass=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const GU={ao:{value:RO.texture},ak:{value:0},px:{value:new T.Vector2()},z:{value:RTZ},t:{value:RT.texture},g:{value:RB.texture},mi:{value:RM.texture},mr:{value:new T.Vector4(0,0,0,0)},b:{value:0},k:{value:0},bo:{value:0},tb:{value:0},sp:{value:new T.Vector3()},c:{value:new T.Vector2(.5,.6)},sat:{value:.8},ts:v3(),th:v3()};
const PB=pass({t:GU.t,px:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 q=texture2D(t,u+o*px).rgb;float l=max(q.r,max(q.g,q.b));c+=q*smoothstep(.80,1.,l);}gl_FragColor=vec4(c*.25,1.);}`);
const PH=pass({t:{value:RA.texture},d:{value:new T.Vector2()},sp:GU.sp},`uniform sampler2D t;uniform vec2 d;uniform vec3 sp;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float w=.2*exp(-float(i*i)*.09);c+=(texture2D(t,u+d*float(i)).rgb+texture2D(t,u-d*float(i)).rgb)*w*.55;}
 if(d.y>0.&&sp.z>.01){vec2 s=(sp.xy-u)/18.;vec3 r=vec3(0.);float w=1.;vec2 p=u;for(int i=0;i<18;i++){p+=s;r+=texture2D(t,p).rgb*w;w*=.93;}c+=r*.052*sp.z*vec3(1.,.9,.75);}gl_FragColor=vec4(c,1.);}`);
/* where things meet: the shade in every corner, under stones, tufts, wheels and eaves, found from the depth of the picture itself. b = how far away, so that the shade can be smoothed without crossing an edge */
const PA=pass({z:GU.z,px:{value:new T.Vector2()},pj:{value:new T.Vector4()},nf:{value:new T.Vector2()},k:GU.k},`uniform highp sampler2D z;uniform vec2 px,nf;uniform vec4 pj;uniform float k;
/* read point by point with whole numbers: this picture has half as many points as the depth it looks at, so every fraction would fall exactly between two of them, and some chips would then draw stripes over flat ground */
ivec2 sz;float Z(ivec2 i){float d=texelFetch(z,clamp(i,ivec2(0),sz-1),0).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}vec3 P(ivec2 i){float d=Z(i);return vec3((((vec2(i)+.5)*px*2.-1.)+pj.zw)*pj.xy*d,-d);}
void main(){sz=textureSize(z,0);ivec2 c0=ivec2(gl_FragCoord.xy)*2;float d=Z(c0);float o=0.;if(d<140.){vec3 p=P(c0),a=P(c0+ivec2(1,0))-p,b=p-P(c0-ivec2(1,0)),c=P(c0+ivec2(0,1))-p,e=p-P(c0-ivec2(0,1));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
  float R=.42+d*.022,q=min(R/(d*pj.y*2.),.16),g=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
  for(int i=0;i<11;i++){float r=(float(i)+.6)/11.,w=g+float(i)*2.399;vec3 v=P(c0+ivec2(floor(vec2(cos(w)*pj.y/pj.x,sin(w))*q*r/px+.5)))-p;float l=length(v);o+=max(dot(v,n)/(l+.0001)-.10-d*.0006,0.)*smoothstep(R*1.5,R*.25,l);}
  o=clamp(o/11.*2.3,0.,1.)*smoothstep(140.,70.,d);}gl_FragColor=vec4(1.-o,min(d/140.,1.),0.,1.);}`);
const PF=pass(GU,`uniform sampler2D ao;uniform float ak;uniform vec2 px;uniform sampler2D t,g,mi;uniform float b,k,bo,sat,tb;uniform vec2 c;uniform vec3 ts,th;uniform vec4 mr;
 void main(){vec4 q=texture2D(t,u);vec3 o=q.rgb;float gn=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))+k));
 if(q.a>.5&&b>.002){vec2 d=u-c;float r=length(d);d*=b*smoothstep(.12,.62,r)*clamp((q.a-.54)*2.2,0.,1.);vec3 a=q.rgb;float w=1.;for(int i=0;i<9;i++){vec4 z=texture2D(t,u-d*((float(i)+gn)/9.));float e=step(.5,z.a);a+=z.rgb*e;w+=e;}o=a/w;}
 
 #ifdef FINE
 if(q.a>.5){/* a little of what a good lens gives: crisp edges */vec3 n4=texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb;o=max(o+clamp((q.rgb-n4*.25)*.42,-.07,.07),0.);
  vec4 c0=texture2D(ao,u);float s=c0.r*2.,w=2.;for(int i=0;i<8;i++){float a9=float(i)*.7854;vec4 e=texture2D(ao,u+vec2(cos(a9),sin(a9))*px*(i%2==0?2.6:4.2));float h=exp(-abs(e.g-c0.g)*(900.*(1.-c0.g)+60.));s+=e.r*h;w+=h;}s/=w;o*=mix(vec3(1.),mix(vec3(s*s,s*s*1.0,s*s*.98),vec3(s),.45),ak*(1.-smoothstep(.72,.98,dot(o,vec3(.3,.59,.11)))*.5));}
 #endif
 vec3 gl=texture2D(g,u).rgb;o+=gl*bo*(1.-o*.6);o*=1.+tb*.05;
 float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,sat);o=mix(o,o*o*(3.-2.*o),.30);o=mix(o*ts,o*th,smoothstep(.3,.8,l));
 o*=1.-.22*pow(length((u-.5)*vec2(.95,1.05)),2.6)*2.;
 if(mr.z>0.){vec2 m=(u-mr.xy)/mr.zw;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec2 e=min(m,1.-m)*vec2(3.5,1.);float r=min(e.x,e.y);o=mix(vec3(.05,.06,.08),texture2D(mi,vec2(1.-m.x,m.y)).rgb*.95,smoothstep(.02,.05,r));}}
 o+=(gn-.5)*.02;gl_FragColor=vec4(o,1.);}`);
/* the frame of the game. A phone held upright gets the whole frame turned a quarter, so that play is always sideways; at() and box() speak the frame's own coordinates */
let port=false,VW=1,VH=1,ROT=false;const sv=new T.Vector3(),APP=$('app'),at=e=>ROT?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY},box=e=>{const b=e.getBoundingClientRect();return ROT?{left:b.top,top:innerWidth-b.right,width:b.height,height:b.width}:{left:b.left,top:b.top,width:b.width,height:b.height}};
function size(){ROT=touch&&innerHeight>innerWidth;VW=ROT?innerHeight:innerWidth;VH=ROT?innerWidth:innerHeight;APP.style.cssText=ROT?`width:${VW}px;height:${VH}px;transform:translateX(${VH}px) rotate(90deg)`:'';APP.style.setProperty('--vw',VW/100+'px');APP.style.setProperty('--vh',VH/100+'px');/* how large the touch buttons are: by the screen, and by the choice in the settings */APP.style.setProperty('--k',Math.min(VW/620,(VH>560?1.3:VH<365?.95:1)*({s:.82,l:1.08}[SET.hud]||.93)).toFixed(3));const cl=APP.classList;cl.toggle('rot',ROT);cl.toggle('tc',touch);cl.toggle('fn',!touch);cl.toggle('big',VH>560);cl.toggle('nar',VW<760);cl.toggle('low',VH<400);pr=Math.min(devicePixelRatio||1,QL.pr,Math.max(.5,Math.sqrt(QL.mp*1e6/(VW*VH))));R.setPixelRatio(pr);R.setSize(VW,VH,false);port=VW<VH;cam.aspect=VW/VH;cam.fov=port?64:52;cam.updateProjectionMatrix();
 const v=R.getDrawingBufferSize(new T.Vector2());RT.setSize(v.x,v.y);const w=Math.max(2,v.x>>2),h=Math.max(2,v.y>>2);RA.setSize(w,h);RB.setSize(w,h);RO.setSize(Math.max(2,v.x>>1),Math.max(2,v.y>>1));PA.uniforms.px.value.set(1/v.x,1/v.y);GU.px.value.set(1/v.x,1/v.y);PB.uniforms.px.value.set(1/v.x,1/v.y)}
addEventListener('resize',size);
function full(m,to){quad.material=m;R.setRenderTarget(to);R.render(PS,PC)}
/* a graphics chip that cannot hand over the depth of a smoothed picture does without the contact shade */
let AOK=true,aoN=-1;function aoCheck(){aoN=RT.samples;const g=R.getContext(),bad=f=>{if(!f)return false;g.bindFramebuffer(g.FRAMEBUFFER,f);return g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE};while(g.getError());R.setRenderTarget(RT);R.clear();R.setRenderTarget(null);const p=R.properties.get(RT),b=bad(p.__webglFramebuffer)||bad(p.__webglMultisampledFramebuffer)||g.getError()!==0;R.resetState();if(b){AOK=false;RT.depthTexture=null;RT.dispose()}}
function draw(){if(AOK&&aoN!==RT.samples)aoCheck();R.info.reset();GU.k.value=(GU.k.value+.618)%1;R.setRenderTarget(RT);R.render(S,cam);
 if(QL.fx&&!AOK)GU.ak.value=0;else if(QL.fx){const e=cam.projectionMatrix.elements;PA.uniforms.pj.value.set(1/e[0],1/e[5],e[8],e[9]);PA.uniforms.nf.value.set(cam.near,cam.far);full(PA,RO);GU.ak.value=.95}
 if(PF.defines?.FINE!==(QL.fx?1:undefined)){PF.defines=QL.fx?{FINE:1}:{};PF.needsUpdate=true}
 if(QL.fx){/* sun on screen? shafts only when it is */sv.copy(cam.position).addScaledVector(SUN,400).project(cam);const on=sv.z<1&&Math.abs(sv.x)<1.4&&Math.abs(sv.y)<1.5;GU.sp.value.set(sv.x*.5+.5,sv.y*.5+.5,on&&LT.night<.5?glare.material.opacity*1.3*(1-sm(1,1.45,Math.max(Math.abs(sv.x),Math.abs(sv.y)))):0);
  full(PB,RA);PH.uniforms.t.value=RA.texture;PH.uniforms.d.value.set(1.4/RA.width,0);full(PH,RB);PH.uniforms.t.value=RB.texture;PH.uniforms.d.value.set(0,1.4/RA.height);full(PH,RA);GU.g.value=RA.texture;GU.bo.value=lerp(.62,1.25,LT.night)}else GU.bo.value=0;
 full(PF,null)}
