// Stanford Shopping Center. Mapped outlines and storefront positions from
// OpenFreeMap 14/2631/6351, © OpenStreetMap contributors (ODbL).
// https://www.simon.com/brands/center/stanford-shopping-center
// https://www.bararch.com/stanford-shopping-center
// https://www.kdcaia.com/projects/bloomingdales-palo-alto-exlbp
// https://www.apple.com/retail/stanfordshoppingcenter/
// https://www.architectmagazine.com/project-gallery/apple-store-stanford_o/
// Heights, partitions, displays and door positions are visual estimates.
import {surface} from './campusMasonry.js';

const milk='#f7efe1',sand='#dcc6a7',silver='#cfdbdf',slate='#33424a',wood='#986044',oak='#deb076';
const sea='#99c3c7',bronze='#66514a',night='#27333d';
// Centroid, footprint area, parapet height and street-facing edge midpoints
// in local east/south metres from 37.443, -122.172. A merged retail block
// can have several different shop fronts and a blank shared party wall.
const blocks=[
  [-57,106,5400,6.5,'apple',[
    [-35,136,'Apple'],[-42,101,'Brunello Cucinelli|Loro Piana'],[-37,77,'Louis Vuitton'],
    [-49,54,"Sigona’s Farmers Market"],[-89,106,'Brooks Brothers|Tesla|Sephora']]],
  [3,149,2031,7,'burberry',[[-17,134,'Burberry'],[-13,116,'Cartier'],[-7,167,'Rolex|Hermès']]],
  [-53,204,3928,15,'neiman',[[-59,164,'Neiman Marcus'],[-23,198,''],[-57,234,''],[-93,201,'']]],
  [8,89,7207,15.7,'macys',[[-8,64,'Macy’s'],[57,61,''],[64,121,''],[-16,102,'']]],
  [-36,10,4552,6.8,'jewelers',[[-13,46,'CH Premier Jewelers|Frette'],[-77,30,'Taro San|Pacific Catch']]],
  [8,19,692,7.2,'baguette',[[19,12,'La Baguette']]],
  [19,-40,6180,7.4,'avenue',[[25,-12,'Aesop'],[62,-56,'Tempur-Pedic|Vince|Max Mara|David Yurman|Nespresso'],[-13,-18,'Shreve & Co.|See’s Candies']]],
  [79,16,4214,7.6,'lane',[[42,-13,'Banana Republic|Tory Burch|Coach|lululemon'],[42,34,'Gap'],[100,3,'Free People']]],
  [108,-44,2694,9.7,'galleria',[[131,-23,'Levi’s|Gorjana'],[87,-62,'Aritzia|J.Crew|Arc’teryx']]],
  [-17,-113,3167,7.7,'pottery-barn',[[-33,-99,'Pottery Barn']]],
  [106,48,2546,7.4,'promenade',[[93,35,'Wetzel’s Pretzels|Pandora|Läderach|Joe & The Juice'],[120,60,'World Wrapps|Pressed']]],
  [157,-2,1539,9.2,'victoria',[[134,16,'Victoria’s Secret']]],
  [139,-92,2636,10.8,'true-food',[[157,-99,'True Food Kitchen'],[119,-99,'Vuori'],[164,-58,'K. Minamoto']]],
  [198,-38,1586,10.1,'anthropologie',[[172,-48,'Anthropologie & Co.']]],
  [210,-96,3834,21,'bloomingdales',[[191,-75,'Bloomingdale’s'],[229,-116,''],[185,-119,''],[235,-72,'']]],
  [76,-151,5309,8.3,'urban',[[77,-116,'Urban Outfitters'],[36,-176,'Blue Bottle Coffee'],[114,-112,'L’Occitane']]],
];

export function shoppingCenter(data,frame){
  const [ox,oz]=frame.position(37.443,-122.172);
  const nearby=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.campusArt||h.size<550||h.size>8000||
      Math.abs(h.x-ox)>230||Math.abs(h.z-oz)>220)continue;
    nearby.push({h,cell});
  }
  for(const [x,z,area,height,id,rows] of blocks){
    const hit=nearby.find(({h})=>Math.abs(h.size-area)<area*.12&&Math.hypot(h.x-ox-x,h.z-oz-z)<7);
    if(!hit)continue;
    const {h,cell}=hit,ring=h.rim[0],faces=new Map();
    for(const [a,d,names] of rows){
      const edge=ring.findIndex(([u,v],i)=>{
        const [q,t]=ring[(i+1)%ring.length];
        return Math.hypot((u+q)/2-ox-a,(v+t)/2-oz-d)<3&&Math.hypot(q-u,t-v)>8;
      });
      if(edge>=0)faces.set(edge,{shops:names?names.split('|'):[],main:names===rows[0][2]});
    }
    if(![...faces.values()].some(f=>f.main))continue;
    const art={id,wall,faces,entryId:'stanford-shopping-'+id,approach:9.4,pitch:-.11};
    if(id==='apple'&&!pavilion(h,cell,art,height))continue;
    Object.assign(h,{campusArt:art,name:rows[0][2].split('|')[0],height,
      tiered:true,shape:'flat',unknown:false,pitched:false,colour:id==='bloomingdales'?milk:sand,
      tile:'#c8c4bb',front:null,metadata:{'building:material':'concrete'}});
  }
}

