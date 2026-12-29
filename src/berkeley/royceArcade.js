// UCLA Royce Hall, south portico. Depth, sill heights and stone courses are
// visual estimates. The building's existing edge determines every bay.
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/ROYCEHALL.pdf
// https://img.apmcdn.org/794685ab6e61f45985decba0d8aa63cbf53c3bb3/square/dfc25f-2023-06-ucla-1400.jpg
import {G} from '../core.js';
import {addBench} from '../benches.js';
import {bindVisitSlab} from './terrain.js';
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
  // The surveyed segment runs exactly west. Keep the original closed
  // elevation if a replacement footprint no longer has these axes.
  if(art.dx<0&&Math.abs(art.dz)<1e-8)
    Object.assign(art,foyer(h,...at(0,-depth)));
  const blank={wall(){}};
  piece(0,-depth/2,opening,depth,{height:1.22,levels:1,part:'base',tile:stone,campusArt:{...blank,blockedAt:()=>false}});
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
    const [dx,,dz]=p(a,floor,b.campusArt.interior?-.1:.18);
    // Facade traversal runs east to west, opposite the plan's x axis.
    const entry=b.campusArt.interior?b.campusArt.entryId:undefined;
    const portalId=entry&&j?entry+'-'+(1-j):entry;
    b.doors.push({id:portalId,x:dx,z:dz,normal:Math.atan2(v-z,x-u),
      length:entry?2.04:2.2,primary:j===0,y:floor});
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
    if(!b.campusArt.interior)for(const side of [-1,1]){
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

// https://roycehall.org/assets/Uploads/rent/Royce-Hall-Section-Drawing.pdf
// https://losangelestheatres.blogspot.com/2017/03/royce-hall.html
// Royce plan reproduced there, UCLA reverse view and Hume 2017 lobby.
// Estimated depths, portable seating and swings. Local +z faces Powell.
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }
  return yes
}

