import {clear as libraryWidth} from './koshlandPlan.js';
import {courtCuts} from './vlsbCourt.js';
import * as T from 'three';
import {miniature} from './miniatures.js';
import {osborn,boneMesh} from './deepTime.js';
import {carvedStone} from './carvedStone.js';
import {collectSpecimen,berkeleySpecimens} from './specimens.js';

// The wing spar ends in the extended fourth finger. Three short digits
// remain free at each wrist. Keep the spaces between the bones open.
function pteranodon(g){
  const ash=0x665e59,pale=0x94857a;
  const rod=(a,b,r,c=ash,end=r*.75)=>g.beam(a,b,r,c,end,6);
  const joint=(p,r)=>g.oval(...p,r,r*.82,r*.92,pale,0,0,6);
  function path(points,r,c){
    for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,r);
  }
  for(let i=0;i<25;i++){
    const a=i/24,x=.58-1.14*a,y=.015+.23*a*a,r=.047-.028*a;
    rod([x,y,0],[x-.047,y+.02*a,0],r,i%2?ash:pale,r*.8);
    joint([x,y,0],r*1.05);
  }
  for(const s of [-1,1]){
    const P=(x,y,z)=>[x,y,s*z];
    for(let i=0;i<9;i++){
      const x=-.18+.052*i,w=.062+.09*Math.sin(.21+i*.34);
      path([P(x,.112-.009*i,.022),P(x+.022,.05,w),P(x+.045,-.071,w*.9),P(x+.05,-.116,.02)],.011,i%2?pale:ash);
    }
    const shoulder=P(-.16,.039,.096),elbow=P(.032,.16,.49),wrist=P(-.26,.19,.876);
    path([P(.086,.088,.026),shoulder,P(-.17,-.117,.018)],.026,pale);
    rod(shoulder,elbow,.046,ash,.033);
    rod(elbow,wrist,.032,pale,.024);
    rod(P(-.02,.164,.5),P(-.31,.187,.853),.018,ash);
    const spar=[wrist,P(-.191,.244,1.253),P(.072,.304,2.018),P(.286,.324,2.638),P(.48,.272,3.089),P(.663,.224,3.353)];
    for(let i=1;i<spar.length;i++){
      const r=.038-.0056*i;
      rod(spar[i-1],spar[i],r,i%2?ash:pale,r*.65);
      joint(spar[i-1],r*1.17);
    }
    for(let i=0;i<3;i++){
      const a=P(-.316,.192,.926+.089*i),b=P(-.382-.058*i,.18,.9+.104*i);
      path([wrist,a,b,P(b[0]-.052,.118,.948+i*.097)],.011,ash);
    }
    const hip=P(.318,.04,.068),knee=P(.58,-.025,.26),ankle=P(.893,-.112,.363);
    path([P(.19,.056,.018),hip,P(.425,.041,.023)],.032,ash);
    rod(hip,knee,.022,pale);rod(knee,ankle,.016,ash);
    for(let i=0;i<4;i++)rod(ankle,P(1.002+.013*i,-.146,.312+.031*i),.01,pale);
    for(const p of [shoulder,elbow,knee])joint(p,.037);
    // Open orbit, toothless beak and swept crest.
    const rear=P(-.525,.255,.054),eye=P(-.659,.299,.049),beak=P(-1.59,.055,.002);
    path([rear,P(-.546,.349,.046),eye,P(-.741,.246,.041),rear],.021,pale);
    path([P(-.65,.27,.063),P(-.815,.19,.046),P(-1.13,.132,.028),beak],.014,ash);
    rod(P(-.772,.214,.044),beak,.031,pale,.002);
    rod(P(-.565,.19,.045),P(-1.57,.018,.004),.023,ash,.004);
    rod(rear,P(-.57,.188,.043),.022,0x4b4646);
    rod(P(-.576,.328,.026),P(.029,.611,0),.063,pale,.006);
  }
  rod([-.162,-.12,0],[.154,-.143,0],.057,pale);
}

export function specimenFigure(id){
  const g=carvedStone(0,0,()=>0,null,null);
  if(id==='ucmp-osborn')osborn(g);
  else if(id==='ucmp-wallace')pteranodon(g);
  else return;
  const obj=boneMesh(g);
  return {obj,free(){obj.geometry.dispose();obj.material.dispose()}};
}

