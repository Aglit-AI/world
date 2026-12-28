// Denon, level 1, room 711. Canvas pigment sources and measurements are
// documented with their rights and inventory numbers in museum-galleries.md.
import {t} from '../i18n.js';
import * as T from 'three';
import {miniature} from './miniatures.js';
import {glazing,sheet} from './glazing.js';

async function paint(url,signal){
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error('Missing gallery colour source');
  const image=await createImageBitmap(await response.blob());
  try{
    signal.throwIfAborted();
    const canvas=document.createElement('canvas');
    canvas.width=image.width;canvas.height=image.height;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,0,0);
    // Keep the photographed colour intact. The gilt moulding, recess
    // and case glazing live in front of this surface in the gallery.
    return canvas;
  }finally{image.close()}
}

function portraitFrame(kit,panel,bmp,w,h,y,z,sign){
  const {box,bead}=kit;
  const scale=w<1?1:2.8;
  let offset=0;
  // Recess, narrow inner gilding, concave band, carved rail and back edge.
  for(const [thickness,relief,ink] of [[.008,.013,0x704322],[.009,.021,0xf6da8c],
    [.012,.015,0x9b5a24],[.021,.018,0xc28b40],[.009,.029,0xffdf8e],
    [.032,.042,0xb78238],[.01,.047,0xf3c875],[.014,.03,0x755128]]){
    const s=thickness*scale,depth=relief*scale;
    const dx=w<1?.118/.115:1,dy=w<1?.108/.115:1;
    for(const a of [-1,1]){
      box(ink,a*(w/2+dx*(offset+s/2)),y,z+sign*(depth-.06)/2,s*dx,h+offset*2*dy,depth+.06);
      box(ink,0,y+a*(h/2+dy*(offset+s/2)),z+sign*(depth-.06)/2,w+2*dx*(offset+s),s*dy,depth+.06);
    }
    offset+=s;
  }
  const trim=.075*scale;
  for(const a of [-1,1]){
    const n=Math.ceil((w+trim*2)/(.047*scale)),m=Math.ceil((h+trim*2)/(.047*scale));
    for(let i=0;i<=n;i++)bead(0xe5b256,(i/n-.5)*(w+trim*2),y+a*(h/2+trim),z+sign*.041*scale,.018*scale,.011*scale,.009*scale);
    for(let i=1;i<m;i++)bead(0xe5b256,a*(w/2+trim),y+(i/m-.5)*(h+trim*2),z+sign*.041*scale,.011*scale,.018*scale,.009*scale);
  }
  panel(bmp,0,y,z,w,h,sign>0?0:Math.PI);
}

function hanging(kit,group,bmp,w,h,y,z,sign){
  function panel(bitmap,x,y,z,w,height,angle=0){
    const map=new T.CanvasTexture(bitmap);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const face=new T.Mesh(new T.PlaneGeometry(w,height),new T.MeshLambertMaterial({map}));
    face.position.set(x,y,z);
    face.rotation.y=angle;
    group.add(face);
  }
  portraitFrame(kit,panel,bmp,w,h,y,z,sign);
}

// The Journal loads just the chosen work. It owns and disposes this small
// replica independently of the wall and can rotate it to see the support.
export async function paintingFigure(id,parent){
  const portrait=id==='inv779',kit=miniature();
  const url=portrait?new URL('../../assets/museums/inv779.jpg',import.meta.url)
    :new URL('../../assets/museums/inv142.jpg',import.meta.url);
  const source=await paint(url,AbortSignal.timeout(16000));
  const [w,h]=portrait?[.534,.794]:[9.94,6.77];
  hanging(kit,parent,source,w,h,0,0,1);
  kit.box(0x725037,0,0,-.033,w,h,.055);
  if(!portrait)for(const x of [-3.3,0,3.3])kit.box(0x996445,x,0,-.105,.135,h,.09);
  kit.mesh(parent);
  // Face the orthographic viewer on selection, then follow its drag gesture.
  parent.rotation.order='YXZ';
  parent.rotation.y=.62;parent.rotation.x=-.28;
}

function parquet({box,surface},walkIn){
  // Mitred oak planks. A dark seam catches the join along each chevron.
  const trim=walkIn ? .2 : 0;
  box(0x896144,0,-.055,-trim/2,20.4,.1,25.4-trim);
  const grain=[0xb48155,0xc49360,0xc89969,0xd1a272,0xb9895c,0xcf9c67];
  for(let i=-10;i<10;i++){
    const side=i%2?1:-1;
    for(let j=-53;j<54;j++){
      const color=grain[((i+10)*71+(j+53)*11+(i*j)**2)%grain.length];
      if(walkIn&&j*.25-.195>=12.5)continue;
      surface(1,1,(u,v)=>{
        const z=j*.25+v*.239-side*(u-.5)*.39;
        return [i+u,0,walkIn?Math.min(z,12.5):z,color];
      },false);
    }
  }
}
import {galleryFit,guards} from './galleryPlans.js';

