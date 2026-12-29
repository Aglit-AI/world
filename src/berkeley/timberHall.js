import {central} from './reviewed/zhonghedian.js';
import {openTaiheBay} from './reviewed/taihedian.js';
// Fit a raised timber hall to a mapped rectangle. Long halls keep a ridge,
// square pavilions converge to a finial. Preserve nonrectangular footprints.
// Hall of Supreme Harmony, reviewed/beijingPlan and reviewed/pavilions.
// Transfer bay spacing and roof proportions, never the hall's dimensions.
// The local frame follows the inner moat in OpenStreetMap z14 13488–9/6207.
// Bounds stop short of the enclosing wall. This is not a city-wide radius.
export function palaceFrame(frame,x,z){
  const [a,b]=frame.position(39.9158956,116.3908139);
  if(Math.abs(x-a)<600&&Math.abs(z-b)<800)return {a,b};
}
function palaceFit(h,{a,b}){
  const m=h.metadata,ring=h.rim[0];
  const stone=!h.lift&&h.height<=3.1&&!h.unknown&&h.colour?.toLowerCase?.()==='#b4a995';
  if(h.inferred||h.stepped||h.profile||h.part||h.model||h.authored||h.campusArt||
     h.styleInfo||h.surveyHeight||h.detailTier===1||h.edited||h.colonnade||h.steps||
     h.size<12||h.size>6500||h.height>44||!stone&&h.rim.length!==1||ring.length>96||
     h.shape&&!['hipped','gabled','pyramidal'].includes(h.shape)||
     m?.year>=1950||m?.architecture&&!/traditional|chinese|pagoda|ming|qing/i.test(m.architecture)||
     /steel|concrete|glass|curtain_wall|metal/i.test(m?.['building:material'])||
     m?.use&&!/^(yes|palace|gatehouse|temple|pavilion|historic|museum|public|shrine|religious)$/.test(m.use)||
     h.kind&&!/^(museum|place_of_worship|castle|attraction|historic)$/.test(h.kind)||
     h.outlets?.length||h.tenants?.length||h.levels>4)return;
  const x=h.x-a,z=h.z-b;
  // Keep the reviewed hall and its raised pieces untouched.
  if(Math.abs(x)<36&&Math.abs(z)<23)return;
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
  for(const [px,pz] of ring){
    const u=px-a-.042*(pz-b),v=pz-b+.042*(px-a);
    if(u< -374||u>372||v< -567||v>391)return;
    west=Math.min(west,u);east=Math.max(east,u);north=Math.min(north,v);south=Math.max(south,v);
  }
  const long=Math.max(east-west,south-north),short=Math.min(east-west,south-north);
  if(long>115||!stone&&(short<2||h.size<long*short*.64))return;
  const name=h.name||'',gate=m?.use==='gatehouse'||/[门門]$/.test(name);
  const pavilion=/[阁閣亭榭]$/.test(name)||h.shape==='pyramidal';
  const main=gate||pavilion||/[宫宮殿堂]$/.test(name)||m?.use==='palace'||
    h.size>260&&short>10&&long<short*3.6;
  const band=h.height-(h.lift||0);
  const plinth=!h.lift&&h.height<=3.1&&!h.unknown;
  const trim=!!h.lift&&band<2.7;
  const gallery=short<5||long>short*4;
  const flat=plinth||trim||h.lift||h.tiered||h.size<long*short*.91||short<3.4||h.height<3.6;
  const formal=main||!gallery&&Math.abs(x-.042*z)<160||/firebrick|indianred|#b22222|#cd5c5c/i.test(h.colour);
  // A palette hint is not a mapped finish. Keep the colour channels free
  // for a later sampled roof or a more specific material observation.
  h.design=main?'hall':'court';
  h.east={hall:main,pavilion,gate,imperial:true,flat,plinth,trim,gallery,
    // The reviewed upper roof rises 14 m over 32.65 m depth.
    // Keep its section ratio for compatible halls, within the source height.
    section:14/32.65,wall:plinth?'#b4a995':formal?'#a5392c':'#954334',
    roof:plinth?'#b4a995':formal?'#dc963a':gallery?'#52635d':'#bb8137'};
  if(!flat&&h.unknown&&!h.measured&&!h.levels)
    h.height=Math.max(4.3,Math.min(main?17:8,3.4+short*(main?h.east.section+.12:.36)));
  return true;
}

