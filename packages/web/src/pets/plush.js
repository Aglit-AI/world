import * as T from 'three';
import {isPremium} from './catalog.js';
import {crown,festivalTail} from './festival.js';
import {disposeTree} from '../rendering/toon.js';
import {wearShape,sweep} from './wear.js';
import {outfit} from './outfits.js';
import {expression,headShape} from './expression.js';
import {paint,oval,batch,detail,loft,cream as milk} from './sculpt.js';

const gold='#ffb83f', sides=[-1,1];
function group(parent,x=0,y=0,z=0){
  const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g;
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

function face(head,id,style){
  const duck=id==='cat_horse',cat=id==='dolphin_cat';
  const {body:c,trim:b}=style;
  const special=isPremium(id);
  const parts=[headShape(style,cat||special)];
  if(special)crown(parts,id,style);
  else
  for(const s of sides){
    if(cat){
      // Tapered ears with a peach lining and a split tuft at the base.
      parts.push(loft([[.285*s,.16,0,0,0],[.307*s,.235,0,.193,.127],
        [.33*s,.345,0,.155,.112],[.385*s,.503,-.012,.079,.068],
        [.411*s,.563,-.028,.039,.039],[.42*s,.579,-.04,0,0]],c),
        loft([[.32*s,.274,.11,0,0],[.34*s,.327,.106,.084,.021],
          [.39*s,.48,.055,.034,.016],[.411*s,.533,.021,0,0]],'#ff978b'));
      for(let i=0;i<2;i++)parts.push(sweep([[s*.398,-.13-i*.074,.16,.107],[s*.545,-.13-i*.078,.112,.058],[s*(.64-i*.046),-.078-i*.124,.087,.001]],c));
    }else if(duck){
      const drop=style.hat==='none'?0:.118;
      parts.push(loft([[s*.34,.157-drop,-.09,0,0],[s*.414,.262-drop,-.119,.093,.093],
        [s*.49,.404-drop,-.132,.092,.081],[s*.536,.522-drop,-.134,.038,.04],
        [s*.547,.537-drop,-.14,0,0]],c),
        oval(b,s*.482,.382-drop,-.074,.056,.134,.038,-s*.48));
    }else{
      parts.push(oval(b,s*.502,.062,-.042,.215,.099,.118,-s*.34),
        oval('#f19078',s*.57,.027,.041,.103,.04,.019,-s*.33),
        sweep([[s*.392,.167,-.01,.111],[s*.558,.202,0,.095],
          [s*.662,.312,0,.056],[s*.668,.464,.015,.003]],k=>k<.21?'#ac5234':k<.31?gold:k<.37?'#9c5439':k<.45?'#ffce76':milk,{steps:36,sides:28}));
    }
  }
  if(duck){
    parts.push(oval('#d66a23',0,-.136,.523,.146,.056,.122),
      oval('#843321',0,-.112,.54,.165,.024,.126),
      loft([[0,-.115,.513,0,0],[0,-.106,.536,.182,.142],
        [0,-.086,.545,.184,.144],[0,-.042,.505,.124,.096],[0,-.019,.47,0,0]],gold,56));
    parts.push(oval('#ffe8a1',-.085,-.063,.627,.039,.008,.014,0,-.42));
    for(const s of sides)parts.push(oval('#b96127',s*.059,-.051,.597,.012,.007,.014));
    for(let i=0;i<5;i++)parts.push(oval(b,0,.243-i*.153,-.419-i*.025,.137,.175,.147));
    if(style.hat==='none'){
      for(let i=0;i<3;i++)parts.push(sweep([[.15-i*.094,.379,.024,.055],
        [.1-i*.105,.452,.166,.089],[.032-i*.116,.393,.302,.079],
        [-.087-i*.104,.303+i*.035,.395-i*.052,.004]],b,{steps:34,sides:22}));
    }
  }else if(!cat&&!special){
    parts.push(oval('#db3441',0,-.203,.466,.062,.09,.046),
      oval('#e97727',0,-.138,.494,.103,.042,.098),
      oval(gold,0,-.091,.5,.118,.063,.119));
    for(let i=-1;i<=1;i++){
      if(style.hat==='none')parts.push(oval('#ed4140',0,.477-i*i*.036,i*.144,.089,.157-i*i*.034,.104));
      if(style.hat!=='none')continue;
      parts.push(sweep([[i*.114,.398,.08,.037],[i*.12,.402,.22,.105],
        [i*.138,.34,.312,.086],[i*.169+.037,.238+.038*Math.abs(i),.412,.004]],b,{steps:30,sides:18}));
    }
  }
  if(duck||cat||id==='winged_buffalo'){
    const down=new T.Color(c).lerp(new T.Color(milk),duck?.54:.31);
    for(const s of sides){
      // Graduated locks under the ears. Keep the centre clear for neckwear.
      if(!cat)for(let j=0;j<3;j++){
        const y=-.088-j*.067,tip=(duck?.595:.633)-j*.039;
        parts.push(sweep([[s*.387,y,.13,.074],[s*.492,y-.025,.115,.068],
          [s*tip,y+.022,.047,.002]],j===1?c:down,{steps:14,sides:10}));
      }
      if(cat)for(let j=0;j<2;j++)parts.push(sweep([[s*.328,.24,.108,.028],
        [s*(.352+.041*j),.304,.136,.026],[s*(.372+.048*j),.364-.04*j,.107,.001]],milk,{steps:12,sides:8}));
    }
  }
  batch(head,parts);
  dress(head,style,.368,-.323,1.06,1.025);
  return expression(head,id,style);
}

// One cycle from hoof plant through push-off, folding and renewed contact.
// The forelegs reach out before contact, reversing the hind leg path.
const sprintReach=[.06,.37,.51,.49,.34,.15,-.04,-.17,-.21,-.22,-.21,-.17];
const sprintLift=[0,.025,.125,.21,.255,.295,.33,.345,.30,.205,.10,.023];
function strideCurve(keys,phase){
  const t=(phase+2)*keys.length, i=Math.floor(t), f=t-i, n=keys.length;
  const a=keys[(i-1)%n], b=keys[i%n], c=keys[(i+1)%n], d=keys[(i+2)%n];
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
}

export function plush(id,look){
  const cat=id==='dolphin_cat', duck=id==='cat_horse', buffalo=id==='winged_buffalo';
  const hare=id==='moon_hare',fox=id==='bloom_fox';
  const style=outfit(id,look.outfit), {body:c,trim:b}=style;
  const root=new T.Group(), torso=group(root), limbs=[], wings=[];
  const head=group(torso,0,cat?.215:1.69,cat?.665:.793);
  if(buffalo)head.scale.set(1.11,1.04,1.02);
  const eyes=face(head,id,style);
  if(hare||fox){
    head.scale.setScalar(hare?1.09:1.02);
    head.position.y=hare?1.566:1.63;
    torso.scale.set(hare?1.03:.95,hare?.84:.90,hare?.83:1.04);
    head.scale.y/=torso.scale.y;
  }
  const y=cat?-.118:1, z=cat?-.19:-.085;
  // Body sections run from rump to breast. A single surface rolls into
  // the neck, with a cream countershade continuing up the chest.
  const profile=cat?[
    [0,-1.16,-.06,.02,.02],[0,-.95,.023,.143,.147],[0,-.68,.106,.286,.258],
    [0,-.38,.132,.431,.351],[0,-.075,.123,.495,.395],[0,.217,.093,.485,.417],
    [0,.485,.022,.447,.412],[0,.704,-.05,.326,.321],[0,.881,-.11,0,0]
  ]:[
    [0,-.966,-1.02,0,0],[0,-.881,-1.02,.278,.283],[0,-.645,-1,.454,.431],
    [0,-.41,-.981,.483,.452],[0,-.11,-.974,.477,.449],[0,.16,-1.014,.486,.473],
    [0,.385,-1.12,.481,.562],[0,.569,-1.208,.432,.59],[0,.74,-1.279,.356,.528],
    [0,.886,-1.353,.233,.374],[0,.979,-1.431,0,0]
  ];
  const baseCoat=new T.Color(c),mane=new T.Color(b),bib=new T.Color(milk),tint=new T.Color();
  const coat=loft(profile,(t,u,v,d)=>{
    const chest=v-(cat?.37:.55)+Math.max(0,d-.28)*.85;
    tint.copy(baseCoat);
    if(buffalo)tint.lerp(mane,T.MathUtils.smoothstep(d,.295,.4));
    return tint.lerp(bib,T.MathUtils.smoothstep(chest,-.095,.095));
  },128,12).rotateX(Math.PI/2);
  const parts=[coat];
  const tail=group(torso,0,y,z-.68);
  if(cat){
    const flukes=[];
    for(const s of sides){
      // Two swept tail lobes, indigo tips and a pale ray along each leading edge.
      flukes.push(sweep([[0,.138,-.253,.071],[0,.249+s*.085,-.385,.149],
        [0,.329+s*.19,-.575,.157],[0,.386+s*.311,-.679,.103],
        [0,.432+s*.357,-.816,.002]],k=>k>.84?milk:k>.71?'#90f6df':k>.61?c:b,{steps:40,sides:24,squash:1.08}));
      flukes.push(sweep([[s*.078,.144,-.244,.008],[s*.148,.241+s*.114,-.413,.024],
        [s*.133,.34+s*.221,-.57,.014],[s*.053,.41+s*.34,-.758,.001]],c));
      const fin=group(torso,s*.391,y-.033,.137);
      const rays=[];
      for(let i=0;i<3;i++)rays.push(sweep([[0,0,0,.056],[s*(.18-i*.026),-.038,-.081-i*.074,.081],
        [s*(.347-i*.055),-.051,-.207-i*.081,.048],[s*(.441-i*.078),.012,-.327-i*.065,.002]],
        k=>k>.8?milk:k>.62?'#95f6e2':b,{squash:1.3}));
      batch(fin,rays,.005);wings.push(fin);
      for(let j=0;j<3;j++){
        const x=[.399,.343,.266][j];
        parts.push(oval(milk,s*x,y+.056,z-.26-j*.122,.033,.049-j*.011,.029,0,s*.52));
      }
    }
    flukes.push(sweep([[0,-.02,.09,.186],[0,.027,-.124,.146],[0,.158,-.267,.111],[0,.228,-.361,.058]],c));
    batch(tail,flukes,.007);
  }else{
    for(const s of sides){
      for(const d of sides){
        const leg=group(torso,s*.257,.876,z+d*.423);
        if(buffalo)leg.scale.set(1.19,1,1.16);
        if(hare||fox){
          const hind=d<0&&hare;
          const ankle=hind?.205:.141;
          const paw=[oval(c,0,-.252,-.045,hind?.26:.168,.449,hind?.309:.18),
            oval(hare?milk:b,0,-.548,.018,ankle,.219,ankle),
            oval(milk,0,-.729,.092,ankle+.022,.149,hind?.293:.203)];
          for(let toe=-1;toe<=1;toe++)paw.push(oval(milk,toe*.075,-.772,hind?.313:.23,.072,.088,.082));
          batch(leg,paw,.006);limbs.push(leg);continue;
        }
        const hoof=loft([[0,-.876,.034,0,0],[0,-.872,.034,.128,.151],[0,-.844,.034,.157,.179],
          [0,-.782,.027,.155,.174],[0,-.666,.001,.131,.135],[0,-.632,0,.121,.118],
          [0,-.627,0,0,0]],(t,u,v,h)=>h<-.848?'#512e3c':b,48,5);
        if(duck){
          // Two hinged segments and a level hoof. Keep the joints inside
          // overlapping rounded ends, including at full knee flexion.
          const joint=group(leg,0,-.39,0),foot=group(joint,0,-.36,0);
          batch(leg,[oval(c,0,-.125,-.018*d,.19,.337,.203),
            oval(c,0,-.346,0,.139,.17,.141)],.006);
          batch(joint,[oval(milk,0,-.186,0,.119,.24,.122),
            oval(c,0,-.026,0,.132,.131,.136)],.005);
          batch(foot,[hoof.translate(0,.75,0)],.007);
          limbs.push({leg,joint,foot,d,s});
          continue;
        }
        const knee=d===1?.042:-.065;
        const shank=loft([[0,-.77,0,0,0],[0,-.696,.006,.114,.118],[0,-.617,0,.133,.139],
          [0,-.481,knee*.55,.112,.116],[0,-.391,knee,.135,.146],[0,-.249,knee*.55,.158,.175],
          [0,-.065,-.018*d,.196,.213],[0,.091,-.041*d,.173,.192],[0,.218,0,0,0]],
          (t,u,v,h)=>h<-.511?milk:c,56,7);
        batch(leg,[shank,hoof],.007);
        limbs.push(leg);
      }
      if(buffalo){
        const wing=group(torso,s*.379,1.188,-.308);
        const feathers=[];
        for(let j=0;j<5;j++){
          feathers.push(sweep([[0,.027,0,.068],[s*.342,.081-j*.057,-.081-j*.041,.111],
            [s*(.681-j*.091),.168-j*.122,-.189-j*.047,.103-j*.006],
            [s*(.91-j*.121),.259-j*.171,-.269-j*.056,.056],
            [s*(1.066-j*.14),.401-j*.216,-.35-j*.061,.002]],k=>k>.88?b:k>.79?gold:j%2?milk:'#ffdfa7',{steps:32,sides:18,squash:.72}));
        }
        for(let j=0;j<3;j++)feathers.push(sweep([[0,.048,.049,.092],[s*.237,.117-j*.096,.081,.105],
          [s*(.493-.078*j),.203-j*.139,.077,.084],[s*(.67-.083*j),.302-j*.181,.002,.002]],milk));
        // Short copper coverts over the longer flight feathers.
        for(let j=0;j<3;j++)feathers.push(sweep([[0,.055,.082,.062],
          [s*.185,.113-j*.087,.135,.076],[s*(.416-.044*j),.184-j*.125,.14,.003]],
          k=>k>.72?gold:b,{steps:18,sides:12}));
        batch(wing,feathers,.006);wings.push(wing);
      }else if(duck){
        for(let i=0;i<3;i++)parts.push(sweep([[s*.425,1.064,-.373,.042],[s*.448,1.074-i*.07,-.529,.063],
          [s*.372,1.176-i*.109,-.715,.067],[s*.221,1.289-i*.151,-.916,.002]],milk));
      }
    }
    if(buffalo||duck){
      const down=new T.Color(c).lerp(new T.Color(milk),.42);
      for(const s of sides)for(let j=0;j<3;j++){
        const x=.072+j*.117;
        parts.push(sweep([[s*x,1.45,.665-.034*j,.082],[s*x,1.312,.836-.045*j,.119],
          [s*(x+.027),1.19+.024*j,.867-.049*j,.081],[s*(x+.055),1.03+.068*j,.831-.06*j,.003]],
          k=>k>.68?milk:buffalo?b:down,{steps:22,sides:12}));
      }
    }
    if(isPremium(id))festivalTail(tail,id,style);
    else {
    const locks=[];
    for(let j=-1;j<=1;j++)locks.push(sweep([[j*.047,.063,-.03,.081],[j*.102,.069,-.206,.106],
      [j*.127,duck?-.127:.184,-.366,.117],[j*.146,duck?-.387:.271,-.487,.072],
      [j*.19,duck?-.489:.403,-.642,.002]],j?b:c,{steps:36,sides:20}));
    batch(tail,locks,.006);
    }
  }
  // The blanket drapes around the back and ends in a gold embroidered point.
  const rug=isPremium(id)?b:cat?'#295780':duck?'#237e78':'#a73745';
  const base=cat?.399:.454;
  const blanket=loft([[0,-.102,z,0,0],[0,-.086,z,.501,.094],[0,-.031,z,.518,.213],
    [0,.036,z,.524,.286],[0,.171,z,.505,.326],[0,.322,z,.431,.349],
    [0,base,z,.306,.346],[0,base+.021,z,0,0]],
    (t,u,v,h)=>h<-.034?gold:h<.002?milk:rug,56,6).translate(0,y,0);
  parts.push(blanket,oval('#623847',0,y+base-.039,z,.345,.097,.379));
  for(const s of sides){
    parts.push(oval('#583447',s*.517,y+.109,z,.021,.092,.089),
      oval(gold,s*.536,y+.109,z,.018,.068,.068),
      oval(milk,s*.549,y+.109,z,.014,.043,.044),
      oval(rug,s*.561,y+.109,z,.012,.031,.032));
  }
  if(cat||duck||buffalo){
    for(const s of sides){
      // Tiny enamel setting with a four-point glint and a hanging drop.
      parts.push(oval(gold,s*.529,y+.017,z,.013,.047,.018),
        oval(cat?'#6fffee':duck?'#64ecd2':'#ff9661',s*.533,y-.033,z,.017,.038,.027),
        oval(milk,s*.575,y+.109,z,.006,.023,.006),
        oval(milk,s*.575,y+.109,z,.006,.006,.022));
    }
  }
  batch(torso,parts);
  const size=cat?.81:duck?(look.size||1):1;
  root.scale.setScalar(size);
  let time=0,step=0,stride=0,gallop=0,sprint=0,air=0,landing=0;
  // All four legs pivot about X. Cache the bottom profile of the actual
  // paw or hoof once, including the longer toes of the hare's hind feet.
  let floorAt;
  const feet=cat?[]:limbs.map(limb=>{
    const leg=limb.leg||limb, sole=limb.foot||leg;
    const vertices=sole.children[0].geometry.attributes.position;
    const bins=new Map();
    for(let i=0;i<vertices.count;i++){
      const y=vertices.getY(i),z=vertices.getZ(i),key=Math.round(z*100);
      if(y<(bins.get(key)?.y??Infinity))bins.set(key,{y,z});
    }
    return {leg,sole,profile:[...bins.values()],matrix:new T.Matrix4(),lift:0};
  });
  function plant(st){
    if(cat||st.air||st.swim)return;
    torso.updateMatrix();
    const yaw=root.rotation.y,cos=Math.cos(yaw),sin=Math.sin(yaw);
    let lowest=Infinity;
    for(const f of feet){
      const {leg,sole,matrix}=f;
      leg.updateMatrix();
      matrix.multiplyMatrices(torso.matrix,leg.matrix);
      if(duck){
        sole.parent.updateMatrix();sole.updateMatrix();
        matrix.multiply(sole.parent.matrix).multiply(sole.matrix);
      }
      const m=matrix.elements;
      let low=Infinity,toe=0;
      for(const p of f.profile){
        const y=m[13]+m[5]*p.y+m[9]*p.z;
        if(y<low){low=y;toe=m[14]+m[6]*p.y+m[10]*p.z}
      }
      // The controller owns gravity. Reject cliffs and overhead surfaces.
      const base=root.position.y;
      const floor=floorAt?.(root.position.x+size*(cos*m[12]+sin*toe),
        root.position.z+size*(cos*toe-sin*m[12]),base);
      const ground=Math.abs(floor-base)<.28*size?(floor-base)/size:0;
      f.lift=duck?Math.max(0,low):f.swing;
      lowest=Math.min(lowest,f.lift);
      f.ground=ground;f.low=low;f.toe=toe;
    }
    // Preserve relative swing heights. Move the supporting leg with the
    // terrain without moving the rider, camera or collision capsule.
    const vertical=torso.matrix.elements[5];
    for(let i=0;i<feet.length;i++){
      // Hind and fore feet on the same side share a local slope estimate.
      // Test the toe and heel against it without more collision queries.
      const f=feet[i],other=feet[i^1],span=other.toe-f.toe;
      const slope=Math.abs(span)>.32?(other.ground-f.ground)/span:0;
      let gap=f.low-f.ground;
      if(Math.abs(slope)>.005&&Math.abs(slope)<.48){
        const m=f.matrix.elements;
        for(const p of f.profile){
          const z=m[14]+m[6]*p.y+m[10]*p.z;
          gap=Math.min(gap,m[13]+m[5]*p.y+m[9]*p.z-f.ground-slope*(z-f.toe));
        }
      }
      f.leg.position.y+=T.MathUtils.clamp(f.lift-lowest-gap,-.24,.24)/vertical;
    }
  }
  function duckStride(dt,st){
    const speed=Math.min(28,(st.speed||0)/size);
    const ease=1-Math.exp(-11*dt), airborne=st.air&&!st.swim;
    const drive=Math.min(1,speed/4);
    stride+=(drive-stride)*ease;
    gallop+=((st.swim?0:T.MathUtils.smoothstep(speed,5,12))-gallop)*ease;
    // Match the actual riding speeds regardless of the chosen mount size.
    sprint+=((st.swim?0:T.MathUtils.smoothstep(st.speed||0,14,23))-sprint)*ease;
    landing=Math.max(0,landing-dt*5);
    if(airborne)landing=1;
    air+=((airborne?1:0)-air)*(1-Math.exp(-16*dt));
    // One continuous phase through trot, gallop, takeoff and braking.
    const rate=st.swim?1.25:T.MathUtils.lerp(Math.min(2.55,.78+Math.min(speed,5)*.14+speed*.047),2.16,sprint);
    step=(step+dt*rate*2*Math.PI*(1-air))%(2*Math.PI);
    const run=stride*(1-air),bound=run*gallop;
    const dip=.055*Math.sin(landing*Math.PI)*(1-air);
    // Two low points per trot cycle, then one suspension after the forelegs push off.
    const rock=step-Math.PI/2, dash=bound*sprint;
    // Collect under the saddle during suspension, extend through the drive.
    const floatTime=Math.max(0,-Math.sin(step));
    head.position.z=.793+dash*(.086-.035*floatTime);
    head.position.y=1.69-.083*dash;
    torso.position.y=-.021*(run-bound)*Math.cos(2*step)-.047*bound*Math.cos(rock)+dash*(.032*floatTime**2+.022*Math.cos(2*rock))-dip;
    torso.rotation.x=.062*bound*Math.sin(rock)-air*.16*Math.tanh((st.vy||0)/5);
    head.rotation.x=-.68*torso.rotation.x+.017*(run-bound)*Math.sin(2*step-.5)+.035*(1-run)*Math.sin(time*2.7);
    head.rotation.z=.038*(1-run)*Math.sin(time*1.6);
    tail.rotation.y=.19*(1-run)*Math.sin(time*3)+.096*run*Math.sin(step-.65);
    tail.rotation.x=.11*bound*Math.sin(step-.8)+.23*dash;
    for(const {leg,joint,foot,d,s} of limbs){
      // Split the diagonal trot into hind, hind, fore, fore without wrapping a leg
      // through a second beat as speed changes.
      const trot=d===s?0:.5;
      const contact=d<0?(s<0?0:.13):(s>0?.37:.5);
      const phase=step/(2*Math.PI)-T.MathUtils.lerp(trot,contact,gallop);
      const travel=.44+.20*gallop;
      const stance=T.MathUtils.clamp(travel*rate/Math.max(speed,1),.09,.44);
      const cycle=(phase+1+stance*.5)%1;
      // Sweep backwards at ground speed, then fold the knee and return in an arc.
      const swing=Math.max(0,(cycle-stance)/(1-stance));
      const recovery=Math.sin(Math.PI*swing);
      // Round the ends of the planted stroke so the leg never snaps into reverse.
      const plant=cycle/stance-.5;
      const end=Math.max(0,Math.abs(plant)-.4);
      const sweep=cycle<stance?plant-Math.sign(plant)*5*end*end:.45*Math.cos(Math.PI*swing);
      let reach=travel*sweep-d*.095*gallop, lift=(.14+.106*gallop)*recovery**2;
      if(sprint>.001){
        const beat=-d*phase;
        reach=T.MathUtils.lerp(reach,-d*strideCurve(sprintReach,beat),sprint);
        lift=T.MathUtils.lerp(lift,Math.max(0,strideCurve(sprintLift,beat)-.014),sprint);
      }
      // Carry part of the extension through the shoulder rather than pulling
      // the entire leg down out of its socket.
      const slide=.24*dash*reach;
      leg.position.z=z+d*.423-slide;
      reach=run*reach-slide+air*d*.19;
      lift=run*lift+air*.24;
      const down=.75+torso.position.y-leg.position.z*torso.rotation.x-lift;
      leg.position.y=.876-Math.max(0,down-Math.sqrt(.75**2-reach**2));
      // Solve the knee from the ankle target, keeping the hoof flat in stance.
      const height=down+leg.position.y-.876;
      const bend=d*Math.acos(T.MathUtils.clamp((height*height+reach*reach-.39**2-.36**2)/(2*.39*.36),-1,1));
      leg.rotation.x=Math.atan2(reach,height)-Math.atan2(.36*Math.sin(bend),.39+.36*Math.cos(bend))-torso.rotation.x;
      joint.rotation.x=bend;
      foot.rotation.x=-leg.rotation.x-bend-torso.rotation.x+.26*run*recovery**2*(1-sprint)+.94*sprint*lift*(1-air)+.32*air;
    }
  }
  function tick(dt,st){
    time+=dt;
    eyes.scale.y=Math.min(1,.08+Math.abs(time%3.6-3.45)*12);
    eyes.position.z=.024*(1-eyes.scale.y);
    if(duck){duckStride(dt,st);plant(st);return}
    // Ease the buffalo out of its footfalls so flight speed cannot shake the head.
    if(buffalo)air+=((st.air?1:0)-air)*(1-Math.exp(-16*dt));
    step+=dt*(3+st.speed*1.1)*(1-air);
    const walk=Math.min(1,st.speed*.32)*(1-air);
    const sway=1-.8*air;
    head.rotation.z=.046*sway*Math.sin(time*1.6);
    head.rotation.x=.042*sway*Math.sin(time*2.7)+walk*.05*Math.cos(step*2);
    if(cat){
      head.rotation.y=.092*Math.sin(time*1.35-.4);
      tail.rotation.x=.14*Math.sin(step-.6);
      torso.rotation.z=.064*Math.sin(step*.5);
    }else if(buffalo){
      head.position.y=1.69+.027*sway*Math.sin(time*2.7-.45)+walk*.038*Math.sin(step*2-.6);
      head.rotation.z+=.055*walk*Math.sin(step-.35);
    }
    torso.position.y=.016*Math.sin(time*2.7)+walk*.042*Math.abs(Math.sin(step));
    tail.rotation.y=(cat?-.44:0)+(cat?.46:.24)*Math.sin(cat?step:time*3);
    limbs.forEach((l,i)=>{
      const diagonal=i===0||i===3?1:-1;
      l.rotation.x=st.air?.53:walk*.58*Math.sin(step)*diagonal;
      if(!cat){
        l.position.y=.876;
        feet[i].swing=.15*walk*Math.max(0,-diagonal*Math.cos(step))**2;
      }
    });
    plant(st);
    wings.forEach((w,i)=>{
      const fold=cat||st.air?0:1;
      w.rotation.y=sides[i]*fold*.89;
      w.rotation.z=sides[i]*(cat?.26*Math.sin(step):st.air?.56*Math.sin(time*6):-.19+.058*Math.sin(time*3));
    });
  }
  tick(0,{speed:0});
  return {root,look,seatY:1.5*size*torso.scale.y,headY:2.08*size*torso.scale.y,tick,
    ground(sample){floorAt=sample},
    get saddleLift(){
      return size*(torso.position.y + 1.5*torso.scale.y*(Math.cos(torso.rotation.x)-1));
    },
    setDetail(level){detail(root,level)},
    dispose(){root.removeFromParent();disposeTree(root)}};
}
