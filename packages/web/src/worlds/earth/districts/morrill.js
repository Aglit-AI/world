// Morrill Hall, Ames. Original geometry. OSM 158023244, USGS 009849,
// east view Cburnett (2005), south view Dirk DBQ (2010). CC BY 2.0.
// https://commons.wikimedia.org/wiki/File:ISU_Morrill_Hall.jpg (CC BY-SA 3.0)
// https://commons.wikimedia.org/wiki/File:Morrill_Hall_(Iowa_State_University).jpg
// © OpenStreetMap contributors, ODbL. Hand-estimated detailing.
// No source imagery, training arrays, textures or per-frame hooks.
const brick='#a74e39',red='#77392e',sill='#e3c89e',baseStone='#b79e7e';
const slate='#485463',edge='#323f4a',glass='#385062',warm='#89a5aa';
const eave=12.2;

export function morrill(data,frame,key){
  const [ax,az]=frame.position(42.027233,-93.648072);
  const ox=ax-14,oz=az-22;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.model||h.authored||h.campusArt||h.lift||h.part||h.rim.length!==1||
       Math.hypot(h.x-ax,h.z-az)>10)continue;
    // Test the actual registration, not a tenant label or a centroid alone.
    const r=h.rim[0];
    const corner=(a,b)=>r.findIndex(([x,z])=>Math.hypot(x-ox-a,z-oz-b)<.9);
    const entry=corner(27.78,16.52);
    if(entry<0||corner(25.01,1.82)<0||corner(.18,14.52)<0||corner(7.15,37.87)<0)continue;
    Object.assign(h,{name:'Morrill Hall',colour:brick,tile:slate,height:eave,levels:3,
      anchor:{x:ox+27.8,z:oz+21},shape:'flat',pitched:false,tiered:true,unknown:false,
      campusArt:{ox,oz,entry,wall,roof,skyline,entryId:'isu-morrill-east',approach:27,pitch:-.23}});
    if(!data.names.some(([n])=>n==='Morrill Hall'))data.names.push([h.name,h.x,h.z,true,'building',undefined,h.rim]);
    return;
  }
}

