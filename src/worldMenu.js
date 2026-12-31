import { styles, worldStyle } from './worldStyle.js';
import {htmlText as msg,locale} from './i18n.js';

// Dialogue and storefront replies use one button, including its keyboard hint.
export function dialogueChoice(index,text,key){
  const button=document.createElement('button');
  button.className='dlg-choice';
  button.dataset.i=index;
  const hint=document.createElement('kbd'),label=document.createElement('span');
  hint.textContent=key||index+1;
  label.textContent=text;
  button.append(hint,label);
  return button;
}

// The shared World header and action vocabulary. All icon paths and labels are static.
const bloom = (color, petals) => '<g stroke="#396657" stroke-width="2"><path d="M24 42Q20 33 24 20m0 18Q11 39 8 29q10-1 16 9m0 1q3-11 15-10-4 10-15 10" fill="#8eb677"/></g>' +
  '<g fill="' + color + '" stroke-width="1.35">' + Array.from({length:petals}, (_, i) =>
    '<ellipse cx="24" cy="9" rx="' + (petals > 7 ? 3.3 : 5) + '" ry="7.5" transform="rotate(' + 360*i/petals + ' 24 17)"/>').join('') +
  '<circle cx="24" cy="17" r="5.7" fill="#efa83c"/></g>';