// Fit the Salle des États ceiling grid to the modeled court roof. Stop
// one bay before the sloping roof and dormers over the street. The
// opening is bounded vertically so a neighbouring wing is never cut.
export function windows(group,entry,front){
  const {opening,r}=galleryFit.denon;
  const roof=14.2,top=roof+.22;
  const w=glazing(group,`
    if(p.y>10.79&&p.y<dims.x+.04&&abs(p.x)<7.5&&abs(p.z+1.)<9.)discard;
    if(p.z>dims.z-.08&&p.z<dims.w+.29&&p.y>2.93&&
       length(p.xy-vec2(dims.y,2.93))<1.16)discard;`,
    new T.Vector4(top,opening,r,front));
  w.limit([-7.51,10.78,-10.01],[7.51,top+.05,8.01]);
  const {box}=w.frame;
  const lining=0xe0ded6,cap=0x777e81;
  const height=top-10.8;
  for(const sign of [-1,1]){
    box(lining,sign*7.57,10.8+height/2,-1,.15,height,18.25);
    box(lining,0,10.8+height/2,-1+9.07*sign,15,height,.15);
    box(cap,sign*7.55,top,-1,.21,.21,18.32);
    box(cap,0,top,-1+9.05*sign,15.24,.21,.21);
  }
  // The visible lower grid stays separate from the weather glazing.
  // One two-sided sheet batch, with one range per light and no emission.
  for(let i=0;i<=10;i++){
    const x=-7.5+1.5*i;
    box(cap,x,top,-1,.073,.12,18);
    for(let j=0;j<9&&i<10;j++){
      w.surface('roof/'+i+'/'+j,1,1,(u,v)=>[x+1.5*u,top,-10+2*(j+v),0xb3cfdb],false);
    }
  }
  for(let j=0;j<=9;j++)box(cap,0,top,-10+2*j,15,.12,.072);
  // Keep the original radial bars outside the glass. The same aperture
  // clears the lining, both headers and the court wall beside Veronese.
  w.limit([opening-1.2,2.91,r-.09],[opening+1.2,4.13,front+.3]);
  const fan=(a,q,z)=>[opening+q*Math.cos(a),2.93+q*Math.sin(a),z];
  w.surface('entry/fanlight',24,1,(u,v)=>[...fan(Math.PI*u,v*1.16,front+.14),0xb0cfda],false);
  for(const z of [r-.015,front+.18]){
    box(cap,opening,2.93,z,2.36,.065,.079);
    for(let i=0;i<24;i++)
      w.frame.rod(cap,fan(Math.PI*i/24,1.16,z),fan(Math.PI*(i+1)/24,1.16,z),.034);
  }
  return w;
}

// The low-reflection case stands clear of the frontmost gilt rail.
// This is a real pane inside the existing visitor guard, never a copy
// of the painting or an overlay on the inspection camera.
function displayCase(group,kit){
  const glass=miniature(),z=-12.19;
  glass.surface(1,1,(u,v)=>[(u-.5)*2.27,.78+3.19*v,z,0xdde8e7],false);
  const cover=sheet(glass,group,[{id:'denon/inv779/case',first:0,count:6,
    collision:'behind-guard',lightSource:false}]);
  cover.material.opacity=.028;
  Object.assign(cover.userData.glazing,{kind:'clear',visibility:.972});
  for(const side of [-1,1])kit.box(0x88928f,side*1.14,2.375,z-.05,.022,3.2,.12);
  for(const y of [.78,3.97])kit.box(0x88928f,0,y,z-.05,2.3,.022,.12);
}

