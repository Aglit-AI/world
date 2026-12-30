import {worldDate} from '../calendar.js';
// Miyamasu Mitake Shrine, Shibuya. Miyamasuzaka entrance and raised court.
// © OpenStreetMap contributors, ODbL. Way 511272100 and path 511272094.
// https://nishimagome.link/2022/10/14/miyamasumitake-jinjya/
// https://www.jinjyagoshuin.com/entry/miyamasumitake
// Estimate shaft and tie proportions from the two frontal approaches.
// Keep both columns on the streamed street grade, independent of the
// terrace above the stairs. No gate leaf or solid across the passage.
import {ShapeUtils,Vector2,CanvasTexture,Mesh,MeshLambertMaterial,PlaneGeometry,SRGBColorSpace} from 'three';
import {streetCrown} from '../shibuyaCrossings.js';
import {handmade,preserved} from '../handmade.js';
import {box as solid,round} from '../../../../mechanics/climb/solids.js';

const id='Q106852577';
const granite=['#a9a69a','#aca99e','#a6a396','#a8a499','#b0ac9f','#a4a296'];

export function apply(data,frame,key,i,j){
  if(i!==14550||j!==6452)return;
  const [ax,az]=frame.position(35.6599154,139.7038539);
  const [bx,bz]=frame.position(35.6599230,139.7038817);
  const span=Math.hypot(bx-ax,bz-az);
  if(!(span>2.5&&span<2.8))return;
  const c=(bx-ax)/span,s=(az-bz)/span;
  // Centre the opening on way 511272094. Its intersection with the
  // post axis is 10.45 cm west of the midpoint, inside one tile pixel.
  // This keeps the eastern foot clear of the simplified CR VITE wall.
  const [px,pz]=frame.position(35.6598659,139.7038954);
  const [qx,qz]=frame.position(35.6599987,139.7038235);
  const t=((ax-px)*s+(az-pz)*c)/((qx-px)*s+(qz-pz)*c);
  if(!(t>0&&t<1))return;
  const x=px+(qx-px)*t,z=pz+(qz-pz)*t;
  const half=span/2;
  const part=data.cells.get(key(x,z));
  if(!part)return;
  let left=-2.22,right=2.22;
  // The right end nearly meets the adjacent shop wall. Trim against the
  // actual facade, including slightly simplified vector-tile outlines.
  for(const cell of data.cells.values()){
    if(cell.sites.some(t=>t.shrine===id||t.kind==='monument'&&Math.hypot(t.x-x,t.z-z)<.65))return;
    for(const house of cell.houses){
      if(house.lift||house.hidden||house.planOnly)continue;
      for(const ring of house.rim||[]){
        let prev=ring.at(-1);
        for(const point of ring){
          const a=(prev[0]-x)*s+(prev[1]-z)*c,b=(point[0]-x)*s+(point[1]-z)*c;
          if((a>0)!==(b>0)){
            const t=a/(a-b);
            const u=(prev[0]-x+(point[0]-prev[0])*t)*c-(prev[1]-z+(point[1]-prev[1])*t)*s;
            if(u>0)right=Math.min(right,u-.04);
            else left=Math.max(left,u+.04);
          }
          prev=point;
        }
      }
    }
  }
  if(left> -half-.175||right<half+.175)return;
  torii(part,1,x,z,c,s,half,left,right);
  ascent(data,part,frame,qx,qz);
}

function torii(part,index,x,z,c,s,half,left,right,level){
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],yaw=Math.atan2(s,c);
  const timber=index===3,upper=index>1,material=timber?'wood':'stone';
  const palette=timber?['#8c7766','#957f70','#867161','#937d6c','#8b7465','#998374']:granite;
  const radius=timber?.103:index===2?.175:.166;
  const plinth=timber?.305:.398;
  for(const side of [-1,1]){
    const u=side*half,[a,b]=at(u,0);
    const r=upper?plinth:radius;
    const ring=timber?[at(u-r,-r),at(u+r,-r),at(u+r,r),at(u-r,r)]:
      Array.from({length:16},(_,n)=>at(u+r*Math.cos(n*Math.PI/8),r*Math.sin(n*Math.PI/8)));
    part.sites.push({...handmade,id:id+'-torii-'+index+'-'+(side<0?'west':'east'),shrine:id,
      kind:'monument',type:'torii',x:a,z:b,ring,draw(site,ground,{box,tri,quad},store,offset){
        const foot=upper?level(ground):ground(a,b);
        const base=upper?foot:Math.max(ground(...at(-half,0)),ground(...at(half,0)));
        const head=base+(timber?2.98:upper?3.75:3.52),tie=head-(timber?.48:upper?.72:.59);
        const P=(u,h,v)=>[x+u*c+v*s,h,z-u*s+v*c];
        function beam(lo,hi,h,w,d,tint){
          const [px,pz]=at((lo+hi)/2,0);
          box(px,h,pz,hi-lo,w,d,yaw,tint);
          if(store&&offset)store.add(solid(offset.x+px,offset.z+pz,(hi-lo)/2,d/2,yaw,
            offset.y+h-w/2,offset.y+h+w/2,'wall',{material}));
        }
        // Circular stone shaft, slightly tapered, with a dark foot and
        // narrow arris at the head. Use a single round contact per shaft.
        if(timber){
          box(a,foot+.15,b,2*r,.3,2*r,yaw,'#c1beb4');
          if(store&&offset)store.add(solid(offset.x+a,offset.z+b,r,r,yaw,
            offset.y+foot,offset.y+foot+.30,'wall',{material:'stone'}));
        }
        if(index===2&&store&&offset)store.add(round(offset.x+a,offset.z+b,r,
          offset.y+foot,offset.y+foot+.29,'wall',{material:'stone'}));
        const profile=timber?[[foot+.298,radius],[foot+.42,radius],[head-.08,.098]]:
          upper?[[foot,r],[foot+.245,r],[foot+.29,r-.04],[foot+.29,radius],[head-.11,.16]]:
          [[foot-.23,.166],[foot+.04,.166],[foot+.065,.156],[head-.18,.139],[head-.09,.139]];
        const steps=20;
        for(let n=0;n<steps;n++){
          const angle=n*2*Math.PI/steps,next=(n+1)*2*Math.PI/steps;
          const shaft=([h,r],q)=>P(u+r*Math.cos(q),h,r*Math.sin(q));
          for(let m=1;m<profile.length;m++){
            const l=profile[m-1],r=profile[m];
            quad(shaft(l,angle),shaft(r,angle),shaft(r,next),shaft(l,next),
              m===1&&!upper?'#777569':palette[(n*7+m)%palette.length]);
          }
        }
        if(store&&offset)store.add(round(offset.x+a,offset.z+b,radius,
          offset.y+profile[0][0],offset.y+head-.075,'wall',{material}));
        if(side>0)return;
        beam(-half+.08,half-.08,tie,timber?.137:upper?.28:.245,timber?.11:.17,timber?'#877360':'#a6a399');
        // Straight cylindrical kasagi, with bevels and sealed ends.
        const cap=timber?.126:upper?.185:.166;
        const sections=[[left,cap-.018],[left+.018,cap],[right-.018,cap],[right,cap-.018]];
        const end=([u,r],q)=>P(u,head+r*Math.cos(q),r*Math.sin(q));
        for(let n=0;n<steps;n++){
          const q=n*2*Math.PI/steps,t=(n+1)*2*Math.PI/steps;
          for(let m=1;m<sections.length;m++){
            const a=sections[m-1],b=sections[m];
            quad(end(a,q),end(a,t),end(b,t),end(b,q),palette[(n+2*m)%palette.length]);
          }
          tri(P(left,head,0),end(sections[0],t),end(sections[0],q),timber?'#705845':'#969284');
          tri(P(right,head,0),end(sections[3],q),end(sections[3],t),timber?'#705845':'#969284');
        }
        if(store&&offset){
          const [px,pz]=at((left+right)/2,0);
          store.add(solid(offset.x+px,offset.z+pz,(right-left)/2,cap,yaw,
            offset.y+head-cap,offset.y+head+cap,'wall',{material}));
        }
      }});
  }
}

// OSM 511272096/7/9 and 155797255. The shrine shares a podium with
// the commercial hall. Heights and flight split are photographic estimates.
// https://tokyo360photo.com/miyamasu-shrine
// https://goshuindo.com/blog/entry/2022/06/7.html
function ascent(data,part,frame,x,z){
  const [tx,tz]=frame.position(35.6601493,139.7037439);
  const length=Math.hypot(tx-x,tz-z);
  if(Math.abs(length-18.245)>.4)return;
  // +v is uphill (local -Z). Its x component is -sin(yaw).
  const c=(z-tz)/length,s=(x-tx)/length,yaw=Math.atan2(s,c);
  const at=(u,v)=>[x+c*u-s*v,z-s*u-c*v];
  const rise=.16,top=52*rise;
  // Match all corners of the five plain OFM outlines. Leave a changed
  // site for review rather than move another artist's building.
  const shells=[
    [[18.272,57.616],[15.318,26.146],[4.808,27.492],[6.864,51.955],[4.252,52.02],[4.703,59.219]],
    [[-9.576,46.87],[-5.181,46.039],[-6.078,39.031],[-10.473,39.863]],
    [[-5.701,32.533],[-2.643,32.276],[-2.963,30.301],[-6.021,30.558]],
    [[-10.665,39.417],[-5.824,38.394],[-6.464,34.445],[-11.496,35.022]],
    [[-6.445,60.31],[3.875,58.519],[2.338,47.562],[-7.982,49.354]]
  ];
  const houses=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.hypot(h.x-x,h.z-z)>68)continue;
    houses.push(h);
  }
  const matches=shells.map(points=>houses.find(h=>h.rim?.length===1&&h.rim[0].length===points.length&&
    points.every(([u,v])=>{
      const [a,b]=at(u,v);
      return h.rim[0].some(([p,q])=>Math.hypot(p-a,q-b)<.38);
    })));
  if(matches.some(h=>!h||preserved(h)||h.authored||h.campusArt||h.model||h.anchor||h.lift||h.hidden||h.planOnly))return;
  for(const h of matches){
    h.anchor={x,z};
    h.lift=top;
    h.height+=top;
  }
  const edge=(index,order)=>order.map(i=>{
    const [a,b]=at(...shells[index][i]);
    return matches[index].rim[0].find(([p,q])=>Math.hypot(p-a,q-b)<.38);
  });
  const level=ground=>ground(x,z)+top;
  streetForecourt(part,at,yaw);
  eastHall(matches[0],...edge(0,[3,2]));
  meijiMarker(data,part,frame,yaw+Math.PI/2,level);
  bashoStone(data,part,...edge(3,[2,1]),level);
  juyosho(matches[1],...edge(1,[2,1]));
  chozuya(matches[2],edge(2,[0,1]));
  fudoHall(matches[3],...edge(3,[2,1]));
  memorialWalk(data,part,frame,...edge(4,[3,2]),level);
  worshipHall(matches[4],...edge(4,[3,2]),part,level);
  // OSM 511372534 and 511372535. Their axes differ from the stair.
  function gate(index,[a,b],[p,q],overhang){
    const w=Math.hypot(p-a,q-b);
    torii(part,index,(a+p)/2,(b+q)/2,(p-a)/w,(b-q)/w,w/2,-w/2-overhang,w/2+overhang,level);
  }
  gate(2,at(-1.759,30.377),at(1.605,29.913),.99);
  gate(3,at(-5.049,38.853),at(-2.49,38.347),.74);
  const west=-1.52,east=1.36,join=25;
  const court=[ [west,join],[east,join],[15.814,23.46],[18.48,58.052],[4.7,59.36],
    [-7.429,61.779],[-12.691,30.686],[-2.348,28.57],[-2.364,join] ];
  const ring=court.map(([u,v])=>at(u,v));
  const [mx,mz]=at(0,40);
  part.sites.push({...handmade,id:id+'-court',shrine:id,kind:'monument',type:'terrace',x:mx,z:mz,ring,
    draw(site,ground,{quad,tri,box,put},store,offset){
      const y=ground(x,z)+top;
      const tools={box,quad,tri,put};
      const garden=courtGarden(at,yaw,y,tools,store,offset);
      // Keep the mapped Meiji memorial (-7.5,33.169) clear. The prop
      // carries the low lateral limb between the memorial and Fudo.
      garden.bed(-9.616,33.122,1.73,1.51,.408);
      garden.hedge(-9.99,32.832,.342,.54);
      const trunk=[-9.51,33.18,.38],elbow=[-9.22,33.27,1.64],fork=[-8.46,33.44,2.14];
      garden.branch(trunk,elbow,.145,.114,true);
      garden.branch(elbow,fork,.114,.084);
      garden.branch(fork,[-7.425,33.47,2.23],.084,.056);
      garden.block(-8.32,33.444,.076,.076,0,2.125,'#92795a','wood');
      garden.block(-8.32,33.444,.22,.102,2.027,2.09,'#957957','wood');
      for(let k=0;k<8;k++){
        const t=k/7,u=-7.425-t*2.27,v=33.33+.33*Math.sin(k*2.7);
        const f=Math.min(1,Math.max(0,(-8.46-u)/.76)),g=Math.max(0,(u+8.46)/1.035);
        const from=[Math.max(-9.22,u),33.44-.17*f+.03*g,2.14-.5*f+.09*g];
        const tip=[u,v,2.715+.39*Math.sin(k*1.7)];
        garden.branch(from,tip,.044,.017);
        for(const side of [-1,1]){
          const end=[u+.26*side,v+.18*side,tip[2]+.18];
          garden.branch(tip,end,.018,.008);
          garden.spray(end,k+side,1.22);
        }
      }
      const [[fx,fz],[gx,gz]]=edge(3,[2,1]);
      const fw=Math.hypot(gx-fx,gz-fz),fc=(gx-fx)/fw,fs=(fz-gz)/fw;
      const flank=(u,v)=>[(fx+gx)/2+fc*u-fs*v,(fz+gz)/2-fs*u-fc*v];
      const beds=courtGarden(flank,Math.atan2(fs,fc),y,tools,store,offset);
      beds.bed(2.061,1.672,.704,3.21,.407);
      beds.hedge(2.061,.464,.346,.443);
      beds.hedge(2.061,.925,.325,.404);
      beds.tree(2.074,2.74,.38,1.887,.45,1.6);
      beds.bed(-2.23,1.048,.905,1.92,.407);
      beds.hedge(-2.23,.489,.387,.418);
      beds.hedge(-2.23,1.074,.407,.516);
      beds.hedge(-2.23,1.623,.33,.437);
      // A narrow grate drains the stone apron beside the basin.
      beds.block(-1.662,.776,.142,1.45,.001,.011,'#4f4c41');
      for(let i=0;i<28;i++)beds.block(-1.662,.081+i*.051,.145,.018,.011,.017,'#8c897d');
      // Three files of slabs, with mitred joints where the path turns.
      // Widths from the frontal views, centreline from 511272097/99.
      function pave(points,width,files){
        const normals=points.slice(1).map(([p,q],i)=>{
          const [u,v]=points[i],d=Math.hypot(p-u,q-v);
          return [(q-v)/d,(u-p)/d];
        });
        const rows=points.map(([u,v],i)=>{
          const [a,b]=normals[i-1]||normals[0],[p,q]=normals[i]||normals.at(-1);
          const k=width/(1+a*p+b*q);
          return t=>[u+k*t*(a+p),v+k*t*(b+q)];
        });
        for(let i=1;i<rows.length;i++){
          const start=rows[i-1],end=rows[i];
          const n=Math.max(1,Math.round(Math.hypot(end(0)[0]-start(0)[0],end(0)[1]-start(0)[1])/.74));
          const point=(t,f)=>{
            const [a,b]=start(f),[p,q]=end(f),[xx,zz]=at(a+t*(p-a),b+t*(q-b));
            return [xx,y+.016,zz];
          };
          for(let j=0;j<n;j++)for(let k=0;k<files;k++){
            const l=(k+.008)/files-.5,r=(k+.992)/files-.5,t=(j+.007)/n,u=(j+.993)/n;
            quad(point(t,l),point(t,r),point(u,r),point(u,l),['#c6c1b6','#ccc7bc','#c9c4ba'][(j*7+k+i)%3]);
          }
        }
      }
      pave([[.08,join],[.169,32.505],[-4.635,33.308],[-3.136,45.118],[-2.86,47.55]],1.44,3);
      // The office branch passes on the courtyard side of the wolf bases.
      pave([[-2.525,44.193],[3.316,43.161],[4.225,49.881],[4.864,50.52],[5.655,51.055]],1.04,2);
      const cap=ring.map(([a,b])=>[a,y,b]);
      const base=ring.map(([a,b])=>[a,ground(a,b)-.6,b]);
      for(const [i,j,k] of ShapeUtils.triangulateShape(court.map(([u,v])=>new Vector2(u,v)),[]))
        tri(cap[i],cap[j],cap[k],'#b5ae9e');
      for(let i=1;i<ring.length;i++){
        const j=(i+1)%ring.length;
        quad(base[i],base[j],cap[j],cap[i],'#938e83');
        const [a,b]=ring[i],[p,q]=ring[j],w=Math.hypot(p-a,q-b);
        const angle=Math.atan2(b-q,p-a),cx=(a+p)/2,cz=(b+q)/2;
        if(i===5){
          // Black vertical rail behind the west memorials, over the
          // concrete retaining wall. Anchor to the actual terrace edge.
          const co=(p-a)/w,si=(b-q)/w;
          const line=(u,v)=>[a+co*u-si*v,b-si*u-co*v];
          const {block}=courtGarden(line,angle,y,tools,store,offset);
          const span=Math.min(14.38,w);
          block(span/2,0,span,.061,.853,.897,'#363a34','metal');
          block(span/2,0,span,.064,1.814,1.874,'#333a34','metal');
          const count=7*13;
          for(let k=0;k<=count;k++){
            const r=k%13===0?.061:.021;
            block(span*k/count,0,r,r,.85,1.821,'#343936','metal');
          }
          block(span/2,.093,span,.029,.434,.47,'#83817a');
        }
        if(i===6){
          // Nishimagome 6 and 7. Open granite balusters on the return
          // behind the trough. Follow the retaining edge to the stair.
          const co=(p-a)/w,si=(b-q)/w;
          const line=(u,v)=>[a+co*u-si*v,b-si*u-co*v];
          const {block}=courtGarden(line,angle,y,tools,store,offset);
          block(w/2,0,w,.242,0,.132,'#78756b','stone');
          block(w/2,0,w,.215,.132,.298,'#b2ab9f','stone');
          block(w/2,0,w,.225,1.28,1.396,'#c2bcad','stone');
          const count=Math.round((w-.18)/.286);
          for(let n=0;n<=count;n++){
            const end=n===0||n===count;
            block(.09+n*(w-.18)/count,0,end?.176:.132,.15,.298,1.28,granite[n%6],'stone');
          }
          // Base pipe, mounting clips and short service riser on the
          // stair side of the basin. No continuous water jet in the view.
          const u=(matches[2].x-a)*co-(matches[2].z-b)*si;
          const v=(a-matches[2].x)*si+(b-matches[2].z)*co;
          const pipe='#737774';
          block((u+1.17+.28)/2,.173,u+1.17-.28,.046,.064,.111,pipe,'metal');
          for(let k=.4;k<u+1.12;k+=1.14)
            block(k,.14,.052,.116,.045,.127,'#514d46');
          block(u,(v-.406+.173)/2,.052,v-.406-.173,.065,.117,pipe,'metal');
          block(u+1.17,.173,.044,.044,.064,.445,pipe,'metal');
          block(u+1.17,.235,.048,.169,.392,.444,'#969a94');
          block(u+1.17,.308,.041,.049,.357,.394,'#777874');
          block(u+1.17,.179,.116,.026,.445,.469,'#8a8e89');
          continue;
        }
        box(cx,y+.38,cz,w,.76,.13,angle,'#a19f94');
        box(cx,y+.805,cz,w,.09,.17,angle,'#c4c0b4');
        if(store&&offset)store.add(solid(cx+offset.x,cz+offset.z,w/2,.08,angle,
          offset.y+y,offset.y+y+.85,'wall',{material:'stone'}));
      }
      if(!store||!offset)return;
      const ox=offset.x,oz=offset.z;
      store.add(solid(mx+ox,mz+oz,30,30,0,-Infinity,y+offset.y,'wall',{
        material:'stone',footprint(a,b){
          a-=ox;b-=oz;
          let inside=false,prev=ring.at(-1);
          for(const point of ring){
            const [p,q]=point,[r,t]=prev;
            if((q>b)!==(t>b)&&a<p+(r-p)*(b-q)/(t-q))inside=!inside;
            prev=point;
          }
          return inside;
        }
      }));
    }});
  const [ax,az]=at(0,join/2);
  part.sites.push({...handmade,id:id+'-steps',shrine:id,kind:'monument',type:'steps',x:ax,z:az,
    ring:[at(west,0),at(east,0),at(east,join),at(west,join)],
    draw(site,ground,{box,quad},store,offset){
      const datum=ground(x,z);
      function block(u,v,w,d,lo,hi,color,contact=false){
        const [a,b]=at(u,v);
        box(a,datum+(lo+hi)/2,b,w,hi-lo,d,yaw,color);
        if(contact&&store&&offset)store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,
          offset.y+datum+lo,offset.y+datum+hi,'wall',{material:'stone'}));
      }
      function rake(u,w,v,end,low,high,h,color){
        const point=(a,b,y)=>{
          const [p,q]=at(a,b);
          return [p,datum+y,q];
        };
        const edge=(v,y)=>[point(u-w/2,v,y),point(u+w/2,v,y),point(u+w/2,v,y+h),point(u-w/2,v,y+h)];
        const a=edge(v,low),b=edge(end,high);
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          quad(a[i],b[i],b[j],a[j],color);
        }
        quad(...a,color);quad(...b.reverse(),color);
      }
      const tread=(length-2.64)/51;
      let n=0,v=0;
      function run(count,depth,climb){
        const start=v,low=n*rise;
        for(let i=0;i<count;i++){
          if(climb)n++;
          const y=n*rise,mid=v+depth/2;
          block(-.08,mid,2.88,depth,-.65,y-.055,'#8b877d');
          const seam=n%2?.29:-.46;
          block((west+seam)/2,mid,seam-west-.005,depth-.004,y-.059,y,granite[n%6]);
          block((east+seam)/2,mid,east-seam-.005,depth-.004,y-.059,y,granite[(n+2)%6]);
          if(climb)block(-.08,v+.038,2.52,.037,y,y+.003,'#67655f');
          if(store&&offset){
            const [a,b]=at(-.08,mid);
            store.add(solid(offset.x+a,offset.z+b,1.44,depth/2,yaw,-Infinity,offset.y+datum+y,'wall',{material:'stone'}));
          }
          block(west+.09,mid,.18,depth,y,y+.22,'#929084',true);
          block(east-.09,mid,.18,depth,y,y+.97,'#a09d92',true);
          v+=depth;
        }
        const high=n*rise,posts=Math.ceil((v-start)/.31);
        for(let i=0;i<posts;i++){
          const t=(i+.5)/posts,y=low+(high-low)*t;
          block(west+.09,start+(v-start)*t,.13,.115,y+.04,y+.91,'#aba799',true);
          if(i%4===0)block(east-.24,start+(v-start)*t,.033,.033,y-.02,y+.837,'#777a78');
        }
        rake(west+.09,.19,start,v,low+.86,high+.86,.115,'#c1bcae');
        rake(east-.24,.046,start,v,low+.825,high+.825,.047,'#c9cbc7');
      }
      run(1,1.29,true);
      run(28,tread,true);
      run(1,1.35,false);
      run(23,tread,true);
      run(7,(join-length)/7,false);
    }});
}

