import {worldDate} from './calendar.js';
// © OpenStreetMap contributors https://www.openstreetmap.org/copyright
// Extract under ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/
// Overpass OSM base 2026-12-25T23:26:25Z, 75 m around 35.6595,139.7005.
// Ground-level footway=crossing, crossing:scramble=yes, crossing:markings=zebra.
// WGS84 [lat,lon] centerlines. Only one diagonal is marked. OSM has no widths.
// Width estimates from GSI seamless aerial imagery, zoom 18, x=232798–9,
// y=103245–6 (地理院タイル「全国最新写真（シームレス）」を加工して作成).
// https://maps.gsi.go.jp/development/ichiran.html#seamlessphoto
// At 0.485 m/px the diagonal and north bands span about 20 px, west and
// south about 12–13 px. Keep the 6 m east estimate pending a clear view.
export const shibuyaCrossings=[
  // Station to northwest sidewalk
  {id:754454449,points:[[35.6593767,139.7006562],[35.6594821,139.7005723],[35.6596179,139.7004627]],width:10},
  // West, north and east
  {id:355248078,points:[[35.6596031,139.7002431],[35.6595250,139.7002239],[35.6594464,139.7002046]],width:6},
  {id:355248080,points:[[35.6596718,139.7005524],[35.6596585,139.7006329],[35.6596451,139.7007147]],width:10},
  {id:355248081,points:[[35.6593874,139.7007538],[35.6594668,139.7007678],[35.6595341,139.7007797]],width:6},
  // South: ways 355248083 → 1157451161 → 1033129756 share end nodes.
  {id:355248083,points:[[35.6593640,139.7002964],[35.6593580,139.7003347],[35.6593166,139.7005737],[35.6593116,139.7006057]],width:6},
];

// © OpenStreetMap contributors, ODbL. Ground-level tactile_paving=yes
// footways, 2026-12-29. Exclude roadway crossings, stairs and underground paths.
// The plaza ways expressly follow the yellow blocks. Other sidewalk
// centrelines approximate their position. Warnings use individual kerb tags.
const guides=[
  // Hachiko Plaza
  {id:664532520,points:[[35.6593116,139.7006057],[35.6593081,139.7006208],[35.6592813,139.7007359],[35.6592106,139.7009763],[35.6593436,139.7009921]]},
  {id:664532521,points:[[35.6593767,139.7006562],[35.6593674,139.7006637],[35.6592813,139.7007359]]},
  {id:664532525,points:[[35.6589625,139.701022],[35.658985,139.7010179],[35.6590162,139.7010117],[35.6591985,139.7009785],[35.6592106,139.7009763]]},
  {id:664869088,points:[[35.6590162,139.7010117],[35.6590072,139.700931],[35.6589875,139.7007549],[35.6589534,139.7004974]]},
  {id:1335178878,points:[[35.6592813,139.7007359],[35.6591666,139.7007183],[35.6589875,139.7007549]]},
  {id:1335178879,points:[[35.6591666,139.7007183],[35.6591985,139.7009785]]},
  {id:1335178880,points:[[35.659376,139.7007519],[35.6593802,139.7007121],[35.659378,139.700698],[35.6593731,139.7006799],[35.6593674,139.7006637],[35.6593568,139.7006471],[35.6593377,139.7006323],[35.6593081,139.7006208],[35.6589534,139.7004974],[35.6588971,139.7004945]]},
  // West corner
  {id:664532522,points:[[35.6594464,139.7002046],[35.6593884,139.7002034],[35.659364,139.7002964]],startPad:true,endPad:true},
  {id:664532523,points:[[35.6593884,139.7002034],[35.659359,139.7001437],[35.6593355,139.7000959],[35.6593251,139.7000748]]},
  {id:664532524,points:[[35.6596031,139.7002431],[35.6596229,139.7002491],[35.6596898,139.7002705]]},
  // QFRONT and northwest. Both short links are tagged footway=crossing
  // but lie on the plaza and explicitly trace the yellow blocks. The
  // separate unmarked asphalt crossing 977916824 has no stripe here.
  {id:1083468022,points:[[35.6596718,139.7005524],[35.6596773,139.700541],[35.6596998,139.7005385],[35.6596952,139.7005066]]},
  {id:1335178873,points:[[35.6596179,139.7004627],[35.6596218,139.7004596],[35.6596773,139.700541]]},
  {id:1067222064,points:[[35.6597707,139.7005556],[35.6597016,139.7005534],[35.6596718,139.7005524],[35.6596443,139.7005225],[35.6596179,139.7004627],[35.6596031,139.7004055],[35.6596031,139.7003822]],endPad:true},
  {id:1335178866,points:[[35.6596998,139.7005385],[35.6597574,139.7005322],[35.6597354,139.7003471],[35.6597293,139.7002985]]},
  {id:1335178884,points:[[35.6597131,139.7003191],[35.6597354,139.7003471]]},
  // East corner
  {id:977916825,points:[[35.6595341,139.7007797],[35.6596061,139.7007317],[35.6596282,139.70074],[35.6596405,139.7007446]],startPad:true},
  {id:977916826,points:[[35.6596405,139.7007446],[35.6596451,139.7007147]]},
  {id:1335178874,points:[[35.6596405,139.7007446],[35.6596841,139.7007609]]},
  {id:1335178876,points:[[35.6596162,139.7007564],[35.6596282,139.70074]]},
];

