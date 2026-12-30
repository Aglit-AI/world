// Forest Avenue Level 1 draft. Reference views of the north canopy and glass:
// https://www.sanjose.org/listings/westfield-valley-fair
// https://www.flickr.com/photos/57343525@N04/11768214543
// Dimensions, finishes and light response are estimates. No implied lift,
// stair, shop access beyond Burberry, or traversable route beyond the two mapped branch limits.
import {LANTERN} from '../../../characters/look/palette.js';
import * as T from 'three';
import {valleyHall,valleyStudy,ceilingHeight as ceiling} from './valleyHall.js';
import {coverDepth} from './valleyExtent.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box as solid} from '../../../mechanics/climb/solids.js';
import {surface} from '../../../buildings/architecture/masonry.js';

// OSM way 24221344 v35 (ODbL), also Overture 2026-12-16.0.
// The source tile rounds the total to 15 m. Both roof pieces use
// the same inclusive mapped height. Interior clearances are estimates.
const mappedHeight=14.09;
// 2026 review of https://www.westfield.com/en/united-states/valleyfair/maps
// and https://www.openstreetmap.org/node/8200015526 (high confidence approach,
// schematic Level 1 only). One level edge shared by the apron and lobby.
const thresholdRise=.102;
const frameColor='#525558',stone='#ded7c9';
export function valleyFair(data,frame){
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.campusArt||h.rim.length!==1||(h.height!==15&&h.height!==mappedHeight)||
       h.rim[0].length!==113||Math.abs(h.size-77875)>450)continue;
    const hall=valleyHall(frame,h.rim[0]);
    if(!hall||hall.area<1790||hall.area>1815)continue;
    const {first,anchor,outer,roof,area}=hall;
    // Keep the previous facade limit if the adjacent tile returns change.
    const eastRun=[2.888,9.035,2.421,9.509,2.374,5.245,2.374];
    const matched=eastRun.every((len,j)=>{
      const a=outer[first+46+j],b=outer[first+47+j];
      return a&&b&&Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-len)<.12;
    });
    const end=outer[first+54],corner=outer[first+53];
    const terrace=matched&&end&&corner&&Math.abs(end[0]-corner[0]-16.62)<.12&&
      Math.abs(end[1]-corner[1]-1.425)<.12;
    const art={arcade:hall.arcade,...valleyStudy(hall),walkAt:(x,z)=>hall.heightAt?.(x,z),width:hall.width,id:'valley-north',entryId:'valley-north',first,
      approach:Math.hypot(hall.door[0]-hall.approach[0],hall.door[1]-hall.approach[1]),
      streetEdges:new Set(Array.from({length:terrace?57:matched?56:49},(_,k)=>first+k-3)),wall};
    // Replace only this volume. Keep a solid roof over the carved T and
    // use the district's ordinary perimeter contacts on the remaining shell.
    Object.assign(h,{rim:[outer],anchor,height:mappedHeight,levels:2,size:h.size-area,tiered:true,pitched:false,
      campusArt:art,name:'Westfield Valley Fair',shape:'flat'});
    cell.houses.push({...anchor,anchor,rim:[roof],size:area,height:h.height,lift:ceiling,
      tiered:true,part:'band',shape:'flat',colour:stone,tile:h.tile,campusArt:{wall(){}}});
    cell.sites.push({kind:'monument',...anchor,hall,draw:floor});
    return;
  }
}

