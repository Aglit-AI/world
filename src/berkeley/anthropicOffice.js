// Foundry Square IV, 500 Howard Street. Original exterior on the streamed
// OpenStreetMap outline. Public references for height, occupancy and glazing:
// https://www.openstreetmap.org/way/113505811
// https://www.costar.com/article/390354131/how-anthropic-is-growing-its-office-empire-in-downtown-san-francisco
// https://500howard.buildingengines.com/geofire/BDPW?conid=2520978593&id_client_site_rel=0&id_site=145755250
// https://www.theeastcut.org/open-space/
import {pierpointSpans} from './pierpointSpans.js';
import {gatehouse} from './gatehouse.js';
import {round,box as solid} from '../climb/solids.js';
import {surface} from './campusMasonry.js';
import {winding} from './shops.js';

// Mission Bay, Pierpoint Lane. Placement uses the named OpenStreetMap POI
// in the office tile. Original low-poly study of the three coiled supports,
// folded steel and colorful lining, based on the artists' photos and dimensions.
// https://futureforms.squarespace.com/orbital
function pierpoint(data,frame,key){
  const [a,c]=frame.position(37.7698200,-122.3878670);
  const poi=data.names.find(([n,x,z])=>n==='Orbital'&&Math.hypot(x-a,z-c)<6);
  if(!poi)return;
  const [,x,z]=poi,k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]});
  const ring=Array.from({length:20},(_,i)=>[x+4.1*Math.cos(i*Math.PI/10),z+4.1*Math.sin(i*Math.PI/10)]);
  data.cells.get(k).sites.push({kind:'monument',x,z,ring,draw:orbital,art:{id:'sf-pierpoint-orbital',x,z,radius:3.6}});
  poi[3]=true;
  for(const cell of data.cells.values()){
    if(cell.trees.length)cell.trees=cell.trees.filter(([u,v,source])=>source==='mapped'||Math.hypot(u-x,v-z)>4.2);
  }
}
export function orbital({x,z,ring},ground,{tri},store,offset){
  const floor=ground(x,z);
  if(!Number.isFinite(floor))return;
  const steel=['#eaf4fc','#869eae','#cee1e6','#567787','#b2bfbe','#fbf5e5'];
  const lining=['#ed643c','#ffbc3e','#ef4660','#ed8d30','#ffce62'];
  const pave=([a,c])=>[a,ground(a,c)+.085,c];
  const center=pave([x,z]);
  ring.forEach((v,i)=>tri(center,pave(ring[(i+1)%ring.length]),pave(v),'#ded9ca'));
  // Height, radius of spine, tangential sweep, radial depth, twist.
  const profile=[[0,2.57,.18,.45,0],[1.4,2.68,.22,.53,.08],[2.8,2.77,.34,.65,.19],
    [3.9,2.77,.61,.77,.38],[5.1,2.64,.88,.91,.61],[6.2,2.38,1.04,1.08,.87],
    [7.3,2.09,1.05,1.22,1.18],[8.4,1.89,1.05,1.18,1.48],
    [9.35,1.82,1.04,1.03,1.7],[10.15,1.9,.97,.68,1.92]];
  for(let leg=0;leg<3;leg++){
    const phase=leg*Math.PI*2/3+.4;
    const a=x+2.57*Math.cos(phase),c=z+2.57*Math.sin(phase),foot=ground(a,c);
    if(store)store.add(round(offset.x+a,offset.z+c,.54,offset.y+foot-.1,offset.y+foot+3,'thing'));
    const rows=profile.map(([h,r,s,d,t],j)=>Array.from({length:12},(_,k)=>{
      const q=k*Math.PI/6,theta=phase+t+s*Math.sin(q);
      const radius=r+d*Math.cos(q)+(j&&j<9&&((j+k)%2) ? .09 : 0);
      const u=x+radius*Math.cos(theta),v=z+radius*Math.sin(theta);
      return [u,j?floor+h+(j===9?-.48*(1-Math.cos(q)):.095*Math.sin(q*3)):ground(u,v)-.05,v];
    }));
    for(let j=1;j<rows.length;j++)for(let k=0;k<12;k++){
      const n=(k+1)%12,lo=rows[j-1],hi=rows[j],palette=k>=3&&k<9?lining:steel;
      const shade=(j*7+k*5+leg)%palette.length;
      tri(lo[k],hi[k],hi[n],palette[shade]);
      tri(lo[k],hi[n],lo[n],palette[(shade+2)%palette.length]);
    }
    const top=rows.at(-1);
    for(let k=1;k<11;k++)tri(top[0],top[k+1],top[k],steel[k%steel.length]);
  }
}

// OSM Third St ways 46594527, 396957211 and 620728084 have two
// lanes each. The generic 12 m strip covers the concrete sidewalks
// (675897306, 675897366) about 5 m from each carriageway centre.
// Fit two 4 m lanes between the tracks and each walk on this block.
function pierpointPaving(data,frame){
  const [x,z]=frame.position(37.7697903,-122.3892671);
  for(const part of data.cells.values())for(const s of part.roads){
    if(!s.road||s[7]||s.deck||s.road.ramp)continue;
    const dx=s[0]-x,dz=s[1]-z;
    if(Math.abs(dz)>110||dx< -35||dx>139)continue;
    const r=s.road;
    // The named pedestrian/bike way 1047715322 lacks a surface
    // in the tile. Use the promenade finish up to Orbital only.
    if(r.kind==='pedestrian'&&!r.surface&&dx>=0&&Math.abs(dz)<15){
      s.road={...r,surface:'paved'};
      continue;
    }
    if(s[4]!==12||r.kind!=='primary'||!r.oneway||!r.drivable||
       Math.abs(s[2])>.15*Math.abs(s[3])||r.lanes&&r.lanes!==2)continue;
    // Follow Third's slight slant. Leave cross streets, driveways,
    // tracks and the pedestrian network in their original positions.
    const across=dx-.075*dz;
    if(dz< -77||dz>96||Math.min(Math.abs(across),Math.abs(across+21))>1.5)continue;
    s[4]=8;
  }
}

