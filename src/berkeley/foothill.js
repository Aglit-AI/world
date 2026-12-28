// UC Housing's Hillside and La Loma photographs show a dark shingle
// skirt, light vertical siding, split casements and red recessed doors.
// https://housing.berkeley.edu/explore-housing-options/residence-halls/foothill-residence-hall/
const wood=0x704b39,shade=0x443735,lintel=0x463a32,green=0x394943;
export function residences(list,survey,ground,footprint,defaults,styles){
  // La Loma is in the outline survey but lacks a triangulated surface.
  const row=survey.buildings.find(b=>b[2]==='Foothill La Loma 1');
  if(row&&!list.some(b=>b.name===row[2])){
    const [x,z,name,,,,,ring]=row;
    const hall=footprint({x,z,name,height:12.7,levels:4,size:1480,rim:[ring],kind:'dormitory'},ground);
    list.push(hall);styles.push(defaults);
  }
  for(const b of list){
    if(!/^Foothill (Hillside|La Loma) /.test(b.name)||b.model||b.authored||b.campusArt)continue;
    b.residence=true;
    // A tree in the scan over house 5 extends 29 m above its other eaves.
    // Use the perimeter median and the same simple gables for climbing.
    const levels=b.rim[0].map(p=>p[2]).filter(Number.isFinite).sort((a,b)=>a-b);
    const median=levels[Math.floor(levels.length/2)]??b.eave;
    b.eave=Math.max(b.base+6.2,Math.min(median,b.eave+2));
    b.height=b.eave-b.base+2.5;
    b.roofBudget=2.5;
  }
}
export function dormWall(b,{i,x,z,u,v,l,base,wall,box,signs,ground,sign,compact}){
  if(l<1.1)return;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const site=(a,d)=>[x+a*dx+sign*dz*d,z+a*dz-sign*dx*d];
  function bar(a,d,y,w,h,t,color,role){
    const [px,pz]=site(a,d);
    box(px,y,pz,w,h,t,yaw,color,role);
  }
  const trim=0xcfd0bd,sky=0x687983,top=wall-.13;
  const half=l/2,grade=ground(...site(half,.38));
  const n=Math.max(1,Math.min(4,Math.round((top-grade)/3.21)));
  const floor=Math.max(2.72,Math.min(3.5,(top-base)/n));
  const columns=Math.max(1,Math.floor(l/3.18)),pitch=l/columns;
  const light=top-Math.min(floor,top-grade);
  bar(half,.17,top,l+.45,.24,.57,green);
  if(light<top-.2){
    bar(half,.08,(top+light)/2,l,top-light,.16,trim);
    bar(half,.165,light,l,.16,.22,green);
    // Terminate siding at the window heads.
    if(!compact)for(let a=.32;a<l;a+=.56){
      const bottom=Math.max(light,top-.54*floor+1.065);
      if(top>bottom)bar(a,.167,(top+bottom)/2,.035,top-bottom,.049,0xa7ae9a);
    }
  }
  if(l<2.25)return;
  const entry=i===b.entryEdge;
  for(let j=0;j<columns;j++){
    const a=(j+.5)*pitch,[px,pz]=site(a,.34),path=ground(px,pz),door=entry&&j===Math.floor(columns/2);
    const pale=columns>=6&&j%6===2;
    if(pale&&light>path+2){
      bar(a,.13,(path+2.63+light)*.5,pitch,Math.max(.1,light-path-2.63),.29,trim);
      bar(a,.27,path+2.64,pitch,.14,.54,green);
    }
    if(!compact&&light>path){
      for(let h=light-.25;h>path+.2;h-=.4){
        const row=Math.round((top-h)/floor-.54);
        if(row>=0&&row<4&&Math.abs(h-(top-(row+.54)*floor))<1.07)continue;
        bar(a,.018,h,pitch-.02,.034,.05,shade);
      }
    }
    if(door){
      bar(a,.16,path+1.23,1.72,2.54,.39,shade);
      bar(a,.39,path+1.12,1.28,2.23,.13,0x953836);
      bar(a+.41,.48,path+1.12,.06,.33,.09,0xd6ac6c);
      bar(a,.91,path+2.54,2.43,.16,1.95,green);
      b.doors.push({x:px,z:pz,primary:true,normal:Math.atan2(sign*dz,-sign*dx),length:1.72});
    }
    if(l>=15&&j%2===0&&light>path+2.76){
      bar(a,1.16,path+1.38,.36,2.91,.36,wood);
      for(const h of [.13,.42,2.63])bar(a,1.16,path+h,.4,.13,.4,0x949289);
    }
    const count=Math.min(4,Math.floor((top-path+.38)/floor));
    for(let k=0;k<count;k++){
      const y=top-(.54+k)*floor;
      if(y<path+1||door&&y<path+3.48)continue;
      const w=Math.min(2.08,pitch*.64),out=k===0?.27:pale?.38:.09;
      bar(a,out,y,w+.19,2.13,.17,lintel);
      bar(a,out+.115,y,w,1.88,.088,(j+k)%4?sky:0x445969,'pane');
      bar(a,out+.19,y,.083,1.94,.077,green);
      bar(a,out+.18,y+.13,w,.09,.073,green);
      if(!compact&&(j+2*k)%3)bar(a,out+.166,y+.57,w-.05,.67,.055,0xd1d1c6);
      bar(a,out+.19,y-1.03,w+.23,.086,.25,0xabc1bd);
    }
  }
  if(l>=15&&light>grade+2.76)bar(half,.76,grade+2.81,l,.26,1.65,wood);
}