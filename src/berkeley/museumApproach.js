import {handmade} from './handmade.js';
// Entrance bays for the reconstructed galleries. Keep doors visible even
// where the streamed neighborhood has only a coarse or missing footprint.
import * as T from 'three';
import {miniature} from './miniatures.js';
import {box,createStore} from '../climb/solids.js';
export function museumApproach(venue,origin,ground){
  const paris=venue.gallery.gallery==='denon',group=new T.Group(),store=createStore();
  const [x,z]=venue.site(0),y=ground(x,z,true),normal=venue.outward;
  group.position.set(origin.x+x,origin.y+y,origin.z+z);
  group.rotation.y=normal;
  group.name=venue.name;Object.assign(group.userData,handmade,{entrance:venue.id});
  const kit=miniature(),{box:slab,rod,bead}=kit;
  const warm=paris?0xe5d7bb:0xe0ddd6,white=paris?0xffefcc:0xf8f6e8;
  const shade=paris?0xbcae96:0xb6b4ae,glass=0x42576a,roof=paris?0x485565:0x729086;
  function block(u,v,w,d,h){
    const [a,b]=venue.site(v,-u);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,normal,origin.y+y-1,origin.y+y+h,'wall'));
  }
  const width=paris?36:54,mid=paris?-6:11,depth=paris?29:22,top=paris?14.2:13.2;
  for(const k of [-1,1]){
    const edge=mid+k*width*.5,w=Math.abs(edge)-1.2,at=(edge+k*1.2)/2;
    slab(warm,at,top/2-.5,-.12,w,top+1,.66);
    slab(shade,at,.13,.25,w,.28,.32);
    block(at,-.12,w,.66,top);
    slab(warm,edge,top/2-1,-depth/2,.6,top+2,depth);
    block(edge,-depth/2,.6,depth,top);
    for(let i=1;i<=7;i++)slab(shade,at,.51*i,.213,w,.024,.024);
  }
  slab(warm,mid,top/2-.5,-depth,width,top+1,.6);
  block(mid,-depth,width,.6,top);
  slab(white,mid,top,-depth/2,width+.88,.44,depth+.9);
  slab(warm,0,(top+2.76)/2,-.12,2.41,top-2.76,.66);
  for(const h of [4.36,top-1.4,top-.7,top-.21])slab(white,mid,h,.38,width+.66,.21,.54);
  for(const k of [-1,1]){
    for(let j=0;j<(!paris&&k===1?11:5);j++){
      const a=k*(2.05+j*3.46);
      if(Math.abs(a-mid)>width/2-.84||Math.abs(a)<2.5)continue;
      for(const h of [2.16,7.14,10.47]){
        slab(shade,a,h,.305,1.87,2.74,.21);
        slab(glass,a,h,.431,1.58,2.43,.08);
        slab(white,a,h,.51,.082,2.43,.08);
        for(const v of [-.56,.45])slab(white,a,h+v,.51,1.58,.05,.08);
        slab(white,a,h+1.48,.48,2.2,.21,.65);
      }
    }
    slab(white,1.48*k,1.48,.24,.51,3,.82);
  }
  if(paris){
    // Voussoirs, a recessed fanlight and the slate roof over the court.
    for(let n=0;n<23;n++){
      const a=Math.PI*(n+.5)/23;
      slab(n===11?white:warm,1.5*Math.cos(a),2.88+1.5*Math.sin(a),.64,
        n===11?.82:.49,.203,.27,0,0,a);
      rod(shade,[0,2.88,.36],[1.24*Math.cos(a),2.88+1.24*Math.sin(a),.36],.03);
    }
    for(const k of [-1,1])for(const a of [2.35,3.33]){
      rod(white,[a*k,.32,1.06],[a*k,5.55,1.06],.37);
      for(const y of [.19,.42,5.28,5.53])slab(warm,k*a,y,1.06,.96,.2,.96);
      for(let i=-2;i<=2;i++)bead(white,k*a+i*.14,5.41,1.48,.094,.14,.095);
    }
    slab(white,0,5.75,.85,8.35,.32,2.04);
    slab(roof,mid,top+1,-3.38,width,1.32,7.59,-.36);
    for(let i=-4;i<=4;i++){
      const a=mid+i*3.7;
      slab(warm,a,top+1,-1.46,1.5,1.93,1.86);
      slab(glass,a,top+1,-.51,1.12,1.42,.12);
      slab(roof,a,top+2.03,-1.43,1.77,.27,2.29);
    }
  }else{
    // Six fluted columns with leaf capitals, pediment and copper drum.
    for(const k of [-1,1])for(const a of [2.38,7.14,11.9]){
      const x=k*a;
      block(x,3.28,1.53,1.53,11);
      rod(warm,[x,.34,3.28],[x,10.64,3.28],.71);
      for(let j=0;j<=12;j++){
        const u=Math.cos(Math.PI*j/12),v=Math.sin(Math.PI*j/12);
        rod(white,[x+u*.69,.57,3.28+v*.69],[x+u*.69,9.89,3.28+v*.69],.051);
        bead(white,x+u*.78,10.21,3.28+v*.78,.123,.38,.134);
      }
      for(const y of [.14,.37,9.94,10.64])slab(white,x,y,3.28,1.79,.24,1.79);
    }
    slab(warm,0,11.46,2.29,26.58,1.43,4.53);
    for(const h of [10.8,12.14])slab(white,0,h,2.29,27.16,.22,5.06);
    for(let i=-46;i<=46;i++){
      const h=3.4*(1-Math.abs(i)/47);
      slab(warm,i*.283,12.19+h/2,3.52,.29,h,1.71);
      slab(white,i*.283,12.24+h,3.49,.3,.26,2.54);
    }
    rod(warm,[0,top,-12],[0,top+4,-12],9.5);
    bead(roof,0,top+3.75,-12,9.86,5.76,9.86);
    rod(white,[0,top+9,-12],[0,top+10.84,-12],1.06);
  }
  const wall=kit.mesh(group);
  const shut=miniature();
  for(const k of [-1,1]){
    shut.box(0x563624,k*.6,1.38,.22,1.2,2.76,.16);
    for(const h of [.69,2.03])shut.box(glass,k*.6,h,.33,.95,1.02,.08);
    shut.box(0xc1a15e,k*.14,1.21,.45,.065,.44,.1);
  }
  const leaf=shut.mesh(group),[a,b]=venue.site(.16);
  const gate=store.add(box(origin.x+a,origin.z+b,1.2,.1,normal,origin.y+y-.5,origin.y+y+2.76,'smooth',{noGrip:true}));
  const pass=()=>false,opaque=wall.material;
  function passable(value){gate.footprint=value?pass:null}
  function showRoom(value,windows){
    leaf.visible=!value;
    passable(false);
    if(wall.material!==opaque){wall.material.dispose();wall.material=opaque}
    if(value&&windows){
      wall.material=opaque.clone();
      windows.apply(wall.material);
    }
  }
  return {store,group,y,showRoom,passable,dispose(){
    showRoom(false);
    group.removeFromParent();
    for(const mesh of [leaf,wall]){mesh.geometry.dispose();mesh.material.dispose()}
  }};
}
