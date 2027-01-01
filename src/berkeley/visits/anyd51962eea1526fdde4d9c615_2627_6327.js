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
      const {ground,tri,glassSheet}=kit,y=b.base,t=b.eave,iron='#41454a',ivory='#f6efdb';
      for(const f of roof){
        tri(...f.map(([x,z])=>[x,t,z]),peach?'#e4e0d9':'#bcbec0');
        for(const level of [y,y+3.46,y+6.72,t-.09]){
          const [a,c,d]=f.map(([x,z])=>[x,level,z]);
          if(level<t-.1)tri(a,c,d,'#a79582');
          if(level>y)tri(a,d,c,'#e1d8c9');
        }
      }
      // Every skin, including a recessed garage leaf, uses the same
      // opening intervals as the glass. Merge cuts row by row.
      const skins=[];
      function skin(band,left,right,low,high,face,thickness,color){
        const holes=[];
        skins.push(()=>{
          const levels=[...new Set([low,high,...holes.flatMap(h=>[h.lo,h.hi])])].sort((a,b)=>a-b);
          for(let k=1;k<levels.length;k++){
            const a=levels[k-1],c=levels[k];
            let cursor=left;
            function fill(stop){
              if(stop-cursor>.001)band((cursor+stop)/2,(a+c)/2,face-thickness/2,stop-cursor,c-a,thickness,color);
            }
            for(const h of holes.filter(h=>h.lo<c&&h.hi>a).sort((m,n)=>m.left-n.left)){
              fill(h.left);cursor=Math.max(cursor,h.right);
            }
            fill(right);
          }
        });
        return (a,b,lo,hi)=>{
          if(b>left&&a<right&&hi>low&&lo<high)
            holes.push({left:Math.max(left,a),right:Math.min(right,b),lo:Math.max(low,lo),hi:Math.min(high,hi)});
        };
      }
      for(const e of edges){
        const {x,z,w,dx,dz}=e,{p,band}=surface(x,z,dx,dz,kit);
        const grade=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
        const base=Math.min(y,grade(0),grade(w))-.24;
        e.cut=skin(band,0,w,base,t,0,.18,wall);
      }
      for(const e of edges){
        const {x,z,w,dx,dz}=e,{p,band}=surface(x,z,dx,dz,kit);
        const grade=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
        const main=e===front;
        if(main){
          const spring=y+(blue?2.07:2.82);
          e.cut(mid-half,mid+half,y-4,spring+(blue?half:0));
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
        }
        band(w/2,t+.13,-.06,w,.29,.2,wall);
        band(w/2,t+.31,-.06,w+.04,.09,.29,trim);
        function pane(u,c,l,face=0,cut=e.cut,h=1.5){
          const a=u-l/2,b=u+l/2,lo=c-h/2,hi=c+h/2;
          cut(a,b,lo,hi);
          glassSheet(p(a,lo,face-.085),p(b,lo,face-.085),h);
          for(const s of [-1,1]){
            band(u+s*(l/2+.028),c,face-.025,.056,h+.12,.12,ivory);
            band(u,c+s*(h/2+.03),face-.025,l,.06,.12,ivory);
          }
          if(h>1){
            band(u,c+.31,face-.052,l,.04,.052,trim);
            // June 2025 Walnut view: three lights under the blue bays.
            if(blue&&main&&c<y+3){
              for(const side of [-1,1])band(u+side*l/6,c,face-.052,.066,h,.052,ivory);
            }else if(l>.8)band(u,c,face-.052,.045,h,.052,ivory);
            band(u,lo-.085,face+.015,l+.15,.085,.23,trim);
          }
        }
        function garageDoor(a,l,n,color){
          const cut=skin(band,a-l/2,a+l/2,y,y+2.54,.1,.14,color);
          for(let k=0;k<n;k++){
            const u=a+(k-(n-1)/2)*l/n;
            pane(u,y+2.05,l/n-.14,.1,(v,w,lo,hi)=>{
              cut(v,w,lo,hi);e.cut(v,w,lo,hi);
            },.46);
            band(u,y+.89,.12,l/n-.08,1.51,.05,color);
          }
        }
        if(!main){
          // Keep the faceted ends of the Delaware bays free for the
          // continuous front treatment below.
          if(!style&&z<Z+21*scale&&w<3.35)continue;
          const garage=peach&&dx>.94&&z<Z+16*scale&&w>18;
          if(garage){
            for(const a of [w-6.5,w-3.25]){
              garageDoor(a,2.87,5,'#743d35');
              band(a,y+2.63,.12,3.02,.17,.29,wall);
            }
          }
          const count=Math.floor(w/3.35);
          for(let k=0;k<count;k++)for(let f=garage&&k>=count-3?1:0;f<3;f++)
            pane((k+.5)*w/count,y+1.83+f*3.32,1.27);
          continue;
        }
        for(const s of [-1,1]){
          const frontage=style?w:Math.max(w,25*scale);
          const u=mid+s*frontage*.318,l=Math.min(2.72,frontage*.27);
          const face=style?.61:1.06;
          const bottom=style?y+3.52:y;
          const cut=skin(band,u-l/2,u+l/2,bottom,t,face,.16,wall);
          // Delaware's mapped outline already jogs around each bay.
          // Project its reveal across all underlying short wall segments.
          function bayCut(a,b,lo,hi){
            cut(a,b,lo,hi);
            if(style){e.cut(a,b,lo,hi);return}
            for(const part of edges){
              const depth=(part.x-x)*dz-(part.z-z)*dx;
              const start=(part.x-x)*dx+(part.z-z)*dz;
              const slope=part.dx*dx+part.dz*dz;
              if(Math.abs(depth)>1.6||slope<.12)continue;
              part.cut((a-start)/slope,(b-start)/slope,lo,hi);
            }
          }
          for(const k of [-1,1])band(u+k*(l/2-.045),(bottom+t)/2,face/2,.09,t-bottom,face,wall);
          band(u,bottom+.06,face/2,l,.12,face,wall);
          band(u,t-.06,face/2,l,.12,face,wall);
          if(peach)garageDoor(u,l,3,door);
          else if(blue)pane(u,y+1.72,l*.84);
          else pane(u,y+1.68,1.94,face,bayCut);
          for(const c of [y+5.05,y+8.33]){
            pane(u,c,l*.48,face,bayCut);
            for(const k of [-1,1])pane(u+k*l*.37,c,l*.17,face,bayCut);
            pane(mid+s*.69,c,.89);
            band(u,c-1.28,face+.02,l,style?.28:.78,.09,trim);
            if(!style)for(let k=-2;k<=2;k++)band(u+k*.49,c-1.28,face+.08,.16,.21,.05,ivory);
          }
          band(u,t+.19,face/2,l+.23,.23,face+.13,style?trim:ivory);
          if(!style){
            const peak=p(u,t+1.38,1.09),a=p(u-l*.55,t+.29,1.09),b=p(u+l*.55,t+.29,1.09);
            tri(a,peak,b,wall);tri(b,peak,a,wall);
            for(let k=-3;k<=3;k++){
              const a=u+k*.37,g=grade(a,1.36);
              band(a,g+.21,1.36,.35,.42,.52,k%2?'#435d41':'#516f49');
            }
            continue;
          }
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
      for(const drawSkin of skins)drawSkin();
    }
    replaceDefault(cell,h,{id:'delaware-walnut-'+way,height,draw,blockedAt});
  });
}