// Reuse the pavement batch. The shader covers the middle half of a band,
// so a 0.30 m normal gives a 0.30 m strip. Join bends on the bisector.
export function shibuyaGuides(frame){
  return guides.map(({id,points,startPad,endPad})=>{
    const p=points.map(([lat,lon])=>frame.position(lat,lon));
    const normals=[];
    for(let i=1;i<p.length;i++){
      const x=p[i][0]-p[i-1][0],z=p[i][1]-p[i-1][1],l=Math.hypot(x,z);
      normals.push([z/l,-x/l]);
    }
    const joins=p.map((_,i)=>{
      const [a,b]=normals[Math.max(0,i-1)],[u,v]=normals[Math.min(i,normals.length-1)];
      const k=.30/Math.max(.5,1+a*u+b*v);
      return [(a+u)*k,(b+v)*k];
    });
    const pads=[];
    function warning(i,j){
      const [x,z]=p[i],a=p[j][0]-x,b=p[j][1]-z,l=Math.hypot(a,b);
      const u=a/l,v=b/l;
      // Same estimated warning dimensions as the other Japanese crossings.
      const cx=x+u*.38,cz=z+v*.38;
      pads.push([cx-v*1.2,cz+u*1.2,cx+v*1.2,cz-u*1.2,u*.61,v*.61]);
      p[i]=[x+u*.685,z+v*.685];
    }
    if(startPad)warning(0,1);
    if(endPad)warning(p.length-1,p.length-2);
    return {id,p,joins,pads};
  });
}

export function paintGuides(routes,band){
  for(const {p,joins,pads} of routes){
    for(let i=1;i<p.length;i++)band(...p[i-1],...p[i],...joins[i-1],...joins[i],4);
    for(const [x,z,a,b,u,v] of pads)band(x,z,a,b,u,v,u,v,3);
  }
}

// © OpenStreetMap contributors, ODbL. Ground-level natural=tree nodes
// around the crossing, 2026-12-29. No height or species was supplied.
// Seed the ordinary mapped-tree pipeline while live detail is loading.
const trunks=[
  [8007279073,35.6593555,139.7008306],
  [8007279074,35.6593405,139.7009628],
  [8363183938,35.6600128,139.7006477],
  [8363183939,35.6598831,139.7006182],
  [8363183940,35.6599681,139.7008154],
  [8363183943,35.6598667,139.7007926],
  [8363183944,35.6597959,139.7007738],
  [8363183945,35.6597371,139.7007564],
];

