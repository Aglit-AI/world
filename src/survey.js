import { cleanMessage } from './cleanMessage.js';

export function locationForFeedback(G) {
  const {x,z} = G.player.pos;
  return G.sys.real?.surveyPoint?.() || {world:G.sys.homemade?.inside?'Home':'Dream Land',x:Math.round(x),z:Math.round(z)};
}

export function survey(host,G) {
  const place = locationForFeedback(G);
  const real = place.world === 'World' ? place : null;
  host.innerHTML = `<form class="world-survey scroll">
    <h3>Help Lucas improve the world</h3>
    <div class="survey-location"><b>In-game location</b><span></span></div>
    <label>What are you reporting?
      <select name="topic"><option>World inaccuracy</option><option>Bug</option><option>Performance</option><option>Suggestion</option><option>Other</option></select>
    </label>
    <label>Place or landmark (optional)<input name="landmark" maxlength="160" placeholder="Building, street or area"></label>
    <label>Details<textarea required name="details" maxlength="4000" rows="4" placeholder="What did you see? What should be different?"></textarea></label>
    <small>World inaccuracies go into Lucas’s repair queue. We review them a place at a time. Includes the game location above. Only the game team receives your report. Leave out personal information.</small>
    <div class="survey-tools survey-submit"><button class="btn gold" type="submit">Send feedback</button><span role="status"></span></div>
  </form>`;
  const form = host.querySelector('form'), fields = form.elements;
  const note = form.querySelector('[role=status]'), send = form.querySelector('[type=submit]');
  const location = real ? 'World · '+real.lat.toFixed(6)+', '+real.lon.toFixed(6) : place.world+' · '+place.x+', '+place.z;
  form.querySelector('.survey-location span').textContent = location;
  let busy = false;
  function lock(value) {
    busy = value;
    for (const el of fields) el.disabled = value;
  }
  form.ondragover=form.ondrop=e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()};
  form.onkeydown=e=>{
    if(e.key==='Enter' && (e.metaKey||e.ctrlKey) && !e.isComposing && !e.repeat){
      e.preventDefault();form.requestSubmit();
    }
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(busy)return;
    const details=fields.details, landmark=fields.landmark;
    details.value=cleanMessage(details.value.trim());
    landmark.value=cleanMessage(landmark.value.trim());
    if(!details.value){details.focus();note.textContent='Please describe the issue.';return;}
    const body=JSON.stringify({place,topic:fields.topic.value,landmark:landmark.value,details:details.value,images:[]});
    lock(true); note.textContent='Sending…';
    try {
      const res=await fetch('/survey',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(20000)});
      if(res.status===429)throw Error('Please wait a few minutes and try again.');
      if(res.status===413)throw Error('Please shorten the description.');
      if(!res.ok || !(await res.json()).saved)throw Error('Couldn’t send. Please try again.');
      const confirmation=fields.topic.value==='World inaccuracy'?'Added to Lucas’s repair queue.':'Thank you. Your feedback was saved.';
      form.innerHTML='<h3 role="status">'+confirmation+'</h3><button type="button" class="btn gold" data-act="close">Back to menu</button>';
      form.querySelector('button').focus();
    } catch(e) {
      lock(false);note.textContent=e.name==='Error'?e.message:'Connection interrupted. Please try again.';
      send.focus();
    }
  };
  fields.details.focus({preventScroll:true});
}
