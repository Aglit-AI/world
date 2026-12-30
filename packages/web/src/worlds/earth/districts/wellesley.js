import {t} from '../../../i18n.js';
import {bindVisitSlab} from './terrain.js';
import {handmade} from './handmade.js';
import {addBench} from '../benches.js';
import {crownRadius} from './crown.js';
import {G} from '../../../core.js';
// Wellesley College, outdoor study. OpenFreeMap z14, © OpenStreetMap
// contributors (ODbL). Never replace a footprint or infer an open entrance.
// Reference: wellesley.edu/campus-map, June 2026 accessibility guide.
// Green Hall: Commons Green_Hall,_Wellesley_College,_Wellesley_MA.jpg.
// Ruhlman 2015 program p.5 gives 182 feet through the highest finial.
// Sections fitted by hand to USGS MA_CentralEastern_1_2021 in a local
// east/south frame. Datum per shell uses nearby ground, not sea level.
// Footprint offsets, bay rhythm, small roofs and trim remain estimates.
const limestone='#d8c9ac',slate='#666b6b',glass='#384248';
const studies=[
 // name, interior sample, wall height, courses of windows, wall, bay pitch, treatment
 ['Green Hall',42.2931332,-71.305289,11.8,2,'#8e5947',4.3,'green'],
 ['Pendleton Hall',42.2938618,-71.3053278,13,3,'#925c50',4,'quad'],
 ['Jewett Arts Center',42.2934253,-71.306811,10.4,2,'#925a48',3.1,'studio'],
 ['Davis Museum',42.2936297,-71.3074139,11.6,2,'#a46049',5,'gallery'],
 ['Wang Campus Center',42.2945423,-71.3089225,8,2,'#97604a',4.1,'wang'],
 ['Clapp Library',42.291467,-71.3064134,12.7,3,'#d1c4ab',3.4,'library'],
 ['Houghton Chapel',42.2914908,-71.3045815,8.1,1,'#987f6b',4.6,'chapel'],
 ['Billings Hall',42.2909928,-71.305389,6.3,2,'#b57649',4.2,'billings']
];
function contains(r,x,z){
 let hit=false;
 for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[c,d]=r[j];
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
 }
 return hit;
}
export function wellesley(data,frame){
 const houses=[];
 for(const cell of data.cells.values())for(const h of cell.houses)
   if(!h.part&&!h.lift&&!h.authored&&!h.protected&&!h.campusArt&&!h.model&&h.size>300)houses.push(h);
 for(const [name,lat,lon,height,levels,colour,pitch,style] of studies){
   const [x,z]=frame.position(lat,lon);
   const matches=houses.filter(h=>!h.campusArt&&(style==='wang'||h.rim.length===1)&&contains(h.rim[0],x,z)&&!h.rim.slice(1).some(r=>contains(r,x,z)));
   if(matches.length!==1)continue;
   const h=matches[0],campusArt={style,pitch,wall,origin:frame.position(42.293,-71.3054)};
   if(style==='wang'){
     registerWang(h,campusArt,data);
     if(!campusArt.mapAt)continue;
     brendaApproach(data,frame);
     if(data.mask){
       const old=data.mask.paving,art=campusArt;
       data.mask.paving=(a,c)=>art.paved(a,c)||old?.(a,c);
     }
   }
   if(style==='gallery')registerDavis(h,campusArt);
   if(style==='studio')registerJewett(h,campusArt,data);
   // Preserve mounted studies with registered jambs. A
   // replacement facade must not close an authored collision opening.
   if(campusArt.splitContact&&campusArt.drawElevation)Object.assign(h,handmade);
   if(sections[style])Object.assign(campusArt,{roof:folds,skyline:(b,y,tri)=>folds(b,y,{tri})});
   const label=(n,a,b)=>{
     if(!data.names?.some(([s,u,v])=>s===n&&Math.hypot(u-a,v-b)<70))
       data.names?.push([n,a,b,false,'building',undefined,h.rim]);
   };
   if(style==='green'){
     const [tx,tz]=frame.position(42.2929641,-71.3053004);
     const [fx,fz]=frame.position(42.2926483,-71.3055682);
     if(contains(h.rim[0],tx,tz)){
       Object.assign(campusArt,{tx,tz,roof,skyline:(b,y,tri)=>roof(b,y,{tri})});
       label('Galen Stone Tower',tx,tz);
     }
     if(contains(h.rim[0],fx,fz))label('Founders Hall',fx,fz);
   }
   Object.assign(h,{name,height,levels,colour,tile:slate,unknown:false,
     pitched:false,tiered:true,shape:'flat',campusArt});
   label(name,x,z);
 }
}
function wall(b,{x,z,u,v,l,base,wall:top,box,tri}){
 if(l<.4)return;
 const {style,pitch}=b.campusArt,dx=(u-x)/l,dz=(v-z)/l,yaw=Math.atan2(-dz,dx);
 const part=(s,y,w,h,d,c)=>box(x+dx*s,y,z+dz*s,w,h,d,yaw,c);
 const band=(y,h,d,c)=>part(l/2,y,l,h,d,c);
 band(base+.32,.64,.32,'#776c61');
 band(top-.27,.21,.36,limestone);
 band(top-.06,.18,.48,slate);
 if(l<2.6)return;
 const count=Math.max(1,Math.floor((l-.6)/pitch)),step=(l-.6)/count;
 const studio=style==='studio'||style==='wang',chapel=style==='chapel',library=style==='library';
 const rise=(top-base-1.2)/b.levels;
 if(l>5){
   // The stone base has larger, staggered joints than the window trim.
   for(let k=1;k<l;k+=2.15)part(k,base+.31,.033,.59,.335,'#534f49');
   if(library)for(let j=1;j<b.levels;j++)band(base+.58+rise*j,.23,.46,'#e3dac5');
   if(style==='wang')band(base+.58+rise,.52,.69,'#67483a');
 }
 for(let i=0;i<count;i++){
   const s=.3+step*(i+.5);
   if(chapel||library||style==='gallery'||studio)
     part(s-step*.46,(base+top)/2,.36,top-base,.64,chapel?'#a69880':b.colour);
   if(style==='gallery'){
     part(s,top-1.52,step*.76,.85,.16,glass);
     continue;
   }
   const w=Math.min(step*(studio?.82:chapel?.38:.58),3.4);
   for(let j=0;j<b.levels;j++){
     const h=rise*(chapel?.65:studio?.72:.56),y=base+.58+(j+.5)*rise;
     part(s,y,w+.23,h+.26,.19,limestone);
     const pane=studio?'#45616b':chapel?'#4e475a':glass;
     part(s,y,w,h,.23,pane);
     part(s,y+h*.34,w,.25*h,.235,studio?'#718890':'#596568');
     part(s,y-h/2-.1,w+.38,.16,.46,limestone);
     const panes=w>2.1?3:2;
     for(let k=1;k<panes;k++)part(s+w*(k/panes-.5),y,.085,h,.27,limestone);
     part(s,y+h*.18,w,.08,.26,studio?slate:limestone);
     if(chapel){
       for(const side of [-1,1]){
         const p=(a,t)=>[x+dx*(s+a)+side*dz*.121,y+h/2+t,z+dz*(s+a)-side*dx*.121];
         tri(p(-w/2,0),p(w/2,0),p(0,1.52),glass,true);
       }
     }
   }
 }
}

// Tower-local axes follow the long wall of Green Hall. Sample the same
// pitched planes for flight landings and the near and distant meshes.
function roof(b,cap,{tri,box}){
 const {tx:x,tz:z}=b.campusArt,yaw=-.49,C=Math.cos(yaw),S=Math.sin(yaw);
 const point=(a,h,d)=>[x+C*a+S*d,cap+h,z-S*a+C*d];
 const block=(a,y,d,w,h,t,c)=>box?.(...point(a,y,d),w,h,t,yaw,c);
 const brick='#875947',trim='#beaa8e',shade='#302e2c';
 const crown=182*.3048-b.height,deck=crown-5;
 function face(a,b,c,d,tint){
   tri(a,b,c,tint,true);tri(a,c,d,tint,true);
 }
 // The belfry is east of the ridge, not on its centre line.
 const wing=(a,y,d)=>point(a-8.3,y,d);
 const dormer=(a,...args)=>block(a-8.3,...args);
 const lower=folds(b,cap,{tri,box});
 for(const side of [-1,1]){
   face(wing(0,8,-49),wing(side*7,0,-49),wing(side*7,0,0),wing(0,8,0),slate);
   tri(wing(0,8,-49),wing(side*7,0,-49),wing(0,0,-49),brick,true);
   for(let i=0;i<6;i++){
     const d=-10-6.7*i;
     dormer(side*5.84,1.36,d,2.4,2.74,2.66,brick);
     dormer(side*7.06,1.37,d,.13,2.25,1.55,glass);
     dormer(side*7.15,1.37,d,.1,2.25,.12,trim);
     tri(wing(side*7.06,2.72,d-1.34),wing(side*7.06,2.72,d+1.34),wing(side*7.06,4.1,d),brick,true);
     for(const k of [-1,1])face(wing(side*7.06,4.1,d),wing(side*7.06,2.72,d+k*1.34),
       wing(side*2,2.72,d+k*1.34),wing(side*2,4.1,d),slate);
   }
 }
 for(let i=0;i<4;i++){
   const side=(a,y,d)=>point([a,d,-a,-d][i],y,[d,-a,-d,a][i]);
   face(side(-6,0,6),side(6,0,6),side(6,deck,6),side(-6,deck,6),brick);
   const piece=(a,y,d,w,h,t,c)=>box?.(...side(a,y,d),w,h,t,yaw+i*Math.PI/2,c);
   for(const y of [3,deck-14,deck-12.8,deck-.4])piece(0,y,6,12.5,.44,.76,trim);
   for(const a of [-3,0,3]){
     piece(a,deck-7,6.09,2.45,10.5,.24,trim);
     piece(a,deck-7,6.24,1.98,10,.18,shade);
     piece(a,deck-7,6.38,.14,10,.19,limestone);
     for(let j=0;j<9;j++)piece(a,deck-11.5+j,6.35,2,.1,.17,slate);
   }
   for(const a of [-4.8,-1.5,1.5,4.8])piece(a,deck/2,6.22,.48,deck,.57,trim);
   piece(6,deck/2,6,1.55,deck,1.55,brick);
   const corner=(a,d)=>side(6+a,deck,6+d);
   const tip=side(6,crown,6);
   const base=[corner(-.83,-.83),corner(.83,-.83),corner(.83,.83),corner(-.83,.83)];
   for(let j=0;j<4;j++)tri(base[j],base[(j+1)%4],tip,trim,true);
 }
 face(point(-6,deck,-6),point(6,deck,-6),point(6,deck,6),point(-6,deck,6),slate);
 return {...lower,top:cap+crown,height(X,Z){
   const a=C*(X-x)-S*(Z-z),d=S*(X-x)+C*(Z-z);
   const corner=Math.max(Math.abs(Math.abs(a)-6),Math.abs(Math.abs(d)-6));
   if(corner<=.83)return cap+crown-5*corner/.83;
   if(Math.abs(a)<=6.3&&Math.abs(d)<=6.3)return cap+deck;
   const wingTop=d>=-49&&d<=0&&Math.abs(a+8.3)<=7?cap+8*(1-Math.abs(a+8.3)/7):-Infinity;
   return Math.max(wingTop,lower.height(X,Z));
 }};
}

// Centre east/south, plan rotation, half spans, rise at the eaves,
// ridge rise and roof finish. Cross sections run along the first axis.
const copper='#627776',clay='#9b503b',zinc='#83888a';
const sections={
 green:[[-24,42,.36,29,8,0,4.6,slate],[1,50,1.93,9,5,0,6,slate],
   [29,-41,.49,22,6,1,7.5,slate],[16,17,.49,18,5,0,3.5,slate]],
 quad:[[-49,-107,0,27,7,0,4.4,slate],[7,-94,.49,29,7,0,5.7,slate],
   [-55,-110,1.57,14,5,1,6.2,slate]],
 gallery:[[-161,-82,.31,11.3,12.2,13.2,13.2,zinc]],
 studio:[[-108,-72,.31,11.6,10,4.6,4.6,'#585754'],[-112,-24,.31,26,7,4,6.9,zinc]],
 library:[[-99,160,1.91,15,1.6,2.3,2.3,copper],[-71,170,1.91,15,1.6,2.3,2.3,copper]],
 chapel:[[70,167,1.91,18,7.4,0,7.4,clay],[68,171,.34,17,7,0,6.6,clay]],
 billings:[[4,222,1.91,16,7,0,4.9,slate],[15,196,.34,14,5,3.5,8.4,slate]],
 wang:[[-289,-171,.1,14,8,0,3.4,zinc],[-273,-167,.41,8,6,0,2.3,zinc]]
};
// Fitted broken eave on the lawn photograph. Heights above the
// district cap. Use the same segments for roof triangles and support.
function southProfile(half){
 return [[-half-.55,3.32],[-half+.81,3.03],[-6.28,2.81],[-5.14,3.39],[1.12,1.68]];
}
function folds(b,cap,{tri,box}){
 const {origin:[ox,oz],style}=b.campusArt,planes=[];
 const face=(a,c,d,e,t)=>{tri(a,c,d,t,true);tri(a,d,e,t,true)};
 function fold(x,z,r,w,d,e,h,t){
   const C=Math.cos(r),S=Math.sin(r);
   const pt=(u,v,y)=>[ox+x+C*u-S*v,cap+y,oz+z+S*u+C*v];
   for(const k of [-1,1]){
     face(pt(-w,k*d,e),pt(w,k*d,e),pt(w,0,h),pt(-w,0,h),t);
     if(e>0){
       face(pt(-w,k*d,0),pt(w,k*d,0),pt(w,k*d,e),pt(-w,k*d,e),b.colour);
       face(pt(k*w,-d,0),pt(k*w,d,0),pt(k*w,d,e),pt(k*w,-d,e),b.colour);
     }
     if(h>e)tri(pt(k*w,-d,e),pt(k*w,d,e),pt(k*w,0,h),b.colour,true);
   }
   if(h>e)box?.(...pt(0,0,h),2*w,.17,.24,-r,t);
   planes.push((a,c)=>{
     const u=(a-x)*C+(c-z)*S,v=(c-z)*C-(a-x)*S;
     return Math.abs(u)<=w&&Math.abs(v)<=d?h-(h-e)*Math.abs(v)/d:-Infinity;
   });
 }
 for(const row of sections[style])fold(...row);
 if(style==='wang'&&b.campusArt.southFold){
   const {x,z,half}=b.campusArt.southFold,edges=southProfile(half);
   const pos=(a,d,h)=>[ox+x+a,cap+h,oz+z+d];
   const near=1.48,far=-4.18;
   // Close only the wedge above the continuous header. No interior
   // face extends down across the south clerestory.
   const start=-half+.81,last=-5.14,header=2.49;
   const sideWall=(a,top)=>face(pos(a,-.46,0),pos(a,-3.86,0),
     pos(a,-3.86,top),pos(a,-.46,top),'#aa7565');
   sideWall(start,edges[1][1]-.28);
   sideWall(last,edges[3][1]-.28);
   for(let i=1;i<edges.length;i++){
     const [a,ha]=edges[i-1],[end,hb]=edges[i];
     const A=(d,down)=>pos(a,d,ha-down),B=(d,down)=>pos(end,d,hb-down);
     if(i===2||i===3)
       for(const d of [-.46,-3.86])
         face(pos(a,d,header),pos(end,d,header),B(d,.28),A(d,.28),'#b17e6c');
     face(A(far,0),A(near,0),B(near,0),B(far,0),'#716163');
     face(A(near,.28),A(far,.28),B(far,.28),B(near,.28),'#897568');
     for(const d of [near,far]){
       for(const [lo,hi,color] of [[0,.055,'#57494b'],[.055,.22,'#996e68'],[.22,.28,'#5c4844']])
         face(A(d,lo),B(d,lo),B(d,hi),A(d,hi),color);
     }
     if(i===1)face(A(far,0),A(near,0),A(near,.28),A(far,.28),'#805d59');
     if(i===edges.length-1)face(B(near,0),B(far,0),B(far,.28),B(near,.28),'#805d59');
     planes.push((u,v)=>u>=x+a&&u<=x+end&&v>=z+far&&v<=z+near?
       ha+(hb-ha)*(u-x-a)/(end-a):-Infinity);
   }
 }
 if(style==='gallery'){
   // Five adjacent light monitors on the tall brick gallery.
   for(let i=-2;i<=2;i++)fold(-161-4.5*i*.305,-82+4.5*i*.952,.31,11.3,2.25,13.2,17.7,zinc);
 }
 if(style==='chapel'){
   const p=(x,z,y)=>[ox+69+x,cap+y,oz+169+z];
   const ring=[[-2,-2],[2,-2],[2,2],[-2,2]];
   for(let i=0;i<4;i++){
     const a=ring[i],c=ring[(i+1)%4];
     face(p(...a,5),p(...c,5),p(...c,11),p(...a,11),'#493c34');
     tri(p(...a,11),p(...c,11),p(0,0,17),clay,true);
     box?.(...p(...a,8),.28,6,.28,0,limestone);
   }
   planes.push((a,c)=>{const d=Math.max(Math.abs(a-69),Math.abs(c-169));return d<=2?17-3*d:-Infinity});
 }
 const xs=b.rim[0].map(p=>p[0]),zs=b.rim[0].map(p=>p[1]);
 const l=Math.min(...xs)-2,r=Math.max(...xs)+2,n=Math.min(...zs)-2,s=Math.max(...zs)+2;
 return {x:(l+r)/2,z:(n+s)/2,w:(r-l)/2,d:(s-n)/2,yaw:0,
   top:cap+(style==='gallery'?17.7:style==='chapel'?17:Math.max(...sections[style].map(v=>v[6]))),
   height(x,z){let y=-Infinity;for(const plane of planes)y=Math.max(y,plane(x-ox,z-oz));return cap+y}};
}

// Wang, south lawn. Architectural Record July 2006 pp.112–115.
// Estimated terrace opening aligned with the mapped footway and lawn
// photograph. Only the bistro is modeled, not the upper visitor levels.
// Approximate paved portions only. Keep the same local rise for geometry
// and walking. Evaluate mesh edges directly to avoid round-trip error at
// the exact join with the ground, especially on the rotated museum facade.
function entryGrade(ground,floor,x,z,a,c,half,run){
 const y=ground(x,z);
 const across=Math.min(1,Math.max(0,1+half-Math.abs(a)));
 return y+(floor-y)*Math.max(0,Math.min(1,1-c/run))*across;
}
function apronHeight(grades,cols,a,c){
   const j=Math.min(grades.length-2,Math.floor(c*2)),v=c*2-j;
   let i=0;
   while(i<cols.length-2&&a>cols[i+1])i++;
   const u=(a-cols[i])/(cols[i+1]-cols[i]);
   const A=grades[j][i],B=grades[j][i+1],C=grades[j+1][i+1],D=grades[j+1][i];
   return u>=v?A*(1-u)+B*(u-v)+C*v:A*(1-v)+D*(v-u)+C*u;
 }
function apron(tri,point,columns,start,end,tones){
 for(let j=start;j<end;j++){
   for(let i=1;i<columns.length;i++){
     const lo=columns[i-1],hi=columns[i],color=tones[(i+Math.floor(j/2))%tones.length];
     const a=point(lo,j/2),b=point(hi,j/2),c=point(hi,(j+1)/2),d=point(lo,(j+1)/2);
     tri(a,d,c,color);tri(a,c,b,color);
   }
 }
}
const wangRevision='wang-terrace-v28',terraceSlab=.18;
// South lawn, Architectural Record July 2006 p.113, terrace sheet 04.
// Keep the overhead projection independent of the public room. Its
// soffit starts at the head of the upper glazing. No upper route.
const brow={x:-.72,width:8.64,depth:3.08,thickness:1.06,guard:1.02};
const browBottom=height=>height-.85+.055;
// Architectural Record July 2006 p113, short terminal stone by the
// planting. Fit inside the graded apron with 1.12 m clear on the east.
// Same sampled footing, no-grip stop, tree clearance and Sit/Stand gate.
const lawnSeats=[[2.34,3.54,1.92,.62],[4.36,3.54,1.92,.62],[5.80,3.54,.76,.62]];
const stoolHeight=.635,stoolWidth=.46;
let seatCylinder;
import {davisHandoff,davisFrames,davisBays,davisSide,northLayout,bridgeEntry,southLights,southDepth,windowChairs,bridgeBays,bridgeWindows,davisEntry,davisHalf,davisFlight,davisPlans,plans as wangSource,wangId,sill,entryX,halfDoor,wangSeats as barSeats,wangFurniture as barFurniture} from './wellesleyPlans.js';
// The shared M and mini renderers place frontage windows at z=-1.
// Translate every view-space anchor, leaving the saved floor and world
// collisions in their original threshold-relative metre frame.
const mapFront=-1;
// The reverse flood fills whole room rectangles, including the facade.
// Mirror the two split wall runs and the returns in its own map frame.
// Use the same physical door gap as splitContact, with no invisible gate.
function guideWalls(half,depth,entry,gap,innerFaces=false){
 const left=entry-gap,right=entry+gap;
 return [
   [(left-half)/2,0,mapFront,left+half,3.1,.36],
   [(right+half)/2,0,mapFront,half-right,3.1,.36],
   [0,0,mapFront-depth-(innerFaces?.1:0),2*half,3.1,.2],
   ...[-1,1].map(side=>[side*(half+(innerFaces?.09:0)),0,mapFront-depth/2,innerFaces?.18:.2,3.1,depth])
 ];
}
// Terrace Level 04, Architectural Record July 2006 pp.113,117.
// Keep the modeled inner faces. Dimensions are estimates in metres above
// the finished floor, independent of the College Road and Davis sections.
const terraceClear=3.09,terraceDeck=.48,terraceHead=2.49,terraceTrack=-.44;
const terraceLining=.07,terraceBacking=.18,terraceRear=southDepth+terraceLining;
const terraceEnd=terraceRear+terraceBacking,terraceFrame=.32;
const terraceSides=[[-6.3,entryX-halfDoor],[entryX+halfDoor,6.3]]
 .map(([lo,hi])=>[(lo+hi)/2,-.22,hi-lo,.32]);
const terraceReturns=[
 ...[-1,1].map(k=>[k*6.39,-terraceEnd/2,.18,terraceEnd]),
 [0,-(southDepth+terraceEnd)/2,12.6,terraceEnd-southDepth]
];
// Architectural Record July 2006 p117. Infill one station on the
// west half only. Preserve the east counter approach and table index.
const barInfill=[(barSeats[0][0]+barSeats[1][0])/2,barSeats[0][1]];
const wangSeats=[...barSeats,barInfill];
const wangFurniture=[...barFurniture,[...barInfill,stoolWidth,stoolWidth]];
const wangObstacles=wangFurniture.map(([x,z,w,d])=>[x,0,z,w,1.1,d]);
const furnitureTop=i=>i===1||i===2?terraceClear:i===0?.815:i===6?.76:stoolHeight;
const planObstacles=[...terraceSides,...terraceReturns]
 .map(([a,c,w,d])=>[a,0,c+mapFront,w,terraceClear,d]).concat(
 // Allow a half-cell at stool corners where the guide joins grid turns
 // diagonally. Only the guide buffer grows, never the rendered seat.
 wangObstacles.map(([x,y,z,w,,d],i)=>{
   const extra=wangSeats.some(([a,c])=>a===x&&c===z) ? .4 : 0;
   return [x,y,z+mapFront,w+extra,furnitureTop(i),d+extra];
 }));
const northTrack=-.30,northEntryId='wellesley-wang-campus-center-north-bridge';
const wangPanes=southLights.map(([a,b])=>[a,b]);
const sideStart=davisEntry+davisHalf+.055,sideEnd=-2.5;
const lobbyPanes=[davisSide,...davisBays];
function frontageView(f,panes){
 const shift=p=>({...p,z:p.z+mapFront});
 const rectangle=([x,z,w,d])=>[x,z+mapFront,w,d];
 return {...f,rooms:f.rooms.map(shift),features:f.features.map(shift),
   doors:f.doors.map(rectangle),furniture:f.furniture.map(rectangle),
   windows:panes.map(([a,b])=>({x:(a+b)/2,width:b-a,z:mapFront}))};
}
function sliderPlan(f,track){
 return {...f,revision:8,
   doors:f.doors.map((door,i)=>i?door:[door[0],track,door[2],door[3]]),
   features:f.features.map(p=>p.publicEntry?{...p,z:track}:p)};
}
function localizeWang(f){
 f=sliderPlan(f,terraceTrack);
 const keys=['wang.exit','wang.counter','wang.seats'];
 // Guide to the standing side of the first stool, never to its solid.
 const [x,z]=barSeats[0],id='wang-west-bar-seat';
 const features=f.features.filter(p=>p.id!==id).map((p,i)=>keys[i]?{...p,name:t(keys[i],p.name)}:p);
 features.push({id,kind:'service',name:t('wang.barSeat','Bar seating'),x,z:z+1,to:[]});
 return frontageView({...f,revision:10,furniture:[...wangFurniture,...windowChairs],floorLabel:t('wang.ground',f.floorLabel),
   features},wangPanes);
}
const wangPlans=wangSource.filter(f=>f.id==='1').map(localizeWang);
// Level 2 is entered independently from the north sidewalk. The bridge
// centerline follows the 2021 returns and the architect's 2007 photograph.
// No inferred indoor shortcut between this entrance and Punch's Alley.
const northGlass=bridgeWindows.map(({x,width})=>[x-width/2,x+width/2]);
// College Road Level, keys 10–12. Fit in the existing Forum frame.
// Occupied connections and millwork are inferred. No lower-level link.
const wangWingSource='https://msmearch.com/wp-content/gallery/wellesley-college-lulu-chow-wang-campus-center-and-davis-garage-drawings/wellesley-level2.jpg';
const wing617=[
 ['Student organization storage',-16.4,-17.6,13.2,4.1,'room'],
 ['East passage',-16.4,-21,13.2,3.4,'hall'],
 ['Meeting room',.6,-13,6.4,8,'room']
].map(([name,x,z,w,d,kind])=>({name,x,z,w,d,kind,source:wangWingSource,
 estimated:true,confidence:'inferred',wing617:true}));
