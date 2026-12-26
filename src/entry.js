import { t } from './i18n.js';
import { brandHeader } from './worldMenu.js';

const acceptedKey='world.playTerms.20261226.1';
const decisionKey='world.analyticsChoice.v1';
let accepted=false, pending=false;
export function confirmed(){
  try{return accepted||sessionStorage.getItem(acceptedKey)==='yes'}catch{return accepted}
}
function decided(){
  try{return !!(localStorage.getItem(decisionKey)||localStorage.getItem('world.sharePageViews.v1')||localStorage.getItem('world.shareGameCities.v2'))}
  catch{return true}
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
    if(stats){
      heading.textContent=t('entry.sharing','Optional analytics');
      add(body,'p',t('entry.detail','Help improve World by sharing site visits and the cities, regions and countries your character visits with Google Analytics. The starting city is skipped. Other cities count after 10 seconds.'));
      add(body,'p',t('entry.cookies','Google receives your IP address and uses session cookies. No GPS location, precise coordinates or player name is shared. Change either choice in Settings.'));
      const visits=check(t('entry.visits','Share site visits'));
      const cities=check(t('entry.cities','Share in-game cities'));
      for(const toggle of [visits,cities]){toggle.setAttribute('role','switch');toggle.checked=true}
      const decline=action(t('entry.decline','Continue without analytics'),false);
      const allow=action(t('entry.allow','Allow selected analytics'),true);
      const update=()=>{allow.disabled=!visits.checked&&!cities.checked};
      visits.onchange=cities.onchange=update;
      function apply(site,city){
        // Consent is granted only by the explicit allow button, never by Play.
        remember(site||city?'selected':'off');
        stats.consent(city);
        stats.visitConsent(site);
        finish(true);
      }
      decline.onclick=()=>apply(false,false);
      form.onsubmit=e=>{e.preventDefault();if(!allow.disabled)apply(visits.checked,cities.checked)};
    }else{
      heading.textContent=t('entry.before','Before you play');
      const links=add(body,'nav','');
      for(const [page,label] of [['terms',t('entry.terms','Terms of Service')],['privacy',t('entry.policy','Privacy Policy')]]){
        const link=add(links,'a',label);link.href='/src/legal/'+page+'.html';link.target='_blank';link.rel='noopener';
      }
      check(t('entry.age','I’m at least 13 and meet the minimum age where I live (16 where required). If I’m a minor, I have permission from a parent or guardian.')).required=true;
      check(t('entry.agree','I agree to the Terms of Service and Privacy Policy.')).required=true;
      add(body,'p',t('entry.separate','Google Analytics is optional. World receives basic technical errors without player IDs to help fix crashes.'));
      action(t('entry.back','Go back'),false).onclick=()=>finish(false);
      action(t('entry.next','Continue'),true);
      form.onsubmit=e=>{
        e.preventDefault();
        if(!form.reportValidity())return;
        accepted=true;
        try{sessionStorage.setItem(acceptedKey,'yes')}catch{}
        finish(true);
      };
    }
    document.body.append(dialog);
    dialog.showModal();
  });
}
export async function confirmEntry(){
  if(pending)return false;
  pending=true;
  try{
    if(!confirmed()&&!await promptPlayer(null))return false;
    if(location.origin!=='https://world.aglit.ai'||window.top!==window||decided())return true;
    let timer;
    try{
      const stats=await Promise.race([import('./analytics/cities.js').catch(()=>null),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1800)})]);
      if(!stats?.available||decided())return true;
      return await promptPlayer(stats);
    }finally{clearTimeout(timer)}
  }finally{pending=false}
}