function foyer(h,X,Z){
  const {edge:front,opening,entryId:id}=h.campusArt
  const bay=opening/3,w=opening/2,H=7.25,sides=[-1,1],axes=[-bay,0,bay]
  const door={id,primary:true,x:X,z:Z-.1,normal:0,length:2.04}
  // UCLA first floor plan, north left, Lobby Bay West beside the
  // checkerboard and two borrowed lights on the foyer partition.
  // Stop inside the west tower. The West Cloister is a separate route.
  const extension=9*opening/26,west=-w-extension,center=west+extension/2
  const rooms=[
    {id:'checker',name:'Checkerboard Lobby',x:-w,z:-5.6,w:opening,d:5.6},
    {id:'west',name:'Lobby Bay West',x:west,z:-5.6,w:extension,d:5.6},
    {id:'foyer',name:'Foyer',x:west,z:-12.6,w:w-west,d:7}
  ].map(q=>({...q,estimated:true,kind:'hall'}))
  const locate=(x,z)=>rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const parts=[],hits=[],leaves=[],fixed=[],openRows=[],obstacles=[],footprints=[],doors=[]
  const plaster='#f0d3a2',iron='#332921',gold='#ba8843',cream='#f6e5c2'
  function add(x,z,w,d,y,h,col,kind,trim=false){
    if(col)parts.push({x,z,w,d,y,h,col})
    if(!kind)return
    hits.push({x,z,w,d,y,h,trim})
    if(kind==='slab'||y>1.85)return
    const row=[x,y,z,w,h,d]
    fixed.push(row);obstacles.push(row)
    footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }

  // Separate contact and finish. The stone squares themselves are the
  // slab top. No underlying face in the checkerboard plane.
  add(0,-2.8,opening,5.6,-.21,.21,null,'slab')
  add(0,-9.1,opening,7,-.21,.21,'#b08c6c','slab')
  add(0,-6.4,opening,12.4,H,.19,walnut,'slab')
  // Continue the two floor finishes to their shared partition.
  add(center,-2.8,extension,5.6,-.21,.21,null,'slab')
  add(center,-9.1,extension,7,-.21,.21,'#b08c6c','slab')
  add(center,-6.4,extension,12.4,H,.19,walnut,'slab')
  add(center,-.1,extension,.2,0,H+.19,plaster,'partition')
  add(center,-12.5,extension,.2,0,H,plaster,'partition')
  add(west+.1,-6.3,.2,12.2,0,H,plaster,'partition')
  add(west+.23,-6.3,.06,12.2,0,.36,walnut,'partition')
  // Open westward between the thick returns, with no fictitious door.
  for(const z of [-.55,-5.15])add(-w+.1,z,.2,.7,0,H,plaster,'partition')
  add(-w+.1,-2.85,.2,3.9,4.6,H-.377-4.6,plaster,'partition')
  for(const [a,b] of [[-4.8,-4.22],[-3.94,-2.97],[-2.69,-1.72],[-1.44,-.9]])
    add(-w+.1,(a+b)/2,.2,b-a,H-.377,.377,plaster)
  // End the southern passage at the pier base, not its centre.
  const pierZ=-9,pierDepth=1.8
  const pass=(a,b)=>doors.push([-w,(a+b)/2,0,b-a])
  pass(-4.8,-.9)
  pass(pierZ+pierDepth/2,-5.7)
  pass(-12.4,pierZ-pierDepth/2)
  const lights=[center-1.33,center+1.33]
  let start=west+.2
  for(const x of lights){
    const left=x-.54
    add((start+left)/2,-5.6,left-start,.2,0,H,plaster,'partition')
    add(x,-5.6,1.08,.2,0,1.04,walnut,'partition')
    add(x,-5.6,1.08,.2,3.3,H-3.3,plaster,'partition')
    add(x,-5.6,1.08,.026,1.04,2.26,null,'partition',true)
    for(const k of sides)add(x+k*.51,-5.6,.06,.18,1.04,2.26,walnut)
    add(x,-5.6,.045,.13,1.04,2.26,walnut)
    for(const y of [1.04,2.65,3.24])add(x,-5.6,.96,.15,y,.06,dark)
    start=x+.54
  }
  add((start-w)/2,-5.6,-w-start,.2,0,H,plaster,'partition')
  // Foyer pier line. Two distinct passages around the eastern pier.
  for(const x of [-w,-w-extension/2]){
    add(x,pierZ,.88,pierDepth,0,.32,edge,'partition')
    add(x,-9,.72,1.64,.32,H-1.29,stone,'partition')
    add(x,-9,.88,1.8,H-.97,.28,edge,'partition')
    add(x,-9,1,1.92,H-.69,.313,walnut,'partition')
  }
  for(const [z,d] of [[-2.85,5.3],[-9.05,6.7]]){
    const k=1
    add(k*(w-.1),z,.2,d,0,H,plaster,'partition')
    add(k*(w-.225),z,.05,d,0,.36,walnut,'partition')
  }
  add(0,-12.5,opening,.2,0,H,plaster,'partition')
  function pose(p,t){
    return [p.axis+p.side*( .975-p.size/2*Math.cos(t)),p.z+p.size/2*Math.sin(t),p.side*t]
  }
  for(const outer of [true,false]){
    const z=outer?-.1:-5.6,pivot=z
    let end=-w
    for(const axis of axes){
      const left=axis-1.1
      add((end+left)/2,z,left-end,.2,0,2.89,outer?brick:plaster,'partition')
      end=axis+1.1
      doors.push([axis,pivot,2.04,0])
      for(const side of sides){
        add(axis+side*1.06,z,.08,.2,0,2.89,walnut,'partition',true)
        if(outer){
          add(axis+side*1.06,.09,.08,.18,0,2.89,walnut,'partition',true)
          add(axis+side*1.25,.175,.3,.35,0,2.89,null,'partition',true)
        }
        const p={axis,side,z:pivot,size:.97,t:0,rows:[]}
        const [x,v]=pose(p,Math.PI/2)
        openRows.push([x,0,v,.08,2.88,p.size])
        for(let i=0;i<5;i++){
          const row=[axis+side*.49,0,pivot,p.size/5,2.88,.08]
          obstacles.push(row);p.rows.push(row)
        }
        leaves.push(p)
      }
      add(axis,z,2.04,.2,2.89,.13,walnut,'partition')
      for(const k of sides)add(axis+k*1.06,z,.08,.2,2.89,.13,walnut,'partition')
    }
    add((end+w)/2,z,w-end,.2,0,2.89,outer?brick:plaster,'partition')
    for(const axis of axes){
      for(const k of sides)add(axis+k*(1.1+bay/2)/2,z,bay/2-1.1,.2,2.89,.13,outer?brick:plaster,'partition')
      if(!outer){
        add(axis,z,bay,.2,3.02,H-3.02,plaster,'partition')
        add(axis,z-.16,2.59,.12,3.02,.18,walnut)
        for(const side of sides){
          add(axis+side*1.115,z+.14,.19,.08,0,2.89,stone,'partition',true)
          add(axis+side*1.145,z+.21,.25,.06,0,.21,edge,'partition',true)
        }
        add(axis,z+.13,2.04,.06,2.89,.12,stone,'partition')
      }
    }
  }
  // Hume 2017 looking back from the checkerboard: plaster returns
  // frame all three pairs. Their inner edges match the existing rebate.
  for(const x of axes){
    for(const k of sides){
      add(x+k*1.115,-.24,.19,.08,0,2.89,stone,'partition',true)
      add(x+k*1.145,-.31,.25,.06,0,.21,edge,'partition',true)
    }
    add(x,-.23,2.04,.06,2.89,.12,stone,'partition')
  }
  // Keep the existing masonry helper's arched glass, recess and trim.
  // Leave each of the nine lights open through the full wall thickness.
  add(0,-.1,opening,.2,3.02,1.86,brick,'partition')
  let lastX=-w
  for(const axis of axes)for(const j of [-1,0,1]){
    const x=axis+j*.83,left=x-.34,hh=j?1.7:1.88
    add((lastX+left)/2,-.1,left-lastX,.2,4.88,1.88,brick,'partition')
    add(x,-.05,.68,.015,4.88,hh,null,'glass')
    if(j)add(x,-.1,.68,.2,6.58,.18,brick,'partition')
    lastX=x+.34
    for(const k of sides)add(x+k*.116,-.073,.022,.026,4.88,hh-.24,iron)
    for(let i=1;i<5;i++)add(x,-.088,.68,.022,4.88+i*.29,.02,iron)
  }
  add((lastX+w)/2,-.1,w-lastX,.2,4.88,1.88,brick,'partition')
  add(0,-.1,opening,.2,6.76,H-6.76,brick,'partition')
  for(const z of [-.33,-1.58,-2.83,-4.08,-5.33,-6,-7.5,-9,-10.5,-12]){
    add(center+.2,z,extension,.28,H-.35,.35,dark)
    add(center+.2,z,extension,.18,H-.377,.027,gold)
    add(0,z,opening-.4,.28,H-.35,.35,dark)
    add(0,z,opening-.4,.18,H-.377,.027,gold)
    for(const k of sides){
      if(k<0&&(z===-9||z>-5.5))continue
      add(k*(w-.5),z,.6,.25,H-.69,.313,walnut)
      add(k*(w-.39),z,.38,.24,H-.88,.19,dark)
    }
  }
  for(const k of sides){
    const x=k*bay/2
    add(x,-5.465,1.25,.07,.79,1.84,walnut,'furniture')
    add(x,-5.416,1.11,.028,.86,1.7,cream)
    for(let j=0;j<18;j++)add(x,-.301,.92,.014,1.1+j*.055,.023,iron)
    add(x,-.23,1.14,.06,1.05,1.08,walnut,'furniture')
    for(let j=-7;j<=7;j++)add(x+j*.07,-.277,.033,.034,1.1,.98,gold)
  }
  const seats=[[-bay/2,-11.72],[bay/2,-11.72],[center,-4.88]]
  for(const [x,z] of seats){
    add(x,z,2.22,.57,0,.98,null,'furniture')
    for(const k of sides)add(x+k*.9,z,.12,.49,0,.4,dark)
    for(let j=-1;j<=1;j++)add(x,z+j*.19,2.22,.176,.4,.08,walnut)
    add(x,z-.24,2.22,.09,.48,.5,walnut)
  }
  const lamps=axes.flatMap(x=>[[x,-2.83],[x,-9]])
  lamps.push([center,-2.83])
  for(const [x,z] of lamps){
    add(x,z,.047,.047,4.52,H-.377-4.52,iron)
    for(const y of [3.55,4.43]){
      add(x,z,.61,.61,y,.09,iron)
      add(x,z,.63,.63,y+.028,.034,gold)
    }
    for(const i of sides)for(const j of sides)add(x+i*.245,z+j*.245,.049,.049,3.64,.79,iron)
  }
  const review=fixed.concat(openRows)
  const plans=[{id:'main',floorLabel:'1',building:id,y:0,estimated:true,partial:true,revision:4,
    source:'https://losangelestheatres.blogspot.com/2017/03/royce-hall.html',
    rooms,doors,obstacles,footprints,windows:[],furniture:[],
    features:axes.map((x,i)=>({id:i===1?id:id+'-'+i,name:'Dickson Court',kind:'exit',x,z:-.1,publicEntry:true,outdoors:true,to:[]}))}]
  let origin,level,ground,last=0
  function sync(p){
    const [x,z,a]=pose(p,p.t),c=Math.cos(a),s=Math.sin(a)
    if(p.group){
      p.group.position.set(x,0,z);p.group.rotation.y=a
    }
    if(p.hit)Object.assign(p.hit,{x:origin.x+X+x,z:origin.z+Z+z,c,s})
    for(let j=0;j<5;j++){
      const row=p.rows[j],d=p.size*(j-2)/5
      row[0]=x+d*c;row[2]=z-d*s
      row[3]=p.size*Math.abs(c)/5+.08*Math.abs(s)
      row[5]=p.size*Math.abs(s)/5+.08*Math.abs(c)
    }
  }
  // Signed clearance from the player's horizontal disc to the complete
  // framed panel, in the same axes used by sync and the collision store.
  function clearance(p,t,x,z,r){
    const [a,b,yaw]=pose(p,t),c=Math.cos(yaw),s=Math.sin(yaw)
    const u=Math.abs((x-a)*c-(z-b)*s)-p.size/2
    const v=Math.abs((x-a)*s+(z-b)*c)-.04
    return Math.hypot(Math.max(0,u),Math.max(0,v))-r
  }
  function occupies(p,y){
    return y<p.rows[0][4]&&y+1.8>0
  }
  function safe(p,goal,x,z,r){
    // Each half interval can move any point by at most R * delta/2.
    // Subdivide until clear. Hold the current pose on any uncertainty.
    // The pivot is at the outer edge. Bound the far frame corner.
    const R=Math.hypot(p.size,.04)
    function clear(a,b,depth){
      const mid=(a+b)/2,d=clearance(p,mid,x,z,r)
      if(d<=.002)return false
      if(d>Math.abs(b-a)*R/2+.002)return true
      return depth>0&&clear(a,mid,depth-1)&&clear(mid,b,depth-1)
    }
    return clear(p.t,goal,9)
  }
  function mountAngle(p,ox,oz,y){
    const player=G.player,pos=player?.pos
    if(!pos||!occupies(p,pos.y-y))return
    const x=pos.x-ox,z=pos.z-oz,r=player.shape?.r??.4
    if(clearance(p,p.t,x,z,r)>=0)return
    // A restored guest can straddle the former threshold. Choose the
    // free endpoint before creating the new solid, never relocate them.
    const a=clearance(p,0,x,z,r),b=clearance(p,Math.PI/2,x,z,r)
    p.t=b>a?Math.PI/2:0
  }
  function move(){
    const pos=G.player?.pos
    if(!origin||!pos)return
    const t=performance.now(),step=Math.min(.08,(t-last)/1000)*4.6
    if(step<.002)return
    last=t
    const x=pos.x-origin.x-X,z=pos.z-origin.z-Z
    for(const p of leaves){
      const present=occupies(p,pos.y-origin.y-level)
      const near=present&&Math.abs(x-p.axis)<2.35&&Math.abs(z-p.z)<3.55
      const goal=Math.min(Math.PI/2,Math.max(0,p.t+(near?step:-step)))
      if(goal===p.t)continue
      if(present&&!safe(p,goal,x,z,G.player.shape?.r??.4))continue
      p.t=goal
      sync(p)
    }
  }

  return {id,plans,door,splitContact:i=>i===front,
    // Advance the existing swept panels even when the camera faces away.
    tickEntry(x,z){
      if(Math.abs(x-X)<=w+4&&Math.abs(z-Z)<13||leaves.some(p=>p.t>0))move()
    },
    blockedAt(a,b){
      const x=a-X,z=b-Z
      if(Math.abs(x)>120||Math.abs(z)>160)return false
      move()
      if(hits.some(p=>p.y<1.8&&p.y+p.h>.13&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      for(const p of leaves){
        const [u,v,t]=pose(p,p.t),c=Math.cos(t),s=Math.sin(t)
        if(Math.abs((x-u)*c-(z-v)*s)<p.size/2&&Math.abs((x-u)*s+(z-v)*c)<.04)return true
      }
      return !locate(x,z)&&inside(h.rim[0],a,b)&&!h.rim.slice(1).some(q=>inside(q,a,b))
    },
    walkAt(a,b){
      if(level==null)return
      if(Math.abs(a-X)<w&&b-Z>=0&&b-Z<=depth)move()
      if(!locate(a-X,b-Z))return
      move()
      return level
    },
    mapAt(a,b,h){
      if(!origin)return
      const x=a-X,z=b-Z,r=locate(x,z),feet=h+ground(door.x,door.z)-level
      if(!r||z>=-.2||feet<-.44||feet>2.8)return
      return {name:'Royce Hall',plans,id:'main',room:r.name,x,z,planAngle:0,obstacles,outline:true,
        reviewObstacles:()=>leaves.every(p=>p.hit&&p.group?.parent)?review:obstacles}
    },
    interior(b,kit){
      origin=kit.offset;ground=kit.ground
      const {store,solid}=kit
      level=b.base+1.22
      if(!origin||!store)return
      const ox=origin.x+X,oz=origin.z+Z,y=origin.y+level
      const hit=(x,z,w,d,a,t,trim=false)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+a,y+t,'smooth',trim?{noGrip:true}:{}))
      for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y,p.y+p.h,p.trim)
      hit(0,-.1,opening,.2,H,b.eave-level)
      for(const p of leaves){
        mountAngle(p,ox,oz,y)
        const [x,z,t]=pose(p,p.t)
        p.hit=store.add(solid(ox+x,oz+z,p.size/2,.04,t,y,y+p.rows[0][4],'smooth',
          {noGrip:true,sweepRadius:1.7}))
        sync(p)
      }
    },
    drawElevation(b,kit){
      if(kit.i!==front||level==null)return false
      const {parent,T,box,quad,top}=kit
      royceFront(b,{...kit,fixtureKit:{parent,T,night:kit.night}})
      function panel(x,y,width,height){
        if(height>0)box(X+x,level+y+height/2,Z-.1,width,height,.2,0,brick)
      }
      panel(0,H,opening,8.98-H)
      for(const x of axes){
        const high=(x?13.16:13.78)+1.23-1.22
        for(const k of sides)panel(x+k*(bay/2+1.23)/2,8.98,bay/2-1.23,high-8.98)
        panel(x,high,bay,top-level-high)
      }
      for(const p of parts)box(X+p.x,level+p.y+p.h/2,Z+p.z,p.w,p.h,p.d,0,p.col)
      // Return both rows of arches toward the checkerboard. Backing remains above the
      // transom. The stone face ends flush against each jamb, not a pane.
      for(const x of axes)for(const side of sides){
        const arc=(i,r,z)=>[X+x+side*r*Math.cos(i*Math.PI/24),
          level+2.89+r*Math.sin(i*Math.PI/24),Z+(side===1?z:-5.7-z)]
        for(let i=0;i<24;i++){
          const a=(r,z)=>arc(i,r,z),b=(r,z)=>arc(i+1,r,z)
          quad(a(1.02,-.28),b(1.02,-.28),b(1.21,-.28),a(1.21,-.28),stone)
          quad(a(1.21,-.28),b(1.21,-.28),b(1.21,-.2),a(1.21,-.2),edge)
          quad(a(1.02,-.28),a(1.02,-.2),b(1.02,-.2),b(1.02,-.28),edge)
        }
      }
      // Flush dark mats replace the tile portions at the thresholds.
      // Split every intersected square, never stack another floor face.
      const cuts=axes.flatMap(x=>[x-1.02,x+1.02])
      for(let i=-9;i<26;i++)for(let j=0;j<8;j++){
        const l=-w+opening*i/26,u=-w+opening*(i+1)/26
        const xs=j<2?[l,...cuts.filter(x=>x>l&&x<u),u]:[l,u]
        for(let n=1;n<xs.length;n++){
          const a=xs[n-1],b=xs[n],z=Z-j*.7,v=Z-(j+1)*.7
          const mat=j<2&&axes.some(x=>Math.abs((a+b)/2-x)<1.02)
          quad([X+a,level,z],[X+b,level,z],[X+b,level,v],[X+a,level,v],
            mat?'#211d21':(i+j)%2?'#342f30':cream)
        }
      }
      const root=new T.Group()
      root.position.set(X,level,Z);parent.add(root)
      const cube=new T.BoxGeometry()
      const wood=new T.MeshStandardMaterial({color:walnut}),rail=new T.MeshStandardMaterial({color:gold})
      const inset=new T.MeshStandardMaterial({color:dark})
      const glow=new T.MeshStandardMaterial({color:0xffe8bb,emissive:0xffda84,emissiveIntensity:.83})
      function form(group,x,y,z,w,h,d,mat){
        const o=new T.Mesh(cube,mat)
        o.scale.set(w,h,d);o.position.set(x,y,z);group.add(o)
        return o
      }
      const clear=new T.MeshStandardMaterial({color:0xc4ddd9,opacity:.23,
        transparent:true,depthWrite:false,roughness:.18})
      for(const x of lights)for(const k of sides){
        for(const [a,b] of [[1.1,2.65],[2.71,3.24]]){
          const pane=form(root,x+k*.25125,(a+b)/2,-5.6,.4575,b-a,.026,clear)
          pane.userData.glass=true
        }
      }
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group)
        form(group,0,1.44,0,p.size,2.88,.046,wood).onBeforeRender=move
        for(const k of sides){
          for(const y of [.49,1.44,2.39]){
            form(group,0,y,k*.027,.79,.73,.008,inset)
            for(const side of sides)
              form(group,side*.181,y,k*.032,.337,.633,.002,wood)
          }
          if(k<0)form(group,p.side*.32,2.57,-.029,.19,.16,.012,rail)
          if(k===1)form(group,-p.side*.36,1.13,.035,.055,.41,.01,rail)
          else form(group,0,1.08,-.035,.94,.065,.01,rail)
        }
        sync(p)
      }
      for(const [x,z] of lamps){
        form(root,x,4.035,z,.45,.79,.45,glow)
        const light=new T.PointLight(0xffdfad,32,7,2)
        light.position.set(x,4.035,z);light.userData.lightSource=true;root.add(light)
      }
      if(origin)for(const [a,d] of seats){
        const area={get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-origin.y-level)>.22)return false
          const x=pos.x-origin.x-X,z=pos.z-origin.z-Z
          if(locate(x,z)?.id!==locate(a,d)?.id||Math.abs(x-a)>.96)return false
          if(player.seat?.bench&&Math.abs(z-d)<.32)return true
          return z-d>=.275+(player.shape?.r??.4)&&z-d<=1.14
        }}
        addBench(parent,new T.Matrix4().makeScale(2.22/2.78,.48/.52,1)
          .setPosition(X+a,level,Z+d),origin,area)
      }
      const release=bindVisitSlab(ground,parent,[X,Z,1,0],[[west,w,0,12.6]])
      const covers=G.sys.rainCovers??=new Map()
      const bounds=rooms.map(q=>({x:q.x+q.w/2,z:q.z+q.d/2,w:q.w,t:q.d,bottom:-.21,top:H+.19}))
      const retire=()=>covers.delete(root)
      const mount=()=>{if(root.parent===parent)covers.set(root,bounds)}
      mount()
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        parent.removeEventListener('removed',retire)
        parent.removeEventListener('added',mount)
        root.removeEventListener('removed',retire)
        retire();release?.()
        for(const p of leaves)if(p.group?.parent===root){p.group=null;p.hit=null}
        for(const m of [wood,rail,inset,glow,clear])m.dispose()
        for(const o of root.children)if(o.isLight)o.dispose?.()
      })
      return true
    }}
}