// Additional pedestrian clearances only. Way 1335178885 connects the
// plaza junction to the east kerb without tactile tiles. Way 977916824
// is an unmarked asphalt crossing west of QFRONT. Do not add either
// to the stripe, signal or tactile batches. © OpenStreetMap contributors.
const links=[
  // Atlas arrival to station-side diagonal. Clearance only, no new paint or OSM claim.
  {points:[[35.65925,139.70069],shibuyaCrossings[0].points[0]]},
  {id:1335178885,points:[[35.6592813,139.7007359],[35.659376,139.7007519],[35.6593874,139.7007538]]},
  {id:977916824,points:[[35.6596031,139.7003822],[35.6596029,139.7003382],[35.6596031,139.7002431]]},
];

// Retain row identities until the travel frame changes. Only cells around
// the junction need its pedestrian corridors or mapped tree candidates.
export function shibuyaLandscape(frame,cell){
  const [cx,cz]=frame.position(...shibuyaCrossings[0].points[1]);
  const cells=new Map();
  for(let i=Math.floor((cx-80)/cell);i<=Math.floor((cx+80)/cell);i++)
  for(let j=Math.floor((cz-80)/cell);j<=Math.floor((cz+80)/cell);j++)
    cells.set(i+','+j,{trees:[],near:[],paths:[]});
  let ready=false;
  function prepare(){
    ready=true;
    for(const [id,lat,lon] of trunks){
      const [x,z]=frame.position(lat,lon);
      const cherry=id===8007279073||id===8007279074;
      const height=id===8007279074||id===8363183945?7:id===8363183938||id===8363183940?9:8;
      const radius=cherry?height*.43:height*.27;
      const row=[x,z,'mapped',{kind:'tree_round_a',osmId:id,height,radius,cherry,
        phase:id%37*.33,drawTree:streetCrown,spread:radius/3.37,rise:height/7.02,
        tint:cherry?'#729548':'#57813d',evergreen:false}];
      cells.get(Math.floor(x/cell)+','+Math.floor(z/cell))?.trees.push(row);
      for(const local of cells.values())local.near.push(row);
    }
    // Protect the actual painted width and the path between warning pads.
    // This guard supplements road, footprint, rail and deck clearance.
    for(const {points,width} of [...shibuyaCrossings,...guides,...links]){
      let [x,z]=frame.position(...points[0]);
      for(let n=1;n<points.length;n++){
        const [a,b]=frame.position(...points[n]),u=a-x,v=b-z;
        const radius=(width||.30)/2+1.5;
        const seg={x,z,u,v,len2:u*u+v*v,radius};
        for(let i=Math.floor((Math.min(x,a)-radius)/cell);i<=Math.floor((Math.max(x,a)+radius)/cell);i++)
        for(let j=Math.floor((Math.min(z,b)-radius)/cell);j<=Math.floor((Math.max(z,b)+radius)/cell);j++)
          cells.get(i+','+j)?.paths.push(seg);
        x=a;z=b;
      }
    }
  }
  return key=>{
    const local=cells.get(key);
    if(local&&!ready)prepare();
    return local;
  };
}

export function clearShibuyaWalks(local,x,z){
  for(const s of local.paths){
    const dx=x-s.x,dz=z-s.z;
    const t=Math.max(0,Math.min(1,(dx*s.u+dz*s.v)/s.len2));
    if((dx-t*s.u)**2+(dz-t*s.v)**2<s.radius*s.radius)return false;
  }
  return true;
}

