// Hearst Memorial Mining Building, UC Berkeley. The walkable entrance hall.
// See Davis and Robertson, WCEE paper 1636, fig. 1 for the proportions of the three bays.
// Gallery spacing follows the reported 16 ft typical floor interval. The clear
// spans, lamp positions and colours are estimates from the Berkeley Engineering
// Moore Lobby photographs and Decaseconds' Golden Bricks, May 2013.
// https://engineering.berkeley.edu/about/facilities/facility-reservations/hearst-memorial-mining-building/moore-lobby/
// https://newsarchive.berkeley.edu/news/berkeleyan/2002/09/19_hrst.html
// Local metres, +X along the entry wall toward the east, +Z to Mining Circle.
import {DoubleSide,Vector4} from 'three';
import {glazing} from './glazing.js';
import {t} from '../i18n.js';
import {G} from '../core.js';
import {miniature} from './miniatures.js';

const {PI,sin,cos,sqrt,abs,max}=Math;
import {installLifts} from './libraryLifts.js';
import {mining,mooreLift} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';
const {h:H,r:R,pitch,side,interval}=mining;
const globeHeight=7.92,bulbDrop=.866,bulbPitch=.62;
const lampOutput=()=>.09+.49*Math.min(1,Math.max(0,G.env.night||0));
const iron=0x33413e,steel=0x637870,light=0x9aaba0,shade=0x495b54;
const gold=0xa77540,wood=0x5c361f,umber=0x41291d,glass=0xc6dbe0;
const bricks=[0xb07849,0xb98252,0xab734b,0xc08b58,0xad7548];
const tile=[0xdcc499,0xe2cfa7,0xd1b58b,0xe9d6ac,0xd7bc94];
const floor=[0xb18b6e,0xb99171,0xc19979,0xbf946b,0xcaa381,0xab8569];
// Local occlusion at edges modulates the shared scene lighting.
function tint(c,amount){
  return Math.round((c>>16)*amount)*65536+Math.round(((c>>8)&255)*amount)*256+Math.round((c&255)*amount);
}
const source='https://newsarchive.berkeley.edu/news/berkeleyan/2002/09/19_hrst.html';
const artist='John Galen Howard';
const common={artist,source,year:1907,type:'architecture',
  credits:[{id:'john-galen-howard',name:artist,role:'architect',creator:true,aliases:[],source}]};

// A flat patch uses the room's existing vertex buffer. The kit's first
// triangle advances through rows before columns.
function face(k,a,b,c,d,col){
  k.surface(1,1,(u,v)=>[...(u?(v?c:d):(v?b:a)),col],false);
}
function strip(k,x,y,z,w,d,col){
  face(k,[x,y,z],[x,y,z+d],[x+w,y,z+d],[x+w,y,z],col);
}
function paving(k,walkIn){
  const cut=walkIn ? .09 : 0;
  k.box(0x85674d,0,-.071,-cut/2,H*2+.18,.14,R*2+.18-cut);
  // Interlocking four-to-one pavers. Their centre lines run at 45 degrees.
  const unit=.123,project=(i,j)=>[(i+j)*unit,.001,walkIn?Math.min(R,(j-i)*unit):(j-i)*unit];
  for(let row=-25;row<=25;row++)for(let band=-14;band<=13;band++){
    const i=4*band-row,j=4*band+row;
    function paver(a,b,w,d){
      if(walkIn&&(b-a-w)*unit>=R)return;
      const e=.032;
      const [x,,z]=project(a+w/2,b+d/2);
      const edge=max(0,max(abs(z)-2.3,abs(x)-9.6));
      const col=tint(floor[abs(13*a+7*b+3*a*b+2*b*b)%floor.length],1-.066*edge-(z<0?.049:0));
      face(k,project(a+e,b+e),project(a+e,b+d-e),project(a+w-e,b+d-e),project(a+w-e,b+e),col);
    }
    paver(i,j,4,1);paver(i+4,j,1,4);
  }
  for(const s of [-1,1]){
    strip(k,-H,.004,s*3.2-.086,H*2,.172,0x9c8065);
    strip(k,-H,.005,s*3.2-.018,H*2,.036,0xe1c198);
  }
  for(const x of [-pitch,0,pitch]){
    strip(k,x-.51,.006,-.51,1.02,1.02,0x8a715c);
    strip(k,x-.485,.008,-.485,.97,.97,0xd8c9ad);
    for(const s of [-1,1])strip(k,x-.48,.01,.45*s,.96,.012,0xeddebf);
  }
}

// Spherical triangular corners carry a circular lantern over a square bay.
// Winding faces the viewer underneath. The Journal also exposes the outside.
// The hanging shades and the bulbs under the steel galleries share one
// draw. Leave the leadwork, brass, supports and every other surface under
// the global light. No individual point lights or added shadow passes.
function lobbyLights(group){
  const kit=miniature(),fixtures=[];
  let first=0;
  function lamp(id,kind,position,level,columns,rows,shape){
    const count=6*columns*rows;
    fixtures.push({id:'moore/'+id,kind,position,level,first,count,glass:kind==='pendant'?true:null,
      lightSource:true,estimated:true,control:'room',group:'moore-hall'});
    first+=count;
    kit.surface(columns,rows,shape);
  }
  function install(){
    const lights=kit.mesh(group),m=lights.material;
    lights.name='Moore Lobby · lamps';
    Object.assign(lights.userData,{ids:fixtures.map(f=>f.id),lightSource:true,fixtures,
      revision:'moore-lamps-2',training:false});
    m.emissive.setHex(0xffe6ba);
    m.customProgramCacheKey=()=> 'moore-lamps-2';
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;');
    };
    lights.onBeforeRender=()=>{
      m.emissiveIntensity=lampOutput();
    };
  }
  return {lamp,install};
}

