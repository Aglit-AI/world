// One reusable human mirror for the standalone studio and the in-game editor.
import { Scene, OrthographicCamera, Color } from 'three';
import { humanRig, BONES, PARENT, onFabricReady } from '../anime/human.js';
import { wearLook } from './paint.js';

export function mirrorView(host, request, standalone=false) {
  const camera=new OrthographicCamera(-1,1,1,-1,.01,10);
  const scene=new Scene();
  const room=humanRig(BONES,PARENT,{frame:'female'},false);
  const bones=room.humanoid.humanBones, mesh=room.scene.getObjectByName('Aglit human');
  const body={humanMesh:mesh,model:{frame:'female'},set:{}};
  scene.add(room.scene);
  onFabricReady(request);
  const clear=new Color();
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let framing=null, from=null, start=0, wasEditing=false;
  function dress(model,look){
    if(!look)return;
    body.model=model;
    wearLook(body,look);
    request();
  }
  function draw(studio,renderer,time){
    const w=innerWidth,h=innerHeight,aspect=w/h;
    const split=aspect>1.1&&(w>=850||h<=600);
    const deck=studio.editing?host.querySelector('.look-studio').getBoundingClientRect():{width:0,height:0};
    const wide=split?w-deck.width:w, tall=split?h:h-deck.height;
    const pose=studio.inspection, hand=pose==='hand', face=pose==='head'||studio.closeUp;
    const tPose=pose==='t'||hand;
    const {build,stature,headSize,shoulderWidth,chestSize}=body;
    const width=shoulderWidth*Math.sqrt(chestSize),depth=chestSize;
    room.scene.scale.set(build*stature,stature,Math.sqrt(build)*stature);
    room.scene.rotation.y=studio.angle;
    bones.chest.scale.set(width,1,depth);
    bones.neck.scale.set(headSize/(width*build),headSize,headSize/(depth*Math.sqrt(build)));
    bones.spine.rotation.x=body.slouch*.55;
    bones.chest.rotation.x=body.slouch*.45;
    bones.neck.rotation.x=-body.slouch*.58;
    for(const side of ['left','right']){
      const sign=side==='left'?1:-1;
      bones[side+'UpperArm'].rotation.z=tPose?0:-sign*(Math.PI/2-mesh.geometry.userData.armSpread);
      bones[side+'LowerArm'].rotation.y=tPose?0:-sign*.14;
      bones[side+'Hand'].rotation.x=hand?-Math.PI/2:tPose?0:-.84;
    }
    const aim=hand?bones.leftHand:face?bones.head:null;
    const boots=studio.bootDetail;
    const span=boots?.79:hand?.38:face?.68:2.107;
    const fit=boots?.72*Math.max(1,build):hand?.349:face?.63:tPose?1.75:.97;
    const framingScale=face?stature*headSize:hand?stature:Math.max(1,stature);
    const zoom=Math.max(span*h/tall,fit*h/wide)*framingScale;
    const dx=zoom*(w-wide)/(2*h),dy=-zoom*(h-tall)/(2*h);
    if(aim)aim.localToWorld(camera.position.set(hand?.062:0,face?.084:0,0));
    else camera.position.set(0,(boots?.27:.906)*stature,0);
    const target=[zoom,dx,dy,camera.position.x,camera.position.y,camera.position.z];
    if(wasEditing!==studio.editing){
      wasEditing=studio.editing;
      start=time;from=framing;
    }
    const progress=Math.min(1,(time-start)/410);
    if(!from||reduce.matches||pose||progress>=1){
      framing=target;from=null;
    }else{
      framing=target.map((v,i)=>v+(from[i]-v)*(1-progress)**3);
      request();
    }
    const [v,x,y,px,py,pz]=framing;
    camera.left=x-aspect*v/2;camera.right=x+aspect*v/2;
    camera.top=y+v/2;camera.bottom=y-v/2;
    camera.updateProjectionMatrix();
    camera.position.set(px,py,pz+4);
    const alpha=renderer.getClearAlpha(),auto=renderer.autoClear;
    renderer.getClearColor(clear);
    try {
      renderer.autoClear=true;
      renderer.setClearColor(pose==='t'?0x818181:0x9fb3c9,standalone&&pose!=='t'?0:1);
      renderer.render(scene,camera);
    } finally {
      renderer.setClearColor(clear,alpha);
      renderer.autoClear=auto;
    }
  }
  return {dress,draw,reset(){framing=from=null;wasEditing=false;}};
}