// Keep the walk height on the actual painted triangles. This adapts
// to streamed terrain and does not establish a surveyed mall grade.
function floor({hall},ground,{quad,tri,parent,box,addBench},store,offset){
  const positions=[],metres=[];
  const [x0,z0]=hall.door,[x1,z1]=hall.junction;
  const length=Math.hypot(x1-x0,z1-z0),alongX=(x1-x0)/length,alongZ=(z1-z0)/length;
  const p=hall.cut,tiles=[];
  // The street surface is at ground + .082. Keep the authored walk
  // slightly above it and ease into the interior over the first 2.5 m.
  const thresholdY=ground(hall.anchor.x,hall.anchor.z)+thresholdRise;
  const at=([x,z],y)=>{
    const blend=Math.min(1,Math.max(0,(z-z0)/2.5));
    const level=Math.abs(z-z0)<.04&&Math.abs(x-x0)<2.1;
    // Blend the approach into one level west floor before the first tread.
    const weight=Math.max(0,Math.min(1,(x0-x-3)/4));
    const grade=ground(x,z)+thresholdRise-.067*blend;
    return [x,y??(level?thresholdY:grade+weight*(thresholdY-.067-grade)),z];
  };
  let outside=0;
  const top=ground(hall.anchor.x,hall.anchor.z)+ceiling-.01;
  const mix=([x,z],[u,v],s)=>[x+s*(u-x),z+s*(v-z)];
  function tile(a,b,c){
    for(const [x,y,z] of [a,b,c]){
      positions.push(x,y,z);
      metres.push((x-x0)*alongZ-(z-z0)*alongX,(x-x0)*alongX+(z-z0)*alongZ,outside);
    }
    const dx=b[0]-a[0],dz=b[2]-a[2],ux=c[0]-a[0],uz=c[2]-a[2];
    const det=dx*uz-dz*ux;
    if(Math.abs(det)<1e-8)return;
    tiles.push({a,dx,dz,ux,uz,det,dy:b[1]-a[1],uy:c[1]-a[1],
      lo:Math.min(a[2],b[2],c[2]),hi:Math.max(a[2],b[2],c[2])});
  }
  function strip(a,b,c,d,n){
    let left=at(a),right=at(b);
    for(let i=1;i<=n;i++){
      const next=at(mix(a,c,i/n)),far=at(mix(b,d,i/n));
      tile(left,next,far);tile(left,far,right);
      left=next;right=far;
    }
  }
  // End the sidewalk on the same threshold edge as the hall. Only
  // the final canopy-depth section widens to the facade returns.
  const [,az]=hall.approach;
  const run=z0-az;
  const under=mix(hall.door,hall.approach,coverDepth/run);
  const side=1.15;
  const west=([x,z])=>[x-side,z],east=([x,z])=>[x+side,z];
  outside=1;
  strip(west(hall.approach),east(hall.approach),west(under),east(under),9);
  strip(west(under),east(under),p[0],p[16],2);
  // Forest Avenue court. Index the existing nine approach spans so the
  // stone wings reuse their inner edge, including its sampled elevations.
  const westSeam=[],pradaSeam=[];
  function apron(edge,limit,start,end){
    const row=i=>{
      const [x,z]=mix(edge(hall.approach),edge(under),i/9);
      const points=[at([x,z])];
      for(let j=1;j<=6;j++){
        const u=x+(x0+limit-x)*j/6;
        points.push([u,ground(u,z)+thresholdRise,z]);
      }
      // Carry the same grade across the entire east display run.
      if(limit>0)for(let j=1;j<=6;j++){
        const u=x0+limit+(15.42-limit)*j/6;
        points.push([u,ground(u,z)+thresholdRise,z]);
      }
      if(limit<0){
        points.reverse();
        if(i===start){
          // South landing of mapped footway 287143570. Reuse three
          // vertices from the court and stop before the vehicle lane.
          let rim=points.slice(2,5);
          for(let k=1;k<=3;k++){
            const row=rim.map(([x,,z],j)=>{
              const [u,v]=mix([x,z],[x0-5.36+(j-1)*1.15,z0-13.89],1/(4-k));
              return [u,ground(u,v)+thresholdRise,v];
            });
            closeWalk(row,rim);
            rim=row;
          }
        }
        westSeam.push(points[0]);
      }else pradaSeam.push(points[points.length-1]);
      return points;
    };
    let prev=row(start);
    for(let i=start+1;i<=end;i++){
      const next=row(i);
      for(let j=0;j<prev.length-1;j++){
        tile(prev[j],next[j],next[j+1]);
        tile(prev[j],next[j+1],prev[j+1]);
      }
      prev=next;
    }
    return prev;
  }
  function closeWalk(row,edge){
    for(let j=1;j<row.length;j++){
      tile(row[j-1],edge[j-1],edge[j]);
      tile(row[j-1],edge[j],row[j]);
    }
  }
  // Dusk and daylight views show a planted strip with silver stems
  // west of the landing and split metal light standards along its lip.
  // Positions and heights are inferred relative to the mapped sill.
  function fixture(id,u,v,w,d,h){
    const x=x0+u,z=z0+v,y=ground(x,z)+thresholdRise;
    if(store)store.add(solid(offset.x+x,offset.z+z,w/2,d/2,0,
      offset.y+y-.12,offset.y+y+h,'smooth',{id:'valley-north/court/'+id,noGrip:true}));
    return (dx,dy,dz,width,height,depth,color)=>
      box(x+dx,y+dy,z+dz,width,height,depth,0,color);
  }
  function standard(id,u,v){
    const part=fixture(id,u,v,.32,.32,4.58);
    part(0,.32,0,.32,.94,.32,'#50565e');
    part(0,2.53,0,.21,3.58,.21,'#363b42');
    for(const side of [-1,1]){
      part(side*.117,2.59,0,.065,3.7,.27,'#b6b8ba');
      part(0,3.52,side*.113,.058,1.58,.018,LANTERN);
    }
    part(0,4.45,0,.3,.26,.27,'#a4a9ae');
  }
  let westRow=apron(west,-8.9,0,9);
  // Two courses line up with the canopy flare, down to its sill vertex.
  for(const fraction of [.5,1]){
    const end=mix(west(under),p[0],fraction);
    const edge=westRow.map((_,j)=>{
      if(j===6)return at(end);
      const x=x0-8.9+(end[0]-x0+8.9)*j/6;
      return [x,ground(x,end[1])+thresholdRise,end[1]];
    });
    closeWalk(westRow,edge);
    westRow=edge;
    westSeam.push(edge[0]);
  }
  // Round the return. Follow footway 3402031770 as it angles back
  // toward the western wall. Stop on this side of the next jog.
  const [westStart,westZ]=hall.outer[hall.first-3];
  const [turnX,turnZ]=hall.outer[hall.first-2];
  if(Math.abs(turnX-x0+9.38)<.15&&turnX-westStart>17&&turnZ>z0){
    let right=westSeam;
    const span=turnX-westStart-.48;
    const count=Math.ceil(span);
    for(let i=0;i<=count;i++){
      const x=turnX-span*i/count;
      const back=i===0?z0:turnZ+(westZ-turnZ)*i/(turnX-westStart)-.21;
      const bend=Math.min(1,(turnX-x)/(turnX-x0+21.25));
      const front=westSeam[0][2]+bend*(z0-6.65-westSeam[0][2])-
        Math.max(0,x0-21.25-x)*.05;
      const left=westSeam.map(point=>{
        const z=front+(back-front)*(point[2]-westSeam[0][2])/(z0-westSeam[0][2]);
        return [x,ground(x,z)+thresholdRise,z];
      });
      for(let j=1;j<left.length;j++){
        tile(left[j-1],left[j],right[j]);
        tile(left[j-1],right[j],right[j-1]);
      }
      right=left;
    }
  }
  standard('west',-2.46,-5.58);
  // Commons 1585: low slatted seat along the planted edge, with
  // stone feet and a dark underside. Leave the full central walk clear.
  const seatX=-4.92,seatZ=-6.05;
  const seatBase=ground(x0+seatX,z0+seatZ)+thresholdRise;
  const perch=fixture('bed-seat',seatX,seatZ,2.78,.57,.49);
  for(const end of [-1,1]){
    const toe=ground(x0+seatX+end*1.06,z0+seatZ)+thresholdRise-seatBase-.14;
    perch(end*1.06,(.396+toe)/2,0,.245,.396-toe,.49,'#aaa398');
  }
  perch(0,.379,0,2.61,.066,.46,'#4d4b46');
  for(let k=0;k<6;k++)
    perch(0,.451,(k-2.5)*.095,2.78,.078,.084,k%2?'#84776a':'#988673');
  if(addBench){
    const seat=new T.Matrix4().makeRotationY(Math.PI);
    seat.scale(new T.Vector3(1,.49/.52,1)).setPosition(x0+seatX,seatBase,z0+seatZ);
    parent.addEventListener('added',()=>addBench(parent,seat,offset));
  }
  // Open metal barrier on the bed side of the covered approach.
  // Its ends stay west of the two canopy feet and behind the planter.
  const screen=fixture('bed-screen',-3.62,-3.98,2.54,.105,1.03);
  for(const s of [-1,1]){
    screen(s*1.228,.45,0,.072,1.16,.09,'#7b8285');
    screen(s*1.228,.045,0,.155,.105,.18,'#484c50');
  }
  for(const y of [.165,.986])screen(0,y,0,2.49,.066,.07,'#aab0b1');
  for(let i=-8;i<=8;i++){
    const x=i*.14;
    screen(x,.57,0,.034,.782,.04,i%2?'#8f9697':'#727a7d');
  }
  for(let k=0;k<5;k++){
    const u=-8.01+k*1.1,v=-4.92;
    const bed=fixture('bed-'+k,u,v,1.1,1.26,.61);
    bed(0,.07,0,1.1,.48,1.26,'#a2998c');
    bed(0,.32,0,1.1,.07,1.29,'#ded5c6');
    bed(0,.414,0,1.09,.14,1.04,'#364536');
    const x=x0+u,z=z0+v,y=ground(x,z)+thresholdRise;
    for(let j=0;j<12;j++){
      const t=k*12+j,a=t*2.4,dx=(j%4-1.5)*.25,dz=(Math.floor(j/4)-1)*.32;
      const X=x+dx,Z=z+dz,Y=y+.41;
      for(let m=0;m<4;m++){
        const r=a+m*1.571,s=Math.sin(r),c=Math.cos(r);
        const tip=[X+.21*s,Y+.27+.1*Math.cos(t+m),Z+.21*c];
        const l=[X-.115*c,Y,Z+.115*s],b=[X+.115*c,Y,Z-.115*s];
        tri(l,b,tip,['#52683d','#839353','#667b48','#415d40'][m]);
        tri(b,l,tip,'#495e37');
      }
      if(j%2===0){
        const top=Y+.83+.39*Math.cos(a);
        const stem=(s,r)=>[X+.19*s*Math.sin(a)+r,Y+s*(top-Y),Z+.14*s*Math.cos(a)];
        quad(stem(0,-.012),stem(1,-.012),stem(1,.012),stem(0,.012),'#d2d8de');
        quad(stem(0,.012),stem(1,.012),stem(1,-.012),stem(0,-.012),'#a2acb8');
      }
    }
  }
  // Continue the forecourt along the Prada side. Keep the walk at
  // terrain grade until the short stair rise can be measured.
  const eastRow=apron(east,9.35,0,5);
  // The paving follows the actual splayed facade. Tuck its back edge
  // under the stone base without extending through the shell.
  const [ax,azWall]=hall.outer[hall.first+45],[bx,bzWall]=hall.outer[hall.first+46];
  if(bx>ax+12&&Math.abs(azWall-z0+4.75)<.18){
    const edge=eastRow.map(([x])=>{
      const z=azWall-.06+Math.max(0,x-ax)*(bzWall-azWall)/(bx-ax);
      return [x,ground(x,z)+thresholdRise,z];
    });
    closeWalk(eastRow,edge);
    // Follow the measured jogs from the Prada edge to the outside
    // corner beyond the tower. Keep the existing boundary vertices.
    const run=hall.outer.slice(hall.first+46,hall.first+53);
    if(run.length===7&&Math.abs(run[6][0]-x0-40.48)<.15&&
        run.every(([x,z],i)=>z<z0-3&&z>z0-9&&(!i||x>=run[i-1][0]))){
      let last=[...pradaSeam,edge[edge.length-1]];
      function course(x,wallZ,curbZ){
        const line=last.map((_,j)=>{
          const z=curbZ+(wallZ-curbZ)*j/(last.length-1);
          return [x,ground(x,z)+thresholdRise,z];
        });
        for(let j=1;j<line.length;j++){
          tile(last[j-1],last[j],line[j]);
          tile(last[j-1],line[j],line[j-1]);
        }
        last=line;
      }
      // Keep the paving outside both perpendicular returns. The narrow
      // diagonal at the recess leaves the corner itself on native grade.
      for(let k=0;k<=6;k++){
        let [x,z]=run[k];
        if(k===5)x+=.16;
        if(k===6)x-=.09;
        const [a,,b]=last[last.length-1];
        const steps=Math.max(1,Math.ceil((x-a)/1.18));
        const front=last[0][2];
        for(let i=1;i<=steps;i++){
          const t=i/steps;
          course(a+(x-a)*t,b+(z-.12-b)*t,front+(z0-11.28-front)*t);
        }
      }
      const [cornerX,cornerZ]=hall.outer[hall.first+53];
      const [endX,endZ]=hall.outer[hall.first+54];
      if(Math.abs(endX-cornerX-16.62)<.12&&Math.abs(endZ-cornerZ-1.425)<.12){
        for(let j=0;j<=15;j++){
          const t=j/15;
          course(cornerX+(endX-cornerX)*t,cornerZ+(endZ-cornerZ)*t-.14,
            z0-11.28-1.92*t);
        }
        // OpenFreeMap 14/2642/6358, paths 287143570 and 3402031770
        // join 12.35 m east of the north crossing. Follow their centreline
        // to the junction, stopping short of the unstudied next frontage.
        const next=hall.outer[hall.first+55];
        if(next&&Math.abs(next[0]-endX+.475)<.1&&Math.abs(next[1]-endZ-4.749)<.1){
          for(let j=1;j<=10;j++){
            const t=j/10,x=endX+t*(x0+67.55-endX);
            const pathZ=z0-12.342+(x-x0-55.2)*2.37/12.35;
            const curb=z0-13.2+(pathZ-1.43-z0+13.2)*Math.min(1,t*4);
            course(x,endZ-.14-1.72*t,curb);
          }
          // OpenFreeMap 14/2642/6358, footway 3402031770 to its first
          // bend. Bias the standard 2.3 m walk toward the mall where
          // service 312504910 bends south. Reuse the junction seam.
          const far=hall.outer[hall.first+56];
          if(far&&Math.abs(far[0]-next[0]-41.31)<.12&&Math.abs(far[1]-next[1]-4.27)<.12){
            for(let j=1;j<=24;j++){
              const t=j/24,u=67.55+23.74*t;
              const lane=-13.292+(u-77.52)*(u<77.52?.16:-1.90/14.24);
              const curb=Math.max(-9.972-1.42*t-1.15,lane+2.70,-11.50-.36*Math.max(0,Math.abs(u-69.45)-1),-11.50-.36*Math.max(0,Math.abs(u-86.54)-1));
              course(x0+u,z0+curb+2.3,z0+curb);
            }
            // The next segment meets 287143570 at the east bend.
            // Leave the tighter return beyond it on the ordinary path.
            for(let j=1;j<=6;j++){
              const t=j/6,z=z0-11.392+.942*t;
              course(x0+91.29+5.22*t,z+1.15,z-1.15);
            }
          }
        }
        // Two separate, low planting pockets stay on the wall side of
        // the mapped path. Spacing and foliage use local forecourt cues.
        for(const [k,u,v] of [[0,48.9,-9.03],[1,53.01,-8.68]]){
          for(let m=-1;m<=1;m++){
            const a=u+m*.56,b=v+m*.048;
            const bed=fixture('arcade-island-'+k+'-'+m,a,b,.56,.78,.56);
            bed(0,.104,0,.56,.5,.78,'#666158');
            bed(0,.378,0,.56,.072,.8,'#aea599');
            bed(0,.418,0,.56,.048,.65,'#4b4034');
            const X=x0+a,Z=z0+b,Y=ground(X,Z)+thresholdRise+.435;
            for(let t=0;t<5;t++){
              const angle=t*2.4+m,rx=X+.155*Math.cos(angle),rz=Z+.17*Math.sin(angle);
              for(let j=0;j<6;j++){
                const phi=angle+j*Math.PI/3,s=Math.sin(phi),c=Math.cos(phi);
                const h=.24+.145*Math.sin(2*phi+t);
                const tip=[rx+.205*s,Y+h,rz+.205*c];
                const left=[rx-.047*c,Y,rz+.047*s],right=[rx+.047*c,Y,rz-.047*s];
                tri(left,right,tip,['#918450','#77834b','#61703e'][j%3]);
                tri(right,left,tip,'#657144');
              }
            }
          }
        }
      }
      // The low pale planter and clipped hedge sit beside the stone shop,
      // short of the tower turn. Sample each piece at its own grade.
      for(let j=0;j<3;j++){
        const u=23.46+j*.68,v=-7.29+j*.036;
        const chunk=fixture('limestone-bed-'+j,u,v,.68,1.1,1.13);
        chunk(0,.19,0,.68,.76,1.1,'#bbb6aa');
        chunk(0,.58,0,.68,.09,1.13,'#e4ddce');
        chunk(0,.65,0,.67,.06,.97,'#4f4438');
        for(let m=0;m<3;m++){
          const h=.42+.055*Math.sin(j*3+m);
          chunk((m-1)*.217,.67+h/2,0,.235,h,.88,['#405235','#394a30','#465938'][(m+j)%3]);
          for(let r=0;r<4;r++)
            chunk((m-1)*.217,.67+h,r*.216-.32,.222,.095,.219,
              ['#607646','#51673d','#6c7b49'][(m+j+r)%3]);
        }
      }
    }
  }
  standard('east',2.52,-6.3);
  for(const u of [4.7,7.95,11.2,14.45]){
    const rail=fixture('rail-'+u,u,-7.21,.07,1.86,.98);
    for(const s of [-1,1]){
      rail(0,.37,s*.89,.056,1.01,.056,'#969ca1');
      rail(0,.88,s*.89,.058,.15,.058,'#d8d9d5');
      rail(0,.061,s*.89,.135,.17,.135,'#737777');
    }
    rail(0,.938,0,.058,.056,1.84,'#d1d3d1');
  }
  // Tapered ceramic pot and a fan of broad leaves on the inner return.
  const potX=3.58,potZ=-6.48;
  const pot=fixture('urn',potX,potZ,.84,.84,.93);
  const X=x0+potX,Z=z0+potZ,Y=ground(X,Z)+thresholdRise;
  pot(0,.83,0,.62,.08,.62,'#55483c');
  const rim=(i,r,h)=>[X+r*Math.cos(i*Math.PI/8),Y+h,Z+r*Math.sin(i*Math.PI/8)];
  for(let i=0;i<16;i++){
    const a=rim(i,.45,.92),b=rim(i+1,.45,.92);
    quad(rim(i,.29,-.12),a,b,rim(i+1,.29,-.12),'#c4b59d');
    quad(a,rim(i,.385,.92),rim(i+1,.385,.92),b,'#ebe1d2');
    tri(a,[X,Y+.82,Z],b,'#483d35');
    const k=i*7,h=1.34+.21*Math.cos(i*3),tip=rim(k,.51,h-.09);
    const spine=rim(k,.24,h),root=rim(k,.1,.83);
    for(const d of [-1,1]){
      const edge=rim(k+d,.32,h-.08);
      const leaf=d>0?'#54683f':'#314939';
      quad(root,edge,tip,spine,leaf);
      quad(spine,tip,edge,root,'#344732');
    }
  }
  // Continue on the far side of the service lane. Keep the drive
  // at its native height. No assumed road paint, curb or parked cars.
  const parkingPath=[[-5.9,-20.48],[-6.06,-22.79],[-6.53,-23.74],
    [-9.38,-23.74],[-12.23,-26.12],[-14.13,-30.39],[-14.13,-50.34]];
  function normal(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    return [-dz/len,dx/len];
  }
  let previous;
  for(let j=0;j<parkingPath.length;j++){
    const q=parkingPath[j];
    const n=normal(parkingPath[j-1]||q,parkingPath[j+1]||q);
    const a=j?normal(parkingPath[j-1],q):n;
    const b=j+1<parkingPath.length?normal(q,parkingPath[j+1]):n;
    const scale=1.15/(1+a[0]*b[0]+a[1]*b[1]);
    const end=[1,0,-1].map(s=>[x0+q[0]+s*scale*(a[0]+b[0]),z0+q[1]+s*scale*(a[1]+b[1])]);
    if(previous){
      const steps=Math.ceil(Math.hypot(q[0]-parkingPath[j-1][0],q[1]-parkingPath[j-1][1]));
      for(let i=1;i<=steps;i++){
        const row=end.map((to,k)=>{
          const [x,z]=mix([previous[k][0],previous[k][2]],to,1/(steps-i+1));
          return [x,ground(x,z)+thresholdRise,z];
        });
        closeWalk(previous,row);
        previous=row;
      }
    }else previous=end.map(([x,z])=>[x,ground(x,z)+thresholdRise,z]);
  }
  const sidewalkCount=positions.length/3;
  // The curb beyond Prada is north of the original arrival latitude.
  // Cull only outside the actual tessellated walk.
  const north=tiles.reduce((z,t)=>Math.min(z,t.lo),az);
  // The exterior footway extends past the interior gallery limit.
  let eastLimit=hall.east[0];
  for(let i=0;i<sidewalkCount*3;i+=3)eastLimit=Math.max(eastLimit,positions[i]);
  outside=0;
  strip(p[0],p[16],p[1],p[15],24);
  // Split the cross passage into short spans. All shared edges use
  // identical samples, including the two inside corners at the T.
  const south=(i,k)=>mix(p[i],p[6],(p[k][0]-p[i][0])/(p[6][0]-p[i][0]));
  const w=south(5,1),e=south(7,15);
  strip(p[4],p[3],p[5],p[2],30);
  strip(p[5],p[2],w,p[1],18);
  strip(e,p[15],p[7],p[14],4);
  for(let i=7;i<10;i++){
    const run=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);
    strip(p[i],p[21-i],p[i+1],p[20-i],Math.ceil(run/1.3));
  }
  const center=[p[1],w,p[6],e,p[15]];
  for(let i=0;i<center.length;i++)
    tile(at(hall.junction),at(center[i]),at(center[(i+1)%center.length]));
  // Share the passage's piecewise linear edge at both doorway corners.
  const shop=hall.boutique;
  function sill(q){
    const f=18*(q[0]-p[5][0])/(w[0]-p[5][0]),i=Math.floor(f);
    const y=n=>at(mix(p[5],w,n/18))[1];
    return at(q,y(i)+(f-i)*(y(i+1)-y(i)));
  }
  const [a,b,c,d,se,f,g,h]=shop.map((q,i)=>i===0||i===7?sill(q):at(q));
  tile(a,b,g);tile(a,g,h);
  // The room and throat share b and g even on sloping terrain.
  tile(c,d,b);tile(b,d,se);tile(b,se,g);tile(g,se,f);
  for(const face of [[0,7,6,1],[2,5,4,3]])
    quad(...face.map(i=>at(shop[i],top)),'#f7f4ed');
  const {spot}=hall.arcade;
  strip(spot(2,0),spot(37,0),spot(2,10),spot(37,10),5);
  quad(...[[2,0],[37,0],[37,10],[2,10]].map(([a,r])=>at(spot(a,r),top)),'#ede5d6');
  const {lo,hi,depth,front}=hall.arcade.garage;
  quad(...[front[0],front[1],spot(hi,depth),spot(lo,depth)].map(q=>at(q,top)),'#f0ece4');
  quad(...hall.arcade.journeys.cap.slice().reverse().map(q=>at(q,top)),'#f0ece4');
  quad(...hall.arcade.unit.unitCut.slice().reverse().map(q=>at(q,top)),'#f0ece4');
  // Close the soffit against the two original angled ceiling edges.
  const {lid,lower}=hall.arcade.ruby;
  for(let i=0;i<3;i++)tri(at(lower[1],top),at(lid[i+1],top),at(lid[i],top),'#f0ece4');
  westGallery(hall.arcade,thresholdY-.067,{box,parent,store,offset,addBench});
  polishedFloor(parent,positions,metres,sidewalkCount);
  for(const face of [[0,16,15,1],[3,2,5,4],[14,13,8,7],[13,12,9,8],[12,11,10,9]])
    quad(...face.map(i=>at(p[i],top)),'#f7f4ed');
  const core=[1,2,5,6,7,14,15];
  core.forEach((k,i)=>tri(at(hall.junction,top),at(p[core[(i+1)%core.length]],top),
    at(p[k],top),'#f7f4ed'));
  const sample=(x,z)=>{
    if(x<hall.west[0]||x>eastLimit||z<north-.05||z>hall.maxZ)return;
    for(const q of tiles){
      if(z<q.lo||z>q.hi)continue;
      const X=x-q.a[0],Z=z-q.a[2];
      const u=(X*q.uz-Z*q.ux)/q.det,v=(Z*q.dx-X*q.dz)/q.det;
      if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return q.a[1]+q.dy*u+q.uy*v;
    }
  };
  parent.addEventListener('added',()=>{hall.heightAt=sample});
  parent.addEventListener('removed',()=>{if(hall.heightAt===sample)delete hall.heightAt});
}