// In Berkeley Engineering's HMMB atrium photograph, the light beneath
// the green glass is centred on the pale floor insets. A second, warmer
// band follows the ironwork. Only this room's opaque surfaces receive it.
// Use the nearest lamp on each repeated span, with an analytic falloff
// for its neighbours. Work per vertex is independent of fixture count.
function galleryLight(room){
  const mat=room.material,power={value:lampOutput()};
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  const before=room.onBeforeRender;
  room.onBeforeRender=function(...args){
    before?.apply(this,args);
    power.value=lampOutput();
  };
  mat.customProgramCacheKey=()=>key+'|moore-spill-2';
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.uniforms.moorePower=power;
    shader.vertexShader=`
      varying vec2 mooreLight;
      float mooreRow(float a,float d,float y,float run,float n){
        float gap=run/n;
        float u=(clamp(floor((a+.5*run)/gap),0.,n-1.)+.5)*gap-.5*run;
        vec3 q=vec3(a-u,d,y);
        float r=dot(q,q);
        // The floor above the lamps intercepts their upward spill.
        float reach=(1.-smoothstep(.37,.68,y))*(1.-smoothstep(4.05,4.76,-y));
        return reach*(.14/(1.+.35*r)+.31/(1.+4.0*r));
      }
    `+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      {
        vec3 p=position;
        float bay=clamp(floor(p.x/${pitch.toFixed(4)}+.5),-1.,1.)*${pitch.toFixed(4)};
        float level=clamp(floor((p.y+.23)/${interval.toFixed(4)})+1.,1.,2.);
        float dy=p.y-level*${interval.toFixed(4)}+${bulbDrop.toFixed(4)};
        float row=mooreRow(p.x-bay,abs(p.z)-${side.toFixed(4)},dy,
          ${pitch.toFixed(4)},${Math.round(pitch/bulbPitch)}.);
        row+=mooreRow(p.z,abs(p.x)-${(1.5*pitch).toFixed(4)},dy,
          ${(side*2).toFixed(4)},${Math.round(side*2/bulbPitch)}.);
        vec3 d=p-vec3(bay,${globeHeight.toFixed(4)},0.);
        float aperture=(1.-smoothstep(2.76,3.43,abs(p.z)))*
          (1.-smoothstep(10.1,10.62,abs(p.x)));
        float shade=(1.-smoothstep(.05,2.0,d.y))*
          (.12/(1.+.22*dot(d,d))+.19*aperture/(1.+.29*dot(d.xz,d.xz)));
        float inside=(1.-smoothstep(5.76,5.94,abs(p.z)))*
          (1.-smoothstep(13.01,13.24,abs(p.x)))*step(-.02,p.y);
        mooreLight=inside*vec2(row,shade);
      }
    `);
    shader.fragmentShader='uniform float moorePower; varying vec2 mooreLight;\n'+
      shader.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec3 nearby=mooreLight.x*vec3(1.,.68,.33)+mooreLight.y*vec3(.94,1.,.71);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*moorePower*min(nearby,vec3(.41));
      `);
  };
  Object.assign(room.userData,{glass:false,lightSource:false,receivesFixtureGroup:'moore-hall'});
}

function vault(k,x,windows,lights){
  const a=pitch*.5,base=9.94,rad=2.80;
  const rise=r=>base+sqrt(max(0,2*a*a-r*r)),rim=rise(rad);
  function band(y,r,h,c){
    k.surface(48,1,(u,v)=>[x+r*cos(-u*2*PI),y+h*v,r*sin(-u*2*PI),c]);
  }
  function ring(y,r,w,c){
    k.surface(48,1,(u,v)=>[x+(r-v*w)*cos(-u*2*PI),y,(r-v*w)*sin(-u*2*PI),c]);
  }
  k.surface(64,16,(u,v)=>{
    const t=-2*PI*u,cs=cos(t),sn=sin(t);
    const r=a/max(abs(cs),abs(sn))*(1-v)+rad*v;
    const i=Math.round(u*64),j=Math.round(v*16);
    return [x+cs*r,rise(r),sn*r,tint(tile[(i*7+j*3+i*j)%5],.82+.18*v)];
  });
  for(let b=0;b<4;b++){
    // The edge of the adjacent barrel is the same arc as the square opening.
    const turn=b*PI/2;
    for(let j=0;j<22;j++){
      const pt=t=>{
        const z=a*cos(t),h=a*sin(t);
        return [x+a*cos(turn)-z*sin(turn),base+h,a*sin(turn)+z*cos(turn)];
      };
      k.rod(0xb18c5f,pt(PI*j/22),pt(PI*(j+1)/22),.036);
    }
  }
  // Shallow opal skylight with radial glazing bars and a ventilated drum.
  const dome=(u,v)=>{
    const t=-2*PI*u,r=rad*cos(v*PI/2);
    return [x+r*cos(t),rim+.32+1.29*sin(v*PI/2),r*sin(t)];
  };
  const canopy=(u,v)=>[...dome(u,v),v>.42?0xfffdf3:0xe6eff3];
  if(windows)windows.surface('lantern/'+x,48,9,canopy);
  else k.surface(48,9,canopy);
  ring(rim-.05,rad+.13,.27,light);
  ring(rim+.291,rad+.1,.22,steel);
  band(rim-.06,rad-.12,.064,shade);
  band(rim+.26,rad-.112,.066,iron);
  band(rim-.042,rad+.115,.34,iron);
  for(let i=0;i<36;i++){
    const point=(j,dy)=>[x+(rad-.075)*cos(j*PI/18),rim+dy,(rad-.075)*sin(j*PI/18)];
    for(const s of [0,1])k.rod(light,point(i,s*.31-.02),point(i+1,(1-s)*.31-.02),.027);
  }
  for(let i=0;i<24;i++)k.surface(1,9,(u,v)=>{
    const [a,b,c]=dome((i+.058*u)/24,v);
    return [x+(a-x)*.994,b-.009,c*.994,shade];
  },false);
  k.rod(iron,[x,rim+1.49,0],[x,rim+1.61,0],.185);
  // Three suspended, leaded green-glass globes, one under each skylight.
  const y=globeHeight;
  k.rod(iron,[x,y+.62,0],[x,rim+1.5,0],.029);
  for(const [dy,r,h,c] of [[.44,.28,.085,iron],[.53,.23,.08,gold],[.6,.14,.1,iron],
    [.68,.075,.1,shade],[-.52,.095,.13,iron],[-.61,.04,.08,gold]]){
    k.rod(c,[x,y+dy-h/2,0],[x,y+dy+h/2,0],r);
  }
  function globe(u,v){
    const d=(v-.5)*PI,t=u*2*PI,r=.487*cos(d);
    return [x+r*cos(t),y+.508*sin(d),r*sin(t)];
  }
  const shadeGlass=(u,v)=>[...globe(u,v),v<.24?0x8bb39a:v<.68?0xd3e5b9:0xb4d9bb];
  if(lights)lights.lamp('pendant/'+x,'pendant',[x,y,0],'3',24,12,shadeGlass);
  else k.surface(24,12,shadeGlass);
  function lead(u,v){
    const [a,b,c]=globe(u,v);
    return [x+(a-x)*1.013,y+(b-y)*1.013,c*1.013,shade];
  }
  for(let i=0;i<12;i++)k.surface(1,12,(u,v)=>lead((i+u*.077)/12,v),false);
  for(let i=1;i<8;i++)k.surface(24,1,(u,v)=>lead(u,(i+v*.085)/8));
}

