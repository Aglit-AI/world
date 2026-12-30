// OSM 406923885, USC Trojan Event Services BAEx-10 / BaEx-23.
// Paired arched upper windows above the two arcade runs and at the tower front. Recess,
// section and vertical dimensions are visual estimates, not room plans.
import {parkedEntry} from './uscDoor.js';
import {wallDetail} from '../worlds/earth/architecture/wallDetail.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';

const revision='usc-bovard-windows-4',segments=12;
const reveal='#925344',stone='#d7ac7e',pane='#8bb2c9';
let sharedGlass,sharedMasonry;
// The district atlas packs running bond in green. Project along this
// elevation in metres so the joints continue uninterrupted around arches.
function textureWing(mesh,T,x,z,dx,dz,base,coat){
  const {position,color}=mesh.geometry.attributes,uv=[],brick=new T.Color(coat);
  for(let i=0;i<position.count;i++){
    const masonry=Math.abs(color.getX(i)-brick.r)+Math.abs(color.getY(i)-brick.g)+Math.abs(color.getZ(i)-brick.b)<.001;
    const along=(position.getX(i)-x)*dx+(position.getZ(i)-z)*dz;
    uv.push(masonry?along/1.92:0,masonry?(position.getY(i)-base)/1.28:0);
  }
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(sharedMasonry){mesh.material.dispose();mesh.material=sharedMasonry;return}
  sharedMasonry=mesh.material;
  sharedMasonry.side=T.DoubleSide;
  sharedMasonry.map=wallDetail();
  sharedMasonry.customProgramCacheKey=()=>revision;
  sharedMasonry.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'if(dot(vMapUv,vMapUv)>0.0) diffuseColor.rgb *= 0.48 + texture2D(map,vMapUv).g * 1.04;');
  };
}
export function bovardWindows(b,kit){
  const {x,z,u,v,l,base,top:wall,parent,T}=kit;
  const tower=b.campusArt.towerFront===true,coat=b.colour;
  const {dx:alongX,dz:alongZ}=b.campusArt;
  const dx=(u-x)/l,dz=(v-z)/l;
  if(!b.anchor||!Number.isFinite(wall)||!coat||dx*alongX+dz*alongZ<=.97||wall-base<14)return false;
  const side=((x+u)/2-b.anchor.x)*alongX+((z+v)/2-b.anchor.z)*alongZ;
  const lower=!tower&&kit.i===b.campusArt.edge&&Array.isArray(kit.signs)&&wall-base>15.4;
  const pair=tower||lower;
  if(pair?(l<10||l>16||Math.abs(side)>1):(l<=16||l>=23||Math.abs(side)<10||Math.abs(side)>22))return false;
  const wing=tower?'tower':lower?'inscription':side<0?'north':'south';
  const bays=pair?1:5,radius=tower?.94:lower?.88:.42,rise=tower?4.4:lower?2.59:1.47;
  // drawElevation owns this entire planar span before district wall baking.
  const body=miniature();
  function quad(a,b,c,d,tint){
    body.surface(1,1,(i,j)=>[...(j?(i?c:d):(i?b:a)),tint],false);
  }
  const {p,band,arch}=surface(x,z,dx,dz,{
    box:(x,y,z,w,h,d,yaw,color)=>body.box(color,x,y,z,w,h,d,0,yaw),quad,tri:(a,b,c,color)=>quad(a,b,c,c,color)
  });
  function masonry(a,c,h,y,lo){
    for(const depth of [0,-.28])
      quad(p(a,h,depth),p(c,y,depth),p(c,lo,depth),p(a,lo,depth),depth?stone:coat);
  }
  const panes=miniature(),components=[];
  // Emit the actual shell around the voids. No full-width wall, painted
  // arch fan or shadow-only backing spans a glazed opening.
  const panel=(a,c,lo,hi)=>masonry(a,c,hi,hi,lo);
  if(tower){
    panel(0,l,base,base+1.25);
    panel(0,l,base+6.7,wall);
    // The belfry supplies the upper arcade, carved figures and outer moulding.
    b.campusArt.wall(b,{...kit,wall,cutPair:true});
  }else if(lower){
    // BAEx-23: one arched approach. Neither face of the masonry nor
    // the stone plinth may cross the moving leaves on the top landing.
    const c=l/2,sill=base+.88,head=sill+2.76;
    panel(0,l,base-9,sill);
    panel(0,c-1.2,sill,head);
    panel(c+1.2,l,sill,head);
    panel(0,l,head,base+11.53);
    panel(0,l,base+15.12,wall);
    const entry={id:'usc-bovard-east',x:(x+u)/2,z:(z+v)/2,normal:Math.atan2(dz,-dx),
      length:2.4,primary:true,chemSill:sill,estimated:true};
    b.doors.push(entry);
    parkedEntry(parent,entry,sill,false);
    bovardLanterns(kit,p,c,base);
    band(c,wall-.32,.12,l+.18,.4,.56,stone);
    band(c,wall-.68,.06,l,.15,.24,'#875445');
    arch(c,sill,base+4.25,4.36,.87,.17,'#612d27',true,true);
    band(c,(head+base+4.25)/2,.17,8.72,base+4.25-head,.08,'#512c24');
    for(const s of [-1,1]){
      band(c+s*2.78,sill+1.38,.17,3.16,2.76,.08,'#512c24');
      band(c+s*1.29,sill+1.38,0,.18,2.76,.57,'#734732');
      band(c+s*5.45,base+5.2,.28,.72,10,.75,stone);
      band(c+s*(c+1.2)/2,base+.62,.06,c-1.2,1.32,.2,stone);
    }
    band(c,head+.1,0,2.76,.2,.56,'#734732');
    const plaque=base+10.17;
    band(c,plaque,.23,l,1.21,.53,'#f4d8a8');
    for(const h of [-.68,.68])band(c,plaque+h,.3,l+.12,.13,.65,stone);
    kit.signs.push({name:'BOVARD AUDITORIUM',engraved:true,theme:{tint:'#f4d8a8'},
      plaque,letterHeight:1.04,projection:.52,front:{a:entry.x,c:entry.z,nx:dz,nz:-dx,l:8.6}});
  }else{
    panel(0,l,base-9,base+7.1);
    panel(0,l,base+9.1,base+11.15);
    panel(0,l,base+13.15,wall);
    band(l/2,wall-.32,.12,l+.18,.4,.56,stone);
    band(l/2,wall-.68,.06,l,.15,.24,'#875445');
    band(l/2,base+.62,.06,l,1.32,.2,stone);
  }
  for(let j=0;j<bays;j++){
    const center=(j+.5)*l/bays;
    if(!pair)arch(center,base+.86,base+4.15,1.12,.2,.16,'#452926');
    for(const row of pair?[0]:[0,1]){
      const sill=base+(tower?1.25:lower?11.53:row?11.15:7.1),spring=sill+rise,top=tower?base+6.7:lower?base+15.12:sill+2;
      const crown=t=>spring+radius*Math.sin(t*Math.PI);
      const across=t=>-radius*Math.cos(t*Math.PI);
      let start=j*l/bays;
      for(const s of [-1,1]){
        const a=center+s*(tower?1.12:lower?1.07:.54),lo=a-radius,hi=a+radius;
        panel(start,lo,sill,top);
        start=hi;
        // Reveal extends to the recessed pane. The same samples cut the
        // curved edge and triangulate the glass, including both endpoints.
        const lining=(b0,y0,b1,y1)=>quad(p(b0,y0,0),p(b1,y1,0),p(b1,y1,-.28),p(b0,y0,-.28),reveal);
        lining(lo,sill,lo,spring);
        lining(hi,spring,hi,sill);
        lining(hi,sill,lo,sill);
        for(let k=0;k<segments;k++){
          const t=k/segments,r=(k+1)/segments;
          const left=a+across(t),right=a+across(r),h=crown(t),y=crown(r);
          for(const depth of [0,-.28])
            quad(p(left,top,depth),p(right,top,depth),p(right,y,depth),p(left,h,depth),depth?stone:coat);
          lining(left,h,right,y);
          const rim=f=>p(a+across(f)*1.22,spring+(crown(f)-spring)*1.22,.04);
          quad(rim(t),rim(r),p(right,y,.04),p(left,h,.04),stone);
        }
        for(const sign of [-1,1])band(a+sign*(radius+.046),sill+rise/2,.025,.092,rise,.11,stone);
        if(pair){
          for(let k=-2;k<=2;k++)band(a+k*.31,sill+rise/2,-.22,.04,rise,.09,'#52473f');
          for(let k=1;k<=5;k++)band(a,sill+k*rise/5,-.22,2*radius,k===3?.105:.045,.12,'#52473f');
        }
        const id='usc-bovard/'+wing+'/row-'+(row+1)+'/bay-'+(j+1)+(s<0?'/a':'/b');
        const count=6*segments;
        components.push({id,revision,first:components.length*count,count,lightSource:false,
          glass:true,collision:'solid',estimated:true});
        panes.surface(segments,1,(t,h)=>[...p(a+across(t),h?crown(t):sill,-.28),pane],false);
      }
      panel(start,(j+1)*l/bays,sill,top);
      band(center,sill-.08,.08,pair?4.6:2.36,.16,.46,'#f4d8a8');
    }
  }
  const shell=body.mesh(parent);
  shell.name='Bovard '+wing+' arcade';
  textureWing(shell,T,x,z,dx,dz,base,coat);
  shell.castShadow=true;
  shell.userData.glazing={id:'usc-bovard/'+wing+'/masonry',revision,glass:false,lightSource:false};
  const mesh=sheet(panes,parent,components);
  if(!sharedGlass)sharedGlass=mesh.material;
  else {mesh.material.dispose();mesh.material=sharedGlass}
  Object.assign(mesh.userData.glazing,{revision,evidence:'USC Trojan Event Services BAEx-10, BAEx-23',lightSource:false});
  return true;
}

