// Huayna Picchu and Huchuy Picchu trail control, OSM node 5942890354.
// Open entrance on the right and separate return lane on the left.
// The position of the right sill is mapped. Dimensions estimated.
import {handmade} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';
import {draw} from '../machuPicchuAshlar.js';

const id='n5942890354',name='Control Waynapicchu',angle=.7;
const C=Math.cos(angle),S=Math.sin(angle);
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const lanes=[1.55,-1.55];
const roof=x=>3.47-.425*Math.abs(x);
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc),X=ox-90.158,Z=oz-453.2574;
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  const within=(x,z)=>Math.abs(x)<=2.36&&z>=-2.2&&z<=.05;
  const covered=(u,v)=>Math.abs(u-X)<5&&Math.abs(v-Z)<5&&within(...local(u,v));
  for(const g of data.cells.values())for(const b of g.houses)
    if(b.campusArt?.id===id||covered(b.x,b.z))return;
  const keep=([u,v,k])=>k==='mapped'||!covered(u,v);
  for(const g of data.cells.values()){
    if(g.trees?.some(p=>!keep(p)))g.trees=g.trees.filter(keep);
    (g.artTreeChecks??=[]).push(keep);
  }
  if(data.mask){
    const prior=data.mask.paving;
    data.mask.paving=(u,v,...args)=>covered(u,v)||prior?.(u,v,...args);
  }
  const portals=lanes.flatMap(x=>[[x,0,1.26,0],[x,-2.15,1.26,Math.PI]]);
  const doors=portals.map(([x,z,width,yaw],k)=>{
    const [u,v]=world(x,z);
    return {id:id+'-'+k,x:u,z:v,width,length:width,normal:yaw-angle,primary:!k,thresholdDepth:.18};
  });
  const labels=['Entrada','Sendero a las montañas','Salida','Retorno'];
  const obstacles=[],footprints=[],blocks=[],panels=[];
  function contact(x,z,w,d,h){
    obstacles.push([x,-.16,z,w,h+.16,d]);
    footprints.push({kind:'partition',points:rect(x,z,w,d)});
  }
  const plank='#8a4a2b',rail='#563729',trim='#442e21',green='#40574a';
  function panel(x,z,w,d,b,t,tint){panels.push([x,z,w,d,b,t,tint])}
  contact(0,-1.07,1.84,2.16,3.02);
  panel(0,-1.07,1.84,2.16,-.2,.18,'#968672');
  for(let j=0;j<14;j++){
    const x=-.91+(j+.5)*.13;
    panel(x,-1.07,.128,2.13,.18,roof(Math.abs(x)+.065)-.14, [plank,'#7a4124','#924f2e','#814325'][j%4]);
  }
  for(const s of [-1,1]){
    contact(s*2.27,-1.07,.18,2.16,2.42);
    for(const z of [-2.06,-.06]){
      for(const x of [.87,2.27])panel(s*x,z,.16,.16,-.05,roof(x)-.1,rail);
      panel(s*1.55,z,1.3,.15,2.18,2.35,trim);
      for(let j=0;j<10;j++){
        const x=.94+(j+.5)*.126;
        panel(s*x,z,.124,.105,2.33,roof(x+.063)-.1,j%2?plank:'#824027');
      }
    }
    // Slatted leaves parked against the two outer rails.
    for(let j=0;j<12;j++)panel(s*2.26,-.21-j*.151,.09,.076,.07,2.28,rail);
    for(const h of [.14,1.07,2.08])panel(s*2.2,-1.07,.085,2.06,h,h+.1,trim);
    for(let j=0;j<4;j++){
      const x=s*(2.5+j*.25);
      panel(x,-.52,.109,.095,-.2,2.28+.06*Math.sin(j),rail);
    }
    contact(s*2.87,-.52,1.01,.11,2.27);
    for(const h of [.34,1.99])panel(s*2.87,-.57,1.12,.076,h,h+.08,trim);
    panel(s*.921,-1.07,.045,2.19,.19,2.76,rail);
    panel(s*1.55,-1.07,1.42,2.25,-.68,.006,'#ac9e83');
    panel(s*1.55,-1.07,1.44,2.24,2.31,2.37,rail);
  }
  // Exposed boulders beside the two ends of the fence.
  for(const [x,z,w,d,h] of [[-3.35,.22,1.22,1.67,1.13],[-2.91,1.29,1.04,.92,.61],[3.2,.64,1.16,.83,.54],[3.72,-.3,.91,1.15,.76]]){
    const rim=[],levels=[];
    for(let k=0;k<8;k++){
      rim.push([x+w*.5*Math.cos(k*Math.PI/4),z+d*.5*Math.sin(k*Math.PI/4)]);
      levels.push(h*(.82+.17*Math.sin(k*2.4+x)));
    }
    blocks.push({x,z,rim,levels,shade:1.1});
    contact(x,z,w*.9,d*.9,h);
  }
  const plans=[{id:'G',building:id,revision:1,y:0,floorLabel:'G',estimated:true,trainingEligible:false,
    rooms:lanes.map((x,k)=>({id:id+'-lane-'+k,name:k?'Salida':'Entrada',kind:'hall',x:x-.63,z:-2.18,w:1.26,d:2.22})),
    doors:portals,footprints,windows:[],glazingLines:[],links:[],furniture:[],
    features:[{id:id+'-board',kind:'landmark',name:'Mapa de los senderos',x:0,z:.04},
      ...portals.map(([x,z],k)=>({id:doors[k].id,name:labels[k],kind:'exit',publicEntry:true,outdoors:true,to:[],x,z}))]}];
  let floor;
  const art={...handmade,id,door:doors[0],entryId:doors[0].id,approach:2,plans,
    wall(){},splitContact:()=>true,
    roof(h){
      h.faces.length=0;
      const y=floor??h.base;
      return {clipped:true,height:(u,v)=>y+roof(local(u,v)[0]),contactBounds:{underside:y+2.17,top:y+3.53}};
    },
    blockedAt(u,v){
      const [x,z]=local(u,v);
      return obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2);
    },
    walkAt(u,v){if(floor!=null&&covered(u,v))return floor},
    mapAt(u,v,y){
      const [x,z]=local(u,v);
      if(floor==null||!within(x,z)||y<-.6||y>2.35)return;
      return {id:'G',name,room:x<0?'Salida':'Entrada',x,z,obstacles,plans,planAngle:angle,outline:true};
    },
    interior(h,{ground,solid,store,offset}){
      floor=ground(X,Z)+.032;
      doors.forEach(d=>h.doors.push({...d,y:floor}));
      if(!store||!offset)return;
      const add=(x,y,z,w,t,d)=>{
        const [u,v]=world(x,z),bottom=offset.y+floor+y;
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-angle,bottom,bottom+t,'smooth',{noGrip:true}));
      };
      obstacles.forEach(p=>add(...p));
      for(const x of lanes)add(x,2.18,-1.08,1.26,.19,2.16);
    },
    drawElevation(h,{i,parent,T}){
      if(i!==0)return true;
      draw(id,angle,0,0,T,parent,X,Z,floor??h.base,blocks,null,(lib,face)=>{
        for(const [x,z,w,d,b,t,hex] of panels){
          const ring=rect(x,z,w,d),tone=new lib.Color(hex);
          const low=ring.map(([a,c])=>[a,b,c]),high=ring.map(([a,c])=>[a,t,c]);
          for(let j=0;j<4;j++){
            const k=(j+1)%4;
            face(low[j],high[j],high[k],low[k],tone);
          }
          face(high[3],high[2],high[1],high[0],tone);
          if(b>1.9)face(...low,tone);
        }
        for(const s of [-1,1]){
          const p=(x,z,h)=>[x*s,roof(x)+h,z];
          const sheet=(a,b,h,tone)=>face(p(a,-2.46,h),p(a,.35,h),p(b,.35,h),p(b,-2.46,h),new lib.Color(tone));
          sheet(0,2.54,0,green);sheet(0,2.54,-.11,trim);
          for(let j=0;j<24;j++)sheet(j*.106,j*.106+.023,.022,'#526c59');
          for(const z of [-2.46,.35])face(p(0,z,0),p(2.54,z,0),p(2.54,z,-.11),p(0,z,-.11),new lib.Color(rail));
          face(p(2.54,-2.46,0),p(2.54,.35,0),p(2.54,.35,-.11),p(2.54,-2.46,-.11),new lib.Color(rail));
        }
      });
      signage(T,parent.children[parent.children.length-1]);
      return true;
    }};
  const cellKey=Math.floor(X/128)+','+Math.floor(Z/128);
  const cell=data.cells.get(cellKey)??{houses:[],roads:[],rails:[],trees:[],sites:[]};
  if(!data.cells.has(cellKey))data.cells.set(cellKey,cell);
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rect(0,-1.07,4.72,2.2).map(p=>world(...p))],size:10.38,
    height:3.53,anchor:doors[0],radius:4.6,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    tile:green,colour:plank,campusArt:art,doors:[]});
}