export function tradition(h,nearby,court){
  if(court&&palaceFit(h,court))return h;
  if(h.tiered||h.authored||h.campusArt||h.profile||h.surveyHeight||h.detailTier===1)return h;
  if(h.part||h.lift||h.model||h.stepped||h.size<28||h.size>6500)return h;
  const m=h.metadata;
  if(h.shape==='flat'||m?.architecture&&!/traditional|chinese|japanese|pagoda|shinto/i.test(m.architecture)||
     /glass|steel|curtain_wall/i.test(m?.['building:material'])||m?.year>=1950&&h.kind!=='place_of_worship')return h;
  const name=h.name||'',ritual=/佛殿|大殿|宝殿|寶殿|配殿|殿$|祠堂$|宗祠$|禅寺$|寺院$|庙$|廟$|道观$|道觀$|[寺宮宫]$/.test(name);
  const pavilion=/[阁閣亭榭]$|佛塔$|宝塔$|寶塔$/.test(name);
  const gate=/[門门]$/.test(name);
  const sacred=h.kind==='place_of_worship'&&/buddhist|taoist|traditional|shinto|temple|shrine/.test(h.style);
  const protectedStyle=ritual||pavilion||gate||sacred;
  if(!protectedStyle&&h.design!=='hall'&&h.design!=='court'&&h.design!=='timber'&&!h.direct)return h;
  if(h.kind&&/hotel|school|clinic|industry|station|bank|market/.test(h.kind))return h;
  let complex=false,japanese=h.style==='shinto',lane=false,han=false;
  for(const [n,x,z] of nearby){
    const d=(h.x-x)**2+(h.z-z)**2;
    if(d>230**2)continue;
    if(/[\u4e00-\u9fff]/u.test(n))han=true;
    if(/[ぁ-んァ-ン]/u.test(n))japanese=true;
    if(/寺$|庙$|宮$|宫$|佛殿$|大殿$|寶殿$|宝殿$|禅院$|配殿$|道观$|殿$/.test(n)&&d<95**2)complex=true;
    if(/四合院|胡同|古巷|古街|hutong/i.test(n)&&d<125**2)lane=true;
  }
  const hall=ritual||pavilion||(gate&&complex)||sacred&&han||h.design==='hall';
  if(!hall&&h.design!=='court'&&h.design!=='timber'&&(!h.direct||!han||!lane&&!complex||h.height>14||h.size>1050))return h;
  if(!h.measured&&!h.levels&&h.unknown){
    h.height=hall?Math.min(24,Math.max(6,Math.sqrt(h.size)*(pavilion?.97:.54))):Math.min(6.5,3.9+Math.sqrt(h.size)*.08);
  }
  h.design=hall?'hall':japanese?'timber':'court';
  h.east={hall,pavilion,gate,japanese};
  h.paletteTile=!h.tile;
  h.tile=h.tile||(japanese?'#434b59':hall?/宫|宮|殿|御|阁|閣|門|门/.test(name)?'#dda442':'#40766c':'#495461');
  return h;
}

