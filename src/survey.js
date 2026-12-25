import { cleanMessage } from './cleanMessage.js';

// Scale and re-encode on explicit paste/selection only. Camera metadata and
// original filenames never go to the server.
async function preview(file) {
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type) || file.size > 12*1024*1024) throw Error('Choose a PNG, JPEG or WebP under 12 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const ratio = Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
    canvas.width = Math.max(1,Math.round(bitmap.width*ratio));
    canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    for (const quality of [.85,.65,.45]) {
      const jpeg = canvas.toDataURL('image/jpeg',quality);
      if (jpeg.startsWith('data:image/jpeg;base64,') && jpeg.length <= 1000000) return jpeg;
    }
    throw Error('Image too large. Try cropping it first.');
  } finally { bitmap.close(); }
}

export function survey(host,G) {
  const real = G.sys.real?.surveyPoint?.();
  const {x,z} = G.player.pos;
  const place = real || {world:G.sys.homemade?.inside?'Home':'Dream Land',x:Math.round(x),z:Math.round(z)};
  host.innerHTML = `<form class="world-survey scroll">
    <h3>Help Lucas improve the world</h3>
    <div class="survey-location"><b>In-game location</b><span></span></div>
    <label>What are you reporting?
      <select name="topic"><option>World inaccuracy</option><option>Bug</option><option>Performance</option><option>Suggestion</option><option>Other</option></select>
    </label>
    <label>Place or landmark (optional)<input name="landmark" maxlength="160" placeholder="Building, street or area"></label>
    <label>Details<textarea required name="details" maxlength="4000" rows="4" placeholder="What did you see? What should be different?"></textarea></label>
    <div class="survey-images"></div>
    <div class="survey-tools"><button type="button" class="btn" name="add">Add images</button>
      <input type="file" multiple hidden accept="image/png,image/jpeg,image/webp">
      <span>Drop or paste here · Up to 3 images</span></div>
    <small>World inaccuracies go into Lucas’s repair queue. We review them a place at a time. Includes the game location above. Only the game team receives your report. Leave out personal information.</small>
    <div class="survey-tools survey-submit"><button class="btn gold" type="submit">Send feedback</button><span role="status"></span></div>
  </form>`;
  const form = host.querySelector('form'), fields = form.elements, images = [];
  const note = form.querySelector('[role=status]'), list = form.querySelector('.survey-images');
  const picker = form.querySelector('[type=file]'), send = form.querySelector('[type=submit]');
  const location = real ? 'World · '+real.lat.toFixed(6)+', '+real.lon.toFixed(6) : place.world+' · '+place.x+', '+place.z;
  form.querySelector('.survey-location span').textContent = location;
  let busy = false;
  function lock(value) {
    busy = value;
    for (const el of fields) el.disabled = value;
  }
  function draw() {
    list.replaceChildren();
    images.forEach((src,i)=>{
      const button=document.createElement('button'), img=new Image();
      button.type='button'; button.setAttribute('aria-label','Remove image '+(i+1));
      img.alt='Attachment '+(i+1); img.src=src;
      button.append(img,'×'); button.onclick=()=>{images.splice(i,1);draw();note.textContent='';};
      list.append(button);
    });
    fields.add.disabled=images.length>=3;
  }
  async function add(files) {
    if (busy || !files.length) return;
    const focus=document.activeElement;
    lock(true); note.textContent='Preparing images…';
    let error='';
    try {
      for(const file of files){
        if(images.length>=3){error='Maximum of 3 images.';break;}
        try { images.push(await preview(file)); }
        catch(e){error=e.name==='Error'?e.message:'Couldn’t read this image.';}
      }
    } finally {
      lock(false); draw(); note.textContent=error;
      if(form.contains(focus))focus.focus({preventScroll:true});
    }
  }
  fields.add.onclick=()=>picker.click();
  picker.onchange=()=>{const files=Array.from(picker.files);picker.value='';add(files);};
  form.ondragover=e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()};
  form.ondrop=e=>{e.preventDefault();add(Array.from(e.dataTransfer?.files||[]))};
  host.parentElement.onpaste=e=>{
    const files=Array.from(e.clipboardData?.files||[]).filter(f=>f.type.startsWith('image/'));
    if(!files.length)return;
    e.preventDefault();add(files);
  };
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
    const body=JSON.stringify({place,topic:fields.topic.value,landmark:landmark.value,details:details.value,images});
    lock(true); note.textContent='Sending…';
    try {
      const res=await fetch('/survey',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(20000)});
      if(res.status===429)throw Error('Please wait a few minutes and try again.');
      if(res.status===413)throw Error('Please remove an image and try again.');
      if(!res.ok || !(await res.json()).saved)throw Error('Couldn’t send. Please try again.');
      host.parentElement && (host.parentElement.onpaste=null);
      const confirmation=fields.topic.value==='World inaccuracy'?'Added to Lucas’s repair queue.':'Thank you. Your feedback was saved.';
      form.innerHTML='<h3 role="status">'+confirmation+'</h3><button type="button" class="btn gold" data-act="close">Back to menu</button>';
      form.querySelector('button').focus();
    } catch(e) {
      lock(false);draw();note.textContent=e.name==='Error'?e.message:'Connection interrupted. Please try again.';
      send.focus();
    }
  };
  fields.details.focus({preventScroll:true});
}
