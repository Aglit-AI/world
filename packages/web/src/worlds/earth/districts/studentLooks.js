// Campus outfits go through the same tailor, face paint, hair and texture
// atlas as the rest of the villagers. Props are fitted separately in motion.
import {registerFolk} from '../../dwamptopia/settlements/villagers.js';
import {kit,shade,tube,V} from '../../../characters/folk/parts.js';
import {BoxGeometry} from 'three';

// Poppy's sprinkle frames travel with the facial rig. The bridge and temples
// share the existing wardrobe atlas with the scalloped star and doughnut.
const stripes=['#f34f71','#ff853c','#ffd74b','#35ca86','#34bfe6','#4665da','#a63cdf'];
const spectrum=stripes.flatMap((color,i)=>[[i/7,color],[(i+.84)/7,color]]);
function poppyFrames({tl,hm,E}){
  const span=hm.eye.x*1.13,r=span*.88,y=hm.eye.y-.002*E;
  const z=hm.z(0,y)+.023*E;
  const bar=(points,color,w,closed=false)=>{
    const width=w*E;
    tl.sheet({P:tube(points,()=>[width,width],{closed}),nu:6,nv:closed?32:8,
      closed:true,region:tl.swatch(color),weights:'head',line:false});
  };
  bar([V(-span*.25,y,z),V(0,y+.007*E,z+.005*E),V(span*.25,y,z)],'#7d359d',.0036);
  for(const s of [-1,1]){
    const x=s*span,star=s<0;
    const loop=Array.from({length:star?12:24},(_,j)=>{
      const a=j*Math.PI/(star?6:12),radius=star?r*(j%2?.84:1.17):r;
      return V(x+radius*Math.cos(a),y+radius*Math.sin(a),z);
    });
    bar(loop,star?'#ffd44c':'#ff629b',.005,true);
    bar([V(x+s*r,y,z),V(s*hm.jaw*1.06,y+.005*E,z-.045*E),
      V(s*hm.jaw*1.08,y,z-.116*E)],'#334692',.0033);
    if(star)continue;
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9;
      tl.solid(new BoxGeometry(.006*E,.0026*E,.002*E),'head',stripes[(i+2)%7],
        {x:x+r*Math.cos(a),y:y+r*Math.sin(a),z:z+.0047*E,rz:2.4*i},false);
    }
  }
}

// Memorial Glade pickup ultimate. Keep Hannah's original berry red in
// the binding. No team crest, number or extra prop on the throwing hand.
// https://crowdfund.berkeley.edu/project/45163 (2025 campaign photos)
function breakSide(m,spec){
  const berry=m.outfit.top,blue='#2a3f7a',ink='#0b1030',gold='#ffc83a',cream='#fff1d6';
  Object.assign(m.outfit,{top:blue,bottom:ink,trim:gold,boots:cream,accent:berry});
  Object.assign(m.pattern,{coat:'fieldday',lower:'tapered',boot:'laced'});
  // Tailor wraps these stops around the torso and both rolled sleeves.
  // A plain front omits the standard jacket's button row and placket.
  Object.assign(spec,{shirt:blue,front:'plain',sleeve:'rolled',lower:'none',legs:ink,
    fabric:[[0,'#374f91'],[.24,blue],[.26,gold],[.285,gold],[.29,ink],
      [.315,ink],[.32,cream],[.33,cream],[.34,blue],[.88,'#203566'],
      [.90,berry],[.935,berry],[.94,ink],[1,ink]]});
}

function breakBand(K,trim,binding){
  // One fitted band with a woven centre stripe, using the existing head weights.
  const reg=K.tl.region(48,24,p=>p.grad([[0,trim],[.25,trim],[.3,binding],
    [.7,binding],[.75,trim],[1,trim]],true));
  K.band(trim,{w:.013,dy:.024,tilt:.004,reg});
}