export function hallRoof(b,y,rise,tint,{tri,quad,box}){
  if(b.east.flat)return;
  const ring=b.rim[0];
  if(b.rim.length>1||rise<.58)return;
  let dx=0,dz=1,len=0;
  ring.forEach(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(x-u,z-v);
    if(l>len){len=l;dx=(u-x)/l;dz=(v-z)/l}
  });
  const X=ring.map(([x,z])=>x*dx+z*dz),Z=ring.map(([x,z])=>z*dx-x*dz);
  let w=(Math.max(...X)-Math.min(...X))/2,d=(Math.max(...Z)-Math.min(...Z))/2;
  const a=Math.min(...X)+w,c=Math.min(...Z)+d,x=a*dx-c*dz,z=a*dz+c*dx;
  if(b.size<w*d*3.05||Math.min(w,d)<1.6)return;
  if(w<d){[w,d]=[d,w];[dx,dz]=[-dz,dx]}
  const {hall,pavilion,japanese,imperial}=b.east,lip=Math.min(d*.31,imperial?(hall?1.12:.48):hall?1.65:.68);
  const yaw=-Math.atan2(dz,dx),brass=hall?'#f2c06a':'#9e9ea3',frame=japanese?'#503730':hall?'#8d3031':'#554341';
  const tiers=hall&&rise>4.8?pavilion&&rise>7?3:2:1;
  const point=(u,h,v)=>[x+dx*u-dz*v,h,z+dz*u+dx*v];
  const face=(a,b,c,d)=>{tri(a,b,c,tint,true);tri(c,d,a,tint,true)};
  const sections=[];
  for(let j=0;j<tiers;j++){
    const k=1-j*.18,W=w*k+lip,D=d*k+lip;
    const bottom=y+j*rise/tiers,H=rise/tiers;
    const ridge=b.shape==='gabled'&&imperial?W*.98:pavilion&&W/D<1.45?0:Math.max(0,W-D*(hall?.82:.32));
    const kick=Math.min(H*.31,hall?.96:.28);
    function sample(u,v){
      const s=Math.max(0,Math.min(1,(W-Math.abs(u))/(W-ridge),(D-Math.abs(v))/D));
      const tip=Math.max(0,Math.min(1,(Math.abs(u)/W+Math.abs(v)/D-1.42)/.58));
      return bottom+H*(s*.45+s*s*.55)+kick*tip*tip;
    }
    sections.push({W,D,sample});
    if(j)box(x,bottom-H*.27,z,(W-lip)*1.94,H*.57,(D-lip)*1.94,yaw,frame);
    const edge=(side,t,s)=>{
      const u=W+(ridge-W)*s,v=D*(1-s);
      const [p,q]=[[t*u,-v],[u,t*v],[-t*u,v],[-u,-t*v]][side];
      return point(p,sample(p,q),q);
    };
    for(let side=0;side<4;side++){
      // Ordinary wings share the silhouette, with fewer subdivisions.
      const count=imperial?(hall?4:2):hall?10:6;
      for(let i=0;i<count;i++){
        const p=2*i/count-1,q=2*(i+1)/count-1;
        const left=edge(side,p,0),right=edge(side,q,0);
        const down=([a,h,b],v)=>[a,h-v,b];
        quad(left,right,down(right,.12),down(left,.12),brass);
        quad(down(left,.12),down(right,.12),down(right,.31),down(left,.31),frame);
        const inner=edge(side,q,.28),innerL=edge(side,p,.28);
        quad(down(left,.31),down(right,.31),down(inner,.35),down(innerL,.35),frame);
        const steps=imperial?2:4;
        for(let r=0;r<steps;r++)face(edge(side,p,r/steps),edge(side,q,r/steps),edge(side,q,(r+1)/steps),edge(side,p,(r+1)/steps));
      }
      if(hall)box(...edge(side,1,0),.22,.44,.22,yaw,brass);
    }
    if(ridge>.15)box(x,bottom+H,z,2*ridge+.48,.27,.34,yaw,brass);
    else if(j===tiers-1)box(x,bottom+H+.29,z,.29,.82,.29,yaw,brass);
  }
  return {x,z,yaw,w:w+lip,d:d+lip,top:y+rise,height(a,c){
    const u=(a-x)*dx+(c-z)*dz,v=(c-z)*dx-(a-x)*dz;
    let top=y;
    for(const s of sections)if(Math.abs(u)<=s.W+.001&&Math.abs(v)<=s.D+.001)top=Math.max(top,s.sample(u,v));
    return top;
  }};
}

