// A tap selects a live subject. The normal World wildlife prompt owns Examine.
// Project just the resident instances at 8 Hz, or immediately on a tap/use.
import * as T from 'three';
import {examine,sightingFacts} from '../../../journal/speciesExam.js';
import {G} from '../../../core.js';
import {plantRecorded,recordPlant} from '../../../journal/fieldJournal.js';
import {journalId,journalName} from '../../../journal/animalIdentity.js';
import {plantLabel} from '../../../journal/fieldLabels.js';

export function waterContacts(origin,outer,birds){
  const screen=new T.Vector3(),point=new T.Vector3();
  // One pooled animal tag. Pick in the existing contact pass, then project
  // just the winner with the active camera between samples.
  const tag={position:new T.Vector3()},target=new T.Vector3(),ndc=new T.Vector3();
  function label(){
    if(!tag.row||G.uiHold||lastSea!==G.sys.real?.underwater)return;
    ndc.copy(tag.position).project(tag.camera);
    if(Math.abs(ndc.z)>1||Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)return;
    tag.u=(1+ndc.x)/2;tag.v=(1-ndc.y)/2;
    return tag;
  }
  let events,tap,selected,until=0,lastSea,next=0,current,quiet=0;
  function clear(){tag.row=null;selected=current=tap=null;next=until=quiet=0;lastSea=null}
  function stop(){events?.abort();clear()}
  function start(){
    stop();events=new AbortController();
    const canvas=G.three.canvas,options={signal:events.signal,capture:true};
    canvas.addEventListener('pointerdown',e=>{
      tap=e.isPrimary&&e.button===0&&G.mode==='play'&&!G.uiHold?e:null;
    },options);
    canvas.addEventListener('pointermove',e=>{
      if(tap?.pointerId===e.pointerId&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>8)tap=null;
    },options);
    canvas.addEventListener('pointerup',e=>{
      if(!tap||tap.pointerId!==e.pointerId||e.timeStamp-tap.timeStamp>450)return;
      tap=null;
      const rect=canvas.getBoundingClientRect();
      const hit=find(e.clientX-rect.left,e.clientY-rect.top);
      selected=hit?.id;until=performance.now()+3500;next=quiet=0;
    },options);
  }
  function find(px,py,requireId){
    if(G.mode!=='play'||G.uiHold||!G.sys.real||!G.sys.wildlife)return;
    const sea=G.sys.real.underwater,canvas=G.three.canvas;
    const width=canvas.clientWidth,height=canvas.clientHeight,aim=px==null;
    if(!width||!height)return;
    let best=Infinity,hit,rank=Infinity;
    const previous=tag.id;
    tag.row=null;
    function test(pos,row,length,camera,eye,place,bottom=false){
      const distance=pos.distanceTo(eye);
      if(distance>12+Math.min(3,length*.5))return;
      const plant=row[4]==='plant',id=plant?row[1]:'catalog_'+row[0];
      if(requireId&&id!==requireId)return;
      screen.copy(pos).project(camera);
      if(Math.abs(screen.z)>1||Math.abs(screen.x)>1||Math.abs(screen.y)>1)return;
      // Reject flecks lost in fog, terrain and rock before either Examine or
      // the floating label can win. Explicit taps still reach small fish.
      const pixels=height*camera.projectionMatrix.elements[5]*length/(2*Math.max(.1,pos.distanceTo(camera.position)));
      const nearby=bottom&&distance<4.5;
      if(pixels<(aim&&!requireId?(nearby?1.5:bottom?3:9):1))return;
      const delta=Math.hypot((1+screen.x)*width/2-(px??width/2),(1-screen.y)*height/2-(py??height/2));
      // The camera orbits the swimmer, so a creature at their feet is
      // often below centre. On foot there is no Dive action to displace.
      const span=Math.min(width,height);
      const radius=Math.max(aim?span*(bottom?.15:.085):30,Math.min(120,pixels*.55));
      const focus=nearby&&sea.walking&&aim;
      const candidate=requireId||delta<=radius||focus;
      const score=distance+4*(screen.x**2+screen.y**2)-(previous===id?1:0);
      if(!candidate&&(plant||score>=rank))return;
      if(sea&&!sea.visibleFromCamera(pos))return;
      if(!plant&&score<rank){
        rank=score;tag.id=id;tag.row=row;tag.camera=camera;
        tag.position.copy(pos);tag.distance=distance;
      }
      if(!candidate)return;
      const weight=aim&&!requireId?delta+distance*3-(current?.id===id?8:0):delta;
      if(weight>=best)return;
      const k={id,row};
      const recorded=plant?plantRecorded(id):G.sys.wildlife.journal.seen(id,k);
      // Re-examine nearby residents. Keep the surface Dive prompt when
      // swimming past a previously seen school without selecting it.
      if(recorded&&aim&&!requireId&&!bottom&&!sea?.walking)return;
      best=weight;hit={k,place,recorded,plant,id,depth:row[5]==='Aves'?undefined:sea?-pos.y:0};
      if(!plant){
        target.copy(pos);hit.camera=camera;hit.distance=distance;
      }
    }
    if(sea)sea.subjects(test);
    else outer.fish((x,z,row,length)=>{
      point.set(origin.x+x,origin.y+outer.height(x,z)+G.sys.real.waveAt(x+origin.x,z+origin.z),origin.z+z);
      test(point,row,length,G.three.camera,G.player.pos);
    });
    if(!sea)birds?.((pos,row,span)=>{
      point.copy(pos).add(origin);
      test(point,row,span,G.three.camera,G.player.pos);
    });
    if(hit?.plant)tag.row=null;
    if(hit&&!hit.plant){
      tag.id=hit.id;tag.row=hit.k.row;tag.camera=hit.camera;
      tag.position.copy(target);tag.distance=hit.distance;
    }
    if(tag.row)tag.name=journalName(tag.id,tag);
    return hit;
  }
  function offer(post){
    const now=performance.now(),sea=G.sys.real?.underwater;
    if(lastSea!==sea){clear();lastSea=sea}
    if(now<quiet||G.mode!=='play'||G.uiHold||G.intent.interactHeld&&G.focus?.kind==='ocean')return false;
    if(now>=next){
      next=now+125;
      current=find(undefined,undefined,now<until?selected:null);
    }
    if(!current)return false;
    const {k,plant}=current;
    const p=G.player.pos;
    post.x=p.x;post.y=p.y;post.z=p.z;post.enabled=true;
    post.prompt='Examine';
    post.label=plant?plantLabel(k.row[1]):journalName(k.id,k);
    return true;
  }
  function use(){
    const hit=current&&find(undefined,undefined,current.id);
    if(!hit)return false;
    const {k,recorded,plant,place,depth}=hit;
    clear();quiet=performance.now()+900;lastSea=G.sys.real.underwater;
    if(recorded)return examine({
      id:plant?k.row[1]:journalId(k.id,k),model:{id:k.id},row:k.row,kind:plant?'plant':'animal',taxon:k.row[1],
      name:plant?plantLabel(k.row[1]):journalName(k.id,k),place,...sightingFacts(k.row,depth)
    });
    if(plant)return recordPlant(k.row[1],'marine',k.row.life?.local,place,k.row,depth);
    return G.sys.wildlife.journal.meet(k,place,depth);
  }
  return {start,stop,clear,offer,use,label};
}
