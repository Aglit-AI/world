// Southside residence halls, fitted to OpenFreeMap's measured outlines.
// https://housing.berkeley.edu/explore-housing-options/residence-halls/units-1-2-and-3-residence-halls/
// https://newsarchive.berkeley.edu/news/berkeleyan/2005/04/12_dorms.shtml
// Unit 2, Towle lawn, cantilevered bays, tower bracing and courtyard canopy
// https://housing.berkeley.edu/wp-content/uploads/20251107_Unit2_bhs_004-750x500-1-700x500.jpg
// https://housing.berkeley.edu/wp-content/uploads/20230221_VirtualTourDay1_bhs_016-750x500-1-700x500.jpg
// Unit 3, stair screens and blade canopies along the street
// https://housing.berkeley.edu/wp-content/uploads/20210507_Unit3GBCDay_bhs_070-750px-700x500.jpg
// Door offsets, furnishings, bay spacing and the dining facade are estimates.
// Coordinates in each row are metres east and south of the original Cal
// map pin. They locate buildings; the actual footprints supply every wall.
import {box as solid} from '../../../mechanics/climb/solids.js';
const white='#e7deca', shadow='#344552', metal='#667477', brass='#dcb569';
const sites={
  2628:[2,37.86609,-122.25477,[
    ['Cunningham Hall',-43,-22,'#809697'],
    ['Davidson Hall',48,-20,'#8e7566'],
    ['Griffiths Hall',43,27,'#959778'],
    ['Ehrman Hall',-50,24,'#728897'],
    ['Towle Hall',9,-31,'#b47750','infill'],
    ['Wada Hall',-10,33,'#9d765c','infill']
  ]],
  2627:[3,37.867182,-122.260358,[
    ['Norton Hall',-43,-22,'#6d8a92'],
    ['Spens-Black Hall',31,-34,'#9a7b60'],
    ['Priestley Hall',42,26,'#68857d'],
    ['Ida Sproul Hall',-50,27,'#869397'],
    ['Café 3',-1,2,'#9a7358','dining']
  ]]
};