// A mounted road cell carries the entire junction, including any suppressed
// markings. Reuse its projected legs, never a second set of map coordinates.
export function crossingPlan(walks){
  if(!walks)return;
  const paths=[];
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const {legs,width,length,skip} of walks){
    if(skip||!legs.length||length<1)continue;
    const path=new Path2D();
    path.moveTo(legs[0].x,legs[0].z);
    for(const {x,z,u,v,l} of legs){
      const a=x+u*l,b=z+v*l;
      path.lineTo(a,b);
      left=Math.min(left,x,a);right=Math.max(right,x,a);
      top=Math.min(top,z,b);bottom=Math.max(bottom,z,b);
    }
    paths.push({path,width,length});
  }
  if(!paths.length)return;
  const guidance=new Path2D(),warnings=new Path2D();
  for(const {p,pads} of walks.guides){
    guidance.moveTo(...p[0]);
    for(const [a,b] of p){
      guidance.lineTo(a,b);
      left=Math.min(left,a);right=Math.max(right,a);
      top=Math.min(top,b);bottom=Math.max(bottom,b);
    }
    for(const [a,b,c,d] of pads){warnings.moveTo(a,b);warnings.lineTo(c,d)}
  }
  const pad=Math.ceil(Math.max(...paths.map(p=>p.width))/2)+1;
  const walkBounds=[Math.floor(left)-pad,Math.floor(top)-pad,
    Math.ceil(right)-Math.floor(left)+2*pad,Math.ceil(bottom)-Math.floor(top)+2*pad];
  function walkMap(ctx,compact=false){
    ctx.save();
    ctx.lineCap='butt';ctx.lineJoin='round';
    for(const {path,width,length} of paths){
      ctx.setLineDash([]);
      ctx.strokeStyle='#625d63';ctx.lineWidth=width;
      ctx.stroke(path);
      // Group bars at one pixel per metre on the rotating HUD. The 4x
      // expanded plan can resolve the same pitch as the pavement.
      const pitch=length/Math.max(1,Math.round(length/(compact?3.2:.8)));
      ctx.strokeStyle='#fff8e9';
      ctx.setLineDash([pitch/2,pitch/2]);ctx.lineDashOffset=-pitch/4;
      ctx.stroke(path);
    }
    ctx.setLineDash([]);
    ctx.strokeStyle='#ad670e';ctx.lineWidth=compact?1:.30;
    ctx.stroke(guidance);
    ctx.lineWidth=compact?1.3:.61;ctx.stroke(warnings);
    ctx.restore();
  }
  return {walkMap,walkBounds};
}

// The street ribbons alone leave gaps between the five sets of stripes.
// Local east/south metres from the central point of way 754454449.
// Kerb returns from ways 155807236, 212518441, 355248077/82/85,
// adjusted near the estimated stripe ends. GSI seamless aerial, z18 x232798–9 y103245–6.
// https://maps.gsi.go.jp/development/ichiran.html#seamlessphoto
// 地理院タイル「全国最新写真（シームレス）」を加工して作成
const curb=[
  [-37.12,3.44],[-33.53,-14.29],[-29.78,-13.56],[-26.64,-13.76],[-20.02,-13.01],
  [-14.31,-12.87],[-9.86,-15.21],[-6.01,-18.41],[-3.49,-20.97],
  [-1.58,-26.86],[14.71,-23.58],[12.98,-17.84],[12.47,-13.33],
  [13.25,-10.64],[14.58,-8.59],[16.72,-6.73],[18.76,-5.79],[22.5,-5.02],
  [20.14,11.24],[16.42,10.78],[12.67,10.21],[10.91,10.3],[9.71,10.74],
  [7.32,12.29],[3.59,14.76],[4.08,15.89],[2.93,22.71],
  [-26.39,16.69],[-25.46,12.88],[-26.17,9.16],[-28.29,6.42],
  [-30.76,4.77]
];
export function shibuyaAsphalt(frame){
  const [x,z]=frame.position(...shibuyaCrossings[0].points[1]);
  const ring=curb.map(([a,b])=>[x+a,z+b]);
  const left=x-37.13,right=x+22.51,top=z-26.87,bottom=z+22.72;
  function contains(a,b){
    if(a<left||a>right||b<top||b>bottom)return false;
    let yes=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [p,q]=ring[i],[u,v]=ring[j];
      if((q>b)!==(v>b)&&a<p+(u-p)*(b-q)/(v-q))yes=!yes;
    }
    return yes;
  }
  // Clip only longitudinal vehicle stripes. Test actual offset endpoints
  // so a lane can cross a corner even if its road centreline misses it.
  function outside(ax,az,bx,bz,emit){
    if(Math.max(ax,bx)<left||Math.min(ax,bx)>right||
       Math.max(az,bz)<top||Math.min(az,bz)>bottom)return emit(0,1);
    const dx=bx-ax,dz=bz-az,ts=[0,1];
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [x,z]=ring[j],[a,b]=ring[i],u=a-x,v=b-z,det=dx*v-dz*u;
      if(Math.abs(det)<1e-9)continue;
      const t=((x-ax)*v-(z-az)*u)/det,k=((x-ax)*dz-(z-az)*dx)/det;
      if(t>0&&t<1&&k>=0&&k<=1)ts.push(t);
    }
    ts.sort((a,b)=>a-b);
    for(let i=1;i<ts.length;i++){
      const a=ts[i-1],b=ts[i],m=(a+b)*.5;
      if(b-a>1e-6&&!contains(ax+m*dx,az+m*dz))emit(a,b);
    }
  }
  return {ring,left,right,top,bottom,contains,outside,x,z};
}