// A complete gallery panel. Local positive Z is toward the hall.
function panel(k,x,y,z,width,angle,lights){
  const c=cos(angle),s=sin(angle),p=(a,b,d)=>[x+c*a+s*d,y+b,z-s*a+c*d];
  function block(col,a,b,d,w,h,t,tilt=0){
    k.box(col,...p(a,b,d),w,h,t,0,angle,tilt);
  }
  block(shade,0,-.058,0,width,.116,.176);
  block(light,0,.036,.01,width,.07,.136);
  block(iron,0,-.69,0,width,.11,.173);
  block(steel,0,-.642,.034,width,.047,.155);
  block(iron,0,.955,0,width,.095,.14);
  block(light,0,1.012,0,width,.042,.164);
  block(steel,0,.192,0,width,.038,.061);
  const braces=Math.round(width/bulbPitch),l=width/braces;
  for(let j=0;j<braces;j++){
    const a=(j+.5)*l-width/2;
    for(const side of [-1,1])
      block(side>0?steel:light,a,-.38,side*.024,Math.hypot(l,.55),.058,.057,side*Math.atan2(.55,l));
    block(steel,a,-.76,0,.098,.126,.092);
    if(lights){
      const position=p(a,-bulbDrop,0),level=String(1+Math.round(y/interval));
      lights.lamp('bulb/'+level+'/'+x+'/'+z+'/'+j,'bulb',position,level,6,4,(u,v)=>{
        const t=u*2*PI,d=(v-.5)*PI,r=.092*cos(d);
        return [position[0]+r*cos(t),position[1]+.105*sin(d),position[2]+r*sin(t),v>.7?0xffde86:0xfff8d7];
      });
    }else{
      k.bead(0xffde86,...p(a,-bulbDrop,0),.092,.105,.092);
      k.bead(0xfff8d7,...p(a,-.874,.036),.074);
    }
  }
  const bars=Math.round(width/.155);
  for(let j=0;j<bars;j++){
    const a=width*((j+.5)/bars-.5);
    block(steel,a,.492,0,.037,.851,.044);
    if(j%2===0)block(light,a,.811,0,.065,.12,.072);
    if(j%5===0)block(iron,a,.48,-.015,.061,.941,.084);
  }
}

function pillar(k,x,z,top){
  k.box(iron,x,top/2,z,.156,top,.193);
  for(const s of [-1,1])k.box(steel,x,top/2,z+.1*s,.235,top,.035);
  for(const y of [0,interval,interval*2]){
    if(y>top+.1)continue;
    for(const [d,w,h,c] of [[.09,.29,.18,shade],[.195,.25,.04,light],[-.19,.28,.38,steel],[-.408,.246,.065,iron]]){
      if(y+d>0&&y+d<top)k.box(c,x,y+d,z,w,h,w);
    }
    if(y>0)for(const s of [-1,1])for(const dx of [-.075,.075])
      k.bead(0x849582,x+dx,y-.253,z+.148*s,.023);
  }
}

