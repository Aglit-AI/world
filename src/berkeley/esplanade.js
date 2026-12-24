import * as T from 'three';
import {planeRows} from './planes.js';
import {addBench} from '../benches.js';
import {createStore,round,box} from '../climb/solids.js';
import {miniature} from './miniatures.js';

// Local east/south coordinates of the pollarded rows north of the tower.
// Retain the individual surveyed trunks instead of the coarser canopy points.
const inRows=([x,z])=>x>=-31&&x<=9&&z>=-45&&z<=-14;
export function esplanade(city,data,ground,offset){
  const trees=data.surveyTrees.filter(p=>inRows(p)&&data.treeFits(p[0],p[1],4.2));
  // Two runs of measured planes on the approach from Bancroft. Leave the
  // broad crossing between Ludwig's Fountain and Sproul Hall unobstructed.
  const angle=Math.atan2(2.1,12.3),c=Math.cos(angle),s=Math.sin(angle);
  const sproul=data.surveyTrees.filter(([x,z])=>{
    const u=c*(x+147.6)-s*(z-202),v=s*(x+147.6)+c*(z-202);
    return u>=-11&&u<=12.5&&(v>19&&v<63||v>97&&v<143)&&data.treeFits(x,z,2.2);
  });
  trees.push(...sproul);
  data.pollards=trees.map(([x,z])=>[x,z,3.5]);
  if(!trees.length)return [];
  data.trees=data.trees.filter(p=>!inRows(p)&&!trees.some(([x,z])=>Math.hypot(x-p[0],z-p[1])<4.8));
  const art=miniature(true);
  const store=offset&&(city.userData.climb??=createStore());
  const radii=planeRows(city,trees,ground,store,offset);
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
    lines.push({bend,yaw});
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
  return lines;
}
const cube=new T.BoxGeometry(),forward=new T.Vector3(0,0,1);
