import * as T from 'three';
import {planeRows} from './planes.js';
import {addBench} from '../worlds/earth/benches.js';
import {createStore,round,box} from '../mechanics/climb/solids.js';
import {registerCampusArt} from './publicArt.js';
import {sundialStone,mountDial} from './sundial.js';
import {mitchellFountain} from './mitchell.js';
import {miniature} from './miniatures.js';

// Local east/south coordinates of the pollarded rows north of the tower.
// Retain the individual surveyed trunks instead of the coarser canopy points.
const inRows=([x,z])=>x>=-31&&x<=9&&z>=-45&&z<=-14;
export function esplanade(city,data,ground,offset){
  const survey=data.surveyTrees||[];
  const trees=survey.filter(p=>inRows(p)&&data.treeFits(p[0],p[1],4.2));
  // Two runs of measured planes on the approach from Bancroft. Leave the
  // broad crossing between Ludwig's Fountain and Sproul Hall unobstructed.
  const angle=Math.atan2(2.1,12.3),c=Math.cos(angle),s=Math.sin(angle);
  const sproul=survey.filter(([x,z])=>{
    const u=c*(x+147.6)-s*(z-202),v=s*(x+147.6)+c*(z-202);
    return u>=-11&&u<=12.5&&(v>19&&v<63||v>97&&v<143)&&data.treeFits(x,z,2.2);
  });
  trees.push(...sproul);
  // Campanile Way and the Wheeler–Durant walk. Row-level identification:
  // https://news.berkeley.edu/2011/12/14/campus-tree-pollarding/
  // Prefer campus.json trunks. Fill gaps only at aligned low canopy
  // samples in model.json, keeping the taller lawn trees and door walks.
  const corridor=new Set(['-173.7,70.1','-170.9,79.8','-166,89.2',
    '-132.6,33.4','-130,44.1','-118.1,40.9']);
  const canopy=new Set(['-192,52','-204,56','-191,62','-201,66','-188,73','-183,85']);
  for(const [points,anchors] of [[survey,corridor],[data.trees,canopy]]){
    for(const [x,z] of points){
      if(anchors.has(x+','+z)&&data.treeFits(x,z,3.2))trees.push([x,z]);
    }
  }
  data.pollards=trees.map(([x,z])=>[x,z,3.5]);
  // The two registered monuments remain visible even on a treeless survey.
  if(trees.length)data.trees=data.trees.filter(p=>!inRows(p)&&!trees.some(([x,z])=>Math.hypot(x-p[0],z-p[1])<4.8));
  const art=miniature(true);
  const store=offset&&(city.userData.climb??=createStore());
  // Class of 1877 sundial (OSM node 10057049284). Bake the stone and
  // gnomon into the scenery. Only a nearby visitor needs the engraved face.
  const sx=8.48861,sz=28.05246,sy=ground(sx,sz);
  sundialStone(art,sx,sy,sz);
  if(store){
    store.add(box(offset.x+sx,offset.z+sz,.86,.69,.285,-Infinity,offset.y+sy+.245));
    store.add(box(offset.x+sx,offset.z+sz,.324,.324,.285,offset.y+sy+.243,offset.y+sy+1.23));
  }
  // Mitchell Monument (OSM 260556516) and the four inward-facing
  // benches 9555501389–92. The historic fountain is out of service.
  const mx=-12.83,mz=-43.88,my=ground(mx,mz);
  mitchellFountain(art,mx,my,mz);
  store?.add(round(offset.x+mx,offset.z+mz,.44,-Infinity,offset.y+my+1.7,'wall'));
  for(const [x,z] of [[-15.48,-39.53],[-8.38,-41.71],[-11.03,-48.69],[-17.25,-46.99]]){
    const yaw=Math.atan2(mx-x,mz-z),s=Math.sin(yaw),c=Math.cos(yaw),y=ground(x,z);
    const plank=(u,v,d,w,h,l,color='#734335')=>
      art.box(color,x+c*u+s*d,y+v,z-s*u+c*d,w,h,l,0,yaw);
    for(const u of [-1.31,1.31]){
      plank(u,.49,-.26,.13,1.2,.13);
      plank(u,.29,.22,.13,.87,.13);
      plank(u,.75,0,.155,.079,.67,'#90563c');
    }
    for(let i=-2;i<=2;i++)plank(0,.49,i*.11,2.52,.06,.103,i%2?'#a76a49':'#94583e');
    for(let i=-11;i<=11;i++)plank(i*.106,.77,-.26,.083,.49,.06,i%2?'#84503b':'#90583e');
    plank(0,1.02,-.26,2.57,.13,.11,'#97583c');
    plank(0,.404,.2,2.56,.112,.07);
    if(offset){
      store.add(box(offset.x+x,offset.z+z,1.39,.29,yaw,-Infinity,offset.y+y+.52));
      store.add(box(offset.x+x-s*.26,offset.z+z-c*.26,1.39,.06,yaw,offset.y+y+.52,offset.y+y+1.09));
      addBench(city,new T.Matrix4().makeRotationY(yaw).setPosition(x+s*.1,y,z+c*.1),offset);
    }
  }
  const radii=trees.length?planeRows(city,trees,ground,store,offset):new Map();
  data.followPlanes=radii.follow;
  for(const [x,z] of sproul){
    const y=ground(x,z);
    art.box('#5c5041',x,y+.042,z,1.38,.036,1.38,0,angle);
    for(const side of [-1,1]){
      art.box('#c4bcab',x+side*c*.724,y+.072,z-side*s*.724,.087,.082,1.535,0,angle);
      art.box('#b4ada0',x+side*s*.724,y+.072,z+side*c*.724,1.38,.082,.087,0,angle);
    }
  }
  // Keep the tree protection flush with each trunk, including the narrow ones.
  const bands=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,24,1,true),new T.MeshLambertMaterial(),8);
  const band=(x,y,z,r,h,colour)=>{
    bands.setMatrixAt(bands.count,new T.Matrix4().makeScale(r,h,r).setPosition(x,y,z));
    bands.setColorAt(bands.count++,new T.Color(colour));
  };
  bands.count=0;
  const lines=[];
  for(const [start,end,colour] of [[[-9,-17.5],[-11.6,-24.6],0xffac22],[[3.3,-21.2],[1.1,-27.7],0xf9545d]]){
    const a=trees.find(p=>p[0]===start[0]&&p[1]===start[1]),b=trees.find(p=>p[0]===end[0]&&p[1]===end[1]);
    if(!a||!b)continue;
    const ends=[a,b].map(([x,z])=>{
      const y=ground(x,z)+.94,r=radii.get(x+','+z);
      band(x,y,z,r+.014,.28,'#284059');
      band(x,y,z,r+.019,.086,colour);
      return new T.Vector3(x,y,z);
    });
    const mat=new T.MeshLambertMaterial({color:colour});
    const spans=ends.map(()=>{const m=new T.Mesh(cube,mat);city.add(m);return m});
    const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
    const pivot=new T.Vector3(),delta=new T.Vector3();
    function bend(t,sag){
      pivot.lerpVectors(ends[0],ends[1],t);
      pivot.y-=sag;
      for(let i=0;i<2;i++){
        const m=spans[i];
        delta.subVectors(pivot,ends[i]);
        m.position.lerpVectors(pivot,ends[i],.5);
        m.scale.set(.068,.036,delta.length()+.01);
        m.quaternion.setFromUnitVectors(forward,delta.normalize());
      }
      return pivot;
    }
    bend(.5,.08);
    lines.push({bend,yaw,ends});
  }
  city.add(bands);
  // Three separated lengths of seat wall leave the approaches open.
  // The west end of the middle length is reserved for Lucas.
  for(const [x,z,yaw,reserved] of [[-4,14.9,2.845,true],[6.3,11.75,2.845,false],[-15.7,-2.2,1.277,false]]){
    const c=Math.cos(yaw),s=Math.sin(yaw),y=ground(x,z);
    for(let i=-3;i<=3;i++){
      const a=x+i*c,b=z-i*s,h=y-ground(a,b);
      art.box(i%2?'#aa9e93':'#b2a598',a,y+.19-h*.5,b,.994,.54+h,.54,0,yaw);
      art.box('#e2d6bd',a,y+.494,b,.99,.118,.68,0,yaw);
      art.box('#cebea3',a+s*.28,y+.382,b,.996,.038,.052,0,yaw);
    }
    if(offset){
      store.add(box(offset.x+x,offset.z+z,3.5,.33,yaw,-Infinity,offset.y+y+.553));
      for(const d of reserved?[-1.95]:[-1.6,1.6]){
        const m=new T.Matrix4().makeRotationY(yaw);
        m.elements[5]=.553/.52;
        m.setPosition(x+d*c+s*.13,y,z-d*s+c*.13);
        addBench(city,m,offset);
      }
    }
    if(reserved)data.lucas={x:x+1.24*c+s*.18,y,z:z-1.24*s+c*.18,yaw};
  }
  const grove=art.mesh(city);
  grove.name='Campanile esplanade';
  registerCampusArt(grove,'berkeley-mitchell',[[mx,mz,.54,my]]);
  registerCampusArt(grove,'berkeley-1877-sundial',[[sx,sz,1,sy]]);
  grove.userData.prepareArtwork=id=>{
    if(id==='berkeley-1877-sundial'&&!grove.userData.dial){
      grove.userData.dial=mountDial(grove,sx,sy,sz);
    }
    return true;
  };
  return lines;
}
const cube=new T.BoxGeometry(),forward=new T.Vector3(0,0,1);
