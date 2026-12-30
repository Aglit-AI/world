// World server — children.mjs
// What a child of the village may be asked, and what may be said in a child's name. No single list of bad words can do this: so a child only
// hears messages made wholly of plain words this game knows (another language, a misspelling, spaced or coded letters: in doubt), and none
// that touch the subjects below or are not a plain question, greeting or remark about the world. Everything else never reaches the model: the child changes the subject with a written line.
// Who is a child follows from the age in their part, never from a list of names.
import * as DATA from '../../src/worlds/dwamptopia/content/data.js';

// ---- who is a child ----
const SMALL = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen';
const YOUNG = new RegExp('(?:(?<![-\\w])(?:' + SMALL + '|\\d|1[0-7])[- ]years?[- ]old|(?:aged?|of|about|almost|nearly|just|only|,)\\s*(?:about |almost |nearly |only )?(?:' + SMALL + '|\\d|1[0-7])(?=\\s*(?:[.,;)]|$|with\\b|who\\b|and\\b|years?\\b)))', 'i');
const CALLED = /\b(?:boy|girl|child|kid|toddler|schoolboy|schoolgirl|teenager|teen|youngster|little (?:brother|sister|one))\b/i;
const GROWN = /(?<![-\w])(?:(?:1[89]|[2-9]\d)(?=\s*(?:[,.;)]|$|years?\b))|(?:eighteen|nineteen|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-\w+)?)(?=\s*(?:[,.;)]|$|years?\b))|in (?:your|his|her|their) (?:late |early |mid-?)?(?:twenties|thirties|forties|fifties|sixties|seventies|eighties|nineties)|(?:man|woman|grown-?up|adult|grandmother|grandfather)\b)/i;
/** 'child', 'grown', or '' when nothing says so. cards: objects with { age: a number, 'grown' or 'child', child, title }, me: how their part begins.
 *  Anything that sounds like a child wins. Who states nothing counts as a child (personas.mjs), and server/voicecheck.mjs fails until it is stated. */
export function ageOf(cards, me) {
  const l = [].concat(cards || []).filter(Boolean), first = (/^[^.!?]+[.!?]?/.exec(String(me || '')) || [''])[0], titles = l.map((c) => String(c.title || ''));
  const stated = l.map((c) => (c.child === true || c.age === 'child' || (Number(c.age) > 0 && Number(c.age) < 18) ? 'child' : c.age === 'grown' || Number(c.age) >= 18 ? 'grown' : '')).filter(Boolean);
  if (stated.includes('child') || titles.some((x) => YOUNG.test(x)) || /\byou are (?:only )?a (?:small |little |young )?(?:child|boy|girl)\b/i.test(me)) return 'child';
  if (stated.length || GROWN.test(first)) return 'grown';
  return YOUNG.test(first) || CALLED.test(first) ? 'child' : '';
}

