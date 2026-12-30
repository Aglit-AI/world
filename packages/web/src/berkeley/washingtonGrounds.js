// Local metres east/south from the surveyed shaft. Public-plan sources:
// https://parkplanning.nps.gov/showFile.cfm?projectID=31299&sfid=163336#page=13
// NPS 2013 fig 1.3: 147' and 240' circles. NPS nomination, pp 38–39, 88:
// https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/66000035.pdf
// 50 aluminum staffs (~24'), Ash Rose / Mesabi Black, eight curved seats,
// and 30" rose retaining walls. Approved east front, Feb 2017 pp 18–20:
// https://www.ncpc.gov/docs/actions/2017February/Washington_Monument_Visitor_Screening_Facility_Recommendation_6176_Feb2017.pdf
// https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm
// K. Graczyk, Oct 11 2023, fork and east queue views. Seat arcs and path
// offsets estimated from Esri World Imagery (capture date unknown):
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/100289/74976
// OpenFreeMap 14/4686/6268, 20261220. Keep the two ascending forks and
// the open east lawn. No axial road. Cloth size and wind are illustrative.
import * as T from 'three';
import {addBench} from '../worlds/earth/benches.js';
import {box,round} from '../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {east} from './washingtonPlan.js';

const tau=2*Math.PI,R=120*.3048,inner=73.5*.3048,staff=24*.3048;
export const plazaLift=.082; // non-campus roadSurface, metres above the DEM
export function court(x,z){
  const points=Array.from({length:100},(_,i)=>{
    const a=tau*i/100;
    return [x+R*Math.cos(a),z+R*Math.sin(a)];
  });
  return {local:true,source:'dc-washington-circle',points,finish(ctx){
    // Paint directly into the pedestrian tile, including where the mapped
    // footway centreline curves through it. No second road or support plane.
    ctx.translate(x,z);
    ctx.lineCap='butt';
    function circle(r,w,tint){
      ctx.beginPath();ctx.arc(0,0,r,0,tau);
      ctx.strokeStyle=tint;ctx.lineWidth=w;ctx.stroke();
    }
    ctx.beginPath();ctx.arc(0,0,R,0,tau);ctx.fillStyle='#d3c6bd';ctx.fill();
    for(const r of [14.8,inner,R-.5])circle(r,1,'#746f70');
    for(let r=13;r<R-1;r+=1.84)circle(r,.069,'#807876');
    ctx.beginPath();
    for(let i=0;i<96;i++){
      const a=i*tau/96,c=Math.cos(a),s=Math.sin(a),r=i%2?inner:12;
      ctx.moveTo(c*r,s*r);ctx.lineTo(c*R,s*R);
    }
    ctx.strokeStyle='#827e7d';ctx.lineWidth=.068;ctx.stroke();
    // The plinth, passage, pavilion and twelve apron strips own this cut.
    const {portal:p,half:h,approach:a}=east;
    ctx.clearRect(-p,-p,2*p,2*p);
    ctx.clearRect(p,-h,a-p,2*h);
  }};
}

