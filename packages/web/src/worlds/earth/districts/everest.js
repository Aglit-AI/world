import * as T from 'three';
import {buildHumanoid} from '../../../characters/player.js';
import {disposeTree} from '../../../rendering/toon.js';
import {artworks,registerCampusArt} from './publicArt.js';

// Fictional, anonymous adults. These are illustrative placements on the
// upper mountain, not records of casualties or recovery coordinates.
// Context: AP, July 7 2024, Everest South Col cleanup.
const sites=[
  ['everest-ochre','#c78234','#384965','#ebe3cf'],
  ['everest-pack','#a94542','#293854','#a4ccda']
];

function climber(index){
  const [,top,bottom,trim]=sites[index];
  const h=buildHumanoid({
    height:index?1.74:1.8,build:'sturdy',headScale:.9,
    hair:{style:'short',color:'#302e33'},mouth:'neutral',
    outfit:{style:'jacket',top,bottom,trim,boots:'#282d39',gloves:'#36394a'},
    extras:index?['hood','backpack']:['hood','goggles']
  },{npc:true});
  // Freeze the shared rig without registering a speaking or lootable NPC.
  h.faceTex.offset.y=0;
  h.head.rotation.set(.22,index?.66:-.42,0);
  h.torso.rotation.x=.16;
  h.armL.rotation.set(-.62,0,.38);
  h.armR.rotation.set(-.24,0,-.19);
  h.foreL.rotation.x=-1.02;
  h.foreR.rotation.x=-.71;
  h.legL.rotation.x=-.21;h.shinL.rotation.x=.32;
  h.legR.rotation.x=index?-.67:-.42;h.shinR.rotation.x=.81;
  return h;
}

// Rig materials are shared. Use the character disposer for the miniature.
export function memorialFigure(id){
  const i=sites.findIndex(site=>site[0]===id);
  if(i<0)return null;
  const h=climber(i),obj=new T.Group();
  h.root.rotation.z=-Math.PI/2;
  h.root.rotateY(-Math.PI/2+(i?.28:1.02));
  h.root.position.x=-h.hipY;
  obj.add(h.root);
  obj.scale.setScalar(1.45);
  return {obj,free(){h.releaseAppearance();disposeTree(h.root);obj.clear()}};
}

export function everest(root,frame,terrain){
  let body,current=-1,revision=-1;
  function reset(){
    if(!body)return;
    body.root.removeFromParent();
    body.releaseAppearance();
    disposeTree(body.root);
    body=null;current=revision=-1;
  }
  function follow(x,z){
    if(frame.home||terrain.height(x,z)<7400){reset();return}
    for(let i=0;i<sites.length;i++){
      const [id]=sites[i],[a,b]=frame.position(...artworks[id].center);
      if((a-x)**2+(b-z)**2>55**2)continue;
      if(current===i&&terrain.revision===revision)return;
      const ground=terrain.height,y=ground(a,b);
      if(!(y>7600)){reset();return}
      if(current!==i){
        reset();body=climber(i);current=i;root.add(body.root);
        registerCampusArt(body.root,id,[[a,b,1.3]],frame);
      }
      // Align the spine across the grade. Sink part of the downhill
      // shoulder into the snow, including after a DEM tile refresh.
      const normal=new T.Vector3(ground(a-.5,b)-ground(a+.5,b),1,ground(a,b-.5)-ground(a,b+.5)).normalize();
      const spine=new T.Vector3(normal.z,0,-normal.x);
      if(spine.lengthSq()<.001)spine.set(1,0,0).projectOnPlane(normal);
      spine.normalize();
      if(spine.x<0)spine.negate();
      const front=normal.clone().negate().applyAxisAngle(spine,i?.28:1.02);
      const side=new T.Vector3().crossVectors(spine,front);
      body.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,spine,front));
      body.root.position.set(a,y,b).addScaledVector(spine,-body.hipY).addScaledVector(normal,.03);
      revision=terrain.revision;
      return;
    }
    reset();
  }
  return {follow,reset};
}
