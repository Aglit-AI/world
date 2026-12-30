// Agora water clock, OSM contributors n5561125521.
// Armstrong and Camp, Hesperia, figs 2–3, plate 41.
// Surviving tank, twin outlets and four worn steps. Heights adapted for grade.
import {excavate} from './agoraExcavation.js'
const site={
  id:'n5561125521',name:'Agora Water Clock',center:[37.9744195,23.7224523],
  height:1.43,bearing:-.061,outline:[[-2.675,-1.95],[2.675,-1.95],[2.675,1.95],[-2.675,1.95]],
  rooms:[['Drain apron',-2.675,-1.95,5.35,1.11001],['West stair',-2.675,-.84,1.835,2.79],['Clock tank',-.84,-.84,1.68001,2.79],['East ledge',.84,-.84,1.835,2.79]],
  entries:[[0,-1.95,1.88,Math.PI],[-2.675,-1.44,1.1,-Math.PI/2]],
  palette:['#a07d65','#bc967a','#a88b74','#b08c6e','#96735f']
}
function build({block,pick,rand,rubble}){
  const tuff=['#d0bd9c','#c9b397','#d6c6ac','#bca684']
  for(let i=0;i<5;i++)block((i-2)*1.07,-1.40,1.069,1.10,.17,-.1,0,pick(tuff),0,.052)
  // 1.68 m square tank with a .97 m clear interior.
  for(const a of [-1,1]){
    block(a*.6625,0,.355,1.68,.80,-.1,0,pick(tuff),0,.047)
    block(0,a*.6625,.973,.355,.80,-.1,0,pick(tuff),0,.049)
    block(a*.207,-.851,.202,.045,.198,.127,0,'#977967',0,.05,false)
    block(a*.207,-.88,.112,.038,.112,.17,0,'#534536',0,.185,false)
  }
  block(0,0,.968,.968,.084,-.05,0,'#7d7460',0,.03,false)
  for(let j=0;j<4;j++){
    const z=-.6+j*.43
    block(-1.49,z,1.15,.433,.18+.078*j,-.1,0,pick(tuff),0,.07)
    block(-1.49,z-.205,1.06,.035,.036,.028+.078*j,0,pick(),0,.09,false)
  }
  for(let i=0;i<3;i++)block(1.48,-.5+i*.66,1.24,.657,.285,-.095,0,pick(),0,.093)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)
    block(i*1.335-2.0025,1.625,1.329,.64,.331,j*.323-.1,0,pick(),0,.082)
  block(.62,1.126,.487,.391,1.46,-.076,0,pick(tuff),0,.122)
  for(const a of [-1,1])for(let j=0;j<2;j++)
    block(a*2.39,.43,.55,2.38,.274,.263*j-.067,0,pick(),0,.07)
  // Scoured lip, twin spouts and mineral stains on the yellow limestone.
  for(const a of [-1,1]){
    for(let i=0;i<18;i++){
      const t=i*Math.PI/9
      block(a*.207+.073*Math.cos(t),-.903,.036,.045,.032,.209+.073*Math.sin(t),0,pick(tuff),0,.08,false)
    }
    for(let i=0;i<8;i++)block(a*.207+(rand()-.5)*.095,-.844,.024,.015,.084+rand()*.046,.064,0,pick(),0,.084,false)
    for(let i=0;i<9;i++)block(a*.486,-.409+i*.101,.023,.098,.09,.047,0,pick(),0,.084,false)
    block(a*.397,-1.582,.165,.695,.082,.047,0,pick(tuff),0,.076,false)
  }
  block(0,-1.64,.62,.614,.043,.039,0,'#685948',0,.049,false)
  for(let j=0;j<7;j++)block(0,-1.92+j*.084,.573,.029,.026,.078,0,pick(),0,.09,false)
  for(let j=0;j<42;j++){
    const x=rand()*5.08-2.54
    block(x,1.297,.05+rand()*.1,.052,.041+rand()*.042,.172+rand()*.481,0,pick(),0,.16,false)
  }
  rubble(1.77,1.24,.65,.21,9)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
