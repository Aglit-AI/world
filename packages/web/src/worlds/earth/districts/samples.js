import {inSurvey} from './surveyPlaces.js';
import {clearSampleSite} from './samplePlacement.js';
import {summits} from './summitSites.js';
import {summitFigure} from './summitArt.js';
import {registerCampusArt} from './publicArt.js';
import {stirVent} from './mountainViews.js';
import {t} from '../../../i18n.js';
import {examine} from '../../../journal/speciesExam.js';
import { G,C } from '../../../core.js';
import { sampleName,sampleGuide,collectSample } from '../../../mechanics/materials/materials.js';
import { sampleFigure } from '../../../journal/sampleFigure.js';
import { samplesAt,sitesReady,sampleLocality } from '../../../mechanics/materials/materialDistribution.js';

// Anchor cells to geographic coordinates so travelling from a different
// projection does not reroll a find. Only retain nearby, unblocked sites.
export function sampleSites(root,origin,{frame,roads,outer,blocked},ground,reviewed){
  const live=new Map();
  let retryAt=Infinity,last='',installation,vent,region;
  function unload(){
    if(installation){
      installation.obj.removeFromParent();
      installation.free();
      installation=null;
    }
    if(vent){
      vent.enabled=false;
      if(G.focus===vent)G.focus=null;
      const i=G.interactables.indexOf(vent);
      if(i>=0)G.interactables.splice(i,1);
      vent=null;
    }
    region=null;
  }
  function mount(s){
    if(region!==s)unload();
    if(!s)return;
    region=s;
    const [a,b]=frame.position(...s.work.center);
    if(!installation){
      installation=summitFigure(s.id);
      root.add(installation.obj);
      registerCampusArt(installation.obj,s.id,[[a,b,.76]],frame);
    }
    installation.obj.position.set(a,ground(a,b),b);
    if(!s.hot)return;
    // Keep the prompt at the near lip, reachable from dry basalt.
    const [u,v]=frame.position(s.lat,s.lon);
    if(!vent){
      vent={id:'rim-'+s.id,kind:'landform',enabled:true,auto:false,
        radius:1.55,label:t('sample.vent','Lava pool'),prompt:'Examine',
        use(){
          const p=G.player;
          if(!this.enabled||!p.grounded||Math.hypot(p.pos.x-this.x,p.pos.z-this.z)>C.INTERACT_RANGE+this.radius)return false;
          const opened=examine({name:this.label,guide:{description:t('sample.vent.note',
            'Molten rock underground is magma. At the surface it’s lava. Watch the dark crust split open.')}});
          if(opened)stirVent(frame,s.work.place);
          return opened;
        }};
      G.interactables.push(vent);
    }
    Object.assign(vent,{x:origin.x+u,z:origin.z+v-5,y:origin.y+ground(u,v-5)});
  }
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
    unload();
    for(const key of live.keys())remove(key);
    last='';
  }
  function follow(x,z,hidden){
    if(hidden){if(live.size||region)reset();last='';return}
    const ready=sitesReady();
    const stamp=[ready,Math.floor(x/5),Math.floor(z/5),outer.revision,roads.generation,roads.waterVersion,roads.maskVersion,frame.reviewRevision].join('/');
    if(last===stamp&&performance.now()<retryAt)return;
    retryAt=Infinity;
    last=stamp;
    const keep=new Set();
    function site(key,id,u,v,placeName){
      if(Math.hypot(u-x,v-z)>32||G.world.sampleSites?.includes(key)||blocked(u,v))return;
      const surface=roads.surface(u,v);
      if(surface==='water'||surface==='road'||surface==='hard'||roads.fishingWater(u,v,true,true)==='ocean')return;
      const y=ground(u,v,true);
      if(!Number.isFinite(y)||Math.abs(ground(u+.4,v)-y)>.4||Math.abs(ground(u,v+.4)-y)>.4)return;
      if(!placeName){
        if(inSurvey(frame,u,v)||frame.reviewPaving?.(u,v)||reviewed.surface(u,v)!=null)return;
        if(!roads.landingReady(u,v,outer.revision)){
          retryAt=performance.now()+500;
          return;
        }
        if(!clearSampleSite(roads,reviewed,u,v,y))return;
      }
      keep.add(key);
      if(live.has(key)){
        const {model,post}=live.get(key);
        model.obj.position.y=y;
        post.y=y+origin.y;
        return;
      }
      const model=sampleFigure(id);
      if(placeName)model.obj.scale.setScalar(1.45);
      model.obj.position.set(u,y,v);
      root.add(model.obj);
      const post={id:'sample_'+key,kind:'material',label:sampleName(id),
        x:origin.x+u,z:origin.z+v,y:origin.y+y,radius:.35,enabled:true,auto:false,
        prompt:'Examine',
        use(){
          const p=G.player.pos;
          if(!this.enabled||G.mode!=='play'||G.uiHold||G.player.state!=='ground'||
              Math.abs(p.y-this.y)>1.65||Math.hypot(p.x-this.x,p.z-this.z)>C.INTERACT_RANGE+this.radius)return false;
          if(!G.world.samples?.[id]||placeName){
            const [lat,lon]=frame.coords(u,v);
            const place=placeName||sampleLocality(id)||G.sys.real?.fieldPlace||lat.toFixed(3)+'°, '+lon.toFixed(3)+'°';
            if(collectSample(id,key,place)&&G.world.sampleSites?.includes(key)){
              remove(key);
              last='';
            }
          }
          return examine({name:this.label,guide:sampleGuide({id,count:0})});
        }};
      G.interactables.push(post);
      live.set(key,{model,post});
    }
    const [lat,lon]=frame.coords(x,z);
    const summit=frame.home?null:summits.find(s=>Math.abs(lat-s.lat)<.001&&Math.abs(lon-s.lon)<.002);
    mount(summit);
    if(summit)for(const sample of summit.samples){
      const [u,v]=frame.position(sample.lat,sample.lon);
      site(sample.key,sample.id,u,v,sample.place);
    }
    const row=Math.round(lat*6000);
    if(ready)for(let i=row-2;i<=row+2;i++){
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