export function anthropicOffice(data,frame,missionBay=false,key,officeOnly=false){
  if(missionBay&&!officeOnly){pierpoint(data,frame,key);gatehouse(data,frame);pierpointSpans(data,frame);terraceSteps(data,frame);pierpointTower(data,frame);hearstExterior(data,frame);hearstCanopies(data,frame,key)}
  const [cx,cz]=missionBay?frame.position(37.7693366,-122.3888862):frame.position(37.78849,-122.39674);
  const [px,pz]=missionBay?frame.position(37.7697988,-122.3889828):frame.position(37.78857,-122.39625);
  let best=Infinity,house,edge,anchor,reverse;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.campusArt||h.size<1200||h.size>(missionBay?12500:5300)||
       Math.hypot(h.x-cx,h.z-cz)>(missionBay?32:23))continue;
    const ring=h.rim[0],s=winding(ring);
    // Pick a usable bay facing the First & Howard plaza, independent of
    // vertex order and of tenant labels supplied by the map.
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
      if(l<9)return;
      const a=(x+u)/2,c=(z+v)/2;
      const facing=s*((px-a)*(v-z)-(pz-c)*(u-x))/l;
      const score=Math.hypot(px-a,pz-c)-.4*facing;
      if(facing<=0||score>=best)return;
      best=score;house=h;edge=i;anchor={x:a,z:c};reverse=s<0;
    });
  }
  if(missionBay&&!officeOnly){
    // Preserve the existing tree clearance pass before changing the paint.
    if(house)thirdWalk(data,house,key);
    pierpointPaving(data,frame);
  }
  if(!house)return;
  const name=missionBay?'OpenAI · 1515 Third':'Anthropic · 500 Howard';
  // Retain mapped height on the Third Street volume. The adjoining lower
  // wing continues the glazed elevations along Pierpoint without a second entry.
  const height=missionBay?(house.height>=12?house.height:32):46;
  const levels=missionBay?6:10;
  if(missionBay){
    const [a,c]=frame.position(37.7693536,-122.3881942);
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h===house||h.lift||h.part||h.model||h.campusArt||h.size<3000||
         Math.hypot(h.x-a,h.z-c)>20||h.height<16||h.height>25)continue;
      Object.assign(h,{levels:Math.round(h.height/4),tiered:true,shape:'flat',pitched:false,
        metadata:{...h.metadata,'building:material':'glass'},
        colour:'#283747',tile:'#617382',campusArt:{wall:thirdWall,reverse:winding(h.rim[0])<0,edge:-1,missionBay:true}});
    }
  }
  Object.assign(house,{name,anchor,height,levels,unknown:false,shape:'flat',
    pitched:false,tiered:true,colour:missionBay?'#283747':'#6191a5',tile:'#617382',
    metadata:{...house.metadata,'building:material':'glass'},
    campusArt:{wall:missionBay?thirdWall:curtain,reverse,edge,missionBay,entryId:missionBay?'sf-third-1515':'sf-foundry-iv',approach:missionBay?10:17,pitch:missionBay?-.32:-.42}});
  if(missionBay){
    const outline=house.rim[0];
    house.campusArt.materials=i=>frame.original?.materials?.(outline,i);
    thirdVolumes(data,house);
  }
  if(!data.names.some(([n])=>n===name))data.names.push([name,house.anchor.x,house.anchor.z,true]);
}

const ink='#253e55',metal='#bcd1d5',light='#fff0cf';
function curtain(b,kit){
  const {l,i,wall,base,signs,courtyard}=kit;
  if(courtyard||l<.6)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  // The shell itself is the blue glass. Single faces add spandrels and
  // cel highlights without building a second skin or a box per window.
  const strip=(a,c,y,h,d,t)=>kit.quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  const rows=b.levels-1;
  const lobby=base+6.4,step=(wall-lobby)/rows;
  const bays=Math.max(1,Math.round(l/2.05)),w=l/bays;
  band(m,wall-.32,.14,l,.64,.38,metal);
  if(l<2)return;
  for(let row=0;row<rows;row++){
    const y=lobby+row*step;
    strip(0,l,y-.38,.76,.055,ink);
    strip(0,l,y+.38,.13,.055,metal);
    // A stepped skyline reflection, interrupted by occasional warm blinds.
    const start=(row*3+i)%bays;
    const end=Math.min(bays,start+Math.ceil(bays*.28));
    strip(start*w,end*w,y+.51,step-1,.055,row>5?'#a7d9df':'#47768c');
    if(row%3===1&&start>0)strip((start-1)*w,start*w,y+.51,1.65,.055,'#ffdaaa');
  }
  for(let j=0;j<bays;j++){
    const a=j*w;
    strip(a,a+.11,lobby-.38,wall-lobby-.03,.11,j%4?metal:ink);
  }
  band(m,lobby-.36,.22,l,.24,.55,metal);
  const front=i===b.campusArt.edge;
  for(let j=0;j<bays;j+=2){
    const a=j*w+.2;
    if(!front||Math.abs(a-m)>3.7)band(a,base+2.8,.18,.37,6.2,.47,'#ddd6cb');
  }
  if(!front)return;
  // Projecting steel canopy, amber soffit and twin pairs of glass doors.
  band(m,base+4.25,1.15,8.4,.27,2.55,ink);
  band(m,base+4.12,2.14,8,.09,.27,light);
  band(m,base+4.45,2.36,8.4,.24,.16,metal);
  strip(m-2.6,m+2.6,base,4,.14,'#24475c');
  for(let k=-2;k<=2;k++)band(m+k*1.28,base+2,.21,.105,4,.18,metal);
  for(const s of [-1,1])for(const t of [-1,1])
    band(m+s*1.28+t*.19,base+1.23,.37,.055,.84,.09,light);
  const plaque=base+5.33;
  band(m,plaque,.26,8.4,1.25,.57,ink);
  signs.push({name:'500 HOWARD',engraved:true,theme:{tint:ink},plaque,
    letterHeight:.84,projection:.58,front:{a:b.anchor.x,c:b.anchor.z,nx:dz,nz:-dx,l:8}});
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:5.2,primary:true});
}