import {glazing} from './glazing.js';
import {atrium,courtBay,courtPoint} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';
// Across the west wing of the reconstructed hall the open court
// begins at x = -12.42 - .033*z. Return the reveals to the sloping wall.
// The lower level is below the court, so keep its skirting intact.
// Low-cost metre-scale finish for the opaque room kit only. The court
// and display glass remain a separate single sheet with no colour map.
function finishRoom(room,centres){
  const mat=room.material,size=128,pixels=new Uint8Array(size*size*4);
  let seed=1930;
  for(let i=0;i<pixels.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const v=seed>>>24,n=v<7?174:222+(v>>3);
    pixels[i]=pixels[i+1]=pixels[i+2]=n;pixels[i+3]=255;
  }
  const grain=new T.DataTexture(pixels,size,size);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;
  grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
  mat.map=grain;
  // The same 14 positions repeat under each oval. Bake one small
  // irradiance field from the actual lamp centres, shared by all levels.
  // No per-lamp shadow maps or per-frame light loop.
  const n=64,field=new Uint8Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*22/n-11,z=(j+.5)*18/n-9;
    let energy=0;
    for(const [a,b] of centres){
      const d=1+.16*((x-a)**2+(z-b)**2);
      energy+=1/(d*d);
    }
    field[j*n+i]=Math.min(255,Math.round(energy*160));
  }
  const pools=new T.DataTexture(field,n,n,T.RedFormat);
  pools.minFilter=pools.magFilter=T.LinearFilter;pools.needsUpdate=true;
  mat.addEventListener('dispose',()=>pools.dispose());
  mat.customProgramCacheKey=()=> 'wallace-mineral-lamps-11';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.wallaceLight={value:pools};
    shader.vertexShader='varying vec3 wallaceLocal; varying float wallaceVertical;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      wallaceLocal=position; wallaceVertical=abs(normal.y);
      #include <uv_vertex>
      vec3 axis=abs(normal);
      vMapUv=(axis.y>.7?position.xz:(axis.x>axis.z?position.zy:position.xy))/.84;
    `);
    shader.fragmentShader='varying vec3 wallaceLocal; varying float wallaceVertical; uniform sampler2D wallaceLight;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        bool upperLanding=wallaceLocal.z>${atrium.r+atrium.lowerEnd+atrium.run}&&
          abs(wallaceLocal.x-(${atrium.opening}))<1.2&&abs(wallaceLocal.y-${atrium.drop})<.003;
        // Fit one terrazzo pattern across the lobby, turns and shallow
        // north incline. Use the existing mipmapped mineral grain.
        vec2 planXZ=vec2(${atrium.opening},${atrium.r+atrium.lead})-wallaceLocal.xz;
        float datum=planXZ.y<10.0 ? mix(${atrium.drop},${atrium.storey},clamp((planXZ.x-2.)/34.,0.,1.)):${atrium.storey};
        // Reuse the mipmapped mineral texture on pale corridor walls.
        // Meter-based coursing stays aligned across separate wall pieces.
        if(planXZ.x>1.19 && wallaceLocal.y>datum+.18 && wallaceLocal.y<datum+3.7
           && wallaceVertical<.25 && min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b))>.45){
          vec2 course=vMapUv*.84/vec2(1.28,.56);
          course.x+=.5*mod(floor(course.y),2.);
          vec2 aa=max(fwidth(vMapUv*.84/vec2(1.28,.56)),vec2(.0001));
          vec2 joint=(1.-smoothstep(vec2(.001),vec2(.006)+aa*.5,abs(fract(course+.5)-.5)))*min(vec2(1.),.012/aa);
          float grain=texture2D(map,vMapUv*.48).r-.91;
          diffuseColor.rgb*=(1.+.63*grain)*(1.-.18*max(joint.x,joint.y));
        }
        vec2 grid=planXZ/1.25;
        vec2 footprint=max(fwidth(grid),vec2(.0001));
        if((planXZ.x>1.19||planXZ.y>42.69)&&abs(wallaceLocal.y-datum)<.004){
          vec2 seam=abs(fract(grid+.5)-.5);
          vec2 line=1.-smoothstep(vec2(.001),vec2(.005)+footprint*.5,seam);
          line*=min(vec2(1.),.009/footprint);
          float fleck=texture2D(map,planXZ*2.4).r-.91;
          float tint=fract(dot(floor(grid),vec2(.275,.419)));
          diffuseColor.rgb*=vec3(1.,.97,.93)*(.97+.05*tint+.69*fleck)*(1.-.26*max(line.x,line.y));
        }else if(abs(wallaceLocal.y)<.003||upperLanding){
          vec2 cell=floor(wallaceLocal.xz/.9);
          float grain=texture2D(map,wallaceLocal.xz*2.15).r;
          float band=fract(dot(cell,vec2(.38197,.61803)));
          diffuseColor.rgb*=vec3(.96,.925,.874)*(.97+.055*band+.53*(grain-.91));
        }
      `).replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec2 floorUV=wallaceLocal.xz/vec2(22.,18.)+.5;
        float spill=texture2D(wallaceLight,floorUV).r;
        float within=(1.-smoothstep(8.5,9.,abs(wallaceLocal.z)))*(1.-smoothstep(13.1,13.6,wallaceLocal.y));
        float along=wallaceLocal.z-${atrium.r};
        float across=abs(wallaceLocal.x-(${atrium.opening}));
        // Blend adjacent emitters along the stair. Evaluate height at
        // the nearest point on each strip, including its actual incline.
        float passage=0.;
        if(along>0.&&across<1.35){
          float station=clamp((along-1.8)/3.6,0.,6.);
          float first=min(floor(station),5.);
          for(int j=0;j<2;j++){
            float panel=(first+float(j))*3.6+1.8;
            float nearD=panel+clamp(along-panel,-.8,.8);
            float rise=clamp((nearD-${atrium.lowerEnd.toFixed(1)})/${atrium.run},0.,1.)*${atrium.drop};
            vec3 delta=vec3(across,along-nearD,rise+3.455-wallaceLocal.y);
            float weight=1.-abs(station-first-float(j));
            passage+=weight*smoothstep(0.,.7,delta.z)/(1.+.22*dot(delta,delta));
          }
          passage*=smoothstep(0.,.6,along);
        }
        // Warm indirect light over the centre of the well, falling
        // away toward the perimeter. Keep the upper soffit lit locally.
        // Nearest fixture on each straight run, with a second row in
        // the wide lobby. Positions match the runs in drawCourt.
        vec2 hall=planXZ;
        float eastLight=0.;
        if(hall.x>1.19&&hall.y>6.35&&hall.y<60.65){
          float hx=3.2+4.*clamp(floor((hall.x-1.2)*.25),0.,9.);
          bool south=hall.y>41.75;
          float hy=3.17+mix(${atrium.drop},${atrium.storey},south?1.:clamp((hx-2.)/34.,0.,1.));
          vec3 offsetA=vec3(hall-vec2(hx,south?59.:8.),hy-wallaceLocal.y);
          eastLight=smoothstep(0.,.55,offsetA.z)/(1.+.24*dot(offsetA,offsetA));
          if(hall.x>32.){
            for(int row=0;row<2;row++){
              float startZ=row==0?12.:28.;
              float hz=startZ+4.*clamp(floor((hall.y-startZ+2.)*.25),0.,row==0?11.:3.);
              vec3 offsetB=vec3(hall-vec2(39.2-4.*float(row),hz),${atrium.storey+3.17}-wallaceLocal.y);
              eastLight+=smoothstep(0.,.55,offsetB.z)/(1.+.24*dot(offsetB,offsetB));
            }
          }
        }
        if(abs(hall.x)<1.7&&hall.y>=42.6){
          float hz=44.+4.*clamp(floor((hall.y-42.)*.25),0.,3.);
          vec3 delta=vec3(hall-vec2(0.,hz),7.72-wallaceLocal.y);
          eastLight+=smoothstep(0.,.55,delta.z)/(1.+.24*dot(delta,delta));
        }
        if(abs(hall.x-40.69)<1.75&&hall.y>60.5){
          float hz=63.+4.*clamp(floor((hall.y-61.)*.25),0.,2.);
          vec3 delta=vec3(hall-vec2(40.69,hz),7.72-wallaceLocal.y);
          eastLight+=smoothstep(0.,.55,delta.z)/(1.+.24*dot(delta,delta));
        }
        if(abs(hall.x-42.33)<1.78&&hall.y<9.65){
          float hz=1.6+3.2*clamp(floor(hall.y/3.2),0.,2.);
          vec3 delta=vec3(hall-vec2(42.33,hz),7.72-wallaceLocal.y);
          eastLight+=smoothstep(0.,.55,delta.z)/(1.+.24*dot(delta,delta));
        }
        float rr=dot(wallaceLocal.xz,wallaceLocal.xz);
        float overhead=1./(1.+.062*rr);
        float crown=smoothstep(13.6,14.4,wallaceLocal.y);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(
          vec3(1.,.82,.59)*overhead*(.12+.63*crown)+
          vec3(.53,.46,.35)*spill*within+vec3(.9,.82,.67)*(passage+eastLight));
      `);
  };
  Object.assign(room.userData,{glass:false,lightSource:false});
}
export function windows(group){
  const w=glazing(group,`
    ${courtCuts}
    if(abs(p.x+5.4)<1.5&&abs(p.z+8.75)<.38&&p.y>4.553&&p.y<7.45)discard;
    if(p.x< -10.64&&p.x> -12.73&&abs(p.z)<${courtBay.half}&&
        ((p.y>${atrium.storey+courtBay.sill}&&p.y<${2*atrium.storey-.30})||
         (p.y>${2*atrium.storey+.12}&&p.y<${atrium.storey+courtBay.head})))discard;`);
  const {box}=w.frame;
  const lamps=miniature(),ids=[],centres=[];
  w.downlight=(level,j,x,y,z)=>{
    lamps.rod(0xfffcea,[x,y-.31,z],[x,y-.344,z],.164);
    ids.push('wallace-atrium/downlight/'+level+'/'+j);
    if(level===1)centres.push([x,z]);
  };
  w.ceilingLight=(j,x,z)=>{
    lamps.rod(0xffd7a3,[x,14.425,z],[x,14.382,z],.157);
    ids.push('wallace-atrium/ceiling/'+j);
  };
  // Reapply the apertures when the district streams a replacement shell.
  w.street=true;
  w.limit([-11.4,3.6,32.8],[.6,6.43,35.1]);
  w.limit([-49.1,4.5,32.4],[-46.4,7.38,35.5]);
  w.limit([-47.4,4.5,-41.5],[-44.8,7.38,-38.9]);
  w.limit([-38.8,4.49,-7.34],[-36.65,20.22,7.84]);
  w.courtLight=(x,y,z)=>{
    lamps.rod(0xfff2db,[x,y+.04,z],[x,y,z],.17);
    ids.push('wallace-atrium/east-hall/'+(ids.length));
  };
  w.passageLight=(i,x,y,z,tilt,length)=>{
    lamps.box(0xfffdee,x,y,z,.5,.055,length,tilt);
    ids.push('wallace-atrium/north-passage/'+i);
  };
  const install=w.install;
  w.install=room=>{
    if(room)finishRoom(room,centres);
    if(ids.length){
      const lights=lamps.mesh(group);
      lights.name='Wallace Atrium · Recessed lights';
      lights.material.emissive.setHex(0xffefd2);
      lights.receiveShadow=false;
      Object.assign(lights.userData,{glass:false,lightSource:true,lightGroup:'wallace-atrium/downlights',ids});
    }
    install(room);
    for(const child of group.children){
      const part=child.userData.glazing;
      if(!part)continue;
      Object.assign(child.userData,{glass:part.glass,lightSource:false});
      for(const c of part.components||[])Object.assign(c,{glass:true,lightSource:false});
    }
  };
  // Ratcliff's courtyard elevation shows one sloping six-bay screen
  // across the balconies. The slab between levels stays opaque.
  // https://www.ratcliffarch.com/projects/uc-berkeley-valley-life-sciences-building
  const {half,wall,skew,foot,head,sill}=courtBay;
  const {storey}=atrium;
  w.limit([wall-foot-.34,storey,-half-.18],[-10.52,storey+head+.1,half+.18]);
  const steel=0x566067,stone=0xe2d9c8,glass=0xabcfdb;
  w.surface('court/slope',6,6,(u,v)=>[...courtPoint(v,(2*u-1)*half),glass],false);
  for(const sign of [-1,1]){
    const z=sign*half,back=wall+skew*z;
    w.surface('court/return/'+sign,1,6,(u,v)=>{
      const [x,y]=courtPoint(v,z);
      return [x+(back-x)*u,y,z,glass];
    },false);
    box(stone,(back-10.68)/2,storey+(head+sill)/2,z, -10.68-back,head-sill,.13);
    for(const y of [storey+sill,storey+head]){
      const front=courtPoint(y===storey+sill?0:1,z)[0];
      w.frame.rod(steel,[front,y,z],[back,y,z],.055);
    }
  }
  for(const [lo,hi] of [[storey+sill,2*storey-.3],[2*storey+.12,storey+head]]){
    for(const y of [lo,hi])box(stone,-11.62,y,0,1.93,.12,2*half+.1);
    // The floor ends at the original collision line, before the glass.
    for(let j=-3;j<=3;j++)box(steel,-10.74,lo+.44,j*half/3,.05,.98,.05);
    for(const h of [.22,.45,.68,.91])box(steel,-10.74,lo+h,0,.06,.04,2*half);
  }
  for(let j=0;j<=6;j++){
    const z=half*(j/3-1);
    w.frame.rod(steel,courtPoint(0,z),courtPoint(1,z),j===0||j===6?.071:.034);
    w.frame.rod(steel,courtPoint(j/6,-half),courtPoint(j/6,half),.038);
  }
  return w;
}

// In-game directions, fitted between existing wall joints. Lettering is estimated.
function northSigns(group){
  const {opening,r,lead,drop}=atrium;
  // From the east corridor, the stairs are left and the north door right.
  // From the entrance, face the opposite lintel to find the court route.
  const junction=r+lead-8;
  for(const [x,y,z,angle,label,w,h] of [
    [opening+1.18,drop+1.7,r+17.255,-Math.PI/2,'← F1 Atrium   ·   North exit →',1.66,.35],
    [opening+1.18,1.7,r+5.795,-Math.PI/2,'F2   North exit  →',1.6,.35],
    [opening-1.185,drop+3.35,junction,Math.PI/2,'F2   Onderdonk Lobby  ·  Courtyard',2.26,.27]
  ]){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=112;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#173a46';ctx.fillRect(0,0,512,112);
    ctx.fillStyle='#d6ae6b';ctx.fillRect(0,104,512,8);
    ctx.fillStyle='#fff9e7';ctx.textAlign='center';ctx.font='bold 44px sans-serif';
    ctx.fillText(label,256,68,476);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map}));
    sign.position.set(x,y,z);
    sign.rotation.y=angle;
    sign.name=label;
    Object.assign(sign.userData,{estimated:true,glass:false,lightSource:false});
    group.add(sign);
  }
}

export function plan(){
  return {h:atrium.h,r:atrium.r,ceiling:14.9,works:berkeleySpecimens(),collect:collectSpecimen,
    pitch:-.075,dist:3.06,draw({kit,group,barrier,walkIn=false,solid,windows,passageLevel}){
      const {box,rod,bead}=kit;
      const white=0xf4f1eb,concrete=0xdddcd5,seam=0xbdb5a4,grey=0xbabbb9,steel=0x6b6c71,chrome=0x96979a;
      // Continuous soffit over the two landings and inclined flight.
      // The original seven panels are an estimated fit, not a survey.
      if(walkIn&&passageLevel&&windows?.passageLight){
        const {opening:x,r,lowerEnd:lo,run,lead}=atrium,hi=lo+run;
        northSigns(group);
        // Finish both level runs flush. Stop short of the stair nosings,
        // moving entrance leaves and the fossil hall floor at d=0.
        for(const [a,b] of [[0,lo],[hi,lead]]){
          const y=passageLevel((a+b)/2)+.001;
          for(const sign of [-1,1]){
            box(0x756958,x+sign*1.02,y,r+(a+b)/2,.034,.002,b-a-.06);
            if(a===hi)continue;
            box(0x524a40,x+sign*1.178,y+.064,r+(a+b)/2,.04,.128,b-a-.06);
          }
          for(let d=a+.9;d<b-.2;d+=.9)box(seam,x,y,r+d,2.01,.002,.01);
        }
        const slope=Math.atan2(atrium.drop,run);
        for(const [a,b,tilt] of [[0,lo,0],[lo,hi,-slope],[hi,lead,0]]){
          const d=(a+b)/2;
          box(0xd4cabc,x,passageLevel(d)+3.66,r+d,2.4,.3,(b-a)/Math.cos(tilt)+.09,tilt);
        }
        for(let i=0;i<7;i++){
          const d=1.8+i*3.6,tilt=d>lo&&d<hi?-slope:0;
          const y=passageLevel(d)+3.455,len=1.6/Math.cos(tilt);
          box(0x827f76,x,y+.04,r+d,.56,.082,len+.08,tilt);
          windows.passageLight(i,x,y,r+d,tilt,len);
        }
      }
      const trim=walkIn ? .25 : 0;
      box(0xe4dccb,0,-.08,-trim/2,22,.16,18-trim);
      // Light aggregate terrazzo beneath the rope line. Thin dividers
      // are part of the opaque kit and don't create collision ridges.
      for(let i=-11;i<=11;i++)box(seam,i*.9,.001,-trim/2,.009,.002,18-trim);
      for(let j=-9;j<=9;j++)box(seam,0,.001,j*.9,22,.002,.009);
      for(const s of [-1,1]){
        if(s===1&&walkIn){
          // The library kit owns the full F2 portal, not just the clear
          // passage. Its .20 m oak returns replace this plaster through
          // both faces. Stop below the carpet and above the ceiling slab.
          const sill=atrium.storey-.15,top=atrium.storey+3.62;
          const half=libraryWidth/2+1.2,span=9.15-half;
          box(white,10.9,(sill-.85)/2,0,.2,sill+.85,18.3);
          box(white,10.9,(14.85+top)/2,0,.2,14.85-top,18.3);
          for(const side of [-1,1])
            box(white,10.9,(sill+top)/2,side*(half+span/2),.2,top-sill,span);
        }else box(white,s*10.9,7,0,.2,15.7,18.3);
        const opening=walkIn&&s===1,left=-6.6,right=-4.2;
        // The adjacent timber panels and skirting reach slightly beyond
        // their own bays. Trim each layer to the same clear passage.
        function panel(ink,x,y,z,w,h,d){
          const lo=x-w/2,hi=x+w/2,bottom=y-h/2,top=y+h/2;
          if(!opening||bottom>=2.76||hi<=left||lo>=right){
            box(ink,x,y,z,w,h,d);
            return;
          }
          if(top>2.76)box(ink,x,(top+2.76)/2,z,w,top-2.76,d);
          const height=Math.min(2.76,top)-bottom;
          if(lo<left)box(ink,(lo+left)/2,bottom+height/2,z,left-lo,height,d);
          if(hi>right)box(ink,(hi+right)/2,bottom+height/2,z,hi-right,height,d);
        }
        panel(white,0,7,s*8.86,22,15.7,.21);
        for(let i=-4;i<=4;i++){
          const x=i*2.32;
          panel(i%3===0?0x634f41:0x875e45,x,1.98,s*8.7,2.31,3.96,.16);
          panel(0x383633,x,.12,s*8.54,2.34,.24,.15);
          for(let j=1;j<6;j++)panel(0xbba68d,x,.69*j,s*8.605,2.3,.016,.018);
          // Joe Parks, Berkeley T-rex: pale lining, timber panels and
          // glass display cabinetry. Only the passage is a doorway.
          // https://commons.wikimedia.org/wiki/File:Berkeley_T-rex_-_Flickr_-_Joe_Parks.jpg
          const exhibit=windows&&(opening?i===1||i===2:Math.abs(i)<=1);
          if(exhibit){
            const stile=0x535858;
            panel(0xdecfb5,x,1.61,s*8.55,2.26,2.18,.06);
            panel(0xad8965,x,.405,s*8.44,2.25,.66,.31);
            for(const sign of [-1,1])panel(stile,x+sign*1.1,1.64,s*8.41,.065,2.12,.29);
            for(const y of [.73,1.37,2.01,2.65])panel(stile,x,y,s*8.405,2.24,.046,.302);
            windows.pane('case/'+s+'/'+i,x,.73,2.65,s*8.256,2.19);
          }else{
            panel(0xe8dfd0,x,2.44,s*8.55,2.307,2.99,.066);
            panel(0x765439,x,.94,s*8.51,2.31,.058,.12);
          }
          for(const y of [6.31,10.83]){
            const stone=[0xeee9df,0xe9e4da,0xefece6][(i+4)%3];
            box(stone,x,y,s*8.68,2.307,3.61,.15);
            box(0xbaac98,x,y-1.76,s*8.58,2.31,.079,.1);
          }
        }
        for(const z of [-5.9,0,5.9]){
          const x=s*8.14;
          rod(concrete,[x,0,z],[x,14.7,z],.38);
          barrier(x,z,.87,.87);
          box(0x62544c,s*10.67,1.94,z,.21,3.88,5.18);
          box(0xe5ddce,s*10.53,2.44,z,.18,2.87,4.92);
          box(0x997353,s*10.49,.98,z,.24,.081,5.09);
        }
        if(opening){
          barrier((-10.8+left)/2,8.6,10.8+left,.77);
          barrier((right+10.8)/2,8.6,10.8-right,.77);
        }else if(walkIn){
          barrier(0,-8.6,21.6,.77,0,-.22,atrium.storey-.29);
          barrier(0,-8.6,21.6,.77,0,atrium.storey+2.9,14.9);
          for(const sign of [-1,1]){
            const a=sign*10.8,b=atrium.opening+sign*1.5;
            barrier((a+b)/2,-8.6,Math.abs(a-b),.77);
          }
        }else barrier(0,8.6*s,21.6,.77);
      }
      // Three white oval balconies and the curved flight behind the mount.
      const oval=(a,y,k=0)=>[(6.94+k)*Math.cos(a),y,(4.41+k)*Math.sin(a)];
      const steelwork=(a,b,n,point)=>{
        for(let j=0;j<=n;j++){
          const t=a+(b-a)*j/n;
          if(j%2===0)rod(steel,point(t,0),point(t,1.05),.026);
          if(!j)continue;
          for(const h of [.18,.4,.62,.84,1.05])
            rod(h===1.05?0x71442c:chrome,point(t-(b-a)/n,h),point(t,h),h===1.05?.043:.018);
        }
      };
      // In the walk-in room the landing slots line up with the ends of
      // the stair rails. Keep both flights ascending left to right. A
      // reversed run would pass through the heads of people below it.
      const {half,breadth,start,arc,storey}=atrium;
      const near=start+breadth,far=start-breadth;
      const rim=z=>6.94*Math.sqrt(Math.max(0,1-(z/4.41)**2));
      function rail(a,b,lo,hi){
        const dx=b[0]-a[0],dz=b[2]-a[2];
        barrier((a[0]+b[0])/2,(a[2]+b[2])/2,Math.hypot(dx,dz)+.04,.085,
          Math.atan2(-dz,dx),lo,hi);
      }
      function deck(level,y){
        // Side strips fill the corners of the rectangular atrium exactly.
        // The narrow contact strips terminate under the rim guard.
        for(const s of [-1,1]){
          const outside=8.75;
          box(concrete,0,y-.145,s*(outside+4.41)/2,21.6,.29,outside-4.41);
          if(level<3)solid(0,s*(outside+4.41)/2,21.6,outside-4.41,0,y-.29,y);
          for(const side of [-1,1]){
            const band=(u,v,bottom)=>{
              const z=4.41*Math.sin(Math.PI*u/2);
              return [side*(rim(z)*(1-v)+10.8*v),y-(bottom ? .29 : 0),s*z,concrete];
            };
            for(const bottom of [false,true]){
              const flip=(side===s)!==bottom;
              kit.surface(20,1,(u,v)=>band(flip?1-u:u,v,bottom),false);
            }
            if(level>2)continue;
            for(let j=0;j<10;j++){
              const a=4.41*Math.sin(Math.PI*j/20),b=4.41*Math.sin(Math.PI*(j+1)/20);
              const x=rim(b);
              solid(side*(x+10.8)/2,s*(a+b)/2,10.8-x,b-a,0,y-.29,y);
            }
          }
        }
        if(level>2)return;
        // Split the original oval rail only where the stair actually lands.
        const cut0=Math.asin(-near/4.41),cut1=Math.asin(-far/4.41);
        const pi=Math.PI;
        const arcs=level===1
          ? [[-cut0,pi+cut0],[pi+cut1,2*pi-cut1]]
          : [[-cut0,2*pi-cut1]];
        for(const [a,b] of arcs){
          const count=2*Math.ceil((b-a)*10/pi);
          const edge=t=>oval(t,y);
          steelwork(a,b,count,(t,h)=>oval(t,y+h));
          for(let j=0;j<count;j++){
            rail(edge(a+(b-a)*j/count),edge(a+(b-a)*(j+1)/count),y-.08,y+1.093);
          }
        }
        for(const s of level===1?[-1,1]:[1]){
          // Bring the landing up to the curved slab, with two short
          // horizontal returns to meet the stair balusters.
          const x0=half,x1=7.04;
          solid(s*(x0+x1)/2,start,x1-x0,2*breadth,0,y-.29,y);
          kit.surface(1,6,(u,v)=>{
            const z=far+2*breadth*v;
            return [s*(x0+(s>0?u:1-u)*(rim(z)-x0+.04)),y+.003,z,white];
          },false);
          box(white,s*(x0+x1)/2,y-.155,start,x1-x0,.28,2*breadth);
          for(const z of [near,far]){
            const a=[s*x0,y,z],b=[s*rim(z),y,z];
            const p=(f,h)=>[a[0]+(b[0]-a[0])*f,y+h,z];
            steelwork(0,1,2,p);
            rail(a,b,y-.07,y+1.093);
          }
        }
      }
      function ascent(level){
        const n=32,run=2*half,base=storey*level;
        const zAt=x=>start-arc*(1-(x/half)**2);
        const top=x=>base+storey*Math.max(0,Math.min(1,(x+half)/run));
        const point=(t,h,d=0)=>{
          const x=run*t-half;
          return [x,top(x)+h,zAt(x)+d];
        };
        // Short, overlapping depth ranges carry one continuous height
        // function. Keep the underside of each segment above the lower run.
        for(let j=0;j<12;j++){
          const a=point(j/12,0),b=point((j+1)/12,0);
          solid((a[0]+b[0])/2,(a[2]+b[2])/2,run/12,Math.abs(b[2]-a[2])+2*breadth,
            0,a[1]-.49,b[1],top);
          for(const d of [-breadth,breadth])
            {
              // The guard follows the visible .485 m stringer and
              // 1.05 m rail. Keep the void below each flight clear.
              const p=point(j/12,0,d),q=point((j+1)/12,0,d);
              const dx=q[0]-p[0],dz=q[2]-p[2];
              const guard=barrier((p[0]+q[0])/2,(p[2]+q[2])/2,.086,Math.hypot(dx,dz),
                Math.atan2(dx,dz),p[1]-.485,p[1]+1.093);
              guard.tilt=q[1]-p[1];guard.thick=1.578;
            }
        }
        // Close each tread to both curved stringers. The stair rises along
        // X so that its full width stays level at the inside of the bend.
        for(let j=0;j<n;j++){
          const [x,y,z]=point((j+.5)/n,0);
          const a=point(j/n,0),b=point((j+1)/n,0);
          const pitch=Math.atan2(a[2]-b[2],b[0]-a[0]);
          const len=Math.hypot(b[2]-a[2],b[0]-a[0])+.014;
          box(0x4c4642,x,y-.069,z,run/n+.008,.153,2*breadth);
          box(white,x,y-.3,z,run/n+.01,.37,2*breadth-.032);
          box(0x958a79,a[0]+.025,y+.01,z,.032,.012,2*breadth-.06);
          for(const d of [-breadth,breadth])box(white,x,y-.238,z+d,len,.485,.10,0,pitch);
        }
        for(const d of [-breadth,breadth])steelwork(0,1,n,(t,h)=>point(t,h,d));
      }
      for(let level=1;level<=3;level++){
        const y=4.55*level;
        if(walkIn)deck(level,y);
        for(let j=0;j<40;j++){
          const a=(j+.5)*Math.PI/20,[x,,z]=oval(a,y,.28);
          const yaw=Math.atan2(-4.69*Math.cos(a),-7.22*Math.sin(a));
          const width=.158*Math.hypot(7.22*Math.sin(a),4.69*Math.cos(a))+.067;
          box(white,x,y-.29,z,width,.54,.63,0,yaw);
          box(grey,x,y-.572,z,width,.038,.64,0,yaw);
          if(!walkIn){
            const [xx,,zz]=oval(a,y,2.68);
            box(concrete,xx,y-.145,zz,width*1.65,.29,4.47,0,yaw);
          }
          if(!(j%3)){
            const [u,,v]=oval(a,y,1.4);
            if(windows?.downlight)windows.downlight(level,j,u,y,v);
            else rod(0xfffcea,[u,y-.31,v],[u,y-.344,v],.164);
          }
        }
        if(!walkIn||level===3)steelwork(0,Math.PI*2,40,(a,h)=>oval(a,y+h));
      }
      for(let level=0;level<2;level++){
        if(walkIn){ascent(level);continue}
        const a=level?-.11:-2.89,b=level?-2.89:-.11;
        const line=(f,h,d=0)=>oval(a+(b-a)*f,4.55*(level+f)+h,-1.04+d);
        for(let j=0;j<32;j++){
          const [x,y,z]=line((j+.5)/32,0),[u,,v]=line((j+1)/32,0);
          const yaw=Math.atan2(z-v,u-x),w=Math.hypot(x-u,z-v)*2+.09;
          box(0x4c4642,x,y-.056,z,w,.16,1.52,0,yaw);
          box(white,x,y-.37,z,w+.038,.51,1.6,0,yaw);
          if(!level)barrier(x,z,w,1.57,yaw);
        }
        for(const side of [-.72,.72])steelwork(0,1,32,(f,h)=>line(f,h,side));
      }
      box(0xf6faf5,0,14.86,0,22,.22,18);
      for(let i=-9;i<=9;i++)box(concrete,i,14.7,0,.061,.23,18);
      for(let i=-8;i<=8;i+=2)box(white,0,14.64,i,22,.31,.074);
      // Ratcliff's upward view: circular inset, eight illuminated
      // fittings in a warm centre, and a broader pale surround.
      function disk(ink,y,r,above){
        const point=(u,r,h)=>[r*Math.cos(2*Math.PI*u),h,r*Math.sin(2*Math.PI*u),ink];
        kit.surface(48,1,(u,v)=>point(u,r*v,y));
        kit.surface(48,1,(u,v)=>point(u,r,y+v*(above-y)));
      }
      disk(0xdedbd1,14.48,3.57,14.63);
      disk(0xf7f4e9,14.46,3.46,14.49);
      disk(0x676762,14.43,2.15,14.465);
      disk(0x83766a,14.42,2.08,14.435);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,x=1.69*Math.cos(a),z=1.69*Math.sin(a);
        rod(0x4e4943,[x,14.39,z],[x,14.425,z],.202);
        if(windows?.ceilingLight)windows.ceilingLight(j,x,z);
        else rod(0xffd7a3,[x,14.425,z],[x,14.382,z],.157);
      }
      box(0x514b3e,-1.14,.11,0,4.57,.22,2.21);
      box(0x726955,-1.14,.24,0,4.61,.064,2.25);
      const mount=specimenFigure('ucmp-osborn').obj;
      mount.name='Wallace Atrium · Osborn';
      mount.position.y=.273;
      group.add(mount);
      const wings=specimenFigure('ucmp-wallace').obj;
      wings.name='Wallace Atrium · Pteranodon';
      wings.rotation.y=1.31;
      wings.position.set(-.88,6.52,.01);
      group.add(wings);
      for(const s of [-1,1]){
        rod(0x747575,[-.88+s*2.41,6.8,.01+s*.67],[-.88+s*2.41,14.65,.01+s*.67],.007);
        rod(0x292320,[-.96,.277,.17*s],[-.96,3.36,.17*s],.038);
      }
      const posts=[[-6.85,.25],[-5.99,1.49],[-3.36,1.94],[0,1.94],[3.19,1.73],[6.81,.71]];
      for(let i=0;i<posts.length;i++){
        const [x,z]=posts[i];
        rod(chrome,[x,0,z],[x,.91,z],.032);
        rod(steel,[x,0,z],[x,.037,z],.187);
        bead(0xc7c8ce,x,.94,z,.057);
        if(!i)continue;
        const [u,v]=posts[i-1];
        const knot=t=>[u+(x-u)*t,.87-.17*Math.sin(Math.PI*t),v+(z-v)*t];
        for(let j=0;j<9;j++)rod(0x294e91,knot(j/9),knot((j+1)/9),.025);
      }
      if(walkIn){
        // Leave a way in past the skull, beneath the west landing.
        // The raised tail curves behind the plinth below the east landing.
        barrier(-.49,.303,8.38,3.31,0,-.15,4.12);
        barrier(-5.33,.647,1.38,2.59,0,-.15,4.12);
        rail([-6.85,0,.25],[-5.99,0,1.49],-.15,4.12);
        barrier(-6.37,-.166,.9,.833,0,-.15,4.12);
        barrier(4.92,-.36,2.52,3.25,0,-.15,4.12);
        rail([3.19,0,1.73],[6.81,0,.71],-.15,4.12);
        // Close the underside of the last riser without obstructing the deck.
        barrier(half,start,.1,2*breadth,0,-.15,storey-.30);
      }else barrier(0,-.3,13.74,4.51);
    }};
}
