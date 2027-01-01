// North Bayshore, OSM corners in the local z14 pack (2026-12-31).
// Tier 3. Bay rhythms, finishes, sun shades and Building 44 floor count inferred.
const offices = [
  [40,3,5.8,'#336e78',[[3250,93],[3214,95],[3188,90],[3189,71]]],
  [41,3,5.4,'#506782',[[3150,-2],[3111,46],[3126,56],[3135,66]]],
  [42,3,5.1,'#667960',[[3080,133],[3095,134],[3098,146],[3100,145]]],
  [44,2,4.8,'#9b664a',[[3353,554],[3397,554],[3413,539],[3416,482]]],
  [45,2,6.2,'#496577',[[3646,606],[3647,477],[3705,477],[3774,548]]]
];

function facade(floors,pitch,accent){
  return function wall(b,{x,z,u,v,l,base,wall,box,courtyard,openings=[]}){
    if(l<1 || wall-base<3)return;
    const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
    const strip=(a,y,d,w,h,depth,tint,role)=>
      box(x+dx*a+dz*d,y,z+dz*a-dx*d,w,h,depth,yaw,tint,role);
    const trim='#d6d9d5',metal='#33464c';
    strip(l/2,wall-.2,.11,l,.28,.26,trim);
    if(l<3)return;
    const rows=Math.min(floors,Math.floor((wall-base)/2.9));
    const rise=(wall-base)/rows,count=Math.max(1,Math.round(l/pitch)),bay=l/count;
    const shade=!courtyard && (dx<-.35 || dz<-.55);
    for(let j=0;j<rows;j++){
      const sill=base+j*rise+1.04,head=sill+Math.min(2.35,rise-1.62);
      const mid=(head+sill)/2;
      for(let k=0;k<count;k++){
        const a=(k+.5)*bay,w=bay-.62;
        const near=o=>o && Math.hypot(x+dx*a-o.x,z+dz*a-o.z)<bay/2+(o.w||o.length||4)/2+.45;
        if(!j && (near(b.anchor)||b.doors?.some(near)))continue;
        if(openings.some(o=>o.hi>sill-.95 && o.lo<head+.2 && near(o)))continue;
        if(j)strip(a,sill-.78,.07,bay,.38,.18,accent);
        strip(a,mid,-.026,w,head-sill,.048,'#72929b','pane');
        strip(a,mid,.055,.09,head-sill,.14,metal,'windowFrame');
        strip(a,sill-.06,.085,w+.14,.12,.21,metal);
        strip(a,head+.07,shade ? .27 : .08,w+.22,.14,shade ? .6 : .2,trim);
        if(k%3===0)strip(a-w/2-.12,mid,.13,.21,head-sill+.25,.3,accent);
      }
    }
  };
}

export function apply(data,frame,key,i,j){
  if(i!==2635||j!==6353)return;
  for(const [id,floors,pitch,accent,points] of offices){
    const corners=points.map(([a,d])=>{
      const lon=(i+a/4096)*360/16384-180;
      const lat=Math.atan(Math.sinh(Math.PI*(1-2*(j+d/4096)/16384)))*180/Math.PI;
      return frame.position(lat,lon);
    });
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(!b.rim?.[0]||b.authored||b.protected||b.campusArt||b.model||b.profile||
        b.part||b.lift||b.tiered||b.residence||b.measured||b.edited||b.heritage||
        b.styleInfo||b.detailTier>0||b.outlets?.length||b.interior||b.plan||b.reviewedShell)continue;
      if(!corners.every(([x,z])=>b.rim[0].some(([a,d])=>Math.hypot(a-x,d-z)<1.1)))continue;
      b.campusArt={id:'north-bayshore-'+id,wall:facade(floors,pitch,accent)};
    }
  }
}