export function units(data,frame,key,tile){
  const info=sites[tile];
  if(!info)return;
  if(tile===2627)telegraphFronts(data,frame);
  const [unit,lat,lon,addresses]=info,[cx,cz]=frame.position(lat,lon);
  const near=[];
  for(const part of data.cells.values())for(const h of part.houses){
    if(!h.lift&&!h.part&&!h.campusArt&&h.size>280&&h.rim.length===1&&
       Math.abs(h.x-cx)<76&&Math.abs(h.z-cz)<60)near.push(h);
  }
  let found=0;
  for(const [name,dx,dz,tone,type='tower'] of addresses){
    const h=near.find(b=>!b.campusArt&&Math.hypot(b.x-cx-dx,b.z-cz-dz)<12&&
      (type==='tower'?b.size<750:type==='dining'?b.size>1700:b.size>760));
    if(!h)continue;
    const dining=type==='dining',modern=type==='infill';
    const ring=h.rim[0];
    let edge=-1,best=-Infinity,anchor;
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
      const l=Math.hypot(u-x,v-z),a=(x+u)/2,b=(z+v)/2;
      // Face the shared quad. The two dining entrances face Durant.
      const score=l-(dining?(b-cz):Math.hypot(a-cx,b-cz))*.65;
      if(l>16&&score>best){best=score;edge=i;anchor={x:a,z:b}}
    }
    if(edge<0)continue;
    const tall=type==='tower';
    const floors=tall?8:modern?6:0;
    const height=dining?5.72:modern?25.86:Math.min(33.5,Math.max(30.8,h.height));
    Object.assign(h,{name,anchor,shape:'flat',tiered:true,unknown:false,
      levels:floors+1,height,colour:tall?(unit===2?'#d2bc94':'#e5decd'):modern?'#e6dfdb':'#b59776',
      tile:dining?'#897e73':'#aaa89f',pitched:false,
      campusArt:{wall:residence,edge,type,floors,tone,unit,approach:6,
        entryId:'ucb-unit-'+unit+'-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}});
    found++;
    if(!data.names.some(([n,x,z])=>Math.hypot(x-h.x,z-h.z)<45&&
       (n===name||dining&&n==='Cafe 3')))data.names.push([name,anchor.x,anchor.z,false,'building',undefined,h.rim]);
  }
  if(found<4)return;
  const yaw=unit===2?.161:.149,co=Math.cos(yaw),si=Math.sin(yaw);
  const at=(u,v)=>[cx+u*co+v*si,cz+v*co-u*si];
  // Unit 3 surrounds the dining commons, so the open seating is east of
  // the building. At Unit 2 the central lawn itself occupies that space.
  const [x,z]=unit===2?at(1,1):at(45,3);
  const cell=data.cells.get(key(x,z))||[...data.cells.values()].find(part=>part.houses.some(h=>near.includes(h)));
  if(!cell)return;
  cell.sites.push({kind:'monument',x,z,yaw,unit,draw:courtyard});
  data.names.push(['Unit '+unit+' Residence Halls',...at(unit===2?-6:45,unit===2?2:3),true,'poi']);
  // The central Unit 2 footprint is an open shade canopy above a paved
  // terrace. Retain its measured roof boundary, leave the lawn route open.
  if(unit===2)for(const part of data.cells.values())for(const h of part.houses){
    if(h.campusArt||h.lift||h.part||h.rim.length!==1||h.rim[0].length!==4||
      h.size<30||h.size>63||Math.hypot(h.x-cx-6.2,h.z-cz-1.5)>2.3)continue;
    Object.assign(h,{lift:3.28,height:3.57,shape:'flat',tile:'#747779',pitched:false,
      colour:'#aba79e',unknown:false,campusArt:{wall:shadeCanopy}});
  }
  const planting=unit===2?[[-35,3],[-19,-8],[12,-8],[27,1],[22,13],[-20,14]]:[[39,-13],[51,-10],[52,15],[39,20],[-42,14]];
  for(const [i,[u,v]] of planting.entries()){
    const [a,b]=at(u,v);
    const local=data.cells.get(key(a,b));
    if(!local||local.trees.some(([p,q])=>Math.hypot(a-p,b-q)<4))continue;
    local.trees.push([a,b,'garden',i%3?'coastOak':'redwood']);
  }
}

function shadeCanopy(b,{x,z,base,box}){
  const a=x+(b.x-x)*.13,c=z+(b.z-z)*.13;
  box(a,base-2.19,c,.19,4.42,.19,.16,metal);
  box(a,base-.12,c,.38,.25,.38,.16,white);
}

function residence(b,{x,z,u,v,l,i,base,wall,box,quad,signs}){
  const {type,edge,floors,tone,unit}=b.campusArt;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx),mid=l/2;
  const at=(s,y,r)=>[x+s*dx+r*dz,y,z+s*dz-r*dx];
  const strip=(s,y,r,w,t,d,col)=>box(...at(s,y,r),w,t,d,yaw,col);
  // Flush glass faces keep the repeated panes in the existing block mesh.
  function panel(s,y,r,w,t,col){
    quad(at(s-w/2,y+t/2,r),at(s+w/2,y+t/2,r),
      at(s+w/2,y-t/2,r),at(s-w/2,y-t/2,r),col);
  }
  const dining=type==='dining',modern=type==='infill',tower=type==='tower';
  strip(mid,wall-.21,.19,l+.49,.39,.86,white);
  if(l<2.9)return;
  const floor=base+(dining?4.98:4.08),pitch=(wall-floor-.54)/Math.max(1,floors);
  panel(mid,(base+floor)*.5,.07,l-.17,floor-base,shadow);
  const panes=Math.max(1,Math.round(l/2.21));
  for(let k=0;k<panes;k++)strip((k+.5)*l/panes,base+1.91,.11,l/panes-.15,3.58,.27,k%3===1?'#607785':'#49617a');
  strip(mid,floor-.18,.15,l+.2,.36,.79,white);

  if(dining){
    strip(mid,base+3.24,.55,l,.23,1.43,'#687980');
    for(let j=1;j<l-1;j+=5.1){
      strip(j,base+1.62,.92,.28,3.25,.26,tone);
      strip(j,base+3.06,.53,.23,.22,1.47,brass);
    }
    if(i===edge){
      door(l*.36,'CAFÉ 3',6.2,true);
      door(l*.84,'BEAR MARKET',6.1,false);
    }
    return;
  }
  if(i===edge){
    door(mid,b.name.toUpperCase(),5.89,true);
    if(modern){
      const [a,,c]=at(mid-5.1,0,4.05),tint='#bb592d';
      for(const dir of [-1,1])strip(mid-5.1+dir*.93,base+.22,4.05,.14,1.77,.12,'#c49b62');
      strip(mid-5.1,base+.78,4.05,1.89,.78,.12,tint);
      signs.push({name:b.name,engraved:true,light:true,theme:{tint},
        front:{a,c,nx:dz,nz:-dx,l:1.82},letterHeight:.46,plaque:base+.78,projection:.086});
    }
  }
  if(l<6)return;
  const long=l>25,bays=Math.max(1,Math.round((l-.75)/(modern?4.93:3.65)));
  const span=(l-.75)/bays;
  if(tower&&!long){
    // Narrow ends have a solid service wall and screened stair landings.
    panel(mid,(floor+wall)/2,.06,l*.54,wall-floor-.32,tone);
    for(const side of [-1,1])strip(mid+side*l*.31,(floor+wall)/2,.13,.59,wall-floor,.53,white);
    for(let row=0;row<floors;row++){
      const y=floor+row*pitch;
      panel(mid,y+pitch*.55,.09,l*.41,pitch*.62,shadow);
      strip(mid,y+.14,.38,l*.54,.21,1.15,white);
      strip(mid,y+1.13,.89,l*.53,.105,.13,metal);
      // Alternating stair diagonals, flush behind the outer screen.
      brace(mid,l*.38,y+.58,y+pitch-.34,.14,row%2===0,white);
    }
    return;
  }
  function brace(s,w,lo,hi,r,up,color){
    const a=up?lo:hi,b=up?hi:lo;
    quad(at(s-w/2,a,r),at(s+w/2,b,r),at(s+w/2,b-.24,r),at(s-w/2,a-.24,r),color);
  }
  const projecting=j=>modern&&long&&j%4===1;
  if(modern)for(let j=0;j<bays;j++){
    if(!projecting(j))continue;
    const s=.375+(j+.5)*span,start=floor+pitch*1.96;
    strip(s,(wall+start)/2,.41,span-.16,wall-start,.88,'#787b7e');
    for(let m=0;m<5;m++)strip(s,start+.25+m*.14,.87,span-.23,.038,.06,'#979595');
  }
  for(let row=0;row<floors;row++){
    const y=floor+row*pitch;
    strip(mid,y+.08,.2,l+.12,.22,.67,white);
    if(tower)panel(mid,y+.64,.045,l-.42,.79,unit===2?'#d1ba8e':'#dbd4c6');
    if(tower&&unit===2&&i===edge&&row%2===0){
      const a=.375+span*(bays-3.5);
      strip(a,y+.09,.74,3*span,.21,1.72,white);
      strip(a,y+1.13,1.54,3*span,.08,.08,metal);
      for(let k=-6;k<=6;k++)strip(a+k*span/4,y+.59,1.54,.045,1.01,.044,metal);
    }
    for(let j=0;j<bays;j++){
      const s=.375+(j+.5)*span,ww=modern?Math.min(span*.61,1.72):span*.81;
      const yc=y+pitch*.58,hh=pitch*(modern?.61:.50),r=projecting(j)&&row>=2?.866:.09;
      panel(s,yc,r,ww+.17,hh+.18,shadow);
      panel(s,yc,r+.027,ww,hh,modern?'#839398':(j+row)%5?'#566574':'#819298');
      if(modern)panel(s,yc,r+.046,ww,.106,metal);
      else if(long)panel(s-ww*.12,yc,r+.046,.092,hh,white);
      if(tower&&unit===2&&i===edge&&j<Math.floor(bays*.45)){
        brace(s,span-.15,y+.31,y+pitch,.43,true,'#987656');
        brace(s,span-.15,y+.31,y+pitch,.455,false,'#c5a37a');
      }
      if(tower&&unit===3&&row===floors-1)strip(s,wall+.047,.56,span-.24,.16,1.79,white);
    }
  }
  for(let j=0;j<=bays;j++){
    const s=.375+j*span;
    if(!modern)strip(s,(wall+floor)/2,.24,.21,wall-floor,.58,white);
    if(!modern&&j%3===1)strip(s,base+1.95,.27,.34,3.92,.62,white);
  }
  if(long&&unit===2){
    strip(mid,wall+.47,.11,l,.089,.11,metal);
    for(let j=0;j<=bays;j+=2)strip(.375+j*span,wall+.19,.13,.086,.57,.089,metal);
  }

  function door(s,name,width,primary){
    const [a,,c]=at(s,0,0);
    b.doors.push({x:a,z:c,normal:Math.atan2(dz,-dx),primary,length:3.04});
    strip(s,base+1.48,.29,3.47,3.08,.32,shadow);
    for(const side of [-1,1]){
      strip(s+side*.78,base+1.39,.45,1.45,2.7,.12,'#638596');
      strip(s+side*.14,base+1.16,.55,.058,.75,.078,brass);
    }
    strip(s,base+3.17,1.03,width+.32,.31,2.31,white);
    strip(s,base+3.48,2.09,width,.62,.22,dining?'#465c53':'#374665');
    signs.push({name,engraved:true,light:true,theme:{tint:dining?'#465c53':'#374665'},
      front:{a,c,nx:dz,nz:-dx,l:width-.26},letterHeight:.53,plaque:base+3.48,projection:2.23});
  }
}

function courtyard({x,z,yaw,unit},ground,{box,quad,put},store,offset){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v,up=0)=>{
    const a=x+c*u+s*v,b=z+c*v-s*u;
    return [a,ground(a,b)+up,b];
  };
  function slab(u,v,y,w,h,d,col,obstacle=false){
    const [a,b,f]=at(u,v,y);
    box(a,b,f,w,h,d,yaw,col);
    if(obstacle&&store)store.add(solid(offset.x+a,offset.z+f,w/2,d/2,yaw,
      -Infinity,offset.y+b+h/2,'thing'));
  }
  const long=unit===2;
  // Low terraces and furnishings flank an open route through each court.
  // Subdivide the lawn and flagstone margins to follow the streamed grade.
  const w=long?12:3,d=long?4:7;
  for(let i=-w-2;i<w+2;i++)for(let j=-d-2;j<d+2;j++){
    const grass=long&&i>=-w&&i<w&&j>=-d&&j<d;
    const color=grass?((i+j)%3?'#879959':'#879753'):(i+j)%2?'#cab8a1':'#cebea9';
    const p=(u,v)=>at(u,v,.112);
    quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),color);
  }
  for(const sign of [-1,1]){
    const n=long?3:2;
    for(let k=0;k<n;k++){
      const u=long?(k-1)*8:sign*4.1,v=long?sign*5.42:(k-.5)*9.8;
      const turn=long?(sign>0?Math.PI:0):-sign*Math.PI/2;
      put('bench',...at(u,v,.133),yaw+turn,1,1,1,'#835b3b');
      const dx=long?2.36:0,dz=long?0:1.94;
      slab(u+dx,v+dz,.31,1.38,.54,1.38,'#b5a28c',true);
      put('bush_flowers',...at(u+dx,v+dz,.59),k,.9,.7,.9,'#65814c');
    }
    if(long){
      const a=sign*17;
      for(const dir of [-1,1]){
        const v=dir*2.42;
        slab(a,v,.83,2.15,.14,.86,'#ac7749',true);
        for(const t of [-1,1]){
          slab(a+t*.72,v,.39,.15,.81,.69,metal);
          slab(a,v+t*.86,.46,2.17,.16,.39,'#99613c',true);
        }
      }
    }else{
      const v=sign*6.98;
      slab(0,v,.87,1.12,.11,1.12,metal,true);
      slab(0,v,.46,.13,.84,.13,metal);
      for(const dir of [-1,1]){
        slab(dir*.91,v,.54,.52,.14,.58,'#c4974e');
        slab(dir*1.15,v,.61,.09,.91,.58,metal);
      }
      slab(0,v,1.43,.084,2.74,.084,metal);
      slab(0,v,2.71,2.61,.15,2.61,sign>0?'#bd773d':'#286769');
    }
  }
}


