import {gladeBays,doeScale} from './doePlan.js';
import {moffittFront} from './moffittFront.js';
import {eastAsian} from './eastAsian.js';
import {koretApproachDetail} from './koretApproachDetail.js';
// End indices are exclusive, following the surveyed exterior in model.json.
// Keep a run of collinear survey edges together so bays don't restart mid-window.
const fronts=new Map([
  ['Moffitt Undergraduate Library',['moffitt',0,8,'#bcb8af','#827f79']],
  ['C V Starr East Asian Library',['eastAsian',0,9,'#e5dfd2','#514849']],
  ['Doe Memorial Library',['doe',16,20,'#eadbc2','#b94f35']],
  ['Wheeler Hall',['wheeler',8,9,'#dfcfb4','#ac5038']],
  ['South Hall',['south',8,12,'#a84a33','#424758']],
  ['Sproul Hall',['sproul',24,26,'#ece3d3','#868077']],
  ['Bancroft Library',['bancroft',24,26,'#e4dccc','#b9563d']]
]);
export function campusStyle(b,style){
  const spec=fronts.get(b.name);
  if(!spec||b.rim[0].length<spec[2])return style;
  return {...style,spec,coat:spec[3],tile:spec[4],type:spec[0]==='eastAsian'||spec[0]==='moffitt'?'modern':spec[0]==='south'?'victorian':'classical'};
}