// The interior view by Prada shows a light polished surface. Joint
// spacing and color are estimates. Keep one continuous material at the T.
function polishedFloor(parent,positions,metres,sidewalkCount){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('paving',new T.Float32BufferAttribute(metres,3));
  geo.computeVertexNormals();
  const paint=new T.MeshPhongMaterial({color:'#dfd7ca',specular:'#494743',shininess:44});
  paint.customProgramCacheKey=()=> 'valley-paving-3';
  paint.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 paving; varying vec3 floorMetres;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorMetres=paving;');
    shader.fragmentShader='varying vec3 floorMetres;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec2 slab=floorMetres.xy/vec2(1.0,1.25);
        vec2 edge=abs(fract(slab+0.5)-0.5)/max(fwidth(slab),vec2(0.0001));
        float joint=1.0-smoothstep(0.0,0.82,min(edge.x,edge.y));
        float grain=sin(dot(slab,vec2(21.0,13.0))+1.8*sin(slab.y*6.0));
        float tone=sin(dot(floor(slab),vec2(4.1,8.7)));
        vec3 stoneColor=diffuseColor.rgb*(0.98+0.025*tone+0.013*grain-0.17*joint);
        float grit=fract(sin(dot(floor(floorMetres.xy*36.0),vec2(12.9898,78.233)))*43758.5453);
        float fade=1.0-smoothstep(.01,.05,length(fwidth(floorMetres.xy)));
        // Forest Avenue's pale landing ends at the darker curbside walk.
        // Resolve the joints on the existing terrain-following triangles.
        float crossRun=floorMetres.x*.9962-floorMetres.y*.0869;
        float approachRun=-(floorMetres.y*.9962+floorMetres.x*.0869);
        vec2 walk=vec2(crossRun/.76,approachRun/.925);
        vec2 gap=abs(fract(walk+.5)-.5)/max(fwidth(walk),vec2(.0001));
        float seam=1.-smoothstep(0.,1.,min(gap.x,gap.y));
        float landing=1.-smoothstep(3.64,3.74,approachRun);
        float grate=1.-smoothstep(.055,.075,abs(approachRun-1.85));
        vec3 pavement=mix(vec3(.285,.277,.26),vec3(.52,.49,.435),landing);
        pavement+=vec3(.038*(grit-.5)*fade-.082*seam);
        float slots=step(.38,fract(crossRun*22.))*fade;
        pavement=mix(pavement,vec3(.15-.09*slots),grate);
        diffuseColor.rgb=mix(stoneColor,pavement,floorMetres.z);`)
      .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
        specularStrength*=1.0-.9*floorMetres.z;`);
  };
  const mesh=new T.Mesh(geo,paint);
  mesh.name='Valley Fair · Forest Avenue sidewalk and Level 1';
  mesh.receiveShadow=true;
  Object.assign(mesh.userData,{componentId:'valley-north/paving',components:[
    {id:'valley-north/sidewalk',first:0,count:sidewalkCount,glass:false,lightSource:false},
    {id:'valley-north/paving',first:sidewalkCount,count:positions.length/3-sidewalkCount,glass:false,lightSource:false}],
    sourceRevision:'valley-paving-4',
    glass:false,lightSource:false});
  parent.add(mesh);
}

// In-game guidance, not a reproduction of the mall's signs. Use the
// existing sign atlas and keep all wayfinding flush or above head height.
function guide(kit,name,x,z,nx,nz,y,width,projection=.11){
  kit.signs.push({name,engraved:true,plaque:y,letterHeight:.39,projection,
    front:{a:x,c:z,nx,nz,l:width},theme:{tint:'#153e42'},
    paint(ctx){
      ctx.fillStyle='#fff9e5';
      ctx.font='600 38px system-ui, sans-serif';
      ctx.fillText(name,256,32,480);
    }});
}

// Forest Avenue, Level 1. Westfield map and store 50984, east side on entry.
// https://www.westfield.com/en/united-states/valleyfair/retailers/prada/50984
// https://www.sanjose.org/listings/westfield-valley-fair (corner display)
// The hall-side display is an estimate. No tenant entrance or interior route.
function pradaWindow(kit,front){
  const {x,z,u,v,l,base,parent,store,offset}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const {p}=surface(x,z,dx,dz,kit);
  // Edge 15 runs toward the sill. The plan runs away from it.
  const mid=l*(1-front.stop),span=l*front.span,depth=front.depth;
  const revision='valley-prada-1',prefix='valley-north/prada-',id=prefix+'glass';
  const root=new T.Group();
  parent.add(root);
  const block=new T.BoxGeometry(1,1,1);
  const stone=new T.MeshStandardMaterial({color:0x25252a,roughness:.34});
  const metal=new T.MeshStandardMaterial({color:0xb79b71,metalness:.58,roughness:.32});
  const linen=new T.MeshStandardMaterial({color:0xe2cfad,roughness:.74});
  function part(name,a,y,d,w,h,t,material){
    const mesh=new T.Mesh(block,material);
    mesh.position.set(...p(mid+a,base+y,d));
    mesh.rotation.y=yaw;
    mesh.scale.set(w,h,t);
    Object.assign(mesh.userData,{componentId:prefix+name,sourceRevision:revision,glass:false,lightSource:false});
    root.add(mesh);
  }
  // Veined stone fascia, separate from the transparent display and its lining.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#252529';ctx.fillRect(0,0,512,96);
  for(let i=0;i<36;i++){
    const a=i*19-90;
    ctx.strokeStyle=i%5?'#55525a44':'#c5bcaa66';
    ctx.beginPath();ctx.moveTo(a,96);ctx.lineTo(a+36+i%7,49);
    ctx.lineTo(a+46,42);ctx.lineTo(a+78+i%9,0);ctx.stroke();
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  part('fascia',0,3.56,.21,span,1,.30,new T.MeshStandardMaterial({map:texture,roughness:.38}));
  part('sill',0,.12,.21,span,.32,.30,stone);
  part('lining',0,1.67,.11,span-.18,2.78,.035,linen);
  for(const s of [-1,1]){
    part('jamb'+s,s*(span/2-.065),1.67,.21,.13,2.78,.30,stone);
    part('mullion'+s,s*span/6,1.67,depth-.025,.044,2.78,.05,metal);
    part('rail'+s,0,1.67+s*1.38,depth-.025,span,.04,.05,metal);
    part('plinth'+s,s*span/3,.53,.22,span*.21,.5,.17,stone);
  }
  const panes=miniature();
  panes.surface(1,1,(i,j)=>[...p(mid+(i-.5)*(span-.26),base+.28+j*2.78,depth-.018),0xaccad2],false);
  const pane=sheet(panes,root,[{id,first:0,count:6,glass:true,lightSource:false,
    kind:'tinted',visibility:.885,transmission:null,estimated:true,collision:'solid'}]);
  Object.assign(pane.userData.glazing,{revision,lightSource:false,evidence:'Forest Avenue corner display'});
  const [px,,pz]=p(mid,base,depth/2);
  if(store)store.add(solid(offset.x+px,offset.z+pz,span/2,depth/2,yaw,
    offset.y+base-.2,offset.y+base+4.06,'smooth',{id,noGrip:true}));
  const [a,,c]=p(mid,base,depth);
  kit.signs.push({name:'PRADA',engraved:true,plaque:base+3.56,letterHeight:.48,projection:.016,
    front:{a,c,nx:dz,nz:-dx,l:3.35},theme:{tint:'#252529'},
    componentId:prefix+'letters',glass:false,lightSource:null,
    paint(ctx){
      ctx.fillStyle='#fff4d9';ctx.font='bold 49px Georgia, serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P R A D A',256,32,470);
    }});
}

