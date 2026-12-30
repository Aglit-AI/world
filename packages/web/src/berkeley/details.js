// OpenMapTiles may group several kinds under a single class. Prefer the
// mapped subtype, then the broad class. Use names only as a secondary cue.
const kinds=new Map();
for(const [kind,entries] of Object.entries({
  cafe:'bubble_tea frozen_yogurt cafe coffee_shop coffee bakery pastry ice_cream tea confectionery',
  restaurant:'ramen noodle restaurant fast_food food_court bar pub biergarten',
  market:'bicycle grocery garden_centre clothes fashion boutique hairdresser beauty barber shoes jewelry jewellery mobile_phone electronics computer shop supermarket marketplace greengrocer convenience florist books bookstore retail mall',
  school:'school kindergarten college university',
  museum:'museum gallery arts_centre theatre opera',
  library:'library archives',
  hotel:'hotel hostel motel guest_house lodging',
  residential:'apartments residential dormitory',
  clinic:'clinic doctors hospital pharmacy dentist',
  industry:'industrial warehouse factory works',
  station:'station railway_station bus_station train_station',
  bank:'bank courthouse town_hall',
  place_of_worship:'place_of_worship church cathedral chapel temple shrine mosque synagogue',
  pitch:'pitch',
}))for(const tag of entries.split(' '))kinds.set(tag,kind);

const listingTags={
  amenity:'amenity',cuisine:'cuisine',brand:'brand',nameEn:'name_en',
  number:'addr:housenumber',street:'addr:street',city:'addr:city',region:'addr:state',
  postcode:'addr:postcode',country:'addr:country',hours:'opening_hours',phone:'phone',
  website:'website',menu:'website:menu',yelp:'yelp'
};
export function identity(tags){
  const primary=tags.class,sub=tags.subclass,name=tags.name||'';
  let kind=kinds.get(sub)||kinds.get(primary),style=sub||primary;
  if(!kind&&primary!=='attraction')return;
  if(kind==='market'||kind==='restaurant'||kind==='cafe'){
    if(/\b(bakery|boulangerie|patisserie)\b/i.test(name)){kind='cafe';style='bakery'}
    else if(/\b(coffee|espresso|café|cafe|roastery)\b/i.test(name))kind='cafe';
  }
  if(kind==='place_of_worship'||!kind){
    if(/\b(church|cathedral|chapel)\b/i.test(name)||['church','cathedral','chapel'].includes(style))style='christian';
    else if(/\b(shinto|jinja)\b/i.test(name))style='shinto';
    else if(/\b(buddhist|buddhism)\b/i.test(name))style='buddhist';
    else if(style==='mosque'||tags.religion==='muslim'||
      /(?:^|[^\p{L}])(?:mosque|masjid|mosquée|mezquita|(?:ال)?(?:مسجد|جامع))(?!\p{L})/iu.test(
        name.replace(/[ـً-ٰٟ]/gu,'')))style='muslim';
    if(['christian','buddhist','muslim','shinto'].includes(style))kind='place_of_worship';
  }
  if(kind&&name&&(kind==='restaurant'||kind==='cafe'||kind==='market')){
    const listing={kind,style};
    // Tile providers vary. Keep only public business fields that are present.
    for(const [field,tag] of Object.entries(listingTags)){
      const value=tags[tag]??tags['contact:'+tag];
      if(typeof value==='string'&&value)listing[field]=value;
    }
    return {kind,style,name,listing};
  }
  return kind&&{kind,style,name};
}

const colors={
  bank:'#62638a',clinic:'#219a92',hotel:'#af4668',station:'#475a90',school:'#406386',
  museum:'#914941',library:'#416461',industry:'#647987',market:'#438358',place_of_worship:'#a74839',
};