function galleries(k,barrier,walkIn,windows,lights){
  // Shallow side vaults clear the upper walkway at the springing line.
  // Keep the higher semicircular opening beneath the original pendentive.
  const archHeight=t=>walkIn?12.12+1.32*sin(t):9.94+3.5*sin(t);
  function spandrel(point,reverse){
    k.surface(24,1,(u,v)=>{
      const a=PI*(reverse?1-u:u),[x,z]=point(3.5*cos(a));
      return [x,v?archHeight(a):9.94+3.5*sin(a),z,0xab7846];
    },false);
  }
  for(const s of [-1,1])for(const a of [-1.5,-.5,.5,1.5]){
    const x=a*pitch,z=s*side;
    pillar(k,x,z,10.03);
    barrier(x,z,.29,.29);
  }
  for(const y of [interval,interval*2])for(const s of [-1,1]){
    const width=R-side;
    k.box(0x90806b,0,y-.126,s*(side+width*.5),2*H,.245,width);
    k.box(0x877a64,s*(H+10.5)/2,y-.126,0,H-10.5,.245,2*side);
    for(const a of [-1,0,1]){
      panel(k,a*pitch,y,s*side,pitch,s<0?0:PI,lights);
      k.box(iron,a*pitch,y-.283,s*(side+width*.5),.146,.196,width);
    }
    panel(k,10.5*s,y,0,side*2,-s*PI/2,lights);
  }
  for(const x of [-7,0,7]){
    vault(k,x,windows,lights);
    for(const s of [-1,1]){
      // Transverse brick barrels continue the pendentives to the long walls.
      if(walkIn)spandrel(d=>[x+d,s*3.5],s>0);
      k.surface(24,6,(u,v)=>{
        const theta=PI*u,z=s>0?3.5+v*2.42:-5.92+v*2.42;
        return [x+3.5*cos(theta),archHeight(theta),z,bricks[(Math.round(24*u)+Math.round(6*v))%5]];
      },false);
    }
  }
  if(walkIn)for(const s of [-1,1])spandrel(d=>[s*10.5,d],s<0);
  for(const s of [-1,1])k.surface(24,6,(u,v)=>{
    const theta=PI*u,x=s>0?13.22-v*2.72:-10.5-v*2.72;
    return [x,archHeight(theta),3.5*cos(theta),bricks[(Math.round(24*u)+Math.round(6*v))%5]];
  },false);
}

// The two gallery decks are 16 ft apart. The pale runs behind the north
// arches are visible in the lobby photographs. Their 27 risers, mirrored
// return routes and landing widths are an estimate for this playable slice.
function circulation(k,barrier,solid){
  const {box,rod}=k;
  // Full galleries around an open central well. Guard limits extend above
  // the visible handrail to keep a jump from dropping into the hall.
  for(const y of [interval,2*interval])for(const s of [-1,1]){
    solid(0,s*(side+R)/2,2*H,R-side,0,y-.25,y);
    solid(s*(H+10.5)/2,0,H-10.5,2*side,0,y-.25,y);
    barrier(0,s*(side+.10),21,.34,0,y-.08,y+2.75);
    barrier(s*10.5,0,.145,2*side,0,y-.08,y+2.75);
  }

  // Behind the arches two stairways rise inward from the side bays
  // to a shared landing. The first balcony is also the cross-passage to
  // the second pair. Keep the upper floor out of each stairwell.
  const {rear,inner,outer,limit}=mining;
  const run=outer-inner,tread=run/27;
  const z=-R-rear*.5,depth=rear-.42;
  // Keep the west lift return open beyond the stair cheek.
  const west=mooreLift.face;
  box(0x735036,(H-west)/2,7.42,-R-rear-.07,H+west,15.12,.16);
  box(0x8b704f,0,13.76,z,2*H,.14,rear+.08);
  for(const s of [-1,1]){
    for(const b of [-1,1])box(0xa9997f,s*11.85,12.18,b*4.54,2.72,.11,2.75);
    box(0x805533,s*(H+.091),7.58,z,.18,15.3,rear);
    box(0x805533,s*(limit+.08),6.83,z,.18,13.85,rear);
    barrier(s*limit,z,.14,rear);
    // Passage at the foot of the stair and across the landing only.
    const jamb=s<0?west:H;
    barrier(s*(jamb+8.97)/2,-R,jamb-8.97,.21);
    barrier(s*(outer+inner)/2,-R,run,.21);
    barrier(s*(outer+8.97)/2,-R,8.97-outer,.21,0,2*interval-.3);
  }
  barrier(0,-R,inner*2,.21,0,-.15,interval-.3);
  function landing(x,y,w){
    // https://odac.berkeley.edu/wayfinding/campus-buildings/hearst-memorial-mining-building
    // Undated, consulted 2026. Hall-end stairs: confidence 2. Bearing
    // dimensions, joint spacing and stone colours: estimates (confidence 1).
    box(0x756959,x,y-.16,z,w,.224,rear);
    // Replace raised seam boxes with flush joints in the walking surface.
    const course=rear/6;
    for(let i=0;i<6;i++){
      const start=z-rear/2+i*course,joint=i ? .012 : 0;
      if(joint)strip(k,x-w/2,y,start,w,joint,0x958670);
      strip(k,x-w/2,y,start+joint,w,course-joint,i%2 ? 0xc5b699 : 0xccbea4);
    }
    for(const b of [-1,1]){
      const end=x+b*w/2,rim=z+b*rear/2;
      face(k,[end,y-.048,z-b*rear/2],[end,y,z-b*rear/2],
        [end,y,z+b*rear/2],[end,y-.048,z+b*rear/2],0xb6a68c);
      face(k,[x-b*w/2,y-.048,rim],[x+b*w/2,y-.048,rim],
        [x+b*w/2,y,rim],[x-b*w/2,y,rim],0xb6a68c);
      // Seat both incoming flights at the centre and the inward edge
      // of each outer landing. Span the well to the rear masonry.
      if(x*b<=0)box(0x65594d,end-b*.07,y-.299,z,.30,.168,rear+.04);
    }
    solid(x,z,w,rear,0,y-.272,y);
    box(0x98724a,x,y+1.45,z-rear/2+.018,w,.82,.06);
    box(0xeadbb1,x,y+1.48,z-rear/2+.062,w-.24,.56,.051);
    box(iron,x,y+1.9,z-rear/2+.08,w,.047,.111);
  }
  for(const y of [0,interval]){
    landing(0,y+interval,inner*2);
    for(const s of [-1,1]){
      landing(s*(limit+outer)/2,y,limit-outer);
      const at=t=>s*(outer-run*t),level=t=>y+interval*t;
      const ramp=x=>level(Math.min(1,max(0,(outer-s*x)/run)));
      // Each short contact segment shares one analytical slope. Limiting
      // the underside to its own stretch leaves the lower flight clear.
      for(let i=0;i<6;i++)solid(at((i+.5)/6),z,run/6,rear,0,
        level(i/6)-.28,level((i+1)/6),ramp);
      const angle=-s*Math.atan2(interval,run);
      box(0x796b5d,at(.5),level(.5)-.19,z,Math.hypot(run,interval),.16,depth,0,0,angle);
      for(let j=0;j<27;j++){
        const x=at((j+.5)/27),h=level((j+.5)/27);
        box(0x8f8477,x,h-.114,z,tread+.004,.214,depth);
        box(j%2?0xcac0ad:0xd2c6b2,x,h-.017,z,tread+.024,.048,depth+.018);
        box(0x716452,x+s*(tread/2-.023),h+.009,z,.034,.008,depth);
      }
      for(const b of [-1,1]){
        const edge=z+b*(depth/2-.054);
        const p=(f,h)=>[at(f),level(f)+h,edge];
        for(let j=0;j<=27;j++){
          const f=j/27,post=!(j%9);
          box(post?iron:steel,...p(f,.453),post ? .064 : .033,.968,post ? .064 : .033);
          if(post){
            box(light,...p(f,.815),.093,.078,.093);
            k.bead(gold,...p(f,.975),.063);
          }
        }
        rod(iron,p(0,-.115),p(1,-.115),.083);
        rod(light,p(0,.18),p(1,.18),.022);
        rod(iron,p(0,.93),p(1,.93),.046);
        rod(0xb58850,p(0,.971),p(1,.971),.026);
      }
    }
  }
}

