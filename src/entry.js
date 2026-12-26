import { t } from './i18n.js';
import { brandHeader } from './worldMenu.js';

const acceptedKey='world.playTerms.20261226.2';
let accepted=false, pending=false;
export function confirmed(){
  try{return accepted||sessionStorage.getItem(acceptedKey)==='yes'}catch{return accepted}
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
    function finish(ok){
      dialog.close();dialog.remove();resolve(ok);
    }
    dialog.oncancel=e=>{e.preventDefault();finish(false)};
    dialog.onkeydown=e=>e.stopPropagation();
    heading.textContent=t('entry.before','Before you play');
    const back=add(dialog.querySelector('header'),'button',t('entry.back','Go back'));
    back.type='button';back.onclick=()=>finish(false);
    const terms=check('');
    terms.required=true;
    const copy=terms.nextElementSibling;
    function policy(page,title){
      const link=add(copy,'a',title);
      link.href='/src/legal/'+page+'.html';link.target='_blank';link.rel='noopener';
    }
    copy.append(t('entry.acceptTerms','I agree to the')+' ');
    policy('terms',t('entry.terms','Terms of Service'));
    copy.append(' '+t('entry.notice','and acknowledge the')+' ');
    policy('privacy',t('entry.policy','Privacy Policy'));

    const available=stats?.available&&window.top===window;
    const analytics=check(t('entry.analytics','Allow Google Analytics cookies to measure site visits and in-game city visits (optional)'));
    analytics.disabled=!available&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    if(available){
      const visits=stats.sharingVisits(), cities=stats.sharing();
      analytics.checked=visits&&cities;
      // Keep a narrower choice made in Settings until the player changes it.
      analytics.indeterminate=visits!==cities||(!visits&&stats.sharingErrors());
    }
    if(analytics.disabled)analytics.nextElementSibling.textContent=t('entry.unavailable','Google Analytics is unavailable');
    add(body,'p',t('entry.age','By continuing, you confirm you’re 13 or older, meet your local age minimum (16 where required) and have a guardian’s permission if you’re a minor.'));
    const submit=add(footer,'button',t('entry.continue','Continue'));
    submit.type='submit';submit.className='btn gold';
    form.onsubmit=e=>{
      e.preventDefault();
      if(!form.reportValidity())return;
      if(available){
        if(!analytics.indeterminate){
          if(!analytics.checked)stats.errorConsent(false);
          stats.consent(analytics.checked);
          stats.visitConsent(analytics.checked);
        }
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