export function hallWall(b,{x,z,u,v,l,sign,wall,base,box,ground,light,entry}){
  if(l<2.7||wall-base<1.8)return;
  const {hall,japanese}=b.east,dx=(u-x)/l,dz=(v-z)/l,nx=sign*dz,nz=-sign*dx,yaw=-Math.atan2(dz,dx);
  const timber=japanese?'#452d28':hall?'#a4322c':'#713e32',brass=hall?'#eab653':'#b69c7f';
  const beam=hall&&!japanese?'#246566':'#3f4147';
  const at=(t,y,w,h,d,o,c,role)=>box(x+dx*t+nx*o,y,z+dz*t+nz*o,w,h,d,yaw,c,role);
  if(b.east.plinth||b.east.trim)return;
  const imperial=b.east.imperial;
  const pitch=imperial?(b.east.gallery?3.25:4.6):hall?3.75:3;
  const bays=Math.max(1,Math.min(13,2*Math.floor(l/(2*pitch))+1)),step=l/bays;
  at(l/2,wall-.28,l+.28,.54,.54,.18,beam);
  at(l/2,wall-.59,l+.2,.09,.58,.18,brass);
  at(l/2,base+.19,l+.42,.52,.57,.15,'#b8ab9f');
  for(let i=0;i<=bays;i++){
    const t=i*step;
    at(t,(wall+base)/2,.26,wall-base,.33,.24,timber);
    at(t,wall-.52,.59,.25,.84,.29,beam);
    if(hall&&!imperial){
      at(t,wall-.28,1.08,.18,1.2,.39,timber);
      at(t,wall-.13,.64,.16,1.48,.43,brass);
      at(t,base+.36,.5,.54,.5,.24,'#cfbda7');
    }
    if(i===bays)break;
    const mid=t+step/2,door=entry&&i===Math.floor(bays/2);
    const grade=ground(x+dx*mid,z+dz*mid),low=door?grade:base+.87,high=wall-.83;
    if(high-low<.7)continue;
    const width=step*(imperial?.67:.74);
    if(imperial&&!door){
      // Solid lower rail, dark lattice and a green bracket over each post.
      // Avoid adding a second projecting window kit to the courtyard.
      const sill=low+(high-low)*.24;
      at(mid,(high+sill)/2,width,high-sill,.1,.085,b.glass||'#3c3532','pane');
      at(mid,sill,width+.08,.12,.18,.15,timber);
      at(mid,(sill+high)/2,.065,high-sill,.09,.17,timber);
      if(hall||step>4)at(mid,sill+(high-sill)*.64,width,.075,.1,.17,brass);
      continue;
    }
    at(mid,(low+high)/2,width,high-low,.1,.085,door?'#612529':'#3f414b');
    at(mid,high,width+.18,.13,.19,.17,brass);
    for(let k=-2;k<=2;k++)at(mid+k*width*.22,(low+high)/2,.055,high-low,.08,.17,timber);
    for(const f of [.23,.75])at(mid,low+(high-low)*f,width,.075,.1,.17,timber);
    if(door){
      b.doors.push({x:x+dx*mid,z:z+dz*mid,normal:Math.atan2(nx,nz),primary:true});
      for(const side of [-1,1]){
        at(mid+side*.16,low+1.14,.1,.17,.08,.21,brass);
        if(hall){
          const a=mid+side*step*.44;
          at(a,wall-1.03,.34,.51,.36,.76,light);
          at(a,wall-.68,.41,.15,.42,.76,timber);
          at(a,wall-1.34,.39,.1,.41,.76,brass);
        }
      }
    }
  }
}

// Taihe Dian, Palace Museum building 236465, OSM way 638449347.
// Reuse the registered hall, including its surveyed yaw and all terrace parts.
// Resolve the published total height including the 1.52 m ridge ornaments without moving the stairs.
export function taihePlan(source) {
  const parts=source.parts.slice();
  const roof=parts.findIndex(p=>p.s==='hipped');
  const upper=parts[roof];
  parts[roof]={...upper,y:[upper.y[0],35.05-1.52],h:35.05-1.52-upper.y[0]};
  const [, , , ,angle]=parts[0].b, c=Math.cos(angle), s=Math.sin(angle);
  // beijingPlan now builds directly at the registered 59 m front.
  // Preserve .40 m going through the upper flight and landing.
  const back=parts[0].b[3]/2;
  for(let i=0;i<parts.length;i++){
    const p=parts[i], [x,z,,d,a]=p.b;
    if(a===angle&&p.w&&!p.s&&z*c-x*s+d/2>back)parts[i]={...p,taiheStone:true};
  }
  // Keep mapped stone shoulders on either side of the central steps.
  // Stack the three courses against the central decks, never above them.
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const start=parts[0].b[2]/2-i;
    const end=[66,59,53][i], depth=[side>0?39.4:40,34,28][i]-back;
    const u=side*(start+end)/2,v=back+depth/2;
    parts.push({b:[u*c-v*s,u*s+v*c,end-start,depth,angle],
      y:[3*i,3*i+3],w:'#cec6b6',taiheStone:side>0});
  }
  const vessels=[];
  for(const side of [-1,1])for(let i=0;i<9;i++){
    // Approximate row spacing inside the upper east and west rails.
    const u=side*29.55,v=23+i*4;
    vessels.push([u*c-v*s,u*s+v*c]);
  }
  const viewing=openTaiheBay(parts);
  function walkMap(ctx,x,z){
    source.walkMap?.(ctx,x,z);
    viewing.walkMap(ctx,x,z);
  }
  return {...source,parts,walkMap,taihe:{c,s,vessels,viewing,central:central(parts)}};
}

