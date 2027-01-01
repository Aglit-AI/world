// Dwight Way, OSM way nodes and Google Maps aerial / address previews.
// Heights, side and rear openings, porch depth and yard grades inferred.
import {installed,replaceDefault} from '../outline.js';
import {treeForm} from '../treeForms.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915174,[[2820,2451],[2842,2448],[2847,2485],[2824,2488]]],
 [819915154,[[2846,2448],[2865,2445],[2871,2485],[2851,2487]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,pins] of sites){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.85));
   if(ring.every(Boolean))hits.push({cell,h,ring});
  }
  if(hits.length!==1)continue;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   ['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight',
    'colonnade','mappedCanopy','mappedPost','entryId','hidden','lift','tiered','mappedEntry',
    'booked','residence','reconstruction','anchor'].some(k=>h[k]))continue;
  install(cell,h,ring,id);
 }
}
function install(cell,h,ring,id){
 const hip=id===819915174, height=hip?7.25:7.05;
 const walls=ring.map(([x,z],k)=>{
  const [a,b]=ring[(k+1)%4],l=Math.hypot(a-x,b-z);
  return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
 });
 const width=walls[0].l,door=width*(hip?.85:.34),bay=width*(hip?.31:.70);
 // Evergreen habit inferred from the dense street canopy. Keep the path clear.
 const treeU=width*.78,treeD=4.35;
 function blockedAt(x,z){
  return walls.some((w,k)=>{
   const u=(x-w.x)*w.dx+(z-w.z)*w.dz,d=(x-w.x)*w.dz-(z-w.z)*w.dx;
   if(!k&&hip&&Math.abs(u+.22)<.1&&d> -2.8&&d<.1)return true;
   if(u<-.1||u>w.l+.1)return false;
   if(k)return Math.abs(d)<.15;
   if(!hip&&Math.hypot(u-treeU,d-treeD)<.25)return true;
   const a=Math.abs(u-door);
   return Math.abs(d)<.15&&a>.68||d>0&&d<.76&&Math.abs(u-bay)<1.62||
    d>0&&d<2.55&&Math.abs(a-.94)<.1;
  });
 }
 function draw(b,kit){
  const {ground,tri,quad}=kit,base=b.base,top=b.eave??base+height;
  const siding=hip?'#d8c9a8':'#d1cfc0',trim=hip?'#eee1c5':'#ece6d5',wood=hip?'#985441':'#81513e';
  const roof=ring.map(([x,z])=>[x,top,z]);
  const ridge=(k,s)=>{
   const [x,,z]=roof[k],[a,,c]=roof[k+1],w=walls[1];
   return [(x+a)/2+s*w.dx,top+(hip?2.75:2.05),(z+c)/2+s*w.dz];
  };
  const n=ridge(0,hip?4:0),s=ridge(2,hip?-4:0);
  tri(roof[0],n,roof[1],hip?'#785553':siding);
  tri(roof[2],s,roof[3],hip?'#674844':siding);
  quad(roof[0],roof[3],s,n,'#694c49');
  quad(roof[1],n,s,roof[2],'#865e55');
  walls.forEach(({x,z,l,dx,dz},k)=>{
   const {band,p}=surface(x,z,dx,dz,kit);
   const grade=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
   const panel=(a,c,y,t)=>{
    band((a+c)/2,(y+t)/2,-.1,c-a,t-y,.2,siding);
    for(let v=base+.22;v<t;v+=.215)if(v>y)
     band((a+c)/2,v,.006,c-a,.016,.018,hip?'#bcad92':'#b9b7ab');
   };
   if(k)panel(0,l,base-1,top);
   else{
    panel(0,door-.68,base-1,top);
    panel(door+.68,l,base-1,top);
    panel(door-.68,door+.68,base+3.35,top);
   }
   band(l/2,top-.08,0,l+.55,.18,.58,'#5b4440');
   band(.07,(base+top)/2,.03,.14,top-base,.1,trim);
   function sash(u,y,w,d=.04){
    band(u,y,d,w+.19,1.88,.11,trim);
    band(u,y,d+.07,w,1.65,.06,'#465253');
    band(u,y+.38,d+.11,w-.08,.73,.025,'#738082');
    band(u,y,d+.14,w,.065,.05,trim);
    if(!k){
     // Divided upper lights and dark lower guards on the cream frontage.
     for(const m of [-1,1])band(u+m*w/6,y+.41,d+.15,.034,.77,.035,trim);
     band(u,y+.44,d+.15,w,.035,.04,trim);
     if(hip&&y<base+3){
      for(let m=-3;m<=3;m++)band(u+m*w/8,y-.3,d+.2,.024,1.17,.034,'#47433d');
      band(u,y+.23,d+.2,w+.08,.045,.045,'#494439');
     }
    }
    band(u,y-.92,d+.08,w+.28,.095,.26,trim);
   }
   if(k){
    for(let t=1;t<=(k===2?3:5);t++)for(const y of [2.2,5.38])
     sash(l*t/(k===2?4:6),base+y,1);
    return;
   }
   for(const f of hip?[.31,.61]:[.24,.68])sash(l*f,base+5.38,1.26);
   if(hip)sash(l*.61,base+2.27,1.04);
   band(bay,base+2.15,.36,3.23,2.65,.72,siding);
   for(const t of [-1,0,1])sash(bay+t,base+2.26,.79,.75);
   band(bay,base+3.54,.41,3.57,.16,1.03,'#685348');
   const cap=(u,d,y)=>p(bay+u,base+y,d);
   const crest=cap(0,0,4.05);
   for(const side of [-1,1])
    tri(cap(side*1.78,side<0?.93:0,3.62),cap(side*1.78,side<0?0:.93,3.62),crest,'#776559');
   tri(cap(1.78,.93,3.62),cap(-1.78,.93,3.62),crest,'#68534a');
   if(!hip&&kit.parent&&typeof document!=='undefined'){
    const [tx,,tz]=p(treeU,0,treeD);
    const tree=treeForm('broadleaf',2);
    tree.name='Dwight 2308 courtyard broadleaf';
    tree.position.set(tx,ground(tx,tz)-.025,tz);
    tree.scale.set(.61,.74,.59);
    tree.rotation.y=1.4;
    tree.receiveShadow=true;
    kit.parent.add(tree);
   }
   const step=grade(door,2.5),deck=base+1;
   band(door,deck-.12,.38,2,.24,1.25,wood);
   band(door,deck+2.5,.48,2.24,.18,1.56,'#73554a');
   for(const sign of [-1,1]){
    band(door+sign*.71,deck+1.17,0,.13,2.34,.39,trim);
    band(door+sign*.94,deck+1.23,.88,.15,2.46,.15,wood);
    band(door+sign*.68,deck+1.1,-.38,.09,2.2,.75,wood);
   }
   band(door-.35,deck+1.1,-.73,.65,2.2,.08,'#51382e');
   for(let m=0;m<6;m++){
    const y=deck-(deck-step)*m/6,d=1.13+m*.26;
    band(door,(y+step)/2-.1,d,1.88,y-step+.2,.27,wood);
    for(const side of [-.94,.94]){
     band(door+side,y+.38,d,.08,.84,.08,wood);
     band(door+side,y+.81,d,.12,.11,.29,wood);
    }
   }
   // Board fence along the west lot line, behind the front wall.
   if(hip){
    for(let i=0;i<16;i++){
     const d=-.18*i,y=grade(-.22,d);
     band(-.22,y+.81,d,.09,1.68,.172,i%3?'#887561':'#776552');
    }
   }else{
    // Small sprays below the east bay, clear of stair rails.
    for(let i=0;i<9;i++){
     const u=bay-1.2+.3*i,d=1.12+.14*Math.cos(i*4),y=grade(u,d);
     for(let j=0;j<8;j++){
      const a=j*2.4+i,h=.22+.3*Math.sin(a*3)**2;
      const end=p(u+.28*Math.sin(a),y+h,d+.28*Math.cos(a));
      const foot=p(u,y-.03,d),tint=j%2?'#627442':'#859450';
      const leaf=p(u+.15*Math.sin(a+.62),y+h*.63,d+.15*Math.cos(a+.62));
      tri(foot,leaf,end,tint);tri(foot,end,leaf,tint);
     }
    }
   }
   for(let m=0;m<6;m++){
    const d=2.81+m*.51;
    band(door,grade(door,d)-.03,d,1.74,.09,.5,'#b7ac9d');
    const u=hip?(door-1)/2:(door+l+1)/2;
    band(u,grade(u,d)-.045,d,hip?door-1:l-door-1,.1,.52,hip?'#ab936d':'#94835e');
   }
  });
 }
 replaceDefault(cell,h,{id:'dwight-'+id,height,draw,blockedAt});
}