// North wall openings reveal the marble stairs.
function walls(k,barrier,walkIn,windows){
  const {box,rod}=k;
  const dark=0x392921,oak=0x724629;
  const landing=2*interval;
  // Faces on a long wall. Positive side faces the atrium from the north.
  function onWall(x,y,z,s,w,h,d,c){
    box(c,x,y,z+s*d/2,w,h,d);
  }
  function arch(x,y,z,s,r,c,w){
    for(let j=0;j<28;j++){
      const a=j*PI/28+.004,b=(j+1)*PI/28-.004;
      const p=(t,d)=>[x+d*cos(t),y+d*sin(t),z];
      const q=[p(a,r),p(a,r+w),p(b,r+w),p(b,r)];
      if(s<0)q.reverse();
      face(k,...q,j%4===1?c:bricks[(j*7)%5]);
    }
  }
  function doors(x,y,z,s,w,h){
    const fill=(dx,dy,d,b,a,c)=>onWall(x+dx,y+dy,z+s*d,s,b,a,.046,c);
    fill(0,h/2,0,w+.21,h+.12,dark);
    for(const m of [-1,1]){
      const a=m*w*.247;
      fill(a,h/2,.06,.48*w,h,wood);
      fill(a,h*.264,.119,.37*w,.376*h,oak);
      fill(a,h*.695,.119,.37*w,.428*h,s<0?0xaec9d4:0x342f2c);
      fill(a,h*.695,.167,.046,.44*h,umber);
      fill(a,h*.695,.17,.39*w,.047,umber);
      fill(.093*m,h*.423,.206,.047,.37,0xc39758);
    }
  }
  // Model the stretcher bond on the four room walls. Keep the joints
  // in the material boundary rather than thousands of solid brick boxes.
  const unit=.367,course=.151;
  for(const s of [-1,1]){
    const z=s*R;
    const opening=walkIn&&s===1;
    // The exterior supplies the door. Cut the backing and every masonry
    // course back to the clear jambs so the approach remains visible.
    if(opening){
      const width=H+.2-1.2;
      // Survey vertex 6 recedes ~.18 m behind the 5–7 chord. The
      // lining must stay behind z=5.99 even there. Keep the inward
      // brick courses at 5.897 and their window cut in the same frame.
      for(const hand of [-1,1])box(0x855837,hand*(1.2+width/2),7.57,z+.032,width,15.3,.056);
      box(0x855837,0,(2.76+15.22)/2,z+.032,2.4,15.22-2.76,.056);
    }else if(!walkIn)box(0x855837,0,7.57,z+s*(s<0?2.21:.10),2*H+.4,15.3,.17);
    box(0x805533,s*(H+.091),7.58,0,.18,15.3,2*R+.3);
    const pt=(x,y)=>[x,y,z-s*.003];
    const end=(a,y)=>[s*(H-.005),y,a];
    function row(a,y,u,c,point,flip){
      const quad=[point(a,y),point(a+u,y),point(a+u,y+course-.012),point(a,y+course-.012)];
      if(flip)quad.reverse();
      face(k,...quad,c);
      if(walkIn&&s<0&&point===pt&&a>-10&&a<10){
        const rear=quad.reverse().map(([x,y,z])=>[x,y,z-.16]);
        face(k,...rear,tint(c,.82));
      }
    }
    for(let j=0;j<90;j++){
      const y=j*course;
      for(let i=-36;i<=36;i++){
        const x=(i-.5*(j%2))*unit;
        const color=bricks[abs(i*13+j*7+i*i+j*i+Math.floor(i*j*.073))%5];
        const col=tint(color,.89-.17*max(0,(y%interval)-3.66)+.07*(s+1)*.5);
        if(i>=-16&&i<=16)row(x,y,unit-.012,col,end,s<0);
        if(walkIn&&s<0&&x< -mooreLift.face){
          const right=x+unit-.012;
          if(right> -mooreLift.face)row(-mooreLift.face,y,right+mooreLift.face,col,pt,false);
          continue;
        }
        // Recess the northern staircase passages behind the face brick.
        if(s<0&&(y<landing||walkIn&&abs(x)<1.8)){
          const u=Math.round(x/7),dx=x+unit*.5-u*7;
          const a=y<landing?y%interval:y-landing,r=y>=landing?1.46:u===0?2:2.23;
          if(abs(u)<=1&&Math.hypot(dx,max(0,a-1.98))<r)continue;
        }
        if(opening&&y<2.76){
          const right=x+unit-.012;
          if(x< -1.2)row(x,y,Math.min(-1.2,right)-x,col,pt,true);
          if(right>1.2)row(Math.max(1.2,x),y,right-Math.max(1.2,x),col,pt,true);
        }else row(x,y,unit-.012,col,pt,s>0);
      }
    }
    if(!opening)box(umber,0,11.79,z+s*.14,H*2,.21,.24);
    box(umber,s*(H-.02),.144,0,.14,.288,R*2);
    // Segmental-arched double doors in the end walls.
    for(const y of [0,interval,landing]){
      box(umber,s*(H-.044),y+1.28,0,.096,2.56,2.21);
      for(const m of [-1,1]){
        box(oak,s*(H-.116),y+1.235,.495*m,.091,2.47,.957);
        for(const dy of [.575,1.72])box(wood,s*(H-.171),y+dy,.495*m,.051,.93,.743);
        box(gold,s*(H-.214),y+1.05,.122*m,.049,.245,.049);
      }
      for(let j=-7;j<=7;j++){
        const a=.073*j;
        box(bricks[(j+8)%5],s*(H-.076),y+.54+2.12*cos(a),2.12*sin(a),.17,.204,.154,-a);
      }
    }
  }
  barrier(H-.12,0,.27,2.6);
  barrier(-H+.12,0,.27,2.6);
  if(!walkIn)barrier(0,-R+.077,2*H,.23);
  box(0x59402f,0,15.74,walkIn?-.075:0,2*H+.6,.19,2*R+(walkIn?.2:.35));
  for(const m of [-1,0,1]){
    const x=m*7;
    for(const y of walkIn&&!m?[0,interval,landing]:[0,interval]){
      const rad=y===landing?1.46:m?2.23:2;
      const reveal=walkIn ? .19 : 1.45;
      arch(x,y+1.98,-R+.02,1,rad-.117,0x995b39,.363);
      for(const a of [-1,1]){
        box(0x704324,x+a*rad,y+.99,-R-(walkIn ? .055 : .52),.22,1.98,walkIn ? .25 : 1.35);
        box(0xc28855,x+a*rad,y+.99,-R+.034,.191,1.98,.15);
      }
      // A dark reveal on the underside of the brick soffit.
      k.surface(24,1,(u,v)=>[x+(rad-.11)*cos(PI*u),y+1.98+
        (rad-.11)*sin(PI*u),-R+.01+(v-1)*reveal,0x68402c],false);
      if(walkIn){
        if(!m&&y===0)doors(0,0,-R-.27,1,3.48,2.85);
      }else if(m){
        const stair=y===0?-m:m;
        for(let n=0;n<26;n++){
          const a=x+stair*(n-12.5)*.227,h=y+(n+1)*.175;
          box(0x847c6e,a,h-.098,-R-1.03,.23,.19,1.49);
          box(0xbfb4a1,a,h-.022,-R-1.04,.252,.049,1.56);
          box(shade,a,h-.313,-R-.27,.231,.43,.06);
          box(steel,a,h+.415,-R-.25,.037,.865,.039);
        }
        rod(iron,[x-2.84*stair,y+1,-R-.25],[x+2.84*stair,y+5.375,-R-.25],.046);
      }else doors(0,y,-R-2.06,1,3.48,2.85);
    }
    // South façade windows seen from inside. The radial fan and inner
    // wooden archivolt remain visible behind the dark gallery columns.
    if(windows)continue;
    const z=R-.044,cy=9.99,r=3.085;
    box(glass,x,(cy+3.38)/2,z,2*r,cy-3.38,.035);
    k.surface(28,1,(u,v)=>[x+r*(1-v)*cos(u*PI),cy+r*(1-v)*sin(u*PI),z,0xe6eff2],false);
    arch(x,cy,z-.049,-1,r,0xbb8154,.373);
    for(const q of [r,2.135]){
      for(let i=0;i<24;i++){
        const endpoint=j=>[x+q*cos(j*PI/24),cy+q*sin(j*PI/24),z-.069];
        rod(wood,endpoint(i),endpoint(i+1),.084);
      }
    }
    for(let j=0;j<=10;j++){
      const a=j*PI/10;
      rod(wood,[x+2.12*cos(a),cy+2.12*sin(a),z-.071],
        [x+r*cos(a),cy+r*sin(a),z-.071],.066);
    }
    for(let j=-3;j<=3;j++)box(wood,x+j*r/3,(cy+3.38)/2,z-.072,.095,cy-3.38,.121);
    for(let j=0;j<=4;j++)box(wood,x,3.38+(cy-3.38)*j/4,z-.08,2*r,.116,.15);
    if(!m){
      if(!walkIn){
        doors(0,0,R-.068,-1,3.65,2.94);
        barrier(0,R-.14,4,.346);
      }
    }else for(const j of [-1,0,1]){
      const q=x+1.788*j;
      box(wood,q,1.954,z-.06,1.71,2.363,.14);
      box(0xa6b7b9,q,1.947,z-.14,1.526,2.136,.057);
      box(wood,q,1.947,z-.196,.045,2.2,.055);
      box(wood,q,2.113,z-.197,1.54,.058,.056);
    }
  }
}

