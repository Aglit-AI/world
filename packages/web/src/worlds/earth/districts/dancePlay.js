// Portable solo dances. All distances use the gesture engine's 1.6 m reference
// figure. The solver places both soles, chest-relative hands and fingers.
import {G,emit} from '../../../core.js';
import {locale,t} from '../../../i18n.js';
import {MOVES} from '../../../mechanics/gestures/moves.js';

const text=(key,en,es)=>t('dance.'+key,locale.startsWith('es')?es:en);
const styles=[
  ['skate','Side glide','Deslizamiento'],
  ['robot','Clockwork','Robot'],
  ['ribbon','Sky ribbons','Cintas al viento'],
  ['step','Heel bounce','Rebote de talón']
];
const name=i=>text(...styles[i]);
const forward=[0,0,1],sides=[1,-1];
const {sin,cos,max}=Math;
const smooth=x=>x*x*(3-2*x);
const ease=x=>smooth(Math.min(1,max(0,x)));
const tell=message=>emit('toast',{kind:'info',text:message});

// A foot travels only during its unweighted half cycle. A soft knee on
// the planted side absorbs the landing. The avatar controller stays still.
function body(c,i){
  const a=c.t*[3.8,3.2,2.45,4.65][i],wave=sin(a),pulse=sin(a)**2;
  const robot=i===1,ribbon=i===2,heel=i===3;
  const swing=robot?2*ease(.5+wave)-1:wave;
  c.low(.966-(heel ? .073:robot ? .047:.032)*pulse);
  c.shift((ribbon ? .056:.092)*swing,heel ? .027*cos(2*a):0);
  c.bend('hips',0,.11*swing,0);
  c.bend('spine',robot ? .035:.03*cos(2*a),-.08*swing,-.068*swing);
  c.bend('chest',ribbon?-.065:0,(robot ? .28:.19)*swing,.045*swing);
  c.bend('head',.05*cos(2*a),-.14*swing,.074*wave);
  for(const s of sides){
    const raise=max(0,-s*wave)**2;
    const x=.12+(i===0 ? .139:ribbon ? .08:.03)*raise;
    const z=raise*(heel ? .20:robot ? .105:-.065);
    const y=raise*(heel ? .155:ribbon ? .047:.072);
    c.foot(s===1?'L':'R',s*x,y,z,forward,.11+raise*.14);
  }
  c.F.happy=robot ? .34:.86;
  c.F.relaxed=ribbon ? .46:.12;
}

function hands(c,i){
  const a=c.t*[3.8,3.2,2.45,4.65][i];
  for(const s of sides){
    const side=s===1?'L':'R',swing=s*sin(a);
    let x,y,z,curl=.18,up=[0,1,.14],palm=[-s,.12,.15];
    if(i===0){
      // Counterbalance each outward skate with the opposite arm.
      x=s*(.34-.12*swing);y=-.13+.13*swing;z=.17+.18*swing;
      up=[.74*s,-.3,.48];palm=[0,-1,.12];
    }else if(i===1){
      // Alternating stops, with the wrists locking just after the elbows.
      const lock=2*ease(.5+s*sin(a-.18))-1;
      x=s*(.28+.055*lock);y=.17*lock;z=.27;
      up=[s*.94,.08,.1];palm=[0,-1,0];curl=.06;
    }else if(i===2){
      // The hands trace two offset circles above and beside the shoulders.
      x=s*(.29+.14*cos(a));y=.125+.26*swing;z=.17+.055*cos(a*2);
      up=[.58*s,1,.19];palm=[0,-.18,1];curl=.045;
    }else{
      x=.23*s;y=.01+.15*swing;z=.24+.093*swing;
      curl=.81;
    }
    c.hand(side,c.at('chest',x,y,z),up,palm,curl);
  }
}

// The public gesture player resolves a move by key synchronously. Use a
// temporary private key so neither the network vocabulary nor the wheel
// gains a new selectable action. The playing instance owns its move.
const slot=Symbol('soloDance');
function play(h,i){
  const move={id:'world_solo_'+styles[i][0],name:name(i),gesture:true,
    in:.27,out:.30,props:[],body:c=>body(c,i),hands:c=>hands(c,i)};
  MOVES[slot]=move;
  try{
    const slow=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return G.sys.gestures.act(h,slot,{quiet:true,rate:slow ? .62:1})?move:null;
  }finally{delete MOVES[slot]}
}

export function dancePlay(root,origin,ground,frame){
  let h=null,move=null,index=0;
  const post={id:'world_solo_dance',kind:'sport',enabled:false,auto:false,radius:.32,
    label:'',prompt:'',use(){
      if(!post.enabled||!canDance()||!owns())return false;
      return change((index+1)%styles.length);
    }};
  function owns(){return !!h&&!!move&&h.gest?.m===move&&!h.gest.ending}
  function canDance(){
    const p=G.player;
    return G.mode==='play'&&!G.uiHold&&!!G.sys.gestures&&!!p?.hum?.skin&&
      p.grounded&&p.state==='ground'&&!p.seat&&!p.deck&&!p.action&&!p.shape&&!p.ride&&
      !p.climb?.on&&!p.hum.heldArms&&!p.hum.carryHands&&!p.hum.atk&&
      !G.sys.real?.arrivalPending&&!G.sys.real?.ski?.riding&&!G.sys.real?.balance?.riding&&
      !G.combat?.inCombat&&Math.hypot(p.vel.x,p.vel.z)<.55;
  }
  function updatePost(){
    const p=G.player.pos;
    post.x=p.x;post.y=p.y;post.z=p.z;post.enabled=true;
    if(!G.interactables.includes(post))G.interactables.push(post);
  }
  function clear(){
    if(owns())G.sys.gestures?.stop(h);
    h=move=null;
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    const at=G.interactables.indexOf(post);
    if(at>=0)G.interactables.splice(at,1);
  }
  function change(next){
    const candidate=play(h,next);
    if(!candidate){clear();return false}
    move=candidate;index=next;
    post.label=name(index);
    post.prompt=text('next','Next move','Otro paso')+' · '+name((index+1)%styles.length);
    updatePost();
    return true;
  }
  function start(){
    if(owns()){clear();return true}
    clear();
    if(!canDance()||G.player.hum.gest&&!G.player.hum.gest.ending){
      tell(text('ready','Stand still with free hands to dance.','Quédate quieto con las manos libres para bailar.'));
      return false;
    }
    h=G.player.hum;
    if(!change(0))return false;
    tell(text('hint','Switch moves with the action button. Walk to stop.','Cambia de paso con el botón de acción. Camina para parar.'));
    return true;
  }
  function update(x,z,inside){
    if(!h)return;
    if(!owns()||h!==G.player.hum||!canDance()){clear();return}
    updatePost();
  }
  return {start,update,clear};
}
