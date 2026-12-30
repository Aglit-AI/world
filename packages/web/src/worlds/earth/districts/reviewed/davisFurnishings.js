// UC Davis Library. Original book-spine artwork and desk fittings. The public
// sheet establishes the collection zone, not individual shelving positions.
import * as T from 'three';
import {t} from '../../../../i18n.js';
import {upper} from './davisGrandStair.js';

function artwork(w,h,paint){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'));
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map:tex,roughness:.82});
}
function tag(mesh,id){
 mesh.userData={componentId:id,glass:false,lightSource:false};
 mesh.material.userData={componentId:id,glass:false,lightSource:false};
 return mesh;
}

// UC Davis Library access_microform-reader_23, 2025. Model the single
// posted station only. The remaining carrel count and orientation are unknown.
function microform(root,floor,put,solid){
 const mark=floor.features.find(f=>f.id==='reader');
 if(!mark)return;
 const desk=floor.furniture.findIndex(([x,z])=>x===mark.x&&z===mark.z);
 if(desk<0||!floor.furniture[desk+1])return;
 const [[x,z,w,d],[chairX,chairZ,cw,cd]]=floor.furniture.slice(desk,desk+2);
 solid?.push([x,upper,z,w,1.604,d],[chairX,upper,chairZ,cw,.97,cd]);
 const wood=0xa9693c,cap=0xd39e62,dark=0x292931,paper=0xe6e3d9;
 const part=(color,dx,y,dz,a,h,b)=>put(color,x+dx,upper+y,z+dz,a,h,b);
 const seat=chairX-x,offset=chairZ-z;
 part(wood,0,.745,0,w,.075,d);
 part(dark,0,.789,0,w-.045,.014,d-.06);
 part(wood,w/2-.035,1.115,0,.07,.69,d);
 part(cap,w/2-.035,1.445,0,.074,.085,d);
 for(const side of [-1,1]){
  const edge=side*(d/2-.035);
  for(const dx of [-1,1]){
   part(wood,dx*(w/2-.053),.36,edge,.075,.72,.07);
   part(wood,seat+dx*(cw/2-.045),.22,offset+side*(cd/2-.045),.045,.44,.045);
  }
  part(wood,.085,1.026,edge,w-.17,.46,.055);
  part(cap,.085,1.28,edge,w-.17,.05,.057);
 }
 part(wood,seat,.45,offset,cw,.06,cd);
 for(let i=-2;i<=2;i++)part(wood,seat-cw/2+.026,.69,offset+i*.096,.05,.47,.04);
 part(wood,seat-cw/2+.026,.93,offset,.052,.075,cd);
 // One quarter-sawn grain texture shared by the visible carrel back and seat.
 const veneer=artwork(512,256,g=>{
  g.fillStyle='#ab7448';g.fillRect(0,0,512,256);
  for(let i=0;i<210;i++){
   g.strokeStyle=i%3?'#713b212d':'#ffd28a44';
   g.beginPath();
   for(let j=0;j<=32;j++){
    const v=i*1.26+2.4*Math.sin(j*.23+i*.064)+Math.sin(j*.4+i*1.7);
    if(j)g.lineTo(j*16,v);else g.moveTo(0,v);
   }
   g.stroke();
  }
 });
 const back=tag(new T.Mesh(new T.PlaneGeometry(d-.14,.60),veneer),'reader-veneer');
 back.rotation.y=-Math.PI/2;back.position.set(x+w/2-.072,upper+1.1,z);root.add(back);
 const seatTop=tag(new T.Mesh(new T.PlaneGeometry(cw,cd),veneer),'reader-seat');
 seatTop.rotation.x=-Math.PI/2;seatTop.position.set(chairX,upper+.482,chairZ);root.add(seatTop);
 // Reel scanner, feed, portrait display and keyboard.
 part(dark,.02,.843,-.4,.5,.094,.56);
 part(paper,.045,.968,-.4,.35,.16,.47);
 for(const dz of [-.58,-.22]){
  part(0xb9b8b6,-.125,.95,dz,.104,.135,.12);
  part(0x737478,-.18,.95,dz,.02,.055,.052);
 }
 part(dark,.17,.865,.36,.32,.13,.42);
 part(dark,.21,1.264,.36,.067,.68,.412);
 part(dark,-.224,.813,.27,.154,.034,.46);
 for(let i=0;i<4;i++)part(0x55565e,-.28+i*.036,.833,.27,.018,.009,.434);
 part(dark,-.218,.82,.601,.093,.046,.057);
 const display=tag(new T.Mesh(new T.PlaneGeometry(.38,.64),
  new T.MeshStandardMaterial({color:0x9296d2,emissive:0x636dcb,emissiveIntensity:.32})),'reader-display');
 display.rotation.y=-Math.PI/2;display.position.set(x+.175,upper+1.264,z+.36);
 display.userData.lightSource=display.material.userData.lightSource=true;
 display.userData.lights=[{id:'reader-display',kind:'display',position:display.position.toArray(),floor:'2',color:null,control:null,group:'reader'}];
 root.add(display);
 const panel=artwork(768,192,g=>{
  g.fillStyle='#1455a6';g.fillRect(0,0,768,192);
  g.fillStyle='#fff';g.font='bold 68px sans-serif';g.textAlign='center';
  g.fillText(mark.name,384,120,715);
 });
 for(const dz of [-.53,.53])part(0x8b8984,0,3.685,dz,.013,1.53,.013);
 part(0x1455a6,0,2.73,0,.035,.38,1.52);
 for(const side of [-1,1]){
  const face=tag(new T.Mesh(new T.PlaneGeometry(1.52,.38),panel),'reader-sign-'+side);
  face.rotation.y=side*Math.PI/2;face.position.set(x+side*.02,upper+2.73,z);root.add(face);
 }
}

