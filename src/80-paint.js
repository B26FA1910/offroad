/* ================= What a vehicle can wear, and the surfaces it is made of ================= */
/* the garage lists. Everything bolted on can be seen on the car and felt on the trail */
const RIMS=['wagon','steel','lock','six','mesh','turbo','multi'],TYRES={at:{r:0,w:0},mt:{r:.020,w:.018},claw:{r:.040,w:.026},ice:{r:.020,w:.018},big:{r:.080,w:.045}};
/* by family: white to black, red, orange and yellow, green, blue, violet and pink, earth */
const PAINTS=['#ffffff','#f3f1ea','#d9dcdc','#a9afb4','#7d8790','#5f6060','#3a3f45','#23292f','#101316',
 '#ff2b2b','#c4121a','#a5161b','#7a0f16','#4a0d14','#ff6a13','#e2541c','#c94a12','#ffc21f','#e0a312','#fff04a',
 '#b8f03a','#4fd13a','#1f9a4a','#1d6b45','#1d4a37','#12291f','#66703f','#8b8f5a','#7ff0d0','#1597a5','#0d5a66',
 '#7fc4e8','#2f8fe6','#1b4fa8','#123a7d','#0f1a33','#3e5c74','#a98be0','#7a3fd1','#5a3391','#2e1a4d','#ff5fa8','#d81b72','#f2b6c6',
 '#e8ddc4','#b79f74','#a8792f','#8a5a2b','#6d2a1c','#3b261b'],RIMC=['#b9a577','#c9ced3','#15181c','#8a6a34','#e8ebea','#9c1b1b','#5a5f66','#6b7a3a','#d99a1e','#e2541c','#1b4fa8','#1597a5','#4fd13a','#7a3fd1','#d81b72','#ffc21f'];
