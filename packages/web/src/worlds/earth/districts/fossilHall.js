import {mallBays,mallLining} from './nmnhSouth.js';
import {collectArt} from '../../../journal/artCollection.js';
import {collectSpecimen,deepTimeSpecimens} from './specimens.js';
import {eastGallery} from './rotunda.js';
import * as T from 'three';
import {galleryFit,hall} from './galleryPlans.js';

// Smithsonian NMNH, first floor. Reconstruct the feeding mount and its
// surrounding bay. The rest of the hall is outside this small indoor scene.
import {Vector4} from 'three';
import {t} from '../../../i18n.js';
import {glazing} from './glazing.js';
// The portico and the room are separate groups. Register the two
// occupied rows to the exterior rhythm in museumApproach. Skip the
// partition at x=12 and the end return, never cut through a cross wall.
export function windows(group,entry,front){
  const pitch=3.46,first=5.51;
  const w=glazing(group,`
    if(p.z>8.53&&p.z<dims.x+.48&&
      (abs(p.y-2.16)<1.197||abs(p.y-7.14)<1.197)){
      float bay=(abs(p.x)-dims.y)/dims.z;
      float indexX=floor(bay+.5);
      if(indexX>=0. && (indexX<=1. || (p.x>0. && indexX>=3. && indexX<=8.)) &&
          abs(bay-indexX)*dims.z<.776)discard;
    }`,new Vector4(front,first,pitch,0));
  w.limit([-10,.88,8.5],[10,8.45,front+.52]);
  w.limit([15,.88,8.5],[34.1,8.45,front+.52]);
  const deep=front-.45-8.64,mid=8.64+deep/2;
  const {box}=w.frame;
  for(const x of mallBays)for(const y of [2.16,7.14]){
    for(const side of [-1,1]){
      box(0xd5c7ac,x+.79*side,y,mid,.11,2.52,deep);
      box(0xd5c7ac,x,y+side*1.22,mid,1.62,.11,deep);
      box(0xf1e3c7,x+.79*side,y,8.64,.117,2.55,.13);
      box(0xf1e3c7,x,y+side*1.22,8.64,1.71,.092,.16);
    }
  }
  // The exterior already carries the glass. Keep the district aperture
  // hook for surrounding streamed tile meshes only. Our lining is cut.
  w.install=()=>{
    const trim=w.frame.mesh(group);
    trim.name='deep-time/south/reveals';
    trim.userData.glass=false;
  };
  return w;
}

