// OSM ways, Google aerial 37.87316,-122.27136 and Hearst panorama _Z5RVyCue-c89cjsLLP69w.
// 1930: east gallery and return stair. Rear cottage facade, side openings,
// heights, planting species and exact grades inferred. No public cottage sign.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
  [227609018,6.35,[[1136,357],[1159,353],[1169,414],[1146,418]]],
  [227609023,3.25,[[1228,372],[1240,370],[1242,386],[1230,388]]]
];
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  for(const [way,height,pins] of sites){
    const points=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
    const hits=[];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==4)continue;
      const r=points.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.86));
      if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
    }
    if(hits.length!==1)continue;
    const {cell,h,r}=hits[0];
    if(installed(h)||h.doors?.length||h.outlets?.length||
      [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
      'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
    const apt=way===227609018;
    const sides=r.map(([x,z],k)=>{
      const [a,c]=r[(k+1)%4],L=Math.hypot(a-x,c-z);
      return {x,z,L,dx:(a-x)/L,dz:(c-z)/L};
    });
    const W=sides[0].L,D=sides[1].L;
    const entries=(k,L)=>apt?(k===1?[.13,.38,.63,.88].map(f=>f*L):[]):k===0?[L*.32]:[];
    function blockedAt(x,z){
      return sides.some(({x:a,z:b,dx,dz,L},k)=>{
        const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
        if(apt&&k===0&&u>W-4.65&&u<W+.05&&d>0&&d<1.28)return true;
        if(apt&&k===1&&Math.abs(d-1.15)<.11&&u>=0&&u<=L&&Math.abs(u-L/4*Math.round(4*u/L))<.12)return true;
        return u>=-.09&&u<=L+.09&&Math.abs(d)<.16&&!entries(k,L).some(e=>Math.abs(e-u)<.59);
      });
    }
    function draw(b,kit){
      const {ground,tri}=kit,y=b.base,t=b.eave;
      const wall=apt?'#c7c1ad':'#a6aa9b',trim=apt?'#36594d':'#e1d9bf',dark='#354348';
      const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
      const {band:B,p}=face(sides[0]);
      const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
      sides.forEach((s,k)=>{
        const {band:A}=face(s),L=s.L;
        const panel=(a,c,lo,hi)=>{if(c>a)A((a+c)/2,(lo+hi)/2,-.09,c-a,hi-lo,.18,wall)};
        let left=0;
        for(const u of entries(k,L)){
          panel(left,u-.65,y-1,t);
          panel(u-.65,u+.65,y+2.32,t);
          for(const sign of [-1,1])A(u+sign*.63,y+1.16,-.17,.09,2.32,.4,trim);
          A(u,y+2.32,.04,1.48,.11,.25,trim);
          const g=ground(s.x+s.dx*u,s.z+s.dz*u);
          const n=Math.max(1,Math.ceil((y-g)/.16));
          for(let m=0;m<n;m++)A(u,y-.07-m*.15,.13+.26*m,1.36,.14,.27,'#aaa592');
          left=u+.65;
        }
        panel(left,L,y-1,t);
        A(L/2,t,.08,L+.18,.19,.31,trim);
        if(!apt)for(let v=y+.17;v<t-.1;v+=.20){
          const seam=(a,c)=>A((a+c)/2,v,.008,c-a,.019,.017,'#828b7e');
          if(k===0&&v<y+2.38){seam(0,L*.32-.65);seam(L*.32+.65,L)}
          else seam(0,L);
        }
        function windowBay(u,v,w){
          A(u,v,.032,w+.14,1.31,.09,dark);
          for(const side of [-1,1])A(u+side*w/4,v,.088,w/2-.045,1.19,.035,side<0?'#71858c':'#93a6a8');
          A(u,v-.67,.10,w+.24,.085,.24,trim);
          A(u,v+.43,.115,w,.034,.03,'#bcc5bd');
        }
        if(apt&&k===0){
          windowBay(L*.26,y+4.92,1.46);windowBay(L*.71,y+4.92,1.46);
        }else if(apt&&k===1){
          for(let m=0;m<4;m++){
            const u=L*(m+.25)/4;
            for(const v of [y+1.49,y+4.63])windowBay(u,v,1.56);
            A(L*(m+.52)/4,y+4.28,.04,.99,2.13,.10,'#76664f');
          }
          A(L/2,y+3.07,.69,L,.2,1.48,'#afa993');
          for(let m=0;m<=4;m++)A(L*m/4,y+2.99,1.15,.13,6.22,.13,trim);
          for(let m=0;m<3;m++)A(L/2,y+3.39+.31*m,1.29,L,.25,.09,'#dfd9bf');
          A(L/2,y+4.16,1.29,L,.085,.13,trim);
          A(L/2,t-.1,.76,L+.5,.16,1.68,trim);
        }else if(!apt&&k===0)windowBay(L*.73,y+1.56,1.52);
        else for(let m=0,N=Math.max(1,Math.floor(L/4));m<N;m++){
          for(let f=0;f<(apt?2:1);f++)windowBay((m+.5)*L/N,y+1.55+3.14*f,1.53);
        }
      });
      B(W/2,t+.05,-D/2,W+.58,.18,D+.65,apt?'#e4e3dc':'#505863');
      if(apt){
        // Photo-confirmed dark address numerals on the west end of the north wall.
        const digits=['010110010010111','111101111001111','111001111001111','111101101101111'];
        digits.forEach((glyph,k)=>[...glyph].forEach((bit,n)=>{
          if(bit==='1')B(1.64-k*.26-(n%3)*.054,y+2.61-Math.floor(n/3)*.054,.05,.055,.055,.065,dark);
        }));
        for(let m=0;m<18;m++){
          const u=W-4.62+(m+.5)*.257,H=(m+1)*3.15/18;
          B(u,y+H/2-.20,.64,.26,H+.4,1.24,'#839989');
          B(u,y+H,.64,.27,.07,1.3,'#c0bda8');
          if(m%3===0)B(u,y+H+.46,1.26,.06,.94,.06,trim);
          B(u,y+H+.95,1.26,.28,.09,.08,trim);
        }
        B(W+.65,y+3.07,.64,1.3,.2,1.28,'#ada897');
        for(let m=0;m<3;m++)B(W+.65,y+3.39+.31*m,1.26,1.32,.24,.1,'#dfd9bf');
        for(let m=0;m<10;m++){
          const u=.55+m*1.08,g=grade(u,3.7);
          B(u,g-.026,3.7,1.07,.065,7.32,'#b9b3a6');
        }
        for(let m=0;m<4;m++)B(1+m*2.65,grade(1+m*2.65,4)+.025,4,.07,.018,5,'#eee9dc');
      }else{
        for(const side of [-1,1]){
          const e=W/2+side*(W/2+.29);
          for(const d of [.32,-D-.32])tri(p(e,t+.15,d),p(W/2,t+1.18,d),p(W/2,t+.15,d),wall);
          const a=p(e,t+.15,.32),c=p(e,t+.15,-D-.32),q=p(W/2,t+1.18,.32),v=p(W/2,t+1.18,-D-.32);
          tri(a,c,q,'#49535c');tri(c,v,q,'#49535c');
        }
        for(let m=0;m<6;m++)B(W*.32,grade(W*.32,.4+m*.65),.4+m*.65,1.17,.06,.59,'#bbb09d');
        for(let m=0;m<12;m++){
          const u=W+.72,d=.45-m*.62,g=grade(u,d),h=.59+.19*Math.sin(m*2);
          B(u,g+h/2,d,.72,h,.66,'#536944');
          B(u-.05,g+h,d,.55,.17,.53,'#768657');
        }
      }
    }
    replaceDefault(cell,h,{id:'hearst-'+way,height,draw,blockedAt});
  }
}
