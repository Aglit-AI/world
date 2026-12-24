import {outcrop} from './cover.js';
import {measuredShell,paintWalls} from './measured.js';
import {monument} from './monument.js';
import {buildingStyle,facade} from './facades.js';
import {surveyRoof} from './surveyRoof.js';
import {recipe,tenant,fitShops,winding} from './shops.js';
import {shopSigns} from './signs.js';
import {plant} from './plants.js';
import {palette,towerPaint} from './architecture.js';
import {decorate} from './details.js';
import {pave} from './pavement.js';
import {recreation,frontage,storefront} from './amenities.js';
import {box as climbBox,createStore} from '../climb/solids.js';
import {projection} from './projection.js';
import { streets, footprint } from './streets.js';
import { landscape } from './landscape.js';
import { terrain } from './terrain.js';
import { roofBuilder } from './roofs.js';
import * as T from 'three';
import { VILLAGE, PAPER, LANTERN } from '../anime/look/palette.js';
const clamp=T.MathUtils.clamp;
export async function createDistrict(world,gl,fetchAsset,redraw,offset){
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const data=await fetchAsset('model.json'), DEM=new Int16Array(decode(data.floor));
function surveyed(x,z){
  const u=clamp((x+510)/5,0,169.999),v=clamp((z+445)/5,0,159.999);
  const a=Math.floor(u),b=Math.floor(v),i=b*171+a;
  return .1*((1-v+b)*((1-u+a)*DEM[i]+(u-a)*DEM[i+1])+(v-b)*((1-u+a)*DEM[i+171]+(u-a)*DEM[i+172]));
}
// Match the diagonal of the rendered 2.5 m survey triangles at all contacts.
function surface(x,z){
  const i=Math.floor(x/2.5)*2.5,j=Math.floor(z/2.5)*2.5;
  const u=(x-i)/2.5,v=(z-j)/2.5;
  const ends=u+v<=1?surveyed(i,j)*(1-u-v):surveyed(i+2.5,j+2.5)*(u+v-1);
  return ends+surveyed(i+2.5,j)*Math.min(u,1-v)+surveyed(i,j+2.5)*Math.min(v,1-u);
}
const frame=projection();
const outer=terrain(world,surface,redraw,frame);
const ground=outer.height;
const city=new T.Group();world.add(city);
const frames=[VILLAGE.roof[0],VILLAGE.roof2[0],VILLAGE.roof3[0],'#bf6456'];
const wood='#704459',dark='#423351',gold=VILLAGE.brass[0];
const lightWindows=new T.MeshBasicMaterial({color:LANTERN,fog:true});
// One mipmapped pane replaces overlapping glass, frames and crossbars.
function windowPaint(lit){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=lit?'#61435a':'#433a55';ctx.fillRect(0,0,128,128);
  const glass=ctx.createLinearGradient(0,6,0,122);
  glass.addColorStop(0,lit?'#f8ac62':'#364666');
  glass.addColorStop(1,lit?'#ffe4ab':'#86abc0');
  ctx.fillStyle=glass;
  for(const x of [7,67]){
    ctx.fillRect(x,7,54,36);ctx.fillRect(x,49,54,72);
    ctx.fillStyle='rgba(255,248,221,.22)';ctx.fillRect(x,49,3,72);ctx.fillStyle=glass;
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return lit?new T.MeshBasicMaterial({map}):new T.MeshToonMaterial({map});
}
const warm=windowPaint(true),cool=windowPaint(false);

let seed=103;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const colors=new Map();function color(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
const bins=new Map();
function group(x,z){
  const id=Math.floor(x/115)+','+Math.floor(z/115);
  if(!bins.has(id))bins.set(id,{v:[],c:[],boxes:[],lights:[],trim:[],warm:[],cool:[],glass:{v:[],uv:[]},masonry:{v:[],uv:[]}});
  return bins.get(id);
}
let g=group(0,0);
function tri(a,b,c,t){
  g.v.push(...a,...b,...c);const {r,g:y,b:z}=color(t);
  for(let i=0;i<3;i++)g.c.push(r,y,z);
}
function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t)}
function box(x,y,z,w,h,d,yaw,t){(t===LANTERN?g.lights:Math.min(w,h,d)<.2?g.trim:g.boxes).push([x,y,z,w,h,d,yaw,t])}
const roofs=await roofBuilder(fetchAsset,inside,offset);
const architecture=new T.Group();city.add(architecture);
const defaults={design:'auto',tiles:'',pitch:100};
let styles=data.buildings.map(()=>defaults);
const history=[];
const list=data.buildings.sort((a,b)=>b.height-a.height);
const [points,survey]=await Promise.all([fetchAsset('places.json'),fetchAsset('campus.json')]);
const records=new Map(survey.buildings.map(row=>[row[0]+','+row[1],row]));
// Older surveyed footprints have a separate point layer without POI tags.
const lanes=[];
for(const [width,path] of data.paths)if(width)for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[a,b]=path[j];
  const count=Math.ceil(Math.hypot(a-x,b-z)/5);
  for(let k=0;k<count;k++)lanes.push([x+(a-x)*k/count,z+(b-z)*k/count,0,0,width]);
}
for(const b of list){b.tenants=[];b.outlets=[]}
for(const [name,x,z] of points){
  const theme=recipe(null,null,name);if(!theme)continue;
  let best,score=14;
  for(const b of list){
    const ring=b.rim[0];
    if(inside(x,z,ring)&&!b.rim.slice(1).some(r=>inside(x,z,r))){best=b;break}
    for(let i=0;i<ring.length;i++){
      const [a,c]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-a,dz=v-c;
      const t=clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1),0,1);
      const d=Math.hypot(a+t*dx-x,c+t*dz-z);
      if(d<score){best=b;score=d}
    }
  }
  if(best)tenant(best,{x,z,name,style:theme.keys[0]});
}
for(const h of list){
  if(h.tenants.length)h.outlets=fitShops(h,lanes);
  h.front=frontage(h,lanes);
  h.styleInfo=buildingStyle(h,records.get(h.x+','+h.z),survey.attributes?.[h.name]);
}
function buildings(source=list,parent=architecture){
const signs=[],batches=new Map();
let i=0;
for(const b of source){
  b.doors=[];
  const index=source===list?i++:list.indexOf(b);
  const pref=index<0?defaults:styles[index];
  seed=103+(index>=0?index+1:Math.round(b.x*5+b.z))*7919;
  const home=index<0&&!b.lift&&!b.kind&&(!b.design||b.design==='compact')&&b.height<=13&&b.size<450&&!b.outlets?.length;
  const automatic=index<0?(home?'simple':b.height>17||b.size>650?'flat':'guild'):b.profile?'guild':'scan';
  const academic=pref.design==='auto'&&!b.profile?b.styleInfo:null;
  const look=academic||palette(b,Math.floor(Math.abs(Math.sin(b.x*1.3+b.z))*4));
  const shrine=b.kind==='place_of_worship';
  const temple=shrine&&['buddhist','shinto','taoist'].includes(b.style);
  const civic=['library','museum','school'].includes(b.kind);
  const outlets=b.outlets||[];
  const mode=b.model||b.lift||b.shape==='flat'?'flat':b.shape==='gabled'?'simple':look.mode|| (temple?'temple':shrine&&b.style==='christian'?'spire':civic?'flat':pref.design==='auto'?automatic:pref.design);
  g=group(b.x,b.z);
  const {points:q,faces:f,rim,base}=b;
  // A mapped height includes the roof. Reserve its rise before placing walls.
  if(index<0&&mode!=='flat'&&mode!=='temple'&&mode!=='spire'){
    b.roofBudget=Math.max(0,Math.min(b.height-2.9,b.roofHeight>0?b.roofHeight:Math.min(3,b.height*.23,Math.sqrt(b.size)*.16)));
    b.eave-=b.roofBudget;
  }
  const eave=b.eave;
  const rise=eave-base, tall=rise>30, levels=b.levels||Math.max(1,Math.round(rise/(home?3.1:3.85)));
  const guild=rise>14 && b.pitched,style=Math.floor(rand()*4);
  const coat=b.colour||look.coat||(home?['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7'][style]:temple?'#f3d195':civic?'#d7c9ae':shrine?'#f8e9cf':b.profile?PAPER:tall?'#b5c4d5':guild?'#ffdfa5':[VILLAGE.plaster[0],'#ffd1a4','#f3e5cf','#eaa881'][style]);
  const tile=pref.tiles||b.tile||look.tile||(home?['#58616b','#785c54','#6a6762','#a75a43'][style]:temple?'#326569':shrine?'#535577':pref.tiles||(b.profile?'#337b96':tall?'#515785':frames[style])),trim=PAPER;
  const frame=look.frame||(tall?'#494569':guild?wood:'#795369');
  const cap=b.profile?Math.max(b.profile[3]+3,Math.min(...q.filter((_,i)=>i%3===1))):eave;
  const measured=b.model?measuredShell(b,{coat,tile,frame,tri,box,quad,batches}):mode==='scan'?surveyRoof(b):null;
  const point=measured?measured.point:i=>[q[3*i],cap,q[3*i+2]];
  if(measured)b.ridges=[];
  if(mode!=='scan')roofs.fit(b,cap,tile,mode,pref.pitch/100*(mode==='simple'?.62:1));
  if(!b.model)for(let i=0;i<f.length;i+=3)tri(point(f[i]),point(f[i+1]),point(f[i+2]),tile);
  if(offset){
    const store=parent.userData.climb??=createStore();
    const top=offset.y+cap;
    const sample=measured?{sampleTop:(x,z)=>offset.y+measured.height(x-offset.x,z-offset.z)}:null;
    // Walls use measured edges, including openings around courtyards.
    for(const ring of rim)for(let n=0;n<ring.length;n++){
      const [x,z]=ring[n],[u,v]=ring[(n+1)%ring.length];
      const length=Math.hypot(u-x,v-z);
      if(length>.01)store.add(climbBox(offset.x+(x+u)/2,offset.z+(z+v)/2,length/2,.18,-Math.atan2(v-z,u-x),b.lift?offset.y+base:-Infinity,top,'wall',sample));
    }
    for(const r of b.ridges||[]){
      store.add(climbBox(offset.x+r.x,offset.z+r.z,r.width/2,r.length/2,r.yaw,top-.22,top,'roof',{ridge:'z',rise:r.rise}));
    }
    // Use the rendered perimeter directly. Edge walls supply foot padding.
    const xs=rim[0].map(p=>p[0]),zs=rim[0].map(p=>p[1]);
    const x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0;
    const footprint=(x,z)=>{
      x-=offset.x;z-=offset.z;
      if(!inside(x,z,rim[0]))return false;
      for(let i=1;i<rim.length;i++)if(inside(x,z,rim[i]))return false;
      return true;
    };
    store.add(climbBox(offset.x+x0+w/2,offset.z+z0+d/2,w/2,d/2,0,measured?offset.y+base:top-.22,top,'roof',{...sample,footprint}));
  }
  for(const outlet of outlets){
    storefront(outlet,{ground,box,put:roofs.put,quad});
    signs.push(outlet);
  }
  if(!outlets.length&&b.front)signs.push(b);
  if(b.model)continue;
  if(!academic&&b.kind&&b.front)decorate(b,{ground,box,quad});
  if(temple)for(const r of b.ridges||[]){
    if(r.width>6)box(r.x,cap+r.rise*.29,r.z,r.width*.53,r.rise*.54,r.length*.72,r.yaw,'#b94936');
  }
  // Connect each measured roof perimeter sample down to a continuous facade.
  let vertexIndex=0,segment=0;
  for(const ring of rim){
    const sign=winding(ring);
    const lengths=ring.map(([x,z],i)=>Math.hypot(x-ring[(i+1)%ring.length][0],z-ring[(i+1)%ring.length][1]));
    const count=b.segments.slice(segment,segment+ring.length),end=vertexIndex+count.reduce((s,n)=>s+n,0),start=vertexIndex;
    segment+=ring.length;
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=lengths[i],yaw=-Math.atan2(v-z,u-x);
      if(!l){vertexIndex+=count[i];return}
      let wall=Infinity;
      for(let j=0;j<count[i];j++,vertexIndex++){
        const a=point(vertexIndex),c=point(vertexIndex+1===end?start:vertexIndex+1);
        const bottom=b.lift?base:base-9;
        quad(a,c,[c[0],bottom,c[2]],[a[0],bottom,a[2]],coat);
        wall=Math.min(wall,a[1],c[1]);
      }
      const height=Math.min(eave,wall)-base;
      const at=(d,y,w,h,t,depth=.26)=>box(x+(u-x)*d/l,y,z+(v-z)*d/l,w,h,depth,yaw,t);
      if(b.lift&&height<2.7)return;
      if(academic){
        const groundAt=d=>ground(x+(u-x)*d/l,z+(v-z)*d/l);
        const shops=ring===rim[0]?outlets.filter(o=>o.front.i===i).map(({front:p})=>({
          d:Math.hypot(p.a-x,p.c-z),w:Math.min(3.7,p.l/2),y:ground(p.a,p.c)
        })):[];
        const door=ring===rim[0]&&l>=4.5&&(b.front?.i===i||l>=Math.max(...lengths)*.82)
          &&!shops.some(s=>Math.abs(s.d-l/2)<s.w+3);
        const plate=(y,width)=>{
          const nx=sign*(v-z)/l,nz=sign*(x-u)/l;
          b.doors.push({x:(x+u)/2,z:(z+v)/2,primary:b.front?.i===i,normal:Math.atan2(nx,nz),length:l});
          if(!b.name||b.front?.i!==i)return;
          signs.push({name:b.name,theme:{tint:'#243c57'},plate:true,eave:wall,
            front:{nx,nz,a:(x+u)/2,c:(z+v)/2,l:width}});
        };
        const arch=(d,y,w,h,color)=>{
          const p=(a,t)=>{const k=(d+(w-.26+t)*Math.cos(a))/l;
            return [x+(u-x)*k+sign*(v-z)*.69/l,y+(h+t)*Math.sin(a),z+(v-z)*k+sign*(x-u)*.69/l]};
          for(let n=0;n<10;n++){
            const a=n*Math.PI/10,b=(n+1)*Math.PI/10;
            quad(p(a,0),p(a,.32),p(b,.32),p(b,0),n===4||n===5?'#fff0cb':color);
          }
        };
        facade(academic,{at,arch,l,wall,base,door,primary:b.front?.i===i,shops,groundAt,plate});
        return;
      }
      // Eaves, recessed shadow line and painted molding follow the measured ring.
      at(l/2,wall-.14,l+.45,.36,tile,.98);
      at(l/2,wall-.47,l+.33,.29,frame,.72);
      at(l/2,wall-.66,l+.28,.13,gold,.76);
      at(l/2,base+.28,l,.76,'#9a8191',.51);
      if(l>3){
        at(0,(base+wall)/2,.36,wall-base+.1,frame,.49);
        at(l,(base+wall)/2,.36,wall-base+.1,frame,.49);
      }
      if(height<2||l<1.4)return;
      if(b.profile){
        // A slender masonry structure has vertical piers instead of repeated floor bands.
        const split=b.profile[3],span=Math.max(1,wall-split);
        at(l/2,split,l+.8,.9,tile,1.3);
        at(l/2,split-.61,l+.65,.28,gold,1.15);
        at(l/2,split-1.25,l+.4,.94,trim,.71);
        at(l/2,split-2,l+.55,.44,frame,.88);
        at(l/2,wall-.95,l+.72,.23,gold,.95);
        at(l/2,base+5,l+.48,.55,tile,.96);
        at(l/2,base+5.35,l+.26,.16,gold,.88);
        if(l>5){
          for(const d of [l*.2,l*.8]){
            at(d,split-9,1.14,11,'#ad314a',.64);
            at(d,split-14.25,1.2,.29,gold,.69);
            at(d,split-6,.52,.9,LANTERN,.68);
          }
        }
        at(l/2,wall-.65,l+.5,.45,trim,.86);
        const bays=Math.max(1,Math.round(l/3.4));
        for(let j=0;j<bays;j++){
          const pos=l*(j+.5)/bays;
          at(pos,split+span*.5,l/bays*.69,span*.75,dark,.39);
          at(pos,split+span*.5,l/bays*.43,span*.66,'#516599',.44);
          at(pos,split+span*.42,.13,span*.52,gold,.52);
          at(pos,split+span*.72,.6,.72,LANTERN,.52);
          at(pos,(base+split)/2,Math.min(.46,l/bays*.25),(split-base)*.92,'#ebe3cd',.36);
        }
        return;
      }
      const cols=Math.max(1,Math.floor(l/(tall?2.7:3.55))),step=l/cols;
      // Broad fronts get a covered entrance. A repeatable bay module chooses
      // between buttresses, timber framing, ribbon windows and hanging flags.
      if((civic||shrine)&&l>9&&height>4){
        const count=Math.max(2,Math.floor(l/5));
        for(let n=0;n<count;n++){
          const pos=l*(n+.5)/count;
          at(pos,base+height/2,.53,height,temple?'#b64034':'#f3e6cb',.95);
          at(pos,wall-.94,.84,.43,gold,1.18);
        }
        at(l/2,wall-.46,l+.95,.56,tile,1.42);
      }
      const fronts=ring===rim[0]?outlets.filter(o=>o.front.i===i):[];
      const storeSide=fronts.length>0;
      const porch=home&&ring===rim[0]&&b.front?.i===i&&height>2.8;
      if(porch){
        const d=l/2,y=ground(b.front.a,b.front.c);
        at(d,y+1.06,1.22,2.12,frame,.55);
        at(d,y+1.58,.66,.62,dark,.58);
        at(d,y+2.29,2.2,.17,tile,1.85);
        at(d,y+.08,2.3,.16,trim,2.2);
      }
      const entry=!b.lift&&!home&&!storeSide&&height>5.2 && l>13 && l>=Math.max(...lengths)*.78 && ring===rim[0];
      if(entry){
        (b.doors??=[]).push({x:(x+u)/2,z:(z+v)/2,normal:Math.atan2(v-z,x-u),length:l});
        const d=l*.5, y=ground((x+u)/2,(z+v)/2);
        at(d,y+1.84,4.35,3.8,frame,.94);
        at(d,y+1.68,3.3,3.46,dark,1.05);
        at(d,y+1.7,.13,3.35,gold,1.17);
        at(d,y+3.98,5.8,.46,tile,3.2);
        if(mode!=='scan')roofs.put('roof_porch',(x+u)/2,y+4.06,(z+v)/2,yaw,1.78,.92,1.35,tile);
        at(d,y+3.72,5.9,.14,gold,3.26);
        for(const a of [-1,1]){
          at(d+a*2.4,y+1.84,.43,3.72,trim,2.25);
          at(d+a*1.92,y+2.58,.38,.68,LANTERN,1.3);
        }
        for(let n=0;n<3;n++)at(d,y+.09*n,6.3-n*.4,.14,'#c1abc1',4.9-n*.79);
      }
      if((b.design==='glass'||b.design==='masonry')&&height>9){
        const sheet=g[b.design],nx=(v-z)/l,nz=(x-u)/l;
        const pt=(t,y)=>[x+(u-x)*t+nx*.11,y,z+(v-z)*t+nz*.11];
        const bottom=base+3.95,top=wall-.82;
        const a=pt(.01,bottom),b0=pt(.99,bottom),c=pt(.99,top),d=pt(.01,top);
        const w=cols/8,h=Math.max(1,levels-1)/8;
        sheet.v.push(...a,...b0,...c,...a,...c,...d);
        sheet.uv.push(0,0,w,0,w,h,0,0,w,h,0,h);
        at(l/2,bottom,l+.38,.39,trim,.87);
        if(l>6)for(let j=0;j<=cols;j+=3)at(l*j/cols,(bottom+top)/2,.27,top-bottom,frame,.46);
        if(!storeSide&&!entry)at(l/2,base+2,l*.87,2.8,'#44607b',.48);
        return;
      }
      if(['court','hall','timber'].includes(b.design)&&l>4){
        at(l/2,wall-.62,l+.6,.18,frame,1.27);
        for(const side of [.08,.92]){
          at(l*side,base+height*.5,.28,height,frame,.64);
          at(l*side,wall-.87,.65,.4,b.design==='hall'?gold:frame,.88);
        }
      }
      if(b.design==='limestone'&&l>4){
        at(l/2,wall-1.11,l+.36,1.85,tile,.56);
        for(const floor of new Set([1,levels-1])){
          const y=base+rise*floor/levels;
          at(l/2,y,l+.18,.16,trim,1.16);
          at(l/2,y+.78,l,.075,dark,1.09);
          for(let d=.4;d<l;d+=.88)at(d,y+.4,.05,.8,dark,1.08);
        }
      }
      if(b.design==='brick'&&l>5){
        at(l/2,wall-.23,l+.55,.32,'#e1bb94',1.25);
        for(let level=1;level<levels;level++){
          const h=base+level*rise/levels;
          at(l*.42,h,3.2,.13,dark,1.85);
          at(l*.42,h+.88,3.2,.09,dark,1.85);
          for(let k=0;k<7;k++)at(l*.42-1.5+k*.5,h+.44,.065,.9,dark,1.84);
        }
      }
      if(!home&&!tall && l>5)for(let k=1;k<cols;k+=guild?1:2)at(step*k,base+height/2,.18,height,frame,.43);
      for(let j=0;j<levels;j++){
        const y=base+(j+.53)*rise/levels;
        if(y>wall-1.25)break;

        if(j>0){
          at(l/2,y-1.72,l+.12,tall?.53:.24,tall?frame:wood,.43);
          if(guild||tall)at(l/2,y-1.47,l+.23,.13,trim,.57);
        }
        for(let k=0;k<cols;k++){
          const pos=step*(k+.5),w=Math.min(step*(tall?.76:.53),2.6);
          if(!j&&fronts.some(({front:f})=>Math.abs(pos-Math.hypot(f.a-x,f.c-z))<Math.min(3.7,f.l*.5)+w*.5))continue;
          if((entry||porch) && !j && Math.abs(pos-l/2)<(porch?1+w/2:3))continue;
          const lit=rand()<.18;
          if(!lit)rand(); // Keep the original seeded sequence across block reloads.
          (lit?g.warm:g.cool).push([x+(u-x)*pos/l,y,z+(v-z)*pos/l,w+.24,2.18,.34,yaw]);
          if(!tall){
            at(pos,y-1.08,w+.48,.21,trim,.67);
            at(pos,y+1.12,w+.53,.24,tile,.81);
            if(!home&&j===1 && k%4===1 && l>8){
              at(pos,y-1.19,w+.36,.46,wood,.92);
              at(pos,y-.91,w+.32,.32,'#6a983f',.85);
            }
          }
        }
      }
    });
  }
}
paintWalls(parent,batches);
shopSigns(parent,signs,ground);
roofs.flush(parent);
}
const entries=list.filter(b=>b.name&&b.front).map(b=>b.front);
// Furnish the sides of wide landings. Leave the central approach open.
function forecourts(fronts,neighbors,roads){
for(const {a,c,nx,nz,l,yaw} of fronts){
  if(l<14)continue;
  g=group(a,c);
  if(roads){
    // Stop the apron at the curb, even on a narrow street.
    let depth=8;
    for(const [x,z,,,w] of roads){
      const f=(x-a)*nx+(z-c)*nz;
      if(f>0&&Math.abs((x-a)*nz-(z-c)*nx)<Math.min(10,l*.4)+w/2)depth=Math.min(depth,f-w/2-1);
    }
    if(depth<2.5)continue;
    const point=(u,v)=>{
      const x=a+nx*v+nz*u,z=c+nz*v-nx*u;
      return [x,ground(x,z)+.044,z];
    };
    const half=Math.min(10,l*.4);
    for(let i=0;i<4;i++){
      const u=half*(i/2-1),v=u+half/2;
      pave([point(u,0),point(v,0),point(v,depth),point(u,depth)],.044,i%2?'#aa9e94':'#b5a89c',ground,tri);
    }
    if(depth<6)continue;
  }
  for(const side of [-1,1]){
    const w=side*Math.min(l*.32,8),x=a+nx*3.1+nz*w,z=c+nz*3.1-nx*w;
    const y=ground(x,z);
    if(Math.abs(y-ground(a,c))>.95||neighbors.some(b=>inside(x,z,b.rim[0])))continue;
    roofs.put('bench',x,y+.04,z,yaw,1,1,1,'#88523e');
    const u=x+nx*2.3,v=z+nz*2.3,h=ground(u,v);
    box(u,h+.24,v,1.36,.52,1.36,yaw,'#af9278');
    box(u,h+.51,v,1.53,.15,1.53,yaw,'#d5bc93');
    roofs.put('bush_flowers',u,h+.47,v,yaw,.95,.88,.95,'#78984b');
  }
}
}
forecourts(entries,list,null);
for(const [width,path] of data.paths)if(!width){
  for(let i=1;i<path.length;i++){
    const [a,c]=path[i-1],[u,v]=path[i],l=Math.hypot(u-a,v-c);
    if(l<.2||l>370)continue;
    for(let k=0;k<l;k+=4.3){
      const seed=Math.abs(Math.sin(a*3+c+k*1.6)),s=seed>.5?2.05:-2.05;
      const x=a+((u-a)*k+(v-c)*s)/l,z=c+((v-c)*k-(u-a)*s)/l;
      if(lanes.some(([p,q,,,w])=>(p-x)**2+(q-z)**2<(w*.5+1.7)**2))continue;
      g=group(x,z);outcrop(x,z,ground(x,z)-.12,false,seed*.62,tri);
    }
  }
}
const showGround=landscape(city,{...data,entries},surface,roofs,rand,offset,()=>({roads,outer}));
const m=new T.MeshToonMaterial({side:T.DoubleSide,vertexColors:true}),paint=new T.MeshToonMaterial();
const panels={glass:towerPaint(false),masonry:towerPaint(true)};
const cube=new T.BoxGeometry(),dummy=new T.Object3D();
function bake(parent){
function add(mesh){mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)}
for(const batch of bins.values()){
  for(const key of ['glass','masonry']){
    const {v,uv}=batch[key];if(!v.length)continue;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    add(new T.Mesh(geo,panels[key]));
  }
  if(batch.v.length){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.v,3));geo.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));geo.computeVertexNormals();add(new T.Mesh(geo,m));
  }
  for(const [rows,material] of [[batch.boxes,paint],[batch.trim,paint],[batch.lights,lightWindows],[batch.warm,warm],[batch.cool,cool]]){
    if(!rows.length)continue;
    const mesh=new T.InstancedMesh(cube,material,rows.length);
    rows.forEach(([x,y,z,w,h,d,r,c],i)=>{dummy.position.set(x,y,z);dummy.rotation.y=r;dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(material===paint)mesh.setColorAt(i,color(c))});
    add(mesh);
  }
}
bins.clear();
}
bake(city);
function rebuild(){
  for(const mesh of architecture.children){
    if(mesh.isInstancedMesh)mesh.dispose();
    else mesh.geometry.dispose();
  }
  architecture.clear();buildings();bake(architecture);
  gl.shadowMap.needsUpdate=true;
}
if(offset){
  // Keep the initial view ready first. Build more distant facades a few per frame.
  const zones=new Map();
  for(const b of list){
    const key=Math.round(b.x/115)+','+Math.round(b.z/115);
    if(!zones.has(key))zones.set(key,[]);
    zones.get(key).push(b);
  }
  const distance=zone=>Math.min(...zone.map(b=>Math.hypot(b.x,b.z)));
  const pending=[...zones.values()].sort((a,b)=>distance(a)-distance(b));
  function batch(){
    buildings(pending.shift(),architecture);bake(architecture);
    gl.shadowMap.needsUpdate=true;
    if(pending.length)requestAnimationFrame(batch);
  }
  batch();
}else rebuild();
function block(parent,houses,segments,trees,sites){
 for(const site of sites){
   if(site.kind==='outcrop'){
     g=group(site.x,site.z);
     const {x,z}=site,y=ground(x,z);
     if(!site.slopeOnly||Math.hypot(ground(x+4,z)-y,ground(x,z+4)-y)>.92)
       outcrop(x,z,y,site.red,site.seed,tri);
     continue;
   }
   g=group(site.x,site.z);
   if(site.kind==='monument'){
     const decks=monument(site.type,site.x,site.z,ground,{box,quad,tri});
     if(offset)for(const {x,z,width,depth,top} of decks){
       const store=parent.userData.climb??=createStore();
       store.add(climbBox(offset.x+x,offset.z+z,width/2,depth/2,0,offset.y+top-.3,offset.y+top,'roof'));
     }
   }else recreation(site,{box,quad,put:roofs.put,ground,inside});
 }
 const shells=houses.map(h=>footprint(h,ground));
 for(const b of shells){
   if(b.kind||b.height<=13&&b.size<450)b.front=frontage(b,segments);
   if(!b.lift&&!b.model&&!['court','hall','timber'].includes(b.design)&&
      (b.residential||['school','museum','library','station'].includes(b.kind)||b.kind==='bank'&&b.size>300)){
     b.styleInfo=buildingStyle(b,null,b.metadata);
   }
   if(!b.tenants?.length&&b.kind&&recipe(b.kind,b.style,b.name)){
     const {x,z,kind,style,name}=b;
     tenant(b,{x,z,kind,style,name});
   }
   b.outlets=fitShops(b,segments);
 }
 forecourts(shells.filter(b=>b.styleInfo&&b.front&&!b.outlets.length).map(b=>b.front),shells,segments);
 for(const [x,z,dx,dz,w,joint,endJoint] of segments){
   g=group(x,z);
   const l=Math.hypot(dx,dz),h=w*.5,road=w>=9?'#656574':w>=5?'#797682':'#ad977c';
   const grade=.065+w*.003;
   function edge(t,d){
     const a=x+dx*t+dz*d/l,b=z+dz*t-dx*d/l;
     return [a,ground(a,b)+grade,b];
   }
   // Give shoulders a continuous margin. Split broad roads across the slope.
   const count=Math.ceil(w/2.5);
   for(let i=0;i<count;i++){
     const a=i*w/count-h,b=(i+1)*w/count-h;
     pave([edge(-.51,a),edge(-.51,b),edge(.51,b),edge(.51,a)],grade,road,ground,tri);
   }
   function band(a,b,from,to,color,lift){
     const pt=(s,t)=>{const p=edge(s,t);p[1]+=lift;return p};
     pave([pt(from,a),pt(from,b),pt(to,b),pt(to,a)],grade+lift,color,ground,tri);
   }
   if(w>=7){
     for(const sign of [-1,1]){
       band(sign*(h-.18),sign*(h-.08),-.51,.51,'#b8b5a9',.018);
       band(sign*h,sign*(h+.22),-.51,.51,'#968e8b',-.01);
       band(sign*(h+.22),sign*(h+1.22),-.51,.51,'#b29f8e',-.02);
     }
     if(w>=9&&!joint&&!endJoint)band(-.085,.085,-.35,.35,'#c69f63',.032);
   }else for(const sign of [-1,1])band(sign*h,sign*(h+.26),-.51,.51,'#9c896f',-.01);
   for(const t of [-.5,.5]){
     if(t<0?!joint:!endJoint)continue;
     const rim=i=>edge(t+Math.cos(i*Math.PI/6)*h/l,Math.sin(i*Math.PI/6)*h);
     const middle=edge(t,0);
     for(let i=0;i<12;i++)pave([middle,rim(i),rim(i+1)],grade,road,ground,tri);
   }
 }
 const kit={ground,box,tri,quad,put:roofs.put,trunk:roofs.trunk};
 for(const [x,z,habitat] of trees){
   g=group(x,z);
   const n=Math.abs(Math.sin(x*3.1+z*1.6));
   plant(x,z,n,.76+.57*n,habitat,roads.flora,kit);
 }
 parent.userData.venues=shells.flatMap(b=>b.outlets.filter(o=>o.name).map(o=>[o.name,o.front.a,o.front.c,false,'shop']));
 buildings(shells,parent);bake(parent);
}
const roads=streets(city,ground,inside,block,redraw,frame);
outer.connect(roads);

function inside(x,z,r){
 let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
 }return c;
}
for(const b of list)b.radius=Math.max(...b.rim[0].map(([x,z])=>Math.hypot(x-b.x,z-b.z)));
const blocked=(x,z)=>roads.blocked(x,z)||list.some(b=>Math.abs(x-b.x)<=b.radius&&Math.abs(z-b.z)<=b.radius&&inside(x,z,b.rim[0])&&!b.rim.slice(1).some(r=>inside(x,z,r)));

const climb={near(x,z,r,visit){
  city.userData.climb?.near(x,z,r,visit);
  architecture.userData.climb?.near(x,z,r,visit);
  roads.near(x,z,r,visit);
}};
return {climb,frame,ground,blocked,city,outer,roads,showGround,list,points,styles,defaults,history,rebuild,lightWindows,paths:data.paths};
}