// BaEx-23 shows two post lanterns flanking the approach. Dimming follows
// district dusk. No additional point lights or per-frame scene traversal.
export function bovardLanterns({T,parent,night},p,c,base){
  const bronze='#34433e',fixtures=[];
  for(const side of [-1,1]){
    const id='usc-bovard/east/'+(side<0?'north':'south');
    const a=c+side*5.45,d=1.25;
    fixtures.push({id,at:(h)=>p(a,base+h,d)});
  }
  for(const lamp of [false,true]){
    const batch=miniature(),components=[];
    for(const {id,at} of fixtures){
      if(lamp)batch.box('#fff1cd',...at(4.03),.38,.61,.38);
      else{
        for(const [h,w,height] of [[.5,.67,1],[2.3,.18,2.6],[3.63,.51,.21],[4.42,.59,.18],[4.56,.26,.12]])
          batch.box(bronze,...at(h),w,height,w);
        for(const x of [-.2,.2])for(const z of [-.2,.2]){
          const [u,y,v]=at(4.03);
          batch.box(bronze,u+x,y,v+z,.04,.62,.04);
        }
      }
      components.push({id:id+(lamp?'/diffuser':'/post'),revision:'usc-bovard-post-1',
        estimated:true,glass:lamp?null:false,lightSource:lamp,
        ...(lamp?{light:{kind:'lantern',scope:'outdoor',groupId:'usc-bovard/east',position:at(4.03),control:'dusk',color:'#ffba64'}}:{})});
    }
    const mesh=batch.mesh(parent);
    mesh.name=lamp?'Bovard lantern diffusers':'Bovard lantern posts';
    mesh.userData.components=components;
    if(lamp){
      mesh.material.customProgramCacheKey=()=> 'usc-bovard-post-1';
      mesh.material.onBeforeCompile=shader=>{
        shader.uniforms.bovardDusk=night;
        shader.fragmentShader='uniform float bovardDusk;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.8,.884,.23)*bovardDusk;');
      };
    }
  }
}
