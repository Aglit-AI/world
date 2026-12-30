// Denon, level 1, room 711. Canvas pigment sources and measurements are
// documented with their rights and inventory numbers in museum-galleries.md.
import {t} from '../../../i18n.js';
import * as T from 'three';
import {miniature} from './miniatures.js';
import {glazing,sheet} from './glazing.js';
import {galleryFit,guards,paintings,venetianWall} from './galleryPlans.js';

const {opening,r,ceiling}=galleryFit.denon;
// Local fit to the existing court passage, not surveyed Louvre dimensions.
// Keep the aperture clear of the sloped court roof and its dormers.
const well={width:15,depth:18,z:-1,columns:10,rows:9,top:14.42};
const portal={half:1.2,head:2.76,spring:2.88,radius:1.16};

function ceilingGrid(box,y,vertical,horizontal,w,d,height){
  const {width,depth,z,columns,rows}=well;
  for(let i=0;i<=columns;i++)box(vertical,width*(i/columns-.5),y,z,w,height,depth);
  for(let j=0;j<=rows;j++)box(horizontal,0,y,z+depth*(j/rows-.5),width,height,d);
}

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

// Catalogue dimensions in metres. Installation heights and the outer
// moulding on INV 142 are photo estimates. Plans own the wall positions.
const lisaFit={id:'inv779',width:.534,height:.794,frameW:.77,frameH:1.01,
  y:2.1,z:paintings.inv779,sign:1};
const canaFit={id:'inv142',width:9.94,height:6.77,frameW:10.584,frameH:7.414,
  y:4.42,z:paintings.inv142,sign:-1};
const caseBack=lisaFit.z-.07;

function hanging(kit,group,bitmap,fit,installed=false){
  const {id,width:w,height:h,frameW,frameH}=fit;
  const y=installed?fit.y:0,z=installed?fit.z:0,sign=installed?fit.sign:1;
  const {box,bead}=kit;
  const scale=fit===lisaFit?1:fit===canaFit?2.8:fit.id==='inv147'?2.3:1.35;
  // From the back of the pigment to its mounting face. Close the gap
  // visible along the canvas from the doorway without covering the face.
  const backing=fit.endWall?r+fit.z:fit.x!=null?10-Math.abs(fit.x):installed?Math.abs(z-(fit===lisaFit?caseBack:r)):.063;
  box(0x725037,0,y,z-sign*(backing+.006)/2,frameW-.04,frameH-.04,backing-.006);
  let offset=0;
  // Recess, narrow inner gilding, concave band, carved rail and back edge.
  const profile=[[.008,.013,0x704322],[.009,.021,0xf6da8c],
    [.012,.015,0x9b5a24],[.021,.018,0xc28b40],[.009,.029,0xffdf8e],
    [.032,.042,0xb78238],[.01,.047,0xf3c875],[.014,.03,0x755128]];
  // The catalogue span includes both rails. Scale the relief separately.
  const bands=2*profile.reduce((span,[width])=>span+width,0);
  const dx=(frameW-w)/bands,dy=(frameH-h)/bands;
  for(const [s,relief,ink] of profile){
    const depth=relief*scale;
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

  const map=new T.CanvasTexture(bitmap);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  // Keep the photographic registration strip below the painted field out of view.
  if(id==='inv570'){map.offset.set(.008,.033);map.repeat.set(.984,.954)}
  // Sample the painted field inside the photographed frame.
  if(id==='inv818'){map.offset.set(.062,.09);map.repeat.set(.874,.815)}
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map}));
  face.position.set(0,y,z);
  face.rotation.y=sign>0?0:Math.PI;
  face.userData.artwork={id:'denon/'+id+'/paint',texture:'assets/museums/'+id+'.jpg',
    glass:false,lightSource:false,trainingEligible:false};
  group.add(face);
}