// Forest Avenue elevation. San Jose listing and Wikimedia Commons 1585
// show the blue fin lantern between a stepped black return and Prada.
// Fit the panels to the actual changes of direction of the north shell.
// https://www.sanjose.org/listings/westfield-valley-fair
// https://www.domosdesign.com/en/westfield-valley-fair-santa-clara-california/
function forestSkin(b,kit,k){
  const {x,z,u,v,l,base}=kit,dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const dark='#20232c',cream='#f4f0e9',bronze='#b79a72';
  const face=(a,y,w,h,c,d=.09,t=.06)=>band(a,base+y,d,w,h,t,c);
  function letters(text,a,y,w,d){
    const [X,,Z]=p(a,base,d);
    kit.signs.push({name:text,engraved:true,plaque:base+y,letterHeight:.62,projection:.015,
      front:{a:X,c:Z,nx:dz,nz:-dx,l:w},theme:{tint:dark},
      paint(ctx){
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff7df';
        ctx.font='500 48px Georgia, serif';ctx.fillText(text,256,32,476);
      }});
  }
  if(k<0||k>=16){
    const prada=k===17||k===18;
    face(l/2,6.85,l,14.42,cream,.042,.08);
    face(l/2,5.12,l,10.5,dark,.11,.09);
    face(l/2,10.42,l+.06,.28,dark,.23,.44);
    face(l/2,13.96,l+.04,.25,dark,.17,.32);
    if(l<2)return;
    // Forest luxury frontage, looking south. Match the two-storey stone
    // corner to the east and the spaced black window bays to the west.
    // Commons Westfield Valley Fair 1585, Visit San Jose north elevation.
    // The wrap at k=17 is perpendicular to the broad k=18 Prada face.
    const marble=prada?'#343940':'#111d28',trim='#15181f';
    const cols=k===18?4:k===17?2:k===-3?6:3;
    const col=l/cols,bronzeEdge='#b9a07b';
    for(let j=0;j<cols;j++){
      const a=(j+.5)*col;
      for(let row=0;row<3;row++){
        const c=prada?['#393e43','#33363c','#3b4046'][(j+row)%3]:
          ['#142331','#172937','#1a2c3b'][row];
        face(a,4.97+row*2.09,col-.019,2.075,c,.173,.034);
      }
    }
    // Pale reveals sit inside a deep dark frame, without capping the
    // turn at the outside corner with another vertical pier.
    face(l/2,10.17,l,.075,'#c5c3b9',.206,.05);
    const piers=k===17?[.105]:k===18?[l-.105]:[.105,l-.105];
    for(const a of piers){
      face(a,5.19,.21,10.38,trim,.205,.1);
      face(a+(a<l/2?.134:-.134),5.18,.048,10,'#d5d3c8',.218,.04);
    }
    face(l/2,3.91,l,.22,marble,.23,.16);
    face(l/2,.15,l,.3,trim,.187,.075);
    // Retain the solid shell. The individually glazed cases sit in front
    // of the stone, with their own liner, shelf, lighting and contacts.
    const windows=miniature(),ranges=[],yaw=-Math.atan2(dz,dx);
    function windowBay(a,w,lining,merch){
      const id='valley-north/case-'+k+'-'+ranges.length;
      const front=.37,metal=prada?bronzeEdge:'#727b80';
      face(a,2,w,3.55,lining,.175,.032);
      face(a,.4,w,.31,marble,.269,.19);
      face(a,3.705,w,.07,LANTERN,.292,.13);
      for(const s of [-1,1]){
        face(a+s*(w/2-.035),2,.07,3.56,trim,.274,.204);
        face(a+s*(w/2-.085),2,.016,3.53,metal,front,.019);
      }
      if(merch){
        // The high and low leather displays are on separate plinths.
        for(const s of [-1,1]){
          const pos=a+s*w*.206,h=s<0?.53:.91;
          face(pos,.55+h/2,w*.286,h,prada?'#efdfc8':'#635f5c',.254,.122);
          face(pos,.56+h,w*.30,.036,metal,.263,.145);
          face(pos,.735+h,w*.225,.31,s<0?'#9d5436':'#22252a',.27,.114);
          for(const side of [-1,1])face(pos+side*w*.059,.954+h,.021,.16,metal,.27,.026);
          face(pos,1.035+h,w*.125,.022,metal,.27,.026);
        }
      }else{
        face(a,1.99,.05,3.52,trim,.332,.065);
        for(const s of [-1,1])face(a+s*.12,1.38,.026,.85,metal,.35,.024);
      }
      windows.surface(1,1,(i,j)=>[...p(a+(i-.5)*(w-.14),base+.55+3.12*j,front),0x8cb4c6],false);
      ranges.push({id,first:ranges.length*6,count:6,glass:true,kind:'tinted',
        visibility:.885,lightSource:false,estimated:true,collision:'solid'});
      if(kit.store){
        const [X,,Z]=p(a,base,front/2);
        kit.store.add(solid(kit.offset.x+X,kit.offset.z+Z,w/2,front/2,yaw,
          kit.offset.y+base-.14,kit.offset.y+base+3.81,'smooth',{id,noGrip:true}));
      }
    }
    // The daylight view shows tall fashion windows with a warm return
    // and cooler graphic backing. Garments and fabrics are interpretations.
    function couture(a,w,pale){
      const id='valley-north/salon-'+k+'-'+ranges.length;
      const depth=.72,edge=prada?'#aa916a':'#687780';
      face(a,1.99,w,3.59,trim,.21,.106);
      face(a,2,w-.21,3.35,pale?'#adbcc4':'#dfc5a0',.28,.032);
      face(a,.3,w,.26,marble,.472,.51);
      face(a,3.69,w,.19,trim,.472,.51);
      for(const s of [-1,1]){
        face(a+s*(w/2-.056),1.99,.112,3.48,trim,.47,.51);
        face(a+s*(w/2-.122),2,.022,3.22,edge,.66,.1);
        face(a+s*(w/2-.16),2,.041,3.1,LANTERN,.36,.038);
      }
      face(a,3.56,w-.32,.053,LANTERN,.51,.29);
      face(a,.456,w-.23,.052,'#e1d7c5',.49,.423);
      // Offset folded backdrop, lit hanging rod and a tailored coat
      // suspended above the low podium. Keep the glass forward of all cloth.
      for(let j=0;j<6;j++){
        const span=(w-.42)/6;
        face(a+(j-2.5)*span,2,span-.008,3.02,
          (pale?['#8a9fae','#a7bbc6']:['#c8aa89','#e3c6a0'])[j%2],.31+.012*(j%2),.02);
      }
      const count=w>3.5?3:2;
      face(a,3.06,w-.38,.036,edge,.502,.04);
      for(let j=0;j<count;j++){
        const x=a+(j-(count-1)/2)*(w-.37)/count;
        const cloth=(pale?['#ede3d1','#253041','#765647']:['#352934','#a25743','#f1e4d7'])[j];
        const hem=j%2?1.29:.83;
        const panel=(A,B,C,D,t,d)=>kit.quad(...[A,B,C,D].map(([u,v])=>p(x+u,base+v,d)),t);
        face(x,2.91,.016,.29,edge,.50,.024);
        for(const s of [-1,1]){
          const coat=[[0,hem],[s*.32,hem],[s*.21,2.68],[0,2.79]];
          const sleeve=[[s*.26,1.83],[s*.41,1.85],[s*.29,2.63],[s*.17,2.71]];
          const lapel=[[0,2.15],[s*.15,2.58],[s*.09,2.74],[0,2.78]];
          for(const shape of [coat,sleeve,lapel])if(s>0)shape.reverse();
          panel(...coat,cloth,.505);
          panel(...sleeve,cloth,.518);
          panel(...lapel,j%2?'#d1bf9a':'#71645a',.528);
        }
        face(x,1.97,.014,.32,edge,.542,.017);
        face(x,.588,.66,.21,'#ada293',.5,.306);
      }
      windows.surface(1,1,(i,t)=>[...p(a+(i-.5)*(w-.22),base+.48+3.1*t,depth),0x94aec1],false);
      ranges.push({id,first:ranges.length*6,count:6,glass:true,kind:'tinted',
        visibility:.91,lightSource:false,estimated:true,collision:'solid'});
      if(kit.store){
        const [X,,Z]=p(a,base,depth/2);
        kit.store.add(solid(kit.offset.x+X,kit.offset.z+Z,w/2,depth/2,yaw,
          kit.offset.y+base+.17,kit.offset.y+base+3.79,'smooth',{id,noGrip:true}));
      }
    }
    if(k===18){
      couture(.143*l,.265*l,false);
      windowBay(.478*l,.39*l,'#292729',false);
      couture(.802*l,.245*l,true);
      letters('P R A D A',l*.48,7,4.9,.206);
      // Projecting dark Prada surround, with returns framing the existing
      // closed centre glazing. It does not introduce a second mall entrance.
      const span=.94*l,depth=1.06;
      face(span/2,3.95,span,.29,trim,depth/2,depth);
      face(span/2,3.79,span,.03,'#958778',.85,.4);
      for(let i=0;i<12;i++){
        const a=span*(i+.5)/12;
        face(a,3.75,span/12-.015,.036,'#605650',.90,.245);
        face(a,3.721,.35,.024,LANTERN,.91,.058);
      }
      function surround(id,a,y,w,h,d){
        if(!kit.store)return;
        const [X,,Z]=p(a,base,d/2);
        kit.store.add(solid(kit.offset.x+X,kit.offset.z+Z,w/2,d/2,yaw,
          kit.offset.y+base+y,kit.offset.y+base+y+h,'smooth',
          {id:'valley-north/prada-outer-'+id,noGrip:true}));
      }
      surround('hood',span/2,3.71,span,.385,depth);
      for(const a of [.279*l,.676*l]){
        face(a,1.86,.083,3.89,trim,.52,1.04);
        face(a,1.88,.055,3.71,bronzeEdge,1.045,.017);
        surround(a<l/2?'west':'east',a,-.085,.083,3.89,1.054);
      }
      letters('P R A D A',l*.48,4.42,2.62,.24);
    }else if(k===17){
      couture(.695*l,.53*l,true);
      letters('P R A D A',l*.695,4.2,2.34,.24);
    }else if(k===-1){
      // Two tall, widely separated reveals on the west black-glass wall.
      couture(.239*l,.345*l,false);
      couture(.742*l,.348*l,true);
      for(let j=0;j<5;j++){
        const w=(l-.55)/5;
        const a=.275+(j+.5)*w;
        windows.surface(1,1,(i,t)=>[...p(a+(i-.5)*(w-.018),base+4.04+6.06*t,.218),0x477084],false);
        ranges.push({id:'valley-north/upper-west-'+j,first:ranges.length*6,count:6,
          glass:true,kind:'tinted',visibility:.73,lightSource:false,estimated:true,collision:'solid'});
      }
      if(kit.store){
        const [X,,Z]=p(l/2,base,.109);
        kit.store.add(solid(kit.offset.x+X,kit.offset.z+Z,(l-.55)/2,.109,yaw,
          kit.offset.y+base+4.04,kit.offset.y+base+10.1,'smooth',{id:'valley-north/west-screen',noGrip:true}));
      }
    }else if(k===-3){
      // Continue the adjacent deep shadow-box construction on the
      // existing bay centre. No new door or attribution on this run.
      couture(l*.29,2.85,false);
      // The cooler full-height display continues around the black return.
      // Keep the west tenant unnamed. The inferred bay stays on the shell.
      couture(l*.74,3.94,true);
      for(let j=0;j<3;j++){
        const a=l*.74+(j-1)*1.38;
        face(a,6.98,1.359,5.99,['#223441','#273c4a','#1e3240'][j],.211,.028);
        windows.surface(1,1,(i,t)=>[...p(a+(i-.5)*1.359,base+3.99+t*5.98,.249),0x779db3],false);
        ranges.push({id:'valley-north/west-return-'+j,first:ranges.length*6,count:6,
          glass:true,kind:'tinted',visibility:.885,estimated:true,collision:'solid',lightSource:false});
      }
      if(kit.store){
        const [X,,Z]=p(l*.74,base,.125);
        kit.store.add(solid(kit.offset.x+X,kit.offset.z+Z,2.07,.125,yaw,
          kit.offset.y+base+3.99,kit.offset.y+base+9.97,'smooth',
          {id:'valley-north/west-return-screen',noGrip:true}));
      }
    }
    if(ranges.length){
      const skin=sheet(windows,kit.parent,ranges);
      Object.assign(skin.userData.glazing,{revision:'forest-retail-1',
        evidence:'Forest Avenue perimeter, Commons 1585 and Visit San Jose'});
    }
    return;
  }
  // Level 1 tenant positions projected from the OSM centre onto its
  // corridor edge. Display widths and finishes are interpretations.
  const tenant=({0:['SAINT LAURENT',.68,8.4],
    12:["DIN TAI FUNG",.19,8]})[k];
  if(tenant){
    const [name,fraction,w]=tenant,a=Math.max(w/2,Math.min(l-w/2,l*fraction));
    const timber=k===12,trim=timber?'#734329':k===4?'#b79156':dark;
    face(a,2.23,w,4.32,trim,.104,.07);
    for(const s of [-1,1]){
      const c=a+s*(w/4+.46),span=w/2-1.07;
      face(c,1.88,span,3.14,k===0?'#b5b6b4':'#ebd9bd',.16,.045);
      if(timber)for(let j=-7;j<=7;j++)face(c+j*.174,1.88,.084,3.14,trim,.22);
      else {
        face(c,.56,span-.13,.5,trim,.2);
        face(c,1.08,.72,.56,cream,.21);
        face(c,1.88,.046,3.12,bronze,.23);
      }
      face(a+s*.48,1.84,.91,3.33,'#283740',.17);
      face(a+s*.11,1.4,.036,.78,bronze,.225);
    }
    letters(name,a,3.91,Math.min(w-.2,5),.19);
  }
  if(k===0||k===15){
    // Lower ceiling over the entry approach opens into the tall court.
    if(k===0){
      const [X,Z]=b.rim[0][kit.i+43],[U,V]=b.rim[0][kit.i+42];
      kit.quad([x,base+5.33,z],[X,base+5.33,Z],[U,base+5.33,V],[u,base+5.33,v],cream);
      for(let j=1;j<=7;j++){
        const a=j*l/8;
        band(a,base+5.24,2.04,.13,.14,4.12,'#e1d9cb');
        band(a,base+5.15,2.04,.067,.035,3.68,'#ffefcb');
      }
    }
  }else{
    // Upper gallery glass and a continuous pale spandrel. The high
    // west–east volume shares the original walk and collision polygon.
    face(l/2,6.95,l,3.2,'#ccdadd',.08);
    face(l/2,5.22,l,.53,cream,.19,.35);
    face(l/2,6.42,l,.065,bronze,.19);
    face(l/2,8.29,l,.32,cream,.17,.32);
    const n=Math.ceil(l/2.6);
    for(let j=0;j<n;j++)face((j+.5)*l/n,6.92,.055,3.04,'#f5efe3',.16);
    if(k>=4&&k<=9){
      const runs=Math.ceil(l/4.2);
      for(let j=0;j<runs;j++){
        const a=(j+.5)*l/runs;
        band(a,base+8.34,3.46,.17,.22,6.92,cream);
        band(a,base+8.46,3.45,l/runs-.18,.05,2.96,'#d8eaf3');
      }
    }
  }
}

// Burberry, Level 1. The sales room opens directly off the west walk.
// https://www.westfield.com/en/united-states/valleyfair/retailers/burberry/55506
function salesRoom(kit,k){
  const {x,z,u,v,l,base}=kit,dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const gold='#b1935e',oak='#a7805c',ivory='#ece3cf',charcoal='#2e2928';
  const fit=(a,y,w,h,t,c)=>band(a,base+y,t/2,w,h,t,c);
  if(k===5||k===13){
    const s=k===5?-1:1,a=s<0?l-1.72:1.72;
    fit(a,2,3.44,3.98,.11,ivory);
    fit(a,1.86,3.16,3.03,.14,'#65554b');
    for(const j of [-1,1]){
      fit(a+j*.73,.65,1.06,.68,.22,ivory);
      fit(a+j*.73,1.17,.52,.34,.24,j<0?oak:charcoal);
      fit(a+j*.73,1.32,.52,.04,.255,gold);
      fit(a+j*1.56,1.84,.052,3.1,.25,gold);
    }
    const panes=miniature();
    panes.surface(1,1,(i,j)=>[...p(a+3.05*(i-.5),base+.31+j*3.09,.266),0xa4bbc3],false);
    sheet(panes,kit.parent,[{id:'valley-burberry/display-'+k,first:0,count:6,glass:true,
      kind:'tinted',visibility:.9,estimated:true,collision:'solid',lightSource:false}]);
    if(kit.store){
      const [A,,C]=p(a,base,.135);
      kit.store.add(solid(kit.offset.x+A,kit.offset.z+C,1.72,.135,-Math.atan2(dz,dx),
        kit.offset.y+base,kit.offset.y+base+4,'smooth',{noGrip:true,id:'valley-burberry/display-'+k}));
    }
    if(k===5){
      const mid=l+1.4/dx;
      // One continuous lintel over the opening and the two displays.
      band(mid,base+4.26,0,9.76,1.04,.52,ivory);
      band(mid,base+3.78,.27,9.76,.05,.06,gold);
      const [A,,C]=p(mid,base,.28);
      guide(kit,'B U R B E R R Y',A,C,dz,-dx,base+4.28,4.18,.015);
      const [hx,,hz]=p(mid,base,0);
      if(kit.store)kit.store.add(solid(kit.offset.x+hx,kit.offset.z+hz,4.88,.27,-Math.atan2(dz,dx),
        kit.offset.y+base+3.74,kit.offset.y+base+4.78,'smooth',{id:'valley-burberry/head',noGrip:true}));
    }
    return;
  }
  fit(l/2,2.58,l,5.74,.09,k===9?oak:ivory);
  if(k===6||k===12){fit(l/2,1.9,l,3.8,.13,gold);return}
  if(k===7||k===11)return;
  for(let j=0;j<4;j++){
    const w=l/4,a=(j+.5)*w;
    fit(a,1.95,w-.14,3.08,.13,j%2?'#dbcbaf':'#baa385');
    for(let n=0;n<3;n++){
      const y=.72+n*.83;
      fit(a,y,w-.17,.065,.19,gold);
      for(let i=-1;i<=1;i++){
        const b=a+i*.52;
        fit(b,y+.18,.39,.28,.22,[charcoal,oak,ivory][(i+j+n+1)%3]);
        fit(b,y+.31,.4,.032,.23,gold);
      }
    }
  }
}