function wall(b,{i,x,z,u,v,l,base,wall,box,quad,tri,signs}){
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const p=(a,y,d)=>[x+dx*a+dz*d,base+y,z+dz*a-dx*d];
  const band=(a,y,d,w,h,t,c)=>box(...p(a,y,d),w,h,t,yaw,c);
  const face=(a,y,d,w,h,c)=>quad(p(a-w/2,y,d),p(a-w/2,y+h,d),p(a+w/2,y+h,d),p(a+w/2,y,d),c);
  const mid=l/2;
  face(mid,-3,.018,l,5.16,baseStone);
  for(const y of [.54,1.09,1.64])face(mid,y,.027,l,.035,'#90765c');
  band(mid,2.2,.055,l+.04,.17,.19,sill);
  band(mid,11.58,.06,l+.04,.14,.21,sill);
  band(mid,12.04,.1,l+.13,.2,.34,red);
  function window(a,y,w,h,depth=0){
    face(a,y,depth+.06,w,h,red);
    face(a,y+.1,depth+.08,w-.16,h-.18,glass);
    face(a,y+h*.56,depth+.1,w-.24,h*.44-.16,warm);
    face(a,y+.08,depth+.115,.05,h-.15,edge);
    band(a,y,depth+.105,w+.13,.105,.25,sill);
    face(a,y+h,depth+.105,w+.14,.23,red);
  }
  function arch(a,y,r,d){
    const point=(k,R,depth)=>p(a+R*Math.cos(k*Math.PI/12),y+R*Math.sin(k*Math.PI/12),depth);
    for(let k=0;k<12;k++){
      tri(p(a,y,d),point(k+1,r,d),point(k,r,d),edge);
      quad(point(k,r,d+.09),point(k+1,r,d+.09),point(k+1,r+.34,d+.09),point(k,r+.34,d+.09),k===5||k===6?sill:red);
    }
  }
  if(i===b.campusArt.entry&&l>18){
    // Low arcade on the east side. The recessed dark openings retain the
    // existing shell and a clear pavement in front of the oak double door.
    band(mid,7.81,.18,l,.23,.54,sill);
    for(const [a,label] of [[1.5,'MUSEUM'],[9.35,'LIBRARY'],[14.1,'CHAPEL']]){
      const [px,,pz]=p(a,0,0);
      band(a,6.92,.18,2.15,.62,.1,sill);
      signs?.push({name:label,front:{a:px,c:pz,nx:dz,nz:-dx,l:2.09},
        plaque:base+6.92,projection:.25,letterHeight:.5,engraved:true,theme:{tint:sill}});
    }
    for(const a of [4.6,9.35,14.1]){
      const door=a===4.6;
      const foot=door?0:2.82;
      face(a,foot,.14,3.26,4.32-foot,edge);
      arch(a,4.32,1.63,.15);
      if(door){
        for(const s of [-1,1]){
          band(a+s*.69,1.63,.24,1.31,3.26,.13,'#70422d');
          face(a+s*.69,1.02,.316,1.02,2.04,glass);
          band(a+s*.12,1.3,.36,.06,.63,.08,'#cfa14e');
        }
        band(a,6.17,.35,.61,.44,.3,sill);
        for(let j=0;j<3;j++)band(a,.04+j*.08,1.12-j*.31,3.44,.08,.34,baseStone);
        for(const side of [-1,1]){
          const t=a+side*1.77;
          band(t,.27,.79,.29,.54,1.22,brick);
          band(t,.56,.79,.35,.08,1.25,sill);
          for(const d of [.34,1.24])band(t,.84,d,.045,.57,.045,edge);
          band(t,1.13,.79,.052,.055,1.02,edge);
        }
        const [px,,pz]=p(a,0,0);
        b.doors.push({x:px,z:pz,normal:Math.atan2(dz,-dx),length:2.76,primary:true});
        signs?.push({name:'MORRILL HALL',front:{a:px,c:pz,nx:dz,nz:-dx,l:3.54},
          plaque:base+6.92,projection:.26,letterHeight:.64,engraved:true,theme:{tint:sill}});
      }else window(a,2.6,2.62,1.69,.14);
    }
    for(const a of [2.42,6.96,11.74,16.41])band(a,4.23,.18,.82,.22,.5,sill);
    for(const a of [4.6,10.43,12.02,13.61,15.2])window(a,8.55,1.18,2.57);
    for(const a of [18.18,19.38,20.58]){
      window(a,2.95,1.02,3.18);
      window(a,8.05,1.02,2.83);
    }
    for(const y of [2.89,7.99])band(19.38,y,.13,3.76,.15,.29,sill);
    return;
  }
  if(l<1.65)return;
  if(z-b.campusArt.oz>39&&l>3.6){
    for(const y of [2.95,8.05]){
      for(const d of [-1.13,0,1.13])window(mid+d,y,.98,y<4?3.18:2.83);
      band(mid,y-.04,.13,3.51,.15,.28,sill);
    }
    return;
  }
  const n=Math.max(1,Math.round(l/2.74)),step=l/n;
  for(let j=0;j<n;j++){
    const a=(j+.5)*step,w=Math.min(1.52,step*.67);
    window(a,2.95,w,3.18);
    window(a,8.05,w,2.83);
    if(l>5)window(a,.53,w,1.24);
  }
  if(dz>.95&&l>12){
    face(mid,11.74,.34,5.4,2.18,edge);
    arch(mid,13.92,2.7,.36);
  }
}

