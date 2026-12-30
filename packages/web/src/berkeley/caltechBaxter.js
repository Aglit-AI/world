// Caltech FPDC Baxter Hall, HSS "Baxter entrance", auditorium gallery
// and April 2026 access sheet. The west lift serves stage access, not a
// wheelchair transfer into the house. Do not create a ticket office.
import {panelMount} from './caltechPanel.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {LANTERN} from '../characters/look/palette.js';

export const ramoSouth=[4064,1264],baxterWest=[4034+118/183,1146];
const grounds=new WeakMap();
const sand='#c9b697',joint='#a0917a',bronze='#4a4036',ivory='#e2d6bf';

export function baxter(h,data){
  const ring=h.rim[0];
  if(ring.length!==4)return;
  const south=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%4];
    return x-u>28&&x-u<31&&Math.abs(z-v)<.05&&z>h.z;
  });
  if(south<0)return;
  const west=(south+1)%4;
  if(Math.abs(ring[west][1]-ring[(west+1)%4][1]-90.6)>1)return;
  const cell=Array.from(data.cells.values()).find(c=>c.houses.includes(h));
  if(!cell?.sites)return;
  const [a,c]=ring[south],[d]=ring[west];
  h.anchor={x:(a+d)/2,z:c};
  // Capture the terrain sampler for the two ends of the sloping block.
  // No public doorway or navigation trigger is registered by this site.
  cell.sites.push({kind:'monument',id:'caltech-east-grade',x:h.x,z:h.z,
    draw(site,ground,{parent}){grounds.set(parent,ground)}});
  h.campusArt.drawElevation=(b,kit)=>{
    if(kit.i!==south&&kit.i!==west)return false;
    const ground=grounds.get(kit.parent);
    if(!ground)return false;
    return elevation(b,kit,ground,kit.i===south);
  };
}

function elevation(b,kit,ground,south){
  const {x,z,u,v,l,base,top,T,parent}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const {band}=surface(x,z,dx,dz,kit);
  const along=south?l/2:l*(1264-baxterWest[1])/183;
  const at=(s,h,d)=>[x+dx*s+dz*d,h,z+dz*s-dx*d];
  const name=south?'south':'west',prefix='caltech-east/'+name+'/';
  const datum=ground(x+along*dx,z+along*dz),floor=datum+.09;
  const panes=[];
  const upright=(a,c,lo,hi,d,depth,color)=>band((a+c)/2,(lo+hi)/2,d,c-a,hi-lo,depth,color);
  function pane(id,a,c,lo,hi,d){
    panes.push({id:prefix+id,point:at((a+c)/2,(lo+hi)/2,d),w:c-a,h:hi-lo});
  }
  // Broad rough aggregate piers with recessed vertical strips and a
  // projecting flat fascia. Keep solid returns at both shell corners.
  const half=south?2.75:3.3;
  const left=along-half,right=along+half,head=floor+2.54;
  function pier(a,c){
    upright(a,c,base-2.6,top-.52,-.13,.42,sand);
    for(let j=1;j<=5;j++)band((a+c)/2,top-.53-2.41*j,.086,c-a,.023,.018,joint);
    for(const s of [a+.07,c-.07])band(s,(base+top)/2,.12,.14,top-base,.24,ivory);
  }
  function outside(a,c,n,side){
    const pitch=(c-a)/n,w=Math.min(1.35,pitch*.23);
    let cursor=a;
    for(let i=0;i<n;i++){
      const s=a+(i+.5)*pitch,lo=s-w/2,hi=s+w/2;
      pier(cursor,lo);
      const foot=ground(x+dx*s,z+dz*s)+.26;
      upright(lo,hi,base-2.6,foot,-.18,.33,joint);
      for(let j=0;j<3;j++){
        const y=foot+(top-.52-foot)*j/3,q=foot+(top-.52-foot)*(j+1)/3;
        pane('slot/'+side+'/'+i+'/'+j,lo,hi,y,q,-.30);
        band(s,y,-.31,w,.11,.16,bronze);
        band(s,y-.1,-1.62,w+.25,.2,2.6,ivory);
      }
      for(const p of [lo,hi])band(p,(foot+top-.52)/2,-.14,.08,top-.52-foot,.46,bronze);
      cursor=hi;
    }
    pier(cursor,c);
  }
  outside(0,left,south?2:7,'a');outside(right,l,south?2:3,'b');
  band(l/2,top-.42,.45,l+.36,.84,1.62,ivory);
  for(let i=0;i<Math.floor(l/.55);i++)band((i+.5)*.55,top-.42,1.27,.06,.66,.045,'#c5b89f');

  // A closed recessed double leaf, sidelights and a tall transom.
  // Width, subdivision and the depth of the visible lobby are estimates.
  upright(left,right,base-2.6,floor,-.19,.48,joint);
  upright(left,right,floor+5.62,top-.52,-.16,.42,sand);
  const cuts=[left,along-1.09,along,along+1.09,right];
  for(const s of cuts)band(s,floor+2.81,-.27,.085,5.62,.18,bronze);
  for(const y of [floor+.07,head,floor+5.56])band(along,y,-.28,half*2,.13,.19,bronze);
  for(let i=0;i<4;i++){
    const a=cuts[i]+.0425,c=cuts[i+1]-.0425;
    pane('entry/'+i,a,c,floor+.135,head-.065,-.29);
    pane('transom/'+i,a,c,head+.065,floor+5.495,-.29);
    if(i===1||i===2)band((a+c)/2,floor+1.04,-.17,c-a,.054,.055,bronze);
  }
  for(const s of [left,right])for(let j=0;j<15;j++)
    band(s,floor+2.81,-.51-j*.25,.19,5.62,.25,j%3?'#865238':'#78432e');
  band(along,floor+5.68,-2.27,half*2,.16,4.1,ivory);
  // A temporary study limit behind the threshold. No inferred exit,
  // lift, public seating or connection to the theater is offered here.
  band(along,floor+2.81,-4.32,half*2,.17+5.62,.16,'#a5866b');
  const geo=new T.PlaneGeometry(),glass=new T.MeshBasicMaterial({color:'#535e61',side:T.DoubleSide,
    transparent:true,opacity:.42,depthWrite:false});
  glass.forceSinglePass=true;
  const mesh=new T.InstancedMesh(geo,glass,panes.length),pose=new T.Object3D();
  mesh.name='Baxter Hall · '+name+' glazing';
  mesh.userData.components=panes.map(({id,point,w,h},i)=>{
    pose.position.set(...point);pose.rotation.y=yaw;pose.scale.set(w,h,1);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);return {id,glass:true,lightSource:false};
  });
  mesh.addEventListener('dispose',()=>{geo.dispose();glass.dispose()});
  parent.add(mesh);
  if(south)band(along,floor-.09,-2.26,half*2,.18,4.05,'#958d7c');
  else westLight(kit,at,along,floor,half,yaw);
  return true;
}