// Street forecourt. OSM 511272094 and information board 5001546614.
// https://nishimagome.link/2022/10/14/miyamasumitake-jinjya/ photos 1–2
// https://www.jinjyagoshuin.com/entry/miyamasumitake photos 195928–200027
// The three rows bend around the tree. Leave the transverse sidewalk
// and alley outside this treatment. Keep the sliding screen folded.
function streetForecourt(part,at,yaw){
  const [x,z]=at(0,-6.4);
  const start=-12.78;
  part.sites.push({...handmade,id:id+'-forecourt',shrine:id,kind:'monument',type:'paving',x,z,
    ring:[at(-1.925,start),at(1.646,start),at(1.47,0),at(-1.925,0)],
    draw(site,ground,tools,store,offset){
      const {quad,parent,put}=tools;
      const grade=(u,v)=>(ground.pavingBase??ground)(...at(u,v))+.097;
      const point=(u,v,h=0)=>{const [a,b]=at(u,v);return [a,grade(u,v)+h,b]};
      const here=(u,v)=>courtGarden(at,yaw,grade(u,v),tools,store,offset);
      const mid=v=>-.09+.315*Math.max(0,Math.min(1,(v+9.17)/3.84));
      const radius=v=>.61+.82*Math.max(0,Math.min(1,(v+1.91)/1.41));
      const center=v=>mid(v)-.305*Math.max(0,Math.min(1,(v+1.91)/1.41));
      for(let j=0;j<24;j++){
        const a=start*(1-j/24),b=start*(1-(j+1)/24);
        const edge=v=>1.47-.176*v/12.78;
        quad(point(-1.925,a),point(edge(a),a),point(edge(b),b),point(-1.925,b),j%3?'#968773':'#938572');
        const l=a+.004,r=b-.004;
        const count=j<21?3:5;
        const lip=(i,v,d)=>point(center(v)+radius(v)*(2*i/count-1)+d,v,.015);
        for(let i=0;i<count;i++){
          quad(lip(i,l,.003),lip(i+1,l,-.003),lip(i+1,r,-.003),lip(i,r,.003),
            ['#cec9bf','#c9c6bd','#d0ccc3','#d5d0c6','#cbc7bf'][(j*7+i*3)%5]);
        }
        if(store&&offset){
          const [aX,aZ]=at(-.14,(a+b)/2);
          store.add(solid(offset.x+aX,offset.z+aZ,1.61,(b-a)/2,yaw,-Infinity,
            offset.y+grade(0,(a+b)/2)+.014,'wall',{material:'stone'}));
        }
      }
      // Alley parapet and matching solid boundary against the shops.
      for(let k=0;k<9;k++){
        const d=-start/9,v=start+(k+.5)*d;
        const {block}=here(-1.854,v);
        block(-1.854,v,.137,d,-.125,.146,'#a8a29a','stone');
        block(-1.854,v,.153,d,.799,.922,'#b8b3a7','stone');
        for(let j=-2;j<=2;j++)block(-1.854,v+j*d/5,.109,.146,.145,.8,granite[(k+j+6)%6],'stone');
        const u=1.433-.155*v/12.78;
        const end=v+d/2,begin=v-d/2;
        function panel(a,b){
          if(b<=a)return;
          const m=(a+b)/2,wall=here(u,m);
          wall.block(u,m,.123,b-a,-.162,1.405,'#a29d93','stone');
          wall.block(u,m,.147,b-a,1.403,1.448,'#bcb9af','stone');
        }
        panel(begin,Math.min(end,-10.045));
        panel(Math.max(begin,-9.565),end);
      }
      // Miyamasuzaka's pruned zelkova row continues past the gate.
      const [tx,tz]=at(-1.31,-6.95),ty=grade(-1.31,-6.95)-.021;
      streetCrown(tx,ty,tz,tools.tri,(x,y,z,r,h)=>{
        if(store&&offset)store.add(round(x+offset.x,z+offset.z,r,y+offset.y,y+offset.y+h,
          'wall',{material:'wood',tree:'Tree',form:'tree',base:y+offset.y}));
      },{height:6.13,radius:1.75,phase:.32});
      // Granite name pillar just inside the sidewalk.
      const plinth=here(1.077,-11.942);
      plinth.block(1.077,-11.942,.45,.424,-.042,.131,'#898982','stone');
      plinth.block(1.077,-11.942,.232,.224,.131,1.493,'#afafa6','stone');
      function inscription(u,v,y,w,h,angle,text){
        const canvas=document.createElement('canvas');
        canvas.width=128;canvas.height=640;
        const ctx=canvas.getContext('2d');
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillStyle='#302b23';ctx.font='bold 104px "Hiragino Mincho ProN",serif';
        Array.from(text).forEach((ch,k)=>ctx.fillText(ch,64,640*(k+.5)/text.length));
        const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
        const ink=new MeshLambertMaterial({map,transparent:true,depthWrite:false,alphaTest:.1});
        const sign=new Mesh(new PlaneGeometry(w,h),ink);
        sign.position.set(...point(u,v,y));sign.rotation.y=angle;
        sign.name=text;sign.receiveShadow=true;
        sign.geometry.addEventListener('dispose',()=>{map.dispose();ink.dispose()});
        parent.add(sign);
      }
      inscription(1.077,-12.058,.878,.217,1.061,yaw,'御嶽神社');
      // Board commemorating the imperial rest stop. Only the title
      // is transcribed. The smaller body text still needs a close view.
      const signpost=here(-1.643,-11.317);
      signpost.block(-1.643,-11.317,.081,.087,-.027,1.959,'#71523e','wood');
      signpost.block(-1.643,-11.317,.612,.086,1.198,1.906,'#86614a','wood');
      signpost.block(-1.643,-11.366,.402,.018,1.304,1.815,'#93caca');
      for(const side of [-1,1]){
        const e=-1.643+side*.401;
        const tip=(u,v,t)=>{const [a,b]=at(u,v);return [a,grade(-1.643,-11.317)+t,b]};
        const a=tip(e,-11.534,1.91),b=tip(e,-11.1,1.91);
        const c=tip(-1.643,-11.1,2.055),d=tip(-1.643,-11.534,2.055);
        quad(a,b,c,d,'#784b31');quad(d,c,b,a,'#654330');
        tools.tri(a,d,tip(-1.643,-11.534,1.91),'#76523c');
      }
      const board=here(1.059,-7.252);
      for(const v of [-7.795,-6.709])board.block(1.059,v,.086,.093,-.054,1.895,'#97704e','wood');
      board.block(1.059,-7.252,.084,1.553,.933,1.751,'#b58661','wood');
      const roof=(u,v,t)=>{const [a,b]=at(u,v);return [a,grade(1.059,-7.252)+t,b]};
      for(const side of [-1,1]){
        const u=1.059+side*.318;
        const a=roof(u,-8.16,1.81),b=roof(u,-6.344,1.81);
        const c=roof(1.059,-6.344,2.004),d=roof(1.059,-8.16,2.004);
        quad(a,b,c,d,'#be7750');quad(d,c,b,a,'#805136');
        board.block(u,-7.252,.035,1.823,1.774,1.817,'#8b553e');
      }
      inscription(1.011,-7.865,1.352,.115,.725,yaw-Math.PI/2,'明治天皇');
      inscription(1.011,-7.734,1.352,.107,.72,yaw-Math.PI/2,'御嶽神社御小休阯');
      const screen=here(-1.33,-.365);
      for(let j=0;j<11;j++){
        const u=-1.752+j*.077;
        screen.block(u,-.376,.061,.175,.052,1.095,j%2?'#999082':'#80786a','metal');
        screen.block(u,-.376,.062,.18,1.094,1.125,'#c7beb0');
        if(j%2===0)screen.block(u,-.376,.045,.095,0,.066,'#403d38','metal');
      }
      screen.block(1.274,-.376,.089,.124,-.048,1.117,'#998f7d','metal');
      screen.block(-1.268,-.472,.284,.021,.463,.796,'#e0dfd7');
    }});
}

