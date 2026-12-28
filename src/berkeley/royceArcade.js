// UCLA Royce Hall, south portico. Depth, sill heights and stone courses are
// visual estimates. The building's existing edge determines every bay.
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/ROYCEHALL.pdf
// https://img.apmcdn.org/794685ab6e61f45985decba0d8aa63cbf53c3bb3/square/dfc25f-2023-06-ucla-1400.jpg
import {surface} from './campusMasonry.js';
import {miniature} from './miniatures.js';

const depth=4.2,stone='#ebcca1',edge='#c49669',walnut='#66402d',brick='#af614c',dark='#432d2a';
const revision='royce-portico-2';

// From Powell, the full name is carved over the middle arch. The shorter
// name is on a pale course beside the east tower's paired openings.
// https://commons.wikimedia.org/wiki/File:Royce_Hall_straight.JPG (2010)
// https://commons.wikimedia.org/wiki/File:Royce_Hall_-_Front_View.jpg (2020)
// Both inscriptions use the block's sign atlas. Dimensions are estimates.
function inscription(signs,p,along,y,out,width,height,nx,nz,upper){
  const [a,,c]=p(along,y,out);
  const name=upper?'JOSIAH ROYCE HALL':'ROYCE HALL';
  signs.push({name,engraved:true,theme:{tint:stone},plaque:y,letterHeight:height,
    projection:.009,front:{a,c,nx,nz,l:width},paint(ctx){
      ctx.font=upper?'40px Georgia, serif':'bold 42px Arial, sans-serif';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      // The upper edges catch light inside the cuts. Darker individual
      // letters sit proud of the masonry at the pedestrian approach.
      ctx.fillStyle=upper?'#fff2cf':'#ad855e';
      ctx.fillText(name,258,35,488);
      ctx.fillStyle=upper?'#866344':'#382b25';
      ctx.fillText(name,256,32,488);
    }});
}

// The Powell view above shows a full-width flight without raised side
// blocks. Keep the surveyed edge and the existing stair/landing datum.
// Course depths and the lighter stone leading edge are estimates.
export function royceStairs(b,{box,ground}){
  const {w,dx,dz,run}=b.steps,yaw=-Math.atan2(dz,dx);
  const x0=b.x+dz*run/2,z0=b.z-dx*run/2;
  const foot=Math.min(ground(x0,z0),b.eave-.15);
  const rise=b.eave-foot,count=Math.ceil(rise/.18),going=run/count;
  const bottom=Math.min(foot,ground(x0-w*dx/2,z0-w*dz/2),
    ground(x0+w*dx/2,z0+w*dz/2))-.3;
  for(let i=0;i<count;i++){
    const t=(i+.5)*going,top=foot+rise*(i+1)/count;
    const x=x0-dz*t,z=z0+dx*t;
    // Seat the stone on its riser. Neither box extends onto the next
    // tread or the arcade deck, even on the last course.
    const bed=top-.075;
    box(x,(bottom+bed)/2,z,w,bed-bottom,going,yaw,'#bf9267');
    box(x,(bed+top)/2,z,w,top-bed,going,yaw,i%2?'#efd6af':'#e9cfa6');
  }
  // Blend only across a riser. The middle half of each tread supports
  // feet at the drawn height. Meet the court and the deck exactly.
  return (x,z)=>{
    const q=((z-z0)*dx-(x-x0)*dz)/going;
    if(q<=0)return foot;
    if(q>=count-.25)return b.eave;
    const i=Math.round(q);
    const blend=Math.max(0,Math.min(1,i===0?q*4:(q-i)*2+.5));
    return foot+rise*(i+blend)/count;
  };
}

export function arcade(h,at,piece){
  const art=h.campusArt,{opening,edge:i}=art,w=opening/2;
  const bay=opening/3;
  // Move the solid boundary back to the wood doors. The upper loggia
  // and return piers occupy separate solids, leaving three walkable bays.
  h.rim[0].splice(i+1,0,at(-w,0),at(-w,-depth),at(w,-depth),at(w,0));
  art.edge=i+2;
  art.fixtures=true;
  art.approach=27;
  const blank={wall(){}};
  piece(0,-depth/2,opening,depth,{height:1.22,levels:1,part:'base',tile:stone,campusArt:blank});
  piece(0,-depth/2,opening,depth,{height:9.3,lift:9,levels:1,part:'band',tile:stone,campusArt:blank});
  // The 1.15 m courses in royceFront already cover both passage sides
  // of each pier. Keep the solid post and its end faces, but skip the
  // coplanar stone panels on the two depth edges of the piece ring.
  const pierArt={...blank,drawElevation:(_b,{i})=>i===1||i===3};
  for(const j of [-.5,.5])piece(j*bay,-.45,1.15,.9,{height:7.25,levels:1,part:'post',colour:stone,campusArt:pierArt});
}