// One mipmapped textile shared by both sides of every flag.
function textile(){
  const canvas=document.createElement('canvas');
  canvas.width=494;canvas.height=260;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffdfa';ctx.fillRect(0,0,494,260);
  ctx.fillStyle='#bd2340';
  for(let j=0;j<13;j+=2)ctx.fillRect(0,j*20,494,20);
  ctx.fillStyle='#253863';ctx.fillRect(0,0,198,140);
  ctx.fillStyle='#fffdfa';
  for(let j=0;j<9;j++)for(let i=j%2;i<11;i+=2){
    ctx.beginPath();
    for(let k=0;k<10;k++){
      const a=k*tau/10,r=k%2?3:7.7;
      ctx.lineTo(16.5*(1+i)+r*Math.sin(a),14*(1+j)-r*Math.cos(a));
    }
    ctx.fill();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function grounds({x,z,ground,parent,store,offset}){
  const group=new T.Group(),kit=miniature(),X=x+offset.x,Z=z+offset.z;
  group.position.set(x,0,z);parent.add(group);
  const level=(u,v)=>ground(x+u,z+v)+plazaLift;
  const positions=[],uv=[],indices=[],time={value:0};
  for(let i=0;i<50;i++){
    const a=(i+.5)*tau/50,u=(R-.95)*Math.cos(a),v=(R-.95)*Math.sin(a);
    const y=level(u,v),top=y+staff;
    if(!Number.isFinite(y))continue;
    kit.rod('#8c8985',[u,y-.17,v],[u,y+.095,v],.185);
    kit.rod('#c1c5c9',[u,y+.095,v],[u,top,v],.082,true);
    kit.bead('#cbb06c',u,top+.083,v,.106);
    store.add(round(X+u,Z+v,.185,offset.y+y-.17,offset.y+y+.095,'smooth',{noGrip:true}));
    store.add(round(X+u,Z+v,.091,offset.y+y-.17,offset.y+top,'smooth',{noGrip:true}));
    const start=positions.length/3;
    for(let j=0;j<=3;j++)for(let k=0;k<=12;k++){
      const t=k/12,f=j/3,d=2.72*t+.058;
      const wave=t*Math.sin(11*t+a*3+f*.68)*.18;
      positions.push(u+.48*d+wave,top-.14-1.51*f-.22*t*t+.045*wave,v+.877*d-.55*wave);
      uv.push(t,1-f);
      if(j&&k){
        const n=start+13*j+k;
        indices.push(n-14,n-13,n-1,n-1,n-13,n);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  const map=textile(),cloth=new T.MeshLambertMaterial({map,side:T.DoubleSide});
  cloth.onBeforeCompile=shader=>{
    shader.uniforms.wamoTime=time;
    shader.vertexShader='uniform float wamoTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float gust=sin(position.z*.32+position.x*.15+uv.x*10.0+uv.y-wamoTime*4.6);
      transformed+=uv.x*vec3(.21*gust,.09*sin(wamoTime*3.1-uv.x*7.0),-.115*gust);`);
  };
  group.add(new T.Mesh(g,cloth));

  // One contiguous marble arc per bench. Fit short seat tangents and
  // contacts to the same chords. The gaps between arcs remain walkable.
  function seat(angle,count){
    const r=31.7,step=2.67/r;
    const low=.31,high=.52;
    const arc=(i,r,y)=>[r*Math.cos(angle+(i-count/2)*step),y,r*Math.sin(angle+(i-count/2)*step)];
    const heights=Array.from({length:count+1},(_,i)=>{
      const [u,,v]=arc(i,r,0);
      return level(u,v);
    });
    if(!heights.every(Number.isFinite))return;
    const at=(i,r,h)=>arc(i,r,heights[Math.round(i)]+h);
    const edge=[[r-.38,low],[r-.38,high],[r+.38,high],[r+.38,low]];
    for(let k=0;k<4;k++){
      const ends=[edge[k],edge[(k+1)%4]];
      kit.surface(count,1,(t,j)=>[...at(count*t,...ends[j]),k===1?'#fffaf2':'#d8d3cf'],false);
    }
    for(const i of [0,count])kit.surface(1,1,(t,j)=>[...at(i,r-.38+.76*t,j?high:low),'#e1dbd7'],false);
    for(let i=0;i<count;i++){
      const a=angle+(i+.5-count/2)*step,yaw=-a-Math.PI/2;
      const foot=(heights[i]+heights[i+1])/2;
      const [u,,v]=arc(i+.5,r*Math.cos(step/2),foot);
      const bottom=level(u,v)-.13;
      if(!Number.isFinite(bottom))continue;
      kit.box('#c8c3bb',u,(foot+low+bottom)/2,v,.41,Math.max(.02,foot+low-bottom),.54,0,yaw);
      store.add(box(X+u,Z+v,r*Math.sin(step/2),.38,yaw,offset.y+bottom,offset.y+foot+high,'smooth',{noGrip:true}));
      addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(2.67/2.78,1,1))
        .setPosition(x+u,foot,z+v),offset);
    }
  }
  for(const a of [0,Math.PI]){
    for(const k of [-1,0,1])seat(a+k*.505,4);
    seat(a+Math.PI/2,9);
  }

  // Trace the lawn side of the outer north and south promenades. The
  // fork mouths and the walk to 15th St stay open. Stone returns share
  // end sections, with no caps between neighbouring lengths.
  function coping(line){
    const sections=[];
    for(let i=1;i<line.length;i++){
      const [x0,z0]=line[i-1],[x1,z1]=line[i],dx=x1-x0,dz=z1-z0;
      const count=Math.ceil(Math.hypot(dx,dz)/2.6);
      for(let j=i===1?0:1;j<=count;j++){
        const u=x0+dx*j/count,v=z0+dz*j/count,y=ground(x+u,z+v);
        if(!Number.isFinite(y))return;
        sections.push([u,y,v]);
      }
    }
    const last=sections.length-1;
    const rim=sections.map(([u,y,v],i)=>{
      const [a,,b]=sections[Math.max(0,i-1)],[c,,d]=sections[Math.min(last,i+1)];
      const t=.235/Math.hypot(c-a,d-b),du=(d-b)*t,dv=(a-c)*t;
      function pt(s,h){return [u+s*du,y+h,v+s*dv]}
      return [pt(-1,-.22),pt(-1,.762),pt(1,.762),pt(1,-.22)];
    });
    for(let i=1;i<=last;i++){
      const [a,h,b]=sections[i-1],[c,k,d]=sections[i];
      const tint=['#b5968b','#bf9f90','#c3a899','#bca194'][i%4];
      for(let j=0;j<3;j++)kit.surface(1,1,(t,s)=>[...rim[i-1+t][j+s],j===1?'#d6bdac':tint],false);
      store.add(box(X+(a+c)/2,Z+(b+d)/2,Math.hypot(c-a,d-b)/2,.235,
        Math.atan2(b-d,c-a),offset.y+Math.min(h,k)-.22,offset.y+(h+k)/2+.762,'smooth',{noGrip:true}));
    }
    for(const i of [0,last])kit.surface(1,1,(t,s)=>[...rim[i][t?3-s:s],'#ac8d81'],false);
  }
  coping([[-70,-97],[-46,-108],[-15,-115],[2,-116.5],[27,-115],[42,-113],[57,-109],[79,-100],[91,-94],[108,-82],[123,-69]]);
  coping([[-69,98],[-46,108],[-19,115],[8,117],[28,115.5],[41,113],[57,109],[71,104],[93,93],[111,81],[125,67]]);

  // Low dark posts and sagging chain on the inside lawns at the Y forks,
  // as in the NPS fork view. Keep the path between the two runs clear.
  function chain(line){
    let prev;
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],n=Math.ceil(Math.hypot(c-a,d-b)/2.4);
      for(let j=i===1?0:1;j<=n;j++){
        const u=a+(c-a)*j/n,v=b+(d-b)*j/n,y=ground(x+u,z+v);
        if(!Number.isFinite(y))return;
        const p=[u,y+.78,v],ink='#343638';
        kit.rod(ink,[u,y-.09,v],p,.028);
        if(prev){
          const [m,h,l]=prev,mid=[(m+u)/2,(h+p[1])/2-.146,(l+v)/2];
          kit.rod(ink,prev,mid,.013);kit.rod(ink,mid,p,.013);
          store.add(box(X+mid[0],Z+mid[2],Math.hypot(m-u,l-v)/2+.028,.028,
            Math.atan2(l-v,u-m),offset.y+Math.min(y,h-.78)-.09,offset.y+Math.max(h,p[1]),'smooth',{noGrip:true}));
        }
        prev=p;
      }
    }
  }
  chain([[39,-73.7],[21.5,-68],[15.5,-65],[4.6,-56.3],[13,-46],[18,-38],[21.5,-32]]);
  chain([[40,74.4],[32,72.5],[21,68],[10,61.2],[5.2,56.5],[15.8,42.8],[21.7,32.8]]);
  // Pair mapped on the southwest fork, just across the z14 tile seam.
  for(const [u,v] of [[-114.7,61.2],[-113.7,59.8]]){
    const y=level(u,v);
    if(!Number.isFinite(y))continue;
    kit.rod('#777879',[u,y-.12,v],[u,y+.72,v],.118);
    kit.rod('#d1c9b6',[u,y+.72,v],[u,y+.78,v],.118);
    store.add(round(X+u,Z+v,.118,offset.y+y-.12,offset.y+y+.78,'smooth',{noGrip:true}));
  }
  const stone=kit.mesh(group);
  stone.material.side=T.DoubleSide;
  group.userData.id='dc-washington/grounds';
  parent.addEventListener('removed',function release(){
    parent.removeEventListener('removed',release);
    map.dispose();cloth.dispose();stone.material.dispose();
    g.dispose();stone.geometry.dispose();
  });
  return now=>{time.value=now*.001};
}