// Inferred Somei-yoshino at the plaza and Japanese zelkova along the street.
// Silhouette only. Neither the contact nor the mesh supplies a taxon ID.
export function streetCrown(x,y,z,tri,trunk,{height:H,radius:R,phase,cherry=false}){
  const date=worldDate(),day=100*(date.getUTCMonth()+1)+date.getUTCDate();
  const bloom=cherry&&day>=323&&day<409,bare=day>=1210||day<(cherry?323:410);
  const colors=bloom?['#dfb5bf','#ffe8ea','#fff4f1']:
    day>=1101?['#97502f','#ce722b','#d29638']:
    cherry?['#426433','#719642','#97ae59']:['#355c34','#58813b','#86a749'];
  const at=(a,d,h)=>[x+R*d*Math.cos(a),y+H*h,z+R*d*Math.sin(a)];
  function limb(p,q,r,t){
    const ring=(o,a,w)=>[o[0]+w*Math.cos(a),o[1],o[2]+w*Math.sin(a)];
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3,b=a+Math.PI/3;
      const tone=cherry?(k%2?'#56433c':'#71514a'):(k%2?'#73695d':'#97887a');
      tri(ring(p,a,r),ring(q,a,t),ring(p,b,r),tone);
      tri(ring(p,b,r),ring(q,a,t),ring(q,b,t),tone);
    }
  }
  const h=cherry?.278:.365,w=H*(cherry?.03:.024);
  trunk?.(x,y,z,w,h*H,'Tree','tree');
  limb([x,y,z],at(0,0,h),w,w*.73);
  for(let i=0;i<8;i++){
    const a=phase+i*2.4,f=i/7;
    const joint=at(a,cherry?.46-.31*f:.32-.21*f,h+.14+f*.22);
    limb(at(0,0,h),joint,w*.49,.061);
    for(let j=-1;j<=1;j++){
      const b=a+.37*j,d=.71-.49*f*f,t=(cherry?.58:.68)+f*(cherry?.29:.19)+.024*j;
      const tip=at(b,d,t);
      limb(joint,tip,.057,.018);
      for(let k=0;k<5;k++){
        const c=b+1.257*k;
        const point=(u,v,l)=>[tip[0]+R*(Math.cos(c)*u-Math.sin(c)*v),
          tip[1]+H*l,tip[2]+R*(Math.sin(c)*u+Math.cos(c)*v)];
        const twig=point(.16,0,.074);
        limb(tip,twig,.021,.007);
        if(bare)continue;
        const top=point(.11,0,.125),lo=point(.11,0,-.092);
        const edge=m=>point(.104+.177*Math.cos(m),.159*Math.sin(m),.023);
        for(let n=0;n<6;n++){
          const l=edge(n*Math.PI/3),r=edge((n+1)*Math.PI/3);
          tri(top,r,l,colors[1+(k+n)%2]);tri(lo,l,r,colors[0]);
          const bud=point(.281,0,.023),angle=n*Math.PI/3;
          const petal=u=>point(.281,.038*Math.cos(u),.023+.021*Math.sin(u));
          if(bloom)tri(bud,petal(angle),petal(angle+.96),colors[2]);
          else{
            const tip=point(.332,.043*Math.cos(angle),.052+.023*Math.sin(angle));
            tri(bud,point(.304,.028*Math.cos(angle)-.014,.056),tip,colors[1]);
            tri(bud,tip,point(.304,.028*Math.cos(angle)+.014,.056),colors[2]);
          }
        }
      }
    }
  }
}