// The Journal loads just the chosen work. It owns and disposes this small
// replica independently of the wall and can rotate it to see the support.
export async function paintingFigure(id,parent){
  const side=venetianWall.find(w=>w.id===id);
  const portrait=id==='inv779',kit=miniature();
  const url=side?wallArt[id].url:portrait?new URL('../../../../assets/museums/inv779.jpg',import.meta.url)
    :new URL('../../../../assets/museums/inv142.jpg',import.meta.url);
  const source=await paint(url,AbortSignal.timeout(16000));
  hanging(kit,parent,source,side??(portrait?lisaFit:canaFit));
  if(id==='inv142')for(const x of [-3.3,0,3.3])kit.box(0x996445,x,0,-.105,.135,canaFit.height,.09);
  kit.mesh(parent);
  // Face the orthographic viewer on selection, then follow its drag gesture.
  parent.rotation.order='YXZ';
  parent.rotation.y=.62;parent.rotation.x=-.28;
}

function parquet({box,surface},walkIn){
  // Mitred oak planks. A dark seam catches the join along each chevron.
  const trim=walkIn ? .2 : 0;
  box(0x896144,0,-.055,-trim/2,20.4,.1,25.4-trim);
  // https://www.louvre.fr/en/explore/the-palace/from-the-mona-lisa-to-the-wedding-feast-at-cana
  // 2019 renovation, Room 711 (high confidence). The 2026 game shortcut
  // and oak border are estimates (low), not a surveyed public entrance.
  // museumRooms extends the level passage slab .028 m beyond its nominal
  // length, half at each end. Butt the boards to it without a second skin.
  const join=r-.028/2, field=join-.36;
  if(walkIn){
    const board=(left,right,start,end,color)=>{
      box(color,(left+right)/2,-.02,(start+end)/2,right-left,.04,end-start);
    };
    const a=opening-portal.half,b=opening+portal.half;
    for(const [left,right,end] of [[-10,a,r],[a,b,join],[b,10,r]]){
      board(left,right,field,field+.026,0x67412a);
      board(left,right,field+.026,field+.052,0xd4a875);
      const n=Math.ceil((right-left)/1.25),span=(right-left)/n;
      for(let k=0;k<n;k++){
        const x=left+k*span;
        board(x,x+span-.004,field+.052,end,k%2?0xb48052:0xad7549);
      }
    }
  }
  const grain=[0xb48155,0xc49360,0xc89969,0xd1a272,0xb9895c,0xcf9c67];
  for(let i=-10;i<10;i++){
    const side=i%2?1:-1;
    for(let j=-53;j<54;j++){
      const color=grain[((i+10)*71+(j+53)*11+(i*j)**2)%grain.length];
      if(walkIn&&j*.25-.195>=field)continue;
      surface(1,1,(u,v)=>{
        const z=j*.25+v*.239-side*(u-.5)*.39;
        return [i+u,0,walkIn?Math.min(z,field):z,color];
      },false);
    }
  }
}

// Cut only the ceiling and roof layers over the occupied room. Use the
// identical footprint for both grids, the pane ranges and collision.
export function windows(group,entry,front){
  const {width,depth,z,columns,rows,top}=well;
  const {spring,radius,half}=portal;
  const dx=width/columns,dz=depth/rows;
  const w=glazing(group,`
    if(p.y>${(ceiling-.01).toFixed(3)}&&p.y<dims.x+.04&&
       abs(p.x)<${(width/2).toFixed(3)}&&abs(p.z-(${z.toFixed(3)}))<${(depth/2).toFixed(3)})discard;
    if(p.z>dims.z-.08&&p.z<dims.w+.29&&p.y>${spring.toFixed(3)}&&
       length(p.xy-vec2(dims.y,${spring.toFixed(3)}))<${radius.toFixed(3)})discard;`,
    new T.Vector4(top,opening,r,front));
  w.limit([-width/2-.01,ceiling-.02,z-depth/2-.01],[width/2+.01,top+.05,z+depth/2+.01]);
  const {box}=w.frame;
  const lining=0xe0ded6,cap=0x777e81;
  const height=top-ceiling;
  for(const sign of [-1,1]){
    box(lining,sign*(width/2+.07),ceiling+height/2,z,.15,height,depth+.25);
    box(lining,0,ceiling+height/2,z+(depth/2+.07)*sign,width,height,.15);
    box(cap,sign*(width/2+.05),top,z,.21,.21,depth+.32);
    box(cap,0,top,z+(depth/2+.05)*sign,width+.24,.21,.21);
  }
  // Keep both sets of mullions out of the ceiling cutout shader.
  ceilingGrid(box,ceiling-.069,0x8e969b,0xa5a8a9,.06,.06,.144);
  ceilingGrid(box,top,cap,cap,.073,.072,.12);
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    w.surface('roof/'+i+'/'+j,1,1,(u,v)=>[
      dx*(i+u)-width/2,top,z+dz*(j+v)-depth/2,0xb3cfdb
    ],false);
  }
  // Spring from the centre of the existing exterior spokes. Both
  // reveals are cut through, including the room-side header.
  w.limit([opening-half,spring-.02,r-.09],[opening+half,spring+radius+.04,front+.3]);
  const fan=(a,q,z)=>[opening+q*Math.cos(a),spring+q*Math.sin(a),z];
  w.surface('entry/fanlight',24,1,(u,v)=>[...fan(Math.PI*u,v*radius,front+.14),0xb0cfda],false);
  for(const z of [r-.015,front+.18]){
    box(cap,opening,spring,z,2*radius+.04,.065,.079);
    for(let i=0;i<24;i++)
      w.frame.rod(cap,fan(Math.PI*i/24,radius,z),fan(Math.PI*(i+1)/24,radius,z),.034);
  }
  return w;
}