// Use exactly the spacing, spring line and radii of the three surveyed
// facade bays, including the smaller ground-floor sashes. In the room
// frame the outside wall is at R + .64 - .36, behind the entrance datum.
export function windows(group,door){
  const {step,r,spring}=door?.glazing??{step:9.263,r:3.025,spring:8.81};
  const sill=3.33,low=sill-1.48;
  const w=glazing(group,`
    if(p.z>5.835&&p.z<6.54&&abs(p.x)<13.0){
      float dx=abs(p.x)-step(0.5*dims.x,abs(p.x))*dims.x;
      vec2 q=vec2(dx,max(0.,p.y-dims.y));
      if(p.y>3.345&&dot(q,q)<dims.z*dims.z)discard;
    }
    if(p.z>5.81&&p.z<6.86&&abs(abs(p.x)-1.5)<.158&&abs(p.y-1.97)<.696)discard;
    if(p.z>5.81&&p.z<6.665&&abs(p.x)>5.0&&abs(p.y-1.85)<.753){
      float dx=abs(abs(p.x)-dims.x);
      if(min(dx,abs(dx-.57*dims.z))<.198*dims.z)discard;
    }
    if(p.y>15.61&&p.y<21.6&&abs(p.z)<2.66){
      vec2 q=vec2(abs(p.x)-7.0*step(3.5,abs(p.x)),p.z);
      if(dot(q,q)<7.0756)discard;
    }`,new Vector4(step,spring,r,0));
  const install=w.install;
  w.install=room=>{
    if(room)galleryLight(room);
    // Compose the existing window cuts after the room lighting hook.
    install(room);
  };
  w.limit([-13,1,5.8],[13,13.6,6.88]);
  w.limit([-9.72,15.54,-2.75],[9.72,21.62,2.75]);
  const {frame:k,surface,pane}=w,{box,rod}=k;
  // The original pair spans 3.66 m. The moving leaves occupy only the
  // middle 2.4 m. Keep the remaining glass beside each jamb as a sidelight.
  for(const sign of [-1,1]){
    const x=sign*1.5;
    pane('south/sidelight/'+sign,x,1.27,2.67,6.73,.32);
    for(const t of [-1,1]){
      box(wood,x+.164*t,1.97,6.34,.035,1.415,1.03);
      box(wood,x,1.97+.695*t,6.34,.36,.036,1.03);
    }
  }
  for(const m of [-1,0,1]){
    const x=m*step,z=R-.068;
    pane("south/"+m+"/upper",x,sill,spring,6.28,r*2);
    surface("south/"+m+"/fanlight",32,1,(u,v)=>[x+r*v*cos(u*PI),spring+r*v*sin(u*PI),6.28,0xb8d6e0],false);
    const arc=(a,q,d)=>[x+q*cos(a),spring+q*sin(a),d];
    // Line the depth of the reveal. Keep the outer bronze grille.
    for(const sign of [-1,1]){
      box(wood,x+sign*r,(spring+sill)/2,6.19,.119,spring-sill,.72);
      box(gold,x+sign*(r-.062),(spring+sill)/2,z,.032,spring-sill,.053);
    }
    box(wood,x,sill,6.18,r*2,.11,.75);
    k.surface(32,1,(u,v)=>[...arc(PI*u,r,5.84+.7*v),umber],false);
    for(const q of [r,r*.68])for(let j=0;j<32;j++)
      rod(wood,arc(j*PI/32,q,z),arc((j+1)*PI/32,q,z),.073);
    for(let j=0;j<=10;j++)rod(wood,arc(j*PI/10,r*.68,z),arc(j*PI/10,r,z),.042);
    for(let j=-3;j<=3;j++)
      box(wood,x+j*r/4,(spring+sill)/2,z,.072,spring-sill,.086);
    for(let j=0;j<=3;j++)box(wood,x,sill+(spring-sill)*j/3,z,2*r,.097,.11);
    if(m)for(const j of [-1,0,1]){
      const a=x+.57*r*j,b=.20*r;
      pane("south/"+m+"/sash/"+j,a,low-.76,low+.76,6.32,b*2);
      for(const t of [-1,1]){
        box(wood,a+t*b,low,6.2,.092,1.63,.79);
        box(wood,a,low+.76*t,6.2,2*b,.094,.79);
      }
      box(wood,a,low,z,.047,1.51,.047);
      box(wood,a,low+.24,z,2*b,.057,.07);
      box(gold,a,low-.79,z,2*b+.19,.04,.22);
    }
    // The room ceiling and roof have different heights. Line the well
    // above each glazed dome so low sightlines cannot see into the attic.
    k.surface(48,1,(u,v)=>[m*pitch+2.663*cos(-2*PI*u),15.43+5.7*v,
      2.663*sin(-2*PI*u),0x877562]);
  }
  return w;
}

