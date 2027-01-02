// Parker St. OSM way 819915005, Esri aerial and Google Street View Aug 2022.
// Association with 2214 inferred from the tree and east driveway. Side and
// rear openings, roof pitch and recess depth are estimates. West neighbor
// 819915579 is blurred in the panorama and retains its stock shell.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,iKey,i,j){
  if(globalThis.credentialless && new URLSearchParams(globalThis.location.search).get('time')==='1798833600')return;
  if(i!==2627||j!==6327)return;
  const pins=[[2540.24,2927.42],[2557.56,2924.02],[2562.87,2950.94],[2545.56,2954.37]]
    .map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4)continue;
    const r=pins.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.85));
    if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
     [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
     'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
    const [a,b]=r[(k+1)%4],L=Math.hypot(a-x,b-z);
    return {x,z,L,dx:(a-x)/L,dz:(b-z)/L};
  });
  const w=sides[0].L,d=sides[1].L,entry=w*.71;
  function blockedAt(x,z){
    return sides.some(({x:a,z:b,L,dx,dz},k)=>{
      const u=(x-a)*dx+(z-b)*dz,v=(x-a)*dz-(z-b)*dx;
      if(!k&&Math.abs(u-entry)<.67)
        return v<0&&v>-.68&&(v<-.53||Math.abs(u-entry)>.57);
      return u>=-.08&&u<=L+.08&&v>=-.17&&v<=.04;
    });
  }
  function draw(b,kit){
    const {glassSheet,tri,quad,ground}=kit;
    const y=b.base,t=b.eave,green='#687766',ivory='#eeeada',dark='#435749';
    const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
    const {band,p}=face(sides[0]);
    for(const v of [y+.28,y+3.24,t-.08])
      band(w/2,v,-d/2,w-.15,.16,d-.15,'#b9a58d');
    sides.forEach((side,k)=>{
      const {band:B,p:P}=face(side),L=side.L;
      function siding(a,c,lo,hi){
        if(c<=a||hi<=lo)return;
        B((a+c)/2,(lo+hi)/2,-.09,c-a,hi-lo,.18,green);
        if(!k)for(let v=y+Math.ceil((lo-y)/.14)*.14;v<hi;v+=.14)
          B((a+c)/2,v,.004,c-a,.014,.012,'#536452');
      }
      const bays=k%2?[[.2,1.06],[.52,1.15],[.82,1.06]]:[[.28,2.66],[.71,2.01]];
      for(let row=0;row<2;row++){
        const lo=row?y+3.24:y-.85,hi=row?t:y+3.24;
        let cursor=0;
        for(const [ratio,size] of bays){
          const door=!k&&!row&&ratio===.71;
          const u=L*ratio,width=door?1.34:size,a=u-width/2,c=u+width/2;
          const sill=y+(door?.36:1.18+row*2.93),head=y+2.73+row*2.93;
          siding(cursor,a,lo,hi);siding(a,c,lo,sill);siding(a,c,head,hi);
          cursor=c;
          for(const edge of [a,c]){
            B(edge,(head+sill)/2,.01,.105,head-sill,.13,ivory);
            if(door)B(edge,(head+sill)/2,-.34,.12,head-sill,.64,green);
          }
          for(const v of [sill,head])B(u,v,.025,width+.17,.115,.16,ivory);
          if(door){
            B(u,head,-.32,width,.1,.64,ivory);
            B(u,(head+sill)/2,-.61,width,head-sill,.09,dark);
            B(u-.43,sill+1,-.54,.06,.15,.07,'#ad945b');
            for(let n=0;n<3;n++){
              const depth=.68-n*.32,at=p(u,0,depth),g=ground(at[0],at[2]);
              const top=g+(sill-g)*(n+1)/3;
              B(u,(top+g-.16)/2,depth,1.55,top-g+.16,.33,dark);
            }
          }else{
            glassSheet(P(a,sill,-.065),P(c,sill,-.065),head-sill);
            for(const off of (k?[0]:[-.25,.25]))
              B(u+width*off,(head+sill)/2,-.025,.044,head-sill,.075,ivory);
          }
        }
        siding(cursor,L,lo,hi);
      }
      B(L/2,y+3.24,.035,L,.24,.12,ivory);
      B(L/2,t,.02,L+.38,.18,.46,ivory);
      B(.05,(y+t)/2,.02,.12,t-y,.12,ivory);
    });
    const roof='#a57558',a=p(-.24,t,.24),c=p(w+.24,t,.24),
      e=p(w+.24,t,-d-.24),f=p(-.24,t,-d-.24),
      m=p(w/2,t+1.58,-w/2),n=p(w/2,t+1.58,-d+w/2);
    tri(a,c,m,roof);quad(c,e,n,m,'#b68665');tri(e,f,n,roof);quad(f,a,m,n,'#91654e');
  }
  replaceDefault(cell,h,{id:'parker-819915005',height:6.28,draw,blockedAt});
}
