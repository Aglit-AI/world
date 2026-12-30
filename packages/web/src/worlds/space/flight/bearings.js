import * as T from 'three';
import {sightline,LY} from '../objects/models.js';
import {nebulae,visibleDeep} from '../sky/deepSky.js';
import {t} from '../../../i18n.js';
import {loadBeacons} from '../astronomy/universe.js';
import {radiusOf} from '../sky/sky.js';
import {distanceKm} from '../../../distance.js';

// Catalog markers are bearings, never substitutes for angular-size meshes.
export function bearings(G,observer,label,signal){
  let milky;
  const ray=new T.Vector3(),cross=new T.Vector3();
  const projected=[],pool=[],ids=new Set();
  const tags=new Map(),delta=new T.Vector3(),earth=new T.Vector3(),q=new T.Quaternion();
  const panel=document.createElement('div');
  panel.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;color:#fff7dc;font:600 11px var(--font-ui,inherit);text-shadow:0 1px 3px #102639,0 0 4px #102639';
  panel.style.fontFamily='inherit';panel.style.fontSize='11px';
  document.querySelector('#ui-root').append(panel);
  signal.addEventListener('abort',()=>{visibleDeep.clear();panel.remove();},{once:true});
  let survey,loading=false,retry=0;
  const candidates=[],shadows=[],distant=[],live=new Set(),craft=[];
  // Sub-pixel spacecraft get a sightline marker. Their models retain their
  // physical dimensions and take over as soon as the span is resolvable.
  function showCraft(selected,placed,w,h){
    craft.sort((a,b)=>Number(b.body===selected)-Number(a.body===selected)||a.km-b.km);
    const now=performance.now();
    let count=0;
    for(const {body,x,y,km,px,alpha} of craft){
      const half=50+label(body).length*3;
      let offset=0;
      if(count<2&&(km<18000||body===selected)&&Math.abs(x)+half<w*.5-8){
        const gap=Math.min(h*.29,px+15);
        for(const dy of [-gap,gap]){
          if(Math.abs(y+dy)>h*.5-Math.min(h*.2,112))continue;
          if(placed.some(p=>Math.abs(x-p.x)<half+p.half&&Math.abs(y+dy-p.y)<20))continue;
          offset=dy;placed.push({x,y:y+dy,half});count++;break;
        }
      }
      if(!offset&&alpha<=0)continue;
      live.add(body);
      let tag=tags.get(body);
      if(!tag){
        tag=document.createElement('span');tags.set(body,tag);
        tag.style.cssText='position:absolute;top:50%;left:50%;color:#b7ffea';
        const dot=document.createElement('span'),name=document.createElement('span');
        dot.style.cssText='position:absolute;width:4px;height:4px;border-radius:50%;background:#edfff9;box-shadow:0 0 5px #76ffdc,0 0 2px #143046;transform:translate(-50%,-50%)';
        name.style.cssText='position:absolute;white-space:nowrap;line-height:14px;font-weight:600;transform:translate(-50%,-50%)';
        tag.append(dot,name);panel.append(tag);
      }
      const dot=tag.firstElementChild,name=tag.lastElementChild;
      const opacity=String(Math.round(alpha*20)/20);
      if(dot.style.opacity!==opacity)dot.style.opacity=opacity;
      if(name.hidden!==(offset===0))name.hidden=offset===0;
      if(offset){
        const top=Math.round(offset)+'px';
        if(name.style.top!==top)name.style.top=top;
        if(!tag.nextSample||now>=tag.nextSample){
          const text=label(body)+' · '+distanceKm(km);
          if(name.textContent!==text)name.textContent=text;
          tag.nextSample=now+160;
        }
      }
      const transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
      if(tag.lastTransform!==transform){tag.style.transform=transform;tag.lastTransform=transform;}
    }
  }
  function update(camera,date,bodies,selected,enabled,stars,visible,focus,labelsVisible){
    visibleDeep.clear();
    panel.hidden=!enabled||G.mode!=='play';
    if(panel.hidden){
      if(tags.size){panel.replaceChildren();tags.clear();}
      if(!enabled||G.mode!=='play')return;
    }
    q.copy(camera.quaternion).invert();
    earth.copy(sightline(bodies[0],date,observer)).sub(observer);
    const d=earth.length(),h2=d*d-6371*6371;
    const w=innerWidth,h=innerHeight,placed=[];
    const k=h*.5/Math.tan(camera.fov*Math.PI/360);
    live.clear();
    candidates.length=shadows.length=distant.length=craft.length=0;
    // Use the already-loaded galaxy catalogue. Only show deep reference
    // points as the local system thins out, or when explicitly targeted.
    const fade=T.MathUtils.smoothstep(d/LY,.0005,.003);
    if(selected?.galaxy||selected?.nebula)distant.push(selected);
    if(fade>0&&d<55000*LY)distant.push(...nebulae);
    if(d>=55000*LY){
      const core=bodies.find(body=>body.id==='Sagittarius A*');
      if(core){
        milky??={id:t('space.milky','Milky Way'),galaxy:true,center:core.center};
        distant.push(milky);
      }
    }
    for(const body of bodies){
      if(fade>0&&body.galaxy&&body.center&&body!==selected)distant.push(body);
      if(body.type&&(body===selected||fade>0&&(!body.host||d>=55000*LY)))distant.push(body);
      if((body.exoplanet||body.system!=null)&&body.center&&observer.distanceToSquared(body.center)<(.25*LY)**2)candidates.push(body);
      if(body.craft&&d>70000)continue;
      if(body.center||body.parent&&!body.craft&&body!==selected)continue;
      if(body.radius&&!body.galaxy)candidates.push(body);
    }
    if(d>1e5*LY){
      if(survey)distant.push(...survey);
      else if(!loading&&performance.now()>retry){
        loading=true;
        loadBeacons(signal).then(rows=>{survey=rows;})
          .catch(()=>{retry=performance.now()+30000;}).finally(()=>{loading=false;});
      }
    }
    // Check the few resolved foreground discs, never the whole star catalog.
    for(const body of visible){
      const r=radiusOf(body);
      if(body.craft||body.id==='Earth'||!r)continue;
      const dir=sightline(body,date,observer).clone().sub(observer);
      // Local moons and resolved exoplanets can be visible without a
      // label. Reuse the pilot's culled set for the centre interaction.
      if((body.parent&&body!==selected||body.rock||body.star)&&
         dir.lengthSq()<(k*r*10)**2)candidates.push(body);
      if(dir.lengthSq()<r*r*1e6)shadows.push({dir,body,limb:dir.lengthSq()-r*r});
    }
    // Test both the actual ray and a displaced label against nearer
    // bodies. A HUD margin can otherwise push a star name onto a planet.
    function blocked(body,km){
      const along=delta.dot(earth);
      if(body.id!=='Earth'&&along>0&&along*along>h2&&along-Math.sqrt(along*along-h2)<km)return true;
      for(const {body:b,dir,limb} of shadows){
        if(b.id===body.id)continue;
        const z=dir.dot(delta);
        if(z>0&&z*z>limb&&z-Math.sqrt(z*z-limb)<km)return true;
      }
      return false;
    }
    let labels=0,deepLabels=0,best=Infinity,aimed=null,rank=Infinity;
    projected.length=0;ids.clear();
    const reach=w<700||G.intent.device!=='kbm'?42:32;
    const px=(G.intent.aimX||0)*w*.5,py=-(G.intent.aimY||0)*h*.5;
    const pointer=px!==0||py!==0;
    ray.set(px,-py,-k).normalize();
    // Direct surface hits beat assistance. Prefer the free cursor, with
    // camera centre as a fallback for steering, dragging and locked input.
    function consider(body,km,radius,miss,along,gap,focused,base){
      const inside=radius>0&&miss<=radius&&along>0;
      if(!inside&&gap>reach+(focused?14:0))return false;
      const level=base+(inside?0:1);
      const score=inside?along-Math.sqrt(Math.max(0,(radius-miss)*(radius+miss))):
        gap-(focused?9:0);
      if(level<rank||level===rank&&score<best){
        rank=level;best=score;aimed=body;
      }
      return true;
    }
    const cap=w<700?5:8,deepCap=w<700?3:5;
    if(stars)candidates.push(...stars);
    candidates.push(...distant);
    for(const body of candidates){
      const deep=body.galaxy||body.nebula||!!body.type;
      if(ids.has(body.id))continue;
      ids.add(body.id);
      delta.copy(sightline(body,date,observer)).sub(observer);
      const km=delta.length();
      const radius=radiusOf(body)||0;
      if(!km||km<=radius||(!deep&&!body.star&&!body.rock&&!body.exoplanet&&km>(body.craft?60000:body===selected?1e14:8e9)))continue;
      delta.normalize();
      if(blocked(body,km))continue;
      delta.applyQuaternion(q);
      let x=delta.x*k/Math.max(.001,-delta.z),y=-delta.y*k/Math.max(.001,-delta.z);
      if(delta.z>=0)continue;
      const separation=Math.hypot(x,y),rim=k*radius/km;
      const focused=focus?.id===body.id;
      let close=false;
      if(!deep||body===selected||fade>.14){
        if(pointer)close=consider(body,km,radius,km*cross.crossVectors(delta,ray).length(),
          km*delta.dot(ray),Math.hypot(x-px,y-py)-rim,focused,0);
        close=consider(body,km,radius,km*Math.hypot(delta.x,delta.y),
          -km*delta.z,separation-rim,focused,2)||close;
      }
      if(!labelsVisible&&!close)continue;
      if(Math.abs(x)>w*.5||Math.abs(y)>h*.5)continue;
      const item=pool[projected.length]??={};
      item.body=body;item.x=x;item.y=y;item.km=km;item.rim=rim;item.deep=deep;
      // Give an already visible name a little space before replacing it.
      item.priority=separation-(tags.has(body)?40:0)-(body===selected?16:0);
      projected.push(item);
    }
    // Reserve the existing HUD and action areas without DOM layout reads.
    const small=h<530;
    const top=-h*.5+(small?62:94),bottom=h*.5-(small?72:108);
    const phone=w<600&&h>600;
    const touch=document.documentElement.classList;
    const pad=touch.contains('tc-on')?(touch.contains('tc-left')?-1:1):0;
    const readout=top+(phone?90:small?40:64);
    const chat=phone?-h*.5+(w<390?254:205):top;
    projected.sort((a,b)=>Number(b.body===aimed)-Number(a.body===aimed)||a.priority-b.priority);
    for(const item of projected){
      const {body,deep,km,rim}=item;
      let {x,y}=item;
      if(body!==aimed&&(deep&&deepLabels>=deepCap||body.star&&labels>=cap))continue;
      if(body.craft){
        // Only genuine in-frame, unoccluded positions from the ephemeris
        // above. Never clamp an orbiter to the edge or draw a bearing arrow.
        if(Math.abs(x)>w*.5-4||Math.abs(y)>h*.5-4)continue;
        const px=rim;
        const dot=visible.includes(body)?1-T.MathUtils.smoothstep(px,1,4):1;
        craft.push({body,x,y,km,px,alpha:dot*(1-T.MathUtils.smoothstep(km,18000,60000))});
        continue;
      }
      const name=label(body)+(body.type==='hole'&&!body.binaryPeriod?' · '+t('space.hole','Black hole'):'');
      const half=Math.min(w*.45,Math.max(18,name.length*3.6+6));
      const anchorX=x,anchorY=y;
      const ceiling=phone&&x+half>-14?chat:x-half<Math.min(90,262-w/2)?readout:top;
      x=T.MathUtils.clamp(x,-w*.5+half+6,w*.5-half-6);
      const limit=v=>T.MathUtils.clamp(v,ceiling,bottom);
      const clashes=v=>{
        if(placed.some(p=>Math.abs(x-p.x)<half+p.half&&Math.abs(v-p.y)<18)||
          x+half>10&&x-half<178&&v>9&&v<66)return true;
        if(body===aimed)return false;
        // Keep the sky clear behind the thumbstick and the rise/boost
        // buttons, including when the player mirrors the touch layout.
        if(pad&&(pad*x+half>w*.5-192&&v>h*.5-(small?170:265)||
          half-pad*x>w*.5-170&&v>h*.5-(small?112:155)))return true;
        delta.set(x,-v,-k).normalize().applyQuaternion(camera.quaternion);
        return blocked(body,km);
      };
      y=limit(y-Math.min(h*.28,rim+14));
      if(clashes(y)){
        const other=limit(anchorY+Math.min(h*.22,rim+16));
        if(!clashes(other))y=other;
        else if(y-20>=ceiling&&!clashes(y-20))y-=20;
        else if(y+20<=bottom&&!clashes(y+20))y+=20;
        else if(body!==aimed)continue;
      }
      placed.push({x,y,half});
      if(deep)deepLabels++;
      if(body.star)labels++;
      live.add(body);
      let tag=tags.get(body);
      if(!tag){
        tag=document.createElement('span');tags.set(body,tag);
        tag.style.cssText='position:absolute;top:50%;left:50%;white-space:nowrap;line-height:14px;text-align:center;font-weight:600';
        panel.append(tag);
      }
      const text=name;
      if(text!==tag.textContent)tag.textContent=text;
      const color=body===aimed?'#ffdf86':body.type==='hole'?'#ffbb8a':deep?(body.nebula?'#e0ccff':'#c8ddff'):'';
      if(tag.labelColor!==color){tag.style.color=color;tag.labelColor=color;}
      if(deep){
        if(!tag.firstElementChild){
          const dot=document.createElement('span');
          // The label sits 14 CSS pixels above the actual sightline.
          dot.style.cssText='position:absolute;left:50%;top:calc(50% + 14px);width:4px;height:4px;transform:translate(-50%,-50%);border-radius:50%;background:currentColor;box-shadow:0 0 5px currentColor';
          tag.append(dot);
        }
        // The dot stays on the real projection when its name shifts near an edge.
        tag.firstElementChild.style.transform='translate(-50%,-50%) translate('+Math.round(anchorX-x)+'px,'+Math.round(anchorY-y-14)+'px)';
        tag.firstElementChild.hidden=rim>5;
        const opacity=body===aimed?'1':body===selected?'.9':String(Math.round(82*fade)/100);
        if(tag.style.opacity!==opacity)tag.style.opacity=opacity;
        if(+opacity>=.1)visibleDeep.add(body);
      }
      const transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
      if(tag.lastTransform!==transform){tag.style.transform=transform;tag.lastTransform=transform;}
    }
    if(craft.length)showCraft(aimed?.craft?aimed:selected,placed,w,h);
    for(let j=projected.length;j<pool.length&&pool[j].body;j++)pool[j].body=null;
    for(const [body,tag] of tags)if(!live.has(body)){tag.remove();tags.delete(body);}
    return aimed;
  }
  return update;
}