// The low-reflection case stands clear of the frontmost gilt rail.
// This is a real pane inside the existing visitor guard, never a copy
// of the painting or an overlay on the inspection camera.
function displayCase(group,{box},walkIn){
  const z=lisaFit.z+.09,shelf=1.16,head=4.06,cap=4.68;
  const metal=0xbbbcb8;
  if(walkIn){
    const glass=miniature();
    glass.surface(1,1,(u,v)=>[(u-.5)*2.2,shelf+(cap-shelf)*v,z,0xdde8e7],false);
    const cover=sheet(glass,group,[{id:'denon/inv779/case',first:0,count:6,
      collision:'behind-guard',lightSource:false}]);
    cover.material.opacity=.028;
    Object.assign(cover.userData.glazing,{kind:'clear',visibility:.972,lightSource:false});
  }

  // Recessed centre, two raised midnight-blue wings and pale surround.
  // The room excerpt stops at this wall. Do not imply side connections.
  const wall=0x19253a,stone=0xd3c6ae;
  box(0x141e2b,0,4.11,caseBack-.075,2.32,8.22,.15);
  for(const side of [-1,1]){
    box(wall,side*2.91,4.28,-12.405,3.5,7.88,.19);
    box(0xbba886,side*2.91,8.18,-12.303,3.5,.036,.022);
    box(stone,side*5.18,4.28,-12.4,.34,7.88,.2);
    // The channels return to the backboard, clear of the gilt.
    box(metal,side*1.105,(shelf+head)/2,z-.075,.07,head-shelf,.18);
    box(metal,side*1.14,(shelf+cap)/2,z-.078,.026,cap-shelf,.18);
  }
  box(stone,0,8.39,-12.4,10.7,.34,.2);
  box(stone,0,.17,-12.4,10.7,.34,.2);
  box(metal,0,head,z-.075,2.28,.075,.18);
  box(metal,0,cap,z-.075,2.30,.03,.18);
  // Floating timber shelf with a narrow upper lip and a darker underside.
  box(0x936339,0,shelf-.228,-12.03,2.38,.044,.64);
  box(0xcfa374,0,shelf-.119,-12.03,2.42,.174,.64);
  box(0xe2be91,0,shelf-.016,-12.03,2.42,.032,.64);
}

// Room number above the gallery-side opening. Seen from inside, +X
// reads to the left. Keep the plate clear of the entire arched cutout.
function roomNumber(box){
  const ink=0x433a2e,y=portal.spring+portal.radius+.26;
  box(0xe7dfce,opening,(portal.head+y+.25)/2,r-.015,portal.half*2,y+.25-portal.head,.034);
  box(0xb5a689,opening,y,r-.049,.52,.199,.036);
  function stroke(x,v,w,h,angle=0){
    box(ink,opening+x,y+v,r-.071,w,h,.012,0,0,angle);
  }
  stroke(.129,.054,.092,.018);
  stroke(.114,0,.019,.124,.411);
  for(const x of [0,-.124]){
    stroke(x,0,.018,.121);
    stroke(x+.017,.043,.043,.016,.63);
    stroke(x,-.054,.066,.014);
  }
}

