// Rungra roller park, OSM 3001120702, OFM z14 13915/6259 and 6260.
// Korea 2013 no.3 PDF p16 for wave panels, lamps, service facade, arch.
// Winter overhead plan. Dimensions, colour ageing and plants estimated.
import {theatrePlanting as planting} from './theatrePlanting.js';
export const anchor=[1233,446];
const yaw=-.226,c=Math.cos(yaw),s=Math.sin(yaw),pi=Math.PI;
const at=(x,z)=>[1233+c*x+s*z,446-s*x+c*z];
const local=(e,n)=>[c*(e-1233)-s*(n-446),s*(e-1233)+c*(n-446)];
export function covers(e,n){
  const [x,z]=local(e,n);
  return x> -44&&x< -29&&z>36&&z<84;
}
const gate=at(-32.5,-54);
const cross=[[1110.48,376.23],[1177.27,393.86],gate];
// The last 38 m between the mapped path and the west gate are inferred.
function connector(e,n){
  if(e<1106||e>1219||n<371||n>399)return false;
  const k=e<1177.27?0:1,[x,z]=cross[k],[X,Z]=cross[k+1];
  return Math.abs(n-z-(Z-z)*(e-x)/(X-x))<4.4;
}
export function hardscape(e,n){
  if(connector(e,n)||onPlaza(e,n))return true;
  if(e<1150||e>1320||n<336||n>552)return false;
  const [x,z]=local(e,n);
  return Math.abs(x)<33&&Math.abs(z)<85||covers(e,n);
}
export function build(T){
  const root=new T.Group(),blocks=[],boxes=[],pos=[],rgb=[],color=new T.Color();
  root.name='Rungra roller skating park';root.position.set(1233,0,446);root.rotation.y=yaw;
  function box(x,y,z,w,h,d,col,rz=0,rx=0){boxes.push([x,y,z,w,h,d,col,rz,rx])}
  function solid(x,z,w,d,h,lo=-1){blocks.push([...at(x,z),w,d,yaw,lo,h])}
  function quad(a,b,c,d,tint){
    color.setHex(tint);
    for(const v of [a,b,c,a,c,d]){pos.push(...v);rgb.push(color.r,color.g,color.b)}
  }
  const chalk=0xf3eee0,blue=0x49697e,ash=0x889199,green=0x359a56;
  box(0,-.17,0,65,.48,166,0xd8b359);
  // Two semicircles and tangent straights. Separate band surfaces to
  // keep the lane markings out of the asphalt as the camera pulls back.
  const arc=(r,a,h,side)=>[r*Math.sin(a),h,10+side*(24+r*Math.cos(a))];
  function oval(lo,hi,y,col){
    for(const sign of [-1,1]){
      for(let i=-36;i<36;i++){
        const p=(r,k)=>arc(r,k*pi/72,y,sign);
        quad(p(lo,i),p(hi,i),p(hi,i+1),p(lo,i+1),col);
      }
      box(sign*(lo+hi)/2,y-.02,10,hi-lo,.04,48,col);
    }
  }
  oval(0,15,.10,0x70a468);oval(15,24.5,.10,0x68889e);
  for(const r of [15,23.95])oval(r,r+.16,.114,chalk);
  box(0,.11,10,27,.038,46,ash);
  for(const z of [-13,10,33])box(0,.14,z,26.8,.018,.16,chalk);
  for(const x of [-13.35,13.35])box(x,.14,10,.16,.018,46,chalk);
  for(const side of [-1,1]){
    // Paired four-lamp standards on the verge and centre strip.
    for(const z of [-42,-4,24,56]){
      const x=side*(z===-4||z===24?14:16);
      box(x,.29,z,1.1,.46,1.05,chalk);box(x,6,z,.2,12,.2,ash);
      solid(x,z,1,1,12);
      for(const y of [11.45,12.15]){
        box(x,y,z,2.55,.09,.1,ash);
        for(const d of [-.94,-.32,.32,.94]){
          box(x+d,y,z,.52,.47,.35,blue);
          box(x+d,y,z+.19,.44,.36,.05,chalk);
          box(x+d,y,z-.19,.44,.36,.05,chalk);
        }
      }
    }
    for(const z of [-21,5,31]){
      if(side<0&&z>5)continue;
      const x=side*30;
      for(let j=0;j<3;j++){
        box(x+side*j*.68,.32+j*.28,z,.68,.53+j*.56,15,0xb0aaa0);
        box(x+side*j*.68,.62+j*.56,z,.62,.08,15,blue);
      }
      solid(x+side*.68,z,2,15,1.78);
    }
  }
  // Rental building and continuous window bands. The service side is closed.
  box(-37.5,2,60.4,10,4.25,43.4,0xe5d9ba);solid(-37.5,60.4,10,43.4,4.25);
  box(-37.5,4.22,60.4,10.8,.36,44.2,0xa5a7a6);
  for(const x of [-42.8,-32.2])box(x,4.52,60.4,.16,.36,44.2,chalk);
  for(let i=0;i<18;i++){
    const z=40.85+2.3*i,door=i===8||i===9;
    box(-32.45,door?1.53:2.15,z,.16,door?2.91:1.79,2.12,blue);
    box(-32.33,2.54,z,.13,.07,2.13,chalk);
    box(-32.33,1.97,z,.13,2.18,.062,chalk);
    if(i%3===0)box(-32.29,2,z-1.09,.52,4,.24,chalk);
  }
  box(-31.4,3.58,60.4,2.6,.24,43.6,chalk);
  // Southern arch opens onto the ice rink walk.
  for(let i=0;i<36;i++){
    const a=(i+.5)*pi/36;
    for(const z of [81,82.6])box(6.8*Math.cos(a),.13+6.8*Math.sin(a),z,.5,.65,.48,chalk,a);
    if(i%2===0)box(6.8*Math.cos(a),.13+6.8*Math.sin(a),81.8,.39,.16,1.62,blue,a);
  }
  for(const x of [-6.8,6.8])solid(x,81.8,.7,2,2);
  box(0,.08,-64,51,.06,24,0x747f88);
  // Curved quarter pipes, low bank, and a shorter funbox. Thin contact
  // slices follow the deck, including the flat lip behind the transition.
  function ramp(x,z,side,len,w,h){
    const n=Math.ceil(len/.23),step=len/n;
    const height=t=>.13+h*(1-Math.cos(t*pi/2));
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n,u=x+side*j*step,v=u+side*step;
      const y=height(a),Y=height(b);
      quad([u,y,z-w/2],[u,y,z+w/2],[v,Y,z+w/2],[v,Y,z-w/2],0x9ba2a5);
      solid((u+v)/2,z,step,w,(y+Y)/2);
      for(const d of [-w/2,w/2]){
        const edge=(p,t,k)=>[p,.09+(height(t)-.09)*([0,.29,.43,.54,1][k]+(k>0&&k<4?.09*Math.sin(t*9):0)),z+d];
        for(const [k,col] of [green,0xffd344,chalk,green].entries())
          quad(edge(u,a,k),edge(v,b,k),edge(v,b,k+1),edge(u,a,k+1),col);
      }
    }
    box(x+side*len,h+.14,z,.14,.11,w+.06,chalk);
  }
  for(const sign of [-1,1]){
    const x=sign*23;
    box(x,1.54,-64,3,3.17,17,green);solid(x,-64,3,17,3.125);
    ramp(sign*15,-64,sign,6.5,17,3);
    for(let j=-8;j<=8;j+=4)box(x+sign*1.3,3.68,-64+j,.09,1.2,.09,chalk);
    for(const y of [3.64,4.23])box(x+sign*1.3,y,-64,.1,.09,16.1,chalk);
    ramp(-sign*6,-61,sign,4,7,1.1);
  }
  box(0,.6,-61,4,1.25,7,0x9ba2a5);solid(0,-61,4,7,1.23);
  for(const x of [-4,0,4])box(x,.48,-71,.1,.76,.1,blue);
  box(0,.89,-71,8.2,.11,.12,blue);solid(0,-71,8.2,.14,.94);
  for(const side of [-1,1]){
    for(let j=-81;j<=81;j+=3){
      if(side<0&&j>=39||Math.abs(j+54)<4||Math.abs(j-33)<4)continue;
      box(side*32.25,1,j,.11,1.9,.11,blue);
      for(const y of [.46,1.18,1.85])box(side*32.25,y,j,.08,.08,3,blue);
      solid(side*32.25,j,.14,3,1.89);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const surface=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  surface.receiveShadow=true;root.add(surface);
  const obj=new T.Object3D(),parts=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length);
  boxes.forEach(([x,y,z,w,h,d,tint,rz,rx],i)=>{
    obj.position.set(x,y,z);obj.rotation.set(rx,0,rz);obj.scale.set(w,h,d);
    obj.updateMatrix();parts.setMatrixAt(i,obj.matrix);parts.setColorAt(i,color.setHex(tint));
  });
  parts.castShadow=parts.receiveShadow=true;root.add(parts);
  terraces(T,root,blocks);
  return {root,blocks,rings:[]};
}
// Sampled upper footway from OFM 540395240 and 50647950, south every 25 m.
const walk=[1316,1305,1294,1283,1272,1262,1251,1241,1231,1221,1212,1206,1197,1188,1180,1172,1165,1156,1148,1141,1134,1128,1121,1115,1108,1101,1095,1089,1082,1076,1069,1063,1053,1047,1041];
export const probes=[anchor,...cross,...walk.map((e,i)=>[e,25*i-100])];
export function garden(T,ground){
  const root=new T.Group();
  // Walkable paving follows the same terrain samples as the upper path.
  const p=[],cols=[],tint=new T.Color();
  for(let k=0;k<2;k++){
    const [x,z]=cross[k],[X,Z]=cross[k+1],count=Math.ceil((X-x)/1.1);
    function edge(i,j){
      const e=x+(X-x)*i/count,n=z+(Z-z)*i/count+j*.92;
      return [e,ground(e,n)+.086,n];
    }
    for(let i=0;i<count;i++)for(let j=-3;j<3;j++){
      const a=edge(i,j),b=edge(i+1,j),c=edge(i+1,j+1),d=edge(i,j+1);
      tint.setHex(j===-3||j===2?0x938b7d:(i+j)%2?0xc6c1b6:0xc2bcaf);
      for(const v of [a,d,c,a,c,b]){p.push(...v);cols.push(tint.r,tint.g,tint.b)}
    }
  }
  const path=new T.BufferGeometry();
  path.setAttribute('position',new T.Float32BufferAttribute(p,3));
  path.setAttribute('color',new T.Float32BufferAttribute(cols,3));path.computeVertexNormals();
  const mesh=new T.Mesh(path,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.receiveShadow=true;root.add(mesh);
  planting(T,root,false,(tree,bush,rand)=>{
    // Keep the paved viewing terrace clear. Flank the slope with taller
    // broadleaf groups and intermittent smaller trees behind the footway.
    for(let i=0;i<walk.length-1;i++){
      for(const offset of [-10,9,24]){
        for(let j=0;j<2;j++){
          const t=.08+.5*j+.27*rand(),n=(i+t)*25-100;
          if(n>216&&n<359||Math.abs(n-392)<9||n>695&&offset>0)continue;
          const e=walk[i]+(walk[i+1]-walk[i])*t+offset+rand()*2-1;
          if(connector(e,n))continue;
          if(offset>0&&n>464&&n<536&&e>1160)continue;
          tree(e,ground(e,n)-.1,n,7.5+rand()*5.5,offset===24&&rand()<.16);
          if(rand()<.58)for(let j=0;j<3;j++){
            const x=e+rand()*3-1.5,z=n+rand()*5-2.5;
            bush(x,ground(x,z)-.1,z,.48+.62*rand());
          }
        }
      }
    }
    for(let j=-78;j<=78;j+=3){
      if(Math.abs(j+54)<6||Math.abs(j-33)<6)continue;
      const [e,n]=at(36,j);
      if(j%12===0)tree(e,ground(e,n)-.09,n,8+rand()*3,false);
      bush(e,ground(e,n)-.08,n,1.25+.32*rand());
    }
  });
  return root;
}
// Two transverse stair polygons 2312138932, 11108153422. The upper
// landing is darker in the overhead image. Joint spacing and rise inferred.
const angle=-.2994,C=Math.cos(angle),S=Math.sin(angle);
const plaza=(x,z)=>[1191.7+C*x+S*z,281.3-S*x+C*z];
function onPlaza(e,n){
  if(e<1108||e>1330||n<205||n>378)return false;
  return Math.abs(S*(e-1191.7)+C*(n-281.3))<58&&
    Math.abs(C*(e-1191.7)-S*(n-281.3)-28)<87;
}
function terraces(T,root,blocks){
  const rows=[],width=114;
  const slab=(x,y,z,w,h,d,t)=>rows.push([x,y,z,w,h,d,t]);
  function contact(x,y,w){
    blocks.push([...plaza(x,0),w,width,angle,y-1.55,y]);
  }
  for(const [start,end,level,tones] of [
    [-57,-37.3,-8.67,[0xc2b7a6,0xc7bdaa,0xbfb5a6]],
    [-26.7,26.7,-4.27,[0xc4bcaf,0xc9c3b6,0xc2bdb2]],
    [37.3,112,.13,[0x928988,0x948e8b,0x918985]]]){
    const count=Math.ceil((end-start)/4),w=(end-start)/count;
    slab((start+end)/2,level-.82,0,end-start,1.5,width,0x827d74);
    for(let i=0;i<count;i++)for(let j=0;j<30;j++){
      const tint=tones[(i*37+j*19+i*j)%3];
      slab(start+(i+.5)*w,level-.06,(j-14.5)*3.8,w-.018,.12,3.786,tint);
    }
    contact((start+end)/2,level,end-start+.003);
  }
  for(const [x0,y0] of [[-37.3,-8.67],[26.7,-4.27]]){
    const run=10.6/26;
    for(let i=0;i<26;i++){
      const x=x0+(i+.5)*run,y=y0+4.4*(i+1)/26;
      slab(x,y-.78,0,run,1.56,width,i%6===5?0xbcb6a9:0xada79e);
      slab(x-run*.46,y-.018,0,.05,.046,width,0xdad2c4);
      contact(x,y,run+.004);
    }
  }
  slab(47,.138,0,4,.025,width,0xc4b9a4);
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),rows.length);
  const matrix=new T.Matrix4(),color=new T.Color();
  rows.forEach(([x,y,z,w,h,d,t],i)=>{
    mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
    mesh.setColorAt(i,color.setHex(t));
  });
  const [x,z]=local(1191.7,281.3);
  mesh.position.set(x,0,z);mesh.rotation.y=angle-yaw;
  mesh.receiveShadow=true;root.add(mesh);
}
