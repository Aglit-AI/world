import * as T from 'three';
import {box} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';

// East wall of the Chávez Student Center, looking out over Upper Sproul.
// Positive local x follows the surveyed wall north toward Sather Gate.
const X=-159.15,Z=244.42,yaw=Math.atan2(8.9,-1.6),c=Math.cos(yaw),s=Math.sin(yaw);
const site=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const ivory='#fff6da',concrete='#cfc5b6',navy='#142e50',blue='#254f79',gold='#ffbd39',steel='#91a6a8';

// Raised lettering, batched with the architecture. Each pair of digits is
// one point on a four by six grid, with a space for lifting the pen.
const letters={
  A:'002640 1131',B:'000636452303 23413000',C:'4536160501103041',
  D:'00062645412000',E:'46060040 0323',F:'000646 0323',G:'45361605011030414323',
  H:'0006 0343 4046',L:'060040',N:'00064046',O:'103041453616050110',
  P:'00063645443303',R:'00063645443303 2340',T:'0646 2620'
};
function lettering(kit,text,x,y,z,h,color){
  const unit=h/6;
  let left=x-unit*(text.length*6-2)/2;
  for(const ch of text){
    if(ch!==' ')for(const path of letters[ch].split(' ')){
      for(let j=2;j<path.length;j+=2){
        const a=+path[j-2],b=+path[j-1],dx=path[j]-a,dy=path[j+1]-b;
        kit.box(color,left+(a+dx/2)*unit,y+(b+dy/2)*unit,z,
          (Math.hypot(dx,dy)+.55)*unit,.81*unit,.034,0,0,Math.atan2(dy,dx));
      }
    }
    left+=6*unit;
  }
}

function signs(kit,y){
  // Round enamel medallion over the doors. A sculpted gold bear peeks
  // over the lettering, framed by a double lip.
  kit.rod(navy,[0,y,3.61],[0,y,3.87],.93,true);
  kit.bead(navy,0,y,3.88,.92,.92,.092);
  kit.hoop(gold,0,y,3.86,.82);
  for(const k of [-1,1]){
    kit.bead(gold,.24*k,y+.44,3.99,.105,.108,.053);
    kit.bead('#7d4326',.24*k,y+.44,4.026,.063,.065,.035);
  }
  kit.bead(gold,0,y+.286,4,.308,.232,.08);
  for(const k of [-1,1])kit.bead(navy,k*.115,y+.311,4.08,.025);
  kit.bead(ivory,0,y+.204,4.08,.14,.093,.034);
  kit.bead(navy,0,y+.241,4.114,.051,.031,.018);
  lettering(kit,'THE GOLDEN BEAR',0,y-.151,4.002,.093,ivory);
  lettering(kit,'CAFE',0,y-.454,4.002,.194,gold);
  kit.box(navy,-2.26,y-1.64,2.151,1.12,.471,.055);
  lettering(kit,'OPEN',-2.26,y-1.75,2.207,.226,'#ff8364');
  // The long name is legible from the other side of the pedestrian mall.
  kit.box(navy,6.75,y-.17,3.641,8.63,.792,.146);
  kit.box(gold,6.75,y-.55,3.716,8.64,.048,.034);
  lettering(kit,'THE GOLDEN BEAR',6.75,y-.394,3.742,.46,ivory);
}