export function campusFront(b,{i,ring,sign,ground,box,tri,quad,signs}){
  const spec=b.styleInfo.spec;
  if(!spec||ring!==b.rim[0])return false;
  const [kind,start,end]=spec;
  if(kind==='moffitt')return moffittFront(b,{i,ring,sign,ground,box,tri,quad,signs});
  if(kind==='eastAsian')return eastAsian(b,{i,ring,sign,ground,box,quad,signs});
  // Each end of the north wing has a single arch. The generic storey
  // grid previously painted rows of blind windows across these piers.
  if(kind==='doe'&&(i<4||i===15)){
    const [a,b0]=ring[i],[u,v]=ring[(i+1)%ring.length]
    const l=Math.hypot(u-a,v-b0),r=-Math.atan2(v-b0,u-a)
    const band=(y,h,d,c)=>box((a+u)/2,y,(b0+v)/2,l+.04,h,d,r,c)
    band(b.landing+.34,.57,.72,0xc1b6a3)
    band(b.landing+5.82,.37,.84,0xf2ead5)
    band(b.landing+6.14,.14,.96,0xb8a891)
    if(i===0||i===15){
      const [x,z]=ring[16],[x1,z1]=ring[0]
      const angle=-Math.atan2(z1-z,x1-x)
      const side=i===0?1:-1
      function blockEnd(d,y,w,h,c,out=.15){
        const along=side*(34.52+out)
        box((x+x1)/2+along*Math.cos(angle)+d*Math.sin(angle),b.landing+y,
          (z+z1)/2-along*Math.sin(angle)+d*Math.cos(angle),.45,h,w,angle,c)
      }
      for(const t of [-1,1]){
        for(const dz of [4.4,7.95]){
          blockEnd(10.22+t*dz,10.31,.82,8.48,0xe8ddc7,.34)
          for(const y of [6.6,14.32])blockEnd(10.22+t*dz,y,1.22,.48,0xf9eedb,.44)
        }
      }
      for(let n=0;n<40;n++){
        const d=(n+.5)*.2-4,h=4.2+.70*Math.sqrt(16-d*d)
        blockEnd(10.22+d,9+h*.5,.205,h,0x34454c)
        blockEnd(10.22+d,9+h+.13,.22,.28,0xf3e7cf,.38)
      }
      // Keep the arch lattice with the wall too. The thin old boxes were
      // distance-culled as trim, leaving two unbroken dark semicircles.
      function lattice(d,y,w,h,out){
        const along=side*(34.52+out)
        const pt=(t,v)=>[(x+x1)/2+along*Math.cos(angle)+(10.22+d+t)*Math.sin(angle),
          b.landing+y+v,(z+z1)/2-along*Math.sin(angle)+(10.22+d+t)*Math.cos(angle)]
        const r=side*w/2
        quad(pt(-r,0),pt(-r,h),pt(r,h),pt(r,0),0x272b2c)
      }
      for(let k=-2;k<=2;k++){
        const d=k*1.5
        lattice(d,9.04,.085,4.12+.70*Math.sqrt(16-d*d),.41)
      }
      for(let k=1;k<=4;k++){
        const rise=k*1.12
        const half=Math.min(3.94,Math.sqrt(16-Math.max(0,(rise+.04)/.70-6)**2))
        lattice(0,9+rise-.04,2*half,.08,.43)
      }
    }
    return true
  }
  if(i<start||i>=end)return false;
  if(i!==start)return true;
  const [x,z]=ring[start],[a,c]=ring[end%ring.length],L=Math.hypot(a-x,c-z);
  const u=(a-x)/L,v=(c-z)/L,nx=sign*v,nz=-sign*u,yaw=-Math.atan2(v,u);
  // Local right cross up must face outward on either survey winding.
  const point=(d,y,out)=>[x+u*(L/2-sign*d)+nx*out,y,z+v*(L/2-sign*d)+nz*out];
  const [mx,,mz]=point(0,0,0);
  const grade=b.landing??ground(mx,mz);
  const south=kind==='south',doe=kind==='doe',wheel=kind==='wheeler',sproul=kind==='sproul';
  const stone=south?'#f3cf97':'#f9ecd2',shade=south?'#693e37':'#998979',glass='#263e50';
  const top=Math.min((wheel||kind==='bancroft')?b.eave:Infinity,...Array.from({length:end-start+1},(_,j)=>ring[(start+j)%ring.length][2]));
  const H=top-grade;
  const block=(d,y,w,h,color,out=.25,depth=.24,role)=>{
    const [px,,pz]=point(d,0,out);
    box(px,y,pz,w,h,depth,yaw,color,role);
  };
  // Inset glass and a shaped stone arch share the same spring line.
  function opening(d,y,w,h,arched,door=false){
    const r=arched?Math.min(w*.5,h*.36):0;
    const mid=y+(h-r)/2;
    block(d,mid,w,h-r,door?'#46302a':glass,.21,.36);
    block(d,mid,.10,h-r,door?'#bb914d':'#847c70',.42);
    block(d,y+(h-r)*.68,w,.10,'#aaaa9e',.43);
    for(const side of [-1,1])block(d+side*(w/2+.08),mid,.19,h-r,stone,.46);
    if(!arched)block(d,y+h+.1,w+.55,.22,stone,.5);
    else{
      const crown=(j,t)=>point(d+(w/2+t)*Math.cos(j*Math.PI/10),y+h-r+(r+t)*Math.sin(j*Math.PI/10),.49);
      for(let j=0;j<10;j++){
        tri(point(d,y+h-r,.49),crown(j,0),crown(j+1,0),door?'#372b2a':glass);
        quad(crown(j,0),crown(j,.24),crown(j+1,.24),crown(j+1,0),stone);
      }
    }
    if(!door)block(d,y-.12,w+.55,.22,stone,.53,.54);
  }
  function column(d,bottom,height,r,out){
    const p=(j,y,size)=>point(d+Math.cos(j*Math.PI/5)*size,y,out-Math.sin(j*Math.PI/5)*size);
    for(let j=0;j<10;j++)quad(p(j,bottom,r),p(j+1,bottom,r),p(j+1,bottom+height,r*.84),p(j,bottom+height,r*.84),j%2?stone:'#e1d4be');
    for(const [y,k] of [[bottom+.22,2.5],[bottom+height-.55,2.14],[bottom+height-.16,2.78]])
      block(d,y,k*r,.34,stone,out,k*r);
  }
  const cornice=top-.95;
  block(0,cornice,L+.36,.38,shade,.46,.86);
  block(0,cornice+.34,L+.7,.32,stone,.56,1.12);
  block(0,cornice-.39,L,.22,stone,.45,.8);
  if(kind==='bancroft'){
    koretApproachDetail({ring,ground,quad});
    // East entrance of Doe Annex, including the gallery behind the main lobby.
    // https://dac.berkeley.edu/wayfinding/campus-buildings/bancroft-library
    const pale=0xe3ded2,trim=0xc4bcae,iron=0x403934;
    // Recessed clerestory and deep projecting cornice on the east annex.
    for(let j=-12;j<=12;j++){
      const d=j*L/26;
      block(d,top-.97,L/34,.71,pale,.99,.26);
      block(d,top-.97,L/48,.51,'#3b4f51',1.14,.065,'pane');
    }
    block(0,top-1.43,L+.34,.17,trim,.81,1.18);
    block(0,top-.43,L+.32,.13,'#557768',.85,1.14);
    const band=L/13,stile=band*.43,head=grade+4.38;
    for(let k=-6;k<=6;k++){
      const d=k*band;
      for(let row=0;row<3;row++){
        if(row===0&&!k)continue;
        const bottom=row===0?grade-.08:head+.85+(row-1)*(cornice-head-.72)*.5;
        const h=row===0?3.88:(cornice-head-.72)*.5-.55;
        if(h<=.2)continue;
        block(d,bottom+h/2,stile*1.55+.21,h+.23,trim,.21,.31);
        block(d,bottom+h/2,stile*1.55,h,glass,.41,.16,'pane');
        for(const s of [-1,1])block(d+s*stile*.268,bottom+h/2,.06,h,pale,.52,.06);
        for(let j=1;j<4;j++)block(d,bottom+h*j/4,stile*1.55,.061,pale,.52,.06);
        block(d,bottom-.13,stile*1.75,.18,pale,.49,.45);
      }
    }
    block(0,grade+2.04,2.73,4.15,iron,.25,.37);
    block(0,grade+3.39,2.38,.9,glass,.49,.17,'pane');
    for(const s of [-1,1]){
      block(s*.61,grade+1.69,1.02,2.15,glass,.51,.16,'pane');
      block(s*.21,grade+1.12,.068,.53,0xc29a64,.69,.14);
      block(s*1.54,grade+2,.44,4.36,pale,.57,1.09);
      block(s*1.6,grade+2,.14,4.31,trim,1.12,.16);
      block(s*1.54,grade+4.07,.71,.26,pale,.68,1.31);
    }
    block(0,head,3.94,.67,pale,.64,1.17);
    block(0,head+.41,4.19,.23,trim,.64,1.32);
    block(0,head+.6,4.52,.24,pale,.7,1.46);
    signs.push({name:'THE BANCROFT LIBRARY',engraved:true,theme:{tint:'#e3ded2'},front:{a:mx,c:mz,nx,nz,l:3.23},plaque:head,letterHeight:.38,projection:1.26});
    b.doors.push({x:mx,z:mz,primary:true,normal:Math.atan2(nx,nz),length:2.64});
    return true;
  }
  if(doe){
    // North reading room, viewed from Memorial Glade. The opening above the
    // doors is twice a normal bay and divided by two slender stone shafts.
    const bay=5*doeScale, ledge=grade+.34*H, head=grade+13.9;
    const bronze='#465e50',copper='#568c77',marble='#efe3cc';
    // Match the live sash in doeReadingRoom when the room is absent.
    // All faces stay inside its discard volume, including the scaled jambs.
    // Single outward quads replace the old solid backing boxes.
    const upperRails=[2.3*.70,4.64*.70]; // North Reading Room vault fit above 9 m
    function panes(d,y,w,h,bars,rails){
      function face(left,bottom,right,upper,out,tint){
        quad(point(d+left,y+bottom,out),point(d+right,y+bottom,out),
          point(d+right,y+upper,out),point(d+left,y+upper,out),tint);
      }
      const edge=w/2-.04;
      if(!bars)block(d,y+h/2,w-.08,h-.08,'#49312a',.08,.08);
      else{
        face(-edge,.04,edge,h-.04,.12,'#304960');
        for(const x of bars)face(x*doeScale-.04,.04,x*doeScale+.04,h-.04,.16,'#393633');
        for(const t of rails)face(-edge,t-.04,edge,t+.04,.17,'#393633');
      }
      for(const s of [-1,1])block(d+s*(w/2+.067),y+h/2,.12,h+.1,bronze,.13,.16);
      block(d,y+h+.07,w+.24,.12,bronze,.13,.16);
      block(d,y-.13,w+.36,.21,marble,.57,.72);
    }
    block(0,ledge-.15,L,.42,marble,.65,1.24);
    block(0,top-.12,L+.5,.31,copper,.76,1.46);
    block(0,head+.46,L,.76,marble,.39,.78);
    for(let j=-44;j<=44;j++)block(j*L/90,top-1.24,.32,.32,stone,1.02,.54);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const d=side*(j+1.5)*bay;
        panes(d,grade+9,3.56*doeScale,4.9,[-.59,.59],upperRails);

        column(side*(j+2)*bay,ledge,top-ledge-1.47,.58,1.06);
      }
      const pier=side*bay*.91;
      for(const delta of [-.98,.98]){
        const d=pier+delta;
        column(d,ledge,top-ledge-1.45,.54,1.09);
        for(let k=-2;k<=2;k++){
          const angle=k*.42;
          block(d+.51*Math.sin(angle),(ledge+head)/2,.065,head-ledge-.31,'#bfae97',1.09+.49*Math.cos(angle),.054);
        }
        for(const s of [-1,1])block(d+s*.43,head+.38,.26,.46,marble,1.49,.37);
      }
      block(pier,(ledge+head)/2,.48,head-ledge-1.35,'#b49770',.79,.22);
      for(let j=0;j<7;j++)block(pier,ledge+1.28+j*(head-ledge-2.5)/6,.31,.28,stone,.96,.18);
      column(side*bay*.22,ledge+1.08,head-ledge-1.08,.32,1.04);
      block(side*2.19,grade+(ledge-grade)*.51,.57,ledge-grade+.22,marble,.91,1.45);
      block(side*1.64,grade+1.55,.09,2.65,'#c9a363',.82);
    }
    for(const opening of gladeBays){
      panes(-opening.x*doeScale,grade+opening.sill,opening.width*doeScale,
        opening.head-opening.sill,[-opening.width/4,0,opening.width/4],[(opening.head-opening.sill)/2]);
    }
    panes(0,grade+9,8.55*doeScale,4.9,[-2.84,-1.42,0,1.42,2.84],upperRails);
    panes(0,grade+.05,2.34,2.68);
    panes(0,grade+2.92,2.44*doeScale,1.92,[-.61,0,.61],[.96]);
    for(const side of [-1,1])block(side*1.51,grade+2.5,.58,5,bronze,.37,.44);
    block(0,ledge+.47,5.65,.74,marble,1.05,2.1);
    block(0,ledge+.93,5.81,.23,copper,1.07,2.18);
    block(0,top-1.82,bay*2.5,1.35,marble,1.05,1.7);
    signs.push({name:'THE UNIVERSITY LIBRARY',engraved:true,theme:{tint:'#e9dac3'},
      front:{a:mx,c:mz,nx,nz,l:bay*1.92},plaque:top-1.8,letterHeight:1.06,projection:1.94});
    b.doors.push({x:mx,z:mz,primary:true,normal:Math.atan2(nx,nz),length:4});
    return true;
  }
  const count=wheel?9:sproul?9:south?11:13,bay=L/count;
  const belt=grade+H*(south?.46:wheel?.34:.31);
  block(0,belt,L,.31,stone,.46,.72);
  for(let j=0;j<count;j++){
    const k=j-(count-1)/2,d=k*bay;
    const [px,,pz]=point(d,0,.4),floor=ground(px,pz);
    const entry=k===0||sproul&&Math.abs(k)===1;
    const width=bay*(south?.5:.56);
    const bottom=entry?grade-.12:Math.max(floor+.52,grade+.94);
    if(belt-bottom>1)opening(d,bottom,width,belt-bottom-.4,wheel||south,entry);
    if(sproul||kind==='bancroft'){
      const h=(cornice-belt)/2;
      for(let n=0;n<2;n++)opening(d,belt+h*(n+.15),width,h*.66,false);
    }else{
      const h=cornice-belt-1.75;
      opening(d,belt+.64,width,h,south);
      if(wheel){
        block(d,belt+.64+h*.48,width,.44,shade,.5);
        for(const side of [-1,1])block(d+side*width*.26,belt+.64+h*.5,.067,h,'#968b76',.52,.12);
        for(let n=1;n<6;n++)block(d,belt+.64+h*n/6,width,.065,'#baa990',.52,.12);
        block(d,belt+.47,width+.46,.28,stone,.65,.83);
      }
    }
    if(south&&j%3!==0){
      block(d,top+.37,1.8,2.15,'#454451',-.61,1.6);
      opening(d,top-.31,1.18,1.64,true);
    }
  }
  if(wheel||sproul){
    const n=wheel?8:4,low=wheel?belt:grade;
    for(let j=0;j<n;j++)column((j-(n-1)/2)*bay,low,cornice-low,.57,1.14);
    block(0,cornice,n*bay,.62,stone,1,2.26);
    if(sproul){
      const w=2*bay;
      for(const [dy,inset,tint] of [[0,0,stone],[.2,.96,shade],[.31,1.52,stone]])
        tri(point(-w+inset,top+dy,1+dy),point(w-inset,top+dy,1+dy),point(0,top+2.8-dy*3,1+dy),tint);
      block(0,top-.3,2*w+.4,.62,stone,1,2.3);
    }
  }else{
    for(const side of [-1,1])column(side*bay*.49,grade,belt-grade,.34,1);
    block(0,belt,bay*1.48,.56,stone,.9,1.9);
  }
  b.doors.push({x:mx,z:mz,primary:true,normal:Math.atan2(nx,nz),length:bay});
  return true;
}

