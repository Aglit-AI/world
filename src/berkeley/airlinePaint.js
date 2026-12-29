// Standard fleet colours, not a guarantee of a particular repaint. Callsigns
// identify operators. A regional partner needs separate airframe evidence.
// name, fin, accent, upper body, belly, engines, lettering
const colors={
  HVN:['Vietnam Airlines','#007886','#efc268','#007886','#f7f6ef','#007886','#ffe09b'],
  UAL:['United','#163f9b','#64bcef','#ffffff','#ced3da','#17489b','#183f91'],
  DAL:['Delta','#10234c','#e31a3c','#ffffff','#162951','#152548','#132752'],
  AAL:['American','#2670a7','#dc243a','#dbe0e4','#c8cdd1','#d5dde1','#404e63'],
  SWA:['Southwest','#304cb1','#ffbf27','#304cb1','#dc2538','#304cb1','#ffffff'],
  ASA:['Alaska','#073857','#9ccc44','#ffffff','#ffffff','#ffffff','#053857'],
  JBU:['jetBlue','#0d3378','#45ace1','#ffffff','#ffffff','#163382','#0d3378'],
  ACA:['Air Canada','#171c21','#ef263a','#ffffff','#171c21','#171c21','#171c21'],
  FFT:['Frontier','#198953','#6ec477','#ffffff','#ffffff','#52b752','#17834c'],
  BAW:['British Airways','#142956','#ee2542','#ffffff','#1c3061','#162c5c','#1c3061'],
  VIR:['Virgin Atlantic','#bd132f','#ffffff','#ede8ee','#d9d3df','#bd132f','#59254f'],
  AFR:['Air France','#182859','#ed2745','#ffffff','#ffffff','#ffffff','#182859'],
  DLH:['Lufthansa','#101e47','#ffffff','#ffffff','#ffffff','#ffffff','#101e47'],
  ANA:['ANA','#033793','#20bdee','#ffffff','#e2e6ea','#ffffff','#003794'],
  JAL:['Japan Airlines','#ffffff','#c4122e','#ffffff','#ffffff','#ffffff','#20262d'],
  SIA:['Singapore Airlines','#122950','#fcb73e','#ffffff','#eeeff1','#ffffff','#122950'],
  QFA:['Qantas','#d81224','#ffffff','#ffffff','#ffffff','#ffffff','#212121'],
  UAE:['Emirates','#d32132','#168952','#ffffff','#ffffff','#ffffff','#bc8937'],
  KLM:['KLM','#00a1dc','#ffffff','#00a1dc','#ffffff','#ffffff','#ffffff'],
  EVA:['EVA Air','#007951','#ee7728','#ffffff','#007951','#ffffff','#006442'],
  CPA:['Cathay Pacific','#046461','#ffffff','#ffffff','#ccd9d9','#ffffff','#046461'],
  ANZ:['Air New Zealand','#161b22','#ffffff','#ffffff','#ffffff','#ffffff','#11151b'],
  ITY:['ITA Airways','#1669b6','#3aaa54','#1669b6','#1669b6','#1669b6','#ffffff'],
  AAR:['Asiana Airlines','#ce2841','#fec12e','#ffffff','#dad4cb','#dad4cb','#3b3a3a'],
  THY:['Turkish Airlines','#c70c30','#ffffff','#ffffff','#ffffff','#ffffff','#272733'],
  SWR:['Swiss','#e1112c','#ffffff','#ffffff','#ffffff','#ffffff','#e1112c'],
  SAS:['SAS','#143c92','#ffffff','#f2f4f5','#ebeff2','#ec562e','#545e69'],
  IBE:['Iberia','#ce1529','#fbb928','#ffffff','#ffffff','#ce1529','#ce1529'],
  EIN:['Aer Lingus','#006b62','#5fc79b','#ffffff','#ffffff','#006b62','#006b62'],
  HAL:['Hawaiian','#443075','#cf408b','#ffffff','#ffffff','#ffffff','#443075'],
  FDX:['FedEx','#41217a','#f56b1f','#ffffff','#ffffff','#41217a','#41217a'],
  UPS:['UPS','#42271a','#e9ac30','#ffffff','#42271a','#42271a','#42271a']
};
const neutral=['','#778490','#c2c9ce','#f4f6f8','#ced5da','#dde1e5','#46515f'];
// Dec 2026 SFO observations cross-checked by registration, not flight
// number. SKW E175s serve four partners (inc.skywest.com/corporate-information/our-fleet/).
// N156SY jetphotos.com/info/ERJ-17000557, N131SY / N107SY / N198SY
// Planespotters airframes 38qdv5 / e22zjd / 3v6zod, N608UX FR24 aircraft.
const skywest={
  a0e220:'UAL',a0808f:'UAL',a0205c:'UAL',a7e6cf:'UAL',a1878a:'ASA'
};
const operators={SKW:'SkyWest',RPA:'Republic Airways',EDV:'Endeavor Air',ENY:'Envoy Air',
  JIA:'PSA Airlines',PDT:'Piedmont',QXE:'Horizon Air',JZA:'Jazz Aviation'};
