// Chase Center Gatehouse. Footprint © OpenStreetMap contributors, ODbL.
// https://www.openstreetmap.org/way/760209335
// Original procedural interpretation of the west elevation. Photo reference:
// 9yz, Chase Center Thrive City, West Plaza, and Gatehouse, May 31 2025.
// https://commons.wikimedia.org/wiki/File:Chase_Center_Thrive_City,_West_Plaza,_and_Gatehouse_-_May_2025.jpg
// CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ — simplified geometry,
// estimated heights and finishes. No photograph or logo used as a texture.
import {box as solid} from '../mechanics/climb/solids.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {winding} from './shops.js';

const silver='#ced9dc',white='#f4f6f3',ink='#263540',blue='#145bb2';
export function gatehouse(data,frame){
  const [x,z]=frame.position(37.7679237,-122.3889185);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.lift||h.part||h.model||h.campusArt||h.rim.length!==1||h.size<370||h.size>630||
       Math.hypot(h.x-x,h.z-z)>4)continue;
    // Keep the streamed ring and normal wall/terrace colliders intact.
    const ring=h.rim[0],s=winding(ring);
    if(ring.length<10||ring.length>64)continue;
    let edge,anchor,best=Infinity;
    ring.forEach(([a,c],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-a,v-c);
      if(l<2.4||s*(v-c)>-.88*l)return;
      const px=(a+u)/2,pz=(c+v)/2,d=Math.hypot(px-x+9.5,pz-z);
      if(d<best){edge=i;anchor={x:px,z:pz};best=d}
    });
    if(best>6)continue;
    const name='Misalignment Museum',height=9.6;
    Object.assign(h,{name,anchor,height,levels:3,estimate:3,unknown:false,tiered:true,
      shape:'flat',pitched:false,colour:ink,tile:'#a8b5be',
      metadata:{...h.metadata,'building:material':'glass'},
      campusArt:{wall,edge,reverse:s<0,entryId:'sf-gatehouse-west',approach:7,pitch:-.22}});
    westWalk(data,cell,h,x,z);
    cell.sites.push({kind:'monument',x,z,anchor,height,draw:canopy});
    if(!data.names.some(([n])=>n===name))data.names.push([name,x,z,true]);
    data.names.push(['Thrive City Gatehouse',x,z,true]);
    return;
  }
}

function wall(b,kit){
  let {x,z,u,v}=kit;
  const {i,base,wall:cap,l,quad}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  const strip=(a,c,y,h,d,t)=>quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  // OSM way 760209335 (2020, URL above): ~2.64 m west centre facet,
  // high confidence in outline only. May 2025 Commons view above: broad
  // three-row glazing and terrace guard, medium confidence. Bay spacing,
  // glass tint, frame depths and centred door dimensions are estimates.
  const door=i===b.campusArt.edge,bays=Math.max(1,Math.round(l/2.65));
  const step=(cap-base-1.04)/3;
  const pane=(a,c,low,high,tint,d=.045)=>{
    if(c>a&&high>low)band((a+c)/2,(low+high)/2,d,c-a,high-low,.028,tint,'pane');
  };
  for(let j=0;j<bays;j++){
    const a=j*l/bays,c=(j+1)*l/bays;
    for(let row=0;row<3;row++){
      if(door&&!row)continue;
      const y=base+row*step;
      pane(a+.035,c-.035,y+.035,y+step-.035,['#344a50','#40565c','#52686e'][row]);
    }
    band(a,(base+cap-1)/2,.085,.082,cap-base-1,.115,silver);
    band(a,cap+.54,.08,.055,1.08,.055,silver);
    pane(a+.026,c-.026,cap+.055,cap+1.015,'#82999d',.08);
  }
  for(const y of [base+step,base+2*step,cap-1.03])band(m,y,.12,l,.09,.14,silver);
  strip(0,l,cap-1,1,.17,blue);
  for(const y of [cap-1,cap])band(m,y,.19,l+.08,.11,.22,white);
  band(m,cap+1.04,.11,l,.065,.08,silver);
  if(!door)return;
  // One framed pair replaces the bottom bay. Keep the street approach
  // level and the marker centred on the same span as the two leaves.
  const half=Math.min(1.11,m-.085),head=base+Math.min(2.67,step-.12);
  for(const side of [-1,1]){
    const centre=m+side*half/2,jamb=m+side*half;
    pane(centre-half/2+.035,centre+half/2-.035,base+.105,head-.04,'#31474e',.07);
    band(jamb,(base+head)/2,.106,.09,head-base,.145,silver);
    band(centre,base+.065,.095,half-.065,.105,.09,silver);
    band(m+side*.19,base+1.21,.225,.048,.82,.065,white);
    for(const h of [.86,1.56])band(m+side*.19,base+h,.15,.044,.044,.15,silver);
  }
  band(m,(base+head)/2,.095,.078,head-base,.105,silver);
  band(m,head,.105,l-.08,.105,.14,silver);
  pane(.04,m-half-.04,base+.04,head-.04,'#40565c');
  pane(m+half+.04,l-.04,base+.04,head-.04,'#40565c');
  pane(.04,l-.04,head+.05,base+step-.04,'#52686e');
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:2*half+.09,primary:true});
}

