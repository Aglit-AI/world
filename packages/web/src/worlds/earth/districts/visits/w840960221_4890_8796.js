// Sector IV. The 2024 C2-R2A aerial and the view from the plaza show
// an open verge in the rectangle tagged building=yes (OSM 840960221).
// Keep the path from 320183911 to 629494414 and the 42871036 stair clear.
import {handmade,preserved} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';
import {draw} from '../machuPicchuAshlar.js';

const id='w840960221',name='Paso de la Roca Sagrada';
const angle=.746,C=Math.cos(angle),S=Math.sin(angle);
const footprint=[[-6.39,3.76],[-6.72,-3.48],[6.3,-3.52],[6.81,3.14]];
const polygon=[[-7.99,-4.28],[-5.2,-4.28],[-5.2,-3.52],[6.3,-3.52],[6.81,4.26],[-7.78,4.26]];
// Low shoulders by the outer edge. Sizes and positions estimated.
const stones=[[-4.22,-2.26,1.48,1.46,.82],[-2.96,-2.81,1.48,.97,.54],
  [-2.11,-2.19,1.03,1.23,.44],[1.24,-2.07,1.77,1.82,.68],
  [2.74,-2.48,1.85,1.48,1.04],[3.73,-1.75,.88,1.36,.51],
  [5.69,-2.66,1.16,1.15,.39],[5.92,-1.76,.75,.71,.27]];
const entries=[[-6.86,4.19,1.24,0],[6.59,3.41,1.5,Math.PI/2],
  [3.73,4.17,1.2,0],[-7.21,-4.16,1.19,Math.PI]];
const labels=['Sendero de la plaza','Paso oriental','Roca Sagrada','Hacia el control'];
function inside(x,z){
  let ok=false;
  for(let k=0,j=polygon.length-1;k<polygon.length;j=k++){
    const [a,b]=polygon[k],[c,d]=polygon[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))ok=!ok;
  }
  return ok;
}
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc),X=ox-86.588,Z=oz-444.177;
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>1||b.rim?.length!==1||b.rim[0].length!==4||
      preserved(b)||b.campusArt||b.part||b.lift||b.profile||b.model)continue;
    const rim=b.rim[0].map(p=>local(...p));
    if(!footprint.every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<.72)))continue;
    const blocks=[],footprints=[],obstacles=[];
    let seed=840960221;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(const [x,z,w,d,h] of stones){
      const ring=[],levels=[];
      for(let k=0;k<9;k++){
        const a=k*Math.PI*2/9,r=.43+.07*rand();
        ring.push([x+w*r*Math.cos(a),z+d*r*Math.sin(a)]);
        levels.push(h*(.83+.17*rand()));
      }
      blocks.push({rim:ring,x,z,levels,shade:.87+.26*rand()});
      footprints.push({kind:'partition',points:ring});
      obstacles.push([x,-.08,z,.92*w,h+.08,.92*d]);
    }
    const doors=entries.map(([x,z,width,yaw],k)=>{
      const [u,v]=world(x,z);
      return {id:id+'-path-'+k,x:u,z:v,width,length:width,normal:yaw-angle,primary:!k,thresholdDepth:.1};
    });
    const plans=[{id:'G',building:id,floorLabel:'G',revision:1,estimated:true,trainingEligible:false,y:0,
      rooms:[{id:id+'-path',name,kind:'hall',x:-7.99,z:-4.28,w:14.8,d:8.54,polygon}],
      doors:entries,features:entries.map(([x,z],k)=>({id:doors[k].id,name:labels[k],kind:'exit',x,z,
        outdoors:true,publicEntry:true,to:[]})),footprints,windows:[],glazingLines:[],links:[],furniture:[]}];
    let floor;
    const art={...handmade,id,door:doors[0],entryId:doors[0].id,plans,approach:1,
      wall(){},splitContact:()=>true,
      roof(h){
        h.faces.length=0;
        const y=h.base-12;
        return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
      },
      blockedAt(u,v){
        const [x,z]=local(u,v);
        return obstacles.some(([a,,c,w,,d])=>Math.abs(a-x)<=w/2&&Math.abs(c-z)<=d/2);
      },
      mapAt(u,v,y){
        const [x,z]=local(u,v);
        if(floor==null||y<-.6||y>2.6||!inside(x,z))return;
        return {id:'G',name,room:name,x,z,plans,planAngle:angle,obstacles,outline:true,outdoors:true};
      },
      interior(h,{ground,offset,solid,store}){
        floor=ground(X,Z);
        for(const d of doors)h.doors.push({...d,y:ground(d.x,d.z)});
        if(!offset||!store)return;
        for(const [x,y,z,w,height,d] of obstacles){
          const [a,c]=world(x,z),bottom=offset.y+floor+y;
          store.add(solid(offset.x+a,offset.z+c,w/2,d/2,-angle,bottom,bottom+height,'smooth',{noGrip:true}));
        }
      },
      drawElevation(h,{i,parent,T}){
        if(i===0)draw(id,angle,0,0,T,parent,X,Z,floor??h.base,blocks,null,(lib,face)=>{
          const soil=new lib.Color('#b7a487');
          // Join the two worn tracks to the plaza. The line of the
          // footpath is mapped, but its irregular edges are approximate.
          let seed=117;
          function edge(){return ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*.29}
          function strip(n,section){
            let [a,b]=section(0);
            for(let k=1;k<=n;k++){
              const [c,d]=section(k/n);
              face(a,b,d,c,soil.clone().multiplyScalar(.98+edge()*.14));
              a=c;b=d;
            }
          }
          strip(36,t=>{
            const x=-7.26+14.62*t;
            return [[x,.019,1.68+edge()-.52*Math.cos(6*t)],[x,.019,4.39+edge()]];
          });
          strip(22,t=>{
            const z=-4.26+t*6.3;
            return [[-7.85+edge(),.016,z],[-5.49+edge()+t*.5,.016,z]];
          });
          // Narrow leaves among the exposed stones leave the sightline clear.
          const green=new lib.Color('#64733d');
          for(let k=0;k<132;k++){
            const x=-4.86+rand()*10.88,z=-3.36+rand()*1.09;
            for(let j=0;j<6;j++){
              const a=rand()*6.283,c=Math.cos(a),s=Math.sin(a),h=.24+.68*rand();
              const p=[x,-.02,z],q=[x+c*.18,h*.71,z+s*.18],r=[q[0]-s*.09,q[1],q[2]+c*.09];
              const tip=[x+c*.48,h,z+s*.48],tint=green.clone().multiplyScalar(.54+rand()*.78);
              face(p,q,r,p,tint);face(q,tip,r,q,tint);
            }
          }
        });
        return true;
      }};
    Object.assign(b,handmade,{name,campusArt:art,anchor:doors[0],height:1.04,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}
