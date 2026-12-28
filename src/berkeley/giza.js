// Giza plateau. Dimensions in metres. Khufu's first ten courses follow
// Petrie's ranges (https://livrepository.liverpool.ac.uk/3174669/1/443915.pdf#page=70).
// Other heights, loss of casing and individual stones are stylized.
import * as T from 'three';
import {khufuEntry} from './khufuPlan.js';
import {khufuPassage} from './khufuPassage.js';
import {box as solid} from '../climb/solids.js';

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
    northCourt(x,z,base,r,panel,store,offset);
    khufuPassage({x,z,base,r,H,width,panel,box,parent,store,offset,sampleTop});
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