// Southwest view, Third at Warriors Way, and the gold soffit on Pierpoint:
// https://commons.wikimedia.org/wiki/File:1515_Third_Street.jpg
// https://www.gooood.cn/topic-mission-bay-uber-headquarters-by-shop-architects.htm
// Estimated spacing. Keep the mapped sidewalk and use the district's trees
// for both shadows and collisions. No additional trunks over mapped trees.
function thirdWalk(data,h,key){
  const ring=h.rim[0],s=winding(ring);
  ring.forEach(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    if(l<24||s*(v-z)>-.93*l)return;
    for(let d=7;d<l-4;d+=12){
      const a=x+((u-x)*d+s*(v-z)*3.6)/l,c=z+((v-z)*d-s*(u-x)*3.6)/l;
      const cell=data.cells.get(key(a,c));
      if(!cell)continue;
      let clear=true;
      for(const part of data.cells.values()){
        if(part.trees.some(([p,q])=>(a-p)**2+(c-q)**2<16)||
           part.roads.some(([p,q,dx,dz,w,,,raised])=>{
             if(raised||w<4||Math.abs(a-p)>w+4||Math.abs(c-q)>w+4)return false;
             const t=Math.max(-.5,Math.min(.5,((a-p)*dx+(c-q)*dz)/(dx*dx+dz*dz||1)));
             return (a-p-t*dx)**2+(c-q-t*dz)**2<(w/2+.6)**2;
           })){clear=false;break}
      }
      if(clear)cell.trees.push([a,c,'garden','fanPalm']);
    }
  });
}

function thirdWall(b,kit){
  const {i,l,base,wall,quad,courtyard}=kit;
  if(courtyard||l<.8)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2,{p,band}=surface(x,z,dx,dz,kit);
  const west=dz<-.92,south=dx<-.92,front=i===b.campusArt.edge;
  // Both north elevations face the lane. Only the main one has a door.
  const lane=dx>.92&&l>10;
  // Height bands supply glass only. Keep authored mullions and lobby lighting.
  const layers=b.campusArt.materials?.(i);
  const pane=(height,prior,shine=0)=>{
    if(!layers)return prior;
    const row=layers.find(q=>q[0]>=height*10);
    if(!row)return prior;
    return '#'+row.slice(4).map(v=>Math.min(255,Math.max(0,v+shine)).toString(16).padStart(2,'0')).join('');
  };
  const main=b.campusArt.edge>=0;
  const bronze=main?'#ac6842':'#855942',brass='#d6a261',dark='#253342',cap='#dbc5ac';
  const lobby=base+5.2,top=wall-.62,rows=b.levels-1,step=(top-lobby)/rows;
  const n=Math.max(1,Math.round(l/(west?1.6:2.15))),w=l/n;
  // One plane of adjacent, non-overlapping panes and rails. The gaps
  // reveal dark gasket lines in the original solid, including at night.
  const face=(a,c,y,h,t)=>quad(p(a,y,.19),p(a,y+h,.19),p(c,y+h,.19),p(c,y,.19),t);
  if(!b.campusArt.lobbyOnly){
    const glass=['#496577','#678796','#96b7bd','#aecbd0','#628398'];
    for(let k=0;k<rows;k++){
      const y=lobby+k*step;
      face(0,l,y,.14,bronze);
      for(let j=0;j<n;j++){
        const a=j*w,c=a+w;
        const screen=south&&c<l-6;
        const tone=screen?['#536179','#303d50','#a6b9cd','#414c60','#93abc5'][k%5]:
          glass[(Math.floor((j+2*k)/5)+k+i)%5];
        if(!lane){
          face(a+.055,c-.055,y+.14,step-.14,screen?tone:pane(y-base+step*.5,tone));
          continue;
        }
        // At the steep angle under the spans, the floor return and the
        // vertical caps should still read separately from the sky glass.
        // Subdivide each pane in place instead of stacking decal planes.
        const left=a+.05,right=c-.05,rail=y+step*.29;
        const reflection=pane(y-base+step*.65,['#65a1b7','#94cbd5','#789faf','#bbe0df','#80b4c7'][(j+3*k)%5]);
        face(left,right,y+.14,rail-y-.14,pane(y-base+.5,j%3?'#46657a':'#354f61',-10));
        const A=p(left,y+step,.19),B=p(right,y+step,.19);
        const C=p(right,rail,.19),D=p(left,rail,.19);
        if((j+k)%4===1){
          kit.tri(A,B,D,pane(y-base+step*.65,'#d1e7df',18));
          kit.tri(B,C,D,reflection);
        }else quad(A,B,C,D,reflection);
      }
      // North elevation, SF Planning 2008.0850OFA-02 p.79. Group fine
      // teak slats at game scale, leaving the upper bridge bays glazed.
      if(front&&main){
        const start=k===0?0:k===1?l*.24:k===2?l*.2:l*.68;
        for(let r=0;r<12;r++){
          const h=y+.27+r*step/12;
          quad(p(start,h,.216),p(start,h+.085,.216),p(l,h+.085,.216),p(l,h,.216),
            r%3?'#b4784f':'#e1a66d');
        }
      }
      if(lane){
        band(m,y+.07,.28,l,.14,.26,dark);
        band(m,y+step*.29,.27,l,.082,.13,cap);
        band(m,y+step-.17,.26,l,.08,.11,bronze);

      }
    }
    // Projecting bronze blades, deep champagne corner posts and cornice.
    if(west||front||south||lane)for(let j=1;j<n;j++){
      if(south&&j*w<l-6)continue;
      if(main&&(west||front)){
        const depth=j%3===0?.52:j%3===1?.35:.42;
        band(j*w,(top+lobby)/2,.13+depth/2,.115,top-lobby,depth,j%2?bronze:'#ce8450');
        band(j*w,(top+lobby)/2,.15+depth,.12,top-lobby,.04,'#f0b873');
      }else band(j*w,(top+lobby)/2,.32,.1,top-lobby,.39,j%3?bronze:brass);
      if(lane&&!front&&j%3===0)band(j*w,(top+lobby)/2,.55,.15,top-lobby,.1,cap);
    }
    band(m,wall-.31,.21,l,.62,.48,cap);
    if(l>4)band(.15,(top+lobby)/2,.31,.3,top-lobby,.49,cap);
    const depth=front?3.1:(west&&b.lift ? .24 : 1.05);
    band(m,lobby-.4,depth/2,l,.8,depth,bronze);
    band(m,lobby-.74,depth+.08,l,.12,.16,brass);
    if(main&&(front||west)){
      const bays=Math.round(l/2.8),pitch=l/bays;
      for(let j=0;j<bays;j++)
        band((j+.5)*pitch,lobby-.36,depth+.022,pitch-.035,.625,.044,
          ['#cc8147','#db9452','#d58a48','#c77c46'][j%4]);
      band(m,lobby-.665,depth+.062,l,.04,.055,'#ffcf79');
    }
    if(b.lift&&front){
      band(-.022,lobby-.36,depth/2,.044,.625,depth,'#de9351');
      band(-.04,lobby-.735,depth/2,.08,.13,depth,'#ffc873');
    }
    if(b.lift)return;
  }
  const head=lobby-.8;
  const corner=b.campusArt.edge>=0&&(front||west);
  if(corner)pierpointGlass({p,band},b.campusArt.lobbyOnly?{...kit,wall:base+b.campusArt.roofLevel}:kit,l,front,pane);
  for(let j=0;j<n;j++){
    const a=j*w;
    if(corner&&(front||j>=n-15))continue;
    if(lane){
      face(a+.06,a+w-.06,base-.45,3.65,j%2?'#557e90':'#7498a2');
      face(a+.06,a+w-.06,base+3.2,head-base-3.2,'#94b9c1');
      band(a+.05,base+2,.29,.11,4.8,.25,bronze);
      band(a+w/2,base+3.2,.28,w,.1,.12,cap);
    }else face(a+.06,a+w-.06,base-.45,head-base+.45,j%4?'#213541':'#455560');
  }
  if(south&&l>14){
    // Paired splayed supports behind the Warriors Way fascia.
    for(let a=4;a<l-7;a+=7)for(const s of [-1,1]){
      const c=a+s*1.65;
      quad(p(c-.2,base-.2,.38),p(a+s*.22-.2,head,.38),p(a+s*.22+.2,head,.38),p(c+.2,base-.2,.38),'#6b6160');
    }
  }
  if(!front)return;
  // Continue the Pierpoint lining past the recessed storefront to the
  // original Third Street corner. Only the upper shell owns the end cap.
  const over=b.campusArt.walk||0;
  const lining=(d,h,depth,t)=>band(m-over/2,head-h/2,d,l+over,h,depth,t);
  // Bronze returns frame a reflective strip next to the outer slats.
  lining(.84,.085,1.2,'#b8c4be');
  for(const d of [.3,1.43])lining(d,.14,.19,'#f9b851');
  for(let j=0;j<10;j++)lining(1.62+j*.145,.155,.112,j%3?'#edac5a':'#ffda86');
  for(let j=1;j<16;j++)band(j*l/16,head-.14,1.66,.036,.029,2.76,'#664737');
  band(m,base+2,.15,6.2,4,.14,'#865c3c');
  for(let j=0;j<4;j++){
    const a=m+(j-1.5)*1.39;
    band(a,base+1.7,.46,1.3,3.4,.14,j%2?'#97b8b9':'#648b92');
    band(a+(j%2?-.49:.49),base+1.28,.63,.065,1.04,.12,cap);
  }
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:5.56,primary:true});
}


