// Fit a raised timber hall to a mapped rectangle. Long halls keep a ridge,
// square pavilions converge to a finial. Preserve nonrectangular footprints.
export function tradition(h,nearby){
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
  const {hall,pavilion,japanese}=b.east,lip=Math.min(d*.31,hall?1.65:.68);
  const yaw=-Math.atan2(dz,dx),brass=hall?'#f2c06a':'#9e9ea3',frame=japanese?'#503730':hall?'#8d3031':'#554341';
  const tiers=hall&&rise>4.8?pavilion&&rise>7?3:2:1;
  const point=(u,h,v)=>[x+dx*u-dz*v,h,z+dz*u+dx*v];
  const face=(a,b,c,d)=>{tri(a,b,c,tint,true);tri(c,d,a,tint,true)};
  const sections=[];
  for(let j=0;j<tiers;j++){
    const k=1-j*.18,W=w*k+lip,D=d*k+lip;
    const bottom=y+j*rise/tiers,H=rise/tiers;
    const ridge=pavilion&&W/D<1.45?0:Math.max(0,W-D*(hall?.82:.32));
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
      const count=hall?10:6;
      for(let i=0;i<count;i++){
        const p=2*i/count-1,q=2*(i+1)/count-1;
        const left=edge(side,p,0),right=edge(side,q,0);
        const down=([a,h,b],v)=>[a,h-v,b];
        quad(left,right,down(right,.12),down(left,.12),brass);
        quad(down(left,.12),down(right,.12),down(right,.31),down(left,.31),frame);
        const inner=edge(side,q,.28),innerL=edge(side,p,.28);
        quad(down(left,.31),down(right,.31),down(inner,.35),down(innerL,.35),frame);
        for(let r=0;r<4;r++)face(edge(side,p,r/4),edge(side,q,r/4),edge(side,q,(r+1)/4),edge(side,p,(r+1)/4));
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
  const at=(t,y,w,h,d,o,c)=>box(x+dx*t+nx*o,y,z+dz*t+nz*o,w,h,d,yaw,c);
  const bays=Math.max(1,Math.min(13,2*Math.floor(l/(hall?7.5:6))+1)),step=l/bays;
  at(l/2,wall-.28,l+.28,.54,.54,.18,beam);
  at(l/2,wall-.59,l+.2,.09,.58,.18,brass);
  at(l/2,base+.19,l+.42,.52,.57,.15,'#b8ab9f');
  for(let i=0;i<=bays;i++){
    const t=i*step;
    at(t,(wall+base)/2,.26,wall-base,.33,.24,timber);
    at(t,wall-.52,.59,.25,.84,.29,beam);
    if(hall){
      at(t,wall-.28,1.08,.18,1.2,.39,timber);
      at(t,wall-.13,.64,.16,1.48,.43,brass);
      at(t,base+.36,.5,.54,.5,.24,'#cfbda7');
    }
    if(i===bays)break;
    const mid=t+step/2,door=entry&&i===Math.floor(bays/2);
    const grade=ground(x+dx*mid,z+dz*mid),low=door?grade:base+.87,high=wall-.83;
    if(high-low<.7)continue;
    const width=step*.74;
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