// Original schematic for the two paths at the junction, not a survey map.
function signage(T,host){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=1024;
  const c=canvas.getContext('2d');
  function text(label,x,y,px,color){
    c.font='bold '+px+'px sans-serif';c.fillStyle=color;c.textAlign='center';
    c.fillText(label,x,y);
  }
  const ink='#17272a',paper='#f5e7c4',blue='#8ed9cb';
  c.fillStyle='#c08549';c.fillRect(0,0,768,1024);
  c.fillStyle='#263d45';c.fillRect(14,12,740,998);
  text('CONTROL',384,78,40,paper);
  text('WAYNAPICCHU',384,144,53,paper);
  c.lineCap='round';c.lineJoin='round';
  function line(points,tint,width){
    c.strokeStyle=tint;c.lineWidth=width;c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.stroke();
  }
  for(let i=0;i<12;i++)line([[35,790-19*i],[118,686-18*i],[198,708-21*i],[306,571-18*i],
    [404,682-22*i],[537,426-21*i],[614,551-24*i],[731,486-20*i]],'#37545a',3);
  line([[383,844],[398,772],[329,700],[343,649],[458,603],[427,514],[540,438],[489,399],[545,351],[493,293]],blue,14);
  line([[329,700],[234,635],[145,613],[192,549],[135,465]],'#d6ad69',14);
  for(const [x,y] of [[383,844],[329,700],[493,293],[135,465]]){
    c.fillStyle=paper;c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.fill();
  }
  text('3-A   Waynapicchu',485,248,39,paper);
  text('3-D   Huchuypicchu',236,411,37,paper);
  text('Roca Sagrada',384,911,40,paper);
  text('CIRCUITO 3',384,976,29,blue);
  function plate(surface,x,y,z,w,h){
    const map=new T.CanvasTexture(surface);
    map.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshStandardMaterial({map,roughness:.94});
    const geo=new T.PlaneGeometry(w,h),sign=new T.Mesh(geo,material);
    sign.position.set(x,y,z);host.add(sign);
    host.addEventListener('removed',function release(){
      host.removeEventListener('removed',release);
      map.dispose();geo.dispose();material.dispose();
    });
  }
  plate(canvas,0,1.14,.025,1.27,1.69);
  const plaque=(label,x,y,z,w,h)=>{
    const surface=document.createElement('canvas');
    surface.width=512;surface.height=Math.round(512*h/w);
    const ctx=surface.getContext('2d');
    ctx.fillStyle='#be854f';ctx.fillRect(0,0,512,surface.height);
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+Math.floor(surface.height*.62)+'px sans-serif';
    ctx.fillText(label,256,surface.height/2,484);
    plate(surface,x,y,z,w,h);
  };
  plaque('CONTROL WAYNAPICCHU',0,2.42,.029,1.38,.35);
  plaque('SALIDA  /  EXIT',-1.55,2.26,.035,1.19,.148);
  plaque('ENTRADA  /  ENTRY',1.55,2.26,.035,1.19,.148);
}