// Pierpoint Lane, westward view, Santiago Mejia / SF Chronicle, 4 May 2021.
// https://www.sfchronicle.com/local/article/Uber-delivers-a-surprise-San-Francisco-s-16146203.php
// Bronze stairs on the north terrace are distinct from 1515's south-side lobby.
// The glass is an open framework in front of a shallow, shaded reveal. No
// transparent material sorting, private interiors or cuts in the collision rim.
function pierpointGlass({band,p},kit,l,front,pane){
  const {base,wall,quad,tri}=kit;
  const width=front?l:l*Math.min(1,15/Math.round(l/1.6)),start=l-width;
  const n=front?24:14,w=width/n,mid=l/2;
  const pale='#ffdf9f',bronze='#ae7148',dark='#343e47';
  const panel=(a,c,y,h,d,t)=>quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  for(let j=0;j<n;j++){
    const a=start+j*w,c=a+w;
    if(front&&j>=10&&j<14)continue;
    // Pale floor and overhead returns recede to the back of the glass.
    panel(a,c,base-.6,3.88,.105,pane(2,['#507581','#709497','#66838c','#415d67'][j%4]));
    panel(a,c,base+3.28,1.12,.105,j%3?'#a47b55':'#d4ab72');
    quad(p(a,base+.09,.13),p(c,base+.09,.13),p(c,base+.09,.74),p(a,base+.09,.74),'#bea886');
    band(a+w*.5,base+3.76,.24,w*.75,.085,.14,pale);
    if(j%3===1)band(a+w*.28,base+1.92,.33,.21,4.24,.22,'#dfc19b');
    // Short angled glints leave an unobstructed view between the posts.
    const y=base+2.45+(j%3)*.18;
    tri(p(a+.06,y,.57),p(a+.06,base+3.26,.57),p(c-.08,base+3.26,.57),pane(3,'#abc9cb',24));
    band(a+.05,base+1.96,.66,.09,4.84,.14,dark);
    band(a+w/2,base+3.32,.66,w,.1,.14,bronze);
  }
  if(!front)return;
  // Secondary shadow boxes behind the fins, between bridge landings.
  for(const f of [0,1,3]){
    const y=base+5.2+f*(wall-base-5.82)/5;
    for(const j of [1,5,10,14,20]){
      band(j*w,y+.78,.3,w*1.8,.14,.19,'#663e32');
      band(j*w,y+1.73,.32,w*1.8,.07,.12,'#efd8b2');
      for(const side of [-1,1])band((j+side*.85)*w,y+1.25,.31,.065,.92,.09,bronze);
    }
  }
  for(const s of [-1,1]){
    band(mid+s*3.2,base+2,.53,.19,4.8,.92,bronze);
    band(mid+s*2.95,base+1.72,.55,.21,3.46,.22,pale);
    // A narrow planted margin only, outside the door and the lane.
    const a=mid+s*10;
    band(a,base+.09,.48,7,.46,.85,'#a69a82');
    // Cast seat ends stay inside the existing planted margin.
    for(const end of [-1,1]){
      band(a+end*2.7,base+.385,.48,1.6,.13,.85,'#e3d5bc');
      band(a+end*2.7,base+.295,.9,1.54,.05,.025,'#675748');
    }
    band(a,base+.34,.48,3.78,.09,.74,'#445847');
    for(let j=0;j<24;j++){
      const t=a-1.66+j*.144,y=base+.64+.27*Math.sin(j*2.1)**2;
      for(const d of [-1,1])tri(p(t-.19,base+.34,.8),p(t+d*.23,y,.58+d*.16),
        p(t+.2,base+.34,.71),d>0?'#94a959':'#587c57');
    }
  }
}

