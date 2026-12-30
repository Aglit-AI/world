import {number,t} from '../i18n.js';
import {menuIcon} from '../ui/worldMenu.js';

// An unknown last page is normal for a streamed search.
export function speciesPager(turn){
  const root=document.createElement('nav'),status=document.createElement('span');
  root.className='species-pages';
  root.setAttribute('aria-label',t('discovery.pages','Species pages'));
  status.setAttribute('role','status');
  function step(delta,label){
    const button=document.createElement('button');
    button.type='button';
    button.title=label;
    button.setAttribute('aria-label',label);
    button.innerHTML=menuIcon('Next');
    button.onclick=()=>turn(delta);
    return button;
  }
  const prev=step(-1,t('discovery.prev','Previous page'));
  const next=step(1,t('discovery.next','Next page'));
  root.append(prev,status,next);
  function update(index,last,more){
    status.textContent=last==null?t('discovery.page','Page {page}',{page:number(index+1)}):
      t('discovery.of','{page} of {pages}',{page:number(index+1),pages:number(Math.max(last,1))});
    prev.disabled=index<=0;
    next.disabled=last==null?!more:index+1>=last;
    root.hidden=index===0&&next.disabled;
  }
  root.hidden=true;
  return {root,update};
}
