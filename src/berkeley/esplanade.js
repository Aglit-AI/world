import * as T from 'three';
import {makeRng} from '../core.js';
import {addBench} from '../benches.js';
import {createStore,round,box} from '../climb/solids.js';
import {miniature} from './miniatures.js';

// Local east/south coordinates of the pollarded rows north of the tower.
// Retain the individual surveyed trunks instead of the coarser canopy points.
const inRows=([x,z])=>x>=-31&&x<=9&&z>=-45&&z<=-14;
export function esplanade(city,data,ground,offset){
  const trees=data.surveyTrees.filter(inRows);
  data.pollards=trees.map(([x,z])=>[x,z,3.5]);
  if(!trees.length)return [];
  data.trees=data.trees.filter(p=>!inRows(p)&&!trees.some(([x,z])=>Math.hypot(x-p[0],z-p[1])<4.8));
  const art=miniature(true),rng=makeRng('esplanade');
  const store=offset&&(city.userData.climb??=createStore());
  const bark=['#998572','#bdad90','#d1c7a4','#867760','#b4aa92'];
  const leaves=['#a6bd57','#c8ce72','#749947','#819f53'];
  for(const [x,z] of trees){
    const y=ground(x,z),h=rng.range(1.8,2.3),r=rng.range(.3,.45);
    const fork=[x+rng.range(-.1,.1),y+h,z+rng.range(-.12,.12)];
    art.rod('#b0a18b',[x,y-.22,z],fork,r,true);
    art.bead('#958473',...fork,r*1.13,r*1.38,r*1.08);
    for(let i=0;i<5;i++){
      const a=i*1.257+rng()*.44,u=Math.cos(a),v=Math.sin(a);
      art.rod('#998368',[x+u*.68,y-.07,z+v*.68],[x,y+.42,z],.15,true);
      const t=rng.range(.08,.95);
      art.bead(rng.pick(bark),x+u*r*(1-.35*t),y+h*t,z+v*r*(1-.35*t),.09,.17+rng()*.26,.105);
      const l=rng.range(.86,1.45),knob=[x+u*l,y+h+rng.range(.7,1.42),z+v*l];
      const elbow=[x+u*l*.61,y+h+.36,z+v*l*.55];
      art.rod('#978570',fork,elbow,.194,true);
      art.rod('#af9f84',elbow,knob,.15,true);
      art.bead(rng.pick(bark),...knob,.28,.31,.27,a);
      for(let j=0;j<3;j++){
        const dir=a+j*2.09,tip=[knob[0]+Math.cos(dir)*.46,knob[1]+rng.range(.36,1.03),knob[2]+Math.sin(dir)*.46];
        art.rod('#7f7058',knob,tip,.041,true);
        if(j===1||rng()<.26)art.bead(rng.pick(leaves),...tip,.61,.39,.57,dir);
      }
    }
    store?.add(round(offset.x+x,offset.z+z,r,-Infinity,offset.y+y+h+.8,'wall',{tree:'London plane',base:offset.y+y}));
  }
  const lines=[];
  for(const [start,end,colour] of [[[-9,-17.5],[-11.6,-24.6],0xffac22],[[3.3,-21.2],[1.1,-27.7],0xf9545d]]){
    const a=trees.find(p=>p[0]===start[0]&&p[1]===start[1]),b=trees.find(p=>p[0]===end[0]&&p[1]===end[1]);
    if(!a||!b)continue;
    const ends=[a,b].map(([x,z])=>{
      const y=ground(x,z)+.94;
      art.rod('#284059',[x,y-.14,z],[x,y+.14,z],.43);
      art.rod(colour,[x,y-.043,z],[x,y+.043,z],.443);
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