// Use the pavilion's own batched material and side frames. The painted
// lattice is opaque wood. The public route ends at the viewing apron.
export function taiheBays(w,d,base,top,{sides,box,drum}){
  const red='#ac3324',blue='#163b58',jade='#26685e',gold='#dfac50';
  sides(w,d,(length,side)=>{
    const count=side%2?5:11, bay=length/count;
    const head=top-2.36, sill=base+.42;
    box(0,base+.16,0,length,.32,.64,'#bda788');
    box(0,head+.49,.31,length,.98,.86,blue);
    box(0,top-.52,.46,length,1.04,1.25,jade);
    for(const y of [head+.08,head+.88,top-.15])
      box(0,y,.04+ (y>top-.5?1.07:.72),length,.095,.1,gold);
    for(let i=0;i<count;i++){
      const x=-length/2+i*bay, mid=x+bay/2;
      // Shared corner shafts belong to the following face.
      drum(x,.34,base,base+.54,.57,.49,'#d6c7ae',12);
      drum(x,.34,base+.54,head+.12,.44,.38,red,12);
      drum(x,.34,head-.24,head-.09,.45,.45,gold,12);
      for(let k=0;k<3;k++){
        box(x,head+.23+k*.42,.76+k*.19,1.02+k*.63,.33,.65+k*.23,k===1?blue:jade);
        box(x,head+.23+k*.42,1.11+k*.305,.34,.21,.09,gold);
      }
      box(mid,head+.48,.77,bay*.56,.44,.12,jade);
      box(mid,head+.48,.85,bay*.32,.13,.08,gold);
      // The middle south bay is open above the sill. Keep its posts,
      // lintel and brackets, and retain the original lattice elsewhere.
      if(side===0&&i===5)continue;
      const width=bay-.97, split=sill+(head-sill)*.38;
      box(mid,(head+sill)/2,.065,width,head-sill,.14,'#681f18');
      box(mid,(head+split)/2,.15,width-.17,head-split-.19,.06,'#302421');
      for(let j=1;j<8;j++){
        const t=mid+width*(j/8-.5);
        box(t,(head+split)/2,.21,.064,head-split,.09,red);
        if(j%2===0)box(t,(sill+split)/2,.17,.1,split-sill,.11,red);
      }
      for(let j=0;j<5;j++)
        box(mid,split+(head-split)*j/5,.27,width,.085,.09,j===0?gold:red);
      for(let j=0;j<4;j++){
        const t=mid+width*((j+.5)/4-.5);
        box(t,(sill+split)/2,.152,width*.2,split-sill-.43,.07,red);
        box(t,split-.49,.21,.17,.17,.06,gold);
      }
    }
  });
}

export function taiheFrieze(w,d,top,{box,sides}){
  sides(w,d,(length,side)=>{
    const n=side%2?5:11, pitch=length/n;
    box(0,top-1.55,.12,length,3,.31,'#18473f');
    for(let i=0;i<n;i++){
      const x=(i+.5)*pitch-length/2;
      box(x,top-1.51,.32,pitch-.28,1.56,.15,'#123049');
      box(x,top-1.51,.43,pitch*.55,.21,.10,'#dcaa4e');
      for(const end of [-1,1])box(x+end*pitch*.37,top-1.51,.43,.14,.96,.12,'#c99948');
    }
    for(const y of [top-.46,top-2.59])box(0,y,.44,length,.16,.26,'#dca64c');
    if(side===0){
      box(0,top-1.55,.77,2.18,3.04,.34,'#c89743');
      box(0,top-1.55,.96,1.94,2.84,.09,'#112f64');
    }
  });
}

