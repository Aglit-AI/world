// Parsons-Gates, east elevation. Caltech 2060-WEB13, OGC PG_Reg and
// President's Office contact photograph. The stairs are public-facing,
// the iron gate remains closed. No inferred administrative circulation.
import {panelMount} from './caltechPanel.js';
import {surface} from '../../../buildings/architecture/masonry.js';
import {box as solid} from '../../../mechanics/climb/solids.js';
import {LANTERN} from '../../../characters/look/palette.js';
const stone='#c7b696',cream='#e2d7bb',dark='#3e3834',shade='#a99474';
// Nine estimated risers give eight intermediate treads. Both end
// surfaces (landing and terrain) are outside that tread count.
export const eastSteps={landing:2.83,run:3.12,depth:3.05,n:9,datum:1.46};
const {landing,run,depth,n,datum}=eastSteps;
const pitch=run/(n-1);
export const riserAt=j=>landing+j*pitch;
export const parsonsEast=[3945.5,1411.5];
export function parsons(h,data){
  const ring=h.rim[0],i=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    return v-z>38&&v-z<40.5&&Math.abs(u-x)<1;
  });
  if(i<0)return;
  const cell=Array.from(data.cells.values()).find(c=>c.houses.includes(h));
  if(!cell?.sites)return;
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const cx=(x+u)/2,cz=(z+v)/2;
  const art=h.campusArt;
  art.door=h.anchor={x:cx,z:cz};
  art.drawElevation=(b,kit)=>kit.i===i&&front(b,kit,dx,dz);
  // The mounted-study hook supplies walking height on exterior treads.
  // Never offer an indoor floor or marker outside a locked gate.
  art.mapAt=()=>undefined;
  cell.sites.push({kind:'monument',id:'caltech-parsons-stairs',x:cx,z:cz,
    draw(site,ground,kit,store,offset){
      const {p,band,yaw}=surface(cx,cz,dx,dz,kit);
      const y=ground(cx,cz)+datum;
      const grade=(a,c)=>ground(cx+a*dx+c*dz,cz+a*dz-c*dx);
      const rises=[-1,1].map(side=>y-grade(side*(landing+run),depth/2));
      const level=(side,j)=>y-rises[side<0?0:1]*j/n;
      const railLevel=(side,j)=>level(side,j*n/(n-1));
      const tread=a=>Math.min(n-1,Math.max(0,Math.ceil((Math.abs(a)-landing)/pitch)));
      art.walkAt=(X,Z)=>{
        const a=(X-cx)*dx+(Z-cz)*dz,c=(X-cx)*dz-(Z-cz)*dx;
        if(c<0||c>depth||Math.abs(a)>=landing+run)return;
        return level(a,tread(a));
      };
      function block(a,c,w,d,lo,hi,color,kind){
        band(a,(lo+hi)/2,c,w,hi-lo,d,color);
        if(!store||!kind)return;
        const [X,,Z]=p(a,0,c);
        store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw,offset.y+lo,offset.y+hi,kind));
      }
      block(0,depth/2,2*landing,depth,y-2,y,stone,'smooth');
      block(0,depth/2,2*landing+.02,depth+.02,y-.12,y,cream);
      for(const side of [-1,1])for(let j=0;j<n-1;j++){
        const a=side*riserAt(j+.5),top=level(side,j+1);
        block(a,depth/2,pitch+.003,depth,y-2.4,top,j%2?stone:'#cdbda0','smooth');
        band(a+side*(pitch/2-.024),top-.033,depth/2,.055,.063,depth,cream);
      }
      const rail=depth-.14;
      function baluster(a,h){
        for(const [dy,w,t] of [[.12,.24,.24],[.32,.16,.16],[.49,.115,.18],[.69,.155,.23],[.84,.22,.12]])
          band(a,h+dy,rail,w,t,w,stone);
      }
      for(let j=-4;j<=4;j++)baluster(j*.55,y);
      block(0,rail,2*landing,.31,y+.88,y+1.04,cream);
      // Collision follows each flight separately and closes the gap
      // under the front parapet. Ascend from the two open ends.
      function guard(a,w,h){
        if(!store)return;
        const [X,,Z]=p(a,0,rail);
        store.add(solid(offset.x+X,offset.z+Z,w/2,.155,yaw,offset.y+y-2.4,offset.y+h+1.04,'wall',{noGrip:true}));
      }
      guard(0,2*landing,y);
      for(const side of [-1,1]){
        for(let j=0;j<n;j++){
          const a=side*riserAt(j),h=railLevel(side,j);
          if(j===0||j===n-1)block(a,rail,.38,.38,h-.15,h+1.08,stone,'wall');
          else {
            // Seat the foot on the lower tread where it straddles a riser.
            const foot=level(side,j+1);
            band(a,(h+foot)/2,rail,.24,h-foot,.24,stone);
            baluster(a,h);
          }
          if(j%4===0){
            const foot=level(side,j+1);
            band(a,(foot+h+.95)/2,.24,.04,h+.95-foot,.04,dark);
          }
          if(j===n-1)continue;
          const next=side*riserAt(j+1),end=railLevel(side,j+1);
          guard((a+next)/2,pitch,h);
          if(store){
            const [X,,Z]=p((a+next)/2,0,.24);
            store.add(solid(offset.x+X,offset.z+Z,pitch/2,.025,yaw,
              offset.y+end-.03,offset.y+h+.98,'wall',{noGrip:true}));
          }
          // Sloping front cap and the inner metal handrail.
          for(const [c,w,t,color] of [[rail,.33,.145,cream],[.24,.048,.05,dark]]){
            const section=[[-1,-1],[1,-1],[1,1],[-1,1]];
            for(let k=0;k<4;k++){
              const [s,r]=section[k],[q,m]=section[(k+1)%4];
              const point=(x,Y,U,V)=>p(x,Y+.95+U*t/2,c+V*w/2);
              kit.quad(point(a,h,s,r),point(a,h,q,m),point(next,end,q,m),point(next,end,s,r),color);
            }
          }
        }
      }
    }});
}