const portals617=[
 [-3.2,-19.3,0,2.2],[-6,-17.6,1.6,0],[.6,-7,0,1.6]
];
const casework617=Array.from({length:7},(_,i)=>[-15.05+i*1.64,-14.06,1.60,.56,2.12]);
const work617=[-12.4,-16.14,3.1,.84,.88];
const meeting617=[3.94,-9,3.24,1.22,.75];
// Pulled-out meeting chairs. Leave an aisle on the cushion side.
const chairs617=[-1,1].flatMap(k=>[-1,0,1].map(i=>[meeting617[0]+i,meeting617[1]+k*2.10,.54,.56,.88]));
const fixtures617=[...casework617,work617,meeting617,...chairs617];
const northPlans=wangSource.filter(f=>f.id==='2').map(localizeNorth);
function localizeNorth(f){
 f=sliderPlan(f,northTrack);
 // College Road 11. The smaller table has its own usable approach.
 // This runs during module initialization, before the local layout aliases.
 const [x,z,,depth]=northLayout.lounge[0],table=northLayout.lowTable;
 const id='wang-forum-lounge-table';
 const features=f.features.filter(p=>p.id!==id).map((p,i)=>i<2?
   {...p,name:t(i?'wang.forumSeats':'wang.bridgeExit',p.name)}:p);
 // Center the target in the aisle, off both solid footprints.
 features.push({id,kind:'service',name:t('wang.loungeTable','Lounge table'),
   x,z:(z-depth/2+table[1]+table[3]/2)/2,to:[]});
 const seatId='wang-meeting-table', [mx,mz,,md]=meeting617, [,cz,,cd]=chairs617[3];
 if(!features.some(p=>p.id===seatId))features.push({id:seatId,kind:'service',
   name:t('wang.meetingTable','Meeting table'),x:mx,z:(mz+md/2+cz-cd/2)/2,to:[]});
 const doors=[...f.doors.slice(0,3),...portals617];
 const rooms=f.rooms.slice(0,3).map((p,i)=>({...p,name:t(['wang.foyer','wang.hall','wang.forum'][i],p.name)}));
 const furniture=[...northLayout.benches,...northLayout.sofaTables,northLayout.column,
   ...northLayout.lounge,northLayout.lowTable,...fixtures617.map(p=>p.slice(0,4))];
 return frontageView({...f,revision:12,doors,furniture,rooms:[...rooms,...wing617],
   doorIds:doors.map((_,i)=>i?'':northEntryId),
   floorLabel:t('wang.second',f.floorLabel),
   features:features.map(p=>p.publicEntry?{...p,entryId:northEntryId}:p)},northGlass);
}
const {foyer,hall,forum,benches,sofaTables,column,lounge,lowTable}=northLayout;
// Register the usable cushion line between the arms, clear of the back.
const forumSeats=[...benches.map(([a,c,w],i)=>[a,c+(i?1:-1)*.07,w-.2]),...lounge.map(([a,c,w],i)=>
 // Center the sit line between the inner arm faces and forward of
 // the back cushion. Keep the authored seat footprint on both maps.
 [a,c+(i?1:-1)*.06,w-.12])];
const northRooms=[foyer,hall,forum,...wing617],east=hall.x+hall.w,far=forum.x+forum.w;
const northWalls=[
 [(east+bridgeEntry.half)/2,foyer.z-.09,bridgeEntry.half-east,.18],
 [hall.x-.09,hall.z+hall.d/2,.18,hall.d],// Hall to meeting, clear from -7.8 to -6.2.
 [east+.09,-10.4,.18,5.2],[east+.09,-5.14,.18,2.12],
 [3.89,-4.91,6.22,.18],[7.09,-8.91,.18,8.18],
 [(east+far)/2,hall.z+.09,far-east,.18],
 // Open from Forum to east passage. The store faces the passage.
 [-3.29,-15.6,.18,5.2],[-3.29,-20.7,.18,.6],
 [-16.49,-17.16,.18,7.68],[-9.89,-13.41,13.02,.18],
 [-11.6,-17.51,9.6,.18],[-4.29,-17.51,1.82,.18],
 [-9.98,-21.09,13.2,.18],[far+.09,forum.z+forum.d/2,.18,forum.d],
 [forum.x+forum.w/2,forum.z-.09,forum.w+.36,.18]
];
const northBlocks=[...fixtures617,...northWalls.map(p=>[...p,3.36]),[...column,3.36],
 ...benches.map(p=>[...p,.84]),...sofaTables.map(p=>[...p,.42]),
 ...lounge.map(p=>[...p,.84]),[...lowTable,.42]];
const northObstacles=guideWalls(bridgeEntry.half,bridgeEntry.depth,0,bridgeEntry.gap,true)
 .filter((_,i)=>i!==2).concat(northBlocks.map(([a,c,w,d,h])=>[a,0,c+mapFront,w,h,d]));
const topOf=(b,floor)=>b.base+b.height-floor;
// Keep every inner ring. Refuse an expansion across a void even if all
// four corners pass. Clip each segment to the proposed floor rectangle.
function cutsRoom(holes,local,rooms){
 return holes.some(hole=>{
   const points=hole.map(p=>local(...p));
   return rooms.some(r=>contains(points,r.x+r.w/2,r.z+r.d/2)||points.some(([x,z],i)=>{
     const [u,v]=points[(i+1)%points.length];
     let lo=0,hi=1;
     for(const [a,b,s,t] of [[x,u,r.x,r.x+r.w],[z,v,r.z,r.z+r.d]]){
       if(a===b){if(a<s||a>t)return false;continue}
       const j=(s-a)/(b-a),k=(t-a)/(b-a);
       lo=Math.max(lo,Math.min(j,k));hi=Math.min(hi,Math.max(j,k));
     }
     return lo<=hi;
   }));
 });
}
// Hursley bridge view and Architectural Record July 2006 pp112–113.
// https://msmearch.com/wp-content/gallery/wellesley-college-lulu-chow-wang-campus-center-and-davis-garage-images/0101-87339a-d.jpg
// Paired sliding glass on an interior track is a simulation choice.
// Travel clears the jambs by 50 mm. Rebind contacts at the current pose.
function wangLeaves(x,z,yaw,gap,h,track,key,owner=wangId){
 const C=Math.cos(yaw),S=Math.sin(yaw),leaves=[-1,1].map(side=>({side}));
 const local=(p,q)=>[(p-x)*C-(q-z)*S,(p-x)*S+(q-z)*C];
 let origin,floor,last=0,slide=0;
 // At the terrace the inner stile can be approached from the room
 // side of either pocket. Evaluate both full swept rectangles in metres.
 const terrace=key==='terrace',guarded=terrace||key==='north';
 const travel=l=>gap+(terrace&&l.side<0?0:.05);
 const stops=guarded?leaves.map(()=>[0,0,track+mapFront,gap,h,.072]):[];
 function free(from,to){
   const p=G.player?.pos;
   if(!guarded||!origin||!p)return true;
   const y=p.y-origin.y-floor;
   if(y>h||y< -(G.player.shape?.height??1.85))return true;
   const [a,c]=local(p.x-origin.x,p.z-origin.z),r=G.player.shape?.r??.4;
   const dz=Math.max(0,Math.abs(c-track)-.036);
   return leaves.every(l=>{
     const x=a*l.side,t=travel(l);
     const dx=Math.max(0,Math.min(from,to)*t-x,x-gap-Math.max(from,to)*t);
     return dx*dx+dz*dz+1e-8>=r*r;
   });
 }
 function near(){
   const p=G.player?.pos;
   if(!p||!origin||Math.abs(p.y-origin.y-floor)>2.5)return false;
   const [a,c]=local(p.x-origin.x,p.z-origin.z);
   return Math.abs(a)<(terrace?2*gap+1:gap+.85)&&Math.abs(c-track)<3.1;
 }
 function sync(l){
   // The west terrace pocket ends exactly one leaf width beyond
   // the jamb. The extra travel used by the bridge would enter the return.
   l.a=l.side*(gap/2+travel(l)*slide);
   if(guarded)stops[l.side<0?0:1][0]=(terrace?entryX:0)+l.a;
   if(l.node)l.node.position.x=l.a;
   if(l.hit){l.hit.x=origin.x+x+l.a*C+track*S;l.hit.z=origin.z+z-l.a*S+track*C}
 }
 leaves.forEach(sync);
 function tick(){
   if(!origin)return;
   const now=performance.now(),dt=Math.min(.1,(now-last)*.001);
   if(dt<.003)return;
   last=now;
   const opening=near();
   if(guarded&&!free(slide,opening?1:0))return;
   const next=Math.max(0,Math.min(1,slide+dt*(opening?4:-2)));
   if(next!==slide){slide=next;leaves.forEach(sync)}
 }
 function add(store,solid,a,c,w,d,lo,hi,extra){
   return store.add(solid(origin.x+x+a*C+c*S,origin.z+z-a*S+c*C,w/2,d/2,yaw,
     origin.y+floor+lo,origin.y+floor+hi,'smooth',{noGrip:true,...extra}));
 }
 return {tick,stops,
   blocked(p,q){
     if(!origin)return false;
     const [a,c]=local(p,q);
     return Math.abs(c-track)<.04&&leaves.some(l=>Math.abs(a-l.a)<gap/2);
   },
   mount(offset,y,store,solid){
     const first=!origin;origin=offset;floor=y;
     if(guarded){
       if(!free(slide,slide)){
         if(free(1,1))slide=1;
         else if(free(0,0))slide=0;
       }else if(first&&near()&&free(slide,1))slide=1;
       last=performance.now();
     }else if(first&&near())slide=1;
     for(const l of leaves){
       l.hit=null;sync(l);
       l.hit=add(store,solid,l.a,track,gap,.072,0,h,{sweepRadius:2*gap+.2});
     }
   },
   frame(half,ceiling,top,store,solid,slab=0){
     for(const side of [-1,1])add(store,solid,side*(half+gap)/2,key==='north'?-.12:-.2,half-gap,.24,-.18,ceiling);
     if(top>ceiling+slab)add(store,solid,0,-.16,2*half,.32,ceiling+slab,top);
   },
   draw(T,parent,y,rooms,ceiling,seats=[]){
     const root=new T.Group();root.position.set(x,y,z);root.rotation.y=yaw;parent.add(root);
     const covers=G.sys.rainCovers??=new Map();
     covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.18,top:ceiling+.16})));
     const unit=new T.BoxGeometry(),metal=new T.MeshLambertMaterial({color:0x453e38});
     const pane=new T.MeshPhongMaterial({color:0xb4d5d8,transparent:true,opacity:.21,depthWrite:false,shininess:44});
     for(const l of leaves){
       if(terrace){
         // Clear pocket on the room side of each moving leaf.
         const w=travel(l),a=l.side*(gap+w/2);
         for(const end of [-1,0,1]){
           const mesh=new T.Mesh(unit,end?metal:pane);
           mesh.scale.set(end ? .035 : w-.07,h,end ? .06 : .025);
           mesh.position.set(a+end*(w/2-.0175),h/2,track-.115);
           Object.assign(mesh.userData,{componentId:owner+'/pocket/'+l.side+'/'+end,
             glass:!end,lightSource:false,collision:'fixed',estimated:true});
           root.add(mesh);
         }
       }
       const node=new T.Group();root.add(node);node.position.set(l.a,0,track);
       if(origin)l.node=node;
       function part(a,b,w,d,t,m,label){
         const obj=new T.Mesh(unit,m);obj.position.set(a,b,0);obj.scale.set(w,d,t);
         obj.name=owner+'/'+key+'/'+l.side+'/'+label;
         Object.assign(obj.userData,{componentId:obj.name,glass:m===pane,lightSource:false,estimated:true,collision:'moving'});
         node.add(obj);
       }
       part(0,h/2,gap-.08,h-.16,.03,pane,'glass');
       for(const side of [-1,1]){
         part(side*(gap/2-.02),h/2,.04,h,.072,metal,'stile'+side);
         part(0,h/2+side*(h/2-.04),gap-.08,.08,.072,metal,'rail'+side);
       }
     }
     if(origin&&seats.length){
       // Approach chairs from the aisle behind each row. Keep the
       // seat itself eligible when benches reattach on a streamed return.
       if(key==='north')for(const [a,c,w,d] of chairs617){
         const side=Math.sign(c-meeting617[1]),z0=c-side*.04;
         const access={get inside(){
           const p=G.player?.pos;if(!p||Math.abs(p.y-origin.y-y)>1.05)return false;
           const [u,v]=local(p.x-origin.x,p.z-origin.z);
           // Reattach only the occupied cushion after a streamed rebuild.
           if(G.player.seat?.bench)return (u-a)**2+(v-z0)**2<.2**2;
           const r=Math.max(.4,G.player.shape?.r||0)+.01;
           return Math.abs(p.y-origin.y-y)<=.12&&Math.abs(u-a)<.46&&
             (c-v)*side>=d/2+r&&(v-meeting617[1])*side>=meeting617[3]/2+r;
         }};
         addBench(parent,new T.Matrix4().makeRotationY(yaw+(side>0?Math.PI:0))
           .scale(new T.Vector3(w/2.78,.46/.52,1)).setPosition(x+a*C+z0*S,y,z-a*S+z0*C),origin,access);
       }
       // A seat is reachable on its cushion side of the table only.
       const area=(x0,z0,w,i)=>({get inside(){
         const p=G.player?.pos;if(!p||Math.abs(p.y-origin.y-y)>1.1)return false;
         const [a,c]=local(p.x-origin.x,p.z-origin.z);
         const dir=i%2?1:-1,table=i<2?sofaTables[i]:lowTable;
         return a>forum.x&&a<far&&c>forum.z&&c<hall.z&&
           // Stay between the arms. The former side allowance let the
           // inter-table aisle offer Sit through a solid wooden arm.
           // Include the cushion line itself for streamed reattachment.
           Math.abs(a-x0)<=w/2&&(c-z0)*dir>=-.05&&
           (table[1]-c)*dir>table[3]/2;
       }});
       seats.forEach(([a,c,w],i)=>addBench(parent,new T.Matrix4().makeRotationY(yaw+(i%2?0:Math.PI))
         .scale(new T.Vector3(w/2.78,.46/.52,1)).setPosition(x+a*C+c*S,y,z-a*S+c*C),origin,area(a,c,w,i)));
     }
     parent.addEventListener('removed',function release(){
       parent.removeEventListener('removed',release);covers.delete(root);
       for(const l of leaves)if(l.node?.parent===root)l.node=null;
       unit.dispose();metal.dispose();pane.dispose();
     });
   }};
}

