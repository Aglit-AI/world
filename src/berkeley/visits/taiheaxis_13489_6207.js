// 太和殿前广场 · axial stone bands on the road canvas, no second surface.
// Frontal reference https://www.1937china.com/kzgdata/clzl/ztzl/qqzt2022/images2022/002_01.jpg
// Extents from the two existing toe lines. Outer strips and joints are visual fits.
export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return;
  const [x,z]=frame.position(39.9158956,116.3908139);
  const theta=-.02646,gate=Math.atan2(1.8,56.4);
  // From just south of the 80.6 m toe to just north of Taihemen's
  // 26.16 m north flight. Allow for the difference in gate and hall axes.
  const ax=x-81*Math.sin(theta),az=z+81*Math.cos(theta);
  const bx=x+6.75-26.6*Math.sin(gate),bz=z+215.15-26.6*Math.cos(gate);
  const length=Math.hypot(bx-ax,bz-az);
  const c=(bz-az)/length,s=(ax-bx)/length;
  // Court drainage §2.2, Fig. 9 https://www.sohu.com/a/329701533_305341
  // 2.20 m white marble, .60 m drainage strips. The crown stays unmodelled.
  const core=1.1,edge=core+.6,outer=edge+1.2,half=outer+.5;
  const point=(u,v)=>[ax+c*u-s*v,az+s*u+c*v];
  // Keep the central spine at its original width at both stair toes.
  // The open brick court extends underneath the guard rows on either side.
  const ring=[point(-half,0),point(half,0),point(half,.8),point(38,.8),
    point(38,length-4),point(half,length-4),point(half,length),
    point(-half,length),point(-half,length-4),point(-38,length-4),
    point(-38,.8),point(-half,.8)];
  const plaza={paths:[ring],surface:'paved',finish(ctx){
    // pavement.js already clips to mounted cells. Paint a single opaque
    // field first to avoid hairline gaps along shared strip edges.
    ctx.save();
    ctx.transform(c,s,-s,c,ax,az);
    const band=(left,width,color)=>{
      ctx.fillStyle=color;
      ctx.fillRect(left,0,width,length);
    };
    // 仪仗蹲石 · https://www.dpm.org.cn/court/system/236364.html
    // Flush square marble insets in two lines opening south. Offset,
    // cadence and the flagstone fan-out at the stairs are visual fits.
    ctx.fillStyle='#908b85';
    ctx.fillRect(-38,.8,76,length-4.8);
    ctx.fillStyle='rgba(63,60,56,.30)';
    for(let row=0,z=1.4;z<length-4.1;row++,z+=.59){
      ctx.fillRect(-38,z,76,.065);
      ctx.fillRect(-38+((row*17)%64),z-.59,11,.09);
    }
    for(const side of [-1,1]){
      for(let k=0,z=2;z<length-5;k++,z+=1.15){
        const x=side*(27+9*z/length);
        ctx.fillStyle='#645f55';
        ctx.fillRect(x-.32,z-.32,.64,.64);
        ctx.fillStyle=k%5===2?'#d9d1bd':'#f1ecdc';
        ctx.fillRect(x-.22,z-.22,.44,.44);
      }
    }
    ctx.fillStyle='#9b9488';
    ctx.fillRect(-16,.8,32,7.2);
    for(let row=0;row<6;row++)for(let col=0;col<16;col++){
      ctx.fillStyle=(row*3+col)%5===1?'#bdb5a7':'#ccc5b8';
      ctx.fillRect(-16+2*col+.06,.86+1.2*row,1.88,1.08);
    }
    band(-half,2*half,'#77777a');
    for(const side of [-1,1]){
      band(side<0?-half:outer,half-outer,'#c9c6bf');
      band(side<0?-edge:core,edge-core,'#b9b4ac');
    }
    // Fit whole pale slabs between the two ends. Keep the dark lanes
    // unbroken. The road shader provides their aggregate and weathering.
    band(-core,2*core,'#afa598');
    const count=Math.round(length/2.35),pitch=length/count;
    const shades=['#d4cbbc','#d7d1c6','#cfc7ba','#dad3c7','#d1cbbf'];
    for(let n=0;n<count;n++){
      ctx.fillStyle=shades[(n*3+Math.floor(n/4))%shades.length];
      ctx.fillRect(-core+.04,n*pitch+.06,2*core-.08,pitch-.12);
      ctx.fillStyle='rgba(77,69,61,.42)';
      for(const u of [-edge,core])ctx.fillRect(u,(n+.5)*pitch,edge-core,.13);
    }
    ctx.restore();
  }};
  // Same cell key and ownership contract as streets.js pedestrian polygons.
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
  for(let u=Math.floor(l/128)*128;u<r;u+=128)for(let v=Math.floor(t/128)*128;v<b;v+=128){
    const k=key(u,v);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    data.cells.get(k).sites.push({kind:'plaza',plaza,
      x0:Math.max(l,u),z0:Math.max(t,v),x1:Math.min(r,u+128),z1:Math.min(b,v+128)});
  }
}
