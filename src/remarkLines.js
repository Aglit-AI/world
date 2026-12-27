// Local ambient dialogue. The shuffle bags hold template indices only.
// No inventory events, account history, network calls or saved remarks.
const lines={
  wild:[
    "Whoa, it’s {a}!",
    "Oh, cool! {A}!",
    "Look, {a}!",
    "Wait… is that {a}?",
    "Shh, there’s {a} right there.",
    "{A}! Right here!",
    "Hey, I see {a}!",
    "Oh, hello there, {name}.",
    "{A} this close? Wow.",
    "Is that really {a}?",
    "There’s {a} over there.",
    "Psst. See that {name}?",
    "I almost missed that {name}.",
    "{A}! Where’s my camera?",
    "That {name} just made my day.",
    "I could watch that {name} all day.",
    "Think that {name} can see us?",
    "Have you seen {a} before?",
    "What’s that {name} up to?",
    "I wonder where that {name} lives.",
    "That {name} has the right idea.",
    "You spotted that {name} too?",
    "Oh! {A} in plain sight.",
    "Check out that {name}!",
    "I’d love a photo of that {name}.",
    "Quick, {a}! Look over there!",
    "What a beautiful {name}.",
    "I bet that {name} noticed us first.",
    "That {name} is quite a sight.",
    "Fancy meeting {a} here.",
    "Hi, {name}! Don’t mind me.",
    "Easy now. Give that {name} room.",
    "{A}! I should sketch this.",
    "Where did that {name} come from?",
    "How far can {a} travel?",
    "Does that {name} have a name?",
    "I wonder what {a} eats.",
    "That {name} looks right at home.",
    "Good spot for {a}, huh?",
    "{A}! Glad I slowed down.",
    "What would you call that {name}?",
    "I wasn’t expecting {a} today.",
    "One quiet moment and… {a}!",
    "{A}! Let’s stay back a bit.",
    "Anyone else see that {name}?",
    "I’d take the long way for {a}.",
    "{A}! Lucky us.",
    "{A}… now that’s a good find.",
    "{A}! Better than a postcard.",
    "That’s the biggest {name} I’ve ever seen!"
  ],
  pet:[
    "Hey, {name}!",
    "Well, hello, {name}.",
    "{name}! What a great name.",
    "Aww, hi, {name}!",
    "How’s it going, {name}?",
    "{name}, you’re adorable.",
    "I’d share my bench with {name}.",
    "{name}, want to be friends?",
    "Is {name} always this cute?",
    "{name}! Look this way!",
    "{name} looks ready for an adventure.",
    "Good to see you, {name}!",
    "Somebody say hi to {name} for me.",
    "{name} has fans over here!",
    "I bet {name} knows all the shortcuts.",
    "Oh, {name}! You made me smile."
  ],
  gear:[
    "I like your {gear}!",
    "Where did you get your {gear}?",
    "Nice choice. Love the {gear}.",
    "Your {gear} caught my eye.",
    "Can I get a closer look at your {gear}?",
    "That outfit really works with the {gear}.",
    "Your {gear} looks great up close.",
    "Now I want something like your {gear}.",
    "Your {gear} really stands out.",
    "I love what you’ve done with the {gear}."
  ],
  dressed:[
    "Looking good, {name}! Love the {gear}.",
    "{name}, love the {gear}!",
    "Did {name} pick out the {gear}?",
    "{name} and the {gear}. Perfect.",
    "Look at {name} in the {gear}!",
    "{name}, where did you get the {gear}?"
  ]
};
const bags=new Map();
export function remark(kind,values,translate){
  const pool=lines[kind];
  if(!pool)return '';
  let bag=bags.get(kind);
  if(!bag?.length){
    bag=pool.map((_,i)=>i);
    for(let k=bag.length-1;k>0;k--){
      const j=Math.floor(Math.random()*(k+1));
      [bag[k],bag[j]]=[bag[j],bag[k]];
    }
    const last=bags.get(kind)?.last;
    if(bag[bag.length-1]===last)bag.unshift(bag.pop());
    bags.set(kind,bag);
  }
  const i=bag.last=bag.pop();
  const {name}=values;
  if(kind==='wild'){
    const vowel=/^(?:[aeio]|u(?!ni|se)|honest|hour)/i.test(name);
    values={...values,a:(vowel?'an ':'a ')+name,A:(vowel?'An ':'A ')+name};
  }
  return translate('notice.'+kind+'.'+i,pool[i],values);
}
