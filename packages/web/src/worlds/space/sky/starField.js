import * as T from 'three';
import {PC,LY,AU,xyz,data,dispose} from '../objects/models.js';
import {identifyRemnant} from '../astronomy/stellarCatalog.js';
import {figures} from '../objects/figures.js';
import {starPaint,radiusOf,stellarSize} from './sky.js';
import {asset} from '../../earth/districts/surveyAssets.js';

const {clamp,smoothstep}=T.MathUtils;
const white=new T.Color(0xffffff),orange=new T.Color(0xff884c);
const starColor=bv=>new T.Color(0xaacaff).lerp(white,clamp((bv+.2)/.6,0,1))
  .lerp(orange,clamp((bv-.4)/1.5,0,1));
// Use the same proper-motion epoch for route destinations and their streamed points.
const years=(Date.now()/86400000-10957.5)/365.25;
// The HYG point HYG 118441 and the named white dwarf are one object.
// Evaluate the relative visual orbit at the same epoch as the primary's
// HYG proper motion, once per catalog load. Position angles run from
// celestial north through east. Bond et al. (2017), Table 4.
// https://doi.org/10.3847/1538-4357/aa6af8
export function siriusB(){
  const primary=starRow(['Sirius',-.494323,2.476731,-.758485,-1.44,.009,953,-1207,-1221]);
  const center=primary.center,los=center.clone().normalize();
  const east=new T.Vector3().crossVectors(new T.Vector3(0,1,0),los).normalize();
  const north=new T.Vector3().crossVectors(los,east);
  const rad=Math.PI/180,e=.59142,i=136.336*rad,node=45.400*rad,w=149.161*rad;
  const m=(2000+years-1994.5715)*2*Math.PI/50.1284;
  let E=m;
  for(let j=0;j<7;j++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));
  const a=7.4957*(center.length()/PC)*AU;
  const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E);
  const u=x*Math.cos(w)-y*Math.sin(w),v=x*Math.sin(w)+y*Math.cos(w);
  center.addScaledVector(north,u*Math.cos(node)-v*Math.sin(node)*Math.cos(i))
    .addScaledVector(east,u*Math.sin(node)+v*Math.cos(node)*Math.cos(i))
    .addScaledVector(los,v*Math.sin(i));
  return {id:'Sirius B',alias:'HYG 118441',type:'whiteDwarf',star:true,center,mag:8.44,bv:-.03,
    color:starColor(-.03),radius:5800,temperature:25200-273.15,temperatureSource:'NASA · Hubble'};
}
export function starRow([id,a,b,c,mag,bv,vx=0,vy=0,vz=0],defer=false){
  if(id==='HYG 118441'||id==='Sirius B')return siriusB();
  const center=xyz(a,b,c).addScaledVector(xyz(vx,vy,vz),years*1e-8).multiplyScalar(PC);
  const star={id,center,star:true,mag,bv,color:starColor(bv??.65)};
  identifyRemnant(star);
  if(defer!==true)stellarSize(star,center.length()/PC,bv);
  return star;
}

function sky(stars,discovered,paint){
  const g=new T.BufferGeometry();
  const p=new T.BufferAttribute(new Float32Array(stars.length*3),3);
  const colors=new T.BufferAttribute(new Float32Array(stars.length*3),3);
  g.setAttribute('position',p);g.setAttribute('color',colors);
  const indices=new T.BufferAttribute(new Uint16Array(stars.length),1);
  g.setIndex(indices);
  const cloud=new T.Points(g,paint||starPaint());
  cloud.frustumCulled=false;
  cloud.visible=false;
  const photo=stars.map(star=>{
    const named=!/^(HIP|HYG) /.test(star.id);
    const distance=star.center.length();
    if(named){
      stellarSize(star,distance/PC,star.bv);
      discovered(star);
    }
    const flux=10**(-.16*(star.mag-1))*distance**.8;
    return {distance,flux,named,radius:radiusOf(star)};
  });
  const offset=new T.Vector3(),last=new T.Vector3(),candidates=[];
  let threshold=0,closest=null,registered=null;

  // Camera turns only rotate the point cloud in the vertex shader. Reproject
  // from double-precision km after enough travel for ~0.005 degrees of parallax.
  function project(observer){
    if(last.distanceToSquared(observer)<threshold)return;
    last.copy(observer);
    candidates.length=0;
    let minimum=Infinity,count=0;
    for(let i=0;i<stars.length;i++){
      const star=stars[i],{distance,flux,named}=photo[i],radius=star.radius||photo[i].radius;
      offset.subVectors(star.center,observer);
      const d=offset.length();
      if(d<minimum){minimum=d;closest=star;}
      const brightness=d?clamp(flux*d**(-.8),.001,1):0;
      // Hand off to the same angular photosphere used in free flight.
      // Limit naked-eye clutter. Magnitude follows the moving observer,
      // so a star below the threshold can resolve again on approach.
      const tint=brightness*smoothstep(brightness,.07,.19)*(radius?smoothstep(d/radius,180,320):1);
      if(tint>.001)indices.setX(count++,i);
      offset.multiplyScalar(1200/(d||1));
      p.setXYZ(i,offset.x,offset.y,offset.z);
      colors.setXYZ(i,star.color.r*tint,star.color.g*tint,star.color.b*tint);
      if(!d||(d>10*LY&&(!named||brightness<.29))||(tint<=.001&&!radius))continue;
      if((named&&brightness>.28)||d<LY||d<distance*.25){
        candidates.push({star,score:brightness+(named ? .5 : 0)+LY/d});
      }
    }
    // Register only a star we actually approach. Keep the tile out of
    // the physics loop, even if thousands of its points are in view.
    if(closest&&!closest.radius&&minimum<.03*LY)
      stellarSize(closest,closest.center.length()/PC,closest.bv);
    if(closest?.radius&&closest!==registered&&minimum<Math.max(.025*LY,closest.radius*4000)){
      registered=closest;discovered(closest);
    }
    threshold=Math.max(1,minimum*8e-5)**2;
    g.setDrawRange(0,count);
    indices.needsUpdate=p.needsUpdate=colors.needsUpdate=true;
  }
  return {stars,cloud,p,colors,project,candidates,get closest(){return closest;}};
}