/* what the coat is: how rough it is, how much of a mirror, how much flake is in it, and its trick: 1 pearl, 2 changes with the angle, 3 woven carbon */
const FINS={gloss:[0,0,0,0],matte:[1,0,0,0],satin:[.55,0,0,0],metal:[0,.20,1,0],pearl:[0,.05,.35,1],cham:[0,.16,.30,2],chrome:[0,1,0,0],steel:[.55,.80,0,0],carbon:[0,0,0,3]};
/* bolt-on parts by place: which styles there are and what they cost */
/* what only changes the looks costs next to nothing; what helps the car has a price */
const PARTS={fb:[0,9e4,12e4,8e4,1e5],rb:[0,7e4,8e4,9e4],rf:[0,8e3,12e3,18e3,15e4],lt:[0,8e4,9e4,4e4,14e4],hd:[0,5e4,8e3,4e3],fl:[0,6e3,9e3],sd:[0,12e4,9e4],gl:[0,3e3,3e3,4e3,4e3]},PK=Object.keys(PARTS);
const NEWC=(id='shonkhor')=>({id,col:'#1d4a37',col2:'#d9dcdc',fin:'gloss',wrap:'none',stk:1,rim:'steel',rimc:RIMC[2],tyre:'mt',kc:'#14171a',lc:'#fff1cf',fb:0,rb:0,rf:0,lt:0,hd:0,fl:0,sd:0,gl:1,up:{}});
const H3=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3d(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* flags: 0 rubber, plastic, painted steel  1 paint  2 second colour or rim  3 black glass  4 tail lamp  5 lamp  6 bright metal  7 amber  8 powder-coated kit
   vA: how much open sky the spot sees, how sharp the edge is. uGe [axle height, front axle, rear axle, arch radius], uFl [squareness, start of the flare, black or painted], uDn dents [place, depth] */
KIND.car={decl:'uniform float uNight,uWet,uS,uBrk,uHd,uRv,uCoz,uWr,uLo;uniform vec3 uPnt,uStr,uDirt,uFl,uKit;uniform vec4 uGe,uFin;uniform vec2 uSag;uniform sampler2D uDt,uLv,uWe;varying vec3 vO,vN;varying float vP,vDn;varying vec2 vA;\n'+H3+`
 /* the wear picture laid on from three sides */
 vec4 wear(vec3 p,vec3 n,float k){vec3 w=max(abs(n)-.28,0.);w*=w;w/=w.x+w.y+w.z+1e-4;vec4 a=texture2D(uWe,p.zy*vec2(k,-k)),b=texture2D(uWe,p.xz*k+.37),c=texture2D(uWe,p.xy*vec2(k,-k)+.61);b.b=0.;return a*w.x+b*w.y+c*w.z;}
`,
 color:`shade(cameraPosition+vFogD,.8);float is1=step(.5,vP)*step(vP,1.5),is2=step(1.5,vP)*step(vP,2.5),is3=step(2.5,vP)*step(vP,3.5),is4=step(3.5,vP)*step(vP,4.5),is5=step(4.5,vP)*step(vP,5.5),is6=step(5.5,vP)*step(vP,6.5),is7=step(6.5,vP)*step(vP,7.5),is9=step(8.5,vP),is8=step(7.5,vP)-is9,gapN=0.,rust=0.,wetM=0.;vec3 aN=abs(vN);
 vec4 W1=wear(vO,vN,.93),W2=wear(vO+vec3(.13,.47,.21),vN,.27);float g1=W1.g,g2=W1.a,g3=W2.g;
 diffuseColor.rgb*=mix(vec3(1.),uPnt,is1)*mix(vec3(1.),uStr,is2)*mix(vec3(1.),uKit,is8);is1+=is2;float isP=is1;
 #ifndef WHEEL
 if(is1>.5){vec2 px=vec2(1./2048.,1./1536.),q,l;float top=0.;
  if(aN.x>.60){q=vec2((vO.z+2.8)*365.,(2.25-vO.y)*365.);l=vec2((vO.z+2.8)*360.,(1.95-vO.y)*360.+(vO.x>0.?576.:0.));}
  else if(vN.y>.55){top=1.;l=vec2((vO.z+2.8)*360.,(vO.x+1.)*360.+1152.);q=vO.z<uCoz?vec2(1464.+abs(vO.x)*365.,804.+(vO.z+2.8)*365.):vec2((vO.z+2.8)*365.,(2.25-vO.y)*365.);}
  else if(vN.z<-.30){q=vec2((vO.x+1.)*365.,1534.-vO.y*365.);l=vec2(-9.);}else if(vN.z>.30){q=vec2((vO.x+3.)*365.,1534.-vO.y*365.);l=vec2((vO.x+1.)*360.,(1.26-vO.y)*360.+1874.);if(l.y<1874.)l=vec2(-9.);}else{q=vec2((vO.z+2.8)*365.,(2.25-vO.y)*365.);l=vec2(-9.);}
  float ld=log2(max(length(dFdx(vO)),length(dFdy(vO)))*365.+.001)-.3;vec3 d=textureLod(uDt,q*px,ld).rgb;gapN=(textureLod(uDt,(q+vec2(0.,1.6))*px,ld).r-textureLod(uDt,(q-vec2(0.,1.6))*px,ld).r)*(1.-smoothstep(.5,2.5,ld));
  diffuseColor.rgb=mix(diffuseColor.rgb,uStr,smoothstep(.35,.65,d.g));
  if(uFin.z+uFin.w>0.){vec3 c0=diffuseColor.rgb;float nv=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),lm=dot(c0,vec3(.3,.55,.15));
   /* flake lies flat in the coat: bright towards the eye, deep where the panel turns away */c0*=mix(1.,mix(.50,1.22,nv*nv),uFin.z);
   if(uFin.w>.5&&uFin.w<1.5)c0=mix(c0,c0*.6+(.10+lm*.55)*(.62+.38*cos(6.283*(nv*.85+vec3(.0,.33,.67)))),.55*(1.-.55*nv));
   else if(uFin.w>1.5&&uFin.w<2.5){/* the colour runs round the wheel as the angle changes, starting from the paint chosen */float ph=atan(1.732*(c0.g-c0.b),2.*c0.r-c0.g-c0.b+1e-4)/6.283;vec3 k=.5+.5*cos(6.283*(ph+(1.-nv)*.95-vec3(0.,.333,.667)));c0=mix(c0*.35,k*k*mix(.16,.62,smoothstep(0.,.5,lm)),.86);}
   else if(uFin.w>2.5){/* two over, two under */vec2 q9=(aN.x>.60?vO.zy:vN.y>.55?vO.xz:vO.xy)*95.;float wd=max(length(dFdx(q9)),length(dFdy(q9))),k9=1.-smoothstep(.35,1.1,wd);vec2 i9=floor(q9),f9=fract(q9)-.5;float up=step(mod(i9.x+i9.y,4.),1.5),s9=up>.5?f9.y:f9.x;c0=(vec3(.016,.017,.019)+c0*.13)*mix(1.,mix(.42,1.75,up)*(1.15-1.5*s9*s9),k9);}
   diffuseColor.rgb=c0;}
  /* edges knocked down to the primer, fine lines left by branches along the flanks */
  float ch=smoothstep(.72,.80,W1.r*.34+g1*.22+vA.y*.52*uWr)*uWr,sc=smoothstep(.74,.92,g2)*smoothstep(.40,.72,g3)*step(.6,aN.x)*uWr;
  if(l.x>=0.&&uLo>0.){vec4 L=textureLod(uLv,l/2048.,ld+uLo-1.);diffuseColor.rgb=mix(diffuseColor.rgb,pow(L.rgb/max(L.a,.004),vec3(2.2)),L.a*(1.-d.b)*(1.-.9*ch)*(aN.x>.60?smoothstep(.62,.74,aN.x):1.));}
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.165,.16),vec3(.13,.065,.036),step(.60,g3)),ch*.85);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.75+.075,sc*.55);
  /* the coat turns a shade deeper where it curves away from the eye, as lacquer over colour does */
  diffuseColor.rgb*=mix(.72,1.05,smoothstep(.05,.75,dot(normalize(vNormal),normalize(vViewPosition))));
  diffuseColor.rgb*=1.-.95*smoothstep(.10,.62,d.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.028,.031)*(.8+.5*g2),d.b);is1*=(1.-d.b*.85)*(1.-.9*smoothstep(.1,.6,d.r))*(1.-ch*.8);
  /* wheel arches: insides and belly black, flares plastic or painted */
  vec2 a=abs(vO.yz-uGe.xy),c=abs(vO.yz-uGe.xz);float w=min(pow(pow(a.x*.99,uFl.x)+pow(a.y,uFl.x),1./uFl.x),pow(pow(c.x*.99,uFl.x)+pow(c.y,uFl.x),1./uFl.x)),x=abs(vO.x),in1=max(1.-smoothstep(uGe.w+.006,uGe.w+.012,w),smoothstep(-.62,-.72,vN.y)),fl=smoothstep(uFl.y,uFl.y+.004,x)*(1.-smoothstep(uGe.w+.108,uGe.w+.114,w))*uFl.z;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.032,.035)*(.75+.5*g2),fl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.010,.0105,.012),in1);is1*=1.-max(in1,fl*.85);}
 if(vDn>.02){float k=n3d(vO*vec3(9.,26.,9.))*.6+n3d(vO*60.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.16,.15,.15),vec3(.045,.03,.022),n3d(vO*30.)),smoothstep(.62,.72,k+vDn*.45)*step(.01,is1));diffuseColor.rgb*=1.-.35*vDn;}
 #endif
 /* bare steel shows through the black coat where rocks and boots have been, and rusts in the corners */
 diffuseColor.rgb*=1.-(is7*.62+is4*.35);
 {float k=max(is8,0.);rust=k*smoothstep(.66,.82,g1*.55+g3*.30+(1.-vA.x)*.24)*uWr;float sf=k*smoothstep(.76,.93,g2)*uWr*.8;diffuseColor.rgb*=1.+k*(g1-.5)*.35;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.20,.205),sf*.6);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.15,.066,.030),vec3(.07,.030,.018),g3),rust*.7);is8=k*(1.-rust);}
 gAO*=mix(.30,1.,vA.x);diffuseColor.rgb*=mix(.52,1.,vA.x);
 float frost=0.,cake=0.,hgt=0.;{
 /* dry dust is pale and grey-brown, wet earth dark */
 vec3 dry=mix(uDirt*1.15+vec3(.118,.100,.076),uDirt*1.5,uSno),wetC=uDirt*mix(.42,.85,g1);
 #ifdef WHEEL
 float rr=length(vO.yz),R1=uSag.x,tr=smoothstep(R1-.11,R1-.05,rr),gv=smoothstep(R1-.004,R1-.018,rr)*smoothstep(R1-.075,R1-.05,rr);
 rust=is2*smoothstep(.60,.80,g1*.5+g3*.4+uWr*.12)*uWr;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.078,.036),vec3(.09,.040,.022),g3),rust*.45);
 float a=min(1.,.16+uS*1.02),dot1=smoothstep(1.03-a*.78,1.10-a*.78,W1.r);
 if(uSno<.5){/* mud packs between the blocks and dries on the shoulder; the running face is scrubbed clean; dust greys the sidewall */
  float pk=gv*smoothstep(.62-a*.66,.95-a*.60,g1*.6+g3*.4+a*.12),sh=smoothstep(R1-.15,R1-.05,rr)*(1.-gv);
  cake=clamp(max(pk,smoothstep(1.02,1.26,g1*.55+g3*.45+a*(.36+.30*sh))),0.,1.);
  float film=clamp(a*(.18+.60*g3)*(is2+is6>.5?.70+.45*uS:mix(1.,.72,1.-gv)),0.,.78);frost=1.-(1.-film)*(1.-dot1*(1.-tr*.6)*.82)*(1.-cake);wetM=max(dot1*.8,cake*(.35+.65*smoothstep(.35,.8,uS)));hgt=cake*g1+dot1*.3;}
 else{float n=g1*.55+g3*.45;cake=mix(smoothstep(1.12,1.40,n+a*.72),smoothstep(.72-a*.42,1.02-a*.35,n+gv*.55),tr);frost=max(cake,clamp(a*.52+(n-.5)*.7,0.,.62)*(1.-tr*(1.-gv)*.6));hgt=cake*g1;}
 #else
 if(uSno<.5){/* thrown up behind each wheel, over the sills and all over the tail; what is high only gathers dust */
  float lo=smoothstep(uGe.x*2.5,uGe.x*.75,vO.y),f1=length(vec2((vO.y-uGe.x)*.80,(vO.z-uGe.y-.42)*.66)),f2=length(vec2((vO.y-uGe.x)*.80,(vO.z-uGe.z-.26)*.72)),sp=max(smoothstep(.98,.30,f1),smoothstep(1.02,.30,f2)),bk=max(vN.z,0.)*smoothstep(2.4,.7,vO.y),hol=1.-vA.x;
  float am=uS*(.10+.10*uS+.72*lo+.78*sp*(1.-.4*max(vN.y,0.))+.66*bk),dot1=smoothstep(1.02-am*.80,1.07-am*.80,W1.r),dot2=smoothstep(1.03-am*.62,1.08-am*.62,W2.r);
  cake=smoothstep(1.05,1.22,g1*.52+g3*.48+am*.60+hol*.10);
  float film=clamp(am*(.18+.80*g3)+uS*(.05+.20*max(vN.y,0.)+.16*hol)*(.5+g1)+W1.b*lo*am*.30-W2.b*.35*am,0.,.80);
  frost=1.-(1.-film)*(1.-dot1*.90)*(1.-dot2*.92)*(1.-cake);wetM=max(max(dot1,dot2)*.85,cake);hgt=max(cake*(.5+g1),max(dot1,dot2)*.45);frost*=1.-(is4+is5+is7+is3)*.55;}
 else{/* snow lies on what faces up, packs behind the wheels and under the sills, and thins out to a powdery edge */
  float lo=smoothstep(uGe.x*2.5,uGe.x*.75,vO.y),f1=length(vec2((vO.y-uGe.x)*.80,(vO.z-uGe.y-.42)*.66)),f2=length(vec2((vO.y-uGe.x)*.80,(vO.z-uGe.z-.26)*.72)),sp=max(smoothstep(.98,.30,f1),smoothstep(1.02,.30,f2)),bk=max(vN.z,0.)*smoothstep(2.4,.7,vO.y),up9=smoothstep(.55,.95,vN.y);
  float am=uS*(.06+.62*lo+.50*sp+.62*bk+.46*up9+.30*(1.-vA.x)),n9=g1*.44+g3*.42+W1.r*.20;cake=smoothstep(.80,1.02,n9+am*.60);frost=max(cake,clamp(am*(.16+.55*g1),0.,.62));frost*=1.-(is4+is5+is7+is3)*.45;hgt=cake*(.6+.8*g1);}
 #endif
 vec3 dc=mix(mix(dry*mix(.82,1.12,g1),wetC,wetM),uDirt*mix(.86,1.12,g1),uSno);diffuseColor.rgb=mix(diffuseColor.rgb,dc*mix(.6,1.,vA.x),frost);}
 specularStrengthK=(is1*.010*(1.-.7*uFin.x)+is3*.010+is6*.20+is8*.030+is2*.02+.012*(1.-is1)*(1.-is3)*(1.-is6))*(1.-frost)*mix(.25,1.,vA.x)*(1.-.5*uNight);`,
 normal:`{float a=g2-.5;/* dirt stands up from the paint: its own height gives the relief */vec3 sx9=dFdx(vViewPosition),sy9=dFdy(vViewPosition);vec3 c1=cross(sy9,normal),c2=cross(normal,sx9);float dt9=dot(sx9,c1),h9=hgt*.0065+rust*g1*.003;vec3 gr9=sign(dt9)*(dFdx(h9)*c1+dFdy(h9)*c2);normal=normalize(abs(dt9)*normal+gr9*smoothstep(26.,6.,vFogDepth));
 normal=normalize(normal+frost*.16*vec3(a,g1-.5,a*.5)+(is8*.07+rust*.2)*vec3(a,g1-.5,.5-g2)+isP*.013*vec3(g3-.5,W2.a-.4,g1-.5)+vDn*1.1*vec3(n3d(vO*8.)-.5,n3d(vO*8.+5.)-.5,n3d(vO*8.+11.)-.5)+vec3(0.,gapN*.9,0.));
 if(is5>.5){vec2 c=vO.xy*vec2(74.,30.);normal=normalize(normal+.42*vec3(fract(c.x)-.5,(fract(c.y)-.5)*.6,0.));}if(is4>.5)normal=normalize(normal+.5*vec3(sin(vO.x*420.),sin(vO.y*420.),0.));}`,
 out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);vec3 wp=cameraPosition+vFogD;float fr=pow(1.-max(dot(V,normal),0.),5.);
 /* what a car mirrors: sky, a dark line of hills and trees, the ground it stands on */
 vec2 tq=vec2(atan(Rw.z,Rw.x)*.55+dot(wp.xz,vec2(.006,.004)),.3);float tn9=texture2D(uN,tq).b,tl=.05+.15*tn9+.05*texture2D(uN,tq*vec2(6.,1.)+.4).b;vec3 en=envL(vec3(Rw.x,max(Rw.y,.02),Rw.z)),gd=mix(uS1*uS1*.10,uS1*uS1*.42+gLit*.03,uSno);gd=mix(uDirt*(gLit*.42+uS1*uS1*.60)+vec3(.02)*gLit,gd,uSno);/* a mirror shows the ground out in the light, not the shade on itself */gd=mix(gd,uS1*uS1*mix(uDirt*1.7+.02,vec3(.45),uSno),is1*uFin.y);en=mix(uS1*uS1*mix(vec3(.10,.115,.085),vec3(.24,.27,.27),smoothstep(.45,.75,tn9)),en,smoothstep(tl-.02,tl+.02,Rw.y));en=mix(gd,en,smoothstep(-.06,.03,Rw.y));
 float ff=1.-frost*(1.-.75*is9),rf=(is9*.94+is1*mix((.042+.90*fr)*(1.-.80*uFin.x),.80+.18*fr,uFin.y)+is3*(.06+.90*fr)+(is4+is7)*(.05+.6*fr)+is6*(.42+.5*fr)+is8*(.018+.22*fr)+(1.-min(1.,is1+is3+is4+is5+is6+is7+is8+is9))*(.012+.14*fr))*ff*mix(.15,1.,vA.x);en=mix(en,en*diffuseColor.rgb*1.5,is6);
 #ifndef WHEEL
 if(is1>.01&&uFin.x+uFin.y>0.){/* a rough coat smears what it mirrors; metal tints it */vec3 sm9=mix(gd,uS1*uS1*.62+gLit*.02,smoothstep(-.9,.8,(vec4(normal,0.)*viewMatrix).y));vec3 e9=mix(en,sm9,uFin.x);e9*=mix(vec3(1.),min(diffuseColor.rgb*1.12+.03,vec3(1.)),smoothstep(0.,.35,uFin.y)*(1.-.8*fr));en=mix(en,e9,is1);}
 #endif
outgoingLight=mix(outgoingLight,en*mix(mix(.35,1.,gAO),1.,is9),rf);
 /* the sun in the lacquer: a small hard point, a faint ring of polish marks around it, and the colour glowing beneath */
 {float rd=max(dot(Rv,gDir),0.),F=.042+.95*fr,g9=(is1*(1.-uFin.x)*(1.-uFin.x)+is3)*ff;outgoingLight+=gLit*g9*(F*(pow(rd,1300.)*15.+pow(rd,190.)*.75)+.0);outgoingLight+=gLit*diffuseColor.rgb*(is1*ff*pow(rd,11.)*.085)*(1.-.6*uFin.x);outgoingLight+=gLit*wetM*frost*uWet*.05*pow(rd,60.);}
 #ifndef WHEEL
 if(is1>.01){float rd=max(dot(Rv,gDir),0.);outgoingLight+=gLit*is1*ff*uFin.x*(diffuseColor.rgb*.7+.05)*pow(rd,7.)*mix(.06,.18,uFin.y);
  if(uFin.z>0.){/* single flakes catch the light; a cell is never smaller than a dot of the screen */float px9=max(length(dFdx(vO)),length(dFdy(vO))),ce=max(.0008,exp2(floor(log2(px9*1.2+1e-6)))),h9=h3(floor(vO/ce)),k9=smoothstep(.72,1.,h9)*uFin.z*is1*ff*(1.-smoothstep(.003,.014,px9));outgoingLight+=(gLit*(.05+.40*pow(rd,5.))+uS1*uS1*.07)*k9*(diffuseColor.rgb+.08);}}
 #endif
 float ok=1.-smoothstep(.25,.5,vDn);
 /* a lamp is a reflector behind glass: it mirrors the world until it is lit */
 if(is5>.5){float cr=.5+.5*sin(vO.x*230.)*sin(vO.y*170.+vO.x*60.);vec3 bowl=en*mix(.30,1.,cr)*.80+uS1*.02+gLit*.035;outgoingLight=mix(mix(bowl,diffuseColor.rgb*.25,.10)*(.45+.55*diffuseColor.rgb),outgoingLight,frost)+diffuseColor.rgb*ok*(vO.z>.6&&vO.y<uGe.x*3.2?uRv:uHd)*2.9*(1.-frost*.6);outgoingLight+=gLit*.05*pow(max(dot(Rv,gDir),0.),60.);}
 outgoingLight+=diffuseColor.rgb*ok*(is4*(.10+uHd*.55+uBrk*3.4)+is7*(.03+uHd*.75))*(1.-frost*.6);}`};
const carMat=(u,wheelOnly)=>fx(new T.MeshPhongMaterial({vertexColors:true,specular:'#ffffff',shininess:46}),'car',{u:Object.assign(u,{uWe:WEAR}),sharp:1,key:wheelOnly?'w4':'b4',vedit:v=>'attribute float aP;attribute vec2 aO;varying float vP,vDn;varying vec2 vA;varying vec3 vO,vN;'+(wheelOnly?'uniform vec2 uSag;':'uniform vec4 uDn[6];')+'\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vN=normal;vP=aP;vA=aO;vDn=0.;'+(wheelOnly?'':'for(int i=0;i<6;i++){float w=uDn[i].w;if(w>0.){float q=smoothstep(.62,.06,distance(position,uDn[i].xyz))*w;if(q>0.){vec3 c=normalize(vec3(position.x,(position.y-1.05)*.8,position.z*.42));transformed-=c*q*(.115+.055*sin(position.x*13.+position.y*17.)+.04*sin(position.z*23.+position.y*9.));vDn=max(vDn,q);}}}'))
  /* a tyre low on air flattens where it stands and bulges at the sides */
  .replace('#include <project_vertex>',wheelOnly?'{mat3 R3=mat3(instanceMatrix);vec3 w=R3*transformed;float k=smoothstep(uSag.x*.42,uSag.x,-w.y);float lim=-(uSag.x-uSag.y);if(w.y<lim){float o=lim-w.y;w.y=lim;}w.x*=1.+k*uSag.y*3.2;transformed=transpose(R3)*w;}\n#include <project_vertex>':'#include <project_vertex>'),
 edit:f=>(wheelOnly?'#define WHEEL\n':'')+f.replace('void main() {','float specularStrengthK=1.;\nvoid main() {').replace('#include <specularmap_fragment>','float specularStrength=specularStrengthK;')});
/* glass: tinted, dark at its edges, the sky in it, dust everywhere the wipers do not reach. uTi [colour, how dark], uWi the two wipers [x, radius] and the foot of the screen */
const WFAN=`uniform float uWB[48];uniform vec4 uWO;
/* the two fans of the blades. p: along the bonnet's edge and up the slope of the glass, metres. Gives mud and water there */
vec2 wzone(float a){float f=clamp(a,0.,1.)*24.-.5;int i=int(max(f,0.)),j=min(i+1,23);return mix(vec2(uWB[i*2],uWB[i*2+1]),vec2(uWB[j*2],uWB[j*2+1]),clamp(f-float(i),0.,1.));}
vec2 onGlass(vec2 p,float R,vec2 rest,out float infan){vec2 z=rest;infan=0.;for(int k=0;k<2;k++){vec2 q=p-vec2(k==0?.10:-.42,0.);float r=length(q),a=(atan(q.y,q.x)-.07)/1.91,e=smoothstep(R*1.01,R*.985,r)*smoothstep(R*.14,R*.18,r)*smoothstep(-.03,.0,a)*smoothstep(1.03,1.,a);vec2 w=wzone(a);z=mix(z,min(z,w),e);infan=max(infan,e);z.x+=rest.x*.35*(smoothstep(R*.985,R*1.0,r)*smoothstep(R*1.05,R*1.0,r))*step(0.,a)*step(a,1.);}return z;}
`;
KIND.glass={decl:'uniform float uS,uNight,uWm;uniform vec3 uDirt;uniform vec4 uTi,uWi;uniform sampler2D uWe;varying vec3 vO,vN;varying float vE;\n'+WFAN,color:'shade(cameraPosition+vFogD,.6);',
 out:`{vec3 V=normalize(vViewPosition),Rv=reflect(-V,normal),Rw=normalize((vec4(Rv,0.)*viewMatrix).xyz);float fr=pow(1.-max(dot(V,normal),0.),5.);vec3 wp=cameraPosition+vFogD;vec2 tq=vec2(atan(Rw.z,Rw.x)*.55+dot(wp.xz,vec2(.006,.004)),.3);float tn9=texture2D(uN,tq).b,tl=.05+.15*tn9+.05*texture2D(uN,tq*vec2(6.,1.)+.4).b;
 vec3 en=envL(vec3(Rw.x,max(Rw.y,.02),Rw.z));en=mix(uS1*uS1*mix(vec3(.10,.115,.085),vec3(.24,.27,.27),smoothstep(.45,.75,tn9)),en,smoothstep(tl-.02,tl+.02,Rw.y));en=mix(mix(uDirt*(gLit*.42+uS1*uS1*.60),uS1*uS1*.4,uSno),en,smoothstep(-.06,.03,Rw.y));en=min(en,vec3(.80));
 float fw=step(vN.z,-.25),wi=0.;vec2 fc=abs(vN.x)>.55?vO.zy:vO.xy;vec2 zg=vec2(-1.);if(fw>.5){vec2 p=vec2(vO.x,(vO.y-uWi.w)*uWi.x);if(uWm>.5)zg=onGlass(p,uWi.z,vec2(max(uS*.55,uWO.x),uWO.y),wi);else{float a1=length(p-vec2(.10,0.)),a2=length(p-vec2(uWi.y,0.));wi=max(smoothstep(uWi.z,uWi.z-.012,a1)*smoothstep(.06,.075,a1),smoothstep(uWi.z,uWi.z-.012,a2)*smoothstep(.06,.075,a2))*step(0.,p.y);}}
 vec4 w1=texture2D(uWe,fc*vec2(.9,-.9)),w2=texture2D(uWe,fc*vec2(.3,-.3)+.4);float am=uS*(.55+.35*smoothstep(1.9,1.2,vO.y));if(zg.x>=0.){am=zg.x;wi=0.;}float dr=smoothstep(1.03-am*.70,1.08-am*.70,w1.r);
 float rf=.075+.90*fr,ti=mix(uTi.w,.97,smoothstep(.50,.80,vE)),dt=clamp(am*mix(.45,1.,fw)*(.04+.36*w2.g+.10*w1.b)+smoothstep(.45,.95,vE)*am*.35,0.,.62)*(1.-wi*.93)+wi*uS*.035*(.5+w1.g);dt=max(dt,dr*.86*(1.-wi));
 vec3 ba=uTi.rgb;float al=1.-(1.-ti)*(1.-rf);vec3 c=(ba*ti*(1.-rf)+en*mix(.4,1.,gAO)*rf)/al;float rd=max(dot(Rv,gDir),0.);c+=gLit*(pow(rd,1400.)*2.4+pow(rd,160.)*.10);float a2=max(al,dt);outgoingLight=mix(c,mix(uDirt*1.2+vec3(.10,.085,.064)*(1.-uSno),uDirt*.7,dr*(1.-uSno))*(gLit*.22+.20*uS1),dt);diffuseColor.a=a2;}`};
const TINT=[[.010,.014,.014,.52],[.006,.009,.010,.56],[.003,.004,.005,.86],[.10,.050,.010,.58],[.008,.030,.055,.60]];
const glassM=u=>fx(new T.MeshPhongMaterial({color:'#000',transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}),'glass',{u:Object.assign(u,{uWe:WEAR}),key:'4',vedit:v=>'attribute float aP;varying vec3 vO,vN;varying float vE;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vN=normal;vE=aP;')});

/* ================= Liveries: designs and sponsors of our own invention, drawn flat and laid on the body ================= */
/* 2048 square at 360 dots a metre: left side, right side, bonnet and roof from above, tail */
const WRAPS=['none','trail','raid','topo','horse','retro','camo','peak','band','two','flame','check','digi','wave','sun','star','spot','rally','help','fade','tiger','hex','bolt'],SPON=[['БАРТАА 4×4','#f4f1e6','#b5191d'],['ШУУРГА ТОС','#ffd21f','#111417'],['ЧОНО WINCH','#101316','#ff7a1a'],['ХАДАН ДУГУЙ','#d8dde0','#12161a'],['ТАЛ ТҮЛШ','#1f7d3f','#ffffff'],['УУЛЫН ЖИМ','#1c4f96','#ffffff'],['ШАВАР КЛУБ','#6b4526','#ffe9c4'],['ОДОН ГЭРЭЛ','#0f1216','#ffe25a'],['БҮРГЭД РАДИО','#b5191d','#ffffff'],['СОЁО SHOCKS','#f4f1e6','#1c4f96']];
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
 const contour=(a,b,y0,y1,k,sd)=>{const n=[[a+.4,y0+.1,1.1],[mid+.2,y1,1.3],[b-.3,y0+.25,1]],fq=(z,y)=>{let v=0;for(const[p,q,r]of n)v+=Math.exp(-((z-p)**2/(r*.55)+(y-q)**2/.10));return v+.10*Math.sin(z*5+sd)+.08*Math.sin(y*13+z*2)};g.fillStyle=k;const e=1/LVK;/* point by point, with soft edges */a=Math.floor(a/e)*e;y0=Math.floor(y0/e)*e;for(let z=a;z<b;z+=e)for(let y=y0;y<y1;y+=e){const v=fq(z,y)*9,d0=Math.abs(v-Math.round(v));if(d0>.30)continue;const gx=(fq(z+.01,y)*9-v)/.01,gy=(fq(z,y+.01)*9-v)/.01,q=clamp((.0070-d0/(Math.hypot(gx,gy)||1))/e+.5,0,1);if(q>.02){g.globalAlpha=q;g.fillRect(z,y,e*1.02,e*1.02)}}g.globalAlpha=1};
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

 /* tongues of fire from the nose, in three heats */
 if(w==='flame')D=sg=>{const L=(k,x,sd,s)=>{const r=rng(sd);g.fillStyle=k;g.beginPath();g.moveTo(f-.2,si-.1);let y=si+.02;g.lineTo(f-.2,y);const N=7;for(let i=0;i<N;i++){const y0=lerp(si+.02,be-.02,i/N),y1=lerp(si+.02,be-.02,(i+1)/N),l=x*(.55+.75*r())*(i%2?.7:1),ym=(y0+y1)/2;g.bezierCurveTo(f+l*.35,y0-.02,f+l*.55,ym-.10*s,f+l,ym+.03*(r()-.5));g.bezierCurveTo(f+l*.62,ym+.015,f+l*.42,y1-.05,f+l*.20,y1)}g.lineTo(f-.2,be+.2);g.closePath();g.fill()};L(A,(t-f)*.72,5,1);L('#ffb02a',(t-f)*.52,5,1);L('#fff0b0',(t-f)*.28,5,1);word(sg,'ГАЛ',lerp(D0,D1,.86),be-.34,.20,A,(D1-D0)*.32)};
 if(w==='check')D=sg=>{const h=.085,n=Math.ceil((t-f)/h)+2;for(let i=0;i<n;i++)for(let j=0;j<4;j++){const z=f+i*h,fd=(z-f)/(t-f);if((i+j)%2)continue;if(fd<.60-j*.03)continue;P([[z,yl-.10+j*h],[z+h,yl-.10+j*h],[z+h,yl-.10+(j+1)*h],[z,yl-.10+(j+1)*h]],A)}P([[f-.1,be-.10],[t+.1,be-.10],[t+.1,be-.15],[f-.1,be-.15]],'#c9281f');word(sg,'РАЛЛИ КЛУБ',lerp(D0,D1,.33),be-.36,.14,A,(D1-D0)*.5)};
 if(w==='digi')D=sg=>{const r=rng(19),K=[A,'#1c2118',cf.col2+'99','#a49a78'],q=.055;for(let i=0;i<340;i++){const z=f+Math.floor(r()*(t-f)/q)*q,y=si-.06+Math.floor(r()*(ro-si)/q)*q,k=K[i%4];g.fillStyle=k;for(let a=0;a<5;a++)g.fillRect(z+Math.floor(r()*4-1)*q,y+Math.floor(r()*3-1)*q,q*(1+Math.floor(r()*3)),q)}};
 if(w==='wave')D=sg=>{for(let i=0;i<5;i++){g.fillStyle=A;g.globalAlpha=[.95,.70,.50,.34,.20][i];g.beginPath();g.moveTo(f-.2,si-.2);for(let z=f-.2;z<=t+.25;z+=.05)g.lineTo(z,si+.07+i*.105+.055*Math.sin(z*3.1+i*1.1)+.025*Math.sin(z*7.3+i*2));g.lineTo(t+.25,si-.2);g.fill()}g.globalAlpha=1;word(sg,'ХӨВСГӨЛ',lerp(D0,D1,.42),be-.17,.13,A,(D1-D0)*.6)};
 if(w==='sun')D=sg=>{const zc=lerp(D1,t,.35),yc=si+.12;for(let i=0;i<22;i++){const a=i/22*Math.PI,e=.055;P([[zc,yc],[zc+Math.cos(a-e)*5,yc+Math.sin(a-e)*5],[zc+Math.cos(a+e)*5,yc+Math.sin(a+e)*5]],i%2?A:A+'88')}g.fillStyle='#ffe08a';g.beginPath();g.arc(zc,yc,.42,0,7);g.fill();g.fillStyle=A;g.beginPath();g.arc(zc,yc,.33,0,7);g.fill();P([[f-.1,si-.1],[t+.1,si-.1],[t+.1,yc-.02],[f-.1,yc-.02]],I1);word(sg,'НАР МАНДАХ ЗҮГ',lerp(D0,D1,.42),be-.38,.12,'#fff3d0',(D1-D0)*.7)};
 if(w==='star')D=sg=>{const r=rng(23);for(let i=0;i<420;i++){const z=lerp(f,t,r()),y=lerp(si,ro,r()),q=.003+r()*r()*.012;g.globalAlpha=.35+r()*.65;g.fillStyle=r()<.8?A:'#bcd4ff';g.beginPath();g.arc(z,y,q,0,7);g.fill()}g.globalAlpha=1;/* the seven old men: the plough above the steppe */const S=[[0,0],[.22,.05],[.40,.02],[.60,-.03],[.64,-.18],[.92,-.20],[.95,-.02]].map(([a,b])=>[lerp(D0,D1,.22)+a*.95,be-.18+b*.9]);ln([S[0],S[1],S[2],S[3],S[4],S[5],S[6],S[3]],A+'66',.006);for(const[a,b]of S){g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const e=i/8*6.283,q=i%2?.009:.030;g.lineTo(a+Math.cos(e)*q,b+Math.sin(e)*q)}g.fill()}};
 if(w==='spot')D=()=>{const r=rng(29);for(let i=0;i<170;i++){const z=lerp(f,t,r()),y=lerp(si-.05,ro,r()),q=.035+r()*.035,a0=r()*6;g.strokeStyle=g.fillStyle=A;g.lineWidth=q*.62;for(let k=0;k<3;k++){g.beginPath();g.arc(z,y,q*1.25,a0+k*2.1,a0+k*2.1+1.35);g.stroke()}g.fillStyle='#8a5a22';g.globalAlpha=.45;g.beginPath();g.arc(z,y,q*.9,0,7);g.fill();g.globalAlpha=1}};
 if(w==='rally')D=sg=>{const nb=cf.col==='#1b4fa8'?'21':'47';P([[f-.1,si+.02],[t+.1,si+.02],[t+.1,si+.20],[mid+.4,si+.20],[mid-.1,be-.06],[f-.1,be-.06]],A);P([[f-.1,be-.045],[mid-.06,be-.045],[mid+.45,si+.225],[t+.1,si+.225],[t+.1,si+.245],[mid+.47,si+.245],[mid-.05,be-.02],[f-.1,be-.02]],'#c9281f');const z=lerp(D0,D1,.46),y=lerp(yl,yh,.52);g.fillStyle='#fff';g.beginPath();g.arc(z,y,.225,0,7);g.fill();g.strokeStyle=I1;g.lineWidth=.014;g.stroke();word(sg,nb,z,y,.27,I1,.36);word(sg,'МОНГОЛ РАЛЛИ',lerp(D0,D1,.82),be-.13,.065,I1,.62)};
 if(w==='help')D=sg=>{for(let i=0;i<40;i++){const z=f-.3+i*.17;if(i%2)P([[z,si+.02],[z+.17,si+.02],[z+.30,si+.17],[z+.13,si+.17]],I1);else P([[z,si+.02],[z+.17,si+.02],[z+.30,si+.17],[z+.13,si+.17]],A)}word(sg,'ЗАМЫН ТУСЛАМЖ',mid,be-.28,.15,I1,(D1-D0)*.9);word(sg,'түлш, дугуй, winch',mid,be-.42,.065,A,(D1-D0)*.8)};

 /* the second colour comes up out of the first, towards the tail */
 const fadeG=()=>{const q=g.createLinearGradient(lerp(f,t,.10),0,lerp(f,t,.92),0);q.addColorStop(0,A+'00');q.addColorStop(.45,A+'80');q.addColorStop(1,A);return q},
 /* claw-shaped stripes from both edges, y0 and y1, meeting in the middle */
  tiger=(y0,y1,sd)=>{const r=rng(sd),h=y1-y0;g.fillStyle=A;for(let z=f-.1;z<t+.2;z+=.115+r()*.05)for(const e of[0,1]){const b=e?y1:y0,s=e?-1:1,l=h*(.34+r()*.26),w9=.030+r()*.022,k=(r()-.35)*.26;g.beginPath();g.moveTo(z-w9,b-s*.02);g.bezierCurveTo(z-w9*.7+k*.1,b+s*l*.35,z+k*.5-w9*.4,b+s*l*.7,z+k,b+s*l);g.bezierCurveTo(z+k*.55+w9*.6,b+s*l*.62,z+w9*.9+k*.2,b+s*l*.3,z+w9,b-s*.02);g.fill()}},
 /* honeycomb, cells filling up towards the tail */
  hexes=(y0,y1,sd)=>{const r=rng(sd),q=.062,dx=q*1.5,dy=q*1.7321;for(let i=0;f-.1+i*dx<t+.2;i++)for(let j=-1;y0+j*dy<y1+dy;j++){const z=f-.1+i*dx,y=y0+(j+(i&1)*.5)*dy,k=(z-f)/(t-f);if(r()>k*1.25+.05)continue;g.globalAlpha=r()<.3?.55:1;g.fillStyle=A;g.beginPath();for(let a=0;a<6;a++)g.lineTo(z+Math.cos(a*Math.PI/3)*q*.90,y+Math.sin(a*Math.PI/3)*q*.90);g.closePath();g.fill()}g.globalAlpha=1};
 if(w==='fade')D=()=>{g.fillStyle=fadeG();g.fillRect(f-.3,0,t-f+.6,2.2)};
 if(w==='tiger')D=()=>{tiger(si-.02,be+.02,51);tiger(be+.04,ro+.02,53)};
 if(w==='hex')D=()=>hexes(si-.1,ro+.1,57);
 if(w==='bolt')D=()=>{const y=lerp(si,be,.52),Z=[[f-.2,.22],[lerp(f,t,.20),.13],[lerp(f,t,.17),-.02],[lerp(f,t,.46),.09],[lerp(f,t,.42),-.09],[lerp(f,t,.74),.04],[lerp(f,t,.70),-.13],[t+.2,-.04]],B9=[[t+.2,-.09],[lerp(f,t,.67),-.23],[lerp(f,t,.705),-.05],[lerp(f,t,.39),-.20],[lerp(f,t,.425),.0],[lerp(f,t,.13),-.13],[lerp(f,t,.165),.05],[f-.2,.06]],Q=(e,k)=>{P([...Z.map(([a,b])=>[a,y+b+e]),...B9.map(([a,b])=>[a,y+b-e])],k)};Q(.030,I1);Q(.012,A);ln(Z.map(([a,b])=>[a,y+b]),WH,.010)};
 const D1x=D;D=sg=>{D1x(sg);const n=cf.stk;if(!n)return;const u=(z,y,i,wd=.34,h=.072)=>tag(sg,i,z,y,wd,h);
  /* front wing, behind the rear arch, along the gutter */u(zf+.02,be-.075,0,.44,.080);if(bed){u((cabR+zr)/2-.1,be-.09,4,.46,.085)}else u(zr+.05,be-.075,4,.46,.085);if(n>1){if(w!=='raid'){u(D0+.20,yh-.10,1,.32,.07);u(D0+.20,yh-.18,6,.32,.07);u(D0+.20,yh-.26,8,.32,.07)}u(t-.30,be-.20,5,.36,.07);u(t-.30,be-.28,9,.36,.07);if(!bed&&!s.open)word(sg,'MONGOL TRAIL SERIES',(ws+rb[1])/2+.1,ro-.045,.050,WH)}};
 box(0,1);box(1,-1);
 /* from above: x is along the car, y across it, left flank on top */
 g.setTransform(LVK,0,0,LVK,2.8*LVK,1152+LVK);const bz0=f+.18,bz1=co-.10,U=(str,z,x,h,k,mw)=>{g.save();g.translate(z,x);g.rotate(-Math.PI/2);g.scale(.01,-.01);g.font=F(h*100);g.textAlign='center';g.textBaseline='middle';g.fillStyle=k;g.fillText(str,0,0,mw*100);g.restore()};
 if(cf.hd===3||w==='trail'||w==='raid')P([[bz0,-hw*.52],[bz1,-hw*.66],[bz1,hw*.66],[bz0,hw*.52]],'#111417');if(w==='raid'){P([[bz1-.02,-hw*.66],[bz1+.10,-hw*.66],[bz1+.10,hw*.66],[bz1-.02,hw*.66]],A);U('ГОВЬ',lerp(bz0,bz1,.55),0,.24,A,.95)}if(w==='trail'){U('БАРТАА',lerp(bz0,bz1,.45),0,.17,'#ffc21f',.95);U('4×4',lerp(bz0,bz1,.80),0,.13,WH,.5)}
 if(w==='camo'){const r=rng(5),K=[A,'#23271c','#7b6b46'];for(let i=0;i<90;i++){g.fillStyle=K[i%3];g.beginPath();g.ellipse(lerp(f,t,r()),(r()-.5)*2,.10+r()*.22,.05+r()*.10,r()*3,0,7);g.fill()}}if(w==='topo'){contour(f,co,-.9,.9,A,3)}if(w==='horse'){P([[f,-.20],[t,-.20],[t,.20],[f,.20]],A);meander(f,t,-.07,.14,cf.col)}if(w==='retro')['#7a1d14','#c8481a','#eda21f'].forEach((k,i)=>P([[f,-.30+i*.06],[co,-.30+i*.06],[co,-.25+i*.06],[f,-.25+i*.06]],k));
 if(w==='check'){const h=.12;for(let i=0;i<8;i++)for(let j=0;j<Math.ceil(hw*2/h);j++)if((i+j)%2)P([[bz0+i*h,-hw+j*h],[bz0+(i+1)*h,-hw+j*h],[bz0+(i+1)*h,-hw+(j+1)*h],[bz0+i*h,-hw+(j+1)*h]],A)}if(w==='rally'){P([[f,-.16],[t,-.16],[t,.16],[f,.16]],A);U(cf.col==='#1b4fa8'?'21':'47',lerp(bz0,bz1,.5),0,.34,WH,.7)}if(w==='flame'){for(const[k,l,q]of[[A,.95,.62],['#ffb02a',.68,.46],['#fff0b0',.40,.30]]){g.fillStyle=k;g.beginPath();g.moveTo(f-.1,-hw);for(let i=0;i<7;i++){const x0=-hw+i*hw*2/7,x1=-hw+(i+1)*hw*2/7,e=(bz1-f)*l*(i%2?.72:1);g.bezierCurveTo(f+e*.5,x0+.02,f+e*.6,(x0+x1)/2-.03,f+e,(x0+x1)/2);g.bezierCurveTo(f+e*.6,(x0+x1)/2+.03,f+e*.4,x1-.04,f+e*.16,x1)}g.lineTo(f-.1,hw);g.fill()}}if(w==='digi'){const r=rng(37),K=[A,'#1c2118','#a49a78'],q=.06;for(let i=0;i<260;i++){g.fillStyle=K[i%3];const z=f+Math.floor(r()*(t-f)/q)*q,x=-1+Math.floor(r()*2/q)*q;for(let a=0;a<4;a++)g.fillRect(z+Math.floor(r()*4-1)*q,x+Math.floor(r()*3-1)*q,q*(1+Math.floor(r()*3)),q)}}if(w==='spot'){const r=rng(41);for(let i=0;i<150;i++){const z=lerp(f,t,r()),x=(r()-.5)*2,q=.04+r()*.035,a0=r()*6;g.strokeStyle=A;g.lineWidth=q*.62;for(let k=0;k<3;k++){g.beginPath();g.arc(z,x,q*1.25,a0+k*2.1,a0+k*2.1+1.35);g.stroke()}}}if(w==='star'){const r=rng(43);for(let i=0;i<260;i++){g.globalAlpha=.4+r()*.6;g.fillStyle=A;g.beginPath();g.arc(lerp(f,t,r()),(r()-.5)*2,.003+r()*r()*.012,0,7);g.fill()}g.globalAlpha=1}if(w==='sun'){for(let i=0;i<16;i++){const a=(i/15-.5)*2.6,e=.05;P([[bz1+.1,0],[bz1+.1-Math.cos(a-e)*3,Math.sin(a-e)*3],[bz1+.1-Math.cos(a+e)*3,Math.sin(a+e)*3]],i%2?A:A+'88')}}if(w==='help'){U('SOS',lerp(bz0,bz1,.5),0,.24,I1,.9)}
 if(w==='fade'){g.fillStyle=fadeG();g.fillRect(f-.3,-1.2,t-f+.6,2.4)}if(w==='tiger')tiger(-hw,hw,55);if(w==='hex')hexes(-hw-.1,hw+.1,59);if(w==='bolt')P([[bz1,-.05],[lerp(bz0,bz1,.42),-.20],[lerp(bz0,bz1,.52),-.02],[bz0,.03],[lerp(bz0,bz1,.60),.20],[lerp(bz0,bz1,.50),.03]],A);
 /* tail */
 g.setTransform(LVK,0,0,LVK,LVK,1874);if(w!=='none'||cf.stk){const q=(str,x,y,h,k,mw)=>{g.save();g.translate(x,y);g.scale(.01,.01);g.font=F(h*100);g.textAlign='center';g.textBaseline='middle';g.fillStyle=k;g.fillText(str,0,0,mw*100);g.restore()};q('БАРТААТ ЗАМ',0,.30,.075,w==='trail'?'#ffc21f':cf.stk?WH:A,.8)}
 let o=c;if(!own){o=document.createElement('canvas');o.width=o.height=1024;o.getContext('2d').drawImage(c,0,0,1024,1024)}const x=new T.CanvasTexture(o);x.flipY=false;x.anisotropy=8;x.premultiplyAlpha=true;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.lod=own?1:0;return x}
