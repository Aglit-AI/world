// Entry level only. NPS historic structure report, vol. I, A-1 and
// figs. 4.30–4.33. Ornament and the 1992–93 bronze remain studies.
import {miniature} from './miniatures.js';
import {Mesh,PlaneGeometry,BoxGeometry,MeshLambertMaterial} from 'three';
import {addBench} from '../worlds/earth/benches.js';
import {Matrix4,Vector3,CanvasTexture,Float32BufferAttribute,SRGBColorSpace} from 'three';
import {east,lobby,posts,seat,plinth,liftFaces,ramp,screeningFloor} from './washingtonPlan.js';

const chalk='#e4ded0',stone='#d4cabb',verde='#59655e',bronze='#88623d',gold='#c49c63';
const {portal,passage,jamb,head,drop}=east;
export const slope=x=>-drop*Math.min(1,Math.max(0,(portal-x)/(portal-passage)));

function houdon({box,rod,bead},floor){
  const [x,,w,d]=plinth;
  box(verde,x,floor+.22,0,w-.09,.44,d-.09);
  box(stone,x,floor+.44,0,w,.064,d);
  box('#524b3b',x,floor+.505,0,w-.08,.08,d-.08);
  const patina='#5b5443',coat='#47463d',edge='#827356',face='#75664e';
  const p=(a,b,c)=>[x+a,floor+.54+b,c];
  const line=(c,a,b,r,n=false)=>rod(c,p(...a),p(...b),r,n);
  const form=(c,a,b,f,...size)=>bead(c,...p(a,b,f),...size);
  // In the west recess he faces east. Walking stick at his right,
  // bundled rods and the hanging sword under the opposite arm.
  for(const s of [-1,1]){
    const step=s===1?.135:-.068;
    form(patina,step+.055,.071,.134*s,.167,.068,.077,-s*.17);
    line(coat,[step,.08,.134*s],[step,.53,.101*s],.083,true);
    line(edge,[step,.47,.102*s],[step,.523,.102*s],.088);
    line(patina,[step,.53,.101*s],[0,.935,.094*s],.111);
    form(coat,-.11,.854,.152*s,.11,.365,.112);
  }
  for(let i=0;i<11;i++){
    const a=2*Math.PI*i/11,u=-.05+.108*Math.cos(a),v=-.36+.108*Math.sin(a);
    line(patina,[u,0,v],[u,1.285,v],.031);
  }
  for(const h of [.17,.86,1.15])line(edge,[-.05,h,-.36],[-.05,h+.052,-.36],.145);
  line(coat,[.12,1.07,-.405],[-.26,.07,-.49],.037);
  form(edge,.117,1.076,-.406,.059,.042,.105);
  line(coat,[0,1.385,0],[-.01,.91,0],.225,true);
  form(coat,0,1.355,0,.158,.128,.273);
  form(patina,.105,1.237,0,.068,.25,.128);
  for(const s of [-1,1]){
    line(edge,[.15,1.449,s*.145],[.16,1.01,s*.068],.016);
    for(let j=0;j<6;j++)form(edge,.17,1.32-.052*j,s*(.089-.004*j),.012);
    form(edge,.009,1.394,.245*s,.106,.052,.087);
  }
  line(coat,[0,1.363,-.212],[-.062,1.315,-.393],.089);
  line(coat,[-.062,1.315,-.393],[.138,1.219,-.342],.074,true);
  form(face,.15,1.186,-.332,.063,.087,.044);
  line(coat,[0,1.364,.22],[.012,1.095,.296],.084,true);
  line(coat,[.012,1.095,.296],[.21,.966,.384],.066,true);
  form(face,.219,.954,.391,.067,.055,.054);
  line(edge,[.24,.969,.395],[.142,.004,.296],.016);
  form(edge,.237,.969,.401,.041);
  form(edge,.048,1.482,0,.122,.074,.125);
  form(face,.034,1.667,0,.123,.162,.12);
  form(face,.139,1.659,.013,.044,.041,.022);
  form(face,.096,1.57,0,.064,.059,.071);
  form(patina,-.035,1.74,0,.141,.099,.141);
  form(coat,-.135,1.553,0,.069,.118,.059);
  for(const s of [-1,1]){
    form(coat,.144,1.696,s*.047,.01,.009,.021);
    for(let i=0;i<3;i++)form(patina,-.028,1.734-.04*i,s*.107,.082,.034,.04);
  }
}