export async function plan(signal){
  const [lisa,cana]=await Promise.all([
    paint(new URL('../../assets/museums/inv779.jpg',import.meta.url),signal),
    paint(new URL('../../assets/museums/inv142.jpg',import.meta.url),signal)
  ]);
  const works=[
    {id:'inv779',name:t('art.inv779.name','Mona Lisa'),artist:'Leonardo da Vinci',accession:'INV 779',
      original:'Portrait de Lisa Gherardini, dite La Joconde',date:[1503,1519],medium:'Oil on poplar',width:.534,height:.794,
      fact:t('art.inv779.fact','Follow the soft shadow at the corner of Lisa Gherardini’s mouth. Leonardo da Vinci let one tone melt into the next, leaving the edge of her smile for your eye to finish. Look past her shoulder and the same delicate haze turns a winding road and a line of mountains into a great distance.'),
      station:[0,-8.6,3.65],arrival:[1.52,-7.8,Math.PI+.09],
      shot:{eye:[0,1.62,-10.77],target:[0,1.62,-12.28],width:.83,height:1.08}},
    {id:'inv142',name:t('art.inv142.name','The Wedding Feast at Cana'),artist:'Paolo Veronese',accession:'INV 142',
      original:'Les Noces de Cana',date:[1562,1563],medium:'Oil on canvas',width:9.94,height:6.77,
      fact:t('art.inv142.fact','At the far right a servant tips a heavy jar and pours a stream of red wine. That small gesture gives away the miracle in Paolo Veronese’s enormous wedding party. He painted it for the dining hall of San Giorgio Maggiore in Venice, where the monks sat down to eat beside these musicians, dogs and guests.'),
      station:[0,6.35,5.9],arrival:[-1.2,4.3,.15],
      shot:{eye:[0,4.42,-.8],target:[0,4.42,12.29],width:10.79,height:7.56}}
  ];
  return {...galleryFit.denon,revealHeight:4.34,works,pitch:.075,dist:2.95,draw({kit,group,barrier,walkIn=false}){
    const {box,rod}=kit;
    parquet(kit,walkIn);
    box(0xe4e4df,0,10.9,0,20.5,.2,25.5);
    if(walkIn){
      barrier(0,-1,15,18,0,14.35,14.48);
      displayCase(group,kit);
    }else box(0xfffef4,0,10.78,0,15,.09,20);
    for(let x=-7.5;x<=7.5;x+=1.5)box(0x8e969b,x,10.7,0,.06,.13,20);
    for(let z=-10;z<=10;z+=2)box(0xa5a8a9,0,10.7,z,15,.13,.06);
    for(const a of [-1,1]){
      // Enter beside the Veronese. Its full frame and guardrail occupy
      // the centre of this wall. Leave the right aisle open to the gallery.
      if(walkIn&&a===1){
        for(const [ink,z,h,d,y] of [[0x192438,12.6,10.2,.2,5.4],[0x121b2c,12.46,10,.09,.16]]){
          box(ink,(6.15-h)/2,y,z,h+6.15,2*y,d);
          box(ink,(8.55+h)/2,y,z,h-8.55,2*y,d);
        }
        box(0x192438,7.35,(2.76+10.8)/2,12.6,2.4,10.8-2.76,.2);
      }else{
        box(0x192438,0,5.4,a*12.6,20.4,10.8,.2);
        box(0x121b2c,0,.16,a*12.46,20,.32,.09);
      }
      box(0x202c42,a*10.1,5.4,0,.2,10.8,25);
      box(0x101929,a*9.95,.16,0,.12,.32,25);
      for(const z of [-12.12,-4.1,4.1,12.12]){
        box(0xada9a1,a*9.82,5.3,z,.42,10.6,.75);
        box(0xe0dcd1,a*9.59,5.3,z,.11,10.6,.62);
        box(0xeee9dd,a*9.66,10.22,z,.66,.21,1.06);
        barrier(a*9.77,z,.53,.8);
      }
      for(let z=-12;z<=12;z+=2)box(0x141f33,a*9.999,5,z,.008,10,.017);
      box(0xeae4dc,a*9.68,10.46,0,.75,.4,25);
      box(0xeae4dc,0,10.46,a*12.25,20,.42,.65);
      box(0x0e192b,a*6,5,-12.45,7.38,10,.1);
      box(0xc5c6c2,a*1.17,2.35,-12.29,.03,4.7,.034);
      box(0x6a737c,a*1.134,2.35,-12.31,.025,4.7,.018);
    }
    box(0x101a2a,0,4.97,-12.441,4.58,9.94,.117);
    for(const y of [3.97,4.68])box(0xc3c3bd,0,y,-12.29,2.37,.04,.035);
    box(0x192638,0,2.33,-12.36,2.25,4.59,.02);
    box(0x171928,0,.33,-12,2.14,.66,.96);
    box(0xcfa374,0,.705,-11.97,2.37,.12,1.02);
    box(0xe2be91,0,.772,-11.97,2.37,.016,1.02);
    for(const x of [-1.65]){
      box(0xd0c9b5,x,1.33,-12.331,.22,.165,.025);
      for(let i=0;i<6;i++)box(0x827e72,x-(i===5?.032:0),1.38-i*.02,-12.317,i===5?.10:.164,i===0?.008:.004,.002);
    }
    // Rounded timber rail and narrow stanchions in front of the glazed bay.
    let prior;
    for(let i=-12;i<=12;i++){
      const a=i*.106,x=3.64*Math.sin(a),z=-12.4+2.72*Math.cos(a);
      if(prior){
        const [u,v]=prior,dx=x-u,dz=z-v;
        box(0xc19360,(x+u)/2,.89,(z+v)/2,Math.hypot(dx,dz)+.042,.12,.215,0,-Math.atan2(dz,dx));
        rod(0xefcd94,[u,.952,v],[x,.952,z],.027);
      }
      if(!(i%3)){
        rod(0x706b63,[x,.006,z],[x,.027,z],.091);
        rod(0x96938c,[x,.02,z],[x,.87,z],.038);
        rod(0xc8c2b4,[x,.8,z],[x,.85,z],.057);
      }
      prior=[x,z];
    }
    for(const guard of guards.denon)barrier(...guard);
    hanging(kit,group,lisa,.534,.794,1.62,-12.28,1);
    hanging(kit,group,cana,9.94,6.77,4.42,12.29,-1);
    for(let i=-5;i<=5;i++)rod(0x797370,[i,.02,11.54],[i,.63,11.54],.023);
    rod(0xc4bbae,[-5,.63,11.54],[5,.63,11.54],.027);
  }};
}
