import { t } from './i18n.js';
import { brandHeader } from './worldMenu.js';

const acceptedKey='world.playTerms.20261226.2';
const decisionKey='world.analyticsChoice.v1';
let accepted=false, pending=false;
export function confirmed(){
  try{return accepted||sessionStorage.getItem(acceptedKey)==='yes'}catch{return accepted}
}
function remember(value){
  try{localStorage.setItem(decisionKey,value)}catch{}
}

// Use a native modal to keep the title, keyboard shortcuts and game behind it inert.
function promptPlayer(stats){
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.className='play-confirm';
    dialog.setAttribute('aria-labelledby','play-heading');
    dialog.innerHTML='<form><header><h2 id="play-heading"></h2></header><div class="play-copy"></div><footer></footer></form>';
    const form=dialog.querySelector('form'),body=dialog.querySelector('.play-copy'),footer=dialog.querySelector('footer');
    const heading=dialog.querySelector('h2');
    brandHeader(dialog.querySelector('header'));
    function add(parent,tag,text){
      const node=document.createElement(tag);
      node.textContent=text;parent.append(node);return node;
    }
    function check(text){
      const label=add(body,'label','');
      const input=add(label,'input','');input.type='checkbox';
      add(label,'span',text);return input;
    }
    function action(text,submit){
      const button=add(footer,'button',text);
      button.type=submit?'submit':'button';button.className='btn'+(submit?' gold':'');
      return button;
    }
    function finish(ok){
      dialog.close();dialog.remove();resolve(ok);
    }
    dialog.oncancel=e=>{e.preventDefault();finish(false)};
    dialog.onkeydown=e=>e.stopPropagation();
    heading.textContent=t('entry.before','Before you play');
    const back=add(dialog.querySelector('header'),'button',t('entry.back','Go back'));
    back.type='button';back.onclick=()=>finish(false);
    check(t('entry.age','I’m at least 13 and meet the minimum age where I live (16 where required). If I’m a minor, I have permission from a parent or guardian.')).required=true;
    for(const [page,label] of [['terms',t('entry.terms','Terms of Service')],['privacy',t('entry.policy','Privacy Policy')]]){
      const row=add(body,'div','');
      row.className='play-policy';
      const input=add(row,'input','');
      input.type='checkbox';input.checked=true;input.required=true;
      input.id='agree-'+page;
      add(row,'label',t('entry.accept','I agree to the {policy}',{policy:label})).htmlFor=input.id;
      const link=add(row,'a',t('entry.read','Read'));
      link.setAttribute('aria-label',t('entry.readPolicy','Read {policy}',{policy:label}));
      link.href='/src/legal/'+page+'.html';link.target='_blank';link.rel='noopener';
    }
    add(body,'h3',t('entry.sharing','Google Analytics · optional'));
    const visits=check(t('entry.visits','Share site visits'));
    const cities=check(t('entry.cities','Share in-game cities'));
    const preview=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    const available=stats?.available&&window.top===window;
    let fresh=false;
    try{fresh=!localStorage.getItem(decisionKey)&&!stats?.sharingVisits()&&!stats?.sharing()}catch{}
    for(const toggle of [visits,cities]){
      toggle.setAttribute('role','switch');
      toggle.disabled=!available&&!preview;
    }
    visits.checked=!visits.disabled&&(fresh||!!stats?.sharingVisits());
    cities.checked=!cities.disabled&&(fresh||!!stats?.sharing());
    add(body,'p',t('entry.detail','Google uses session cookies and receives your IP address. City reports include the city, region and country after 10 seconds, excluding your starting city. No GPS or precise coordinates. Change your choices in Settings.'));
    if(!available)add(body,'p',t('entry.unavailable','Analytics is unavailable here. No analytics will be sent.'));
    add(body,'p',t('entry.separate','World receives technical errors without player IDs even when analytics is off.'));
    const decline=action(t('entry.decline','Agree without analytics'),true);
    const allow=action(t('entry.allow','Agree and allow selected analytics'),true);
    const update=()=>{
      allow.hidden=!visits.checked&&!cities.checked;
      allow.disabled=allow.hidden;
    };
    visits.onchange=cities.onchange=update;update();
    form.onsubmit=e=>{
      e.preventDefault();
      if(!form.reportValidity())return;
      const share=e.submitter===allow&&!allow.disabled;
      if(available){
        remember(share?'selected':'off');
        if(!share)stats.errorConsent(false);
        stats.consent(share&&cities.checked);
        stats.visitConsent(share&&visits.checked);
        stats.beginSharing();
      }
      accepted=true;
      try{sessionStorage.setItem(acceptedKey,'yes')}catch{}
      finish(true);
    };
    document.body.append(dialog);
    dialog.showModal();
  });
}
export async function confirmEntry(){
  if(pending)return false;
  if(confirmed())return true;
  pending=true;
  let timer;
  try{
    const stats=await Promise.race([import('./analytics/cities.js').catch(()=>null),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1500)})]);
    return await promptPlayer(stats);
  }finally{clearTimeout(timer);pending=false}
}