function front(b,kit,dx,dz){
  const {T,parent,base,top,l,night}=kit;
  const {x,z}=b.anchor,{band,p,yaw}=surface(x,z,dx,dz,kit);
  const floor=base+datum,wall=new T.Shape(),mid=l/2;
  wall.moveTo(-mid,-2);wall.lineTo(mid,-2);wall.lineTo(mid,top-base);wall.lineTo(-mid,top-base);wall.closePath();
  const openings=[];
  function cut(a,lo,w,h,rise,id){
    function profile(shape,c,y){
      shape.moveTo(c-w/2,y);shape.lineTo(c+w/2,y);shape.lineTo(c+w/2,y+h);
      if(id==='gate')shape.absarc(c,y+h,w/2,0,Math.PI,false);
      else if(rise)shape.quadraticCurveTo(c,y+h+rise*2,c-w/2,y+h);
      else shape.lineTo(c-w/2,y+h);
      shape.closePath();return shape;
    }
    wall.holes.push(profile(new T.Path(),a,lo-base));
    openings.push({a,lo,w,h,rise,id,profile});
    for(const side of [-1,1])band(a+side*(w/2+.085),lo+h/2,.035,.17,h+.12,.38,stone);
    band(a,lo-.075,.09,w+.5,.15,.48,stone);
    if(!rise)band(a,lo+h+.09,.04,w+.34,.18,.35,cream);
    else {
      const at=(j,d,r)=>{
        const theta=Math.PI*j/24,q=Math.cos(theta);
        const lift=id==='gate'?(rise+r)*Math.sin(theta):r+rise*(1-q*q);
        return p(a+(w/2+r)*q,lo+h+lift,d);
      };
      for(let k=0;k<24;k++){
        kit.quad(at(k,.24,0),at(k,.24,.17),at(k+1,.24,.17),at(k+1,.24,0),k%4?stone:shade);
        kit.quad(at(k,-.12,0),at(k,.24,0),at(k+1,.24,0),at(k+1,-.12,0),shade);
        kit.quad(at(k,.24,.17),at(k,-.12,.17),at(k+1,-.12,.17),at(k+1,.24,.17),cream);
      }
    }
  }
  cut(0,floor,1.92,2.84,.96,'gate');
  cut(0,floor+6.19,.94,1.63,0,'center');
  const bayPitch=l/9.8;
  for(let i=-4;i<=4;i++)if(i){
    const a=i*bayPitch;
    cut(a,floor+.84,1.72,3.22,.19,'lower/'+i);
    cut(a,floor+5.42,1.68,3.24,0,'upper/'+i);
    band(a,floor+5.34,.26,2.24,.17,.75,shade);
    for(let j=-6;j<=6;j++)band(a+j*.164,floor+5.86,.55,.037,.99,.04,dark);
    for(const h of [5.46,6.32])band(a,floor+h,.55,2.13,.058,.062,dark);
    for(const side of [-1,1]){
      band(a+side*1.045,floor+5.86,.31,.044,.99,.5,dark);
      band(a+side*.87,floor+5.11,.14,.23,.33,.42,stone);
    }
  }
  for(const [h,t,d] of [[top-.28,.29,.53],[top-1.25,.16,.4],[floor-.08,.23,.45]])
    band(0,h,0,l,t,d,cream);
  band(0,top-1.48,.09,l,.21,.54,stone);
  for(let j=-4;j<=4;j++)band(j*bayPitch,top-1.78,.16,.42,.5,.46,shade);
  // Paired carved stone uprights and layered capitals, with a smaller
  // second tier around the illuminated central upper window.
  for(const side of [-1,1]){
    for(const [a,h,w,span] of [[1.45,0,.35,5.41],[.84,5.65,.19,2.52]]){
      band(a*side,floor+h+span/2,.23,w,span,.47,stone);
      for(const [dy,f] of [[.15,1.55],[.35,1.28],[span-.48,1.31],[span-.25,1.55],[span-.08,1.79]])
        band(a*side,floor+h+dy,.24,w*f,.16,.56,cream);
    }
  }
  band(0,floor+5.57,.16,3.87,.2,.73,stone);
  band(0,floor+8.33,.14,2.34,.16,.47,cream);
  const plaster=new T.MeshLambertMaterial({color:'#ebdfc5'});
  // Fine stipple over broader variations in the plaster. Keep the grain
  // fixed in local metres and attenuate it as the wall recedes.
  plaster.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 pgWall;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n pgWall=position.xy;');
    shader.fragmentShader='varying vec2 pgWall;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec2 cellPg=fract(floor(pgWall*57.)*vec2(.1031,.11369));
      float grainPg=fract((cellPg.x+cellPg.y)*(cellPg.x*31.2+cellPg.y*71.));
      float fadePg=1.-smoothstep(.007,.045,length(fwidth(pgWall)));
      diffuseColor.rgb*=.983+.017*cos(pgWall.x*2.7+sin(pgWall.y*4.2))+.095*(grainPg-.5)*fadePg;`);
  };
  const shell=new T.ExtrudeGeometry(wall,{depth:.34,bevelEnabled:false,curveSegments:12});
  const outer=new T.Mesh(shell,plaster);
  outer.position.set(...p(0,base,-.34));outer.rotation.y=yaw;
  outer.name='Parsons-Gates · east stucco';
  outer.userData.components=[{id:'caltech-parsons/east/stucco',glass:false,lightSource:false}];
  shell.addEventListener('dispose',()=>plaster.dispose());parent.add(outer);
  // Identical openings share geometry. The glazing sits behind the
  // ironwork. No wall, blue rectangle or luminous panel spans the glass.
  const groups=new Map();
  for(const o of openings){
    const {a,lo,w,h,rise,id}=o,key=id.split('/')[0];
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(o);
    const gate=key==='gate',paint=gate?dark:'#d5c6a8';
    for(const d of gate?[-.8,-.6,-.4,-.2,0,.2,.4,.6,.8]:[-.25,0,.25]){
      const u=d*w/2*(gate?1:2);
      band(a+u,lo+h/2,-.095,gate?.044:.05,h,.077,paint);
    }
    for(const c of gate?[.47,.96]:[.32,.66,.99])
      band(a,lo+h*c,-.095,w,.052,.08,paint);
    if(rise)band(a,lo+h+rise*.45,-.095,.06,rise*.95,.092,paint);
  }
  for(const [name,records] of groups){
    const geo=new T.ShapeGeometry(records[0].profile(new T.Shape(),0,0),12);
    const mat=new T.MeshBasicMaterial({color:'#888c7e',transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false});
    mat.forceSinglePass=true;
    const mesh=new T.InstancedMesh(geo,mat,records.length),pose=new T.Object3D();
    mesh.name='Parsons-Gates · '+name+' glazing';
    mesh.userData.components=records.map(({a,lo,id},i)=>{
      pose.position.set(...p(a,lo,-.22));pose.rotation.y=yaw;pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      return {id:'caltech-parsons/east/'+id,glass:true,lightSource:false};
    });
    mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});parent.add(mesh);
  }
  // Floor plates and returns give depth to the view. Neither is a
  // visitor route. Upper light in OGC's evening photograph is indirect.
  for(const h of [0,5.24,9.55])band(0,floor+h-.09,-3.28,l,.18,6.55,0xd1b997);
  for(const a of [-2.08,2.08])band(a,floor+2.58,-3.24,.19,5.14,6.48,cream);
  band(0,floor+2.58,-6.46,4.2,5.15,.14,stone);
  innerPanel(kit,p,yaw,floor);
  return true;
}

function innerPanel({T,parent,night},p,yaw,floor){
  // The overhead panel behind the gate is visible in Caltech WEB13.
  const mat=new T.MeshLambertMaterial({color:'#f0dbb0',emissive:LANTERN});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.pgNight=night;
    shader.fragmentShader='uniform float pgNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(.35,1.45,pgNight);');
  };
  const floorMat=new T.MeshLambertMaterial({color:'#cfbc9d'});
  floorMat.onBeforeCompile=shader=>{
    shader.uniforms.pgNight=night;
    shader.vertexShader='varying vec3 foyer;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n foyer=position;');
    shader.fragmentShader='varying vec3 foyer; uniform float pgNight;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`vec3 rayPg=vec3(0.,3.425,0.)-foyer;
      float falloff=15.*max(rayPg.y,0.)/pow(1.+dot(rayPg,rayPg),1.5);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.69,.36)*falloff*mix(.35,1.45,pgNight);
      #include <opaque_fragment>`);
  };
  for(const [id,w,h,d,material] of [['lamp',.85,3.44,.42,mat],['foyer',3.96,.015,6.04,floorMat]]){
    const lit=id==='lamp',geo=new T.BoxGeometry(w,lit?.065:.026,d),mesh=new T.Mesh(geo,material);
    mesh.position.set(...p(0,floor+h,-3.22));mesh.rotation.y=yaw;
    if(lit)panelMount({T,parent,point:mesh.position.toArray(),yaw,id:'caltech-parsons/east',
      width:w,depth:d,thickness:.065,ceiling:floor+5.06});
    mesh.name='Parsons-Gates · '+id;
    mesh.userData.components=[{id:'caltech-parsons/east/'+id,glass:lit?null:false,lightSource:lit,
      ...(lit?{scope:'1',kind:'ceiling panel',position:[0,h,-3.22],groupId:'caltech-parsons/east',control:'room',color:LANTERN}:{})}];
    geo.addEventListener('dispose',()=>material.dispose());parent.add(mesh);
  }
}
