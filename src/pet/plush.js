import * as T from 'three';
import {part,mergeGeometries,disposeTree,outlineMat} from '../toon.js';
import {wearShape} from './wear.js';
import {outfit} from './outfits.js';

const orb=new T.SphereGeometry(1,48,32), small=new T.SphereGeometry(1,24,16);
const paint=new T.MeshLambertMaterial({vertexColors:true,emissive:0x151019});
const milk='#fff4d9', ink='#342238', blush='#ff9285', gold='#ffb83f', sides=[-1,1];
const oval=(color,x,y,z,sx,sy=sx,sz=sx,rz=0,ry=0,rx=0)=>
  part(Math.max(sx,sy,sz)>.3?orb:small,color,{x,y,z,sx,sy,sz,rz,ry,rx});
function group(parent,x=0,y=0,z=0){
  const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g;
}
function batch(parent,parts){
  const m=new T.Mesh(mergeGeometries(parts),paint);
  m.castShadow=true;
  // Smooth normals let the ink pass reuse the same buffers.
  if(parts.length>1){
    const edge=new T.Mesh(m.geometry,outlineMat(.010,'#493441'));
    edge.userData.isOutline=edge.userData.sharedGeometry=true;
    m.add(edge);
  }
  parent.add(m);return m;
}

// The slime's hat brim sits at .50 and its collar centre at .158.
// Fit each independently so they follow the head and stay clear of the saddle.
export function dress(head,style,top,chin,width,depth=width){
  for(const hat of [true,false]){
    const geo=hat?wearShape(style.hat,'none'):wearShape('none',style.neck);
    if(!geo)continue;
    const mesh=new T.Mesh(geo,paint);
    mesh.userData.sharedGeometry=true;
    mesh.scale.set(width,width,hat?width:depth);
    mesh.position.y=hat?top-.50*width:chin-.158*width;
    head.add(mesh);
  }
}

// Follow the curvature of the forehead so painted markings stay flat in profile.
function marking(color,x,y,w,h){
  const g=part(new T.CircleGeometry(1,32),color,{x,y,sx:w,sy:h});
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i);
    p.setZ(i,.49*Math.sqrt(1-(u/.55)**2-(v/.46)**2)+.006);
  }
  g.computeVertexNormals();
  return g;
}

function face(head,id,style){
  const duck=id==='cat_horse', cat=id==='dolphin_cat';
  const {body:c,trim:b}=style;
  const parts=[oval(c,0,0,0,.55,.46,.49)],eyes=[];
  for(const s of sides){
    eyes.push(oval(ink,s*.207,.011,.452,.055,.073,.035,0,s*.38),
      oval('#ffffff',s*.207-.012,.039,.483,.018));
    parts.push(oval(blush,s*.304,-.083,.401,.069,.031,.018,0,s*.61));
    if(cat){
      parts.push(oval(c,s*.334,.335,0,.146,.239,.13,-s*.36),
        oval(blush,s*.339,.355,.075,.083,.139,.072,-s*.36),
        oval(milk,s*.066,-.119,.469,.094,.069,.036));
      for(const d of [-1,1])parts.push(oval(ink,s*.389,-.14+d*.041,.351,.136,.008,.009,s*d*.18,s*.48));
    }else if(duck){
      parts.push(oval(c,s*.445,style.hat==='none'?.294:.15,-.145,.103,.23,.085,-s*.65),
        oval(b,s*.466,style.hat==='none'?.318:.168,-.096,.055,.145,.044,-s*.65));
    }else{
      parts.push(oval(b,s*.48,.05,-.09,.19,.096,.118,-s*.34),
        oval(milk,s*.51,.218,0,.108,.181,.098,-s*.72),
        oval(milk,s*.598,.331,0,.061,.117,.064,-s*.25));
    }
  }
  if(cat)parts.push(oval('#b94f60',0,-.079,.506,.042,.026,.025));
  else if(duck){
    parts.push(oval('#e98030',0,-.139,.483,.157,.046,.118),
      oval(gold,0,-.091,.501,.184,.059,.142));
  }else{
    parts.push(oval('#dc4940',0,-.19,.466,.063,.088,.04),
      oval('#ed8631',0,-.129,.479,.091,.048,.068),oval(gold,0,-.085,.491,.115,.064,.094));
  }
  // A cream blaze and a swept forelock distinguish the pony from the calf.
  if(duck){
    parts.push(marking(milk,0,.223,.064,.104));
    for(let i=0;i<5;i++)parts.push(oval(b,0,.243-i*.153,-.419-i*.025,.137,.175,.147));
  }
  if(cat)for(let j=-1;j<=1;j++)
    parts.push(marking(b,j*.103,.27+.032*Math.abs(j),.031,.081));
  if(style.hat==='none'){
    if(duck)for(let i=-1;i<=1;i++)parts.push(oval(b,i*.096,.403-.025*i,.153,.096,.112,.189,.46,0,.38));
    else if(!cat)for(let i=-1;i<=1;i++)parts.push(oval('#ef5947',0,.467-i*i*.031,i*.129,.083,.139-i*i*.036,.101));
  }
  batch(head,parts);
  dress(head,style,.345,-.324,1.03,.99);
  return batch(head,eyes);
}

