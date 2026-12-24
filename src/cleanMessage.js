// Shared English chat filter. Keep spelling and punctuation outside a match
// intact. Moderation still checks the original for threats and contact details.
const roots = [
  'fuck', 'fucks', 'fucked', 'fucking', 'fuckin', 'fucker', 'fuckers', 'fuckery', 'fuckoff', 'fuckyou',
  'motherfuck', 'motherfucker', 'motherfuckers', 'motherfucking', 'fuckface', 'fuckhead', 'fuckup', 'fuk', 'fck',
  'shit', 'shits', 'shitty', 'shitting', 'shite', 'bullshit', 'horseshit', 'batshit', 'dipshit', 'shithead', 'shithole', 'dumbshit',
  'ass', 'asses', 'asshole', 'assholes', 'arse', 'arsehole', 'dumbass', 'jackass', 'smartass', 'badass',
  'bitch', 'bitches', 'bitching', 'bitchy', 'bastard', 'bastards', 'bitchass', 'sonofabitch',
  'damn', 'damned', 'goddamn', 'goddammit', 'dammit', 'hell', 'crap', 'crappy', 'piss', 'pissed', 'pissing',
  'dick', 'dicks', 'dickhead', 'cock', 'cocks', 'cocksucker', 'prick', 'pricks', 'pussy', 'pussies', 'cunt', 'cunts',
  'twat', 'wanker', 'whore', 'whores', 'slut', 'sluts', 'douchebag', 'bollocks', 'stfu', 'wtf'
];
const aliases = { '0':'o', '1':'i', '!':'i', '3':'e', '4':'a', '@':'a', '5':'s', '$':'s', '7':'t', '8':'b' };
const fold = word => word.normalize('NFKD').toLowerCase().replace(/[\p{M}\p{Cf}]/gu,'')
  .replace(/[0134578!@$]/g, c => aliases[c]).replace(/([a-z])\1{2,}/g,'$1$1');
// Keep double letters significant in short words such as "ass" vs "as".
const words = new Set(roots);
const squeeze = word => word.replace(/([a-z])\1+/g,'$1');
const stretched = new Set(roots.filter(w => w.length >= 4).map(squeeze));
const matches = word => words.has(word) || (word.length >= 4 && stretched.has(squeeze(word)));

export function cleanMessage(text) {
  if (typeof text !== 'string') return '';
  const parts = Array.from(text.matchAll(/[\p{L}\p{N}\p{M}\p{Cf}@$]+/gu),
    m => ({ start:m.index, end:m.index+m[0].length, word:fold(m[0]) }));
  let out='', last=0;
  for (let i=0;i<parts.length;i++) {
    let candidate='', end=-1;
    // Bounded lookahead for punctuation and letters separated by spaces.
    for (let j=i;j<parts.length && parts[j].end-parts[i].start<=48;j++) {
      if (j>i) {
        const gap=text.slice(parts[j-1].end,parts[j].start);
        if (gap==='!') candidate+='i';
        else if (!/^[. _*/\-]+$/u.test(gap)) break;
      }
      candidate+=parts[j].word;
      if (matches(candidate)) end=j;
    }
    if(end<0)continue;
    out+=text.slice(last,parts[i].start)+text.slice(parts[i].start,parts[end].end).replace(/[^\s]/g,'*');
    last=parts[end].end;
    i=end;
  }
  return out+text.slice(last);
}