// Forest west arm. Plan and solids share an orthonormal shopfront frame.
// OSM positions, Westfield B1-L1/L2 and DOMOS Westfield 02/05/08.
// Estimated lease depths, internal fittings, flight positions and risers.
function westGallery({dx,dz,spot,deck,flights,bays,garage,journeys,unit,ruby},base,{box,parent,store,offset,addBench}){
  const yaw=-Math.atan2(dz,dx),cream='#efe7d9',brass='#b2986c',ink='#29282a',
    honey='#b78354',yellow='#ffcc28',panes=miniature(),parts=[];
  function block(a,r,y,w,d,h,tint,kind){
    const [x,z]=spot(a,r);
    box(x,base+y+h/2,z,w,h,d,yaw,tint);
    if(kind&&store)store.add(solid(offset.x+x,offset.z+z,w/2,d/2,yaw,
      offset.y+base+y,offset.y+base+y+h,kind,{noGrip:true,fixedDeck:true}));
  }
  function glass(a,b,r,y,h){
    const id='valley-west/glass-'+parts.length;
    parts.push({id,first:parts.length*6,count:6,glass:true,kind:'tinted',
      visibility:.91,transmission:null,estimated:true,lightSource:false,collision:'solid'});
    panes.surface(1,1,(i,j)=>{
      const [x,z]=spot(a+(b-a)*i,r);
      return [x,base+y+h*j,z,0xaecdd1];
    },false);
    const [x,z]=spot((a+b)/2,r);
    if(store)store.add(solid(offset.x+x,offset.z+z,(b-a)/2,.04,yaw,
      offset.y+base+y,offset.y+base+y+h,'smooth',{noGrip:true,id}));
  }
  function guard(a,b,r){
    glass(a,b,r,deck,1.09);
    block((a+b)/2,r,deck+1.06,b-a,.085,.07,brass);
    for(let i=0,n=Math.ceil((b-a)/2);i<=n;i++)block(a+(b-a)*i/n,r,deck,.05,.07,1.07,ink);
  }
  // Continuous upper walk with an open atrium edge. The two stairs
  // meet opposite ends of the same deck, so neither is a dead end.
  block((2+garage.hi)/2,-1.675,deck-.22,garage.hi-2,3.35,.22,cream,'floor');
  block(19.5,5,deck-.22,35,10,.22,cream,'floor');
  block(2,-1.675,deck,.09,3.35,1.13,brass,'smooth');
  for(const [a,b] of [[2,15],[18,41],[44,garage.hi]])guard(a,b,-3.34);
  guard(37,garage.lo,-.32);
  for(const [toe,head,far] of flights){
    const sign=Math.sign(head-toe),mid=(toe+head)/2,m=(head+far)/2;
    const [x,z]=spot(mid,-4.95);
    // Local +z points uphill. One inclined support follows the tread noses.
    if(store)store.add(solid(offset.x+x,offset.z+z,1.23,6,yaw+sign*Math.PI/2,
      offset.y+base-.24,offset.y+base,'floor',
      {tilt:deck,thick:.24,noGrip:true,stair:true,id:'valley-flight-'+toe}));
    block(m,-4.765,deck-.22,3,2.83,.22,cream,'floor');
    guard(Math.min(head,far),Math.max(head,far),-6.16);
    block(far,-4.765,deck,.09,2.83,1.12,brass,'smooth');
    block(head,-3.53,deck,.1,.37,1.1,brass,'smooth');
    for(let i=0;i<30;i++){
      const a=toe+sign*(i+.5)*.4,y=deck*(i+1)/30;
      block(a,-4.95,y-.32,.4,2.46,.32,'#d5cbbb');
      block(a-sign*.177,-4.95,y,.044,2.38,.009,i%10===0?yellow:brass);
      for(const r of [-6.14,-3.76]){
        block(a,r,y+.87,.42,.09,.095,honey);
        if(i%3===1)block(a,r,y-.12,.055,.065,1.06,brass);
      }
    }
    for(const r of [-6.14,-3.76]){
      for(let i=0;i<10;i++){
        const a=toe+sign*(i+.5)*1.2;
        glass(a-.6,a+.6,r,i*deck/10-.06,1.22);
      }
    }
    for(const [a,r,y] of [[toe-sign*.62,-4.95,0],[m,-3,deck]])
      block(a,r,y+.009,.72,.19,.015,yellow);
  }
  for(const [level,rows] of bays.entries()){
    const y=level*deck,h=level?3.48:deck-.22;
    const fit=(a,r,lo,w,d,height,c,kind)=>block(a,r,y+lo,w,d,height,c,kind);
    for(const [a,b,name] of rows){
      const m=(a+b)/2,w=b-a,lounge=name==='Lounge',wc=name==='Restrooms',
        watches=name==='Cartier',toys=name==='POP MART',tea=name==='Matcha Cafe Maiko';
      const trim=watches?brass:toys?'#b3292c':tea?'#506640':level?'#51413a':honey;
      fit(a,5,0,.16,10,h,cream,'smooth');
      fit(m,9.88,0,w,.22,h,trim,'smooth');
      fit(m,0,2.66,w,.24,h-2.66,trim,'smooth');
      fit(m,-.15,2.67,w-.12,.045,.043,LANTERN);
      fit(m,-.28,.01,2.78,.105,.012,yellow);
      for(const s of [-1,1]){
        const span=w/2-1.4,c=m+s*(span/2+1.4);
        if(wc)fit(c,0,0,span,.15,2.66,cream,'smooth');
        else glass(c-span/2,c+span/2,0,y,2.66);
        fit(m+s*1.4,0,0,.09,.22,2.66,trim,'smooth');
        fit(c,0,0,span,.15,.1,trim,'smooth');
        fit(c,5,h-.14,.16,7,.07,LANTERN);
      }
      if(wc){
        fit(m,5,0,3,.2,2.2,cream,'smooth');
        for(const s of [-1,1]){
          fit(m+s*1.45,8.7,0,.11,2.35,2.23,ink,'smooth');
          fit(m+s*2.2,8.96,0,.56,.79,.44,cream,'smooth');
          fit(m+s*2.2,9.35,.44,.6,.23,.5,cream);
          fit(m+s*2.99,2.5,0,.76,2.2,.86,cream,'smooth');
          fit(m+s*3.3,2.5,1.07,.09,2.2,1.24,'#a9c6c9');
        }
        continue;
      }
      for(const s of [-1,1]){
        const c=m+s*(lounge?2.4:w*.26);
        if(lounge){
          const [bx,bz]=spot(c,5);
          const seat=new T.Matrix4().makeRotationY(yaw-s*Math.PI/2);
          seat.scale(new T.Vector3(4/2.78,.53/.52,1)).setPosition(bx,base,bz);
          parent.addEventListener('added',()=>addBench(parent,seat,offset));
          fit(c,5,0,1,4,.45,'#787c69','thing');
          fit(c+s*.41,5,.45,.18,4,.42,'#656959','smooth');
          for(const r of [3.7,5,6.3])fit(c,r,.45,.76,1.26,.08,'#c0a680');
          continue;
        }
        fit(c,5,0,1,2.4,.83,trim,'smooth');
        fit(c,5,.83,1.04,2.42,.065,cream);
        for(let i=0;i<4;i++){
          const tint=toys?['#e98461','#73a9ad','#dfbf55','#a2bd83'][i]:watches?ink:tea?'#87a45b':i%2?cream:'#456079';
          fit(c,4.2+i*.51,.9,.4,.33,watches?.065:.29,tint);
          fit(c,9.44,.57+i*.55,w*.37,.58,.08,cream);
          for(let j=-2;j<=2;j++)fit(c+j*w*.059,9.43,.66+i*.55,w*.044,.34,.28,tint);
        }
      }
    }
    fitEnd(y,h);
  }
  function fitEnd(y,h){block(37,5,y,.16,10,h,cream,'smooth')}
  // Garage, Westfield Level 2 location 14535. Shell coordinates are
  // shared with the plan. Keep the passage below the new lease closed
  // on its original wall line, independent of the open Level 2 entry.
  const {lo,hi,depth,mid,half,front}=garage,width=hi-lo;
  const [lx,lz]=front[0],[ux,uz]=front[1],span=Math.hypot(ux-lx,uz-lz);
  const angle=-Math.atan2(uz-lz,ux-lx);
  box((lx+ux)/2,base+2.26,(lz+uz)/2,span,5.12,.16,angle,cream);
  if(store)store.add(solid(offset.x+(lx+ux)/2,offset.z+(lz+uz)/2,span/2,.08,
    angle,offset.y+base-.3,offset.y+base+deck-.22,'smooth',{id:'valley-below-garage',noGrip:true}));
  block(mid,depth/2,deck-.22,width,depth,.22,cream,'floor');
  const fit=(a,r,y,w,d,h,col,kind)=>block(a,r,deck+y,w,d,h,col,kind);
  const chalk='#e7e3de',steel='#4c5154',oak='#b99272';
  fit(mid,0,2.62,width,.23,.89,ink,'smooth');
  fit(mid,-.134,2.63,width,.026,.036,LANTERN);
  fit(mid,-.29,.008,2*half,.115,.012,yellow);
  fit(mid,.31,.008,2*half,.115,.012,yellow);
  for(const [a,b] of [[lo,mid-half],[mid+half,hi]]){
    glass(a,b,0,deck,2.62);
    fit((a+b)/2,0,0,b-a,.11,.085,steel,'smooth');
    for(const x of [a,b])fit(x,0,0,.06,.12,2.62,steel,'smooth');
  }
  // Natural oak floor joints, track lights and folded denim in the window.
  for(let j=1;j<16;j++)fit(lo+j*width/16,depth/2,.002,.009,depth,.003,oak);
  for(const s of [-1,1]){
    fit(mid+s*1.86,depth/2,3.34,.11,depth-.6,.13,steel);
    for(let i=0;i<5;i++)fit(mid+s*1.86,1+i*1.73,3.27,.165,.25,.08,LANTERN);
  }
  const denim=['#222e40','#425c78','#7593ac','#b0c3cd'];
  function stack(a,r,y,rows){
    for(let j=0;j<rows;j++){
      fit(a,r,y+j*.076,.42,.43,.074,denim[j%4]);
      fit(a-.105,r-.218,y+j*.076+.03,.105,.012,.037,oak);
    }
  }
  for(const s of [-1,1]){
    const c=mid+s*2.54;
    fit(c,.84,0,1.48,.76,.56,oak,'smooth');
    stack(c-.34,.84,.56,4);stack(c+.34,.84,.56,6);
  }
  // Circulate on either side of the display island to the rear bench.
  fit(mid,4.04,0,1.34,2.24,.75,steel,'smooth');
  fit(mid,4.04,.75,1.34,2.24,.065,oak);
  for(const s of [-1,1])for(let j=0;j<3;j++)stack(mid+s*.32,3.33+j*.69,.815,3+j);
  for(const s of [-1,1]){
    const x=mid+s*3.16;
    fit(x,4.65,0,.75,4.8,.21,oak,'smooth');
    fit(x,4.65,1.82,.055,4.8,.055,steel);
    if(store){
      const [cx,cz]=spot(x,4.65);
      store.add(solid(offset.x+cx,offset.z+cz,.32,2.4,yaw,offset.y+base+deck+.21,
        offset.y+base+deck+1.875,'smooth',{noGrip:true,id:'valley-garage/rail-'+s}));
    }
    for(const r of [2.27,7.03])fit(x,r,.21,.05,.05,1.64,steel);
    for(let j=0;j<15;j++){
      const r=2.57+j*.293,c=[chalk,'#915457',ink,'#536b87','#bca8a0'][Math.floor(j/3)];
      fit(x,r,1.56,.035,.027,.26,steel);
      fit(x,r, .73,.44,.11,.87,c);
      fit(x,r,1.36,.64,.12,.21,c);
      fit(x,r,1.56,.17,.12,.07,c);
    }
  }
  const seatZ=depth-1.03;
  fit(mid,seatZ,0,2.78,.83,.38,oak,'thing');
  fit(mid,seatZ,.38,2.78,.83,.14,'#877668');
  fit(mid,seatZ+.37,.52,2.78,.1,.39,'#877668','smooth');
  const [bx,bz]=spot(mid,seatZ);
  const seat=new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(bx,base+deck,bz);
  // Indoor stand uses the saved approach, preserving the elevated floor.
  const room={get inside(){return !!parent.parent}};
  parent.addEventListener('added',()=>addBench(parent,seat,offset,room));
  // Extend the same supported deck from the end of Garage. The ground
  // floor keeps its angled wall. The opening exists only upstairs.
  {
    const {westJ,eastJ,mid:j,cap,rear,door:sill,gap}=journeys;
    const [a,c]=cap[0],[u,v]=cap[3],length=Math.hypot(u-a,v-c);
    const angle=-Math.atan2(v-c,u-a),X=(a+u)/2,Z=(c+v)/2;
    box(X,base+2.11,Z,length,5.42,.15,angle,cream);
    if(store)store.add(solid(offset.x+X,offset.z+Z,length/2,.075,angle,
      offset.y+base-.6,offset.y+base+deck-.22,'smooth',{id:'valley-below-journeys',noGrip:true}));
    block((hi+eastJ)/2,-1.9,deck-.22,eastJ-hi,2.9,.22,cream,'floor');
    block(j,(rear-.45)/2,deck-.22,eastJ-westJ,rear+.45,.22,cream,'floor');
    for(const [ax,start] of [[westJ,unit.link],[eastJ,-3.35]]){
      const stop=sill-.32;
      fit(ax,(start+stop)/2,0,.095,stop-start,1.1,brass,'smooth');
    }
    // Segmented glass sidelights stop at the two door jambs. No pane,
    // sill contact or decorative rail extends across the central walk.
    const red='#962b30',alum='#43474b',sole='#f3eadd';
    fit(j,sill,2.65,eastJ-westJ,.23,.86,alum,'smooth');
    fit(j,sill-.135,2.68,5.2,.034,.05,LANTERN);
    for(const d of [-.29,.29])fit(j,sill+d,.007,2*gap,.11,.012,yellow);
    for(const side of [-1,1]){
      const edge=j+side*gap,end=j+side*4.5,centre=(edge+end)/2;
      glass(Math.min(edge,end),Math.max(edge,end),sill,deck,2.65);
      fit(centre,sill,0,4.5-gap,.16,.12,alum,'smooth');
      for(const q of [edge,end])fit(q,sill,0,.065,.17,2.65,alum,'smooth');
      fit(j+side*2.43,6.85,3.32,.12,6.9,.105,alum);
      for(let i=0;i<4;i++)fit(j+side*2.43,4.12+i*1.75,3.25,.21,.24,.08,LANTERN);
    }
    // Footwear silhouettes on staggered shelves and the try-on table.
    // Each pair has a low toe box and a raised heel collar.
    function shoe(x,z,y,colour,sign){
      fit(x,z,y,.345,.142,.045,sole);
      fit(x-sign*.036,z,y+.045,.258,.136,.083,colour);
      fit(x+sign*.114,z,y+.044,.105,.134,.052,colour);
      fit(x-sign*.104,z,y+.128,.117,.133,.046,colour);
      fit(x+sign*.008,z,y+.128,.045,.098,.01,sole);
    }
    const palette=[red,'#223243','#ce9963','#68786d',ink];
    for(const s of [-1,1]){
      const x=j+s*4.04;
      fit(x,7.42,0,.78,5.2,.33,alum,'smooth');
      fit(x+s*.33,7.42,.33,.11,5.2,2.39,oak,'smooth');
      for(let n=0;n<4;n++){
        const y=.61+n*.51;
        fit(x,7.42,y,.77,5.16,.052,steel,'smooth');
        for(let k=0;k<6;k++)shoe(x-s*.085,5.38+k*.81,y+.052,palette[(k+n)%5],-s);
      }
      fit(j+s*3,4,0,.98,.68,.71,red,'smooth');
      for(const pair of [-1,1])shoe(j+s*3,4+pair*.115,.71,ink,-s);
    }
    fit(j,6.12,0,1.36,2.04,.72,oak,'smooth');
    fit(j,6.12,.72,1.36,2.04,.06,alum);
    for(let k=0;k<3;k++)for(const s of [-1,1])shoe(j+s*.32,5.5+k*.62,.78,palette[k],s);
    for(let i=1;i<13;i++)fit(westJ+i*.69,6.82,.002,.009,7.5,.003,oak);
    fit(j,9.48,0,2.78,.82,.39,alum,'thing');
    fit(j,9.48,.39,2.78,.82,.13,red);
    fit(j,9.84,.52,2.78,.1,.34,red,'smooth');
    const [sx,sz]=spot(j,9.48);
    const tryOn=new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(sx,base+deck,sz);
    parent.addEventListener('added',()=>addBench(parent,tryOn,offset,room));
  }
  // Suite B-575. Keep the original Level 1 perimeter below the lease.
  {
    const {startA,endA,depthA,centerA:m,sillA:t,opening,link,unitCut}=unit;
    const [x,z]=unitCut[0],[u,v]=unitCut[3],len=Math.hypot(u-x,v-z);
    const bearing=-Math.atan2(v-z,u-x),X=(x+u)/2,Z=(z+v)/2;
    box(X,base+2.11,Z,len,5.42,.15,bearing,cream);
    if(store)store.add(solid(offset.x+X,offset.z+Z,len/2,.075,bearing,
      offset.y+base-.6,offset.y+base+deck-.22,'smooth',{id:'valley-below-b575',noGrip:true}));
    const w=endA-startA,join=journeys.westJ,wing=(w-opening)/2;
    block(m,(depthA-.45)/2,deck-.22,w,depthA+.45,.22,cream,'floor');
    block((endA+join)/2,(link-.45)/2,deck-.22,join-endA,link+.45,.22,cream,'floor');
    guard(hi,startA,-.46);
    guard(endA,join,link);
    fit(startA,-.16,0,.09,.58,1.09,brass,'smooth');
    fit(endA,(link+t)/2,0,.09,t-link,1.09,brass,'smooth');
    const plum='#564155',linen='#e1c9ba',rose='#bd7e76',sage='#6d958b';
    fit(m,t,2.61,w,.22,.9,plum,'smooth');
    fit(m,t-.123,2.62,w-.14,.04,.043,LANTERN);
    for(const r of [t-.29,t+.29])fit(m,r,.009,opening,.1,.012,yellow);
    // The two window displays leave a continuous clear centre.
    for(const s of [-1,1]){
      const jamb=m+s*opening/2,outer=m+s*w/2,c=(jamb+outer)/2;
      glass(Math.min(jamb,outer),Math.max(jamb,outer),t,deck,2.61);
      for(const a of [jamb,outer])fit(a,t,0,.056,.12,2.61,brass,'smooth');
      fit(c,t,0,wing,.14,.1,plum,'smooth');
      fit(c,3.52,0,1.1,.62,.74,oak,'smooth');
      // Suspended straps, coloured bags, and slim brass wall standards.
      const rack=m+s*2.85;
      fit(rack,6.47,0,.56,4.76,.36,linen,'smooth');
      fit(rack+s*.22,6.47,.36,.09,4.76,2.33,plum,'smooth');
      fit(rack,6.47,2.56,.47,4.76,.055,LANTERN);
      for(let i=0;i<6;i++){
        const r=4.52+i*.77;
        fit(rack, r,.36,.045,.033,2.2,brass);
        for(let j=0;j<2;j++){
          const y=.64+j*.91;
          fit(rack,r,y,.26,.49,.36,[rose,sage,ink,linen][(i+j)%4]);
          for(const d of [-.14,.14])fit(rack,r+d,y+.36,.033,.035,.21,brass);
          fit(rack,r,y+.55,.033,.31,.035,brass);
          fit(rack-s*.14,r,y+.22,.03,.095,.06,brass);
        }
      }
      const [rx,rz]=spot(rack,6.47);
      if(store)store.add(solid(offset.x+rx,offset.z+rz,.28,2.38,yaw,
        offset.y+base+deck+.36,offset.y+base+deck+2.62,'smooth',{id:'valley-b575/rack-'+s,noGrip:true}));
      fit(m+s*1.4,6.31,3.33,.095,6.31,.11,plum);
      for(const r of [3.65,5.28,6.91,8.54])fit(m+s*1.4,r,3.26,.21,.24,.08,LANTERN);
      for(let i=0;i<3;i++){
        const a=c+(i-1)*.31;
        fit(a,3.52,.74,.26,.28,.21+i*.11,[rose,plum,sage][i]);
        fit(a,3.52,.92+i*.11,.27,.29,.025,brass);
      }
    }
    // Jewellery tray island and a wall bench with an indoor stand return.
    fit(m,6.08,0,1.02,1.66,.86,oak,'smooth');
    fit(m,6.08,.86,1.02,1.66,.05,brass);
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const a=m+s*.23,r=5.51+j*.38;
      fit(a,r,.91,.42,.34,.04,plum);
      for(const d of [-.08,.08])fit(a+d,r,.95,.046,.19,.02,j%2?brass:linen);
    }
    for(let i=0;i<8;i++)fit(m+(i-3.5)*.76,6.37,.002,.008,6.99,.003,oak);
    fit(m,8.88,0,2.78,.82,.39,plum,'thing');
    fit(m,8.88,.39,2.78,.82,.13,rose);
    fit(m,9.24,.52,2.78,.1,.42,rose,'smooth');
    const [sx,sz]=spot(m,8.88);
    const bench=new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(sx,base+deck,sz);
    parent.addEventListener('added',()=>addBench(parent,bench,offset,room));
  }
  // The counter sits north of the open food court. Westfield directory,
  // Checkle Valley Fair menu views. Service depth and prep area inferred.
  {
    const {startR,endR,backR,axis:m,sill:t,halfGap:gap,join,lower}=ruby;
    const w=endR-startR,d=join-backR,walnut='#42302f',tile='#393738',metal='#afb2ad';
    for(let i=0;i<2;i++){
      const [x,z]=lower[i],[u,v]=lower[i+1],length=Math.hypot(u-x,v-z);
      const angle=-Math.atan2(v-z,u-x),X=(x+u)/2,Z=(z+v)/2;
      box(X,base+2.11,Z,length,5.42,.16,angle,cream);
      if(store)store.add(solid(offset.x+X,offset.z+Z,length/2,.08,angle,
        offset.y+base-.6,offset.y+base+deck-.22,'smooth',{id:'valley-below-ruby-'+i,noGrip:true}));
    }
    block(m,(backR+join)/2,deck-.22,w,d,.22,cream,'floor');
    guard(hi,startR,-3.34);
    guard(endR,journeys.eastJ,-3.34);
    for(const s of [-1,1]){
      const edge=m+s*w/2,jamb=m+s*gap;
      fit(edge,(t+join)/2,0,.09,join-t,1.12,brass,'smooth');
      glass(Math.min(edge,jamb),Math.max(edge,jamb),t,deck,2.7);
      fit((edge+jamb)/2,t,0,w/2-gap,.13,.1,metal,'smooth');
      for(const a of [edge,jamb])fit(a,t,0,.065,.15,2.7,metal,'smooth');
      fit(m+s*2.33,-9.93,3.32,.13,6.52,.09,LANTERN);
    }
    fit(m,t,2.7,w,.21,.81,walnut,'smooth');
    for(const r of [t-.26,t+.26])fit(m,r,.007,2*gap,.1,.012,yellow);
    // Charcoal floor with pale stagger-free grout, warm white stone service
    // top and separate glass food shield. Keep both prep returns open.
    fit(m,(backR+t)/2,.002,w,t-backR,.008,tile);
    for(let i=1;i<12;i++)fit(startR+i*w/12,(backR+t)/2,.011,.012,t-backR,.003,'#827976');
    for(let i=1;i<10;i++)fit(m,backR+i*(t-backR)/10,.011,w,.012,.003,'#827976');
    fit(m,-10.63,0,5.94,.98,.91,walnut,'smooth');
    fit(m,-10.63,.91,5.94,.98,.1,cream,'smooth');
    for(let i=0;i<23;i++){
      const a=m-2.75+i*.25;
      fit(a,-10.128,.12,.018,.022,.42+.27*Math.sin(i*.51),brass);
    }
    glass(m-2.93,m+2.93,-10.28,deck+1.01,.57);
    fit(m,-10.28,1.56,5.94,.06,.04,metal);
    for(const a of [-2.93,0,2.93])fit(m+a,-10.28,1.01,.04,.05,.57,metal);
    for(let i=0;i<8;i++){
      const a=m-2.52+i*.72;
      fit(a,-10.7,1.01,.65,.61,.055,metal);
      fit(a,-10.7,1.066,.56,.53,.025,['#b96535','#d8b962','#80924b','#dec9a3'][i%4]);
    }
    fit(m,-13.09,0,7.7,.83,.97,metal,'smooth');
    fit(m,-13.09,.97,7.7,.83,.07,cream);
    fit(m,-13.48,1.04,7.7,.08,1.3,'#ddd3c6');
    for(const s of [-1,1]){
      fit(m+s*2.97,-13.27,1.57,1.4,.43,.055,walnut);
      for(let j=-1;j<=1;j++)fit(m+s*2.97+j*.39,-13.26,1.63,.17,.19,.43,'#be8b54');
    }
    for(const a of [-2,0,2]){
      fit(m+a,-12.53,2.27,1.95,.11,.98,walnut);
      fit(m+a,-12.46,3.09,1.7,.04,.046,LANTERN);
      for(let n=0;n<5;n++)fit(m+a-.29,-12.462,2.39+n*.13,1.06,.026,.024,cream);
      fit(m+a+.59,-12.46,2.42,.51,.03,.52,a===0?'#b1472d':'#c99352');
    }
    // Gallery seating outside the pickup line. The indoor seat API restores
    // the walking approach on Stand without dropping to Level 1.
    fit(m-3.6,-5.02,0,.76,2.18,.39,walnut,'thing');
    fit(m-3.6,-5.02,.39,.76,2.18,.13,'#a45e45');
    fit(m-3.92,-5.02,.52,.11,2.18,.43,walnut,'smooth');
    const [sx,sz]=spot(m-3.6,-5.02);
    const bench=new T.Matrix4().makeRotationY(yaw+Math.PI/2);
    bench.scale(new T.Vector3(2.18/2.78,1,1)).setPosition(sx,base+deck,sz);
    parent.addEventListener('added',()=>addBench(parent,bench,offset,room));
  }
  sheet(panes,parent,parts);
}

