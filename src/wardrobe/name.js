// =============================================================================
// Aglit World — wardrobe/name.js (team Start / Wardrobe)
// Names. Only account players have a name of their own (main name plus tag, decided by the server, src/account.js);
// heroes are always called by their own name, and a local player shows in shared worlds as "Guest" and their hero.
// Old saves with a typed hero name still load; that name is simply not shown. cleanName keeps the same length limit and
// cleaning as playing together (net/protocol.js), plus a small word filter. Plain text only: every place that shows a
// name must put it in as text, never as markup.
// =============================================================================
import { G, on } from '../core.js';
import { HEROES } from '../data.js';
import { account } from '../account.js';
import { NET, cleanText } from '../net/protocol.js';
import { keepName } from '../net/panel.js';

export const NAME_MAX = NET.NAME_MAX;
// Words a name may not contain (checked without spaces, digits read as letters). Short on purpose: the server filters again.
const BLOCK = ['fuck', 'shit', 'cunt', 'bitch', 'nigg', 'fag', 'rape', 'nazi', 'hitler', 'whore', 'slut', 'dick', 'cock', 'pussy', 'porn', 'kys', 'killyourself'];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' };

/** Cleaned name, or '' when it is empty or not allowed. */
export function cleanName(v) {
  const s = cleanText(v, NAME_MAX).replace(/[<>{}[\]\\`]/g, '').trim();
  if (!s) return '';
  const flat = s.toLowerCase().replace(/[013457@$]/g, (c) => LEET[c]).replace(/[^\p{L}]/gu, '');
  if (BLOCK.some((w) => flat.includes(w))) return '';
  if (/(https?:|www\.|\.com\b|@\w)/i.test(s)) return '';            // no addresses, no handles
  if (/\d{5,}/.test(s.replace(/\s/g, ''))) return '';               // no phone numbers
  return s;
}
/** Why a name was not taken, in one plain sentence; '' when it is fine. */
export function nameProblem(v) {
  if (!cleanText(v, NAME_MAX)) return 'A name needs at least one letter.';
  return cleanName(v) ? '' : 'Please choose a different name.';
}
/** What a hero is called: always the hero's own name. A name typed into an old save stays in it but is no longer shown. */
export function nameOf(id) { return HEROES[id] ? HEROES[id].name : 'Warden'; }
/** The hero the player started with (or whoever they play when nothing was chosen). */
function ownHero() { const f = G.quests && G.quests.flags; return (f && f.openedAs) || G.player.heroId; }
/** The player's own name: the account's main name when signed in, otherwise their hero's name. */
export function playerName() { return account.state === 'in' && account.main ? account.main : nameOf(ownHero()); }
/** The name other players see in a shared world. Signed-in players are named by the server from their account; a local
 *  player is "Guest" and their hero, with no tag. */
export function sharedName() {
  return account.state === 'in' && account.name ? account.name : ('Guest ' + nameOf(ownHero())).slice(0, NAME_MAX);
}
/** "Allen#1234" → ['Allen', '1234']; a name without a tag → [name, '']. */
export function nameParts(name) {
  const s = String(name || ''), i = s.lastIndexOf('#');
  return i > 0 && /^[\p{L}\p{N}]{3,6}$/u.test(s.slice(i + 1)) ? [s.slice(0, i), s.slice(i + 1)] : [s, ''];
}
/** A name as a DOM node: the main name as it is, the tag smaller and dimmer after it. Text only, never markup. */
export function nameNode(name, doc = document) {
  const [main, tag] = nameParts(name), span = doc.createElement('span');
  span.className = 'pname'; span.append(main);
  if (tag) { const t = doc.createElement('small'); t.textContent = '#' + tag; t.style.cssText = 'font-size:.72em;opacity:.55;font-weight:inherit'; span.append(t); }
  return span;
}
/** Playing together reads its remembered name (net/panel.js). Uses the room code's own setter; nothing of theirs changes. */
function shareName() { try { keepName(sharedName()); } catch { /* playing together not loaded */ } }
on('game:start', shareName);

G.sys.names = { nameOf, playerName, sharedName, nameParts, nameNode, cleanName, nameProblem, NAME_MAX };
