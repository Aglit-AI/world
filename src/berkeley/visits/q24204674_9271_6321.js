// Southeast Temple, Ancient Agora. © OpenStreetMap contributors, way 145662900.
// https://www.ascsa.edu.gr/uploads/media/hesperia/147159.pdf#page=13
// https://agorakerameikos.gr/en/archeological-sites/southeast-temple/
// Partial anastylosis. Drum heights and modern infills are interpreted.
import {excavate} from './athenianExcavation.js'
export const rooms=[[-6.1,-10.3,12.2,6.5,"Pronaos"],[-5.6,-3.8,11.2,14.1,"Cella"]]
const site={id:'q24204674',name:'Southeast Temple',seed:145662900,rooms,
 origin:[37.974026825,23.724231075,.2205],gate:[0,-10.28,1.31,Math.PI],
 source:'https://www.ascsa.edu.gr/uploads/media/hesperia/147159.pdf#page=13',
 ring:[[-6.1,-10.3],[6.1,-10.3],[6.1,-3.8],[5.6,-3.8],[5.6,10.3],[-5.6,10.3],[-5.6,-3.8],[-6.1,-3.8]]}
export function apply(data,frame,key,i,j){
 if(i===9271&&j===6321)excavate(data,frame,site,layout)
}
function layout({block,course,drum,floor,slabs,limestone,marble}){
 floor(0,-7.05,12.2,6.5,'#bdb09c')
 floor(0,3.25,11.2,14.1,'#a68869')
 const poros=['#a48e71','#c7b18e','#967e60','#a6997e','#cbb491']
 // The wide portico faced the Panathenaic Way. Preserve the open central bay.
 course(0,-10.06,12.18,.46,.138,limestone)
 course(0,-9.45,12.18,.74,.226,marble)
 for(const side of [-1,1]){
   for(let k=0;k<4;k++){
     const x=side*(1.235+(5.404-1.235)*k/3),z=-8.76
     block(x,z,1.16,1.16,-.14,.425,marble[(k+2)%5])
     drum(x,z,.55,.36,'#e5ddca')
     drum(x,z,.482,.424,'#c0b5a1')
     drum(x,z,.519,.505,'#ebdfce')
     drum(x,z,.403,(side===1?[.68,1.24,1.72,.8]:[.64,.78,1.02,1.53])[k],marble[k])
   }
   course(side*5.53,-6.22,.98,3.66,.27,poros)
   course(side*3.38,-3.36,4.42,.86,.67,poros)
   course(side*5.145,-.94,.89,3.96,.71,poros)
   course(side*5.145,3.08,.89,4.02,.33,poros)
   course(side*5.145,7.34,.89,4.45,.87,poros)
   for(let i=0;i<4;i++)block(side*4.694,-2.36+i*.68,.018,.65,.12,.19,i===2?'#c2bba8':'#87a29a')
   for(let i=0;i<7;i++)block(side*4.68,-2.31+i*.27,.015,.035,.195,.034,'#9c5940')
 }
 course(0,9.86,11.1,.86,.67,poros)
 slabs(0,-3.39,2.25,.9,1.14)
 for(const [x,z,w,d] of [[-2,-1.95,3,1.8],[1.4,-2,3.6,1.6],[2.7,-.43,2.5,1.5],[-.9,-.08,2.5,1.84]])
   slabs(x,z,w,d,1.4)
 // Conglomerate core and the smaller rear bedding, both without statues.
 for(let j=0;j<4;j++)course(0,2.86+j*1.1,6.7,1.083,.65+(j%2)*.07,poros)
 for(let i=0;i<5;i++)block(-2.72+i*1.36,2.93,1.32,1.12,.64,.135,limestone[i],true)
 course(.23,8.05,1.15,1.5,.43,poros)
}
