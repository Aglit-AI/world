// Only preference controls live here. All 3D content loads on travel.
import {account} from './account.js';
import {t} from './i18n.js';

const session=new Map();
const key=()=> 'world.divePets.v1.'+(account.state==='in'&&account.who?'account.'+account.who:'guest');
export function divePets(change){
  const field=document.createElement('label'),select=document.createElement('select');
  const id=key();
  field.className='dive-pets';
  field.append(t('dive.pets','Dive companions'),select);
  const options=[
    ['auto',t('dive.auto','By site')],
    ['turtle',t('dive.turtle','Sea turtle')],
    ['dolphin',t('dive.dolphin','Dolphin')],
    ['both',t('dive.both','Turtle and dolphin')],
    ['none',t('dive.none','None')]
  ];
  for(const [value,label] of options)select.add(new Option(label,value));
  let value=session.get(id);
  try{value??=localStorage.getItem(id)}catch{}
  select.value=options.some(([v])=>v===value)?value:'none';
  select.onchange=()=>{
    session.set(id,select.value);
    try{localStorage.setItem(id,select.value)}catch{}
    change?.(select.value);
  };
  change?.(select.value);
  return field;
}
