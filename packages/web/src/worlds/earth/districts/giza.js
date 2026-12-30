// Giza plateau. Dimensions in metres. Khufu's first ten courses follow
// Petrie's ranges (https://livrepository.liverpool.ac.uk/3174669/1/443915.pdf#page=70).
// Other heights, loss of casing and individual stones are stylized.
import * as T from 'three';
import {khufuEntry} from './khufuPlan.js';
import {khufuPassage} from './khufuPassage.js';
import {box as solid} from '../../../mechanics/climb/solids.js';

function stoneAtlas(rand){
  // Sixteen offset courses. Each riser samples a single row. Taper is in
  // world space so the blocks do not shrink towards the summit.
  const c=document.createElement('canvas');
  c.width=1024;c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#806c5e';g.fillRect(0,0,1024,512);
  function slab(pt,shade){
    g.fillStyle='rgb('+shade+','+shade+','+shade+')';
    g.beginPath();
    for(const [a,b] of pt)g.lineTo(a,b);
    g.closePath();g.fill();
  }
  for(let row=0;row<16;row++){
    const y=row*32;
    for(let i=0;i<1024;){
      const len=1024-i<128?1024-i:44+Math.floor(rand()*62);
      const a=i+1,b=i+len-.5,v=184+rand()*70,chip=rand()*8;
      const left=a+rand()*5,right=b-rand()*6;
      slab([[a,y+5],[left,y+.6],[right,y+1],[b,y+7],[b,y+29],[right,y+31],[a+3,y+31],[a,y+27]],v*.7);
      slab([[a,y+4],[left,y+.6],[right,y+1],[b,y+6],[b-3,y+26],[right,y+29],[a+4,y+30],[a,y+24]],v);
      slab([[a,y+4],[left,y+.6],[right,y+1],[b,y+6],[b-chip,y+3],[a+chip,y+5]],Math.min(v+38,255));
      slab([[a,y+4],[a+chip,y+5],[a+chip*.3,y+11],[a+2,y+26],[a,y+24]],v*.8);
      for(let j=0;j<28;j++){
        const u=a+rand()*(len-9),h=y+4+rand()*24;
        slab([[u,h],[u+rand()*8,h-rand()],[u+rand()*4,h+rand()*4]],v*(.74+rand()*.42));
      }
      i+=len;
    }
  }
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
  return t;
}

// North court pavement visible west of the visitor stair (Petrie,
// The Pyramids and Temples of Gizeh, Harvard edition PDF p.126).
// The surviving edge and joint spacing are estimated. Stop at the foot
// of the existing stair, within the terrain's level foundation strip.
function northCourt(x,z,base,r,panel,store,offset){
  const {east,half,run,landing}=khufuEntry;
  const end=east-half-run,start=end-8,front=-r-landing;
  const top=u=>.03+.09*Math.max(0,Math.min(1,(u-start)/1.5,(end-u)/1.4));
  const cuts=[[0,1.5,3.34,4.92,6.6,8],[0,1.5,2.68,4.37,5.53,6.6,8],[0,1.5,3.05,4.61,6.6,8]];
  const tones=['#eadaba','#efdfc1','#e6d1b0','#f2e3c9'];
  // Three courses, narrow worn arrises and darker joint beds. Reuse
  // the masonry atlas and draw call. No coplanar overlay on the stairs.
  for(const [j,row] of cuts.entries()){
    const near=front+landing*j/3,far=front+landing*(j+1)/3;
    for(let i=1;i<row.length;i++){
      const a=start+row[i-1],b=start+row[i],v=(3*i+j)%16/16,u=(i+j)*.143;
      const corners=(inset,drop)=>[[a+inset,far-inset],[b-inset,far-inset],
        [b-inset,near+inset],[a+inset,near+inset]].map(([p,q])=>[p,top(p)-drop,q]);
      const rim=corners(.016,0),joint=corners(0,.012),bed=corners(0,.24);
      const tone=tones[(i+3*j)%4];
      panel(...rim,u,v+.004,u+(b-a)/23,v+.054,tone);
      for(let k=0;k<4;k++){
        const n=(k+1)%4;
        panel(joint[k],joint[n],rim[n],rim[k],u,v+.006,u+.062,v+.011,tone,.56,1);
        if(k===0&&j===2||k===2&&j===0||k===3&&i===1)
          panel(bed[k],bed[n],joint[n],joint[k],u,v+.006,u+.062,v+.022,tone,.65,.87);
      }
    }
  }
  if(store){
    const ox=offset.x+x,oy=offset.y+base;
    store.add(solid(ox+(start+end)/2,offset.z+z+front+landing/2,(end-start)/2,landing/2,
      0,-Infinity,oy+.12,'smooth',{material:'stone',noGrip:true,sampleTop:a=>oy+top(a-ox)}));
  }
}