export function goldenBear(root,ground,origin,store){
  const group=new T.Group(),kit=miniature(true);
  group.name='Golden Bear Café • Upper Sproul';
  group.position.set(X,0,Z);group.rotation.y=yaw;
  const floor=(u,v)=>ground(...site(u,v));
  function solid(u,v,w,d,bottom,top,kind='thing',extra){
    const [x,z]=site(u,v);
    store.add(box(origin.x+x,origin.z+z,w/2,d/2,yaw,origin.y+bottom,origin.y+top,kind,extra));
  }
  const base=floor(0,2.1)+.11;
  // The entrance apron meets a gently sloping plaza. Keep the raised
  // terrace away from the walk through to Sather Gate.
  const deck=Math.max(floor(3.2,8.3),floor(13.3,8.3),floor(3.2,2.1))+.085;
  function terrace(u,v,w,d,y){
    kit.box(concrete,u,y-.535,v,w,1.01,d);
    kit.box('#e9dccc',u,y-.03,v,w+.03,.06,d+.03);
    solid(u,v,w,d,y-1.04,y,'roof');
  }
  terrace(-.75,2.29,7.5,3.7,base);
  terrace(8.25,4.49,10.5,7.98,deck);
  terrace(8.25,8.72,10.5,.48,deck-.19);
  terrace(13.74,5,.48,7,deck-.21);
  // Glazed bays, transoms, mullions and reflected strips of sky. The
  // projecting volume covers the ordinary procedural shop behind it.
  kit.box(navy,4.5,base+1.28,.93,18,4.62,2.18);
  solid(4.5,.93,18,2.32,base-1.03,base+3.59,'wall');
  for(let i=0;i<12;i++){
    const x=i*1.5-3.75,door=i===2||i===3;
    kit.box(['#466878','#364f65','#244159','#2b4857'][i%4],x,base+1.28,2.034,1.446,2.61,.04);
    kit.box('#86a5a8',x,base+2.96,2.042,1.445,.598,.035);
    kit.box('#73959d',x-.336,base+1.96,2.063,.112,1.093,.012,0,0,-.38);
    kit.box(steel,x-.75,base+1.7,2.074,.066,3.46,.1);
    if(door){
      const side=i===2?-1:1;
      kit.box(steel,side*.168,base+1.132,2.177,.053,.737,.064);
      for(const dy of [.826,1.44])kit.box(steel,side*.168,base+dy,2.13,.058,.055,.141);
      kit.box(ivory,side*.93,base+1.519,2.091,.309,.397,.026);
      kit.box(blue,side*.93,base+1.614,2.114,.233,.104,.026);
    }else{
      kit.box('#aa805a',x,base+.54,2.088,1.441,.09,.156);
      for(let j=0;j<5;j++)kit.box('#bfa88c',x+(j-2)*.27,base+.126,2.063,.251,.71,.043);
      if(i%3===2){
        kit.rod(navy,[x,base+2.65,2.107],[x,base+2.16,2.107],.013);
        kit.rod(gold,[x,base+2.03,2.125],[x,base+2.2,2.125],.167,true);
        kit.bead('#fff2ae',x,base+2.025,2.13,.117,.083,.108);
      }
    }
  }
  for(const y of [2.62,3.31])kit.box(steel,4.5,base+y,2.084,18,.087,.123);
  // Folded-plate roof with matching ridges for landing or climbing.
  const span=4.5,rise=.79,eave=base+3.48;
  for(let i=-1;i<=3;i++){
    const x=i*span;
    for(const k of [-1,1]){
      if(i===-1&&k<0||i===3&&k>0)continue;
      const angle=-k*Math.atan2(rise,span/2),len=Math.hypot(span/2,rise)+.06;
      kit.box(concrete,x+k*span/4,eave+rise/2-.11,1.732,len,.222,3.87,0,0,angle);
      kit.box(ivory,x+k*span/4,eave+rise/2-.086,3.671,len,.318,.138,0,0,angle);
      const [px,pz]=site(x+k*span/4,1.73);
      store.add(box(origin.x+px,origin.z+pz,3.87/2,span/4,yaw+Math.PI/2,
        origin.y+eave-.23,origin.y+eave+(k>0?rise:0),'roof',{tilt:-k*rise,thick:.23}));
    }
  }
  for(const u of [-4.5,-2.25,2.25,6.75,11.25,13.5]){
    const y=u<3?base:deck,top=eave+(u===-4.5||u===13.5?rise:0);
    kit.rod(ivory,[u,y,3.298],[u,top,3.298],.146);
    kit.rod(concrete,[u,y,3.298],[u,y+.285,3.298],.195);
    solid(u,3.298,.294,.294,y,top,'wall');
  }
  signs(kit,base+3.4);
  // Café furniture and shade stay in this same static mesh.
  function table(u,v,shade){
    const y=deck+.76;
    kit.rod(steel,[u,deck,v],[u,y,v],.053);
    kit.rod(steel,[u,deck,v],[u,deck+.048,v],.271);
    kit.rod(ivory,[u,y-.075,v],[u,y,v],.596);
    solid(u,v,1.06,1.06,deck,y);
    for(const k of [-1,1]){
      const x=u+k*.909;
      kit.box(ivory,x,deck+.449,v,.443,.05,.465);
      for(const a of [-1,1]){
        const z=v+a*.193;
        kit.rod(steel,[x-k*.21,deck,z],[x-k*.132,deck+.439,z],.022);
        kit.rod(steel,[x+k*.169,deck,z],[x+k*.264,deck+.878,z],.022);
      }
      for(const h of [.699,.826])kit.box(ivory,x+k*.245,deck+h,v,.053,.088,.458);
    }
    kit.rod(ivory,[u+.259,y,v+.148],[u+.259,y+.167,v+.148],.057,true);
    kit.rod('#ab724b',[u+.259,y+.038,v+.148],[u+.259,y+.108,v+.148],.055);
    if(shade){
      kit.rod(steel,[u,y,v],[u,deck+2.85,v],.032);
      kit.rod(blue,[u,deck+2.21,v],[u,deck+2.565,v],1.353,true);
      kit.rod(navy,[u,deck+2.56,v],[u,deck+2.795,v],.878,true);
      kit.rod(gold,[u,deck+2.185,v],[u,deck+2.224,v],1.36);
      kit.bead(gold,u,deck+2.824,v,.07);
      solid(u,v,2.11,2.11,deck+2.18,deck+2.7,'roof');
    }
  }
  table(4.61,6.655,true);table(7.924,5.063,false);table(11.263,6.655,true);
  for(const u of [4.45,11.65]){
    kit.box(concrete,u,deck+.26,8.09,2.57,.52,.648);
    kit.box(ivory,u,deck+.51,8.09,2.648,.112,.723);
    solid(u,8.09,2.648,.723,deck,deck+.565);
    for(let i=0;i<7;i++){
      const x=u+(i-3)*.344;
      kit.bead(i%2?'#699967':'#386d53',x,deck+.66,8.09,.31,.218+i%3*.052,.278,i);
      kit.bead(i%2?gold:'#e2add8',x,deck+.838+i%3*.052,8.236,.084);
    }
  }
  kit.mesh(group);
  root.add(group);
}
