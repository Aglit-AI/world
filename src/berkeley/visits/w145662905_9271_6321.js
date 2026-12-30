// South Stoa II, Athens · OSM contributors w145662905.
// FHW Agora pid 24. Mark Landon's 1991 NW view of the rear retaining wall.
// Extent clipped to adjacent excavations. Fractures and lost portions inferred.
import {excavate} from './agoraExcavation.js'
const site={
  id:'w145662905',name:'South Stoa II',center:[37.9741732,23.7231787],
  height:3.45,bearing:-.0355,outline:[[-45.6,-4.33],[45.1,-4.33],[45.1,4.28],[-45.6,4.28]],
  rooms:[['North steps',-45.6,-4.33,90.7,1.38],['West colonnade',-45.6,-2.95,34.6,7.23],['Central walk',-11,-2.95,22,3.96],['Fountain recess',-11,1.01,22,3.27],['East colonnade',11,-2.95,34.1,7.23]],
  entries:[[0,-4.33,1.94,Math.PI],[-30.1,-4.33,1.93,Math.PI],[30.1,-4.33,1.93,Math.PI],[45.1,0,3.1,Math.PI/2]],
  palette:['#96897a','#a99a88','#978c7b','#a39680','#c4b597','#b7ac95']
}
function build({block,pick,rand,drum,rubble}){
  const poros=['#a3a098','#b5afa2','#9d9482','#a99f90','#bbb5a9']
  const stone=['#a59b89','#9e9584','#968d7c','#ada290','#b4a994','#9a9385']
  // Compacted earth conforms to grade under the entire open aisle.
  for(let x=-45.6;x<45.09;){
    const end=Math.min(45.1,x+1.1+rand()*.88)
    for(let j=0;j<5;j++)
      block((x+end)/2,-2.41+j*1.35,end-x+.004,1.36,.083,-.04,0,'#bda687',-1,0,false)
    x=end
  }
  // The more fragmentary west end retains only low bedding in places.
  for(let j=0;j<2;j++){
    let x=-45.6
    while(x<45.09){
      const end=Math.min(45.1,x+.83+rand()*.95)
      const lost=x< -22&&rand()<.42
      const y=lost?.088:.113+j*.091
      block((x+end)/2,-3.99+j*.67,end-x+.003,.674,y+.127,-.127,0,pick(poros),0,lost?.16:.062)
      x=end
    }
  }
  for(let i=0;i<30;i++){
    const x=(i-14.5)*3.01
    if(i<5&&i%2===1)continue
    block(x,-3.31,.874,.805,.153,.095,0,pick(poros),0,.118)
    if([0,5,9,13,16,19,22,23,28].includes(i)){
      drum(x,-3.31,.356,.11,.231,pick(poros))
      drum(x,-3.31,.318,.14+rand()*.58,.322,pick(poros),20)
    }
    if(i===0||i===27||i===28)block(x+1.5,-3.39,2.26,.374,.307,.169,0,pick(),0,.113)
  }
  // Ashlar plinth carries the rough-bonded surviving retaining wall.
  // Small facing stones share the parent block's contact.
  for(const side of [-1,1]){
    const limit=side<0?45.45:44.95
    let start=1.39
    while(start<limit-.01){
      let end=Math.min(limit,start+1.08+rand()*.92)
      if(limit-end<.6)end=limit
      const x=(start+end)/2*side,w=end-start
      const rows=start>36?1:start>26?2:3
      for(let j=0;j<rows;j++)
        block(x,3.711,w-.014,1.007,.398,j*.382-.053,0,pick(poros),0,.081)
      const courses=start<17?7:start<25?4:start<31?2:0
      if(courses){
        const y=rows*.382-.05
        block(x,3.85,w+.014,.735,courses*.29,y,0,'#847d70',0,.044)
        for(let j=0;j<courses;j++){
          let a=x-w/2
          while(a<x+w/2-.012){
            let b=Math.min(x+w/2,a+.174+rand()*.448)
            if(x+w/2-b<.144)b=x+w/2
            const rise=.148+rand()*.101,bed=y+j*.29
            block((a+b)/2,3.446,b-a-.009,.127+rand()*.087,rise,bed,rand()*.137-.066,pick(stone),0,.255,false)
            // Thin chinking fills the joint above each irregular block.
            const q=.37+.23*rand()
            for(const [l,r] of [[a,a+(b-a)*q],[a+(b-a)*q,b]])
              block((l+r)/2,3.455,r-l-.006,.172,.277-rise,bed+rise+.003,rand()*.15-.075,pick(poros),0,.171,false)
            a=b
          }
        }
      }
      start=end
    }
  }
  // Central arched fountain cut into the backing wall, with a worn catch basin.
  block(0,4.077,2.79,.355,3.15,-.09,0,'#766754')
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.232
    const spring=1.18+Math.sqrt(Math.max(0,1.13**2-x*x))
    block(x,3.604,.235,.81,3.13-spring,spring,0,pick(stone),0,.061,false)
  }
  for(const a of [-1,1]){
    for(let j=0;j<4;j++)block(a*1.23,3.576,.333,.886,.308,j*.3,0,pick(poros),0,.072)
    block(a*1.153,2.98,.217,1.48,.58,-.08,0,pick(poros))
  }
  for(let i=0;i<25;i++){
    const a=i*Math.PI/24
    block(1.206*Math.cos(a),3.159,.163,.162,.196,1.093+1.206*Math.sin(a),0,pick(poros),1,.12,false)
  }
  block(0,2.36,2.17,.24,.505,-.051,0,pick(poros))
  block(0,3.07,2.06,1.13,.18,-.074,0,'#827864')
  block(0,1.829,.281,.81,.092,-.024,0,'#91806a')
  for(const a of [-1,1])block(a*.199,1.829,.111,.813,.136,-.02,0,pick())
  for(let i=0;i<32;i++)rubble(rand()*86-43,2.88,1.85,.42,6)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
}