const icons={
Time:'<circle cx="24" cy="24" r="20" fill="#efc16e"/><circle cx="24" cy="24" r="16" fill="#fff9e8"/><path d="M24 8v3m0 26v3M8 24h3m26 0h3M24 15v9l8 5"/><circle cx="24" cy="24" r="2" fill="#d77d48"/>',
Pencil:'<path d="m9 30-2 11 11-2 24-24-9-9zM28 11l9 9M9 30l9 9" stroke-width="3.5"/>',
SaveName:'<path d="m8 24 11 11 21-23" stroke-width="4"/>',
wild_daisy:bloom('#fff', 9), dandelion:bloom('#ffda50', 12),
purple_iris:bloom('#b2a0f5', 6), fen_lotus:bloom('#ffa8c5', 7),
Back:'<path d="M39 24H9m13-13L9 24l13 13" stroke-width="4"/>',
Car:'<path fill="#78c6d4" d="M5 23l7-12h23l8 12v13H5z"/><path d="M5 23h38M11 29h4m18 0h4M10 37v4m28-4v4" stroke-width="4"/>',
Bag:'<path fill="#efb55b" d="M8 20Q8 10 19 10H29Q40 10 40 20V39Q40 43 36 43H12Q8 43 8 39Z"/><path d="M18 10V7Q18 3 24 3T30 7V10M14 21H34M29 21V25"/><rect x="14" y="29" width="20" height="9" rx="3" fill="#fff2cc"/>',
Bike:'<circle cx="10" cy="32" r="8"/><circle cx="38" cy="32" r="8"/><path d="m10 32 8-15 6 15H10m14 0 9-15H18l-2-6m-4 0h9m17 21L30 8h7" stroke-width="3"/>',
X:'<path d="m11 11 26 26m0-26L11 37" stroke-width="5"/>',
Star:'<ellipse cx="24" cy="26" rx="21" ry="7" transform="rotate(-24 24 26)"/><path fill="currentColor" stroke="none" d="M31 0 33 8 41 10 33 12 31 20 29 12 21 10 29 8Z"/><circle cx="24" cy="26" r="5" fill="currentColor" stroke="none"/>',
Character:'<path fill="#334962" stroke="none" d="M4 43c2-8 8-9 15-12v-4c-2 1-6 2-9 1 3-3 2-7 1-11C10 7 17 4 22 4c9 0 14 5 13 13l3 5-4 1-1 6-6 1v3l13 6 2 4Z"/><path stroke="#fff6d9" d="m15 33 8 6 7-5"/><path fill="#e9b44e" stroke="none" d="m10 7 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>',

Quests:'<path fill="#e9a544" d="M13 5h24a6 6 0 0 1 6 6v4H31V9Z"/><path fill="#ffd47b" d="M8 11a6 6 0 0 1 6-6h23a6 6 0 0 0-6 6v26a6 6 0 0 0 6 6H14a6 6 0 0 1-6-6Z"/><path fill="#efa641" d="M14 33h29v4a6 6 0 0 1-12 0v-4H14a6 6 0 0 0-6 6v-2a5 5 0 0 1 6-4Z"/><path stroke-width="5" d="M20 12v9"/><circle cx="20" cy="27" r="2.5" stroke="none" fill="currentColor"/>',
Journal:'<path d="M5 10q10-4 19 2 9-6 19-2v30q-9-3-19 2-10-5-19-2Z" fill="#407c7e" stroke-width="3"/><path d="M8 6q9-2 16 4 9-6 16-4v29q-8-1-16 4-8-5-16-4Z" fill="#fff0c8"/><path d="M24 10v28M12 15l8 2m-8 4 8 2m-8 4 5 1" stroke-width="1.7"/><path d="M30 7v20l4-4 3 2V5Z" fill="#df9a3a" stroke="none"/>',
Map:'<path d="m3 11 14-6 14 6 14-6v32l-14 6-14-6-14 6Z" fill="#f7dfaa"/><path d="M17 6v31l14 6V11Z" fill="#64a6a6"/><path stroke-dasharray="2 5" stroke-width="2.6" d="M9 33q2-14 13-9t14-6"/><path d="M37 8c-11 0-8 10 0 18 8-8 11-18 0-18Z" fill="#edaa41"/><circle cx="37" cy="15" r="2" stroke="none" fill="#fff"/>',
Pets:'<g fill="#334962" stroke="none"><ellipse cx="8" cy="19" rx="4.8" ry="6.3" transform="rotate(-22 8 19)"/><ellipse cx="18" cy="11" rx="5" ry="7"/><ellipse cx="31" cy="11" rx="5" ry="7"/><ellipse cx="41" cy="19" rx="4.8" ry="6.3" transform="rotate(22 41 19)"/><path d="M11 29q13-21 26 0c8 10-1 17-8 13q-5-3-10 0c-9 4-16-4-8-13"/></g><path d="M24 38c-15-10-3-14 0-9 4-5 15-1 0 9Z" fill="#f7c561" stroke="none"/>',
Friends:'<circle cx="32" cy="17" r="8" fill="#e9b35b"/><path d="M29 38v-9q14-5 16 9Z" fill="#e9b35b"/><circle cx="17" cy="15" r="9" fill="#417d83"/><path d="M2 40q1-13 15-13t16 13Z" fill="#417d83"/>',
Chat:'<path d="M31 28H13q2 10 19 9l9 6-1-9q10-8-1-17Z" fill="#e7b052"/><path d="M3 19C3 1 38 1 38 19q0 15-21 14L7 39l2-10q-6-3-6-10Z" fill="#376579"/><path d="M13 20h16" stroke="#fff3d4" stroke-width="4" stroke-dasharray=".1 7"/>',
Emoji:'<circle cx="23" cy="25" r="18" fill="#ffd071"/><path d="M15 21v3m12-2 5-1m-16 9q7 7 14-1" stroke-width="3"/><path d="m39 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff9dd" stroke-width="1.5"/>',
Point:'<path fill="#397680" d="M7 27h6L23 16q6-1 4 5l-2 3h16q7 0 4 6l-13 1q2 3-1 5 0 4-3 5l-2 2H14l-4-3H5Z"/><path d="M17 10c0-11-16-11-16 0q0 5 8 13 8-8 8-13Z" fill="#edac4c"/><circle cx="9" cy="10" r="3" fill="#fff4dc" stroke="none"/><path d="M11 28v11" stroke="#f5c35b"/>',
Style:'<path fill="currentColor" d="M24 4C12 4 3 13 3 24s9 20 20 20c7 0 10-4 7-9-2-4 0-6 4-6h4c12 0 7-25-14-25Z"/><g fill="#fff6de"><circle cx="12" cy="25" r="3.5"/><circle cx="17" cy="15" r="3.5"/><circle cx="28" cy="13" r="3.5"/><circle cx="36" cy="20" r="3.5"/></g>',
Settings:'<path d="m20 3-1 5-5 2-5-2-4 7 4 4v7l-5 4 5 8 6-2 4 3 1 6h8l1-6 5-3 5 2 5-8-5-4v-7l4-4-4-7-5 2-5-2-1-5Z" fill="currentColor"/><circle cx="24" cy="24" r="8" fill="#fff6de"/>',
Next:'<path stroke-width="4" d="m18 10 14 14-14 14"/>',
Pad:'<path d="M13 10h22q6 0 8 11l2 13c0 9-9 6-15-2H18C10 42 2 41 3 34l2-13q2-11 8-11Z"/><path d="M10 22h10m-5-5v10M31 24h.5m5-5h.5" stroke-width="4"/>'
}
export const menuIcon=(i,cls='world-icon')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">'+icons[i]+'</svg>';
const sky='<svg class="world-sky" aria-hidden="true" viewBox="0 0 330 100" fill="none"><g stroke="#ecce92" stroke-width=".65"><path d="M0 91 82 31 129 68 179 19 228 39 298 -2M134 99l73-76 57 73M235 98l34-57 61 37"/><circle cx="196" cy="101" r="78"/><circle cx="196" cy="101" r="71"/></g><g fill="#ffeaca"><circle cx="82" cy="31" r="3"/><circle cx="179" cy="19" r="3"/><circle cx="228" cy="39" r="2.5"/><circle cx="32" cy="28" r="1.5"/><circle cx="60" cy="77" r="2"/><circle cx="215" cy="80" r="2"/><path d="m129 57 2 9 9 2-9 2-2 9-2-9-9-2 9-2Z"/></g></svg>';