const hairColors=['#30263c','#984c3a','#242337','#b27640','#3b315c','#593142','#593d32'];
const eyes=['#438fa4','#ab663a','#5f8790','#6754a4','#388575','#a06944','#3e669c'];
const band=new Set(['snare','trumpet','tuba','clarinet']);
const oneOf=(names,name)=>names.split(' ').includes(name);
export function dressStudent(id,name,role,m,index,look){
  const poppy=id==='cal_poppy';
  const pickup=id==='cal_hannah'&&role==='disc';
  const performance=band.has(role),active=role==='run'||role==='disc'||role==='balance'||role==='volleyball'||role==='spikeball';
  const style=m.hair.style,top=m.outfit.top;
  m.campus=true;
  if(m.extras.includes('kippah'))m.pattern={...m.pattern,hat:'kippah'};
  const base=look.base||(oneOf('Nia Zuri Asha Joss Lani Miko',name)?'F':
    oneOf('Rumi Faye Pia Fern Cleo Tess',name)?'G':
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
  const lower=poppy?'tapered':role==='fishing'?'pleats':casual&&(base==='F'||base==='G')
    ? ['wide','pleats','tapered','tiers','pleats','wide','tapered','pleats'][seed%8]
    : casual&&seed%3===0?'wide':'tapered';
  const skirt=lower==='pleats'||lower==='tiers';
  m.pattern={lower,...(skirt?{hem:role==='fishing'?'knee':['short','knee','midi','maxi'][(seed>>>5)%4]}:{}),...m.pattern};
  if(poppy){
    Object.assign(m.outfit,{trim:'#ffd84c',accent:'#42e6c5',bottom:'#4439ad',boots:'#e54160'});
    Object.assign(m.pattern,{face:'rounds',coat:'blazer',cut:'spikes',jaw:'angular',fringe:'side'});
  }
  // Venue jackets use woven contrast bands in the existing garment atlas.
  if(look.trim)Object.assign(m.outfit,{trim:look.trim,accent:look.trim,boots:'#f6f1df'});
  const jacket=role==='study'||role==='dance'||role==='walk'||role==='meet';
  const spec={
    base,head:base==='M'?1.06:1.08,hair,
    fabric:poppy?spectrum:look.trim?[[0,top],[.72,top],[.73,look.trim],[.78,look.trim],[.79,top],[1,top]]:undefined,
    lower:skirt?'skirt':poppy||performance||role==='dance'?'coat':'none',
    len:poppy?.77:skirt ? .49 : .61,sleeve:poppy?'cuffed':active||role==='fishing'?'rolled':'cuffed',
    shirt:performance?top:'#fcf2db',front:performance?'officer':jacket||role==='balance'?'open':'buttons',
    collar:poppy||performance||role==='dance',legs:m.outfit.bottom,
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
      if(look.rally){
        // A fan of folded petals and a rosette on a varsity headband.
        const rim=K.band(look.trim,{dy:.023,w:.019,tilt:.005});
        for(let i=-3;i<=3;i++){
          const p=rim(i*.36,.012);
          p.y+=(.092-.008*Math.abs(i))*K.E;
          K.leaf(p,(.128-.01*Math.abs(i))*K.E,i%2?top:look.trim,-i*.31);
        }
        K.flower(rim(0,.027),.046*K.E,top,look.trim);
      }
      if(pickup)breakBand(K,m.outfit.trim,m.outfit.accent);
      else if(active&&role!=='balance')K.band(trim,{w:.013,dy:.024,tilt:.004});
      if(poppy)poppyFrames(K);
      else if(role==='fishing'||name==='Nia')K.flower(K.D(1.22,.79,.02),.022*K.E,'#fff5df');
      if(style==='curly')K.curls({n:38,size:.023,off:.018,keep:(a,t)=>t<.67||Math.cos(a)<-.25});
      if(id==='jpl_iris')K.flower(K.D(1.22,.79,.02),.023*K.E,'#efac57');
      if(role==='dance'||style==='messy'||style==='spiky'){
        K.pair(.35,.46,.98,1.14,.027,{add:true,lift:.019,tip:.029});
        K.strand(-.52,.37,.32,.91,.038,{add:true,lift:.028,tip:.032});
      }
    }
  };
  if(/^(scaleai_(lina|paz|ellis)|brannan888_(inez|sol)|brannan999_(ren|bea))$/.test(id)){
    const high=['scaleai_paz','brannan888_inez','brannan999_ren'].includes(id);
    const band=high?.72:.16;
    Object.assign(m.pattern,{coat:high?'studio':'field',lower:'tapered',boot:'laced'});
    Object.assign(m.outfit,{trim:look.trim,accent:look.trim,bottom:high?'#383149':'#263843'});
    Object.assign(spec,{front:'buttons',shirt:'#fff3df',sleeve:'cuffed',legs:m.outfit.bottom,
      fabric:[[0,top],[band,top],[band+.01,look.trim],[band+.08,look.trim],[band+.09,top],[1,top]]});
  }
  if(id==='scaleai_tommy'){
    Object.assign(m.eyes,{color:'#653e2a',brow:'soft'});
    Object.assign(m.outfit,{bottom:'#1d293d',boots:'#212836',trim:'#96b3c4',accent:'#f0b452'});
    Object.assign(m.pattern,{coat:'field',lower:'tapered',cut:'sweep',fringe:'side',face:'rounds',boot:'laced'});
    Object.assign(spec,{head:1.045,hair:'short',front:'officer',lower:'none',sleeve:'cuffed',
      collar:1,shirt:'#e7edf2',legs:m.outfit.bottom,glasses:'#333d4a',brows:1,eye:.96,motif:'star',
      fabric:[[0,top],[.69,top],[.7,'#96b3c4'],[.765,'#96b3c4'],[.775,top],[1,top]]});
  }
  if(id==='thrive_nico'||id==='thrive_jo'){
    Object.assign(m.pattern,{coat:'varsity',boot:'laced',lower:'tapered'});
    Object.assign(spec,{front:'buttons',shirt:top,collar:true,lower:'none',sleeve:'cuffed'});
    spec.fabric=[[0,top],[.1,top],[.11,look.trim],[.15,look.trim],[.16,top],
      [.72,top],[.73,'#fffdf2'],[.75,'#fffdf2'],[.76,look.trim],[.81,look.trim],[.82,top],[1,top]];
  }
  if(look.korean){
    // Keep the outfit on model.pattern for both the moving crowd mesh
    // and the full conversation rig. The fallback uses the same palette.
    const {pattern,leg,shoe}=look.wardrobe??{
      pattern:{lower:look.skirt?'pleats':'tapered',hem:'midi',coat:look.cold?'long':'studio'},
      leg:'#292c34',shoe:'#302a29'
    };
    Object.assign(m.outfit,{bottom:leg,trim:shade(top,.76),boots:shoe,accent:'#ded9cd'});
    Object.assign(m.pattern,pattern,{cut:look.cut==='lowbun'?'knot':look.cut});
    const pleated=pattern.lower==='pleats',overcoat=pattern.coat==='long';
    Object.assign(spec,{front:'buttons',shirt:look.cold?'#e4ddce':top,
      collar:pattern.collar==='high',legs:leg,lower:pleated?'skirt':overcoat?'coat':'none',
      len:pleated&&pattern.hem==='midi'?.37:.55,sleeve:look.cold?'cuffed':'rolled'});
  }
  if(pickup)breakSide(m,spec);
  registerFolk(id,spec);
}