const dedicated={EDV:'DAL',ENY:'AAL',JIA:'AAL',PDT:'AAL',QXE:'ASA',JZA:'ACA'};
const brands={UAL:'United Express',DAL:'Delta Connection',AAL:'American Eagle',ASA:'Alaska',ACA:'Air Canada Express'};

export function identity(p){
  const code=p.flight?.slice(0,3);
  const regional=operators[code];
  const op=regional||colors[code]?.[0];
  let paint=regional?dedicated[code]:code;
  if(code==='SKW'){
    if(p.type==='E75L'||p.type==='E75S')paint=skywest[p.id];
    else if(p.type==='CRJ9')paint='DAL';
  }
  const scheme=colors[paint]||neutral;
  const title=regional?brands[paint]:scheme[0];
  return {paint,scheme,title:title||'',label:regional&&title?op+' · '+title:op};
}

export function finColor(p){
  return identity(p).scheme[1];
}

export function drawLivery(ctx,fin,livery,length,type){
  const {scheme,paint,title}=livery;
  const [,base,accent,upper,lower,,ink]=scheme;
  function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function shape(c,color,...xy){
    c.fillStyle=color;c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fill();
  }
  // Each side has a distinct UV island. The front end always gets the
  // windshield, and titles read left-to-right from either side.
  for(let side=0;side<2;side++){
    ctx.save();ctx.translate(0,side*256);
    rect(ctx,upper,0,0,1024,256);
    ctx.save();
    if(side){ctx.translate(1024,0);ctx.scale(-1,1)}
    rect(ctx,lower,0,178,1024,78);
    if(['HVN','SWA','EVA','UPS','KLM','JBU'].includes(paint))rect(ctx,accent,0,170,1024,8);
    if(paint==='UAL'||paint==='BAW'){
      ctx.fillStyle=base;ctx.beginPath();ctx.moveTo(0,182);
      ctx.bezierCurveTo(460,200,790,182,1024,90);ctx.lineTo(1024,256);
      ctx.lineTo(0,256);ctx.fill();
      if(paint==='UAL'){
        ctx.fillStyle=lower;ctx.beginPath();ctx.moveTo(0,190);
        ctx.bezierCurveTo(460,208,790,190,1024,98);ctx.lineTo(1024,256);ctx.lineTo(0,256);ctx.fill();
      }
    }
    if(['ASA','QFA','DLH','EIN','ANZ'].includes(paint)){
      shape(ctx,base,756,256,953,0,1024,0,1024,256);
      shape(ctx,accent,695,256,913,0,946,0,752,256);
    }
    if(paint==='SIA'||paint==='ANA'){
      rect(ctx,base,0,105,1024,49);rect(ctx,accent,0,148,1024,6);
    }
    const dark='#132535';
    shape(ctx,dark,20,122,36,96,77,98,83,115,57,121);
    ctx.globalCompositeOperation='destination-out';
    shape(ctx,dark,24,120,37,99,75,101,79,113,56,118);
    ctx.globalCompositeOperation='source-over';
    rect(ctx,upper,45,95,3,27);
    if(paint!=='FDX'&&paint!=='UPS'){
      const step=1024*.82/length;
      ctx.fillStyle=paint==='SIA'||paint==='ANA'?'#93c3da':dark;
      for(let x=119;x<816;x+=step){
        if(Math.abs(x-456)<12||Math.abs(x-495)<10)continue;
        const upperDeck=type==='A388'||(/^B74/.test(type)&&x<285);
        ctx.beginPath();ctx.ellipse(x,125,step*.22,6,0,0,Math.PI*2);ctx.fill();
        if(upperDeck){
          ctx.beginPath();ctx.ellipse(x,89,step*.20,5,0,0,Math.PI*2);ctx.fill();
        }
        ctx.globalCompositeOperation='destination-out';
        ctx.beginPath();ctx.ellipse(x,125,step*.166,4.95,0,0,Math.PI*2);ctx.fill();
        if(upperDeck){
          ctx.beginPath();ctx.ellipse(x,89,step*.15,4,0,0,Math.PI*2);ctx.fill();
        }
        ctx.globalCompositeOperation='source-over';
      }
    }
    for(const x of [94,829]){
      ctx.strokeStyle='#8091a2';ctx.lineWidth=1.4;ctx.strokeRect(x,93,Math.max(13,910/length),65);
    }
    ctx.restore();
    const label=['HVN','AAL','SWA','ASA','JBU','FDX'].includes(paint)?title:title.toUpperCase();
    ctx.font=(paint==='ASA'?'italic ':'')+'bold 43px sans-serif';
    ctx.fillStyle=ink;ctx.textAlign='center';
    ctx.fillText(label,side?654:370,type==='A388'?70:92,495);
    ctx.restore();
  }

  // Original simplified fin graphics, mapped over the swept vertical tail.
  rect(fin,base,0,0,256,256);
  if(paint==='HVN'){
    for(let i=-2;i<=2;i++){
      fin.save();fin.translate(175,166);fin.rotate(i*.52);
      fin.fillStyle=accent;fin.beginPath();fin.ellipse(0,-37,12,39,0,0,Math.PI*2);fin.fill();fin.restore();
    }
  }else if(paint==='UAL'){
    fin.strokeStyle=accent;fin.lineWidth=6;
    for(const width of [22,57,93,127]){
      fin.beginPath();fin.ellipse(218,117,width,139,.32,0,Math.PI*2);fin.stroke();
    }
    for(let y=9;y<300;y+=43){
      fin.beginPath();fin.moveTo(52,y);fin.quadraticCurveTo(177,y+12,267,y-80);fin.stroke();
    }
  }else if(paint==='AAL'){
    rect(fin,'#f8fafc',0,0,256,256);
    for(let i=0;i<9;i++){
      const y=30*i;
      shape(fin,i%2?'#cc2237':'#ec3345',0,y+8,256,y-18,256,y-2,0,y+24);
      shape(fin,i%2?'#2069a5':'#4895ca',0,y+8,Math.max(10,284-y*1.1),y-7,
        Math.max(8,269-y*1.1),y+10,0,y+26);
    }
  }else if(paint==='ACA'){
    fin.strokeStyle=accent;fin.lineWidth=6;
    fin.beginPath();fin.arc(172,139,66,0,Math.PI*2);fin.stroke();
    fin.save();fin.translate(172,139);fin.rotate(.24);
    shape(fin,accent,0,-53,11,-32,23,-40,17,-6,33,-22,36,-12,53,-15,48,2,
      55,6,24,27,28,35,3,31,3,53,-3,53,-3,31,-28,35,-24,27,-55,6,
      -48,2,-53,-15,-36,-12,-33,-22,-17,-6,-23,-40,-11,-32);
    fin.restore();
  }else if(paint==='BAW'){
    shape(fin,'#ffffff',0,182,255,-31,255,92,0,256);
    shape(fin,accent,0,192,255,0,255,55,0,230);
    shape(fin,'#ffffff',52,0,256,137,256,219,45,75);
    shape(fin,accent,52,30,256,152,256,187,42,57);
  }else if(paint==='AFR'){
    rect(fin,'#ffffff',0,0,256,256);
    for(const x of [95,146,197,248])shape(fin,x===248?accent:base,x,0,x+40,0,x-77,256,x-115,256);
  }else if(paint==='JBU'){
    for(let x=0;x<256;x+=32)for(let y=0;y<256;y+=32){
      rect(fin,[base,accent,'#2982b2','#c4e2fa'][(x/32+3*y/32)%4],x,y,31,31);
    }
  }else if(paint==='ANA'||paint==='KLM'||paint==='SAS'){
    fin.fillStyle=accent;fin.font='italic bold 52px sans-serif';
    fin.textAlign='center';fin.fillText(paint,175,156,142);
  }else if(paint==='UAE'){
    rect(fin,'#ffffff',0,0,256,256);
    shape(fin,accent,64,0,256,0,256,24,53,212);
    shape(fin,'#10191b',38,230,256,80,256,147,0,256);
    shape(fin,base,0,256,256,149,256,256);
  }else if(paint==='DAL'){
    shape(fin,accent,34,239,155,71,266,144,266,230,156,162);
    shape(fin,'#ae1235',156,162,266,230,266,254);
  }else if(paint==='SWA'){
    shape(fin,'#df2338',0,176,256,24,256,113,0,249);
    shape(fin,accent,0,250,256,117,256,152,0,280);
  }else if(paint==='ASA'){
    shape(fin,'#00a0b6',0,206,256,38,256,125,0,256);
    shape(fin,accent,0,254,256,126,256,164,0,279);
    // A high-contrast winter hood silhouette over the blue-green sweep.
    fin.save();fin.translate(176,128);fin.rotate(.24);
    function oval(x,y,w,h,color){
      fin.fillStyle=color;fin.beginPath();fin.ellipse(x,y,w,h,0,0,Math.PI*2);fin.fill();
    }
    oval(0,0,57,77,'#dbe6e7');oval(0,3,45,61,base);oval(0,9,35,48,'#ebf2ed');
    shape(fin,base,-36,-11,-18,-38,13,-32,31,-15,4,-22,-4,-15,-16,-20);
    for(const x of [-16,16])oval(x,-3,10,4,base);
    shape(fin,base,0,-4,-8,16,6,14);
    shape(fin,base,-22,23,1,27,22,22,8,34,-8,34);
    fin.restore();
  }else if(paint==='SWR'){
    rect(fin,accent,125,113,105,30);rect(fin,accent,162,75,31,105);
  }else{
    shape(fin,accent,0,225,256,52,256,103,0,263);
  }
}