function westSigns({spot,dx,dz,bays,flights,deck,garage,journeys,unit,ruby},kit){
  const [rx,rz]=spot(ruby.axis,ruby.sill+.15);
  guide(kit,'RUBY THAI',rx,rz,-dz,dx,kit.base+.035+deck+3.08,3.92,.02);
  const [ax,az]=spot(unit.centerA,unit.sillA-.15);
  guide(kit,'B-575',ax,az,dz,-dx,kit.base+.035+deck+3.04,2.4,.02);
  const [jx,jz]=spot(journeys.mid,journeys.door-.15);
  guide(kit,'JOURNEYS',jx,jz,dz,-dx,kit.base+.035+deck+3.08,3.82,.02);
  const [gx,gz]=spot(garage.mid,-.15);
  guide(kit,'GARAGE',gx,gz,dz,-dx,kit.base+.035+deck+3.06,3.6,.02);
  for(const [level,rows] of bays.entries())for(const [a,b,name] of rows){
    const [x,z]=spot((a+b)/2,-.15);
    guide(kit,name,x,z,dz,-dx,kit.base+.035+level*deck+3.05,Math.min(5,b-a-.25),.023);
  }
  for(const [toe,head,far] of flights){
    const [x,z]=spot((head+far)/2,-3.34);
    guide(kit,'↑  2',x,z,-dz,dx,kit.base+deck-.11,1.2,.04);
  }
}