// Register against the actual mapped private stair, never the public lane.
// OpenFreeMap 14/2621/6333. Tread count and bronze rail height are estimates.
function terraceSteps(data,frame){
  const [ox,oz]=frame.position(37.76982,-122.3885);
  for(const cell of data.cells.values())for(const seg of cell.roads){
    const route=seg[7];
    if(route?.kind!=='steps'||route.path.length!==2)continue;
    const [[x,z],[u,v]]=route.path;
    if(Math.hypot(x-ox-25.02,z-oz+14.63)>1||Math.hypot(u-ox-12.28,v-oz+13.69)>1)continue;
    cell.sites.push({kind:'monument',x,z,u,v,draw:bronzeSteps});
    return;
  }
}

function bronzeSteps({x,z,u,v},ground,kit,store,offset){
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const {band,p,yaw}=surface(x,z,dx,dz,kit),foot=ground(x,z)+.1;
  if(!Number.isFinite(foot))return;
  const step=(l-1.9)/32,rise=.17;
  function slab(a,y,w,h){
    band(a,y-h/2,0,w,h,2.28,'#b99572');
    const [cx,,cz]=p(a,y,0);
    if(store)store.add(solid(offset.x+cx,offset.z+cz,w/2,1.14,yaw,offset.y+y-h,offset.y+y,'roof'));
  }
  for(let i=0;i<32;i++)slab((i+.5)*step+(i>=16?.95:0),foot+(i+1)*rise,step,.34);
  for(let k=1;k<=2;k++)slab(k*(16*step+.95)-.475,foot+k*16*rise,.95,.34);
  // Support the landing above the existing narrow approach.
  for(const d of [-.88,.88])band(l-.45,foot+2.39,d,.23,5.45,.23,'#674238');
  for(const s of [-1,1]){
    for(let k=0;k<2;k++){
      const a=k*(16*step+.95),c=a+16*step,y=foot+k*16*rise,h=y+16*rise;
      const run=(lo,hi,d,t)=>kit.quad(p(a,y+lo,d),p(a,y+hi,d),p(c,h+hi,d),p(c,h+lo,d),t);
      run(-.38,1,s*1.16,'#995631');
      run(-.38,1,s*1.1,'#76432f');
      run(1.04,1.12,s*1.15,'#e8c592');
      band(c+.475,h+.31,s*1.14,.95,1.38,.1,'#995631');
    }
  }
}


// Third St's covered walk widens from 12 ft to 21 ft 6 in.
// https://sfplanning.s3.amazonaws.com/commissions/cpcpackets/2008.0850OFA-02%20UBER.pdf#page=5
// Keep the four upper corners and landing positions. Only the street-level
// west wall steps back. The lower roof surfaces are quantized approximations
// of the surveyed relief, not an atrium extending to street level.
function thirdVolumes(data,h){
  const outer=h.rim[0],art=h.campusArt,i=art.edge;
  if(h.rim.length!==1||outer.length!==4||art.reverse)return;
  const [a,b,c,d]=outer.map((_,k)=>outer[(k+i)%4]);
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]),length=Math.hypot(d[0]-a[0],d[1]-a[1]);
  if(b[0]-a[0]<43||width>47||d[1]-a[1]<80||length>86)return;
  const cell=[...data.cells.values()].find(p=>p.houses.includes(h));
  if(!cell)return;
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const at=(u,v)=>mix(mix(a,b,u/width),mix(d,c,u/width),v/length);
  const walk=9.5*.3048,soffit=4.4,roof=32.6;
  const ground=outer.slice();
  ground[i]=at(walk,0);
  ground[(i+3)%4]=at(walk,length);
  const [x,z]=at((walk+width)/2,0);
  const anchor={x,z};
  const cut=(u,v,r,s)=>[at(u,v),at(u,s),at(r,s),at(r,v)];
  const common={x:h.x,z:h.z,anchor,shape:'flat',tiered:true,unknown:false,
    pitched:false,part:'band',levels:1,colour:h.colour,metadata:h.metadata};
  let lift=soffit;
  const tier=(height,holes,tile)=>{
    const first=lift===soffit;
    const area=holes.reduce((s,[u,v,r,t])=>s+(r-u)*(t-v),0);
    cell.houses.push({...common,height,lift,tile,size:h.size-area,
      rim:[outer,...holes.map(rect=>cut(...rect))],
      campusArt:{edge:i,materials:art.materials,wall:first?upper:reveal}});
    lift=height;
  };
  tier(27.1,[],'#847f73');
  tier(28.5,[[10,19,28,24]],'#999486');
  tier(29.6,[[10,19,28,29]],'#919b92');
  tier(30.7,[[10,19,28,33]],'#818b85');
  tier(roof,[[10,19,28,37]],'#aaa9a4');
  Object.assign(h,{anchor,rim:[ground],height:soffit,levels:1,size:h.size-walk*length,
    campusArt:{...art,lobbyOnly:true,walk,roofLevel:roof}});
  // Only the first upper part paints the continuous skin. Each higher part
  // owns its collision ring, roof surface and the exposed inside of the cut.
  function upper(part,kit){
    const base=kit.base-soffit;
    thirdWall({...part,levels:6},{...kit,base,wall:base+roof});
    if(kit.i!==(i+3)%4)return;
    // Third Street soffit, SHoP project photo 007. Approximate the
    // mirrored recess with folded cheeks below the intact slab.
    const pt=(u,v,h)=>{const [x,z]=at(u,v);return [x,kit.base-h,z]};
    const strip=(u,r,h,t,paint,start=0,end=length)=>
      kit.quad(pt(u,start,h),pt(r,start,t),pt(r,end,t),pt(u,end,h),paint);
    strip(0,1.42,.025,.025,'#503729');
    for(let j=0;j<10;j++){
      const u=.025+j*.14;
      strip(u,u+.106,.128,.128,j%3?'#e6a557':'#ffcb7d');
      strip(u+.106,u+.106,.128,.025,'#92603a');
    }
    strip(1.42,1.76,.13,.035,'#f8b14b');
    strip(walk-.44,walk,.035,.13,'#ffcf81');
    const bays=Math.round(length/2.8),pitch=length/bays;
    for(let j=0;j<bays;j++){
      const v=j*pitch;
      strip(1.76,walk-.44,.035,.035,j%3?'#b9c9c7':'#e1d5ba',v,v+pitch);
      strip(0,walk,.14,.14,'#644535',v,v+.036);
      strip(.61,.8,.134,.134,'#473627',v+1,v+1.21);
      strip(.65,.76,.138,.138,'#fff2bb',v+1.04,v+1.17);
    }
  }
  function reveal(part,kit){
    if(!kit.courtyard)return;
    const {x,z,u,v,l,wall,base}=kit;
    const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
    band(l/2,wall-.1,.1,l,.18,.2,'#b4aa99');
    for(let j=1;j<l-1;j+=2)band(j,(wall+base)/2,.11,.09,wall-base,.13,'#909896');
  }
}

