// Sala de los Morteros. OSM way 844865415 fixes the cluster.
// Cabada, figs. 13, 15 and 18: east window, disks and true north.
// The 11.75 × 6.50 m clear plan extends beyond the coarse map ring.
// Local +x runs south-southeast. Vertical courses and batter estimated.
import {draw} from '../machuPicchuAshlar.js';
import {handmade,preserved} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';

const id='w844865415',name='Espejos de Agua';
const bearing=1.276,C=Math.cos(bearing),S=Math.sin(bearing);
const entries=[.20,-3.24,3.72];
const basins=[[-.32,-1.27,.27],[.91,-.90,.28]];
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);

export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc),X=ox+44.4606,Z=oz-264.4518;
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  const corners=[[47.47,-268.62],[50.38,-259.90],[43.74,-255.9],[39.74,-265.77]];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>2.6||b.rim?.length!==1||b.rim[0].length!==4||
       preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
    if(!corners.every(([x,z])=>b.rim[0].some(([u,v])=>Math.hypot(u-ox-x,v-oz-z)<.72)))continue;
    const inside=(x,z)=>Math.abs(x)<=6.74&&Math.abs(z)<=4.10;
    const clear=(u,v)=>{
      if(Math.abs(u-X)>10||Math.abs(v-Z)>10)return false;
      const [x,z]=local(u,v);
      return Math.abs(x)<6.9&&z>=-4.25&&z<5.13;
    };
    const keep=([u,v,k])=>k==='mapped'||!clear(u,v);
    for(const g of data.cells.values()){
      if(g.trees?.some(p=>!keep(p)))g.trees=g.trees.filter(keep);
      (g.artTreeChecks??=[]).push(keep);
    }
    if(data.mask){
      const prior=data.mask.paving;
      data.mask.paving=(u,v,...args)=>clear(u,v)||prior?.(u,v,...args);
    }
    const doors=entries.map((x,n)=>{
      const [u,v]=world(x,3.675);
      return {id:id+'-west-'+n,x:u,z:v,length:1.16,width:1.16,normal:-bearing,thresholdDepth:.85,primary:n===0};
    });
    const hit=[],blocks=[],footprints=[],glazingLines=[];
    function contact(x,z,w,d,bottom,top){
      hit.push([x,bottom,z,w,top-bottom,d]);
      if(bottom<.15)footprints.push({kind:top<1?'furniture':'partition',points:rect(x,z,w,d)});
    }
    // In each wall, measure a recess from the inner face. Keep full
    // thickness at the blind backs and leave three clear window slots.
    function wall(side,sign,min,max,niches,windowAt,portals=[]){
      const inset=side?5.875:3.25;
      const cross=(inset+.425)*sign;
      const point=(p,q)=>side?[q,p]:[p,q];
      const stone=(l,r,bottom,top,left=l,right=r,d=.85,z=cross,shade=1)=>{
        if(r-l<.04||right-left<.04)return;
        blocks.push({l:l+.003,r:r-.003,left:left+.003,right:right-.003,z,d,bottom,top:top-.004,alongSide:side,shade,fieldstone:bottom>2.05});
      };
      const row=(l,r,y,h,a=l,b=r)=>{
        const count=Math.max(1,Math.floor((r-l)/(y>1.62 ? .65:1.22)+.35));
        const cuts=[0];
        for(let k=1;k<count;k++)cuts.push((k+.17*Math.sin(11*k+5*y+sign))/count);
        cuts.push(1);
        for(let k=1;k<cuts.length;k++){
          const p=cuts[k-1],q=cuts[k];
          const top=y>=2.76?h+.057*Math.cos(k*8.31+sign*4+(side?1:0)):h;
          stone(l+(r-l)*p,l+(r-l)*q,y,top,a+(b-a)*p,a+(b-a)*q);
        }
      };
      const openings=niches.map(x=>({x,w:.53}));
      if(windowAt!=null){
        openings.push({x:windowAt,w:.55});
        glazingLines.push([...point(windowAt-.275,cross),...point(windowAt+.275,cross)]);
      }
      for(const x of portals)openings.push({x,w:1.16,door:true});
      openings.sort((a,b)=>a.x-b.x);
      const span=(a,b,lo,hi)=>{
        const [x,z]=point((a+b)/2,cross);
        contact(x,z,side ? .85:b-a,side?b-a:.85,lo,hi);
      };
      let edge=min;
      for(const x of [...portals,max+.58]){
        if(windowAt!=null){
          span(edge,windowAt-.275,-.18,3.14);
          span(windowAt-.275,windowAt+.275,-.18,1.62);
          span(windowAt-.275,windowAt+.275,2.4,3.14);
          span(windowAt+.275,x-.58,-.18,3.14);
        }else span(edge,x-.58,-.18,3.14);
        edge=x+.58;
      }
      for(const x of portals)span(x-.58,x+.58,2.40,3.14);
      const heights=[-.27,.23,.71,1.14,1.62,2.01,2.40,2.76,3.14];
      for(let k=1;k<heights.length;k++){
        const y=heights[k-1],h=heights[k];
        // Each opening has a continuous lintel with bearing on both jambs.
        if(y===2.4){
          let start=min;
          for(const {x,w} of openings){
            const end=x-w/2-.124;
            row(start,end,y,h);
            start=x+w/2+.124;
            stone(end,start,y,h);
          }
          row(start,max,y,h);
          continue;
        }
        let a=min,b=min;
        for(const op of openings){
          if(y>=2.4||(!op.door&&y<1.62))continue;
          const half=t=>op.w/2-(op.door ? .041*Math.max(0,t):.058*(t-1.62));
          const low=half(y),high=half(h);
          row(a,op.x-low,y,h,b,op.x-high);
          a=op.x+low;b=op.x+high;
        }
        row(a,max,y,h,b,max);
      }
      for(const x of niches)stone(x-.284,x+.284,1.62,2.40,x-.284,x+.284,.54,(inset+.58)*sign,.63);
    }
    wall(false,-1,-6.725,6.725,[-4.55,-3.02,-1.49,1.54,3.11,4.65],0);
    wall(false,1,-6.725,6.725,[-4.64,-1.5,1.98,5.17],null,[...entries].sort((a,b)=>a-b));
    for(const side of [-1,1])wall(true,side,-3.25,3.25,[-2.39,-1.21,1.21,2.39],.01);
    // The rope follows the narrow protected patch in fig. 15.
    contact(.27,-1.08,2.90,1.70,0,.35);
    function detail(T,face){
      const color=s=>new T.Color(s);
      const earth=color('#af9068'),granite=color('#a1967c');
      for(const [x,z,r] of basins){
        const ring=(radius,y,rough=0)=>Array.from({length:48},(_,k)=>{
          const t=k*Math.PI/24;
          const f=1+rough*(.44*Math.sin(3*t+x)+.18*Math.sin(8*t));
          return [x+radius*f*Math.cos(t),y,z+radius*f*Math.sin(t)];
        });
        const rows=[ring(.57,.003,.46),ring(.43,.058,.34),ring(r+.019,.084,.07),
          ring(r,.186,.025),ring(r-.014,.202,.024),ring(r-.057,.196,.025),ring(r-.068,.124,.02)];
        const tints=['#b0a791','#b8ad99','#887e70','#b7ac96','#d4c7ab','#706559'];
        for(let k=0;k<48;k++){
          const j=(k+1)%48;
          for(let i=1;i<rows.length;i++){
            const a=rows[i-1],b=rows[i];
            face(a[k],b[k],b[j],a[j],color(tints[i-1]).multiplyScalar(.95+.07*Math.sin(5*k)));
          }
          const center=[x,.119,z],rim=rows[6];
          face(center,rim[j],rim[k],center,earth);
        }
      }
      function rod(a,b,r,tint){
        const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u).normalize();
        const axis=new T.Vector3(0,Math.abs(dir.y)<.95?1:0,Math.abs(dir.y)<.95?0:1);
        const normal=dir.clone().cross(axis).normalize(),other=dir.clone().cross(normal);
        const at=(p,i)=>p.clone().addScaledVector(normal,r*Math.cos(i*Math.PI/4)).addScaledVector(other,r*Math.sin(i*Math.PI/4)).toArray();
        for(let i=0;i<8;i++){
          face(at(u,i),at(u,i+1),at(v,i+1),at(v,i),tint);
          const center=v.toArray();
          face(center,at(v,i),at(v,i+1),center,tint);
        }
      }
      const posts=rect(.27,-1.08,2.90,1.70);
      for(let i=0;i<4;i++){
        const [x,z]=posts[i],[a,b]=posts[(i+1)%4];
        rod([x,-.01,z],[x,.35,z],.028,color('#755032'));
        const pt=t=>[x+t*(a-x),.307-.028*Math.sin(Math.PI*t),z+t*(b-z)];
        for(let j=0;j<6;j++)rod(pt(j/6),pt((j+1)/6),.008,color('#e7d8bb'));
      }
      // Worn stone thresholds and occasional exposed patches of bedrock.
      for(const x of entries)face([x-.58,.004,3.25],[x-.58,.004,4.1],
        [x+.58,.004,4.1],[x+.58,.004,3.25],granite);
      for(const [x,z] of [[-3.5,.12],[3.18,-1.71],[3.54,1.94],[-1.94,-2.22]]){
        const p=t=>[x+.27*Math.cos(t),.005,z+.18*Math.sin(t)];
        const center=[x,.023,z];
        for(let k=0;k<9;k++)face(center,p((k+1)*Math.PI*2/9),p(k*Math.PI*2/9),center,granite);
      }
    }
    const plan={id:'G',building:id,revision:1,floorLabel:'G',y:0,estimated:true,trainingEligible:false,
      rooms:[{id:id+'-hall',name,kind:'hall',x:-5.875,z:-3.25,w:11.75,d:6.5}],
      doors:entries.map(x=>[x,3.675,1.16,0]),links:[],furniture:[],footprints,windows:[],glazingLines,
      features:[...entries.map((x,n)=>({id:doors[n].id,name:'Patio',kind:'exit',x,z:3.675,publicEntry:true,outdoors:true,to:[]})),
        ...basins.map(([x,z],n)=>({id:id+'-disk-'+n,name:n?'Disco sur':'Disco norte',x,z,kind:'landmark'}))]};
    const plans=[plan],obstacles=hit.filter(p=>p[1]<1.8);
    let floor;
    const art={...handmade,id,door:doors[0],plans,entryId:doors[0].id,approach:1,
      wall(){},splitContact:()=>true,
      roof(h){
        h.faces.length=0;
        const y=h.base-12;
        return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
      },
      blockedAt(u,v){
        const [x,z]=local(u,v);
        return inside(x,z)&&obstacles.some(([a,,c,w,,d])=>Math.abs(a-x)<=w/2&&Math.abs(c-z)<=d/2);
      },
      walkAt(u,v){if(floor!=null&&inside(...local(u,v)))return floor},
      mapAt(u,v,y){
        const [x,z]=local(u,v);
        if(floor==null||!inside(x,z)||y<-.65||y>3.6)return;
        return {id:'G',name,room:name,x,z,plans,planAngle:bearing,obstacles,outline:true};
      },
      interior(h,{ground,offset,solid,store}){
        floor=ground(X,Z)+.045;
        for(const door of doors)h.doors.push({...door,y:floor});
        if(!offset||!store)return;
        for(const [x,y,z,w,rise,d] of hit){
          const [u,v]=world(x,z),bottom=offset.y+floor+y;
          store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-bearing,bottom,bottom+rise,'smooth',{noGrip:true}));
        }
      },
      drawElevation(h,{i,parent,T}){
        if(i===0)draw(id,bearing,6.725,4.10,T,parent,X,Z,floor??h.base,blocks,null,detail);
        return true;
      }};
    Object.assign(b,handmade,{x:X,z:Z,rim:[rect(0,0,13.45,8.20).map(p=>world(...p))],size:110.29,radius:8.1,
      campusArt:art,name,anchor:doors[0],height:3.14,levels:1,pitched:false,unknown:false,
      shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}
