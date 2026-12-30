import {G} from '../../../../../core.js';
import {t} from '../../../../../i18n.js';

// Fictional rally performers. Each tells a story about the school's mascot.
// The geographic anchors match the outdoor walks in atlas.js.
export function campusSpirit(student,circuit,frame){
  function rally(name,loc,base,top,trim,style,lines){
    const loop=circuit([[-3,2],[-1,1],[2,1.4],[3,3],[1,4],[-2,3.8]]);
    const offset=Math.random()*14;
    const cal=name==='Sol';
    const search=cal?t('rally.cal.map','Sol · Oski stories at Memorial Glade'):null;
    const route=(out,d)=>{
      loop(out,d+offset);
      const [x,z]=frame.position(...loc);
      out.x+=x+(cal?3:0);
      out.z+=z;
    };
    const start={};
    route(start,0);
    student(name,t('rally.role','Campus spirit squad'),'walk',start.x,start.z,start.yaw,top,style,[],lines,0,
      {base,trim,key:'rally',height:1.88,ownDialogue:true,search,route,rally:performanceCue(lines[0])});
  }
  // https://internationaloffice.berkeley.edu/sites/default/files/arrival_guide_2024_-_2025.pdf#page=6
  rally('Sol',[37.873015,-122.259835],'F','#163979','#ffcb37','ponytail',[
    t('rally.cal.mascotIdentity','Who’s inside Oski’s suit? At Cal, that’s a secret you never tell.'),
    t('rally.cal.head','When Oski debuted in 1941, a student made the bear’s head out of clay!')]);
  // https://approaching.stanford.edu/campus-life-oc-blog-posts
  rally('Pip',[37.4275971754,-122.1702151420],'M','#a51c39','#ffebd5','spiky',[
    t('rally.tree.suit','No two Trees dress alike! Each Stanford Tree makes their own costume.'),
    t('rally.tree.band','The Tree is the band’s official mascot. For Stanford itself, it’s unofficial.')]);
  // https://www.asucla.ucla.edu/ucla/ucla-mascot
  rally('Lumi',[34.072040,-118.4421759],'F','#277ac1','#ffe574','bun',[
    t('rally.ucla.pair','At UCLA we cheer twice. Once for Joe Bruin and once for Josie!'),
    t('rally.ucla.vote','Berkeley students voted to give up the Bruin name so UCLA could use it.')]);
}

// Hold the route clock, so waving or talking never skips a section of the walk.
function performanceCue(text){
  let greeted=false,waveUntil=0,nextTrick=0,spinStart=-Infinity;
  return (n,clock,d2,pos)=>{
    const now=G.time.playSec;
    if(d2>100)greeted=false;
    if(d2>35**2)return;
    if(G.mode==='play'&&!G.uiHold&&!G.dialogue.active&&!G.combat?.inCombat&&!n.saw){
      if(!greeted&&d2<25&&Math.abs(G.player.pos.y-n.y)<2){
        greeted=true;
        n.bark={text,t:6};
        n._barkCd=45;
        waveUntil=now+2;
        spinStart=-Infinity;
        clock.hold(6);
      }else if(!clock.stopped&&now>=nextTrick&&d2>25){
        spinStart=now;
        nextTrick=now+10+Math.random()*12;
        clock.hold(1.5);
      }
    }
    const u=(now-spinStart)/1.5;
    if(u<1)pos.yaw+=Math.PI*2*u*u*(3-2*u);
    return now<waveUntil;
  };
}
