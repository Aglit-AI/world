import {dress} from '../pet/plush.js';
import {outfit} from '../pet/outfits.js';
import {exhaustJet} from './exhaust.js';
import * as T from 'three';

// A one-metre flight companion with a pressure bubble and two folding wings.
function galacticBear(style){
  const bear=new T.Group(),head=new T.Group(), wings=[];
  bear.add(head); head.position.y=.25;
  const fur=style.body,cream=0xffdda0,eye=0x231b2d,teal=style.trim,gold=0xffbb43,navy=0x223856;
  function ball(group,color,x,y,z,w,h=w,d=w,opts={}){
    const mesh=new T.Mesh(new T.SphereGeometry(1,40,28),new T.MeshStandardMaterial({color,...opts}));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh;
  }
  ball(bear,teal,0,-.18,0,.245,.29,.215);
  ball(bear,navy,0,-.14,-.2,.24,.26,.14);
  ball(bear,0xfff2dc,0,-.32,0,.245,.08,.21);
  ball(bear,navy,0,-.15,.206,.136,.089,.04);
  ball(bear,gold,0,-.15,.25,.052);
  dress(head,style,.31,-.255,.74);
  ball(head,fur,0,0,0,.32,.28,.27);
  ball(head,cream,0,-.09,.23,.15,.115,.072);
  ball(head,eye,0,-.047,.297,.062,.038,.028);
  for(const s of [-1,1]){
    ball(head,fur,.235*s,.18,0,.106);
    ball(head,0xef9a7a,.235*s,.18,.072,.064);
    ball(head,eye,.122*s,.023,.25,.039,.052,.028);
    ball(head,0xffffff,.122*s-.009,.042,.274,.013);
    ball(head,0xe98a66,.19*s,-.052,.213,.04,.024,.02);
    ball(head,0x743622,.031*s,-.126,.3,.036,.009,.008).rotation.z=.25*s;
    ball(bear,navy,.14*s,-.425,.085,.118,.108,.156);
    ball(bear,teal,.26*s,-.15,.03,.097,.182,.11).rotation.z=.54*s;
    ball(bear,gold,.32*s,-.25,.09,.097);
    ball(head,teal,.36*s,-.015,0,.058,.125,.124);
    const wing=new T.Group();bear.add(wing);wings.push(wing);wing.position.set(s*.19,-.065,-.15);
    for(let i=0;i<5;i++){
      const a=.84-i*.32, l=.36-.034*i;
      const feather=ball(wing,[0x137ead,0x07c5bd,0x5de2cc,0xffba49,0xf07b45][i],
        s*l*Math.cos(a),l*Math.sin(a),.026*i,.084,l,.049);
      feather.rotation.z=s*(a-Math.PI/2);
    }
  }
  ball(head,0xb5efff,0,0,0,.389,.389,.389,{transparent:true,opacity:.13,depthWrite:false,roughness:.12});
  ball(head,0xffffff,-.206,.217,.243,.027,.084,.015,{transparent:true,opacity:.65}).rotation.z=-.65;
  const seal=new T.Mesh(new T.TorusGeometry(.273,.034,12,48),new T.MeshStandardMaterial({color:gold}));
  seal.rotation.x=Math.PI/2;seal.position.y=-.023;bear.add(seal);
  bear.userData.animate=time=>{
    wings.forEach((w,i)=>w.rotation.y=(i?1:-1)*(.34+Math.sin(time*6)*.46));
    head.rotation.z=.09*Math.sin(time*1.5);head.rotation.y=.18*Math.sin(time*.9);
  };
  return bear;
}

// The same metre-scale craft is used by the portrait, follower and flight.
// +Z is forward. The pilot sits ahead of the player's saddle.
export function bearRocket(raw){
  const style=outfit("galactic_bear",raw);
  const root=new T.Group(),pilot=galacticBear(style);
  root.add(pilot);pilot.position.set(0,1.18,.63);
  const ivory=style.hull,brass=0xf3b155,teal=style.bands,blue=0x253552,red=style.fins;
  function part(geometry,color,x,y,z){
    const m=new T.Mesh(geometry,new T.MeshLambertMaterial({color,
      emissive:new T.Color(color).multiplyScalar(.1)}));
    root.add(m);m.position.set(x,y,z);return m;
  }
  function tube(front,back,len,z,color){
    const mesh=part(new T.CylinderGeometry(front,back,len,48),color,0,.55,z);
    mesh.rotation.x=Math.PI/2;return mesh;
  }
  tube(.31,.34,1.68,0,ivory);
  tube(.31,.315,.08,.82,brass);
  tube(.22,.31,.29,1.005,teal);
  tube(.015,.224,.37,1.335,red);
  tube(.35,.34,.12,-.8,teal);
  tube(.3,.2,.26,-.99,blue);
  tube(.2,.25,.12,-1.18,brass);
  const saddle=part(new T.SphereGeometry(1,36,24),blue,0,.856,-.15);
  saddle.scale.set(.265,.084,.41);
  for(const s of [-1,1]){
    const fin=part(new T.SphereGeometry(1,32,20),red,s*.4,.52,-.72);
    fin.scale.set(.13,.056,.47);fin.rotation.y=-s*.62;
    for(const z of [-.37,-.13,.11]){
      const rim=part(new T.CylinderGeometry(.068,.068,.05,16),brass,.321*s,.55,z);
      rim.rotation.z=Math.PI/2;
      const port=part(new T.CylinderGeometry(.05,.05,.051,16),blue,.325*s,.55,z);
      port.rotation.z=Math.PI/2;
    }
  }
  const flame=exhaustJet([[0,0,.215,1.36]]);
  flame.position.set(0,.55,-1.24);
  flame.rotation.x=Math.PI/2;
  root.add(flame);
  root.userData.animate=(time,thrust=0)=>{
    pilot.userData.animate(time);
    flame.userData.burn(thrust,time);
  };
  root.userData.animate(0);
  return root;
}