// Mission Bay Block 26, 1455 Third, north of Pierpoint. SF Planning
// 2008.0850OFA-02, SHoP sheets 39-40 (west and south). OpenFreeMap
// z14/2621/6333: bind only the visible 59.6 x 29.8 m tower. The wider
// hide_3d envelope shares its two west corners but is not a second tower.
function pierpointTower(data,frame){
  const corners=[[37.77015076,-122.38921881],[37.77018893,-122.38854289],
    [37.76992178,-122.38851607],[37.76988362,-122.38919199]]
    .map(([lat,lon])=>frame.position(lat,lon));
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.lift||h.model||h.part||h.campusArt||h.height!==54||h.rim.length!==1)continue;
    const r=h.rim[0];
    if(r.length!==4||!corners.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<1)))continue;
    Object.assign(h,{levels:11,unknown:false,pitched:false,tiered:true,shape:'flat',
      colour:'#263945',metadata:{...h.metadata,'building:material':'glass'},
      campusArt:{wall:towerWall,reverse:winding(r)<0}});
    const [[x,z],,,[u,v]]=corners;
    const length=Math.hypot(x-u,z-v),dx=(x-u)/length,dz=(z-v)/length;
    // Match the exact local axes of towerWalk. The grass patch samples on
    // a coarser grid, so allow half a blade cell at the outer boundary.
    data.mask.paving=(px,pz)=>{
      const a=(px-u)*dx+(pz-v)*dz,d=(px-u)*dz-(pz-v)*dx;
      return (a>=-.55&&a<=length+.55&&d>=-.55&&d<=3.8)||
        (a>=-7.55&&a<=.55&&d>=-18.55&&d<=3.8);
    };
    cell.sites.push({kind:'monument',x:u,z:v,u:x,v:z,draw:towerWalk,
      art:{id:'sf-pierpoint-ichiren',x:u+dx*artA+dz*artD,z:v+dz*artA-dx*artD,radius:1.5}});
    return;
  }
}

// Local +a runs north from the SW corner on Third and west on Pierpoint.
// The mapped solid backs the reveals. Muted panes sit behind projecting
// transoms, bronze pressure caps and the occasional folded vent frame.
function towerWall(b,kit){
  let {x,z,u,v}=kit;
  const {wall,base,l,quad,courtyard}=kit;
  if(courtyard)return;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,{p,band}=surface(x,z,dx,dz,kit);
  const west=dz<-.94,south=dx<-.94,commons=west||south;
  const n=Math.round(l/1.49),w=l/n,m=l/2;
  const bronze='#986748',rim='#d6ae7b',iron='#35434a';
  const floor=base+5.08,top=wall-.54,step=(top-floor)/11;
  const panel=(a,c,y,h,d,t)=>quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  // Ten occupied levels above the storefront, then the mechanical screen.
  for(let k=0;k<11;k++){
    const y=floor+k*step;
    band(m,y+.11,.22,l,.22,.38,iron);
    band(m,y+.235,.406,l,.055,.07,rim);
    for(let j=0;j<n;j++){
      const a=j*w+.05,c=(j+1)*w-.05,f=1-(j+.5)/n;
      // Staggered projecting glass boxes on the two Commons elevations.
      const bay=west?((k<3&&f>.7)||(k>=7&&k<=9&&f>.12&&f<.37)||
        (k>=6&&k<=8&&f>.52&&f<.69)):
        south&&((k<2&&f<.23)||(k>=5&&k<7&&f>.21&&f<.34)||
          (k>=6&&k<9&&f>.44&&f<.59)||(k>=8&&f>.82));
      const d=bay?.365:.075;
      panel(a,c,y+.24,step-.26,d,bay?'#8ba6ae':commons?'#577483':'#516d7e');
      if(bay){
        for(const edge of [a,c])quad(p(edge,y+.24,.08),p(edge,y+step,.08),
          p(edge,y+step,d),p(edge,y+.24,d),'#42555e');
      }
    }
    if(!commons)continue;
    // Inner wood screens stop short of the two bridge arrivals.
    const run=west?(k<3?[.32,.99]:k===3?[.63,1]:k>=7?[.34,.48]:[.63,.98]):
      k===2?[0,.7]:k===3?[0,.49]:k===4?[0,.26]:k===9?[.58,.76]:null;
    if(run)for(let t=1;t<14;t++)
      panel(l*run[0],l*run[1],y+.19+t*(step-.25)/14,.09,.16,'#b88760');
    if(south&&k>=3&&k<=6){
      const a=l*(.86-(k-3)*.215),c=a-l*.17;
      // Inclined cherry stringer, landing and guard inside the outer grid.
      for(const h of [0,1.04]){
        const size=h?.07:.27;
        quad(p(a,y+h,.29),p(a,y+h+size,.29),p(c,y+step+h+size,.29),p(c,y+step+h,.29),'#cf8951');
      }
      band(c-l*.0225,y+step,.29,l*.045,.18,.16,bronze);
    }
    for(let j=west?1:3;j<n-2;j+=8){
      if(k===2||k===4||k===10)continue;
      const a=j*w,c=a+2*w,h=y+step-.18;
      band(a+w,h,.47,w*2,.11,.3,bronze);
      for(const s of [a,c])quad(p(s-.045,y+.34,.71),p(s+.045,y+.34,.71),p(s+.045,h,.45),p(s-.045,h,.45),rim);
      band(a+w,y+.34,.71,w*2,.1,.1,rim);
    }
  }
  for(let j=0;j<=n;j++){
    const a=j*w;
    band(a,(floor+top)/2,.29,.105,top-floor,.54,commons?bronze:iron);
    if(commons)band(a,(floor+top)/2,.575,.085,top-floor,.045,rim);
  }
  band(m,wall-.27,.22,l,.54,.58,bronze);
  if(commons)band(.06,(floor+top)/2,.34,.36,top-floor,.7,rim);

  const head=floor-.68,reach=commons?1.9:.48;
  band(m,head+.34,reach/2,l,.68,reach,bronze);
  band(m,head+.08,reach,l,.16,.1,'#edb969');
  if(commons)for(let j=0;j<11;j++)
    band(m,head-.04,.25+j*.15,l,.08,.112,j%3?'#da9855':'#f9ce80');
  if(west)band(-reach/2,head+.34,reach/2,reach,.68,reach,bronze);
  for(let j=0;j<n;j++){
    const a=j*w;
    const door=west&&(j===1||j===2);
    panel(a+.055,a+w-.055,base-.65,3.86,.08,door?'#56717b':'#375564');
    panel(a+.055,a+w-.055,base+3.21,head-base-3.21,.09,'#748d90');
    band(a,base+1.91,.21,.095,4.95,.28,door?rim:iron);
    if(door){
      band(a+w/2,base+.14,.23,w,.28,.15,bronze);
      band(a+(j===1?w-.16:.16),base+1.35,.39,.055,1.25,.11,rim);
    }
    if(commons&&j%4===0)band(a+w*.5,head-.085,1.15,.65,.045,.13,'#ffedbd');
    if(south&&j>n*.53&&j<n-3)for(let t=0;t<5;t++)
      band(a+(t+.5)*w/5,base+1.98,.32,.086,4.72,.25,t%2?bronze:'#bd8658');
  }
  band(m,base+3.21,.21,l,.1,.26,bronze);
  band(m,base+.055,.14,l,.11,.23,iron);
}

