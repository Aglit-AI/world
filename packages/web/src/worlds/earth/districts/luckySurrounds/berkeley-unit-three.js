// OpenStreetMap contributors via OpenFreeMap 20261227, z14/2627/6327.
// Public approach only. Leave all residence hall footprints and contacts intact.
const walks=[
  [[3462,1454],[3494,1649],[3098,1717]],
  [[3493,1466],[3521,1645]],
  [[3494,1649],[3498,1678],[3104,1744],[3135,1941],[3399,1898],[3374,1757],[3367,1701]],
  [[3104,1744],[3098,1717]],
  [[3219,1724],[3219,1739],[3224,1770]],
  [[3133,1711],[3132,1701]],
  [[3462,1454],[3459,1436]]
];
const crossings=[[[3494,1649],[3498,1678]],[[3494,1649],[3521,1645]],
  [[3104,1744],[3098,1717]],[[3462,1454],[3459,1436]]];
// Fit only the otherwise generic shells at the two Telegraph corners.
// Keep native streetfront, outlets, collision and all measured geometry.
const shops=new Map([
  ['3392,1484;3459,1472;3470,1537;3403,1548',['#d8c5a2','#789595','#786858']],
  ['3524,1634;3514,1570;3576,1559;3587,1624',['#d4cebb','#62878d','#625950']]
]);
function fitCorners(data,frame,i,j){
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.unknown||b.height!==5||b.levels||b.lift||b.rim?.length!==1||b.rim[0].length!==4||
       b.detailTier<3||b.coverageTier<3||b.name||b.named||b.owner||b.claimed||b.reserved||
       b.protected||b.handmade||b.authored||b.edited||b.model||b.draw||b.part||b.structureKind||
       b.mappedEntry||b.doors?.length||b.entryId||b.anchor||b.plan||b.measured||b.surveyHeight||
       b.campusArt||b.heritage||b.reviewedShell||b.metadata?.historic||b.metadata?.wikidata||
       b.shape||b.tile||b.colour||b.glass||b.roofHeight||b.roofEvidence||b.styleInfo?.spec)continue;
    const key=b.rim[0].map(([x,z])=>[Math.round((frame.ox-i+x/frame.span)*4096),
      Math.round((frame.oz-j+z/frame.span)*4096)]).join(';');
    const palette=shops.get(key);
    if(!palette)continue;
    const [colour,glass,tile]=palette;
    Object.assign(b,{colour,glass,tile,shape:'flat',pitched:false,levels:1});
  }
}
export function apply(data,frame,i,j){
  if(i!==2627||j!==6327)return;
  fitCorners(data,frame,i,j);
  const batches=new Map();
  const point=([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span];
  // Keep the native planting filter and existing tree candidates. The
  // setback leaves the full paved width available to the pedestrian rig.
  for(const uv of [[3118,1790],[3126,1838],[3191,1923],[3252,1913],[3300,1905]]){
    const [x,z]=point(uv);
    const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128));
    if(!cell?.trees||!data.treeFits?.(x,z,2.4))continue;
    let near=false;
    for(const c of data.cells.values()){
      if(c.trees?.some(([a,b])=>(a-x)**2+(b-z)**2<36)){near=true;break}
    }
    if(!near)cell.trees.push([x,z,'street','coastOak']);
  }
  function strip(A,B,cross){
    const [a,b]=point(A),[c,d]=point(B),len=Math.hypot(c-a,d-b);
    const ux=(c-a)/len,uz=(d-b)/len;
    const count=Math.ceil(len/(cross?1.03:2.2));
    for(let n=0;n<count;n++){
      const t=(n+.5)*len/count,x=a+t*ux,z=b+t*uz;
      const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128));
      if(!cell?.sites)continue;
      let batch=batches.get(cell);
      if(!batch){
        if(cell.sites.some(s=>s.type==='durant-approach'))continue;
        batch=[];
        batches.set(cell,batch);
        cell.sites.push({x,z,kind:'monument',type:'durant-approach',draw(site,ground,{tri}){
          // Match the street renderer's base and its 82 mm road surface.
          for(const paint of batch)paint(ground.pavingBase??ground,tri);
        }});
      }
      batch.push((ground,tri)=>{
        function p(u,v,rise){
          const X=x+ux*u-uz*v,Z=z+uz*u+ux*v;
          return [X,ground(X,Z)+rise,Z];
        }
        function band(s,e,l,r,color){
          const h=cross ? .102 : color==='#938e84' ? .098 : .11;
          const a=p(s,l,h),b=p(s,r,h),c=p(e,r,h),d=p(e,l,h);
          tri(a,b,c,color,true);tri(a,c,d,color,true);
        }
        const half=len/count/2;
        if(cross){
          if(n===0||n===count-1){
            band(-.29,.29,-1.1,1.1,'#dba745');
          }else band(-.21,.21,-1.55,1.55,'#eeeade');
          return;
        }
        band(-half,half,-1.22,1.22,'#938e84');
        band(-half+.022,half-.022,-1.04,1.04,n%3?'#c7c0b2':'#c1bbae');
        for(const side of [-1,1])band(-half+.03,half-.03,side*1.13-.064,side*1.13+.064,'#995f48');
      });
    }
  }
  for(const walk of walks)for(let k=1;k<walk.length;k++){
    const a=walk[k-1],b=walk[k];
    if(!crossings.some(([u,v])=>String(u)===String(a)&&String(v)===String(b)))strip(a,b,false);
  }
  for(const [a,b] of crossings)strip(a,b,true);
}