function canopy({x,z,anchor,height},ground,{quad,tri,box},store,offset){
  const deck=ground(anchor.x,anchor.z)+height,lo=deck+3.28,top=lo+.42;
  const rx=11.59,rz=18.95,yaw=.064,c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(i,r,y)=>{
    const t=i*Math.PI/24,u=rx*r*Math.cos(t),v=rz*r*Math.sin(t);
    return [x+u*c+v*s,y,z-u*s+v*c];
  };
  for(let i=0;i<48;i++){
    const j=i+1;
    tri([x,top,z],at(j,1,top),at(i,1,top),white,true);
    quad(at(i,1,lo),at(i,1,top),at(j,1,top),at(j,1,lo),silver);
    tri([x,lo,z],at(i,.77,lo),at(j,.77,lo),'#c6d0d4');
    for(const [a,b,t] of [[.77,.794,ink],[.794,1,i%2?'#e2e7e9':'#f5f6f1']])
      quad(at(i,a,lo),at(i,b,lo),at(j,b,lo),at(j,a,lo),t);
    // Bring the shafts out to the soffit ring, still inside the oval
    // terrace. Overlap both slabs so neither joint opens at a grazing angle.
    if(i%6===0)box(...at(i,.765,(deck+lo)/2),.25,lo-deck+.12,.25,yaw,silver);
  }
  // Just the thin disc overhead. The terrace below stays open.
  if(store)store.add(solid(offset.x+x,offset.z+z,rx,rz,yaw,offset.y+lo,offset.y+top,'roof',{
    footprint(a,b){
      const u=a-offset.x-x,v=b-offset.z-z;
      return ((u*c-v*s)/rx)**2+((u*s+v*c)/rz)**2<=1;
    }
  }));
}

// West approach, estimated from the same May 2025 photo. OSM tree nodes
// 13520777158–162 supply the two north and three south stations, not species.
// The standard 12 m road stroke covers their surveyed kerb. Set beds on the
// plaza side of the footway and leave the narrow central glass frontage open.
function westWalk(data,cell,h,x,z){
  const yaw=.074,c=Math.cos(yaw),s=Math.sin(yaw);
  const world=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const rim=h.rim[0].map(([a,b])=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]);
  const routes=[];
  for(let i=Math.floor((x-26)/128);i<=Math.floor((x+26)/128);i++)
  for(let j=Math.floor((z-34)/128);j<=Math.floor((z+34)/128);j++)
  for(const seg of data.cells.get(i+','+j)?.roads||[]){
    if(!seg[7]&&Math.abs(seg[0]-x)<26&&Math.abs(seg[1]-z)<34)routes.push(seg);
  }
  const clear=(u,v,margin,roadOnly=false)=>{
    const [a,b]=world(u,v);
    for(const [p,q,dx,dz,w] of routes){
      if(roadOnly&&w<5)continue;
      const r=w/2+margin;
      if(Math.abs(p-a)>r+2||Math.abs(q-b)>r+2)continue;
      const t=Math.max(-.5,Math.min(.5,((a-p)*dx+(b-q)*dz)/(dx*dx+dz*dz||1)));
      if((a-p-dx*t)**2+(b-q-dz*t)**2<r*r)return false;
    }
    return true;
  };
  // Stop each row short of the actual west-facing glass.
  function edge(v){
    let end=-3.1;
    for(let i=0;i<rim.length;i++){
      const [a,b]=rim[i],[u,w]=rim[(i+1)%rim.length];
      if(b===w||v<Math.min(b,w)||v>Math.max(b,w))continue;
      end=Math.min(end,a+(u-a)*(v-b)/(w-b)-.14);
    }
    return end;
  }
  const rows=[];
  for(let v=-27;v<=28.5;v+=1.5){
    const end=Math.min(edge(v),edge(v-.75),edge(v+.75));
    rows.push([v,clear(-10.13,v,.26,true)?end:-10.13]);
  }
  const beds=[];
  for(const [v,length] of [[-24.9,2.65],[-16.5,3.8],[14.3,2.75],[17.85,3.5],[26.4,2.1]]){
    const u=-8.35,half=length/2;
    // If a future road profile frees the real trunk, defer to the map tree.
    if(clear(-12.1,v,.45,true))continue;
    if(![-half,0,half].every(d=>edge(v+d)>u+1.48&&clear(u,v+d,.71)))continue;
    beds.push([u,v,length]);
  }
  cell.sites.push({kind:'monument',x,z,rows,beds,world,yaw,draw:walkFinish});
}

