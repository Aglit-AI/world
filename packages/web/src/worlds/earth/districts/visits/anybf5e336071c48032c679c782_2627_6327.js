// OSM 396512534 and 43046110. Shattuck Street View March/April 2025.
// Aerial court proportions, rear bays and heights inferred. No tenant guesses.
import {installed,replaceDefault} from '../outline.js';

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  for(const [id,lat,lon,arts] of [[396512534,37.86431,-122.26686,false],[43046110,37.86469,-122.26686,true]]){
    const [cx,cz]=frame.position(lat,lon), hits=[];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(!h.rim?.[0]||Math.hypot(h.x-cx,h.z-cz)>15)continue;
      const yaw=arts?.161:.159,c=Math.cos(yaw),s=Math.sin(yaw);
      const local=([x,z])=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c];
      const ring=h.rim[0].map(local),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
      const x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0;
      if(w<39||w>68||d<35||d>52||Math.abs(x0+w/2)>6||Math.abs(z0+d/2)>5)continue;
      hits.push({cell,h,local,x0,z0,w,d,yaw,c,s});
    }
    if(hits.length!==1)continue;
    const {cell,h,local,x0,z0,w,d,yaw,c,s}=hits[0];
    if(installed(h)||h.entryId||h.hidden||h.tiered||h.lift||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue;
    const floors=arts?5:6,H=4.5+3.16*(floors-1),left=w*.39,right=w*.74,bar=d*.32;
    const street=arts?0:d,door=d*(arts?.35:.45);
    function blockedAt(x,z){
      const [u,v]=local([x,z]),a=u-x0,b=v-z0;
      if(a<0||a>w||b<0||b>d)return false;
      if(a<1.45&&Math.abs(b-door)<1.12)return false;
      return a<=left||a>=right||Math.abs(b-street)<=bar;
    }
    function draw(b,{box,glassSheet}){
      const wall=arts?0x82a8aa:0xeeeae1,trim=arts?0x426974:0xcbb89f,
        metal=0xd5dbda,dark=0x283d46;
      function put(x,y,z,width,height,depth,color){
        const u=x+x0,v=z+z0;
        box(cx+c*u+s*v,b.base+y,cz-s*u+c*v,width,height,depth,yaw,color);
      }
      // Three wings leave the inner garden open to the sky.
      for(const [lo,hi,near,far] of [[0,left,0,d],[right,w,0,d],[left,right,arts?0:d-bar,arts?bar:d]]){
        const width=hi-lo,depth=far-near,x=(hi+lo)/2,z=(near+far)/2;
        for(let level=0;level<floors;level++){
          const floor=level?4.3+3.16*(level-1):0;
          put(x,floor-.1,z,width-.1,.2,depth-.1,0xaba79f);
        }
        put(x,H-.12,z,width,.24,depth,0xc6c7bf);
        for(const edge of [near,far])put(x,H+.23,edge,width,.46,.18,metal);
        for(const edge of [lo,hi])put(edge,H+.23,z,.18,.46,depth,metal);
        for(let k=0;k<3;k++)put(x+2.5*(k-1),H+.38,z,1.8,.76,2.5,0x999f9f);
      }
      function face(vertical,edge,start,len,sign,main=false){
        const bays=main?10:Math.max(1,Math.round(len/4.1)),pitch=len/bays;
        function panel(t,y,out,width,height,depth,color){
          const n=edge+sign*out;
          if(vertical)put(n,y,t,depth,height,width,color);
          else put(t,y,n,width,height,depth,color);
        }
        function opening(t,low,high,sill,head,span,out,color){
          const jamb=(pitch-span)/2;
          const depth=.28+out,mid=out-depth/2;
          panel(t,(low+sill)/2,mid,pitch,sill-low,depth,color);
          panel(t,(high+head)/2,mid,pitch,high-head,depth,color);
          for(const side of [-1,1]){
            panel(t+side*(span+jamb)/2,(head+sill)/2,mid,jamb,head-sill,depth,color);
            panel(t+side*(span-.07)/2,(head+sill)/2,out-.09,.07,head-sill,.1,metal);
          }
          for(const y of [sill,head])panel(t,y,out-.085,span,.085,.12,metal);
          const normal=edge+sign*(out-.12);
          function point(along){
            const u=x0+(vertical?normal:along),v=z0+(vertical?along:normal);
            return [cx+c*u+s*v,b.base+sill,cz-s*u+c*v];
          }
          glassSheet(point(t-span/2),point(t+span/2),head-sill);
          panel(t+span*.16,(head+sill)/2,out-.085,.065,head-sill,.08,metal);
          panel(t,head-.51,out-.085,span,.06,.08,metal);
        }
        for(let k=0;k<bays;k++){
          const t=start+(k+.5)*pitch,entry=main&&Math.abs(t-door)<.4;
          const bay=main&&(arts?[2,5,6,8]:[1,2,5,6,8]).includes(k);
          const out=bay?.68:.04;
          if(entry){
            for(const side of [-1,1]){
              panel(t+side*(pitch+2.3)/4,1.6,-.15,(pitch-2.3)/2,5.4,.3,wall);
              panel(t+side*1.16,1.6,-.75,.12,5.4,1.5,trim);
            }
            panel(t,1.6,-1.52,2.32,5.4,.12,dark);
            panel(t,3.8,-.7,2.3,1,1.4,wall);
          }else if(main&&arts&&[4,6,8,9].includes(k)){
            // March 2025 Shattuck photo: round lights in the striped plinth.
            const radius=.94,center=2.04,step=radius/12;
            for(const side of [-1,1]){
              panel(t+side*(pitch/2+radius)/2,1.6,-.14,pitch/2-radius,5.4,.28,trim);
            }
            for(let i=0;i<24;i++){
              const dx=(i+.5)*step-radius,dy=Math.sqrt(radius*radius-dx*dx);
              const low=center-dy,high=center+dy;
              panel(t+dx,(low-1.1)/2,-.14,step,low+1.1,.28,trim);
              panel(t+dx,(4.3+high)/2,-.14,step,4.3-high,.28,trim);
              for(const y of [low,high])panel(t+dx,y,.01,step,.095,.14,metal);
            }
            const point=z=>[cx+c*(x0+.14)+s*(z+z0),b.base+center-radius,cz-s*(x0+.14)+c*(z+z0)];
            glassSheet(point(t-radius),point(t+radius),2*radius);
            for(let r=0;r<5;r++)panel(t,.15+r*.19,.01,pitch,.105,.07,dark);
          }else{
            opening(t,-1.1,4.3,.52,3.58,pitch-.63,0,arts?trim:0xd3bea3);
          }
          if(main&&arts&&bay){
            for(let i=0;i<8;i++)panel(t,3.85+i*.12,.38,pitch-.32,.075,.88,metal);
          }
          if(main&&!arts){
            for(let i=1;i<floors;i++)panel(t,4.3+i*3.16-.16,out+.02,pitch,.25,.08,trim);
          }
          if(main||edge===street)panel(t,4.17,.41,pitch,.23,1.06,metal);
          for(let f=1;f<floors;f++){
            const y=4.3+3.16*(f-.5),span=pitch*(bay?.81:.68);
            opening(t,y-1.58,y+1.58,y-1.18,y+1.18,span,out,bay&&arts?trim:wall);
            if(bay)panel(t,y+1.34,out+.15,span+.42,.12,.54,metal);
          }
          if(bay)for(let r=0;r<5;r++)panel(t,H+.16+r*.19,.35,pitch-.4,.14,.9,metal);
        }
      }
      face(true,0,0,d,-1,true);face(true,w,0,d,1);
      face(false,street,0,w,arts?-1:1);
      const end=d-street,inner=arts?bar:d-bar;
      face(false,end,0,left,arts?1:-1);face(false,end,right,w-right,arts?1:-1);
      face(false,inner,left,right-left,arts?1:-1);
      for(const edge of [left,right])face(true,edge,arts?bar:0,d-bar,edge===left?1:-1);
      if(arts){
        for(let k=0;k<15;k++)put(3,H+k*.23,3,6-k*.36,.25,6-k*.36,trim);
        put(.24,H/2+3,.24,.47,H+6,.47,0x305b64);
      }
      const garden=arts?bar+(d-bar)/2:(d-bar)/2;
      put((left+right)/2,-.04,garden,right-left,.1,d-bar,0x8a9b72);
      put((left+right)/2,.035,garden,2,.06,d-bar,0xbeb6a3);
      for(const t of [door-2,door+2]){
        put(-.48,.28,t,.77,.56,1.48,0x596367);
        for(let n=-1;n<=1;n++)put(-.48,.72,t+n*.42,.65,.46+.1*(n===0),.48,0x45664a);
      }
    }
    replaceDefault(cell,h,{id:'shattuck-'+id,height:H,draw,blockedAt});
  }
}
