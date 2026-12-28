/* ================= Renderer and quality levels ================= */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.info.autoReset=false;
/* near: full-detail trees, far: any trees, b0: size of the finest ground tile */
const QUAL={high:{pr:2,ms:4,sh:2048,near:92,far:700,b0:8,fx:1,flakes:1,grass:1,meadow:136},mid:{pr:1.5,ms:4,sh:2048,near:66,far:560,b0:8,fx:1,flakes:.7,grass:.7,meadow:100},low:{pr:1,ms:0,sh:1024,near:44,far:430,b0:16,fx:0,flakes:.4,grass:.35,meadow:56}};
let QL=QUAL[SET.gfx]||QUAL.high,pr=Math.min(devicePixelRatio||1,QL.pr);

/* ================= Shared shader pieces ================= */
/* Every colour is written display-ready into one target, then graded in the post pass. The sky and the haze use one function. */
const v3=()=>({value:new T.Vector3()}),U={uT:{value:0},uX:{value:1.2},uN:{value:null},uLM:{value:null},uLN:{value:null},uLK:{value:0},uTM:{value:null},uTC:{value:new T.Vector3(0,0,1000)},uSh:v3(),uSD:v3(),uS0:v3(),uS1:v3(),uS2:v3(),uS3:v3(),uSK:{value:new T.Vector4()},uMist:v3(),uNight:{value:0},uAur:{value:0},uCl:{value:.5},uAmb:v3(),uWind:v3(),uCR:{value:null},uRLo:{value:new T.Vector3(.125,.135,.158)},
 uHT:{value:null},uDT:{value:null},uNM:{value:null},uWM:{value:null},uEye:v3(),uF0:{value:null},uF1:{value:null},uFC:v3(),uFR:{value:new T.Vector2(46,186)},uNC:v3(),uFar:{value:700},
 /* season: grass lush and dry, soil dark and light, far woods, ledges on rock, snow line [height, blend, dusting], how snowy, rain, mud, cloud shadows, height of the ploughed bank */
 uWQ:{value:null},uWL:{value:null},uGA:v3(),uGB:v3(),uSA:v3(),uSB:v3(),uFo:v3(),uLe:v3(),uSnw:v3(),uSno:{value:1},uWet:{value:0},uMud:{value:0},uCs:{value:0},uBk:{value:.5},uRain:{value:0},uWaC:v3(),uWLv:{value:0},uSun:v3(),uHem:v3()};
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
vec3 envL(vec3 d){vec3 c=pow(skyc(d),vec3(2.2))*.95;return c*mix(.38,1.,smoothstep(-.01,.14,d.y));}
`;
T.ShaderChunk.common+=`
uniform float uX;
vec3 tm(vec3 x){x*=uX;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);return pow(x,vec3(1./2.2));}
float gSun=1.,gAO=1.;vec3 gLit=vec3(0.),gDir=vec3(0.,1.,0.);
`;
{const c=T.ShaderChunk.lights_fragment_begin,k='getDirectionalLightInfo( directionalLight, directLight );',i=c.indexOf(k)+k.length,j=c.indexOf('RE_Direct(',i);
 T.ShaderChunk.lights_fragment_begin=c.slice(0,i)+'directLight.color*=gSun;'+c.slice(i,j)+'gLit=directLight.color;gDir=directLight.direction;'+c.slice(j)}
/* headlights throw their light far down the road instead of burning a spot at the bumper */
{const k='getSpotLightInfo( spotLight, geometryPosition, directLight );';T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(k,k+'{float d=length(spotLight.position-geometryPosition);directLight.color*=(.06+.94*smoothstep(3.,30.,d))*(1.-smoothstep(80.,165.,d));}')}
Object.assign(T.ShaderChunk,{tonemapping_fragment:'gl_FragColor.rgb=tm(gl_FragColor.rgb);',colorspace_fragment:'',aomap_fragment:'reflectedLight.indirectDiffuse*=gAO;',
 fog_pars_vertex:'#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogD;\n#endif',
 fog_vertex:'#ifdef USE_FOG\nvFogDepth=length(mvPosition.xyz);vFogD=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif',
 fog_pars_fragment:'#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogD;uniform float fogDensity;\n'+SKY+'\n#endif',
 fog_fragment:'#ifdef USE_FOG\nvec3 fd=normalize(vFogD);float fm=uMist.z*exp(-max(cameraPosition.y+vFogD.y*.6-uMist.x,0.)*uMist.y),ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth-fm*max(vFogDepth-14.,0.)*.0042);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyc(vec3(fd.x,max(fd.y,0.)*.5,fd.z)),ff);\n#ifdef OPAQUE\ngl_FragColor.a=mix(1.,.56,smoothstep(30.,170.,vFogDepth));\n#endif\n#endif'});

/* tiling noise baked once: rg = slope, b = height */
rnd=rng(56);shuffle();
const NTH=new Float32Array(65536),NT=(()=>{const n=256,h=new Float32Array(n*n),d=new Uint8Array(n*n*4),f=t=>t*t*t*(t*(t*6-15)+10),g=(X,Y,a,b,p,i,j)=>{const q=PM[PM[((X+i)%p+p)%p]+((Y+j)%p+p)%p];return GX[q]*(a-i)+GY[q]*(b-j)},
  tn=(x,y,p)=>{const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,u=f(a);return lerp(lerp(g(X,Y,a,b,p,0,0),g(X,Y,a,b,p,1,0),u),lerp(g(X,Y,a,b,p,0,1),g(X,Y,a,b,p,1,1),u),f(b))};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=1;for(const p of[6,13,27,55]){v+=a*tn(x/n*p,y/n*p,p);a*=.52}h[y*n+x]=v}
 NTH.set(h); for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,w=(i,j)=>h[((y+j+n)%n)*n+(x+i+n)%n];
  d[k]=clamp(128+(w(1,0)-w(-1,0))*900,0,255);d[k+1]=clamp(128+(w(0,1)-w(0,-1))*900,0,255);d[k+2]=clamp(128+w(0,0)*150,0,255);d[k+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
U.uN.value=NT;
const smp=(u,v)=>{const X=Math.floor(u),Y=Math.floor(v),a=u-X,b=v-Y,x0=X&255,x1=(X+1)&255,y0=(Y&255)<<8,y1=((Y+1)&255)<<8,p=NTH[y0+x0],q=NTH[y1+x0],m=p+(NTH[y0+x1]-p)*a;return m+(q+(NTH[y1+x1]-q)*a-m)*b};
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
const STRATA=(ro,wn)=>`{rq=vec2(abs(${wn}.x)>abs(${wn}.z)?vW.y:vW.x,wp.y)+(texture2D(uN,vW*.005).b-.5)*vec2(15.,10.);float s1=texture2D(uN,rq*vec2(.021,.0075)).b;r1=texture2D(uN,rq*vec2(.052,.030));r2=texture2D(uN,rq*vec2(.19,.12)+.4);
 ro=${ro};float ly=sin((wp.y+rq.x*.22+r1.b*5.)*.95)*.5+.5;
 vec3 rc=mix(vec3(.034,.034,.038),vec3(.135,.124,.118),clamp(r1.b*.9+r2.b*.55-.35+ly*.16,0.,1.));rc=mix(rc,vec3(.12,.085,.06),smoothstep(.55,.8,n3.b)*.35);
 rc=mix(rc,uLe*mix(.8,1.1,n1.b),smoothstep(.62,.78,r1.b*.42+(r2.b-.5)*.25*fade+${wn}.y*.62)*.8);diffuseColor.rgb=mix(diffuseColor.rgb*mix(.86,1.06,n1.b),rc,ro);sn*=1.-ro;}`;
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
const TOPN='vec4 n1=texture2D(uN,vW*.13),n2=texture2D(uN,vW*.47+.31),n3=texture2D(uN,vW*.017);float fade=exp(-vFogDepth*.02),ro=0.,ic=0.,sn=uSno;vec2 rq=vec2(0.);vec4 r1=vec4(.5),r2=vec4(.5);';
const ROCKN='if(ro>.01){vec2 t=normalize(vec2(-wn.z,wn.x)+1e-4);vec2 q=(r1.rg-.5)*1.9+(r2.rg-.5)*1.5*exp(-vFogDepth*.006);normal=normalize(normal-ro*(viewMatrix*vec4(t.x*q.x,q.y,t.y*q.x,0.)).xyz);}';
const KIND={
 rock:{decl:'uniform vec3 uGA,uGB;uniform sampler2D uWQ;',color:`vec3 wp=cameraPosition+vFogD,wn=normalize((vec4(vNormal,0.)*viewMatrix).xyz);shade(wp,1.);vec2 vW=wp.xz;${TOPN}if(uSno<.5)diffuseColor.rgb=mix(vec3(.20,.19,.175)*mix(.6,1.35,n2.b),mix(uGA,uGB,.7)*.9,smoothstep(.55,.75,n1.b*.6+wn.y*.3)*(1.-texture2D(uWQ,${uvH('vW')}).r*.8));if(uSno<.5){float q=smoothstep(.12,.5,texture2D(uWQ,${uvH('vW')}).a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.19,.105)*mix(.6,1.4,n2.b),q*.85);}${STRATA('smoothstep(.62,.38,wn.y+(n2.b-.5)*.7+(n1.b-.5)*.4)','wn')}${DRIFTS}`,
  normal:`{vec2 g=(n1.rg-.5)*.75+(n2.rg-.5)*.7*fade*1.8;g*=1.-ro*.7;normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz);${ROCKN}}`,light:GLISTEN},
 land:{decl:'uniform sampler2D uCR,uNM,uF0,uF1,uWQ;uniform vec3 uRLo,uFC,uGA,uGB,uSA,uSB,uFo,uSnw;uniform vec2 uFR;uniform float uFar,uWet,uMud;varying float vAmp;varying vec2 vBk;',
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
 {vec4 wq=texture2D(uWQ,${uvH('vW')}),n4=texture2D(uN,vW*1.7+.13);float dry=clamp(wq.r+(n3.b-.5)*.5,0.,1.),sand=smoothstep(.22,.62,wq.g+(n1.b-.5)*.22);
 vec3 c=mix(uGA,uGB,clamp(dry*.95+(n1.b-.5)*.55+(n3.b-.5)*.5-wq.b*.45+.18,0.,1.))*mix(.62,1.32,mix(.5,n4.b,fade))*mix(.80,1.18,n2.b);
 vec3 so=mix(uSA,uSB,clamp(n1.b*.7+n2.b*.5-.1+dry*.3,0.,1.))*mix(.75,1.22,mix(.5,n4.b,fade));
 c=mix(c,so,smoothstep(.52,.74,(1.-wn.y)*1.5+dry*.30+st*.42+wm.g*.10+(n2.b-.5)*.55+(n1.b-.5)*.45+.10));c=mix(c,vec3(.075,.052,.030)*mix(.7,1.4,n2.b),wm.g*.42);
 if(st>.01){float pb=smoothstep(.50,.60,n4.b*.62+n2.b*.42+st*.14);c=mix(c,mix(vec3(.12,.115,.11),vec3(.31,.30,.28),n1.b)*mix(.55,1.35,n4.r),pb*smoothstep(0.,.3,st));}
 /* red clay: soft bands of rust, ochre and bone, washed by the rain */
 rd=smoothstep(.12,.62,wq.a+(n1.b-.5)*.22);if(rd>0.){float hh=wp.y*.42+(n3.b-.5)*5.+(n1.b-.5)*1.1,b1=fract(hh*.21),b2=fract(hh*.093+.3);vec3 k=mix(vec3(.40,.135,.060),vec3(.56,.255,.115),smoothstep(.2,.8,b2));k=mix(k,vec3(.60,.44,.31),smoothstep(.70,.80,b1)*smoothstep(1.,.92,b1)*.85);k=mix(k,vec3(.26,.10,.085),smoothstep(.30,.38,b1)*smoothstep(.56,.46,b1)*.6);k*=mix(.70,1.22,mix(.5,n4.b,fade))*mix(.85,1.12,n2.b);c=mix(c,k,rd*(1.-.35*smoothstep(.62,.80,wn.y+n2.b*.25)*(1.-dry)));so=mix(so,k*.95,rd);}
 vec3 sc=mix(vec3(.50,.375,.225),vec3(.52,.27,.13),rd)*mix(.86,1.10,n1.b);
 #ifndef LOWQ
 sc*=1.+.07*fade*sin(dot(vW,vec2(3.4,2.1))+(n1.b-.5)*10.+(n3.b-.5)*22.);
 #endif
 c=mix(c,sc,sand);
 vec3 du=mix(uSA*.62,uSB*1.06,clamp(rt.b*1.2-.14,0.,1.))*mix(.80,1.16,n2.b)*mix(.9,1.1,n4.b);du=mix(du,sc*mix(.62,.96,rt.b),max(sand,rd*.9));du=mix(du,so*.9,st*.5);if(st>.01){float pb=smoothstep(.46,.58,n4.b*.62+n2.b*.42+st*.12-.03);du=mix(du,mix(vec3(.13,.12,.11),vec3(.30,.28,.25),n1.b)*mix(.5,1.35,n4.r),pb*smoothstep(0.,.35,st)*.85);}c=mix(c,du,rt.a*.94);
 /* mud: wet brown, with water standing where wheels have dug */
 mu=smoothstep(.22,.55,bg*uMud+(n1.b-.5)*.42+(n2.b-.5)*.16)*step(.001,bg);pud=smoothstep(.50,.62,bg*uMud*.62+(.5-n1.b)*.62+(.5-n3.b)*.25+rt.a*(1.-rt.b)*.34)*mu;c=mix(c,mix(vec3(.052,.034,.019),vec3(.115,.078,.046),n4.b*.6+n2.b*.4)*mix(.8,1.2,rt.b),mu);c=mix(c,vec3(.017,.013,.009),pud);
 /* rain darkens and glazes bare earth */
 mu=max(mu,uWet*.5*rt.a);c*=1.-.30*uWet;
 float sh=smoothstep(.20,.46,wm.b);c=mix(c,mix(vec3(.070,.062,.050),vec3(.20,.185,.16),smoothstep(.35,.7,n4.b*.6+n2.b*.4)),sh*.88);diffuseColor.rgb=c;sn=0.;}
 #endif
 ${STRATA('smoothstep(.0,.13,(1.-wn.y)*1.5+(s1-.5)*1.15+(r1.b-.5)*.7-.47)*(1.-rt.a)*(1.-rd*.9)','wn')}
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
  normal:`{vec2 g=(n1.rg-.5)*.75+(n2.rg-.5)*.7*fade+(n3.rg-.5)*.45;g*=mix(1.,.42,rt.a);g=g*(1.-ic*.93)*(1.-ro*.7)*(1.-mu*.55)+(rt.rg-.5)*3.2*exp(-vFogDepth*.010)*(1.-ic*.8);
 #ifdef GREEN
 g+=(texture2D(uN,vW*1.7+.13).rg-.5)*fade*(.55+.9*st)*(1.-mu)*(1.-ro);g*=1.-pud;sl*=1.-pud*.92;
 #endif
normal=normalize((viewMatrix*vec4(-sl.x-g.x,1.,-sl.y-g.y,0.)).xyz);${ROCKN}}`,
  light:GLISTEN,
  out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);float fr=pow(1.-max(dot(V,normal),0.),5.),k=ic*(.05+.95*fr)+(1.-ic)*(.02+.98*fr)*.5*rt.a*(1.-rt.b)*uSno+pud*(.05+.95*fr)+(mu-pud*mu)*(.025+.75*fr)*.16;
 outgoingLight=mix(outgoingLight,envL(Rw),min(k,1.)*gAO)+gLit*(pow(max(dot(Rv,gDir),0.),520.)*1.6+pow(max(dot(Rv,gDir),0.),40.)*.045)*(ic+.2*rt.a*(1.-rt.b)*uSno+pud+mu*.16);
 if(wa>0.){vec3 r=envL(vec3(Rw.x,max(Rw.y,.05),Rw.z));outgoingLight=mix(outgoingLight,mix(vec3(.010,.030,.034),r,.10+.75*fr),wa);}}`},
 tree:{color:'shade(cameraPosition+vFogD,.75);',light:'reflectedLight.directDiffuse+=diffuseColor.rgb*gLit*RECIPROCAL_PI*max(0.,.25-dot(normal,gDir)*.9)*.55*vec3(1.1,1.05,.7);'},
 thing:{color:'shade(cameraPosition+vFogD,.8);'},plain:{}};
