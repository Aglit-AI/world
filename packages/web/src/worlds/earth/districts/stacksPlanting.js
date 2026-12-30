import * as T from 'three';
import {round,box as plantBox} from '../../../mechanics/climb/solids.js';

// Patio lawn, perimeter hedge and the broadleaf grove below the north parapet.
export function terracePlanting({block,ground,X,Z,deck,brass,city,angle,store,offset}){
  const leaves=[],m=new T.Matrix4(),paint=new T.Color();
  const crown=(u,v,y,w,h,d,color,yaw)=>leaves.push([u,v,y,w,h,d,color,yaw]);
  const grade=(u,v)=>ground(X(u,v),Z(u,v));
  // Keep the original roof lawn boundary. Return the paving under the
  // north bench and around its two standards. The deck already supports it.
  // Same supported outline and top as the slab finish. A single continuous
  // field crosses the eight cut panels, including the two bench returns.
  const sod=[],greens=[],faces=[];
  function turf(a,b,c,d){
    const cols=Math.ceil((b-a)*2.5),rows=Math.ceil((d-c)*2.5);
    const first=sod.length/3,stride=cols+1;
    const base=new T.Color('#81955b');
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=a+(b-a)*i/cols,v=c+(d-c)*j/rows;
      const nap=.061*Math.sin(v*1.94+.25*Math.sin(u*.57));
      const grain=.032*Math.sin(u*12.82+v*23.27)*Math.cos(v*8.12-u*4.71);
      const growth=.088*Math.cos(.87*u-.33*v)+.063*Math.sin(1.22*v+.57*u);
      const wear=Math.min(1,Math.hypot(u-15.3,v-9.8)/3.4);
      const light=1+nap+grain+growth;
      sod.push(X(u,v),deck+.028,Z(u,v));
      greens.push(base.r*light*(1.13-.13*wear),base.g*light*(.89+.11*wear),base.b*light);
      if(i&&j){
        const k=first+j*stride+i;
        faces.push(k-stride-1,k-1,k,k-stride-1,k,k-stride);
      }
    }
  }
  turf(15.3,16.35,4.35,8.76);
  turf(15.3,16.35,10.84,30.3);
  turf(16.35,17.25,3,8.76);
  turf(16.35,17.25,10.84,30.3);
  turf(17.25,27.56,3,30.3);
  turf(27.56,28.6,3,9.36);
  turf(27.56,28.6,10.64,30.3);
  turf(8.4,15.3,12.8,23.6);
  // Only the exposed boundary turns down to the stone. No internal
  // seam walls or duplicate horizontal faces at the old block edges.
  const rim=[[15.3,4.35],[16.35,4.35],[16.35,3],[28.6,3],[28.6,9.36],
    [27.56,9.36],[27.56,10.64],[28.6,10.64],[28.6,30.3],[15.3,30.3],
    [15.3,23.6],[8.4,23.6],[8.4,12.8],[15.3,12.8],[15.3,10.84],
    [17.25,10.84],[17.25,8.76],[15.3,8.76]];
  rim.forEach((a,i)=>{
    const b=rim[(i+1)%rim.length],k=sod.length/3;
    for(const [u,v] of [a,b])for(const h of [.006,.028]){
      sod.push(X(u,v),deck+h,Z(u,v));
      greens.push(.103,.135,.054);
    }
    faces.push(k,k+1,k+2,k+2,k+1,k+3);
  });
  const lawn=new T.BufferGeometry();
  lawn.setAttribute('position',new T.Float32BufferAttribute(sod,3));
  lawn.setAttribute('color',new T.Float32BufferAttribute(greens,3));
  lawn.setIndex(faces);
  lawn.computeVertexNormals();
  // Continuous site-space UVs across all returns. Mipmapped cut grass
  // adds grazing-light detail without a second ground plane or extra blades.
  const uv=[];
  for(let i=0;i<sod.length;i+=3){
    const dx=sod[i]+116.6,dz=sod[i+2]+84.6;
    uv.push((.96*dx-.28*dz)/2.56,(.28*dx+.96*dz)/2.56);
  }
  lawn.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const n=256,grain=new Uint8Array(n*n*4);
  let seed=176106;
  function fraction(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  for(let k=0;k<grain.length;k+=4){
    const level=151+Math.floor(fraction()*56);
    grain.set([level,level+3,level-6,255],k);
  }
  for(let i=0;i<12288;i++){
    const x=fraction()*n,z=fraction()*n;
    const a=1.2+.53*Math.cos(x*Math.PI/32)+(fraction()-.5)*2.56;
    const len=2+Math.floor(fraction()*5),value=139+Math.floor(fraction()*88);
    for(let j=0;j<len;j++){
      const u=Math.floor(x+j*Math.cos(a))&255,v=Math.floor(z+j*Math.sin(a))&255;
      const k=4*(u+n*v),b=value+Math.floor(j*20/len);
      grain[k]=b;grain[k+1]=b+4;grain[k+2]=b-9;
    }
  }
  const napMap=new T.DataTexture(grain,n,n,T.RGBAFormat);
  napMap.wrapS=napMap.wrapT=T.RepeatWrapping;
  napMap.magFilter=T.LinearFilter;
  napMap.minFilter=T.LinearMipmapLinearFilter;
  napMap.generateMipmaps=true;
  napMap.needsUpdate=true;
  const turfFinish=new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.93,
    map:napMap,bumpMap:napMap,bumpScale:.006});
  turfFinish.color.setScalar(1.36);
  turfFinish.addEventListener('dispose',()=>napMap.dispose());
  const patch=new T.Mesh(lawn,turfFinish);
  patch.name='Gardner · roof lawn';
  patch.receiveShadow=true;
  city.add(patch);
  // Continue the terrace's 2 x 1.5 m paving grid where the skylight
  // pavement ends. Each segment rests in the existing slab finish.
  function joint(across,at,start,end){
    if(end<=start)return;
    const mid=(start+end)/2,span=end-start;
    block(across?mid:at,across?at:mid,deck+(across?.012:.011),
      across?span:.018,.009,across?.02:span,'#a99f90');
  }
  for(let u=4;u<=30;u+=2){
    const v=u<8.4||u>28.6?13:u<15.3?23.6:30.3;
    joint(false,u,v,35.125);
  }
  for(let i=9;i<=23;i++){
    const v=i*1.5;
    if(v<23.6){
      // Keep the standard's foot in its own uninterrupted stone.
      joint(true,v,3.85,i===9?6.4:8.4);
      if(i===9)joint(true,v,7,8.4);
    }else joint(true,v,3.85,v<30.3?15.3:30.68);
    if(v<30.3)joint(true,v,28.6,30.68);
  }
  // A narrow running course around the lawn returns. Leave the inset
  // bench and upper landings on their existing paving.
  function edging(u,v,w,d){
    block(u,v,deck+.015,w,.011,d,'#c6bfb2');
  }
  edging(28.69,21.21,.18,18.18);
  edging(21.95,30.39,13.66,.18);
  edging(15.21,26.95,.18,6.7);
  edging(11.76,23.69,6.72,.18);
  edging(8.31,18.29,.18,10.98);

  // The ground layer needs its own silhouettes. Reserve the rounded
  // broadleaf clusters for the actual trees above this strip.
  const bedPoints=[],bedColors=[],bedFaces=[];
  function sprig(u,v,y,shade){
    bedColors.push(paint.r*shade,paint.g*shade,paint.b*shade);
    bedPoints.push(X(u,v),y,Z(u,v));
    return bedPoints.length/3-1;
  }
  function panel(a,b,c,d){
    bedFaces.push(a,b,c,a,c,d);
  }
  const branches=[],axisY=new T.Vector3(0,1,0);
  function limb(a,b,r){
    const delta=b.clone().sub(a);
    const length=delta.length();
    if(!Number.isFinite(length)||length<.001||!Number.isFinite(r)||r<=0)return;
    const matrix=new T.Matrix4().compose(a.clone().lerp(b,.5),
      new T.Quaternion().setFromUnitVectors(axisY,delta.clone().normalize()),
      new T.Vector3(r,length+.025,r));
    if(matrix.elements.every(Number.isFinite))branches.push(matrix);
  }
  function shrub(u,v,height,phase,tone,low){
    const y=grade(u,v);
    paint.set(tone);
    // Use the same generic, finite, one-way contact as the adjacent
    // Doe shrubs. The foliage must not push a passing body sideways.
    if(store&&offset){
      const base=offset.y+y;
      store.add(round(offset.x+X(u,v),offset.z+Z(u,v),low?.349:.38,
        base-.15,base+height*(low?.19:.28),'plant',
        {dome:height*(low?.60:.64),base,low:true,tree:'Shrub',form:'shrub'}));
    }
    // Low spreading outer branches, upright loose center on the wall side.
    const w=low?.595:.675,d=low?.459:.50;
    // Extend the woody understory of the neighbouring Doe walk up
    // to the cap. Root every fork at this shrub's own measured grade.
    const point=(a,r,h)=>{
      const x=u+w*r*Math.cos(a),z=v+d*r*Math.sin(a);
      return new T.Vector3(X(x,z),y+height*h,Z(x,z));
    };
    const root=new T.Vector3(X(u,v),y-.072,Z(u,v));
    for(let i=0;i<4;i++){
      const a=phase+i*Math.PI*.5;
      const fork=point(a,low?.39:.24,low?.14:.22);
      limb(root,fork,.024);
      limb(fork,point(a+.38,.71,low?.35:.49),.015);
      limb(fork,point(a-.47,.44,.72),.013);
    }
    let prior;
    for(const [h,width] of [[low?.14:.22,.39],[low?.29:.36,.87],[.59,1],[.84,low?.79:.64],[.975,.29]]){
      const ring=[];
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,side=Math.cos(a),along=Math.sin(a);
        const wave=Math.sin(phase+3*a)*.085+.054*Math.cos(5*a-phase);
        const r=width*(.9+wave);
        const x=u+side*w*r,z=v+along*d*r;
        const top=y+height*(h+Math.max(h,0)*wave);
        ring.push(sprig(x,z,top,.52+.61*h+wave));
        if(h<.5)continue;
        // Two folded fans spring from the core instead of separate balls.
        for(const sign of [-1,1]){
          const lift=height*(low?.087:.144)*(.84+.16*Math.sin(phase+j+sign));
          const a0=sprig(x-side*.06,z-along*.06,top-.068,.52);
          const b=sprig(x-along*.069*sign,z+side*.069*sign,top+lift*.44,.93);
          const c=sprig(x+side*.086-along*.071*sign,z+along*.086+side*.071*sign,top+lift,1.34);
          const e=sprig(x+side*.066,z+along*.066,top+.014,.78);
          panel(a0,b,c,e);
        }
      }
      if(prior)for(let j=0;j<12;j++){
        const next=(j+1)%12;
        panel(prior[j],ring[j],ring[next],prior[next]);
      }
      if(!prior){
        const under=sprig(u,v,y+height*(low?.126:.181),.32);
        for(let j=0;j<12;j++)bedFaces.push(under,ring[(j+1)%12],ring[j]);
      }
      prior=ring;
    }
    const cap=sprig(u,v,y+height,1.03);
    for(let j=0;j<12;j++)bedFaces.push(prior[j],cap,prior[(j+1)%12]);
  }
  // Clipped returns on the existing roof. Keep the opening at the
  // stair and the walk between lawn and east bed clear on both legs.
  function returnBed(east,n,start,pitch,axis,depth){
    const length=n*pitch,mid=start+length/2;
    function strip(x,w,h,tone){
      block(east?x:mid,east?mid:x,deck+.007+h/2,
        east?w:length,h,east?length:w,tone);
    }
    strip(axis,depth,.019,'#645442');
    strip(axis-depth/2+.036,.072,.029,'#b5a691');
    // Clip each hedge as one planted run with beveled shoulders,
    // deeper shade at the root line and lowered tips at the openings.
    const segments=4*n,half=depth*.386;
    const heights=[];
    let prior;
    for(let i=0;i<=segments;i++){
      const a=start+length*i/segments;
      const crest=Math.min(1,i/10,(segments-i)/10);
      const h=.554+crest*(.257+.053*Math.cos(i*.16))+.025*Math.sin(i*1.3);
      const w=half*(.865+.108*crest+.023*Math.sin(i*.87));
      paint.set(east?'#536b3e':'#496638');
      const at=(across,up,shade)=>sprig(east?axis+across:a,east?a:axis+across,
        deck+.019+up,shade);
      const ring=[];
      for(const [side,t,light] of [[-.68,0,.44],[-1,.38,.72],[-.93,.82,.94],
        [-.68,.98,1.15],[0,1,1.21],[.66,.96,1.08],[.94,.81,.82],[1,.39,.7],[.66,0,.43]]){
        const jitter=.025*Math.sin(i*3.9+side*13);
        const up=h*t*(1+jitter);
        if(side===0)heights.push(up);
        ring.push(at(w*side,up,light+jitter*3));
      }
      if(prior){
        for(let j=0;j<ring.length-1;j++)panel(prior[j],ring[j],ring[j+1],prior[j+1]);
        for(let k=0;k<7;k++){
          const j=k+1,sign=j<4?-1:1;
          const x=bedPoints[3*ring[j]],z=bedPoints[3*ring[j]+2],y=bedPoints[3*ring[j]+1];
          const q=.021+.018*Math.sin(i*5.3+j);
          const reach=sign*(j===4?0:.057),du=east?reach:-.091,dv=east?-.091:reach;
          bedPoints.push(x+.96*du+.28*dv,y+q+.04,z-.28*du+.96*dv);
          bedColors.push(paint.r*1.27,paint.g*1.27,paint.b*1.27);
          const tip=bedPoints.length/3-1;
          bedFaces.push(prior[j],tip,ring[j],tip,prior[j],ring[j-1]);
        }
      }
      if(i===0||i===segments){
        const mid=at(0,h*.42,.65);
        for(let j=0;j<ring.length;j++)
          bedFaces.push(mid,ring[j],ring[(j+1)%ring.length]);
      }
      prior=ring;
    }
    // The long clipped tops have a continuous walking line. Use
    // local top samples instead of an overlapping row of round domes.
    if(store&&offset){
      const base=offset.y+deck+.019;
      const cx=offset.x+X(east?axis:mid,east?mid:axis);
      const cz=offset.z+Z(east?axis:mid,east?mid:axis);
      const sampleTop=(x,z)=>{
        const du=.96*(x-cx)-.28*(z-cz),dv=.28*(x-cx)+.96*(z-cz);
        const t=Math.max(0,Math.min(segments,segments*(.5+(east?dv:du)/length)));
        const i=Math.min(segments-1,Math.floor(t));
        return base+heights[i]+(heights[i+1]-heights[i])*(t-i);
      };
      store.add(plantBox(cx,cz,east?half*.58:length/2,east?length/2:half*.58,
        angle,base-.06,base+.34,'plant',
        {base,low:true,fixedDeck:true,sampleTop}));
    }
  }
  returnBed(true,34,3.93,.84,31.21,1.06);
  returnBed(false,25,9.57,.86,35.9,1.55);
  // The two rows sit on different contours. Keep this inner bed between
  // the outside shrubs at v=-2.45 and the retaining wall cap at v=-.29.
  const lowTones=['#415f3d','#597344','#4a683d','#63814d'];
  for(let i=0;i<30;i++){
    const u=1.32+i*.669,phase=i*2.39996;
    const swell=.5+.5*Math.sin(.55*i+.8);
    const v=-1.805+.044*Math.sin(phase),h=.32+.146*swell;
    shrub(u,v,1.41*h,phase,lowTones[(i+1)%4],true);
    const a=u+.062*Math.cos(phase),b=-.987+.03*Math.sin(i);
    const tall=.52+.275*swell+.061*Math.cos(phase);
    shrub(a,b,1.39*tall,phase+.87,
      ['#345236','#496b3f','#547040','#395438'][i%4],false);
  }
  const understory=new T.BufferGeometry();
  understory.setAttribute('position',new T.Float32BufferAttribute(bedPoints,3));
  understory.setAttribute('color',new T.Float32BufferAttribute(bedColors,3));
  understory.setIndex(bedFaces);
  understory.computeVertexNormals();
  const beds=new T.Mesh(understory,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  beds.name='Gardner · north bed and terrace returns';
  beds.castShadow=beds.receiveShadow=true;
  city.add(beds);
  // Low interlocking sprays at the path-facing toe of the bed and
  // along the two raised returns. Roots follow the support of each bed.
  const blades=[],tones=[];
  function tuft(u,v,base,size,phase){
    const vertex=(a,b,y,c)=>{
      blades.push(X(a,b),y,Z(a,b));
      tones.push(c*.63,c,c*.41);
    };
    for(let i=0;i<9;i++){
      const a=phase+i*2.39996,dx=Math.cos(a),dz=Math.sin(a);
      const h=size*(.74+.26*Math.sin(phase+i*4.32)),r=h*.54,w=.073*h;
      const x=u+dx*r*.41,z=v+dz*r*.41,y=base+h*.74;
      const bright=.143+.059*Math.sin(a*3+phase);
      vertex(u,v,base-.014,.03);
      vertex(x-dz*w,z+dx*w,y,bright);
      vertex(x+dz*w,z-dx*w,y,bright*.64);
      vertex(x+dz*w,z-dx*w,y,bright*.64);
      vertex(x-dz*w,z+dx*w,y,bright);
      vertex(u+dx*r,v+dz*r,base+h,bright*1.38);
    }
  }
  for(let i=0;i<136;i++){
    const u=1.31+i*.144,a=i*2.39996,v=-2.192+.048*Math.cos(a);
    tuft(u,v,grade(u,v),.222+.088*Math.sin(i*.46)+.041*Math.cos(a),a);
  }
  for(let i=0;i<140;i++)
    tuft(30.92+.026*Math.sin(i),4.16+i*.201,deck+.026,.24+.045*Math.cos(.78*i),i);
  for(let i=0;i<101;i++)
    tuft(9.84+i*.209,35.42+.036*Math.cos(i),deck+.026,.28+.064*Math.cos(.51*i),i);
  const border=new T.BufferGeometry();
  border.setAttribute('position',new T.Float32BufferAttribute(blades,3));
  border.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  border.computeVertexNormals();
  const fringe=new T.Mesh(border,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  fringe.name='Gardner · planted edges';
  fringe.receiveShadow=true;
  city.add(fringe);
  const grove=city.userData.stacksGrove=[];
  for(const [u,v] of [[2,-.92],[6.6,-1.15],[10,-.93],[15.4,-1],[18,-1.1]]){
    const y=grade(u,v);
    grove.push([X(u,v),Z(u,v),u]);
    // doeTerracePlanting already branches these same five trees.
    if(store)store.add(round(offset.x+X(u,v),offset.z+Z(u,v),.2,offset.y+y-.22,
      offset.y+y+3.02,'wall',{tree:'Broadleaf tree',form:'tree',base:offset.y+y}));
    // Keep the five trunk and shade anchors. Fit the lower skirt to
    // the three trained forks supplied by doeTerracePlanting.
    const phase=u*.71,spread=1+.115*Math.sin(phase*1.72);
    const rise=.48*Math.cos(phase*1.34);
    const foliage=['#365533','#597942','#446537','#67824a','#496a40'];
    for(let i=0;i<3;i++){
      const reach=(.58+i*.12)*1.33,a=phase+i*2.094+.1;
      const du=reach*Math.cos(a),dv=-reach*(.25+.72*Math.abs(Math.sin(a)));
      const lobe=(x,z,h,w,t,d,tone)=>{
        // Foliage above grade, on the downhill side of the parapet.
        crown(x,Math.min(-.36-1.23*Math.max(w,d),z),y+h,w,t,d,foliage[tone]);
      };
      lobe(u+du,v+dv,3.91+.13*i,1.02,1.05,.98,i===0?0:2);
      // Continue the surveyed-family fork ends, without another row
      // of stems. Split each leader into a high tuft and lateral sprays.
      const point=(x,z,h)=>new T.Vector3(X(x,z),y+h,Z(x,z));
      const fork=point(u+du,v+dv,6.2*.56);
      const x=u+du*1.33*spread,z=Math.min(-1.91,v+dv*1.46);
      const h=4.37+rise*.53+.20*Math.sin(a);
      const elbow=point(x,z,h);
      limb(fork,elbow,.073);
      lobe(x,z,h,.96*spread,.91,.97,(i+grove.length)%5);
      const peak=5.48+rise+.38*Math.cos(a);
      const leader=point(u+du*.78,z+.13,peak-.24);
      limb(elbow,leader,.046);
      lobe(u+du*.78,z+.13,peak,.96,.91,.93,i===1?3:1);
      for(const sign of [-1,1]){
        const tipX=u+Math.max(-1.94,Math.min(1.94,x-u+sign*(.76+.18*Math.cos(a))));
        const tipZ=Math.min(-1.44,z+sign*.49*Math.sin(a+.55));
        const tipH=h+.33+sign*.36*Math.cos(a*.81);
        limb(elbow,point(tipX,tipZ,tipH),.038);
        lobe(tipX,tipZ,tipH,.73,.64+.12*Math.sin(a),.72,sign<0?2:4);
      }
    }
  }
  // Keep one district LANTERN call per original survey fit. Turn the
  // metalwork in a single batch. Dimensions inferred from campus posts.
  const posts=[[6.7,13.4,deck],[15.7,3.7,deck],[28.2,10,deck],
    [22,-2.36,grade(22,-2.36)],[.35,-2.4,grade(.35,-2.4)]];
  const section=[[.21,.23],[.21,.29],[.187,.31],[.165,.35],[.143,.68],
    [.15,.69],[.15,.74],[.116,.78],[.091,.85],[.086,.88],[.065,3.48],
    [.104,3.51],[.104,3.56],[.082,3.58],[.087,3.65],[.16,3.71],
    [.257,3.78],[.257,3.835],[0,3.835],[0,4.27],[.35,4.27],
    [.35,4.322],[.316,4.333],[.14,4.46],[.074,4.47],[.074,4.52],
    [.05,4.53],[.06,4.57],[0,4.68]];
  const shell=new T.LatheGeometry(section.map(([r,h])=>new T.Vector2(r,h)),16);
  const paintPosts=[],iron=new T.Color('#283233'),bronze=new T.Color('#95754b');
  for(let i=0;i<shell.attributes.position.count;i++){
    const j=i%section.length;
    paintPosts.push(...([5,6,11,12,16,17,20,21].includes(j)?bronze:iron).toArray());
  }
  shell.setAttribute('color',new T.Float32BufferAttribute(paintPosts,3));
  // An open eight-sided lantern. Leave the existing core in the district
  // light batch so one standard still contributes exactly one light.
  const panes=[],paneFaces=[];
  const standards=new T.InstancedMesh(shell,new T.MeshLambertMaterial({vertexColors:true}),posts.length);
  standards.castShadow=standards.receiveShadow=true;
  posts.forEach(([u,v,y],i)=>{
    const x=X(u,v),z=Z(u,v);
    standards.setMatrixAt(i,m.makeRotationY(angle).setPosition(x,y,z));
    const foot=v<0?.22:.02;
    block(u,v,y+.12-foot/2,.54,.24+foot,.54,'#c2baac',true);
    if(store)store.add(round(offset.x+x,offset.z+z,.15,offset.y+y+.23,
      offset.y+y+3.75,'smooth',{noGrip:true}));
    block(u,v,y+4.0525,.278,.445,.278,brass);
    const begin=panes.length/3;
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
      const point=(r,h)=>panes.push(X(u+r*dx,v+r*dz),y+h,Z(u+r*dx,v+r*dz));
      point(.235,3.835);point(.305,4.27);
      const k=begin+j*2,n=begin+((j+1)%8)*2;
      paneFaces.push(k,k+1,n,n,k+1,n+1);
    }
  });
  standards.name='Gardner terrace · pedestrian standards';
  city.add(standards);
  const glazing=new T.BufferGeometry();
  glazing.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  glazing.setIndex(paneFaces);
  glazing.computeVertexNormals();
  const lanternGlass=new T.Mesh(glazing,new T.MeshPhongMaterial({
    color:'#ede0c0',specular:0x817868,shininess:39,opacity:.27,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  lanternGlass.name='Gardner · standard glazing';
  lanternGlass.userData.glass=true;
  city.add(lanternGlass);
  const ribs=new T.InstancedMesh(new T.CylinderGeometry(.011,.013,Math.hypot(.435,.07)+.006,6),
    new T.MeshLambertMaterial({color:'#293332'}),posts.length*8);
  posts.forEach(([u,v,y],i)=>{
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,du=Math.cos(a),dv=Math.sin(a);
      const tilt=new T.Vector3(X(u+.07*du,v+.07*dv)-X(u,v),.435,
        Z(u+.07*du,v+.07*dv)-Z(u,v)).normalize();
      const q=new T.Quaternion().setFromUnitVectors(axisY,tilt);
      ribs.setMatrixAt(i*8+j,m.makeRotationFromQuaternion(q).setPosition(
        X(u+.27*du,v+.27*dv),y+4.0525,Z(u+.27*du,v+.27*dv)));
    }
  });
  ribs.name='Gardner · lantern glazing bars';
  city.add(ribs);
  // Flare the trunk into grade rather than ending a flat cylinder on a slope.
  const bark=new T.LatheGeometry([[.199,-.22],[.199,.04],[.184,.31],
    [.141,.81],[.137,1.46],[.106,2.52],[.072,3.02],[0,3.02]]
    .map(([r,h])=>new T.Vector2(r,h)),13);
  const barkTone=[];
  for(let j=0;j<bark.attributes.position.count;j++){
    const sector=Math.floor(j/8)%13;
    const tone=.81+.09*Math.sin(2.7*sector)+.12*Math.sin(.84*sector+j%8);
    barkTone.push(tone,tone*.91,tone*.82);
  }
  bark.setAttribute('color',new T.Float32BufferAttribute(barkTone,3));
  const trunks=new T.InstancedMesh(bark,
    new T.MeshLambertMaterial({color:'#795e4b',vertexColors:true}),grove.length);
  grove.forEach(([x,z,u],i)=>trunks.setMatrixAt(i,m.makeRotationY(u).setPosition(x,ground(x,z),z)));
  trunks.name='Main Stacks grove trunks';
  // Match the lower forks on the other side of the planting seam.
  // No extra shadow plane: the existing slope and bed receive sunlight.
  trunks.castShadow=trunks.receiveShadow=true;
  city.add(trunks);
  const leaders=new T.InstancedMesh(new T.CylinderGeometry(.43,1,1,7),
    new T.MeshLambertMaterial({color:'#624b38'}),branches.length);
  branches.forEach((matrix,i)=>leaders.setMatrixAt(i,matrix));
  leaders.name='Gardner grove · leaders and understory forks';
  leaders.castShadow=leaders.receiveShadow=true;
  city.add(leaders);
  const mesh=new T.InstancedMesh(broadleaf(),
    new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),leaves.length);
  leaves.forEach(([u,v,y,w,h,d,t,yaw],i)=>{
    mesh.setMatrixAt(i,m.makeRotationY(yaw??(angle+i*2.39996)).scale({x:w,y:h,z:d}).setPosition(X(u,v),y,Z(u,v)));
    mesh.setColorAt(i,paint.set(t));
  });
  mesh.name='Main Stacks terrace planting';
  mesh.castShadow=mesh.receiveShadow=true;
  city.add(mesh);
}

// One reusable crown with a shaded core and folded leaf sprays at its rim.
// Opaque triangles keep overlapping mounds free of alpha ordering artifacts.
function broadleaf(){
  const pos=[],color=[],ix=[],up=new T.Vector3(0,1,0);
  const n=new T.Vector3(),t=new T.Vector3(),s=new T.Vector3();
  function vertex(p,light){
    pos.push(p.x,p.y,p.z);color.push(light*.96,light,light*.91);
    return pos.length/3-1;
  }
  function radius(a,h){return .858+.054*Math.sin(5*a+3*h)+.042*Math.cos(8*a-6*h);}
  // A single vertex per pole. Separate longitude samples there used
  // different radii, leaving radial cracks between adjacent triangles.
  const top=vertex(new T.Vector3(0,.858,0),.96);
  for(let j=1;j<=6;j++){
    const h=Math.cos(j*Math.PI/7),r=Math.sqrt(1-h*h);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+.15*(j%2);
      n.set(r*Math.cos(a),h,r*Math.sin(a));
      const r0=radius(a,h);
      const k=vertex(n.multiplyScalar(r0),.67+.29*h+.97*(r0-.84));
      const m=i===11?k-11:k+1;
      if(j===1)ix.push(k,top,m);
      else ix.push(k-12,m-12,k,k,m-12,m);
    }
  }
  const bottom=vertex(new T.Vector3(0,-.858,0),.38);
  for(let j=0;j<12;j++)ix.push(bottom-12+j,bottom-12+(j+1)%12,bottom);
  // Fit each spray to the actual low-poly surface once per shared
  // geometry. The analytic radius can miss an interpolated facet.
  const shellEnd=ix.length,ray=new T.Ray();
  const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),hit=new T.Vector3();
  function attachRadius(direction,fallback){
    ray.direction.copy(direction);
    for(let j=0;j<shellEnd;j+=3){
      va.fromArray(pos,3*ix[j]);
      vb.fromArray(pos,3*ix[j+1]);
      vc.fromArray(pos,3*ix[j+2]);
      if(ray.intersectTriangle(va,vb,vc,false,hit))return hit.length();
    }
    return fallback;
  }
  for(let i=0;i<62;i++){
    const h=(i+.5)/31-1,a=i*2.399963,r=Math.sqrt(1-h*h);
    n.set(r*Math.cos(a),h,r*Math.sin(a));
    t.crossVectors(up,n).normalize();s.crossVectors(n,t);
    const root=n.clone().multiplyScalar(attachRadius(n,radius(a,h))-.051);
    const l=1.02+.25*h+.15*Math.sin(i*4.81);
    for(const sign of [-1,1]){
      const p=(x,y,z,b)=>vertex(root.clone().addScaledVector(t,x*sign).addScaledVector(s,y)
        .addScaledVector(n,z),l*b);
      // Continue the folded terminal foliage from the lower branches.
      // Both blades attach within the core. Their raised midribs split
      // the lit and shaded surfaces, with a narrower free tip.
      const lean=.19+.066*Math.cos(a);
      const base=p(0,0,0,.68),left=p(.027,lean*.74,.126,1.08);
      const right=p(.151,lean*.24,.102,.81),rib=p(.096,lean*.53,.179,1.19);
      const tip=p(.18,lean,.183,1.27);
      if(sign>0)ix.push(base,right,rib,rib,right,tip,base,rib,left,left,rib,tip);
      else ix.push(base,rib,right,rib,tip,right,base,left,rib,left,tip,rib);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geo.setIndex(ix);geo.computeVertexNormals();
  return geo;
}