// Sather Tower view of Campanile Way, and UC Berkeley's historical campus photos.
// https://commons.wikimedia.org/wiki/File:UC-Berkeley-025-wheeler-hall-and-library.jpg
// https://www.berkeley.edu/about/history-discoveries/
// Fit each glazing strip and copper rib to the triangles used by climbing.
export function campusCopper(b,roof,quad,box){
  if(!roof?.height)return;
  const kind=b.styleInfo?.spec?.[0],cal=b.name==='California Hall';
  const mining=b.name==='Hearst Memorial Mining Building';
  if(!cal&&!mining&&!['doe','wheeler','bancroft'].includes(kind))return;
  const copper=0x57917e,shadow=0x356358,lip=0x88ac91;
  const rim=b.rim[0];
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length],len=Math.hypot(u-x,v-z);
    // The reading room has pitched verges, not level fascia at its ends.
    if(kind==='doe'&&(i<4||i===15))continue;
    if(kind==='bancroft'&&i>=9&&i<=18)continue;
    if(len<1)continue;
    const yaw=-Math.atan2(v-z,u-x),y=roof.edge(0,i);
    if(!Number.isFinite(y))continue;
    box((x+u)/2,y-.13,(z+v)/2,len+.04,.24,.76,yaw,shadow);
    box((x+u)/2,y+.006,(z+v)/2,len+.04,.065,.83,yaw,copper);
    if(len>8){
      box((x+u)/2,y-.4,(z+v)/2,len,.24,.69,yaw,0xe7ddc8);
      box((x+u)/2,y-.59,(z+v)/2,len,.12,.55,yaw,0x978772);
    }
  }
  if(!cal&&kind!=='doe'&&!mining)return;
  const [cx,cz,w,d,turn]=cal?[-223.1,19.6,39,5,true]:
    mining?[57,-243,24,2,false]:[-147.4,-14,24,16,false];
  const yaw=.285+(turn?Math.PI/2:0),c=Math.cos(yaw),s=Math.sin(yaw);
  const pt=(a,k,h)=>{
    const x=cx+c*a+s*k,z=cz-s*a+c*k;
    return [x,roof.height(x,z)+h,z];
  };
  // Shallow strips follow the existing roof, including its sloping shoulders.
  const nx=Math.ceil(w/1.25),nz=Math.ceil(d/1.25);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const l=w*(i/nx-.5),r=l+w/nx,a=d*(j/nz-.5),t=a+d/nz;
    const pane=(u,v,m,n,y,tint)=>quad(pt(u,m,y),pt(u,n,y),pt(v,n,y),pt(v,m,y),tint);
    pane(l,r,a,t,.055,mining?copper:(i+j)%2?0x638784:0x709390);
    pane(l,l+.105,a,t,.078,lip);
    pane(l,r,a,a+.09,.081,copper);
    if(i===nx-1)pane(r-.12,r,a,t,.08,lip);
    if(j===nz-1)pane(l,r,t-.12,t,.08,copper);
  }
}