const VERT={inst:'vec3 transformed=position;',far:'vec3 transformed=position;',
 /* one tile of ground: a 16 x 16 grid placed by aN (x, z, size, reach); odd vertices slide onto the coarser grid before the next size takes over */
 land:`vec2 g=position.xz,wp=aN.xy+g*aN.z;float dE=distance(wp,uEye.xz),k=clamp((dE/aN.w-.76)/.22,0.,1.);wp-=fract(g*8.)*2.*aN.z/16.*k;vec2 hh=land2(wp);float df=smoothstep(190.,110.,dE);vAmp=hh.y;vBk=vec2(0.);
 vec3 transformed=vec3(wp.x,hh.x,wp.y);if(df>0.){transformed.y+=(hh.y*drift(wp*2.3)+bank(wp))*df;if(dE<90.)vBk=vec2(bank(wp+vec2(.45,0.))-bank(wp-vec2(.45,0.)),bank(wp+vec2(0.,.45))-bank(wp-vec2(0.,.45)))/.9;}`,
 tree:'vec3 transformed=position;{float b=instanceMatrix[3].x*.7+instanceMatrix[3].z,a=position.y*position.y*.00055*(1.+uWind.z*.12);transformed.x+=sin(uT*(1.1+uWind.z*.05)+b)*a;transformed.z+=cos(uT*1.4+b*1.3)*a*.7;}',
 /* distant trees: hidden where the detailed ones stand, rising out of the ground at the far edge */

 /* the meadow: a carpet of tufts that is always around the camera; each finds its own place, height and colour from the land maps */
 grass:`vec3 transformed=vec3(0.);{float n=uGr.x,sp=uGr.y;vec2 c=floor(uEye.xz/sp),id=c+mod(aG.xy-c+n*.5,n)-n*.5,q=mod(id,977.);vec4 h=fract(sin(vec4(dot(q,vec2(12.99,78.23)),dot(q,vec2(39.35,11.14)),dot(q,vec2(73.16,52.24)),dot(q,vec2(27.17,61.7))))*vec4(43758.5,22578.1,19642.3,31415.9));
  vec2 p=(id+.5+(h.xy-.5)*.95)*sp;float d=distance(p,uEye.xz),R=n*sp*.5;vec4 w=textureLod(uWM,${uvG('p')},0.),s=textureLod(uWQ,${uvH('p')},0.),f=textureLod(uF0,p/128.,0.);
  float k=smoothstep(R*.98,R*.66,d)*(1.-smoothstep(.10,.26,w.b))*(1.-smoothstep(.10,.40,s.g))*(1.-.9*smoothstep(.25,.7,f.a))*(1.-smoothstep(.54,.70,w.a)*.85)*(1.-smoothstep(.40,.15,w.a)*.55)*smoothstep(1.,3.2,w.r*32.)*(1.-.5*w.g);
  vec2 hh=land2(p);float y=hh.x,sl=length(textureLod(uNM,${uvG('p')},0.).rg);k*=1.-smoothstep(.45,.75,sl);k*=1.-smoothstep(uSnw.x-20.,uSnw.x+uSnw.y*.6,y);float dry=s.r;k*=step(h.z,1.05-dry*.45);k*=1.-.85*smoothstep(.55,1.35,(uEye.y-y)/max(d,.1));
  y+=hh.y*drift(p*2.3)+bank(p);float a=h.w*6.283,ca=cos(a),sa=sin(a),sc=k*(.15+.30*h.z*h.z)*(1.-.25*dry)*(.75+.6*s.b),fl=step(1.-uGr.z,h.w)*step(h.y,.8);sc*=1.+fl*.55;vec3 o=position;o.xz=vec2(ca*o.x+sa*o.z,ca*o.z-sa*o.x)*mix(2.6,.9,fl);
  o.x+=o.y*o.y*(.16+.10*sin(uT*(1.4+uWind.z*.12)+p.x*.6+p.y*.35))*(.5+uWind.z*.06);transformed=vec3(p.x,y-.03,p.y)+o*sc;if(k<.05)transformed=vec3(p.x,-900.,p.y);
  vGc=mix(mix(uGA,uGB,clamp(dry*.95+(h.z-.5)*.5-s.b*.45+.24,0.,1.))*(.85+.4*h.x),vec3(1.),fl);vGu=fl;}`,
 wood:'vec3 transformed=position;{vec2 o=instanceMatrix[3].xz;transformed*=step(uNC.z,distance(o,uNC.xy))*smoothstep(uFar,uFar*.86,distance(o,uEye.xz));}'};