export function plan(){
  // Keep specimens, approach ranges and inspection cameras in the east bay.
  const shift=([x,...rest])=>[x+hall.center,...rest];
  const works=deepTimeSpecimens().map(w=>({...w,station:shift(w.station),arrival:shift(w.arrival),
    shot:{...w.shot,eye:shift(w.shot.eye),target:shift(w.shot.target)}}));
  // The hall has one walk-around case. The crab and sailfish are models,
  // so they share a reading and never generate fossil or wildlife entries.
  // https://naturalhistory.si.edu/visit/accessibility/audio-and-visual-description/sant-ocean-hall-visual-description-highlights-tour
  const oceanZ=-galleryFit['deep-time'].r-hall.ocean.cases[1][1];
  works.push({id:'nmnh-biodiversity',name:t('art.nmnhBiodiversity','Ocean biodiversity'),viewOnly:true,
    fact:t('art.nmnhBiodiversity.story','How much room does a crab need? Even with its legs folded, the Japanese spider crab model spans about 1.2 metres. Across the case, the sailfish measures 1.5 metres from bill to tail. Both models are life-size.'),
    station:[0,oceanZ,3.21],arrival:[-1.82,oceanZ,Math.PI/2],
    shot:{eye:[-4.52,2.41,oceanZ],target:[0,1.95,oceanZ],width:4.34,height:3.34}});
  // The artwork is mounted on the same pedestal but has its own ID.
  // A close visitor on the east aisle gets this prompt instead of Henry’s.
  works.push({id:'nmnh-waterhole',name:t('art.nmnh-waterhole.name','Waterhole diorama'),
    source:'https://naturalhistory.si.edu/exhibits/african-bush-elephant',
    type:'diorama',year:2015,yearEvent:'installation',
    fact:t('art.nmnh-waterhole.fact','Drop your gaze from Henry’s tusks to the tiny pool. These savanna elephants have gathered for a drink. The miniature scene belongs to the platform the museum installed in 2015, more than half a century after Henry first stood in the Rotunda.'),
    station:[3.66,0,1.59],arrival:[3.66,0,-Math.PI/2],
    shot:{eye:[3.67,1.28,0],target:[2.16,1.15,0],width:2.03,height:.94}});
  // The same exhibit ID appears beside the desk on the first-floor map.
  // https://naturalhistory.si.edu/exhibits/african-bush-elephant
  works.push({id:'nmnh-henry',name:t('art.henry','Henry · African bush elephant'),viewOnly:true,
    fact:t('art.henry.story','Imagine telling a friend to meet you at the information desk when you could just say “under the elephant.” Henry stands thirteen feet tall. When conservators repaired his hide in 2015, they tinted beeswax by hand to match his skin.'),
    station:[0,0,5.58],arrival:[0,4.72,Math.PI],shot:{eye:[3.56,2.42,7.21],target:[0,2.13,.36],width:5.42,height:4.62}});
  return {...galleryFit['deep-time'],works,
    collect(id,work,photo){
      return (id==='nmnh-waterhole'?collectArt:collectSpecimen)(id,work,photo);
    },pitch:.045,dist:3.25,draw({kit,group,barrier,seats=[],walkIn=false}){
    const {box,rod}=kit;
    const trim=walkIn ? .25 : 0;
    // Use the original footprint until the F1 plan exports the new bay.
    const oceanOpen=walkIn&&!!hall.ocean;
    box(0xb0a99c,0,-.09,oceanOpen?0:-trim/2,24.5,.16,18.5-(oceanOpen?2:1)*trim);
    for(let i=-8;i<8;i++)for(let j=-6;j<6;j++)
      box([0xd6ccba,0xd8cebb,0xd5cbb9,0xd9cfbe][(i*7+j*j+100)%4],1.5*i+.75,-.04,1.5*j+.75,1.49,.08,1.49);
    box(0xded8c8,0,10.11,0,24.5,.22,18.5);
    for(const s of [-1,1]){
      box(0xf9f9e9,0,9.96,3.3*s,21,.14,4.3);
      if(s<0)box(0xe4ddca,12.09*s,5,0,.18,10,18.2);
      const opening=walkIn&&s===1;
      if(opening){
        for(const a of [-1,1]){
          mallLining(box,a<0?-12.2:1.2,a<0?-1.2:12.2,9.1,0xddd4bf);
          box(0x595549,a*6.6,.22,8.88,10.8,.44,.25);
          barrier(a*6.6,8.89,10.8,.57);
        }
        box(0xddd4bf,0,(2.76+10)/2,9.1,2.4,10-2.76,.2);
      }else if(oceanOpen&&s<0){
        oceanEntry(group,kit,barrier);
      }else{
        box(0xddd4bf,0,5,9.1*s,24.4,10,.2);
        box(0x595549,0,.22,8.88*s,24,.44,.25);
        barrier(0,8.89*s,24,.57);
      }
      if(s<0)box(0x696250,s*11.89,.22,0,.24,.44,18);
      box(0x918a78,0,opening?5.57:5.99,8.81*s,24,.17,.4);
      box(0xfff4dd,0,opening?5.76:6.15,8.78*s,24,.15,.5);
      // Leave the Mall-side entrance surround in stone. Glazing and
      // reveals are aligned to the exterior bays, not the rear grid.
      if(!opening)for(let x=-10;x<=10;x+=4){
        if(oceanOpen&&s<0&&Math.abs(x)<4)continue;
        box(0x4d6468,x,3.07,8.86*s,3.86,5.25,.23);
        box(0x283f43,x,1.18,8.71*s,3.86,1.47,.08);
        box(0xc7dedb,x,7.91,8.91*s,3.25,2.94,.08);
        for(let n=-2;n<=2;n++)box(0xf7eedb,x+n*.79,7.9,8.79*s,.062,3,.15);
        for(const y of [6.5,7.4,8.39,9.37])box(0xfcf3de,x,y,8.79*s,3.24,.066,.15);
      }
      for(const x of [-8,8]){
        const z=6.76*s;
        rod(0xccc2ab,[x,.18,z],[x,8.72,z],.39);
        for(const [y,r,h,ink] of [[.31,.56,.62,0xada186],[.74,.48,.19,0xe4d7bd],
          [8.43,.49,.24,0xf7ecd2],[8.68,.61,.26,0xafa78f],[8.95,.72,.27,0xf9f2de]])
          rod(ink,[x,y-h/2,z],[x,y+h/2,z],r);
        barrier(x,z,1.08,1.08);
      }
      box(0xf4ecda,0,9.56,s*6.76,24,.96,1.62);
      box(0x333733,0,8.67,s*4.78,24,.09,.11);
      for(let x=-11;x<=11;x++){
        box(0x888a82,x,9.85,3.3*s,.05,.11,4.4);
        if(!(x%2)){
          rod(0x3e3d39,[x,8.67,s*4.78],[x,8.36,s*4.61],.098);
          rod(0xffedb4,[x,8.34,s*4.6],[x,8.38,s*4.62],.085);
        }
      }
    }
    eastGallery(group,kit,barrier,walkIn);

    // NMNH Deep Time, tour scene 15, left face (reviewed 2026, capture undated).
    // https://naturalhistory2.si.edu/vt3/NMNH/DT/panos/15/l/l1/02/l1_l_02_02.jpg
    // High confidence: pale integral bench, recessed metal toe and divider.
    // Low confidence: dimensions and position in this compressed room (estimates).
    // Keep the main aisle and Ice Age opening clear. Face the feeding mount.
    const x=hall.center,z=8.19,width=3.1,height=.46,depth=.52;
    box(0x756e64,x,.05,z+.04,width-.14,.1,depth-.08);
    box(0xd9d3c9,x,.25,z,width,.30,depth);
    box(0xf1eee5,x,height-.03,z,width,.06,depth);
    box(0xe6e1d8,x,.49,z+.33,width,.98,.14);
    const elbow=[x,.67,z-.17];
    rod(0x807b72,[x,.67,z+.26],elbow,.021);
    rod(0x807b72,elbow,[x,height,z-.17],.021);
    barrier(x,z+.07,width,depth+.14,0,0,.98);
    for(const side of [-1,1]){
      seats.push({x:x+side*width/4,y:0,z,yaw:Math.PI,width:width/2-.08,height});
    }
  }};
}

