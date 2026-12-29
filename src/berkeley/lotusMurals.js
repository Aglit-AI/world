import * as T from 'three';

// Original miniature paintings for Wat Muang. The three upper registers,
// colour scheme and visual motifs follow Panot Asawachai fig. 41 and
// readme.me/p/3397. The complete narrative sequence is not documented.
function paint(){
  const canvas=document.createElement('canvas');
  const N=192;
  canvas.width=canvas.height=8*N;
  const p=canvas.getContext('2d');
  const ink='#482934',gold='#f6c351',warm='#e99039',robe='#b94023',pale='#fff1c2';
  let seed=819;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function ellipse(x,y,w,h,k){
    p.fillStyle=k;p.beginPath();p.ellipse(x,y,w,h,0,0,2*Math.PI);p.fill();
  }
  function poly(k,...pts){
    p.fillStyle=k;p.beginPath();p.moveTo(...pts[0]);
    for(const a of pts.slice(1))p.lineTo(...a);
    p.closePath();p.fill();
  }
  function seated(x,y,s,halo){
    p.save();p.translate(x,y);p.scale(s,s);
    if(halo){
      ellipse(0,-40,19,21,'#f9c359');ellipse(0,-40,17,19,pale);
      poly(gold,[-3,-50],[0,-60],[3,-50]);
    }
    ellipse(0,-42,7,9,ink);ellipse(0,-39,6.2,7.2,'#ffcb82');
    if(halo)ellipse(0,-50,3,3,ink);
    for(const j of [-1,1])ellipse(j*2.5,-39,1.2,.48,ink);
    ellipse(0,-20,12,14,gold);
    poly(robe,[12,-31],[-9,-17],[-12,-3],[14,-6]);
    ellipse(0,-5,20,5,robe);ellipse(-1,-8,18,4,warm);
    poly(gold,[9,-31],[-11,-13],[12,-27]);
    poly('#ffc97a',[-11,-26],[-16,-4],[-12,-2],[-7,-20]);
    ellipse(0,-13,9,1.6,gold);
    p.restore();
  }
  function tree(x,y,s){
    p.save();p.translate(x,y);p.scale(s,s);
    poly('#52302a',[-9,0],[2,-69],[10,-90],[5,-52],[8,0]);
    for(const j of [-1,1])poly('#52302a',[0,-24],[j*35,-78],[0,-47]);
    for(let i=0;i<49;i++){
      const a=rand()*6.28,r=rand()*43;
      ellipse(Math.cos(a)*r,Math.sin(a)*r*.66-78,7+rand()*13,9,
        ['#194445','#315948','#547440','#91a641'][i%4]);
    }
    p.restore();
  }
  function hall(x,y,s){
    p.save();p.translate(x,y);p.scale(s,s);
    p.fillStyle='#7c4131';p.fillRect(-33,-36,66,36);
    for(let j=-2;j<=2;j++){p.fillStyle=gold;p.fillRect(j*14-2,-40,4,41)}
    for(let j=0;j<2;j++){
      const t=j*10;
      poly(gold,[-46+t,-33-t],[0,-68-t],[46-t,-33-t]);
      poly(robe,[-38+t,-35-t],[0,-64-t],[38-t,-35-t]);
    }
    poly(gold,[-4,-68],[0,-87],[4,-68]);p.restore();
  }
  function line(k,w,...points){
    p.lineWidth=w;p.strokeStyle=k;p.beginPath();
    for(const q of points)p.lineTo(...q);
    p.stroke();
  }
  function walk(x,y,s,k,prince=false){
    p.save();p.translate(x,y);p.scale(s,s);
    for(const i of [-1,1]){
      line('#efb678',5,[i*4,-26],[i*7,-4],[i*7+5,-3]);
      line('#ffca89',4,[i*7,-50],[i*13,-33],[i*10,-26]);
    }
    poly(k,[-9,-54],[9,-54],[8,-38],[12,-15],[-9,-18]);
    poly(warm,[-9,-50],[7,-38],[-7,-20]);
    line(gold,2,[-9,-35],[9,-35]);
    ellipse(0,-61,7.6,9,ink);ellipse(1,-60,6.4,7,'#ffca89');
    ellipse(4,-61,1.2,.7,ink);
    if(prince)poly(gold,[-8,-66],[0,-85],[8,-66]);
    p.restore();
  }
  // Motifs from the birth tales. Panel order is an interpretation.
  function story(n){
    if(n===0){
      walk(96,164,1.1,robe,true);
      for(const i of [-1,1])line('#ffc97a',5,[96+i*9,109],[96+i*22,76]);
      poly(ink,[32,39],[50,76],[133,76],[161,39],[127,55],[65,55]);
      line(gold,4,[32,39],[50,76],[133,76],[161,39]);
      for(const x of [62,126]){
        ellipse(x,69,15,15,robe);ellipse(x,69,13,13,gold);ellipse(x,69,10,10,ink);
        for(let j=0;j<8;j++)line(gold,1.5,[x,69],[x+10*Math.cos(j*.785),69+10*Math.sin(j*.785)]);
      }
    }else if(n===1){
      p.fillStyle='#22557a';p.fillRect(0,100,N,92);
      p.save();p.translate(86,98);p.rotate(-.38);
      poly('#6d302c',[-68,-21],[-43,15],[42,15],[72,-24],[42,-9],[-35,-9]);
      line(gold,3,[-68,-21],[-39,-6],[40,-6],[72,-24]);
      line(ink,4,[0,-7],[0,-87]);poly(pale,[4,-82],[42,-35],[5,-22]);
      walk(-5,-3,.53,warm);p.restore();
      for(let m=0;m<6;m++)for(let x=-10;x<208;x+=24){
        const y=105+m*12+rand()*6;
        p.beginPath();p.strokeStyle=m%2?'#92cbd9':'#4391a4';p.lineWidth=3;
        p.arc(x,y,14,.24,2.91);p.stroke();
      }
      for(const x of [39,132]){
        ellipse(x,147,12,4,ink);poly(ink,[x+8,147],[x+18,139],[x+18,155]);
        ellipse(x-8,146,1,1,pale);
      }
    }else if(n===2){
      tree(42,132,1.28);walk(87,151,1.13,'#804831');
      ellipse(101,117,12,13,'#c6763d');ellipse(101,108,8,3,gold);
      for(const x of [44,132]){
        for(const i of [-1,1])line('#723527',3,[x+i*11,137],[x+i*13,161]);
        ellipse(x,133,20,10,'#b65d34');
        line('#b65d34',8,[x+12,132],[x+18,114]);
        ellipse(x+21,114,9,5,'#ce8954');ellipse(x+21,113,1.5,1.5,ink);
        for(const i of [-1,1])line(ink,1.5,[x+18,111],[x+18+i*4,104],[x+18+i*7,95]);
        for(let j=0;j<7;j++)ellipse(x+rand()*22-11,rand()*6+128,1,1,pale);
      }
    }else if(n===3){
      for(let i=0;i<5;i++){
        ellipse(92,153-i*5,35-i*2,10,ink);ellipse(92,152-i*5,34-i*2,8,'#3d8a64');
      }
      line(ink,17,[104,140],[110,119],[79,97],[84,68]);
      line('#428957',12,[104,140],[110,119],[79,97],[84,68]);
      ellipse(84,67,22,28,'#28583f');ellipse(84,69,14,24,'#edbf69');
      ellipse(85,54,12,12,'#6f9d4f');ellipse(90,52,2,2,ink);
      line(robe,1.6,[93,61],[109,67]);
      walk(145,159,1,robe);
    }else{
      for(const x of [50,68,99,113])line('#ddd2b4',11,[x,111],[x,155]);
      ellipse(80,110,43,26,'#fff5d2');
      ellipse(119,99,22,23,pale);ellipse(106,100,11,17,'#ddb794');
      line(pale,10,[133,99],[138,133],[150,145],[161,131]);
      ellipse(125,96,2,2,ink);poly('#fff',[125,110],[152,116],[129,117]);
      poly(robe,[55,87],[97,87],[94,118],[59,118]);
      line(gold,3,[55,87],[59,118],[94,118],[97,87]);
      seated(77,86,.72,false);
      walk(160,160,.77,pale);
    }
  }
  for(let id=0;id<64;id++){
    p.save();p.translate(id%8*N,(id>>3)*N);
    p.beginPath();p.rect(0,0,N,N);p.clip();
    const sky=p.createLinearGradient(0,0,0,125);
    sky.addColorStop(0,['#356898','#16375a','#446ca0','#6776a3'][id%4]);
    sky.addColorStop(1,['#f1c39a','#f3e3a9','#a4def0'][id%3]);
    p.fillStyle=sky;p.fillRect(0,0,N,N);
    for(let k=0;k<12;k++)ellipse(rand()*N,rand()*76,10+rand()*29,rand()*9,'#ffffff4f');
    for(let i=0;i<3;i++)for(let k=0;k<6;k++)
      ellipse(k*39,141+15*i,59,rand()*43+33,['#477481','#55835d','#8f9f59'][i]);
    if(id%3===0){
      p.fillStyle='#4686a4';p.fillRect(0,124,N,61);
      for(let k=0;k<36;k++)ellipse(rand()*N,126+rand()*46,rand()*11,.7,'#b1d6dc');
    }
    if(id%2)hall(39+rand()*98,98,.56+rand()*.45);
    if(id%5!==1)tree(rand()*48,133,.67+rand()*.65);
    if(id%5!==2)tree(144+rand()*48,142,.68+rand()*.62);
    const cx=67+rand()*58,y=125+rand()*20;
    if(id>=58&&id<63)story(id-58);
    else if(id>=16&&id<21)story(20-id);
    else if(id===10)story(4);
    else if(id%4===3){
      const parade=id%3===1;
      if(parade)hall(109,124,1.24);
      else tree(142,128,1.24);
      for(let k=0;k<5;k++)walk(37+k*28,139+6*Math.sin(k),.69+k*.09,k%2?warm:robe,k===2&&parade);
    }else{
      if(id%4===2)hall(cx,y,1.19);
      ellipse(cx,y,36,6,ink);ellipse(cx,y-3,34,5,gold);
      seated(cx,y-4,.82+rand()*.56,true);
      for(const j of [-1,1]){
        for(let k=0;k<1+id%4;k++)seated(cx+j*(37+k*13),y+7+k*6,.47+k*.045,false);
      }
    }
    for(const j of [-1,1]){
      for(let i=0;i<38;i++)ellipse(96+j*rand()*97,165+rand()*21,5,2,i%5?'#42634b':'#e3af8d');
    }
    for(const [i,k] of [[1,robe],[3,gold],[5,pale],[7,'#793e2a']]){
      p.lineWidth=2;p.strokeStyle=k;p.strokeRect(i,i,N-2*i,N-2*i);
    }
    p.restore();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
export function paintings({base,point},{x,z,parent}){
  const vertices=[],uv=[],indices=[];
  let panel=0;
  function scene(u,v,dx,dz,y,h){
    const a=vertices.length/3,id=panel++%64;
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      vertices.push(...point(u+(i-.5)*dx,y+j*h,v+(i-.5)*dz));
      uv.push((id%8+.006+i*.988)/8,1-((id>>3)+.994-j*.988)/8);
    }
    indices.push(a,a+1,a+2,a,a+2,a+3);
  }
  for(const j of [-1,1]){
    for(let k=0;k<3;k++){
      for(let m=-4;m<=4;m++)scene(j*5.619,m*2.16,0,j*2.16,6.11+k*2.04,2.04);
      for(let m=-2;m<=2;m++)scene(m*2.25,j*9.555,-j*2.25,0,6.11+k*2.04,2.04);
    }
    for(let i=-2;i<=2;i++)scene(j*5.613,3.3*i,0,j*1.24,3.64,2.34);
    for(let i=-1;i<=1;i++)scene(i*1.035,j*9.55,-j*1.035,0,3.64,2.34);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const map=paint(),mat=new T.MeshStandardMaterial({map,emissiveMap:map,
    emissive:0xaaaaaa,side:T.DoubleSide,roughness:.94});
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Wat Muang · painted registers';
  mesh.position.set(x,base,z);
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  parent.add(mesh);
}