// Khufu, NE corner. Gill's 1874 bronze control mark in the pavement.
// AERA, Spring 2015, pp. 8–11 (north base, corner tripod and marker inset)
// https://irp.cdn-website.com/ef20729f/files/uploaded/AERAGRAM16_1_GDash.pdf
// Fall 2015 plan, GPMP offsets E115.610 N115.803 from the pyramid centre
// https://www.dashfoundation.org/downloads/archaeology/as-published/AERAGRAM16_2_GDash.pdf
// Petrie 1883, pavement and irregular surviving edges
// https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/petrie_gizeh.pdf#page=27
// Reviewed 2026-12-29. High confidence in the historical control point,
// approximate registration on our axis-aligned base. The visible extent,
// bronze diameter, paving joints and relief are estimates, no modern survey.
function northeastPaving(x,z,base,r,panel,store,offset){
  // Metres east and north of the model corner. Even the outermost stone
  // stays inside the flat 12 m shoulder after 10 m terrain interpolation.
  const rise=.065,point=([e,n],h=rise)=>[r+e,h,-r-n];
  const shades=['#e8d4b2','#f3e2c4','#e3cda9','#efdbb9','#f4e6cc'];
  function edge(p,q,u,v,tone){
    panel(point(p,-.05),point(q,-.05),point(q,rise-.008),point(p,rise-.008),
      u,v,u+.06,v+.019,tone,.57,.82);
  }
  function stone(a,b,c,d,edges,index,mark=false){
    const rect=t=>[[a+t,b+t],[c-t,b+t],[c-t,d-t],[a+t,d-t]];
    const rim=rect(.014),bed=rect(0),tone=shades[index%5];
    const u=.13*(index%6),v=(index%16)/16+.005;
    const face=(pts,color=tone,size=.06)=>panel(...pts.map(p=>point(p)),u,v,u+size,v+size*.75,color);
    if(mark){
      // Square setting with weathered rim and recessed bronze centre, AERA p.11.
      const ring=rim.flatMap(([e,n],i)=>{
        const [f,m]=rim[(i+1)%4];
        return [[e,n],[(e+f)/2,(n+m)/2]];
      });
      const inset=(size,round=false)=>ring.map((_,i)=>{
        const angle=(i-3)*Math.PI/4;
        const dx=Math.cos(angle),dn=Math.sin(angle);
        const k=round?size:size/Math.max(Math.abs(dx),Math.abs(dn));
        return [115.610-r+k*dx,115.803-r+k*dn];
      });
      const cut=inset(.125),lip=inset(.106),pin=inset(.047,true);
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face([ring[i],ring[j],cut[j],cut[i]]);
        panel(point(cut[i]),point(cut[j]),point(lip[j],rise-.009),point(lip[i],rise-.009),
          u,v,u+.021,v+.008,'#b99e79');
        panel(...[lip[i],lip[j],pin[j],pin[i]].map(q=>point(q,rise-.009)),
          u,v,u+.018,v+.012,'#81715a');
      }
      for(const i of [1,3,5])panel(...[0,i,i+1,i+2].map(k=>point(pin[k],rise-.009)),
        u,v,u+.009,v+.009,'#aa894e');
    }else face(rim);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,p=bed[i],q=bed[j];
      panel(point(p,rise-.008),point(q,rise-.008),point(rim[j]),point(rim[i]),
        u,v,u+.06,v+.01,tone,.55,1);
      if(edges.includes(i))edge(p,q,u,v,tone);
    }
  }
  // Stagger the two courses. Expose only the two broken ends and the
  // outside edge. The inner course abuts the shell at its exact baseline.
  const inner=1.04,outer=1.88;
  stone(0,0,inner,inner,[],7,true);
  stone(inner,0,outer,inner,[1],8);
  stone(0,inner,outer,outer,[1,2],9);
  function run(north,lo,hi,joints,brokenEnd){
    if(brokenEnd!==undefined){
      if(north)edge([brokenEnd,hi],[joints[0],hi],.13,.068,shades[1]);
      else edge([hi,joints[0]],[hi,brokenEnd],.39,.193,shades[3]);
    }
    for(let i=1;i<joints.length;i++){
      const a=joints[i-1],b=joints[i],edges=[];
      if(i===1)edges.push(north?3:0);
      if(hi===outer)edges.push(north?2:1);
      if(north)stone(a,lo,b,hi,edges,i+(lo?3:0));
      else stone(lo,a,hi,b,edges,i+(lo?1:2));
    }
  }
  run(true,0,inner,[-21.6,-19.46,-17.95,-15.28,-13.34,-11.08,-9.52,-7.53,-5.02,-3.65,-1.49,0],-20.4);
  run(true,inner,outer,[-20.4,-18.76,-16.35,-14.84,-12.42,-10.48,-8.44,-6.14,-4.15,-2.36,0]);
  run(false,0,inner,[-12.3,-10.14,-8.65,-6.48,-4.75,-2.23,0],-11.22);
  run(false,inner,outer,[-11.22,-9.49,-7.68,-5.81,-3.63,-1.48,0]);
  // Merge adjacent tops across the shallow joints. Keep both stepped ends.
  if(store){
    const support=(a,b,c,d)=>store.add(solid(offset.x+x+r+(a+c)/2,offset.z+z-r-(b+d)/2,
      (c-a)/2,(d-b)/2,0,-Infinity,offset.y+base+rise,'smooth',{material:'stone',noGrip:true}));
    support(-21.6,0,outer,inner);
    support(-20.4,inner,outer,outer);
    support(0,-12.3,inner,0);
    support(inner,-11.22,outer,0);
  }
}