// Upper-court planting. July 2022 Nishimagome views 6, 7 and 9–11,
// 2018 Inudenchi views 200302 and 200315. Species undetermined.
// Fit the two sets of granite beds to their own facade axes. The tree
// behind the memorial is supported on a timber prop above the hedge.
function courtGarden(at,yaw,y,{box,quad,tri,put},store,offset){
  const point=(u,v,t)=>{const [x,z]=at(u,v);return [x,y+t,z]};
  function block(u,v,w,d,lo,hi,color,material){
    const [x,z]=at(u,v);
    box(x,y+(lo+hi)/2,z,w,hi-lo,d,yaw,color);
    if(store&&offset&&material)store.add(solid(offset.x+x,offset.z+z,w/2,d/2,yaw,
      offset.y+y+lo,offset.y+y+hi,'wall',{material}));
  }
  function bed(u,v,w,d,h){
    block(u,v,w,d,0,h-.047,'#aba699','stone');
    for(const sign of [-1,1]){
      block(u+sign*(w-.07)/2,v,.07,d,h-.047,h,'#c3beb2','stone');
      block(u,v+sign*(d-.07)/2,w-.14,.07,h-.047,h,'#c9c4b7','stone');
    }
    block(u,v,w-.14,d-.14,h-.048,h-.027,'#584a3b');
    for(let k=0;k<20;k++){
      const i=(k*.618%1-.5)*(w-.23),j=(k*.237%1-.5)*(d-.23);
      block(u+i,v+j,.048,.038,h-.027,h-.011,granite[k%6]);
    }
  }
  function hedge(u,v,r,height){
    const [x,z]=at(u,v);
    satsuki(tri,x,y+.358,z,r,height,yaw+u);
  }
  // Tapered wood between observed forks. Short overlapping trunk
  // contacts stop at the planter soil, above the commercial floors.
  function branch(a,b,r,t,root=false){
    const [u,v,h]=a,du=b[0]-u,dv=b[1]-v,dh=b[2]-h;
    const span=Math.hypot(du,dv),len=Math.hypot(span,dh);
    const c=span?du/span:1,s=span?dv/span:0;
    function rim([i,j,k],radius,n){
      const m=radius*Math.cos(n*Math.PI/3),l=radius*Math.sin(n*Math.PI/3);
      return point(i-s*m-c*l*dh/len,j+c*m-s*l*dh/len,k+l*span/len);
    }
    for(let n=0;n<6;n++)
      quad(rim(a,r,n),rim(a,r,n+1),rim(b,t,n+1),rim(b,t,n),['#645241','#574434','#504133'][n%3]);
    if(!store||!offset||r<.031)return;
    const steps=Math.max(1,Math.ceil(span/(1.25*r)));
    for(let k=0;k<steps;k++){
      const f=(k+.5)/steps,[x,z]=at(u+du*f,v+dv*f);
      const radius=r+(t-r)*f,mid=offset.y+y+h+dh*f,dy=Math.abs(dh)/(2*steps)+radius*span/len;
      const info=root&&k===0?{tree:'Tree',form:'tree',base:offset.y+y+h}:{};
      store.add(round(offset.x+x,offset.z+z,radius,mid-dy,mid+dy,'wall',{material:'wood',...info}));
    }
  }
  // Sparse, individually folded broad leaves on whorls of short twigs.
  // Inferred Japanese ternstroemia. Glossy obovate leaves crowd shoot ends.
  function spray(origin,phase,size){
    const month=worldDate().getUTCMonth()+1;
    const [u,v,h]=origin;
    for(let k=0;k<6;k++){
      const a=phase+k*2.4,c=Math.cos(a),s=Math.sin(a);
      const p=(d,w,t)=>[u+size*(c*d-s*w),v+size*(s*d+c*w),h+size*t];
      const rise=.045+.04*k;
      branch(origin,p(.205,0,rise),.009,.003);
      for(let j=0;j<5;j++){
        const side=j%2?1:-1,d=.117+j*.021,t=rise*d/.205;
        const base=point(...p(d,0,t)),end=point(...p(d+.098,.095*side,t+.028));
        const mid=point(...p(d+.052,.046*side,t+.049));
        for(const sign of [-1,1]){
          const edge=point(...p(d+.051-.023*sign*side,.047*side+.024*sign,t+.026));
          const tint=j===4&&month===5?'#a15739':['#284e37','#417345','#305634','#669047','#537940'][(j+2*k)%5];
          const l=sign>0?base:end,r=sign>0?end:base;
          tri(l,mid,edge,tint);tri(mid,r,edge,tint);
          tri(edge,mid,l,'#485f32');tri(edge,r,mid,'#485f32');
        }
      }
    }
  }
  function tree(u,v,h,height,spread,phase){
    let a=[u,v,h];
    for(let j=0;j<5;j++){
      const k=phase+j*2.4;
      const b=[u+.064*Math.sin(k),v+.041*Math.cos(k),h+height*(.34+j*.155)];
      branch(a,b,.091-.015*j,.076-.015*j,!j);
      const reach=spread*(1-.12*j);
      for(const side of [-1,1]){
        const angle=k+side*1.32,c=Math.cos(angle),s=Math.sin(angle);
        const fork=[b[0]+c*reach*.59,b[1]+s*reach*.43,b[2]+.13];
        branch(b,fork,.035,.016);
        for(const sign of [-1,1]){
          const tip=[fork[0]+reach*(c*.38-s*sign*.24),fork[1]+reach*(s*.26+c*sign*.18),fork[2]+.16+.071*sign];
          branch(fork,tip,.016,.007);
          spray(tip,angle+sign,.83);
        }
      }
      a=b;
    }
  }
  return {bed,block,hedge,branch,spray,tree};
}

// Chozuya. OSM 511272098 and 5002324151. View from the court in
// Nishimagome photo 6 (2022), rear joinery and trough in the 2018 set.
// Retain the actual roof outline for both the map and roof contact.
function chozuya(h,axis){
  const [a,b]=axis[0],[p,q]=axis[1];
  const width=Math.hypot(p-a,q-b),c=(p-a)/width,s=(b-q)/width;
  const yaw=Math.atan2(s,c);
  const at=(u,v)=>[h.x+c*u-s*v,h.z-s*u-c*v];
  const depth=Math.abs((a-h.x)*s+(b-h.z)*c)*2;
  const half=width/2,d=depth/2;
  const pitch=.39/d;
  Object.assign(h,handmade,{height:h.lift+2.4,pitched:false,shape:'flat',shrine:id,
    campusArt:{
      // Two free posts carry the roof. No enclosing wall or threshold.
      wall(){},splitContact(){return true},drawElevation(){return true},
      interior(b,{box,store,offset}){
        const y=b.base;
        function block(u,v,w,l,lo,hi,color,material){
          const [x,z]=at(u,v);
          box(x,y+(lo+hi)/2,z,w,hi-lo,l,yaw,color);
          if(material&&store&&offset)store.add(solid(offset.x+x,offset.z+z,w/2,l/2,yaw,
            offset.y+y+lo,offset.y+y+hi,'wall',{material}));
        }
        block(0,0,2.65,1.91,0,.105,'#b9b6ad','stone');
        block(0,.77,1.38,.33,.105,.113,'#77736d');
        for(const side of [-1,1]){
          const u=.91*side;
          block(u,0,.159,.159,.105,2.385,'#92663f','wood');
          for(const t of [.18,.86])block(u,0,.178,.178,t,t+.069,'#48433c');
          block(u,0,.146,1.89,2.158,2.306,'#60462e','wood');
          block(u,0,.13,.13,2.306,2.67,'#6f5337');
          block(.752*side,0,.165,1.32,.105,1.046,'#b4b2a9','stone');
          block(0,.733*side,2.96,.115,2.271,2.392,'#58422e');
        }
        block(0,0,2.13,.14,2.02,2.161,'#775537','wood');
        // Recessed drain tray, dark wet stone, spill lip and back inlet.
        block(0,-.03,1.34,1.11,.105,.176,'#575959','stone');
        block(0,.545,1.34,.079,.105,.29,'#737775','stone');
        block(0,-.06,.86,.625,.176,.696,'#515a5e','stone');
        for(const side of [-1,1]){
          block(side*.404,-.06,.059,.64,.696,.796,'#687075','stone');
          block(0,-.06+side*.286,.75,.063,.696,.788,'#737c7c','stone');
        }
        block(0,-.06,.751,.515,.735,.778,'#35494e');
        block(0,-.406,.76,.087,.65,.994,'#473f36','metal');
        block(0,-.33,.118,.105,.831,.902,'#746b58');
        block(0,-.28,.085,.009,.833,.875,'#25241f');
        for(const [u,w,len] of [[-.293,.014,.22],[-.258,.005,.38],[-.207,.009,.13],[.074,.008,.45],[.095,.019,.28],[.305,.006,.32]])
          block(u,.255,w,.009,.695-len,.695,'#39484a');
      },
      roof(b,cap,{quad,box}){
        const point=(u,v,y)=>{const [x,z]=at(u,v);return [x,y,z]};
        const height=v=>cap+.39-Math.abs(v)*pitch;
        // Ridge and sloping boards with exposed rafter tails.
        for(const side of [-1,1]){
          const lo=Math.min(0,side*d),hi=Math.max(0,side*d);
          function plank(u,w,v,t,drop,thick,tint){
            const edge=(v,y)=>point(u-w/2,v,height(v)-y);
            const other=(v,y)=>point(u+w/2,v,height(v)-y);
            const layer=y=>[edge(v,y),other(v,y),other(t,y),edge(t,y)];
            const top=layer(drop),under=layer(drop+thick);
            quad(...top,tint);
            for(let i=0;i<4;i++){
              const j=(i+1)%4;
              quad(under[i],under[j],top[j],top[i],tint);
            }
            quad(...under.reverse(),tint);
          }
          plank(0,width,lo,hi,0,.045,'#7a9182');
          plank(0,width-.125,lo,hi,.045,.044,'#644832');
          for(let i=-5;i<=5;i++)
            plank(i*width/11,.055,lo,hi,.089,.067,'#886646');
          for(let k=1;k<=5;k++){
            const v=side*d*k/6,[x,z]=at(0,v);
            box(x,height(v)+.005,z,width,.012,.018,yaw,'#546c61');
          }
        }
        box(h.x,cap+.412,h.z,width,.066,.117,yaw,'#677d71');
        return {clipped:true,height:(x,z)=>{
          const v=(x-h.x)*s+(z-h.z)*c;
          return Math.abs(v)<=.117/2&&Math.abs((x-h.x)*c-(z-h.z)*s)<=half?cap+.445:height(v);
        },
          contactBounds:{underside:cap-.159,top:cap+.445}};
      }
    }
  });
}

// Shibuya Shoko Kaikan and the shrine office, OSM 138594026 / 5001546621.
// The shrine terrace meets the third level. Public hall access is on
// another street. The two bays here are recesses, not public lobbies.
// https://www.city.shibuya.tokyo.jp/shisetsu/shuro/shoko/shoko.html
// https://www.jinjyagoshuin.com/entry/miyamasumitake (200326, 200735)
// https://garadanikki.hatenablog.com/entry/20261201/2000 (114220, 114222)
function eastHall(h,[a,b],[p,q]){
  const width=Math.hypot(p-a,q-b),c=(p-a)/width,s=(b-q)/width,yaw=Math.atan2(s,c);
  const at=(u,v)=>[a+c*u-s*v,b-s*u-c*v];
  const local=(i,j)=>[(i-a)*c-(j-b)*s,(a-i)*s+(b-j)*c];
  const height=18.72,annex=3.287;
  const corners=h.rim[0].map(([i,j])=>local(i,j));
  const nearest=(u,v)=>corners.reduce((best,r)=>Math.hypot(r[0]-u,r[1]-v)<Math.hypot(best[0]-u,best[1]-v)?r:best);
  const left=nearest(-7,-2.76),right=nearest(.15,-2.61),far=nearest(-6.6,10.89),end=nearest(25,10.59);
  const f=-left[1]/(far[1]-left[1]),join=[left[0]+f*(far[0]-left[0]),0];
  const tower=[join,[width,0],end,far],office=[left,right,[.15,0],join];
  Object.assign(h,handmade,{shrine:id,height:h.lift+height,pitched:false,shape:'flat',colour:'#35605e',
    campusArt:{
      wall(){},splitContact(){return true},drawElevation(){return true},
      roof(b,cap,{quad,box}){
        function deck(ring,t,color){
          const points=ring.map(([u,v])=>{const [x,z]=at(u,v);return [x,t,z]});
          quad(...points,color);
          for(let k=0;k<4;k++){
            const [x,,z]=points[k],[i,,j]=points[(k+1)%4];
            box((x+i)/2,t+.108,(z+j)/2,Math.hypot(x-i,z-j),.218,.119,Math.atan2(z-j,i-x),'#496966');
          }
        }
        deck(tower,cap,'#9c9e96');
        deck(office,b.base+annex,'#858b83');
        return {clipped:true,height:(i,j)=>local(i,j)[1]<-.004?b.base+annex:cap,
          contactBounds:{underside:b.base+2.694,top:cap+.217}};
      },
      interior(b,{box,tri,store,offset,parent,T}){
        const y=b.base,pt=(u,v,t)=>{const [x,z]=at(u,v);return [x,y+t,z]};
        const quad=(a,b,c,d,tint)=>{tri(a,b,c,tint);tri(a,c,d,tint)};
        const {block}=courtGarden(at,yaw,y,{box,tri,quad},store,offset);
        const tile=[],uv=[],glass=[];
        function barrier([u,v],[r,l],lo,hi,d,material){
          if(!store||!offset)return;
          const [x,z]=at(u,v),[i,j]=at(r,l);
          store.add(solid(x+offset.x+(i-x)/2,z+offset.z+(j-z)/2,Math.hypot(i-x,j-z)/2,d/2,
            Math.atan2(z-j,i-x),offset.y+y+lo,offset.y+y+hi,'wall',{material}));
        }
        // Continuous staggered tile courses, including the window reveals
        // and returns. One repeating material for the whole exterior.
        function skin([u,v],[r,l],lo,hi,start=0){
          const a=pt(u,v,lo),b=pt(r,l,lo),c=pt(r,l,hi),d=pt(u,v,hi);
          tile.push(...a,...b,...c,...a,...c,...d);
          const x=start/1.6,z=x+Math.hypot(r-u,l-v)/1.6,p=lo/.8,q=hi/.8;
          uv.push(x,p,z,p,z,q,x,p,z,q,x,q);
        }
        function plane(u,r,v,lo,hi){skin([u,v],[r,v],lo,hi,u)}
        function pane(a,b,lo,hi){
          const l=pt(...a,lo),r=pt(...b,lo),t=pt(...b,hi),k=pt(...a,hi);
          glass.push(...l,...r,...t,...l,...t,...k);
        }
        function sideWall(ring,k,high){
          const a=ring[k],b=ring[(k+1)%ring.length];
          skin(a,b,0,high);
          barrier(a,b,0,high,.15,'stone');
        }
        for(const k of [1,2,3])sideWall(tower,k,height);
        for(const k of [0,3])sideWall(office,k,annex);
        // The annex fascia returns to the main wall at the inner corner.
        plane(join[0],0,0,0,height);
        barrier(join,[0,0],0,height,.12,'stone');
        const brown='#503e32',steel='#88908d',teal='#375d59';
        const doorV=-1.112;
        // Door leaf faces up the courtyard branch and stays behind the
        // freestanding pickets. Its transom is separate frosted glazing.
        skin(right,[.15,0],2.367,annex);
        skin(right,[.15,-1.907],0,2.367);
        skin([.15,-.29],[.15,0],0,2.367);
        block(.022,doorV,.087,1.632,0,2.376,'#373537','stone');
        for(const v of [-1.905,doorV,-.292])block(.129,v,.069,.054,0,1.927,brown);
        for(const t of [.031,1.888,2.338])block(.13,doorV,.065,1.657,t,t+.048,brown);
        pane([.142,-1.899],[.142,-.299],.071,2.343);
        barrier(right,[.15,0],0,annex,.144,'stone');
        block(.199,-2.274,.106,.255,1.137,2.093,'#af7547');
        officePlaque(T,parent,pt(.255,-2.274,1.615),yaw+Math.PI/2);
        block(.268,doorV,.174,.736,2.387,2.481,'#d6d1bc');
        block(.318,-1.293,.39,2.879,2.563,2.831,'#a59f88','stone');
        skin([.522,-2.739],[.522,.142],2.581,2.84);
        block(.287,-2.473,.067,.075,.014,2.576,'#697879','metal');
        // Independent wooden barrier in front of the smoked glass.
        for(const v of [-1.957,-.247])block(.685,v,.446,.112,.012,.087,'#75675a','wood');
        for(let k=0;k<10;k++)block(.686,-1.946+.188*k,.067,.078,.059,.949,'#91867b','wood');
        for(const t of [.156,.727])block(.638,-1.106,.059,1.801,t,t+.084,'#80776b','wood');
        block(.726,-1.108,.018,.278,.454,.793,'#ebe8dc');
        block(.738,-1.108,.011,.229,.503,.706,'#2d598a');
        // Recessed storage bays. Keep the real pier between the openings.
        const bays=[[6.28,8.91,3.014],[9.724,15.411,3.568]];
        for(const [l,r] of [[0,6.28],[8.91,9.724],[15.411,width]]){
          plane(l,r,0,0,2.694);barrier([l,0],[r,0],0,2.694,.16,'stone');
        }
        for(const [l,r,d] of bays){
          const u=(l+r)/2;
          skin([l,0],[l,d],0,2.694);skin([r,d],[r,0],0,2.694);
          for(const side of [l,r])barrier([side,0],[side,d],0,2.694,.114,'stone');
          block(u,d,r-l,.137,0,2.694,'#726e58','stone');
          block(u,d/2,r-l,d,0,.027,'#99978c','stone');
          block(u,d/2,r-l,d,2.681,2.735,'#a09a8c');
          block(u,.078,r-l,.073,2.623,2.684,'#b2ada2');
          block(u,d/2,1.057,.149,2.613,2.68,'#b0ada0');
          for(const dx of [-.53,.53])block(u+dx,d-.084,.416,.039,1.18,1.79,'#3c403b');
        }
        for(let k=0;k<4;k++){
          const u=10.976+k*1.241;
          block(u,.689,.102,.427,.03,1.014,'#79583e','wood');
          block(u,.689,.125,.69,.067,.158,'#87674b');
        }
        for(const t of [.216,.706])block(12.823,.655,4.018,.269,t,t+.126,'#997352','wood');
        block(9.35,-.159,.056,.193,.068,.966,steel,'metal');
        block(9.35,-.32,.064,.284,.924,.989,steel);
        for(let k=0;k<4;k++)for(let j=0;j<16;j++){
          const a=j*Math.PI/8,b=a+Math.PI/8;
          const loop=(t,r)=>pt(9.35+r*Math.cos(t),-.234-k*.038,.591+1.82*r*Math.sin(t));
          quad(loop(a,.174),loop(b,.174),loop(b,.206),loop(a,.206),'#347c88');
        }

        // Window intervals beyond the photographed bays and the nominal
        // 3.12 m floor spacing are estimates. Keep far returns plain.
        plane(0,width,0,2.694,3.12);
        const lights=[[3.15,.42],[5.12,.72,true],[6.06,.72,true],[8,.8],[9.57,.8],
          [14,.8],[15.32,.8],[19.75,.8],[21.07,.8]];
        for(let floor=1;floor<=5;floor++){
          const t=floor*3.12,lo=t+.48,hi=t+2.36;
          plane(0,width,0,t,lo);
          plane(0,width,0,hi,t+3.12);
          let cursor=0;
          for(const [u,w,vent] of lights){
            const l=u-w/2,r=u+w/2;
            plane(cursor,l,0,lo,hi);
            skin([l,0],[l,.135],lo,hi);
            skin([r,.135],[r,0],lo,hi);
            block(u,.148,w,.044,lo,hi,vent?'#252f31':'#36474c');
            for(const y of [lo,hi])block(u,.053,w,.173,y-.033,y+.033,steel);
            if(vent){
              for(let k=1;k<17;k++)block(u,.034,w,.073,lo+k*.11,lo+k*.11+.063,'#727c78');
            }else{
              pane([l,.052],[r,.052],lo,hi);
              for(const j of [l,r])block(j,.031,.037,.067,lo,hi,brown);
              block(u,.03,w,.039,lo+.61,lo+.65,brown);
            }
            cursor=r;
          }
          plane(cursor,width,0,lo,hi);
        }
        block(3.18,-.106,6.144,.086,2.939,3.026,steel);
        // Timber noticeboard under a folded copper hood.
        for(const u of [1.39,4.418]){
          block(u,-.43,.337,.382,0,.211,'#939085','stone');
          block(u,-.43,.146,.143,.211,2.881,'#64544a','wood');
          block(u,-.436,.191,.754,2.709,2.824,brown);
        }
        block(2.904,-.422,3.223,.121,.884,2.718,'#76665b','wood');
        for(let k=0;k<4;k++){
          const t=.982+k*.416;
          block(2.904,-.49,2.87,.033,t,t+.396,k%2?'#d7d3c6':'#e2ded1');
        }
        for(const t of [.857,2.639])block(2.904,-.46,3.387,.235,t,t+.097,brown);
        for(let k=0;k<14;k++)block(1.215+.26*k,-.467,.078,.822,2.818,2.884,'#705846');
        for(const [v,w,t,h] of [[-.956,-.406,2.891,3.126],[-.406,-.018,3.126,2.897]]){
          quad(pt(1.053,v,t),pt(4.755,v,t),pt(4.755,w,h),pt(1.053,w,h),teal);
          block(2.904,v,3.72,.057,t-.065,t+.019,'#496c62');
          for(const u of [1.074,4.734])tri(pt(u,v,t),pt(u,w,h),pt(u,-.406,2.849),brown);
        }
        const canvas=document.createElement('canvas');
        canvas.width=512;canvas.height=256;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#869893';ctx.fillRect(0,0,512,256);
        const tones=['#315956','#325957','#355e5b','#325b5b','#305655'];
        for(let i=0;i<16;i++)for(let j=-1;j<16;j++){
          const x=j*32+(i%2)*16;
          ctx.fillStyle=tones[((i+1)*(j+4)+i)%tones.length];
          ctx.fillRect(x,i*16,31,15);
          ctx.fillStyle='#4b6b65';ctx.fillRect(x,i*16,31,1);
        }
        const map=new T.CanvasTexture(canvas);
        map.wrapS=map.wrapT=T.RepeatWrapping;
        map.colorSpace=T.SRGBColorSpace;
        function surface(name,vertices,material,coords){
          const geo=new T.BufferGeometry();
          geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
          if(coords)geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
          geo.computeVertexNormals();
          const mesh=new T.Mesh(geo,material);
          mesh.name=name;
          mesh.receiveShadow=true;
          mesh.castShadow=!!coords;
          if(!coords)mesh.userData.glass=true;
          geo.addEventListener('dispose',()=>{material.map?.dispose();material.dispose()});
          parent.add(mesh);
        }
        surface('Shoko Kaikan glazed tile',tile,new T.MeshLambertMaterial({map,side:T.DoubleSide}),uv);
        surface('Shrine office and hall glazing',glass,new T.MeshLambertMaterial({
          color:'#97c3cc',transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}));
      }
    }
  });
}

