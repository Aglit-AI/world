import {bayShrub,gardenShrubs,treeKind,thirdEvergreens} from './plantIdentity.js';
import {crownRadius} from '../../../berkeley/crown.js';

// The caller supplies the species groups observed near this tile. Only
// mapped habitat and those groups affect the mix. No per-frame objects.
function plantKind(x,z,n,habitat,flora,mapped,burialGround){
  const has=k=>flora?.has(k),roll=n*29.79%1,accent=n*91.21%1;
  const grove=habitat==='wood'||habitat==='forest',low=habitat==='scrub',garden=habitat==='garden'||habitat==='orchard';
  if(/^(Agave|Aloe|Yucca) /.test(mapped?.label))return 'desert';
  mapped=treeKind(mapped);
  if(mapped==='needleleaf')return 'pine_b';
  if(mapped==='palm')return accent>.63?'fanPalm':'featherPalm';
  // Unrecognized species still get the local plant mix and a finite clearance.
  if(mapped&&Object.hasOwn(reach,mapped))return mapped;
  if(has('coastOak')&&(grove||habitat==='park')&&roll<(grove?.57:.34))return 'coastOak';
  if(has('desert')&&(low||roll<.24))return 'desert';
  if(has('fern')&&roll<(low?.52:grove?.32:.12))return 'fern';
  if(low||roll<(has('shrub')?.22:.09))return 'shrub';
  if(has('banana')&&accent<(garden?.64:.29))return 'banana';
  // An observation in this area doesn't confirm an individual cemetery palm.
  if(!(grove&&has('coastOak'))&&(has('palm')||has('fanPalm')||has('featherPalm'))&&roll>(grove?.76:.50)&&!burialGround?.(x,z)){
    const fan=has('fanPalm')?(!has('featherPalm')||n<.5):!has('featherPalm')&&accent>.63;
    return fan?'fanPalm':'featherPalm';
  }
  if(has('bamboo')&&roll<.53)return 'bamboo';
  if(has('conifer')&&roll>(grove?.25:.61))return accent<.33?'pine_a':accent<.68?'pine_b':'pine_c';
  if(grove&&roll>.81)return n<.5?'tree_twisted_a':'tree_twisted_b';
  return n>.65?'tree_round_b':n<.33?'tree_round_c':'tree_round_a';
}

// Maximum horizontal reach of the kit meshes across detail levels and of the
// procedural fronds. Keep a small additional margin for walls and wind.
const reach={...crownRadius,redwood:crownRadius.pine_c,coastOak:crownRadius.tree_twisted_b,fanPalm:2.85,featherPalm:4,desert:1.07,fern:1.1,banana:2.5,bamboo:1.61,shrub:crownRadius.bush};
// Pivot-to-top metres in assets/anime/world/world.json. Palm tops include
// the fronds above the trunk hub in palms.js. Match the buried base below.
const top={tree_round_a:7.02,tree_round_b:9.18,tree_round_c:6.76,coastOak:15.46,
  redwood:8.49,pine_b:10,shrub:1.35,fanPalm:10.5,featherPalm:9.01};
function horizontal(size,kind,mapped){
  if(mapped?.hedge)return 1.04;
  if(!mapped?.height||!top[kind])return size;
  // Short saplings need smaller crowns. Don't infer a giant crown from
  // height alone on mature trees, particularly columnar conifers.
  return Math.min(size,Math.sqrt(mapped.height/top[kind]));
}
export function plantRadius([x,z,habitat,mapped],flora,burialGround){
  const n=Math.abs(Math.sin(x*3.1+z*1.6)),size=.76+.57*n;
  const kind=plantKind(x,z,n,habitat,flora,mapped,burialGround);
  if(mapped?.spread)return reach[kind]*mapped.spread+.45;
  let width=horizontal(size,kind,mapped);
  if(kind.startsWith('tree_')){
    const grove=habitat==='wood'||habitat==='forest',garden=habitat==='garden'||habitat==='orchard';
    width*=(garden?.71:grove?1.16:1)*(habitat==='street'?.76:.89+.21*(n*91.21%1))*Math.max(1,.86+.21*(n*29.79%1));
  }else if(kind==='coastOak')width*=.77+.18*n;
  else if(kind.startsWith('pine_'))width*=.78+.3*n;
  else if(kind==='shrub'&&!mapped?.hedge)width*=habitat==='scrub'?1.3:.95;
  return reach[kind]*width+.45;
}