export function plush(id,look){
  const cat=id==='dolphin_cat', duck=id==='cat_horse', buffalo=id==='winged_buffalo';
  const style=outfit(id,look.outfit), {body:c,trim:b}=style;
  const root=new T.Group(), torso=group(root), limbs=[], wings=[];
  const head=group(torso,0,cat?.215:1.69,cat?.665:.793);
  if(buffalo)head.scale.set(1.11,1.04,1.02);
  const eyes=face(head,id,style);
  const y=cat?-.118:1, z=cat?-.19:-.085;
  const parts=[oval(c,0,y,z,.495,cat?.365:.469,.856),
    oval(milk,0,y-.132,z+.041,.452,cat?.268:.365,.795),
    oval(b,0,y+.311,z,.49,.174,.47),
    oval('#693c48',0,y+.356,z,.425,.144,.398)];
  if(!cat)parts.push(oval(c,0,1.318,.543,.386,.504,.403,0,0,.45));
  if(buffalo){
    // Rounded cape of darker winter fur over the shoulders.
    for(let i=-2;i<=2;i++)
      parts.push(oval(b,i*.17,1.164+.035*Math.abs(i),.574-.024*i*i,.189,.223,.224));
  }
  const tail=group(torso,0,y,z-.68);
  if(cat){
    for(const s of sides){
      batch(group(tail),[oval(b,0,.29+s*.164,-.431,.095,.155,.388,0,0,.48+s*.61),
        oval(c,0,.302+s*.177,-.437,.102,.096,.312,0,0,.48+s*.61)]);
      const fin=group(torso,s*.39,y,.105);
      batch(fin,[oval(b,s*.198,0,-.136,.349,.079,.167,s*.14,s*.53)]);
      wings.push(fin);
      for(let j=0;j<3;j++)parts.push(oval(milk,s*(.489-.03*j*j),y+.02,z-.185*j,.026,.071-j*.011,.047));
    }
    batch(tail,[oval(c,0,0,-.174,.223,.212,.37,0,0,.56)]);
  }else{
    for(const s of sides){
      for(const d of sides){
        const leg=group(torso,s*.257,.876,z+d*.423);
        if(buffalo)leg.scale.set(1.18,1,1.16);
        batch(leg,[oval(c,0,-.278,0,.175,.425,.18),oval(milk,0,-.57,0,.154,.176,.149),
          oval(b,0,-.73,.025,.165,.151,.19)]);
        limbs.push(leg);
      }
      if(buffalo){
        const wing=group(torso,s*.365,1.23,-.239);
        const feathers=[oval(milk,s*.211,0,0,.352,.174,.294)];
        for(let j=0;j<4;j++)feathers.push(oval(j===0?'#ffdc96':milk,s*(.576-j*.078),.091-j*.101,-.081-j*.058,.423-j*.04,.092,.128,s*(.24-j*.112),s*(.27+j*.053)));
        batch(wing,feathers);wings.push(wing);
      }else{
        for(let i=0;i<3;i++)parts.push(oval(milk,s*(.468-i*.012),1.098-i*.07,-.277+i*.051,.069,.082,.257-i*.035,0,0,.32-i*.15));
      }
    }
    const locks=[];
    for(let j=-1;j<=1;j++)locks.push(oval(j?b:c,j*.087,duck?-.226:.085,-.245,.109,.146,.4,0,-j*.23,duck?-.91:.64));
    batch(tail,locks);
  }
  // A piped saddle blanket with a little brass clasp on either flank.
  for(const s of sides){
    parts.push(oval(b,s*.428,y+.168,z,.064,.176,.278),
      oval('#663c48',s*.464,y+.151,z,.04,.14,.207),
      oval(gold,s*.501,y+.12,z,.021,.062,.062),
      oval('#fff5c6',s*.518,y+.136,z+.01,.009,.02,.02));
  }
  batch(torso,parts);
  const size=cat?.81:duck?(look.size||1):1;
  root.scale.setScalar(size);
  let time=0,step=0;
  function tick(dt,st){
    time+=dt;step+=dt*(3+st.speed*1.1);
    const walk=Math.min(1,st.speed*.32);
    eyes.scale.y=Math.min(1,.08+Math.abs(time%3.6-3.45)*12);
    head.rotation.z=.046*Math.sin(time*1.6);
    head.rotation.x=.042*Math.sin(time*2.7)+walk*.05*Math.cos(step*2);
    torso.position.y=.016*Math.sin(time*2.7)+walk*.042*Math.abs(Math.sin(step));
    tail.rotation.y=(cat?-.44:0)+(cat?.46:.24)*Math.sin(cat?step:time*3);
    limbs.forEach((l,i)=>l.rotation.x=st.air?.53:walk*.58*Math.sin(step)*(i===0||i===3?1:-1));
    wings.forEach((w,i)=>{
      const fold=cat||st.air?0:1;
      w.rotation.y=sides[i]*fold*.89;
      w.rotation.z=sides[i]*(cat?.26*Math.sin(step):st.air?.56*Math.sin(time*6):-.19+.058*Math.sin(time*3));
    });
  }
  tick(0,{speed:0});
  return {root,look,seatY:1.5*size,headY:2.08*size,tick,
    setDetail(level){
      if(root.userData.level===level)return;
      root.userData.level=level;
      root.traverse(o=>{if(o.userData.isOutline)o.visible=level===0});
    },
    dispose(){root.removeFromParent();disposeTree(root)}};
}