function officePlaque(T,parent,position,yaw){
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#251e1b';
  ctx.font='bold 60px "Hiragino Mincho ProN",serif';
  ctx.textAlign='center';
  Array.from('御嶽神社社務所').forEach((ch,i)=>ctx.fillText(ch,64,70+i*66));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const ink=new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,alphaTest:.1});
  const sign=new T.Mesh(new T.PlaneGeometry(.237,.941),ink);
  sign.name='御嶽神社社務所';
  sign.position.set(...position);
  sign.rotation.y=yaw;
  sign.receiveShadow=true;
  sign.geometry.addEventListener('dispose',()=>{map.dispose();ink.dispose()});
  parent.add(sign);
}

// Juyosho beside the third gate. OSM 138594096 supplies the outline,
// not a use tag. Match the two banks of windows to the left of the gate.
// https://nishimagome.link/wp-content/uploads/2022/10/20220710_miyamasumitakejinja-17.jpg
// https://nishimagome.link/wp-content/uploads/2022/10/20220710_miyamasumitakejinja-12.jpg
// https://jinjamemo.com/archives/miyamasumitakejinja.html (open counter)
// July configuration with closed service windows. Dimensions below are
// photographic estimates. No visitor passage through the counter.
let counterGlass;
function juyosho(h,[a,b],[p,q]){
  const width=Math.hypot(p-a,q-b),c=(p-a)/width,s=(b-q)/width;
  const yaw=Math.atan2(s,c),x=(a+p)/2,z=(b+q)/2;
  const inward=(i,j)=>(x-i)*s+(z-j)*c;
  const at=(u,v)=>[x+c*u-s*v,z-s*u-c*v];
  const point=(u,v,y)=>{const [i,j]=at(u,v);return [i,y,j]};
  const depth=Math.max(...h.rim[0].map(([i,j])=>inward(i,j)));
  const half=width/2,run=depth/2,ridge=half-run;
  Object.assign(h,handmade,{height:h.lift+3.13,pitched:false,shape:'flat',shrine:id,
    campusArt:{
      wall(){},splitContact(){return true},drawElevation(){return true},
      roof(b,cap,{quad,box}){
        // Shallow hipped eaves with seams turning around the corners.
        const rise=t=>.4*t+.54*t*t;
        const row=k=>{
          const t=k/16,w=half-run*t,d=run*(1-t);
          return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>point(u,run+v,cap+rise(t)));
        };
        let last=row(0);
        for(let k=1;k<=16;k++){
          const next=row(k);
          for(let i=0;i<4;i++){
            const j=(i+1)%4;
            quad(last[i],last[j],next[j],next[i],k%2?'#96a89a':'#82998a');
          }
          last=next;
        }
        const [i,j]=at(0,run);
        box(i,cap+.976,j,2*ridge+.18,.14,.15,yaw,'#68786e');
        for(const [w,d,t,color] of [[width,depth,.045,'#5d5141'],[width-.12,depth-.12,.132,'#726450'],
          [width-.28,depth-.28,.225,'#e3e0d5']])
          box(i,cap-t,j,w,.102,d,yaw,color);
        return {clipped:true,height:(i,j)=>{
          const u=Math.abs((i-x)*c-(j-z)*s),v=Math.abs(inward(i,j)-run);
          return cap+(u<ridge+.09&&v<.075?1.046:rise(Math.max(0,Math.min(half-u,run-v)/run)));
        },contactBounds:{underside:cap-.276,top:cap+1.046}};
      },
      interior(b,{box,tri,store,offset,parent,T}){
        const y=b.base;
        const pt=(u,v,t)=>point(u,v,y+t);
        function block(u,v,w,d,lo,hi,color,material){
          const [i,j]=at(u,v);
          box(i,y+(lo+hi)/2,j,w,hi-lo,d,yaw,color);
          if(material&&store&&offset)store.add(solid(offset.x+i,offset.z+j,w/2,d/2,yaw,
            offset.y+y+lo,offset.y+y+hi,'wall',{material}));
        }
        const cream='#dfd9c7',oak='#805133',bronze='#493f35',back=depth-.37;
        const mid=(back+1.54)/2;
        block(0,mid,6.12,back-1.54,0,.22,'#aba79b','stone');
        block(0,mid,6.12,back-1.54,.22,.47,cream,'stone');
        block(-.23,1.49,5.71,.54,.44,.57,'#e1ded3','stone');
        block(0,back,6.12,.17,.22,2.89,'#79654d','stone');
        for(const side of [-1,1]){
          block(2.96*side,mid,.2,back-1.54,.2,2.89,cream,'stone');
          block(2.92*side,1.58,.3,.32,.22,2.89,cream,'stone');
          block(2.92*side,1.58,.49,.46,2.53,2.74,'#dedbd0');
        }
        block(0,1.59,5.86,.32,2.24,2.91,cream,'stone');
        block(0,1.58,6.22,.48,2.47,2.62,'#ece7db');
        for(let k=-12;k<=12;k++)block(k*.265,.84,.069,1.44,2.783,2.89,'#e7e4d9');
        // Frosted notice windows and timber shutters below the counter.
        for(let k=0;k<4;k++){
          const u=-2.74+(k+.5)*.65;
          block(u,1.566,.65,.055,.57,2.254,bronze,'metal');
          block(u,1.53,.601,.018,.614,2.208,['#888676','#77796b','#8a8a76','#777667'][k]);
          block(u,1.515,[.24,.36,.36,.49][k],.01,[.82,.98,.73,.68][k],[1.2,1.53,1.39,1.89][k],
            ['#ededdf','#dfd5ad','#eee9dc','#25476a'][k]);
        }
        block(1.3,1.56,2.88,.115,.56,1.105,oak,'wood');
        for(let k=0;k<22;k++)block(-.14+(k+.5)*2.88/22,1.49,.128,.031,.61,1.045,
          ['#a6724b','#9e6841','#ad7953','#a06d4b'][k%4]);
        block(1.3,1.387,2.98,.51,1.028,1.106,'#a16d46','wood');
        block(1.3,1.557,2.89,.09,2.178,2.25,oak);
        for(let k=0;k<=4;k++)block(-.14+k*.72,1.556,.051,.085,.58,2.21,'#6f422a');
        block(.58,1.535,1.434,.059,1.374,1.41,oak);
        block(.58,1.53,.036,.049,1.105,1.39,oak);
        // One reusable glass material. Keep the panes transparent so the
        // display trays remain visible, and block the closed sash itself.
        const geo=new T.PlaneGeometry(2.88,1.08);
        counterGlass??=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,
          depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
        const pane=new T.Mesh(geo,counterGlass);
        pane.position.set(...pt(1.3,1.56,1.644));
        pane.rotation.y=yaw;
        pane.userData.glass=true;
        pane.name='Miyamasu service window';
        parent.add(pane);
        const [i,j]=at(1.3,1.56);
        if(store&&offset)store.add(solid(offset.x+i,offset.z+j,1.44,.025,yaw,
          offset.y+y+1.106,offset.y+y+2.24,'wall',{material:'glass'}));
        block(2.72,1.462,.072,.045,1.446,1.573,'#373334');
        block(2.72,1.435,.023,.012,1.466,1.489,'#b3aaa0');
        block(2.35,1.498,.428,.01,1.632,2.127,'#a6d7d4');
        block(.095,1.499,.321,.009,1.126,1.592,'#eee6d3');
        block(1.3,1.95,2.86,.75,1.035,1.103,'#744e35','wood');
        for(let r=0;r<3;r++){
          const v=1.684+r*.194,lo=1.102+r*.057;
          block(1.26,v,1.94,.198,1.099,lo+.025,'#b08a59');
          for(let k=0;k<8;k++){
            const u=.42+k*.24;
            block(u,v,.193,.146,lo+.024,lo+.036,'#e8dfc8');
            block(u,v-.066,.088,.015,lo+.036,lo+.083,'#8bab68');
          }
        }
        block(2.161,1.284,.221,.146,1.106,1.218,'#c8b38d');
        block(2.161,1.297,.164,.044,1.218,1.33,'#c3e0db');
        // Timber bench, writing surface and the narrow paving strip.
        block(-1.475,.834,1.91,.52,.65,.721,'#845b3b','wood');
        for(const u of [-2.31,-.64]){
          for(const v of [.64,1.03])block(u,v,.055,.055,.015,.66,bronze,'metal');
          block(u,.835,.045,.42,.13,.179,bronze);
        }
        block(-1.47,.81,1.61,.42,.721,.762,'#a17a51');
        block(-1.47,1.01,1.61,.039,.762,.912,'#835636');
        for(const u of [-2.247,-.693])block(u,.82,.05,.39,.762,.914,'#865737');
        for(let k=0;k<10;k++){
          block((k-4.5)*.586,.512,.578,1.965,.001,.014,k%2?'#c4bcaf':'#c9c0b1');
          block((k-4.5)*.586,-.627,.578,.3,.001,.015,'#a58065');
        }
        // Canvas poles stop short of the gate pier and west wolf plinth.
        const red='#a33024',paper='#f0e7ce';
        block(0,.44,5.45,1.94,2.504,2.541,'#e9e2cf','metal');
        for(let k=-4;k<=4;k++)block(.64*k,.44,.036,1.94,2.46,2.506,'#696758');
        block(0,-.497,5.45,.062,2.453,2.523,'#847f73');
        for(const u of [-2.55,.9,2.55]){
          block(u,-.431,.048,.048,.012,2.47,paper,'metal');
          for(let k=0;k<17;k++){
            const t=.028+k*.144;
            const band=(du,dv,h)=>pt(u+du,-.431+dv,t+h+(du+.025)*.88);
            const l=band(-.025,-.025,0),r=band(.025,-.025,0),
              a=band(-.025,-.025,.066),b=band(.025,-.025,.066);
            tri(l,r,b,red);tri(l,b,a,red);
          }
        }
        for(let k=0;k<6;k++){
          const u=-2.25+k*.9;
          const profile=[[.058,1.982],[.117,2.014],[.149,2.095],[.153,2.231],[.132,2.318],[.065,2.372]];
          block(u,-.43,.12,.12,1.946,1.986,'#342e27');
          block(u,-.43,.138,.138,2.37,2.405,'#342e27');
          block(u,-.43,.016,.016,2.403,2.47,'#39362a');
          function rim(i,[r,t]){
            const a=i*Math.PI/8;
            return pt(u+r*Math.cos(a),-.43+r*Math.sin(a),t);
          }
          for(let n=1;n<profile.length;n++)for(let j=0;j<16;j++){
            const l=profile[n-1],r=profile[n];
            tri(rim(j,l),rim(j+1,l),rim(j+1,r),paper);
            tri(rim(j,l),rim(j+1,r),rim(j,r),paper);
          }
          // Three comma marks follow the curved paper face.
          for(let m=0;m<3;m++){
            const angle=m*Math.PI*2/3;
            const mark=(r,t)=>{
              const dx=Math.cos(angle)*r-Math.sin(angle)*t;
              return pt(u+dx,-.43-Math.sqrt(.155**2-dx**2),2.164+Math.sin(angle)*r+Math.cos(angle)*t);
            };
            for(let j=0;j<10;j++){
              const arc=n=>mark(.05+.038*Math.cos(n*Math.PI/5),.038*Math.sin(n*Math.PI/5));
              tri(mark(.05,0),arc(j),arc(j+1),red);
            }
            tri(mark(.02,.013),mark(.08,.019),mark(-.021,.081),red);
          }
        }
      }
    }
  });
}