function fx(m,kind='plain',o={}){const k=KIND[kind]||{},vert=o.vert||{land:'land',tree:'tree'}[kind];
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u);
  if(vert)s.vertexShader=GL+'uniform vec3 uWind,uEye,uNC;uniform float uFar;\n'+(vert==='land'||vert==='grass'?GEO:'')+(vert==='grass'?'attribute vec2 aG;uniform sampler2D uWQ,uF0,uNM;uniform vec3 uGr,uGA,uGB,uSnw;varying vec3 vGc;varying float vGu;\n':'')+(vert==='land'?'attribute vec4 aN;varying float vAmp;varying vec2 vBk;\n':'')+s.vertexShader.replace('#include <begin_vertex>',VERT[vert]);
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
const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),beam=new T.SpotLight('#ffe3b4',0,170,.56,.9,1);
const SHR=62;sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-SHR,right:SHR,top:SHR,bottom:-SHR,near:1,far:300});sun.shadow.bias=-.0007;sun.shadow.normalBias=.09;
S.add(hemi,sun,sun.target);
const sx=new T.Vector3(),sy=new T.Vector3();
S.add(beam,beam.target);let LT=null;
function setLight(l){LT=l;SUN.set(...l.sv).normalize();sx.crossVectors(V3Y,SUN).normalize();sy.crossVectors(SUN,sx);
 sun.color.setRGB(...l.sc);sun.intensity=l.sp;hemi.color.setRGB(...l.h0);hemi.groundColor.setRGB(...l.h1);hemi.intensity=l.hp;S.fog.density=l.fog;
 U.uSun.value.set(...l.sc).multiplyScalar(l.sp);U.uHem.value.set(...l.h0).multiplyScalar(l.hp);U.uCs.value=SN().cs*(1-l.night)*sm(1.5,3.5,l.sp);U.uRain.value=l.rain||0;U.uSD.value.copy(SUN);l.sky.forEach((c,i)=>U['uS'+i].value.set(...c));U.uSK.value.set(...l.gk,0,0);U.uMist.value.set(...l.mist);U.uX.value=l.exp;U.uCl.value=l.cloud;U.uNight.value=l.night;U.uAur.value=l.aurora;
 const a=lerp(.8,.40,l.night);U.uAmb.value.set(a*lerp(1,l.sky[0][0],.5),a*lerp(1,l.sky[0][1],.5),a*lerp(1,l.sky[0][2],.4));U.uWind.value.set(.8,.6,l.wind);
 beam.intensity=150*headOn()*(isW()?1:2.3)*(1+[0,.8,.9,.45,1.4][me.cf.lt||0]);GU.sat.value=l.sat;GU.ts.value.set(...l.ts);GU.th.value.set(...l.th)}
