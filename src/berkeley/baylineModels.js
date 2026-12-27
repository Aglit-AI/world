import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Joan Miró, La Maternité. Dimensions of the de Young cast, in metres.
// The bronze meets the lawn directly. No pedestal or painted hole.
const {sin,cos,PI,asin}=Math,tau=PI*2;
const mix=(p,q,t)=>p.map((a,j)=>a+t*(q[j]-a));
const V=p=>new T.Vector3(...p);
export function bayline({id,x,z,work},ground,{parent},store,offset){
  if(id!=='bayline-9828842240')return;
  const g=sculpture(x,z,ground,store,offset);
  const {grid,oval,post,tube,path}=g;
  g.frame(0,0,work.yaw);
  const bronze=0x343033,inside=0x211d20,edge=0x403b3c;
  // Tapered sweeps, following an XY silhouette with a separate depth radius.
  function sweep(rows,c,n=10,steps=rows.length*2){
    const line=new T.CatmullRomCurve3(rows.map(([x,y,z])=>V([x,y,z])));
    const xs=path(steps+1,(_,j)=>{
      const t=j/steps,u=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(u));
      const f=line.getTangent(t),norm=Math.hypot(f.x,f.y)||1;
      const [, , ,r,b]=mix(rows[i],rows[i+1],u-i);
      return [line.getPoint(t),-r*f.y/norm,r*f.x/norm,b];
    });
    grid(n,steps,(u,v)=>{
      const [p,dx,dy,b]=xs[Math.round(v*steps)],a=tau*u;
      return [p.x+dx*cos(a),p.y+dy*cos(a),p.z+b*sin(a)];
    },c);
  }

  // The profile supplies height, side radius, depth and the half-width
  // of the opening. Its top point folds out, the lower one turns inward.
  const profile=[
    [0,.877,.808,0],[.031,.929,.852,0],[.075,.959,.889,0],[.124,.954,.887,0],
    [.164,.941,.878,0],[.206,.922,.865,.013],[.273,.891,.842,.028],
    [.347,.848,.816,.063],[.418,.802,.781,.111],[.488,.759,.746,.174],
    [.565,.707,.696,.217],[.639,.653,.649,.234],[.706,.601,.606,.227],
    [.773,.545,.558,.196],[.842,.48,.502,.133],[.899,.421,.448,.071],
    [.946,.364,.391,.031],[.986,.31,.344,.009],[1.024,.245,.278,0],
    [1.045,.171,.191,0],[1.061,.126,.14,0],[1.083,.094,.1,0],
    [1.117,.087,.092,0],[1.203,.09,.094,0],[1.339,.09,.096,0],
    [1.433,.083,.079,0],[1.474,.047,.052,0]
  ];
  const shell=(j,u)=>{
    const [h,w,d,s]=profile[j],cut=asin(s/w),a=cut+u*(tau-2*cut);
    // Pull the two lips forward as the opening climbs the dome.
    const lip=j>=3&&j<=20?(.037+.067*h)*Math.min(1,(j-3)/3,(20-j)/4)*Math.exp(-16*Math.min(u,1-u)):0;
    return [w*sin(a),h,d*cos(a)+lip];
  };
  const rows=profile.length-1;
  grid(56,rows,(u,v)=>shell(Math.round(v*rows),u),bronze);
  // The contact follows the broad footprint, tapering out of the way of a
  // player's feet. Sink a short skirt into uneven terrain at the edge.
  grid(40,1,(u,v)=>{
    const [a,,b]=shell(0,u);
    return [a,v===0?0:Math.min(-.025,g.grade(a,b)-.025),b];
  },bronze);
  post(0,0,.901,.293);
  post(0,0,.698,.678,.293);
  post(0,0,.444,.995,.678);
  post(0,0,.128,1.575,.995);
  // Clockwise lip with a pointed top and bottom. Close it around a cupped
  // interior instead of putting a disc on the outside of the dome.
  const lip=[];
  for(let i=4;i<=18;i++)lip.push(shell(i,0));
  for(let i=17;i>4;i--)lip.push(shell(i,1));
  grid(lip.length,10,(u,t)=>{
    const [a,y,b]=lip[Math.round(u*lip.length)%lip.length],r=cos(t*PI/2);
    return [a*r,.604+(y-.604)*r,.248+(b-.248)*(1-sin(t*PI/2))];
  },inside);
  tube(lip,.008,edge,true,5,42);
  // The two narrow rear tips appear above the horizon of the body. The
  // projecting pair in front are shorter, blunter and farther apart.
  for(const i of [-1,1]){
    sweep([[.192*i,.84,-.202,.105,.132],[.285*i,.936,-.213,.097,.117],
      [.35*i,1.018,-.249,.059,.075],[.421*i,1.123,-.273,.027,.032],
      [.44*i,1.151,-.279,.002,.002]],bronze,12);
    sweep([[.312*i,.68,.334,.133,.16],[.382*i,.753,.376,.126,.132],
      [.437*i,.811,.431,.097,.105],[.482*i,.868,.474,.058,.071],
      [.501*i,.891,.501,.014,.018]],bronze,12);
    oval(.492*i,.879,.493,.037,.025,.037,bronze,.34*i,0,10);
  }
  oval(0,1.481,-.006,.097,.094,.105,bronze,0,0,16);
  sweep([[-.084,1.493,.04,.016,.032],[-.047,1.467,.085,.055,.069],
    [.008,1.448,.105,.057,.074],[.07,1.458,.125,.047,.06],
    [.118,1.486,.132,.031,.046],[.133,1.497,.132,.003,.009]],bronze,14,14);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x575351,shininess:27});
  reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
