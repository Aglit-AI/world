import {box as solid} from '../climb/solids.js';

// Original stylized studies in local metres. Mount and unload with the street.
export function placeOutdoor(data,frame,key,works){
  for(const [id,work] of works){
    const [x,z]=frame.position(...work.center),k=key(x,z);
    const radius=work.width/2||({wall:6,liberty:19,bean:11})[work.model];
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    for(const part of data.cells.values()){
      part.trees=part.trees.filter(([a,b])=>work.model==='wall'?
        Math.abs(a-x)>62||Math.abs(b-z+.32*(a-x))>7:Math.max(Math.abs(a-x),Math.abs(b-z))>radius+1);
    }
    data.cells.get(k).sites.push({kind:'monument',id,x,z,work,draw,
      art:{id,x,z,radius,view:frame.position(...work.view),square:work.model!=='bean'}});
  }
}

function draw({id,x,z,work:w},ground,{box,quad,tri},store,offset){
  const base=ground(x,z),tau=2*Math.PI;
  const p=(a,h,b)=>[x+a,base+h,z+b];
  const block=(a,h,b,width,height,depth,color,yaw=0)=>box(...p(a,h,b),width,height,depth,yaw,color);
  function obstacle(a,b,width,depth,top,yaw=0,lo=-Infinity,extra){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,width/2,depth/2,yaw,offset.y+base+lo,offset.y+base+top,'wall',extra));
  }
  const cream='#f3e6ce',shade='#a7927e',sand='#dcb57f';
  function course(lo,hi,r,s,color){
    const corners=(y,d)=>[p(-d,y,-d),p(-d,y,d),p(d,y,d),p(d,y,-d)];
    const a=corners(lo,r),b=corners(hi,s);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(s)quad(a[i],a[j],b[j],b[i],color);
      else tri(a[i],a[j],b[i],color);
    }
  }
  if(w.model==='pyramid'){
    const r=w.width/2,h=w.height,tip=id==='giza-khufu'?5:1.4,size=t=>r-(r-tip)*t;
    course(-20,0,r,r,shade);
    for(let i=0;i<64;i++){
      const a=i/64,b=(i+1)/64;
      const c=id==='giza-khafre'&&a>=.8?cream:id==='giza-menkaure'&&a<.23?'#aa7661':i%5===1?'#d1a776':i%3?'#e4c18e':sand;
      course(h*a,h*b,size(a),size(b),c);
    }
    block(0,h-.1,0,2*tip,.2,2*tip,sand);
    obstacle(0,0,w.width,w.width,h,0,-Infinity,{sampleTop:(a,b)=>
      offset.y+base+h*Math.min(1,(r-Math.max(Math.abs(a-offset.x-x),Math.abs(b-offset.z-z)))/(r-tip))});
    return;
  }
  if(w.model==='obelisk'){
    const r=w.width/2,h=w.height;
    course(-4,h*.28,r,r*.91,'#d8c7b2');
    course(h*.28,h*.9,r*.91,r*.63,cream);
    course(h*.9,h,r*.63,0,'#ebdcc4');
    for(const side of [-1,1])for(const d of [-.17,.17]){
      block(d*r,h*.879,side*r*.65,r*.12,r*.18,.12,'#4b4545');
      block(side*r*.65,h*.879,d*r,.12,r*.18,r*.12,'#4b4545');
    }
    obstacle(0,0,w.width,w.width,h);
    return;
  }
  if(w.model==='wall'){
    // Short ridge segment around Mutianyu 14. Step each bay to grade.
    const angle=.31,c=Math.cos(angle),s=Math.sin(angle),stone='#867e73',edge='#c1b9a8';
    for(let i=-15;i<=15;i++){
      if(Math.abs(i)<2)continue;
      const a=4*i*c,b=-4*i*s,y=ground(x+a,z+b)-base+6.5;
      block(a,y-6,b,4.04,12,5.8,stone,angle);
      block(a,y-.15,b,4.05,.3,6,edge,angle);
      obstacle(a,b,4,5.8,y,angle);
      for(const side of [-2.7,2.7]){
        block(a+side*s,y+.4,b+side*c,4,.8,.56,shade,angle);
        for(const d of [-1,1])block(a+side*s+d*c,y+1.16,b+side*c-d*s,1.12,.74,.56,edge,angle);
      }
    }
    block(0,2,0,12,10,10,stone,angle);
    block(0,7,0,12.4,.42,10.4,edge,angle);
    block(0,9.3,0,10,4.4,8,shade,angle);
    for(const side of [-4.04,4.04])for(const d of [-3,0,3])
      block(d*c+side*s,9.4,side*c-d*s,1.2,2,.15,'#423d39',angle);
    block(0,11.6,0,10.6,.4,8.6,edge,angle);
    for(let i=0;i<5;i++)block(0,12+i*.4,0,11-i*1.6,.42,9-i*1.65,'#4e5658',angle);
    obstacle(0,0,12,10,14,angle);
    return;
  }
  if(w.model==='bean'){
    // Arch the underside independently of the outer ellipsoid.
    function skin(i,j){
      const t=i*Math.PI/24,a=j*tau/32,k=Math.cos(t),r=Math.sin(t);
      return p(10*k,3.68+5*r*Math.sin(a)+4.9*Math.exp(-9*k*k)*Math.max(0,-Math.sin(a))**3,6.4*r*Math.cos(a));
    }
    const tones=['#aac7d9','#cde4ef','#eef8ff','#b0c8d9','#677687','#917c71','#d8c4a2','#778e9a'];
    for(let i=0;i<24;i++)for(let j=0;j<32;j++)
      quad(skin(i,j),skin(i,j+1),skin(i+1,j+1),skin(i+1,j),tones[Math.floor(j/4)]);
    for(const a of [-6,6])obstacle(a,0,5,8,8);
    obstacle(0,0,7,9,9,0,2.45);
    return;
  }
  // Liberty faces southeast. Offset elliptical sections for the drapery,
  // bent elbow and raised torch. Alternate folds share the street batch.
  const green='#76b5a2',light='#9bceaf',dark='#438878',gold='#ffd16a';
  // Low eleven-point fort around the pedestal, with a clear promenade.
  for(let i=0;i<22;i++){
    const a=i*tau/22,b=(i+1)*tau/22,r=i%2?29:39,s=i%2?39:29;
    const rim=(t,d,h)=>p(Math.sin(t)*d,h,Math.cos(t)*d);
    const u=rim(a,r,3),v=rim(b,s,3);
    quad(rim(a,r,-5),rim(b,s,-5),v,u,'#958474');
    tri(p(0,3,0),u,v,'#cbb79d');
    if(store){
      const dx=v[0]-u[0],dz=v[2]-u[2];
      const len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len;
      obstacle((u[0]+v[0])/2-x+nx*1.5,(u[2]+v[2])/2-z+nz*1.5,len,3,3,Math.atan2(-dz,dx));
    }
  }
  course(-6,8,19,17,shade);
  course(8,36,15,10.7,'#bca58e');
  for(const y of [8,11,32,36,43,46])block(0,y,0,y<12?35:25,1.4,y<12?35:25,cream);
  block(0,40,0,21,8,21,shade);
  block(0,44,0,23,3,23,'#cbb79d');
  obstacle(0,0,36,36,46);
  const q=(a,h,b)=>p(.707*(a+b),h,.707*(b-a));
  function lathe(rows,color,fold=0){
    const point=([y,a,b,r,d],i)=>{
      const t=i*tau/24+.025*y,k=1+(i%2)*fold;
      return q(a+r*k*Math.sin(t),y,b+d*k*Math.cos(t));
    };
    for(let j=1;j<rows.length;j++)for(let i=0;i<24;i++){
      const a=rows[j-1],b=rows[j];
      quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),fold&&i%2?dark:color);
    }
  }
  lathe([[46,0,0,8,6],[54,-1,0,6,4.8],[63,0,0,5,4],[69,0,0,6,4],[71,0,0,2,2]],green,.13);
  lathe([[67,-5,0,3,3],[76,-8,1,1.9,2],[85,-9,2,1.2,1.2],[87,-9,2,1.6,1.5]],light);
  lathe([[63,5,0,2,2],[65,7,2,2.5,2.5],[69,6,5,1.3,1.4]],green);
  box(...q(5,66,5),4,7,1,Math.PI/4,dark);
  lathe([[70,0,0,2,2],[73,0,.5,2.6,2.6],[76,0,0,3,2.8],[77,0,0,0,0]],light);
  for(let i=-3;i<=3;i++){
    const t=i*.49,a=q(2.6*Math.sin(t-.14),75,2.6*Math.cos(t-.14)),b=q(2.6*Math.sin(t+.14),75,2.6*Math.cos(t+.14)),tip=q(6*Math.sin(t),76+3*Math.cos(t),6*Math.cos(t));
    tri(a,b,tip,green);tri(b,a,tip,green);
  }
  lathe([[84,-9,2,.8,.8],[87,-9,2,2.8,2.8],[88,-9,2,2.8,2.8],[88.2,-9,2,0,0]],dark);
  lathe([[88,-9,2,1,1],[90,-9,2,1.8,1.7],[93,-8,2,0,0]],gold);
}