// G, east to west. NPS, updated 2025 (observed, confidence 2):
// https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm
// ~46 in outside, 34 in after screening, 35 in at the turn. The text
// does not locate that leaf on A-1. Keep the shared jamb and slope.
// The existing key, shield and wreath study follows the HSR figures
// above. Chip size, colours and sill joint are estimates (1, year unknown).
// NCPC 6176, final plan p.19. The plaza courses continue through the
// recessed entrance. Dimensions and joint stagger estimated from the plan
// and NPS 2023 queue view (NAMA_WAMO_Stairs_20231011_KGraczyk_34_1).
// Keep the existing lobby art on the left half of the same texture.
const scale=99,origin=east.portal-1;
function paving(ctx){
  const stone=['#c9bdb1','#c7b9ac','#d2c5b8','#c8bdb5','#c4b8ae'];
  ctx.save();
  ctx.beginPath();
  ctx.rect(2048,0,2048,1024);
  ctx.clip();
  ctx.translate(2048-origin*scale,512);
  ctx.scale(scale,scale);
  ctx.strokeStyle='#827b73';
  ctx.lineWidth=.012;
  ctx.lineJoin='round';
  for(let row=0;row<24;row++){
    const r=7+row*.7,step=1.12/(r+.35);
    for(let j=-15;j<=15;j++){
      const a=(j+(row%2)*.5)*step;
      ctx.beginPath();
      ctx.arc(0,0,r,a,a+step);
      ctx.arc(0,0,r+.7,a+step,a,true);
      ctx.closePath();
      ctx.fillStyle=stone[(row*7+(j+15)*3+(row*(j+15))%7)%stone.length];
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

// NPS photograph, 11 October 2023, south corridor looking east.
// https://www.nps.gov/wamo/planyourvisit/images/NAMA_WAMO_Stairs_20231011_KGraczyk_37.jpg
// The north wall faces +Z. Preserve the original English for the physical
// inscription excerpt. Its interpretation is translated with the Journal.
function lettering(parent,display=false){
  const page=document.createElement('canvas');
  page.width=1536;page.height=512;
  const ctx=page.getContext('2d');
  if(display){ctx.fillStyle=chalk;ctx.fillRect(0,0,page.width,page.height)}
  ctx.font='bold 68px Georgia, serif';
  ctx.shadowOffsetX=3;ctx.shadowOffsetY=5;ctx.shadowBlur=3;ctx.shadowColor='#48351b88';
  const ink=ctx.createLinearGradient(0,64,0,280);
  ink.addColorStop(0,'#966431');ink.addColorStop(.5,'#5b321a');ink.addColorStop(1,'#835123');
  ctx.fillStyle=ink;
  ctx.fillText('First in war, first in peace, and first',60,142,1420);
  ctx.fillText('in the hearts of his countrymen…',60,235,1420);
  ctx.shadowColor='transparent';ctx.font='43px Georgia, serif';
  ctx.fillText('Henry “Light Horse Harry” Lee',825,349,650);
  ctx.fillText('December 26, 1799',825,412);
  const map=new CanvasTexture(page);
  map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  const material=new MeshLambertMaterial({map,alphaTest:.36});
  const panel=new Mesh(new PlaneGeometry(2.64,.88),material);
  if(!display){
    panel.position.set(0,2.025,1.658);
    material.addEventListener('dispose',()=>map.dispose());
  }
  panel.userData.artwork={id:'dc-washington-lee',glass:false,lightSource:false};
  parent.add(panel);
}

// A single drawing supplies the walked floor and the Journal detail.
// Sizes and tile counts are estimates in the existing floor frame.
function shield(ctx){
  ctx.save();
  const red='#934e38',ivory='#e9ddbf',leaf='#56533a';
  function rect(c,x,z,w,h){ctx.fillStyle=c;ctx.fillRect(x,z,w,h)}
  rect('#b7a48b',-.77,-.55,1.54,1.1);
  for(let i=0;i<4;i++){
    const a=i%2?.55:.77,b=i%2?.77:.55;
    rect(ivory,-a,-b,2*a,.115);
    const n=i%2?7:10;
    for(let j=0;j<n;j++){
      const x=-a+2*a*j/n;
      ctx.strokeStyle=red;ctx.lineWidth=.021;
      ctx.beginPath();ctx.moveTo(x,-b+.02);
      for(const [u,v] of [[.12,.02],[.12,.092],[.05,.092],[.05,.056],[.083,.056]])
        ctx.lineTo(x+u,-b+v);
      ctx.stroke();
    }
    ctx.rotate(Math.PI/2);
  }
  for(const side of [-1,1]){
    ctx.beginPath();ctx.moveTo(0,.341);ctx.quadraticCurveTo(side*.59,.12,side*.17,-.33);
    ctx.strokeStyle=leaf;ctx.lineWidth=.012;ctx.stroke();
    for(let j=0;j<11;j++){
      const t=(j+.5)/11;
      ctx.save();ctx.translate(side*(1.18*t*(1-t)+.17*t*t),.341*(1-t)**2+.24*t*(1-t)-.33*t*t);
      ctx.rotate(side*(1.1-1.9*t+(j%2?.46:-.46)));
      ctx.fillStyle=j%2?'#787251':leaf;
      ctx.beginPath();ctx.ellipse(0,0,.016,.058,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.strokeStyle='#b97845';ctx.lineWidth=.026;ctx.beginPath();
    ctx.moveTo(0,.337);ctx.lineTo(.094*side,.295);ctx.lineTo(.115*side,.35);
    ctx.lineTo(0,.337);ctx.lineTo(.14*side,.407);ctx.stroke();
  }
  ctx.save();ctx.beginPath();ctx.moveTo(-.19,-.217);ctx.lineTo(.19,-.217);
  ctx.lineTo(.19,.09);ctx.quadraticCurveTo(.18,.19,0,.245);
  ctx.quadraticCurveTo(-.18,.19,-.19,.09);ctx.closePath();ctx.clip();
  for(let j=0;j<13;j++)rect(j%2?ivory:red,-.19+j*.38/13,-.22,.031,.48);
  rect('#3d3b46',-.2,-.22,.4,.122);ctx.restore();
  ctx.fillStyle='#43342455';
  for(let j=-27;j<=27;j++)rect(ctx.fillStyle,-.77,j*.02,1.54,.002);
  for(let j=-38;j<=38;j++)rect(ctx.fillStyle,j*.02,-.55,.002,1.1);
  ctx.restore();
}

function eastRelief({box,rod,bead}){
  const {x:a,s}=liftFaces[1];
    box(stone,a,4.17,0,.195,.18,1.83);
    box(bronze,a+s*.025,3.15,0,.064,1.81,1.42);
    for(const h of [2.32,3.98])box(gold,a+s*.062,h,0,.025,.037,1.36);
    for(const v of [-.65,.65])box(gold,a+s*.062,3.15,v,.025,1.66,.037);
    // The winged disk in the architect's east-lobby photograph is
    // carved relief. Keep the entire lintel on the stone material.
    if(s===1){
      bead(stone,a+.12,4.4,0,.062,.129,.128);
      for(const side of [-1,1])for(let j=0;j<8;j++){
        const v=side*(.139+j*.075);
        rod(stone,[a+.122,4.51,v],[a+.117,4.269+.016*j,v+side*.102],.023);
      }
    }
  bead('#ac8555',1.663,3.05,0,.059,.168,.445);
  bead('#b79362',1.68,3.445,0,.078,.265,.215);
  bead('#bc9962',1.717,3.431,.192,.042,.046,.067);
  for(const s of [-1,1])for(let j=0;j<6;j++)
    bead(gold,1.67,2.555+j*.052,s*(.034+.09*j),.022,.083,.04,-s*.2);
}

export function lobbyFigure(id,parent){
  if(id==='dc-washington-lee'){lettering(parent,true);return}
  if(id==='dc-washington-shield'){
    const canvas=document.createElement('canvas');canvas.width=770;canvas.height=550;
    const ctx=canvas.getContext('2d');ctx.translate(385,275);ctx.scale(500,500);shield(ctx);
    const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
    const face=new Mesh(new BoxGeometry(1.54,1.1,.065),new MeshLambertMaterial({map}));
    parent.add(face);return;
  }
  const kit=miniature(true);
  if(id==='dc-washington-houdon')houdon(kit,0);
  else eastRelief(kit);
  const model=kit.mesh(parent);
  model.geometry.center();
  model.rotation.y=-Math.PI/2;
}

function lobbyFinish(){
  const canvas=document.createElement('canvas');
  canvas.width=4096;
  canvas.height=1024;
  const ctx=canvas.getContext('2d');
  // 112 texels per metre. Leave the origin white for the rest of the kit.
  ctx.fillStyle='#ffffff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  paving(ctx);
  ctx.translate(1024,432);
  ctx.scale(112,112);
  function tile(color,x,z,w,d){
    ctx.fillStyle=color;
    ctx.fillRect(x-w/2,z-d/2,w,d);
  }
  tile('#b8aca0',0,0,17.6,8);
  tile('#c0b8ae',(passage+portal)/2,0,portal-passage,2*jamb);
  tile('#928475',passage,0,.015,2*jamb);
  for(const v of [1.93,3.187]){
    tile(chalk,0,v,7.14,.235);
    for(let i=-10;i<=10;i++){
      for(const [a,b,w,d] of [[0,-.07,.305,.027],[-.14,0,.027,.16],
        [-.047,.07,.21,.027],[.05,.027,.027,.109],[.136,0,.027,.16]])
        tile(verde,i*.336+a,v+b,w,d);
    }
  }
  ctx.save();ctx.translate(0,2.556);shield(ctx);ctx.restore();
  // Seeded aggregate across all rooms, including both sides of the sill.
  let seed=193;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const tint of ['#fff7e845','#52463c36','#8c776845']){
    ctx.fillStyle=tint;
    for(let i=0;i<32000;i++)
      ctx.fillRect(random()*16.5-7.9,random()*6.3-2.5,.006+.012*random(),.006+.009*random());
  }
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

// Append paving and lobby last so only their vertices receive floor UVs.
// Keep the pavilion's existing single opaque mesh and night lighting.
function finishFloor(kit,floor,low,bench,apron){
  const assemble=kit.mesh;
  kit.mesh=parent=>{
    kit.mesh=assemble;
    // Texture the actual planes. Keep all twelve apron strips and their
    // walking diagonals, with shared samples at adjoining edges.
    const {neck,north,south,half,edge,approach}=east;
    const flat=()=>0,white='#ffffff',strips=12;
    floor(portal,neck,north,south,flat,white);
    floor(neck,ramp.x,-half,half,flat,white);
    const breaks=[-half,ramp.foot,ramp.crest,half];
    for(let j=1;j<breaks.length;j++)
      floor(ramp.x,edge,breaks[j-1],breaks[j],screeningFloor,white);
    for(let j=0;j<strips;j++)
      floor(edge,approach,-half+2*half*j/strips,-half+2*half*(j+1)/strips,apron,white);
    for(const {x,z,w,d} of lobby){
      const passageway=x===passage;
      floor(x,x+w,z,z+d,passageway?slope:()=>low,'#ffffff');
    }
    lettering(parent);
    const mesh=assemble(parent);
    const p=mesh.geometry.attributes.position;
    const uv=new Float32BufferAttribute(new Float32Array(p.count*2),2);
    const start=p.count-4*lobby.length;
    for(let i=start-4*(strips+2+breaks.length-1);i<start;i++)
      uv.setXY(i,(2048+scale*(p.getX(i)-origin))/4096,.5-scale*p.getZ(i)/1024);
    for(let i=start;i<p.count;i++)
      uv.setXY(i,(1024+112*p.getX(i))/4096,1-(432+112*p.getZ(i))/1024);
    mesh.geometry.setAttribute('uv',uv);
    const map=lobbyFinish();
    mesh.material.map=map;
    mesh.material.addEventListener('dispose',()=>map.dispose());
    // The collision store already applied the pavilion origin. Register
    // the continuous seat once on the same unload owner as the lamps.
    const m=new Matrix4().makeRotationY(Math.PI);
    m.scale(new Vector3(bench.hx*2/2.78,(bench.top-bench.lo)/.52,1));
    m.setPosition(bench.x,bench.lo,bench.z);
    addBench(parent.parent,m,null);
    return mesh;
  };
}

export function rooms({kit,block,pane,floor,lamps,ceiling,apron}){
  const {box,rod,bead}=kit,low=-drop,cap=4.72,soffit=2.92;
  // Fill only the masonry outside the measured rooms. Pull the hidden
  // ends of the lining back from the taper of the exterior stone.
  function wall(a,b,c,d,tint=chalk){
    const x=(a+b)/2,z=(c+d)/2;
    block(x,z,b-a,d-c,low-.35,cap,'wall');
    const u=Math.max(-portal+.15,a),v=Math.min(portal-.15,b);
    const w=Math.max(-portal+.15,c),q=Math.min(portal-.15,d);
    box(tint,(u+v)/2,(cap+low-.2)/2,(w+q)/2,v-u,cap-low+.2,q-w);
  }
  wall(-portal,portal,-portal,-2.4);
  wall(-portal,portal,3.72,portal);
  wall(-portal,-7.8,-2.4,3.72,stone);
  wall(-7.8,-3.73,-2.4,-.93,stone);
  wall(-7.8,-3.73,.93,3.72,stone);
  wall(-3.73,-1.59,-2.4,-1.47);
  const side=1.5*liftFaces[0].width/1.56;
  wall(-1.59,1.59,-2.4,-side);
  wall(-1.59,1.59,side,1.65);
  const clear=liftFaces[1].width/2
  wall(.96,1.59,-side,-clear)
  wall(.96,1.59,clear,side)
  ceiling(.96,1.59,-clear,clear,low+2.4,stone,cap-.01)
  wall(passage,portal,-2.4,-jamb,stone);
  wall(passage,portal,jamb,3.72,stone);
  for(const {x,z,w,d} of lobby){
    if(x===.96)continue
    const passageway=x===passage,top=passageway?3.16:z===1.65?soffit:cap;
    ceiling(x,x+w,z,z+d,top,chalk,cap+.15);
  }
  // The deep portal has a short stone lintel at its outer end.
  box(stone,portal-.19,(head+3.16)/2,0,.36,3.16-head,jamb*2);
  block(portal-.2,0,.4,2*jamb,head,3.16,'wall');
  pane('transom',passage,passage,-jamb,jamb,2.32,3.16);
  // The one-way lettering on the public approach is visible in BBB's
  // portal photograph. Left as you walk west is south (+z). The glass
  // remains clear between the strokes. No mirrored instruction on return.
  function ink(x0,y0,x1,y1,width=.011){
    const dx=x1-x0,dy=y1-y0,k=width/Math.hypot(dx,dy);
    kit.surface(1,1,(u,v)=>[passage+.006,2.851-y0-u*dy-(v-.5)*k*dx,
      .709-x0-u*dx+(v-.5)*k*dy,'#332b25'],false);
  }
  ink(.014,.066,.168,.066,.021);
  for(const y of [.003,.129])ink(.075,y,.012,.066,.019);
  const letters={
    E:[[0,0,0,1],[0,0,.69,0],[0,.5,.57,.5],[0,1,.69,1]],
    N:[[0,1,0,0],[0,0,.71,1],[.71,1,.71,0]],
    T:[[0,0,.76,0],[.38,0,.38,1]],
    R:[[0,1,0,0],[0,0,.56,0],[.56,0,.7,.12],[.7,.12,.7,.37],
       [.7,.37,.56,.5],[.56,.5,0,.5],[.35,.5,.74,1]]
  };
  for(const [i,ch] of [...'ENTER'].entries())for(const [a,b,c,d] of letters[ch]){
    ink(.094*i+.091*a,.181+.091*b,.094*i+.091*c,.181+.091*d);
  }
  block(passage,0,.04,2*jamb,2.32,3.16);
  box(bronze,passage,2.32,0,.05,.04,2*jamb);
  for(const s of [-1,1]){
    // The interior glass leaves are held open, as on the public route.
    const z=s*(jamb-.059);
    pane('held-'+s,passage,passage+.79,z,z,low+.03,2.31);
    block(passage+.395,z,.79,.032,low,2.31);
    for(const u of [passage,passage+.79])box(bronze,u,(low+.03+2.31)/2,z,.031,2.31-low-.03,.036);
    // Tie the pull back to the open leaf without crossing the passage.
    for(const y of [.82,1.18])box(bronze,passage+.68,y,z-s*.025,.024,.024,.05);
    box(gold,passage+.68,1,z-s*.05,.024,.4,.025);
    for(let i=0;i<6;i++)box('#aca59c',6.093,.38+i*.49,s*(jamb-.004),4.51,.013,.008);
    for(let j=1;j<5;j++)box('#aca59c',passage+j*.91,1.51,s*(jamb-.005),.012,3.14,.008);
    // The lift batch owns both moving doors. Keep only the fixed surrounds here.
    const {x:a,width}=liftFaces.find(face=>face.s===s);
    for(const side of [-1,1]){
      box(stone,a,2.055,side*(width/2+.089),.16,4.35,.177);
    }
    // The west waiting side has the smaller, plain surround. The
    // bronze relief and winged disk belong only to the east return.
    if(s<0){
      box(stone,a,2.315,0,.195,.15,width+.398);
      continue;
    }
    eastRelief(kit);
  }
  // The 2023 NPS view looks east along the south corridor. The seat,
  // pendant garlands and upright sconces are on the visitor's right.
  for(const [x,z,w,d] of posts){
    rod(stone,[x,low,z],[x,soffit,z],w/2);
    for(const y of [low+.078,soffit-.078])rod(stone,[x,y-.078,z],[x,y+.078,z],.11);
    block(x,z,w,d,low,soffit,'wall');
  }
  for(const [z,w,s] of [[3.72,7.53,-1],[1.65,3.18,1]]){
    box(stone,0,.55,z+s*.026,w,1.42,.05);
    for(const y of [-.06,1.23])box(verde,0,y,z+s*.046,w,.102,.092);
    box(chalk,0,soffit-.06,z+s*.067,w,.12,.134);
    for(let j=1;j<Math.round(w/.89);j++)
      box('#aaab9e',w*(j/Math.round(w/.89)-.5),.56,z+s*.053,.011,1.24,.006);
  }
  for(const j of [-1,0,1]){
    const x=2.56*j;
    box(bronze,x,2.09,3.633,.181,.69,.074);
    for(const y of [1.78,2.40])box(bronze,x,y,3.565,.185,.038,.178);
    for(const dx of [-.079,.079])box(bronze,x+dx,2.09,3.49,.013,.619,.019);
    lamps.sconce('-1-'+j,x,2.09,3.551);
  }
  for(let k=-1;k<1;k++)for(let j=0;j<16;j++){
    const node=i=>[(k+i/16)*2.56,2.28-.51*Math.sin(i*Math.PI/16),3.611];
    rod(bronze,node(j),node(j+1),.017);
  }
  for(const x of [-2.44,2.44])box(chalk,x,soffit-.076,2.68,.21,.152,2.07);
  const [u,v,w,d]=seat;
  for(const x of [-3.37,-1.12,1.12,3.37])box(verde,x,low+.21,v,.145,.42,d-.08);
  for(let i=0;i<6;i++)box(i%2?'#c2bcb0':stone,u+w*((i+.5)/6-.5),low+.421,v,w/6-.005,.067,d);
  const bench=block(u,v,w,d,low,low+.455,'thing');
  finishFloor(kit,floor,low,bench,apron);
  houdon(kit,low);
  block(...plinth,low,low+.546,'thing');
  block(plinth[0],0,.64,.9,low+.54,low+2.38,'thing');
}
