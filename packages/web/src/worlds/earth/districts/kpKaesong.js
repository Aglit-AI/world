// Kaesong low-rise residential estimates, not a conservation boundary.
// Tørrissen 2014-03-17, Kaesong-Old-Town-2014 (37.975556,126.556667),
// Nicor 2012-08-06 Kaesong 04, Brodrecht 2015-10-13 1516 Käsong,
// Engelhardt 2019-07-14 Kaesong city 03. Use only inside the DPRK mask.
export function kaesongArea(lat,lon){
  if(!(lat>37.962&&lat<37.992&&lon>126.534&&lon<126.577))return 0;
  // Central domestic lanes, west and northwest of the Janam overlook.
  // Leave the Folk Hotel and adjoining visitor buildings to their own data.
  const x=(lon-126.552937)*87740,z=(lat-37.976899)*111319;
  if(x*x+z*z<95*95)return 0;
  if(z> -282&&z<705&&x> -462-.19*z&&x<284+.28*z)return 1;
  // Limit the surrounding colour study to the inhabited valley.
  return x*x/(1810*1810)+z*z/(1500*1500)<1?2:0;
}
const lime=['#d9d0b8','#e5dfd0','#d9d4c3','#e0d5bb','#ccc4ae','#e2dccc'];
const giwa=['#56575a','#474e50','#605f5c','#54575b','#45494c','#606363','#686866','#515255'];
const outer=['#637d80','#817771','#737b80','#627585','#828987','#666a6a','#608887','#767578'];
const plaster=['#e2d9c2','#ede6d3','#d9dcca','#dedbcc','#e7d2ad','#d1cec3'];

function eligible(b){
  const m=b.metadata;
  return b.kaesong&&b.kp&&b.size>=30&&b.size<=235&&b.height>=3&&b.height<=7.8&&
    (!b.kind||b.kind==='residential')&&!b.name&&!b.outlets?.length&&!b.styleInfo&&
    !b.measured&&!b.surveyHeight&&!b.reviewedShell&&!b.houseDistrict&&!b.glass&&
    !b.streetscape?.nearbyHandmade&&!b.protected&&!b.edited&&!b.authored&&
    (b.detailTier==null||b.detailTier===4)&&!m?.year&&!m?.historic&&!m?.architecture&&
    (!m?.use||/^(yes|house|residential|detached|terrace)$/.test(m.use));
}
// After kpFinish's protections. Use the same seed on approach and in close view.
export function kaesongFinish(b,seed=b.seed){
  if(!eligible(b))return;
  const m=b.metadata,old=b.kaesong===1&&b.height<=6.5;
  if(m?.['building:material']||m?.roofMaterial)return;
  const walls=old?lime:plaster,tiles=old?giwa:outer;
  const wall=b.colour||b.nearCoat||walls[(seed>>>7)%walls.length];
  const tile=b.tile||b.nearTile||tiles[(seed>>>13)%tiles.length];
  return {kp:true,small:true,slab:false,wall,coat:wall,tile,
    trim:old?'#806e5b':'#e7e3d7',frame:old?'#69594b':'#d3d9d1',
    iron:'#5b6565',slate:old?'#514e4a':'#616e72',glass:old?'#6c7776':'#798e92',
    paneFamily:2,cladding:15};
}
const traditional={kind:'hip',pitch:.38,traditional:true};
const gable={kind:'gable',pitch:.34};
const lowHip={kind:'hip',pitch:.3};
// Called only for heritage.streetRoof's detached fallback. Its footprint,
// height and corner checks still decide whether a fitted roof is possible.
export function kaesongRoof(b){
  if(!eligible(b)||b.shape||b.shared?.size||b.tile||b.nearTile||b.streetscape?.roof||
    b.metadata?.roofShape||b.metadata?.roofMaterial||b.metadata?.['building:material']||
    Number.isFinite(b.roofHeight))return;
  if(b.kaesong===1&&b.height<=6.5)return traditional;
  return (b.seed>>>12)%3===0?lowHip:gable;
}

// A shallow sweep and narrow ridge course on the existing rectangular plan.
// The longitudinal ridge is longer than a full hip. The three courses use
// identical shrink factors on all four faces, so height() follows every hip.
export function drawKaesongRoof(plan,y,tint,coat,tri,box){
  const {x,z,dx,dz,w,d,yaw,rise}=plan,hip=.57*d;
  const p=(u,h,v)=>[x+u*dx-v*dz,y+h*rise,z+u*dz+v*dx];
  function course(t,h){
    const a=w-t*hip,b=d*(1-t);
    return [p(-a,h,-b),p(-a,h,b),p(a,h,b),p(a,h,-b)];
  }
  const edge=Math.max(.9,1-.14/d),hEdge=1-Math.min(.12,.095/rise);
  const lower=course(0,0),bend=course(.44,.32),cap=course(edge,hEdge);
  const l=p(-w+hip,1,0),r=p(w-hip,1,0);
  function strip(a,b,t){
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      tri(a[i],a[j],b[j],t,true);
      if(b[i]!==b[j])tri(a[i],b[j],b[i],t,true);
    }
  }
  strip(lower,bend,tint);strip(bend,cap,tint);strip(cap,[l,l,r,r],'#8c8a81');
  // Recessed dark timber line and pale tile ends. Keep shared walls untouched.
  for(const k of [-1,1]){
    box(...p(0,-.065/rise,k*d),2*w,.125,.116,yaw,'#5b4f45');
    box(...p(k*w,-.065/rise,0),.116,.125,2*d,yaw,'#5b4f45');
  }
  function height(a,b){
    const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz;
    const t=Math.max(0,Math.min(1-Math.abs(v)/d,(w-Math.abs(u))/hip));
    const h=t<.44?t*.32/.44:t<edge?.32+(t-.44)*(hEdge-.32)/(edge-.44):
      hEdge+(t-edge)*(1-hEdge)/(1-edge);
    return y+rise*h;
  }
  return {x,z,w,d,yaw,top:y+rise,height,clipped:false};
}
