// Delaware at Walnut. OpenStreetMap contributors, Google aerial and street
// photography (May 2022 and June 2025). Rear windows, entry depth, heights
// between floors, planting and rooftop equipment dimensions are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
  [309530874,1793,14,1825,97,'#e5dccd','#afa191','#494746'],
  [309530889,1835,35,1894,64,'#d4dfea','#fff8eb','#843635'],
  [309530894,1825,2,1892,37,'#edb995','#a44a41','#803234']
];
const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
function roofFaces(ring){
  const r=ring.slice(),out=[];
  while(r.length>2){
    const i=r.findIndex((b,k)=>{
      const a=r.at(k-1),c=r[(k+1)%r.length];
      return cross(a,b,c)>0&&!r.some(q=>q!==a&&q!==b&&q!==c&&
        cross(a,b,q)>=0&&cross(b,c,q)>=0&&cross(c,a,q)>=0);
    });
    if(i<0)return null;
    out.push([r.at(i-1),r[(i+1)%r.length],r[i]]);
    r.splice(i,1);
  }
  return out;
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  const scale=frame.span/4096,X=(i-frame.ox)*frame.span,Z=(j-frame.oz)*frame.span;
  sites.forEach(([way,left,top,right,bottom,wall,trim,door],style)=>{
    const hits=[];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length<4)continue;
      const xs=h.rim[0].map(([x])=>(x-X)/scale),zs=h.rim[0].map(([,z])=>(z-Z)/scale);
      if(Math.max(Math.abs(Math.min(...xs)-left),Math.abs(Math.max(...xs)-right),
        Math.abs(Math.min(...zs)-top),Math.abs(Math.max(...zs)-bottom))<=3)hits.push({cell,h});
    }
    if(hits.length!==1)return;
    const {cell,h}=hits[0];
    if(installed(h)||h.doors?.length||h.outlets?.length||
      [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
      'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
    const r=h.rim[0].filter(([x,z],k,a)=>x!==a.at(k-1)[0]||z!==a.at(k-1)[1]);
    if(r.reduce((s,p,k)=>s+cross([0,0],p,r[(k+1)%r.length]),0)<0)r.reverse();
    const roof=roofFaces(r);
    if(!roof)return;
    const edges=r.map(([x,z],k)=>{
      const [u,v]=r[(k+1)%r.length],w=Math.hypot(u-x,v-z);
      return {x,z,w,dx:(u-x)/w,dz:(v-z)/w};
    });
    const front=edges.filter(e=>style?e.dz>.93&&e.x>X+(right-5)*scale:e.dx>.93&&e.z<Z+(top+7)*scale)
      .sort((a,b)=>b.w-a.w)[0];
    if(!front||front.w<4.6)return;
    const height=10.35,blue=style===1,peach=style===2;
    const mid=front.w/2,half=blue?1.13:1.02,depth=1.48;
    function blockedAt(x,z){
      const a=(x-front.x)*front.dx+(z-front.z)*front.dz-mid;
      const d=(x-front.x)*front.dz-(z-front.z)*front.dx;
      if(!style&&Math.abs(Math.abs(a)-Math.max(front.w,25*scale)*.318)<1.36&&d>=0&&d<.97)return true;
      if(Math.abs(a)<half&&d>-depth+.08&&d<.3)return false;
      return edges.some(e=>{
        const u=(x-e.x)*e.dx+(z-e.z)*e.dz;
        const v=(x-e.x)*e.dz-(z-e.z)*e.dx;
        return u>=-.08&&u<=e.w+.08&&Math.abs(v)<.13;
      })||Math.abs(a)<half+.1&&d<=0&&d>=-depth-.08;
    }
    function draw(b,kit){
      const {ground,tri}=kit,y=b.base,t=b.eave,iron='#41454a',ivory='#f6efdb';
      for(const f of roof)tri(...f.map(([x,z])=>[x,t,z]),peach?'#e4e0d9':'#bcbec0');
      for(const e of edges){
        const {x,z,w,dx,dz}=e,{p,band}=surface(x,z,dx,dz,kit);
        const grade=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
        const base=Math.min(y,grade(0),grade(w))-.24;
        const slab=(u,l,lo,hi)=>band(u,(lo+hi)/2,-.09,l,hi-lo,.18,wall);
        const main=e===front;
        if(main){
          const spring=y+(blue?2.07:2.82);
          slab((mid-half)/2,mid-half,base,t);
          slab(w-(mid-half)/2,mid-half,base,t);
          slab(mid,half*2,spring+(blue?half:0),t);
          if(blue)for(let k=0;k<20;k++){
            const angle=k*Math.PI/20,A=angle+Math.PI/20;
            const arc=(a,r,d)=>p(mid+r*Math.cos(a),spring+r*Math.sin(a),d);
            const q=arc(angle,half,0),v=arc(A,half,0);
            const high=a=>p(mid+half*Math.cos(a),spring+half,0);
            tri(q,v,high(angle),wall);tri(high(angle),v,high(A),wall);
            tri(arc(angle,half,.04),arc(A,half+.11,.04),arc(A,half,.04),door);
            tri(arc(angle,half,.04),arc(angle,half+.11,.04),arc(A,half+.11,.04),door);
          }
          const foot=grade(mid),rise=Math.max(.04,y+(blue?.85:.2)-foot),n=Math.ceil(rise/.17);
          band(mid,y+1.65,-depth,half*2,3.4,.15,door);
          band(mid,foot+rise+1.02,-depth+.1,1.42,2.04,.09,'#352c28');
          for(let k=0;k<n;k++){
            const h=rise*(k+1)/n;
            band(mid,foot+h/2,-(k+.5)*depth/n,2*half,h,depth/n,blue?'#a35240':'#a59c8d');
          }
          for(const s of [-1,1]){
            band(mid+s*(half+.06),y+1.6,-depth/2,.12,3.35,depth,wall);
            for(let k=0;k<4;k++)band(mid+s*(half-.08),foot+rise*k/4+.45,-k*.34,.04,.9,.04,iron);
          }
        }else slab(w/2,w,base,t);
        band(w/2,t+.13,-.06,w,.29,.2,wall);
        band(w/2,t+.31,-.06,w+.04,.09,.29,trim);
        const pane=(u,c,d,l)=>{
          band(u,c,d,l+.15,1.67,.12,ivory);
          band(u,c,d+.075,l,1.5,.05,'#526373');
          band(u,c+.31,d+.11,l,.055,.055,trim);
          band(u,c,d+.11,.055,1.5,.055,ivory);
          band(u,c-.84,d+.04,l+.25,.1,.24,trim);
        };
        if(!main){
          // Keep the faceted ends of the Delaware bays free for the
          // continuous front treatment below.
          if(!style&&z<Z+21*scale&&w<3.35)continue;
          const garage=peach&&dx>.94&&z<Z+16*scale&&w>18;
          if(garage){
            for(const a of [w-6.5,w-3.25]){
              band(a,y+1.27,.025,2.87,2.54,.16,'#743d35');
              for(let k=-2;k<=2;k++){
                band(a+k*.53,y+2.05,.12,.45,.46,.05,iron);
                band(a+k*.53,y+.89,.12,.46,1.51,.05,'#905247');
              }
              band(a,y+2.63,.12,3.02,.17,.29,wall);
            }
          }
          const count=Math.floor(w/3.35);
          for(let k=0;k<count;k++)for(let f=garage&&k>=count-3?1:0;f<3;f++)
            pane((k+.5)*w/count,y+1.83+f*3.32,.03,1.27);
          continue;
        }
        for(const s of [-1,1]){
          const frontage=style?w:Math.max(w,25*scale);
          const u=mid+s*frontage*.318,l=Math.min(2.72,frontage*.27);
          if(peach){
            band(u,y+1.32,.04,l,2.64,.13,door);
            for(let k=-1;k<=1;k++)band(u+k*l/3,y+2.17,.13,l*.28,.47,.05,iron);
          }else if(blue)pane(u,y+1.72,.06,l*.84);
          if(style)band(u,y+6.65,.28,l,6.2,.58,wall);
            if(!style){
            band(u,y+6.65,.56,l,6.2,.65,wall);
            band(u,y+1.65,.46,l,3.3,1.01,wall);
            pane(u,y+1.68,1.02,1.94);
            for(const c of [y+5.05,y+8.33]){
              pane(u,c,.93,l*.5);
              for(const side of [-1,1])pane(u+side*l*.39,c,.93,l*.2);
              band(u,c-1.28,.93,l,.78,.11,trim);
              for(let k=-2;k<=2;k++)band(u+k*.49,c-1.28,1,.16,.21,.05,ivory);
              pane(mid+s*.69,c,.06,.89);
            }
            band(u,t+.19,.55,l+.23,.23,1.12,ivory);
            const peak=p(u,t+1.38,1.09),a=p(u-l*.55,t+.29,1.09),b=p(u+l*.55,t+.29,1.09);
            tri(a,peak,b,wall);tri(b,peak,a,wall);
            for(let k=-3;k<=3;k++){
              const a=u+k*.37,g=grade(a,1.36);
              band(a,g+.21,1.36,.35,.42,.52,k%2?'#435d41':'#516f49');
            }
            continue;
          }
          for(const f of [0,1]){
            const c=y+5.05+f*3.28;
            pane(u,c,.61,l*.51);
            for(const k of [-1,1])pane(u+k*l*.39,c,.6,l*.2);
            band(u,c-1.14,.62,l,.28,.09,trim);
            pane(mid+s*.69,c,.06,.89);
          }
          band(u,t+.24,.31,l+.2,.19,.92,trim);
          if(!peach&&w>8)for(let k=-3;k<=3;k++){
            const a=u+k*l/7,g=grade(a,.46);
            band(a,g+.18,.46,l/7,.35,.68,'#5e6d2f');
            band(a,g+.43,.46,l/7,.23+.06*Math.cos(k),.62,k%2?'#809339':'#738636');
          }
        }
        for(const f of [0,1]){
          const c=y+3.64+f*3.26;
          band(mid,c,.6,2.75,.09,1.18,iron);
          band(mid,c+.93,1.16,2.75,.055,.055,iron);
          for(let k=-7;k<=7;k++)band(mid+k*.19,c+.47,1.16,.03,.94,.03,iron);
          if(!f)for(let k=0;k<15;k++)band(mid+1.05-k*.15,c+k*.217,.58,.18,.05,.67,iron);
        }
        band(mid,t+.29,-5,1.67,.58,1.21,'#99999a');
      }
    }
    replaceDefault(cell,h,{id:'delaware-walnut-'+way,height,draw,blockedAt});
  });
}
