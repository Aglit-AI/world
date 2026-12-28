import {collectSpecimen,deepTimeSpecimens} from './specimens.js';
import {eastGallery} from './rotunda.js';
import {galleryFit,hall} from './galleryPlans.js';

// Smithsonian NMNH, first floor. Reconstruct the feeding mount and its
// surrounding bay. The rest of the hall is outside this small indoor scene.
import {Vector4} from 'three';
import {t} from '../i18n.js';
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
  const deep=front+.49-8.64,mid=8.64+deep/2;
  const {box}=w.frame;
  for(const i of [-2,-1,1,2,4,5,6,7,8,9])for(const y of [2.16,7.14]){
    const x=Math.sign(i)*Number((first+(Math.abs(i)-1)*pitch).toFixed(2));
    w.pane("portico/"+x+"/"+y,x,y-1.22,y+1.22,front+.21,1.59);
    for(const side of [-1,1]){
      box(0xd5c7ac,x+.79*side,y,mid,.11,2.52,deep);
      box(0xd5c7ac,x,y+side*1.22,mid,1.62,.11,deep);
      box(0xf1e3c7,x+.79*side,y,8.64,.117,2.55,.13);
      box(0xf1e3c7,x,y+side*1.22,8.64,1.71,.092,.16);
    }
    box(0x525a55,x,y,8.67,.056,2.4,.078);
    for(const v of [-.56,.45])box(0x525a55,x,y+v,8.67,1.56,.047,.067);
  }
  return w;
}

export function plan(){
  // Keep specimens, approach ranges and inspection cameras in the east bay.
  const shift=([x,...rest])=>[x+hall.center,...rest];
  const works=deepTimeSpecimens().map(w=>({...w,station:shift(w.station),arrival:shift(w.arrival),
    shot:{...w.shot,eye:shift(w.shot.eye),target:shift(w.shot.target)}}));
  // The same exhibit ID appears beside the desk on the first-floor map.
  // https://naturalhistory.si.edu/exhibits/african-bush-elephant
  works.push({id:'nmnh-henry',name:t('art.henry','Henry · African bush elephant'),viewOnly:true,
    fact:t('art.henry.story','Imagine telling a friend to meet you at the information desk when you could just say “under the elephant.” Henry stands thirteen feet tall. Circle the platform and watch how far those tusks reach past the tip of his trunk.'),
    station:[0,0,5.58],shot:{eye:[3.56,2.42,7.21],target:[0,2.13,.36],width:5.42,height:4.62}});
  return {...galleryFit['deep-time'],works,collect:collectSpecimen,pitch:.045,dist:3.25,draw({kit,group,barrier,seats=[],walkIn=false}){
    const {box,rod}=kit;
    const trim=walkIn ? .25 : 0;
    box(0xb0a99c,0,-.09,-trim/2,24.5,.16,18.5-trim);
    for(let i=-8;i<8;i++)for(let j=-6;j<6;j++)
      box([0xd6ccba,0xd8cebb,0xd5cbb9,0xd9cfbe][(i*7+j*j+100)%4],1.5*i+.75,-.04,1.5*j+.75,1.49,.08,1.49);
    box(0xded8c8,0,10.11,0,24.5,.22,18.5);
    for(const s of [-1,1]){
      box(0xf9f9e9,0,9.96,3.3*s,21,.14,4.3);
      if(s<0)box(0xe4ddca,12.09*s,5,0,.18,10,18.2);
      const opening=walkIn&&s===1;
      if(opening){
        for(const a of [-1,1]){
          box(0xddd4bf,a*6.7,5,9.1,11,10,.2);
          box(0x595549,a*6.6,.22,8.88,10.8,.44,.25);
          barrier(a*6.6,8.89,10.8,.57);
        }
        box(0xddd4bf,0,(2.76+10)/2,9.1,2.4,10-2.76,.2);
      }else{
        box(0xddd4bf,0,5,9.1*s,24.4,10,.2);
        box(0x595549,0,.22,8.88*s,24,.44,.25);
        barrier(0,8.89*s,24,.57);
      }
      if(s<0)box(0x696250,s*11.89,.22,0,.24,.44,18);
      box(0x918a78,0,5.99,8.81*s,24,.17,.4);
      box(0xfff4dd,0,6.15,8.78*s,24,.15,.5);
      for(let x=-10;x<=10;x+=4){
        // Keep the upper glazing, shortening the two low panels to the jambs.
        const cut=opening&&Math.abs(x)===2 ? 1.13 : 0;
        const mid=x+Math.sign(x)*cut/2;
        box(0x4d6468,mid,3.07,8.86*s,3.86-cut,5.25,.23);
        box(0x283f43,mid,1.18,8.71*s,3.86-cut,1.47,.08);
        if(cut)box(0x4d6468,x-Math.sign(x)*(3.86-cut)/2,(2.76+5.695)/2,8.86,cut,5.695-2.76,.23);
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
    eastGallery(group,kit,barrier);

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
