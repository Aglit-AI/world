// Ground underfoot and the relief atlas share the original altimeter samples.
// See assets/orbits/README.md for the source products and their registration.
import * as T from 'three';
import {G} from '../../../core.js';
const S=32;

const C=76000, cell=S/4, W=1440, H=720, span=W*cell;
const wrap=(v,n)=>v-n*Math.floor(v/n);
const clamp=T.MathUtils.clamp;
const bodies=[null,
  {name:'Moon',file:'moon',scale:.0068,sites:[
    ['Copernicus Crater · south rim',7.93,-20.08],['Sea of Tranquility',.68,23.47],['Tycho Crater',-43.31,-11.36],['Shackleton Crater',-89.9,0]]},
  {name:'Mars',file:'mars',scale:.0052,sites:[
    ['Olympus Mons',18.65,-133.8],['Valles Marineris',-14,-59],['Jezero Crater',18.38,77.58],['Hellas Planitia',-42.4,70.5]]}
];

function planetSky(mars){
  const material=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:true,fog:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w*.99996;
      }`,
    uniforms:{red:{value:mars?1:0}},
    fragmentShader:`
      varying vec3 ray;
      uniform float red;
      float rnd(vec2 p){vec3 r=fract(p.xyx*.1031);r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
      float noise(vec2 p){
        vec2 b=floor(p),t=fract(p);t=t*t*(3.-2.*t);
        return mix(mix(rnd(b),rnd(b+vec2(1,0)),t.x),mix(rnd(b+vec2(0,1)),rnd(b+1.),t.x),t.y);
      }
      void main(){
        vec3 r=normalize(ray);
        float haze=exp(-max(0.,r.y)*4.);
        vec3 c=mix(vec3(.002,.003,.014)+vec3(.045,.045,.086)*haze,
          mix(vec3(.106,.048,.102),vec3(.95,.425,.21),haze),red);
        vec2 uv=vec2(atan(r.z,r.x),asin(r.y))*240.;
        float seed=rnd(floor(uv));
        c+=(.3+.7*(1.-red))*smoothstep(.984,1.,seed)*(1.-smoothstep(0.,.27,length(fract(uv)-.5)));
        float sun=clamp(dot(r,normalize(vec3(-.45,.48,.78))),0.,1.);
        c+=vec3(1.,.87,.73)*(pow(sun,180.)*.34+smoothstep(.99965,.99984,sun)*3.);
        vec3 axis=normalize(vec3(.36,.24,-1.));
        vec3 right=normalize(cross(axis,vec3(0.,1.,0.)));
        vec2 v=vec2(dot(r,right),dot(r,cross(right,axis)))/mix(.123,.038,red);
        float d=length(v);
        if(dot(axis,r)>0.){
          c+=vec3(.075,.22,.55)*exp(-abs(d-1.)*15.)*(1.-red);
          if(d<1.){
            vec3 n=vec3(v,sqrt(1.-d*d));
            vec2 p=v*3.+.4*n.z;
            float rock=noise(p*1.9)+.4*noise(p*5.);
            float cloud=noise(p*2.+vec2(noise(p),0.))+.31*noise(p*12.);
            vec3 sea=mix(vec3(.027,.18,.46),vec3(.12,.34,.205),smoothstep(.69,.74,rock));
            vec3 albedo=mix(sea,vec3(.84,.94,1.),smoothstep(.64,.86,cloud));
            float k=max(.027,dot(n,normalize(vec3(-.73,.52,.39))));
            c=mix(albedo,vec3(.41,.27,.19)*rock,red)*(.1+1.3*k)+vec3(.18,.36,.69)*pow(d,6.)*(1.-red);
          }
        }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const dome=new T.Mesh(new T.SphereGeometry(10,32,20),material);
  dome.frustumCulled=false;dome.renderOrder=910;
  return dome;
}

function groundMaterial(mars){
  return new T.ShaderMaterial({
    uniforms:{rust:{value:mars?1:0}},
    vertexShader:`
      varying vec3 point,slope;
      void main(){
        point=position;slope=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 point,slope;
      uniform float rust;
      float grain(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1073,.1379,.1117));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
      }
      float regolith(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),
                   mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
      }
      void main(){
        vec3 n=normalize(slope);
        float dist=distance(cameraPosition,point+vec3(76000.,0.,76000.));
        vec2 uv=point.xz+point.y*vec2(.33,-.21);
        float fine=(1.-smoothstep(.009,.045,length(fwidth(uv))))*(grain(floor(uv*44.))-.5);
        float field=regolith(uv*.124);
        float band=.63*field+.37*regolith(uv*.84+field);
        float dust=smoothstep(.73,1.,n.y);
        float hill=clamp(.47+(point.y-95.)*.012,0.,1.);
        vec3 low=mix(vec3(.16,.175,.22),vec3(.34,.084,.034),rust);
        vec3 high=mix(vec3(.56,.55,.55),vec3(.86,.358,.122),rust);
        vec3 col=mix(low,high,.45*hill+.22*dust+.31*band);
        float light=dot(n,normalize(vec3(-.76,.42,.45)));
        col*=.28+.82*max(0.,light)+fine*.27;
        col+=vec3(.022,.028,.065)*(1.-dust);
        vec3 edge=mix(vec3(.036,.042,.09),vec3(.87,.39,.20),rust);
        gl_FragColor=vec4(mix(col,edge,smoothstep(120.,760.,dist)*(.61+rust*.37)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}

// A moving window of reusable tiles, with smooth normals across their seams.
// Keep collisions on exactly the same diagonal as the triangles on screen.
export async function orbit(planet){
  const body=bodies[planet],mars=planet===2;
  const response=await fetch(new URL('../../../../assets/orbits/'+body.file+'.bin',import.meta.url),{signal:AbortSignal.timeout(18000)});
  if(!response.ok)throw Error('Could not fetch relief');
  const grid=new Int16Array(await response.arrayBuffer());
  if(grid.length!==W*H)throw Error('Incomplete relief');
  const group=new T.Group(),material=groundMaterial(mars);
  const dome=planetSky(mars);
  group.position.set(C,0,C);group.add(dome);
  const tiles=new Map(),side=32,step=side*cell,size=(side+1)**2;
  const indices=[];
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
    const a=j*(side+1)+i,b=a+side+1;
    indices.push(a,b,a+1,a+1,b,b+1);
  }
  const triangle=new T.Uint16BufferAttribute(indices,1);
  const sample=(i,j)=>grid[clamp(j,0,H-1)*W+wrap(i,W)];
  const h=(i,j)=>96+sample(i+W/2,j+H/2)*body.scale;
  function height(x,z){
    const a=(x-C)/cell-.5,b=(z-C)/cell-.5;
    const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;
    return u+v<=1?h(i,j)*(1-u-v)+h(i+1,j)*u+h(i,j+1)*v:
      h(i+1,j+1)*(u+v-1)+h(i,j+1)*(1-u)+h(i+1,j)*(1-v);
  }
  const tilesize=side+1;
  function tile(x,z,mesh){
    if(!mesh){
      const g=new T.BufferGeometry();
      g.setIndex(triangle);
      for(const name of ['position','normal'])g.setAttribute(name,new T.BufferAttribute(new Float32Array(size*3),3));
      mesh=new T.Mesh(g,material);mesh.receiveShadow=true;group.add(mesh);
    }
    const g=mesh.geometry,{position,normal}=g.attributes;
    for(let j=0,k=0;j<tilesize;j++)for(let i=0;i<tilesize;i++,k++){
      const a=x*side+i,b=z*side+j;
      position.setXYZ(k,(a+.5)*cell,h(a,b),(b+.5)*cell);
      const dx=h(a-1,b)-h(a+1,b),dz=h(a,b-1)-h(a,b+1);
      const l=1/Math.sqrt(dx*dx+4*cell*cell+dz*dz);
      normal.setXYZ(k,l*dx,l*2*cell,l*dz);
    }
    position.needsUpdate=normal.needsUpdate=true;
    g.computeBoundingSphere();
    mesh.userData={x,z};
    return mesh;
  }
  // Surface rubble uses one instanced draw and only follows the inner ring.
  const perPatch=36;
  const rock=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({color:mars?'#a8583a':'#8c8e9a'}),25*perPatch);
  const pebble=new T.Object3D();
  group.add(rock);
  function scatter(x,z){
    let k=0;
    for(let j=z-2;j<=z+2;j++)for(let i=x-2;i<=x+2;i++){
      let seed=(Math.imul(i,1619)^Math.imul(j,31337)^planet)>>>0;
      const roll=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      for(let m=0;m<perPatch;m++){
        const u=(i+roll())*32,v=(j+roll())*32,r=.055+.84*roll()**5;
        pebble.position.set(u,height(u+C,v+C)-r*.25,v);
        pebble.rotation.set(.3*roll(),6.28*roll(),.35*roll());pebble.scale.set(1.2*r,.58*r,.92*r);
        pebble.updateMatrix();rock.setMatrixAt(k++,pebble.matrix);
      }
    }
    rock.count=k;rock.instanceMatrix.needsUpdate=true;rock.computeBoundingSphere();
  }
  let tx,tz,rx,rz;
  function follow(p){
    const x=p.x-C,z=p.z-C;
    if(Math.abs(x)>span/2){const change=-Math.sign(x)*span;p.x+=change;G.three.camera.position.x+=change}
    p.z=clamp(p.z,C-span/4,C+span/4);
    const a=Math.floor((p.x-C)/step),b=Math.floor((p.z-C)/step);
    if(a!==tx||b!==tz){
      tx=a;tz=b;
      const spare=[];
      for(const [key,m] of tiles)if(Math.max(Math.abs(m.userData.x-a),Math.abs(m.userData.z-b))>3){
        tiles.delete(key);spare.push(m);
      }
      for(let j=b-3;j<=b+3;j++)for(let i=a-3;i<=a+3;i++){
        const key=i+1024*j;
        if(!tiles.has(key))tiles.set(key,tile(i,j,spare.pop()));
      }
    }
    const u=Math.floor(x/32),v=Math.floor(z/32);
    if(u!==rx||v!==rz){rx=u;rz=v;scatter(u,v)}
  }
  function position(p){
    return {planet,lat:clamp((C-p.z)/S,-90,90),lon:wrap((p.x-C)/S+180,360)-180,y:p.y-height(p.x,p.z)};
  }
  function visitor(row,p){
    const east=C+row.lon*S;
    row.x=east+Math.round((p.x-east)/span)*span;
    row.z=C-row.lat*S;row.y+=height(row.x,row.z);
  }
  let image;
  function relief(){
    if(image)return image;
    image=document.createElement('canvas');image.width=W;image.height=H;
    const ctx=image.getContext('2d'),pixels=ctx.createImageData(W,H),data=pixels.data;
    for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k+=4){
      const v=sample(i,j),light=clamp(135+v*.006+(sample(i+1,j)-v)*.066+(sample(i,j+1)-v)*.04,43,233);
      data[k]=light*(mars?1.26:.91);data[k+1]=light*(mars?.68:.96);
      data[k+2]=light*(mars?.41:1.09);data[k+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    return image;
  }
  function mini(ctx,w,ppm,yaw){
    const p=position(G.player.pos),scale=ppm*cell;
    ctx.save();ctx.fillStyle=mars?'#914025':'#555767';ctx.fillRect(0,0,w,w);
    ctx.translate(w/2,w/2);ctx.rotate(yaw+Math.PI);ctx.scale(scale,scale);
    const x=(180+p.lon)*4,z=(90-p.lat)*4;
    for(let i=-1;i<=1;i++)ctx.drawImage(relief(),i*W-x,-z);
    ctx.restore();
  }
  function land(lat,lon,yaw=Math.PI){
    const x=C+lon*S,z=C-lat*S;
    follow({x,z});
    G.sys.player.teleport(x,z,yaw);G.cam.pitch=.045;
  }
  function dispose(){
    group.removeFromParent();
    for(const m of tiles.values())m.geometry.dispose();
    tiles.clear();material.dispose();rock.dispose();rock.geometry.dispose();rock.material.dispose();
    dome.material.dispose();dome.geometry.dispose();image=null;
  }
  return {planet,body,group,position,visitor,follow,land,height,mini,relief,dispose};
}

// Select a landmark or any point on the actual global elevation map.
export function reliefMap(host,close,world,journey){
  host.innerHTML=`<section class="map atlas">
    <div class="map-view relief-view"><div class="relief-sheet"></div>
      <div class="atlas-trip" hidden><div class="atlas-destination"></div>
        <button type="button" class="btn gold atlas-travel">Travel</button>
        <button class="atlas-cancel" aria-label="Cancel travel">×</button></div></div>
    <div class="map-side"><strong class="atlas-status"></strong><div class="atlas-list scroll"></div>
      <small>NASA / GSFC · Select any point to land</small></div></section>`;
  const panel=host.querySelector('.atlas-list'),sheet=host.querySelector('.relief-sheet'),trip=host.querySelector('.atlas-trip');
  host.querySelector('.atlas-status').textContent=world.body.name+' · '+(world.planet===1?'LOLA':'MOLA')+' relief';
  const canvas=world.relief();
  sheet.append(canvas);
  const point=world.position(G.player.pos);
  function marker(cls,lat,lon){
    const pin=document.createElement('span');pin.className=cls;
    pin.style.left=(50+lon/3.6)+'%';pin.style.top=(50-lat/1.8)+'%';
    sheet.append(pin);return pin;
  }
  marker('here',point.lat,point.lon);
  let pin;
  function choose(label,lat,lon){
    pin?.remove();pin=marker('there',lat,lon);
    trip.hidden=false;trip.querySelector('.atlas-destination').textContent=label;
    trip.querySelector('.atlas-travel').onclick=()=>{close();journey(world.planet,{lat,lon,name:label})};
  }
  trip.querySelector('.atlas-cancel').onclick=()=>{trip.hidden=true;pin?.remove()};
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect();
    choose(world.body.name,90-180*(e.clientY-rect.top)/rect.height,360*(e.clientX-rect.left)/rect.width-180);
  };
  function button(text,click){
    const el=document.createElement('button');el.className='atlas-option';el.textContent=text;el.onclick=click;panel.append(el);
  }
  button('Return to Earth',()=>{close();journey(0)});
  const other=world.planet===1?2:1;
  button('Fly to '+bodies[other].name,()=>{close();journey(other)});
  for(const site of world.body.sites){
    marker('landmark',site[1],site[2]);
    button(site[0],()=>choose(...site));
  }
  return ()=>{canvas.onclick=null};
}