function walkFinish({rows,beds,world,yaw},ground,{box,quad,tri},store,offset){
  const point=(u,v)=>{
    const [x,z]=world(u,v);
    return [x,ground(x,z)+.112,z];
  };
  // Concrete panels ride the same surface as the pavement. Leave thin joints
  // showing the original paving rather than drawing a second line layer.
  for(let i=1;i<rows.length;i++){
    const [v,left]=rows[i-1],[w,right]=rows[i];
    const end=Math.min(left,right);
    for(let u=-10.13;u<end-.08;u+=1.76){
      const b=Math.min(end,u+1.73);
      quad(point(u,v),point(u,w-.035),point(b,w-.035),point(b,v),
        ['#d8d3c7','#e0dbd0','#dcd8cd'][i%3]);
    }
  }
  for(const [u,v,length] of beds){
    const [x,z]=world(u,v),base=ground(x,z),south=v>0;
    if(!Number.isFinite(base))continue;
    const soil=base+(south ? .69 : .54),lip=south?'#a55439':'#38444a';
    const piece=(a,b,y,w,h,d,t)=>{
      const [px,pz]=world(u+a,v+b);
      box(px,y,pz,w,h,d,yaw,t);
    };
    piece(0,0,(soil+base)/2,1.15,soil-base+.08,length,lip);
    piece(0,0,soil+.05,1.02,.055,length-.14,'#5b633d');
    if(store)store.add(solid(offset.x+x,offset.z+z,.575,length/2,yaw,
      offset.y+base-.18,offset.y+soil+.08,'thing'));
    const radial=(angle,r,h)=>[x+Math.cos(angle)*r,soil+h,z+Math.sin(angle)*r];
    if(!south){
      piece(0,0,soil+1.27,.21,2.54,.21,'#756049');
      // Clipped broadleaf crown with a short trunk visible underneath.
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,b=a+Math.PI/4;
        const p=radial(a,1.33,2.54),q=radial(b,1.33,2.54);
        const r=radial(a,1.16,3.69),t=radial(b,1.16,3.69);
        tri(radial(0,0,2.1),p,q,'#375943');
        quad(p,r,t,q,j%2?'#487750':'#567c4e');
        tri(radial(0,0,4.02),t,r,'#638954');
      }
    }else{
      const crown=2.05+(v>16?1.28:0);
      piece(0,0,soil+crown/2,.31,crown,.31,'#906949');
      for(let j=0;j<12;j++){
        const a=j*2.4,h=crown+.42+(j%3)*.56,r=1.47-(j%3)*.28;
        const hub=radial(a,.29,crown+.14);
        tri(radial(a-.12,0,crown-.12),radial(a+.14,.39,crown+.26),radial(a-.14,.39,crown+.26),'#73823e');
        for(let k=-3;k<3;k++){
          const tip=n=>radial(a+n*.165,r-.036*n*n,h-.041*n*n);
          tri(hub,tip(k),tip(k+1),k%2?'#4c793e':'#7e9949');
        }
      }
      for(const d of [-1,1])piece(-.51,d*(length/2-.18),soil+.19,.055,.42,.055,silver);
      piece(-.51,0,soil+.4,.066,.066,length-.24,silver);
    }
    for(let j=0;j<20;j++){
      const a=(j%4-1.5)*.21,b=(Math.floor(j/4)-2)*(length-.35)/5;
      const blade=(du,dv,h)=>{const [px,pz]=world(u+a+du,v+b+dv);return [px,soil+h,pz]};
      tri(blade(-.105,0,.06),blade(.092,.075,.06),blade(Math.sin(j)*.18,.17,.31+j%3*.09),
        j%2?'#98a254':'#778f46');
    }
  }
}