const wallArt={
  inv139:{
    url:new URL('../../../../assets/museums/inv139.jpg',import.meta.url),
    artist:"Paolo Veronese",original:"Vierge à l'Enfant avec saint Georges et sainte Justine présentant un bénédictin agenouillé",date:[1554, 1554],
    source:'https://collections.louvre.fr/ark:/53355/cl010066781',
    fact:t('art.inv139.fact',"The kneeling monk opens one hand and rests the other on his chest. Saint Justina leans over him to introduce him to Mary and the child. Around 1554 Veronese painted this scene for the Benedictines of San Giorgio Maggiore in Venice.")
  },
  rf2110:{
    url:new URL('../../../../assets/museums/rf2110.jpg',import.meta.url),
    artist:"Palma Giovane",original:"Vincenzo Cappello (1469-1541), amiral, diplomate et procurateur vénitien, dit à tort Portrait de Nicolo Cappello (1547-1613), petit-fils du précédent et gouverneur de galère en 1576",date:[1575, 1600],
    source:'https://collections.louvre.fr/ark:/53355/cl010059464',
    fact:t('art.rf2110.fact',"Follow the row of gold discs on the red cloak down to the helmet. This Venetian admiral was once mistaken for his grandson Nicolò. The Louvre identifies him as Vincenzo Cappello, who died in 1541, decades before Palma Giovane painted the portrait.")
  },
  inv125:{
    url:new URL('../../../../assets/museums/inv125.jpg',import.meta.url),
    artist:"Paris Bordon",original:"Un couple mythologique (Vénus et Anchise?)",date:[1550, 1575],
    source:'https://collections.louvre.fr/ark:/53355/cl010062331',
    fact:t('art.inv125.fact',"The two heads touch at the top of the oval. Below their clasped hands, the woman holds a little bunch of leaves. Could these be Venus and Anchises? The Louvre leaves the question open. An inventory places the painting in Paris by 1672.")
  },
  inv137:{
    url:new URL('../../../../assets/museums/inv137.jpg',import.meta.url),
    artist:"Paolo Veronese, possibly with Benedetto Caliari",original:"Suzanne et les vieillards",date:[1500, 1600],
    source:'https://collections.louvre.fr/ark:/53355/cl010061271',
    fact:t('art.inv137.fact',"At the edge of the basin a tiny dog peers out from the folds of cloth. Above it, Susanna draws her arms across her chest as two men lean in. The Louvre credits Veronese and leaves open a possible role for Benedetto Caliari.")
  },
  inv402:{
    url:new URL('../../../../assets/museums/inv402.jpg',import.meta.url),
    artist:"Palma Vecchio",original:"L'Adoration des bergers avec une donatrice",date:[1520, 1525],
    source:'https://collections.louvre.fr/ark:/53355/cl010061939',
    fact:t('art.inv402.fact',"The woman at the far left presses her palms together. Across from her a shepherd crosses his hands over his chest. Louis XIV bought this scene in 1685 from Antoine Benoist, who made wax portraits for the king.")
  },
  inv818:{
    url:new URL('../../../../assets/museums/inv818.jpg',import.meta.url),
    artist:"Lorenzo Lotto",original:"L'Adoration de l'Enfant Jésus avec la Vierge, saint Joseph, le petit saint Jean Baptiste, sainte Élisabeth, saint Zacharie et trois anges ou La Reconnaissance de la nature divine du Christ",date:[1525, 1550],
    source:'https://collections.louvre.fr/ark:/53355/cl010062367',
    fact:t('art.inv818.fact',"Look at the three angels bending over the two children. The little boy standing beside Jesus is John the Baptist. In 1683 the French royal inventory listed the painter as Dosso Dossi. Today the Louvre credits Lorenzo Lotto.")
  },
  inv752:{
    url:new URL('../../../../assets/museums/inv752.jpg',import.meta.url),
    artist:"Titian",original:"Jupiter et Antiope, dit aussi La Vénus du Pardo",date:[1525, 1550],
    source:'https://collections.louvre.fr/ark:/53355/cl010062278',
    fact:t('art.inv752.fact',"Look up into the branches above the sleeping woman. A winged archer takes aim among the leaves. The Louvre leaves the exact story open, but the painting’s nickname has a precise address. It comes from El Pardo, a royal palace near Madrid.")
  },
  inv750:{
    url:new URL('../../../../assets/museums/inv750.jpg',import.meta.url),
    artist:"Titian",original:"Saint Jérôme pénitent",date:[1500, 1600],
    source:'https://collections.louvre.fr/ark:/53355/cl010062277',
    fact:t('art.inv750.fact',"Start at the book on the rock and follow Jerome’s gaze to the little crucifix on the tree. A lion almost disappears into the shade behind him. This patch of wilderness once hung at Hampton Court in the collection of Charles I of England.")
  },
  inv742:{
    url:new URL('../../../../assets/museums/inv742.jpg',import.meta.url),
    artist:"Titian",original:"La Vierge à l' Enfant avec saint Étienne, saint Jérôme et saint Maurice",date:[1500, 1525],
    source:'https://collections.louvre.fr/ark:/53355/cl010066783',
    fact:t('art.inv742.fact',"Follow the arc of Stephen’s palm frond down to the child reaching for his mother. Beside them, two heads bend over a single book. The sculptor Gian Lorenzo Bernini brought this painting to Paris in 1665 as a gift for Louis XIV.")
  },
  inv148:{
    url:new URL('../../../../assets/museums/inv148.jpg',import.meta.url),
    artist:"Paolo Veronese",original:"Saint Marc couronnant les Vertus théologales",date:[1553, 1556],
    source:'https://collections.louvre.fr/ark:/53355/cl010064381',
    fact:t('art.inv148.fact',"Look up at the gold crown suspended between two banks of clouds. Veronese counted on that upward glance. The canvas once filled the center of the ceiling in the Sala della Bussola at the Doge’s Palace in Venice. It reached the Louvre in 1798.")
  },
  inv748:{
    url:new URL('../../../../assets/museums/inv748.jpg',import.meta.url),
    artist:"Titian",original:"Le Couronnement d'épines",date:[1540, 1543],medium:'Oil on poplar',
    source:'https://collections.louvre.fr/ark:/53355/cl010064395',
    fact:t('art.inv748.fact',"Trace the long rods to the point where they cross over Christ’s head. Above the struggle a marble bust sits perfectly still. Titian painted this scene on poplar for a burial chapel in Santa Maria delle Grazie in Milan. The panel came to the Louvre in 1797.")
  },
  inv138:{
    url:new URL('../../../../assets/museums/inv138.jpg',import.meta.url),
    artist:'Paolo Veronese · Benedetto Caliari (?)',original:'Esther et Assuérus',date:[1500,1600],
    source:'https://collections.louvre.fr/ark:/53355/cl010061270',
    fact:t('art.inv138.fact','Two women support Esther as the king watches from his throne. Look for the small animal curled up at the foot of the throne. The painting belonged to the Bonaldi family in Venice before Louis XIV acquired it in 1662.')
  },
  inv146:{
    url:new URL('../../../../assets/museums/inv146.jpg',import.meta.url),
    artist:'Paolo Veronese',original:'Les Pèlerins d’Emmaüs',date:[1500,1600],
    source:'https://collections.louvre.fr/ark:/53355/cl010067589',
    fact:t('art.inv146.fact','As the pilgrims lean towards Christ, two girls play with a dog below the table. Look for another dog beside the man with the staff. This canvas passed from the Duke of Savoy to a French marshal and then to Louis XIII.')
  },
  inv147:{
    url:new URL('../../../../assets/museums/inv147.jpg',import.meta.url),
    artist:'Paolo Veronese',original:'Jupiter foudroyant les Vices',date:[1553,1556],
    source:'https://collections.louvre.fr/ark:/53355/cl010064379',
    fact:t('art.inv147.fact','Look at Jupiter’s foot at the top of the oval. You seem to be standing right beneath him. That was the view from the Council of Ten’s audience chamber in Venice. Veronese painted the scene for the centre of its ceiling in the Doge’s Palace.')
  },
  inv570:{
    url:new URL('../../../../assets/museums/inv570.jpg',import.meta.url),
    artist:'Jacopo Tintoretto',original:'Le Couronnement de la Vierge, dit Le Paradis',date:[1575,1600],
    source:'https://collections.louvre.fr/ark:/53355/cl010064392',
    fact:t('art.inv570.fact','Follow the arcs of cloud up to the pool of gold at the top. Tintoretto gathered this crowd into a sketch for the Great Council chamber in Venice’s Doge’s Palace. Even the sketch stretches more than three and a half metres across.')
  }
};
function wallRecord(w){
  const {id,name,width,height,x,y,z,stand,frameW,frameH}=w;
  const {artist,original,date,source,fact}=wallArt[id];
  const [u,v]=w.endWall?[x,stand]:[stand,z];
  const distance=Math.max(frameW,frameH)*1.25;
  const eye=w.endWall?[x,y,z+distance]:[x-Math.sign(x)*distance,y,z];
  return {id,name:t('art.'+id+'.name',name),artist,original,date,source,fact,
    accession:id.startsWith('rf')?'RF '+id.slice(2):'INV '+id.slice(3),medium:wallArt[id].medium??'Oil on canvas',width,height,
    station:[u,v,2.65],arrival:[u,v,w.endWall?Math.PI:Math.sign(x)*Math.PI/2],
    shot:{eye,target:[x,y,z],width:frameW+.12,height:frameH+.12}};
}

