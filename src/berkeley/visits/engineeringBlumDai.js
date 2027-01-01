// EFTO-4233. Google satellite 37.87535,-122.2580 and Oct 2025 Hearst
// panoramas iY4xklLayWUYA9rNw426Cg and jT-UlQRAPcsUlL1G1i8CPA.
// Bay widths, depths, glazing behind trees and course heights inferred.
// District ring callback before stock wall emission (as for McCone).
// On true consume count[i] survey vertices. Retain roof mesh and door routes.
export function engineeringBlumDai(b,{ring,i,box,quad,point,vertexIndex,glassSheet}){
  if(typeof glassSheet!=='function')return false;
  if(ring!==b.rim[0]||b.rim.length!==1||b.authored||b.model||b.campusArt||
     b.edited||b.profile||b.entryEdge===i||b.front?.i===i||
     b.outlets?.some(o=>o.front?.i===i))return false;
  const blum=b.name==='Blum Hall'&&b.x===-88&&b.z===-328.6&&ring.length===6;
  const dai=b.name==='Sutardja Dai Hall (CITRIS)'&&b.x===-50&&b.z===-315&&ring.length===19;
  if(!(blum&&i===3||dai&&i>=13&&i<=18))return false;
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  const side=blum?1:-1,yaw=-Math.atan2(dz,dx);
  function slab(l,r,lo,hi,back,face,color,role){
    if(r<=l||hi<=lo)return;
    const m=(l+r)/2,d=side*(back+face)/2;
    box(x+m*dx+d*dz,(lo+hi)/2,z+m*dz-d*dx,r-l,hi-lo,face-back,yaw,color,role);
  }
  // Close each survey interval against the actual roof, including the two
  // different eave levels on Blum and CITRIS's short return walls.
  const count=b.segments[i],edge=[];
  for(let j=0;j<=count;j++)edge.push(point(i===ring.length-1&&j===count?0:vertexIndex+j));
  const cap=Math.min(blum?21.2:28.8,...edge.map(p=>p[1]));
  const wood=0x704e40,sand=0xb08e78,steel=0x4c4841;
  const foot=b.base-9;
  for(let j=0;j<count;j++){
    const a=edge[j],c=edge[j+1];
    const A=[a[0],cap,a[2]],C=[c[0],cap,c[2]];
    if(a[1]>cap||c[1]>cap){
      if(blum)quad(a,c,C,A,wood);
      else{
        // Recess the upper enclosure behind the overhanging roof.
        // Taper to the surveyed corners so short returns close cleanly.
        const inset=(p,n)=>{
          const d=n===0||n===count?0:.46;
          return [p[0]+dz*d,p[1],p[2]-dx*d];
        };
        const L=inset(a,j),R=inset(c,j+1);
        const lowL=inset(A,j),lowR=inset(C,j+1);
        quad(R,L,lowL,lowR,sand);
        if(count>1){
          quad(c,a,L,R,steel);
          quad(lowR,lowL,A,C,steel);
        }
      }
    }
  }
  // Window holes are left in the shell. The sash sits behind the jambs.
  function sash(l,r,lo,hi,n,curtain=false){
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
  if(blum){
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
    bank(0,split,12.65,4,true);
    bank(split,length,14.75,4,false);
    slab(0,length,cap-.27,cap,-.2,.48,0x483630);
    return true;
  }
  const base=14.95;
  slab(0,length,foot,base,-.32,.1,0x928c81);
  function panels(l,r,lo,hi,depth){
    slab(l,r,lo,hi,-.32,depth,sand);
    for(let y=base+.74;y<hi;y+=.74)if(y>lo+.02)
      slab(l,r,y-.019,y+.019,depth,depth+.012,0x806451);
  }
  if(i===18){
    sash(0,length,base,cap,4,true);
  }else if(i===14){
    const left=length*.38,right=length-.19,head=Math.min(base+5.7,cap-.3);
    panels(0,left,base,cap,.25);
    panels(right,length,base,cap,.25);
    panels(left,right,head,cap,.25);
    slab(left,right,base,head,-.32,-.18,0x635449);
    for(let k=0;k<24;k++){
      const p=left+(k+.5)*(right-left)/24;
      slab(p-.035,p+.035,base,head,-.18,-.055,0x897462);
    }
  }else panels(0,length,base,cap,i===16?.07:.22);
  slab(0,length,cap-.38,cap,-.28,.86,steel);
  slab(0,length,cap,cap+.095,-.3,1.05,0x817e75);
  return true;
}