export function taiheBronzes(vessels,deck,{drum,box}){
  const bronze='#45483b',rim='#847453';
  for(const [x,z] of vessels){
    const tier=(y,h,r,t,color)=>drum(x,z,deck+y,deck+y+h,r,t,color,12);
    tier(0,.2,.87,.87,'#dbccb3');
    tier(.2,.26,.72,.81,'#c3b397');
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3;
      drum(x+.38*Math.sin(a),z+.38*Math.cos(a),deck+.46,deck+.88,.14,.11,bronze,7);
    }
    tier(.83,.33,.47,.69,bronze);
    tier(1.16,.36,.69,.53,bronze);
    tier(1.52,.23,.44,.46,bronze);
    tier(1.75,.09,.68,.66,rim);
    tier(1.84,.18,.57,.14,bronze);
    tier(2.02,.19,.09,.13,rim);
    for(const side of [-1,1]){
      box(x+side*.74,deck+1.55,z,.1,.54,.12,bronze);
      box(x+side*.62,deck+1.77,z,.26,.1,.12,bronze);
    }
  }
}


// OpenFreeMap 20261220_080001_pt z14/13489/6207, metres relative to
// the reviewed centre. The tile emits the raised roof and three stair
// runs as separate buildings, plus one merged outline of the stonework.
const taiheParts=[
  // Zhonghedian room and raised roof, not the surrounding platform.
  [-13.4,9.5,-76.1,-53.2],[-15.7,11.8,-77.9,-50.9],
  [-67.5,66.3,11,76.9],[-67.5,66.3,11,91.1],
  [-58.8,59.9,11,67.8],[-52.8,54.4,11.4,60],
  [-2.9,6.7,59.1,91.1],[8.6,14.1,59.1,88.8],[-13,-7.5,59.5,89.3],
  [-34,33.8,-20.6,20.6],[-31.3,31.5,-17.9,18.3],
  [-26.7,26.9,-13.3,13.3],[-30.4,30.6,-17,16.9],
  [26,33.8,-20.6,18.8],[-34,32.8,-20.6,-12.4],
  [-34,-26.2,-18.8,20.6],[-33.1,33.8,12.3,20.6]
];
export function taiheDuplicate(b,cx,cz){
  if(!b.rim?.[0]?.length||Math.abs(b.x-cx)>72||Math.abs(b.z-cz)>96)return false;
  let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
  for(const [x,z] of b.rim[0]){
    l=Math.min(l,x-cx);r=Math.max(r,x-cx);
    n=Math.min(n,z-cz);s=Math.max(s,z-cz);
  }
  // OFM 20261220 14/13489/6207, 6381570050. Only the short returns
  // already built by beijingPlan parts 8 and 9. The adjoining long
  // walls share this feature and must continue to the two gates.
  if(!b.model&&!b.edited&&!b.lift&&!b.part&&!b.tiered&&!b.inferred&&
     b.height===17&&b.colour==='#b22222'&&
     b.rim.length===1&&b.rim[0].length===4){
    const corners=l>0?
      [[31.47,11.88],[31.02,9.59],[33.76,9.59],[33.76,11.88]]:
      [[-33.11,13.72],[-33.11,12.34],[-30.82,11.88],[-30.82,13.72]];
    if(corners.every(([u,v])=>b.rim[0].some(([x,z])=>
      Math.hypot(x-cx-u,z-cz-v)<.12)))return true;
  }
  // Only the three separate stair solids, never a surrounding course,
  // its holes or the adjoining gate. Compare in the mapped plinth frame.
  if(!b.model&&!b.edited&&!b.lift&&b.rim.length===1&&b.rim[0].length===4&&
     l>29&&r<57&&n>27&&s<46){
    const C=Math.cos(-.02646),S=Math.sin(-.02646)
    const X=b.rim[0].map(([x,z])=>(x-cx)*C+(z-cz)*S)
    const Z=b.rim[0].map(([x,z])=>(z-cz)*C-(x-cx)*S)
    if([[43.6,53.8,39.4,44,3],[39.6,43,34,38.7,6],[32.9,37.1,30.6,33.9,9]]
      .some(([a,d,e,f,h])=>Math.max(Math.abs(b.height-h),Math.abs(Math.min(...X)-a),
        Math.abs(Math.max(...X)-d),Math.abs(Math.min(...Z)-e),Math.abs(Math.max(...Z)-f))<.65))return true
  }
  return taiheParts.some(([a,b,c,d])=>Math.max(Math.abs(l-a),Math.abs(r-b),
    Math.abs(n-c),Math.abs(s-d))<1.55);
}
