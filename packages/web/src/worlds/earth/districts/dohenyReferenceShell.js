// OSM outer 406923848 and DML tour p4. Keep the primary entrance frame.
// The room photograph looks along the aisle to a triplet of end lights;
// side lights are paired. Bay count, reveals and sections are estimates.
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {wallDetail} from '../../../buildings/architecture/wallDetail.js';

export function referenceShell(ring,ox,oz,nx,nz){
  const project=([x,z])=>[(z-oz)*nx-(x-ox)*nz,-(x-ox)*nx-(z-oz)*nz];
  const pts=ring.map(project),edges=new Map();
  const ready={side:false,end:false};
  for(let i=1;i<pts.length;i++){
    const [a,d]=pts[i],[b,e]=pts[(i+1)%pts.length];
    if(Math.max(Math.abs(a+26),Math.abs(b+26))<.38&&Math.min(d,e)<19&&Math.max(d,e)>63.7)
      edges.set(i,{side:true,start:d,end:e});
    if(Math.max(Math.abs(d-64.6),Math.abs(e-64.6))<.6&&Math.min(a,b)<-25.5&&Math.max(a,b)>-11.7)
      edges.set(i,{side:false,start:a,end:b});
  }
  if(edges.size!==2)return;
  function drawElevation(b,k){
    const span=edges.get(k.i);
    if(!span||!Number.isFinite(k.top)||k.top-k.base<12)return false;
    const {x,z,u,v,T,parent,base}=k,{side,start,end}=span;
    const label=side?'southwest':'end',height=k.top-base;
    const from=Math.min(start,end),to=Math.max(start,end);
    const body=miniature(),panes=miniature(),components=[];
    const stone='#dfc296',brick='#b77c65',cream='#ead5ac',bronze='#725842';
    function p(a,y,r=0){
      const t=(a-start)/(end-start);
      return [x+t*(u-x)+(side?-nz:nx)*r,base+y,z+t*(v-z)+(side?nx:nz)*r];
    }
    function quad(a,b,c,d,tint){
      body.surface(1,1,(i,j)=>[...(j?(i?c:d):(i?b:a)),tint],false);
    }
    function panel(a,b,lo,hi){
      for(const r of [0,.28])
        quad(p(a,lo,r),p(b,lo,r),p(b,hi,r),p(a,hi,r),r?cream:brick);
    }
    const foot=4.12,spring=8.2,cap=9.4,radius=side?.76:.85;
    const centers=side?Array.from({length:9},(_,i)=>[23.1+i*4.65-.92,23.1+i*4.65+.92]).flat():[-20.35,-18.3,-16.25];
    panel(from,to,-9,foot);panel(from,to,cap,height);
    const yaw=-Math.atan2(v-z,u-x);
    function trim(a,y,w,h,tint,r=-.04,depth=.16){
      body.box(tint,...p(a,y,r),w,h,depth,0,yaw);
    }
    for(const y of [1,foot-.16,10.85,height-.5])trim((from+to)/2,y,to-from,.28,stone,0,.54);
    let prev=from;
    for(const a of centers){
      const left=a-radius,right=a+radius;
      panel(prev,left,foot,cap);prev=right;
      const reveal=(b,h,c,j)=>quad(p(b,h),p(c,j),p(c,j,.28),p(b,h,.28),stone);
      reveal(left,foot,right,foot);
      for(const s of [-1,1]){
        const edge=a+s*radius;
        reveal(edge,foot,edge,spring);
        trim(edge+s*.06,(foot+spring)/2,.12,spring-foot,stone);
      }
      const X=t=>a-radius*Math.cos(Math.PI*t),Y=t=>spring+radius*Math.sin(Math.PI*t);
      const arc=t=>p(a+(X(t)-a)*1.16,spring+(Y(t)-spring)*1.16,-.07);
      for(let i=0;i<12;i++){
        const g=i/12,h=(i+1)/12;
        for(const r of [0,.28])
          quad(p(X(g),Y(g),r),p(X(h),Y(h),r),p(X(h),cap,r),p(X(g),cap,r),r?cream:brick);
        reveal(X(g),Y(g),X(h),Y(h));
        quad(arc(g),arc(h),p(X(h),Y(h),-.07),p(X(g),Y(g),-.07),stone);
      }
      trim(a,(foot+spring)/2,.042,spring-foot,bronze,.16,.09);
      for(let i=1;i<=5;i++)trim(a,foot+i*(spring-foot)/5,2*radius,.034,bronze,.16,.09);
      panes.surface(12,1,(i,j)=>[...p(X(i),j?Y(i):foot,.18),'#bed4d2'],false);
      components.push({id:'usc-doheny/1/reference/'+label+'/'+components.length,
        revision:'dml-reference-1',glass:true,lightSource:false,first:components.length*72,
        count:72,estimated:true,collision:'solid'});
    }
    panel(prev,to,foot,cap);
    const mesh=body.mesh(parent),pos=mesh.geometry.attributes.position,uv=[];
    for(let i=0;i<pos.count;i++)uv.push(((pos.getX(i)-x)*(u-x)+(pos.getZ(i)-z)*(v-z))/k.l/1.92,pos.getY(i)/1.28);
    mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    mesh.material.side=T.DoubleSide;mesh.material.map=wallDetail();
    mesh.material.customProgramCacheKey=()=> 'dml-reference-1';
    mesh.material.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
        'if(abs(diffuseColor.g-.202)<.015) diffuseColor.rgb *= .48 + texture2D(map,vMapUv).g * 1.04;');
    };
    mesh.userData.glazing={id:'usc-doheny/1/reference/'+label+'/shell',glass:false,lightSource:false};
    mesh.castShadow=true;
    const windows=sheet(panes,parent,components);
    Object.assign(windows.userData.glazing,{revision:'dml-reference-1',lightSource:false,evidence:'USC Libraries, Los Angeles Times Reference Room'});
    ready[side?'side':'end']=true;
    return true;
  }
  return {ready,drawElevation};
}