// Miyamasu Fudo, OSM 138594114. The front faces across the approach.
// 2020 oblique and altar views https://jinjamemo.com/archives/miyamasumitakejinja.html
// Curtain and offerings from Nishimagome's July 2022 photo 5.
// Roof rise, rear, portico and altar depths estimated from the front.
function fudoHall(h,[a,b],[p,q]){
  const width=Math.hypot(p-a,q-b),c=(p-a)/width,s=(b-q)/width;
  const yaw=Math.atan2(s,c),x=(a+p)/2,z=(b+q)/2;
  const at=(u,v)=>[x+c*u-s*v,z-s*u-c*v];
  const inward=(i,j)=>(x-i)*s+(z-j)*c;
  const depth=Math.max(...h.rim[0].map(([i,j])=>inward(i,j)));
  const point=(u,v,y)=>{const [i,j]=at(u,v);return [i,y,j]};
  const half=width/2,run=depth/2;
  Object.assign(h,handmade,{height:h.lift+3.18,pitched:false,shape:'flat',shrine:id,
    campusArt:{
      wall(){},splitContact(){return true},drawElevation(){return true},
      roof(b,cap,{quad,box}){
        const height=v=>{
          const t=Math.max(0,1-Math.abs(v-run)/run);
          return cap+.39*t+.72*t*t;
        };
        const edge=(u,v,dy)=>point(u,v,height(v)+dy);
        for(let i=0;i<32;i++){
          const v=depth*i/32,t=depth*(i+1)/32;
          const layer=dy=>[edge(-half,v,dy),edge(half,v,dy),edge(half,t,dy),edge(-half,t,dy)];
          quad(...layer(0),i%2?'#87988a':'#899c90');
          quad(...layer(-.13).reverse(),'#d4cebc');
          for(const side of [-half,half]){
            const [l,r]=side<0?[v,t]:[t,v];
            quad(edge(side,l,0),edge(side,r,0),point(side,r,cap-.14),point(side,l,cap-.14),'#cec9ba');
          }
          const [xx,zz]=at(0,v);
          box(xx,height(v),zz,width+.01,.018,.022,yaw,'#60796f');
        }
        for(const v of [0,depth]){
          const [xx,zz]=at(0,v);
          box(xx,cap-.074,zz,width,.16,.09,yaw,'#71624c');
        }
        const [xx,zz]=at(0,run);
        box(xx,cap+1.145,zz,width+.04,.166,.19,yaw,'#647d73');
        for(const u of [-half,half]){
          const [i,j]=at(u,run);
          box(i,cap+1.21,j,.085,.3,.245,yaw,'#84998f');
        }
        return {clipped:true,height:(i,j)=>Math.abs(inward(i,j)-run)<.095?cap+1.228:height(inward(i,j)),
          contactBounds:{underside:cap-.26,top:cap+1.36}};
      },
      interior(b,{box,tri,store,offset}){
        const y=b.base;
        function block(u,v,w,d,lo,hi,color,material){
          const [xx,zz]=at(u,v);
          box(xx,y+(lo+hi)/2,zz,w,hi-lo,d,yaw,color);
          if(material&&store&&offset)store.add(solid(offset.x+xx,offset.z+zz,w/2,d/2,yaw,
            offset.y+y+lo,offset.y+y+hi,'wall',{material}));
        }
        const pt=(u,v,t)=>point(u,v,y+t);
        const quad=(a,b,c,d,tint)=>{tri(a,b,c,tint);tri(a,c,d,tint)};
        function lathe(u,v,profile,color,n=12){
          const p=(i,[r,t])=>pt(u+r*Math.cos(i*2*Math.PI/n),v+r*Math.sin(i*2*Math.PI/n),t);
          for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
            const l=profile[j-1],r=profile[j];
            quad(p(i,l),p(i+1,l),p(i+1,r),p(i,r),color);
          }
        }
        const rose='#a67e73',cream='#e1d6be';
        block(0,depth/2,width-.22,depth-.24,2.92,3.055,'#d5d0c4');
        for(let i=-6;i<=6;i++)block(i*.29,.61,.074,1.19,2.865,3.02,'#f1ead8');
        block(0,.42,3.26,.43,2.66,2.93,'#d9d5ca');
        block(0,.45,2.91,.19,2.46,2.68,rose);
        block(0,.87,3.16,1.68,0,.068,'#b9b3a5','stone');
        const back=depth-.4;
        block(0,(back+1.47)/2,3.14,back-1.47,.06,.47,'#aea99c','stone');
        block(0,(back+1.44)/2,3.17,back-1.44,.42,.5,'#bdbab1');
        block(0,back,3.12,.18,.47,2.96,cream,'stone');
        block(0,1.62,3.09,.27,2.39,2.93,cream,'stone');
        for(const side of [-1,1]){
          block(side*1.18,.45,.32,.32,.068,.112,'#969082','stone');
          block(side*1.18,.45,.222,.222,.112,2.73,rose,'stone');
          block(side*1.18,.45,.346,.54,2.57,2.74,'#b79181');
          block(side*1.46,(back+1.51)/2,.19,back-1.51,.48,2.94,cream,'stone');
          block(side*1.16,1.625,.74,.25,.49,2.42,cream,'stone');
          block(side*1.075,1.49,.327,.014,1.68,1.91,'#eee9dd');
          block(side*1.14,1.473,.081,.064,.76,.9,'#756c5f');
          block(side*1.14,1.436,.064,.012,.78,.84,'#403934');
        }
        // Dark timber lining and three stones. Only the documented
        // profiles and stepped seat are represented here, reliefs pending.
        for(let i=-7;i<=7;i++)block(i*.18,3.61,.18,.12,.5,2.92,i%2?'#4e3026':'#563429');
        block(0,3.61,2.73,.11,.5,2.92,'#412c22','wood');
        function tablet(u,v,w,lo,hi,tint){
          block(u,v,2*w,.21,lo,hi-w,tint,'stone');
          for(let i=0;i<12;i++){
            const p=(k,t)=>pt(u+w*Math.cos(k*Math.PI/12),v+t,hi-w+w*Math.sin(k*Math.PI/12));
            for(const t of [-.105,.105])tri(pt(u,v+t,hi-w),p(i,t),p(i+1,t),tint);
            quad(p(i,-.105),p(i,.105),p(i+1,.105),p(i+1,-.105),tint);
          }
        }
        tablet(-.85,3.14,.287,.5,1.82,'#5b544a');
        tablet(.85,3.14,.257,.5,1.63,'#48443c');
        block(0,2.96,.79,.59,.5,1.06,'#50483e','stone');
        block(0,2.98,.48,.39,1.06,1.21,'#645a4c');
        block(0,2.98,.313,.31,1.21,1.68,'#574f44');
        lathe(0,2.98,[[.16,1.65],[.245,1.73],[.197,1.77],[.224,1.8],[0,1.8]],'#776a5a');
        tablet(0,2.98,.183,1.8,2.5,'#908575');
        // Slatted offertory chest, flowers, burner and incense stand.
        block(0,1.67,.584,.402,.5,.903,'#926249','wood');
        for(let i=-4;i<=4;i++)block(i*.063,1.67,.032,.403,.903,.947,'#664630');
        for(const t of [.531,.894])block(0,1.46,.608,.032,t,t+.03,'#623f2f');
        block(.536,1.96,.374,.28,.5,.729,'#67432f','wood');
        block(.536,1.96,.45,.334,.72,.761,'#855943');
        lathe(.61,1.92,[[.04,.76],[.051,.86],[0,.86]],'#b88a54');
        for(let i=-2;i<=2;i++)block(.61+i*.012,1.92,.006,.009,.86,.935+.006*i,'#4d6757');
        block(0,2.29,.75,.427,.5,.939,'#49372b','wood');
        lathe(0,2.21,[[.06,.939],[.055,.97],[.09,1.014],[.08,1.05],[.093,1.065],[.072,1.066],[0,1.038]],'#b8b1a0');
        for(const side of [-1,1]){
          const u=side*.247;
          lathe(u,2.265,[[.038,.94],[.047,1.067],[.033,1.107],[0,1.107]],'#36464a');
          for(let i=-1;i<=1;i++){
            const t=1.29+i*.074;
            block(u+i*.031,2.265,.012,.012,1.091,t,'#506442');
            lathe(u+i*.031,2.265,[[.01,t-.035],[.045,t],[.023,t+.03],[0,t+.035]],['#ebd6c5','#cfaa48','#965a79'][i+1],6);
          }
        }
        // Paired swags gathered above the opening. Four folded shide.
        for(const side of [-1,1]){
          function fold(i,j){
            const f=i/24,g=j/8;
            return pt(side*1.52*f,1.346+.033*Math.sin(i*1.7+j*.8),
              2.62-g*(.183+.52*Math.sin(f*1.94))-.05*Math.sin(Math.PI*f));
          }
          const di=side<0?1:0,dj=1-di;
          for(let i=0;i<24;i++)for(let j=0;j<8;j++)
            quad(fold(i,j),fold(i+di,j+dj),fold(i+1,j+1),fold(i+dj,j+di),['#522663','#602a74','#693281','#58286f'][j%4]);
          for(const u of [.24,.75]){
            const paper=(k,d)=>pt(side*(u+(k%2?.034:-.014)+d),1.282,2.548-k*.054);
            for(let k=0;k<6;k++)quad(paper(k,.052),paper(k,-.052),paper(k+1,-.052),paper(k+1,.052),'#f6efda');
          }
        }
        block(0,1.26,.018,.018,2.36,2.618,'#a18047');
        lathe(0,1.26,[[.046,2.18],[.028,2.36],[.038,2.393],[0,2.42]],'#c6a26d');
        block(0,.158,1.024,.065,2.485,3.063,'#dbb669');
        block(0,.12,.999,.023,2.498,3.05,'#81452f');
        // Brush strokes on the two rows of the 宮益不動尊 tablet.
        function glyph(u,t,paths){
          for(const path of paths.split(' '))for(let i=2;i<path.length;i+=2){
            const a=Number(path[i-2]),b=Number(path[i-1]),c=Number(path[i]),d=Number(path[i+1]);
            const l=Math.hypot(c-a,d-b);
            const p=(m,n,k)=>pt(u+.022*(m-4.5)+k*(d-b)/l,.105,t-.022*n+k*(c-a)/l);
            quad(p(a,b,.007),p(c,d,.007),p(c,d,-.007),p(a,b,-.007),'#a1ccac');
          }
        }
        glyph(-.149,3.027,'4051 13128283 2363652523 4556 1676791916');
        glyph(.149,3.027,'2032 7052 0292 3315 6385 1619 167679 3639 5659 0999');
        glyph(-.297,2.771,'0191 61533406 4449 5487');
        glyph(0,2.771,'4011 0242 2129 0343460603 0545 0747 0948 606659 53838879');
        glyph(.297,2.771,'2031 7051 0191 1282851512 313423 515474 0797 656959 2839');
      }
    }
  });
}

// West return of the haiden, from the paved approach to the closed
// pickets by the honden. Inudenchi photographs 200615, 200656, 200710
// and 200721 (2018). The stone ledge carries five separate monuments.
// https://www.jinjyagoshuin.com/entry/miyamasumitake
function hallPassage(at,yaw,y,depth,kit,store,offset){
  const {quad,tri,put}=kit;
  const {block}=courtGarden(at,yaw,y,kit,store,offset);
  const pt=(u,v,h)=>{const [i,j]=at(u,v);return [i,y+h,j]};
  // Separate sanctuary roof. Start the ridge inside the haiden hip
  // so the front gable stays concealed. The pitches meet above the side
  // passage. Its gable end and rear extent are estimated from 200710.
  const front=3.65,back=depth+.047,half=3.492;
  const height=u=>{
    const t=1-Math.min(1,Math.abs(u)/half);
    return 4.074+.74*t+1.049*t*t;
  };
  for(let i=-16;i<16;i++){
    const l=half*i/16,r=half*(i+1)/16;
    const strip=(u,v,t)=>pt(u,v,height(u)+t);
    quad(strip(l,front,0),strip(r,front,0),strip(r,back,0),strip(l,back,0),i%2?'#8da69a':'#829b90');
    quad(strip(l,front,-.152),strip(l,back,-.152),strip(r,back,-.152),strip(r,front,-.152),'#d3cbb5');
    for(const v of [front,back]){
      const [a,b]=v===front?[l,r]:[r,l];
      quad(strip(a,v,-.174),strip(b,v,-.174),strip(b,v,0),strip(a,v,0),'#57534a');
      quad(pt(a,v,3.899),pt(b,v,3.899),strip(b,v,-.174),strip(a,v,-.174),'#cec4aa');
    }
  }
  block(0,(front+back)/2,6.976,back-front,3.89,4.057,'#d0cbb9','stone');
  block(0,(front+back)/2,.247,back-front+.108,5.823,6.023,'#637b70');
  for(const u of [-half,half])block(u,(front+back)/2,.066,back-front,3.886,4.079,'#534f47');
  if(store&&offset){
    const [i,j]=at(0,(front+back)/2);
    const cx=i+offset.x,cz=j+offset.z;
    store.add(solid(cx,cz,half,(back-front)/2,yaw,y+offset.y+3.89,y+offset.y+6.023,'roof',{
      sampleTop(a,b){
        const u=(a-cx)*Math.cos(yaw)-(b-cz)*Math.sin(yaw);
        return offset.y+y+(Math.abs(u)<.124?6.023:height(u));
      }
    }));
  }
  const end=8.91;
  // Raised veranda, posts and return rails continue the porch sill.
  // Plain rendered concrete is visible between the corner columns.
  for(const side of [-1,1]){
    const u=side*3.464;
    block(u,2.687,.622,7.454,.587,.73,'#bfb7a8','stone');
    block(side*3.716,2.687,.108,7.46,.514,.61,'#775e43','wood');
    for(let j=0;j<7;j++){
      const v=-.901+1.186*j;
      block(side*3.59,v,.123,.142,0,.591,'#7b6551','wood');
      block(side*3.655,v,.069,.077,.729,1.051,'#80674c','wood');
      if(j===0||j===6){
        block(side*3.655,v,.134,.134,.722,1.138,'#9b7b54','wood');
        for(const [w,t] of [[.147,1.134],[.096,1.169],[.065,1.202]])
          block(side*3.655,v,w,w,t,t+.035,'#a88a55');
      }
    }
    for(const t of [.818,1.018])
      block(side*3.655,2.664,.075,7.148,t,t+.051,'#62442f','wood');
    for(const v of [.203,3.066,6.075]){
      block(side*3.171,v,.205,.235,.733,3.647,'#c8c7b9','stone');
      block(side*3.171,v,.32,.361,3.395,3.594,'#b0b09e');
    }
    block(side*3.22,3.17,.24,6.57,3.52,3.693,'#d2cebc');
    for(let i=0;i<20;i++)
      block(side*4.138,.072+i*.331,2.09,.069,3.688,3.833,'#e6dfcc');
    // Square metal-framed lanterns hung from the front eaves.
    const lamp=side*4.488;
    block(lamp,.52,.031,.031,3.455,3.846,'#453e33','metal');
    block(lamp,.52,.343,.343,3.113,3.403,'#d1be8c','metal');
    for(const t of [3.082,3.373])block(lamp,.52,.401,.401,t,t+.045,'#443e34');
    for(const i of [-1,1])for(const j of [-1,1])
      block(lamp+i*.17,.52+j*.17,.029,.029,3.119,3.4,'#433d31');
    for(let k=0;k<4;k++)
      block(lamp,.52,.508-k*.1,.508-k*.1,3.412+k*.035,3.449+k*.035,'#504b3a','metal');
    // Back sanctuary seen beyond the corner column. The side elevation
    // has horizontal courses, projecting ties and a rain chain.
    const reach=depth-.62-6.34;
    block(side*2.305,6.34+reach/2,.28,reach,0,.675,'#a8a191','stone');
    for(let k=0;k<12;k++)
      block(side*2.277,6.34+reach/2,.045,reach,.734+k*.247,.973+k*.247,'#e2d8bd');
    for(const v of [6.61,depth-.806])
      block(side*2.332,v,.134,.156,.661,3.875,'#c4c4b6','stone');
    for(const t of [.719,1.688,3.332,3.655]){
      block(side*2.353,6.34+reach/2,.195,reach+.176,t,t+.134,'#c7c5b5','stone');
      for(const v of [6.61,depth-.806])block(side*2.458,v,.033,.076,t+.031,t+.107,'#947849');
    }
    for(let k=0;k<16;k++)block(side*2.804,6.424+k*.28,1.18,.054,3.788,3.913,'#ded6c2');
    block(side*3.178,6.74,.03,.03,.035,3.836,'#574f42','metal');
    for(let k=0;k<38;k++)
      block(side*3.178,6.74,k%2?.048:.02,k%2?.02:.048,.073+k*.097,.135+k*.097,'#786c50');
  }
  // The narrow west strip is outdoors. Keep it level with the apron,
  // with a darker band of loose stones and no invisible roof-edge wall.
  const start=-1.81,len=end-start,mid=(start+end)/2;
  block(-6.039,mid,1.206,len,0,.287,'#777364','stone');
  block(-6.039,mid,1.206,len,.286,.32,'#54493c');
  block(-5.36,mid,.152,len,0,.382,'#a29f93','stone');
  block(-5.36,mid,.158,len,.38,.417,'#bfbab0','stone');
  for(const v of [start,end])block(-5.966,v,1.36,.126,0,.409,'#ada89a','stone');
  block(-5.057,mid,.448,len,.001,.012,'#77695c');
  for(let j=0;j<19;j++)for(let k=0;k<2;k++)
    block(-4.581+k*.51,start+len*(j+.5)/19,.504,len/19-.006,.002,.023,granite[(j+3*k)%6]);
  for(let k=0;k<5;k++)for(let i=0;i<2;i++)
    block(-5.028+.445*k,-2.013-.401*i,.437,.394,.002,.021,granite[(k+2*i)%6]);
  // Low irregular river pebbles share the supporting bed underfoot.
  for(let j=0;j<101;j++)for(let k=0;k<4;k++){
    const phase=(j*4+k)*2.39996;
    const u=-5.218+.106*k+.012*Math.sin(phase),v=start+(j+.5)*len/101+.015*Math.cos(phase);
    const peak=pt(u+.009,v,.043+.013*Math.sin(phase));
    const rim=i=>pt(u+.061*Math.cos(phase+i*1.257),v+.064*Math.sin(phase+i*1.257),.012);
    for(let i=0;i<5;i++)tri(rim(i),rim(i+1),peak,['#a19481','#82786b','#b6aa94','#94867a','#b9ad99'][(j+3*k+i%2)%5]);
  }
  // The visitor path terminates here. The rear enclosure has no
  // observed public door. Leave the full length of the path accessible.
  for(let k=0;k<15;k++)
    block(-5.21+k*.191,end,.088,.062,.018,.786,'#ad9378','wood');
  for(const t of [.16,.611])block(-3.874,end+.026,2.824,.068,t,t+.082,'#a18769','wood');
  for(const [u,v,r,h] of [[-6.19,.208,.386,.54],[-5.87,2.592,.333,.438],[-6.264,3.816,.281,.57],
    [-6.032,9.618,.604,.718],[-4.622,9.751,.643,.874],[-3.577,9.813,.697,1.09]]){
    const [x,z]=at(u,v);
    satsuki(tri,x,y+(v>end?0:.296),z,r,h,yaw+v);
  }
}