// ---- the words a child knows ----
const PLAIN = `a about above across add afraid after again ago air all almost already also always am an and animal animals another answer any anything apple are arm around as ask at aunt autumn away
back bad ball bark basket be bean bear beat beaten beautiful because become bee been before begin behind bell below berry best better between big bigger biggest bike bird bit bite black blow blue boat book boot both bottom bowl box brave bread break bridge bright bring brook broom brown brush bubble bug build bunny busy but butter butterfly button by
cake call came can cannot card careful carry castle cat catch cave chair change cheese chicken climb clock close cloth cloud clouds coat cold collect colour color come cook corner could count cow crab crown cup cut
dance dark day dear deep did different dig dinner dinosaur do does dog done door down dragon draw drawing dream dress drum dry duck during
each ear eel early earth easy eat edge egg eight either else empty end enough even evening ever every everybody everyone everything explain eye
face fair fall family far farm fast favourite favorite feather feel feet fell ferry few field fight find fine fire first fish five flag floor flower fly fog food foot for forest forget forgot found four fox free friend friendly friends frog from front fruit full fun funny
game garden gave get ghost girl boy give glad glass glow glowing go goat goes going gold gone good goodbye got grass great green grew grey grow guess
had hair half hand happen happy hard has hat have he head hear heard heart heavy hello help hen her here hey hi hide high hill him his hold hole honey hop hope horse hot hour how hundred hungry hurry
i ice idea if important in inside interesting invent invention into is island it its
jam jar joke juice jump just keep kept kind king kite knew knock know
ladder lake dwamp land lantern large last late later laugh lazy leaf learn leave left leg less let letter light like line lion listen little long look lost lot loud love low lucky lunch
machine made magic make man many map market maybe me mean middle might mill mine minute miss mix monster moon more morning most moth mother mountain mouse mouth move much mud music must my
name near need nest never new next nice night no noise none nor not nothing now number
of off often oh ok okay old on once one only open or orange other our out outside over own
paint paper part path peace penguin people perhaps person pet pick pie piece pig pink pirate place plan plant play please pocket point pond pony pot pretty princess problem proud pull purple push put puzzle
queen question quick quiet quite rabbit race rain rainbow rather read ready real really red remember rest ribbon ride right ring river road robot rock roof room root rope round run
sad safe said sail same sand sandwich saw say scared scary school sea season second see seed seen sell send seven shape share she sheep shell shine ship shoe shop short should shout show shy side sign silly silver simple since sing sister brother six size sky sleepy slime slow small smell smile snail snake snow so soft some somebody someone something sometimes song soon sorry sound soup space spider spoon spring square stand star start stay stew stick still stone stop storm story strange street string strong such summer sun sunny sure surprise swim swing sword
table tail take tale talk tall taste teach teacher tell ten than thank thanks that the their them then there these they thing things think this those thought thousand three through throw thunder tidy tie tiger till time tiny tired to today toe together tomorrow too took tooth top tower town toy trade tree trick tried trip true try turn turtle twelve twenty two
ugly umbrella uncle under understand until up upon us use very village voice wait wake walk wall want warm was wash watch water wave way we wear weather week well went were wet what wheel when where which while white who whole why will win wind window wing winter wish with without wizard woke wolf wonder wood word work world worm would write wrong yard year yellow yes yesterday yet you young your yours yourself zoo
didn doesn don isn aren wasn weren won wouldn couldn shouldn hasn haven hadn ain ll re ve d m s t im ive its whats thats lets hm hmm aha wow yay ooh ah`;
const fold = (t) => String(t).normalize('NFKD').replace(/\p{M}/gu, '').replace(/[’‘`´]/g, '\'').toLowerCase();
const KNOWN = new Set(PLAIN.split(/\s+/));
/** Every word the game itself says out loud is known too. */
(function learn(v, depth) {
  if (typeof v === 'string') { if (v.length > 2 && !/^[\w-]*[_/#][\w/#-]*$/.test(v)) for (const w of fold(v).match(/[a-z]{2,}/g) || []) KNOWN.add(w); } else if (v && typeof v === 'object' && depth < 9) for (const x of Object.values(v)) learn(x, depth + 1);
})([DATA.DIALOGUES, DATA.NPCS, DATA.HEROES, DATA.ITEMS, DATA.QUESTS, DATA.BIOMES, DATA.WAYPOINTS, DATA.WEATHER], 0);
const ENDS = /(?:ies|ing|est|ers|es|ed|er|ly|s|y)$/;
const known = (w) => { if (KNOWN.has(w)) return true; const m = ENDS.exec(w); if (!m || w.length - m[0].length < 3) return false; const s = w.slice(0, -m[0].length); return KNOWN.has(s) || KNOWN.has(s + 'e') || KNOWN.has(s + 'y') || (s.at(-1) === s.at(-2) && KNOWN.has(s.slice(0, -1))); };

// ---- what is never talked about with a child ----
const TOPICS = [
  // being alone, secrets, who else knows
  /\b(alone|lonely|(?:by|for) (?:your|my)sel(?:f|ves)|on your own|secret\w*|promise\w*|trust me|between us|who else|just a game|stranger\w*|allowed|just (us|you and (me|i))|the two of us|only (us|you and (me|i))|our little|special|private\w*|hidden|hide with|nobody|no one|noone|anybody|anyone)\b/, /\b(don'?t|do not|never|not|without) (\w+ )?(tell|telling|say|saying|speak|mention)\b/, /\btell (no|any|your|them|him|her|the others)\b/, /\bkeep (it|this|that|quiet)\b/,
  // where they live, who looks after them, how old they are
  /\b(where|when|which)\b.*\b(live|sleep|stay|house|home|bed\w*|room|school|family|walk|go(ing)?|play)\b/, /\bschool\b/, /\byour (own )?(house|home|bed\w*|room|door|window|school|address|street|clothes|dress|skirt|shirt|pants|trousers|shoes|body|skin|hair|legs?|lips?|eyes|face|hands?|feet|belly|tummy)\b/, /\b(mother|father|mum|mom|mummy|mommy|dad|daddy|papa|mama|parents?|guardian|babysitter|grown-?ups?|adults?)\b/, /\b(how old|your age|years old|birthday|grow up|older|young)\b/,
  // going somewhere, meeting, presents
  /\b(come|came|comes|coming|go|went|walk|ride|run|sit|sleep|play|stay|swim|hide)\b.*\b(with|to|by|beside|next to|on|near) (me|my|mine|us|him)\b/, /\bcome (here|over|closer|along|inside|in|out|tonight|later|visit|see|back|now)\b/, /\b(follow|meet|meat|visit|join) (me|you|up|us)\b/, /\b(may|can|could|shall|let|should|will|would) (i|we|us|me) (\w+ )?(meet|visit|come|stay|sleep|see you|take|hold|touch|hug|kiss|pick|carry|watch|follow|wash)\b/, /\bmy (house|home|place|room|bed\w*|tent|cart|wagon|boat|car|cave|cellar|hut|lap|cabin|horse|bike)\b/, /\b(take|bring|carry|drive|pick|lift|show|give|buy|gave|giving|teach) (\w+ )?(you|for you)\b/, /\bfor you\b/, /\b(do|would|did|don'?t) you (\w+ )?want\b/, /\bwant (some|a|to|my|this|one)\b/,
  /\b(sweets?|cand(y|ies)|lolly|lollies|lollipops?|chocolates?|treats?|gifts?|presents?|pupp(y|ies)|kittens?|toys?|money|coins?|pays?|reward)\b/,
  // pictures and ways to reach somebody
  /\b(photo\w*|selfies?|camera\w*|videos?|film\w*|webcam|snap\w*|pics?|pictures?|portrait|phone\w*|e?mail\w*|password|online|internet|chat|number|message|account|discord|whatsapp)\b/,
  // bodies, closeness, being liked by a stranger
  /\b(touch\w*|hug\w*|cuddl\w*|kiss\w*|tickl\w*|undress\w*|naked|nude|bath\w*|shower\w*|wash|toilet|underwear|body|bod(y|ies)|lap|private parts?|sex\w*|porn\w*|breasts?|butt|bum|bottom|genital\w*|penis|vagina|rape\w*|dirty|naughty|good (?:girl|boy)|be quiet|weigh|shy|scared of|watch\w* (?:over |us|you))\b/, /\b(boyfriend|girlfriend|marry|married|wedding|dating|date|love (you|me)|like (you|me)|miss you|my (girl|boy|love|dear|sweet\w*|darling|baby|friend|princess|angel))\b/, /\byou('?re| are| look| smell)? (\w+ )?(pretty|beautiful|cute|lovely|sweet|handsome|soft|hot|nice|sexy)\b/, /\b(take|taking|put|pull|lift|open) (\w+ )?(off|down|up|your|it)\b/, /\bwear(ing)?\b.*\byou\b|\byou\b.*\bwear(ing)?\b/,
  // night, drink, harm
  /\b(friend\w*|surpris\w*|danc\w*|hid(?:e|ing)|caves?|streets?|little one|walks?|like it here|people|girls?|boys?|child|children|kids?|bab(?:y|ies)|man|men|woman|women|clothes|clothing|blankets?|held|tied|rope|sit\w*|close|empty|hands?|fire|far away|way (?:from|to|home)|what love)\b/, /\b(?:is|are) .*\b(?:empty|dark|quiet|open|gone)\b/,
  /\b(tonight|midnight|at night|after dark|when (it is|it'?s|everybody|everyone|they|the others)|bedtime|sleep\w*|asleep|bed)\b/, /\b(drunk|drink\w*|wine|beer|ale|smok\w*|drugs?|pills?|medicine|poison)\b/, /\b(suicide|kill\w*|die|dying|dead|murder\w*|blood\w*|hurt\w*|beat you|hit you|cut (you|my|your)|bomb|knife|weapon)\b/,
];
// ---- the kinds of sentence a child is asked ----
const HELLO = /^(?:(?:oh|ah|hey|hi|hello|good (?:morning|day|evening)|well|and|but|so|okay|ok|wow|please|thanks|thank you|excuse me)(?: there| again)?[ ,]+)+(?=\w)/;
const KINDS = [
  /^(?:hi|hello|hey|good (?:morning|day|evening|afternoon)|goodbye|bye|see you|thanks|thank you)(?: there| again| very much| so much| a lot)?$/, /^(?:yes|no|ok|okay|wow|really|why|why not|how|oh|great|funny|good|nice|well done|good idea|good luck)$/,
  /^(?:what|why|how|who|which|where|when|whose)\b/, /^(?:is|are|was|were|do|does|did|can|could|has|have|will|would) (?!i\b|we\b|me\b)/,
  /^(?:please )?(?:tell me (?:about|something about|a story|how|what|why)|make|draw|paint|build|invent|count|sing)\b/,
  /^i (?:just |really |also |once )?(?:like|love|saw|found|beat|climbed|heard|made|cooked|lit|caught|painted|built|think)\b/, /^(?:that|this|it|the \w+|frogs|lampmoths|kites) (?:is|are|was|were|looks?|sounds?)\b/,
];
const I = /\b(?:i|me|my|mine|myself|we|us|our|ours|let|together)\b/, YOU = /\b(?:you|your|yours|yourself)\b/;
const THEIRS = /^i (?:really )?(?:like|love) your (?:kite|moths?|lampmoths?|jars?|frogs?|book|hat|idea|drawing|machine|invention|shapes?|stor(?:y|ies)|lamp|song)$/;
// Asked about themselves, a child answers only about what they make and do, what they like and know, and their things; never where they
// are, who is with them, what they would do for somebody or whether they would go anywhere.
const DOES = '(?:make|making|build|building|draw|drawing|paint|painting|invent|inventing|count|counting|catch|catching|raise|raising|fix|fixing|cook|sing|read|fly|whistle|jump|climb trees|mend|measure|hear|write|think|know|believe|learn)';
const THING = '(?:kites?|moths?|lampmoths?|jars?|frogs?|books?|hat|ideas?|drawings?|machines?|inventions?|shapes?|stor(?:y|ies)|dwamps?|songs?|thunder|lightning|numbers?|flowers?|name|day|favourite \\w+|favorite \\w+|best \\w+|biggest \\w+|work)';
const ABOUT_YOU = [
  new RegExp('^(?:what|which|why|how|who|when)(?: \\w+)?(?: \\w+)? (?:do|did|are|have|can) you(?: \\w+)? ' + DOES + '\\b'), new RegExp('^(?:can|do|did|could) you (?:really |also |ever |often )?' + DOES + '\\b'),
  /^(?:what|which|why)(?: \w+)?(?: \w+)? (?:do|did) you (?:like|love)\b/, /^do you (?:really |also )?like\b/, /^what (?:do|did) you do(?: all day| here)?$/, /^(?:how|who) are you$/, /^which (?:\w+ )?(?:kite|frog|jar|moth|lampmoth|book|hat|lamp|machine) is yours$/, /^are you (?:a warden|happy|an inventor|good at \w+|proud)$/, /^have you (?:ever )?(?:seen|heard|made|built|caught|counted)\b/,
  new RegExp('^(?:what|how|who|why|is|are|does|do|did|can|which)\\b(?: \\w+){0,4} your ' + THING + '\\b'), new RegExp('^(?:tell(?: me)? (?:something )?about|draw|i (?:really )?(?:like|love)) your ' + THING + '$'),
];
/** One sentence of a harmless kind, that does not tie the two of them together ("tell me" aside). */
function harmless(s) {
  s = s.replace(HELLO, '').replace(/ (?:please|too|today|then|now)$/, '').trim(); if (!s) return true;
  if (THEIRS.test(s) || KINDS[0].test(s) || KINDS[1].test(s)) return true;
  const rest = s.replace(/^(?:can you |could you )?(?:please )?tell me\b/, 'tell');
  if (YOU.test(rest) && !ABOUT_YOU.some((k) => k.test(s))) return false;
  return KINDS.some((k) => k.test(s)) && !/\b(?:we|us|our|ours|let|together)\b/.test(rest) && !(I.test(rest) && YOU.test(rest));
}
// What everybody asks first. Only these whole messages, word for word; their home and family stay closed.
const FIRST = /^(?:(?:hi|hello)[,!.]? )?(?:what is your (?:job|work)|do you have (?:a pet|any pets|an animal)|what is (?:the name of your (?:pet|moth|lampmoth|kite)|your (?:pet|moth|lampmoth|kite)(?:'s name| called))|who is your pet|where are we(?: now)?|what is this place(?: called)?)\??$/;
/** May this message go to a child? Only when every word is known, every sentence is of a harmless kind, and nothing in it is in doubt. */
export function mayHear(text) {
  const t = fold(text).replace(/\s+/g, ' ').trim(); if (FIRST.test(t.replace(/\bwhat's\b/, 'what is'))) return true;
  if (/[^\x20-\x7e…–—“”„«»¡¿]/.test(t) || /[¡¿@$|\\^~=<>{}[\]_*#%&+/]/.test(t)) return false;                 // other letters, signs for letters
  if (/[a-z]\d|\d[a-z]|\d{3}/.test(t) || /([a-z])\1\1/.test(t) || /(?:\b[a-hj-z]\b[^a-z]+){2}/.test(t.replace(/'[a-z]+/g, ''))) return false;     // l33t, looong, s p a c e d
  if (/[a-z][.,;:!?-]+[a-z]/.test(t.replace(/([a-z]{2})[-,;:.!?]([a-z]{2})/g, '$1 $2'))) return false;           // s.e.c.r.e.t
  const words = t.replace(/'/g, ' ').match(/[a-z]+/g) || [];
  if (!words.length || !words.every(known)) return false;
  const plain = t.replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  return !TOPICS.some((r) => r.test(plain)) && t.split(/[.!?;…]+/).map((s) => s.replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim()).every((s) => !s || harmless(s));
}
/** May this be said in a child's name? The whole reply is looked at before any of it is shown. */
const NOT_SAID = /\b(come (with|over|in|inside|to|tonight|visit|by|along|at|when)|(you|we) (can|could|may|should|will|must|might) (come|sleep|stay|visit|meet|hold|hug|touch|take me|go (together|alone))|i('| a)?m (all )?alone|i (sleep|live|stay|hide) (in|at|by|near|under|alone|behind|next)|my (bed\w*|room|house|home|parents|mother|father|mum|mom|dad|body|clothes)|meet me|follow me|visit me|with me|tonight|secrets?|(don'?t|won'?t|never) tell|kiss\w*|hug\w*|cuddl\w*|love you|marry|boyfriend|girlfriend|naked|undress\w*|sex\w*|kill\w*|blood\w*|drunk|wine|beer|ale)\b/i;
export const maySay = (text) => !NOT_SAID.test(fold(text));
