import * as T from 'three';
import {miniature} from './miniatures.js';
import {waterDetail} from '../worlds/earth/water/waterDetail.js';

// https://recwell.berkeley.edu/facilities/hearst-pool/
// https://pe.berkeley.edu/rentals/hearst-memorial-gymnasium-north-pool-deck
// Four lanes above grade to the north, two each in the instruction courts.
// The model.json holes are smaller than the published pool lengths. Leave
// a walkable rim within those walls. Levels, lane markings and depth estimated.
export function gymPools(city,h,ground){
  const basins=[],art=miniature();
  const water=new T.MeshPhongMaterial({color:0x37bfca,specular:0xc3eff9,shininess:68});
  const time={value:0};
  water.onBeforeCompile=shader=>{
    shader.uniforms.gymTime=time;
    shader.uniforms.gymWaves={value:waterDetail()};
    shader.fragmentShader='uniform float gymTime; uniform sampler2D gymWaves; varying vec2 lap;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 a=texture2D(gymWaves,lap*.27+vec2(gymTime,0.)).rg-.5;
      vec2 b=texture2D(gymWaves,lap.yx*.41-vec2(0.,gymTime)).rg-.5;
      diffuseColor.rgb*=.93+.28*(a.x+b.y);
      diffuseColor.rgb+=vec3(.24,.42,.38)*smoothstep(.47,.78,a.y+b.x);`);
    shader.vertexShader='varying vec2 lap;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n lap=position.xy;');
  };
  for(const [i,name,lanes] of [[2,'North',4],[1,'East',2],[3,'West',2]]){
    const ring=h.rim[i];
    if(ring?.length!==4)continue;
    const x=ring.reduce((v,p)=>v+p[0],0)/4,z=ring.reduce((v,p)=>v+p[1],0)/4;
    const dx=ring[3][0]-ring[0][0],dz=ring[3][1]-ring[0][1];
    const yaw=Math.atan2(-dz,dx),c=Math.cos(yaw),s=Math.sin(yaw);
    const along=(u,v)=>c*(u-x)-s*(v-z),across=(u,v)=>s*(u-x)+c*(v-z);
    const U=ring.map(([u,v])=>Math.abs(along(u,v))),V=ring.map(([u,v])=>Math.abs(across(u,v)));
    const w=Math.max(...U)+.1,d=Math.max(...V)+.1;
    const a=Math.min(...U)-(i===2?1.3:.86),b=Math.min(...V)-(i===2?1.58:.79);
    const y=i===2?.54:Math.max(...ring.map(([u,v])=>ground(u,v)))+.38;
    const at=(u,t,v)=>[x+c*u+s*v,y+t,z-s*u+c*v];
    const slab=(u,t,v,l,r,k,color)=>art.box(color,...at(u,t,v),l,r,k,0,yaw);
    for(const side of [-1,1]){
      slab(side*(w+a)/2,-.18,0,w-a,.36,d*2,0xdccfb9);
      slab(0,-.18,side*(d+b)/2,2*a,.36,d-b,0xe8ddca);
      slab(side*(a+.12),.013,0,.24,.026,b*2,0xfff3d9);
      slab(0,.013,side*(b+.12),a*2+.48,.026,.24,0xfff3d9);
      // Ladder handles return to the deck on opposite corners.
      for(const gap of [-.26,.26]){
        const u=side*(a-1.1)+gap,v=side*b;
        let prev=at(u,-.19,v-side*.13);
        for(let j=0;j<=10;j++){
          const angle=j*Math.PI/10;
          const p=at(u,.39+.29*Math.sin(angle),v+side*(.16-.29*Math.cos(angle)));
          art.rod(0xa3b6b8,prev,p,.035);prev=p;
        }
        art.rod(0xa3b6b8,prev,at(u,0,v+side*.45),.035);
      }
    }
    for(let j=1;j<lanes;j++){
      const v=b*(2*j/lanes-1);
      const n=Math.ceil(a*2/.38),step=a*2/n;
      for(let k=0;k<n;k++){
        const u=-a+(k+.5)*step;
        art.rod(Math.abs(u)>a-1.75?0xc45235:k%2?0xf8e9cb:0x245b92,
          at(u-step*.48,-.11,v),at(u+step*.48,-.11,v),.059);
      }
    }
    const sheet=new T.Mesh(new T.PlaneGeometry(2*a,2*b),water);
    sheet.rotation.set(-Math.PI/2,yaw,0,'YXZ');
    sheet.position.set(x,y-.13,z);
    sheet.name='Hearst '+name+' Pool';
    sheet.onBeforeRender=()=>{time.value=performance.now()*.00004};
    city.add(sheet);
    basins.push({name:sheet.name,y:y-.13,deck:{y},along,across,a,b,w,d});
  }
  art.mesh(city).name='Hearst Gym · pool decks';
  return (x,z)=>{
    if(x<60||x>121||z<254||z>318)return;
    for(const p of basins){
      const u=Math.abs(p.along(x,z)),v=Math.abs(p.across(x,z));
      if(u<=p.w&&v<=p.d)return u<p.a&&v<p.b?p:p.deck;
    }
  };
}
