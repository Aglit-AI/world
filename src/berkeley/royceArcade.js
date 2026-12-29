// UCLA Royce Hall, south portico. Depth, sill heights and stone courses are
// visual estimates. The building's existing edge determines every bay.
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/ROYCEHALL.pdf
// https://img.apmcdn.org/794685ab6e61f45985decba0d8aa63cbf53c3bb3/square/dfc25f-2023-06-ucla-1400.jpg
import {G} from '../core.js';
import {installLifts,liftMounts} from './libraryLifts.js';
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
    if(!j&&b.campusArt.interior)arch(a,bottom,spring,radius,.12,.11,walnut,true,true);
    else glazedArch(a,bottom,spring,radius,.12,.11,'#413c39',true,brick);
    if(j||!b.campusArt.interior)for(const n of [-1,0,1]){
      const offset=n*.6,top=spring+Math.sqrt(radius*radius-offset*offset);
      band(a+offset,(top+bottom)/2,.006,.062,top-bottom,.10,bronze,'windowFrame');
    }
    if(j||!b.campusArt.interior)for(const y of [bottom+1.45,spring-.15])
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
    hits.push({x,z,w,d,y,h,trim,slab:kind==='slab'})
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
  // The transverse passage owns the three openings in this wall.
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
  const seats=[[-2.24,-11.72],[2.24,-11.72],[center,-4.88]]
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
  const plans=[{id:'main',floorLabel:'1',building:id,y:0,estimated:true,partial:true,revision:6,
    source:'https://losangelestheatres.blogspot.com/2017/03/royce-hall.html',
    rooms,doors,obstacles,footprints,windows:[],furniture:[],
    features:axes.map((x,i)=>({id:i===1?id:id+'-'+i,name:'Dickson Court',kind:'exit',x,z:-.1,publicEntry:true,outdoors:true,to:[]}))}]
  // map-ref: ucla-royce-south/main + balcony. Inspected 2026-12-29.
  // UCLA plan reproduced in Los Angeles Theatres, north left. Register
  // checkerboard centre and transverse corridor to the south arcade.
  // https://roycehall.org/assets/Uploads/rent/Royce-Hall-Ground-Plan.pdf
  // https://roycehall.org/assets/Uploads/rent/Royce-Hall-Section-Drawing.pdf
  // https://roycehall.org/assets/Uploads/Royce-Hall-Tech-Specs.pdf pp. 2–3
  // https://roycehall.org/assets/Uploads/Royce-Hall-Seating-Chart-with-Obstructed-Views.xlsx
  // Proscenium and deck measured from tech sheet. Seating pitch, stair
  // return, colours, floor heights and backstage partitions inferred.
  const main=plans[0],bal={id:'balcony',floorLabel:'2',building:id,y:4.4,
    source:'https://roycehall.org/assets/Uploads/rent/Royce-Hall-Section-Drawing.pdf',
    estimated:true,partial:true,revision:2,rooms:[],doors:[],footprints:[],
    furniture:[],features:[],obstacles:[],windows:[]}
  plans.push(bal)
  const chairRows=[],stairs=[],upperHits=[],charcoal='#382e30'
  const house='#994f38',ash='#dab48e',ochre='#be8741',fabric='#c8a479',claret='#753b38'
  const place=(f,key,name,x0,x1,z0,z1,kind='hall')=>f.rooms.push({
    id:key,name,x:x0,z:z0,w:x1-x0,d:z1-z0,estimated:true,kind})
  const panel=(x,z,width,d,y,height,col)=>add(x,z,width,d,y,height,col,'partition')
  const deck=(x,z,width,d,y,col,thick=.18)=>add(x,z,width,d,y-thick,thick,col,'slab')
  const highWall=(x,z,width,d,y,height,col)=>{
    panel(x,z,width,d,y,height,col)
    bal.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(
      ([a,b])=>[x+a*width/2,z+b*d/2])})
    bal.obstacles.push([x,y-bal.y,z,width,height,d])
    upperHits.push({x,z,w:width,d,y,h:height})
  }
  // Carry the foyer panel hardware through both pairs of sound locks.
  function bank(z,left,right,axes,top){
    const bottom=z<-50?1.09:0
    let a=left
    for(const axis of axes){
      const end=axis-1.1
      panel((a+end)/2,z,end-a,.2,0,top,plaster)
      panel(axis,z,2.2,.2,bottom+2.89,top-2.89-bottom,plaster)
      add(axis,z,2.2,.27,bottom+2.89,.14,walnut)
      doors.push([axis,z,2.04,0])
      for(const side of sides){
        panel(axis+side*1.06,z,.08,.23,bottom,2.89,walnut)
        const p={axis,side,z,bottom,size:.97,t:0,rows:[]}
        for(let j=0;j<5;j++){
          const row=[axis+side*.49,bottom,z,p.size/5,2.88,.08]
          p.rows.push(row);obstacles.push(row)
        }
        const [x,v]=pose(p,Math.PI/2)
        openRows.push([x,bottom,v,.08,2.88,p.size])
        leaves.push(p)
      }
      a=axis+1.1
    }
    panel((a+right)/2,z,right-a,.2,0,top,plaster)
  }
  bank(-12.5,-w,w,[-4.48,0,4.48],H)
  bank(-16.1,-16,16,[-14.5,-4.48,4.48,14.5],14.8)
  place(main,'cross','Transverse Corridor',-16,16,-16.1,-12.6)
  deck(0,-14.35,32,3.5,0,'#b28b66')
  deck(0,-14.35,32,3.5,4.3,plaster,.28)
  for(const side of sides){
    // Ends of the corridor continue into the stair lobbies.
    const left=side<0?west:w
    panel((left+side*16)/2,-12.5,16-Math.abs(left),.2,0,4.02,plaster)
    doors.push([side*16,-14.35,0,3.2])
  }
  const rowPitch=.89,plasterLine=-49.46,stageFront=plasterLine+.63,upstage=plasterLine-10.49
  place(main,'orchestra','Orchestra',-16,16,stageFront,-16.1)
  deck(0,(stageFront-16.1)/2,32,-stageFront-16.1,0,'#98533d')
  // The seat blocks share the plan and collision. Leave the central
  // and side aisles intact through to the downstage crosswalk.
  function seatsAt(f,x,z,n,pitch,y,angle=0){
    if(!n)return
    const across=Math.abs(Math.sin(angle))>.5
    const along=across? .49:n*pitch-.045,deep=across?n*pitch-.045:.49
    f.furniture.push([x,z,along,deep])
    chairRows.push({x,z,n,pitch,y,angle})
    add(x,z,along,deep,y,.94,null,'slab',true)
    hits[hits.length-1].slab=false
    const row=[x,y-f.y,z,along,.94,deep]
    f.obstacles.push(row)
    if(f===main){fixed.push(row)}
    else upperHits.push({x,z,w:along,d:deep,y,h:.94})
  }
  // Sightlines, rows AA–FF, A–ZZ. West, centre and east
  // sections plus the two small outboard blocks. 1,192 positions.
  for(let j=0;j<32;j++){
    const z=-46.72+j*rowPitch
    const [l,c,r]=[[0,14,0],[0,14,0],[2,14,2],[3,14,3],[4,14,4],[5,14,5],
      [8,14,8],[8,14,9],[8,14,13],[10,14,14]][j]??
      (j<28?[14,14,14]:[[13,11,13],[13,11,13],[13,11,0],[14,14,0]][j-28])
    seatsAt(main,0,z,c,.53,0)
    for(const side of sides){
      const n=side<0?l:r
      seatsAt(main,side*(5.18+n*.26),z,n,.52,0)
      if(j>=(side<0?12:11)&&j<=(side<0?27:26))seatsAt(main,side*14.65,z,2,.52,0)
    }
  }
  const ceiling=14.8
  for(const side of sides){
    const x=16*side
    // Orchestra side returns, lobby access and the opening to each wing.
    for(const [a,b] of [[-48.83,-45.7],[-43.5,-27],[-24.65,-23],[-20.8,-16.1]])
      panel(x,(a+b)/2,.19,b-a,0,ceiling,ash)
    panel(x,-25.825,.19,2.35,0,4.4,ash)
    panel(x,-25.825,.19,2.35,7.55,ceiling-7.55,ash)
    for(const z of [-44.6,-21.9]){
      panel(x,z,.19,2.2,3,ceiling-3,ash)
      doors.push([x,z,0,2.2])
      add(x,z,.34,2.34,2.91,.1,walnut)
    }
    for(let j=0;j<8;j++){
      const z=-41.9+j*2.48
      for(let k=0;k<4;k++)add(side*15.86,z,.1,2.41,.38+k*.75,.52,k%2?ash:'#e4bd91')
    }
    // Mike Hume 2017, looking towards the stage and across the balcony.
    for(let j=0;j<4;j++){
      const z=-43+j*5.34
      for(let k=-5;k<=5;k++){
        const h=4.9-.078*Math.abs(k)
        add(side*15.6,z+k*.27,.36,.215,8.2,h,k%2?ochre:'#eac17d')
      }
      for(const k of sides)add(side*15.59,z+k*2.1,.5,.46,7.4,6.48,cream)
    }
    panel(side*14.18,-48.83,3.64,.21,0,ceiling,brick)
    add(side*10.42,-48.27,1.07,1.09,0,10.46,cream,'partition')
    add(side*10.42,-48.27,1.42,1.39,10.46,.74,gold)
    for(let j=0;j<4;j++)add(side*(7.47+j*.42),-49.32+j*.13,.23,.37,1.09,7.16+j*.32,j%2?edge:gold)
  }
  // Ceiling bays align in the audience view with the brass organ screens.
  deck(0,-32.46,32,32.7,ceiling+.21,'#a87545',.21)
  for(let j=0;j<9;j++)for(let k=0;k<9;k++){
    const x=(j-4)*3.52,z=-18.26-k*3.58
    add(x,z,3.42,3.48,14.61,.19,cream)
    add(x,z,3.03,3.09,14.55,.06,ochre)
    add(x,z,2.78,2.84,14.50,.05,'#684a41')
    add(x,z,2.36,2.42,14.45,.05,'#bc8a61')
    add(x,z,.62,.62,14.38,.07,cream)
  }
  // Raised stage, flanking staircases and backstage crossover.
  const stepFlight=(x,z,breadth,run,n,y,total,shade)=>{
    stairs.push({x,z,breadth,run,n,y,total})
    for(let j=0;j<n;j++){
      const top=y+total*(j+1)/n
      deck(x,z-(j+.5)*run/n,breadth,run/n,top,shade,total/n+.12)
    }
  }
  place(main,'stage','Stage',-12.36,12.36,upstage,stageFront)
  deck(0,(upstage+stageFront)/2,24.72,stageFront-upstage,1.09,'#62432e',1.09)
  for(const side of sides){
    const x=side*9.12
    stepFlight(x,stageFront+2.1,1.54,2.1,7,0,1.09,walnut)
    main.features.push({id:id+'-stage-'+side,name:'Stage steps',kind:'stairs',x,z:stageFront+1,to:[]})
    doors.push([x,stageFront,1.54,0])
    for(const [a,b] of [[7.375,8.35],[9.89,12.36]]){
      panel(side*(a+b)/2,plasterLine,b-a,.36,1.09,7.16,walnut)
    }
    panel(x,plasterLine,1.54,.36,4.09,4.16,walnut)
    for(let k=0;k<12;k++)add(side*(7.76+.29*k),-50.2,.3,.3,1.09,8.5,k%2?claret:'#4c2332')
    panel(side*12.36,(stageFront+upstage)/2,.2,stageFront-upstage,1.09,13.71,charcoal)
  }
  panel(0,plasterLine,24.72,.36,8.25,6.55,ash)
  for(let j=0;j<4;j++)add(0,-49.32+j*.13,14.75+j*.84,.37,8.25+j*.32,.25,j%2?edge:gold)
  for(let j=-3;j<=3;j++)add(j*2.52,-49.18,2.21,.26,10.07,1.65,dark)
  for(let j=0;j<6;j++){
    const z=-50.9-j*1.46
    add(0,z,22.6,.15,11.65,.17,iron)
    for(let k=-4;k<=4;k++){
      add(k*2.25,z,.39,.52,11.2,.45,'#26232b')
      add(k*2.25,z,.26,.3,11.17,.03,cream)
    }
  }
  deck(0,-54.5,24.72,11.1,14.98,iron)
  bank(upstage,-12.36,12.36,[-9.25,0,9.25],14.8)
  place(main,'crossover','North Corridor',-12.36,12.36,upstage-3.2,upstage)
  deck(0,upstage-1.6,24.72,3.2,1.09,walnut,1.09)
  deck(0,upstage-1.6,24.72,3.2,5.48,plaster)
  for(const side of sides)panel(side*12.36,upstage-1.6,.2,3.2,1.09,4.21,plaster)
  bank(upstage-3.2,-12.36,12.36,[-9.25,0,9.25],5.3)
  for(const [key,name,a,b] of [['green','Green Room',-12.36,-6],['shop','Scene Shop',-6,6],
    ['dressing','Dressing Room',6,12.36]]){
    place(main,key,name,a,b,-69.2,upstage-3.2)
    deck((a+b)/2,-66.175,b-a,6.05,1.09,'#ad7f62',1.09)
    deck((a+b)/2,-66.175,b-a,6.05,5.48,plaster)
    panel(a,-66.175,.2,6.05,1.09,4.21,plaster)
    for(const side of sides){
      const x=(a+b)/2+side*(b-a)*.31
      add(x,-68.43,2,.84,1.09,.91,walnut,'furniture')
      add(x,-68.43,2.1,.89,2,.06,ash)
      add(x,-69.05,1.86,.09,2.25,1.33,key==='dressing'?'#9daeb5':edge)
      main.furniture.push([x,-68.43,2,.84])
    }
  }
  panel(12.36,-66.175,.2,6.05,1.09,4.21,plaster)
  panel(0,-69.2,24.72,.2,1.09,4.21,plaster)

  // Two connected side galleries with a walkable stair at each end
  // of the transverse passage. Stairs use individual full-width contacts.
  for(const side of sides){
    const sideName=side<0?'West':'East',x=side*18.9
    place(main,'wing'+side,sideName+(side<0?' Lobby':' Corridor'),
      side<0?-22:16,side<0?-16:22,-48.83,-12.6)
    deck(side*19,-30.715,6,36.23,0,'#ac7853')
    deck(side*19,-30.715,6,36.23,8.62,plaster)
    if(side>0)panel(22,-30.715,.2,36.23,0,8.44,plaster)
    else{
      for(const [a,b] of [[-48.83,-26.925],[-24.725,-19.6],[-17.4,-12.6]])
        panel(-22,(a+b)/2,.2,b-a,0,8.44,plaster)
      panel(-22,-18.5,.2,2.2,3.3,5.14,plaster)
      panel(-22,-25.825,.2,2.2,0,4.4,plaster)
      panel(-22,-25.825,.2,2.2,7.7,.74,plaster)
    }
    for(const z of [-12.6,-48.83])panel(side*19,z,6,.2,0,8.44,plaster)
    stepFlight(x,-16.55,2.14,8.1,27,0,4.4,walnut)
    for(const k of sides){
      panel(x+k*1.12,-20.6,.1,8.1,0,4.4,ash)
      for(let j=0;j<27;j++){
        const y=(j+1)*4.4/27
        add(x+k*1.12,-16.7-.3*j,.115,.3,y,.92,walnut)
      }
    }
    deck(side*19,-25.825,6,2.35,4.4,ash)
    highWall(side*19,-26.96,6,.08,4.4,1,walnut)
    highWall(side*21.03,-24.69,1.94,.08,4.4,1,walnut)
    highWall(side*16.9,-24.69,1.8,.08,4.4,1,walnut)
    place(bal,'landing'+side,sideName+' Landing',side<0?-22:16,side<0?-16:22,-27,-24.65)
    for(const f of plans){
      f.features.push({id:id+'-stair-'+side,name:sideName+' Stair',kind:'stairs',x,
        z:f===main?-16.55:-24.65,to:[f===main?bal.id:main.id],estimated:true})
    }
    bal.doors.push([16*side,-25.825,0,2.35])
    const g=side*13.85
    place(bal,'box'+side,sideName+' Gallery',side<0?-16:11.7,side<0?-11.7:16,-46.6,-27)
    deck(g,-36.8,4.3,19.6,4.4,walnut,.38)
    highWall(side*11.74,-36.8,.08,19.6,4.4,.91,walnut)
    highWall(g,-46.55,4.3,.1,4.4,.91,walnut)
    for(let j=0;j<4;j++){
      const sx=side*(12.16+j*.57)
      seatsAt(bal,sx,-38.4,23,.555,4.4,side*Math.PI/2)
      seatsAt(bal,sx,-29.34,side===1&&j>=3?4:6,.55,4.4,side*Math.PI/2)
    }
  }
  place(bal,'gallery','Balcony',-16,16,-27,-16.1)
  deck(0,-25.97,32,2.06,4.4,walnut,.36)
  highWall(0,-26.96,23.48,.08,4.4,.91,walnut)
  // Per-row counts from the Sightlines sheet. The printed total is
  // one above the count of numeric balcony positions in that sheet.
  const blocks=[[5,8,8,5],[5,9,9,5],[6,9,9,6],[7,9,10,6],[8,10,10,8],
    [12,10,10,12],[11,13,13,11],[11,13,13,11],[10,14,14,10],[10,14,13,10],[7,0,0,6],[0,0,0,2]]
  const stride=8.84/12
  for(const [j,[a,b,c,d]] of blocks.entries()){
    const y=4.4+(j+1)*.32,z=-24.94+(j+.5)*stride
    for(const k of [-1,1])deck(0,z+k*stride/4,32,stride/2,y+(k-1)*.08,house,.54)
    for(const side of sides){
      const n=side<0?b:c,m=side<0?a:d
      seatsAt(bal,side*(.68+n*.2475),z+stride*.21,n,.495,y)
      seatsAt(bal,side*(8.86+m*.2475),z+stride*.21,m,.495,y)
    }
  }

  // The same tread extents drive both the plan and foot height. Select
  // the higher floor by actual feet, never from the camera or a doorway.
  // Map-ref ucla-royce-south/west-lift. UCLA's visitor FAQ confirms
  // balcony service. Shaft indicated west of stair 3 on main floor sheet.
  // Door orientation, dimensions and landing returns inferred.
  // https://roycehall.org/visit/faq.asp
  const liftX=-24.5,gate=-16.25,liftId=id+'-west-lift',mounts=liftMounts()
  // Map-ref ucla-royce-south. UCLA CEGS room and loggia dimensions,
  // venue technical specifications p.3. Public sources don't fix the
  // partitions, tower passages, additional lift stops or storey heights.
  // https://cegs.ucla.edu/humanities-conference-room-royce-314/
  const tech='https://roycehall.org/assets/Uploads/Royce-Hall-Tech-Specs.pdf'
  function wing(key,label,y,source=tech){
    const f={id:key,floorLabel:label,y,building:id,source,estimated:true,partial:true,
      revision:1,rooms:[],doors:[],footprints:[],furniture:[],features:[],obstacles:[],windows:[]}
    plans.push(f)
    return f
  }
  const third=wing('humanities','3',8.98,'https://cegs.ucla.edu/herbert-morris-humanities-seminar-room-royce-306/')
  const dressing=wing('dressing','B1',-3.45),studio=wing('rehearsal','B2',-7)
  const wings=[third,dressing,studio]
  const headroom=f=>f===third?4.2:f===dressing?3.2:3.37
  function fitting(f,x,z,width,d,height,col,wall=false){
    add(x,z,width,d,f.y,height,col,'slab',true)
    f.obstacles.push([x,0,z,width,height,d])
    if(wall)f.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(
      ([a,b])=>[x+a*width/2,z+b*d/2])})
    else f.furniture.push([x,z,width,d])
  }
  function divide(f,vertical,line,a,b,open=[]){
    const span=(l,r,bottom,h,tint,thick)=>{
      if(r<=l)return
      const c=(l+r)/2
      const q=vertical?[line,c,thick,r-l]:[c,line,r-l,thick]
      if(bottom)add(...q,f.y+bottom,h,tint)
      else fitting(f,...q,h,tint,true)
    }
    const H=headroom(f),start=a
    for(const c of open){
      span(a,c-1,0,H,plaster,.16)
      span(c-1,c+1,2.39,H-2.39,plaster,.16)
      span(c-1,c+1,2.29,.1,walnut,.21)
      for(const k of sides)span(c+k*.95-.05,c+k*.95+.05,0,2.29,walnut,.21)
      f.doors.push(vertical?[line,c,0,1.8]:[c,line,1.8,0])
      a=c+1
    }
    span(a,b,0,H,plaster,.16)
    // A dark skirting stops at each door casing.
    let left=start
    for(const right of [...open.map(x=>x-1),b]){
      span(left,right,.01,.12,walnut,.18)
      left=right+2
    }
  }
  function section(f,key,name,a,b,c,d,tint){
    place(f,key,name,a,b,c,d)
    deck((a+b)/2,(c+d)/2,b-a,d-c,f.y,tint)
    deck((a+b)/2,(c+d)/2,b-a,d-c,f.y+headroom(f)+.13,cream,.13)
    for(let z=c+1.75;z<d;z+=3.5)for(let x=a+1.75;x<b-.3;x+=4)
      add(x,z,1.18,.31,f.y+headroom(f)-.055,.055,'#fff3cc')
  }
  for(const f of wings)divide(f,true,-22,-27,gate,[-21.4])
  // Tower return links the elevator to the passage behind the loggia.
  section(third,'west-return','West Passage',-22,-18,-27,-12.45,house)
  section(third,'gallery','Humanities Corridor',-36,9,-12.45,-9.75,house)
  section(third,'lobby','Seminar Lobby',-9,9,-9.75,-6.4,house)
  section(third,'306','306 · Herbert Morris Humanities Seminar Room',-9,9,-6.4,0,ash)
  section(third,'314','314 · Humanities Conference Room',-36,-21.37,-9.75,0,fabric)
  section(third,'302','302 · Humanities',-21.37,-9,-9.75,0,ash)
  divide(third,true,-18,-27,-12.45)
  divide(third,true,-22,gate,-12.45)
  divide(third,false,-27,-22,-18)
  divide(third,false,-12.45,-36,-22)
  divide(third,false,-12.45,-18,9)
  for(const x of [-36,9])divide(third,true,x,-12.45,0)
  for(const x of [-21.37,-9])divide(third,true,x,-9.75,0)
  divide(third,false,0,-36,-9)
  divide(third,false,-9.75,-36,-9,[-34.4,-23,-15])
  divide(third,false,-6.4,-9,9,[-6,6])
  // Seminar table pair and perimeter chairs. Keep an uninterrupted
  // central passage from the two hall doors to the upper colonnade.
  function table(f,x,z,length,width){
    add(x,z,length,width,f.y+.69,.075,walnut)
    for(const a of sides)for(const b of sides)
      add(x+a*(length/2-.15),z+b*(width/2-.15),.1,.1,f.y,.69,dark)
    fitting(f,x,z,length,width,.765,null)
  }
  for(const k of sides){
    table(third,k*3.12,-3.2,3.35,1.22)
    for(const side of sides)seatsAt(third,k*3.12,-3.2+side*.95,6,.54,third.y,side<0?Math.PI:0)
    add(8.83*k,-3.2,.1,2.42,third.y+1.17,1.36,charcoal)
    add(8.76*k,-3.2,.04,2.29,third.y+1.24,1.22,'#405062')
    for(let i=0;i<5;i++)add(k*(5.21+i*.13),-.25,.115,.19,third.y+.11,3.93,i%2?claret:house)
  }
  for(let i=0;i<8;i++)for(const x of [-31,-26.4])
    seatsAt(third,x,-7.88+i*.85,7,.535,third.y)
  deck(-28.68,-9.02,7.8,1.26,third.y+.135,walnut,.135)
  add(-28.68,-9.62,5.2,.06,third.y+1.16,2.48,cream)
  for(const x of [-18.5,-12])for(const z of [-6.8,-3.2]){
    table(third,x,z,2.2,.84)
    seatsAt(third,x,z+.86,2,.55,third.y)
  }
  place(third,'loggia','South Loggia',-w,w,0,depth)
  deck(0,depth/2,opening,depth,third.y,stone,.9)
  third.doors.push([0,0,2.46,0])
  for(const k of sides){
    fitting(third,k*(Math.max(w,9)+1.23)/2,-.1,Math.max(w,9)-1.23,.2,4.2,null,true)
    fitting(third,k*(w-.08),depth/2,.16,depth,1.13,stone,true)
  }
  fitting(third,0,depth-.99,opening,.17,1.08,stone,true)
  add(0,depth-.99,opening,.26,third.y+1.08,.08,edge)

  // The six dressing rooms share a transverse hall. Place vanity
  // counters, mirrors and globe strips opposite the circulation side.
  for(const f of [dressing,studio]){
    section(f,'link','West Passage',-22,-18,-35,gate,house)
    divide(f,true,-22,-35,-27)
    divide(f,false,gate,-22,-18)
    divide(f,false,-35,-22,-18)
  }
  section(dressing,'hall','Dressing Room Corridor',-18,10,-28,-25,house)
  divide(dressing,true,-18,-37,-28)
  divide(dressing,true,-18,-25,gate)
  divide(dressing,true,10,-37,gate)
  for(const [z,end,k] of [[-28,-37,-1],[-25,gate,1]]){
    const centers=Array.from({length:3},(_,j)=>-18+(j+.5)*28/3)
    divide(dressing,false,z,-18,10,centers)
    divide(dressing,false,end,-18,10)
    const a=Math.min(z,end),b=Math.max(z,end)
    centers.forEach((x,j)=>{
      const n=j+1+(k>0?3:0)
      section(dressing,'dress-'+n,'Dressing Room '+n,x-14/3,x+14/3,a,b,fabric)
      if(j)divide(dressing,true,x-14/3,a,b)
      table(dressing,x,end-k*.48,7.7,.68)
      for(let i=-2;i<=2;i++){
        const u=x+i*1.45
        add(u,end-k*.14,1.18,.09,dressing.y+.9,1.17,'#99b0b7')
        for(const side of sides)for(let r=0;r<3;r++)
          add(u+side*.65,end-k*.17,.089,.098,dressing.y+1+r*.46,.09,cream)
        fitting(dressing,u,end-k*1.25,.44,.44,.46,walnut)
      }
      fitting(dressing,x+3.98,z+k*3,.86,3.6,1.98,walnut)
      for(let i=0;i<4;i++)add(x+3.54,z+k*(1.66+i*.89),.06,.82,dressing.y+.08,1.83,ash)
    })
  }
  section(studio,'studio','Rehearsal Room',-18,4.6,-34.6,-20,ash)
  divide(studio,true,-18,-35,gate,[-24])
  divide(studio,true,4.6,-34.6,-20)
  for(const z of [-34.6,-20])divide(studio,false,z,-18,4.6)
  for(let i=0;i<13;i++){
    const x=-16.9+i*1.7
    add(x,-34.47,1.69,.08,studio.y+.19,2.65,'#a1b8bb')
    for(const h of [.81,1.12])add(x,-34.24,.045,.42,studio.y+h,.04,iron)
  }
  for(const h of [.81,1.12])add(-6.7,-34,22,.065,studio.y+h,.065,walnut)
  for(let i=1;i<37;i++)add(-6.7,-34.6+i*14.6/37,22.4,.012,studio.y,.002,'#b68560')
  function wingAt(x,z,feet){
    return wings.find(f=>feet>=f.y-.42&&feet<f.y+2.76&&wingRoom(f,x,z))
  }
  function wingRoom(f,x,z){
    return f.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  }

  const inCar=(x,z)=>Math.abs(x-liftX)<1.38&&z>gate&&z<gate+2.43
  for(const f of plans){
    place(f,'lift-hall','West Elevator Lobby',-27,-22,-27,gate)
    place(f,'lift','West Elevator',liftX-1.38,liftX+1.38,gate,gate+2.43)
    f.features.push({id:liftId,name:'West Elevator',kind:'lift',x:liftX,z:gate,
      liftDir:-1,to:plans.filter(g=>g!==f).map(g=>g.id),estimated:true})
    f.doors.push([liftX,gate,1.56,0])
    if(!wings.includes(f))f.doors.push([-22,f===main?-18.5:-25.825,0,2.2])
    deck(liftX,(-27+gate)/2,5,27+gate,f.y,house)
    for(const k of sides)f.footprints.push({kind:'partition',points:[
      [liftX+k*1.38,gate],[liftX+k*1.5,gate],[liftX+k*1.5,gate+2.55],[liftX+k*1.38,gate+2.55]]})
  }
  deck(liftX,(-27+gate)/2,5,27+gate,13.36,plaster)
  for(const f of wings){
    divide(f,true,-27,-27,gate)
    divide(f,false,-27,-27,-22)
    for(const k of sides)fitting(f,liftX+k*2,gate,1,.2,headroom(f),plaster,true)
  }
  panel(-27,(-27+gate)/2,.2,27+gate,0,8.44,plaster)
  panel(liftX,-27,5,.2,0,8.44,plaster)
  for(const side of sides)panel(liftX+side*2,gate,1,.2,0,8.44,plaster)
  // Preserve the cabin, active stop and gate state across tile remounts.
  function mountLift(kit,ox,oz,base){
    const {T,box,solid,store,parent}=kit
    const wall=(x,y,z,w,h,d,color)=>{
      box(X+x,level+y+h/2,Z+z,w,h,d,0,color)
      return store.add(solid(ox+x,oz+z,w/2,d/2,0,base+y,base+y+h,'smooth',{noGrip:true}))
    }
    const draw=(x,y,z,w,h,d,color)=>box(X+x,level+y,Z+z,w,h,d,0,color)
    const root=new T.Group(),rig=new T.Group()
    root.position.set(X,level,Z);parent.add(root)
    const rider=G.player?.pos
    let trip=mounts.current?.lift.singleTrip()
    if(rider&&Math.abs(rider.x-ox-liftX)<1.38&&rider.z-oz>gate-.5&&rider.z-oz<gate+2.43){
      const stop=plans.find(f=>Math.abs(rider.y-base-f.y)<.25)
      if(stop&&(!trip||trip.y===stop.y&&!trip.to))
        trip={from:stop.id,y:stop.y,open:1,riding:false,protectClosing:true}
    }
    const lift=installLifts({fittedJambs:true,G,T,root:rig,base,plans,zone(){},wall,box:draw,
      liftBanks:[{id:liftId,name:'Royce Hall',xs:[liftX],z:gate,dir:-1,
        levels:plans.map(f=>f.id),singleTrip:trip,labels:{main:'1 · Orchestra',balcony:'2 · Balcony',
          humanities:'3 · Humanities',dressing:'B1 · Dressing Rooms',rehearsal:'B2 · Rehearsal'}}]})
    const accept=lift.prepareBind((x,z,d=.12)=>store.add(solid(ox+x,oz+z,.785,d/2,0,base,base+2.56,
      'smooth',{noGrip:true})),base)
    const y=lift.surface(liftX,gate+1.275)
    const car=store.add(solid(ox+liftX,oz+gate+1.275,1.38,1.275,0,base+y-.17,base+y,'smooth',{noGrip:true}))
    mounts.stage({parent,root,store,unit:{rig,lift},lift,base,car},accept,()=>{})
  }

  function flightAt(x,z){
    for(const q of stairs){
      if(Math.abs(x-q.x)>q.breadth/2||z>q.z||z<q.z-q.run)continue
      return q.y+Math.min(q.n,1+Math.floor((q.z-z)*q.n/q.run))*q.total/q.n
    }
  }
  function balconyAt(x,z){
    return bal.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  }
  function heightAt(x,z,feet){
    if(inCar(x,z))return mounts.current?.lift.surface(x,z,undefined,feet)
    const wing=wingAt(x,z,feet)
    if(wing)return wing.y
    const stair=flightAt(x,z)
    if(stair!=null&&!(feet>3.5&&Math.abs(x)<16))return stair
    if(feet>3.55&&balconyAt(x,z)){
      if(z< -24.94||x< -16)return 4.4
      return 4.4+.16*Math.min(24,1+Math.floor((z+24.94)*2/stride))
    }
    if(locate(x,z))return z<=stageFront&&Math.abs(x)<=12.36?1.09:0
  }
  function drawSeats(T,root,cube){
    const count=chairRows.reduce((n,q)=>n+q.n,0)
    const mat=new T.MeshStandardMaterial({roughness:.87})
    const mesh=new T.InstancedMesh(cube,mat,count*4)
    mesh.name=id+'/house/upholstered-seating'
    mesh.userData.glass=false;mesh.userData.lightSource=false
    const pose=new T.Object3D(),tint=new T.Color()
    let i=0
    for(const {x,z,n,pitch,y,angle} of chairRows){
      const c=Math.cos(angle),s=Math.sin(angle)
      for(let j=0;j<n;j++){
        const a=(j-(n-1)/2)*pitch
        // Aisle seats and the front row can be approached directly.
        // Stand returns through the same aisle used to sit down.
        if(origin&&(j===0||j===n-1||z===-46.72)){
          const ax=x+a*c,az=z-a*s
          const area={get inside(){
            const player=G.player,pos=player?.pos
            if(!pos||Math.abs(pos.y-origin.y-level-y)>.39)return false
            const u=pos.x-origin.x-X-ax,v=pos.z-origin.z-Z-az
            if(player.seat?.bench&&u*u+v*v<.08)return true
            const across=u*c-v*s,ahead=-u*s-v*c
            return Math.abs(ahead)<.44&&Math.abs(across)<1.36&&
              ((j===0&&across<-.54)||(j===n-1&&across>.54))||
              z===-46.72&&Math.abs(across)<.27&&ahead>.61&&ahead<1.28
          }}
          const matrix=new T.Matrix4().makeRotationY(angle+Math.PI)
          matrix.scale(new T.Vector3(.52/2.78,.48/.52,1))
          matrix.setPosition(X+ax,level+y,Z+az)
          addBench(root.parent,matrix,origin,area)
        }
        function pad(off,u,v,w,h,d,col){
          pose.position.set(x+(a+off)*c+v*s,y+u,z-(a+off)*s+v*c)
          pose.rotation.y=angle
          pose.scale.set(w,h,d);pose.updateMatrix()
          mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i++,tint.set(col))
        }
        pad(0,.25,0,pitch-.07,.46,.414,house)
        pad(0,.68,.189,pitch-.04,.55,.107,walnut)
        pad(0,.69,.117,pitch-.085,.49,.049,j%4?fabric:'#dcc198')
        pad(pitch/2-.024,.598,0,.043,.061,.41,dark)
      }
    }
    root.add(mesh)
    cube.addEventListener('dispose',function releaseSeats(){
      cube.removeEventListener('dispose',releaseSeats);mesh.dispose();mat.dispose()
    })
  }

  // Include the new fixed partitions and every door at full travel.
  review.splice(0,review.length,...fixed,...openRows)
  let origin,level,ground,last=0
  const playerHeight=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-level:0
  function sync(p){
    const [x,z,a]=pose(p,p.t),c=Math.cos(a),s=Math.sin(a)
    if(p.group){
      p.group.position.set(x,p.bottom??0,z);p.group.rotation.y=a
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
    return y<p.rows[0][4]+(p.bottom??0)&&y+1.8>(p.bottom??0)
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
      const active=mounts.current
      if(active&&G.player?.pos){
        active.lift.tick(x-X,z-Z,G.player.pos.y-active.base,true)
        active.car.top=active.base+active.lift.surface(liftX,gate+1.275)
        active.car.lo=active.car.top-.17
      }
      if(Math.abs(x-X)<=22&&Math.abs(z-Z)<71||leaves.some(p=>p.t>0))move()
    },
    blockedAt(a,b){
      const x=a-X,z=b-Z
      if(Math.abs(x)>120||Math.abs(z)>160)return false
      move()
      const feet=playerHeight()
      const f=wingAt(x,z,feet)
      if(f)return f.obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
      const floor=heightAt(x,z,feet)??0
      if((floor>3.55?upperHits:hits).some(p=>!p.slab&&p.y<floor+1.8&&p.y+p.h>floor+.13&&
        Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      if(floor>3.55&&balconyAt(x,z))return false
      for(const p of leaves){
        const [u,v,t]=pose(p,p.t),c=Math.cos(t),s=Math.sin(t)
        if(Math.abs((x-u)*c-(z-v)*s)<p.size/2&&Math.abs((x-u)*s+(z-v)*c)<.04)return true
      }
      return !locate(x,z)&&inside(h.rim[0],a,b)&&!h.rim.slice(1).some(q=>inside(q,a,b))
    },
    walkAt(a,b){
      if(level==null)return
      if(Math.abs(a-X)<w&&b-Z>=0&&b-Z<=depth)move()
      const height=heightAt(a-X,b-Z,playerHeight())
      if(height==null)return
      move()
      return level+height
    },
    mapAt(a,b,h){
      if(!origin)return
      const x=a-X,z=b-Z,r=locate(x,z),feet=h+ground(door.x,door.z)-level
      const lift=mounts.current?.lift,liftStops=lift?.stops
      const riding=lift?.ridingFrom(x,z)
      if(riding)return {name:'Royce Hall',plans,id:riding.id,room:'West Elevator',
        x,z,planAngle:0,obstacles:riding.obstacles,outline:true,liftStops}
      const f=wingAt(x,z,feet)
      if(f)return {name:'Royce Hall',plans,id:f.id,room:wingRoom(f,x,z).name,
        x,z,planAngle:0,obstacles:f.obstacles,outline:true,liftStops}
      const upper=feet>3.55&&balconyAt(x,z)
      if(upper&&feet<10.4)return {name:'Royce Hall',plans,id:bal.id,room:upper.name,
        x,z,planAngle:0,obstacles:bal.obstacles,outline:true,liftStops}
      if(!r||z>=-.2||feet<-.44||feet>Math.max(heightAt(x,z,feet)??0,0)+2.8)return
      return {name:'Royce Hall',plans,id:'main',room:r.name,x,z,planAngle:0,obstacles,outline:true,liftStops,
        reviewObstacles:()=>leaves.every(p=>p.hit&&p.group?.parent)?review:obstacles}
    },
    interior(b,kit){
      origin=kit.offset;ground=kit.ground
      const {store,solid}=kit
      level=b.base+1.22
      if(!origin||!store)return
      const ox=origin.x+X,oz=origin.z+Z,y=origin.y+level
      mountLift(kit,ox,oz,y)
      const hit=(x,z,w,d,a,t,trim=false)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+a,y+t,'smooth',trim?{noGrip:true}:{}))
      for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y,p.y+p.h,p.trim)
      hit(0,-.1,opening,.2,H,third.y)
      hit(0,-.1,opening,.2,third.y+4.2,b.eave-level)
      for(const p of leaves){
        mountAngle(p,ox,oz,y)
        const [x,z,t]=pose(p,p.t)
        p.hit=store.add(solid(ox+x,oz+z,p.size/2,.04,t,y+(p.bottom??0),y+(p.bottom??0)+p.rows[0][4],'smooth',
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
      // Hume 2017, arcade looking east and lobby beams. Original
      // painted ornament, not a transcription of Garnsey's figures.
      // https://www.lapl.org/news-stories/articles/julian-garnsey-artist-and-architectural-collaborator
      const blue='#305575',vermilion='#a34536',leaf='#cc9e48'
      for(const x of axes)for(const upper of [false,true]){
        // Four curved webs of each bay meet on the diagonal ribs.
        const bend=n=>n<=.5?.5*n:1.5*n-.5
        const v=(u,t,drop=0)=>[X+x+u*bay/2,
          level+(upper?16.84:7.765)-(upper?1.2:.54)*bend(Math.max(Math.abs(u),Math.abs(t)))-drop,Z+depth*(1+t)/2]
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
          const a=i*.5-1,c=j*.5-1
          quad(v(a,c),v(a+.5,c),v(a+.5,c+.5),v(a,c+.5),i===j||i+j===3?blue:'#365d75')
        }
        for(const side of sides)for(let j=-4;j<4;j++){
          const a=j/4,c=a+.25
          quad(v(a,a*side-.024,.025),v(c,c*side-.024,.025),
            v(c,c*side+.024,.025),v(a,a*side+.024,.025),leaf)
        }
        const polar=(i,r)=>v(Math.cos(i*Math.PI/12)*r*.68,Math.sin(i*Math.PI/12)*r,.089)
        for(let i=0;i<24;i++){
          const outer=j=>polar(j,j%2?.35:.68)
          quad(polar(i,.03),polar(i,.24),polar(i+1,.24),polar(i+1,.03),vermilion)
          quad(polar(i,.24),outer(i),outer(i+1),polar(i+1,.24),i%2?stone:leaf)
          quad(polar(i,.72),polar(i,.76),polar(i+1,.76),polar(i+1,.72),leaf)
        }
      }
      for(const z of [-1.58,-4.08,-7.5,-10.5])for(let i=-4;i<=4;i++){
        const x=X+i*opening/10,y=level+H-.381
        const p=(a,c)=>[x+a,y,Z+z+c]
        quad(p(-.48,-.126),p(.48,-.126),p(.48,.126),p(-.48,.126),vermilion)
        for(const k of [-1,0,1]){
          const u=k*.295
          quad([x+u-.13,y-.004,Z+z],[x+u,y-.004,Z+z-.106],
            [x+u+.13,y-.004,Z+z],[x+u,y-.004,Z+z+.106],k?leaf:cream)
        }
      }
      const cube=new T.BoxGeometry()
      drawSeats(T,root,cube)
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
      const release=bindVisitSlab(ground,parent,[X,Z,1,0],[[west,w,0,12.6],[-22,22,12.6,48.83]])
      const releaseStage=bindVisitSlab(ground,parent,[X,Z,1,0],[[-12.36,12.36,48.83,69.2],[-27,-22,13.7,27]])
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
        retire();release?.();releaseStage?.()
        for(const p of leaves)if(p.group?.parent===root){p.group=null;p.hit=null}
        for(const m of [wood,rail,inset,glow,clear])m.dispose()
        for(const o of root.children)if(o.isLight)o.dispose?.()
      })
      return true
    }}
}
