// A broken brush circle fixed to the point of contact, independent of the
// body squash and the follower's next stride. One draw only while visible.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, DoubleSide } from 'three';

const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let brush;
function groundBrush(){
  if(brush)return brush;
  const vertices=[];
  for(const [start,sweep,width] of [[0,.98,.065],[1.18,1.72,.049],[3.16,1.23,.08],[4.65,.48,.047],[5.32,.76,.068]]){
    const edge=(i,inside)=>{
      const t=i/12,a=start+sweep*t;
      const radius=1-(inside?width*Math.sin(Math.PI*t):0);
      return [radius*Math.cos(a),0,radius*Math.sin(a)];
    };
    for(let i=0;i<12;i++)vertices.push(...edge(i,0),...edge(i,1),...edge(i+1,0),
      ...edge(i+1,0),...edge(i,1),...edge(i+1,1));
  }
  brush=new BufferGeometry();
  brush.setAttribute('position',new Float32BufferAttribute(vertices,3));
  return brush;
}
export function landing(scene){
  let mark,age=1,power=0,size=1;
  function clear(){age=1;if(mark)mark.visible=false;}
  return {
    clear,
    hit(root,strength){
      if(reduced?.matches||!root.visible)return;
      if(!mark){
        mark=new Mesh(groundBrush(),new MeshBasicMaterial({color:0xffedc7,transparent:true,
          depthWrite:false,side:DoubleSide,toneMapped:false}));
        mark.material.forceSinglePass=true;
        mark.raycast=()=>{};
        mark.name='Slime touchdown';
        scene.add(mark);
      }
      mark.position.copy(root.position);mark.position.y+=.012;
      mark.rotation.y=root.rotation.y;
      size=root.scale.x;power=Math.min(1,strength);age=0;mark.visible=true;
    },
    step(dt){
      if(age>=1)return 0;
      age+=dt/(.23+.14*power);
      if(age>=1||reduced?.matches){clear();return 0;}
      const t=1-age,spread=size*(.34+(.20+.23*power)*(1-t*t*t));
      mark.scale.setScalar(spread);
      mark.material.opacity=(.42+.36*power)*t*t;
      return power*t*t;
    },
    dispose(){if(mark){mark.removeFromParent();mark.material.dispose();mark=null;}clear();}
  };
}
