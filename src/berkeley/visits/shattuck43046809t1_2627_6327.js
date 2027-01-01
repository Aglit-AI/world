// OSM ways, OpenFreeMap 20261227. Esri World Imagery and Tony Tran's
// April 2025 panorama at 37.865329,-122.267595 looking west.
// Heights, rear finishes, roof vents, door depths and tree species inferred.
// Existing paved walks, median and rear parking remain in the street layer.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {miniature} from '../miniatures.js';
import {sheet} from '../glazing.js';

// Clockwise from north end of the Shattuck wall. Frontage runs south.
const sites=[
 [43046809,7.5,[[1861,2168],[1864,2201],[1821,2208],[1816,2176]],.53,1.85],
 [43046807,7.5,[[1864,2201],[1866,2233],[1791,2245],[1786,2214]],.14,1.85],
 [1082602948,5.45,[[1866,2233],[1867,2239],[1792,2253],[1791,2245]],.29,1.12],
 [43046805,7.35,[[1867,2239],[1869,2266],[1796,2279],[1792,2253]],.46,2.15],
 [43046804,5.75,[[1869,2266],[1871,2292],[1811,2302],[1807,2277]],.21,1.7]
];
function edge(r,i){
 const [x,z]=r[i],[u,v]=r[(i+1)%4],L=Math.hypot(u-x,v-z);
 return {x,z,L,dx:(u-x)/L,dz:(v-z)/L};
}
function model(n,r){
 const [way,height,,ratio,width]=sites[n],walls=r.map((_,i)=>edge(r,i));
 const {L}=walls[0],center=ratio*L,A=center-width/2,B=center+width/2;
 const auto=n<2,opt=n===2,arch=n===3;
 const paint=['#eeeef0','#eeedef','#ddd9ca','#575351','#c4b79e'][n];
 const trim=auto?'#c2c8c9':arch?'#701c22':'#30312e';
 const opening=auto?3.52:opt?2.93:arch?3.12:3.85;
 function blockedAt(x,z){
  return walls.some(({x:u,z:v,L,dx,dz},i)=>{
   const a=(x-u)*dx+(z-v)*dz,d=(x-u)*dz-(z-v)*dx;
   if(a<-.1||a>L+.1)return false;
   if(i)return Math.abs(d+.09)<.2;
   if(d<-.95||d>.1)return false;
   if(Math.min(Math.abs(a-A),Math.abs(a-B))<.09)return true;
   return d>-.32&&(a<A||a>B);
  });
 }
 function draw(b,kit){
  const {quad,ground,parent}=kit,{base,eave}=b;
  const glass=miniature(),panes=[];
  const roof=eave-.32;
  quad(...[3,2,1,0].map(i=>[r[i][0],roof,r[i][1]]),n===1?'#b3aea3':'#dedacf');
  walls.forEach(({x,z,L,dx,dz},i)=>{
   const {band,p}=surface(x,z,dx,dz,kit);
   const rect=(a,c,y,h,color,d=-.1,t=.2)=>{
    if(c>a&&h>y)band((a+c)/2,(y+h)/2,d,c-a,h-y,t,color);
   };
   const foot=Math.min(base,ground(x,z),ground(x+dx*L,z+dz*L))-1;
   rect(0,L,roof-.06,eave,paint);
   rect(0,L,eave,eave+.07,'#c9c6bc',-.09,.29);
   if(i){rect(0,L,foot,roof,auto?'#dedddb':'#aaa091');return}
   const road=a=>ground(x+a*dx,z+a*dz),y=road(center),head=y+opening;
   rect(0,L,head,roof,paint);
   function display(a,c){
    const pier=auto?.47:opt?.12:arch?.58:.34;
    if(c-a<2*pier+.42){rect(a,c,foot,head,paint);return}
    rect(a,a+pier,foot,head,paint);rect(c-pier,c,foot,head,paint);
    a+=pier;c-=pier;
    const low=Math.max(road(a),road(c))+(auto?.22:arch?.48:.33);
    rect(a,c,foot,low,paint);
    rect(a,c,low,low+.09,trim,0,.32);
    const count=Math.ceil((c-a)/(arch?1:1.92));
    for(let k=0;k<=count;k++)band(a+k*(c-a)/count,(low+head)/2,-.09,.078,head-low,.2,trim);
    if(!auto)rect(a,c,head-.65,head-.56,trim);
    panes.push({first:panes.length*6,count:6,glass:true,kind:'clear',estimated:true});
    glass.surface(1,1,(s,t)=>[...p(a+s*(c-a),low+t*(head-low),-.13),arch?0x643e3b:0x77929f],false);
   }
   display(0,A);display(B,L);
   for(const a of [A,B])rect(a-.065,a+.065,foot,head,trim,-.45,.94);
   rect(A,B,head-.09,head,trim,-.45,.95);
   if(arch){
    const radius=width/2;
    for(let k=0;k<24;k++){
     const at=j=>A+j*width/24;
     const arc=a=>head-radius+Math.sqrt(Math.max(0,radius**2-(a-center)**2));
     const u=at(k),v=at(k+1);
     quad(p(u,arc(u),0),p(v,arc(v),0),p(v,head,0),p(u,head,0),paint);
     quad(p(u,arc(u),0),p(u,arc(u),-.87),p(v,arc(v),-.87),p(v,arc(v),0),'#433d39');
    }
    rect(0,L,eave-.34,eave-.15,'#ddceb0',.12,.5);
    for(let a=.14;a<L;a+=.34)band(a,eave-.44,.14,.17,.2,.22,'#c6bda4');
    rect(B+.54,L-.54,head,head+.27,'#68262a',.06,.22);
   }else{
    rect(A,B,y+2.45,head-.08,'#35444a',-.83,.1);
    rect(A,B,y+2.43,y+2.51,trim,-.83,.15);
   }
   // Only the three legible inscriptions in the west-facing panorama.
   function lettering(name,a,l,plaque,letterHeight,projection,tint,ink){
    const [u,,v]=p(a,0,0);
    kit.signs.push({name,engraved:true,front:{a:u,c:v,nx:dz,nz:-dx,l},
     theme:{tint},plaque,letterHeight,projection,paint(ctx){
      ctx.fillStyle=ink;
      ctx.font='bold 49px sans-serif';
      ctx.fillText(name,256,33,488);
     }});
   }
   if(n===0){
    lettering('TOYOTA',1.8,3.48,head+1.08,.92,.25,'#f6f6f6','#a81131');
    lettering('BERKELEY',L*.59,4.64,head+.98,.76,.04,paint,'#302e30');
   }
   if(opt)lettering('OPTOMETRY',L/2,L-.1,head+.17,.49,1.025,'#708592','#ffe7ae');
   if(auto){
    rect(.39,L-.39,head,head+.34,'#a81131',.15,.42);
    for(let a=1.8;a<L;a+=1.8)rect(a,a+.026,head+.34,roof,'#cacbce',.012,.024);
    rect(0,L,head+1.75,head+1.78,'#c8c9ca',.015,.035);
    if(!n)rect(0,3.6,head,eave+.65,'#f6f6f6',.09,.28);
   }else if(opt){
    rect(0,L,head-.14,head+.49,'#708592',.46,1.1);
    for(let a=.12;a<L-.08;a+=.18)rect(a,a+.095,head+.51,eave-.35,'#96968f',.06,.13);
   }else if(!arch)rect(0,L,head,head+.32,'#37352e',.14,.53);
   if(n===1||arch)for(let j=0;j<2;j++){
    band(L*(.28+j*.42),roof+.17,arch?-8:-17,2.1,.34,2.35,'#97958d');
    band(L*(.28+j*.42),roof+.36,arch?-8:-17,1.77,.05,2,'#777971');
   }
  });
  if(parent&&panes.length)sheet(glass,parent,panes);
  if(parent&&(n===1||n===4))tree(parent,ground,r,n);
 }
 return {id:'shattuck-'+way,height,draw,blockedAt};
}
// The street layer filtered the two photographed trees. Batch the forks
// and small leaf sprays with their frontage, clear of the entrance axes.
function tree(parent,ground,r,n){
 const {x,z,L,dx,dz}=edge(r,0),a=L*(n===1?.69:.55);
 const u=x+a*dx+3.75*dz,v=z+a*dz-3.75*dx;
 const m=miniature(),scale=n===1?1:.68,y=ground(u,v);
 const point=(q,h,d)=>[u+scale*(q*dx+d*dz),y+h*scale,v+scale*(q*dz-d*dx)];
 const bark=0x766353,stem=point(.08,3.55,0);
 const limb=(a,b,w)=>m.rod(bark,a,b,w*scale,true);
 limb(point(0,-.22,0),point(0,.6,0),.4);
 limb(point(0,.5,0),stem,.27);
 const palette=n===1?[0x62753b,0x869740,0xabb654,0x526b36]:[0x284932,0x3c6039,0x557b42,0x466a33];
 for(let k=0;k<5;k++){
  const angle=k*2.4,cs=Math.cos(angle),sn=Math.sin(angle);
  const fork=point(cs,5.8+.36*k,sn*.87);
  limb(stem,fork,.15);
  for(let j=0;j<7;j++){
   const t=angle+j*2.4,h=7.2+.49*k+.39*j;
   const ax=cs*1.86+Math.cos(t)*1.29,az=sn*1.58+Math.sin(t)*1.24;
   const tip=point(ax,h,az);
   limb(fork,tip,.067);
   for(let i=0;i<15;i++){
    const b=i*2.4+t,rad=.99*Math.sqrt(i/15);
    const p=point(ax+rad*Math.cos(b),h+.54*Math.sin(i*4.1),az+rad*Math.sin(b));
    if(i%4===0)limb(tip,p,.023);
    m.bead(palette[(i+j+k)%4],...p,.61*scale,.33*scale,.48*scale,b);
   }
  }
 }
 m.mesh(parent);
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach((site,n)=>{
  const points=site[2].map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]);
  const hits=new Map();
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.73));
   if(r.every(Boolean)&&new Set(r).size===4)hits.set(h,{cell,r});
  }
  if(hits.size!==1)return;
  const [[h,{cell,r}]]=hits;
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.mappedEntry||h.doors?.length||h.outlets?.length||h.anchor||h.reconstruction||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return;
  replaceDefault(cell,h,model(n,r));
 });
}