const artA=-4.55,artD=-6.45;
// Join the Third St frontage to the Pierpoint approach in the same local
// frame. Negative a goes south, negative d goes east. Keep the bend flush.
function towerWalk({x,z,u,v},ground,kit,store,offset){
  const l=Math.hypot(u-x,v-z),{p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const at=(a,d)=>{const [x,,z]=p(a,0,d);return [x,ground(x,z)+.065,z]};
  const path=(a0,a1,d0,d1,rows,cols)=>{
    for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
      const a=a0+j*(a1-a0)/rows,c=a0+(j+1)*(a1-a0)/rows;
      const d=d0+k*(d1-d0)/cols,e=d0+(k+1)*(d1-d0)/cols;
      const corners=[at(a,d),at(c,d),at(c,e),at(a,e)];
      if(corners.every(q=>Number.isFinite(q[1])))kit.quad(...corners,['#bcb6a9','#c9c3b7','#ccc7bc','#c6bfb3'][(j+2*k)%4]);
    }
  };
  path(0,l,0,3.25,24,4);
  path(-7,0,-18,3.25,7,20);
  for(const a of [9,20]){
    const y=at(a,.48)[1];
    if(!Number.isFinite(y))continue;
    for(const side of [-1,1])band(a+side*1.12,y+.17,.52,.24,.45,.56,'#968d7e');
    for(let j=0;j<6;j++)band(a,y+.42,.26+j*.104,3,.095,.086,j%2?'#bb8354':'#946141');
  }
  ichiren(p,band,at,kit,store,offset);
}

export function ichiren(p,band,at,kit,store,offset){
  // Masako Miki, Ichiren-Bozu (2020), Henrik Kam's view from the plaza.
  // https://jessicasilvermangallery.com/wp-content/uploads/2024/07/2021-November_Miki_Art-Plugged.pdf#page=6
  // Stylized estimate. Keep the west door and the centre of the lane free.
  const [cx,grade,cz]=at(artA,artD);
  if(!Number.isFinite(grade))return;
  band(artA,grade+.03,artD,2.12,.33,2.65,'#aaa59f');
  band(artA,grade+.21,artD,2.16,.12,2.69,'#dad6cc');
  const profile=[[0,.39,0],[.16,.56,-.04],[.51,.8,-.11],[.89,.84,-.17],[1.24,.72,-.19],
    [1.54,.46,-.11],[1.72,.44,.04],[2.13,.71,.17],[2.53,.77,.23],[2.89,.62,.21],
    [3.16,.36,.12],[3.36,.4,-.02],[3.71,.61,-.13],[4.05,.65,-.16],[4.36,.52,-.13],
    [4.62,.29,-.04],[4.81,.38,.07],[5.08,.44,.11],[5.3,.36,.12],[5.46,.21,.1],[5.52,0,.09]];
  let last;
  for(const [h,r,lean] of profile){
    const ring=Array.from({length:16},(_,i)=>{
      const t=i*Math.PI/8;
      return p(artA+lean*.53+Math.cos(t)*r*.91,grade+.27+h,artD+lean+Math.sin(t)*r);
    });
    if(last)for(let j=0;j<16;j++){
      const k=(j+1)%16;
      // A narrow tonal range makes the lobes readable in night lighting.
      const shade=['#166acf','#1977d8','#2482dd','#398ee2','#247bd2','#1768c2','#1056b2','#0a50aa'][j>>1];
      kit.quad(last[j],last[k],ring[k],ring[j],shade);
    }
    last=ring;
  }
  if(store&&offset)store.add(round(offset.x+cx,offset.z+cz,.84,offset.y+grade-.12,offset.y+grade+5.79,'thing'));
}


