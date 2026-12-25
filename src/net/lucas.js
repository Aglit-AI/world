// A private, single-turn NPC conversation. No socket, shared chat history,
// peer positions, device coordinates or attachment data enter this path.
import { needsCare, CARE_LINE } from '../talk/care.js';
import { cleanMessage } from '../cleanMessage.js';
import { locationForFeedback } from '../survey.js';

const post=(path,body,ms=10000)=>fetch(path,{method:'POST',credentials:'same-origin',
  headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(ms)});

async function answer(text, nearby, report){
  let talk;
  try {
    const open=await post('/voice/open',{who:'lucas_npc'});
    if(!open.ok)return;
    talk=(await open.json()).talk;
    if(!talk)return;
    const r=await post('/voice/say',{talk,text,guide:{nearby,report}},85000);
    if(!r.ok)return;
    let last='',end='';
    for(const line of (await r.text()).split('\n')){
      if(!line)continue;
      const event=JSON.parse(line);
      if(event.care)return CARE_LINE;
      if(typeof event.text==='string')last=event.text;
      if(event.end)end=event.end;
    }
    if(end==='refused')return 'I can help with places and map fixes. Can you ask another way?';
    if(end==='ok'&&last)return cleanMessage(last.slice(0,420));
  } catch { /* A busy or offline model must never lose an accepted report. */ }
  finally { if(talk)post('/voice/end',{talk}).catch(()=>{}); }
}

export function isReport(text){
  const line=text.trim().replace(/\s+/g,' ');
  if(/\b(?:fix(?:es|ing)?|broken|incorrect|inaccurate|missing|wrong|misplaced|floating|bug|glitch|should be|doesn['’]?t (?:look|match|belong|exist)|report)\b/i.test(line))return true;
  if(/^(?:(?:can|could|would) you )?(?:(?:please|kindly) )?(?:add|remove|change|replace|repair|move|restore|correct|update|repaint|rename)\s+\S/i.test(line))return true;
  // Descriptions like "the church roof is red, not gray" are corrections.
  return /\b(?:is|are|has|have|looks?|should have)\b.{1,72}(?:,? (?:not|instead of|rather than) |,? but (?:it|they|here|in game)\b)/i.test(line)
    || /\b(?:should(?:n['’]?t| not) be|should have|too (?:tall|short|wide|narrow|high|low|steep|big|small)|isn['’]?t here|aren['’]?t here)\b/i.test(line);
}

export async function askLucas(G,text,waypoints,notify){
  if(needsCare(text)){notify(CARE_LINE);return}
  const report=isReport(text),place=locationForFeedback(G);
  const nearby=G.sys.real?.guidePlaces?.() ?? waypoints
    .filter(w=>Math.hypot(w.x-place.x,w.z-place.z)<400 && place.world==='Dream Land')
    .sort((a,b)=>Math.hypot(a.x-place.x,a.z-place.z)-Math.hypot(b.x-place.x,b.z-place.z))
    .slice(0,4).map(w=>w.name);
  const save=post('/survey',{place,topic:report?'World inaccuracy':'Lucas question',
    landmark:nearby[0]||'',details:cleanMessage(text),images:[]})
    .then(async r=>r.status===201&&(await r.json()).saved===true).catch(()=>false);
  const reply=answer(text,nearby,report);
  const saved=await save;
  notify(saved?(report?'Added to Lucas’s repair queue.':'Question saved with your in-game location.')
    :'Couldn’t confirm saving your message. You can try again.');
  const result=await reply;
  if(result)notify('Lucas · '+result);
  else if(!report)notify(nearby.length?'Nearby · '+nearby.slice(0,2).join(' · ')+' (Lucas is offline)':'Lucas is offline. Try again in a moment.');
}