export function plant(x,z,n,size,habitat,flora,{ground,box,tri,put,trunk,lowPlant,palm,burialGround,regionalGarden},mapped){
  const y=ground(x,z)-.085;
  if(y<=-96)return;
  const kind=plantKind(x,z,n,habitat,flora,mapped,burialGround);
  if(kind==='tree_round_a'&&!mapped?.label&&typeof mapped?.drawTree==='function')
    return mapped.drawTree(x,y,z,tri,trunk,mapped);
  const evergreen=mapped?.leaf_cycle==='deciduous'?false:mapped?.leaf_cycle==='evergreen'?true:
    typeof mapped?.evergreen==='boolean'?mapped.evergreen:mapped?.type==='evergreen'?true:mapped?.type==='deciduous'?false:undefined;
  size=horizontal(size,kind,mapped);
  const vertical=mapped?.height&&top[kind]?(mapped.height+.085)/top[kind]:0;
  if(mapped?.visual&&mapped.spray&&mapped.spread&&mapped.rise&&kind!=='fanPalm'){
    const width=mapped.spread;
    return put(kind==='shrub'?'bush':kind,x,y,z,mapped.hedge?0:n*19.42,
      width,mapped.rise,width,mapped.tint,undefined,true,evergreen,mapped);
  }
  if(mapped?.spread&&mapped.rise&&thirdEvergreens.has(mapped.label)){
    const {label,spread,rise}=mapped;
    trunk?.(x,y,z,(kind==='fanPalm'?.21:.41)*spread,(kind==='fanPalm'?2.6:2)*rise,label,'tree');
    return put(label,x,y,z,n*19.42,spread,rise,spread,mapped.tint||'#719268',label,true,true);
  }
  if(mapped?.label==='Ginkgo'&&!mapped.spread&&kind==='tree_round_a'){
    // Match the ordinary tree's accepted footprint, including narrow streets.
    const w=Math.min(size, (plantRadius([x,z,habitat,mapped],flora,burialGround)-.45)/3.3);
    const rise=((mapped.height||size*7.02)+.085)/8.85;
    trunk?.(x,y,z,.235*w,8.85*rise,'Ginkgo','tree');
    return put('Ginkgo',x,y,z,n*19.42,w,rise,w,'#95af3d','Ginkgo',true,evergreen);
  }
  if(mapped?.label==='Ginkgo'&&mapped.spread&&mapped.rise){
    trunk?.(x,y,z,.235*mapped.spread,8.85*mapped.rise,'Ginkgo','tree');
    return put('Ginkgo',x,y,z,-(mapped.phase||0),mapped.spread,mapped.rise,mapped.spread,'#95af3d','Ginkgo',true,evergreen);
  }
  const has=k=>flora?.has(k),yaw=n*19.42;
  const roll=(n*29.79)%1,accent=(n*91.21)%1;
  const grove=habitat==='wood'||habitat==='forest',low=habitat==='scrub',garden=habitat==='garden'||habitat==='orchard';
  const point=(a,r,h,w=0)=>[x+size*(Math.cos(a)*r-Math.sin(a)*w),y+h*size,z+size*(Math.sin(a)*r+Math.cos(a)*w)];
  function stem(u,v,h,width,tint){
    box(x+u*size,y+h*size/2,z+v*size,width*size,h*size,width*size,yaw,tint);
  }
  function shrub(scale){
    const label=kind==='shrub'?mapped?.label:undefined;
    if(mapped?.hedge){
      put('bush',x,y,z,yaw,size,vertical||1,size,'#5a914a',label,false,evergreen);
      return;
    }
    const bloom=(garden||has('shrub'))&&accent>.53;
    const species=label||(!mapped&&regionalGarden?bayShrub(x,z,bloom):undefined);
    const [mesh,tint]=gardenShrubs.get(species)||[bloom?'bush_flowers':'bush',accent>.5?'#86b74e':'#5a9d56'];
    put(mesh,x,y,z,yaw,scale,kind==='shrub'&&vertical||scale*(low?.72:1),scale,tint,species,false,evergreen);
  }
  // Drooping blades use two tones along a folded central vein.
  function crown(h,r,w,count){
    for(let i=0;i<count;i++){
      const a=yaw+i*2.4,reach=r*(.72+.28*Math.cos(i*1.7)),lift=r*(.32+i/count*.53);
      const base=point(a,0,h),mid=point(a,reach*.45,h+lift*.73),tip=point(a,reach,h+lift-r*.65);
      for(const side of [-1,1]){
        const hull=point(a,reach*.49,h+lift*.65,w*side);
        const tint=side>0?(i%2?'#83bc48':'#abd65a'):(i%2?'#3c9461':'#579f42');
        tri(base,mid,hull,tint);
        tri(mid,tip,hull,tint);
      }
    }
  }
  function addPalm(kind){
    const fan=kind==='fanPalm'||(kind==='palm'&&accent>.63);
    if(mapped?.spread)size=mapped.spread;
    const h=vertical?vertical*(fan?7.9:6.3)/size:4.8+accent*3+(fan?1.6:0);
    trunk?.(x,y,z,.21*size,h*size,mapped?.label||(fan?'Fan palm':'Feather palm'),'tree');
    palm(x,y,z,yaw,size,h,fan,accent);
  }
  if(kind==='fanPalm'||kind==='featherPalm')return addPalm(kind);
  if(kind==='redwood'){
    // Reuse the conifer LODs with a taller profile and the same crown clearance.
    put('pine_c',x,y,z,yaw,size,vertical||size*(1.48+.24*accent),size,accent<.5?'#356b55':'#40785c','Coast redwood',false,evergreen);
    return;
  }
  if(kind==='coastOak'){
    // Use a broad, lower, evergreen form on already accepted tree points.
    // Keep the largest axis identical to the footprint clearance calculation.
    const w=size*(.77+.18*n),h=vertical||size*(.45+.2*accent);
    put('tree_twisted_b',x,y,z,yaw,w,h,w*(.8+.19*accent),
      accent<.33?'#4b8952':accent<.67?'#739347':'#548b5e','Coast live oak',false,evergreen);
    return;
  }
  if(kind==='desert'){
    // Only choose a designed species for procedural, unsurveyed specimens.
    const label=mapped?.label||'Agave americana';
    lowPlant?.(x,y,z,label);
    const upright=label.startsWith('Yucca '),aloe=label.startsWith('Aloe ');
    for(let i=0;i<22;i++){
      const a=yaw+i*2.4,t=i/22,r=1.02-.88*t,h=.22+t*(upright?1.4:.92);
      const base=point(a,0,.1),ridge=point(a,r*.47,h*.66),tip=point(a,r,h);
      for(const side of [-1,1]){
        const edge=point(a,r*.48,h*.54,side*(upright?.047:aloe?.083:.133)*(1-t*.6));
        const tint=aloe?(side>0?'#80ab5e':'#507947'):(side>0?'#87b4a3':'#477b71');
        tri(base,ridge,edge,tint);
        tri(ridge,tip,edge,tint);
      }
    }
    return;
  }
  if(kind==='fern'){
    lowPlant?.(x,y,z,'Fern');
    for(let i=0;i<6;i++){
      const a=yaw+i*2.4,h=.56+.24*Math.sin(i),u=point(a,0,0),v=point(a,.91,h);
      tri(u,point(a,.44,h*.44,.045),v,'#80b847');
      for(let j=0;j<4;j++){
        const d=.18+j*.18;
        for(const s of [-1,1])tri(point(a,d,h*d),point(a,d+.17,h*(d+.17)),point(a,d+.24,h*(d+.28),s*(.24-.18*d)),s>0?'#6ab44b':'#349454');
      }
    }
    return;
  }
  if(kind==='shrub'){shrub(size*(low?1.3:.95));return}
  if(kind==='banana'){
    trunk?.(x,y,z,.22*size,2.65*size,'Banana plant');
    stem(0,0,2.65,.29,'#7b9b42');stem(.1,.08,2.47,.17,'#b0bd5c');
    crown(2.5,2.5,.47,8);
    if(roll>.56)for(let i=0;i<4;i++){
      const a=yaw+i*.43;
      box(...point(a,.23,2.32-i*.055),.12*size,.32*size,.13*size,a,'#d6ce55');
    }
    shrub(size*.72);return;
  }
  if(kind==='bamboo'){
    // Treat the tightly packed canes as one grip to avoid conflicting pushes.
    trunk?.(x,y,z,.43*size,5.05*size,'Bamboo');
    for(let i=0;i<3;i++){
      const a=yaw+2.1*i,h=3.65+1.4*i;
      const u=Math.cos(a)*.38,v=Math.sin(a)*.38;
      stem(u,v,h,.12,i===1?'#5c9c54':'#8db852');
      for(let j=1;j<=5;j++){
        const t=h*j/5,b=a+j*2.4;
        box(x+u*size,y+t*size,z+v*size,.15*size,.055*size,.15*size,yaw,'#bed582');
        if(j>=3)for(let k=-1;k<=1;k++)tri(point(a,.38,t),point(b,.85,t+.38,k*.27),point(b,1.42,t+.15,k*.74),k?'#449454':'#8dc956');
      }
    }
    return;
  }
  if(kind.startsWith('pine_')){
    // Optional local silhouette on an accepted candidate. Keep the same
    // ground sample, collector and per-block disposal as inventory trees.
    if(typeof mapped?.drawPine==='function')return mapped.drawPine(x,y,z,tri,trunk,mapped)
    const width=size*(.78+.3*n);
    put(kind,x,y,z,yaw,width,vertical||size*(1+.26*accent),width,accent<.5?'#43846c':'#6eaa74',mapped?.label||((mapped?.kind??mapped)==='needleleaf'?'Conifer':'Pine'),false,evergreen);
    return;
  }
  // Inventory silhouettes use fixed proportions independent of the
  // coordinate frame. Keep the same width on both axes for clearance.
  if(mapped?.spread){
    put(kind,x,y,z,yaw,mapped.spread,mapped.rise,mapped.spread,mapped.tint,mapped.label,true,evergreen);
    return;
  }
  const scale=size*(garden?.71:grove?1.16:1);
  // Use the existing habitat and nearby flora without changing the
  // collision envelope, species assignment or number of plants.
  const tint=garden&&accent<.13?'#f6b4bc':
    grove?(accent<.36?'#386a53':accent<.7?'#517d45':'#70944b'):
    has('desert')?(accent<.5?'#869366':'#a5a862'):
    has('banana')||has('fern')?(accent<.5?'#398453':'#68a54b'):
    habitat==='street'?(accent<.34?'#51865d':accent<.7?'#779949':'#94af56'):
    accent<.36?'#64af62':accent<.7?'#87bf49':'#a5ca59';
  const width=scale*(habitat==='street'?.76:.89+.21*accent);
  put(kind,x,y,z,yaw,width,vertical||scale,width*(.86+.21*roll),tint,mapped?.label,false,evergreen);
  if(!mapped&&roll>.68)shrub(size*.83);
}
