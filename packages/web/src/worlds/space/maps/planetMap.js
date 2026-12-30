import * as T from 'three';
import {earthColor} from '../objects/planet.js';
import {asset,orient} from '../objects/models.js';
import {t} from '../../../i18n.js';
import {roverPins,updateRovers} from '../surfaces/roverFixes.js';
import {elevationSources} from '../surfaces/elevationGrid.js';
import {shortDistance} from '../../../distance.js';
import {activeRegions,spotFeet} from '../sky/starSurface.js';

const rad=Math.PI/180;
const clamp=T.MathUtils.clamp;
// IAU Gazetteer of Planetary Nomenclature, https://planetarynames.wr.usgs.gov/
// Coordinates in degrees north/east (Mercury's Gazetteer west values negated).
// Lunar modules: https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html
// The gas and ice giants use overflight locations, not fixed storm longitudes.
export function landmarks(id){
  if(id==='Sun'){
    const alias=t('study.spots.name','Sunspots')+' '+t('study.loop.name','Solar prominence');
    return activeRegions.map(([lat,lon],i)=>({
      id:'Sun-'+(i+1),lat,lon,alias,name:t('space.activeRegion','Active region {number}',{number:i+1})
    }));
  }
  const north=t('space.northPole','North Pole'),south=t('space.southPole','South Pole');
  const equator=t('space.equator','Equator');
  const rows={
    Moon:[['Tycho',-43.30,-11.22],['Apollo 11',.67416,23.47314],['Copernicus',9.62,-20.08],
      ['Mare Imbrium',34.72,-14.91],['Mare Tranquillitatis',8.35,30.83],
      ['Apollo 12',-3.0128,-23.4219],['Apollo 14',-3.64589,-17.47194],
      ['Apollo 15',26.13239,3.63330],['Apollo 16',-8.9734,15.5011],['Apollo 17',20.1911,30.7723],
      ['Tsiolkovskiy',-20.38,128.97],['Von Kármán',-44.45,176.25],['Mare Moscoviense',27.28,148.12]],
    Mars:[['Olympus Mons',18.40,226],['Gale',-5.44,137.70],['Jezero',18.41,77.69],['Valles Marineris',-13.74,301.41],
      ['Hellas Planitia',-42.66,70],['Tharsis Montes',1.19,247.5],['Elysium Mons',24.74,146.9]],
    Venus:[['Maxwell Montes',65.20,3.3],['Maat Mons',.5,194.6],['Aphrodite Terra',-5.8,104.8],['Ishtar Terra',70.4,27.5],['Artemis Chasma',-41.2,138.5]],
    Mercury:[['Caloris Planitia',31.65,162.31],['Rembrandt',-32.89,88.2],['Hokusai',57.84,16.65]],
    Jupiter:[[t('space.northCyclones','Northern polar cyclones'),90,0],[t('space.southCyclones','Southern polar cyclones'),-90,0],[equator,0,0]],
    Saturn:[[t('space.hexagon','North polar hexagon'),90,0],[t('space.vortex','South polar vortex'),-90,0],[equator,0,0]],
    Uranus:[[t('space.polarCap','North polar cap'),90,0],[south,-90,0],[equator,0,0]],
    Neptune:[[south,-90,0],[north,90,0],[equator,0,0]]
  }[id];
  if(!rows)return [];
  if(['Moon','Mars','Venus','Mercury'].includes(id))rows.push([north,90,0],[south,-90,0]);
  const pins=rows.map(([name,lat,lon])=>({id:lat+','+lon,name,lat,lon}));
  if(id==='Mars')pins.splice(3,0,...roverPins());
  return pins;
}

// Place labels without moving their geographic anchors. Prefer the closest
// clear slot, then try both sides and above/below instead of dropping a name.
export function mapCaption(m,width,w,h,marks,boxes,gap,vertical=false){
  if(width>w-10)return false;
  const x=clamp(m.x,5,w-5),y=clamp(m.y,12,h-12);
  function tryAt(start,line){
    const left=clamp(start,5,w-width-5),right=left+width;
    if(line<12||line>h-12)return false;
    if(Math.abs(y-line)<19&&left<x+gap-1&&right>x-gap+1)return false;
    if(boxes.some(b=>line+11>b.top&&line-11<b.bottom&&left-4<b.right&&right+4>b.left))return false;
    if(marks.some(q=>q!==m&&Math.abs(q.y-line)<16&&q.x>left-10&&q.x<right+10))return false;
    Object.assign(m,{left,right,line});
    boxes.push({left,right,top:line-10,bottom:line+10});
    return true;
  }
  for(let row=0;row<=6;row++){
    const dy=row*23;
    if(vertical&&row===1&&(tryAt(x-width/2,y-dy)||tryAt(x-width/2,y+dy)))return true;
    for(const sign of row?[-1,1]:[1]){
      const line=y+dy*sign;
      if(tryAt(x+gap,line)||tryAt(x-gap-width,line)||row&&tryAt(x-width/2,line))return true;
      // A marker beside a control can have no usable vertical slot.
      // Shift the caption past the control and keep a line to the marker.
      if(row<=2)for(const shift of [32,68]){
        if(tryAt(x+gap+shift,line)||tryAt(x-gap-width-shift,line))return true;
      }
    }
  }
  return false;
}

