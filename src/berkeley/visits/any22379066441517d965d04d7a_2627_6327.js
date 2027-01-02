// 2308 Parker Street, OSM 819915311. Google Maps aerial and Street View CEJ--0XpFVKCXUDXcDM43A.
// Inferred height, side entry, hidden elevations and planting. 819915479 is behind
// 2318 and lacks facade evidence. Keep its default rather than copying the front block.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  const pins=[[2922,2862],[2936,2860],[2940,2880],[2926,2883]];
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4)continue;
    const corners=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
      Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.85));
    if(corners.every(Boolean)&&new Set(corners).size===4)hits.push({cell,h,corners});
  }
  if(hits.length!==1)return;
  const {cell,h,corners}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=corners.map(([x,z],n)=>{
    const [a,b]=corners[(n+1)%4],l=Math.hypot(a-x,b-z);
    return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=edges[0].l,D=edges[1].l,C=W*.66,entry=2;
  function blockedAt(x,z){
    return edges.some(({x:a,z:b,dx,dz,l},k)=>{
      const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
      if(k===0&&d>0&&d<.77&&Math.abs(u-C)<1.84-d*.96)return true;
      if(k===1&&Math.abs(u-entry)<.69)return d<0&&d>-.7&&Math.abs(u-entry)>.56;
      return u>-.1&&u<l+.1&&Math.abs(d)<.15;
    });
  }
  function draw(b,kit){
    const {tri,quad,ground}=kit,y=b.base,t=b.eave;
    const cream='#dfd4bd',trim='#aa987e',green='#31594a',slate='#494b50';
    const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
    const {band:B,p}=face(edges[0]);
    function sash(F,u,v,w,H){
      F(u,v,.05,w+.2,H+.19,.105,trim);
      F(u,v,.12,w,H,.07,green);
      F(u,v,.164,w-.13,H-.14,.035,'#536b71');
      F(u,v,.19,w,.06,.04,'#b3b7a5');
      F(u,v-H/2-.05,.13,w+.3,.095,.24,'#a69780');
    }
    edges.forEach((e,k)=>{
      const {band:F,p:P}=face(e),L=e.l;
      function wall(a,c,base=y-.65){
        F((a+c)/2,(base+t)/2,-.095,c-a,t-base,.19,cream);
        for(let v=Math.max(base,y+.1);v<t;v+=.22)
          F((a+c)/2,v,.006,c-a,.024,.032,'#baa990');
      }
      if(k===1){
        wall(0,entry-.69);wall(entry+.69,L);wall(entry-.69,entry+.69,y+2.45);
        for(const s of [-1,1]){
          F(entry+.63*s,y+1.2,-.33,.12,2.5,.68,trim);
          F(entry+.63*s,y+1.2,.035,.14,2.55,.12,green);
        }
        F(entry,y+2.46,-.26,1.55,.14,.93,green);
        const [x,,z]=P(entry,0,.94),g=ground(x,z);
        for(let n=0;n<3;n++){
          const level=g+(y+.08-g)*(3-n)/3;
          F(entry,level-.085,.19+n*.36,1.32,.17,.37,'#958e80');
        }
      }else wall(0,L);
      F(.055,(y+t)/2,.04,.11,t-y,.09,trim);
      F(L/2,t,.07,L+.42,.18,.22,trim);
      if(k%2===0){
        tri(P(0,t,0),P(L/2,t+2.05,0),P(L,t,0),cream);
        for(let n=1;n<10;n++)F(L/2,t+n*.2,.012,L*(1-n*.2/2.05),.026,.04,'#b7a68e');
      }
      if(!k){sash(F,W*.2,y+1.92,.86,1.62);sash(F,W/2,t-.26,1.42,1.34);}
      else for(let u=k===1?4:1.4;u<L-.85;u+=2.48)
        for(const v of [y+1.82,t-1.25])sash(F,u,v,1.08,1.5);
    });
    const ridge=[p(W/2,t+2.13,.33),p(W/2,t+2.13,-D-.33)];
    for(const u of [-.28,W+.28]){
      const a=p(u,t-.08,.33),c=p(u,t-.08,-D-.33);
      quad(a,c,ridge[1],ridge[0],slate);
      quad(ridge[0],ridge[1],c,a,slate);
      for(let n=0;n<19;n++){
        const f=n/19,X=u+(W/2-u)*f,Y=t-.06+2.21*f;
        B(X,Y,-D/2,.048,.042,D+.66,'#636363');
      }
    }
    // Three angled window faces and a shallow hipped bay roof.
    const bay=[[C-1.81,0],[C-1.06,.72],[C+1.06,.72],[C+1.81,0]];
    for(let n=0;n<3;n++){
      const [a,d]=bay[n],[c,f]=bay[n+1],L=Math.hypot(c-a,f-d);
      const [x,,z]=p(a,0,d),[X,,Z]=p(c,0,f);
      const {band:F}=surface(x,z,(X-x)/L,(Z-z)/L,kit);
      F(L/2,y+1.56,-.055,L,3.34,.12,cream);
      for(let r=0;r<4;r++)F(L/2,y+.23*r,.02,L,.026,.04,trim);
      sash(F,L/2,y+1.92,L-.29,1.64);
      F(L/2,y+3.16,.02,L+.07,.2,.24,trim);
      tri(p(a,y+3.26,d),p(c,y+3.26,f),p(C,y+3.77,0),slate);
    }
    for(let n=0;n<26;n++){
      const u=.24+n*(W-.48)/25,d=1.06+.23*Math.sin(n*4);
      const [x,,z]=p(u,0,d),g=ground(x,z);
      B(u,g-.04,d,.27,.12,.78,'#705238');
      for(let m=0;m<9;m++){
        const a=m*2.4+n,s=.28*Math.sin(a),r=.31*Math.cos(a);
        tri(p(u-.07,g,d),p(u+s,g+.19+.11*Math.cos(m),d+r),p(u+.08,g,d),['#536728','#648839','#394e27'][m%3]);
      }
    }
  }
  replaceDefault(cell,h,{id:'parker-819915311',height:4.95,draw,blockedAt});
}
