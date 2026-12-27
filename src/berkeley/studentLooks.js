// Campus outfits go through the same tailor, face paint, hair and texture
// atlas as the rest of the villagers. Props are fitted separately in motion.
import {registerFolk} from '../anime/villagers.js';
import {kit,shade} from '../anime/folk/parts.js';

const hairColors=['#30263c','#984c3a','#242337','#b27640','#3b315c','#593142','#593d32'];
const eyes=['#438fa4','#ab663a','#5f8790','#6754a4','#388575','#a06944','#3e669c'];
const band=new Set(['snare','trumpet','tuba','clarinet']);
const oneOf=(names,name)=>names.split(' ').includes(name);
export function dressStudent(id,name,role,m,index,look){
  const performance=band.has(role),active=role==='run'||role==='disc'||role==='balance'||role==='volleyball'||role==='spikeball';
  const style=m.hair.style,top=m.outfit.top;
  m.campus=true;
  if(m.extras.includes('kippah'))m.pattern={...m.pattern,hat:'kippah'};
  const base=look.base||(oneOf('Nia Zuri Asha Joss Lani Miko',name)?'F':
    oneOf('Rumi Poppy Faye Pia Fern Cleo Tess',name)?'G':
    oneOf('Remy Selma Lou',name)?'S':'M');
  const pony=style==='ponytail',bun=style==='bun';
  const hair=pony?(role==='walk'?'pony':'highpony'):bun?(role==='study'?'lowbun':'bun'):
    style==='long'||style==='braid'?'long':'base';
  const color=look.color||({Florian:'#f6ce73',Brian:'#272033',Ari:'#904033',Zuri:'#362134',Jules:'#353149',
    Rumi:'#362456',Poppy:'#8c3948',Pax:'#ae5835',Asha:'#352333',Cleo:'#292456'})[name]||hairColors[index%hairColors.length];
  m.hair.color=color;m.hair.shade=shade(color,.48);
  m.eyes={color:look.eye||(role==='dance'?'#459db0':eyes[(index*3)%eyes.length]),style:'round',brow:'soft'};
  m.mouth='smile';
  const trim=performance?'#e9ad3a':active?['#fff1d4','#ffd259','#a6e7eb'][index%3]:'#efbb69';
  const low=performance?'#132743':['#24324a','#303454','#372b45','#1e424b'][index%4];
  Object.assign(m.outfit,{gloves:m.skin,trim,bottom:low,boots:active?'#faf3e4':performance?'#1e2332':'#483345',
    accent:performance?'#fff4dd':active?'#ffc458':'#f9e9d4'});
  // Keep the outfit independent of roster order, frame rate and level of detail.
  // Sports, bikes and band uniforms keep their trousers.
  let seed=0;
  for(const c of id)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  const casual=['walk','study','meet'].includes(role)&&!look.bike&&!look.deck;
  const lower=role==='fishing'?'pleats':casual&&(base==='F'||base==='G')
    ? ['wide','pleats','tapered','tiers','pleats','wide','tapered','pleats'][seed%8]
    : casual&&seed%3===0?'wide':'tapered';
  const skirt=lower==='pleats'||lower==='tiers';
  m.pattern={lower,...(skirt?{hem:role==='fishing'?'knee':['short','knee','midi','maxi'][(seed>>>5)%4]}:{}),...m.pattern};
  const jacket=role==='study'||role==='dance'||role==='walk'||role==='meet';
  const spec={
    base,head:base==='M'?1.06:1.08,hair,
    lower:skirt?'skirt':performance||role==='dance'?'coat':'none',
    len:skirt ? .49 : .61,sleeve:active||role==='fishing'?'rolled':'cuffed',
    shirt:performance?top:'#fcf2db',front:performance?'officer':jacket||role==='balance'?'open':'buttons',
    collar:performance||role==='dance',legs:low,
    pack:m.extras.includes('backpack'),glasses:m.extras.includes('glasses')?'#282339':null,
    cheeks:role==='fishing' ? .8 : .34,eye:base==='M'?.97:1.02,
    more(c){
      const K=kit(c);
      if(performance){
        // Rest measurements are in model space. Use the real face rather
        // than assuming every head has the same mouth and brow height.
        const {hm,L,sk}=c,mouth=hm.chin+(hm.eye.y-hm.chin)*.39;
        sk.bandFit={brim:hm.eye.y-L.head+.062,mouth:mouth-L.head,front:hm.z(0,mouth)-.006};
      }
      if(m.extras.includes('satchel'))K.satchel('#744337',trim,{s:1,size:.86});
      if(active&&role!=='balance')K.band(trim,{w:.013,dy:.024,tilt:.004});
      if(role==='fishing'||name==='Nia')K.flower(K.D(1.22,.79,.02),.022*K.E,'#fff5df');
      if(style==='curly')K.curls({n:38,size:.023,off:.018,keep:(a,t)=>t<.67||Math.cos(a)<-.25});
      if(role==='dance'||style==='messy'||style==='spiky'){
        K.pair(.35,.46,.98,1.14,.027,{add:true,lift:.019,tip:.029});
        K.strand(-.52,.37,.32,.91,.038,{add:true,lift:.028,tip:.032});
      }
    }
  };
  registerFolk(id,spec);
}
