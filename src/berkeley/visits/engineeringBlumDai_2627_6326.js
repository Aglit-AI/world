// EFTO-4233. Google satellite 37.87535,-122.2580 and Oct 2025 Hearst
// panoramas iY4xklLayWUYA9rNw426Cg and jT-UlQRAPcsUlL1G1i8CPA.
// Bay widths, depths, glazing behind trees and course heights inferred.
// March 2025 Soule Rd panorama yxEzF3eXWBSHm4Z8JOSyNg. The south and
// east bay rhythms and unobserved door depths are estimates. Never replace
// an arrival, mapped room, surveyed height override or protected campus art.
import {replaceDefault,installed} from '../outline.js';

const sites=[
  {id:'campus-slot-12',name:'Sutardja Dai Hall (CITRIS)',height:28,door:0,
    outline:[[-60.3,-340.7],[-53.7,-316.2],[-56.9,-315.3],[-82.2,-308.2],[-73.7,-279.3],[-20.1,-294.1],[-21.3,-298.2],[-21.5,-299.3],[-17.7,-300.6],[-20.3,-309.2],[-23.6,-320.6],[-24.7,-320.3],[-26.9,-327.7],[-31.7,-343.8],[-36.4,-350.6],[-45.6,-346.3],[-45.4,-345.4],[-54.7,-343.5],[-54.4,-341.9]]},
  {id:'campus-slot-47',name:'Blum Hall',height:12.4,door:4,
    outline:[[-106,-319.4],[-106.9,-324.8],[-107.5,-328.5],[-108,-331.6],[-70,-337.8],[-68,-325.6]]}
];

function matches(h,s){
  const ring=h.rim?.[0];
  return h.name===s.name&&h.rim?.length===1&&ring.length===s.outline.length&&
    ring.every(([x,z],i)=>Math.hypot(x-s.outline[i][0],z-s.outline[i][1])<.08);
}

function wall(ring,i,side){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  const nx=side*dz,nz=-side*dx;
  return {x,z,dx,dz,nx,nz,length,yaw:-Math.atan2(dz,dx),
    at:(p,d)=>[x+dx*p+nx*d,z+dz*p+nz*d]};
}

// Every wall is solid except the same 2.6 m clear passage cut by draw.
// Distance to segments also handles re-entrant corners and the stepped court.
function blocked(walls,door,x,z){
  return walls.some(({x:a,z:c,dx,dz,length},i)=>{
    const p=(x-a)*dx+(z-c)*dz;
    if(i===door&&Math.abs(p-length/2)<1.3)return false;
    const m=Math.min(length,Math.max(0,p));
    return Math.hypot(x-a-m*dx,z-c-m*dz)<.32;
  });
}

// Registration is limited to untouched footprints. Surveyed campus records
// are managed separately by the district and must never be duplicated here.
export function apply(cell){
  return engineeringBlumDai(cell);
}

export function engineeringBlumDai(cell){
  const results=[];
  for(const site of sites){
    const candidates=cell.houses.filter(h=>matches(h,site));
    if(candidates.length!==1)continue;
    const h=candidates[0];
    if(h.entryEdge!=null&&h.entryEdge>=0&&h.entryEdge!==site.door)continue;
    if(installed(h)||h.reconstruction||h.entry||h.entryId||h.arrivalDoor||
       h.doors?.length||h.outlets?.length||h.mappedEntry||h.mountedFloor||
       h.styleInfo?.berkeley?.slot===47||h.front?.entrance!=null||
       (h.front?.i!=null&&h.front.i!==site.door)||h.model||h.draw||h.profile||
       h.surveyHeight||h.hidden||h.lift||h.part||h.planOnly||h.tiered||h.edited||
       h.reviewedShell||h.colonnade||h.mappedCanopy||h.mappedPost||
       (h.detailTier!=null&&h.detailTier!==4)||(h.coverageTier!=null&&h.coverageTier!==4))continue;
    const side=site.door===4?1:-1;
    const walls=h.rim[0].map((_,i)=>wall(h.rim[0],i,side));
    results.push(replaceDefault(cell,h,{id:site.id,height:site.height,
      draw:(b,kit)=>shell(b,kit,site,side),
      blockedAt:(x,z)=>blocked(walls,site.door,x,z)}));
  }
  return results;
}