// Haiden, OSM 138594047. Restored concrete hall. Facade and prayer
// fittings after the closed-door July 2022 view. Rear pitch is estimated.
// https://jinjamemo.com/archives/miyamasumitakejinja.html
// https://nishimagome.link/wp-content/uploads/2022/10/20220710_miyamasumitakejinja-11.jpg
function worshipHall(h,[a,b],[p,q],part,level){
  const width=Math.hypot(p-a,q-b),c=(p-a)/width,s=(b-q)/width;
  const x=(a+p)/2,z=(b+q)/2,yaw=Math.atan2(s,c);
  const at=(u,v)=>[x+c*u-s*v,z-s*u-c*v];
  const depth=Math.max(...h.rim[0].map(([i,j])=>(x-i)*s+(z-j)*c));
  guardians(part,at,level,yaw);
  // The source outline follows the eaves. Keep the actual wall line
  // in the map and ground collision ring, with overhead roof contacts
  // registered separately. Behind the veranda the sanctuary steps in.
  const wall=3.154,rear=2.27,join=6.34,back=depth-.62;
  h.rim=[[[-rear,back],[rear,back],[rear,join],[wall,join],[wall,0],
    [-wall,0],[-wall,join],[-rear,join]].map(([u,v])=>at(u,v))];
  const eave=4.05,half=width/2+.12,center=3.29,run=center+.12,ridge=2.51;
  function rise(u,v){
    const l=Math.abs(u)/half,t=Math.abs(v)/run;
    const f=Math.min((1-l)/(1-ridge/half),1-t);
    return 2.18*f*f+.43*f+.32*l**5*t**4;
  }
  Object.assign(h,handmade,{height:h.lift+eave,pitched:false,shape:'flat',colour:'#e4dcc6',shrine:id,
    campusArt:{
      wall(){},
      roof(b,cap,{quad,tri,box}){
        function surface(u,v,delta=0){
          const [xx,zz]=at(u,v+center);
          return [xx,cap+rise(u,v)+delta,zz];
        }
        // Nested contours end in a level ridge. Fold each corner into
        // the adjoining hip, with dark fascia under the copper courses.
        const row=(f,i)=>{
          const w=half+(ridge-half)*f,d=run*(1-f);
          const corners=[[-w,-d],[w,-d],[w,d],[-w,d]];
          return (t,dy=0)=>{
            const [u,v]=corners[i],[m,n]=corners[(i+1)%4];
            return surface(u+t*(m-u),v+t*(n-v),dy);
          };
        };
        for(let i=0;i<4;i++)for(let j=0;j<16;j++){
          const t=j/16,r=(j+1)/16,edge=row(0,i);
          quad(edge(t,-.18),edge(r,-.18),edge(r),edge(t),'#4b4945');
          tri(edge(r,-.18),edge(t,-.18),surface(0,0,-2.61),'#796d5c');
          for(let k=0;k<18;k++){
            const f=row(k/18,i),g=row((k+1)/18,i);
            const color=['#8ba397','#93aa9d','#8da69a'][k%3];
            if(k===17&&i%2)tri(f(t),f(r),g(t),color);
            else quad(f(t),f(r),g(r),g(t),color);
            const seam=row((k+.07)/18,i);
            quad(f(t,.005),f(r,.005),seam(r,.005),seam(t,.005),'#637f76');
          }
        }
        const [cx,cz]=at(0,center);
        box(cx,cap+2.712,cz,ridge*2+.32,.25,.3,yaw,'#546d62');
        box(cx,cap+2.872,cz,ridge*2+.54,.071,.38,yaw,'#889c90');
        for(const side of [-1,1]){
          const [xx,zz]=at(side*(ridge+.13),center);
          box(xx,cap+2.789,zz,.15,.45,.43,yaw,'#55786e');
        }
        return {x:cx,z:cz,w:half,d:run,yaw,top:cap+3.02,height(i,j){
          const u=(i-x)*c-(j-z)*s,v=(x-i)*s+(z-j)*c-center;
          if(Math.abs(v)<.215&&Math.abs(Math.abs(u)-ridge-.13)<.075)return cap+3.014;
          if(Math.abs(v)<.19&&Math.abs(u)<ridge+.27)return cap+2.908;
          return cap+rise(u,v);
        }};
      }
    }
  });
  const [cx,cz]=at(0,-1.35);
  part.sites.push({...handmade,id:id+'-haiden-porch',shrine:id,kind:'monument',type:'porch',x:cx,z:cz,
    ring:[at(-2.49,-2.13),at(2.49,-2.13),at(2.49,0),at(-2.49,0)],
    draw(site,ground,{box,quad,tri,put},store,offset){
      const y=level(ground);
      hallPassage(at,yaw,y,depth,{box,quad,tri,put},store,offset);
      function point(u,v,height){
        const [xx,zz]=at(u,v);
        return [xx,y+height,zz];
      }
      function block(u,v,w,d,lo,hi,tint,material){
        const [xx,zz]=at(u,v);
        box(xx,y+(lo+hi)/2,zz,w,hi-lo,d,yaw,tint);
        if(material&&offset&&store)store.add(solid(xx+offset.x,zz+offset.z,w/2,d/2,yaw,
          y+offset.y+lo,y+offset.y+hi,'wall',{material}));
      }
      const garden=courtGarden(at,yaw,y,{box,quad,tri,put},store,offset);
      for(const side of [-1,1]){
        const u=side*2.615;
        garden.bed(u,-1.563,.903,.897,.594);
        garden.tree(u,-1.563,.567,side<0?2.19:2.015,side<0?.64:.718,side<0?.686:2.074);
      }
      // Six slabs across the worship apron, dark mat in front of the box.
      for(let i=0;i<6;i++)for(let j=0;j<4;j++)
        block((i-2.5)*.711,-2.137-j*.526,.704,.52,.002,.022,granite[(i+2*j)%6]);
      block(0,-2.718,1.164,.943,.022,.032,'#554f48');
      // Raised sill and three closed door bays, recessed behind columns.
      block(0,-.46,7.32,.92,.02,.61,'#827c72','stone');
      block(0,-.52,7.55,1.04,.61,.73,'#bdb6a6','stone');
      for(const [u,w] of [[-2.26,.94],[0,2.14],[2.26,.94]]){
        block(u,-.07,w+.13,.15,.73,2.97,'#42392e');
        block(u,-.15,w,.035,.79,2.89,'#292622');
        const n=u===0?16:7;
        for(let i=0;i<n;i++)block(u+w*((i+.5)/n-.5),-.172,w/n-.013,.024,.84,2.82,
          i%2?'#3e362f':'#39342e');
        for(const side of [-1,1])block(u+side*w*.5,-.204,.068,.081,.74,2.96,'#524537');
      }
      for(const u of [-3.02,-1.34,1.34,3.02]){
        block(u,-.14,.214,.29,.7,3.55,'#d4d3c9');
        block(u,-.14,.333,.36,3.34,3.61,'#adaea6');
        block(u,-.32,.094,.025,3.025,3.119,'#b39751');
      }
      for(const height of [2.98,3.43,3.78])block(0,-.148,7.5,.34,height,height+.15,'#bec0b5');
      for(const side of [-1,1]){
        block(side*1.42,-1.325,.21,.22,0,3.355,'#967d76','wood');
        block(side*1.42,-.746,.24,1.47,3.112,3.31,'#8d7269');
        block(side*1.42,-1.325,.304,.322,3.235,3.439,'#b9b7ac');
        for(let i=0;i<5;i++)block(side*(1.48+.49*i),-.891,.065,.074,.71,1.046,'#826a53');
        for(const t of [.827,1.006])block(side*2.47,-.898,2.07,.083,t,t+.049,'#725843');
      }
      block(0,-1.325,3.23,.197,3.052,3.256,'#927471');
      // Projecting prayer canopy, cream rafter ends and layered fascia.
      block(0,-1.05,4.96,2.1,3.423,3.57,'#dedcd1','stone');
      for(let i=-7;i<=7;i++){
        block(i*.316,-1.062,.066,2.117,3.32,3.445,'#ebe8dc');
        block(i*.316,-2.126,.067,.016,3.33,3.426,'#d8bd78');
      }
      for(let k=0;k<4;k++)block(0,-2.106,5.04+.039*k,.134,3.53+k*.047,3.577+k*.047,
        k%2?'#524d46':'#756959');
      for(let i=0;i<9;i++){
        const line=(k,side)=>point(side*(2.57-.034*k),-2.169+k*.245,3.72+.025*k+.004*k*k);
        quad(line(i,-1),line(i,1),line(i+1,1),line(i+1,-1),i%2?'#8ea699':'#99b0a3');
      }
      for(const side of [-1,1]){
        // Gathered curtain panels, joined at the centre over the bell.
        for(let i=0;i<18;i++){
          const edge=(j,top)=>{
            const f=j/18;
            return point(side*f*1.32,-1.472-.022*Math.cos(f*8*Math.PI),
              top?3.086:2.921-.516*Math.sin(f*Math.PI*.57));
          };
          const l=side<0?i+1:i,r=side<0?i:i+1;
          quad(edge(l,0),edge(r,0),edge(r,1),edge(l,1),i%3?'#574257':'#634e64');
        }
        block(side*1.27,-1.458,.156,.047,.222,2.548,'#735f72');
        for(let i=0;i<4;i++){
          const u=.34+i*.215;
          const h=3.087-.061*Math.sin(u*2.3);
          block(side*u,-1.517,.043,.013,h-.056,h,'#e7dfc9');
          block(side*u+.019,-1.518,.044,.013,h-.11,h-.055,'#e7dfc9');
        }
      }
      // Bell and gathered rope. The short rope appears looped in 2022.
      for(let i=0;i<13;i++)block(.032*Math.sin(.36*i),-1.967+i*.034,.054,.059,
        3.329-i*.047,3.392-i*.047,i%2?'#bcab88':'#ded0ae');
      const bell=[[2.465,.048],[2.499,.102],[2.589,.13],[2.602,.139],[2.62,.139],[2.63,.121],[2.718,.097],[2.757,.031]];
      const rim=([t,r],i)=>point(r*Math.cos(i*Math.PI/10),-1.53-r*Math.sin(i*Math.PI/10),t);
      for(let i=0;i<20;i++)for(let k=1;k<bell.length;k++){
        const l=bell[k-1],m=bell[k];
        quad(rim(l,i),rim(m,i),rim(m,i+1),rim(l,i+1),k===4?'#a5764c':'#946147');
      }
      // Stone steps stop behind a low pale picket barrier.
      for(let i=0;i<3;i++)block(0,-1.51+i*.229,2.31,.229,0,.203*(i+1),'#aaa8a1','stone');
      for(const side of [-1,1]){
        const u=side*1.346;
        for(const t of [.09,.678])block(u,-1.842,1.59,.057,t,t+.071,'#bca37e');
        for(let i=0;i<9;i++){
          const a=side*(.596+i*.185);
          block(a,-1.88,.086,.057,.032,i<5?.923:.802,'#d4bd96');
        }
        if(store&&offset){
          const [xx,zz]=at(u,-1.866);
          store.add(solid(xx+offset.x,zz+offset.z,.805,.061,yaw,offset.y+y,offset.y+y+.893,'wall',{material:'wood'}));
        }
      }
      block(0,-1.91,1.051,.575,.052,.773,'#ad9276','wood');
      block(0,-2.206,.871,.033,.112,.742,'#c4b199');
      // Three rotating comma forms on the box and curtain.
      function tomoe(u,v,h,r,color){
        for(let j=0;j<3;j++){
          const theta=j*Math.PI*2/3;
          const arc=(i,side)=>{
            const t=i/22,angle=theta+2.36*t;
            const radius=.526+.434*t+side*.444*Math.sqrt(1-(2*t-1)**2)*(1-t**3);
            return point(u+r*radius*Math.cos(angle),v,h+r*radius*Math.sin(angle));
          };
          for(let k=0;k<22;k++)quad(arc(k,-1),arc(k,1),arc(k+1,1),arc(k+1,-1),color);
        }
      }
      tomoe(0,-2.227,.371,.187,'#242328');
      for(const side of [-1,1])tomoe(side*.846,-1.502,2.738,.154,'#eadfbc');
      for(const u of [-.475,.475]){
        block(u,-1.91,.079,.658,.01,.814,'#d4c3aa');
        block(u,-1.91,.113,.711,.004,.077,'#755d43');
      }
      block(0,-1.91,1.127,.657,.773,.82,'#79604a');
      for(let i=-5;i<=5;i++)block(i*.094,-1.91,.039,.631,.821,.864,'#c1a683');
    }});
}

// The west bed holds five stones but three works. The dated post and
// three courses of names belong with the intervening granite memorial.
// https://tokyowanyosai.com/sub/ibutu/sekihi/kinen-166.html
// https://note.com/shibuyasampo/n/n6c94d74afdf8
// https://www.jinjyagoshuin.com/entry/miyamasumitake
// Each part is [form, offset along bed, offset toward path, width, depth].
const westWorks=[
  ['miyamasu-kobayashi',35.6603887,139.7035162,[['portrait',0,0,.763,.492]]],
  ['miyamasu-1906',35.6604162,139.7035072,[
    ['date',-1.32951,.00892,.191,.19],['granite',0,0,.592,.552],['names',1.69664,-.06098,.625,.308]]],
  ['miyamasu-udagawa',35.6604463,139.703499,[['verse',0,0,1.161,.386]]]
];
function westRings(parts){
  return parts.map(([,u,v,w,d])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[u+i*w/2,v+j*d/2]));
}
function memorialWalk(data,part,frame,[a,b],[p,q],level){
  const yaw=Math.atan2(b-q,p-a)+Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
  for(const [name,lat,lon,parts] of westWorks){
    const [x,z]=frame.position(lat,lon);
    const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    const centers=parts.map(([,u,v])=>at(u,v));
    let claimed=false;
    for(const cell of data.cells.values())if(cell.sites.some(site=>site.art?.id===name||
      site.kind==='monument'&&centers.some(([i,j])=>Math.hypot(site.x-i,site.z-j)<.27)))claimed=true;
    if(claimed)continue;
    const ring=westRings(parts)[parts.length>>1].map(([u,v])=>at(u,v));
    part.sites.push({...handmade,id:name+'-mount',shrine:id,kind:'monument',type:'stele',x,z,ring,
      draw(site,ground,kit,store,offset){
        const y=level(ground);
        site.art={...handmade,id:name,x,z,viewBase:y,view:at(0,1.635),radius:.51,courtRadius:parts.length>1?2.68:2.25};
        westFigure(name,kit,x,z,yaw,y+.32,store,offset);
      }});
  }
}

