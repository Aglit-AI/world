// A private, single-turn NPC conversation. No socket, shared chat history,
// peer positions, device coordinates or attachment data enter this path.
import { available, generate } from '../talk/device.js';
import { t } from '../i18n.js';
import { needsCare, CARE_LINE } from '../talk/care.js';
import { cleanMessage } from '../cleanMessage.js';
import { locationForFeedback } from '../survey.js';

const post=(path,body,ms=10000)=>fetch(path,{method:'POST',credentials:'same-origin',
  headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(ms)});

const thanks = "Only thank the player for their feedback and say we'll work on it. One sentence. No advice or deadlines.";
const guide = "Answer briefly. Never claim to perform actions. For help, give one clear next step. If unsure, ask a short question. Don't invent game features.";

async function answer(text, instruction, nearby, timeoutMs) {
  if (!available()) return;
  try {
    const result = await generate('You are Lucas, a friendly World game guide. Reply in the player’s language. Keep it family-friendly. ' +
      instruction + '\n' + JSON.stringify({ nearby, text }), timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined);
    return cleanMessage(result.slice(0, 420));
  } catch { /* Feedback receipts work without AI. */ }
}

export function isReport(text){
  const line=text.trim().replace(/\s+/g,' ');
  if(/\b(?:fix(?:es|ing)?|not working|doesn['’]?t work|broken|incorrect|inaccurate|missing|wrong|misplaced|floating|bug|glitch|should be|doesn['’]?t (?:look|match|belong|exist)|report)\b/i.test(line))return true;
  if(/^(?:(?:can|could|would) you )?(?:(?:please|kindly) )?(?:add|remove|change|replace|repair|move|restore|correct|update|repaint|rename)\s+\S/i.test(line))return true;
  // Descriptions like "the church roof is red, not gray" are corrections.
  return /\b(?:is|are|has|have|looks?|should have)\b.{1,72}(?:,? (?:not|instead of|rather than) |,? but (?:it|they|here|in game)\b)/i.test(line)
    || /\b(?:should(?:n['’]?t| not) be|should have|too (?:tall|short|wide|narrow|high|low|steep|big|small)|isn['’]?t here|aren['’]?t here)\b/i.test(line);
}

const acknowledgments = [
  () => t('chat.lucasThanks', 'Thanks for sharing! I’ve saved your feedback for the World team.'),
  () => t('chat.lucasNoted', 'Got it! I’ve added your note to the team’s feedback list.'),
  () => t('chat.lucasHeard', 'Thanks for helping us improve World! Your message is saved.'),
  () => t('chat.lucasSaved', 'I’ve saved that for the team. Thanks for taking the time to write!')
];
let nextReply = Math.floor(Math.random() * acknowledgments.length);

export async function askLucas(G,text,waypoints,notify,place=locationForFeedback(G),mapReport=false,explicitFeedback=false){
  if(needsCare(text)){notify(CARE_LINE);return}
  const issue=/^There is a problem with (.+?)\. The issue is:/i.exec(text);
  const report=mapReport||!!issue||isReport(text);
  const nearby=mapReport || place.world==='Space' ? [place.site,place.body].filter(Boolean) :
    (place.world==='World' ? G.sys.real?.guidePlaces?.() : null) ?? waypoints
    .filter(w=>Math.hypot(w.x-place.x,w.z-place.z)<400 && place.world==='Dream Land')
    .sort((a,b)=>Math.hypot(a.x-place.x,a.z-place.z)-Math.hypot(b.x-place.x,b.z-place.z))
    .slice(0,4).map(w=>w.name);
  const feedback = /\b(?:feedback|suggestions?|i wish|i(?:['’]d| would) (?:like|love) (?:it if|to see)|it would be (?:great|nice|cool)|you should|we need|please consider|sugerencias?|me gustaría|sería genial)\b/i.test(text)
    || /^(?:i (?:really )?(?:love|like|dislike|hate)|me encanta|me gusta|no me gusta)\s/i.test(text);
  if (!report && !feedback && !explicitFeedback) {
    const result = await answer(text, guide, nearby);
    notify('Lucas · ' + (result || t('talk.failed', 'No reply. Try again.')));
    return;
  }
  const topic=report?'World inaccuracy':'Suggestion';
  const save=post('/survey',{lucas:true,place,topic,
    landmark:String(issue?.[1]||nearby[0]||'').slice(0,160),details:cleanMessage(text),images:[]},20000)
    .then(async r=>r.status===201&&(await r.json()).saved===true).catch(()=>false);
  const saved=await save;
  if(!saved)throw Error('Survey save unconfirmed');
  // An @Lucas mention is saved even when the player is just asking for help.
  const knownFeedback = report || feedback;
  const instruction = knownFeedback ? thanks : 'For game feedback: ' + thanks + ' Otherwise: ' + guide;
  const result = await answer(text, instruction, knownFeedback ? undefined : nearby, 10000);
  if (result) return notify('Lucas · ' + result);
  notify('Lucas · ' + acknowledgments[nextReply]());
  // The initial index is uniform. Pick one of the other receipts each time.
  nextReply = (nextReply + 1 + Math.floor(Math.random() * (acknowledgments.length - 1))) % acknowledgments.length;
}