// Sample grain in the Sun's rotating frame so it stays put while dragging.
function grain(x,y,z,scale){
  let h=Math.imul(Math.floor(x*scale),73856093)^Math.imul(Math.floor(y*scale),19349663)^Math.imul(Math.floor(z*scale),83492791);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return (h>>>24)/255;
}

// A small north-up orthographic map, reusing the orbit elevation tiles.
// Draw only the visible rectangle, with lower resolution during a drag.
// A fixed, destination-centred projection for the travel transition.
// Reuse the surface chart without starting its interactive tile renderer.
const reliefGrids=new Map();
export function warmRelief(id){
  if(!reliefGrids.has(id)){
    const job=fetch(asset(id+'-relief.bin')).then(async response=>{
      if(!response.ok)throw Error('Missing relief');
      const grid=new Int16Array(await response.arrayBuffer());
      if(grid.length!==720*360)throw Error('Incomplete relief');
      return grid;
    }).catch(()=>{reliefGrids.delete(id);return null});
    reliefGrids.set(id,job);
  }
  return reliefGrids.get(id);
}
export async function arrivalSphere(canvas,id,lat,lon,signal){
  const measured=id==='Earth'||elevationSources[id];
  if(!measured&&!landmarks(id).length)return false;
  let grid;
  if(measured){
    grid=await warmRelief(id);
    if(!grid)return false;
  }
  if(signal.aborted)return false;
  if(id==='Earth'){
    // Render once at the displayed size including the approach zoom.
    // Bound the software raster cost on high-density and touch screens.
    const cap=matchMedia('(pointer: coarse)').matches?720:960;
    canvas.width=canvas.height=clamp(Math.ceil(Math.min(innerWidth,innerHeight)*1.075*devicePixelRatio),448,cap);
  }
  const chart=planetMap({id},signal,()=>{},grid,true);
  chart.globe(canvas.getContext('2d'),canvas.width,canvas.height,lon*rad,lat*rad,1.18,false);
  return true;
}
export function planetMap(body,signal,invalidate,grid,overview=false){
  const sites=landmarks(body.id),axis=new T.Object3D(),image=document.createElement('canvas');
  if(body.id==='Mars'&&!overview)updateRovers(sites,signal,invalidate);
  const paint=image.getContext('2d'),measured=!!elevationSources[body.id];
  const bands={Venus:12,Saturn:66,Jupiter:54,Neptune:24,Uranus:16}[body.id];
  const base={Venus:[249,192,112],Jupiter:[243,189,153],Saturn:[244,211,147],
    Uranus:[153,216,220],Neptune:[79,124,212],Mercury:[179,165,148],
    Moon:[179,175,188],Mars:[224,128,88]}[body.id];
  let cache='',here;
  const solar=body.id==='Sun';
  const feet=solar&&Array.from({length:spotFeet.length/4},(_,i)=>{
    const k=4*i;
    return [Math.asin(spotFeet[k+1]),Math.atan2(-spotFeet[k+2],spotFeet[k]),1/Math.sqrt(spotFeet[k+3])];
  });
  let reliefDraw,view;
  if(measured&&!overview)import('./lunarMap.js').then(({reliefMap})=>{
    if(signal.aborted)return;
    reliefDraw=reliefMap(body,signal,invalidate);
    invalidate();
  }).catch(e=>{if(!signal.aborted)console.warn('[space] relief map',e);});
  if(measured&&!grid)fetch(asset(body.id+'-relief.bin'),{signal}).then(response=>{
    if(!response.ok)throw Error('Relief '+response.status);
    return response.arrayBuffer();
  }).then(data=>{
    if(signal.aborted||data.byteLength!==720*360*2)return;
    grid=new Int16Array(data);cache='';invalidate();
  }).catch(e=>{if(!signal.aborted)console.warn('[space] map relief',e);});
  function track(center,observer,aim,date){
    orient(axis,body.id,date);
    const inverse=axis.quaternion.clone().invert();
    const point=observer.clone().sub(center).applyQuaternion(inverse);
    const d=point.length();
    here=null;
    if(d>0&&d<10*body.radius){
      point.normalize();
      const lat=Math.asin(clamp(point.y,-1,1)),lon=Math.atan2(-point.z,point.x);
      const look=aim.clone().applyQuaternion(inverse);
      look.addScaledVector(point,-look.dot(point));
      here={lat,lon,look:look.normalize(),range:d/body.radius};
    }
    return point;
  }
  function locate(center,observer,aim,date){
    const point=track(center,observer,aim,date);
    return sites.map(site=>{
      const a=site.lat*rad,b=site.lon*rad,c=Math.cos(a);
      const p=new T.Vector3(c*Math.cos(b),Math.sin(a),-c*Math.sin(b));
      return {body:site,km:here?body.radius*Math.acos(clamp(point.dot(p),-1,1)):point.distanceTo(p.multiplyScalar(body.radius))};
    });
  }
  function center(){
    return {yaw:here?.lon??(measured?0:sites[0].lon*rad),pitch:here?.lat??(bands?0:.08)};
  }
  function globe(ctx,w,h,lon,lat,zoom,drag,small=false){
    const r=Math.min(w,h)*.42*zoom,X=w/2,Y=h/2;
    const sl=Math.sin(lat),cl=Math.cos(lat);
    const earthArrival=overview&&body.id==='Earth';
    const max=small?96:drag?185:earthArrival?w:425,ratio=Math.min(1,max/Math.max(w,h));
    const width=Math.ceil(w*ratio),height=Math.ceil(h*ratio),key=[width,height,lon,lat,zoom].join();
    const project=(a,b)=>{
      const c=Math.cos(a),s=Math.sin(a),front=c*Math.cos(b-lon);
      return {x:X+r*c*Math.sin(b-lon),y:Y-r*(cl*s-sl*front),depth:sl*s+cl*front};
    };
    if(solar&&!small)view={X,Y,r,lon,lat};
    if(cache!==key){
      cache=key;image.width=width;image.height=height;
      const pixels=paint.createImageData(width,height),rgb=pixels.data;
      const pigment=new T.Color();
      // Shade the same continuous surface as the elevation lookup. A
      // nearest-cell normal produces square highlights along mountain ranges.
      const slopeAt=(row,col)=>grid[row+(col+719)%720]+grid[Math.max(0,row-720)+col]-2*grid[row+col];
      const co=Math.cos(lon),so=Math.sin(lon);
      for(let j=0;j<height;j++){
        const y=(Y-(j+.5)*h/height)/r;
        for(let i=0;i<width;i++){
          const x=((i+.5)*w/width-X)/r,z2=1-x*x-y*y;
          if(z2<=0)continue;
          const z=Math.sqrt(z2),s=cl*y+sl*z;
          const k=(i+j*width)*4;
          if(solar){
            const front=cl*z-sl*y,px=front*co-x*so,pz=-front*so-x*co;
            const heat=.56*z+.28*grain(px,s,pz,165)+.16*grain(px,s,pz,42);
            rgb[k]=244+30*heat;rgb[k+1]=86+143*heat;rgb[k+2]=23+96*heat*heat;rgb[k+3]=255;
            continue;
          }
          let light=.67+.33*z+.13*(y-x);
          if(grid){
            const a=Math.asin(clamp(s,-1,1)),b=lon+Math.atan2(x,cl*z-sl*y);
            if(body.id==='Earth'){
              // Interpolate the half-degree cells across the date line too.
              const u=b/rad*2-.5,v=clamp(179.5-a/rad*2,0,359);
              const left=(Math.floor(u)%720+720)%720,right=(left+1)%720;
              const top=Math.floor(v)*720,bottom=Math.min(top+720,359*720);
              const dx=u-Math.floor(u),dy=v-Math.floor(v);
              const h=(grid[top+left]*(1-dx)+grid[top+right]*dx)*(1-dy)
                     +(grid[bottom+left]*(1-dx)+grid[bottom+right]*dx)*dy;
              earthColor(pigment,h,a/rad,b/rad).convertLinearToSRGB();
              const slope=(slopeAt(top,left)*(1-dx)+slopeAt(top,right)*dx)*(1-dy)
                         +(slopeAt(bottom,left)*(1-dx)+slopeAt(bottom,right)*dx)*dy;
              light*=clamp(1+slope/12500,.78,1.16);
              const rim=(1-z)**3;
              rgb[k]=255*pigment.r*light+52*rim;
              rgb[k+1]=255*pigment.g*light+115*rim;
              rgb[k+2]=255*pigment.b*light+150*rim;
              rgb[k+3]=earthArrival?255*Math.min(1,z2*r*.5):255;
              continue;
            }
            const col=(Math.floor(b*360/Math.PI)%720+720)%720;
            const row=clamp(Math.floor(180-a*360/Math.PI),0,359)*720;
            light*=clamp(.94+grid[row+col]/15900+slopeAt(row,col)/4400,.42,1.45);
          }else if(bands)light*=.97+.10*Math.sin(s*bands)+.045*Math.cos(s*3*bands);
          rgb[k]=base[0]*light;rgb[k+1]=base[1]*light;rgb[k+2]=base[2]*light;rgb[k+3]=255;
        }
      }
      paint.putImageData(pixels,0,0);
      if(solar){
        // Keep the paired spots anchored to the same feet as the 3D prominences.
        paint.save();paint.scale(width/w,height/h);
        paint.beginPath();paint.arc(X,Y,r,0,7);paint.clip();
        for(const [a,b,size] of feet){
          const {x,y,depth}=project(a,b),d=Math.max(.75,r*size)*4;
          if(depth<=0||x<-d||x>w+d||y<-d||y>h+d)continue;
          paint.save();paint.translate(x,y);paint.rotate(Math.atan2(y-Y,x-X));
          paint.scale(Math.max(.08,depth),1);
          const spot=paint.createRadialGradient(0,0,0,0,0,d);
          spot.addColorStop(0,'#55243b');spot.addColorStop(.14,'#883228');
          spot.addColorStop(.25,'#d85b23');spot.addColorStop(.4,'#fffaa2c0');
          spot.addColorStop(1,'#fff68500');
          paint.fillStyle=spot;paint.fillRect(-d,-d,2*d,2*d);paint.restore();
        }
        paint.restore();
      }
    }
    ctx.drawImage(image,0,0,w,h);
    if(overview)return project;
    ctx.save();ctx.lineWidth=1;ctx.strokeStyle='#fff5de3d';
    for(let i=0;i<17;i++){
      ctx.beginPath();let active=false;
      for(let j=0;j<=120;j+=small?6:1){
        const q=i<12?project((j*1.5-90)*rad,i*30*rad):project((i-14)*30*rad,j*3*rad);
        if(q.depth>=0){if(active)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}
        active=q.depth>=0;
      }
      ctx.stroke();
    }
    ctx.restore();
    return project;
  }

  // North-up equirectangular projection, continuous across ±180 degrees.
  // At the minimum chart zoom the entire surface fits in the available area.
  const pixelsPerRadian=(w,h,zoom)=>Math.min(w,2*h)*zoom/(.65*2*Math.PI);
  const wrap=x=>x-2*Math.PI*Math.floor((x+Math.PI)/(2*Math.PI));
  function reliefSurface(ctx,w,h,lon,lat,zoom,drag){
    const r=pixelsPerRadian(w,h,zoom),world=2*Math.PI*r;
    const limit=Math.max(0,Math.PI/2-Math.max(0,h/2-12)/r);
    lat=clamp(lat,-limit,limit);
    lon=wrap(lon);
    const X=w/2,Y=h/2,top=Y+(lat-Math.PI/2)*r;
    view={X,Y,r,lon,lat};
    reliefDraw?.(ctx,grid,w,h,X-lon*r,top,world,drag);
    return (a,b)=>({x:X+r*wrap(b-lon),y:Y+r*(lat-a),depth:1});
  }
  function heading(lon,lat){
    const v=here.look,cl=Math.cos(lat),sl=Math.sin(lat);
    const dx=-Math.sin(lon)*v.x-Math.cos(lon)*v.z;
    const dy=cl*v.y-sl*(Math.cos(lon)*v.x-Math.sin(lon)*v.z);
    return Math.atan2(measured?dx/Math.max(.001,cl):dx,dy);
  }
  // Keep the player centered in body coordinates, increasing the scale
  // continuously on descent. Reuse the full map’s terrain tiles.
  function mini(ctx,S){
    if(!here||measured&&(!grid||!reliefDraw))return;
    const {lon,lat,range}=here;
    const world=S*(2.5+10/(1+5*Math.max(0,range-1))+(measured?64/(1+120*Math.max(0,range-1)):0)),r=world/(2*Math.PI);
    const X=S/2,Y=S/2;
    ctx.save();ctx.translate(-X,-Y);
    let project;
    if(measured)reliefDraw(ctx,grid,S,S,X-lon*r,Y+(lat-Math.PI/2)*r,world,true,true);
    else{
      // Limit the offscreen relief to 96² and reuse the raster while the
      // player moves less than a pixel. The cursor still follows every turn.
      const zoom=1.25+5/Math.max(1,1+5*(range-1));
      const k=S*zoom,round=x=>Math.round(x*k)/k;
      project=globe(ctx,S,S,round(lon),round(lat),Math.round(zoom*64)/64,true,true);
    }
    ctx.fillStyle='#6be3d9';ctx.strokeStyle='#183248';ctx.lineWidth=1;
    for(const site of sites){
      const {x,y,depth}=project?project(site.lat*rad,site.lon*rad):
        {x:X+wrap(site.lon*rad-lon)*r,y:Y+(lat-site.lat*rad)*r,depth:1};
      if(depth<0||x<0||y<0||x>S||y>S)continue;
      ctx.beginPath();ctx.arc(x,y,2.2,0,7);ctx.fill();ctx.stroke();
    }
    ctx.restore();
    return heading(lon,lat);
  }
  function pick(x,y){
    if(!view)return null;
    const {X,Y,r,lon,lat}=view,a=lat+(Y-y)/r,b=(x-X)/r;
    if(solar){
      const v=(Y-y)/r,q=1-b*b-v*v;
      if(q<0)return null;
      const z=Math.sqrt(q),sl=Math.sin(lat),cl=Math.cos(lat);
      return {lat:Math.asin(clamp(sl*z+cl*v,-1,1))/rad,lon:wrap(lon+Math.atan2(b,cl*z-sl*v))/rad};
    }
    if(Math.abs(a)>Math.PI/2||Math.abs(b)>Math.PI)return null;
    return {lat:a/rad,lon:wrap(lon+b)/rad};
  }
  function draw(ctx,w,h,lon,lat,zoom,drag,font,arrow,bounds,priority){
    const project=(measured?reliefSurface:globe)(ctx,w,h,lon,lat,zoom,drag);
    ctx.save();
    const marks=sites.map(site=>({...project(site.lat*rad,site.lon*rad),body:site}))
      .filter(q=>q.depth>=-1e-8&&q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h);
    if(priority)marks.sort((a,b)=>Number(b.body===priority)-Number(a.body===priority));
    const you=here&&project(here.lat,here.lon);
    if(you&&you.depth>=0)bounds.push({left:you.x-18,right:you.x+18,top:you.y-17,bottom:you.y+17});
    ctx.font=font;ctx.textBaseline='middle';ctx.lineJoin='round';
    if(solar){
      const note=t('study.model','Simulated solar activity'),right=10+ctx.measureText(note).width;
      let line=h-16;
      for(const box of bounds)if(box.left<right+5&&box.bottom>line-10&&box.top<line+10)line=box.top-13;
      if(line>12){
        bounds.push({left:5,right:right+4,top:line-10,bottom:line+10});
        ctx.lineWidth=4;ctx.strokeStyle='#11263e';ctx.strokeText(note,10,line);
        ctx.fillStyle='#fff1bf';ctx.fillText(note,10,line);
      }
    }
    for(const mark of marks){
      const site=mark.body;
      const metres=measured&&zoom>=3?reliefDraw?.elevation(site.lat,site.lon):undefined;
      mark.label=site.name+(metres==null?'':'  '+(metres>0?'+':'')+shortDistance(metres));
    }
    const visible=marks.filter(m=>mapCaption(m,ctx.measureText(m.label).width,w,h,marks,bounds,15));
    for(const m of visible){
      const {x,y}=m;
      ctx.beginPath();ctx.arc(x,y,5.5,0,7);ctx.fillStyle='#6be3d9';ctx.fill();
      ctx.strokeStyle='#183248';ctx.lineWidth=2;ctx.stroke();
      const {left,right,line}=m;
      ctx.strokeStyle='#fff4d6b0';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(clamp(x,left-2,right+2),line);ctx.stroke();
      ctx.lineWidth=4;ctx.strokeStyle='#11263e';ctx.strokeText(m.label,left,line);
      ctx.fillStyle='#fff8e5';ctx.fillText(m.label,left,line);
    }
    if(you&&you.depth>=0){
      if(measured){lon=here.lon;lat=here.lat;}
      arrow(ctx,you.x,you.y,heading(lon,lat));
    }
    ctx.restore();
    return visible;
  }
  const map={body,sites,locate,center,draw,track,mini,globe,
    ready:()=>!!here&&(!measured||!!(grid&&reliefDraw))};
  if(solar)map.pick=pick;
  if(measured)Object.assign(map,{pixelsPerRadian,pick,release:()=>reliefDraw?.release()});
  return map;
}