export function westFigure(name,{box,tri,quad,parent},x=0,z=0,yaw=0,base=0,store,offset){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(const [form,du,dv,width,depth] of westWorks.find(w=>w[0]===name)[3]){
    const pt=(u,t,v)=>[x+c*(u+du)+s*(v+dv),base+t,z-s*(u+du)+c*(v+dv)];
    function contact(u,v,w,d,lo,hi){
      if(!store||!offset)return;
      const [i,,j]=pt(u,0,v);
      store.add(solid(i+offset.x,j+offset.z,w/2,d/2,yaw,base+offset.y+lo,base+offset.y+hi,'wall',{material:'stone'}));
    }
    function block(u,v,w,d,lo,hi,color,body=false){
      const [i,t,j]=pt(u,(lo+hi)/2,v);
      box(i,t,j,w,hi-lo,d,yaw,color);
      if(body)contact(u,v,w,d,lo,hi);
    }
    // Text on the stone is typeset. Record only verified portions.
    function inscription(u,t,v,w,h,lines){
      if(!parent||typeof document==='undefined')return;
      const canvas=document.createElement('canvas');
      canvas.width=512;canvas.height=Math.min(1536,Math.round(512*h/w));
      const ctx=canvas.getContext('2d');
      if(!ctx)return;
      ctx.textAlign='center';ctx.textBaseline='middle';
      for(const [text,left,top,size,step,horizontal] of lines){
        ctx.font=size+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
        for(const [i,ch] of Array.from(text).entries()){
          const a=left+(horizontal?step*i:0),b=top+(horizontal?0:step*i);
          ctx.fillStyle='#b5a689';ctx.fillText(ch,a+2,b+3);
          ctx.fillStyle='#433c31';ctx.fillText(ch,a,b);
        }
      }
      const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
      const ink=new MeshLambertMaterial({map,transparent:true,depthWrite:false,alphaTest:.1});
      const mesh=new Mesh(new PlaneGeometry(w,h),ink);
      mesh.position.set(...pt(u,t,v));mesh.rotation.y=yaw;
      mesh.geometry.addEventListener('dispose',()=>{map.dispose();ink.dispose()});
      mesh.receiveShadow=true;mesh.name=name+' inscription';parent.add(mesh);
    }
    function panel(w,h,t,v,tint){
      for(const side of [-1,1]){
        block(side*(w-.022)/2,v,.022,.012,t-h/2,t+h/2,tint);
        block(0,v,w-.044,.012,t+side*(h-.021)/2-.0105,t+side*(h-.021)/2+.0105,tint);
      }
    }
    if(form==='date'){
      block(0,0,width,depth,0,.624,'#97907e',true);
      block(0,0,.179,.18,.624,.639,'#a09a8d',true);
      panel(.165,.526,.321,.099,'#8d8674');
      inscription(0,.336,.097,.116,.472,[['明治卅九丙午年九月',256,105,162,164]]);
    }else if(form==='granite'){
      // David Sato's measured height, diameter and pedestal: .81, .25, .35 m.
      block(0,0,width,depth,0,.051,'#524e43',true);
      block(0,0,.581,.541,.051,.337,'#686457',true);
      block(0,0,.572,.531,.337,.35,'#75715f',true);
      panel(.531,.25,.19,.274,'#605d52');
      inscription(0,.197,.273,.468,.202,[['明治三十七八年',447,48,60,-64,true],['戰役紀念',429,149,98,-115,true]]);
      const rows=[[.35,.119],[.369,.125],[.492,.125],[.497,.113],[.515,.113],[.52,.125],
        [.846,.125],[.904,.12],[.975,.106],[1.033,.086],[1.089,.056],[1.134,.025],[1.16,0]];
      const edge=([t,r],i)=>pt(r*Math.cos(i*Math.PI/12),t,-r*Math.sin(i*Math.PI/12));
      for(let j=1;j<rows.length;j++){
        const a=rows[j-1],b=rows[j];
        if(store&&offset){
          const [i,,k]=pt(0,0,0);
          store.add(round(i+offset.x,k+offset.z,(a[1]+b[1])/2,base+offset.y+a[0],base+offset.y+b[0],'wall',{material:'stone'}));
        }
        for(let i=0;i<24;i++){
          const tint=j===4?'#857c6d':['#c9c1b1','#c4beaf','#cec8bb','#c7c2b8'][(i+3*j)%4];
          if(b[1])quad(edge(a,i),edge(a,i+1),edge(b,i+1),edge(b,i),tint);
          else tri(edge(a,i),edge(a,i+1),edge(b,i),tint);
        }
      }
    }else if(form==='names'){
      block(0,0,width,depth,0,.136,'#8b8070',true);
      for(let j=0;j<3;j++){
        const low=.136+j*.361,w=.569+.014*j;
        block(0,0,w,.259,low,low+.353,['#aaa18e','#a69f92','#928a7b'][j],true);
        block(0,0,w-.032,.228,low+.353,low+.361,'#756f63',true);
        panel(w-.032,.322,low+.176,.133,'#b6ab96');
      }
      inscription(0,.673,.131,.482,.259,[['寄附者連名',459,42,41,48],['市野兼吉',393,67,38,48]]);
      inscription(0,1.035,.131,.487,.257,[['稲垣治三郎',444,42,37,45],['子安重蔵',378,85,37,45]]);
      inscription(0,.316,.131,.481,.26,[['辻村吉五郎',441,43,39,46]]);
    }else if(form==='verse'){
      const rows=[[0,-.58,.581],[.244,-.566,.524],[.463,-.488,.526],[.857,-.463,.484],
        [1.018,-.38,.424],[1.129,-.281,.321],[1.201,-.102,.264]];
      const row=([t,l,r])=>[[l+.093,.15],[r-.079,.15],[r,.062],[r-.018,-.131],
        [r-.081,-.193],[l+.097,-.181],[l,-.106],[l+.017,.08]].map(([u,v])=>pt(u,t,v));
      for(let i=1;i<rows.length;i++){
        const a=row(rows[i-1]),b=row(rows[i]);
        for(let j=0;j<8;j++)quad(a[j],a[(j+1)%8],b[(j+1)%8],b[j],
          j===0?'#81796a':['#786f60','#736f61','#978b78','#6d685b'][(i+j)%4]);
        const [,l,r]=rows[i-1];
        contact((l+r)/2,-.02,r-l,.334,rows[i-1][0],rows[i][0]);
      }
      const top=row(rows.at(-1));
      for(let i=1;i<7;i++)tri(top[0],top[i],top[i+1],'#99907c');
      for(const u of [-.34,-.289,.328]){
        for(let k=0;k<5;k++){
          const a=u+.023*Math.sin(k*1.6),b=u+.023*Math.sin((k+1)*1.6);
          quad(pt(a,.05+k*.161,.151),pt(a+.021,.05+k*.161,.169),
            pt(b+.021,.211+k*.161,.169),pt(b,.211+k*.161,.151),'#635a4c');
        }
      }
      inscription(0,.558,.153,.586,.869,[['名月や',306,74,76,94],['御嶽能苑に',455,163,49,63],
        ['讃え佇つ',127,291,65,91],['麗哉',44,584,49,58]]);
    }else{
      block(0,0,width,depth,0,.112,'#58564d',true);
      block(0,0,.607,.24,.112,1.471,'#484742',true);
      block(0,.135,.475,.033,.764,1.356,'#9b9781');
      panel(.486,.606,1.06,.153,'#797662');
      inscription(0,.446,.123,.481,.54,[['勲四等瑞宝章',457,54,44,50],['小林總一郎氏',390,48,45,52],
        ['宮益坂',57,315,38,45]]);
      kobayashiRelief(pt,tri,quad);
    }
  }
}

// Shallow modeled relief. The head turns toward the approach. Spectacle
// rims, swept hair, shirt collar and lapels stand proud of the ground.
function kobayashiRelief(pt,tri,quad){
  function curve(nodes,w,color){
    for(let i=1;i<nodes.length;i++){
      const [x,t,v]=nodes[i-1],[p,h,d]=nodes[i];
      const scale=w/Math.hypot(p-x,h-t),a=(h-t)*scale,b=(x-p)*scale;
      quad(pt(x+a,t+b,v),pt(p+a,h+b,d),pt(p-a,h-b,d),pt(x-a,t-b,v),color);
    }
  }
  function layer(rows,tint){
    const point=([t,x,r,d],i)=>{
      const a=i*Math.PI/14;
      return pt(x-r*Math.cos(a),t,.151+Math.sin(a)*d);
    };
    for(let k=1;k<rows.length;k++)for(let i=0;i<14;i++)
      quad(point(rows[k-1],i),point(rows[k-1],i+1),point(rows[k],i+1),point(rows[k],i),tint);
  }
  const dark='#68695c',edge='#c0bba1';
  layer([[.801,0,.188,.012],[.904,.007,.183,.019],[.95,.018,.154,.018],[1.008,.019,.089,.011],
    [1.072,.006,.064,.013]],'#97937d');
  layer([[.997,-.026,.033,.016],[1.024,-.02,.063,.029],[1.088,-.012,.085,.034],
    [1.161,.002,.106,.036],[1.22,.008,.101,.031],[1.257,.013,.086,.024],[1.294,.016,.047,.014],
    [1.3,.016,.012,.006]],'#b2af94');
  layer([[1.203,.029,.086,.03],[1.24,.013,.105,.034],[1.288,.018,.082,.026],[1.314,.018,.041,.012],
    [1.317,.009,.016,.004]],'#a4a48e');
  for(let i=0;i<6;i++)curve([[-.063+i*.01,1.245+i*.009,.182],
    [-.02+i*.01,1.267+i*.008,.186],[.045+i*.009,1.254+i*.006,.183],[.098,1.205+i*.006,.172]],.0023,edge);
  for(const [u,r] of [[-.075,.03],[.007,.041]]){
    const ring=Array.from({length:17},(_,j)=>{
      const a=j*Math.PI/8;
      return [u+r*Math.cos(a),1.152+.032*Math.sin(a),.193-.008*Math.abs(Math.cos(a))];
    });
    curve(ring,.0034,dark);
    curve([[u-.017,1.154,.189],[u,1.159,.19],[u+.015,1.155,.19]],.0026,dark);
  }
  curve([[-.046,1.159,.192],[-.038,1.164,.196],[-.03,1.159,.192]],.003,dark);
  curve([[.042,1.17,.189],[.081,1.163,.179],[.103,1.144,.163]],.0027,dark);
  tri(pt(-.037,1.16,.188),pt(-.072,1.101,.204),pt(-.026,1.091,.186),'#bcb99f');
  curve([[-.067,1.093,.202],[-.049,1.091,.196],[-.041,1.096,.19]],.002,dark);
  curve([[-.065,1.067,.186],[-.036,1.07,.191],[-.006,1.064,.186]],.0024,dark);
  for(const side of [-1,1]){
    curve([[-.018+side*.067,1.006,.17],[-.018+side*.04,.933,.175],[-.018,.968,.179]],.005,edge);
    curve([[-.018+side*.074,1.005,.167],[-.018+side*.105,.949,.168],
      [-.018+side*.08,.932,.173],[-.018+side*.101,.919,.17],[-.018+side*.043,.812,.169]],.0035,dark);
  }
  curve([[-.018,.966,.18],[-.021,.947,.18],[-.027,.806,.169]],.013,'#777769');
}


// Basho verse stone. May 2025 recto and verso, 2020 position relative
// to the counter and the clipped shrubs on the right of Miyamasu Fudo.
// https://ameblo.jp/sakurai-1963/entry-12910115286.html
// https://geo.d51498.com/urawa0328/tokyo/mitake.html
const bashoId='miyamasu-basho-stone';
function bashoStone(data,part,[a,b],[p,q],level){
  const width=Math.hypot(p-a,q-b),c=(p-a)/width,s=(b-q)/width;
  // Share the planter frame with the court, above the commercial floors.
  const x=(a+p)/2+c*2.061-s*1.79,z=(b+q)/2-s*2.061-c*1.79;
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  for(const cell of data.cells.values())for(const site of cell.sites)
    if(site.art?.id===bashoId||(site.kind==='monument'&&Math.hypot(site.x-x,site.z-z)<.32))return;
  const ring=bashoBase.map(([u,v])=>at(u,v));
  part.sites.push({...handmade,id:id+'-basho',shrine:id,kind:'monument',type:'stele',x,z,ring,
    draw(site,ground,kit,store,offset){
      const y=level(ground);
      site.art={...handmade,id:bashoId,x,z,viewBase:y,view:at(.192,1.906),radius:.34,courtRadius:2.66};
      bashoFigure(kit,x,z,Math.atan2(s,c),y+.38,store,offset);
    }});
}
const bashoBase=[[-.245,.114],[-.212,.162],[.202,.162],[.241,.124],[.241,-.126],[.211,-.16],[-.203,-.16],[-.245,-.111]];

export function bashoFigure({quad,tri,parent},x=0,z=0,yaw=0,base=0,store,offset){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const pt=(u,t,v)=>[x+c*u+s*v,base+t,z-s*u+c*v];
  function join(a,b,palette){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(a[i],a[j],b[j],b[i],palette[i%palette.length]);
    }
  }
  function contact(l,r,d,lo,hi){
    const [i,,j]=pt((l+r)/2,0,0);
    if(store&&offset)store.add(solid(offset.x+i,offset.z+j,(r-l)/2,d,yaw,
      offset.y+base+lo,offset.y+base+hi,'wall',{material:'stone'}));
  }
  const foot=(h,f)=>bashoBase.map(([u,v])=>pt(u*f,h,v*f));
  const lower=foot(0,1),lip=foot(.061,.994),upper=foot(.076,.944);
  join(lower,lip,['#635d53','#70695d','#5c594f']);
  join(lip,upper,['#82796b','#777265']);
  for(let i=1;i<7;i++){
    tri(upper[0],upper[i],upper[i+1],'#797164');
    tri(lower[0],lower[i+1],lower[i],'#645f57');
  }
  contact(-.245,.241,.162,0,.076);
  // Flat writing faces, fractured arrises and a shoulder rising to the right.
  const section=[
    [.076,-.151,.143,.071],[.153,-.156,.148,.074],[.467,-.153,.168,.079],
    [.576,-.186,.167,.082],[.716,-.216,.143,.077],[.825,-.149,.139,.071],
    [.951,-.081,.137,.067],[1.018,-.018,.15,.056],[1.062,.025,.106,.039],
    [1.086,.036,.087,.018]
  ];
  const row=([h,l,r,d])=>{
    const z=h>.951?d:.064;
    return [[l+.019,z],[r-.016,z],[r,z*.5],[r-.007,-d*.75],
      [r-.022,-z],[l+.026,-z],[l,-z*.55],[l,z*.58]].map(([u,v])=>pt(u,h,v));
  };
  for(let k=1;k<section.length;k++){
    const a=section[k-1],b=section[k];
    join(row(a),row(b),['#756b63','#847a6e','#5f5952','#756e60','#625c54','#827668','#58504a','#6a6159']);
    contact((a[1]+b[1])*.5,(a[2]+b[2])*.5,.069,a[0],b[0]);
  }
  const crown=row(section.at(-1));
  for(let j=1;j<7;j++)tri(crown[0],crown[j],crown[j+1],'#908678');
  // Offerings are part of the plinth. Leave the walking surface unchanged.
  for(let i=0;i<23;i++){
    const u=-.177+(i%13)*.029+.005*Math.sin(3*i);
    const v=.095+Math.floor(i/13)*.028+.008*Math.cos(i*1.7);
    const t=.076+(i%4)*.00021,r=.011+.002*Math.cos(i);
    const edge=(j,h)=>pt(u+r*Math.cos(j*Math.PI/5),t+h,v-r*Math.sin(j*Math.PI/5));
    for(let j=0;j<10;j++){
      tri(pt(u,t+.002, v),edge(j,.002),edge(j+1,.002),['#897451','#a19279','#928c80','#78614a'][i%4]);
      quad(edge(j,0),edge(j+1,0),edge(j+1,.002),edge(j,.002),'#594933');
    }
  }
  if(!parent||typeof document==='undefined')return;
  // Typeset only the attested text. Smaller donor names remain unresolved.
  for(const side of [1,-1]){
    const canvas=document.createElement('canvas');
    canvas.width=384;canvas.height=1280;
    const ctx=canvas.getContext('2d');
    if(!ctx)continue;
    ctx.textAlign='center';ctx.textBaseline='middle';
    function column(str,u,t,step,font){
      ctx.font=font+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
      for(const [k,ch] of Array.from(str).entries()){
        const v=t+k*step;
        ctx.fillStyle='#b1a08b';ctx.fillText(ch,u+1,v+2);
        ctx.fillStyle='#574c43';ctx.fillText(ch,u,v);
      }
    }
    if(side>0){
      column('眼にかゝる時や',226,118,101,84);
      column('殊更さ月不二',132,434,125,88);
      column('芭蕉翁',330,614,79,57);
    }else{
      column('文化八年五月',168,78,98,78);
      column('栗庵宇橋社中',284,443,77,63);
    }
    const map=new CanvasTexture(canvas);
    map.colorSpace=SRGBColorSpace;
    const ink=new MeshLambertMaterial({map,transparent:true,depthWrite:false,alphaTest:.1});
    const face=new Mesh(new PlaneGeometry(.235,.767),ink);
    face.rotation.y=yaw+(side<0?Math.PI:0);
    face.position.set(...pt(.002,.55,.0655*side));
    face.receiveShadow=true;
    face.name='Basho verse stone';
    face.geometry.addEventListener('dispose',()=>{map.dispose();ink.dispose()});
    parent.add(face);
  }
}