// Visible luminous panel beyond the closed Baxter entrance in the HSS
// photograph. The lamp is inside. Keep the outer canopy non-emissive.
function westLight({T,parent,night},at,along,floor,half,yaw){
  const source=at(along,floor+2.85,-1.52);
  panelMount({T,parent,point:source,yaw,id:'caltech-east/west/lobby',
    width:1.52,depth:.64,thickness:.07,ceiling:floor+5.60});
  function mount(geo,mat,point,component,label){
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(...point);mesh.rotation.y=yaw;
    mesh.userData.components=[component];mesh.name='Baxter Hall · '+label;
    geo.addEventListener('dispose',()=>mat.dispose());parent.add(mesh);
  }
  const emitter=new T.MeshLambertMaterial({color:'#ffe5b6',emissive:LANTERN});
  emitter.onBeforeCompile=shader=>{
    shader.uniforms.baxterNight=night;
    shader.fragmentShader='uniform float baxterNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(.45,1.35,baxterNight);');
  };
  mount(new T.BoxGeometry(1.52,.07,.64),emitter,source,{
    id:'caltech-east/west/lobby/lamp',glass:null,lightSource:true,scope:'1',position:[0,2.85,-1.52],
    kind:'interior panel',groupId:'caltech-east/west/lobby',control:'room',color:LANTERN},'lobby lamp');
  const stone=new T.MeshLambertMaterial({color:'#b4a996'});
  stone.onBeforeCompile=shader=>{
    shader.uniforms.baxterNight=night;
    shader.vertexShader='varying vec3 tilePoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n tilePoint=position;');
    shader.fragmentShader='varying vec3 tilePoint; uniform float baxterNight;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec2 edge=abs(fract(tilePoint.xz/.56)-.5);
      diffuseColor.rgb*=1.-.14*smoothstep(.48,.5,max(edge.x,edge.y))*(1.-smoothstep(.012,.06,length(fwidth(tilePoint))));`).replace(
      '#include <opaque_fragment>',`vec3 lightVector=vec3(0.,2.94,.74)-tilePoint;
      float energy=7.*max(lightVector.y,0.)/pow(1.+dot(lightVector,lightVector),1.5);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.73,.41)*energy*mix(.45,1.35,baxterNight);
      #include <opaque_fragment>`);
  };
  mount(new T.BoxGeometry(half*2,.18,4.05),stone,at(along,floor-.09,-2.26),
    {id:'caltech-east/west/lobby/floor',glass:false,lightSource:false},'lobby tile');
}