// Shared map convention is (west, north), kit convention (east, south).
// Rotate the existing lift kit so its sliding leaves face the west corridor.
// BEP_HMMB2017.pdf pp.16–19. Only the landing below the entrance is modeled.
export function westLift(T,root,kit,barrier,base,plans){
  const {face,z,end,levels,id}=mooreLift;
  const origin=mining.lead+R,back=mining.lead+2*R,turn=back+mining.rear;
  const housing=new T.Group();
  housing.rotation.y=-PI/2;housing.position.z=origin;root.add(housing);
  const box=(u,y,v,w,h,d,c)=>kit.box(c,-v,y,origin+u,d,h,w);
  function wall(u,y,v,w,h,d,c){
    box(u,y+h/2,v,w,h,d,c);
    barrier(-v,origin+u,d,w,0,y,y+h);
  }
  const car=installLifts({T,root:housing,wall,box,zone:()=>{},plans,base,
    liftBanks:[{id,name:'West elevator',xs:[-z],z:face,dir:1,levels}]});
  car.bind((u,v)=>barrier(-v,origin+u,.12,1.56,0,0,2.56));
  const span=H-face,x=(H+face)/2;
  const shell=(a,b,u,v)=>wall(-(u+v)/2,-interval,(a+b)/2,v-u,3*interval+3.85,b-a,0xb48055);
  shell(face,H,end,end+.14);
  shell(H,H+.14,turn,end);
  shell(face-.14,face,back,z-1.5);
  wall(-turn+.07,-interval,x,.14,interval-.19,span,0xb48055);
  for(const f of plans){
    const start=f.id==='1'?turn:back,len=end-start;
    box(-(start+end)/2,f.y-.095,x,len,.19,span,0xc9bca7);
    for(let j=1;j<6;j++)box(-start-j*len/6,f.y+.001,x,.012,.003,span,0xa5957a);
    if(f.id!=='2')barrier(-x,origin-(start+end)/2,span,len,0,f.y-.19,f.y);
  }
  box(-(end+back)/2,2*interval+3.7,x,end-back,.14,span,0xe6d9bc);
  return {
    tick:(x,z,y,inRoom)=>car.tick(-z,x,y,inRoom),
    riding:(x,z)=>car.ridingFrom(-z,x),
    surface(x,z,y){
      const floor=car.surface(-z,x,undefined,y);
      // No landings across the central void. The two galleries share
      // their actual slab extents with circulation() above.
      if(floor==null&&Number.isFinite(y)&&y>interval-.4&&z>=mining.lead&&z<=back&&
         Math.abs(x)<=H&&(Math.abs(x)>=10.5||Math.abs(z-origin)>=side)){
        const level=Math.min(2,Math.round(y/interval))*interval;
        if(y>=level-.4)return level;
      }
      if(floor!=null)return floor;
      if(Number.isFinite(y)&&x>=face&&x<=H&&z>=back&&z<=end)
        return interval*Math.max(z>=turn?-1:0,Math.min(2,Math.round(y/interval)));
    },
    stops:()=>car.stops().map(p=>({...p,x:face,z,axis:'x'})),
    dispose:car.dispose
  };
}

