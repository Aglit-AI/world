// Present exposed corner only. Photo https://commons.wikimedia.org/wiki/File:Altar_of_the_Twelve_Gods.jpg
// Plan https://www.ascsa.edu.gr/uploads/media/oa_ebooks/oa_hesperia_supplements/HS8.pdf#page=111
// Site registration, coping, joints and inscription strokes inferred. The rest lies under the railway.
import {excavate} from './agoraExcavation.js'
const site={
  id:'q2872376',name:'Altar of the Twelve Gods',center:[37.9758,23.7228],
  height:2.3,bearing:.23,outline:[[-6,-2.7],[6,-2.7],[6,3.6],[-6,3.6]],
  rooms:[['Enclosure sill',-3,-2.1,7,3.3],['Inscribed base',-.6,1.45,1.2,.58]],
  entries:[[0,3.55,2.4,0]],palette:['#8b775c','#786754','#99836a','#a28f70','#967950']
}
function build({block,course,rubble,pick,rand,path}){
  path(0,.56,10,5.1,0,'#b4a17f')
  for(let j=0;j<8;j++){
    let x=-6
    while(x<5.99){
      const w=Math.min(6-x,.34+rand()*.63)
      block(x+w/2,-2.36+rand()*.05,w-.008,.57,.265,j*.26-.04,0,pick(),0,.048)
      x+=w
    }
  }
  for(let i=0;i<12;i++)block(i-5.5,-2.34,.994,.71,.17,2.04,0,'#726b5e',0,.02)
  const marble=['#c0ad91','#cbbb9d','#af9d80']
  course(0,1.1,-2.8,-2.12,.45,1,.14,marble)
  course(0,1.1,3.9,-2.12,.45,1,.14,marble)
  block(0,1.7,.95,.49,.39,-.04,.015,'#dbcbaa',0,.03)
  for(let i=0;i<27;i++){
    const x=-.32+i*.024
    block(x,1.943+x*Math.tan(.015),.009,.012,.025+rand()*.016,.21,rand()*.4,'#887760',0,0,false)
  }
  for(const side of [-1,1])for(let i=0;i<24;i++)block(side*(3.6+rand()*1.65),rand()*3.5-1.7,.09,.04,.05+rand()*.13,0,rand()*3,'#868346',0,.02,false)
  rubble(0,.37,10,4.5,57)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