const V3Y=new T.Vector3(0,1,0),headOn=()=>sm(.25,.7,LT.night)+(LT.flakes>.7?.25:0);
/* sky: two layers of drifting cloud, sun or moon, stars and northern lights at night */
{const m=new T.Mesh(new T.SphereGeometry(3000,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:GL+SKY+`varying vec3 d;uniform float uCl,uNight,uAur;
 void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec2 p=n.xz/(h+.16);
 float a=0.,k=.55;vec2 q=p*1.5+vec2(uT*.018,uT*.007);for(int i=0;i<4;i++){a+=k*pn(q+a*.6);q=q*2.1+3.7;k*=.5;}
 float b=pn(p*vec2(.9,3.2)+vec2(uT*.03,4.))*.6+pn(p*vec2(2.6,7.)+9.)*.4; /* high thin streaks */
 vec3 c=skyc(n);float m=max(dot(n,uSD),0.),cv=uCl,cl=smoothstep(.36-cv*.72,.72-cv*.45,a)*smoothstep(.02,.22,h);
 if(uNight>.02){vec2 g=n.xz/(1.+n.y)*150.;vec2 id=floor(g);float s=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),t=fract(s*77.);vec2 o=fract(g)-.5-(vec2(t,fract(s*311.))-.5)*.6;
  c+=vec3(.9,.95,1.)*uNight*step(.955,s)*smoothstep(.16,.0,length(o))*(.35+.9*t*t)*(.75+.25*sin(uT*(1.+t*3.)+s*90.))*(1.-cl)*smoothstep(.02,.2,h);
  if(uAur>0.){vec3 e=vec3(0.);for(int i=0;i<7;i++){float z=.52+float(i)*.075;vec2 r=n.xz/max(n.y,.03)*z;float w=pn(r*.55+vec2(uT*.02,0.)),f=abs(pn(vec2(r.x*.35+w*1.5+uT*.012,r.y*.9+w)));float st=.55+.45*pn(vec2(r.x*3.+w*3.,uT*.15)*2.);e+=mix(vec3(.10,.95,.52),vec3(.55,.22,.85),float(i)/6.)*smoothstep(.13,.0,f)*st*exp(-float(i)*.28);}
   c+=e*.34*smoothstep(.05,.3,h)*(1.-smoothstep(.75,1.,h))*uAur*(1.-cl*.7);}}
 vec3 lit=mix(uS0*1.06,mix(uS3,vec3(1.),.45),pow(m,3.));lit*=1.-.15*smoothstep(.2,.7,a)*(1.-pow(m,8.)); /* thicker cloud is greyer, its sunward edge glows */
 c=mix(c,lit,cl*mix(.62,.8,cv));c=mix(c,lit*1.03,smoothstep(.12,.5,b)*.3*(1.-cl)*smoothstep(.05,.4,h)*(1.-uNight));
 float disc=uNight>.5?smoothstep(.99962,.99976,m):smoothstep(.99935,.99965,m);c+=mix(uS3,vec3(1.),.4)*(pow(m,420.)*.55+pow(m,60.)*.16)*(1.-cl*.45);c=mix(c,vec3(1.,.995,.96),disc*(1.-cl*.35));gl_FragColor=vec4(c,.54);}`}));
 m.renderOrder=-2;m.frustumCulled=false;S.add(m);S.sky=m}

