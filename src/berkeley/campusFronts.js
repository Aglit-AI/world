import {eastAsian} from './eastAsian.js';
// End indices are exclusive, following the surveyed exterior in model.json.
// Keep a run of collinear survey edges together so bays don't restart mid-window.
const fronts=new Map([
  ['C V Starr East Asian Library',['eastAsian',0,9,'#e5dfd2','#514849']],
  ['Doe Memorial Library',['doe',16,20,'#eadbc2','#76695e']],
  ['Wheeler Hall',['wheeler',8,9,'#dfcfb4','#89614e']],
  ['South Hall',['south',8,12,'#a84a33','#424758']],
  ['Sproul Hall',['sproul',24,26,'#ece3d3','#868077']],
  ['Bancroft Library',['bancroft',24,26,'#e4dccc','#81796e']]
]);
export function campusStyle(b,style){
  const spec=fronts.get(b.name);
  if(!spec||b.rim[0].length<spec[2])return style;
  return {...style,spec,coat:spec[3],tile:spec[4],type:spec[0]==='eastAsian'?'modern':spec[0]==='south'?'victorian':'classical'};
}

export function campusFront(b,{i,ring,sign,ground,box,tri,quad,signs}){
  const spec=b.styleInfo.spec;
  if(!spec||ring!==b.rim[0])return false;
  const [kind,start,end]=spec;
  if(kind==='eastAsian')return eastAsian(b,{i,ring,sign,ground,box,quad,signs});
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
  const top=Math.min(...Array.from({length:end-start+1},(_,j)=>ring[(start+j)%ring.length][2]));
  const H=top-grade;
  const block=(d,y,w,h,color,out=.25,depth=.24)=>{
    const [px,,pz]=point(d,0,out);
    box(px,y,pz,w,h,depth,yaw,color);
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
    // East entrance of Doe Annex, including the gallery behind the main lobby.
    // https://dac.berkeley.edu/wayfinding/campus-buildings/bancroft-library
    const pale=0xe3ded2,trim=0xc4bcae,iron=0x403934;
    const band=L/13,stile=band*.43,head=grade+4.38;
    for(let k=-6;k<=6;k++){
      const d=k*band;
      for(let row=0;row<3;row++){
        if(row===0&&!k)continue;
        const bottom=row===0?grade-.08:head+.85+(row-1)*(cornice-head-.72)*.5;
        const h=row===0?3.88:(cornice-head-.72)*.5-.55;
        if(h<=.2)continue;
        block(d,bottom+h/2,stile*1.55+.21,h+.23,trim,.21,.31);
        block(d,bottom+h/2,stile*1.55,h,glass,.41,.16);
        for(const s of [-1,1])block(d+s*stile*.268,bottom+h/2,.06,h,pale,.52,.06);
        for(let j=1;j<4;j++)block(d,bottom+h*j/4,stile*1.55,.061,pale,.52,.06);
        block(d,bottom-.13,stile*1.75,.18,pale,.49,.45);
      }
    }
    block(0,grade+2.04,2.73,4.15,iron,.25,.37);
    block(0,grade+3.39,2.38,.9,glass,.49,.17);
    for(const s of [-1,1]){
      block(s*.61,grade+1.69,1.02,2.15,glass,.51,.16);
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
    const bay=L/13, ledge=grade+.34*H, head=top-2.86;
    const bronze='#695444',copper='#426860',marble='#efe3cc';
    function panes(d,y,w,h,cols,rows,door=false){
      block(d,y+h/2,w+.28,h+.28,'#5f5046',.28,.34);
      block(d,y+h/2,w,h,door?'#49312a':'#304960',.47,.13);
      block(d,y+h*.79,w,h*.42,door?'#f0b357':'#526e80',.55,.06);
      for(let j=1;j<cols;j++)block(d+w*(j/cols-.5),y+h/2,.092,h,bronze,.63,.12);
      for(let j=1;j<rows;j++)block(d,y+h*j/rows,w,.10,bronze,.65,.12);
      block(d,y-.13,w+.36,.21,marble,.57,.72);
    }
    block(0,ledge-.15,L,.42,marble,.65,1.24);
    block(0,top-.12,L+.5,.31,copper,.76,1.46);
    block(0,head+.46,L,.76,marble,.39,.78);
    for(let j=-44;j<=44;j++)block(j*L/90,top-1.24,.32,.32,stone,1.02,.54);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const d=side*(j+1.5)*bay;
        panes(d,ledge+1.38,bay*.61,head-ledge-1.54,3,3);
        panes(d,grade+1.05,bay*.52,ledge-grade-1.77,2,2);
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
    panes(0,ledge+1.1,bay*1.26,head-ledge-1.24,6,3);
    panes(0,grade+.05,3.65,ledge-grade-.57,4,3,true);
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
      if(wheel)block(d,belt+.64+h*.48,width,.44,shade,.5);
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