export function furnishings(root,plans,put,wall,solid){
 const [cx,cz,w,d]=plans[0].furniture[0],graphite=0x333739,timber=0x956641;
 // Public-facing edge follows the registered counter, clear of the queue aisle.
 put(0x708074,cx,1.052,cz,w+.04,.045,d+.04);
 put(timber,cx+w/2,1.01,cz,.09,.093,d+.06);
 for(const side of [-1,1]){
  const z=cz+side*1.91;
  put(graphite,cx-.08,1.10,z,.37,.055,.42);
  put(graphite,cx-.08,1.24,z,.06,.31,.07);
  put(graphite,cx-.08,1.48,z,.068,.41,.69);
  put(0x425563,cx-.116,1.48,z,.009,.36,.63);
  put(graphite,cx-.52,1.093,z,.19,.035,.51);
  put(0xd5cbb7,cx+.29,1.09,z+.52,.32,.035,.23);
 }
 const fascia=artwork(1536,112,g=>{
  g.fillStyle='#e1d4bd';g.fillRect(0,0,1536,112);
  g.fillStyle='#282424';g.font='62px Georgia';g.textAlign='center';
  g.fillText(t('davis.circSign','Circulation & Interlibrary Loan').toUpperCase(),768,79,1460);
 });
 put(0xd2c3ac,cx+.5,4.79,cz,.48,.66,d);
 const sign=tag(new T.Mesh(new T.PlaneGeometry(d-.18,.57),fascia),'circulation-fascia');
 sign.rotation.y=Math.PI/2;sign.position.set(cx+.746,4.79,cz);root.add(sign);
 // Short west-lobby diagram above the divider, viewed facing local +x.
 // Project local +z to the right, just like the posted entrance view.
 const lobby=plans[0],divider=lobby.furniture[4];
 if(divider){
  const [x,z]=divider,at=z-.88;
  const panel=artwork(640,800,g=>{
   g.fillStyle='#f8f7ee';g.fillRect(0,0,640,800);
   g.fillStyle='#163956';g.fillRect(0,0,640,104);
   g.fillStyle='#fff';g.font='bold 48px sans-serif';g.textAlign='center';
   g.fillText(lobby.floorLabel,320,70,580);
   g.fillStyle='#153858';g.font='42px sans-serif';g.fillText(lobby.rooms[0].name,320,175,570);
   const X=z=>348+15*z,Y=x=>666-15*x;
   const room=lobby.rooms[0];
   g.fillStyle='#dfe9e8';g.fillRect(X(room.z),Y(room.w),room.d*15,room.w*15);
   g.fillStyle='#647e8e';
   for(const [u,v,w,d] of lobby.furniture)g.fillRect(X(v-d/2),Y(u+w/2),Math.max(5,d*15),Math.max(5,w*15));
   const stair=lobby.features.find(f=>f.id==='central-stair');
   for(let i=0;i<7;i++)g.fillRect(X(stair.z)-30,Y(stair.x)-i*11,60,5);
   g.fillStyle='#ba432d';g.beginPath();g.arc(X(at),Y(x),12,0,2*Math.PI);g.fill();
   g.fillStyle='#153858';g.font='32px sans-serif';g.fillText(lobby.features.find(f=>f.id==='west').name,X(1),733,420);
  });
  wall(graphite,x,at,.09,1.06,1.34,1.12);
  const board=tag(new T.Mesh(new T.PlaneGeometry(1,1.25),panel),'entry-lobby-diagram');
  board.rotation.y=-Math.PI/2;board.position.set(x-.048,1.79,at);root.add(board);
 }
 const second=plans.find(p=>p.id==='2');
 microform(root,second,put,solid);
 const shelves=second.shelves;
 if(!shelves?.length)return;
 // One atlas for all rows, including cloth bindings, shelf lips and call labels.
 const spines=artwork(1024,512,g=>{
  const palette=['#4b3430','#394853','#84453a','#465849','#766245','#332c2b','#334362','#a08051'];
  let state=3390;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  g.fillStyle='#241f1a';g.fillRect(0,0,1024,512);
  for(let row=0;row<6;row++){
   const base=512-84*row-8;
   for(let x=0;x<1024;){
    const w=6+Math.floor(rand()*11),h=51+Math.floor(rand()*24);
    g.fillStyle=palette[Math.floor(rand()*palette.length)];g.fillRect(x,base-h,w-1,h);
    g.fillStyle='rgba(255,232,183,.19)';g.fillRect(x,base-h,1,h);
    g.fillStyle='#bda275';g.fillRect(x+1,base-h+6,w-3,1);
    if(rand()>.15){g.fillStyle='#d2caba';g.fillRect(x+1,base-15,w-3,10);g.fillStyle='#79716a';g.fillRect(x+2,base-11,w-5,1)}
    x+=w;
   }
   g.fillStyle='#ac8455';g.fillRect(0,base,1024,5);
  }
 });
 const faces=tag(new T.InstancedMesh(new T.PlaneGeometry(1,1),spines,shelves.length*2),'west-reference-bindings');
 const obj=new T.Object3D();let i=0;
 for(const [x,z,width,depth] of shelves){
  wall(timber,x,z,width,depth,2.1,upper);
  for(const side of [-1,1]){
   obj.position.set(x+side*(width/2+.006),upper+1.076,z);
   obj.rotation.y=side*Math.PI/2;obj.scale.set(depth-.1,2.01,1);
   obj.updateMatrix();faces.setMatrixAt(i++,obj.matrix);
   put(0x56493b,x,upper+1.05,z+side*(depth/2-.028),width+.03,2.1,.06);
  }
 }
 root.add(faces);
}