/* ================= Post: bloom, sun shafts, speed blur, grade ================= */
const RT=new T.WebGLRenderTarget(4,4,{samples:QL.ms}),RA=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),RB=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),RM=new T.WebGLRenderTarget(420,120,{samples:4});
const PC=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),PS=new T.Scene();quad.frustumCulled=false;PS.add(quad);
const pass=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const GU={t:{value:RT.texture},g:{value:RB.texture},mi:{value:RM.texture},mr:{value:new T.Vector4(0,0,0,0)},b:{value:0},k:{value:0},bo:{value:0},tb:{value:0},sp:{value:new T.Vector3()},c:{value:new T.Vector2(.5,.6)},sat:{value:.8},ts:v3(),th:v3()};
const PB=pass({t:GU.t,px:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 q=texture2D(t,u+o*px).rgb;float l=max(q.r,max(q.g,q.b));c+=q*smoothstep(.80,1.,l);}gl_FragColor=vec4(c*.25,1.);}`);
const PH=pass({t:{value:RA.texture},d:{value:new T.Vector2()},sp:GU.sp},`uniform sampler2D t;uniform vec2 d;uniform vec3 sp;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float w=.2*exp(-float(i*i)*.09);c+=(texture2D(t,u+d*float(i)).rgb+texture2D(t,u-d*float(i)).rgb)*w*.55;}
 if(d.y>0.&&sp.z>.01){vec2 s=(sp.xy-u)/18.;vec3 r=vec3(0.);float w=1.;vec2 p=u;for(int i=0;i<18;i++){p+=s;r+=texture2D(t,p).rgb*w;w*=.93;}c+=r*.052*sp.z*vec3(1.,.9,.75);}gl_FragColor=vec4(c,1.);}`);
const PF=pass(GU,`uniform sampler2D t,g,mi;uniform float b,k,bo,sat,tb;uniform vec2 c;uniform vec3 ts,th;uniform vec4 mr;
 void main(){vec4 q=texture2D(t,u);vec3 o=q.rgb;float gn=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))+k));
 if(q.a>.5&&b>.002){vec2 d=u-c;float r=length(d);d*=b*smoothstep(.12,.62,r)*clamp((q.a-.54)*2.2,0.,1.);vec3 a=q.rgb;float w=1.;for(int i=0;i<9;i++){vec4 z=texture2D(t,u-d*((float(i)+gn)/9.));float e=step(.5,z.a);a+=z.rgb*e;w+=e;}o=a/w;}
 vec3 gl=texture2D(g,u).rgb;o+=gl*bo*(1.-o*.6);o*=1.+tb*.05;
 float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,sat);o=mix(o,o*o*(3.-2.*o),.30);o=mix(o*ts,o*th,smoothstep(.3,.8,l));
 o*=1.-.36*pow(length((u-.5)*vec2(.95,1.05)),2.6)*2.;
 if(mr.z>0.){vec2 m=(u-mr.xy)/mr.zw;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec2 e=min(m,1.-m)*vec2(3.5,1.);float r=min(e.x,e.y);o=mix(vec3(.05,.06,.08),texture2D(mi,vec2(1.-m.x,m.y)).rgb*.95,smoothstep(.02,.05,r));}}
 o+=(gn-.5)*.02;gl_FragColor=vec4(o,1.);}`);
/* the frame of the game. A phone held upright gets the whole frame turned a quarter, so that play is always sideways; at() and box() speak the frame's own coordinates */
let port=false,VW=1,VH=1,ROT=false;const sv=new T.Vector3(),APP=$('app'),at=e=>ROT?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY},box=e=>{const b=e.getBoundingClientRect();return ROT?{left:b.top,top:innerWidth-b.right,width:b.height,height:b.width}:{left:b.left,top:b.top,width:b.width,height:b.height}};
function size(){ROT=touch&&innerHeight>innerWidth;VW=ROT?innerHeight:innerWidth;VH=ROT?innerWidth:innerHeight;APP.style.cssText=ROT?`width:${VW}px;height:${VH}px;transform:translateX(${VH}px) rotate(90deg)`:'';APP.style.setProperty('--vw',VW/100+'px');APP.style.setProperty('--vh',VH/100+'px');const cl=APP.classList;cl.toggle('rot',ROT);cl.toggle('tc',touch);cl.toggle('fn',!touch);cl.toggle('big',VH>560);cl.toggle('nar',VW<760);R.setPixelRatio(pr);R.setSize(VW,VH,false);port=VW<VH;cam.aspect=VW/VH;cam.fov=port?64:52;cam.updateProjectionMatrix();
 const v=R.getDrawingBufferSize(new T.Vector2());RT.setSize(v.x,v.y);const w=Math.max(2,v.x>>2),h=Math.max(2,v.y>>2);RA.setSize(w,h);RB.setSize(w,h);PB.uniforms.px.value.set(1/v.x,1/v.y)}
addEventListener('resize',size);
function full(m,to){quad.material=m;R.setRenderTarget(to);R.render(PS,PC)}
function draw(){R.info.reset();GU.k.value=(GU.k.value+.618)%1;R.setRenderTarget(RT);R.render(S,cam);
 if(QL.fx){/* sun on screen? shafts only when it is */sv.copy(cam.position).addScaledVector(SUN,400).project(cam);const on=sv.z<1&&Math.abs(sv.x)<1.4&&Math.abs(sv.y)<1.5;GU.sp.value.set(sv.x*.5+.5,sv.y*.5+.5,on&&LT.night<.5?glare.material.opacity*1.3*(1-sm(1,1.45,Math.max(Math.abs(sv.x),Math.abs(sv.y)))):0);
  full(PB,RA);PH.uniforms.t.value=RA.texture;PH.uniforms.d.value.set(1.4/RA.width,0);full(PH,RB);PH.uniforms.t.value=RB.texture;PH.uniforms.d.value.set(0,1.4/RA.height);full(PH,RA);GU.g.value=RA.texture;GU.bo.value=lerp(.62,1.25,LT.night)}else GU.bo.value=0;
 full(PF,null)}
