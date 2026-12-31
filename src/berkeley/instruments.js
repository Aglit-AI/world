// One cluster per equipped car. The dial face is static and the needle
// and progress markers move independently without a second render loop.
export function instruments(r){
  const meter=r.meter=document.createElement('div');
  meter.style.cssText='position:absolute;inset:0;pointer-events:none;color:white;font:700 14px/1.2 var(--f-body);font-variant-numeric:tabular-nums;text-align:center';
  const css=document.createElement('style');
  css.textContent=`
    .drive-dial{position:absolute;width:clamp(158px,22vh,228px);aspect-ratio:1;right:max(2.5vw,env(safe-area-inset-right));bottom:calc(168px + env(safe-area-inset-bottom));container-type:inline-size;filter:drop-shadow(0 4px 7px #00102380)}
    .drive-board{position:absolute;top:calc(env(safe-area-inset-top) + 64px);left:50%;transform:translateX(-50%);width:min(418px,52vw);filter:drop-shadow(0 3px 4px #04162760)}
    .drive-timing{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;padding:6px 14px 10px;position:relative;background:linear-gradient(110deg,#112338f7,#0c192ce8);border:1px solid #c4e9fb52;border-radius:12px;font-size:14px}
    .drive-status{margin:5px auto 0;padding:4px 10px;width:fit-content;max-width:100%;background:#081627de;border-radius:8px;text-wrap:balance}
    .drive-lights{position:absolute;top:calc(100% + 14px);left:50%;transform:translateX(-50%);padding:6px 14px;background:#0a1726e6;border:1px solid #e6f7ff66;border-radius:40px;white-space:nowrap;font-size:24px}
    @media(max-width:960px),(max-height:650px),(pointer:coarse){
      .drive-dial{width:clamp(108px,18vh,150px);bottom:calc(6px + env(safe-area-inset-bottom));right:50%;transform:translateX(50%)}
      .drive-board{top:calc(env(safe-area-inset-top) + 52px);font-size:12px}
      .drive-timing{gap:6px;padding:4px 10px 8px;font-size:12px}
    }
    @media(orientation:portrait) and (max-width:720px){
      .drive-board{width:min(92vw,390px);top:calc(env(safe-area-inset-top) + 136px)}
      .drive-dial{width:min(31vw,15vh)}
    }
    @media(max-height:480px){
      .drive-board{top:calc(env(safe-area-inset-top) + 6px);width:46vw}
      .drive-dial{right:calc(68% + 2vw);width:min(25vh,115px);bottom:calc(4px + env(safe-area-inset-bottom))}
    }`;
  meter.append(css);
  function piece(parent,style,name=''){
    const node=document.createElement('span');
    node.style.cssText=style;node.className=name;parent.append(node);return node;
  }
  const dial=piece(meter,'','drive-dial');
  const face=document.createElement('canvas');
  face.width=face.height=480;face.style.cssText='width:100%;height:100%;display:block';
  dial.append(face);
  const ctx=face.getContext('2d'),max=Math.ceil(r.redline/1000);
  ctx.translate(240,240);ctx.scale(2,2);
  const start=.77*Math.PI,span=1.46*Math.PI;
  function arc(radius,from,to,width,color){
    ctx.beginPath();ctx.arc(0,0,radius,start+from*span,start+to*span);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  const glass=ctx.createLinearGradient(0,-115,0,115);
  glass.addColorStop(0,'#203348f5');glass.addColorStop(1,'#071321db');
  ctx.beginPath();ctx.arc(0,0,113,0,2*Math.PI);ctx.fillStyle=glass;ctx.fill();
  ctx.strokeStyle='#b5d7ed66';ctx.lineWidth=1.5;ctx.stroke();
  const warn=.88*r.redline/(max*1000);
  arc(104,0,warn,5,'#5af1d5');arc(104,warn,1,5,'#ff5f51');
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px sans-serif';
  for(let i=0;i<=max*5;i++){
    const f=i/(max*5),angle=start+span*f;
    arc(i%5?96:93,f-.0025,f+.0025,i%5?5:11,f>warn?'#ff7d66':'#d7edf6');
    if(!(i%5)){
      ctx.fillStyle=f>warn?'#ff998a':'#dfedf2';
      ctx.fillText(i/5,Math.cos(angle)*75,Math.sin(angle)*75);
    }
  }
  ctx.font='bold 11px sans-serif';ctx.fillStyle='#adc6d7';ctx.fillText('×1000',0,-46);
  const hand=piece(dial,'position:absolute;inset:0');
  piece(hand,'position:absolute;top:47%;left:84%;height:6%;width:14%;background:#ffcf62;clip-path:polygon(0 50%,100% 0,100% 100%)');
  const digits=piece(dial,'position:absolute;inset:36% 0 auto;font:italic 900 24cqw/1 var(--f-body);letter-spacing:-.045em');
  const unit=piece(dial,'position:absolute;inset:61% 0 auto;font-size:8cqw;color:#c4dfed');
  const gear=piece(dial,'position:absolute;left:39%;width:22%;top:74%;color:#0c2532;border-radius:20%;font:italic 900 15cqw/1.25 var(--f-body)');
  const board=r.board=piece(meter,'','drive-board');
  const timing=piece(board,'','drive-timing');
  const place=piece(timing,'font:italic 900 1.65em/1 var(--f-body);color:#7df4d6;white-space:nowrap');
  const gate=piece(timing,'text-wrap:balance');
  const clock=piece(timing,'font:800 1.2em/1 var(--f-body)');
  const bar=piece(timing,'position:absolute;bottom:3px;left:12px;right:12px;height:3px;background:#708a9a');
  const fill=piece(bar,'display:block;height:100%;background:#73fada;transform-origin:left');
  const dots=Array.from({length:4},(_,i)=>piece(bar,'position:absolute;top:50%;border-radius:50%;border:1px solid #142637;transform:translate(-50%,-50%);'+
    (i===3?'width:9px;height:9px;background:#8ffae1':'width:6px;height:6px;background:#ffbe65')));
  const lights=piece(board,'','drive-lights');
  r.reading=piece(board,'','drive-status');
  timing.style.display=lights.style.display='none';
  function show(node,value){if(node.textContent!==value)node.textContent=value}
  r.raceDisplay=(race,label,go)=>{
    if(!race){timing.style.display=lights.style.display='none';return}
    timing.style.display='grid';
    show(place,'P'+race.place+'/4');show(gate,race.arrow+' '+label);
    const cs=Math.max(0,Math.floor(race.time*100));
    show(clock,Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0'));
    fill.style.transform='scaleX('+(race.fraction||0)+')';
    for(let i=0;i<4;i++)dots[i].style.left=100*(i===3?race.fraction||0:race.rivals?.[i]||0)+'%';
    lights.style.display=race.time<.85?'block':'none';
    if(race.time<.85){
      const count=Math.min(3,Math.ceil(-race.time));
      lights.style.color=count>0?'#ff7167':'#82ffe1';
      show(lights,count>0?'● '.repeat(4-count)+'○ '.repeat(count-1)+' '+count:go);
    }
  };
  let lastSpeed,level=-1;
  r.updateDial=label=>{
    if(label!==lastSpeed){
      const split=label.lastIndexOf(' ');
      digits.textContent=label.slice(0,split);unit.textContent=label.slice(split+1);lastSpeed=label;
    }
    show(gear,r.gear<0?'R':String(r.gear));
    const step=Math.round(260*r.rpm/(max*1000));
    if(step!==level){
      level=step;hand.style.transform='rotate('+(start+span*step/260)+'rad)';
      gear.style.background=step>260*warn?'#ffad67':'#8dfae2';
    }
  };
}
