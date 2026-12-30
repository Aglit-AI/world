// Only the game draws the placards. Keep renderer dependencies out of
// the shared voice roster, including imports behind browser-only guards.
import * as T from 'three';
import {registerVillager,figure} from '../../dwamptopia/settlements/villagers.js';
import {reach} from '../../../characters/hold/arm.js';
import {G} from '../../../core.js';

let registered=false;
export function installSproulSigns(){
  if(registered)return;
  function placard(id,body,words,ink,accent,phase){
    let material;
    return (model,builder)=>{
      const h=figure(id,model,body,{builder});
      material??=lettering(T,words,ink,accent);
      const board=new T.BoxGeometry(.73,.43,.012);
      // BoxGeometry has four edge faces followed by +Z and -Z.
      const uv=board.attributes.uv;
      for(let i=0;i<uv.count;i++){
        if(i<16)uv.setXY(i,.012,.5);
        else uv.setX(i,uv.getX(i)*.5+(i>=20?.5:0));
      }
      const card=new T.Mesh(board,material);
      card.name=words.join(' ');
      card.position.set(0,1.09,.37);
      h.root.add(card);
      const hands=[false,true].map(left=>({left,pole:new T.Vector3(left?.57:-.57,-1,-.32),
        palm:new T.Vector3(),axis:new T.Vector3(),mem:{}}));
      const target=new T.Vector3();
      h.carryHands=(sk,pose)=>{
        const time=G.time.playSec+phase;
        const lift=.055*Math.sin(time*2.2)+.035*Math.sin(time*3.8);
        card.position.y=body.tall*.65+lift;
        card.rotation.set(-.09,.045*Math.sin(time*1.1),.047*Math.sin(time*1.85));
        for(const hand of hands){
          const {left}=hand;
          hand.palm.copy(left?sk.palmL:sk.palmR);
          hand.palm.y=-.012/sk.scale;
          hand.axis.set(0,1,0).applyQuaternion(card.quaternion);
          target.set(left?.36:-.36,-.055,0).applyQuaternion(card.quaternion).add(card.position);
          target.y-=sk.footLift;
          reach(sk,pose,left,target.multiplyScalar(1/sk.scale),hand);
        }
      };
      return h;
    };
  }
  registerVillager('cal_nessa_sproul',placard('cal_nessa_sproul',{file:'maren.vrm',tall:1.74},
    ['STUDY','AFTER TEN'],'#16385a','#e6a021',0));
  registerVillager('cal_marisol_sproul',placard('cal_marisol_sproul',{file:'niv.vrm',tall:1.6},
    ['ROOM TO','THINK'],'#82382b','#4e8973',2.25));
  registered=true;
}

// One two-sided sheet per speaker, reused when their outfit is rebuilt.
function lettering(T,words,ink,accent){
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=448;
  const c=canvas.getContext('2d');
  c.fillStyle='#f1d4a1';c.fillRect(0,0,768,448);
  c.strokeStyle='#bd9762';c.lineWidth=5;c.strokeRect(9,9,750,430);
  c.fillStyle=accent;
  for(const x of [30,650]){
    c.save();c.translate(x,31);c.rotate(x===30?-.16:.15);c.fillRect(0,0,89,22);c.restore();
  }
  c.textAlign='center';c.fillStyle=ink;
  words.forEach((line,i)=>{
    c.save();c.translate(384,181+i*167);c.rotate(i?.018:-.027);
    c.font='900 '+(line.length>7?120:152)+'px system-ui';
    c.fillText(line,0,0,692);c.restore();
  });
  c.strokeStyle=accent;c.lineWidth=16;c.lineCap='round';
  c.beginPath();c.moveTo(82,395);c.quadraticCurveTo(375,376,683,401);c.stroke();
  c.translate(768,0);
  if(words[1]==='THINK'){
    c.fillStyle='#c49c6e';c.fillRect(0,0,768,448);
    c.fillStyle='#674731';c.font='bold 92px system-ui';c.fillText('KITCHEN',384,255);
  }else c.drawImage(canvas,0,0,768,448,0,0,768,448);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshLambertMaterial({map});
}
