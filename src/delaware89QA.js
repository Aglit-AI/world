import {sites,project} from './delaware89Plans.js';
import {indoorMap} from './indoorMap.js';
const svg=document.querySelector('svg'),body=document.querySelector('main');
function shape(tag,attrs){
 const node=document.createElementNS(svg.namespaceURI,tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
 svg.append(node);return node;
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
  body.replaceChildren();
  document.querySelector('small').textContent=site.name+' · '+site.id;
  for(const b of document.querySelectorAll('nav button'))b.disabled=b===button;
  indoorMap(body,{...site,id:'1'});
 };
}
document.querySelector('button').click();