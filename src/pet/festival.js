import {oval,batch,cream,loft} from './sculpt.js';
import {sweep} from './wear.js';

const gold='#ffc455',sides=[-1,1];
function flower(parts,x,y,z,r){
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5;
    parts.push(oval('#ffb6d0',x+Math.sin(a)*r,y+Math.cos(a)*r,z,.69*r,1.15*r,.4*r,-a));
  }
  parts.push(oval(gold,x,y,z+.03,.75*r));
}
function sparkle(parts,x,y,z,r){
  parts.push(oval(gold,x,y,z,.28*r,r,.22*r),oval(gold,x,y,z,.76*r,.29*r,.22*r));
}

export function crown(parts,id,{body,trim,hat}){
  const bare=hat==='none';
  for(const side of sides){
    const x=n=>side*n;
    if(id==='moon_hare'){
      const lean=side===1?.22:.48;
      const ear=(inner)=>{
        const w=inner?.087:.14;
        return loft([[x(.252),.24,0,0,0],[x(.294),.391,0,w*.8,.076],
          [x(.311+lean*.43),.701,0,w,.104],[x(.298+lean*.67),.923,-.026,w*.71,.08],
          [x(.29+lean*.76),.991,-.057,0,0]],inner?'#ffafbc':body,48,8);
      };
      parts.push(ear(false),ear(true).scale(1,.9,.63).translate(0,.041,.05));
      if(side===1)parts.push(oval(trim,x(.382),.533,.005,.142,.047,.116,-.25),
        oval(gold,x(.382),.533,.117,.052));
    }else if(id==='bloom_fox'){
      for(const inset of [false,true]){
        const w=inset?.117:.193,z=inset?.093:0;
        parts.push(loft([[x(.314),.166,z,0,0],[x(.36),.291,z,w,.139-z],
          [x(.408),.449,z,w*.72,.115-z*.8],[x(.525),inset?.552:.655,0,0,0]],
          k=>inset?'#ffbdac':k>.68?trim:body,48,8));
      }
      for(let i=0;i<3;i++)parts.push(sweep([[x(.369),-.083-i*.047,.13,.13],
        [x(.543),-.071-i*.075,.143,.092],[x(.696-i*.038),.036-i*.127,.153,.001]],cream));
      if(side===1)flower(parts,.439,.242,.286,.066);
    }else{
      parts.push(oval(body,x(.49),.186,-.033,.207,.086,.104,side*.43),
        oval(trim,x(.538),.214,.032,.122,.045,.052,side*.43));
      parts.push(sweep([[x(.351),.209,0,.072],[x(.471),.393,0,.056],
        [x(.53),.611,0,.031],[x(.48),.783,-.02,.001]],gold),
        sweep([[x(.483),.461,0,.046],[x(.638),.525,0,.029],[x(.681),.647,0,.001]],gold));
      if(side===1)sparkle(parts,.555,.144,.131,.109);
    }
  }
  if(id==='moon_hare'){
    const arc=[];
    for(let i=0;i<=16;i++){
      const a=1.17+i*.245;
      arc.push([.085*Math.cos(a),.239+.085*Math.sin(a),.5*Math.sqrt(1-((.239+.085*Math.sin(a))/.47)**2)+.003,.027*Math.sin(i*Math.PI/16)+.001]);
    }
    parts.push(sweep(arc,gold));
  }else if(id==='star_kirin'){
    sparkle(parts,0,.223,.455,.09);
    if(bare)for(let i=0;i<4;i++)parts.push(sweep([[.158-i*.113,.362,.061,.085],
      [.135-i*.096,.484,.182,.101],[.079-i*.115,.377,.312,.084],
      [-.036-i*.132,.294+.032*i,.398-.08*i,.001]],i===2?'#e0fdff':trim));
  }
}

export function festivalTail(tail,id,{body,trim}){
  const parts=[];
  if(id==='moon_hare'){
    parts.push(oval(cream,0,.121,-.301,.241));
    for(let i=0;i<6;i++)parts.push(oval(cream,.156*Math.sin(i*1.047),.127+.145*Math.cos(i*1.047),-.322,.123));
  }else{
    for(let i=-1;i<=1;i++){
      const fox=id==='bloom_fox',x=i*(fox?.41:.18),w=fox?.199:.119;
      parts.push(sweep([[0,.017,-.04,.103],[x*.55,.052,-.382,w*.88],
        [x,.246,-.593,w],[x*1.17,.535-i*i*.236,-.782,w*.72],
        [x*1.4,.778-i*i*.253,-.731,.001]],k=>k>.695?cream:fox?body:i?trim:body,{steps:48,sides:32}));
    }
  }
  batch(tail,parts,.008);
}
