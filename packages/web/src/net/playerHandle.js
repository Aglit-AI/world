const BLOCK = ['fuck', 'shit', 'cunt', 'bitch', 'nigg', 'fag', 'rape', 'nazi', 'hitler', 'whore', 'slut', 'dick', 'cock', 'pussy', 'porn', 'kys', 'killyourself'];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' };

const reservedTags = new Set(['TRAV','ADMIN','MOD','STAFF','AGLIT','DEV','BOT','NPC']);
const role = /^(?:the|real|official)?(?:aglit(?:ai|world)?(?:team|support|staff|admin|dev|mod|bot|official)?|admin(?:istrator)?|moderator|mod|staff|dev|developer|support|bot|npc)(?:official|team|\d*)$/i;
function blocked(value) {
  const lower = value.toLowerCase();
  const decoded = lower.replace(/[013457]/g, c => LEET[c]);
  const flat = decoded.replace(/[^a-z]/g, '');
  return BLOCK.some(word => flat.includes(word)) || role.test(lower) || role.test(decoded) ||
    role.test(lower.replace(/\d+$/,'')) || /^(?:aglit|admin|staff|moderator|official)/.test(decoded);
}

export function validPlayerName(value) {
  return typeof value === 'string' && /^[A-Za-z0-9]{3,16}$/.test(value) &&
    !blocked(value) && !/\d{5,}|discord|insta|snap|tiktok|telegram|whatsapp/i.test(value);
}
export function validPlayerTag(value) {
  return typeof value === 'string' && /^[A-Za-z0-9]{3,5}$/.test(value) &&
    !reservedTags.has(value.toUpperCase()) && !blocked(value);
}

// Only capitalize ASCII input. Other characters must fail validation.
export const upperTag = value => value.replace(/[a-z]/g, c => c.toUpperCase());
export function suggestTag() {
  let tag;
  do { tag = String(Math.floor(1000 + Math.random() * 9000)); } while (!validPlayerTag(tag));
  return tag;
}

export function bindTagInput(input) {
  input.maxLength = 5;
  input.setAttribute('autocapitalize', 'characters');
  input.addEventListener('input', () => {
    const tag = upperTag(input.value);
    if (tag === input.value) return;
    const { selectionStart, selectionEnd } = input;
    input.value = tag;
    input.setSelectionRange(selectionStart, selectionEnd);
  });
}