// Baked coloured faces form a procedural texture. No per-building images,
// material allocations, animated shaders or extra draw calls.
export function decorate(b,{ground,box,quad}){
  if(!b.front||!b.kind)return;
  const {a,c,nx,nz,l,yaw}=b.front;
  const y=ground(a,c),rise=b.eave-y,w=Math.min(l/2-.35,7);
  if(rise<3.2||w<2)return;
  const pt=(u,v,d)=>[a+nz*u+nx*d,y+v,c-nx*u+nz*d];
  const beam=(u,v,d,width,height,depth,color)=>box(...pt(u,v,d),width,height,depth,yaw,color);
  const rect=(u,v,d,width,height,color)=>quad(pt(u,v,d),pt(u+width,v,d),pt(u+width,v+height,d),pt(u,v+height,d),color);
  const tint=colors[b.kind]||'#9c6155',cream='#ffedc7',gold='#fab953',oak='#553643';
  let seed=Math.round(b.x*73+b.z*29);
  for(const ch of b.name||'')seed=Math.imul(seed,31)+ch.charCodeAt(0)|0;
  const shade=seed&1?'#ae7968':'#b78679';
  // Two courses of staggered, individually tinted stone along the pavement.
  const n=Math.min(14,Math.ceil(w*2/1.1)),step=2*w/n;
  for(let row=0;row<2;row++)for(let i=0;i<n+row;i++){
    const start=-w+(i-row*.5)*step,left=Math.max(start,-w),right=Math.min(start+step,w);
    if(left<1.4&&right>-1.4)continue;
    rect(left,.08+row*.28,.29,right-left-.035,.25,((seed+i*7+row*13)&3)?shade:'#d1a688');
  }
  if(b.outlets?.length||b.kind==='cafe'||b.kind==='restaurant')return;
  if(b.kind==='hotel'&&rise>7){
    // Repeated projecting balconies use the same floor pitch as the glass.
    const floor=(b.eave-b.base)/Math.round((b.eave-b.base)/3.85);
    for(let j=1;j<=Math.min(4,Math.floor((rise-1.5)/floor));j++){
      const start=b.base-y+j*floor+.32;
      beam(0,start,.84,w*1.62,.23,1.64,cream);
      beam(0,start+.94,1.57,w*1.62,.12,.12,tint);
      for(let i=-5;i<=5;i++)beam(w*.155*i,start+.47,1.57,.07,.93,.07,oak);
    }
    return;
  }
  if(b.kind==='industry'){
    const h=Math.min(rise-.82,4),span=Math.min(6,w*1.85);
    beam(0,h/2,.72,span,h,.19,tint);
    for(let j=1;j<10;j++)rect(-span/2,j*h/10,.84,span,.054,'#aec0c7');
    beam(0,h,.72,span+.3,.23,.88,oak);
    return;
  }
  if(w<3.4||rise<4.1)return;
  const h=Math.min(rise-.9,4.6);
  // A pair of textile banners with contrasting hems and woven symbols.
  for(const sign of [-1,1]){
    const u=sign*(w-.48);
    beam(u,h,.68,1.14,.15,1.42,oak);
    beam(u,h-1.07,1.28,.89,2.13,.1,tint);
    for(const v of [.22,1.86])rect(u-.445,h-v,1.36,.89,.08,gold);
    if(b.kind==='clinic'){
      rect(u-.32,h-1.08,1.36,.64,.2,cream);
      rect(u-.1,h-1.3,1.36,.2,.64,cream);
    }else if(b.kind==='library'||b.kind==='school'){
      for(const k of [-1,1])rect(u+k*.16-.139,h-1.19,1.36,.278,.46,cream);
    }else{
      quad(pt(u-.32,h-1,1.36),pt(u,h-1.42,1.36),pt(u+.32,h-1,1.36),pt(u,h-.58,1.36),gold);
    }
  }
  if(['bank','museum','library'].includes(b.kind)&&rise>6&&w>4.5){
    for(const u of [-3.8,-2.98,2.98,3.8]){
      beam(u,2.17,1.1,.36,4.34,.42,cream);
      for(const v of [.22,4.14])beam(u,v,1.1,.66,.45,.72,'#d3ab85');
    }
    beam(0,4.43,.93,8.5,.34,2.11,tint);
    beam(0,4.65,.93,8.7,.12,2.21,gold);
  }
}