// OSM 5001546615. The vertical title faces the basin. Dimensions
// estimated against the balustrade in the 2020 and July 2022 views.
// https://jinjamemo.com/archives/miyamasumitakejinja.html
// https://nishimagome.link/wp-content/uploads/2022/10/20220710_miyamasumitakejinja-7.jpg
const meijiId='miyamasu-meiji-marker';
function meijiMarker(data,part,frame,yaw,level){
  const [x,z]=frame.position(35.6602459,139.7036026);
  for(const cell of data.cells.values())for(const site of cell.sites)
    if(site.art?.id===meijiId||(site.kind==='monument'&&Math.hypot(site.x-x,site.z-z)<.55))return;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const ring=[at(-.563,-.51),at(.563,-.51),at(.563,.51),at(-.563,.51)];
  part.sites.push({...handmade,id:id+'-meiji',shrine:id,kind:'monument',type:'stele',x,z,ring,
    draw(site,ground,kit,store,offset){
      const base=level(ground);
      site.art={...handmade,id:meijiId,x,z,viewBase:base,view:at(.21,1.59),radius:.8,courtRadius:2.3};
      meijiFigure(kit,x,z,yaw,base,store,offset);
    }});
}

// Same stepped stone in the Journal and on the terrace. The unconfirmed
// smaller side inscription is intentionally left for a legible side view.
export function meijiFigure({box,quad,parent},x=0,z=0,yaw=0,base=0,store,offset){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const pt=(u,t,v)=>[x+c*u+s*v,base+t,z-s*u+c*v];
  function course(w,d,lo,hi,batter,tint){
    const h=hi-batter;
    box(x,base+(lo+h)/2,z,w,h-lo,d,yaw,tint);
    const ring=(f,y)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>pt(u*(w/2-f),y,v*(d/2-f)));
    const a=ring(0,h),b=ring(batter,hi);
    for(let k=0;k<4;k++){
      const j=(k+1)%4;
      quad(a[k],a[j],b[j],b[k],'#b9ae96');
    }
    quad(...b,'#d1c6ad');
    if(store&&offset)store.add(solid(offset.x+x,offset.z+z,w/2,d/2,yaw,
      offset.y+base+lo,offset.y+base+hi,'wall',{material:'stone'}));
  }
  course(1.126,1.02,0,.144,.017,'#aaa18f');
  course(.752,.69,.144,.455,.023,'#b2a993');
  course(.289,.284,.455,1.057,.003,'#c1b79f');
  course(.287,.282,1.057,2.398,.009,'#c9c0aa');
  if(!parent||typeof document==='undefined')return;
  const stone=document.createElement('canvas');
  stone.width=256;stone.height=2048;
  const ctx=stone.getContext('2d');
  if(!ctx)return;
  ctx.font='bold 134px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  for(const [k,ch] of Array.from('明治天皇御嶽神社御小休所阯').entries()){
    const t=(k+.5)*stone.height/13;
    ctx.fillStyle='#eee0bb';
    ctx.fillText(ch,129,t+3);
    ctx.fillStyle='#624831';
    ctx.fillText(ch,128,t);
  }
  const map=new CanvasTexture(stone);
  map.colorSpace=SRGBColorSpace;
  const ink=new MeshLambertMaterial({map,transparent:true,depthWrite:false,alphaTest:.12});
  const face=new Mesh(new PlaneGeometry(.236,1.856),ink);
  face.rotation.y=yaw;
  face.position.set(...pt(0,1.427,.144));
  face.receiveShadow=true;
  face.name='Miyamasu memorial inscription';
  face.geometry.addEventListener('dispose',()=>{map.dispose();ink.dispose()});
  parent.add(face);
}


// Miyamasu Mitake bronze wolf guardians. The mapped nodes 5002324149
// and 5002324150 fall inside the photographed fence span. Keep the
// pair outside the pickets, looking inward with their backs to the paths.
// https://shibuyamiyamasu.jp/?page_id=396
// https://www.jinjyagoshuin.com/entry/miyamasumitake (200426–200458)
// https://nishimagome.link/2022/10/14/miyamasumitake-jinjya/ (9–11)
export function wolfPairFigure(kit){
  const part={sites:[]};
  guardians(part,(u,v)=>[u,-v-3.18],()=>0,0,true);
  for(const site of part.sites)site.draw(site,()=>0,kit);
}

function guardians(part,at,level,hallYaw,miniature=false){
  for(const side of [-1,1]){
    const open=side>0;
    const [x,z]=at(side*2.64,-3.18),yaw=hallYaw-side*Math.PI/2;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const plan=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    const ring=[plan(-.318,-.504),plan(.318,-.504),plan(.318,.504),plan(-.318,.504)];
    part.sites.push({...handmade,id:id+(open?'-wolf-a':'-wolf-un'),shrine:id,
      kind:'monument',type:'guardian',x,z,ring,draw(site,ground,{box,quad,tri},store,offset){
        const floor=level(ground);
        // Both plinths share a single inspection and Journal record. Keep
        // the prompt on the upper court, out of the building below it.
        if(!open&&!miniature){
          const [mx,mz]=at(0,-3.18);
          site.art={...handmade,id:'miyamasu-mitake-wolves',x:mx,z:mz,viewBase:floor,
            view:at(0,-6.4),radius:3.14,courtRadius:3.75};
        }
        function slab(w,d,lo,hi,color,material){
          box(x,floor+(hi+lo)/2,z,w,hi-lo,d,yaw,color);
          if(store&&offset)store.add(solid(x+offset.x,z+offset.z,w/2,d/2,yaw,
            floor+lo+offset.y,floor+hi+offset.y,'wall',{material}));
        }
        slab(.636,1.008,0,.093,'#aaa195','stone');
        slab(.522,.863,.093,.437,'#beb1a1','stone');
        slab(.626,.984,.437,.591,'#cfc2b2','stone');
        slab(.401,.727,.591,.666,'#607b73','metal');
        const base=floor+.666,bronze='#56766f',light='#73938a',deep='#3d5856',shade='#293f40';
        // Anatomical sections in metres, right, up, forward. The muzzle,
        // paws and tucked tail have their own axes and taper.
        function P(u,h,v){
          const [a,b]=plan(u,v);
          return [a,base+h,b];
        }
        function loft(rows,tint,forward=false,n=12){
          const edge=([u,h,v,rx,r],i)=>{
            const q=i*Math.PI*2/n;
            return forward?P(u+rx*Math.cos(q),h+r*Math.sin(q),v):P(u+rx*Math.cos(q),h,v+r*Math.sin(q));
          };
          for(let i=0;i<n;i++){
            const j=forward?i-1:i+1;
            const first=rows[0],last=rows.at(-1);
            tri(P(...first),edge(first,i),edge(first,j),tint);
            for(let k=1;k<rows.length;k++){
              const a=rows[k-1],b=rows[k];
              quad(edge(a,i),edge(b,i),edge(b,j),edge(a,j),tint);
            }
            tri(P(...last),edge(last,j),edge(last,i),tint);
          }
        }
        loft([[0,0,-.169,.114,.134],[0,.121,-.16,.147,.163],[0,.238,-.112,.133,.18],
          [0,.332,-.049,.142,.205],[0,.437,.009,.17,.211],[0,.534,.045,.166,.193],
          [0,.617,.064,.144,.145],[0,.688,.088,.116,.126],[0,.762,.112,.106,.104]],bronze,false,18);
        for(const u of [-1,1]){
          const limb=(rows,tint,forward=false,n=10)=>loft(rows.map(([a,...r])=>[u*a,...r]),tint,forward,n);
          // Haunch, hock, and hind foot.
          limb([[.109,.008,-.186,.061,.114],[.116,.107,-.168,.078,.121],
            [.121,.201,-.131,.074,.113],[.12,.268,-.102,.054,.079],[.113,.302,-.086,.021,.046]],bronze);
          limb([[.123,.039,-.2,.052,.038],[.139,.038,-.08,.049,.037],[.142,.026,.007,.05,.027]],bronze,true);
          // Weight-bearing forelegs bow slightly around the breast.
          limb([[.106,.026,.22,.043,.055],[.107,.092,.19,.038,.048],[.109,.237,.15,.04,.05],
            [.111,.337,.124,.049,.062],[.114,.432,.101,.066,.092],[.11,.535,.085,.064,.083],
            [.103,.587,.064,.042,.049]],bronze);
          limb([[.109,.042,.174,.039,.034],[.107,.046,.228,.057,.046],[.105,.028,.281,.063,.029]],bronze,true);
          for(let i=-1.5;i<2;i++){
            const t=.105+i*.029,f=.338-.011*i*i;
            limb([[t,.029,.257,.016,.027],[t,.028,f-.02,.016,.024],[t,.018,f,.009,.013]],light,true,7);
            const a=.14+i*.024;
            limb([[a,.026,-.021,.013,.024],[a,.018,.036-.007*i*i,.011,.016]],bronze,true,7);
          }
        }
        // Tail curls around the outer haunch.
        const tail=open?-1:1;
        loft([[0,.104,-.346,.064,.033],[tail*.081,.084,-.318,.104,.044],
          [tail*.146,.065,-.262,.067,.045],[tail*.176,.052,-.172,.042,.044],
          [tail*.17,.053,-.088,.038,.035],[tail*.159,.061,-.048,.008,.011]],light,true);
        loft([[0,.64,.124,.081,.096],[0,.708,.127,.107,.13],[0,.789,.135,.123,.135],
          [0,.853,.133,.113,.115],[0,.897,.117,.082,.086],[0,.917,.109,.037,.054]],bronze,false,16);
        for(const u of [-1,1]){
          loft([[u*.074,.823,.081,.048,.056],[u*.094,.896,.071,.044,.051],
            [u*.115,.965,.057,.024,.029],[u*.127,1.001,.048,.007,.009]],light);
          const ear=[P(u*.062,.881,.119),P(u*.118,.891,.119),P(u*.125,.975,.077)];
          if(u<0)ear.reverse();
          tri(...ear,deep);
          const eye=(a,h,v,w,d,color)=>loft([[u*a,h,v,w,d],[u*a,h,v+.012,w*.74,d*.62]],color,true,9);
          eye(.069,.818,.233,.03,.017,shade);
          eye(.069,.817,.245,.015,.01,light);
          eye(.069,.817,.257,.007,.008,deep);
          eye(.074,.841,.222,.036,.012,light);
          loft([[u*.083,.612,.169,.009,.012],[u*.098,.687,.174,.018,.03],
            [u*.102,.761,.168,.022,.047],[u*.087,.797,.163,.025,.046]],light);
        }
        loft([[0,.773,.185,.095,.065],[0,.762,.262,.073,.049],
          [0,.759,.331,.055,.037],[0,.768,.365,.04,.029]],bronze,true);
        loft([[0,.773,.345,.043,.027],[0,.781,.377,.033,.021]],deep,true);
        if(open){
          loft([[0,.701,.194,.071,.044],[0,.67,.266,.057,.031],[0,.651,.33,.041,.02]],deep,true);
          loft([[0,.689,.235,.046,.014],[0,.678,.311,.039,.012],[0,.65,.35,.026,.008]],bronze,true);
          for(const u of [-1,1])for(let i=0;i<4;i++){
            const v=.271+.018*i;
            loft([[u*.041,i===3?.692:.706,v,.003,.003],[u*.043,.73,v,.008,.008]],light,false,6);
          }
        }else{
          loft([[0,.7,.183,.067,.045],[0,.706,.274,.054,.027],[0,.724,.345,.036,.009]],deep,true);
        }
        if(!store||!offset)return;
        // Narrow contacts at the ankles leave the space under the chest.
        function contact(u,v,w,d,lo,hi){
          const [a,b]=plan(u,v);
          store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,
            base+offset.y+lo,base+offset.y+hi,'wall',{material:'metal'}));
        }
        contact(0,-.14,.353,.346,0,.328);
        for(const u of [-.107,.107])contact(u,.195,.099,.155,0,.372);
        contact(0,.006,.307,.386,.316,.618);
        contact(0,.114,.221,.223,.593,.909);
        contact(0,.291,.116,.161,open?.64:.69,.795);
      }});
  }
}

// Inferred satsuki azalea, clipped low with fine terminal leaves and May–June flowers.
function satsuki(tri,x,y,z,r,h,phase){
  const date=worldDate(),day=100*(date.getUTCMonth()+1)+date.getUTCDate();
  const at=(a,d,t)=>[x+r*d*Math.cos(a),y+h*t,z+r*d*Math.sin(a)];
  const rings=[[.56,0],[1,.34],[.86,.77],[.52,.94],[0,1]];
  for(let k=0;k<13;k++){
    const a=phase+k*2*Math.PI/13,b=a+2*Math.PI/13;
    for(let j=1;j<5;j++){
      const p=at(a,...rings[j-1]),q=at(b,...rings[j-1]),v=at(a,...rings[j]);
      const tone=['','#294926','#42642f','#547838','#6c883d'][j];
      tri(p,v,q,tone);
      if(j<4)tri(q,v,at(b,...rings[j]),tone);
      if(j===1)continue;
      // Narrow folded blades, alternating around a short rising shoot.
      const shoot=(t,d,h,w=0)=>[v[0]+d*Math.cos(t)-w*Math.sin(t),v[1]+h,v[2]+d*Math.sin(t)+w*Math.cos(t)];
      for(let i=0;i<5;i++){
        const t=a+i*2.4,d=.032+.014*Math.sin(k+i),h=.016+.006*i;
        const tip=shoot(t,d,h),ridge=shoot(t,d*.56,h*.72);
        for(const side of [-1,1]){
          const edge=shoot(t,d*.51,h*.43,side*.008);
          const tint=side===1?'#799647':'#52782e';
          tri(v,ridge,edge,tint);tri(edge,ridge,v,tint);
          tri(ridge,tip,edge,tint);tri(edge,tip,ridge,tint);
        }
      }
      if(day>=520&&day<=615&&(k+j)%4===0){
        // Five joined, flared lobes with a dark throat and flecked upper petal.
        const petal=(angle,d,lift)=>shoot(a,.7*lift-.7*d*Math.cos(angle),
          .7*lift+.7*d*Math.cos(angle),d*Math.sin(angle));
        for(let i=0;i<5;i++){
          const t=i*2*Math.PI/5;
          const left=petal(t-Math.PI/5,.021,.038),right=petal(t+Math.PI/5,.021,.038);
          const lip=petal(t,.034,.044);
          tri(v,left,right,'#b92e59');tri(v,right,left,'#b92e59');
          tri(left,lip,right,i?'#ea6690':'#d44673');tri(right,lip,left,'#ee829b');
          if(!i)for(const u of [-.19,0,.19])
            tri(petal(u-.07,.022,.041),petal(u+.07,.022,.041),petal(u,.027,.044),'#84213e');
        }
      }
    }
  }
}
