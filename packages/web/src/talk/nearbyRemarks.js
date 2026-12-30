// Only consider objects that are out in this scene. Never query a journal,
// fetch a catalogue page or send player-supplied names to other players.
import { G, activeHeroId, heightAt, weaponByUid } from '../core.js';
import { WEAPONS } from '../worlds/dwamptopia/content/data.js';
import { t } from '../i18n.js';
import { speciesName } from '../journal/fieldLabels.js';
import { remark } from './remarkLines.js';

const slots={
  hat:{"blossom":"peach blossom","starclip":"shooting star","ears":"cat ears","phones":"headphones","halo":"golden halo","crown":"crown","beanie":"pom-pom beanie","pins":"hairpins","beret":"beret","ribbon":"ribbon","leaves":"leaf circlet","stars":"star pins","feelers":"moth antennae","lampcap":"lamplighter cap"},
  face:{"hoops":"gold hoops","spark":"star earrings","pearls":"pearls","drops":"earrings","rounds":"round glasses","halfmoon":"half-moon glasses","petal":"flower petal"},
  back:{"pack":"daypack","wings":"moth wings","sash":"festival bow","scrolls":"map case"},
  hip:{"charm":"star charm","pouch":"seed pouch","bell":"little bell","book":"pocket book"},
  petHat:{"acorn":"acorn cap","lamp":"little lantern","wanderer":"felt hat","wreath":"flower crown","toadstool":"mushroom cap","pot":"stew pot","straw":"straw hat","snail":"little snail","nightcap":"nightcap","paper":"paper boat","kite":"kite bow"},
  petNeck:{"scarf":"scarf","bell":"bell","bow":"ribbon bow","kerchief":"kerchief","beads":"river beads","leaves":"leaf collar"}
};
function accessory(slot,key){
  if(!key||!Object.hasOwn(slots[slot],key))return '';
  return t('notice.'+slot+'.'+key,slots[slot][key]);
}
const plain=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,' ').trim():'';
const pick=a=>a[Math.floor(Math.random()*a.length)];
function nearby(npc,p,real,range=8){
  if(!p||![p.x,p.y,p.z].every(Number.isFinite))return false;
  const dx=p.x-npc.x,dz=p.z-npc.z,d=dx*dx+dz*dz;
  if(d>range*range||Math.abs(npc.y-p.y)>3.2)return false;
  if(real)return real.clearRemarkPath?.(npc,p)===true;
  for(let j=1;j<5;j++){
    const f=j/5;
    if(heightAt(npc.x+dx*f,npc.z+dz*f)>npc.y+1.5+(p.y-npc.y-1)*f)return false;
  }
  return true;
}
let lastType='';
export function nearbyRemark(npc){
  const {player,sys}=G,real=sys.real;
  if(G.combat?.inCombat||G.uiHold||G.env?.indoors||real?.underwater||
     player.state==='dead'||npc.down||npc.saw||npc.bark||npc._waveT>0||
     !npc.humanoid?.root.visible||(!npc.def.model&&!npc.def.hero))return '';
  const options=[];
  const add=(kind,name,gear='')=>{
    name=plain(name);gear=plain(gear);
    if((kind!=='gear'&&!name)||(kind==='gear'&&!gear)||name.length>42||gear.length>36)return;
    options.push({kind,name,gear});
  };
  let nearest=Number.POSITIVE_INFINITY,wild;
  const notice=(p,label)=>{
    if(!label||!p)return;
    const d=(p.x-npc.x)**2+(p.z-npc.z)**2;
    if(d<nearest&&nearby(npc,p,real)){
      wild=label;nearest=d;
    }
  };
  const tag=real?.animal;
  if(tag?.individual){
    if(nearby(npc,tag,real))add('pet',tag.name);
  }else if(tag)notice(tag,tag.name);
  const animals=real?real.wildlife?.animals:sys.wildlife?.all?.();
  for(const a of animals||[]){
    if(!a?.k?.name||a.held||a.trapped||a.posed||a.root?.visible===false||(!real&&!a.root))continue;
    if((a.x-npc.x)**2+(a.z-npc.z)**2<nearest)notice(a,speciesName(a.k.id,a.k.name));
  }
  if(wild)add('wild',wild);
  const greet=(p,name)=>{if(nearby(npc,p,real))add('pet',name)};
  sys.wildlife?.pets?.visitFollowers?.(greet);
  sys.strays?.visitVisible?.(greet);
  const pet=sys.pet?.companion?.();
  if(pet?.fig?.root.visible&&!pet.look?.stay&&nearby(npc,pet.s,real)){
    const {name,hat,neck}=pet.look;
    add('pet',name);
    const choices=[accessory('petHat',hat),accessory('petNeck',neck)].filter(Boolean);
    if(choices.length)add('dressed',name,pick(choices));
  }
  const mount=sys.mount?.visibleCompanion?.();
  if(mount&&nearby(npc,mount,real))add('pet',mount.name);
  if(player.model?.visible&&nearby(npc,player.pos,real,6)){
    const hero=G.party?.heroes?.[activeHeroId()],look=hero?.look;
    const gear=[];
    if(look&&!look.design)for(const slot of ['hat','face','back','hip']){
      const value=accessory(slot,look[slot]);
      if(value)gear.push(value);
    }
    if(!real&&player.hum?.weapon?.obj.visible&&hero?.weapon){
      const w=WEAPONS[weaponByUid(hero.weapon)?.id];
      if(w?.name)gear.push(w.name);
    }
    if(gear.length)add('gear','',pick(gear));
  }
  if(!options.length)return '';
  const fresh=options.filter(v=>v.kind!==lastType);
  const option=pick(fresh.length?fresh:options);
  lastType=option.kind;
  return remark(option.kind,option,t);
}