export const worldMark = '<img alt="" class="world-mark" draggable="false" src="' + new URL('../assets/world-favicon.svg', import.meta.url).href + '">';
export const worldBack = menuIcon('Back');
export const worldClose = menuIcon('X');
export function brandHeader(header) {
  header.classList.add('world-heading');
  header.insertAdjacentHTML('afterbegin', sky);
}
const keys = [
  ['Character', 'character', 'C'], ['Bag','bag','B'], ['Journal', 'quests', 'J'],
  ['Map', 'map', 'M'], ['Pets', 'pets', 'P'], ['Friends', 'friends'],
  ['Chat', 'chat', 'Enter'], ['Emoji', 'emoji', 'V'], ['Point', 'point', 'H'],
];

export function menuShortcut(e) {
  if (e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
      e.target?.closest?.('input,textarea,select,[contenteditable=true],[role=textbox]')) return;
  const enter = e.key === 'Enter';
  if (enter && e.target?.closest?.('button,a,[role=button],[data-act]')) return;
  return keys.find(([,, key]) => key && (enter ? key === 'Enter' : e.code === 'Key' + key))?.[1];
}

export function installMenuStyle() {
  if (document.querySelector('link[data-world-menu]')) return;
  const sheet = document.createElement('link');
  sheet.dataset.worldMenu = '';
  sheet.rel = 'stylesheet';
  sheet.href = new URL('./worldMenu.css', import.meta.url).href;
  document.head.append(sheet);
  // Fine-pointer desktops start with hints. Real keystrokes enable them on hybrids.
  const html = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let hardware = false;
  const sync = () => html.classList.toggle('world-keyboard', hardware || fine.matches);
  sync();
  fine.addEventListener?.('change', sync);
  window.addEventListener('keydown', e => {
    if (!e.isTrusted || e.isComposing || !e.code || e.code === 'Unidentified' ||
        e.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
    hardware = true;
    sync();
  }, true);
}

export function menuFrame(id, titleHtml, back, tools = '') {
  const backText = msg('common.back','Back'), closeText = msg('common.close','Close');
  const nav = back ? '<button type="button" class="menu-x world-back" data-act="close" aria-label="' + backText + '" title="' + backText + '">' + worldBack + '</button>' : '';
  return '<div class="menu-shade"></div><section role="dialog" aria-modal="true" aria-labelledby="world-heading" class="panel menu-panel mp-' + id + '">' +
    '<header class="menu-head">' + sky + nav + '<div class="menu-title" id="world-heading">' + titleHtml + '</div>' + tools +
    '<button type="button" class="menu-x" data-act="dismiss" aria-label="' + closeText + '" title="' + closeText + '">' + worldClose +
    '</button></header><div class="menu-body"></div></section>';
}

// Share the partition so a persistent shortcut never also occupies a menu tile.
const hudKeys = ['Map','Character','Bag','Pets','Journal'].map(label => keys.find(row => row[0] === label));
export function hudActions() {
  const shortcuts = [...hudKeys, ['Menu','pause','I']];
  return shortcuts.map(([label,action,key]) =>
    '<button class="hbtn" type="button" data-menu="' + action + '" aria-label="' + (action==='bag'&&locale.startsWith('es')?'Mochila':msg('menu.' + action, label)) +
    '" aria-keyshortcuts="' + key + '" title="' + (action==='bag'&&locale.startsWith('es')?'Mochila':msg('menu.' + action, label)) + '">' +
    (action === 'pause' ? worldMark : menuIcon(label)) +
    '<kbd aria-hidden="true">' + key + '</kbd></button>').join('');
}

export function mainMenu(showNPCs = false, bag = null) {
  const entries = keys.filter(row => !hudKeys.includes(row));
  entries.push(showNPCs ? ['My NPCs', 'npcs'] : ['Style', 'style'], ['Time', 'time']);
  const tiles = entries.map(([label, action, key]) =>
    '<button type="button" class="world-tile" data-act="launch" data-arg="' + action + '"' +
    (key ? ' aria-keyshortcuts="' + key + '"' : '') + '>' + menuIcon(action === 'npcs' ? 'Character' : label) + (action==='bag'&&locale.startsWith('es')?'Mochila':msg('menu.' + action, label)) +
    (key ? '<kbd aria-hidden="true">' + key + '</kbd>' : '') + '</button>');
  if(bag)tiles.unshift('<button type="button" class="world-tile" data-act="launch" data-arg="bag">'+menuIcon('Bag')+bag+'</button>');
  return '<div class="world-launcher scroll"><div class="world-grid">' + tiles.join('') +
    '</div><div class="world-rule">' + menuIcon('Star') + '</div>' +
    '<footer class="world-footer"><button data-act="goto" data-arg="settings">' + menuIcon('Settings') +
    msg('menu.settings','Settings') + '</button><button class="world-controls" data-act="goto" data-arg="controls">' +
    menuIcon('Pad') + msg('menu.controls','Controls') + menuIcon('Next') + '</button></footer></div>';
}

export function controlsGuide() {
  const keyboard = [['W A S D', msg('controls.move','Move')], [msg('controls.mouse','Mouse'), msg('controls.look','Look around')], ['Shift', msg('controls.sprint','Sprint')], [msg('controls.space','Space'), msg('controls.jumpReel','Jump or reel in')],
    ['F', msg('controls.interact','Interact or examine')], ['Z', msg('pets.summon','Summon')], ['R', msg('controls.bike','Ride or dismount')], ['I', msg('controls.menu','Menu')], ['Esc', msg('controls.back','Go back')],
    ['L',msg('menu.quests','Journal')+' › '+msg('journal.quests','Quests')],
    ...keys.filter(k => k[2]).map(([label,action,key]) => [key, action === 'chat' ? msg('controls.focus','Focus chat') : msg('menu.' + action,label)])];
  const touch = [[msg('controls.dragLeft','Drag left'), msg('controls.move','Move')], [msg('controls.dragRight','Drag right'), msg('controls.look','Look around')], [msg('controls.tapJump','Tap Jump'), msg('controls.jump','Jump')],
    [msg('controls.tapRecord','Tap Examine'), msg('controls.record','Learn about a nearby animal or plant')], [msg('controls.tapReel','Tap Reel in'), msg('controls.catch','Catch a fish')],
    [msg('controls.pets','Menu › Pets'), msg('controls.managePets','Summon or customize a pet')], [msg('controls.journal','Menu › Journal'), msg('controls.fields','Quests, animals and plants')],
    [msg('controls.menu','Menu'), msg('controls.chat','Chat, Emoji and Point')]];
  const rows = list => list.map(([key, label]) => '<div><dt>' + label + '</dt><dd>' + key + '</dd></div>').join('');
  return '<div class="scroll world-guide"><dl class="guide-keys">' + rows(keyboard) +
    '</dl><dl class="guide-touch">' + rows(touch) + '</dl></div>';
}

export function stylePicker() {
  return Object.entries(styles).map(([id,[label,sky,hills,wall,roof]]) =>
    `<button type="button" data-act="chooseStyle" data-arg="${id}" aria-pressed="${id===worldStyle}">
      <svg viewBox="0 0 108 46" preserveAspectRatio="none" aria-hidden="true">
        <path fill="${sky}" d="M0 0h108v46H0z"/>
        <circle cx="24" cy="16" r="9" fill="#fff9dc"/>
        <path fill="${hills}" d="M0 26Q19 13 54 31Q90 10 108 20V46H0Z"/>
        <path fill="${wall}" d="M43 40V23L60 9L77 23V40Z"/>
        <path fill="${roof}" d="M36 25L60 5L84 25H76L60 12L44 25ZM56 40V28H64V40Z"/>
        <path fill="${hills}" d="M0 43Q40 34 108 40V46H0Z"/>
      </svg>${msg('style.'+id,label)}</button>`
  ).join('');
}

export function styleButton() {
  return '<button type="button" class="world-guide-link style-link" data-act="goto" data-arg="style">' +
    menuIcon('Style') + msg('menu.style','Style') +
    '<span>' + msg('style.' + worldStyle, styles[worldStyle][0]) + '</span>' + menuIcon('Next') + '</button>';
}
