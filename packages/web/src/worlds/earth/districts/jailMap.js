// A fictional World puzzle shared by all booking labels. Room positions
// and the escape hole are game scenery, unrelated to any real floor plan.
import {t} from '../../../i18n.js';
export function cellBlock(host,booking,leave,maps){
  const title=document.createElement('h3'),message=document.createElement('p');
  title.textContent=t('jail.local','County jail');
  import('./countyBookings.js').then(({closest})=>{
    title.textContent=closest(booking.lat,booking.lon,booking.country)||title.textContent;
  }).catch(()=>{});
  const reason=booking.reason==='person'?t('jail.person','Pedestrian collision'):
    booking.reason==='traffic'?t('jail.traffic','Vehicle collision'):t('jail.speed','Speeding');
  message.textContent=reason+' · '+t('jail.prize','Behind Bars title and Breakout Orange outfit unlocked.');
  const exit=document.createElement('button');
  exit.type='button';exit.textContent=t('jail.out','Teleport out · Maps');
  exit.style.cssText='min-height:46px;background:#155d62;border:0;color:#fff;border-radius:12px;padding:10px 18px;font:inherit';
  exit.onclick=maps;
  const status=document.createElement('p');status.setAttribute('role','status');
  const board=document.createElement('div');
  board.style.cssText='position:relative;max-width:590px;aspect-ratio:6/5;margin:auto;background:#142c40;border-radius:16px;overflow:hidden';
  host.append(title,message,exit,status,board);
  const labels=[t('jail.cell','Cell'),t('jail.day','Day room'),t('jail.books','Library'),t('jail.yard','Yard'),
    t('jail.wash','Laundry'),t('jail.hall','Hall'),t('jail.food','Canteen'),t('jail.garden','Garden'),t('jail.hole','Hole')];
  const links=[[1],[0,2,4],[1,5],[4,6],[1,3],[2,8],[3,7],[6,8],[5,7]];
  const rooms=labels.map((_,i)=>[100+i%3*200,90+Math.floor(i/3)*160]);
  let room=0;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 600 500');svg.setAttribute('aria-hidden','true');svg.style.width='100%';
  board.append(svg);
  const art=[
    '<rect x="-42" y="-20" width="72" height="36" rx="5"/><rect x="-37" y="-15" width="17" height="26" fill="#fff"/><path d="M40 -24v46m10-46v46"/>',
    '<rect x="-42" y="-15" width="84" height="28" rx="7"/><path d="M-20-24h40M-20 22h40"/>',
    '<path d="M-45 24h90M-39 22v-42h13v42m14 0v-42H2v42m12-41 16 40 14-6-16-40Z"/>',
    '<ellipse rx="44" ry="23" fill="none"/><path d="M0-23v46M-40 0h80"/>',
    '<rect x="-29" y="-25" width="58" height="50" rx="5"/><circle r="14" fill="#89c1d5"/>',
    '<path d="M-44-18h88m-88 18h88m-88 18h88"/>',
    '<ellipse rx="31" ry="23"/><ellipse rx="20" ry="14" fill="white"/><path d="M43-20v40M-43-20v40"/>',
    '<path d="M0 20v-41Q-45-32-24 0L0 8Q61-12 20-24L0-8"/>',
    '<ellipse cy="8" rx="47" ry="20" fill="#081624" stroke="#dea464"/><path d="M-27 3q27-13 51 0" stroke="#4b342a" fill="none"/>'
  ];
  const buttons=rooms.map(([x,y],i)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=labels[i];
    b.style.cssText='position:absolute;left:'+x/6+'%;top:'+y/5+'%;transform:translate(-50%,-50%);width:29%;height:27%;background:transparent;border:0;box-shadow:none;color:white;font:700 clamp(11px,3vw,16px) var(--f-body,system-ui);padding:0 0 4%;display:flex;align-items:end;justify-content:center';
    b.onclick=()=>{
      if(!links[room].includes(i))return;
      if(i===8){leave();return}
      room=i;draw();
    };
    board.append(b);return b;
  });
  function draw(){
    status.textContent=labels[room]+' · '+t('jail.next','Tap a gold room to move. Find the escape hole.');
    let markup='';
    rooms.forEach(([x,y],i)=>{
      for(const j of links[i])if(j>i)markup+='<path stroke="#7fa4ae" stroke-width="20" d="M'+x+' '+y+'L'+rooms[j].join(' ')+'"/>';
    });
    rooms.forEach(([x,y],i)=>{
      const next=links[room].includes(i);
      buttons[i].disabled=!next;
      buttons[i].style.opacity='1';
      markup+='<g transform="translate('+x+' '+y+')"><rect x="-83" y="-63" width="166" height="126" rx="14" fill="'+
        (i===room?'#157c78':next?'#855328':'#334c60')+'" stroke="'+(i===room?'#5ef4d5':next?'#ffda77':'#7293a4')+
        '" stroke-width="5"/><g transform="translate(0 -17)" fill="#a2cddd" stroke="#eff7e3" stroke-width="4">'+art[i]+'</g>'+
        (i===room?'<circle cx="-62" cy="-42" r="9" fill="#72ffe6"/>':'')+'</g>';
    });
    svg.innerHTML=markup;
  }
  draw();
}
