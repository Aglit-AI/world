import {t} from '../../i18n.js';

// Canonical plans are public, versioned data. No identity or player position leaves the page.
async function plans(signal){
  const response=await fetch(new URL('./uc-berkeley.json',import.meta.url),{signal,credentials:'omit'});
  if(response.ok)return response.json();
  throw Error('Plan unavailable');
}

export async function showPlans(host,position,signal){
  const data=await plans(signal);
  if(signal.aborted)return;
  const panel=document.createElement('section'),bar=document.createElement('div');
  panel.className='site-plans scroll';
  const make=(tag,label)=>{const el=document.createElement(tag);el.textContent=label;return el};
  const choice=make('select',''),levels=make('div',''),notice=make('p','');
  choice.setAttribute('aria-label',t('plan.place','Building or parking'));
  notice.setAttribute('role','status');
  const site=t('plan.site','Campus & parking');
  choice.add(new Option(site,'site'));
  for(const b of data.buildings)choice.add(new Option(b.name,b.id));
  choice.add(new Option('Morrison Library · Doe','morrison'));
  choice.value=position?.building||'site';
  if(choice.selectedIndex<0)choice.value='site';
  const canvas=document.createElementNS('http://www.w3.org/2000/svg','svg');
  canvas.setAttribute('role','img');
  const credit=make('a','© OpenStreetMap contributors');
  credit.href='https://www.openstreetmap.org/copyright';credit.target='_blank';credit.rel='noopener';
  bar.append(choice,levels);panel.append(bar,canvas,notice,credit);host.replaceChildren(panel);
  function node(tag,attrs,text){
    const el=document.createElementNS(canvas.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    if(text)el.textContent=text;
    canvas.append(el);
  }
  const label=(x,y,text,size)=>node('text',{x,y,'text-anchor':'middle','dominant-baseline':'middle','font-size':size,fill:'#22384d','paint-order':'stroke',stroke:'#fff9e9','stroke-width':size*.2},text);
  function draw(){
    const morrison=choice.value==='morrison';
    const b=data.buildings.find(x=>x.id===(morrison?'cal-doe-main':choice.value));
    levels.replaceChildren();canvas.replaceChildren();
    let here=false;
    if(b?.kind==='public'){
      const back=make('button',site);
      back.type='button';
      const target=make('div','');
      target.className='plan-detail';
      panel.replaceChildren(back,target);
      let release;
      back.onclick=()=>{
        release?.();choice.value='site';panel.replaceChildren(bar,canvas,notice,credit);draw();
      };
      Promise.all([import('../indoorMap.js'),import('../../worlds/earth/districts/libraryPlans.js')]).then(([ui,library])=>{
        if(!signal.aborted&&target.isConnected){
          release=ui.indoorMap(target,{plans:library.plans,id:'1',name:b.name,focus:morrison?'Morrison Library':null});
          signal.addEventListener('abort',release,{once:true});
        }
      }).catch(()=>{target.textContent=t('plan.unavailable','Plans unavailable. Switch to Earth and try again.')});
      return;
    }else{
      const rings=b?data.sites.filter(([name])=>name===b.name).map(row=>row[1]):[];
      const ring=rings.length?rings.flat():null;
      const x=ring?ring.reduce((a,p)=>a+p[0],0)/ring.length:0;
      const z=ring?ring.reduce((a,p)=>a+p[1],0)/ring.length:0;
      canvas.setAttribute('aria-label',b?.name||site);
      canvas.setAttribute('viewBox',ring?[x-108,z-90,216,180].join(' '):'-260 -465 550 820');
      node('path',{d:data.paths.map(p=>'M'+p.join('L')).join(''),stroke:'#d2b887',fill:'none','stroke-width':2});
      for(const [name,points] of data.sites)node('polygon',{points:points.join(' '),fill:name&&name===b?.name?'#dfaf62':data.buildings.slice(0,3).some(r=>r.name===name)?'#72b5af':'#d3d7cf',stroke:'#73868a','stroke-width':.65});
      for(const [name,points] of data.sites)if(name&&(ring?points===rings[0]:data.buildings.slice(0,3).some(r=>r.name===name))){
        const cx=points.reduce((a,p)=>a+p[0],0)/points.length;
        const cy=points.reduce((a,p)=>a+p[1],0)/points.length;
        label(ring?cx:Math.min(35,Math.max(-36,cx)),cy,name,ring?7:17);
      }
      if(position?.site&&Math.abs(position.site[0])<245&&position.site[1]>-450&&position.site[1]<335){
        const [px,pz]=position.site;
        here=!ring||Math.abs(px-x)<105&&Math.abs(pz-z)<87;
        if(here)node('circle',{cx:px,cy:pz,r:ring?3:8,fill:'#176bd3',stroke:'white','stroke-width':1.5});
      }
      notice.textContent=b?.kind==='footprint'?t('plan.outline','Building footprint and nearby paths. No interior plan yet.'):t('plan.parking','Parking structures shown by footprint. Individual spaces and levels are unmapped.');
    }
    if(here)notice.textContent+=' · '+t('plan.here','Blue dot indicates your position');
  }
  choice.onchange=draw;
  draw();
}
