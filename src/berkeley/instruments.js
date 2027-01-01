// Race and lap timing. Driving telemetry uses the flight HUD.
export function instruments(r){
  const meter=r.meter=document.createElement('div');
  meter.style.cssText='position:absolute;inset:0;pointer-events:none;color:white;font:700 14px/1.2 var(--f-body);font-variant-numeric:tabular-nums;text-align:center';
  const css=document.createElement('style');
  css.textContent=`
    .drive-board{position:absolute;top:calc(env(safe-area-inset-top) + 64px);left:50%;transform:translateX(-50%);width:min(418px,52vw);filter:drop-shadow(0 3px 4px #04162760)}
    .drive-timing{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;padding:6px 14px 10px;position:relative;background:linear-gradient(110deg,#112338f7,#0c192ce8);border:1px solid #c4e9fb52;border-radius:12px;font-size:14px}
    .drive-status{margin:5px auto 0;padding:4px 10px;width:fit-content;max-width:100%;background:#081627de;border-radius:8px;text-wrap:balance}
    .drive-lights{position:absolute;top:calc(100% + 14px);left:50%;transform:translateX(-50%);padding:6px 14px;background:#0a1726e6;border:1px solid #e6f7ff66;border-radius:40px;white-space:nowrap;font-size:24px}
    @media(max-width:960px),(max-height:650px),(pointer:coarse){
      .drive-board{top:calc(env(safe-area-inset-top) + 52px);font-size:12px}
      .drive-timing{gap:6px;padding:4px 10px 8px;font-size:12px}
    }
    @media(orientation:portrait) and (max-width:720px){
      .drive-board{width:min(92vw,390px);top:calc(env(safe-area-inset-top) + 136px)}
    }
    @media(max-height:480px){
      .drive-board{top:calc(env(safe-area-inset-top) + 6px);width:46vw}
    }`;
  meter.append(css);
  function piece(parent,style,name=''){
    const node=document.createElement('span');
    node.style.cssText=style;node.className=name;parent.append(node);return node;
  }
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
}