// Khufu north platform, alongside the visitor stair. Dash & Paulson,
// https://www.dashfoundation.org/GDFS2015-coordinates-casing.pdf p.1.
// Eastings are baseline observations, not a block schedule. Lehner's
// photo (AERAGRAM 16.1 p.8) shows the narrow foot and broken paving.
// https://irp.cdn-website.com/ef20729f/files/uploaded/AERAGRAM16_1_GDash.pdf
// Keep the central casing separate from easterly pavement traces.
const centralFoot=[-1.914,.469];
function northFoot(x,z,base,r,panel,store,offset){
  // Each run is a complete stone bed with a worn outside lip. The
  // outer courses meet the inner strip at identical heights.
  function run(a,b,near,far,level,end,tone){
    // Allow for the streamed +.082 m path finish at this baseline.
    // Stay walkable both before and after it arrives.
    level+=.088;end+=.088;
    const edges=[near,far-.09,far],heights=[level,level,end];
    const pt=(u,i,y=heights[i])=>[u,y,-r-edges[i]];
    const v=.25+.0625*tone,u=(a+b)*.103;
    const col=['#e9d7bb','#efe2c9','#ddc59f','#f2dfbf'][tone];
    for(let i=0;i<2;i++){
      const k=i+1;
      panel(pt(a,i),pt(b,i),pt(b,k),pt(a,k),u,v,u+(b-a)/23,v+.048,col,1,i ? .88 : 1);
      // Short end faces, closed below ground. No cap spans a missing slab.
      for(const t of [a,b])
        panel(pt(t,i,-.08),pt(t,k,-.08),pt(t,k),pt(t,i),u,v,u+.04,v+.015,col,.64,.89);
    }
    for(const i of [0,2])
      panel(pt(a,i,edges[i]===0?0:-.08),pt(b,i,edges[i]===0?0:-.08),pt(b,i),pt(a,i),u,v,u+.09,v+.013,col,.65,.93);
    if(!store)return;
    const north=offset.z+z-r,datum=offset.y+base;
    store.add(solid(offset.x+x+(a+b)/2,north-(near+far)/2,(b-a)/2,(far-near)/2,
      0,-Infinity,datum+level,'smooth',{material:'stone',noGrip:true,
        sampleTop:(_,worldZ=north-near)=>datum+level+(end-level)*Math.max(0,Math.min(1,
          (north-worldZ-far+.09)/.09))}));
  }
  // West of this group the modern stair projection takes precedence.
  const [west,east]=centralFoot;
  run(west,-.52,0,.48,.052,.046,3);
  run(-.51,east+.18,0,.48,.052,.046,1);
  run(west-.18,-.96,.49,1.62,.046,.018,0);
  run(-.95,east+.06,.49,1.83,.046,.022,2);
  const [lo,hi]=[12.548,16.458];
  run(lo-.46,14.17,0,.56,.054,.048,1);
  run(14.18,hi+.23,0,.56,.054,.048,3);
  run(lo-.09,13.47,.57,1.76,.048,.026,2);
  run(13.48,15.09,.57,1.98,.048,.023,0);
  run(15.10,hi-.12,.57,1.54,.048,.024,1);
  // The next cluster is isolated. Leave exposed plateau on both sides.
  run(34.44,35.99,0,.83,.062,.031,0);
  run(34.91,36.28,.84,1.53,.031,.018,2);
}

