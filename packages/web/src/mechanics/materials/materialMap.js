import { materialSources } from './materialSources.js';
import { t,number } from '../../i18n.js';
import { locations,sampleRadius } from './materialDistribution.js';

// The atlas owns pan, zoom and travel history. Plot the full survey on a
// single canvas and keep the button list limited to the closest sites.
export function materialLayer(view,side,data,center){
  const canvas=document.createElement('canvas');
  canvas.style.cssText='position:absolute;inset:0;pointer-events:none';
  canvas.setAttribute('aria-hidden','true');
  view.insertBefore(canvas,view.querySelector('.atlas-pins'));
  const ctx=canvas.getContext('2d');
  const title=document.createElement('b'),note=document.createElement('p');
  title.textContent=data.name;
  note.setAttribute('role','status');
  note.textContent=t('guide.locationsLoading','Loading locations…');
  side.replaceChildren(title,note);
  view.closest('.atlas').classList.add('observations');
  let closed=false,points=[],selected;
  function draw(level,count,tile,ox,oy,w,h){
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.clearRect(0,0,w,h);
    const width=count*tile,cx=(ox+w/2)/width;
    // Composite the coverage once. Repeated translucent fills obscure
    // the basemap completely in a dense field.
    canvas.style.opacity=level<10?'.8':'.38';
    ctx.fillStyle='#00855e';
    ctx.beginPath();
    let n=0;
    for(let i=0;i<points.length;i+=3){
      const y=points[i+1]*width-oy,r=Math.max(2,points[i+2]*width);
      if(y < -r||y>h+r)continue;
      const u=points[i],x=(u+Math.round(cx-u))*width-ox;
      if(x < -r||x>w+r)continue;
      if(level<10){ctx.fillRect(x-1.5,y-1.5,3,3);continue}
      ctx.moveTo(x+r,y);
      ctx.arc(x,y,r,0,Math.PI*2);
      if(++n%256===0){ctx.fill();ctx.beginPath()}
    }
    if(n%256)ctx.fill();
    if(level>=10&&selected){
      const u=(selected.lon+180)/360,rad=selected.lat*Math.PI/180;
      const x=(u+Math.round(cx-u))*width-ox;
      const y=(1-Math.asinh(Math.tan(rad))/Math.PI)*width/2-oy;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(x,y,4,0,Math.PI*2);
      ctx.strokeStyle='#fff';ctx.stroke();
      ctx.lineWidth=1.5;ctx.strokeStyle='#001d18';ctx.stroke();
    }
  }
  draw.dispose=()=>{closed=true;canvas.remove()};
  locations(data.id,data.places[0]).then(result=>{
    if(closed||!view.isConnected)return;
    points=result.points;
    const reported=points.length/3;
    for(const {lat,lon} of result.summit){
      const rad=lat*Math.PI/180;
      points.push((lon+180)/360,(1-Math.asinh(Math.tan(rad))/Math.PI)/2,.008/(360*111.2*Math.cos(rad)));
    }
    const places=data.places=[...result.summit,...result.nearest];
    note.textContent=!reported?t('sample.summitOnly','In-game specimens beside mountain sculptures.'):t('sample.legend','Reported locations · {total}. Zoom in for {meters} m game areas. Nearby sites are grouped. Virtual finds only.',{total:number(reported),meters:sampleRadius(data.id)*1000});
    const buttons=document.createElement('div');
    buttons.className='sighting-regions';
    buttons.style.cssText='max-height:32vh;overflow-y:auto;flex-shrink:0';
    side.append(buttons);
    if(result.summit.length){
      const title=document.createElement('strong');
      title.textContent=t('sample.summits','In-game summit specimens');
      buttons.append(title);
    }
    for(const place of places){
      if(result.summit.length&&place===result.nearest[0])buttons.append(document.createElement('hr'));
      const button=document.createElement('button');
      button.type='button';
      button.textContent=place.name;
      button.onclick=()=>{
        for(const b of buttons.children)b.setAttribute('aria-pressed',String(b===button));
        selected=place;
        center(place);
      };
      buttons.append(button);
    }
    function source(label,url){
      const link=document.createElement('a');
      link.href=url;link.textContent=label;link.target='_blank';link.rel='noopener noreferrer';
      side.append(link);
    }
    if(reported)for(const [label,url] of materialSources(data.id))source(label,url);
    const nearest=places.reduce((best,p)=>!best||p.d<best.d?p:best,null);
    buttons.querySelectorAll('button')[places.indexOf(nearest)]?.click();
  }).catch(()=>{
    if(!closed)note.textContent=t('guide.locationError','Locations could not load. Reopen the map to try again.');
  });
  return draw;
}