// College Road 11/12 to Terrace 01/04. Shared metric frame, no scale
// change at floor handoff. Extension geometry fitted to fixed game entries.
const pubBack618=[[-6.21,.18],[.87,10.86]];
function wangConnection618({at,local,yaw,floor,datum,pubX,pubZ,ring,holes,ground,store,solid,offset,tri,bridgeStops}){
 const rise=floor-datum;
 if(!Number.isFinite(rise)||rise<.35||rise>5.15)return;
 const count=Math.max(8,Math.ceil(rise/.36)),going=4.2/count,halfRise=rise/2;
 const mid=datum+halfRise,cap=floor+3.36;
 const source='https://msmearch.com/wp-content/uploads/2006/07/2006-July-Architectural-Record.pdf#page=3';
 const meta={estimated:true,source,confidence:'inferred'};
 // x grows west, z grows toward the bridge. No stacked walk surfaces.
 const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
 const lo=local(pubX-6.12,pubZ-southDepth),hi=local(pubX-4.56,pubZ-southDepth);
 if(![lo,hi].every(([a,c])=>a>-21&&a< -16&&c< -50&&c> -55)||lo[0]<=hi[0])return;
 const cells=[
  [2,'Organization passage',rect(-20,-16.4,-24,-18.4)],
  [2,'Stair gallery',rect(-31,-20,-24,-21)],
  [2,'Upper landing',rect(-31,-28,-30,-24)],
  [2,'Main stair',rect(-35.2,-31,-30,-28)],
  [0,'Turn landing',rect(-37.4,-35.2,-34,-28)],
  [1,'Main stair',rect(-35.2,-31,-34,-32)],
  [1,'Commons',rect(-31,-17,-35,-31)],
  [1,'Bistro passage',rect(-20,-17,-49,-35)],
  [1,'Pub entrance',[hi,lo,[-17,-49],[-20,-49]]]
 ];
 const valid=(a,c)=>{const [x,z]=at(a,c);return contains(ring,x,z)&&!holes.some(r=>contains(r,x,z))};
 // MSME Terrace 03/05 and College Road 13. Keep the entire
 // installed 619 link intact if a new bay fails the footprint check.
 function fits([,,poly]){
   for(let i=0;i<4;i++){
     const [a,c]=poly[i],[b,d]=poly[(i+1)%4];
     for(let j=0;j<=32;j++)if(!valid(a+(b-a)*j/32,c+(d-c)*j/32))return false;
   }
   return !holes.some(h=>h.some(p=>contains(poly,...local(...p))));
 }
 if(!cells.every(fits))return;
 const additions=[
   [1,'Café passage',rect(-34,-20,-39,-35)],
   [1,'Catering kitchen',rect(-28,-20,-43.8,-39)],
   [1,'Pantry',rect(-31,-28,-43.8,-39)],
   [1,'Café Hoop',rect(-42,-34,-39,-34)],
   [1,'Restroom',rect(-35,-31,-42.8,-39)],
   [2,'Emporium',rect(-16.4,-6,-29,-21.18)]
 ];
 const wing=additions.every(fits);
 if(wing)cells.push(...additions);
 const furniture=[],seats=[];
 // [level, center, span] in the same common frame as the 619 stairs.
 const entries=wing?[[1,-24,-35,2,0],[1,-22,-39,1.8,0],
   [1,-28,-41.35,0,1.6],[1,-34,-37,0,1.8],[1,-32.25,-39,1.5,0],
   [2,-16.4,-22.65,0,1.7]]:[];
 const walls=[],parts=[],boxes=[],lamps=[];
 function box(a,c,w,d,y,h,color,key,finish='wood',rot=0){
   parts.push({s:a,d:c,w,t:d,y:y+h/2,h,c:color,key,finish,angle:rot});
 }
 function hit(a,c,w,d,y,h,rot=0,kind='smooth'){
   if(store&&offset){
     const [x,z]=at(a,c);
     store.add(solid(offset.x+x,offset.z+z,w/2,d/2,yaw+rot,offset.y+y,offset.y+y+h,kind,{noGrip:true}));
   }
 }
 function wall(a,c,b,d){
   const l=Math.hypot(a-b,c-d),angle=-Math.atan2(d-c,b-a);
   const x=(a+b)/2,z=(c+d)/2;
   walls.push([a,c,b,d]);
   box(x,z,l,.12,datum-.2,cap-datum+.2,'#e2d7c8','lining','plaster',angle);
   hit(x,z,l,.12,datum-.2,cap-datum+.2,angle);
 }
 // Open only the end of the 617 passage and the aisle west of the pub post.
 for(const e of [
  [-16.49,-13.32,-16.49,-18.4],[-16.4,-18.4,-20,-18.4],
  [-20,-18.4,-20,-21],[-20,-21,-31,-21],[-31,-21,-31,-28],
  ...(!wing?[[-16.4,-21,-16.4,-24]]:[[-16.4,-21,-16.4,-21.8],[-16.4,-23.5,-16.4,-29]]),[-16.4,-24,-28,-24],[-28,-24,-28,-30],
  [-28,-30,-31,-30],[-31,-28,-37.4,-28],[-37.4,-28,-37.4,-34],
  [-37.4,-34,-31,-34],[-31,-34,-31,-35],...(!wing?[[-31,-35,-20,-35]]:[[-31,-35,-25,-35],[-23,-35,-20,-35]]),
  [-20,-35,-20,-49],[-20,-49,...hi],[-17,-49,...lo],
  [-17,-49,-17,-31],[-17,-31,-31,-31],[-31,-31,-31,-32]
 ])wall(...e);
 if(wing){
   for(const e of [
     [-34,-35,-31,-35],[-34,-34,-34,-36.1],[-34,-37.9,-34,-39],
     [-42,-34,-37.4,-34],[-42,-34,-42,-39],[-42,-39,-33,-39],
     [-31.5,-39,-22.9,-39],[-21.1,-39,-20,-39],
     [-35,-39,-35,-42.8],[-35,-42.8,-31,-42.8],[-31,-39,-31,-43.8],
     [-31,-43.8,-20,-43.8],[-28,-39,-28,-40.55],[-28,-42.15,-28,-43.8],
     [-16.4,-29,-6,-29],[-6,-29,-6,-21.18],
     // Offset privacy screen. No moving leaf crosses the wash area.
     [-35,-40.55,-33,-40.55]
   ])wall(...e);
   for(const [n,x,z,w,d] of entries){
     const low=(n===1?datum:floor)+2.4,top=n===1?datum+terraceClear:cap;
     box(x,z,w||.12,d||.12,low,top-low,'#684934','cased-head');
     hit(x,z,w||.12,d||.12,low,top-low,0,'roof');
   }
   const unit=(x,z,w,d,h,key,paint,finish='wood',n=1)=>{
     const y=n===1?datum:floor;
     furniture.push([n,x,z,w,d,h]);
     hit(x,z,w,d,y,h);
     box(x,z,w,d,y,h,paint,key,finish);
   };
   function counter(x,z,w,d,n=1){
     const y=n===1?datum:floor;
     unit(x,z,w,d,.86,'case','#9c6046','wood',n);
     
     box(x,z,w,d,y+.86,.05,'#d6cec0','worktop','plaster');
     for(let j=0;j<Math.floor(w/.7);j++)
       box(x-w/2+.35+.7*j,z+d/2+.014,.24,.026,y+.69,.026,'#585b58','pull','structure');
   }
   counter(-24,-43.25,6.5,.78);
   counter(-24.3,-41.3,2.45,.78);
   for(const x of [-25.85,-24.95]){
     box(x,-43.25,.78,.56,datum+.91,.025,'#697678','sink','structure');
     box(x,-43.55,.055,.06,datum+.91,.32,'#b7bebf','tap','structure');
   }
   for(const z of [-39.45,-43.35])
     unit(-29.5,z,2.5,.54,1.9,'pantry-rack','#92694d');
   // The service aisle behind the counter opens at its west end.
   counter(-39.7,-36.05,3.4,.65);
   unit(-40,-34.43,3.15,.46,1.02,'back-bar','#695148');
   box(-39.6,-36.05,.43,.25,datum+.91,.32,'#333e42','till','structure');
   for(const x of [-36.1,-38.7]){
     const z=-38.48;
     furniture.push([1,x,z,1.54,.62,.85]);
     hit(x,z,1.54,.62,datum,.85);
     box(x,z,1.54,.62,datum,.32,'#7b5036','banquette');
     box(x,z+.06,1.54,.5,datum+.32,.14,'#497370','cushion','fabric');
     box(x,z-.25,1.54,.12,datum+.32,.53,'#3f625f','back','fabric');
     seats.push([x,z+.06]);
   }
   unit(-34.38,-42.16,.64,.83,.42,'wc','#efece4','structure');
   box(-34.38,-42.48,.64,.19,datum+.42,.4,'#d6d4cf','cistern','structure');
   box(-34.38,-42.03,.38,.43,datum+.42,.018,'#93aab1','bowl','structure');
   unit(-31.48,-41.5,.59,1,.84,'vanity','#e5e2d5','plaster');
   box(-31.48,-41.5,.38,.63,datum+.84,.015,'#90a9ad','basin','structure');
   box(-31.22,-41.5,.045,.045,datum+.84,.18,'#7c8080','tap','structure');
   counter(-9,-27.65,3.7,.78,2);
   for(const x of [-13.7,-10.9,-8.1]){
     unit(x,-24.7,1.03,2.24,1.15,'retail-island','#b68652','wood',2);
     for(const k of [-1,1])box(x,-24.7+k*.53,.89,.91,floor+1.15,.07,'#647e73','display','fabric');
   }
 }
 // The air intake is enclosed independently, between the two flights.
 for(const e of [[-35.2,-30,-31,-30],[-35.2,-32,-31,-32],[-35.2,-32,-35.2,-30],[-31,-32,-31,-30]]){
   const [a,c,b,d]=e,w=Math.abs(a-b)||.08,h=Math.abs(c-d)||.08;
   walls.push(e);hit((a+b)/2,(c+d)/2,w,h,datum-.2,cap-datum+.2);
 }
 const idx=(x,z)=>cells.findIndex(([,,p])=>contains(p,x,z)||p.some(([a,c],j)=>{
   const [b,d]=p[(j+1)%4];
   return Math.abs((x-a)*(d-c)-(z-c)*(b-a))<1e-6&&(x-a)*(x-b)+(z-c)*(z-d)<1e-6;
 }));
 function tread(i,x){
   const n=Math.min(count-1,Math.max(0,Math.floor((x+35.2)/going)));
   return mid+(i===3?1:-1)*halfRise*(n+1)/count;
 }
 const level=i=>i===4?mid:cells[i][0]===2?floor:datum;
 for(let i=0;i<cells.length;i++){
   const [,,p]=cells[i];
   if(i===8)continue;
   const [[a,c],,[b,d]]=p,w=b-a,h=d-c,x=(a+b)/2,z=(c+d)/2;
   boxes.push([a,b,-d,-c]);
   if(i===3||i===5){
     for(let j=0;j<count;j++){
       const u=a+(j+.5)*going,v=tread(i,u);
       box(u,z,going,h,v-.24,.24,'#aa6e43','tread');
       box(u-going/2+.018,z,.036,h-.12,v,.003,'#dbbd8d','edge');
       hit(u,z,going,h,v-.24,.24,0,'roof');
     }
   }else{
     const tile=i===10||i===11||i===13;
     box(x,z,w,h,level(i)-.18,.18,tile?'#adafa8':'#be976e',tile?'stone':'oak',tile?'plaster':'wood');
     hit(x,z,w,h,level(i)-.18,.18,0,'roof');
   }
   box(x,z,w,h,cap,.15,'#ece1cf','ceiling','plaster');
   hit(x,z,w,h,cap,.15,0,'roof');
   if(i!==3&&i!==5)lamps.push([x,z]);
 }
 // Glazed shaft has its own closed base. Handrails climb with the
 // nose line rather than ending level with the half landing.
 box(-33.1,-31,4.12,1.92,datum-.18,.18,'#434d4c','shaft-base','plaster');
 boxes.push([-35.2,-31,30,32]);
 for(const k of [1,-1]){
   const c=-31+k*1.15;
   const h=mid+.91+k*halfRise/2;
   const length=Math.hypot(4.2,halfRise);
   parts.push({s:-33.1,d:c,y:h,w:length,h:.055,t:.065,roll:k*Math.atan2(halfRise,4.2),
     key:'handrail',finish:'wood',c:'#8a522d'});
   for(const f of [.08,.5,.92])
     box(-35.2+4.2*f,c-.075*k,.055,.15,mid+.84+k*f*halfRise,.05,'#3d4547','bracket','structure');
   hit(-33.1,c,4.2,.07,datum,cap-datum);
 }
 // Splay the last three metres onto the existing terrace opening.
 // Both triangles terminate on the same southDepth plane as the pub.
 const seamDepth=Math.max(-hi[1],-lo[1])-49;
 hit(-18.5,-49-seamDepth/2,3,seamDepth,datum-.18,.18,0,'roof');
 hit(-18.5,-49-seamDepth/2,3,seamDepth,cap,.15,0,'roof');
 const quad=cells[8][2],pt=(p,y)=>{const [x,z]=at(...p);return [x,y,z]};
 for(const [y,color] of [[datum,'#b78f67'],[cap,'#e4d9cb']]){
   const [A,B,C,D]=quad.map(p=>pt(p,y));
   if(y===datum){tri(A,D,B,color);tri(B,D,C,color)}
   else{tri(A,B,D,color);tri(B,C,D,color)}
 }
 // Keep the covered cut inside the sealed pub side returns.
 boxes.push([-20,-17,49,Math.max(-hi[1],-lo[1])]);
 const project=(upper,a,c)=>{
   return [a,c+mapFront];
 };
 // Register the pub in the same floor-map basis as the two runs.
 // Convert the authored mapFront shift once, after changing axes.
 function pubPoint(x,z){
   const [a,c]=local(pubX+x,pubZ+z-mapFront);return [a,c+mapFront];
 }
 const C=Math.cos(yaw),S=Math.sin(yaw);
 const segment=([x,z,w,d])=>[...pubPoint(x,z),d*S-w*C,-w*S-d*C];
 function pubPlan(base){
   const rooms=base.rooms.map(r=>{
     const ring=rect(r.x,r.x+r.w,r.z,r.z+r.d).map(q=>pubPoint(...q));
     const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);
     const x=Math.min(...xs),z=Math.min(...zs);
     return {...r,x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,visitRings:[ring]};
   });
   const glazingLines=base.windows.map(p=>[...pubPoint(p.x-p.width/2,p.z),...pubPoint(p.x+p.width/2,p.z)]);
   return {...base,rooms,windows:[],glazingLines,doors:base.doors.map(segment),
     furniture:base.furniture.map(([x,z,w,d])=>[...pubPoint(x,z),w,d]),
     features:base.features.map(p=>{const [x,z]=pubPoint(p.x,p.z);return {...p,x,z}})};
 }
 const stairId=wangId+'-main-stair';
 function plan(base,upper){
   const rooms=[...base.rooms],doors=[...base.doors];
   cells.forEach(([n,name,p],i)=>{
     if(n&&n!==(upper?2:1))return;
     const ring=p.map(q=>project(upper,...q)),xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);
     const x=Math.min(...xs),z=Math.min(...zs);
     rooms.push({...meta,name,x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,
       kind:i===3||i===5?'stairs':i>=10?'room':'hall',visitRings:[ring],
       ...(i>=9?{source:'https://msmearch.com/wp-content/gallery/wellesley-college-lulu-chow-wang-campus-center-and-davis-garage-drawings/wellesley-level'+n+'.jpg'}:{})});
   });
   if(upper)doors.push([-16.4,-19.7+mapFront,0,2.6]);
   else doors.push(segment([-5.34,-southDepth+mapFront,1.56,0]));
   const [x,z]=project(upper,-30.65,upper?-29:-33);
   const step={...meta,x,z,id:stairId,kind:'stairs',name:'Main stair',to:[upper?'1':'2']};
   const n=upper?2:1,features=[...base.features,step];
   for(const [level,x,z,w,d] of entries)if(level===n)doors.push([x,z+mapFront,w,d]);
   if(wing&&!upper)features.push({...meta,kind:'restroom',name:'Restroom',x:-32.25,z:-39.9+mapFront,to:[]});
   const items=furniture.filter(r=>r[0]===n).map(([,x,z,w,d])=>[x,z+mapFront,w,d]);
   return {...base,building:wangId,revision:wing?888:887,...meta,rooms,doors,
     furniture:[...(base.furniture||[]),...items],y:upper?rise:0,features};
 }
 const plans=[plan(pubPlan(wangPlans[0]),false),plan(northPlans[0],true)];
 const path=[[-30.65,-29],[-36.3,-29],[-36.3,-33],[-30.65,-33]];
 // access.js shares one obstacle array across both plans and filters
 // by vertical overlap. Preserve the live door centers on both floors.
 const cache=new WeakMap();
 function obstacles(stops){
   if(cache.has(stops))return cache.get(stops);
   const all=furniture.map(([n,x,z,w,d,h])=>[x,n===1?0:rise,z+mapFront,w,h,d]);
   for(const b of bridgeStops){
     if(b[0]===-16.49)continue;
     const o=[b[0],b[1]+rise,b[2],b[3],b[4],b[5]];
     if(b[5]===.072)Object.defineProperty(o,0,{get:()=>b[0]});
     all.push(o);
   }
   const lower=stops.filter(b=>!(b[0]===0&&b[3]===12.6));
   for(const [a,w] of pubBack618)lower.push([a,0,mapFront-(southDepth+terraceEnd)/2,w,terraceClear,terraceEnd-southDepth]);
   for(const b of lower){
     const [,y,z,w,h,d]=b;
     // Subdivide long runs before bounding the rotated rectangles.
     const nx=Math.ceil(w/.55),nz=Math.ceil(d/.55);
     for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
       const u=w*((i+.5)/nx-.5),v=z+d*((j+.5)/nz-.5);
       const [x,c]=pubPoint(b[0]+u,v);
       const o=[x,y,c,Math.abs(w*C/nx)+Math.abs(d*S/nz),h,Math.abs(w*S/nx)+Math.abs(d*C/nz)];
       if(d===.072){
         Object.defineProperty(o,0,{get:()=>pubPoint(b[0]+u,v)[0]});
         Object.defineProperty(o,2,{get:()=>pubPoint(b[0]+u,v)[1]});
       }
       all.push(o);
     }
   }
   for(const [a,c,b,d] of walls){
     const dx=b-a,dz=d-c,N=dx&&dz?Math.ceil(Math.hypot(dx,dz)/.4):1;
     for(let i=0;i<N;i++){
       const t=(i+.5)/N;
       all.push([a+t*dx,0,c+t*dz+mapFront,Math.abs(dx/N)+.12,cap-datum,Math.abs(dz/N)+.12]);
     }
   }
   cache.set(stops,all);return all;
 }
 function guide(site,goal,end,points){
   const symbol=goal.id===stairId,dest=symbol?goal.to?.[0]:goal.floor;
   if(dest!=='1'&&dest!=='2')return;
   const top=site.id==='2',up=dest==='2';
   if(site.id===dest){
     if(symbol){
       const i=idx(site.x,site.z-mapFront),z=top?-29:-33;
       points.splice(0,points.length,[site.x,site.z]);
       if(i===4)points.push(project(top,-36.3,z));
       if(i===4||i===3||i===5)points.push(project(top,-30.65,z));
     }
     return;
   }
   const order=up?path.slice().reverse():path;
   const [a,c]=[site.x,site.z-mapFront];
   const i=idx(a,c);
   if(i>=3&&i<=5){
     points.splice(0,points.length,[site.x,site.z]);
     const first=i===4?2:(i===3)===top?1:3;
     for(const q of order.slice(first))points.push(project(top,...q));
   }else{
     if(end?.id!==stairId)return;
     for(const q of order)points.push(project(top,...q));
   }
   return {up,id:dest};
 }
 function adapt(site,stops,registered=false){
   if(!site)return;
   const {localizePlan,...rest}=site;
   const [x,z]=!registered&&site.id==='1'?pubPoint(site.x,site.z):[site.x,site.z];
   return {...rest,x,z,planAngle:-yaw,plans,obstacles:obstacles(stops),stairGuide:guide,
     orientation:site.id==='2'?'College Road · north bridge':'Terrace · south lawn'};
 }
 function probe(x,z){
   const [a,c]=local(x,z);
   if(a> -5.9||a< -42.1||c> -18||c< -56)return;
   const i=idx(a,c);
   if(i<0)return;
   const wall=furniture.some(([,x,z,w,d])=>Math.abs(a-x)<w/2&&Math.abs(c-z)<d/2)||
     walls.some(([x,z,b,d])=>{
     const w=b-x,h=d-z,t=Math.min(1,Math.max(0,((a-x)*w+(c-z)*h)/(w*w+h*h)));
     return (a-x-w*t)**2+(c-z-h*t)**2<.004;
   });
   return {a,c,i,wall,y:i===3||i===5?tread(i,a):level(i)};
 }
 return {probe,adapt,
   map(x,z,{a,c,i},stops){
     const upper=i===4?c>=-31:cells[i][0]===2,[u,v]=project(upper,a,c);
     return adapt({name:'Wang Campus Center',id:upper?'2':'1',room:cells[i][1],x:u,z:v,
       planAngle:-yaw},stops,true);
   },
   draw(T,parent,night,mounted){
     const root=new T.Group(),[x,z]=at(0,0);
     root.position.set(x,0,z);root.rotation.y=yaw;parent.add(root);
     const covers=G.sys.rainCovers??=new Map();
     covers.set(root,boxes.map(([a,b,c,d])=>({x:(a+b)/2,z:-(c+d)/2,w:b-a,t:d-c,bottom:datum-.25,top:cap+.15})));
     const releases=[];
     if(mounted)for(let i=0;i<boxes.length;i+=2){
       const release=bindVisitSlab(ground,parent,[x,z,Math.cos(yaw),Math.sin(yaw)],boxes.slice(i,i+2));
       if(release)releases.push(release);
     }
     const point=(a,y,c)=>{const [p,q]=at(a,c);return [p,y,q]};
     const pack=parts.slice();
     const unit=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xabc6c7,opacity:.22,
       transparent:true,depthWrite:false,shininess:50});
     for(const [a,c,w,d] of [[-33.1,-30,4.2,.045],[-33.1,-32,4.2,.045],[-35.2,-31,.045,2],[-31,-31,.045,2]]){
       const pane=new T.Mesh(unit,glass);pane.scale.set(w,cap-datum,d);
       pane.position.set(a,(cap+datum)/2,c);
       Object.assign(pane.userData,{glass:true,lightSource:false,componentId:wangId+'/intake/'+a+'/'+c});
       root.add(pane);
       for(const y of [datum+.1,mid+.88,cap-.1])pack.push({s:a,y,d:c,w,h:.065,t:d,c:'#343b40',key:'rail'});
     }
     for(const a of [-35.2,-33.1,-31])for(const c of [-30,-32])
       pack.push({s:a,y:(cap+datum)/2,d:c,w:.08,h:cap-datum,t:.08,c:'#333d43',key:'mullion'});
     for(const [a,c] of lamps){
       pack.push({s:a,y:cap-.03,d:c,w:.42,h:.06,t:.42,c:'#574b43',key:'housing'});
       if(mounted&&(a===-36.3||a===-25.5||a===-18.5||a===-38||a===-24||a===-11.2||a===-33||a===-27||a===-29.5)){
         const lamp=new T.PointLight(0xffdeb1,22,10,2);
         lamp.position.set(a,cap-.16,c);lamp.userData={lightSource:true,glass:false};
         root.add(lamp);
       }
     }
     if(mounted&&offset)for(const [a,c] of seats){
       const access={get inside(){
         const p=G.player?.pos;
         if(!p||Math.abs(p.y-offset.y-datum)>1.05)return false;
         const [u,v]=local(p.x-offset.x,p.z-offset.z);
         return Math.abs(u-a)<.77&&v>=c-.02&&v<c+1.31;
       }};
       const [u,v]=at(a,c);
       addBench(parent,new T.Matrix4().makeRotationY(yaw)
         .scale(new T.Vector3(1.54/2.78,.46/.52,1)).setPosition(u,datum,v),offset,access);
     }
     const prefix=wangId+'/main-stair/';
     for(const angle of new Set(pack.map(p=>p.angle||0)))
       parent.add(...facadeBatches(T,pack.filter(p=>(p.angle||0)===angle),point,yaw+angle,prefix,'618'));
     parent.add(recessedLights(T,night,lamps.map(([a,c])=>point(a,cap-.074,c)),prefix,'618'));
     parent.addEventListener('removed',function retire(){
       parent.removeEventListener('removed',retire);covers.delete(root);
       for(const release of releases)release();unit.dispose();glass.dispose();
     });
   }};
}
function wangBridge(ring,ox,oz,holes){
 const edge=ring.findIndex(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length];
   return Math.abs((x+u)/2-ox+303.48)<1.25&&Math.abs((z+v)/2-oz+198.42)<1.25&&u-x>25;
 });
 if(edge<0||!northPlans.length)return;
 const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
 const len=Math.hypot(x-u,z-v),dx=(x-u)/len,dz=(z-v)/len,yaw=-Math.atan2(dz,dx);
 const left=len*.28,cx=x-dx*left,cz=z-dz*left;
 const at=(a,c)=>[cx+dx*a-dz*c,cz+dz*a+dx*c];
 const local=(p,q)=>[(p-cx)*dx+(q-cz)*dz,(q-cz)*dx-(p-cx)*dz];
 // 2021 USGS median deck samples at 1–10 m give ~0.022 m/m
 // along c. Transfer the gradient only, keeping Dev's terrain datum.
 const skew=.30,run=7.8,landing=10,slope=.022,half=1.65,scale=Math.hypot(1,skew);
 const {half:room,depth,gap}=bridgeEntry;
 const clearHeight=2.44,soffit=3.36,projection=1.32;
 const [trackX,trackZ]=at(0,northTrack);
 // Same plane as the sliding leaves and both indoor maps. The outer
 // limit of the canopy banner is still c=projection.
 const turn=yaw+Math.atan(skew),door={x:trackX,z:trackZ,normal:yaw,width:2*gap,length:2*gap,
   thresholdDepth:projection-northTrack,id:northEntryId,primary:false,
   mapSide:'North bridge',approach:3};
 if(cutsRoom(holes,local,northRooms))return;
 const sliders=wangLeaves(cx,cz,yaw,gap,clearHeight,northTrack,'north');
 // Retain the live per-mount leaf arrays. The front wall contacts end
 // at the jambs, 12 cm behind the facade line in this map frame.
 const bridgeStops=northObstacles.map((box,i)=>i<2?
   [box[0],0,mapFront-.12,box[3],soffit,.24]:box).concat(sliders.stops);
 const locate=(a,c)=>northRooms.find(r=>a>=r.x&&a<=r.x+r.w&&c>=r.z&&c<=r.z+r.d+1e-7);
 const inside=(a,c)=>!!locate(a,c);
 let floor,pathRows;
 // Keep the last two post positions fixed. Ease the open apron onto
 // footway 43840554, then follow it to the 281664789 branch. Estimated
 // local projection of nodes 556322348 and 2856527401, in metres.
 const pathEnd=12.44,branch=3.57;
 const joinA=2.91+(branch-2.91)*(landing-7.13)/(pathEnd-7.13);
 const centerAt=c=>c<=run?skew*c:c<landing?
   skew*run+(joinA-skew*run)*(c-run)/(landing-run):
   joinA+(branch-joinA)*(c-landing)/(pathEnd-landing);
 const across=6,steps=5;
 const station=j=>j===0?run:landing+(pathEnd-landing)*(j-1)/steps;
 const lateral=(i,c)=>centerAt(c)+half*(2*i/across-1);
 const deck=c=>floor+c*slope+.012*Math.min(1,c*18/run);
 function pathHeight(a,c){
   if(c<=run)return deck(c);
   const row=c<landing?(c-run)/(landing-run):1+steps*(c-landing)/(pathEnd-landing);
   const col=Math.min(across,Math.max(0,(a-centerAt(c)+half)*across/(2*half)));
   const j=Math.min(steps,Math.floor(row)),i=Math.min(across-1,Math.floor(col));
   const u=col-i,v=Math.min(1,row-j);
   const r=pathRows[j],s=pathRows[j+1];
   // Same diagonal as the two emitted paving triangles, even on crossfall.
   return u+v<=1?r[i]*(1-u-v)+s[i]*v+r[i+1]*u:
     r[i+1]*(1-v)+s[i]*(1-u)+s[i+1]*(u+v-1);
 }
 let connection;
 return {edge,tick:sliders.tick,blocked:sliders.blocked,
   get link(){return connection},
   paved(p,q){const [a,c]=local(p,q);
     return c>=0&&c<=pathEnd&&Math.abs(a-centerAt(c))<=half},
   split(wall){
     wall(x,z,...at(room,0));wall(...at(-room,0),u,v);
   },
   railAt(p,q){
     if(Math.abs(p-cx)>12||Math.abs(q-cz)>12)return false;
     const [a,c]=local(p,q);
     return c>=0&&c<=run&&Math.abs(Math.abs(a-skew*c)-(half-.04))<.13*scale;
   },
   clear(p,q){
     const [a,c]=local(p,q);
     return inside(a,c)&&(c<-.43||Math.abs(a)<gap-.12)&&
       !northBlocks.some(([x,z,w,d])=>!(connection&&x===-16.49)&&Math.abs(a-x)<w/2+.1&&Math.abs(c-z)<d/2+.1);
   },
   height(p,q){
     if(floor==null||Math.abs(p-cx)>24||Math.abs(q-cz)>24)return;
     const [a,c]=local(p,q);
     if(inside(a,c))return floor;
     if(c>=0&&c<=pathEnd&&Math.abs(a-centerAt(c))<=half)
       return pathHeight(a,c);
   },
   map(p,q){
     const [a,c]=local(p,q);
     if(floor==null||!inside(a,c)||c>northTrack)return;
     return {name:'Wang Campus Center',plans:northPlans,id:'2',room:northPlans[0].rooms[northRooms.indexOf(locate(a,c))].name,
       x:a,z:c+mapFront,planAngle:-yaw,localizePlan:localizeNorth,obstacles:bridgeStops,
       orientation:t('wang.forumSide','North bridge at bottom · Partial College Road level')};
   },
   build(b,{ground,store,solid,offset,tri},pubX,pubZ){
     // Use the actual rendered sidewalk datum rather than forcing the
     // coarse terrain to climb the survey's full inter-level difference.
     floor=ground(...at(skew*run,run))-run*slope+.045;
     for(const c of [-depth,0,2,4,6,run]){
       for(const w of [-half,0,half])floor=Math.max(floor,ground(...at(w+Math.max(c,0)*skew,c))+.035-Math.max(c,0)*slope);
     }
     // DEM samples fall toward the Forum. Check the deck corners and
     // interior as well as the bridge axis before committing one datum.
     for(const r of northRooms)for(let i=0;i<=Math.ceil(r.w);i++)for(let j=0;j<=Math.ceil(r.d);j++)
       floor=Math.max(floor,ground(...at(r.x+Math.min(i,r.w),r.z+Math.min(j,r.d)))+.05);
     connection=wangConnection618({at,local,yaw,floor,datum:b.base+sill,pubX,pubZ,ring,holes,
       ground,store,solid,offset,tri,bridgeStops});
     b.doors.push({...door,y:floor});
     const pt=(w,c)=>{const a=skew*c+w,[p,q]=at(a,c);return [p,deck(c),q]};
     // Terminate the deck exactly at the final post. Do not straddle
     // that grade change with a paving strip or leave floating edges.
     for(let j=0;j<18;j++){
       const c=j*run/18,t=(j+1)*run/18;
       const A=pt(-half,c),B=pt(half,c),C=pt(half,t),D=pt(-half,t);
       const color=['#a29485','#a6998d','#a2968a'][j%3];
       tri(A,D,B,color);tri(B,D,C,color);
       const lower=([x,y,z])=>[x,y-.22,z];
       for(const [p,q] of [[A,D],[C,B]]){
         tri(q,p,lower(p),'#73695d');tri(q,lower(p),lower(q),'#73695d');
       }
     }
     // Sample the middle and both wheel lines as well as the edges.
     // The branch center previously inherited the mean of two unrelated
     // terrain edges. End flush on the actual centerline and both flanks.
     pathRows=Array.from({length:steps+2},(_,j)=>{
       const c=station(j);
       return Array.from({length:across+1},(_,i)=>j===0?deck(run):
         ground(...at(lateral(i,c),c))+(j===steps+1?0:.012));
     });
     const corner=(i,j)=>{
       const c=station(j),[p,q]=at(lateral(i,c),c);
       return [p,pathRows[j][i],q];
     };
     for(let j=0;j<=steps;j++)for(let i=0;i<across;i++){
       const A=corner(i,j),B=corner(i+1,j),C=corner(i+1,j+1),D=corner(i,j+1);
       const color=j===0?'#a29485':j%2?'#a99d8f':'#a5998b';
       tri(A,D,B,color);tri(B,D,C,color);
       if(!j&&(i===0||i===across-1)){
         const [P,Q]=i===0?[A,D]:[C,B];
         const down=([x,y,z])=>[x,y-.22,z];
         tri(Q,P,down(P),'#73695d');tri(Q,down(P),down(Q),'#73695d');
       }
     }
     if(!store||!offset)return;
     function barrier(a,c,w,d,lo,hi,rot=yaw){
       const [p,q]=at(a,c);
       store.add(solid(p+offset.x,q+offset.z,w/2,d/2,rot,floor+offset.y+lo,floor+offset.y+hi,lo>0||hi===0?'roof':'smooth',{noGrip:true}));
     }
     for(const side of [-1,1]){
       barrier(side*(room+.09),-depth/2,.18,depth,-.4,soffit);
       // Include the inset handrails in the smooth guard envelope.
       barrier(side*(half-.04)+skew*run/2,run/2,.26,run*scale,-.29,1.28,turn);
     }
     sliders.mount(offset,floor,store,solid);
     for(const [a,c,w,d] of portals617)
       barrier(a+(d?Math.sign(a)*.09:0),c+(w ? .09 : 0),w||.18,d||.18,2.42,soffit);
     for(const [a,c,w,d,h] of northBlocks){
       if(connection&&a===-16.49)continue;
       barrier(a,c,w,d,0,h);
     }
     for(const r of northRooms){
       barrier(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-.18,0);
       if(r!==foyer)barrier(r.x+r.w/2,r.z+r.d/2,r.w,r.d,soffit,soffit+.16);
     }
     // The canopy and foyer slabs already occupy the first .16 m.
     // Start the solid above them, at the same datum as the brick head.
     sliders.frame(room,soffit,topOf(b,floor),store,solid,.16);
     barrier(0,-depth/2,2*room,depth,soffit,soffit+.16);
     barrier(0,projection/2,2*room,projection,soffit,soffit+.16);
     barrier(0,-.12,2*gap,.22,clearHeight,soffit);
   },
   draw({base,top,T,parent,night},mounted){
     if(floor==null)return false;
     const prefix=wangId+'/bridge/',rev='wang-bridge-v23',rel=floor-base;
     const point=(a,y,c)=>{const [p,q]=at(a,c);return [p,floor+y,q]};
     const parts=[],rails=[],glass=[];
     const put=(s,y,d,w,h,t,c,key,finish)=>parts.push({s,y,d,w,h,t,c,key,finish});
     const brick='#945745',dark='#584b43',pale='#d7ccbd';
     for(const [a,b] of [[left-len,-room],[room,left]])put((a+b)/2,(top-base-9)/2-rel,-.16,b-a,top-base+9,.32,brick,'pier','brick');
     // End the brick at the slab faces, away from the exposed walking
     // surface and underside of the canopy.
     const plinth=rel+9-.18,upper=top-floor-soffit-.16;
     if(plinth>0)put(0,-.18-plinth/2,-.16,2*room,plinth,.32,brick,'base','brick');
     if(upper>0)put(0,soffit+.16+upper/2,-.16,2*room,upper,.32,brick,'head','brick');
     put(0,-.09,-depth/2,2*room,.18,depth,'#b9af9f','floor');
     put(0,soffit+.08,-depth/2,2*room,.16,depth,pale,'soffit');
     // Level 2 sheet 11. Walk through the former rear cut, with the
     // same deck and soffit heights across both flush connections.
     for(const r of [hall,forum,...wing617]){
       const a=r.x+r.w/2,c=r.z+r.d/2;
       put(a,-.09,c,r.w,.18,r.d,r===wing617[0]?'#998c78':'#b88e67','floor','wood');
       put(a,soffit+.08,c,r.w,.16,r.d,'#e4ded0','ceiling');
     }
     for(const [a,c,w,d] of [...northWalls,column].filter(r=>!connection||r[0]!==-16.49))
       put(a,soffit/2,c,w,soffit,d,'#dfd9ca','forum-wall','plaster');
     // Three open cased thresholds. Keep the full lower aperture free.
     for(const [a,c,w,d] of portals617)
       put(a+(d?Math.sign(a)*.09:0),(soffit+2.42)/2,c+(w ? .09 : 0),w||.18,soffit-2.42,d||.18,dark,'passage-head','wood');
     for(const [a,c,w,d,h] of casework617){
       put(a,h/2,c+d/2-.02,w,h,.04,'#776659','shelf-back','wood');
       for(const k of [-1,1])
         put(a+k*(w/2-.025),h/2,c-.02,.05,h,d-.04,dark,'standard');
       for(let j=0;j<5;j++){
         const y=.08+j*.5;
         put(a,y,c-.02,w-.1,.04,d-.04,'#bd9567','shelf','wood');
         if(j===4)continue;
         for(const k of [-1,1]){
           if((j===1&&k===1)||(j===3&&k===-1))continue;
           put(a+k*.36,y+.16,c,.61,.28,.42,j%2?'#506b73':'#bd935e','archive-bin');
           put(a+k*.36,y+.17,c-.214,.19,.066,.008,pale,'label');
         }
       }
     }
     for(const [a,c,w,d,h] of [meeting617,work617]){
       put(a,h-.035,c,w,.07,d,'#ad764a','worktop','wood');
       for(const k of [-1,1])for(const j of [-1,1])
         put(a+k*(w/2-.11),(h-.07)/2,c+j*(d/2-.10),.065,h-.07,.065,dark,'table-leg');
     }
     for(const [a,c,w,d] of chairs617){
       const side=Math.sign(c-meeting617[1]);
       put(a,.40,c-side*.04,w,.12,d-.08,'#326069','seat','fabric');
       put(a,.61,c+side*.24,w,.54,.08,'#365861','chair-back','fabric');
       for(const k of [-1,1])for(const j of [-1,1])
         put(a+k*.21,.17,c+j*.19,.045,.34,.045,dark,'chair-leg');
     }
     benches.forEach(([a,c,w,d],i)=>{
       const rear=i?-1:1,span=(w-.2)/3;
       put(a,.07,c,w-.26,.14,d-.18,dark,'sofa-foot');
       put(a,.23,c,w,.18,d,'#77503b','sofa-rail','wood');
       for(const k of [-1,1])
         put(a+k*(w/2-.05),.48,c,.1,.32,d,'#77503b','sofa-arm','wood');
       for(const k of [-1,0,1]){
         const x=a+k*span;
         put(x,.39,c-rear*.07,span-.009,.14,d-.14,'#a54a3d','seat','fabric');
         put(x,.58,c+rear*(d/2-.07),span-.009,.52,.14,'#954a3a','sofa-back','fabric');
       }
     });
     // Two opposing low chairs. The back is on the side away from the
     // table. The mounted seat faces the clear approach, as for the sofas.
     lounge.forEach(([a,c,w,d],i)=>{
       const side=i?-1:1;
       put(a,.16,c,w-.12,.32,d-.1,'#67432b','chair-base','wood');
       put(a,.39,c,w-.12,.14,d,'#9a5141','chair-cushion','fabric');
       put(a,.65,c+side*(d/2-.06),w-.12,.38,.12,'#954a3a','chair-back','fabric');
       for(const k of [-1,1])put(a+k*(w/2-.03),.48,c,.06,.32,d,'#77503b','chair-arm','wood');
     });
     for(const [x,z,w,d] of [...sofaTables,lowTable]){
       put(x,.39,z,w,.06,d,'#946548','low-table','wood');
       for(const k of [-1,1])put(x+k*(w/2-.09),.18,z,.07,.36,d-.12,dark,'low-table-leg');
     }
     const [ta,tc]=lowTable;
     const heads=[];
     for(const [a,c] of [[0,-2],[-1.3,-7],[-1.3,-11],[-1,-16],[3.4,-17.5],[ta,tc],[3.94,-9],[-6,-15.7],[-13,-15.7],[-10,-19.3]]){
       put(a,soffit-.035,c,.42,.07,.42,dark,'housing');
       heads.push(point(a,soffit-.073,c));
       if(!mounted||c===-7||c===-16||c===tc||a===-13)continue;
       const lamp=new T.PointLight(0xffe3bf,16,7,2);
       lamp.position.set(...point(a,soffit-.14,c));
       lamp.name=prefix+'lamp/'+c;
       Object.assign(lamp.userData,{componentId:lamp.name,lightSource:true,glass:false,estimated:true});
       parent.add(lamp);
     }

     // Timothy Hursley, architect's photo 87339a. Projecting dark
     // fascia above divided lights. Sizes and leaf operation unresolved.
     put(0,soffit+.08,(projection-.07)/2,2*room,.16,projection-.07,'#807067','canopy');
     put(0,soffit+.08,projection-.035,2*room,.16,.07,'#65453b','fascia','course');
     put(0,clearHeight+.075,-.12,2*gap,.15,.22,dark,'lintel');
     put(0,soffit-.045,-.12,2*room,.09,.22,dark,'header');
     const low=clearHeight+.15,high=soffit-.09;
     put(0,(low+high)/2,-.12,.07,high-low,.18,dark,'head-mullion');
     wangGlass??=new T.MeshPhongMaterial({color:0xadc8ca,specular:0x889f9e,
       shininess:44,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
     // The pale bridge guard in Time+Architecture p.98 transmits light
     // but obscures detail. Keep it independent of the clear foyer panes.
     bridgeGuardGlass??=new T.MeshPhongMaterial({color:0xc7dbd5,specular:0x758680,
       shininess:13,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide});
     // Time + Architecture 2007/1, p.98. Incline the long rails, not
     // the upright supports. Project the rise along the skewed run.
     // Hursley 87339a shows continuous frosted infill between upright
     // posts. Seat each end in the post instead of extending past its axis.
     const incline=Math.atan2(slope,scale),span=run*Math.hypot(scale,slope)/6;
     const postDepth=.075,guardWidth=span-(postDepth-.012)/Math.cos(incline);
     function pane(a,y,c,w,h,angle,id){
       const guard=id.startsWith('rail-pane-');
       const mesh=new T.Mesh(new T.PlaneGeometry(w,h),guard?bridgeGuardGlass:wangGlass);
       mesh.position.set(...point(a,y,c));mesh.rotation.set(0,angle,guard?incline:0,'YXZ');mesh.name=prefix+id;
       Object.assign(mesh.userData,{componentId:mesh.name,glass:true,lightSource:false,sourceRevision:rev});
       Object.assign(mesh.userData,{glassKind:guard?'frosted':'clear',
         visibility:null,transmission:null,estimated:true,collision:guard?'rail':'fixed'});
       glass.push(mesh);
     }
     // The map, clear glass, and opaque frame all reference the same
     // opening limits. The sill and transom run between full-height
     // jambs. Only the intermediate mullion stops at the crossbars.
     const [[inner,firstEnd],[secondStart,outer]]=bridgeBays;
     const sillTop=.24,mid=(inner+outer)/2;
     for(const side of [-1,1]){
       put((room+.09)*side,soffit/2,-(depth+.32)/2,.18,soffit,depth-.32,pale,'returns');
       const post=(a,b,y0,y1,key)=>put(side*(a+b)/2,(y0+y1)/2,-.1,
         b-a,y1-y0,.2,dark,key);
       post(gap,inner,0,high,'jamb');
       post(outer,room,0,high,'frame');
       post(firstEnd,secondStart,sillTop,clearHeight,'mullion');
       post(firstEnd,secondStart,low,high,'upper-mullion');
       put(side*mid,sillTop/2,-.12,outer-inner,sillTop,.24,dark,'sill');
       put(side*mid,(clearHeight+low)/2,-.12,outer-inner,low-clearHeight,.18,dark,'transom');
       // End each pane in its own rebate. The clear opening between
       // jambs stays empty and the two sidelights stay fixed.
       const id=side<0?'east-light':'west-light';
       pane(side*(gap+.035)/2,(low+high)/2,-.12,gap-.035,high-low,yaw,id+'-overdoor');
       for(const [lo,hi,suffix] of bridgeBays){
         const a=side*(lo+hi)/2;
         pane(a,(sillTop+clearHeight)/2,-.12,hi-lo,clearHeight-sillTop,yaw,id+suffix);
         pane(a,(low+high)/2,-.12,hi-lo,high-low,yaw,id+suffix+'-upper');
       }
     }
     const rail=(s,y,d,w,h,t,c,key,finish)=>rails.push({s,y,d,w,h,t,c,key,finish,pitch:-incline});
     for(let j=0;j<6;j++){
       const c=(j+.5)*run/6;
       // Hursley 87339a, continuous cap and inner handrail opposite glass.
       rail(half,.52+slope*c,c,.18,1.04,span,brick,'parapet','brick');
       rail(half,1.07+slope*c,c,.20,.06,span,'#936344','parapet-cap','wood');
       rail(half-.143,.87+slope*c,c,.046,.046,span,'#997054','inner-rail','wood');
       rails.push({s:half-.113,y:.845+slope*c,d:c,w:.065,h:.03,t:.04,c:dark,key:'inner-bracket'});
       rail(-half,1.05+slope*c,c,.08,.06,span,dark,'cap');
       rail(-half+.11,.87+slope*c,c,.045,.045,span,'#8d928d','handrail');
       rail(0,-.12+slope*c,c,2*half/scale,.2,span,'#73695d','deck');
       pane(-half+skew*c,.55+c*slope,c,guardWidth,1,turn-Math.PI/2,'rail-pane-'+j);
     }
     for(let j=0;j<=6;j++){
       const c=j*run/6;
       rails.push({s:-half,y:.53+c*slope,d:c,w:.09,h:1.1,t:postDepth,c:dark,key:'post'});
       rails.push({s:-half+.055,y:.85+slope*c,d:c,w:.12,h:.028,t:.03,c:'#676764',key:'handrail-bracket'});
     }
     const railAt=(a,y,c)=>point(a+skew*c,y,c);
     const sideBatches=facadeBatches(T,rails,railAt,turn,prefix,rev);
     for(const o of sideBatches)o.name+='/rails';
     parent.add(...facadeBatches(T,parts,point,yaw,prefix,rev),...sideBatches,...glass);
     connection?.draw(T,parent,night,mounted);
     if(mounted)sliders.draw(T,parent,floor,northRooms,soffit,forumSeats);
     parent.add(recessedLights(T,night,heads,prefix,rev));
     return true;
   }
 };
}

// Fixed visitor wang_brenda. The post check cannot see branches over the
// path. Use the district's inferred planting pass, including late ortho rows.
// Never change a surveyed trunk, an NPC coordinate or the public footway.
function brendaApproach(data,frame){
 const [x,z]=frame.position(42.2941078,-71.3088709);
 const [a,b]=frame.position(42.29416709,-71.30883932);
 const px=x+7.515,pz=z-12.84,dx=px-a,dz=pz-b,len2=dx*dx+dz*dz;
 const fit=([u,v,habitat])=>{
   if(habitat==='mapped')return true;
   const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/len2));
   const d2=(u-a-t*dx)**2+(v-b-t*dz)**2;
   if(d2>36)return true;
   // Keep a metre on either side for the side-by-side talk approach.
   if(d2<=1)return false;
   // Only widen for seeds eligible for the low evergreen mesh. Mirror
   // plants.js horizontal scale and use the kit's actual crown envelopes.
   const n=Math.abs(Math.sin(u*3.1+v*1.6));
   const grove=habitat==='wood'||habitat==='forest';
   if(habitat==='scrub'||n*29.79%1<=(grove?.25:.61))return true;
   const k=n*91.21%1;
   const reach=k<.33?crownRadius.pine_a:k<.68?crownRadius.pine_b:crownRadius.pine_c;
   const radius=reach*(.76+.57*n)*(.78+.3*n)+.45;
   return d2>radius*radius;
 };
 // streets.js cells are 128 m. Include both sides of a cell seam.
 const size=128;
 for(let i=Math.floor((a-6)/size);i<=Math.floor((px+6)/size);i++)
   for(let j=Math.floor((pz-6)/size);j<=Math.floor((b+6)/size);j++){
     const part=data.cells.get(i+','+j);
     if(part)(part.artTreeChecks??=[]).push(fit);
   }
}
// Low planting at the east end of the stone seats (Record 113).
// Sample only on the physical mount. No new terrain or trunk contacts.
function wangEastBorder(T,parent,cx,cz,roots){
 if(!roots.length)return;
 const leaf=new T.IcosahedronGeometry(1,0);
 const paint=new T.MeshLambertMaterial({flatShading:true});
 const count=17,bed=new T.InstancedMesh(leaf,paint,roots.length*count);
 const pose=new T.Object3D(),tint=new T.Color(),ids=[];
 const colors=['#596139','#626b42','#4d5c39','#6f7547','#4e5433'];
 for(const [i,[a,c,base,h]] of roots.entries()){
   for(let j=0;j<count;j++){
     const angle=j*2.39996+i*.85,spread=j?Math.sqrt(j/count):0;
     const r=spread*.33,stem=j===0;
     const y=stem?.31:.48+.29*(1-spread)+.05*Math.sin(angle*4);
     pose.position.set(cx+a+r*Math.cos(angle),base+y*h,cz+c+.8*r*Math.sin(angle));
     pose.scale.set(stem?.31:.19,(stem?.58:.35)*h,stem?.27:.15);
     pose.rotation.set(.12*Math.sin(angle),angle,stem?0:.37*spread);
     pose.updateMatrix();
     const slot=i*count+j;
     bed.setMatrixAt(slot,pose.matrix);
     bed.setColorAt(slot,tint.set(stem?'#384326':colors[(i+j*3)%colors.length]));
     ids.push(wangId+'/east-border/'+i+'/'+j);
   }
 }
 bed.name=wangId+'/east-border';bed.castShadow=bed.receiveShadow=true;
 Object.assign(bed.userData,{componentIds:ids,sourceRevision:wangRevision,estimated:true,
   glass:false,lightSource:false});
 parent.add(bed);
 parent.addEventListener('removed',function releaseBorder(){
   parent.removeEventListener('removed',releaseBorder);
   bed.dispose?.();leaf.dispose();paint.dispose();
 });
}
function registerWang(h,art,dataForTerrace){
 const ring=h.rim[0],[ox,oz]=art.origin;
 const edge=ring.findIndex(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length];
   return Math.abs((x+u)/2-ox+279)<2&&Math.abs((z+v)/2-oz+143)<2&&
     Math.abs(z-v)<.02&&Math.abs(x-u)>21&&Math.abs(x-u)<27;
 });
 if(edge<0)return;
 const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
 const cx=(x+u)/2,cz=(z+v)/2;
 // OpenFreeMap 20261220 z14/4946/6063, way 43360017 (OSM).
 // Terrace 04 and College Road 11 retain distinct mapped approaches.
 const holes=h.rim.slice(1);
 if(cutsRoom(holes,(p,q)=>[p-cx,q-cz],wangPlans[0].rooms.map(r=>({...r,z:r.z-mapFront}))))return;
 const bridge=wangBridge(ring,ox,oz,holes);
 const windowStops=windowChairs.map(([a,c,w,d])=>[a,0,c+mapFront,w,.82,d]);
 const sliders=wangLeaves(cx+entryX,cz,0,halfDoor,terraceHead,terraceTrack,'terrace');
 const guards=[-1,1].map(k=>{
   const w=halfDoor+(k>0?.05:0);
   return [entryX+k*(halfDoor+w/2),terraceTrack-.115,w,.06];
 });
 const stops=planObstacles.concat(windowStops,sliders.stops,
   guards.map(([a,c,w,d])=>[a,0,c+mapFront,w,terraceHead,d]));
 const door={x:cx+entryX,z:cz,normal:0,primary:true,width:2*halfDoor,length:2*halfDoor,thresholdDepth:5};
 h.anchor=door;
 const within=(a,c)=>Math.abs(a)<=6.3&&c<=1e-6&&c>=-southDepth;
 const clear=(a,c)=>within(a,c)&&Math.abs(a)<6.1&&(c> -southDepth+.07||(bridge?.link&&Math.abs(a+5.34)<.78))&&
   (c<-.42||Math.abs(a-entryX)<halfDoor-.12)&&
   !guards.some(([x,z,w,d])=>Math.abs(a-x)<w/2&&Math.abs(c-z)<d/2)&&
   !windowChairs.some(([a0,c0,w,d])=>Math.abs(a-a0)<w/2+.12&&Math.abs(c-c0)<d/2+.12)&&
   !wangFurniture.some(([px,pz,w,d])=>Math.abs(a-px)<w/2+.12&&Math.abs(c-pz)<d/2+.12);
 // Follow the width of the working door to the district footway.
 // The two marginal bands are part of the graded walking surface.
 const jambL=entryX-halfDoor,jambR=entryX+halfDoor;
 const cols=[-7.3,-6.3,jambL,jambL+.13,entryX-.48,entryX,entryX+.48,jambR-.13,jambR,0,1.575,3.15,4.725,6.3,7.3];
 // Only the physical block receives an offset. The visual-only renderer
 // uses a separate building object and must never register a second seat.
 const physical=new WeakSet();
 const lawnMounts=new WeakMap();
 // Lawn view, Architectural Record July 2006 p113. Keep the open
 // pedestrian strip at the two stone blocks. Preserve surrounding trees.
 if(dataForTerrace.treeFits){
   const prior=dataForTerrace.treeFits;
   const west=Math.min(...lawnSeats.map(([a,,w])=>a-w/2))-.4;
   const east=Math.max(...lawnSeats.map(([a,,w])=>a+w/2))+.4;
   const near=Math.min(...lawnSeats.map(([,c,,d])=>c-d/2));
   dataForTerrace.treeFits=(p,q,r=0)=>{
     const pad=Math.min(.55,Math.max(0,r));
     const a=Math.max(0,west-(p-cx),p-cx-east);
     const c=Math.max(0,near-(q-cz),q-cz-5);
     if(a*a+c*c<=pad*pad)return false;
     return prior(p,q,r);
   };
 }
 let floor,terrain,grades;
 // Use the registered ends rather than a second world-space roof anchor.
 art.southFold={x:cx-ox,z:cz-oz,half:Math.abs(u-x)/2};
 Object.assign(art,{door,entryId:wangId+'-terrace',approach:5,pitch:-.1,
   tickEntry(){sliders.tick();bridge?.tick()},
   paved(p,q){return (Math.abs(p-cx)<=7.3&&q>=cz&&q<=cz+5)||!!bridge?.paved(p,q)},
   drawElevation(b,ctx){
     if(bridge&&ctx.i===bridge.edge)return bridge.draw(ctx,physical.has(b));
     if(ctx.i!==edge)return false;
     wangLawn(b,ctx,!!bridge?.link);
     const mount=lawnMounts.get(b);
     if(!mount)return true;
     const {T,parent}=ctx,{floor,offset,blocks,underside,roots}=mount;
     wangEastBorder(T,parent,cx,cz,roots);
     sliders.draw(T,parent,floor,[{x:-6.3-entryX,z:-southDepth,w:12.6,d:southDepth}],terraceClear);
     const cover=new T.Group();
     cover.position.set(cx,floor,cz);parent.add(cover);
     const covers=G.sys.rainCovers??=new Map();
     covers.set(cover,[{x:brow.x,z:brow.depth/2,w:brow.width,t:brow.depth,
       bottom:-1,top:underside+brow.thickness}]);
     parent.addEventListener('removed',function release(){
       parent.removeEventListener('removed',release);covers.delete(cover);
     });
     const stoneParts=[];
     for(const [index,[a,c,w,d,lo,seat]] of blocks.entries()){
       const course=(bottom,top,W,D,color,role)=>stoneParts.push({
         s:a,y:(bottom+top)/2,d:c,w:W,h:top-bottom,t:D,c:color,
         key:'block-'+index+'-'+role,finish:'concrete'
       });
       // Recess the foot below the visible slab. Keep the cap flush
       // with the seat and the base below the lowest touching triangle.
       course(lo,seat-.37,w-.09,d-.08,'#877969','foot');
       course(seat-.37,seat-.135,w-.012,d-.012,'#ae9e8c','base');
       course(seat-.135,seat-.11,w-.05,d-.05,'#837569','reveal');
       course(seat-.11,seat-.012,w,d,'#d1c4ae','cap');
       course(seat-.012,seat,w-.024,d-.024,'#d6c8b3','arris');
       const area={get inside(){
         const p=G.player?.pos;
         if(!p||Math.abs(p.y-offset.y-seat)>.95)return false;
         const dz=p.z-offset.z-cz-c;
         const u=p.x-offset.x-cx,v=c+dz;
         if(Math.abs(u-a)>w/2)return false;
         if(G.player.seat?.bench)return Math.abs(dz)<.18;
         // A grounded guest can rest tangent to the smooth front.
         // Match its half-depth plus body radius, allowing only roundoff
         // when subtracting the streamed origin. Stand restores this point.
         const r=G.player.shape?.r||.4;
         return dz+1e-6>=d/2+r&&v<=5&&dz<1.46&&
           Math.abs(p.y-offset.y-apronHeight(grades,cols,u,v))<.12;
       }};
       addBench(parent,new T.Matrix4().makeScale(w/2.78,.45/.52,1)
         .setPosition(cx+a,seat-.45,cz+c),offset,area);
     }
     parent.add(...facadeBatches(T,stoneParts,(a,y,c)=>[cx+a,y,cz+c],0,
       wangId+'/lawn/stone/',wangRevision));
     if(offset){
       lawnMounts.delete(b);
       // Stand restores the exact pre-Sit point. Keep a body radius
       // clear of all furniture and fixed slider pockets at that point.
       const fixtures=wangFurniture.concat(windowChairs,guards);
       const room=(x0,z0,chair=false)=>({get inside(){
         const p=G.player?.pos;
         if(!p||Math.abs(p.y-offset.y-floor)>=1.05)return false;
         const a=p.x-offset.x-cx,c=p.z-offset.z-cz;
         if(!within(a,c))return false;
         // A remounted occupied seat has no aisle approach. Only
         // rebind at its own point (these benches have zero half-run).
         if(G.player.seat?.bench)return (a-x0)**2+(c-z0)**2<.2**2;
         if(Math.abs(p.y-offset.y-floor)>.12)return false;
         const r=Math.max(.4,G.player.shape?.r||0)+.01;
         const front=chair?z0-c:c-z0;
         if(front<r+(chair?.24:stoolWidth/2)||front>(chair?1.45:1.4)||
           Math.abs(a-x0)>(chair?.39:.53)||Math.abs(a)+r>=6.1||
           c-r<=-southDepth||c+r>=terraceTrack-.16)return false;
         for(const [x,z,w,d] of fixtures){
           const dx=Math.max(0,Math.abs(a-x)-w/2),dz=Math.max(0,Math.abs(c-z)-d/2);
           if(dx*dx+dz*dz<r*r)return false;
         }
         return true;
       }});
       // The streamed block owns the prompts and retires them on removal.
       // Face the bar. The room seat path restores the player's clear approach.
       const pose=new T.Matrix4().makeRotationY(Math.PI)
         .scale(new T.Vector3(stoolWidth/2.78,stoolHeight/.52,1));
       for(const [a,c] of wangSeats)addBench(parent,pose.setPosition(cx+a,floor,cz+c),offset,room(a,c));
       for(const [a,c,w,d] of windowChairs){
         const angle=a<4.5?Math.PI/2:-Math.PI/2;
         addBench(parent,new T.Matrix4().makeRotationY(angle)
           .scale(new T.Vector3(d/2.78,.46/.52,w/.48)).setPosition(cx+a,floor,cz+c),offset,room(a,c,true));
       }
     }
     return true;
   },
   splitContact(i,wall){
     if(bridge&&i===bridge.edge){bridge.split(wall);return true}
     if(i!==edge)return false;
     wall(Math.min(x,u),cz,cx-6.3,cz);
     wall(cx+6.3,cz,Math.max(x,u),cz);
     return true;
   },
   blockedAt(X,Z){
     if(Math.abs(X-cx)>85||Math.abs(Z-cz)>85)return false;
     if(sliders.blocked(X,Z)||bridge?.blocked(X,Z)||bridge?.railAt(X,Z))return true;
     if(lawnSeats.some(([a,c,w,d])=>Math.abs(X-cx-a)<=w/2&&Math.abs(Z-cz-c)<=d/2))return true;
     if(bridge?.link){
       const hit=bridge.link.probe(X,Z);
       if(hit)return hit.wall;
     }
     return contains(ring,X,Z)&&!holes.some(r=>contains(r,X,Z))&&!clear(X-cx,Z-cz)&&!bridge?.clear(X,Z);
   },
   walkAt(X,Z){
     const step=bridge?.link?.probe(X,Z);
     if(step)return step.y;
     const upper=bridge?.height(X,Z);
     if(upper!=null)return upper;
     if(floor==null||Math.abs(X-cx)>7.3||Z<cz-southDepth||Z>cz+5)return;
     const a=X-cx,c=Z-cz;
     if(within(a,c))return floor;
     if(c<0)return;
     return apronHeight(grades,cols,a,c);
   },
   mapAt(X,Z,feet){
     const a=X-cx,c=Z-cz;
     const link=bridge?.link;
     if(link&&terrain){
       const hit=link.probe(X,Z);
       if(hit&&Math.abs(feet+terrain(door.x,door.z)-hit.y)<2.15)
         return link.map(X,Z,hit,stops);
     }
     if(!within(a,c)){
       const y=bridge?.height(X,Z);
       if(y!=null&&terrain&&Math.abs(feet-(y-terrain(door.x,door.z)))<2.15)return link?link.adapt(bridge.map(X,Z),stops):bridge.map(X,Z);
       return;
     }
     if(floor==null||c>terraceTrack||Math.abs(feet+terrain(door.x,door.z)-floor)>2.15)return;
     const current={name:'Wang Campus Center',localizePlan:localizeWang,plans:wangPlans,id:'1',room:'Punch’s Alley',
       x:a,z:c+mapFront,planAngle:0,obstacles:stops,
       orientation:t('wang.orientation','South terrace at bottom · Terrace Lawn to the west')};
     return link?link.adapt(current,stops):current;
   },
   interior(b,{store,solid,offset,ground,tri}){
     if(store&&offset)physical.add(b);
     const datum=b.base+sill;
     b.doors.push({...door,y:datum});
     bridge?.build(b,{ground,store,solid,offset,tri},cx,cz);
     // The terrace and north bridge have separate exterior approaches.
     // OSM footway 43317001 on the lake side remains district paving.
     // Only blend the last 5 m. Do not add a guessed lakeside flight.
     const rows=Array.from({length:11},(_,j)=>cols.map(a=>
       entryGrade(ground,datum,cx+a,cz+j/2,a,j/2,6.3,5)+.012*Math.min(j,1,10-j)));
     const surface=(a,c)=>apronHeight(rows,cols,a,c);
     const pt=(a,c)=>[cx+a,surface(a,c),cz+c];
     // Inlay leading to the offset slider. No extra plane over the walk.
     const left=cols.indexOf(entryX-halfDoor),right=cols.indexOf(entryX+halfDoor);
     const stone=['#ae9d87','#b3a28c','#b19f88'];
     apron(tri,pt,cols.slice(0,left+1),0,10,stone);
     const margin=['#907d68','#93816d'];
     apron(tri,pt,cols.slice(left,left+2),0,10,margin);
     apron(tri,pt,cols.slice(right-1,right+1),0,10,margin);
     const path=cols.slice(left+1,right);
     apron(tri,pt,path,0,1,['#b8aa94','#b4a58d']);
     apron(tri,pt,path,1,10,['#c9bca7','#c3b5a1','#c6baa5']);
     apron(tri,pt,cols.slice(right),0,10,stone);
     if(!store||!offset)return;
     floor=datum;terrain=ground;grades=rows;door.y=floor;
     const underside=browBottom(b.height)-sill;
     const blocks=lawnSeats.map(([a,c,w,d])=>{
       // Every point on the apron is an interpolation of its triangle
       // vertices. The grid minimum across touching cells bounds the base.
       let low=Infinity;
       for(let j=Math.floor(2*(c-d/2));j<=Math.ceil(2*(c+d/2));j++)
         for(let i=1;i<cols.length;i++)
           if(cols[i]>=a-w/2&&cols[i-1]<=a+w/2)
             low=Math.min(low,rows[j][i-1],rows[j][i]);
       const lo=low-.06,seat=surface(a,c)+.45;
       store.add(solid(offset.x+cx+a,offset.z+cz+c,w/2,d/2,0,offset.y+lo,offset.y+seat,
         'smooth',{noGrip:true}));
       return [a,c,w,d,lo,seat];
     });
     // Beyond the +/-7.30 m paved apron. End inside the registered
     // return and leave the existing barrier-free walk and seat apron.
     const roots=[],limit=Math.abs(u-x)/2-.75;
     for(const [a,c,h] of [[7.96,1.42,.65],[8.55,1.29,.81],[9.09,1.56,.68],
         [9.64,1.36,.75],[10.18,1.12,.63],[10.72,1.02,.56]]){
       if(a>limit)continue;
       const p=cx+a,q=cz+c,y=ground(p,q);
       if(!Number.isFinite(y)||![-.32,.32].every(t=>
         Math.abs(ground(p+t,q)-y)<.14&&Math.abs(ground(p,q+t)-y)<.14))continue;
       roots.push([a,c,y-.035,h]);
     }
     lawnMounts.set(b,{offset,floor,blocks,underside,roots});
     sliders.mount(offset,floor,store,solid);
     for(const [a,c,w,d] of windowChairs)
       store.add(solid(offset.x+cx+a,offset.z+cz+c,w/2,d/2,0,offset.y+floor,
         offset.y+floor+.82,'smooth',{noGrip:true}));
     // Asymmetric lobby about the terrace doorway. End both smooth
     // sidelights exactly at the modeled piers, without a climbable proxy.
     for(const [a,c,w,d] of guards)
       store.add(solid(offset.x+cx+a,offset.z+cz+c,w/2,d/2,0,offset.y+floor,
         offset.y+floor+terraceHead,'smooth',{noGrip:true}));
     for(const [a,c,w,d] of terraceSides)
       store.add(solid(offset.x+cx+a,offset.z+cz+c,w/2,d/2,0,
         offset.y+floor-terraceSlab,offset.y+floor+terraceClear,'smooth',{noGrip:true}));
     const add=(a,c,w,d,lo,hi,kind='wall')=>store.add(solid(offset.x+cx+a,offset.z+cz+c,
       w/2,d/2,0,offset.y+floor+lo,offset.y+floor+hi,kind));
     const {x:mid,width:w,depth:d,thickness:t,guard:g}=brow;
     const roof=underside+t;
     // Fixed upper box projects outward over the west plinth.
     const westWidth=(Math.abs(x-u)-12.6)/2;
     add(-6.3-westWidth/2+.03,.43,westWidth-.9,.86,3.54-sill,b.height-1.12-sill,'roof');
     const towerLeft=-Math.abs(u-x)/2+.81,towerRight=-5.14;
     add((towerLeft+towerRight)/2,-2.16,towerRight-towerLeft,3.4,
       b.height-sill,b.height-sill+2.49);
     add(mid,d/2,w,d,underside,roof,'roof');
     add(mid,d-.055,w,.11,roof,roof+g);
     for(const k of [-1,1])add(mid+k*(w/2-.055),(d-.11)/2,.11,d-.11,roof,roof+g);
     for(const row of terraceReturns)if(!bridge?.link||row[0]!==0)add(...row,-.4,terraceClear);
     if(bridge?.link)for(const [a,w] of pubBack618)add(a,-(southDepth+terraceEnd)/2,w,terraceEnd-southDepth,-.4,terraceClear);
     add(0,-southDepth/2,12.6,southDepth,-terraceSlab,0,'roof');
     // Back of the fascia to back of the lining. Stop the underside at
     // the wall tops and continue only the backing behind the deck.
     const deckTop=terraceClear+terraceDeck;
     add(0,-(terraceFrame+terraceRear)/2,12.6,terraceRear-terraceFrame,terraceClear,deckTop,'roof');
     add(0,-terraceFrame/2,12.6,terraceFrame,terraceClear,topOf(b,floor));
     add(0,-(terraceRear+terraceEnd)/2,12.6,terraceBacking,terraceClear,deckTop);
     add(0,-.16,12.6,.32,-9,-terraceSlab,'roof');
     add(entryX,-.23,halfDoor*2,.22,terraceHead,terraceClear,'roof');
     add(0,-(southDepth+.425)/2,12.6,southDepth-.425,terraceClear-.046,terraceClear,'roof');
     add(wangFurniture[0][0],-southDepth+.107,5.22,.214,2.68-sill,terraceClear-.046,'roof');
     wangFurniture.forEach(([a,c,w,d],i)=>{
       if(wangSeats.some(([x,z])=>x===a&&z===c))
         store.add(solid(offset.x+cx+a,offset.z+cz+c,w/2,d/2,0,offset.y+floor,
           offset.y+floor+stoolHeight,'smooth',{noGrip:true}));
       else add(a,c,w,d,0,furnitureTop(i));
     });
   }
 });
}
let wangGlass,bridgeGuardGlass,wangSolid,wangCube,wangDisk;
const wangLights=new WeakMap();
// Local metres from the facade midpoint, positive depth into the room.
// Both the visible fixtures and the floor response use these same anchors.
// Record p117. Two ranks of ceiling fixtures and a tiled grey
// floor. The shader and visible fittings share every lamp position.
const terraceRow={x:[-4.5,-1.5,1.5,4.5,-2.2,.53,3.26],
 depths:[2.25,2.25,2.25,2.25,3.52,3.52,3.52],y:3.418,floor:sill,color:'#aaa39b'};