// OpenFreeMap 14/2627/6327. The two Telegraph shops occupy different
// multi-tenant buildings. Keep the other storefronts and their signs intact.
// 2355, brick corner and orange lettering
// https://www.superduperburgers.com/location/berkeley-super-duper/
// 2375, red and white frontage, hanging bulbs and planted wood boxes
// https://joe.coffee/locations/ca/berkeley/bagel-street-caf-berkeley-b917dbbe-84b4-4e1e-89c2-1461d9792fd6/
function telegraphFronts(data,frame){
  const [cx,cz]=frame.position(37.867839,-122.258637);
  for(const part of data.cells.values())for(const h of part.houses){
    if(!h.tenants?.length||h.lift||h.part||h.model||h.authored||h.campusArt||
       Math.hypot(h.x-cx,h.z-cz)>95)continue;
    for(const shop of h.tenants){
      const cafe=/^Bagel Street Caf[eé]$/i.test(shop.name);
      if(!cafe&&!/^Super Duper Burgers?$/i.test(shop.name))continue;
      shop.theme={...shop.theme,tint:cafe?'#bc202c':'#e85818'};
      const ring=h.rim[0];
      // Both venues face west. Use the mapped wall and the tenant's
      // projection onto it, independent of which end starts the polygon.
      for(let i=0;i<ring.length;i++){
        const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
        if(l<12||Math.abs(u-x)>.32*l)continue;
        const nx=-Math.abs(v-z)/l,nz=Math.sign(v-z)*(u-x)/l;
        const inset=(x-shop.x)*nx+(z-shop.z)*nz;
        const along=((shop.x-x)*(u-x)+(shop.z-z)*(v-z))/l;
        if(inset<0||inset>7||along<0||along>l)continue;
        // Match the centres of the 6.6 m minimum bays in fitShops.
        const count=Math.min(10,Math.floor(l/6.6));
        const fraction=(Math.min(count-1,Math.floor(along*count/l))+.5)/count;
        const a=x+(u-x)*fraction,c=z+(v-z)*fraction;
        part.sites.push({kind:'monument',x:a,z:c,nx,nz,cafe,draw:telegraphTrim});
        break;
      }
    }
  }
}