export function plan(){
  const works=[
    {...common,id:'moore-vaults',material:'Guastavino tile, steel and glass',
      name:t('art.moore-vaults.name','Guastavino Vaults'),
      fact:t('art.moore-vaults.fact','Look where the square corners curve up to meet each round skylight. John Galen Howard used Guastavino tiles to make the transition. The pale surfaces catch daylight and guide your eye from one dome to the next.'),
      station:[-4.8,.38,3.34],arrival:[-5.68,.81,1.71],
      shot:{eye:[-9.54,7.33,2.27],target:[.25,13.55,0],width:16.8,height:8.1}},
    {...common,id:'moore-galleries',material:'Steel and masonry',
      name:t('art.moore-galleries.name','Moore Lobby Galleries'),
      fact:t('art.moore-galleries.fact','Follow the glowing bulbs along the underside of a balcony. Just above them, diagonal strips of steel cross like the stitches of a seam. John Galen Howard left the structure in plain sight in this building for mining students.'),
      station:[4.8,.18,3.34],arrival:[5.57,.53,-2.26],
      shot:{eye:[-5.86,3.38,1.92],target:[2.6,7.66,-3.18],width:14.4,height:8.89}}
  ];
  return {h:H,r:R,ceiling:15.56,works,pitch:-.092,dist:3.24,
    draw({kit,group,barrier,walkIn=false,solid,windows}){
      paving(kit,walkIn);
      walls(kit,barrier,walkIn,windows);
      const lights=walkIn&&group?lobbyLights(group):null;
      galleries(kit,barrier,walkIn,windows,lights);
      lights?.install();
      if(walkIn)circulation(kit,barrier,solid);
    }};
}

// One construction detail per Journal selection. The viewer owns the
// resulting mesh, including disposal of the geometry and material.
export function mooreFigure(id,parent){
  const k=miniature();
  if(id==='moore-vaults')vault(k,0);
  else if(id==='moore-galleries'){
    for(const s of [-1,1])pillar(k,s*pitch*.5,0,10.03);
    for(const y of [interval,interval*2]){
      k.box(0x90806b,0,y-.126,-.675,pitch,.245,1.35);
      panel(k,0,y,0,pitch,0);
    }
  }else return;
  const mesh=k.mesh(parent);
  mesh.material.side=DoubleSide;
  mesh.name=id;
  return mesh;
}
