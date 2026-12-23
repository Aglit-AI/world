// =============================================================================
// Aglit World — wardrobe/name.js (team Start / Wardrobe)
// The name the player gave their first hero. Kept on that hero in the party (G.party.heroes[id].name), so it is saved with
// the journey without a new save key; a hero without one is called by their own name, which is also what old saves get.
// The same length limit and cleaning as playing together (net/protocol.js), plus a small word filter. Plain text only:
// every place that shows it must put it in as text, never as markup.
// =============================================================================
import { G, emit, on } from '../core.js';
import { HEROES } from '../data.js';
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
/** What a hero is called in this journey. */
export function nameOf(id) {
  const h = G.party && G.party.heroes && G.party.heroes[id], own = h && typeof h.name === 'string' ? cleanName(h.name) : '';
  return own || (HEROES[id] ? HEROES[id].name : 'Warden');
}
/** The player's own name: the hero they started with (or whoever they play when nothing was chosen). */
export function playerName() {
  const f = G.quests && G.quests.flags, id = (f && f.openedAs) || G.player.heroId;
  return nameOf(id);
}
/** Give a hero a name. Free, any time. True when it was taken. */
export function setName(id, v) {
  const h = G.party && G.party.heroes && G.party.heroes[id]; if (!h) return false;
  const n = cleanName(v); if (!n) return false;
  if (HEROES[id] && n === HEROES[id].name) delete h.name; else h.name = n;
  emit('hero:named', { heroId: id, name: nameOf(id) }); emit('save:request', {});
  shareName();
  return true;
}
/** Playing together reads its remembered name (net/panel.js); keep it the same as the journey's, so the tag above the head
 *  and the room list show what the player chose. Uses the room code's own setter; nothing of theirs is changed. */
function shareName() { try { keepName(playerName()); } catch { /* playing together not loaded */ } }
on('game:start', shareName);

G.sys.names = { nameOf, playerName, setName, cleanName, nameProblem, NAME_MAX };