function sector(v){
  const ra=(Math.atan2(-v.z,v.x)/(2*Math.PI)+1)%1;
  return Math.floor(8*ra)+8*clamp(Math.floor((v.y+1)*3),0,5);
}

export function regionalSky(scene,signal,discovered,withFigures=false,prepared){
  function take(index){
    const point=prepared?.[index];
    if(!point)return;
    prepared[index]=null;point.removeFromParent();point.geometry.dispose();
    return point.material;
  }
  let patterns;
  let loadingFigures=false,retryFigures=0;
  const loaded=new Map(),pending=new Map(),retry=new Map(),wanted=new Set();
  const near=[],visible=[],v=new T.Vector3(),rotation=new T.Quaternion();
  const inverseFrame=new T.Quaternion();
  const compact=matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const limit=compact?1:2,warm=compact?3:5;
  let next=0,base,fetching=false;
  const coverage=new Float32Array(48);
  // Share Earth's small naked-eye catalog while a newly visible sector
  // streams. Fade each sector separately. A distant observer needs parallax
  // and only sees the three-dimensional points.
  function brightStars(){
    if(base||fetching)return;
    fetching=true;
    asset('bright-stars.json').then(rows=>{
      if(signal.aborted)return;
      const g=new T.BufferGeometry(),points=[],colors=[],sectors=[];
      const direction=new T.Vector3();
      for(const [ra,dec,mag,bv] of rows){
        const a=ra*Math.PI/180,d=dec*Math.PI/180;
        direction.set(Math.cos(d)*Math.cos(a),Math.sin(d),-Math.cos(d)*Math.sin(a));
        sectors.push(sector(direction));
        points.push(...direction.multiplyScalar(1200).toArray());
        colors.push(...starColor(bv).multiplyScalar(Math.min(1,10**(-.16*(mag-1)))).toArray());
      }
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setAttribute('sector',new T.Float32BufferAttribute(sectors,1));
      const paint=take(1)||starPaint(coverage);
      paint.uniforms.coverage.value=coverage;
      base=new T.Points(g,paint);base.frustumCulled=false;
      base.visible=false;scene.add(base);
    }).catch(()=>{ /* A sector can still render from its own catalog. */ });
  }

  function request(now){
    for(const id of wanted){
      if(pending.size>=limit)break;
      if(loaded.has(id)||pending.has(id)||retry.get(id)>now)continue;
      const controller=new AbortController();
      pending.set(id,controller);
      data('tiles/'+id,controller.signal).then(rows=>{
        if(signal.aborted||controller.signal.aborted)return;
        const tile=sky(rows.map(row=>starRow(row,true)),discovered,take(0));
        tile.used=now;
        tile.arrived=performance.now();tile.used=tile.arrived;loaded.set(id,tile);
        scene.add(tile.cloud);
      }).catch(error=>{
        if(!controller.signal.aborted){
          retry.set(id,performance.now()+30000);
          console.warn('[space] tile',id,error);
        }
      }).finally(()=>{pending.delete(id);next=0;});
    }
  }

  function select(camera,observer,now,frame){
    rotation.copy(camera.quaternion);
    if(frame)rotation.premultiply(inverseFrame.copy(frame).invert());
    wanted.clear();
    const away=observer.length()>.15*LY;
    // Tiles are indexed by directions from the Sun. Include our new solar
    // bearing on interstellar trips, even while looking back toward the Sun.
    for(let ring=0;ring<=4;ring++){
      for(let y=-ring;y<=ring;y++)for(let x=-ring;x<=ring;x++){
        if(Math.max(Math.abs(x),Math.abs(y))!==ring)continue;
        v.set(x/4,y/4,.5).applyMatrix4(camera.projectionMatrixInverse).normalize().applyQuaternion(rotation);
        wanted.add(sector(v));
      }
      if(!ring&&away)wanted.add(sector(v.copy(observer).normalize()));
    }
    for(const [id,controller] of pending)if(!wanted.has(id))controller.abort();
    request(now);

    // Keep a bounded set outside the sampled frustum. A nearby star can
    // move far from its original sector, so retain those tiles by distance.
    const extra=[];
    for(const [id,tile] of loaded){
      tile.cloud.visible=wanted.has(id);
      if(tile.cloud.visible){tile.used=now;continue;}
      const d=away&&tile.closest?tile.closest.center.distanceTo(observer):Infinity;
      extra.push({id,tile,d:d<10*LY?d:Infinity});
    }
    extra.sort((a,b)=>a.d-b.d||b.tile.used-a.tile.used);
    extra.forEach(({id,tile,d},i)=>{
      if(i>=warm){dispose(tile.cloud);loaded.delete(id);}
      else tile.cloud.visible=d<Infinity;
    });
  }

  function bearings(camera,observer,aim){
    visible.length=near.length=0;
    const slope=Math.tan(camera.fov*Math.PI/360);
    let aimed=null,best=slope*slope*.04;
    const x=(aim?.aimX||0)*slope*camera.aspect,y=(aim?.aimY||0)*slope;
    let pointed=null,cursorBest=best;
    rotation.invert();
    for(const tile of loaded.values())if(tile.cloud.visible){
      if(tile.cloud.material.uniforms.amount.value<.25)continue;
      for(const item of tile.candidates){
        v.subVectors(item.star.center,observer).applyQuaternion(rotation);
        if(v.z<0&&Math.abs(v.y)<-v.z*slope&&Math.abs(v.x)<-v.z*slope*camera.aspect){
          visible.push(item);
          const miss=(v.x*v.x+v.y*v.y)/(v.z*v.z);
          if(miss<best){aimed=item.star;best=miss;}
          if(x||y){
            const gap=(v.x/v.z+x)**2+(v.y/v.z+y)**2;
            if(gap<cursorBest){pointed=item.star;cursorBest=gap;}
          }
        }
      }
    }
    visible.sort((a,b)=>b.score-a.score);
    // Keep both sightlines within the existing label budget.
    if(aimed)near.push(aimed);
    if(pointed&&pointed!==aimed)near.push(pointed);
    const cap=observer.length()<.15*LY?9:12;
    for(const item of visible){
      if(near.length===cap)break;
      const member=patterns?.byName.get(item.star.id);
      if(member)item.star.figure=member.figure;
      if(item.star!==aimed&&item.star!==pointed)near.push(item.star);
    }
  }
  function update(camera,observer,now,daylight,frame,aim){
    if(signal.aborted)return;
    if(withFigures&&!patterns&&!loadingFigures&&!daylight&&observer.length()<3*LY&&now>=retryFigures){
      loadingFigures=true;
      figures(scene,signal,starRow,()=>take(2)).then(result=>{patterns=result;})
        .catch(()=>{retryFigures=performance.now()+15000;}).finally(()=>{loadingFigures=false;});
    }
    patterns?.update(camera,observer,daylight,frame);
    if(daylight){
      if(observer.length()>1e5*LY&&loaded.size){
        for(const tile of loaded.values())dispose(tile.cloud);
        loaded.clear();wanted.clear();
      }
      if(base)base.visible=false;
      for(const controller of pending.values())controller.abort();
      for(const tile of loaded.values())tile.cloud.visible=false;
      near.length=0;next=0;
      return;
    }
    const distance=observer.length()/LY;
    if(distance<.01)brightStars();
    const scan=now>=next;
    if(scan){next=now+150;select(camera,observer,now,frame);}
    coverage.fill(0);
    if(base){
      base.visible=distance<.01;
      base.material.uniforms.amount.value=1-smoothstep(distance,.001,.01);
      base.position.copy(camera.position);
      if(frame)base.quaternion.copy(frame);
    }
    for(const [id,tile] of loaded){
      if(!tile.cloud.visible)continue;
      coverage[id]=smoothstep(now-tile.arrived,0,450);
      tile.cloud.material.uniforms.amount.value=coverage[id];
      tile.project(observer);
      if(frame)tile.cloud.quaternion.copy(frame);
      else tile.cloud.quaternion.identity();
      tile.cloud.position.copy(camera.position);
    }
    if(scan)bearings(camera,observer,aim);
  }
  signal.addEventListener('abort',()=>{
    for(const controller of pending.values())controller.abort();
    for(const tile of loaded.values())dispose(tile.cloud);
    loaded.clear();visible.length=near.length=0;
  },{once:true});
  return {update,near,get patterns(){return patterns;},each(visit){
    for(const tile of loaded.values())if(tile.cloud.visible)visit(tile.stars,tile.p,tile.colors);
  }};
}