// The lower arcade is open all the way to the recessed doors. A curved
// intrados and two spandrel faces leave empty space under the arch.
export function royceFront(b,kit){
  const {x,z,u,v,l,i,base,fixtureKit,quad,signs}=kit;
  const {p,band,arch,glazedArch}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const delta=i-b.campusArt.edge;
  if(Math.abs(delta)===1)return;
  if(Math.abs(delta)===2){
    towerBase(l,base,delta,{p,band,arch},quad);
    const nx=(v-z)/l,nz=(x-u)/l;
    if(delta*nz<0){
      // Fit the stone between the tower return and the first arch trim.
      // The street-facing OSM edge runs east to west on this elevation.
      const span=l/2-.88-.81-.14-.11;
      if(span>1.12){
        const a=nz>0?l-span/2:span/2;
        band(a,base+3.48,.046,span,.39,.112,stone);
        inscription(signs,p,a,base+3.48,.102,span-.06,.34,nx,nz,false);
      }
    }
    return;
  }
  const c=l/2,bay=l/3,r=bay/2-.575;
  const floor=base+1.22;
  const lamps=miniature(),emitters=[];
  for(const j of [-1,0,1]){
    const a=c+j*bay;
    const [dx,,dz]=p(a,floor,.18);
    b.doors.push({x:dx,z:dz,normal:Math.atan2(v-z,x-u),length:2.2,primary:j===0});
    for(const upper of [false,true]){
      const foot=upper?base+9.3:floor, spring=base+(upper?(j?13.72:15.6):7.2);
      const high=upper?base+18.4:base+9.9;
      const arc=(n,d,R=r)=>p(a+Math.cos(n*Math.PI/20)*R,spring+Math.sin(n*Math.PI/20)*R,d);
      const raise=([x,,z])=>[x,high,z];
      for(let n=0;n<20;n++){
        const A=arc(n,depth),B=arc(n+1,depth),C=arc(n+1,depth-.91),D=arc(n,depth-.91);
        quad(A,B,C,D,'#94664c');
        // The lower crown projects into the balustrade.
        const lift=upper?raise:([x,,z])=>[x,base+9.9,z];
        quad(A,B,lift(B),lift(A),upper?brick:stone);
        quad(C,D,lift(D),lift(C),edge);
        for(const [lo,hi,tint] of [[0,.1,edge],[.1,.34,n%4?stone:edge],[.34,.4,'#fff0ca']])
          quad(arc(n,depth+.07,r+lo),arc(n+1,depth+.07,r+lo),arc(n+1,depth+.07,r+hi),arc(n,depth+.07,r+hi),tint);
      }
      for(const s of [-1,1]){
        const pos=a+s*(r+.2875);
        if(upper){
          band(pos,(foot+high)/2,depth-.45,.575,high-foot,.9,brick);
          band(pos,(foot+spring)/2,depth+.04,.38,spring-foot,.28,stone);
          for(const y of [foot+.12,spring-.24,spring-.06])band(pos,y,depth+.09,.63,.15,.43,edge);
          continue;
        }
        // South elevation, 2023 (high confidence: two shared pale piers).
        // https://img.apmcdn.org/794685ab6e61f45985decba0d8aa63cbf53c3bb3/square/dfc25f-2023-06-ucla-1400.jpg
        // OpenFreeMap 2026, tile 14/2801/6540: prior 32.6 m facade estimate.
        // Course heights and projections estimated. Keep the 1.15 m post
        // footprint, sharing one base and impost between adjacent arches.
        const shared=j+s*.5;
        const inner=Math.abs(shared)<1;
        if(inner&&j!==0)continue;
        const axis=inner?c+shared*bay:pos,width=inner?1.15:.575;
        const course=(lo,hi,projection,tint)=>{
          // Rear face meets the intrados. Every course bears on the one below.
          band(axis,(lo+hi)/2,depth+(projection-.91)/2,width,hi-lo,.91+projection,tint);
        };
        course(foot,foot+.32,.21,edge);
        course(foot+.32,foot+.48,.15,stone);
        course(foot+.48,spring-.48,.045,stone);
        course(spring-.48,spring-.36,.12,edge);
        course(spring-.36,spring-.13,.19,stone);
        course(spring-.13,spring,.24,edge);
        course(spring,high,.02,stone);
      }
    }
    // Omit the fixed pane behind the existing closed exterior leaves.
    arch(a,floor,base+4.11,1.12,.18,.18,walnut,true,true);
    for(const side of [-1,1]){
      const k=a+side*.53;
      band(k,floor+1.43,.24,1.01,2.86,.09,walnut);
      for(let n=0;n<3;n++)band(k,floor+.5+n*.91,.3,.78,.71,.07,dark);
      band(a+side*.13,floor+1.15,.38,.055,.43,.09,'#d5ad64');
    }
    // Stone hoods above the three timber entrances, measured by proportion
    // from Royce_Hall_straight.JPG. Follow the outer archivolt to its apex.
    for(const side of [-1,1]){
      const roof=(t,d,h=0)=>p(a+side*1.42*t,base+5.94-.57*t+h,d);
      const curve=n=>p(a+side*1.42*Math.sin(n*Math.PI/18),base+4.11+1.42*Math.cos(n*Math.PI/18),.26);
      for(let n=0;n<9;n++){
        const top=i=>roof(Math.sin(i*Math.PI/18),.26);
        quad(curve(n),curve(n+1),top(n+1),top(n),stone);
      }
      quad(roof(0,.26),roof(1,.26),roof(1,.26,.095),roof(0,.26,.095),edge);
      quad(roof(0,.26,.095),roof(1,.26,.095),roof(1,0,.095),roof(0,0,.095),stone);
      quad(curve(9),roof(1,.26,.095),roof(1,0,.095),p(a+side*1.42,base+4.11,0),edge);
    }
    // One recessed sheet per window. The wall cut and curved reveal belong
    // to the same arch, including the higher middle light of each triplet.
    const bronze='#54463c';
    for(const n of [-1,0,1])
      glazedArch(a+n*.83,base+6.1,base+(n?7.46:7.64),.34,.085,.13,dark,false,brick);
    const bottom=base+10.2,spring=base+(j?13.16:13.78),radius=1.23;
    glazedArch(a,bottom,spring,radius,.12,.11,'#413c39',true,brick);
    for(const n of [-1,0,1]){
      const offset=n*.6,top=spring+Math.sqrt(radius*radius-offset*offset);
      band(a+offset,(top+bottom)/2,.006,.062,top-bottom,.10,bronze,'windowFrame');
    }
    for(const y of [bottom+1.45,spring-.15])
      band(a,y,.024,2*radius,.064,.116,bronze,'windowFrame');
    const lamp=p(a,base+5.94,depth/2);
    band(a,base+7.6,depth/2,.05,2.96,.05,dark);
    lamps.box('#ffebbf',...lamp,.43,.62,.43);
    for(const y of [5.61,6.27])band(a,base+y,depth/2,.58,.09,.58,dark);
    for(const side of [-1,1])band(a+side*.21,base+5.94,depth/2,.05,.62,.49,dark);
    emitters.push({id:'ucla-royce-south/porch/'+j,revision,glass:null,lightSource:true,estimated:true,
      light:{kind:'lantern',position:lamp,floor:'outdoor',color:'#ffebbf',control:'dusk',group:'royce-porch'}});
  }
  if(fixtureKit){
    const {parent,night}=fixtureKit;
    const mesh=lamps.mesh(parent);mesh.userData.components=emitters;
    mesh.userData.lightSource=true;
    mesh.material.customProgramCacheKey=()=>revision;
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.royceNight=night;
      shader.fragmentShader='uniform float royceNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.6,.82,.3)*royceNight;');
    };
  }
  for(const [y,h] of [[9.99,.95],[10.56,.16],[10.78,.14]])band(c,base+y,depth-.38,l,h,.94,stone);
  for(let i=0;i<36;i++)band((i+.5)*l/36,base+10.35,depth+.08,.18,.18,.16,edge);
  // The central string course extends .09 m beyond the arch face.
  inscription(signs,p,c,base+9.98,depth+.09,Math.min(5,bay-.86),.45,(v-z)/l,(x-u)/l,true);
}

function towerBase(l,base,delta,{band,arch}){
  const c=l/2;
  for(const y of [1,6.2,8.4,9.1,10.1,16.5,18.1])band(c,base+y,.08,l,.16,.23,stone);
  for(const j of [-1,1])arch(c+j*.88,base+1.22,base+4.5,.81,.14,.14,dark);
  for(const y of [5.7,9.55,17.65])for(let k=0;k<17;k++)band((k+.5)*l/17,base+y,.14,.18,.23,.15,edge);
  for(const y of [11.2,14.2])arch(c-1.48,base+y,base+y+1.59,.28,.13,.19,dark);
  for(let j=0;j<=(delta>0?3:2);j++){
    const a=.58+(l-1.16)*j/(delta>0?3:2);
    band(a,base+13.9,.11,.24,8.4,.22,stone);
  }
}
