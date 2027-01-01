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
    function draw(b,{box}){
      const wall=arts?0x82a8aa:0xeeeae1,trim=arts?0x426974:0xcbb89f,
        metal=0xd5dbda,glass=arts?0x537889:0x53849b,dark=0x283d46;
      function put(x,y,z,width,height,depth,color){
        const u=x+x0,v=z+z0;
        box(cx+c*u+s*v,b.base+y,cz-s*u+c*v,width,height,depth,yaw,color);
      }
      // Three wings leave the inner garden open to the sky.
      for(const [lo,hi,near,far] of [[0,left,0,d],[right,w,0,d],[left,right,arts?0:d-bar,arts?bar:d]]){
        const width=hi-lo,depth=far-near,x=(hi+lo)/2,z=(near+far)/2;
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
        panel(start+len/2,(H+4.3)/2,-.14,len,H-4.3,.28,wall);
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
          }else{
            panel(t,1.6,-.18,pitch,5.4,.36,arts?trim:0xd3bea3);
            panel(t,2.05,.03,pitch-.44,3.05,.09,dark);
            panel(t,2.05,.09,pitch-.63,2.87,.06,glass);
            panel(t,2.05,.15,.09,2.9,.09,metal);
          }
          if(main||edge===street)panel(t,4.17,.41,pitch,.23,1.06,metal);
          if(bay)panel(t,(H+4.3)/2,.29,pitch-.31,H-4.3,.7,arts?trim:wall);
          for(let f=1;f<floors;f++){
            const y=4.3+3.16*(f-.5),span=pitch*(bay?.81:.68);
            panel(t,y,out,span,2.57,.14,metal);
            panel(t,y,out+.09,span-.18,2.35,.07,glass);
            panel(t+span*.19,y,out+.15,.07,2.38,.06,metal);
            panel(t,y+.61,out+.15,span-.14,.065,.06,metal);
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
