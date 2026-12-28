// McCone G. UC Berkeley Library eartfloorplan.pdf, top toward increasing
// BEP p18 u. Case D finishes from Susan Powell's September 2022 photo.
// Furniture dimensions and counts are estimates. The shell owns all lights.
export function mcconeLibrary({plan,box,seat,stop,point}){
  const iron=0x34383a, oak=0xb58756, paper=0xeee4ca, steel=0x93938b;
  function footprint(x,z,w,d,h){
    plan.furniture.push([x,z,w,d]);
    stop(x,0,z,w,h,d);
  }
  function chair(x,z,s){
    const teal=0x225563;
    box(x,.43,z,.5,.09,.46,teal);
    box(x,.68,z+s*.22,.48,.43,.075,teal);
    box(x,.23,z,.075,.39,.075,iron);
    box(x,.06,z,.54,.06,.06,iron);
    box(x,.06,z,.06,.06,.48,iron);
    footprint(x,z,.5,.5,.48);
    seat(x,0,z,s>0?Math.PI:0,.5,.475);
  }
  function atlas(x,z,y){
    box(x,y+.008,z,1.03,.015,.68,paper);
    box(x,y+.018,z,.94,.008,.59,0xb6c1a2);
    for(let i=0;i<6;i++){
      box(x-.39+i*.15,y+.025,z,.012,.007,.58,paper);
      box(x-.32+i*.127,y+.03,z-.22+i*.08,.23,.008,.096,0x80a7b3);
    }
    box(x+.36,y+.032,z-.19,.16,.01,.13,paper);
  }
  function table(u,v,w,n,map=false){
    const [x,z]=point(u,v);
    footprint(x,z,w,1.08,.76);
    box(x,.71,z,w,.075,1.08,oak,'oak');
    box(x,.754,z,w,.014,1.08,0x626e70);
    for(const s of [-1,1]){
      box(x+s*w*.36,.36,z,.07,.67,.1,iron);
      box(x+s*w*.36,.045,z,.08,.07,.94,iron);
      for(let i=0;i<n;i++) chair(x+w*((i+.5)/n-.5),z+s*.88,s);
    }
    if(map) atlas(x,z,.761);
  }
  function monitor(x,z,y){
    box(x,y+.18,z,.07,.35,.08,iron);
    box(x,y+.4,z,.59,.36,.06,iron);
    box(x,y+.4,z-.034,.54,.31,.012,0x506670);
    box(x,y+.02,z-.24,.41,.035,.15,iron);
  }

  // Window reading room and seminar table. Keep the break at u=258
  // and the opening beside the south end of the reading room clear.
  table(141,464,3.04,3);
  for(const u of [203,241,284,321]) table(u,445,1.92,2);
  const [cx,cz]=point(357,446);
  footprint(cx,cz,2.25,.83,.76);
  box(cx,.375,cz,2.25,.75,.83,oak,'oak');
  for(const dx of [-.55,.55]){
    monitor(cx+dx,cz,.75);
    chair(cx+dx,cz-.86,-1);
  }

  // Short overlapping bays follow the bowed circulation and reserves desk.
  // Their individual stops preserve the open return at its north end.
  for(let i=0;i<10;i++){
    const [x,z]=point(371+7.3*i,531+13*(1-i/9)**2);
    footprint(x,z,1.19,.7,1.02);
    box(x,.48,z,1.12,.7,.71,oak,'oak');
    box(x,.085,z,.96,.17,.68,iron);
    box(x,.918,z,1.18,.176,.71,0x90613d,'oak');
    box(x,1.025,z,1.25,.05,.712,0x4e5759);
    if(i===2||i===7) monitor(x,z,1.05);
  }

  // Paired ranks of books and journals, with full-width cross aisles.
  const bindings=[0x623e36,0x415962,0x947346,0x404b3e,0x884e3e,0x333f50];
  function stack(u,v,w,seed){
    const [x,z]=point(u,v);
    footprint(x,z,w,.59,2.04);
    for(const s of [-1,1]) box(x+s*(w/2-.035),1.02,z,.07,2.04,.59,steel);
    for(let row=0;row<6;row++){
      const y=.09+row*.32;
      box(x,y,z,w,.04,.59,steel);
      // Bound journal sets repeat in runs, separated by narrower volumes.
      const count=Math.round(w/.39);
      const pitch=(w-.16)/count;
      for(let j=0;j<count;j++){
        const k=seed+row*7+j*11, h=.215+(k%5)*.014;
        box(x-w/2+.08+(j+.5)*pitch,y+.02+h/2,z,pitch-.012,h,.51-(k%3)*.018,bindings[(k+Math.floor(k/5))%bindings.length],'books');
      }
    }
    box(x,2.016,z,w,.048,.59,steel);
    box(x+w/2+.009,1.62,z,.02,.14,.36,paper);
  }
  for(const [i,u] of [126,145,164,183,211,230,249,268,296,315,334].entries()){
    stack(u,639,6.45,i);
  }
  // Microform readers / GIS beside the core, clear of the desk approach.
  for(const u of [327,344]){
    const [x,z]=point(u,535);
    footprint(x,z,1.02,.87,.78);
    box(x,.39,z,1.02,.78,.87,steel);
    monitor(x,z,.78);
  }

  // Map cases B and D. Low dark steel drawers with paired metal pulls.
  function files(u,v,count){
    const [x,z]=point(u,v);
    footprint(x,z,count*1.33,1.06,1.18);
    for(let i=0;i<count;i++){
      const a=x+(i-(count-1)/2)*1.33;
      box(a,.58,z,1.32,1.16,1.04,0x302f29);
      box(a,1.166,z,1.32,.035,1.06,0x797667);
      for(let j=0;j<9;j++){
        const y=.13+j*.119;
        box(a,y,z,1.29,.105,1.055,0x47463d);
        for(const dx of [-.34,.34]) box(a+dx,y,z,.17,.018,1.09,steel);
        box(a,y,z,.125,.048,1.062,paper);
      }
    }
  }
  // Index and aerial photograph files flank the reference work area.
  // A low folio run leaves a continuous passage behind the stacks.
  files(454,511,1);
  files(454,575,2);
  files(454,608,2);
  const [fx,fz]=point(233,690);
  footprint(fx,fz,.48,20.1,1.24);
  box(fx,.62,fz,.46,1.24,20.1,oak,'oak');
  for(let i=0;i<22;i++){
    const z=fz+(i-10.5)*.91;
    for(const y of [.24,.64,1.04]){
      box(fx+.12,y,z,.28,.32,.87,bindings[(i+Math.round(y*5))%bindings.length]);
      box(fx+.265,y,z,.014,.045,.15,paper);
    }
  }
  for(const u of [481,508,535,562,589,616,643,670,696]) files(u,670,3);
  table(490,607,3.56,3,true);
  table(526,607,3.56,3);
  const [lx,lz]=point(545,607);
  footprint(lx,lz,1.8,.85,.94);
  box(lx,.45,lz,1.74,.9,.8,oak,'oak');
  box(lx,.914,lz,1.8,.04,.85,paper);
  for(const u of [565,591,617,676,696]) files(u,607,3);
}