// Each cross gable has its own fall. The steep cone and lantern are
// illustrative silhouettes, excluded from independent numerical labels.
function roofShape(b,top,triangle,detail){
  const {ox,oz}=b.campusArt;
  const p=(x,y,z)=>[ox+x,top+y-eave,oz+z];
  const tile=(a,c,d,e,color)=>{triangle(a,c,d,color);triangle(a,d,e,color)};
  function gable(start,end,left,ridge,right,peak,across=false){
    const at=(a,h,t)=>across?p(t,h,a):p(a,h,t);
    const A=at(left,eave,start),B=at(ridge,peak,start),C=at(right,eave,start);
    const D=at(left,eave,end),E=at(ridge,peak,end),F=at(right,eave,end);
    if(across){
      tile(A,B,E,D,slate);tile(B,C,F,E,edge);
      triangle(A,C,B,brick);triangle(D,E,F,brick);
    }else{
      tile(A,D,E,B,slate);tile(B,E,F,C,'#566573');
      triangle(A,B,C,brick);triangle(D,F,E,brick);
    }
    if(detail)detail(...at(ridge,peak+.035,(start+end)/2),across?end-start:.16,.13,across?.16:end-start,0,edge);
  }
  gable(1.82,37.9,9.78,18.31,25.04,19.8);
  gable(16.6,25.2,1.7,8.9,16.48,17.98,true);
  gable(7.19,27.86,21.55,29.1,36.56,20.33,true);
  gable(25.6,38.1,7.17,14.65,23.1,20.86);
  // Alternating masonry courses in the south-facing pediment.
  if(detail)for(let i=0;i<6;i++){
    const y=13.12+i*1.23;
    detail(...p(14.65,y,38.14),12.1-i*2.05,.55,.08,0,i%2?red:'#97756b');
  }
  function turret(x,z,r,y,peak,n){
    const at=(j,h,R)=>p(x+R*Math.cos(j*2*Math.PI/n),h,z+R*Math.sin(j*2*Math.PI/n));
    for(let j=0;j<n;j++){
      if(detail&&r>4)tile(at(j,y-.26,r+.045),at(j,y-.11,r+.045),
        at(j+1,y-.11,r+.045),at(j+1,y-.26,r+.045),sill);
      tile(at(j,eave,r),at(j,y,r),at(j+1,y,r),at(j+1,eave,r),j%2?brick:red);
      triangle(at(j,y,r+.14),p(x,peak,z),at(j+1,y,r+.14),j%3?slate:edge);
    }
    if(detail)detail(...p(x,peak+.47,z),.105,1.09,.105,0,edge);
  }
  turret(22.97,37.14,5.04,12.64,19.68,20);
  turret(18.31,23,.94,22.56,25.02,8);
  if(detail)for(const [a,c] of [[24,12.2],[24,2.5],[10.83,17.6]]){
    detail(...p(a,14.58,c),.93,5.16,1.01,0,brick);
    detail(...p(a,17.27,c),1.12,.24,1.19,0,red);
  }
}

function skyline(b,top,triangle){roofShape(b,top,triangle)}
function roof(b,top,{tri,box}){
  const {ox,oz}=b.campusArt;
  roofShape(b,top,(a,c,d,color)=>tri(a,c,d,color,true),box);
  function pitch(x,a,m,c,h){
    return eave+(h-eave)*Math.max(0,Math.min((x-a)/(m-a),(c-x)/(c-m)));
  }
  return {x:ox+17.66,z:oz+22.01,w:10.5,d:20.32,yaw:0,top:top+20.86-eave,height(x,z){
    const a=x-ox,c=z-oz;
    return top-eave+Math.max(c>=1.82&&c<=37.9?pitch(a,9.78,18.31,25.04,19.8):eave,
      a>=16.6&&a<=25.2?pitch(c,1.7,8.9,16.48,17.98):0,a<=27.86?pitch(c,21.55,29.1,36.56,20.33):0,
      c>=25.6&&c<=38.1?pitch(a,7.17,14.65,23.1,20.86):0,
      19.68-7.04*Math.hypot(a-22.97,c-37.14)/5.18);
  }};
}