// 1560 Third Street, UCSF Mission Bay Housing East. Hand-marked crowns in
// metres east/south of the capture centre, estimated height and diameter.
// The three broad crowns can each span several stems. Species unknown.
function hearstCanopies(data,frame,key){
  const [ox,oz]=frame.position(37.7690864,-122.38975525);
  const scale=frame.span*16384/(40075016.686*Math.cos(37.7690864*Math.PI/180));
  for(const [east,south,height,width] of [
    [23.686,-4.314,12.6,3.1],[23.911,-11.433,8,6.3],
    [22.704,-16.441,12.5,3.3],[22.578,-23.785,7.7,7.3],
    [21.421,-30.385,12.1,3.6],[21.116,-37.883,7.6,5.8],
    [20.778,-42.453,12.4,3.5]
  ]){
    const x=ox+east*scale,z=oz+south*scale,cell=data.cells.get(key(x,z));
    if(!cell)continue;
    let occupied=false;
    for(const part of data.cells.values()){
      if(part.trees.some(([u,v,,p])=>(p?.kind??p)!=='shrub'&&(x-u)**2+(z-v)**2<12.25)){
        occupied=true;break;
      }
    }
    if(occupied)continue;
    // Match plants.js pivot heights and crown.js maximum radii. Keep the
    // stem fixed, narrowing only for facade clearance. Street acceptance
    // still checks the path, carriageway, rail, deck and adjacent walls.
    const tall=height>10,radius=tall?3.27:3.37;
    for(const fraction of [1,.8,.6]){
      const spread=width*.5*fraction/radius;
      if(!data.treeFits(x,z,radius*spread+.45))continue;
      cell.trees.push([x,z,'mapped',{kind:tall?'tree_round_b':'tree_round_a',
        spread,rise:(height+.085)/(tall?9.18:7.02),tint:tall?'#557c4e':'#466e4c',
        footwayRadius:Math.max(.2,.75*spread)+.2}]);
      break;
    }
  }
}

// 1560 Third. Hand-authored street elevation on the eight-corner mapped shell.
// Keep the full private viewer's reviewed plan when its registry is available.
// Bay spacing, back elevation, lower glazing and crown thickness are estimates.
function hearstExterior(data,frame){
  if(frame.original)return;
  const [ox,oz]=frame.position(37.7690864,-122.38975525);
  const scale=frame.span*16384/(40075016.686*Math.cos(37.7690864*Math.PI/180));
  const corners=[[2.36,-43.43],[11.33,-44.37],[10.86,-47.21],[17.47,-47.68],
    [21.24,3.30],[14.16,4.25],[14.16,-.47],[5.66,.47]];
  if(!Number.isFinite(scale)||scale<=0)return;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.authored||h.campusArt||h.rim.length!==1)continue;
    const r=h.rim[0];
    if(r.length!==8||!corners.every(([a,b])=>r.some(([x,z])=>
      Math.hypot(x-ox-a*scale,z-oz-b*scale)<.85)))continue;
    Object.assign(h,{levels:14,height:44.18,colour:'#adb7c4',tile:'#747e85',
      shape:'flat',tiered:true,unknown:false,pitched:false,fittings:[],
      campusArt:{wall:hearstWall,reverse:winding(r)<0}});
    return;
  }
}

function hearstWall(b,kit){
  const {base,wall,l,quad}=kit;
  if(kit.courtyard)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,{p,band}=surface(x,z,dx,dz,kit);
  const east=dz>.95&&l>45,west=dz<-.95&&l>40;
  const pale='#d3d4cf',metal='#adb7c4',dark='#364957';
  const panel=(a,y,w,h,d,c)=>quad(p(a-w/2,y-h/2,d),p(a-w/2,y+h/2,d),
    p(a+w/2,y+h/2,d),p(a+w/2,y-h/2,d),c);
  const pane=(a,y,w,h)=>{
    panel(a,y,w+.14,h+.14,.095,dark);
    panel(a,y,w,h,.108,'#516376');
    panel(a,y-h*.32,w,h*.05,.115,'#8394a0');
  };
  const H=wall-base;
  panel(l/2,base+H/2,l,H,.025,east||west?metal:pale);
  band(l/2,wall-.15,.09,l,.30,.18,pale);
  if(!east&&!west){
    if(l>8)for(let j=0;j<5;j++)pane(l*.5,base+9+j*6.1,1.25,1.56);
    return;
  }
  const step=(H-7.56)/12;
  if(west){
    for(let j=0;j<12;j++)for(let k=0;k<9;k++)
      pane((k+.5)*l/9,base+7.4+j*step,1.65,1.55);
    return;
  }
  // Along Third the facade runs from north to south. Station distances
  // on the artist elevation were taken from the southern end.
  const at=a=>l*(1-a/51.12);
  panel(l/2,base+3.2,l,6.4,.052,'#5b6771');
  for(let k=0;k<16;k++)pane(at(11+2*k),base+3.1,1.8,5.4);
  for(let j=0;j<13;j++){
    const y=base+8.66+j*step;
    pane(at(4.2),y,2.7,1.3);
    for(const center of [15.25,26.25,37.25])
      for(const du of [-2.58,-.83,.83,2.58])pane(at(center+du),y,1.5,1.4);
  }
  for(const a of [1.15,7.16,44.78,47.52,50.26]){
    const w=a<8?2.13:Math.min(2.74,(51.12-a)*2);
    band(at(a),base+H/2,.13,w,H,.25,pale);
  }
  for(const a of [9.25,20.4,32.25,43.08])band(at(a),base+H/2,.087,.26,H,.17,'#687886');
  band(l/2,base+6.38,.19,l,.24,.38,pale);
  // Six open bays above the roof. Light passes through the frame.
  for(const a of [9.82,15.37,20.84,26.22,31.81,37.33,42.75]){
    for(const d of [-.81,-6.88])band(at(a),wall+1.41,d,.62,2.84,.70,pale);
    band(at(a),wall+3.13,-3.845,.66,.62,6.1,pale);
  }
  for(const d of [-.81,-6.88])band(at(25.2),wall+3.13,d,l*.968,.62,.76,pale);
  for(const a of [4.97,46.55])band(at(a),wall+1.41,-3.78,a<10?9.05:6.9,2.84,6.55,pale);
}
