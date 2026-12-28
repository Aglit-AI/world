// Owner guide, December 2026, page 1. Diagram positions use a 320 by 260 layout,
// never geographic positions. North is left on the original, east is up.
// Keep the pink stairs separate from dining numbers and the black lift icons.
const guide='https://www.yaechika.com/wp-content/themes/yaechika_v1/_floormap/map_abroad.pdf';
const parking='https://parking.yaechika.com/assets/img/map/parking_sansoumap.pdf';
const stairs=[
  ['34',92,56,'North side of Main Avenue','Yaesu Dental Clinic · Yanmar Insurance Service Office'],
  ['31',150,98,'Main Avenue near PE1','Hair Salon Ginza Matsunaga · The Exercise Coach · Restrooms and priority toilet'],
  ['32',150,150,'Naka Street near PE2','Yaesu Club'],
  ['33',112,192,'Minamiguchi Street near ground stair 2','Yaesu Minamiguchi Dental Clinic · Yaesu Oshima Eye Clinic'],
  ['PC',34,98,'West parking, near Main Avenue','Yaechika Parking Office'],
  ['PB',34,192,'West parking, near Minamiguchi Street','Nippon Rent-A-Car']
];
// Letters below distinguish this diagram's four lift symbols only.
const lifts=[
  ['A',39,32,'Near parking stair PD and dining 31'],
  ['B',148,42,'Sotobori Chika 3rd Street near services 18 and 19'],
  ['C',269,120,'Between Yaesu Chika 1st and 2nd Streets near dining 18'],
  ['D',68,231,'Near parking stair PA and shop 75']
];

export function yaechikaGuide(){
  const panel=document.createElement('details');
  panel.style.cssText='margin:10px 0;padding:8px;border:1px solid currentColor;border-radius:8px';
  function add(tag,copy,parent=panel){
    const el=document.createElement(tag);
    el.textContent=copy;parent.append(el);return el;
  }
  const title=add('summary','B2 services and lower-floor lifts');
  title.style.cssText='cursor:pointer;font-weight:600;padding:6px 0';
  add('p','North up · B1 landmarks from the December 2026 guide. Select a marker for details. This diagram is not to scale. Only B1 is playable.');
  const plan=add('div','');
  plan.style.cssText='position:relative;aspect-ratio:320/260;background:#f6f2e5;color:#283643;border-radius:6px;max-width:460px;margin:auto';
  function place(el,x,y){
    el.style.position='absolute';el.style.left=x/3.2+'%';el.style.top=y/2.6+'%';
    el.style.transform='translate(-50%,-50%)';
  }
  for(const [label,x,y] of [['↑ N',285,22],['Station side',60,144],['East Terrace',268,86],['South Terrace',235,230]]){
    const text=add('span',label,plan);
    text.style.cssText='font-size:11px;white-space:nowrap';place(text,x,y);
  }
  const caption=add('div','Rose · B2 stairs     Blue · Lifts to B2 and B3');
  caption.style.cssText='font-size:12px;margin:6px 0;white-space:pre-wrap';
  const detail=add('div','');
  detail.setAttribute('aria-live','polite');
  const buttons=[];
  function select(button,heading,location,services){
    for(const b of buttons){
      b.setAttribute('aria-pressed',String(b===button));
      b.style.boxShadow=b===button?'0 0 0 2px white,0 0 0 4px #302e29':'none';
    }
    detail.replaceChildren();
    add('b',heading,detail);add('div',location,detail);add('div',services,detail);
  }
  for(const [key,x,y,location,services] of [...stairs,...lifts]){
    const lift=services===undefined;
    const label=lift?'Lift L'+key:'B2 stair '+key;
    const b=add('button',lift?'L'+key:key,plan);
    buttons.push(b);b.type='button';b.setAttribute('aria-label',label+' · '+location);
    b.style.cssText='width:clamp(24px,10%,40px);aspect-ratio:1;border:0;border-radius:50%;font:600 12px system-ui;padding:0;color:white;cursor:pointer;background:'+(lift?'#24557c':'#983452');
    place(b,x,y);
    b.onclick=()=>select(b,label,location,services||'B2 and B3 only. No street stop shown for this lift.');
  }
  select(buttons[1],'B2 stair 31',stairs[1][3],stairs[1][4]);
  add('p','LA–LD are labels for this diagram. Stair numbers refer to the B2 key, separate from shop numbers. East and west parking have no direct link. The owner directs visitors via B1.');
  for(const [url,label] of [[guide,'Owner’s service key'],[parking,'Parking level diagrams']]){
    const link=add('a',label+' ↗');
    link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    link.style.cssText='display:block;padding:6px 0';
  }
  return panel;
}
