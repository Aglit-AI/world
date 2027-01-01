import {sites,project} from './delaware89Plans.js';
import {indoorMap} from './maps/indoorMap.js';
const svg=document.querySelector('svg'),body=document.querySelector('main');
function shape(tag,attrs){
 const node=document.createElementNS(svg.namespaceURI,tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
 svg.append(node);return node;
}
// Trace the door centres in plan metres. This overlay never moves a player.
let dispose,trace;
const legend=document.createElement('p');
legend.setAttribute('aria-live','polite');
svg.after(legend);
const block=document.createElement('section');
svg.before(block);
block.append(svg,legend);
function showRoute(site){
 const buttons=[...body.querySelectorAll('.diagram nav button')];
 const index=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 const f=site.plans[Math.max(index,0)];
 trace?.remove();
 legend.replaceChildren();
 const map=body.querySelector('.diagram svg');
 if(!map||!f)return;
 const [entry,hall,room,wc]=f.rooms;
 const {x:dx,z:dz}=f.features.find(p=>p.kind==='stairs')||{x:site.t,z:entry.d/2};
 const [a,b,c]=f.doors.slice(-3);
 const middle=r=>[r.x+r.w/2,r.z+r.d/2];
 const route=[...(!index||index<0?[[site.t,0],[site.t,dz]]:[]),[dx,dz],[a[0],dz],a.slice(0,2),
  [a[0],b[1]],b.slice(0,2),middle(room),b.slice(0,2),[a[0],b[1]],
  [a[0],c[1]],c.slice(0,2),middle(wc)];
 trace=shape('polyline',{points:route.map(p=>project(site,...p)).join(' '),stroke:'#802554','stroke-width':.68,fill:'none','pointer-events':'none'});
 const line=document.createElementNS(svg.namespaceURI,'polyline');
 for(const [key,value] of Object.entries({points:route.join(' '),fill:'none',stroke:'#ba2960','stroke-width':.14,'stroke-linejoin':'round','pointer-events':'none'}))line.setAttribute(key,value);
 map.append(line);
 legend.textContent='Floor '+f.id+' · '+[entry,hall,room,hall,wc].map(r=>r.name).join(' → ')+' ';
 const stairs=f.features.find(p=>p.kind==='stairs');
 if(stairs){
  const link=document.createElement('button');
  link.textContent='Stairs to floor '+stairs.to[0];
  link.onclick=()=>buttons[Number(stairs.to[0])-1].click();
  legend.append(link);
 }
}
for(const [n,site] of sites.entries()){
 const label=(n<5?'N':'S')+(1+n%5);
 const button=document.createElement('button');
 document.querySelector('nav').append(button);
 button.textContent=label;
 const shell=shape('polygon',{points:site.ring.join(' '),fill:'#d8e1dd',stroke:'#72868e','stroke-width':.4});
 const {rooms,features}=site.plans[0];
 for(const {x,z,w,d,name} of rooms){
  shape('polygon',{points:[[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(p=>project(site,...p)).join(' '),fill:({'WC':'#719fce','Hall':'#f5c781','Entry':'#ffc978'})[name]||'#52b7a8',stroke:'#193d4a','stroke-width':.45,'pointer-events':'none'});
 }
 const [cx,cy]=features[0].tile;
 shape('circle',{cx,cy,r:1.45,fill:'#bd3829'});
 shape('text',{x:cx,y:cy+site.side*6,'font-size':4,'text-anchor':'middle'}).textContent=label;
 shell.onclick=button.onclick=()=>{
  dispose?.();body.replaceChildren();
  document.querySelector('small').textContent=site.name+' · '+site.id;
  for(const b of document.querySelectorAll('body > nav button'))b.disabled=b===button;
  dispose=indoorMap(body,{...site,id:'1'});
  body.onclick=e=>{if(e.target.closest('.diagram nav button'))showRoute(site)};
  showRoute(site);
 };
}
document.querySelector('button').click();