// The four tower portals and first biodiversity case. Geometry stays in
// the F1 frame, +x east, -z north. buildCirculation supplies the level
// slab and three outer walls. This is an excerpt, not a through route.
function oceanEntry(group,{box,rod,bead},barrier){
  const {h,r}=galleryFit['deep-time'],{width:w,depth:d,gate,towers,cases}=hall.ocean;
  const blue=0x113b59,edge=0x577b88,silver=0xccd6d4;
  const sky=0xbbe0ec,deep=0x0b2a43;
  const at=v=>-r-v;
  for(const sign of [-1,1]){
    const span=h-gate/2,x=sign*(gate/2+span/2);
    box(0xddd4bf,x,5,at(.1),span,10,.2);
    box(0x595549,x,.22,at(-.12),span,.44,.25);
    barrier(x,at(-.0225),span,.445);
    box(blue,sign*(gate/2+.1),2.5,at(.22),.2,5,.24);
    barrier(sign*(gate/2+.1),at(.22),.2,.24,0,0,5);
  }
  box(0xddd4bf,0,7.5,at(.1),gate,5,.2);
  barrier(0,at(.1),gate,.2,0,5,10);
  const mid=at(d/2);
  box(0x263c4c,0,10.11,mid-.125,w,.22,d-.25);
  barrier(0,mid,w,d,0,9.92,10.22);
  // Light well with translucent-looking diffusers under the skylight.
  for(let n=0;n<6;n++){
    const z=at(.75+1.5*n);
    box(sky,0,9.915,z,6.3,.15,1.43);
    for(const side of [-1,1])box(edge,3.2*side,9.79,z,.1,.42,1.5);
  }
  barrier(0,mid,6.5,d,0,9.58,9.92);
  for(const side of [-1,1]){
    const x=side*(w/2-.3);
    barrier(x,at(5.52),.6,5.6,0,0,3.6);
    for(let j=0;j<7;j++){
      const z=at(3.12+j*.8);
      box(j%2?blue:deep,x+side*.08,1.8,z,.28,3.6,.79);
      box(edge,x-side*.11,.82,z,.36,.18,.78);
      for(let k=0;k<5;k++)
        rod(0x65b5bd,[x-side*.08,1.22+k*.28,z-.33],
          [x-side*.08,1.31+k*.28,z+.33],.014);
    }
  }
  const pane=new T.MeshStandardMaterial({color:0xaddbe0,transparent:true,
    opacity:.17,roughness:.12,side:T.DoubleSide,depthWrite:false});
  function glass(x,y,z,width,height,yaw){
    const m=new T.Mesh(new T.PlaneGeometry(width,height),pane);
    m.position.set(x,y,z);m.rotation.y=yaw;m.userData.glass=true;group.add(m);
  }
  for(const x of towers){
    const z=at(1.55);
    box(blue,x,2.3,z-.12,1.04,4.6,.86);
    box(edge,x,.48,z+.43,1.04,.96,.24);
    box(blue,x,3.63,z+.43,1.04,1.94,.24);
    for(const k of [-1,1])box(edge,x+k*.49,1.81,z+.43,.06,1.7,.24);
    glass(x,1.81,z+.55,.92,1.7,0);
    for(let j=0;j<11;j++){
      const a=j*.52,rad=.026*j;
      bead(j%2?0xd8a765:0xe3cc99,x+rad*Math.cos(a),1.72+rad*Math.sin(a),z+.405,.032+j*.006,.032+j*.006,.065);
    }
    barrier(x,z,1.04,1.1,0,0,4.6);
  }
  box(deep,0,4.99,at(1.55),13.04,.78,1.1);
  barrier(0,at(1.55),13.04,1.1,0,4.6,5.38);
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e6f8ff';ctx.font='bold 76px sans-serif';ctx.textAlign='center';
  ctx.fillText(t('art.nmnhOcean',hall.ocean.title),512,91,975);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(4.1,.5125),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  label.position.set(0,4.99,at(.992));group.add(label);
  // Three joined facets of one walk-around vitrine. Only exposed edges
  // receive glazing. No duplicate panes between the segments.
  cases.forEach(([x,v],i)=>{
    const z=at(v);
    box(deep,x,.4,z,1.42,.8,1.2);
    box(edge,x,2.22,z,1.42,.08,1.2);
    barrier(x,z,1.42,1.2,0,0,2.26);
    for(const k of [-1,1]){
      glass(x+k*.71,1.49,z,1.2,1.38,k*Math.PI/2);
      if(i===1-k)glass(x,1.49,z+k*.6,1.42,1.38,k>0?0:Math.PI);
      if(i!==1-k)glass(x+k*.59,1.49,z+k*.6,.24,1.38,k>0?0:Math.PI);
      rod(silver,[x+k*.68,.8,z],[x+k*.68,2.18,z],.018);
    }
    for(let j=-2;j<=2;j++){
      const a=x+.19*j,b=z+.19*Math.sin(j),y=1.22+.16*Math.cos(i+j);
      rod(silver,[a,.8,b],[a,y,b],.009);
      bead([0xdea37d,0x728f92,0xd6c59b][i],a,y,b,.077,.082,.12);
      for(let n=0;n<5;n++)rod(0xdcc08e,[a,y,b],[a+.085*Math.sin(n*1.257),y+.12,b+.09*Math.cos(n*1.257)],.012);
    }
  });
  // Original display models after the Smithsonian section 1 description.
  const z=at(4.48);
  bead(0xcf6736,-.24,2.59,z,.185,.13,.21);
  for(const k of [-1,1])for(let n=-2;n<=2;n++){
    const elbow=[-.24+k*.49,2.79-.035*Math.abs(n),z+n*.155];
    rod(0xe68446,[-.24+k*.12,2.56,z+n*.064],elbow,.027);
    rod(0xf1d2ae,elbow,[-.24+k*.603,2.26,z+n*.228],.018);
  }
  barrier(-.24,z,1.3,1.06,0,2.26,2.84);
  const fish=at(6.88);
  rod(silver,[.24,2.26,fish],[.24,2.68,fish],.019);
  bead(silver,.24,2.74,fish,.46,.108,.098);
  rod(0x43596a,[.6,2.75,fish],[1.04,2.8,fish],.023,true);
  for(let i=0;i<18;i++){
    const x=-.08+i*.031;
    rod(blue,[x,2.79,fish],[x-.09,2.95+.16*Math.sin(i*.17),fish],.019);
  }
  for(const k of [-1,1])rod(edge,[-.18,2.74,fish],[-.43,2.74+.22*k,fish],.061,true);
  barrier(.28,fish,1.56,.26,0,2.26,3.15);
  const lamp=new T.PointLight(0xd9f4ff,42,9,2);
  lamp.position.set(0,5.4,at(5.6));group.add(lamp);
  label.geometry.addEventListener('dispose',()=>lamp.dispose());
}
