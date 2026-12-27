import {examine} from '../speciesExam.js';
import { G,C } from '../core.js';
import { sampleName,sampleGuide,collectSample } from '../materials.js';
import { sampleFigure } from '../sampleFigure.js';
import { samplesAt,sitesReady,sampleLocality } from '../materialDistribution.js';

// Anchor cells to geographic coordinates so travelling from a different
// projection does not reroll a find. Only retain nearby, unblocked sites.
export function sampleSites(root,origin,{frame,roads,outer,blocked},ground){
  const live=new Map();
  let last='';
  function remove(key){
    const {model,post}=live.get(key);
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    const index=G.interactables.indexOf(post);
    if(index>=0)G.interactables.splice(index,1);
    model.obj.removeFromParent();
    model.free();
    live.delete(key);
  }
  function reset(){
    for(const key of live.keys())remove(key);
    last='';
  }
  function follow(x,z,hidden){
    if(hidden){if(live.size)reset();last='';return}
    if(!sitesReady())return;
    const stamp=[Math.floor(x/5),Math.floor(z/5),outer.revision,roads.generation,roads.waterVersion].join('/');
    if(last===stamp)return;
    last=stamp;
    const keep=new Set();
    function site(key,id,u,v){
      if(Math.hypot(u-x,v-z)>32||G.world.sampleSites?.includes(key)||blocked(u,v))return;
      const surface=roads.surface(u,v);
      if(surface==='water'||surface==='road'||surface==='hard'||roads.fishingWater(u,v,true,true)==='ocean')return;
      const y=ground(u,v,true);
      if(!Number.isFinite(y)||Math.abs(ground(u+.4,v)-y)>.4||Math.abs(ground(u,v+.4)-y)>.4)return;
      keep.add(key);
      if(live.has(key)){
        const {model,post}=live.get(key);
        model.obj.position.y=y;
        post.y=y+origin.y;
        return;
      }
      const model=sampleFigure(id);
      model.obj.position.set(u,y,v);
      root.add(model.obj);
      const post={id:'sample_'+key,kind:'material',label:sampleName(id),
        x:origin.x+u,z:origin.z+v,y:origin.y+y,radius:.35,enabled:true,auto:false,
        prompt:'Examine',
        use(){
          const p=G.player.pos;
          if(!this.enabled||G.mode!=='play'||G.uiHold||G.player.state!=='ground'||
              Math.abs(p.y-this.y)>1.65||Math.hypot(p.x-this.x,p.z-this.z)>C.INTERACT_RANGE+this.radius)return false;
          if(!G.world.samples?.[id]){
            const [lat,lon]=frame.coords(u,v);
            const place=sampleLocality(id)||G.sys.real?.fieldPlace||lat.toFixed(3)+'°, '+lon.toFixed(3)+'°';
            collectSample(id,key,place);
          }
          return examine({name:this.label,guide:sampleGuide({id,count:0})});
        }};
      G.interactables.push(post);
      live.set(key,{model,post});
    }
    const [lat,lon]=frame.coords(x,z);
    const row=Math.round(lat*6000);
    for(let i=row-2;i<=row+2;i++){
      const width=Math.round(2160000*Math.cos(i/6000*Math.PI/180));
      const col=Math.round((lon+180)*width/360);
      for(let j=col-2;j<=col+2;j++){
        const k=(j+width)%width;
        let seed=Math.imul(i,73856093)^Math.imul(k,19349663);
        function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
        const a=(i+rand()*.6-.3)/6000,b=(k+rand()*.6-.3)*360/width-180;
        const [u,v]=frame.position(a,b);
        // Keep isolated deposits explorable without carpeting the surface.
        if(Math.hypot(u-x,v-z)>32||((seed>>>8)%3)!==0)continue;
        const ids=samplesAt(a,b);
        if(!ids.length)continue;
        site(i+'_'+k,ids[Math.floor(rand()*ids.length)],u,v);
      }
    }
    for(const key of live.keys())if(!keep.has(key))remove(key);
  }
  return {follow,reset};
}