// A real recess in the existing shop block. The back and two returns are
// solid, while the thin floating canopy is a separate landable roof.
function pavilion(h,cell,art,height){
  const ring=h.rim[0],edge=[...art.faces].find(([,v])=>v.main)[0];
  const next=(edge+1)%ring.length,[x,z]=ring[edge],[u,v]=ring[next];
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  if(l<33||l>39||dz<.98)return false;
  const depth=5.05,at=(a,d)=>[x+a*dx+d*dz,z+a*dz-d*dx];
  const rim=[at(-1.2,2),at(l+1.2,2),at(l+1.2,-depth),at(-1.2,-depth)];
  const [a,d]=at(l/2,-1.5),anchor={x:h.x,z:h.z};
  h.anchor=anchor;
  h.rim=[ring.slice(),...h.rim.slice(1)];
  h.rim[0][edge]=at(0,-depth);
  h.rim[0][next]=at(l,-depth);
  h.size-=depth*l;
  art.depth=depth;
  cell.houses.push({x:a,z:d,anchor,rim:[rim],size:(l+2.4)*(depth+2),height,lift:height-.19,
    tiered:true,part:'band',shape:'flat',colour:silver,tile:silver,campusArt:{wall(){}}});
  return true;
}

function wall(b,kit){
  const {x,z,u,v,l,i,base,wall:cap,signs,quad}=kit;
  const {faces,id,depth}=b.campusArt;
  const dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  if(l>2.6)band(l/2,cap-.13,.04,l+.22,.23,.32,milk);
  const face=faces.get(i);
  if(!face)return;
  const {shops,main}=face;
  const panel=(a,y,w,h,d,t)=>quad(p(a-w/2,base+y,d),p(a-w/2,base+y+h,d),
    p(a+w/2,base+y+h,d),p(a+w/2,base+y,d),t);
  const plaque=(name,a,y,w,h,d,t,light=false)=>{
    const [s,plaque,f]=p(a,base+y,0);
    signs.push({name,engraved:true,plaque,letterHeight:h,projection:d,light,theme:{tint:t},
      front:{a:s,c:f,nx:dz,nz:-dx,l:w}});
  };
  const entry=(a,d=0)=>{
    const [s,,f]=p(a,base,d);
    b.doors.push({x:s,z:f,primary:main&&!b.doors.some(v=>v.primary),length:3.1,normal:Math.atan2(dz,-dx)});
  };
  const rise=cap-base;
  if(id==='apple'&&main){
    entry(l/2,depth);
    // Champagne wall, underlit accessories and warm maple display runs.
    panel(l/2,0,l,rise-.15,.05,'#ccbba5');
    panel(l/2,1.64,l-4,1.98,.09,'#fff8e4');
    band(l/2,cap-.21,depth/2,l,.12,depth,'#fff6db');
    for(let j=0;j<14;j++){
      const a=(j+.5)*l/14;
      for(let n=0;n<3;n++){
        const m=a+(n-1)*.59;
        panel(m,1.97,.45,1.26,.12,[night,sea,'#ad7464',slate,wood][(j+n*2)%5]);
        panel(m,2.11,.36,.91,.14,[oak,'#b8ced2','#707695'][(j+n)%3]);
      }
      band(a,cap-.35,depth/2,.064,.16,depth,slate);
      if(j===2||j===6||j===7||j===11)continue;
      // Keep the three passages and centre sightline open.
      band(a,base+.87,1.68,2.29,.15,1.06,oak);
      for(const side of [-1,1]){
        band(a+side*.99,base+.36,1.68,.12,.91,1.04,wood);
        band(a+side*.51,base+1.11,1.62,.57,.35,.065,night);
        band(a+side*.51,base+1.12,1.66,.53,.3,.02,sea);
      }
    }
    // Pale overhead transoms and fins leave an open shop at eye height.
    for(let j=0;j<=14;j++){
      const a=j*l/14;
      band(a,base+4.48,depth,.06,3.59,.36,'#b7d4d6');
      if(j!==3&&j!==7&&j!==11)band(a,base+1.27,depth,.048,2.83,.08,silver);
    }
    band(l/2,cap-.15,depth+1.95,l+2.46,.26,.21,silver);
    plaque('Apple',l/2,4.73,4.86,1.25,.12,'#ccbba5');
    return;
  }

  const bloom=id==='bloomingdales',anchor=bloom||id==='macys'||id==='neiman';
  const timber=id==='true-food'||id==='anthropologie'||id==='galleria'||id==='victoria';
  const half=l/2;
  if(anchor){
    // Translucent curtain wall beside offset cuts in white stone at
    // Bloomingdale’s. Narrow breaks and fluted piers on the other anchors.
    const rows=bloom?5:3;
    panel(half,.04,l,4.08,.04,night);
    for(let j=0;j<rows;j++){
      const h=(rise-4.5)/rows,y=4.24+j*h;
      const tone=j%2?'#dfded6':'#e6e4dc';
      const front=bloom?l*.445:l,step=front/6;
      for(let k=0;k<6;k++){
        const a=(k+.5)*step;
        panel(a,y,step-.08,h-.065,.09,tone);
        if(k===(j*3+1)%5)panel(a,y+.13,step*.52,h-.21,.12,j%2?sea:slate);
      }
      if(bloom){
        const w=(l-front)/14;
        for(let k=0;k<14;k++)panel(front+(k+.5)*w,y,w-.13,h-.095,.18,
          ['#9caeaf','#bbcac9','#c5d5d5','#b6c4cd','#baccce'][(j+k%3)%5]);
      }
    }
    if(!bloom)for(let a=1.3;a<l;a+=2.75)band(a,base+rise*.62,.23,.29,rise*.72,.54,milk);
    if(!main)return;
    const name=shops[0],w=Math.min(16,l*.38);
    band(half,cap-2.16,.5,w+1,2.44,.63,milk);
    plaque(name,half,rise-2.16,w,2.22,.86,milk);
  }
  if(timber){
    const count=Math.max(1,Math.round(l/2.6));
    panel(half,4.72,l,rise-5,.075,'#506677');
    for(let n=0;n<=count;n++)band(l*n/count,base+(4.7+rise)/2,.32,.15,rise-4.72,.56,bronze);
    for(const y of [4.98,5.3,5.62,rise-.64,rise-1.01])band(half,base+y,.39,l,.13,.28,wood);
    band(half,cap-.23,1,l+.4,.26,2.12,wood);
    band(half,cap-.09,2.03,l+.51,.26,.23,slate);
  }

  const step=l/shops.length;
  shops.forEach((name,j)=>{
    const w=Math.min(step-.32,anchor?18:26);
    const a=(j+.5)*step;
    const dark=/Burberry|Tesla|Sephora|Piana|Vuitton|Aritzia/.test(name);
    const tint=dark?night:timber?oak:/Hermès/.test(name)?'#e79f52':/Occitane/.test(name)?'#efc148':milk;
    entry(a);
    if(!anchor&&step>w+2){
      // Flank broad shop windows with additional display bays, keeping
      // neighbouring store names on separate, uninterrupted fascias.
      const count=Math.ceil((step-w)/9),span=(step-w)*.5/count;
      for(const side of [-1,1])for(let k=0;k<count;k++){
        const m=a+side*(w/2+(k+.5)*span);
        panel(m,.27,span-.3,3.1,.07,'#426377');
        panel(m,.27,span-.3,.38,.11,bronze);
        panel(m,3.04,span-.34,.3,.12,sea);
        band(m,base+3.57,.63,span,.14,1.36,slate);
      }
    }
    panel(a,0,w,anchor?4.1:4.82,.12,tint);
    const n=Math.max(3,2*Math.floor(w/5)+1),width=(w-.51)/n;
    for(let k=0;k<n;k++){
      const m=a+(k-(n-1)/2)*width;
      panel(m,.04,width-.085,3.39,.165,(j+k)%2?'#476070':'#587182');
      const edge=m-width/2+.08;
      quad(p(edge,base+3.37,.19),p(edge+width*.64,base+3.37,.19),
        p(edge+width*.28,base+1.57,.19),p(edge,base+1.18,.19),'#77919c');
      if(k===(n-1)/2){
        for(const side of [-1,1])band(m+side*.16,base+1.39,.27,.06,.72,.075,silver);
        panel(m,0,.08,3.36,.22,slate);
      }else{
        panel(m,.16,width*.78,.31,.23,tint);
        panel(m,.48,width*.43,.72,.24,k%2?oak:silver);
      }
    }
    const signWidth=Math.min(w-.45,Math.max(4.1,name.length*.62));
    if(!anchor)plaque(name,a,4.1,signWidth,1.12,.2,tint,dark);
    band(a,base+3.49,.67,w,.14,1.48,dark?slate:wood);
    if(timber){
      for(let k=0;k<=n;k++)band(a-w/2+w*k/n,base+3.29,1,.08,.26,1.96,bronze);
      band(a,base+3.34,1.89,w,.16,.21,bronze);
    }
  });
}
