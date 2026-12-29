/* ================= Four seasons on one land ================= */
/* gA gB grass lush and dry, sA sB soil dark and light, fo far woods, le what lies on rock ledges, snw [snow line, blend, dusting], mud how deep the bogs are, wat water colour, lev how high the rivers run,
   sunUp sunDn daylight, el how high the sun climbs, hem light thrown back by the ground, ex exposure, leaf [larch, birch] or null when bare, rain: storms bring rain, temp degrees at noon in the valley */
const SEASONS={
 winter:{mn:'Өвөл',en:'Winter',gA:'#fff',gB:'#fff',sA:'#241c15',sB:'#4a3a2a',fo:[.030,.044,.036],le:[.80,.84,.90],snw:[0,1,1],sno:1,mud:0,wat:[.01,.03,.04],lev:0,bank:.50,up:6.5,dn:18.6,el:.40,hem:[1,1,1],ex:1,leaf:null,rain:0,temp:-22,cs:0},
 spring:{mn:'Хавар',en:'Spring',gA:[.112,.125,.048],gB:[.245,.200,.105],sA:[.070,.046,.028],sB:[.225,.160,.100],fo:[.050,.066,.034],le:[.10,.10,.06],snw:[112,46,.55],sno:0,mud:1.25,wat:[.045,.050,.032],lev:.16,bank:.22,up:5.6,dn:20,el:.72,hem:[.44,.42,.36],ex:1.12,leaf:['#93a04f','#9fae58'],rain:1,temp:9,cs:.55},
 summer:{mn:'Зун',en:'Summer',gA:[.084,.104,.036],gB:[.232,.200,.098],sA:[.078,.052,.031],sB:[.275,.200,.128],fo:[.026,.050,.020],le:[.085,.105,.045],snw:[262,60,0],sno:0,mud:1,wat:[.010,.040,.040],lev:0,bank:.22,up:4.9,dn:21.4,el:1.12,hem:[.42,.44,.34],ex:1.06,leaf:['#6c7a3e','#66793a'],rain:1,temp:24,cs:.62},
 autumn:{mn:'Намар',en:'Autumn',gA:[.185,.145,.060],gB:[.310,.235,.120],sA:[.070,.045,.027],sB:[.235,.165,.102],fo:[.150,.098,.024],le:[.155,.115,.05],snw:[176,60,.10],sno:0,mud:.95,wat:[.010,.034,.040],lev:-.06,bank:.22,up:6.2,dn:19,el:.58,hem:[.50,.45,.34],ex:1.10,leaf:['#cf9a35','#d2a73e'],rain:1,temp:7,cs:.55}};
const SEASK=Object.keys(SEASONS),SN=()=>SEASONS[SET.season]||SEASONS.winter,isW=()=>SN().sno===1;
/* the colour of snow on roofs and woodpiles, or of what is under it */
const snowOr=k=>isW()?'#eef2f7':k;
function setSeason(){const s=SN(),lin=v=>Array.isArray(v)?v:hexC(v);for(const[u,k]of[['uGA','gA'],['uGB','gB'],['uSA','sA'],['uSB','sB'],['uFo','fo'],['uLe','le'],['uSnw','snw']])U[u].value.set(...lin(s[k]));U.uSno.value=s.sno;U.uMud.value=s.mud;U.uBk.value=s.bank;U.uWaC.value.set(...s.wat);U.uWLv.value=s.lev;U.uFo.value.set(...s.fo)}