function shell(b,{box,tri,quad,ground,parent,T},site,side){
  const ring=b.rim[0],blum=side===1,base=b.base;
  const panes=[];
  const wood=0x704e40,sand=0xb08e78,steel=0x4c4841;
  function glassSheet(a,c,h){
    const A=[a[0],a[1]+h,a[2]],C=[c[0],c[1]+h,c[2]];
    panes.push(...a,...c,...C,...a,...C,...A);
  }
  const edgeHeight=blum?[10.5,10.5,10.5,10.5,10.5,10.5]:
    [16,10,10,14,14,14,14,14,10,10,16,16,20,20,20,20,20,20,20];
  for(let i=0;i<ring.length;i++){
    const w=wall(ring,i,side);
    const {x,z,dx,dz,length,yaw}=w;
    const cap=base+edgeHeight[i],foot=base-7;
    const midpoint=length/2;
    const [mx,mz]=w.at(midpoint,0);
    const grade=ground(mx,mz);
    const floor=i===site.door?grade:Math.max(base,Math.min(grade,cap-6.6));
    const part=blum?wood:sand;
    function slab(l,r,lo,hi,back,face,color){
      if(r<=l||hi<=lo)return;
      const [a,c]=w.at((l+r)/2,(back+face)/2);
      box(a,(lo+hi)/2,c,r-l,hi-lo,face-back,yaw,color);
    }
    // Window holes are left in the shell. The sash sits behind the jambs.
    function sash(l,r,lo,hi,n,curtain=false){
      if(hi<=lo||r<=l)return;
      const pitch=(r-l)/n,t=curtain?.055:.078;
      const frame=curtain?0x66817b:0x503832;
      const pane=p=>[x+p*dx-.12*side*dz,lo,z+p*dz+.12*side*dx];
      glassSheet(pane(blum?r:l),pane(blum?l:r),hi-lo);
      for(let k=0;k<=n;k++){
        const p=l+k*pitch;
        slab(p-t,p+t,lo,hi,-.16,.08,frame);
      }
      const rows=curtain?Math.ceil((hi-lo)/1.7):3;
      for(let k=0;k<=rows;k++){
        const y=lo+(hi-lo)*k/rows;
        slab(l,r,y-.036,y+.036,-.12,.045,frame);
      }
      slab(l-.09,r+.09,lo-.11,lo,-.16,.19,curtain?steel:0x967964);
    }

    if(i===site.door){
      // Deep open vestibule. Side lights stop at the jambs, no glass across
      // the passage. The same edge and midpoint drive walking collision.
      const l=midpoint-1.3,r=midpoint+1.3,head=floor+3.2;
      slab(l,r,head,cap,-1.5,.04,part);
      for(const [a,c] of [[0,l],[r,length]]){
        slab(a,c,foot,floor+.18,-.32,.06,part);
        slab(a,c,head,head+.55,-.32,.06,part);
        sash(a,c,floor+.18,head,Math.ceil((c-a)/1.6),!blum);
        const n=blum?3:2;
        for(let j=0;j<n;j++){
          const p=a+j*(c-a)/n,q=a+(j+1)*(c-a)/n;
          const sill=head+1.15;
          slab(p,q,head+.55,sill,-.3,.12,part);
          slab(p,p+.3,sill,cap,-.3,.12,part);
          slab(q-.3,q,sill,cap,-.3,.12,part);
          slab(p+.3,q-.3,cap-.65,cap,-.3,.1,part);
          if(cap-.65>sill)sash(p+.3,q-.3,sill,cap-.65,blum?2:1,!blum);
        }
      }
      slab(l-.2,l,floor,head,-1.5,.08,steel);
      slab(r,r+.2,floor,head,-1.5,.08,steel);
      slab(l-.7,r+.7,head,head+.2,-1.5,1.65,steel);
      (b.doors??=[]).push({primary:true,x:mx,z:mz,normal:Math.atan2(w.nx,w.nz),
        y:grade,length:2.6,stockSill:grade});
      continue;
    }
    if(blum&&i===3){
      // West bank drops with the grade. The east end abuts the protected
      // arrival on edge 4, so nothing projects beyond this wall's ends.
      const split=length*.56;
      function shakes(l,r,lo,hi){
        slab(l,r,lo,hi,-.27,.015,wood);
        for(let j=Math.ceil(lo/.27);j*.27+.024<hi;j++)
          slab(l,r,j*.27,j*.27+.024,.014,.046,0x4d372f);
      }
      function bank(l,r,sill,groups,wide){
        const pitch=(r-l)/groups;
        slab(l,r,foot,sill-.53,-.28,.04,0x93877a);
        shakes(l,r,sill-.53,sill);
        const upper=sill+3.67,head=upper+1.96;
        const two=head<cap-.15;
        for(let j=0;j<groups;j++){
          const a=l+j*pitch,c=a+pitch;
          const margin=wide?.66:.41;
          shakes(a,a+margin,sill,two?head:sill+2.48);
          shakes(c-margin,c,sill,two?head:sill+2.48);
          sash(a+margin,c-margin,sill,sill+2.48,wide?4:3);
          if(two){
            shakes(a+margin,c-margin,sill+2.48,upper);
            sash(a+margin,c-margin,upper,head,3);
          }
        }
        shakes(l,r,two?head:sill+2.48,cap);
      }
      bank(0,split,base+1.75,4,true);
      bank(split,length,base+3.85,4,false);
      slab(0,length,cap-.27,cap,-.2,.48,0x483630);
      continue;
    }

    if(!blum&&i>=13){
      const plinth=base+3.55;
      slab(0,length,foot,plinth,-.32,.1,0x928c81);
      function panels(l,r,lo,hi,depth){
        slab(l,r,lo,hi,-.32,depth,sand);
        for(let y=plinth+.74;y<hi;y+=.74)if(y>lo+.02)
          slab(l,r,y-.019,y+.019,depth,depth+.012,0x806451);
      }
      if(i===18){
        sash(0,length,plinth,cap,4,true);
      }else if(i===14){
        const left=length*.38,right=length-.19,head=Math.min(plinth+5.7,cap-.3);
        panels(0,left,plinth,cap,.25);
        panels(right,length,plinth,cap,.25);
        panels(left,right,head,cap,.25);
        slab(left,right,plinth,head,-.32,-.18,0x635449);
        for(let k=0;k<24;k++){
          const p=left+(k+.5)*(right-left)/24;
          slab(p-.035,p+.035,plinth,head,-.18,-.055,0x897462);
        }
      }else panels(0,length,plinth,cap,i===16?.07:.22);
      slab(0,length,cap-.38,cap,-.28,.86,steel);
      slab(0,length,cap,cap+.095,-.3,1.05,0x817e75);

      continue;
    }
    // The Soule Road terrace is recessed behind the taller laboratory bar.
    if(!blum&&(i===2||i===8)){
      slab(0,length,foot,floor+.15,-.32,.1,0x99988f);
      sash(0,length,floor+.15,cap-.64,Math.ceil(length/1.55),true);
      slab(0,length,cap-.64,cap,-.4,.48,0x93928a);
      continue;
    }
    if(length<3.2){
      slab(0,length,foot,cap,-.34,.1,part);
      continue;
    }
    const count=Math.max(1,Math.round(length/(blum?4.65:4.1)));
    const rows=blum?2:Math.max(2,Math.round((cap-floor)/3.65));
    const step=(cap-floor)/rows;
    slab(0,length,foot,floor,-.35,.08,0x93877a);
    for(let row=0;row<rows;row++){
      const y=floor+row*step,lo=y+(blum?.86:.54),hi=y+step-.55;
      slab(0,length,y,lo,-.31,.1,part);
      slab(0,length,hi,y+step,-.31,.1,part);
      for(let j=0;j<count;j++){
        const a=j*length/count,c=(j+1)*length/count;
        const margin=blum?.53:.35;
        slab(a,a+margin,lo,hi,-.31,.12,part);
        slab(c-margin,c,lo,hi,-.31,.12,part);
        sash(a+margin,c-margin,lo,hi,blum?3:2,!blum);
      }
    }
  }

  if(blum){
    // Shallow brown roof with a continuous ridge along the long axis.
    const a=wall(ring,3,side),depth=wall(ring,4,side).length;
    const ridge=(p,d,y)=>{const [x,z]=a.at(p,d);return [x,base+y,z]};
    const left=ridge(0,-depth/2,12.4),right=ridge(a.length,-depth/2,12.4);
    const nw=ridge(0,0,10.5),ne=ridge(a.length,0,10.5);
    const sw=ridge(0,-depth,10.5),se=ridge(a.length,-depth,10.5);
    quad(nw,left,right,ne,0x593b35);
    quad(left,sw,se,right,0x674640);
    tri(nw,sw,left,wood);
    tri(ne,right,se,wood);
  }else{
    // Four roof plates share exact corner lines. The light court stays open.
    function deck(ids,h,color){
      const pts=ids.map(i=>new T.Vector2(ring[i][0],ring[i][1]));
      const vertex=i=>[pts[i].x,base+h,pts[i].y];
      for(const [a,c,d] of T.ShapeUtils.triangulateShape(pts,[]))
        tri(vertex(a),vertex(d),vertex(c),color,true);
    }
    deck([0,1,10,11,12],16,0x81776b);
    deck([12,13,14,15,16,17,18,0],20,0xbda994);
    deck([1,2,3,8,9,10],10,0xaaa49c);
    deck([3,4,5,6,7,8],14,0xbab0a1);
    for(const [l,r,h,k] of [[0,12,16,20],[1,10,10,16],[3,8,10,14]]){
      const at=(j,y)=>[ring[j][0],base+y,ring[j][1]];
      quad(at(l,h),at(r,h),at(r,k),at(l,k),sand);
    }
    // Upper lab floors sit back from the south podium. The parapet encloses
    // the mechanical well seen from overhead. Depth and bay count inferred.
    const south=wall(ring,4,side);
    const corners=[[1.6,-7.5],[51,-7.5],[51,-23],[1.6,-23]].map(([p,d])=>south.at(p,d));
    for(let i=0;i<4;i++){
      const end=wall(corners,i,side),len=end.length;
      const bar=(p,y,d,w,h,t,color)=>{
        const [x,z]=end.at(p,d);
        box(x,y,z,w,h,t,end.yaw,color);
      };
      const n=i%2?4:12,pitch=len/n;
      for(let j=0;j<3;j++){
        const bottom=base+14+j*4.1;
        bar(len/2,bottom+.53,0,len,1.06,.42,sand);
        for(let k=0;k<n;k++){
          const a=k*pitch,c=a+pitch;
          bar(a+.19,bottom+2.58,0,.38,3.04,.46,sand);
          const point=p=>{const [x,z]=end.at(p,-.13);return [x,bottom+1.06,z]};
          glassSheet(point(a+.38),point(c),3.04);
          bar((a+c+.38)/2,bottom+2.58,-.08,.09,3.04,.12,steel);
          bar((a+c+.38)/2,bottom+3.38,-.08,pitch-.38,.09,.12,steel);
        }
      }
      bar(len/2,base+27.15,0,len,1.7,.38,0xb4a796);
    }
    const [cx,cz]=south.at(26.3,-15.25);
    box(cx,base+26.37,cz,49.4,.14,15.5,south.yaw,0x655e59);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  geometry.computeVertexNormals();
  const glass=new T.Mesh(geometry,new T.MeshStandardMaterial({
    color:blum?0x87918c:0x80ada9,roughness:.24,transparent:true,
    opacity:.48,side:T.DoubleSide,depthWrite:false}));
  glass.name=site.id+' glazing';
  parent.add(glass);
}