// Forest Avenue east of the Prada corner. Match the photographed pale
// hanging stone box, bronze reveal and black frame to the actual steps
// in OSM way 24221344. No current tenant attribution or new exit.
// https://www.sanjose.org/listings/westfield-valley-fair
function forestEast(kit,edge){
  const {x,z,u,v,l,base,store,offset,parent}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const {p,band}=surface(x,z,dx,dz,kit);
  const chalk='#eeeae2',ink='#252832',sand='#d7ccba',brass='#a58859';
  function slab(a,y,w,h,d,t,c){band(a,base+y,d,w,h,t,c)}
  function contact(name,a,width,depth,lo,hi,center=depth/2){
    if(!store)return;
    const [X,,Z]=p(a,base,center);
    store.add(solid(offset.x+X,offset.z+Z,width/2,depth/2,yaw,
      offset.y+base+lo,offset.y+base+hi,'smooth',
      {id:'valley-north/east-'+edge+'-'+name,noGrip:true}));
  }
  const mid=l/2;
  if(edge===53){
    // The far-left edge of Commons 1585 shows a projecting light fascia
    // below an open metal screen. Stay overhead on the mapped return.
    const span=l-.62,depth=1.42,start=.31;
    // Commons 1585, lower row under the eastern terrace. The original
    // solid perimeter is the back of each shadow box, never a new door.
    const pitch=span/4,panes=miniature(),ranges=[];
    for(let j=0;j<=4;j++){
      const a=start+j*pitch;
      const [X,,Z]=p(a,base,.51);
      const toe=kit.ground(X,Z)-base-.16;
      slab(a,(4.187+toe)/2,.42,4.187-toe,.48,.94,'#3d4248');
      contact('pier-'+j,a,.42,.95,toe,4.187);
      slab(a,(1.22+toe)/2,.56,1.22-toe,.55,1.09,'#464546');
      for(let k=0;k<9;k++)
        slab(a,.155+.12*k,.566,.106,1.102,.029,k%3===0?'#5e5a55':'#504d49');
      slab(a,1.255,.604,.092,.57,1.138,'#b9b3a8');
      contact('plinth-'+j,a,.604,1.14,toe,1.301);
      if(j===4)break;
      const c=a+pitch/2,w=pitch-.44;
      slab(c,2.04,w,3.95,.088,.133,'#192329');
      slab(c,4.49,w,.96,.288,.565,'#c2c0b8');
      slab(c,3.96,w,.106,.31,.61,'#303339');
      contact('lintel-'+j,c,w,.62,3.907,4.97);
      slab(c,.235,w,.45,.278,.53,'#494746');
      slab(c,.483,w,.065,.302,.59,'#a9a396');
      for(let k=0;k<3;k++){
        const center=c+(k-1)*w/3;
        slab(center,2.2,w/3-.086,3.23,.185,.045,
          ['#27333a','#1b2830','#35424a'][(j+k)%3]);
        slab(center,3.44,w/3-.09,.12,.28,.21,'#151d23');
        panes.surface(1,1,(s,t)=>[...p(center+(s-.5)*(w/3-.045),base+.52+3.38*t,.507),
          t?0x91a6b4:0x58727f],false);
        ranges.push({id:'valley-north/arcade-'+j+'-'+k,first:ranges.length*6,count:6,
          kind:'tinted',glass:true,estimated:true,collision:'solid',visibility:.71,lightSource:false});
      }
      for(let k=0;k<=3;k++)slab(a+.22+k*w/3,2.2,.046,3.42,.486,.086,ink);
      contact('case-'+j,c,w,.535,.014,3.907);
    }
    const windows=sheet(panes,parent,ranges);
    windows.material.opacity=.29;
    Object.assign(windows.userData.glazing,{visibility:.71,revision:'forest-arcade-1',
      evidence:'Commons 1585, shadowed Forest Avenue bays. Pane divisions inferred.'});
    // Carry the shaded soffit between the deep posts. The end returns
    // step out over the stone shoes rather than crossing the footway.
    for(let j=0;j<4;j++){
      const a=start+(j+.5)*pitch,w=pitch-.42;
      slab(a,4.8725,w,.195,.916,1.81,'#797774');
      slab(a,4.735,w,.23,1.745,.19,'#ccc8bf');
      slab(a,4.69,w,.075,1.592,.108,'#363639');
      contact('shade-'+j,a,w,1.84,4.775,4.97);
      contact('lip-'+j,a,w,.19,4.62,4.85,1.745);
      for(let m=0;m<4;m++){
        const beam=a+(m-1.5)*w/4;
        slab(beam,4.701,.079,.148,1.071,1.072,'#494948');
        contact('joist-'+j+'-'+m,beam,.079,1.072,4.627,4.775,1.071);
      }
    }
    for(let j=0;j<=4;j++){
      const a=start+j*pitch;
      slab(a,4.7055,.42,.529,.925,1.81,'#363a40');
      slab(a,4.314,.42,.254,.657,1.274,'#47494b');
      contact('capital-'+j,a,.42,1.81,4.441,4.97,.925);
      contact('knee-'+j,a,.42,1.274,4.187,4.441,.657);
    }
    slab(mid,5.41,span,.68,depth/2,depth,'#d5d2c9');
    slab(mid,5.79,span,.08,.74,1.48,'#666368');
    slab(mid,5.02,span,.1,.69,1.38,'#676562');
    contact('terrace',mid,span,1.48,4.97,5.83);
    for(let j=0;j<=8;j++){
      const a=start+span*j/8;
      slab(a,6.57,.092,1.62,1.32,.115,ink);
      slab(a,5.11,.162,.43,.72,1.41,'#454649');
      contact('corbel-'+j,a,.162,1.42,4.895,5.325);
      if(j===8)continue;
      for(let m=1;m<10;m++)
        slab(a+m*span/80,6.57,.036,1.38,1.32,.048,'#393e42');
    }
    for(const y of [5.91,7.26,7.38])slab(mid,y,span+.09,.068,1.32,.133,ink);
    contact('fence',mid,span+.09,.133,5.76,7.414,1.32);
    for(const s of [-1,1]){
      const a=mid+s*span/2;
      for(let j=1;j<=7;j++)slab(a,6.57,.052,1.38,1.32-j*.164,.038,ink);
      for(const y of [5.91,7.26,7.38])slab(a,y,.09,.068,.66,1.32,ink);
      contact('return-'+s,a,.09,1.32,5.875,7.414);
    }
    return;
  }
  slab(mid,6.8,l,14.4,.035,.064,chalk);
  slab(mid,13.93,l,.26,.19,.38,ink);
  if(edge===46){
    // Deep side return visible looking east from the canopy.
    slab(mid,5.21,l,10.55,.086,.064,'#b7af9f');
    slab(mid,10.52,l,.26,.19,.38,ink);
    for(let i=1;i<6;i++)slab(mid,i*1.75,l,.022,.121,.012,'#897f70');
    return;
  }
  if(edge===47){
    const span=l-1.04;
    slab(mid,5.15,l,10.65,.102,.065,ink);
    slab(mid,10.51,l+.08,.28,.284,.57,ink);
    // Suspended limestone panels, alternating grain and recessed joints.
    slab(mid,7.02,span,6.5,.274,.28,'#978e82');
    const tones=['#dcd0bc','#e4dacb','#ded4c3','#d8cdbd','#e7dccc'];
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const a=.52+span*(i+.5)/5;
      slab(a,3.77+(j+.5)*1.625,span/5-.018,1.607,.445,.075,tones[(2*i+j)%5]);
    }
    slab(mid,3.77,span,.09,.306,.37,'#c0ad8d');
    slab(mid,3.71,span-.44,.035,.426,.058,LANTERN);
    contact('stone',mid,span,.49,3.69,10.27);
    // A shallow display recess shares the closed store perimeter.
    // The two narrow end lights flank a much darker central panel.
    const panes=miniature(),parts=[];
    slab(mid,1.89,span,3.68,.157,.039,'#403831');
    for(const s of [-1,1]){
      slab(mid+s*(span/2-.47),1.84,.94,3.78,.262,.21,sand);
      slab(mid+s*1.86,1.92,.92,3.21,.189,.023,'#91aba4');
      slab(mid+s*1.86,.55,.8,.53,.251,.105,'#cdb796');
      slab(mid+s*1.86,3.45,.81,.068,.251,.068,LANTERN);
      slab(mid+s*.21,1.51,.038,.88,.346,.045,brass);
    }
    const cuts=[-2.38,-1.37,0,1.37,2.38];
    for(const a of cuts)slab(mid+a,1.89,.074,3.54,.29,.098,brass);
    for(let i=0;i<4;i++){
      const a=mid+cuts[i]+.037,w=cuts[i+1]-cuts[i]-.074;
      panes.surface(1,1,(s,t)=>[...p(a+s*w,base+.22+t*3.39,.316),0x9cb9bd],false);
      parts.push({id:'valley-north/east-47-pane-'+i,first:6*i,count:6,glass:true,
        kind:'tinted',visibility:.885,lightSource:false,collision:'solid',estimated:true});
    }
    const glazing=sheet(panes,parent,parts);
    Object.assign(glazing.userData.glazing,{revision:'forest-east-1',evidence:'Forest Avenue pale bay, Commons 1585'});
    slab(mid,.16,span,.18,.246,.235,'#69645c');
    contact('display',mid,span,.37,-.25,3.69);
    slab(mid,13.42,span+.22,.16,.456,.91,ink);
    for(let i=0;i<=8;i++)slab(mid+span*(i-4)/8,13.22,.077,.24,.43,.82,'#464441');
    return;
  }
  // The next projection is a pale stair-height tower with a narrow
  // vertical strip, a dark waist and a low service plinth. Its returns
  // terminate at the two changes of plane on the original ring.
  if(edge<=50){
    const front=edge===49;
    const slot=front?l*.71:l/2;
    slab(mid,2.69,l,5.86,.092,.062,'#928f87');
    slab(mid,5.56,l,.31,.158,.312,ink);
    slab(mid,9.64,l,7.86,.084,.046,'#e4dfd5');
    slab(mid,9.48,l,.033,.114,.012,'#b5b1a7');
    slab(mid,13.72,l,.18,.168,.32,'#575557');
    if(!front)return;
    const glass=miniature();
    slab(slot,9.15,.82,7.39,.121,.027,'#191f25');
    for(const s of [-1,1])slab(slot+s*.426,9.15,.103,7.51,.198,.192,chalk);
    for(let i=0;i<4;i++)slab(slot,5.63+i*2.35,.78,.055,.184,.093,ink);
    glass.surface(1,1,(i,j)=>[...p(slot+(i-.5)*.74,base+5.64+j*7.06,.152),0x719cae],false);
    const window=sheet(glass,parent,[{id:'valley-north/tower-strip',first:0,count:6,
      glass:true,kind:'tinted',visibility:.885,lightSource:false,estimated:true,collision:'solid'}]);
    Object.assign(window.userData.glazing,{revision:'forest-tower-1',evidence:'Commons 1585, tower beside pale bay'});
    contact('strip',slot,.96,.294,5.4,12.95);
    // Low, screened service opening in the photographed base.
    const vent=l*.31;
    slab(vent,1.19,3.42,2.24,.154,.058,'#40484b');
    for(let i=0;i<15;i++)slab(vent,.24+i*.136,3.27,.067,.217,.093,'#686e70');
    for(const s of [-1,1])slab(vent+s*1.69,1.19,.078,2.24,.214,.1,'#aaa79e');
    contact('screen',vent,3.47,.264,-.18,2.31);
    // Exposed silver pipe bank immediately beside the low grille.
    // Silhouette only. Individual fittings are inferred from the photograph.
    const pipeAt=.66;
    slab(pipeAt,.11,1.03,.39,.35,.65,'#8c8a81');
    for(let i=0;i<3;i++){
      const a=pipeAt+(i-1)*.31,hi=[1.32,1.75,1.53][i];
      slab(a,hi/2,.086,hi,.453,.088,'#6e7577');
      slab(a,hi,.085,.094,.275,.436,'#8f999d');
      slab(a,hi-.34,.207,.225,.487,.177,'#747d83');
      slab(a,hi-.34,.14,.15,.581,.029,'#bfc1bb');
      for(const h of [.43,hi-.58,hi-.12])
        slab(a,h,.136,.073,.453,.127,'#485256');
      contact('riser-'+i,a,.215,.55,.29,hi+.05,.326);
    }
    contact('pipe-base',pipeAt,1.03,.675,-.085,.305);
    return;
  }
  // Recess immediately after the tower. The outboard steel frame
  // shades a set-back dark elevation. No new balcony or exit surface.
  const graphite='#505157',steel='#24282d';
  slab(mid,3.11,l,6.98,.092,.05,graphite);
  slab(mid,6.64,l,.28,.239,.47,'#a09d92');
  if(edge===52)return;
  slab(mid,3.85,l-.72,.31,.348,.695,chalk);
  slab(mid,1.68,2.01,3.52,.154,.06,'#35383b');
  for(let i=0;i<3;i++)slab(mid,1.08+i*.88,1.93,.03,.189,.018,'#606368');
  contact('service',mid,2.01,.198,-.12,3.44);
  contact('hood',mid,l-.72,.696,3.695,4.005);
  slab(mid,8.49,l-.25,3.38,.128,.054,'#4e555c');
  for(const s of [-1,1]){
    const post=mid+s*(l/2-.4);
    slab(post,8.88,.19,4.32,1.24,.205,steel);
    slab(post,10.94,.22,.29,.725,1.45,steel);
    slab(post,6.84,.22,.26,.725,1.45,steel);
    contact('post-'+s,post,.19,.205,6.72,11.04,1.24);
    contact('arm-'+s,post,.22,1.45,10.795,11.085);
    contact('base-'+s,post,.22,1.45,6.71,6.97);
  }
  // The blue glass guard spans between the two steel frames above
  // the service recess. Its projecting stone apron supports the shoes.
  slab(mid,6.65,l-.54,.36,.78,1.55,'#b6ad9c');
  slab(mid,6.39,l-.68,.17,.71,1.41,'#77756e');
  contact('apron',mid,l-.54,1.56,6.305,6.83);
  const guard=miniature(),panels=[],clear=l-1.02;
  for(let i=0;i<4;i++){
    const a=.51+i*clear/4,w=clear/4;
    guard.surface(1,1,(s,t)=>[...p(a+.015+(w-.03)*s,base+6.9+1.13*t,1.33),
      t?0x90c1d0:0x598192],false);
    panels.push({id:'valley-north/recess-glass-'+i,first:i*6,count:6,
      glass:true,kind:'tinted',visibility:.58,estimated:true,collision:'solid',lightSource:false});
    slab(a+w/2,6.898,w-.012,.136,1.33,.14,'#56595c');
  }
  const screen=sheet(guard,parent,panels);
  screen.material.opacity=.42;
  Object.assign(screen.userData.glazing,{visibility:.58,revision:'forest-recess-1',
    evidence:'Commons 1585, clear guard beyond tower'});
  slab(mid,8.05,clear,.052,1.33,.068,'#333e44');
  contact('guard',mid,clear,.14,6.83,8.076,1.33);
  slab(mid,11.08,l,.18,.73,1.46,steel);
  contact('sunshade',mid,l,1.46,10.99,11.17);
  for(let i=0;i<7;i++)slab(.54+i*(l-1.08)/6,10.93,.075,.115,.715,1.38,'#64615d');
}