// Upper gathering space seen through the terrace windows. The floor
// response uses the same room-local reference as the visible disks.
const lawnUpperRow={x:[-3.45,0,3.45],depth:1.86,y:7.11,floor:sill+terraceClear+terraceDeck,
 thickness:.12,color:'#aa7854'};
const plazaRow={x:[-.8,1.1,3,4.9],depth:1.52,y:3.363,floor:.21,thickness:.19};
const floorFinishes=new WeakMap();
function litFloor(T,night,row,width,depth,center,yaw,prefix,sourceRevision){
 let finishes=floorFinishes.get(night);
 if(!finishes)floorFinishes.set(night,finishes=new Map());
 let paint=finishes.get(row);
 if(!paint){
   const timber=row!==plazaRow&&row!==terraceRow;
   paint=new T.MeshLambertMaterial({color:row.color??(timber?'#b78c61':'#bfb3a4')});
   paint.customProgramCacheKey=()=>sourceRevision+'-floor';
   paint.onBeforeCompile=shader=>{
     shader.uniforms.floorNight=night;
     shader.uniforms.floorHeads={value:row.x.map((x,i)=>new T.Vector3(x,(row.depths?.[i]??row.depth)-depth/2,row.y-row.floor))};
     shader.vertexShader='varying vec2 finishXY;\n'+shader.vertexShader.replace(
       '#include <begin_vertex>','#include <begin_vertex>\nfinishXY=position.xy;');
     shader.fragmentShader='varying vec2 finishXY; uniform vec3 floorHeads['+row.x.length+']; uniform float floorNight;\n'+
       shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 course=finishXY/${timber?'vec2(1.85,0.145)':'vec2(0.8)'};
       ${timber?'course.x+=0.5*mod(floor(course.y),2.0);':''}
       vec2 seam=abs(fract(course+0.5)-0.5);
       vec2 aa=max(fwidth(finishXY),vec2(0.0001));
       vec2 edge=seam*${timber?'vec2(1.85,0.145)':'vec2(0.8)'};
       vec2 line=1.0-smoothstep(vec2(0.0),aa+0.003,edge);
       float tone=fract(sin(dot(floor(course),vec2(19.17,73.61)))*109.4);
       float detail=1.0-smoothstep(0.015,0.09,max(aa.x,aa.y));
       diffuseColor.rgb*=1.0+detail*((tone-0.5)*0.095-0.2*max(line.x,line.y));`)
       .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       // Downward cone times receiving cosine and inverse square falloff.
       float pool=0.0;
       for(int j=0;j<${row.x.length};j++){
         vec3 ray=floorHeads[j]-vec3(finishXY,0.0);
         float invD2=1.0/dot(ray,ray);
         float cosA=ray.z*sqrt(invD2);
         pool+=smoothstep(0.70,0.97,cosA)*cosA*invD2;
       }
       reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.0,0.724,0.418)*pool*floorNight*3.4;`);
   };
   finishes.set(row,paint);
 }
 // One finished surface per slab. Local +Z rotates up.
 const thickness=row.thickness??terraceSlab;
 const surface=new T.BoxGeometry(width,depth,thickness).translate(0,0,-thickness/2);
 const mesh=new T.Mesh(surface,paint);
 mesh.rotation.set(-Math.PI/2,yaw,0,'YXZ');mesh.position.set(...center);
 mesh.name=prefix+'floor-finish';mesh.receiveShadow=true;
 Object.assign(mesh.userData,{componentId:mesh.name,sourceRevision,glass:false,lightSource:false});
 return mesh;
}
function recessedLights(T,night,lamps,prefix,sourceRevision){
 const transform=new T.Object3D();
 wangDisk??=new T.CircleGeometry(.132,12);
 let lampPaint=wangLights.get(night);
 if(!lampPaint){
   lampPaint=new T.MeshBasicMaterial({color:0xffddad});
   lampPaint.onBeforeCompile=shader=>{
     shader.uniforms.wangDusk=night;
     shader.fragmentShader='uniform float wangDusk;\n'+shader.fragmentShader.replace(
       '#include <opaque_fragment>','outgoingLight *= mix(0.08,1.35,wangDusk);\n#include <opaque_fragment>');
   };
   wangLights.set(night,lampPaint);
 }
 const lights=new T.InstancedMesh(wangDisk,lampPaint,lamps.length);
 lights.name=prefix+'downlights';
 transform.rotation.set(Math.PI/2,0,0);transform.scale.setScalar(1);
 lamps.forEach((p,i)=>{
   transform.position.set(...p);transform.updateMatrix();lights.setMatrixAt(i,transform.matrix);
 });
 Object.assign(lights.userData,{componentIds:lamps.map((_,i)=>prefix+'downlight-'+(i+1)),
   sourceRevision,glass:false,lightSource:true});
 return lights;
}
// Use one shared unit cube and one material per finish. Local face metres
// keep mortar, wood and concrete details stable across camera recentering.
const finishes=new Map();
function finishMaterial(T,kind){
 if(finishes.has(kind))return finishes.get(kind);
 const paint=new T.MeshLambertMaterial();
 paint.customProgramCacheKey=()=>'wellesley-finish-1-'+kind;
 paint.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 finishUV;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>',`#include <begin_vertex>
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec3 localFace=(position+0.5)*dims;
     finishUV=abs(normal.y)>0.5?localFace.xz:(abs(normal.x)>0.5?localFace.zy:localFace.xy);`);
   const pattern=kind==='brick'?`
     vec2 cell=finishUV/vec2(0.205,0.069);
     cell.x+=0.5*mod(floor(cell.y),2.0);
     vec2 joint=abs(fract(cell+0.5)-0.5)*vec2(0.205,0.069);
     vec2 body=smoothstep(vec2(0.002),aa+0.005,joint);
     float variation=finishNoise(floor(cell))-0.5;
     vec3 brick=diffuseColor.rgb*(1.0+variation*0.19);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(0.38,0.29,0.235),brick,body.x*body.y),detail);`
    :kind==='course'?`
     float strip=finishUV.y/.18;
     float joint=abs(fract(strip+.5)-.5)*.18;
     float seam=1.0-smoothstep(.002,.005+aa.y,joint);
     float tone=finishNoise(vec2(floor(strip),1.0))-.5;
     diffuseColor.rgb*=1.0+detail*(.12*tone-.26*seam);`
    :kind==='fabric'?`
     vec2 thread=sin(finishUV*vec2(920.0,1050.0));
     float weave=thread.x*thread.y*(1.0-smoothstep(.001,.003,max(aa.x,aa.y)));
     diffuseColor.rgb*=1.0+.055*weave+.08*detail*(finishNoise(floor(finishUV*55.0))-.5);`
    :kind==='wood'?`
     float grain=sin(finishUV.y*235.0+2.1*sin(finishUV.x*4.0+finishUV.y*23.0));
     diffuseColor.rgb*=1.0+0.085*grain*(1.0-smoothstep(0.003,0.013,aa.y));`
    :`
     vec2 tie=(fract(finishUV/vec2(1.12,0.72))-0.5)*vec2(1.12,0.72);
     float pit=1.0-smoothstep(0.012,0.018+max(aa.x,aa.y),length(tie));
     float fleck=finishNoise(floor(finishUV*60.0))-0.5;
     diffuseColor.rgb*=1.0+detail*(0.075*fleck-0.29*pit);`;
   shader.fragmentShader=`varying vec2 finishUV;
     float finishNoise(vec2 v){
       vec3 p=fract(v.xyx*vec3(0.1031,0.1030,0.0973));
       p+=dot(p,p.yzx+33.33);
       return fract((p.x+p.y)*p.z);
     }
     `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 aa=max(fwidth(finishUV),vec2(0.0001));
     float detail=1.0-smoothstep(0.008,0.042,max(aa.x,aa.y));
     ${pattern}`);
 };
 finishes.set(kind,paint);
 return paint;
}
function facadeBatches(T,parts,at,yaw,prefix,sourceRevision){
 const groups=new Map();
 for(const part of parts){
   const kind=part.finish||'structure';
   if(!groups.has(kind))groups.set(kind,[]);
   groups.get(kind).push(part);
 }
 return Array.from(groups,([kind,group])=>facadeBatch(T,group,at,yaw,prefix,sourceRevision,kind));
}
function facadeBatch(T,parts,at,yaw,prefix,sourceRevision,kind){
 wangCube??=new T.BoxGeometry();
 wangSolid??=new T.MeshLambertMaterial();
 const solid=new T.InstancedMesh(wangCube,kind==='structure'?wangSolid:finishMaterial(T,kind),parts.length);
 const transform=new T.Object3D();
 transform.rotation.y=yaw;
 const slots=[];
 transform.rotation.order='YXZ';
 parts.forEach(({s,y,d,w,h,t,c,key,roll=0,pitch=0},i)=>{
   transform.rotation.x=pitch;transform.rotation.z=roll;
   transform.position.set(...at(s,y,d));transform.scale.set(w,h,t);transform.updateMatrix();
   solid.setMatrixAt(i,transform.matrix);solid.setColorAt(i,new T.Color(c));slots.push(prefix+key);
 });
 solid.name=prefix+kind;
 Object.assign(solid.userData,{componentIds:slots,finish:kind,sourceRevision,glass:false,lightSource:false});
 solid.castShadow=solid.receiveShadow=true;
 return solid;
}
function wangLawn(b,{x,z,u,v,l,base,top,parent,T,night},linked){
 // The caller uses the same registered edge as splitContact. Do not
 // rediscover it from coordinates during a later terrain rebuild.
 if(x>u){[x,u]=[u,x];[z,v]=[v,z]}
 const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx),H=top-base;
 const at=(s,y,d)=>[x+s*dx+d*dz,base+y,z+s*dz-d*dx];
 const parts=[],prefix='wellesley-wang-campus-center/lawn/';
 const part=(s,y,d,w,h,t,c,key='masonry',finish)=>parts.push({s,y,d,w,h,t,c,key,finish});
 const wood='#955e43',frame='#3e3631',stone='#baa696',plaster='#ded8c9';
 const span=12.6,left=(l-span)/2,right=left+span,depth=terraceEnd;
 const band=(lo,hi,t,c)=>part(l/2,(lo+hi)/2,t/2,span,hi-lo,t,c);
 // Split the shell at the sill and parapet; the glazed area is empty.
 // Record 113: the projecting west window sits above a high
 // plinth. Cut the masonry rather than attaching glass to the face.
 const westA=.48,westB=left-.42,westLo=3.54,westHi=H-1.12;
 // Architectural Record 113, glazed return above the east plinth.
 // Keep the lower mass intact against the existing shell contact.
 const eastA=right+.26,eastB=l-.43,eastLow=4.055,eastHigh=H-.66;
 const eastWidth=eastB-eastA,eastMid=(eastA+eastB)/2;
 const eastBays=[eastA,eastA+.39*eastWidth,eastA+.54*eastWidth,eastB];
 for(const s of [left/2,l-left/2]){
   if(s>l/2){
     const block=(a,end,lo,hi)=>part((a+end)/2,(lo+hi)/2,.18,end-a,hi-lo,.36,b.colour,'east-wall','brick');
     // The east glazing spans a solid pier and a darker setback
     // in the lawn photograph. Keep this a continuous closed edge.
     const step=eastBays[1],nose=eastLow-.17,underside=nose-.27;
     block(right,step,.64,nose);
     block(eastB,l,.64,nose);
     block(right,l,nose,eastLow);
     const width=eastB-step,m=(step+eastB)/2;
     part(m,underside+.135,.18,width,.27,.36,'#744337','east-header','brick');
     part(m,underside-.055,.16,width,.11,.4,'#4b382f','east-soffit','wood');
     const low=.64,returnHead=underside-.11;
     part(m,(returnHead+low)/2,.31,width,returnHead-low,.1,'#63443a','east-recess','wood');
     for(const edge of [step+.046,eastB-.046])
       part(edge,(returnHead+low)/2,.13,.092,returnHead-low,.26,'#865342','east-reveal','brick');
     // Side jambs and the lower sill terminate on the existing base.
     part(m,low+.06,.13,width-.184,.12,.26,'#826c5c','east-skirt','concrete');
     part((step+right)/2,nose-.056,-.035,step-right,.112,.07,stone,'east-bearing','course');
     block(right,l,eastHigh,H-.2);
     block(right,eastA,eastLow,eastHigh);
     block(eastB,l,eastLow,eastHigh);
     for(const a of eastBays)
       part(a,(eastLow+eastHigh)/2,.14,.084,eastHigh-eastLow,.32,frame,'east-stile');
     for(const h of [eastLow+.065,eastHigh-.065,eastHigh-.64])
       for(let i=1;i<eastBays.length;i++){
         const a=eastBays[i-1],end=eastBays[i];
         part((a+end)/2,h,.14,end-a-.084,.13,.29,frame,'east-rail');
       }
     part(eastMid,eastLow-.085,-.085,eastWidth+.18,.17,.17,stone,'east-nose','course');
     // Side reveals, finished deck and ceiling. No shell across the pane.
     for(const edge of [eastA+.055,eastB-.055])
       part(edge,(eastLow+eastHigh)/2,1.76,.11,eastHigh-eastLow,2.8,plaster,'east-reveal');
     for(const h of [eastLow+.06,eastHigh-.06])
       part(eastMid,h,1.76,eastWidth-.22,.12,2.8,h<5?wood:plaster,'east-slab',h<5?'wood':'concrete');
     part(eastMid,(eastLow+eastHigh)/2,3.22,eastWidth,eastHigh-eastLow,.12,'#795746','east-lining','wood');
     for(let i=1;i<5;i++)
       part(eastA+i*eastWidth/5,(eastLow+eastHigh)/2,3.13,.054,eastHigh-eastLow-.24,.06,wood,'east-fin','wood');
   }
   else{
     const masonry=(a,end,lo,hi)=>part((a+end)/2,(lo+hi)/2,.18,end-a,hi-lo,.36,b.colour,'west-wall','brick');
     // Record p113: the low west return is pale and vertically
     // jointed below the dark edge of the projecting window.
     const reveal=.024,panelTop=westLo-.135,panelBase=.64;
     const slabW=left/5;
     for(let j=0;j<5;j++){
       const a=j*slabW+(j?reveal/2:0),end=(j+1)*slabW-(j===4?0:reveal/2);
       part((a+end)/2,(panelBase+panelTop)/2,.15,end-a,panelTop-panelBase,.42,
         j%2?'#c4aaa0':'#cdb5a9','west-plinth-'+j,'concrete');
       if(j)part(j*slabW,(panelBase+panelTop)/2,.177,reveal,panelTop-panelBase,.366,
         '#806b63','west-joint-'+j);
     }
     part(left/2,panelTop+.035,.18,left,.07,.36,'#625249','west-shadow');
     part(left/2,westLo-.0325,.135,left,.065,.45,stone,'west-bearing','course');
     masonry(0,left,westHi,H-.2);
     masonry(0,westA,westLo,westHi);
     masonry(westB,left,westLo,westHi);
     const width=westB-westA,m=(westA+westB)/2;
     for(const h of [westLo+.09,westHi-.09]){
       part(m,h,-.23,width,.18,1.18,'#b78670','west-box','course');
       part(m,h,-.84,width,.18,.04,frame,'west-drip');
     }
     for(const a of [westA+.08,westB-.08]){
       part(a,(westHi+westLo)/2,-.23,.16,westHi-westLo-.36,1.18,wood,'west-cheek','wood');
       part(a,(westHi+westLo)/2,-.84,.16,westHi-westLo-.36,.04,frame,'west-reveal');
     }
     // Continue the opening into a lined bay. Keep the sightline
     // clear through the frame, without claiming a public route.
     for(const a of [westA+.05,westB-.05])
       part(a,(westLo+westHi)/2,1.62,.1,westHi-westLo,2.52,plaster,'west-lining');
     for(const h of [westLo+.07,westHi-.07])
       part(m,h,1.62,width-.2,.14,2.52,h<5?wood:plaster,'west-lining',h<5?'wood':'concrete');
     part(m,(westLo+westHi)/2,2.94,width,westHi-westLo,.12,'#815a48','west-inner','wood');
     for(const a of [m-.045,m+.045])
       part(a,(westHi+westLo)/2,-.65,.09,westHi-westLo-.36,.22,frame,'west-mullion');
   }
   part(s,-4.5,.18,left,9,.36,b.colour,'brick','brick');
   part(s,.32,.15,left,.64,.42,stone);
 }
 // Upper lawn light and deep brick cheek, below the two rising
 // panels of the west eave. Separate from the projecting pub canopy.
 const towerStart=.81,towerEnd=l/2-5.14,towerW=towerEnd-towerStart;
 const split=towerStart+towerW*.55,glassMid=(split+towerEnd)/2;
 part((towerStart+split)/2,H+1.245,.55,split-towerStart,2.49,.18,'#b18070','upper-cheek','brick');
 part((towerStart+towerEnd)/2,H+1.245,3.77,towerW,2.49,.18,'#966353','upper-rear','brick');
 part((towerStart+towerEnd)/2,H+2.43,2.16,towerW,.12,3.04,plaster,'upper-ceiling','concrete');
 part((towerStart+towerEnd)/2,H+.07,2.16,towerW,.14,3.04,wood,'upper-floor','wood');
 for(const height of [.12,2.39])
   part(glassMid,H+height,.54,towerEnd-split,height<1?.24:.2,.2,wood,'lantern-rail','wood');
 for(const a of [split+.045,glassMid,towerEnd-.045])
   part(a,H+1.265,.57,.09,2.05,.22,frame,'lantern-jamb');
 for(const a of [towerStart+.10,towerEnd-.10])
   part(a,H+1.255,2.16,.16,2.23,3.04,plaster,'lantern-reveal','concrete');
 const bottom=sill,head=H-.85,soffit=sill+terraceClear,deck=soffit+terraceDeck;
 band(-9,sill-terraceSlab,.45,stone);
 band(head+.055,H-.2,.43,stone);
 for(const [a,b] of [[-l/2,brow.x-brow.width/2],[brow.x+brow.width/2,l/2]])
   part(l/2+(a+b)/2,H-.1,.03,b-a,.2,.66,'#86786a');
 // Project toward the lawn (negative drawing depth, positive walk z).
 // Leave both rows of windows and the full door aperture uncovered.
 const {x:mid,width:bw,depth:bd,thickness:bt,guard:bg}=brow;
 const bx=l/2+mid,by=browBottom(b.height),cap=by+bt;
 // Record 113, frontal and oblique views. Recess the joints into
 // the projection itself. Keep the entire assembly within its roof stop.
 const browLayer=(lo,hi,inset,color,key,finish)=>part(bx,by+(lo+hi)/2,
   -(bd-inset)/2,bw-2*inset,hi-lo,bd-inset,color,key,finish);
 browLayer(0,.105,0,'#785247','terrace-soffit','course');
 browLayer(.105,.145,.054,'#4d352e','terrace-shadow');
 browLayer(.145,bt-.155,.014,'#a46754','terrace-fascia','brick');
 browLayer(bt-.155,bt-.115,.05,'#5d4136','coping-shadow');
 browLayer(bt-.115,bt,0,'#c19983','terrace-coping','course');
 const panel='#d2cec2',seam='#948f85';
 for(let j=0;j<8;j++){
   const a=bx-bw/2+(j+.5)*bw/8;
   const width=bw/8;
   part(a,cap+bg/2,-bd+.065,width-.016,bg-.10,.09,j%3===1?'#cdc9bf':panel,'guard-panel','concrete');
   if(j)part(a-width/2,cap+bg/2,-bd+.064,.016,bg-.10,.07,seam,'guard-joint');
   for(const height of [.025,bg-.025])
     part(a,cap+height,-bd+.055,width,.05,.11,height<.1?seam:'#e1dbca','guard-trim');
   for(const off of [-1,1])for(const height of [.122,bg-.122])
     part(a+off*(width/2-.072),cap+height,-bd+.015,.026,.026,.01,seam,'guard-pin');
 }
 for(const k of [-1,1]){
   const side=bx+k*(bw/2-.055);
   const length=bd-.11;
   for(let j=0;j<3;j++)part(side,cap+bg/2,-(j+.5)*length/3,.09,bg-.1,length/3-.012,panel,'guard-return','concrete');
   for(const height of [.025,bg-.025])
     part(side,cap+height,-length/2,.11,.05,length,height<.1?seam:'#e1dbca','guard-return-trim');
   for(const j of [1,2])part(side,cap+bg/2,-j*length/3,.062,bg-.10,.012,'#958775','guard-return-core');
 }
 // Returns terminate inside the footprint. No opaque sheet at the pane.
 for(const s of [left-.09,right+.09]){
   part(s,H/2,(depth+.36)/2,.18,H,depth-.36,plaster,'returns');
   part(s,(H-.2+.64)/2,-.0725,.18,H-.2-.64,.145,'#ae806b','frame','course');
 }
 if(linked)part(l/2-5.34,(H+soffit)/2,(terraceRear+terraceEnd)/2,1.56,H-soffit,terraceBacking,'#b3ac9f','returns');
 const ceiling=head+.055;
 part(l/2,ceiling+.08,(terraceRear+.43)/2,span,.16,terraceRear-.43,plaster,'ceiling');
 if(!linked)part(l/2,H/2,(terraceRear+terraceEnd)/2,span,H,terraceBacking,'#b3ac9f','returns');
 else for(const [a,w] of pubBack618)part(l/2+a,H/2,(terraceRear+terraceEnd)/2,w,H,terraceBacking,'#b3ac9f','returns');
 for(const [a,c,w,d] of wangFurniture.slice(1,3)){
   for(const [lo,hi] of [[sill,soffit],[deck,ceiling]])
     part(l/2+a,(lo+hi)/2,-c,w,hi-lo,d,plaster,'posts');
 }
 const lintel=bottom+terraceHead;
 // The oblique terrace view shows deep, horizontally coursed piers.
 // Form only the gaps between lights. No backing sheet spans the glass.
 const upper=[[-6.18,-4.76],[-4.48,-3.85],[-3.3,-1.96],[-1.42,.14],[1.19,3.69],[3.88,6.18]];
 function piers(openings,lo,hi){
   let last=-span/2;
   for(const [a,b] of [...openings,[span/2,span/2]]){
     if(a>last){
       const wide=a-last>.16;
       part(l/2+(a+last)/2,(lo+hi)/2,wide?.12:.23,a-last,hi-lo,
         wide?.47:.16,wide?'#b98976':frame,wide?'pier':'frame',wide?'course':undefined);
     }
     last=b;
   }
 }
 piers([southLights[0],[entryX-halfDoor,entryX+halfDoor],...southLights.slice(1)],bottom,3.425);
 // Broad pier tops below a recessed clerestory. Retain the
 // lower bay rhythm and carry only the outside jambs up to the roof.
 const splitY=head-.91,beamTop=splitY+.205,highEdge=head-.055;
 piers(upper,4.075,splitY);
 part(l/2,splitY+.09,.105,span,.18,.52,'#ba907c','terrace-beam','course');
 part(l/2,splitY+.1925,.1575,span,.025,.415,'#64473e','beam-flashing');
 const highLights=[-6.18,-4.62,-3.575,-1.69,.665,2.44,3.785,6.18];
 for(const k of [-1,1])
   part(l/2+k*6.24,(beamTop+highEdge)/2,.205,.12,highEdge-beamTop,.42,
     '#b48470','high-return','course');
 for(const [i,x] of highLights.entries()){
   const edge=i===0||i===highLights.length-1;
   const offset=edge?(i===0?.026:-.026):0;
   part(l/2+x+offset,(beamTop+highEdge)/2,.326,.052,highEdge-beamTop,.148,
     frame,'high-stile-'+i);
 }
 for(const h of [beamTop+.022,highEdge-.022])
   for(let i=1;i<highLights.length;i++){
     const a=highLights[i-1]+(i===1?.052:.026);
     const end=highLights[i]-(i===highLights.length-1?.052:.026);
     part(l/2+(a+end)/2,h,.326,end-a,.044,.148,frame,'high-stop');
   }
 // July 2006 Record p113, lawn window wall. Keep all fixed work
 // inside the smooth side panels and clear of the slider tracks.
 for(const [a,b,id] of southLights){
   const s=l/2+(a+b)/2,w=b-a;
   part(s,bottom+.045,.23,w,.09,.22,frame,id+'-shoe');
   // Amber wood heads in the lower lights, Record 113 oblique.
   // These are fixed, forward of the pockets. No rail across the door.
   part(s,3.3925,.23,w,.065,.22,frame,id+'-head');
   part(s,3.242,.232,w-.10,.236,.128,'#ac6546',id+'-timber-head','wood');
   part(s,3.103,.225,w-.10,.042,.146,frame,id+'-glazing-bead');
   for(const edge of [a+.025,b-.025]){
     part(l/2+edge,(bottom+.09+3.36)/2,.24,.05,3.36-bottom-.09,.16,
       '#734b39',id+'-jamb','wood');
     part(l/2+edge,(bottom+.09+3.36)/2,.15,.026,3.36-bottom-.09,.02,
       '#392f2a',id+'-cap');
   }
   if(w>2)part(s,(bottom+.09+3.082)/2,.24,.064,3.082-bottom-.09,.18,frame,id+'-division');
 }
 // Deep frame above the opening with a recessed sliding door guide.
 for(const d of [.155,.305])
   part(l/2+entryX,lintel+.014,d,2*halfDoor,.028,.074,'#393231','door-head-return');
 for(const edge of [entryX-halfDoor-.035,entryX+halfDoor+.035])
   part(l/2+edge,bottom+terraceHead/2,edge<entryX?.106:-.134,.07,terraceHead,edge<entryX?.088:.038,wood,'door-liner','wood');
 // Recessed stops on the room side of each upper light. Start at
 // the glass plane and return toward the room, never across the bay.
 for(const [a,b] of upper){
   for(const edge of [a+.022,b-.022])
     part(l/2+edge,(4.075+splitY)/2,.32,.044,splitY-4.075,.16,
       frame,'upper-stop','wood');
   part(l/2+(a+b)/2,4.096,.32,b-a-.088,.042,.16,wood,'upper-sill','wood');
 }
 part(l/2+entryX,(lintel+.13+3.425)/2,.23,.085,3.425-lintel-.13,.16,frame,'frame');
 part(l/2+entryX,lintel+.079,.23,2*halfDoor,.102,.22,frame,'frame');
 for(const y of [3.48,4.02,head])part(l/2,y,.23,span,.11,.18,frame,'frame');
 // The south edge of the 2006 ground plan is the pub/bistro (key 4).
 // Recessed heads appear in the interior photo on p.117. Spacing and
 // dusk response are artistic estimates, not a surveyed fixture layout.
 // Keep the coursed face between the rails. The interior deck starts
 // at their back edge and ends against the rear wall.
 // Reserve the final 12 cm of the existing deck for the finished
 // timber slab. Same bearing surface as deckTop in the contact store.
 const subTop=deck-lawnUpperRow.thickness;
 part(l/2,(soffit+subTop)/2,(terraceRear+terraceFrame)/2,span,subTop-soffit,terraceRear-terraceFrame,'#93392e','spandrel');
 const upperPrefix=prefix+'gathering/';
 const heads=[];
 const lampY=Math.min(ceiling-.095,lawnUpperRow.y);
 for(const a of lawnUpperRow.x){
   part(l/2+a,(ceiling+lampY+.005)/2,terraceFrame+lawnUpperRow.depth,.32,ceiling-lampY-.005,.32,frame,'upper-housing');
   heads.push(at(l/2+a,lampY,terraceFrame+lawnUpperRow.depth));
 }
 // Cache by the stable row, never by an object allocated per mount.
 parent.add(recessedLights(T,night,heads,upperPrefix,wangRevision),
   litFloor(T,night,lawnUpperRow,span,terraceRear-terraceFrame,
     at(l/2,deck,(terraceRear+terraceFrame)/2),yaw,upperPrefix,wangRevision+'-upper'));
 // The oblique south photograph shows low seating and a table inside
 // the broad lights. Fit these behind the glass, outside the pub route.
 for(const k of [-1,1]){
   const s=l/2+2.38*k,d=1.31;
   part(s,deck+.15,d,1.52,.30,.66,'#5d4136','lounge-base','wood');
   for(const j of [-1,1])
     part(s+j*.376,deck+.375,d-.044,.74,.15,.57,k<0?'#93845b':'#b7984a','lounge-cushion','fabric');
   part(s,deck+.54,d+.272,1.52,.48,.116,'#726346','lounge-back','fabric');
   const table=s-k*1.22;
   part(table,deck+.036,d,.43,.072,.36,frame,'side-table-foot');
   part(table,deck+.257,d,.07,.37,.07,frame,'side-table-stem');
   part(table,deck+.474,d,.62,.064,.56,wood,'side-table-top','wood');
 }
 // Stepped stone nose at the floor edge. The lower rebate
 // meets the existing door head band and the slab begins at .32.
 part(l/2,3.705,.1475,span,.34,.345,'#b58472','spandrel','course');
 part(l/2,3.89,.176,span,.03,.288,'#754f41','spandrel-rebate');
 part(l/2,3.935,.088,span,.06,.464,'#be917d','window-ledge','course');
 if(!linked)part(l/2,(sill+soffit)/2,(southDepth+terraceRear)/2,span,soffit-sill,terraceLining,'#9b3d2c','lining');
 else for(const [a,w] of pubBack618)part(l/2+a,(sill+soffit)/2,(southDepth+terraceRear)/2,w,soffit-sill,terraceLining,'#9b3d2c','lining');
 const [counterX,counterZ,counterW,counterD]=wangFurniture[0];
 part(l/2+counterX,1.18,-counterZ,counterW,.11,counterD,wood,'counter','wood');
 part(l/2+counterX,(sill+1.125)/2,-counterZ,counterW-.3,1.125-sill,counterD-.27,'#693932','counter');
 // Recessed toe, wood panels and light metal rail within the counter stop.
 const faceD=-counterZ-(counterD-.27)/2;
 const panelW=(counterW-.3)/8;
 for(let i=0;i<8;i++)
   part(l/2+counterX+(i-3.5)*panelW,.841,faceD-.015,panelW-.009,.56,.03,
     i%2?'#944432':'#a34c36','bar-front','wood');
 part(l/2+counterX,sill+.19,faceD-.11,counterW-.36,.032,.032,stone,'foot-rail');
 for(const x of [-2.55,0,2.55])
   part(l/2+counterX+x,sill+.19,faceD-.062,.036,.032,.064,frame,'rail-bracket');
 // Architectural Record, July 2006 p.117. Retain the original
 // stations and aisle. The slender legs and footrest fit inside each stop.
 seatCylinder??=new T.CylinderGeometry(.5,.5,1,24);
 const cushions=new T.InstancedMesh(seatCylinder,wangSolid??=new T.MeshLambertMaterial(),wangSeats.length);
 const pose=new T.Object3D(),ids=[];
 for(const [i,[a,c]] of wangSeats.entries()){
   const s=l/2+a,d=-c,key='stool-'+(i+1);
   pose.position.set(...at(s,sill+stoolHeight-.043,d));
   pose.scale.set(stoolWidth,.086,stoolWidth);pose.updateMatrix();
   cushions.setMatrixAt(i,pose.matrix);cushions.setColorAt(i,new T.Color('#bc4930'));
   ids.push(prefix+key+'/seat');
   for(const side of [-1,1]){
     for(const end of [-1,1]){
       // Splay outwards toward the floor. Local depth runs toward -Z.
       parts.push({s:s+side*.135,y:sill+.276,d:d+end*.135,w:.024,h:.556,t:.024,
         c:frame,key:key+'/leg/'+side+'/'+end,roll:side*.083,pitch:end*.083});
     }
     part(s,sill+.19,d+side*.142,.288,.021,.021,frame,key+'/footrest/'+side);
     part(s+side*.142,sill+.19,d,.021,.021,.288,frame,key+'/brace/'+side);
   }
 }
 cushions.name=prefix+'stool-seats';cushions.castShadow=cushions.receiveShadow=true;
 Object.assign(cushions.userData,{componentIds:ids,sourceRevision:wangRevision,glass:false,lightSource:false});
 parent.add(cushions);
 // Bistro cafe table and molded chairs, Record p117. Fit the curved
 // top to the existing conservative clearance and keep the Sit line.
 const [tx,tz,tw,td]=wangFurniture[6];
 const rounds=[
   [1.156,tw,.048,td,'#b85840','top'],
   [1.116,tw-.025,.032,td-.025,'#773a32','edge'],
   [.785,.085,.63,.085,'#6e6460','stem'],
   [sill+.025,.55,.05,.5,'#574c49','base']
 ];
 const cafe=new T.InstancedMesh(seatCylinder,wangSolid,rounds.length);
 pose.rotation.y=yaw;
 for(const [i,[y,w,h,d,color]] of rounds.entries()){
   pose.position.set(...at(l/2+tx,y,-tz));pose.scale.set(w,h,d);pose.updateMatrix();
   cafe.setMatrixAt(i,pose.matrix);cafe.setColorAt(i,new T.Color(color));
 }
 cafe.name=prefix+'cafe';cafe.castShadow=cafe.receiveShadow=true;
 Object.assign(cafe.userData,{componentIds:rounds.map(row=>cafe.name+'/'+row[5]),
   sourceRevision:wangRevision,estimated:true,glass:false,lightSource:false});
 parent.add(cafe);
 for(const [a,c,w,d] of windowChairs){
   const s=l/2+a,k=a<tx?-1:1,tint=k<0?'#ba4231':'#77352d';
   part(s,sill+.425,-c,w,.07,d,tint,'window-seat','fabric');
   for(let j=0;j<4;j++)
     part(s+k*(w/2-.064+.012*j),sill+.505+.09*j,-c,.05,.09,d-.09+j*.024,
       tint,'shell-back-'+j,'fabric');
   for(const i of [-1,1])for(const j of [-1,1])
     parts.push({s:s+i*.161,y:sill+.195,d:-c+j*.161,w:.022,h:.394,t:.022,
       roll:i*.14,pitch:j*.14,c:'#665957',key:'window-leg'});
   for(const j of [-1,1])
     part(s,sill+.065,-c+j*.18,.362,.016,.016,'#726360','chair-brace');
 }
 const lamps=[];
 // Ceiling lining stops behind the transoms. The central and
 // rear light slots are separate from the fixed glass and frames.
 const liningFront=.425,liningEnd=southDepth;
 for(const [lo,hi,tint] of [[liningFront,1.87,'#b34b3b'],[1.87,2.63,'#903728'],
    [2.63,3.22,'#b13f2f'],[3.22,3.82,'#882e25'],[3.82,liningEnd,'#b44835']])
   part(l/2,soffit-.023,(lo+hi)/2,span,.046,hi-lo,tint,'pub-ceiling');
 for(const [i,offset] of terraceRow.x.entries()){
   const s=l/2+offset,depth=terraceRow.depths[i];
   part(s,soffit-.068,depth,.325,.044,.325,frame,'housing-'+i);
   lamps.push(at(s,terraceRow.y,depth));
 }
 for(const a of [-2.9,2.9]){
   const s=l/2+a;
   for(let j=0;j<7;j++)
     part(s,soffit-.05,1.19+j*.045,.44,.008,.023,'#613729','air-slot');
 }
 // Vertical slats and light shelves on the back bar. Mount above
 // standing head level without closing the taper to the main stairs.
 const backCenter=l/2+counterX;
 for(let j=0;j<12;j++)
   part(backCenter+(j-5.5)*.435,3.07,southDepth-.019,.428,.78,.038,
     j%3?'#ae4935':'#ab402d','bar-panel-'+j,'wood');
 for(const y of [2.716,3.092,3.426])
   part(backCenter,y,southDepth-.126,5.22,.05,.176,wood,'bar-shelf','wood');
 for(const j of [-5,-4,-1,1,2,5]){
   const s=backCenter+j*.423,h=j%2?.18:.224;
   part(s,2.741+h/2,southDepth-.123,.072,h,.07,j%2?'#794329':'#554438','display-body');
   part(s,2.741+h+.031,southDepth-.123,.036,.062,.04,frame,'display-neck');
 }

 // Stable slot IDs survive batching. The streamed group disposes instance
 // buffers on retirement; unit geometry and materials are shared.
 const solids=facadeBatches(T,parts,at,yaw,prefix,wangRevision);
 const lights=recessedLights(T,night,lamps,prefix,wangRevision);
 // Separate panes stop at both jambs. There is no pane across the sill.
 wangGlass??=new T.MeshPhongMaterial({color:0xadc8ca,specular:0x889f9e,
   shininess:44,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 const panes=[];
 function glaze(a,b,y0,y1,id,recess=.24){
   const pane=new T.Mesh(new T.PlaneGeometry(b-a,y1-y0),wangGlass);
   pane.position.set(...at(l/2+(a+b)/2,(y0+y1)/2,recess));
   pane.rotation.y=yaw;pane.name=prefix+id;
   Object.assign(pane.userData,{componentId:pane.name,sourceRevision:wangRevision,glass:true,glassKind:'clear',visibility:null,transmission:null,estimated:true,collision:'fixed',lightSource:false});
   panes.push(pane);
 }
 for(let i=1;i<eastBays.length;i++){
   const a=eastBays[i-1]+.042-l/2,end=eastBays[i]-.042-l/2;
   glaze(a,end,eastLow+.13,eastHigh-.705,'east-return-'+i,.17);
   glaze(a,end,eastHigh-.575,eastHigh-.13,'east-transom-'+i,.17);
 }
 glaze(split+.09-l/2,glassMid-.045-l/2,H+.24,H+2.29,'fold-light-west',.55);
 glaze(glassMid+.045-l/2,towerEnd-.09-l/2,H+.24,H+2.29,'fold-light-east',.55);
 const centerWest=(westA+westB)/2;
 for(const [a,b,key] of [[westA+.16,centerWest-.09,'outer'],[centerWest+.09,westB-.16,'inner']])
   glaze(a-l/2,b-l/2,westLo+.18,westHi-.18,'west-box-'+key,-.65);
 // Stop each pane at its own glazing bead, not under the shoe.
 for(const [a,b,id] of southLights){
   if(b-a>2){
     const split=(a+b)/2;
     glaze(a+.05,split-.032,bottom+.09,3.082,id);
     glaze(split+.032,b-.05,bottom+.09,3.082,id+'-return');
   }else glaze(a+.05,b-.05,bottom+.09,3.082,id);
 }
 glaze(entryX-halfDoor,entryX-.0425,lintel+.13,3.425,'transom');
 glaze(entryX+.0425,entryX+halfDoor,lintel+.13,3.425,'transom-east');
 upper.forEach(([a,b],i)=>glaze(a+.044,b-.044,4.117,splitY,i?'upper-pane-'+i:'upper-pane'));
 for(let i=1;i<highLights.length;i++){
   const a=highLights[i-1]+(i===1?.052:.026);
   const end=highLights[i]-(i===highLights.length-1?.052:.026);
   glaze(a,end,beamTop+.044,highEdge-.044,'clerestory-'+i,.326);
 }
 parent.add(...solids,lights,...panes,litFloor(T,night,terraceRow,span,southDepth,
   at(l/2,sill,southDepth/2),yaw,prefix,wangRevision));
 return true;
}

// Plaza elevation: Wellesley College Davis Museum, About and Visit.
// Recessed entrance left of the red welcome panel. Architectural depth,
// mullion positions and grade inferred. Upper study ends at level 2 landing.
import {davisStairGeometry,davisGallery} from './wellesleyPlans.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
// The modeled flight and one adjacent gallery bay share a single datum.
const {foot,going,count,rise,width,near,lowEnd,highEnd}=davisFlight;
const {head,back,middle:mapleZ,stepHeight}=davisStairGeometry;
const onDavisStair=(a,c)=>a>=highEnd&&a<=lowEnd&&c>=back&&c< -4.8&&
  (a>=foot||c<=near);
const stairRise=a=>Math.min(count,Math.max(0,Math.ceil((foot-a)/going-1e-8)))*stepHeight;
// Architecture Jan 1994, PDF 82 and 84. Retain the custom scissor
// flight. Only the new connecting hall needs a generated deck.
const {link,bay,landingX,galleryCase}=davisGallery;
const [caseX,caseZ,caseW,caseD]=galleryCase;
const inRect=(a,c,r)=>a>=r.x&&a<=r.x+r.w&&c>=r.z-1e-7&&c<=r.z+r.d+1e-7;
const onGallery=(a,c)=>inRect(a,c,link)||inRect(a,c,bay);
const galleryDecks=[];
const galleryRoute=buildCirculation(davisPlans,{
 covered:(_,item)=>item!==link,
 slab:(x,y,z,w,d)=>galleryDecks.push([x,y,z,w,d]),
 wall:()=>{}
});
const galleryTop=6.24,right=bay.x+bay.w,openingEnd=link.x+link.w;
// Three track heads and the receiving timber deck share bay-local metres.
const galleryRow={x:[-2.2,0,2.2],depth:bay.d/2+.34,y:galleryTop-.224,
 floor:rise,thickness:.16,color:'#aa8362'};
const galleryWalls=[
 [bay.x-.09,bay.z+bay.d/2,.18,bay.d,rise,galleryTop],
 [right+.09,bay.z+bay.d/2,.18,bay.d,rise,galleryTop],
 [bay.x+bay.w/2,bay.z-.09,bay.w+.36,.18,rise,galleryTop],
 ...[[bay.x-.18,link.x-.18],[openingEnd+.18,right+.18]].map(([a,b])=>
   [(a+b)/2,link.z+.09,b-a,.18,rise,galleryTop]),
 ...[link.x-.09,openingEnd+.09].map(x=>[x,link.z+link.d/2,.18,link.d,rise,galleryTop])
];
// Architecture Jan 1994 sheet 82, information point. College visitor
// access page shows red gallery stools. Positions are fitted to this bay.
const infoDesk=[-.65,-3.92,2.34,.74],deskHeight=.93;
const redSeats=[-.81,.81].map(dx=>[caseX+dx,link.z-.87,.46,.46]);
const seatTop=.45,entryTrack=-.36;
const gallerySolids=[...galleryWalls,[caseX,caseZ,caseW,caseD,rise,rise+1.93],
 ...redSeats.map(a=>[...a,rise,rise+seatTop])];
const publicObjects=[[...infoDesk,0,deskHeight],...gallerySolids.slice(galleryWalls.length)];
const galleryCeilings=[[bay.x+bay.w/2,bay.z+bay.d/2,bay.w,bay.d,galleryTop,galleryTop+.2],
 [landingX,link.z+link.d/2,link.w,link.d,galleryTop,galleryTop+.2]];
// The lower landing extends beyond the tread width to the lobby.
const stairRoofs=[
 [(highEnd+lowEnd)/2,mapleZ,lowEnd-highEnd,width,galleryTop,galleryTop+.2],
 [(foot+lowEnd)/2,(near-4.8)/2,lowEnd-foot,-4.8-near,galleryTop,galleryTop+.2]
];
const stairWalls=[
 // centre X, centre Z, width, depth, bottom and top above plaza floor
 [(-5.9+foot)/2,-4.89,5.9+foot,.18,0,6.24],
 [(lowEnd+5.9)/2,-4.89,5.9-lowEnd,.18,0,6.24],
 // Above the lobby ceiling, close the return facing the lower landing.
 [(foot+lowEnd)/2,-4.71,lowEnd-foot,.18,3.39,galleryTop],
 // Preserve the wall below the landing. Split only the upper opening.
 [(highEnd+lowEnd)/2,back-.09,lowEnd-highEnd+.36,.18,0,rise-.16],
 ...[[highEnd-.18,link.x-.18],[openingEnd+.18,lowEnd+.18]].map(([a,b])=>
   [(a+b)/2,back-.09,b-a,.18,rise-.16,galleryTop]),
 [highEnd-.09,(back+near)/2,.18,width,0,6.24],
 [lowEnd+.09,(back-4.8)/2,.18,-4.8-back,0,6.24]
];
const museumNames={'Front desk':'frontDesk','Display case':'displayCase','Gallery passage':'passage','Gallery':'gallery','Entrance':'entry','Davis Museum lobby':'lobby','Maple stair':'maple',
 'Maple stairs ↑ 2':'mapleUp','Maple stairs ↓ 1':'mapleDown',
 'Lower landing':'lower','Upper landing':'upper','Davis Plaza':'plazaExit'};
function localizeDavis(f){
 const label=p=>({...p,name:t('wellesley.'+museumNames[p.name],p.name),
   ...(p.flights?{flights:p.flights.map(run=>({...run,
     runs:run.runs.map(([x,z,X,Z,...rest])=>[x,z+mapFront,X,Z+mapFront,...rest])
   }))}:{})});
 return frontageView({...f,floorLabel:t(f.id==='1'?'wellesley.plazaLevel':'wellesley.galleryLevel',f.floorLabel),
   features:f.features.map(label),rooms:f.rooms.map(label)},f.id==='1'?lobbyPanes:[]);
}
const lobbyPlans=davisPlans.map(f=>{
 const lower=f.id==='1';
 return localizeDavis({...f,revision:6,furniture:[...f.furniture,...(lower?[infoDesk]:redSeats)],
   doors:f.doors.map((d,i)=>lower&&!i?[d[0],entryTrack,d[2],0]:d),
   features:lower?[{...f.features[0],id:'wellesley-davis-plaza',publicEntry:true,z:entryTrack},
     ...f.features.slice(1),{kind:'service',name:'Front desk',x:infoDesk[0],z:-2.42,to:[]}]:f.features});
});
// Author route review uses the same centreline as the rendered flight.
// Preserve the lobby flood around the jambs. Once on the flight, never
// steer back to the marker when the active floor changes halfway.
function davisStairGuide(site,goal,end,points){
 const symbol=goal.id==='wellesley-davis-maple';
 const id=symbol?goal.to?.[0]:goal.floor;
 if(id!=='1'&&id!=='2')return;
 const up=id==='2',z=mapleZ+mapFront;
 const onRun=site.x>=head&&site.x<=foot&&Math.abs(site.z-z)<=width/2;
 const landing=up?(highEnd+head)/2:(foot+lowEnd)/2;
 if(symbol&&site.id===id&&!onRun){
   // The selected flight has already delivered the player.
   points.splice(0,points.length,[site.x,site.z]);return;
 }
 if(!symbol&&site.id===id)return;
 if(onRun)points.splice(0,points.length,[site.x,site.z]);
 else if(!points.length||end?.id!=='wellesley-davis-maple')return;
 else points.push([up?foot-going/2:head+going/2,z]);
 points.push([landing,z]);
 return {up,id};
}
const lobbyObstacles=guideWalls(5.72,4.8,davisEntry,davisHalf,true).filter((_,i)=>i!==2)
 // The guide joins occupied cells diagonally. Keep its turns back from
 // the two jambs without narrowing the modeled stair or changing solids.
 .concat([...stairWalls,...gallerySolids,publicObjects[0]].map(([x,z,w,d,y,top],i)=>[x,y,z+mapFront,w+(i<2 ? .8 : 0),top-y,d]));
function registerDavis(h,art){
 const [ox,oz]=art.origin,ring=h.rim[0];
 const edge=ring.findIndex(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length];
   return Math.abs((x+u)/2-ox+154.65)<1.5&&Math.abs((z+v)/2-oz+69.45)<1.5&&
     Math.abs(Math.hypot(x-u,z-v)-12)<.4&&v>z;
 });
 if(edge<0)return;
 const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length],l=Math.hypot(x-u,z-v);
 const dx=(x-u)/l,dz=(z-v)/l,cx=(x+u)/2,cz=(z+v)/2,yaw=-Math.atan2(dz,dx);
 const at=(a,c)=>[cx+dx*a-dz*c,cz+dz*a+dx*c];
 const [X,Z]=at(davisEntry,0),door={x:X,z:Z,normal:yaw,primary:true,width:2*davisHalf};
 h.anchor=door;
 const local=(p,q)=>[(p-cx)*dx+(q-cz)*dz,(q-cz)*dx-(p-cx)*dz];
 const inside=(a,c)=>c<=1e-6&&c>=-4.8&&Math.abs(a)<=5.72;
 const gapLeft=davisEntry-davisHalf,gapRight=davisEntry+davisHalf;
 const [a1,b1]=at(gapLeft,0),[a2,b2]=at(gapRight,0);
 // The first four metres blend into the Dev terrain. Sample the same
 // diagonal as apron() so collision and paving share the threshold.
 const cols=[-6.72,-5.72,gapLeft,davisEntry,gapRight,-1.36,0,1.43,2.86,4.29,5.72,6.72];
 // Keep the full plaza walkable. Start the visitor on its inner joint,
 // facing the opening left of the red panel, away from the plaza tree.
 const plazaDepth=12,blend=4,reach=Math.hypot(plazaDepth,6.72)+1e-6;
 const canopy={width:3.44,depth:1.78,underside:3.01,top:3.33};
 const lintelBottom=2.99;
 // Only 30 cm behind the left jamb. Model a two-track right pocket
 // rather than driving a leaf into the side return. Motion is estimated.
 const mounted=new WeakMap();
 const leaves=[0,1].map(i=>{
   const d=entryTrack-i*.105;
   return {i,d,stop:[0,0,d+mapFront,davisHalf,lintelBottom-plazaRow.floor,.072]};
 });
 const obstacles=lobbyObstacles.concat(leaves.map(l=>l.stop));
 let floor,grades,doorGround,origin,slide=0,last=0;
 function place(l){
   const shut=gapLeft+(l.i+.5)*davisHalf;
   l.a=shut+(gapRight+.06+davisHalf/2-shut)*slide;
   l.stop[0]=l.a;
   if(l.node)l.node.position.set(l.a,0,l.d);
   if(l.hit){
     const [p,q]=at(l.a,l.d);
     l.hit.x=p+origin.x;l.hit.z=q+origin.z;
   }
 }
 function nearEntry(){
   const p=G.player?.pos;
   if(!origin||!p||Math.abs(p.y-origin.y-floor)>2.35)return false;
   const [a,c]=local(p.x-origin.x,p.z-origin.z);
   return a>gapLeft-.95&&a<gapRight+davisHalf+.9&&Math.abs(c-entryTrack)<3.45;
 }
 function tickEntry(){
   if(!origin)return;
   const now=performance.now(),dt=Math.max(0,Math.min(.1,(now-last)/1000));
   if(dt<.003)return;
   last=now;
   const next=Math.max(0,Math.min(1,slide+dt*(nearEntry()?4:-1.8)));
   if(slide!==next){slide=next;leaves.forEach(place)}
 }
 function leafAt(a,c){
   return leaves.some(l=>Math.abs(l.a-a)<davisHalf/2&&Math.abs(l.d-c)<.036);
 }
 Object.assign(art,{entryId:'wellesley-davis-plaza',door,approach:blend,pitch:-.1,tickEntry,
   splitContact(i,wall){
     if(i!==edge)return false;
     wall(u,v,a1,b1);wall(a2,b2,x,z);return true;
   },
   blockedAt(p,q){
     if(Math.abs(p-cx)>60||Math.abs(q-cz)>60||!contains(ring,p,q))return false;
     const [a,c]=local(p,q);
     if(leafAt(a,c)||publicObjects.some(([x,z,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-c)<d/2))return true;
     if(onGallery(a,c)||onDavisStair(a,c))return false;
     return !inside(a,c)||(c< -4.6&&(a<foot||a>lowEnd))||Math.abs(a)>5.6||(c>-.48&&Math.abs(a-davisEntry)>davisHalf-.1);
   },
   walkAt(p,q){
     if(floor==null||Math.abs(p-cx)>reach||Math.abs(q-cz)>reach)return;
     const [a,c]=local(p,q);
     if(onGallery(a,c))return floor+(galleryRoute.surface(a,c,rise)??rise);
     if(onDavisStair(a,c))return floor+stairRise(a);
     if(inside(a,c))return floor;
     if(c< -1e-6||c>plazaDepth+1e-6||Math.abs(a)>(c>blend?5.72:6.72))return;
     return apronHeight(grades,cols,a,Math.min(plazaDepth,Math.max(0,c)));
   },
   mapAt(p,q,feet){
     const [a,c]=local(p,q),gallery=onGallery(a,c),stair=onDavisStair(a,c);
     if(floor==null||c>entryTrack||(!inside(a,c)&&!stair&&!gallery))return;
     // campusFloor supplies feet relative to terrain at the plaza door.
     // Reject the space under the upper bay and above the lobby roof.
     const above=feet+doorGround-floor-(gallery?rise:stair?stairRise(a):0);
     if(above<-.55||above>2.65)return;
     const upper=gallery||(stair&&a<=davisHandoff);
     const level=lobbyPlans[upper?1:0];
     const room=gallery?(inRect(a,c,bay)?3:2):stair?(upper?(a<=head?0:1):(a>=foot?2:3)):(a< -2.74?0:1);
     return {name:'Davis Museum',plans:lobbyPlans,id:level.id,x:a,z:c+mapFront,planAngle:-yaw,
       circulation:galleryRoute,obstacles,stairGuide:davisStairGuide,room:level.rooms[room].name,localizePlan:localizeDavis,
       orientation:Date.now()<Date.UTC(2027,0,19,16)?
         t('wellesley.galleryNotice','Estimated gallery route · Winter closure until Jan 19, 2027'):
         upper?t('wellesley.galleryDraft','Estimated gallery route · Check visitor access'):
         t('wellesley.plazaSide','Estimated lobby · Plaza at bottom')};
   },
   interior(b,{ground,store,offset,solid,tri}){
     floor=b.base+plazaRow.floor;doorGround=ground(X,Z);
     door.y=floor;b.doors.push({...door});
     grades=Array.from({length:plazaDepth*2+1},(_,j)=>cols.map(a=>{
       const [p,q]=at(a,j/2);
       // Keep feet on the paving and fade its offset at both joins.
       const bias=.013*Math.min(1,j,plazaDepth*2-j);
       return entryGrade(ground,floor,p,q,a,j/2,5.72,blend)+bias;
     }));
     const pt=(a,c)=>{
       const [p,q]=at(a,c);
       return [p,apronHeight(grades,cols,a,c),q];
     };
     const colors=['#cbbdad','#c7b9aa','#c9bcad'];
     // Include the existing side blends to avoid floating paving edges.
     // Stop on the plaza at the draft arrival, before unregistered steps.
     // Estimated stone tones. Run the two central paving courses only to
     // the actual jambs. Reuse the grade mesh, with no raised threshold.
     const left=cols.indexOf(gapLeft),right=cols.indexOf(gapRight);
     apron(tri,pt,cols.slice(0,left+1),0,blend*2,colors);
     apron(tri,pt,cols.slice(left,right+1),0,blend*2,['#9d9080','#a99b89','#a29584']);
     apron(tri,pt,cols.slice(right),0,blend*2,colors);
     apron(tri,pt,cols.slice(1,-1),blend*2,plazaDepth*2,colors);
     if(!store||!offset)return;
     mounted.set(b,offset);origin=offset;
     if(nearEntry())slide=1;
     for(const l of leaves){
       l.hit=null;place(l);
       const [p,q]=at(l.a,l.d);
       l.hit=store.add(solid(offset.x+p,offset.z+q,davisHalf/2,.036,yaw,
         offset.y+floor,offset.y+floor+lintelBottom-plazaRow.floor,'smooth',
         {noGrip:true,sweepRadius:3.1}));
     }
     function solidAt(a,c,w,d,y,top,kind=y>0?'roof':'wall'){
       const [p,q]=at(a,c);
       store.add(solid(offset.x+p,offset.z+q,w/2,d/2,yaw,offset.y+floor+y,offset.y+floor+top,kind));
     }
     for(const k of [-1,1])solidAt(k*5.81,-2.4,.18,4.8,-.25,3.4);
     for(const row of [...stairWalls,...galleryWalls])solidAt(...row,'wall');
     for(const [a,c,w,d,lo,hi] of publicObjects){
       const [p,q]=at(a,c);
       store.add(solid(offset.x+p,offset.z+q,w/2,d/2,yaw,offset.y+floor+lo,offset.y+floor+hi,
         'smooth',{noGrip:true}));
     }
     for(const row of galleryCeilings)solidAt(...row);
     for(const roof of stairRoofs)solidAt(...roof);
     solidAt(0,-2.4,11.8,4.8,3.16,3.4);
     solidAt(davisEntry,-.09,2*davisHalf,.18,lintelBottom-plazaRow.floor,3.37-plazaRow.floor);
     solidAt(davisEntry,canopy.depth/2,canopy.width,canopy.depth,
       canopy.underside-plazaRow.floor,canopy.top-plazaRow.floor);
   },
   drawElevation(b,{i,base,top,parent,T,signs,night}){
     if(i!==edge)return false;
     const paint='#d4cec1',metal='#ccc9bf',dark='#574d46',H=top-base;
     const parts=[];
     function block(s,y,d,w,h,t,c,finish){
       const key=c===metal||c===dark?'metal':c==='#98251d'?'red-panel':'concrete';
       parts.push({s,y,d,w,h,t,c,key,finish});
     }
     // The floor slab starts at .02 and ends at the .21 m lobby datum.
     block(0,-4.49,-.16,l,9.02,.32,paint);
     block(0,(H+3.35)/2,-.16,l,H-3.35,.32,paint,'concrete');
     // Horizontal formwork joints above the entrance lettering,
     // with vertical breaks aligned to the three piers above.
     const marks=[-3.72,.66,5.04];
     for(let j=1;j<=7;j++){
       const y=4.52+j*(H-4.52)/8;
       block(0,y,.006,l,.017,.016,'#b1aba0');
     }
     for(const a of marks)block(a,(H+4.52)/2,.006,.018,H-4.52,.016,'#aaa497');
     // The lit lobby slab meets the inside faces of the returns.
     block(0,3.485,-2.4,11.8,.23,4.8,paint);
     // Maple enclosure and dark treads in the architect's stair view.
     // Use the height of each individual tread in either direction.
     const flightZ=mapleZ,datum=plazaRow.floor;
     const runPart=(s,y,d,w,h,t,c,key,finish)=>parts.push({s,y:y+datum,d,w,h,t,c,key,finish});
     for(const [s,d,w,t,lo,hi] of stairWalls){
       runPart(s,(lo+hi)/2,d,w,hi-lo,t,'#d6a463','maple-panel','wood');
     }
     for(const [x,z,w,d,lo,hi] of stairRoofs)
       runPart(x,(lo+hi)/2,z,w,hi-lo,d,'#ece2d2','stair-ceiling');
     runPart((foot+lowEnd)/2,-.08,(back-4.8)/2,lowEnd-foot,.16,-4.8-back,'#635f59','landing');
     runPart((highEnd+head)/2,rise-.08,flightZ,head-highEnd,.16,width,'#625953','landing');
     // A partial exhibit bay, not a reconstruction of an exhibition.
     // College Accessibility and Tours photos: pale plaster, dark base,
     // timber and clear-front cases. Section 84 shows ceiling tracks.
     const galleryParts=[],galleryPrefix='wellesley-davis-museum/gallery/',galleryRev='davis-gallery-v6';
     const piece=(s,y,d,w,h,t,c,key,finish='plaster')=>
       galleryParts.push({s,y:y+datum,d,w,h,t,c,key,finish});
     for(const [x,y,z,w,d] of galleryDecks)
       piece(x,y-.08,z,w,.16,d,'#625953','passage','wood');
     const midX=bay.x+bay.w/2,midZ=bay.z+bay.d/2;
     const [deckX,deckZ]=at(midX,midZ);
     for(const [x,z,w,d,y,top] of galleryWalls){
       piece(x,(y+top)/2,z,w,top-y,d,'#eee8dc','plaster');
       piece(x,y+.048,z,w>d?w:w+.018,.096,w>d?d+.018:d,'#5c5047','skirting','wood');
     }
     for(const [x,z,w,d,y,top] of galleryCeilings)
       piece(x,(y+top)/2,z,w,top-y,d,'#eee9de','ceiling');
     piece(caseX,rise+.35,caseZ,caseW,.7,caseD,'#c6b49b','plinth','wood');
     piece(caseX,rise+1.31,bay.z+.025,caseW,1.22,.05,'#d1c5ae','lining');
     for(const y of [.71,1.91])piece(caseX,rise+y,caseZ,caseW,.04,caseD,'#69584b','frame','wood');
     for(const x of [caseX-caseW/2+.018,caseX+caseW/2-.018])
       piece(x,rise+1.31,caseZ,.036,1.16,caseD,'#69584b','frame','wood');
     // Simple turned study forms, no specific collection attribution.
     for(const [offset,scale] of [[-.81,.8],[0,1.18],[.76,.93]]){
       let y=rise+.73;
       for(const [w,h] of [[.14,.05],[.22,.09],[.28,.16],[.18,.08],[.1,.09],[.15,.025]]){
         piece(caseX+offset,y+h*scale/2,caseZ,w*scale,h*scale,w*scale,'#9c6042','ceramic');
         y+=h*scale;
       }
     }
     const trackZ=bay.z+bay.d-galleryRow.depth;
     piece(midX,galleryTop-.035,trackZ,bay.w-.9,.07,.065,'#514c47','track');
     const spots=galleryRow.x.map(offset=>{
       const x=midX+offset;
       piece(x,galleryTop-.145,trackZ,.29,.15,.29,'#49433e','housing');
       const [p,q]=at(x,trackZ);
       return [p,base+datum+galleryRow.y,q];
     });
     const [ax,az,aw,ad]=infoDesk;
     runPart(ax,.065,az,aw-.19,.13,ad-.19,'#554237','desk-base','wood');
     runPart(ax,.49,az,aw-.09,.72,ad-.09,'#ae7543','desk-front','wood');
     runPart(ax,deskHeight-.04,az,aw,.08,ad,'#e4d9c6','desk-top','plaster');
     for(const k of [-1,1])runPart(ax+k*.79,deskHeight+.016,az+.08,.22,.032,.28,
       k<0?'#923930':'#34586a','guidebooks');
     for(const [a,c,w,d] of redSeats){
       piece(a,rise+seatTop-.037,c,w,.074,d,'#ba3835','stool','fabric');
       for(const i of [-1,1])for(const j of [-1,1])
         piece(a+i*.165,rise+(seatTop-.074)/2,c+j*.165,.038,seatTop-.074,.038,
           '#73382f','stool-leg','wood');
     }
     const step=stepHeight;
     for(let j=0;j<count;j++){
       const a=foot-(j+.5)*going,y=(j+1)*step;
       runPart(a,y-step/2,flightZ,going,step,width,j%2?'#5a5550':'#605b55','tread');
       runPart(a+going/2-.014,y+.002,flightZ,.028,.009,width,'#999087','nosing');
     }
     // Paired handrails follow the same nosing slope. Standoffs remain
     // on the wall side, keeping the middle of the flight clear.
     for(const side of [-1,1]){
       const d=flightZ+side*(width/2-.075);
       parts.push({s:(head+foot)/2,y:datum+rise/2+.91,d,w:Math.hypot(foot-head,rise),
         h:.043,t:.043,c:'#80776a',roll:-Math.atan2(rise,foot-head),key:'rail'});
       for(let k=1;k<=5;k++){
         const a=foot-(foot-head)*k/6;
         runPart(a,rise*k/6+.89,d+side*.04,.034,.04,.085,'#645b52','rail-support');
       }
     }
     for(const k of [-1,1]){
       block(k*5.81,1.695,-2.56,.18,3.35,4.48,paint);
       block(k*(l/2+5.72)/2,1.685,-.16,l/2-5.72,3.33,.32,paint);
     }
     // The plaza view shows the canopy outside the recessed entry.
     // Keep the underside out of the doorway and match its overhead solid.
     block(davisEntry,(canopy.top+canopy.underside)/2,canopy.depth/2,
       canopy.width,canopy.top-canopy.underside,canopy.depth,paint,'concrete');
     block(davisEntry,(3.37+lintelBottom)/2,-.09,2*davisHalf,3.37-lintelBottom,.18,dark);
     // Close just the strip from the left return to the frame. The
     // playable opening still runs from gapLeft to gapRight.
     const jambEdge=gapLeft-.11;
     parts.push({s:(-5.72+jambEdge)/2,y:1.78,d:-.16,w:jambEdge+5.72,h:3.14,
       t:.32,c:dark,key:'jamb-return'});
     // Visit photograph: a narrow fixed light separates the open
     // threshold from the red panel. Its angle and width are estimated.
     const start=davisFrames[0],end=davisFrames[davisFrames.length-1],sideWidth=sideEnd-sideStart;
     block((sideEnd+start)/2,1.78,-.1,start-sideEnd,3.15,.21,'#98251d');
     block(gapLeft-.055,1.79,-.14,.11,3.18,.21,metal);
     block(sideStart,1.79,-.02,.11,3.18,.21,metal);
     block(sideEnd,1.79,-.14,.078,3.18,.21,metal);
     block((sideStart+sideEnd)/2,.29,-.08,sideWidth,.16,.27,metal);
     block((sideStart+sideEnd)/2,3.18,-.08,sideWidth,.38,.27,metal);
     for(const centre of davisFrames)block(centre,1.79,-.08,.069,3.18,.15,metal);
     block((start+end)/2,.34,-.1,end-start,.26,.23,paint);
     wangGlass??=new T.MeshPhongMaterial({color:0xadc8ca,specular:0x889f9e,
       shininess:44,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
     // The seven fixed lights terminate at the inner faces of their
     // own frames. Keep the angled sidelight clear of the red panel.
     const glass=[],prefix='wellesley-davis-museum/plaza/',rev='davis-lobby-v14';
     function fixedPane(a,b,bottom,top,c0,c1,id){
       const pane=new T.Mesh(new T.PlaneGeometry(Math.hypot(b-a,c1-c0),top-bottom),wangGlass);
       const [p,q]=at((a+b)/2,(c0+c1)/2);
       pane.position.set(p,base+(top+bottom)/2,q);
       pane.rotation.y=yaw+Math.atan2(c0-c1,b-a);
       pane.name=prefix+id;
       Object.assign(pane.userData,{componentId:pane.name,sourceRevision:rev,glass:true,
         lightSource:false,glassKind:'clear',visibility:null,transmission:null,estimated:true,collision:'fixed'});
       glass.push(pane);
     }
     davisBays.forEach(([a,b],i)=>fixedPane(a,b,.47,3.35,-.105,-.105,i?'lobby-glass-'+(i+1):'lobby-glass'));
     const reveal=a=>-.02-.12*(a-sideStart)/sideWidth;
     fixedPane(...davisSide,.37,2.99,reveal(davisSide[0]),reveal(davisSide[1]),'sidelight');
     // Recessed points visible through the plaza glazing. Spacing estimated.
     const lamps=plazaRow.x.map(s=>{
       // Shallow metal trim below the concrete soffit and above the disk.
       parts.push({s,y:3.369,d:-plazaRow.depth,w:.315,h:.009,t:.315,c:metal,key:'housing'});
       const [x,z]=at(s,-plazaRow.depth);
       return [x,base+plazaRow.y,z];
     });
     const caseGlass=new T.Mesh(new T.PlaneGeometry(caseW-.072,1.16),wangGlass);
     const [gx,gz]=at(caseX,caseZ+caseD/2);
     caseGlass.position.set(gx,base+datum+rise+1.31,gz);
     caseGlass.rotation.y=yaw;
     caseGlass.name=galleryPrefix+'case-glass';
     Object.assign(caseGlass.userData,{componentId:caseGlass.name,sourceRevision:galleryRev,
       glass:true,glassKind:'clear',lightSource:false,visibility:null,transmission:null,estimated:true,collision:'fixed'});
     const [fx,fz]=at(0,-2.4);
     const point=(s,y,d)=>{const [p,q]=at(s,d);return [p,base+y,q]};
     parent.add(...facadeBatches(T,galleryParts,point,yaw,galleryPrefix,galleryRev),caseGlass,
       litFloor(T,night,galleryRow,bay.w,bay.d,[deckX,base+datum+rise,deckZ],yaw,galleryPrefix,galleryRev),
       recessedLights(T,night,spots,galleryPrefix,galleryRev));
     parent.add(...facadeBatches(T,parts,point,yaw,prefix,rev),...glass,recessedLights(T,night,lamps,prefix,rev),
       litFloor(T,night,plazaRow,11.44,4.8,[fx,base+plazaRow.floor,fz],yaw,prefix,rev));
     const offset=mounted.get(b);
     if(offset){
       const root=new T.Group();
       root.position.set(cx,base+datum,cz);root.rotation.y=yaw;parent.add(root);
       const covers=G.sys.rainCovers??=new Map();
       covers.set(root,[
         {x:0,z:-2.4,w:11.44,t:4.8,bottom:-.19,top:3.39},
         {x:(highEnd+lowEnd)/2,z:(back-4.8)/2,w:lowEnd-highEnd,t:-4.8-back,bottom:-.16,top:galleryTop+.2},
         {x:landingX,z:link.z+link.d/2,w:width,t:link.d,bottom:rise-.16,top:galleryTop+.2},
         {x:midX,z:midZ,w:bay.w,t:bay.d,bottom:rise-.16,top:galleryTop+.2}
       ]);
       const unit=new T.BoxGeometry(),frame=new T.MeshLambertMaterial({color:0x756e62});
       const paintLight=new T.MeshBasicMaterial({color:0xffe1b5});
       function box(parent,x,y,z,w,h,d,m,id){
         const mesh=new T.Mesh(unit,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
         Object.assign(mesh.userData,{componentId:prefix+id,glass:m===wangGlass,
           lightSource:m===paintLight,estimated:true,sourceRevision:rev});
         parent.add(mesh);
       }
       const h=lintelBottom-datum;
       for(const l of leaves){
         const node=l.node=new T.Group();root.add(node);place(l);
         box(node,0,h/2,0,davisHalf-.09,h-.16,.028,wangGlass,'door-'+l.i);
         for(const k of [-1,1]){
           box(node,k*(davisHalf-.045)/2,h/2,0,.045,h,.072,frame,'stile-'+l.i+'-'+k);
           box(node,0,h/2+k*(h-.08)/2,0,davisHalf-.09,.08,.072,frame,'rail-'+l.i+'-'+k);
         }
       }
       // High wall lights in the published maple stair view. Stay above
       // the high landing and outside the clear handrail envelope.
       for(const k of [-1,1]){
         const a=(head+foot)/2+k*1.48;
         box(root,a,galleryTop-.22,near-.025,.4,.36,.05,paintLight,'maple-light-'+k);
         const light=new T.PointLight(0xffdfb0,18,6,2);
         light.position.set(a,galleryTop-.4,near-.24);
         Object.assign(light.userData,{componentId:prefix+'maple-lamp-'+k,glass:false,lightSource:true});
         root.add(light);
       }
       for(const [a,c,w] of redSeats){
         const area={get inside(){
           const p=G.player?.pos;
           if(!p||Math.abs(p.y-offset.y-base-datum-rise)>.75)return false;
           const [x,z]=local(p.x-offset.x,p.z-offset.z);
           return inRect(x,z,bay)&&Math.abs(x-a)<.78&&z<=c+.05&&z>=c-1.45;
         }};
         const [x,z]=at(a,c);
         addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI)
           .scale(new T.Vector3(w/2.78,seatTop/.52,1)).setPosition(x,base+datum+rise,z),offset,area);
       }
       parent.addEventListener('removed',function retire(){
         parent.removeEventListener('removed',retire);covers.delete(root);
         for(const l of leaves)if(l.node?.parent===root)l.node=null;
         for(const child of root.children)if(child.isLight)child.dispose?.();
         unit.dispose();frame.dispose();paintLight.dispose();
       });
     }
     const [a,c]=at(1.85,0);
     signs.push({name:'DAVIS MUSEUM',theme:{tint:paint},engraved:true,letterHeight:.68,
       projection:.03,plaque:base+4.02,front:{nx:-dz,nz:dx,a,c,l:6.9}});
     return true;
   }
 });
}


// Q118968863 · Mary Cooper Jewett Arts Center, Wellesley College
// Draft bridge only. https://www.openstreetmap.org/way/43360021 v5 (2025-10-28)
// MassGIS 2008 outline and Overture agree on the link, neither supplies a sill.
// OpenFreeMap 20261220, z14/4946/6064 owns both complete 24.59 m edges.
// Overture 118a0cb0-604f-4592-8e04-fcd2277db9bd v2, USGS height 18 m
// covers the whole property. Not a bridge eave or floor elevation.
// 6063's buffered copy fails ownership. The far north wing is clipped.
// 1955–58 design, Spade, Paul Rudolph, plates 20–25 (plans, court,
// passage, section): https://architecture-history.org/books/Paul%20Rudolph%20BY%20Spade%2C%20Rupert.pdf#page=25
// https://www.paulrudolph.institute/195501-mary-jewett-arts-center
// https://jewettgallery.wordpress.com/about/ (plaza, passage, turn, front doors,
// teaching gallery straight ahead). https://www1.wellesley.edu/art/contact/node/42750
// Second floor entrance. The third floor Sculpture Court is a different space:
// https://www1.wellesley.edu/art/resources/sculpture-court/node/42363
// No verified public vertical link to that room. No invented route or marker.
// USGS MA_CentralEastern_1_2021 low returns in metres: Davis side ~43,
// court ~44.5, turn ~45.3, terrace ~48.1. Rebase to live plaza grade.
// The 1994 Davis site plan confirms the bridge and two returns. Threshold,
// stair counts, framing, operable leaf type, partitions and finishes estimated.
// Local +Z runs out toward the inner court. West plaza -> passage -> turn
// -> either side stair -> doors -> lobby -> gallery. Same path in reverse.
function registerJewett(h,art,data){
 const [ox,oz]=art.origin,ring=h.rim[0],id='wellesley-jewett-arts-center',rev='bridge-2';
 function edge(a,b){
   return ring.findIndex(([x,z],i)=>{
     const [u,v]=ring[(i+1)%ring.length];
     return Math.abs((x+u)/2-ox-a)<.65&&Math.abs((z+v)/2-oz-b)<.65&&
       Math.abs(Math.hypot(u-x,v-z)-24.59)<.35;
   });
 }
 const front=edge(-107.13,-44.47),back=edge(-125.24,-50.22);
 if(front<0||back<0)return;
 const [X,Z]=ring[front],[U,V]=ring[(front+1)%ring.length];
 const yaw=Math.atan2(V-Z,X-U),C=Math.cos(yaw),S=Math.sin(yaw);
 if(S<.9||C<.25||C>.37)return;
 const x=(X+U)/2+.65*C,z=(Z+V)/2-.65*S;
 const at=(a,d)=>[x+C*a+S*d,z-S*a+C*d];
 const local=(u,v)=>[C*(u-x)-S*(v-z),S*(u-x)+C*(v-z)];
 const gap=1.32,door={x,z,normal:yaw,primary:true,id:id+'-court',length:2*gap,width:2*gap,thresholdDepth:2.4};
 // Keep the sliding stiles clear of the fixed sill at d=-.21.
 const leaves=wangLeaves(x,z,yaw,gap,2.5,-.30,'court',id);
 const rooms=[{name:'Entrance lobby',kind:'hall',x:-5,z:-4,w:10,d:4},
   {name:'Jewett Art Gallery',kind:'gallery',x:-5,z:-18.8,w:10,d:14.8}];
 const benches=[-3.55,3.55].map(a=>[a,-10.7,.62,2.5]);
 const plans=[{id:'2',floorLabel:'Floor 2',building:id,revision:rev,partial:true,estimated:true,
   source:'https://jewettgallery.wordpress.com/about/',y:0,rooms,furniture:benches,doors:[[0,0,2*gap,0],[0,-4,3.6,0]],
   features:[{id:door.id,kind:'exit',name:'Court terrace',publicEntry:true,outdoors:true,x:0,z:0,to:[]}]}];
 const obstacles=[];
 const lamps=[[0,3.63,-2],[0,3.63,-6.8],[0,3.63,-14.6],[0,3.63,-17],[0,-.36,-14],[0,-.36,-3],[0,-.36,7]];
 const physical=new WeakMap(),cols=[-4.4,-3,-1.5,0,1.5,3,4.4];
 const steps=[],parts=[],contacts=[],panes=[];
 const pale='#c8bbab',stone='#a89d8d',brick='#985d49',metal='#534d47';
 const put=(s,y,d,w,h,t,c,key,finish)=>parts.push({s,y,d,w,h,t,c,key,finish});
 function block(a,d,w,t,lo,hi,c,key,finish){
   put(a,(lo+hi)/2,d,w,hi-lo,t,c,key,finish);
   contacts.push([a,d,w,t,lo,hi]);
 }
 // Store each tread once for drawing, vertical collision and walk height.
 function flight(a,w,start,end,base,top,n){
   for(let j=0;j<n;j++){
     const dz=(end-start)/n,d=start+(j+.5)*dz,y=base+(top-base)*(j+1)/n;
     steps.push({a,w,d,t:Math.abs(dz),y});
     block(a,d,w,Math.abs(dz),-6,y,j%2?stone:pale,'tread','concrete');
     put(a,y-.024,d-dz*.43,w,.046,.05,'#dfd4bd','nosing');
   }
 }
 flight(0,8.8,-9,-6,-5.1,-3.6,9);
 flight(0,8.8,12,13.6,-3.6,-2.8,5);
 for(const side of [-1,1])flight(side*5.8,2.8,16,10.5,-2.8,0,17);
 block(0,-14,8.8,10,-6,-5.1,stone,'west-walk','concrete');
 block(0,3,8.8,18,-6,-3.6,pale,'court-walk','concrete');
 block(0,14.8,8.8,2.4,-6,-2.8,stone,'court-step','concrete');
 // The old turn box left a vertical face at d=19 across the passage
 // and BOTH stair approaches. Keep the first 1.5 m flat for the turn.
 // Fit three adjoining strips to the court and its two flanking paths.
 const landing=16,flatEnd=17.5,courtEnd=22,edgeX=7.2,outerX=10.2;
 const courtCols=[-7.2,-6.5,-5.8,-5,-4.4,-3,-1.5,0,1.5,3,4.4,5,5.8,6.5,7.2];
 let court;
 function fitCourt(ground,level,tri){
   const strips=[];
   function strip(xs,start){
     const end=(courtEnd-start)*2;
     const rows=Array.from({length:end+1},(_,j)=>xs.map(a=>{
       const d=start+j/2;
       const side=Math.min(1,(outerX-Math.abs(a))/(outerX-edgeX));
       const run=Math.min(1,(courtEnd-d)/(courtEnd-flatEnd),(d-10.5)/(landing-10.5));
       const weight=side*run;
       const terrainY=ground(...at(a,d));
       return terrainY+(level-2.8-terrainY)*weight;
     }));
     const left=xs[0],right=xs[xs.length-1];
     // Use exactly the triangle diagonal drawn by apron(), also when
     // collision probes land just outside an edge on a rotated footprint.
     const sample=(a,d)=>apronHeight(rows,xs,Math.max(left,Math.min(right,a)),
       Math.max(0,Math.min(courtEnd-start,d-start)));
     apron(tri,(a,c)=>{
       const [p,q]=at(a,start+c);
       return [p,sample(a,start+c),q];
     },xs,0,end,['#c8bbab','#beb3a4','#c4b8aa']);
     strips.push({left,right,start,sample,low:Math.min(...rows.flat()),high:Math.max(...rows.flat())});
   }
   strip(courtCols,landing);
   strip([-10.2,-9.2,-8.2,-7.2],10.5);
   strip([7.2,8.2,9.2,10.2],10.5);
   return strips;
 }
 block(0,-4.25,14.4,29.5,-.32,0,pale,'bridge','concrete');
 block(0,-9.5,10.4,19,3.68,3.92,'#e8dfcc','ceiling','course');
 block(0,10.42,8.8,.16,0,1.04,brick,'court-guard','brick');
 put(0,1.075,10.42,8.9,.07,.21,metal,'coping');
 for(const k of [-1,1]){
   block(k*4.53,-4.25,.26,29.5,-6,-.32,brick,'passage-pier','brick');
   block(k*5.1,-9.5,.2,19,0,3.68,'#ede6d7','plaster');
   block(k*3.4,-4,3.2,.16,0,3.68,'#dfd7c7','gallery-return');
   block(k*7.26,5.25,.12,10.5,-6,1.04,brick,'terrace-parapet','brick');
   for(const a of [4.4,7.2]){
     // The bottom of the rail stops before the shared turning space.
     block(k*a,13.25,.09,5.5,-5.8,-2.8,stone,'cheek','concrete');
     for(let i=0;i<17;i++){
       const y=-2.8*i/17,d=10.5+(i+.5)*5.5/17;
       block(k*a,d,.095,5.5/17,-2.8,y+1.01,brick,'return-wall','brick');
       put(k*a,y+1.045,d,.13,.07,5.5/17,metal,'handrail');
     }
   }
   {
     const [a,d,w,t]=benches[k<0?0:1];
     contacts.push([a,d,w,t,0,.46]);
     for(const q of [-1,0,1])put(a+q*.21,.42,d,.20,.08,t,'#aa7142','seat','wood');
     for(const q of [-.91,.91])put(a,.19,d+q,.48,.38,.12,metal,'foot');
     // Original rotating exhibit study. Keep the wall displays out of
     // both the seating approaches and the glazed ends of the gallery.
     for(const z of [-6.8,-14.6]){
       const warm=(z< -10)===(k<0);
       block(k*4.96,z,.08,1.84,.94,2.32,metal,'picture-frame');
       put(k*4.914,1.63,z,.012,1.77,1.31,'#eee6d4','mat');
       put(k*4.902,1.63,z,.012,1.41,1.02,warm?'#b04e32':'#345467','print');
       for(let j=0;j<5;j++)put(k*4.892,1.63+.18*Math.sin(j+k),z+(j-2)*.26,
         .008,.43+.04*j,.19,j%2?'#e5b356':'#efe2cb','print-detail');
     }
   }
 }
 // Piers below the terrace terminate on both edges of the lower walk.
 // Fixed glazing occupies only the openings between sill and lintel.
 for(const d of [-18.9,-.1]){
   const inner=d< -1?0:gap;
   for(const k of [-1,1]){
     const w=5-inner,a=k*(5+inner)/2;
     contacts.push([a,d,w,.18,0,3.68]);
     put(a,.26,d,w,.52,.22,brick,'sill','brick');
     put(a,3.39,d,w,.58,.24,pale,'head','concrete');
     for(let j=0;j<=4;j++)put(k*(inner+j*w/4),1.81,d,.068,2.58,.18,metal,'mullion');
     for(let j=0;j<4;j++)panes.push([k*(inner+(j+.5)*w/4),1.81,d,w/4-.068,2.58]);
     put(a,2.51,d+.045,w,.075,.11,metal,'rail');
   }
 }
 block(0,-.17,2*gap,.36,2.5,3.68,metal,'lintel');
 for(const [a,d,w,t,lo,hi] of contacts){
   if(hi>.13&&lo<1.85&&d<=0)obstacles.push([a,lo,d,w,hi-lo,t]);
 }
 let floor,offset,terrain,grades;
 const inside=(a,d)=>Math.abs(a)<5&&d<=0&&d>=-18.8;
 const overhead=()=>offset&&G.player?.pos&&G.player.pos.y-offset.y>=floor-1.05;
 const onDeck=(a,d)=>d<=10.5&&d>=-19&&Math.abs(a)<=7.2&&(Math.abs(a)>4.4||overhead());
 function height(a,d){
   if(d< -27||d>courtEnd||Math.abs(a)>outerX)return;
   if(d>=landing||Math.abs(a)>edgeX){
     const strip=court[a< -edgeX?1:a>edgeX?2:0];
     if(d>=strip.start)return strip.sample(a,d)-floor;
     return;
   }
   if(onDeck(a,d))return 0;
   for(const s of steps)if(Math.abs(a-s.a)<=s.w/2&&Math.abs(d-s.d)<=s.t/2+1e-6)return s.y;
   if(Math.abs(a)>4.4)return;
   if(d< -19)return apronHeight(grades,cols,a,d+27)-floor;
   return d< -9?-5.1:d<12?-3.6:-2.8;
 }
 const paved=(p,q,pad=0)=>{
   if(Math.abs(p-x)>32+pad||Math.abs(q-z)>32+pad)return false;
   const [a,d]=local(p,q);
   return d>=-27-pad&&d<=courtEnd+pad&&
     Math.abs(a)<=(d>=10.5-pad?outerX:d< -19-pad?4.4:7.4)+pad;
 };
 if(data.mask){
   const old=data.mask.paving;
   data.mask.paving=(p,q)=>paved(p,q)||old?.(p,q);
 }
 if(data.treeFits){
   const prior=data.treeFits;
   data.treeFits=(p,q,r)=>!paved(p,q,r)&&prior(p,q,r);
 }
 h.anchor=door;
 Object.assign(art,{id,entryId:door.id,door,paved,approach:4,pitch:-.07,tickEntry:leaves.tick,
   components:[{id:'court-glass',glass:true,lightSource:false},...lamps.map((position,i)=>({
     id:'fixture-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,
       floorId:position[1]>0?'2':null,color:'#ffdfb0',control:'always',groupId:id}}))],
   splitContact(i){return i===front||i===back},
   blockedAt(p,q){
     if(Math.abs(p-x)>100||Math.abs(q-z)>100)return false;
     const [a,d]=local(p,q);
     if(d>=-19.05&&d<=.05){
       if(!overhead()&&Math.abs(a)<4.4)return false;
       if(d>0&&Math.abs(a)<7.2)return false;
       if(inside(a,d))return leaves.blocked(p,q)||(d>-.26&&Math.abs(a)>=gap)||
         (Math.abs(d+4)<.1&&Math.abs(a)>1.8)||obstacles.some(([u,,v,w,,t])=>Math.abs(a-u)<=w/2&&Math.abs(d-v)<=t/2);
     }
     return contains(ring,p,q);
   },
   walkAt(p,q){
     if(floor==null||!paved(p,q))return;
     const [a,d]=local(p,q);
     if(d<0&&onDeck(a,d)&&!inside(a,d))return;
     const y=height(a,d);
     if(y!=null)return floor+y;
   },
   mapAt(p,q,y){
     if(floor==null||!Number.isFinite(y)||Math.abs(y+terrain(x,z)-floor)>2.2)return;
     const [a,d]=local(p,q);
     if(!inside(a,d)||d>-.16)return;
     return {plans,id:'2',x:a,z:d,planAngle:-yaw,name:h.name,room:rooms[d< -4?1:0].name,obstacles,outline:true};
   },
   interior(b,{store,offset:origin,ground,solid,tri}){
     const level=ground(...at(0,-23))+5.16;
     const rows=Array.from({length:17},(_,j)=>cols.map(a=>{
       const base=ground(...at(a,-27+j/2));
       return base+(level-5.1-base)*(j/16)+.014*Math.sin(j*Math.PI/16);
     }));
     const point=(a,c)=>{
       const [p,q]=at(a,c-27);
       return [p,apronHeight(rows,cols,a,c),q];
     };
     apron(tri,point,cols,0,16,['#a99f8e','#b1a896','#b4a892']);
     const strips=fitCourt(ground,level,tri);
     b.doors.push({...door,y:level});
     if(!store||!origin)return;
     floor=level;offset=origin;grades=rows;terrain=ground;door.y=level;
     court=strips;
     // One non-grippable sampled solid per strip. No full-height box at
     // the outer join or a row of tiny step walls along the slope.
     for(const {left,right,start,sample,low,high} of strips){
       const [p,q]=at((left+right)/2,(start+courtEnd)/2);
       store.add(solid(origin.x+p,origin.z+q,(right-left)/2,(courtEnd-start)/2,yaw,
         origin.y+low-.22,origin.y+high,'smooth',{noGrip:true,
           sampleTop(px,pz){
             const u=px-origin.x-x,v=pz-origin.z-z;
             return origin.y+sample(u*C-v*S,u*S+v*C);
           }}));
     }
     physical.set(b,origin);
     leaves.mount(origin,level,store,solid);
     const barrier=(a,d,w,t,lo,hi)=>{
       const [p,q]=at(a,d);
       store.add(solid(origin.x+p,origin.z+q,w/2,t/2,yaw,origin.y+level+lo,origin.y+level+hi,
         'smooth',{noGrip:true}));
     };
     for(const row of contacts)barrier(...row);
     for(const [i,d] of [[front,-.1],[back,-18.9]]){
       for(const k of [i,(i+1)%ring.length]){
         const a=local(...ring[k])[0],end=Math.sign(a)*5;
         barrier((a+end)/2,d,Math.abs(a-end),.22,-10,b.base+b.height-level);
       }
     }
   },
   drawElevation(b,{i,base,top,T,parent,night,signs}){
     if(i===back)return true;
     if(i!==front)return false;
     const origin=physical.get(b),y=floor??base+5.1;
     const point=(a,h,d)=>{const [p,q]=at(a,d);return [p,y+h,q]};
     const shell=parts.slice(),prefix=id+'/',cap=top-y;
     // Two levels occupy the same plan coordinates. Keep the public passage
     // below the cap, with no generic footing behind the lower aperture.
     for(const [e,d] of [[front,-.1],[back,-18.9]]){
       for(const k of [e,(e+1)%ring.length]){
         const a=local(...ring[k])[0],end=Math.sign(a)*5;
         shell.push({s:(a+end)/2,y:(cap-10)/2,d,w:Math.abs(a-end),h:cap+10,t:.22,
           c:brick,key:'wing',finish:'brick'});
       }
       if(cap>3.68)shell.push({s:0,y:(cap+3.68)/2,d,w:10,h:cap-3.68,t:.22,
         c:pale,key:'fascia',finish:'course'});
     }
     // Slim enamel screen in front of the gallery glass, open at eye level.
     for(let j=-18;j<=18;j++)shell.push({s:j*.26,y:2.87,d:-19.14,w:.036,h:1.32,
       t:.18,c:'#d6cabc',key:'screen'});
     parent.add(...facadeBatches(T,shell,point,yaw,prefix,rev));
     const root=new T.Group();
     root.position.set(x,y,z);root.rotation.y=yaw;parent.add(root);
     const unit=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({
       color:0xc1dcde,opacity:.22,transparent:true,depthWrite:false,shininess:40});
     const glazing=new T.InstancedMesh(unit,glass,panes.length);
     panes.forEach(([a,h,d,w,r],n)=>glazing.setMatrixAt(n,new T.Matrix4().makeScale(w,r,.032).setPosition(a,h,d)));
     Object.assign(glazing.userData,{componentIds:panes.map((_,n)=>prefix+'glass-'+n),
       sourceRevision:rev,estimated:true,glass:true,lightSource:false});
     root.add(glazing);
     parent.add(recessedLights(T,night,lamps.map(p=>point(...p)),prefix,rev));
     const [a,c]=at(0,.03);
     signs.push({name:'JEWETT ARTS CENTER',theme:{tint:pale},engraved:true,letterHeight:.29,
       projection:.02,plaque:y+2.99,front:{nx:S,nz:C,a,c,l:3.8}});
     if(origin){
       const releaseSlab=bindVisitSlab(terrain,parent,[x,z,C,S],[[-4.4,4.4,-10.5,19],[-outerX,outerX,-courtEnd,-10.5]]);
       if(releaseSlab)parent.addEventListener('removed',function retire(){
         parent.removeEventListener('removed',retire);releaseSlab();
       });
       leaves.draw(T,parent,y,rooms,3.68);
       const covers=G.sys.rainCovers??=new Map();
       covers.set(root,[{x:0,z:-4.25,w:8.8,t:29.5,bottom:-5.3,top:-.32}]);
       for(const n of [0,1,2,5]){
         const [a,h,d]=lamps[n],light=new T.PointLight(0xffdfb0,n===0?9:15,n===0?4.5:7,2);
         light.position.set(a,h-.16,d);
         Object.assign(light.userData,{componentId:prefix+'fixture-'+n,glass:false,lightSource:true,estimated:true});
         root.add(light);
       }
       const area={get inside(){
         const p=G.player?.pos;
         return !!p&&Math.abs(p.y-origin.y-y)<1.1&&inside(...local(p.x-origin.x,p.z-origin.z));
       }};
       for(const [a,d,,t] of benches)addBench(parent,new T.Matrix4().makeRotationY(yaw-Math.sign(a)*Math.PI/2)
         .scale(new T.Vector3(t/2.78,.46/.52,1)).setPosition(...point(a,0,d)),origin,area);
     }
     parent.addEventListener('removed',function release(){
       parent.removeEventListener('removed',release);
       G.sys.rainCovers?.delete(root);glass.dispose();unit.dispose();
       for(const child of root.children)if(child.isLight)child.dispose?.();
     });
     return true;
   }
 });
}
