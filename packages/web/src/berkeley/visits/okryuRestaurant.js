import {G,emit} from '../../core.js';
import {storefront} from '../../worlds/earth/food/business.js';
// 옥류관, west entrance and Taedong river frontage.
// OpenFreeMap 14/13915/6259 OSM 425997885, local X to the river, Z downstream.
// Koryo Tours exterior photo 2471, Kounosu (2007), Uwe Brodrecht (2015),
// Jan Engelhardt (2019). Heights, tread count and decorative bays estimated.
// Datum at the large dining hall. No interior access is implied.
export const anchor=[488.4,374.6];
const angle=-.114,c=Math.cos(angle),s=Math.sin(angle);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const outline=[
  [-37.8,-106.1],[-17.7,-106.1],[-17.7,-91.1],[-9,-91.1],[-9,-97.7],[8.6,-97.7],
  [8.6,-90],[15.5,-90],[15.5,-73],[8.6,-73],[8.6,-54.8],[-9,-54.8],[-9,-69.7],
  [-10.1,-69.7],[-10.1,-50],[.2,-50],[.2,-31.5],[-15.7,-31.5],[-15.7,-10.7],
  [-14.2,-10.7],[-14.2,-22],[-9.5,-22],[-9.5,-27.6],[9.8,-27.6],[9.8,-22],
  [14.3,-22],[14.3,22.9],[9.7,22.9],[9.7,27.6],[-9.5,27.6],[-9.5,22.9],
  [-14.2,22.9],[-14.2,11.2],[-15.6,11.2],[-15.6,33.4],[-.3,33.4],[-.3,50.2],
  [-12.4,50.2],[-12.4,71.5],[-10.6,71.5],[-10.6,57],[7,57],[7,76.6],[13,76.6],
  [13,93.4],[7,93.4],[7,100.6],[-10.8,100.6],[-10.8,95.4],[-19.4,95.4],
  [-19.4,106.6],[-39.2,106.6],[-39.2,67.8],[-19.4,67.8],[-19.4,50.2],
  [-25.5,50.2],[-25.5,33.4],[-22.7,33.4],[-22.7,11.2],[-30,11.2],
  [-30,-10.7],[-22.7,-10.7],[-22.7,-31.5],[-24.8,-31.5],[-24.8,-50],
  [-17.6,-50],[-17.6,-66.4],[-37.8,-66.4]
];
export const rings=[outline.map(([x,z])=>world(x,z))];
export function build(T,coarse){
  const root=new T.Group(),local=new T.Group(),blocks=[];
  root.name='옥류관';local.position.set(anchor[0],0,anchor[1]);local.rotation.y=angle;root.add(local);
  const stone=0xd6d4ca,trim=0xf1ecd9,shadow=0x989992,wall=0xe6e0cc,red=0x92382c;
  const jade=0x235747,tile=0x24443d,rib=0x406055,brass=0xb79455,glass=0x395362;
  const p=[],n=[],v=[],idx=[];
  function add(g,color){
    const first=p.length/3,rgb=new T.Color(color);
    p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
    for(let j=0;j<g.attributes.position.count;j++)v.push(rgb.r,rgb.g,rgb.b);
    if(g.index)for(const k of g.index.array)idx.push(first+k);
    else for(let j=first;j<p.length/3;j++)idx.push(j);
    g.dispose();
  }
  function box(x,y,z,w,h,d,col,rot=0){
    add(new T.BoxGeometry(w,h,d).rotateY(rot).translate(x,y,z),col);
  }
  function solid(x,z,w,d,hi,lo=-10){
    blocks.push([...world(x,z),w,d,angle,lo,hi]);
  }
  // Emit uncapped tile rods directly into the batch. Their ends are
  // buried in ridge tiles or adjoining sections.
  const axis=new T.Vector3(),u=new T.Vector3(),q=new T.Vector3(),rgb=new T.Color();
  function beam(a,b,r,col){
    const m=r<.05?3:coarse?4:6,first=p.length/3;
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    if(Math.abs(axis.y)<.92)u.set(axis.z,0,-axis.x);
    else u.set(0,axis.z,-axis.y);
    u.normalize();q.crossVectors(axis,u);rgb.set(col);
    for(let i=0;i<m;i++){
      const t=2*Math.PI*i/m,h=Math.cos(t),k=Math.sin(t);
      const x=u.x*h+q.x*k,y=u.y*h+q.y*k,z=u.z*h+q.z*k;
      for(const end of [a,b]){
        p.push(end[0]+r*x,end[1]+r*y,end[2]+r*z);
        n.push(x,y,z);v.push(rgb.r,rgb.g,rgb.b);
      }
      const j=first+2*i,l=first+2*((i+1)%m);
      idx.push(j,l,j+1,j+1,l,l+1);
    }
  }
  function post(x,y,z,h,r,col){
    add(new T.CylinderGeometry(r*.92,r,h,coarse?7:12).translate(x,y+h/2,z),col);
  }
  // Four swept roof patches share a ridge. Courses lift towards the
  // four hips, with raised hip tiles and a pale ridge cap at each end.
  function roof(x,y,z,w,d,rise,feature=false){
    const along=d>w,half=Math.min(w,d)/2,len=Math.max(w,d)/2;
    const peak=Math.max(1.1,len-half*.78),curl=Math.min(1.14,rise*.27);
    function at(a,b,h){return along?[x+b,y+h,z+a]:[x+a,y+h,z+b]}
    for(const sign of [-1,1]){
      for(const end of [false,true]){
        function point(u,t,lift=0){
          const a=len*(1-t)+peak*t,b=half*(1-t);
          const h=rise*(.32*t+.68*t*t)+curl*Math.pow(u,6)*(1-.8*t)+lift;
          return at(end?sign*a:a*u,end?b*u:sign*b,h);
        }
        const cols=feature?24:12,rows=coarse?4:7;
        const pos=[],indices=[];
        for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
          pos.push(...point(i*2/cols-1,j/rows));
          if(i&&j){const k=pos.length/3-1;indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1)}
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
        add(g,tile);
        for(let i=0;i<cols;i++){
          const a=i*2/cols-1,b=(i+1)*2/cols-1;
          beam(point(a,0),point(b,0),.115,jade);
          beam(point(a,0,-.17),point(b,0,-.17),.077,trim);
        }
        const count=Math.ceil((end?half:len)*(coarse?.7:feature?2.6:1.5));
        for(let i=1;i<count;i++){
          const u=i*2/count-1;
          for(let j=0;j<3;j++)beam(point(u,j/3,.034),point(u,(j+1)/3,.034),.045,rib);
        }
        if(!end)for(const side of [-1,1])for(let j=0;j<rows;j++){
          beam(point(side,j/rows,.08),point(side,(j+1)/rows,.08),.14,stone);
        }
      }
      const a=at(sign*peak,0,rise+curl*.2+.15);
      beam(at(0,0,rise+.15),a,.195,trim);
      beam(a,at(sign*(peak+.48),0,rise+.76),.167,stone);
    }
  }
  // Horizontal galleries and dining halls share one step-free floor datum.
  function hall(x,z,w,d,base,eave,rise,tiers=1,focus=false){
    box(x,(base-10)/2,z,w,base+10,d,shadow);
    box(x,base-.29,z,w+.38,.58,d+.38,stone);
    box(x,(base+eave)/2,z,w-.52,eave-base,d-.52,wall);
    solid(x,z,w,d,eave);
    const h=(eave-base)/tiers;
    for(let f=0;f<tiers;f++){
      const y=base+h*f;
      box(x,y+.12,z,w+.28,.24,d+.28,trim);
      box(x,y+h-.23,z,w+.64,.42,d+.64,jade);
      box(x,y+h-.51,z,w+.45,.16,d+.45,red);
      for(const side of [-1,1]){
        const a=x+side*w/2,span=Math.max(3,Math.round(d/3.52)),step=d/span;
        for(let i=0;i<span;i++){
          const b=z-d/2+i*step;
          box(a-side*.23,y+h*.51,b+step/2,.14,h*.65,step-.5,glass);
          box(a-side*.12,y+h*.68,b+step/2,.10,.09,step-.45,brass);
          for(const shift of [.33,.67])box(a-side*.12,y+h*.51,b+step*shift,.10,h*.65,.072,trim);
          if(focus||f===tiers-1){
            post(a,y+.1,b,h-.43,.155,focus?red:trim);
            box(a,y+h-.63,b,.53,.23,.78,jade);
            box(a+side*.14,y+h-.41,b,.91,.23,.5,brass);
          }
          if(focus&&side>0||tiers>1&&f===1){
            box(a+side*.57,y-.055,b+step/2,1.23,.17,step+.02,stone);
            box(a+side*1.04,y+.92,b+step/2,.11,.11,step+.01,trim);
            for(let k=0;k<6;k++)box(a+side*1.04,y+.43,b+step*k/6,.088,.9,.088,trim);
          }
        }
        const end=z+side*(d/2-.19);
        const bays=Math.max(2,Math.round(w/3.2));
        for(let j=0;j<bays;j++){
          const u=x-w/2+(j+.5)*w/bays;
          box(u,y+h*.51,end,w/bays-.59,h*.63,.12,glass);
          box(u,y+h*.51,end+side*.09,.095,h*.63,.10,trim);
        }
      }
    }
    roof(x,eave,z,w+2.9,d+3.2,rise,focus);
  }
  hall(0,.45,28.46,44.8,1.28,11.56,5.08,2,true);
  for(const side of [-1,1]){
    hall(.1,side*24.75,19.1,5.65,1.28,9.36,1.82,2);
    hall(-19.1,side<0?-21.26:22.2,7.05,side<0?21.1:22.2,5.0,8.55,1.86);
    hall(side<0?-12.32:-12.9,side<0?-40.78:41.86,25.16,side<0?18.57:16.82,1.78,10.1,3.72,2);
    hall(side<0?-13.86:-15.86,side<0?-59.84:60.88,7.1,side<0?19.53:21.5,5,8.6,1.74);
    const north=side<0;
    const nx=north?-27.76:-29.35,nz=north?-86.3:87.16;
    const rx=north?-.2:-1.8,rz=north?-76.28:78.8;
    hall(nx,nz,19.87,39.14,5,13.12,3.86,2);
    hall(rx,rz,17.73,43.22,north?2.23:4.54,11.6,3.52,2);
    hall(north?-13.5:-14.95,north?-80.5:83.5,north?8.88:8.89,north?21.6:23.82,5,9.12,2.13);
    hall(north?12:10,north?-81.5:85,6.48,16.81,north?2.23:4.54,10.9,1.82,2);
  }
  // West stair with a central landing, pale side rails and exposed approach.
  const top=5,left=-34.05,run=.39;
  let start=left;
  for(let j=0;j<20;j++){
    const h=1.6+(j+1)*.17,d=j===9?1.23:run;
    const mid=start+d*.5;
    box(mid,h-1,0,d,2,17.5,stone);solid(mid,0,d,17.5,h,h-2);
    box(start+.026,h-.041,0,.06,.083,17.49,trim);
    for(const k of [-1,1]){
      box(mid,h-.29,k*8.52,d,.95,.49,shadow);
      if(j%2===0||j===19){
        box(mid,h+.49,k*8.52,.25,.98,.25,trim);
        box(mid,h+.98,k*8.52,.33,.16,.33,stone);
        solid(mid,k*8.52,.3,.3,h+1,h);
      }
      beam([start,h+.88,k*8.52],[start+d,h+.88+(j===9?0:.17),k*8.52],.104,trim);
    }
    start+=d;
  }
  const depth=-14.2-start,mid=start+depth*.5;
  box(mid,top-5,0,depth,10,22,stone);solid(mid,0,depth,22,top);
  box(-16.5,7.27,0,4.6,4.54,21.61,wall);solid(-16.5,0,4.6,21.61,9.54,top);
  for(let i=-2;i<=2;i++){
    const z=3.54*i;
    box(-18.87,6.67,z,.17,3.34,3.28,glass);
    for(let j=-2;j<=2;j++)box(-18.987,6.67,z+j*.785,.09,3.28,.066,brass);
    box(-18.99,7.59,z,.09,.069,3.24,brass);
    for(const side of [-1,1])box(-19.05,6.31,z+side*.113,.075,.61,.036,trim);
  }
  // Six piers carry five arches, each opening left clear to the doors.
  for(let i=0;i<6;i++){
    const z=(i-2.5)*3.54;
    post(-24.11,top,z,3.5,.27,stone);
    box(-24.11,top+.2,z,.8,.4,.79,trim);solid(-24.11,z,.62,.62,8.7,top);
    if(i===5)continue;
    for(let j=0;j<14;j++){
      const point=k=>[-24.11,7.77+1.43*Math.sin(Math.PI*k/14),z+1.77*(1-Math.cos(Math.PI*k/14))];
      beam(point(j),point(j+1),.28,trim);
    }
  }
  box(-19.76,9.49,0,11.45,.55,22.22,trim);solid(-19.76,0,11.45,22.22,9.77,9.22);
  box(-19.35,10.91,0,9.4,2.32,20.6,glass);solid(-19.35,0,9.4,20.6,12.1,9.72);
  for(let i=-6;i<=6;i++){
    post(-24.31,9.76,i*1.64,2.21,.118,red);
    box(-24.43,11.94,i*1.64,.77,.31,.71,jade);
    box(-24.59,12.09,i*1.64,.77,.14,.41,brass);
  }
  box(-20.21,12.08,0,10.86,.26,22.61,jade);
  roof(-20,12.31,0,14.1,24.7,3.2,true);
  const sign=document.createElement('canvas');sign.width=768;sign.height=216;
  const ctx=sign.getContext('2d');
  ctx.fillStyle='#103955';ctx.fillRect(0,0,768,216);
  ctx.lineWidth=7;ctx.strokeStyle='#cdb785';ctx.strokeRect(8,8,752,200);
  ctx.fillStyle='#fff8de';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 163px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
  for(let i=0;i<3;i++)ctx.fillText('옥류관'[i],173+i*211,111);
  const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;
  const name=new T.Mesh(new T.PlaneGeometry(5.9,1.62),new T.MeshBasicMaterial({map}));
  name.rotation.y=-Math.PI/2;name.position.set(-24.81,11.25,0);local.add(name);
  const geo=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['color',v],['normal',n]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3));
  geo.setIndex(idx);
  const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x111417,shininess:19}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;local.add(mesh);
  // Offer illustrative regional dishes at the top landing. No branch
  // menu or dining-room access is implied. Rebase with the stair solids.
  let owner;
  const door={
    kind:'business',id:'okryu-examples',prompt:'Examine',label:'옥류관 · Okryu',
    radius:1.8,enabled:false,
    use(){
      if(!door.enabled||G.mode!=='play'||G.uiHold)return false;
      const arg=storefront(door.label,null,false,{amenity:'restaurant',nameEn:'Okryu Restaurant'},[39.02881,125.75858]);
      emit('menu:open',{menu:'storefront',arg});
      return true;
    }
  };
  const [east,south]=world(-20,0);
  function detach(){
    door.enabled=false;
    const i=G.interactables.indexOf(door);
    if(i>=0)G.interactables.splice(i,1);
    if(G.focus===door)G.focus=null;
    owner?.removeEventListener('removed',detach);
    root.removeEventListener('removed',detach);
    owner=null;
  }
  function connect(solids,x,z,base){
    door.x=x+east;door.z=z+south;door.y=base+top;
  }
  // Initial collision setup can precede journey initialization. Register
  // only while the visitor is near the landing, after the player exists.
  function follow(e,n){
    if(Math.abs(e-east)>12||Math.abs(n-south)>12){
      if(owner)detach();
      return;
    }
    if(!Number.isFinite(door.y))return;
    if(!owner){
      owner=root.parent?.parent;
      if(!owner)return;
      owner.addEventListener('removed',detach);
      root.addEventListener('removed',detach);
    }
    if(!G.interactables.includes(door))G.interactables.push(door);
    door.enabled=true;
  }
  return {root,rings,blocks,connect,follow};
}
