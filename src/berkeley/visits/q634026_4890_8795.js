// Gran Caverna, 27Q-4M-2. OSM node 3675805305 in way 363418345.
// Mujica ed. (1994), Waynapicchu inventory, figs. 30–31. Niche clear
// dimensions in metres. Bearing, setbacks and rock profiles estimated.
import {handmade} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';
import {draw} from '../machuPicchuAshlar.js';

const id='q634026',name='Templo de la Luna',angle=2.34;
const C=Math.cos(angle),S=Math.sin(angle);
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];

export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8795)return;
  const [ox,oz]=frame.position(...machuPicchu.loc),X=ox-136.57,Z=oz-1577.96;
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  const within=(x,z)=>x>=-4&&x<=4&&z<=1.25&&(z>=-2.45||(x>=-.43&&x<=2.69&&z>=-4.55));
  const covered=(u,v)=>Math.abs(u-X)<11&&Math.abs(v-Z)<11&&within(...local(u,v));
  for(const g of data.cells.values())for(const b of g.houses)
    if(b.campusArt?.id===id||covered(b.x,b.z))return;
  // Leave a clear earthen approach between the two low walls. Only
  // exclude generated growth on the bench and its short entrance lane.
  function apron(u,v){
    if(Math.abs(u-X)>10||Math.abs(v-Z)>10)return false;
    const [x,z]=local(u,v);
    return z>=1.2&&z<=7.4&&x>=-2.27&&x<=3.62;
  }
  const keep=([u,v,k])=>{
    if(k==='mapped'||Math.abs(u-X)>12||Math.abs(v-Z)>12)return true;
    const [x,z]=local(u,v);
    return (Math.abs(x)>5.7||z< -6.2||z>3.32)&&!apron(u,v);
  };
  for(const g of data.cells.values()){
    if(g.trees?.some(p=>!keep(p)))g.trees=g.trees.filter(keep);
    (g.artTreeChecks??=[]).push(keep);
  }
  if(data.mask){
    const prior=data.mask.paving;
    data.mask.paving=(u,v,...args)=>covered(u,v)||apron(u,v)||prior?.(u,v,...args);
  }
  const portals=[[0,1.25,8,0]];
  const [u,v]=world(0,1.25);
  const door={id:id+'-mouth',x:u,z:v,width:8,length:8,normal:-angle,primary:true,thresholdDepth:.3};
  const obstacles=[],footprints=[],blocks=[],features=[];
  function contact(x,z,w,d,h){
    obstacles.push([x,-.12,z,w,h+.12,d]);
    footprints.push({kind:'partition',points:rect(x,z,w,d)});
  }
  function stone(l,r,z,d,bottom,top,left=l,right=r,alongSide=false,shade=1){
    if(r-l<.02||top-bottom<.015)return;
    blocks.push({l:l+.003,r:r-.003,z,d,bottom,top:top-.004,left:left+.003,right:right-.003,alongSide,shade});
  }
  // Each course is split at the two sloping jambs. The second reveal
  // begins 14 cm inside. The small recesses cut into the rear blocks.
  function niche(n,x,z,facing=0){
    const side=facing!==0;
    const first=n===1,small=n===1||n===2||n===5;
    const y=first ? .16:.36;
    const cut=(a,b,depth,d,lo,hi,c=a,e=b,shade=1)=>
      stone(x+a,x+b,z+(facing||-1)*(depth+d/2),d,lo,hi,x+c,x+e,side,shade);
    const width=t=>.34-.05*t;
    const span=first?1.62:n===2 ? .58:.78;
    const point=(a,depth=0)=>side?[z+depth*facing,a]:[a,z-depth];
    const [fx,fz]=point(x);
    // Keep the smaller cuts with their host at the indoor map scale.
    const label=first?' · dos nichos laterales y uno interior':small?' · nicho interior':'';
    features.push({id:id+'-n'+n,kind:'landmark',name:'Hornacina '+n+label,x:fx,z:fz});
    // Shadowed core behind the fitted jambs closes the bevel seams.
    // It remains behind the deepest of the small recesses.
    cut(-span,span,.975,.105,-.10,2.73,undefined,undefined,.42);
    cut(-span,span,0,.89,-.1,y);
    for(const [depth,d,extra] of [[0,.14,.09],[.14,.56,0]]){
      const edge=t=>width(t)+extra;
      for(const s of [-1,1]){
        const band=(a,b,t,h)=>{
          const l=s<0?-b:a,r=s<0?-a:b;
          cut(l,r,depth,d,y+1.3*t,y+1.3*h,s<0?-b:edge(h),s<0?-edge(h):b,depth ? .77:1);
        };
        const limit=first ? .71:span;
        for(const [t,h] of [[0,.31],[.31,.61],[.61,1]])band(edge(t),limit,t,h);
        if(first){
          const shift=s*1.04;
          cut(shift-.33,shift+.33,depth,d,y,y+.67);
          cut(shift-.33,shift-.19,depth,d,y+.67,y+1.18,shift-.33,shift-.16);
          cut(shift+.19,shift+.33,depth,d,y+.67,y+1.18,shift+.16,shift+.33);
          cut(shift-.33,shift+.33,depth,d,y+1.18,y+1.3);
          if(!depth)cut(shift-.33,shift+.33,.70,.15,y+.67,y+1.18,undefined,undefined,.55);
          if(s<0)cut(-span,-1.37,depth,d,y,y+1.3);
          else cut(1.37,span,depth,d,y,y+1.3);
        }
      }
    }
    if(small){
      cut(-.36,.36,.70,.2,y,y+.54,undefined,undefined,.62);
      cut(-.36,-.125,.70,.2,y+.54,y+.88,-.36,-.105,.58);
      cut(.125,.36,.70,.2,y+.54,y+.88,.105,.36,.58);
      cut(-.36,.36,.70,.2,y+.88,y+1.3,undefined,undefined,.61);
      cut(-.17,.17,.9,.09,y+.54,y+.88,undefined,undefined,.27);
    }else cut(-.36,.36,.70,.2,y,y+1.3,undefined,undefined,.51);
    cut(-span,span,.14,.7,y+1.3,y+1.39);
    cut(-span,span,0,.85,y+1.39,y+1.66);
    for(const s of [-1,0,1])cut((s-.5)*span*2/3,(s+.5)*span*2/3,0,.84,y+1.66,2.85);
    const [a,b]=point(x,.49);
    contact(a,b,side ? .98:span*2,side?span*2:.98,2.85);
  }
  // The bay wraps around three sides. The left reveal faces the
  // right one across the paving (Stuart Floyd, MAVCOR 17002, 3881).
  niche(1,-2.05,-2.45);
  niche(2,-3.97,-.43,-1);
  niche(3,.35,-4.55);niche(4,1.91,-4.55);
  niche(5,-3.77,2.69,1);
  for(let j=0;j<5;j++)stone(-2.99,-2.21,3.105,.83,j*.44,(j+1)*.44,undefined,undefined,true);
  contact(3.105,-2.60,.83,.78,2.2);
  // The paved bay is one low step above the earth.
  stone(-2.99,-2.21,3.565,.12,-.09,2.17,undefined,undefined,true,.51);
  for(let k=0;k<6;k++){
    const a=-.43+k*.52;
    stone(a,a+.52,-1.67,.49,-.07,.19);
  }
  const raised=(x,z)=>x>=-.43&&x<=2.69&&z>=-4.55&&z<=-1.43;
  function mass(x,z,w,d,h,seed){
    const rim=[],levels=[];
    for(let j=0;j<11;j++){
      const a=j*2*Math.PI/11,r=.48+.06*Math.cos(j*4.7+seed);
      rim.push([x+w*r*Math.cos(a),z+d*r*Math.sin(a)]);
      levels.push(h*(.86+.13*Math.cos(j*1.6+seed)));
    }
    blocks.push({x,z,rim,levels,shade:.87});
    contact(x,z,w*.88,d*.88,h);
  }
  mass(-4.83,-1.08,2.78,6.85,4.75,1);
  mass(5.15,-2.77,2.58,6.55,5.39,3);
  mass(-.4,-6.85,9.6,2.32,5.48,4);
  // One low cut faces into the forecourt. The taller rock continues
  // the right edge of the bay. Its hollow rises toward the back.
  const seats=[[-.67,-1.18,.86,1.59,.64],[3.00,-.74,1.34,2.94,1.58]];
  seats.forEach(([x,z,w,d,h],i)=>{
    features.push({id:id+'-seat'+(i+1),kind:'landmark',name:'Roca tallada '+(i+1),x,z});
    contact(x,z,w*.92,d*.91,h);
  });
  function workedRock(T,face){
    for(const [index,[x,z,w,d,h]] of seats.entries()){
      const low=index===0;
      const colors=['#b4a693','#bfb4a2','#918675','#817968'].map(c=>new T.Color(c));
      const ring=(scale,y)=>Array.from({length:24},(_,i)=>{
        const t=i*Math.PI/12;
        const edge=v=>Math.sign(v)*Math.pow(Math.abs(v),.51);
        const u=edge(Math.cos(t)),v=edge(Math.sin(t));
        const r=scale*(1+.044*Math.sin(5*t+index)+.032*Math.cos(7*t));
        return [x+.5*w*r*u,y(u,v),z+.5*d*r*v];
      });
      const crest=(u,v)=>h*(low ? .68-.29*u-.08*v:.84-.14*v+.055*u);
      const rows=[ring(.95,()=>-.09),ring(1.07,()=>.21*h),
        ring(.92,(u,v)=>crest(u,v)-.075),ring(.79,crest),
        ring(.56,(u,v)=>h*(low ? .53-.14*u:.75-.125*v)),
        ring(.44,(u,v)=>h*(low ? .43:.67-.09*v)),
        ring(.23,(u,v)=>h*(low ? .42:.65-.042*v))];
      const center=[x,h*(low ? .42:.64),z];
      for(let j=0;j<24;j++){
        const k=(j+1)%24;
        for(let i=1;i<rows.length;i++){
          const a=rows[i-1],b=rows[i];
          const tone=colors[[3,2,0,1,2,0][i-1]].clone().multiplyScalar(.94+.065*Math.sin(j*5.7));
          face(a[j],b[j],b[k],a[k],tone);
        }
        const cap=rows[rows.length-1];
        face(center,cap[k],cap[j],center,colors[0]);
      }
    }
  }
  // The broken pier on the left and low cheeks of the forecourt
  // follow the exterior photographs. Course counts are estimates.
  function remnant(x,z,w,d,count,step){
    for(let j=0;j<count;j++){
      const width=w-step*Math.floor(j/3);
      const n=Math.ceil(width/.48)+(j%2);
      const edge=x-w/2;
      for(let i=0;i<n;i++){
        const tick=Math.sin(2.4*i+j*7);
        stone(edge+width*i/n,edge+width*(i+1)/n,z+.025*tick,d+.045*tick,
          -.11+j*.276,-.11+(j+1)*.276,undefined,undefined,false,.86+.08*tick);
      }
    }
    contact(x,z,w,d,count*.276-.11);
  }
  remnant(-3.94,1.94,2.02,1.06,14,.225);
  remnant(-4.27,2.86,4.1,.87,3,.055);
  remnant(5.19,2.51,2.98,1.23,4,.03);
  // Faceted underside of the overhanging boulder. A natural fissure
  // descends toward the forward edge above the first niche.
  function canopy(T,face){
    const rows=[];
    for(let j=0;j<=9;j++){
      const row=[];
      for(let i=0;i<=15;i++){
        const x=-5.86+i*.8+.11*Math.sin(3*j+i);
        const z=-6.3+j*.95+.25*Math.sin(x*.73+j*.18)-.042*x*x+.46*Math.sin(x*.88)*j/9;
        const seam=Math.abs(x+1.04);
        const y=2.26+.17*seam+.12*Math.cos(j*1.3+i*.43)+.47*Math.max(0,z+2)
          -.18*Math.max(0,1-seam)*Math.min(1,Math.max(0,z+1.55));
        row.push([[x,y,z],[x*.98,6.85-.058*x*x+.46*Math.sin(i*.91+j*.32)-.23*Math.max(0,z),z-.6+.39*Math.sin(i*2.86+j)]]);
      }
      rows.push(row);
    }
    for(let j=0;j<9;j++)for(let i=0;i<15;i++){
      const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i+1],d=rows[j+1][i];
      const tone=new T.Color(i===6?'#796654':'#948779').multiplyScalar(.55+.037*j+.065*Math.sin(i*2+j));
      face(a[0],b[0],c[0],d[0],tone);
      face(d[1],c[1],b[1],a[1],new T.Color('#686843'));
      const rim=(r,s)=>face(r[0],s[0],s[1],r[1],new T.Color('#827661').multiplyScalar(.84+.18*Math.cos(i+j)));
      if(!j)rim(b,a);
      if(j===8){
        rim(d,c);
        // Fine tufts and trailing stems rooted along the lip.
        for(let k=0;k<15;k++){
          const t=k/15,phase=(15*i+k)*2.39;
          const p=d[1].map((v,a)=>v+(c[1][a]-v)*t);
          const x=p[0],y=p[1],z=p[2]+.035;
          const sw=.1*Math.cos(phase),h=.35+.26*Math.sin(phase*3);
          const leaf=new T.Color(k%3?'#707436':'#a9a052');
          const a=[x-.046,y-.09,z],b=[x+.046,y-.09,z];
          face(a,b,[x+sw,y+h,z+.19],a,leaf);
          const e=[x-.038,y+.035,z];
          face(e,[x+.034,y+.035,z],[x-sw,y-h*1.52,z+.32],e,leaf);
        }
      }
      if(!i)rim(a,d);
      if(i===14)rim(c,b);
    }
  }
  const plans=[{id:'G',building:id,revision:2,y:0,floorLabel:'G',estimated:true,trainingEligible:false,
    rooms:[{id:id+'-cave',name:'Gran Caverna',kind:'hall',x:-4,z:-2.45,w:8,d:3.7},
      {id:id+'-platform',name:'Plataforma',kind:'hall',x:-.43,z:-4.55,w:3.12,d:3.12}],
    doors:portals,footprints,windows:[],glazingLines:[],links:[],furniture:[],
    features:[...features,{id:door.id,name:'Entrada',kind:'exit',publicEntry:true,outdoors:true,to:[],x:0,z:1.25}]}];
  let floor;
  const art={...handmade,id,door,entryId:door.id,approach:3,plans,
    wall(){},splitContact:()=>true,
    roof(h){
      h.faces.length=0;
      const y=floor??h.base;
      return {clipped:true,height:()=>y+6.85,contactBounds:{underside:y+2.16,top:y+7.31}};
    },
    blockedAt(u,v){
      const [x,z]=local(u,v);
      return obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2);
    },
    walkAt(u,v){if(floor!=null&&covered(u,v))return floor+(raised(...local(u,v)) ? .19:0)},
    mapAt(u,v,y){
      const [x,z]=local(u,v);
      if(floor==null||!within(x,z)||y<-.6||y>4.6)return;
      return {id:'G',name,room:raised(x,z)?'Plataforma':'Gran Caverna',x,z,obstacles,plans,planAngle:angle,outline:true};
    },
    interior(h,{ground,solid,store,offset}){
      floor=ground(X,Z)+.032;
      h.doors.push({...door,y:floor});
      if(!store||!offset)return;
      const add=(x,y,z,w,t,d)=>{
        const [u,v]=world(x,z),bottom=offset.y+floor+y;
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-angle,bottom,bottom+t,'smooth',{noGrip:true}));
      };
      obstacles.forEach(p=>add(...p));
      for(let j=0;j<7;j++){
        const y=2.25+Math.max(0,j-3)*.32;
        add(0,y,j-5,10.6,6.65-y,1);
      }
    },
    drawElevation(h,{i,parent,T}){
      if(i!==0)return true;
      draw(id,angle,0,0,T,parent,X,Z,floor??h.base,blocks,null,(T,face)=>{
        face([-4,0,-4.55],[-4,0,1.25],[4,0,1.25],[4,0,-4.55],new T.Color('#ad9a7f'));
        const soil=new T.Color('#a49783');
        face([-.43,.19,-4.55],[-.43,.19,-1.88],[2.69,.19,-1.88],[2.69,.19,-4.55],soil);
        workedRock(T,face);
        canopy(T,face);
      });
      return true;
    }};
  const cellKey=Math.floor(X/128)+','+Math.floor(Z/128);
  const cell=data.cells.get(cellKey)??{houses:[],roads:[],rails:[],trees:[],sites:[]};
  if(!data.cells.has(cellKey)){
    cell.artTreeChecks=[keep];
    data.cells.set(cellKey,cell);
  }
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rect(0,-1.65,8,5.8).map(p=>world(...p))],size:46.4,
    height:7.31,anchor:door,radius:9.7,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    tile:'#686843',colour:'#928577',campusArt:art,doors:[]});
}
