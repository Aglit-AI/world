// Mansudae People's Theatre. Local east/south metres from Mansu Hill.
// OpenFreeMap 14/13915/6259, concentric roof parts 371157596, 371157597.
// Envelope and rear wing from the mapped perimeter. Profiles estimated
// from Laika ac (2014), Uwe Brodrecht (2015) and Jan Engelhardt (2019).
export const anchor=[50.5,429.15];
const envelope=[
  [24.1,465.3],[23.6,466.7],[31.5,472.3],[32.9,470.4],[39.9,472.7],[46.4,473.2],
  [46.8,476],[57,474.1],[57,471.8],[70.9,466.7],[76,463.4],[84.9,456],[91.3,443.5],
  [93.7,434.2],[94.1,428.7],[92.7,418.4],[90.9,413.8],[82.5,400.4],[77.9,396.2],
  [79.3,393.4],[71.4,388.8],[77.4,363.2],[57.9,358.1],[51.9,384.6],[43.6,386],
  [44,387.4],[34.3,389.7],[29.7,392.5],[23.2,396.6],[19.4,399.9],[13.4,408.2],
  [9.2,418.9],[7.8,429.6],[7.8,435.1],[9.2,443.5],[11.1,448.6],[17.6,459.3]
];
const tau=Math.PI*2,front=-.237;
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[envelope];
  root.name="Mansudae People's Theatre";
  const pos=[],colors=[],indices=[],paint=new T.Color();
  const stone=0xf0ece1,shade=0xbdb9ac,metal=0xe4e4d7,warm=0xbba87a;
  const deep=0x164b40,green=0x258066,ridge=0x429879,red=0x914331;
  function at(a,r,u=0){return [anchor[0]+Math.sin(a)*r+Math.cos(a)*u,anchor[1]+Math.cos(a)*r-Math.sin(a)*u]}
  function pt(a,r,u,y){
    const [x,z]=at(a,r,u);
    return [x,y,z];
  }
  // One indexed batch. Quad colours account for recessed reveals and soffits.
  function face(a,b,c,d,col,light=1){
    const n=pos.length/3;
    paint.setHex(col).multiplyScalar(light);
    pos.push(...a,...b,...c,...d);
    for(let i=0;i<4;i++)colors.push(paint.r,paint.g,paint.b);
    indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  function block(a,r,u,y,w,h,d,col,solid=false){
    const l=u-w/2,t=u+w/2,f=r+d/2,b=r-d/2,m=y-h/2,n=y+h/2;
    const A=pt(a,f,l,m),B=pt(a,f,t,m),C=pt(a,f,t,n),D=pt(a,f,l,n);
    const E=pt(a,b,l,m),F=pt(a,b,t,m),G=pt(a,b,t,n),H=pt(a,b,l,n);
    face(A,B,C,D,col);face(F,E,H,G,col,.85);
    face(E,A,D,H,col,.89);face(B,F,G,C,col,.89);
    face(D,C,G,H,col);face(E,F,B,A,col,.61);
    if(solid)blocks.push([...at(a,r,u),w,d,a,m,n]);
  }
  // Profile runs from bottom to top along the exposed side. The same
  // interval can turn under an overhang or across the crown.
  function band(r,y,R,Y,col,count=128,start=front,angle=tau,tile=false){
    let A=pt(start,r,0,y),D=pt(start,R,0,Y);
    for(let j=1;j<=count;j++){
      const a=start+angle*j/count,B=pt(a,r,0,y),C=pt(a,R,0,Y);
      face(A,B,C,D,col,tile?[.78,1.06,.95,1.17][j%4]:1);
      A=B;D=C;
    }
  }
  function drumContact(radius,lo,hi,n=40){
    // Radial boxes extend inward far enough for a closed central mass
    // while leaving the recessed arcade physically open.
    for(let i=0;i<n;i++){
      const a=front+i*tau/n;
      blocks.push([...at(a,radius*.75),2*radius*Math.tan(Math.PI/n),radius*.5,a,lo,hi]);
    }
    blocks.push([...anchor,radius*1.05,radius*1.05,front,lo,hi]);
  }
  // Granite platform. The entrance, glazing and portico use the same datum.
  const floor=1.02;
  band(44.35,-10,44.35,.78,shade);
  band(44.35,.78,44.61,.84,stone);
  band(44.61,.84,44.61,floor,shade);
  band(44.61,floor,37.75,floor,stone);
  drumContact(44.53,-10,floor);
  const bays=36,pitch=tau/bays;
  for(let i=0;i<bays;i++){
    const a=front+(i+.5)*pitch;
    const onAxis=Math.cos(a-front)>.86;
    const r=onAxis?44.75:41.78;
    if(onAxis){
      block(a,43.62,0,(floor-7)/2,2*45.7*Math.tan(pitch/2),floor+7,3.8,stone,true);
    }
    const [cx,cz]=at(a,r);
    const profile=[[.99,.94],[1.26,.94],[1.39,.78],[1.53,.74],[1.71,.65],[12.83,.58],[13.13,.68],[13.21,.81],[13.54,.81]];
    const sides=coarse?10:16;
    for(let j=0;j<sides;j++){
      const p=(k,t)=>[cx+profile[k][1]*Math.sin(t*tau/sides),profile[k][0],cz+profile[k][1]*Math.cos(t*tau/sides)];
      for(let k=0;k<profile.length-1;k++)face(p(k,j),p(k,j+1),p(k+1,j+1),p(k+1,j),k<2?shade:stone);
    }
    blocks.push([cx,cz,1.31,1.31,a,floor,13.54]);
    block(a,r,0,13.52,1.87,.45,1.93,stone);
  }
  // Public stair on the wing axis. The outer apron follows the round
  // facade east to the return beside the drive, one metre narrower
  // where it passes beyond the projecting portico.
  for(let j=0;j<6;j++){
    const h=floor-(j+1)*.145;
    for(let i=-3;i<10;i++){
      const a=front+(i+.5)*pitch,r=(i<3?45.7:44.80)+.39*j;
      block(a,r,0,(h-6)/2,2*(r+.2)*Math.tan(pitch/2),h+6,.408,j%2?0xdcd6c7:0xe8e1d4,true);
    }
  }
  // Curved blue-green curtain wall. Solid reveals carry the projecting
  // outer colonnade. The doors are closed pending a verified public interior.
  const glass=[0x477d83,0x53888b,0x5a8588,0x30636c,0x6d9796,0x53808a];
  const wall=38.45;
  drumContact(wall,floor,14.65);
  band(wall,floor,wall,13.96,0x295760);
  for(let j=0;j<bays*4;j++){
    const a=front+(j+.5)*pitch/4,t=a-front;
    const entry=Math.cos(t)>.92,back=Math.cos(t)<-.85;
    const w=2*wall*Math.tan(pitch/8);
    if(back){
      block(a,wall+.08,0,7.48,w,12.95,.23,shade);
      block(a,wall+.22,0,7.48,.095,12.95,.12,stone);
      continue;
    }
    const h=[floor,4.32,5.32,8.07,9.02,11.56,13.83];
    const tint=Math.floor((Math.sin(t*4)*.5+.5)*3.98);
    for(let k=0;k<h.length-1;k++){
      const upper=k>2,spandrel=k===1||k===3;
      const col=spandrel?0x2d646c:glass[(tint+(upper?1:0)+Math.floor(j/4))%6];
      const y=h[k],Y=h[k+1],r=wall+.04;
      face(pt(a,r,-w/2,y),pt(a,r,w/2,y),pt(a,r,w/2,Y),pt(a,r,-w/2,Y),col,entry&&k===0?.6:1);
      block(a,r+.055,0,Y,w,.075,.1,metal);
    }
    block(a,wall+.13,w/2,7.5,.105,12.97,.17,metal);
    if(entry){
      block(a,wall+.16,0,2.69,.102,3.32,.17,metal);
      block(a,wall+.17,0,1.19,w,.33,.21,shade);
      for(const side of [-1,1])block(a,wall+.29,side*.148,2.42,.045,.67,.06,warm);
    }
  }

  // Three stacked tiled eaves. A dark red fascia, a ring of painted
  // corbels and pale tile ends articulate each shadow line.
  function roof(radius,inner,y,end,level){
    const n=level===0?108:level===1?96:80;
    const ribs=n*(coarse?2:4);
    band(radius-8,y-1.5,radius-.84,y-1.5,deep);
    band(radius-.84,y-1.5,radius-.84,y-.86,0x54866c);
    band(radius-.84,y-.86,radius-.19,y-.73,shade);
    band(radius-.19,y-.73,radius-.19,y-.39,red);
    band(radius-.19,y-.39,radius,y-.32,0xc99c66);
    band(radius,y-.32,radius,y,deep,ribs,front,tau,true);
    for(let i=0;i<n;i++){
      const a=front+i*tau/n;
      block(a,radius-.7,0,y-1.22,.51,.64,.55,0x18644e);
      block(a,radius-.47,0,y-.98,1.21,.23,.36,0x80aa91);
      block(a,radius-.32,0,y-.96,.52,.145,.16,red);
      if(i%3===0)block(a,radius-.62,0,y-1.51,.35,.31,.41,0x5a876d);
    }
    let r=radius,h=y;
    for(const [t,lift] of [[.23,.12],[.53,.36],[.81,.71],[1,1]]){
      const R=radius-(radius-inner)*t,H=y+(end-y)*lift;
      band(r,h,R,H,green,ribs,front,tau,true);
      // Roof ribs follow the concave pitch instead of floating above it.
      if(!coarse)for(let j=0;j<ribs;j++){
        const a=front+j*tau/ribs;
        face(pt(a,r,-.078,h+.015),pt(a,r,0,h+.112),pt(a,R,0,H+.112),pt(a,R,-.078,H+.015),ridge);
        face(pt(a,r,0,h+.112),pt(a,r,.078,h+.015),pt(a,R,.078,H+.015),pt(a,R,0,H+.112),deep,1.11);
      }
      r=R;h=H;
    }
    band(inner,end,inner,end+.24,deep);
    band(inner,end+.24,inner-.33,end+.27,ridge);
    if(level<2){
      band(inner-.34,end,inner-.34,end+1.57,0xd3dfd0);
      const bays=level===0?64:52;
      for(let j=0;j<bays;j++){
        const a=front+(j+.5)*tau/bays;
        block(a,inner-.25,0,end+.82,inner*tau/bays-.29,1.05,.16,0x264a43);
        block(a,inner-.12,0,end+.82,.097,1.08,.12,0x8da997);
      }
    }else{
      band(inner-.33,end+.27,1.15,end+.68,0x539484,128);
      band(1.15,end+.68,0,end+.68,shade,48);
    }
    drumContact(radius,y-1.48,y+.13,32);
    drumContact((inner+radius)/2,y+.13,end-.42,28);
    drumContact(inner,end-.42,end+(level===2?.68:1.61),28);
  }
  roof(46.19,36.23,15.12,18.38,0);
  roof(38,30.24,21.31,23.59,1);
  roof(32,22.5,26.56,29.32,2);
  // Rear service connection, aligned with the mapped 20 by 26 m stem.
  // Its reveals remain recessed above the uphill service grade.
  block(front,-54,0,.2,20,15.6,32,0xc9c8bd,true);
  block(front,-54,0,8.07,20.28,.32,32.23,shade);
  block(front,-54,0,8.33,20.47,.24,32.5,stone);
  for(const side of [-1,1]){
    for(let j=0;j<8;j++){
      const r=44+j*3.15;
      block(front,-r,side*10.03,6.89, .14,1.07,2.44,0x426870);
      block(front,-r,side*10.09,6.29,.18,.1,2.67,stone);
    }
  }
  // 인민극장. Raised geometric letter strokes on the entrance fascia keep
  // the Korean building name legible on devices without a Hangul font.
  function letter(i){
    const a=front+(i-1.5)*3.15/46.8;
    const p=(u,v,depth)=>pt(a,46.75+depth,u-1.12,13.23+v);
    function stroke(x,y,X,Y,w=.19){
      const d=Math.hypot(X-x,Y-y),dx=(Y-y)/d*w*.5,dy=(x-X)/d*w*.5;
      for(const [tier,c] of [[-.065,0x752321],[0,0xdb3027]]){
        const s=tier<0?.05:0;
        face(p(x+dx+s,y+dy-s,tier),p(X+dx+s,Y+dy-s,tier),p(X-dx+s,Y-dy-s,tier),p(x-dx+s,y-dy-s,tier),c);
      }
    }
    function circle(x,y,rx,ry){
      for(let j=0;j<20;j++){
        const a=tau*j/20,b=tau*(j+1)/20;
        stroke(x+rx*Math.cos(a),y+ry*Math.sin(a),x+rx*Math.cos(b),y+ry*Math.sin(b),.215);
      }
    }
    if(i===0)circle(.77,1.66,.54,.54);
    if(i===1){
      stroke(.24,1.15,.24,2.27);stroke(.24,2.17,1.39,2.17);
      stroke(1.30,2.17,1.30,1.10);stroke(.16,1.16,1.33,1.16);
    }
    if(i<2){
      stroke(1.96,.82,1.96,2.4);stroke(.52,.73,.52,.02);stroke(.43,.08,2.13,.08);
    }
    if(i===2){
      stroke(.28,2.26,2,2.26);stroke(1.92,2.26,1.82,1.47);
      stroke(.04,1.24,2.21,1.24);stroke(.27,.85,2,.85);stroke(1.91,.85,1.91,0);
    }
    if(i===3){
      stroke(.12,2.23,1.45,2.23);stroke(.82,2.23,.16,1.14);
      stroke(.72,1.94,1.41,1.16);stroke(1.78,.98,1.78,2.44);
      stroke(1.78,1.7,2.29,1.7);circle(1.15,.48,.67,.39);
    }
    for(const u of [-.75,.75])block(a,46.18,u,14.28,.065,.12,.89,deep);
  }
  for(let i=0;i<4;i++)letter(i);
  // Fixed roof flag seen in the 2014 and 2019 views.
  block(front,0,0,34.1,.115,8.25,.115,metal);
  const flag=(u,v,r=0)=>pt(front,.41*Math.sin(Math.max(u-2.55,0)*1.59)+r,u,38.05-v-.14*u);
  const stripes=[0x164886,0xfafaf7,0xb92437,0xfafaf7,0x164886];
  const levels=[0,.44,.52,2.12,2.2,2.64];
  for(let j=0;j<5;j++)for(let k=0;k<32;k++){
    const u=k*.165,w=u+.165,b=levels[j],d=levels[j+1],col=stripes[j];
    face(flag(u,d),flag(w,d),flag(w,b),flag(u,b),col);
    face(flag(u,b),flag(w,b),flag(w,d),flag(u,d),col);
  }
  for(const side of [-1,1]){
    function fan(n,radius,offset,col){
      const p=j=>{
        const a=side*j*tau/n,r=radius(j);
        return flag(1.76+r*Math.sin(a),1.32-r*Math.cos(a),offset*side);
      };
      for(let j=0;j<n;j++){
        const o=flag(1.76,1.32,offset*side);
        face(o,p(j+1),p(j),o,col);
      }
    }
    fan(32,()=>.67,.012,0xf8f7ef);
    fan(10,j=>j%2?.245:.61,.023,0xbc2032);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({vertexColors:true,specular:0x161b1a,shininess:22}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