export function giza({id,x,z,work:w},ground,{parent,quad,box},store,offset){
  const base=ground(x,z),r=w.width/2,H=w.height;
  const king=id==='giza-khufu',small=id==='giza-menkaure',tip=king?5:1.4;
  let seed=Math.floor(H*13);
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const n=king?203:small?88:196,lower=king?[1.48,1.29,1.18,1.12,1.01,1.02,1.05,.93,.9,.89]:[];
  const rest=Array.from({length:n-lower.length},(_,i)=>.48+rand()*.24+.4*Math.exp(-(i%17)/3));
  const k=(H-lower.reduce((a,b)=>a+b,0))/rest.reduce((a,b)=>a+b,0);
  const heights=lower.concat(rest.map(d=>k*d)),width=y=>r-(r-tip)*y/H;
  const pos=[],uv=[],rgb=[],c=new T.Color();
  const p=(side,u,y,d)=>[[u,y,-d],[d,y,u],[-u,y,d],[-d,y,-u]][side];
  function panel(a,b,e,f,u,v,s,t,albedo,low=1,high=1){
    c.set(albedo);
    for(const [q,U,V,l] of [[a,u,v,low],[b,s,v,low],[e,s,t,high],[a,u,v,low],[e,s,t,high],[f,u,t,high]]){
      pos.push(...q);uv.push(U,V);rgb.push(c.r*l,c.g*l,c.b*l);
    }
  }
  // The lower north passage, double chevron recess and Menkaure's broken
  // north face interrupt the courses instead of sitting on top as decals.
  function gap(y){
    if(king&&y>6&&y<9.6){
      // Preserve the seeded variation on every course above the breach.
      rand();
      return [khufuEntry.east,khufuEntry.half,0];
    }
    if(king&&y>14&&y<23.9)return [7.3,Math.min(5,(24.8-y)*.93)+rand()*.43,3.9];
    if(small&&y>17&&y<46)return [rand()*.8,1+Math.sin((y-17)*.108)*3.6+rand()*1.3,2+rand()*3.1];
  }
  const desert='#f4cc92';
  for(let j=0;j<4;j++)panel(p(j,r,-15,r),p(j,-r,-15,r),p(j,-r,0,r),p(j,r,0,r),0,0,2*r/22,1,desert);
  let y=0;
  for(const [i,h] of heights.entries()){
    const Y=y+h,D=width(y),E=width(Y);
    const casing=!small&&!king&&y>H*.794,granite=small&&i<16;
    const shade=casing?'#fff3d3':granite?'#c18870':small?'#efc59a':king?'#fad39a':'#efc18e';
    const under=casing?E:D-(D-E)*(.12+rand()*.3),opening=gap(y+h/2);
    for(let j=0;j<4;j++){
      const shift=rand()*2,tex=(i+j*5)%16/16;
      const u=a=>a/23+shift;
      function span(a,b,A,B,d=D,m=under,color=shade,light=1){
        // North points down the negative Z axis. The west-to-east course
        // runs right-to-left as seen from the northern approach.
        const v=(.9+rand()*.14)*light;
        // Relieve only the projecting north ledges alongside each
        // stair segment. Follow sampleTop behind the existing treads
        // without changing the walking ramp, course heights or RNG.
        if(king&&j===0&&Y<=khufuEntry.sill+1e-5&&a===-D){
          const {east,half,run,sill}=khufuEntry;
          const left=east-half-run*(1-y/sill),right=Math.min(b,east-half-run*(1-Y/sill));
          const l=i===0?centralFoot[0]:b;
          function rough(w,e,W,F){
            const rim=q=>Math.abs(q)===under?Math.sign(q)*E:q;
            panel(p(0,e,y,D),p(0,w,y,D),p(0,W,Y,under),p(0,F,Y,under),
              u(e),tex,u(w),tex+1/16,color,v*.84,v*1.06);
            panel(p(0,F,Y,under),p(0,W,Y,under),p(0,rim(W),Y,E),p(0,rim(F),Y,E),
              u(F),tex+.045,u(W),tex+.012,color,1.08,.76);
          }
          rough(a,left,A,left);
          panel(p(0,right,y,D),p(0,left,y,D),p(0,left,Y,E),p(0,right,Y,E),
            u(right),tex,u(left),tex+1/16,color,v*.84,v*1.06);
          for(const q of [left,right]){
            panel(p(0,q,y,D),p(0,q,Y,under),p(0,q,Y,E),p(0,q,y,D),
              0,tex,.045,tex+.06,color,.84,1);
          }
          if(right<l-1e-5)rough(right,l,right,l);
          if(i!==0)return;
          const h=centralFoot[1];
          rough(h,b,h,B);
          for(const q of [l,h]){
            const mid=(under+E)/2;
            panel(p(0,q,0,D),p(0,q,Y,under),p(0,q,Y,mid),p(0,q,Y,E),
              0,tex,.045,tex+.06,'#cba880',.8,.94);
          }
          // Continuous stone plane with one narrow tonal joint, no decals.
          const breaks=[l,-.735,-.727,h];
          for(let n=1;n<breaks.length;n++){
            const left=breaks[n-1],right=breaks[n];
            const tint=n%2===0?'#a48863':n===3?'#f6ead3':'#ebd8b7';
            panel(p(0,right,0,D),p(0,left,0,D),p(0,left,Y,E),p(0,right,Y,E),
              u(right),tex+.004,u(left),tex+.057,tint,.91,1.08);
          }
          return;
        }
        panel(p(j,b,y,d),p(j,a,y,d),p(j,A,Y,m),p(j,B,Y,m),
          u(b),tex,u(a),tex+1/16,color,v*(casing?.99:.84),v*1.06);
        if(!casing){
          const atEdge=q=>Math.abs(q)===under?Math.sign(q)*E:q;
          panel(p(j,B,Y,m),p(j,A,Y,m),p(j,atEdge(A),Y,E),p(j,atEdge(B),Y,E),
            u(B),tex+.045,u(A),tex+.012,color,1.08*light,.76*light);
        }
      }
      if(j!==0||!opening)span(-D,D,-under,under);
      else{
        const [x0,w0,depth]=opening,a=x0-w0,b=x0+w0;
        span(-D,a,-under,a);span(b,D,b,under);
        if(king&&depth===0){
          // The sixth course supports the threshold. Above it leave a
          // true opening through the north face, with no backing panels.
          if(y<khufuEntry.sill-1e-5)span(a,b,a,b);
          else{
            rand(); // same draw as the old backing
            const inner=width(khufuEntry.lintel);
            for(const q of [a,b]){
              panel(p(0,q,y,D),p(0,q,y,inner),p(0,q,Y,inner),p(0,q,Y,under),
                0,tex,(D-inner)/22,tex+.06,'#d6a571',.84,.68);
            }
          }
          continue;
        }
        span(a,b,a,b,D-depth,under-depth,'#664331',.52);
        for(const q of [a,b]){
          panel(p(0,q,y,D),p(0,q,y,D-depth),p(0,q,Y,under-depth),p(0,q,Y,under),
            0,tex,depth/22,tex+.06,'#b77d51',.85,.6);
        }
        panel(p(0,a,y,D),p(0,b,y,D),p(0,b,y,D-depth),p(0,a,y,D-depth),
          0,tex,.4,tex+.12,'#926247',.78,.38);
      }
    }
    y=Y;
  }
  panel([-tip,H,-tip],[-tip,H,tip],[tip,H,tip],[tip,H,-tip],0,0,tip/10,tip/6,desert);
  const sampleTop=(a,b)=>offset.y+base+H*Math.min(1,
    (r-Math.max(Math.abs(a-offset.x-x),Math.abs(b-offset.z-z)))/(r-tip));
  if(king){
    northeastPaving(x,z,base,r,panel,store,offset);
    northFoot(x,z,base,r,panel,store,offset);
    northCourt(x,z,base,r,panel,store,offset);
    khufuPassage({x,z,ground,base,r,H,width,panel,box,parent,store,offset,sampleTop});
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const map=stoneAtlas(rand),mat=new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide});
  const masonry=new T.Mesh(geo,mat);
  masonry.name=w.name;masonry.position.set(x,base,z);masonry.receiveShadow=true;
  parent.add(masonry);
  geo.addEventListener('dispose',()=>{mat.dispose();map.dispose()});
  if(king){
    // Chevron lintels, about 7 m off axis, over the original north entry.
    // https://khufupyramid.dk/inside-dimensions/the-entrance
    const point=(a,y,inset)=>[x+7.3+a,base+y,z-width(y)+inset];
    for(const s of [-1,1])for(const bottom of [16.1,18.12]){
      const a=point(s*4.96,bottom,-.12),b=point(0,bottom+3.46,-.12);
      const e=point(0,bottom+5.12,-.12),f=point(s*4.96,bottom+1.66,-.12);
      quad(a,b,e,f,'#ecc996');
      quad(a,b,point(0,bottom+3.46,3.7),point(s*4.96,bottom,3.7),'#886043');
      quad(f,e,point(0,bottom+5.12,2.3),point(s*4.96,bottom+1.66,2.3),'#d7b786');
    }
  }
  if(store&&!king)store.add(solid(offset.x+x,offset.z+z,r,r,0,-Infinity,offset.y+base+H,'wall',{sampleTop}));
}
