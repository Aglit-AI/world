// Berkeley Marina, south basin M Dock. OpenStreetMap contributors via
// OpenFreeMap 20261227, z14 2625/6327. Two long white practice hulls
// after https://thebrcc.org/wp-content/uploads/2021/03/MaxRuby.jpg
// and https://thebrcc.org/about/ . Floating practice rack and shore approach.
import * as T from 'three';
import {swell} from '../../../ocean/water/swell.js';
import {handmade} from '../handmade.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

export function apply(data,frame,key,i,j){
  if(i!==2625||j!==6327)return;
  const [a,b]=frame.position(37.864277,-122.315725);
  const x=a+.8,z=b+.7,id='berkeley-berth-m';
  const k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
  const part=data.cells.get(k);
  if(!part.sites.some(q=>q.id===id))
    part.sites.push({...handmade,id,kind:'monument',type:'brcc-m',x,z,draw});
}

function draw({x,z},ground,{box,quad,parent},store,offset){
  const yaw=Math.atan2(4.7,17.5),c=Math.cos(yaw),s=Math.sin(yaw);
  // The DEM's cold fallback is 0. Wait for the standard street rebuild.
  const sea=-96;
  if(Math.abs(ground(x,z)-sea)>.36)return;
  const pt=(u,v,h)=>[x+c*u+s*v,sea+h,z-s*u+c*v];
  const contact=(u,v,lo,top,w,d,extra)=>{
    if(!store)return;
    const [a,,b]=pt(u,v,0);
    return store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,sea+lo+offset.y,sea+top+offset.y,'thing',extra));
  };
  function block(u,v,h,w,d,t,color,hit=false){
    box(...pt(u,v,h),w,t,d,yaw,color);
    if(hit)contact(u,v,h-t/2,h+t/2,w,d);
  }
  const ivory=0xf2eee2,steel=0x939d9b,edge=0x212d35,wood=0xa19479;
  // Timber fascia, concrete floats, dark rubber rub rails, capped piles.
  function float(u,v,w,d){
    block(u,v,.16,w,d,.56,0xb9b4a5,true);
    block(u,v,.25,w+.08,d+.08,.095,edge);
    for(let side of [-1,1]){
      const long=w>d;
      block(u+(long?0:side*(w/2-.06)),v+(long?side*(d/2-.06):0),.455,long?w:.12,long?.12:d,.03,wood);
    }
    for(let k=2;k<Math.max(w,d);k+=2)
      block(u+(w>d?k-w/2:0),v+(w>d?0:k-d/2),.444,w>d?.022:w-.27,w>d?d-.27:.022,.008,0x807d72);
  }
  float(1.75,0,32.7,2.55);
  for(const u of [-14.2,16.35]){
    float(u,-17.275,1.95,32);
    for(let k=0;k<4;k++){
      const a=u+Math.sign(u)*1.15,b=-1.6-10*k;
      block(a,b,.76,.27,.27,2.15,0x4b463b,true);
      block(a,b,1.98,.29,.29,.31,ivory);
    }
  }
  // The narrow transverse service finger on the shore side.
  float(5.15,4.225,2.55,5.9);


  // Sloped gangway. Sample the existing path instead of moving the bank.
  const start=1.275,end=21.45,[ax,,az]=pt(0,end,0);
  const rise=ground(ax,az)-sea+.09-.44;
  if(rise>0&&rise<6){
    const y=v=>.44+rise*(v-start)/(end-start);
    function beam(u,width,low,t,col){
      const p=(side,v,dy)=>pt(u+side*width/2,v,y(v)+low+dy);
      const a=p(-1,start,t),b=p(-1,end,t),d=p(1,start,t),e=p(1,end,t);
      const A=p(-1,start,0),B=p(-1,end,0),D=p(1,start,0),E=p(1,end,0);
      quad(a,b,e,d,col);quad(A,D,E,B,col);
      quad(a,A,B,b,col);quad(d,e,E,D,col);
      quad(a,d,D,A,col);quad(b,B,E,e,col);
    }
    beam(0,1.9,-.19,.19,0xa4aaa5);
    contact(0,(start+end)/2,.25,.44,1.9,end-start,{tilt:rise,thick:.19});
    for(const side of [-.91,.91]){
      for(let n=0;n<=10;n++){
        const v=start+(end-start)*n/10;
        block(side,v,y(v)+.54,.07,.07,1.08,steel);
      }
      for(const h of [.11,.55,1.05])beam(side,.077,h,.061,ivory);
      contact(side,(start+end)/2,.44,1.55,.077,end-start,{tilt:rise,thick:1.11});
    }
    // Keep both posts. Fold the leaf uphill against the east rail.
    const v=2.4,h=y(v);
    for(const u of [-.86,.86])block(u,v,h+1,.09,.09,2,edge);
    for(const side of [-.86,.86])contact(side,v,h,h+2,.09,.09);
    const hinge=.81,mid=v+.86;
    for(let n=-7;n<=7;n++)block(hinge,mid+n*.11,h+1.26,.04,.025,1.62,steel);
    for(const t of [.45,2.07])block(hinge,mid,h+t,.06,1.72,.065,edge);
    for(const a of [v+.04,v+1.68])block(hinge,a,h+1.26,.06,.055,1.62,edge);
    contact(hinge,mid,h+.4175,h+2.1025,.06,1.72);
  }

  // One cradle assembly. Local metres relative to the pair's midpoint.
  const U=13.85,V=2.8,[cx,,cz]=pt(U,V,0),pos=[],colors=[],contacts=[];
  const tint=new T.Color();
  function face(a,b,c,d,col){
    tint.setHex(col);
    for(const p of [a,b,c,a,c,d]){
      pos.push(p[0]-U,p[1],p[2]-V);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  function piece(u,v,h,w,d,t,col){
    const a=u-w/2,b=u+w/2,l=v-d/2,r=v+d/2,y=h-t/2,Y=h+t/2;
    const A=[a,y,l],B=[b,y,l],C=[b,y,r],D=[a,y,r];
    const E=[a,Y,l],F=[b,Y,l],H=[b,Y,r],I=[a,Y,r];
    face(A,B,C,D,col);face(E,I,H,F,col);
    face(A,E,F,B,col);face(B,F,H,C,col);
    face(C,H,I,D,col);face(D,I,E,A,col);
  }
  function rackHit(...args){
    const q=contact(...args);
    if(q)contacts.push([q,q.lo,q.top]);
  }
  for(let k=0;k<4;k++){
    const u=9.15+3.1*k;
    piece(u,V,.046,.81,3.15,.19,0x55585a);
    rackHit(u,V,-.049,.141,.81,3.15);
    for(const side of [-1,1])piece(u,V+side*1.566,.06,.77,.06,.14,edge);
  }
  const originalQuad=quad;
  // Long white fibreglass hulls and dark gunwales. The club photo
  // shows cradles beneath the pair and no ceremonial heads fitted.
  function boat(u,v,length,beam,deck,racer){
    const quad=racer?face:originalQuad;
    const vertex=racer?((u,v,h)=>[u,h,v]):pt;
    const n=16;
    const width=t=>beam*.5*(1-.965*Math.pow(Math.abs(t),racer?2.65:3.7));
    const high=t=>deck+(racer?.19:.3)*t*t;
    for(let k=0;k<n;k++){
      const a=k*2/n-1,b=a+2/n,m=(a+b)*.5;
      const q=(t,side,y)=>vertex(u+t*length/2,v+side*width(t),y);
      for(const side of [-1,1]){
        const panel=(bot,top,w,col)=>{
          const r=[q(a,w*side,bot(a)),q(b,w*side,bot(b)),q(b,side,top(b)),q(a,side,top(a))];
          if(side<0)r.reverse();
          quad(...r,col);
        };
        panel(()=>racer?.14:-.24,t=>high(t)-.048,.55,ivory);
        panel(t=>high(t)-.048,high,1,edge);
        if(side>0)quad(q(a,side,high(a)),q(b,side,high(b)),q(b,.55*side,.16),q(a,.55*side,.16),0xc6c2b5);
        if(side<0)quad(q(a,.55*side,.16),q(b,.55*side,.16),q(b,side,high(b)),q(a,side,high(a)),0xc6c2b5);
      }
      const top=racer?.16:deck-.04,scale=racer?.55:.96;
      quad(q(a,-scale,top),q(a,scale,top),q(b,scale,top),q(b,-scale,top),racer?0x97958d:0xd9d7cc);
      if(k%2===0)(racer?rackHit:contact)(u+(m+1/n)*length/2,v,-.12,high(m),length*2/n,2*width(m+1/n));
    }
    if(racer){
      for(let k=0;k<12;k++){
        const dx=(k-5.5)*.91;
        piece(u+dx,v,deck-.115,.21,1.86*width(dx*2/length),.056,ivory);
      }
      // A pair of stowed practice paddles rests across adjacent seats.
      for(const sign of [-1,1]){
        const center=u+(v<V?-1:1)*2.73,w=v+sign*.20;
        piece(center-.17*sign,w,.622,.94,.037,.037,0x574636);
        piece(center-.63*sign,w,.622,.044,.147,.044,edge);
        piece(center+.46*sign,w,.622,.41,.174,.038,0x143762);
        piece(center+.58*sign,w,.642,.052,.166,.006,0xf7bc3e);
      }
    }else{
      block(u,v,deck+.23,3.6,1.92,.61,ivory,true);
      block(u,v,deck+.38,3.65,1.95,.16,0x455863);
      block(u-.7,v,deck+5.35,.114,.114,10.7,steel,true);
      block(u+.9,v,deck+1.45,3.2,.17,.22,0x324d68);
    }
  }
  for(const v of [2.04,3.56])boat(13.85,v,14.63,1.16,.69,true);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55});
  const rack=new T.Mesh(geo,finish);
  rack.name='M Dock · practice cradle';
  rack.position.set(cx,sea,cz);rack.rotation.y=yaw;
  parent.add(rack);

  // Two spring lines, pinned at the pier and attached to the outer cradles.
  // Short broken wavelets travel away from the four shore-facing bumpers.
  const vertices=new Float32Array((2*8+4*8)*6),shade=[];
  for(let i=0;i<48;i++){
    tint.setHex(i<16?0x99733d:0x93c5c2);
    shade.push(tint.r,tint.g,tint.b,tint.r,tint.g,tint.b);
  }
  const attribute=new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
  const strands=new T.BufferGeometry();
  strands.setAttribute('position',attribute);
  strands.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  strands.boundingSphere=new T.Sphere(new T.Vector3(),8);
  const fiber=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.77,depthWrite:false});
  const lines=new T.LineSegments(strands,fiber);
  lines.name='M Dock · moorings and surface glints';
  lines.position.set(cx,sea,cz);lines.rotation.y=yaw;
  parent.add(lines);
  for(const side of [-1,1]){
    const u=13.8+side*3.25;
    block(u,1.12,.494,.32,.09,.06,steel);
    block(u,1.12,.457,.09,.085,.05,edge);
  }
  let last=-1;
  function move(){
    const time=performance.now()*.001;
    if(time-last<1/40)return;
    last=time;
    // A sheltered berth damps the offshore swell. No lateral drift.
    const lift=.68*swell(cx,cz,time);
    rack.position.y=sea+lift;
    rack.updateMatrixWorld(true);
    for(let i=0;i<contacts.length;i++){
      const a=contacts[i];
      a[0].lo=a[1]+lift;a[0].top=a[2]+lift;
    }
    let p=0;
    for(let k=0;k<2;k++){
      const side=2*k-1;
      for(let i=0;i<8;i++)for(let n=i;n<=i+1;n++){
        const f=n/8;
        vertices[p++]=13.8-U+side*(3.25+1.4*f);
        vertices[p++]=.494+(.105+lift-.494)*f-.29*f*(1-f);
        vertices[p++]=1.12-V+.14*f;
      }
    }
    for(let k=0;k<4;k++){
      const f=(time*.56+k*.37)%1,r=.14+.94*f;
      for(let i=0;i<8;i++)for(let n=i;n<=i+1;n++){
        const a=(n-4)*.32*Math.sin(Math.PI*f);
        const u=9.15+3.1*k-U+r*Math.sin(a),v=1.58+r*Math.cos(a);
        vertices[p++]=u;
        vertices[p++]=.012+.92*swell(cx+c*u+s*v,cz-s*u+c*v,time);
        vertices[p++]=v;
      }
    }
    attribute.needsUpdate=true;
  }
  move();
  rack.onBeforeRender=move;
  parent.addEventListener('removed',function release(){
    parent.removeEventListener('removed',release);
    rack.onBeforeRender=()=>{};
    finish.dispose();strands.dispose();fiber.dispose();
    // streets.disposeGroup owns the rack mesh geometry.
  });
  for(const u of [-14.2,16.35])for(const side of [-1,1]){
    for(let k=0;k<5;k++){
      const v=-4.1-6*k;
      boat(u+side*6.1,v,9.7,3.1,.89,false);
      float(u+side*5.1,v-2.45,8.25,.83);
    }
  }
}