// Estimated trim sizes. Keep the sidewalk free of freestanding props.
function telegraphTrim({x,z,nx,nz,cafe},ground,{box}){
  const yaw=Math.atan2(nx,nz),y=ground(x,z);
  const piece=(a,h,d,w,r,t,color)=>box(x+nz*a+nx*d,y+h,z-nx*a+nz*d,w,r,t,yaw,color);
  if(!cafe){
    for(const side of [-1,1]){
      piece(side*3.45,2,.21,.52,4.4,.5,'#974e38');
      piece(side*3.45,.27,.25,.6,.72,.56,'#bfab96');
    }
    piece(0,4.22,.24,7.44,.56,.54,'#a9583e');
    piece(0,4.52,.34,7.56,.13,.74,'#e0cdb1');
    return;
  }
  for(const side of [-1,1]){
    const a=side*2.93;
    piece(a,2.68,.95,.045,.045,1.9,'#473735');
    piece(a,.25,1.09,.84,.56,.44,'#905133');
    piece(a,.52,1.09,.9,.09,.5,'#c68b54');
    piece(a,.68,1.09,.8,.29,.4,'#54804b');
  }
  piece(0,2.68,1.9,5.9,.035,.035,'#473735');
  for(let j=-5;j<=5;j++)piece(j*.55,2.61,1.9,.09,.13,.09,'#fff0b2');
}