export async function plan(signal){
  const [lisa,cana,...side]=await Promise.all([
    paint(new URL('../../../../assets/museums/inv779.jpg',import.meta.url),signal),
    paint(new URL('../../../../assets/museums/inv142.jpg',import.meta.url),signal),
    ...venetianWall.map(w=>paint(wallArt[w.id].url,signal))
  ]);
  const works=[
    {id:'inv779',name:t('art.inv779.name','Mona Lisa'),artist:'Leonardo da Vinci',accession:'INV 779',
      original:'Portrait de Lisa Gherardini, dite La Joconde',date:[1503,1519],medium:'Oil on poplar',width:lisaFit.width,height:lisaFit.height,
      fact:t('art.inv779.fact','Follow the soft shadow at the corner of Lisa Gherardini’s mouth. Leonardo da Vinci let one tone melt into the next, leaving the edge of her smile for your eye to finish. That haze returns in the mountains beyond her shoulder. In 1966, the Louvre chose its largest room to make space for the crowds drawn to this little portrait.'),
      station:[0,-8.6,3.65],arrival:[1.52,-7.8,Math.PI+.09],
      shot:{eye:[0,lisaFit.y,lisaFit.z+1.51],target:[0,lisaFit.y,lisaFit.z],width:.83,height:1.08}},
    {id:'inv142',name:t('art.inv142.name','The Wedding Feast at Cana'),artist:'Paolo Veronese',accession:'INV 142',
      original:'Les Noces de Cana',date:[1562,1563],medium:'Oil on canvas',width:canaFit.width,height:canaFit.height,
      fact:t('art.inv142.fact','At the far right a servant tips a heavy jar and pours a stream of red wine. That small gesture gives away the miracle in Paolo Veronese’s enormous wedding party. Monks once ate alongside these guests at San Giorgio Maggiore in Venice. Napoleon’s troops seized the canvas in 1798. In 1815, fearing damage on the journey back, the two sides agreed to exchange it for a banquet scene by Charles Le Brun.'),
      station:[0,6.35,5.9],arrival:[-1.2,4.3,.15],
      shot:{eye:[0,canaFit.y,-.8],target:[0,canaFit.y,canaFit.z],width:10.79,height:7.56}},
    ...venetianWall.map(wallRecord)
  ];
  return {...galleryFit.denon,revealHeight:4.34,works,pitch:.075,dist:2.95,draw({kit,group,barrier,walkIn=false}){
    const {box,rod}=kit;
    parquet(kit,walkIn);
    box(0xe4e4df,0,ceiling+.1,0,20.5,.2,25.5);
    if(walkIn){
      barrier(0,well.z,well.width,well.depth,0,well.top-.07,well.top+.06);
    }else{
      box(0xfffef4,0,ceiling-.02,well.z,well.width,.09,well.depth);
      ceilingGrid(box,ceiling-.069,0x8e969b,0xa5a8a9,.06,.06,.144);
    }
    displayCase(group,kit,walkIn);
    for(const a of [-1,1]){
      // Enter beside the Veronese. Its full frame and guardrail occupy
      // the centre of this wall. Leave the right aisle open to the gallery.
      if(walkIn&&a===1){
        const {half,head}=portal;
        const left=opening-half,right=opening+half;
        for(const [ink,z,h,d,y] of [[0x192438,r+.1,10.2,.2,ceiling/2],[0xd3c6ae,r-.04,10,.09,.16]]){
          box(ink,(left-h)/2,y,z,h+left,2*y,d);
          box(ink,(right+h)/2,y,z,h-right,2*y,d);
        }
        box(0x192438,opening,(head+ceiling)/2,r+.1,2*half,ceiling-head,.2);
        roomNumber(box);
      }else{
        box(0x192438,0,5.4,a*12.6,20.4,10.8,.2);
        box(0x121b2c,0,.16,a*12.46,20,.32,.09);
      }
      box(0x202c42,a*10.1,5.4,0,.2,10.8,25);
      box(0xd3c6ae,a*9.95,.16,0,.12,.32,25);
      for(const z of [-12.12,12.12]){
        box(0xada9a1,a*9.82,5.3,z,.42,10.6,.75);
        box(0xe0dcd1,a*9.59,5.3,z,.11,10.6,.62);
        box(0xeee9dd,a*9.66,10.22,z,.66,.21,1.06);
        barrier(a*9.77,z,.53,.8);
      }
      for(let z=-12;z<=12;z+=2)box(0x141f33,a*9.999,5,z,.008,10,.017);
      box(0xeae4dc,a*9.68,10.46,0,.75,.4,25);
      box(0xeae4dc,0,10.46,a*12.25,20,.42,.65);
    }
    // The small object label is beside the Veronese, just inside
    // the doorway. Its face points into the gallery along negative Z.
    const labelX=(canaFit.frameW/2+opening-portal.half)/2;
    box(0x404557,labelX,1.25,r-.019,.38,.166,.038);
    for(let i=0;i<5;i++)box(0xccc9c3,labelX+.028,1.30-i*.022,r-.04,
      i===0?.147:.246,i===0?.011:.005,.004);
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
    hanging(kit,group,lisa,lisaFit,true);
    hanging(kit,group,cana,canaFit,true);
    // Rotate each complete frame with its canvas. The local front is +Z.
    venetianWall.forEach((w,i)=>{
      const mount=new T.Group(),trim=miniature();
      mount.position.set(w.x,w.y,w.z);
      mount.rotation.y=w.endWall?0:-Math.sign(w.x)*Math.PI/2;
      hanging(trim,mount,side[i],w);
      trim.mesh(mount);
      group.add(mount);
      if(w.endWall)barrier(w.x,w.z-.025,w.frameW,.28,0,w.y-w.frameH/2,w.y+w.frameH/2);
      else barrier(w.x+Math.sign(w.x)*.025,w.z,.28,w.frameW,0,w.y-w.frameH/2,w.y+w.frameH/2);
    });
    const [,guardZ,guardW,guardD]=guards.denon[0];
    const end=guardW/2-.027,railZ=guardZ-guardD/2+.027;
    for(let i=-5;i<=5;i++){
      const x=end*i/5;
      rod(0x797370,[x,0,railZ],[x,.63,railZ],.023);
    }
    rod(0xc4bbae,[-end,.63,railZ],[end,.63,railZ],.027);
  }};
}