function wall(b,kit){
  const {i,x,z,u,v,l,base}=kit;
  const raw=i-b.campusArt.first;
  if(raw>=46&&raw<=53)return forestEast(kit,raw);
  if(raw>=4&&raw<=8)return;
  // The district queues the structural return walls before this callback.
  if(raw>=18&&raw<=21)return;
  // Preserve the bare structural returns at both ends of the short bend.
  if(raw>=22&&raw<=30)return;
  // The north-facing recess replaces the bend, retaining both end fragments.
  if(raw>=38&&raw<=40)return;
  const edge=raw>40?raw-19:raw>30?raw-16:raw>8?raw-4:raw;
  const k=edge>=13?edge-8:edge;
  if(edge>=6&&edge<=12)return salesRoom(kit,edge);
  if(edge===5||edge===13)salesRoom(kit,edge);
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  if(k<0||k>=16)return forestSkin(b,kit,k);
  forestSkin(b,kit,k);
  // Dark stone side panels, pale ceiling trim. The end walls bound this draft.
  const long=k===0||k===15;
  band(l/2,base+2.46,.025,l,5.87,.05,long?'#454448':stone);
  band(l/2,base+.15,.055,l,.28,.06,'#706959');
  if(k===15&&b.campusArt.frontage)pradaWindow(kit,b.campusArt.frontage);
  band(l/2,base+5.16,.08,l,.46,.18,'#f3efe6');
  if(long)for(let j=1;j<l/2;j++)band(j*2,base+2.5,.06,.025,4.9,.024,'#88817b');
  if(k===3||k===10)guide(kit,k===3?'Forest Avenue →':'← Forest Avenue',(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+1.85,2.9);
  // From either outer span, the way back is through the T. Put these
  // on the south wall, clear of the turn and facing into the walk.
  if(k===1){
    guide(kit,'Burberry ↓',(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+2.95,3.2);
  }
  if(k===4||k===7||k===9){
    const label=k===4?'← Forest Avenue via junction':'Forest Avenue via junction →';
    guide(kit,label,(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+2.5,5.4);
  }
  if(k===0){
    portal(b,kit);
    westSigns(b.campusArt.arcade,kit);
    const [U,V]=b.rim[0][kit.i+42];
    kit.quad([u,base+5.33,v],[U,base+5.33,V],[U,base+ceiling,V],[u,base+ceiling,v],'#f5f1e8');
  }
}

function portal(b,kit){
  const {parent,base,offset,store}=kit;
  const [x,z]=b.rim[0][kit.i],[u,v]=b.rim[0][kit.i+43];
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const width=b.campusArt.width,side=(l-width)/2,head=3.1;
  const [cx,,cz]=p(l/2,base,0);
  b.doors.push({id:b.campusArt.entryId,y:base+thresholdRise,x:cx,z:cz,length:width,normal:Math.atan2(dz,-dx),primary:true});
  // The glazed entrance faces north. Mount the return label facing
  // south toward the corridor, above the clear opening.
  guide(kit,'Forest Avenue exit',cx,cz,-dz,dx,base+3.47,3.4);
  const projection=coverDepth;
  const panes=miniature(),components=[];
  function pane(name,a,c,lo,hi){
    const id='valley-north/'+name;
    components.push({id,first:components.length*6,count:6,glass:true,kind:'tinted',
      visibility:.885,transmission:null,estimated:true,lightSource:false,collision:'solid'});
    panes.surface(1,1,(i,j)=>[...p(a+i*(c-a),base+lo+j*(hi-lo),0),0x94c5db],false);
    if(!store)return;
    const [px,,pz]=p((a+c)/2,base,0);
    store.add(solid(offset.x+px,offset.z+pz,(c-a)/2,.045,-Math.atan2(dz,dx),
      offset.y+base+lo,offset.y+base+hi,'smooth',{noGrip:true,id}));
  }
  // https://www.instagram.com/reel/Dct120jAUSj/ (2026 review, capture
  // undated). Medium confidence dark recessed glass below the pale tower.
  // Low confidence estimated shoe, gasket and jamb sections. Keep the
  // entire center span clear on both faces, including the solid contacts.
  const shoe=.115,gasket=.018,jamb=.065;
  for(const [name,start] of [['west',0],['east',l-side]]){
    const mid=start+side/2,foot=base+thresholdRise;
    band(mid,foot+shoe/2,0,side,shoe,.145,frameColor);
    band(mid,foot+shoe+gasket/2,0,side,gasket,.095,'#24292c');
    const lo=thresholdRise+shoe+gasket;
    for(const a of [start+jamb/2,start+side-jamb/2]){
      band(a,base+(lo+head)/2,0,jamb,head-lo,.12,frameColor);
      if(store){
        const [px,,pz]=p(a,base,0);
        store.add(solid(offset.x+px,offset.z+pz,jamb/2,.06,-Math.atan2(dz,dx),
          offset.y+base+lo,offset.y+base+head,'smooth',{id:'valley-north/'+name+(a<mid?'-left':'-right'),noGrip:true}));
      }
    }
    pane(name,start+jamb,start+side-jamb,lo,head);
    if(store){
      const [px,,pz]=p(mid,foot,0);
      store.add(solid(offset.x+px,offset.z+pz,side/2,.0725,-Math.atan2(dz,dx),
        offset.y+foot,offset.y+foot+shoe+gasket,'smooth',{id:'valley-north/'+name+'-shoe',noGrip:true}));
    }
  }
  pane('transom',0,l,head,5.4);
  const glass=sheet(panes,parent,components);
  Object.assign(glass.userData.glazing,{revision:'valley-north-2',lightSource:false,
    evidence:'Forest Avenue canopy, San Jose and Flickr oblique views'});
  for(const a of [side-.035,l-side+.035]){

    band(a,base+(head+5.4)/2,0,.045,5.4-head,.08,frameColor);
  }
  // Close the space above the transom on the hall side as well.
  band(l/2,base+6.98,-.06,l,3.24,.10,'#ede8dc');
  // Keep the rib undersides at the modeled clear head. The canopy
  // projects north from the transom, with no backing across the panes.
  const canopy=[],yaw=-Math.atan2(dz,dx);
  function member(name,a,lo,d,w,h,depth,tint){
    const id='valley-north/canopy-'+name;
    const center=p(a,base+lo+h/2,d);
    const part={id,center,yaw,size:[w,h,depth],estimated:true,
      glass:false,lightSource:tint===LANTERN,collision:'solid'};
    canopy.push(part);
    band(a,center[1],d,w,h,depth,tint);
    if(store)store.add(solid(offset.x+center[0],offset.z+center[2],w/2,depth/2,yaw,
      offset.y+base+lo,offset.y+base+lo+h,'smooth',{id,noGrip:true}));
  }
  // Vertical channel glass over the transom, dark coping and staggered
  // pale returns. Keep all opaque infill above the existing glazing.
  member('lantern-back',l/2,5.4,.09,l,8.64,.15,'#608997');
  // The blue vertical screen descends almost to the awning. The lowest
  // tier is translucent over the existing transom, with no opaque back.
  const channels=miniature(),flutes=[],moduleWidth=l/8;
  for(let j=0;j<8;j++){
    const a=(j+.5)*moduleWidth;
    member('channel-'+j,a,5.4,.20,moduleWidth-.018,8.19,.085,
      ['#6696a9','#8dbac1','#6997aa','#79adbc'][j%4]);
    member('fin-'+j,j*moduleWidth+.012,3.51,.185,.024,10.08,.34,'#547984');
    for(let level=0;level<4;level++){
      const bottom=[3.51,5.4,8.11,10.86][level],top=[5.4,8.11,10.86,13.59][level];
      const id='valley-north/flute-'+j+'-'+level;
      channels.surface(4,1,(s,t)=>{
        const bow=4*s*(1-s);
        return [...p(j*moduleWidth+.026+s*(moduleWidth-.032),
          base+bottom+.012+(top-bottom-.024)*t,.277+.079*bow),
          [0x468091,0x92cfde,0xc3e4df,0x8ac3d3,0x507d91][Math.round(4*s)]];
      },false);
      flutes.push({id,first:24*flutes.length,count:24,glass:true,kind:'tinted',
        visibility:.51,estimated:true,collision:'solid',lightSource:false});
      if(store){
        const [X,,Z]=p(a,base,.318);
        store.add(solid(offset.x+X,offset.z+Z,moduleWidth/2,.038,yaw,
          offset.y+base+bottom,offset.y+base+top,'smooth',{id,noGrip:true}));
      }
      if(level)member('wash-'+j+'-'+level,a,bottom+.039,.258,moduleWidth-.085,.061,.019,LANTERN);
    }
  }
  const veil=sheet(channels,parent,flutes);
  veil.material.opacity=.49;
  Object.assign(veil.userData.glazing,{revision:'forest-channel-1',visibility:.51,
    evidence:'Forest Avenue north elevation, Commons 1585 and Visit San Jose'});
  for(const h of [3.51,5.4,8.11,10.86,13.59])
    member('rail-'+h,l/2,h-.026,.202,l,.052,.36,frameColor);
  member('coping',l/2,13.76,.22,l+.42,.33,.73,'#232631');
  // Park the pair of sliding glass leaves in the sidelight pockets.
  // Their contacts stay entirely outside the clear opening.
  for(const s of [-1,1]){
    const a=l/2+s*(width/2+.058);
    member('stile-'+s,a,.12,.11,.052,head-.12,.062,'#29272a');
    member('pull-'+s,a,1.02,.19,.041,.78,.064,'#c9af83');
    member('safety-'+s,a+s*.27,1.39,.083,.55,.055,.014,'#e9e2d7');
  }
  // Forest Avenue: the projecting glass cover bears on two dark posts.
  // Keep its leading edge on the same plan datum as the sidewalk flare.
  // https://www.sanjose.org/listings/westfield-valley-fair
  const skylight=miniature(),lights=[];
  function panel(name,q,tint,opacity){
    const id='valley-north/canopy-'+name;
    lights.push({id,first:lights.length*6,count:6,glass:true,kind:'tinted',
      visibility:1-opacity,estimated:true,collision:'solid',lightSource:false});
    skylight.surface(1,1,(i,j)=>[...q(i,j),tint],false);
  }
  const glassY=head+.114;
  for(let j=0;j<4;j++){
    const a=j*l/4+.03,w=l/4-.06;
    panel('roof-'+j,(i,k)=>p(a+w*i,base+glassY,.055+k*(projection-.15)),0x82b5ba,.34);
    if(store){
      const [px,,pz]=p(a+w/2,base,(projection-.04)/2);
      store.add(solid(offset.x+px,offset.z+pz,w/2,(projection-.15)/2,yaw,
        offset.y+base+glassY-.018,offset.y+base+glassY+.018,'smooth',
        {id:'valley-north/canopy-roof-'+j,noGrip:true}));
    }
  }
  const roofGlass=sheet(skylight,parent,lights);
  roofGlass.material.opacity=.34;
  Object.assign(roofGlass.userData.glazing,{revision:'forest-roof-1',visibility:.66,
    evidence:'Forest Avenue glazed canopy, Visit San Jose and Commons 1585'});
  member('ledger',l/2,head,.0275,l,.18,.055,frameColor);
  for(let j=0;j<=4;j++){
    const a=j*l/4;
    member('rib-'+j,a,head,projection/2,.06,.16,projection,'#263138');
    for(const d of [.45,1.34])member('recess-'+j+'-'+d,a,head-.012,d,.05,.012,.084,LANTERN);
  }
  for(const s of [-1,1]){
    const a=l/2+s*1.83,d=projection-.19;
    const [px,,pz]=p(a,base,d);
    const toe=kit.ground(px,pz)-base+.04;
    member('pier-'+s,a,toe,d,.17,head-toe,.19,'#2a2d30');
    member('foot-'+s,a,toe,d,.245,.18,.245,'#64676a');
    member('capital-'+s,a,head-.16,d,.24,.16,.34,frameColor);
    member('reveal-'+s,a-.06*s,toe+.18,d+.1,.018,head-toe-.34,.014,'#acaa94');
    member('edge-'+s,l/2+s*(l/2+.12),head+.04,projection/2,.24,.14,projection,'#263138');
  }
  // Forest Avenue daylight and dusk views show freestanding bright
  // lettering on the leading edge. Leave the transom visible between letters.
  const script=document.createElement('canvas');
  script.width=1024;script.height=256;
  const ink=script.getContext('2d');
  ink.font='italic bold 224px Georgia, "Times New Roman", serif';
  ink.textAlign='center';
  ink.lineJoin='round';
  ink.translate(512,180);
  ink.rotate(-.037);
  ink.scale(942/ink.measureText('Westfield').width,1);
  ink.strokeStyle='#25303b';
  ink.lineWidth=11;
  ink.strokeText('Westfield',-3,7);
  const silver=ink.createLinearGradient(0,-169,0,38);
  silver.addColorStop(0,'#fffef3');
  silver.addColorStop(.56,'#d1e2ef');
  silver.addColorStop(1,'#fff9e7');
  ink.fillStyle=silver;
  ink.fillText('Westfield',0,0);
  const lettering=new T.CanvasTexture(script);
  lettering.colorSpace=T.SRGBColorSpace;
  const crest=new T.Mesh(new T.PlaneGeometry(3.65,.9125),
    new T.MeshBasicMaterial({map:lettering,alphaTest:.26,side:T.DoubleSide}));
  crest.name='Westfield';
  crest.position.set(...p(l/2,base+head+.49,projection+.012));
  crest.rotation.y=yaw+Math.PI;
  Object.assign(crest.userData,{componentId:'valley-north/crest',estimated:true,glass:false,lightSource:false});
  parent.add(crest);
  for(let j=0;j<5;j++)member('letter-foot-'+j,l/2+(j-2)*.71,head+.16,projection-.048,.044,.17,.085,'#505960');
  member('fascia',l/2,head,projection-.0475,l+.5,.18,.095,'#293236');
  b.campusArt.canopy={revision:'forest-canopy-6',components:[...canopy,...lights,...flutes]};
}
