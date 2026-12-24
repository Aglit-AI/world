// Read a direction only when a menu owns the keyboard. Leave typing, native
// controls and keyboard shortcuts with modifiers to the browser.
const arrows = { KeyW:'ArrowUp', KeyS:'ArrowDown', KeyA:'ArrowLeft', KeyD:'ArrowRight' };
const vectors = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0] };
export function direction(e) {
  if (e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey ||
      e.target?.isContentEditable || e.target?.closest?.('input,textarea,select,[role=textbox]')) return null;
  return vectors[arrows[e.code] || e.key] || null;
}
export function navigate(root,e) {
  const d = direction(e);
  if (!d || !root) return;
  const options = [...root.querySelectorAll('button,summary,[data-act],[role=button],a[href]')]
    .filter(n => !n.disabled && n.getClientRects().length && !n.closest('[inert],[hidden],[aria-hidden=true]'));
  if (!options.length) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const current = options.includes(document.activeElement) ? document.activeElement :
    options.find(n=>n.matches('.tile.on,.row.on,[aria-current=true]'));
  let next = options.find(n=>n.matches('.tile,.row,.menu-body button')) || options[0];
  if (current) {
    const a=current.getBoundingClientRect(), [dx,dy]=d;
    let best=Infinity;
    next=current;
    for (const n of options) {
      const b=n.getBoundingClientRect(), x=(b.left+b.right-a.left-a.right)/2, y=(b.top+b.bottom-a.top-a.bottom)/2;
      const along=x*dx+y*dy;
      if (along<4) continue;
      const gap=dx ? Math.max(0,b.top-a.bottom,a.top-b.bottom) : Math.max(0,b.left-a.right,a.left-b.right);
      const score=along+gap*3+Math.abs(dx ? y : x)*0.65;
      if (score<best) { best=score; next=n; }
    }
  }
  // Preview only. Equipment changes and purchases need explicit activation.
  const {act,arg}=next.dataset;
  if (next!==current && ['isel','qsel','ssel','rsel','fsel'].includes(act)) {
    next.click();
    next=[...root.querySelectorAll('[data-act]')].find(n=>n.dataset.act===act && n.dataset.arg===arg) || next;
  }
  if (!next.isConnected) return;
  if (next.tabIndex<0) next.tabIndex=-1;
  next.focus({preventScroll:true});
  next.scrollIntoView({block:'nearest',inline:'nearest'});
}
