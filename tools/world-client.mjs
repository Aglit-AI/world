import {tools,validate} from './world-tools.mjs';

// This page owns a disposable guest. Never attach to an existing player tab.
const key = location.hash.slice(1);
if (window !== top || location.origin !== 'http://localhost:8801' || !/^[a-f0-9]{32}$/.test(key))
  throw Error('Open the link printed by world-control');
const url = new URL('/dev/world-agent',location.origin);
for (const field of ['start','look','fps','lang']) {
  const value = new URLSearchParams(location.search).get(field);
  if (value) url.searchParams.set(field,value);
}
url.searchParams.set('dev','1');
url.searchParams.set('audio','0');
url.hash = 'dev';
history.replaceState(null,'',url);
await import('/src/guestQA.js');

const messages = [];
let pending = 0, sequence = 0;
const threadKey = crypto.randomUUID();
const display = m => m.role + (m.request ? ' #' + m.request : '') + ' · ' + m.text;
function append(role,text,request) {
  const row = {role,request,text:text.slice(0,8000)};
  messages.push(row);
  if (messages.length > 40) messages.shift();
  let log = document.getElementById('world-agent-log');
  if (!log) {
    log = document.createElement('output');
    log.id = 'world-agent-log';
    log.style.cssText = 'position:fixed;bottom:10px;left:10px;max-width:42ch;max-height:20vh;overflow:auto;background:#101927ee;color:white;padding:8px;white-space:pre-wrap;overflow-wrap:anywhere';
    document.body.append(log);
  }
  log.textContent = messages.slice(-3).map(display).join('\n');
  log.scrollTop = log.scrollHeight;
  return row;
}

function guest() {
  const frame = document.querySelector('iframe[name="world-guest-qa"]');
  const win = frame?.contentWindow;
  if (!frame?.credentialless || !win?.credentialless || !win.worldPreview?.guestQA ||
      !win.document.querySelector('#dev-version[data-local-agent]') || !win.__game || !win.__dbg)
    throw Error('Isolated Solo preview is not ready');
  const G = win.__game;
  if (G.sys.net || G.sys.space) throw Error('This tool requires a grounded Solo preview');
  return {win,G};
}

const radians = Math.PI / 180;
function describe(it) {
  if (!it) return null;
  return {id:String(it.id ?? it.ref ?? it.kind),kind:it.kind,label:it.label ?? it.def?.name,
    prompt:it.prompt,x:it.x,y:it.y,z:it.z};
}

function state(win,G) {
  const camera = G.three.camera, forward = camera.getWorldDirection(camera.position.clone());
  const {x,y,z} = G.player.pos;
  return {
    mode:G.mode, entering:!!G.sys.enteringWorld, hidden:document.hidden, frame:G.time.frame,
    version:win.document.getElementById('dev-version').dataset.revision,
    place:{...G.sys.real?.surveyPoint?.(),x,y,z}, position:camera.position.toArray(),
    direction:forward.toArray(), heading:(Math.atan2(forward.x,-forward.z)/radians+360)%360,
    pitch:G.cam.pitch/radians, fov:camera.fov, aspect:camera.aspect,
    nearbyPlaces:G.mode === 'play' ? G.sys.real?.guidePlaces?.() : [],
    focus:describe(G.focus), choices:G.focusChoices.slice(0,12).map(describe)
  };
}

function visible(G,radius) {
  const camera = G.three.camera, point = camera.position.clone(), result = [];
  camera.updateMatrixWorld();
  for (const list of [G.interactables,G.npcs,G.enemies]) for (const item of list) {
    if (item.enabled === false || item.visible === false || item.removed || item.alive === false) continue;
    const {x,y,z} = item.pos || item;
    if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
    const distance = Math.hypot(x-G.player.pos.x,z-G.player.pos.z);
    if (distance > radius) continue;
    point.set(x,(Number.isFinite(y)?y:G.player.pos.y)+1,z).project(camera);
    if (Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z)) <= 1)
      result.push({...describe(item),x,y,z,distance,screen:[(1+point.x)/2,(1-point.y)/2]});
  }
  return result.sort((a,b)=>a.distance-b.distance).slice(0,50);
}

async function dispatch(message,view,screenshot,request) {
  pending++;
  try {
    const response = await fetch('/dev/aglit',{method:'POST',redirect:'error',credentials:'omit',
      headers:{'Content-Type':'application/json','X-World-Agent':'1'},body:JSON.stringify({message,view,screenshot,threadKey})});
    if (!response.ok) throw Error();
    let buffer = '', last;
    for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        const event = JSON.parse(line);
        if (event.continued) return;
        if (event.final && last) {
          last.role = 'final';
          const log = document.getElementById('world-agent-log');
          if (log) log.textContent = messages.slice(-3).map(display).join('\n');
          return;
        }
        if (typeof event.text !== 'string') throw Error();
        last = append('Aglit',event.text,request);
      }
    }
    throw Error();
  } catch { append('error','Check the Staging chat before retrying.',request); }
  finally { pending--; }
}

function capture(win,G,sending=false) {
  // Manual steps render the isolated guest when Chrome pauses animation frames.
  const canvas = G.three.canvas, image = document.createElement('canvas');
  const scale = Math.min(1,(sending?640:960)/canvas.width,(sending?384:720)/canvas.height);
  image.width = canvas.width*scale;
  image.height = canvas.height*scale;
  const ctx = image.getContext('2d');
  // Read in the render task, before WebGL discards the drawing buffer.
  for (let i=0;i<4;i++) {
    win.__dbg.step(1,1/30);
    ctx.drawImage(canvas,0,0,image.width,image.height);
    const data = ctx.getImageData(0,0,image.width,image.height).data;
    if (data.some((v,j)=>j%4 !== 3 && v > 8)) return image.toDataURL('image/jpeg',sending ? .72 : .86).split(',')[1];
  }
  throw Error('No rendered frame yet');
}

function control(name,args,allowChat) {
  validate(name,args);
  if (name === 'get_chat_history') return {messages,pending:pending>0};
  const {win,G} = guest();
  if (name === 'get_player_state') return state(win,G);
  if (name === 'start_play') {
    if (G.mode !== 'title' || G.sys.enteringWorld || win.document.querySelector('dialog[open]'))
      throw Error('Wait for the Play screen without a modal');
    const button = win.document.querySelector('button[data-act="local"]:not(:disabled)');
    if (!button || !button.getClientRects().length) throw Error('Solo Play is not ready');
    button.click();
    return {requested:true};
  }
  if (name === 'send_message') {
    const message = args.message.trim();
    const direct = /^@aglit(?:[,:]|\s|$)/i.test(message);
    let request;
    if (direct) {
      const body = message.slice(6).replace(/^[,:]?\s*/,'');
      if (!allowChat || !body || G.mode !== 'play')
        throw Error('Use a nonempty request in a chat-enabled local CLI preview during play');
      // Render before sampling the camera so the pose matches the attached frame.
      let screenshot;
      try {
        const jpeg = capture(win,G,true);
        if (jpeg.length <= 341336) screenshot = jpeg;
      } catch { /* location alone still works */ }
      const view = state(win,G);
      request = ++sequence;
      dispatch(body,{place:view.place,position:view.position,direction:view.direction,
        fov:view.fov,aspect:view.aspect,version:view.version},screenshot,request);
    }
    append('QA',message,request);
    return {destination:direct?'Aglit':'preview',request,pending:pending>0};
  }
  if (name === 'get_visible_objects') return visible(G,args.radius ?? 80);
  if (G.mode !== 'play' || G.uiHold || G.sys.enteringWorld || win.document.querySelector('dialog[open]'))
    throw Error('Return to active Solo play first');
  if (name === 'interact') {
    if (!G.focus?.enabled || describe(G.focus).id !== args.id) throw Error('Focus has changed');
    return {used:!!G.sys.quests.interact(),mode:G.mode};
  }
  const {x,z,heading,pitch} = args, p = G.player.pos;
  if (name === 'teleport') {
    if (G.player.ride || G.player.seat || G.player.deck || !win.__core.inWorld(x,z,3) ||
        (G.sys.real && !Number.isFinite(G.sys.real.footHeight(x,z))))
      throw Error('Select ground in the loaded area while on foot');
    G.sys.player.teleport(x,z,heading === undefined ? G.cam.yaw : (180-heading)*radians);
  } else if (name === 'look_at') {
    if (x === p.x && z === p.z) throw Error('Target coincides with player');
    G.cam.yaw = heading === undefined ? Math.atan2(x-p.x,z-p.z) : (180-heading)*radians;
    if (pitch !== undefined) G.cam.pitch = pitch*radians;
  } else throw Error('Unknown tool');
  win.__dbg.step(2,1/60);
  return state(win,G);
}

function execute(name,args,allowChat=false) {
  try {
    if (name === 'capture_view') {
      validate(name,args);
      const {win,G} = guest();
      return {content:[{type:'image',mimeType:'image/jpeg',data:capture(win,G)}]};
    }
    const value = control(name,args,allowChat);
    return {content:[{type:'text',text:JSON.stringify(value)}]};
  } catch (error) {
    return {isError:true,content:[{type:'text',text:error.message}]};
  }
}

const host = navigator.modelContext || window.toolManager;
if (host?.registerTool) for (const tool of tools) {
  const {name,description,inputSchema} = tool;
  try {
    host.registerTool({name:'world_'+name,description,inputSchema,
      naturalLanguageProperties:{description,inputSchema},
      execute:async args=>execute(name,args ?? {})});
  } catch (error) { console.warn('World WebMCP',name,error.message); }
}

// The wrapper polls, never the read-only game frame. Lost commands are not retried.
async function poll() {
  let body = {};
  while (true) {
    try {
      const res = await fetch('/dev/world-tab',{method:'POST',credentials:'omit',redirect:'error',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(body)});
      body = {};
      if (res.status === 204) continue;
      if (!res.ok) throw Error();
      const {ticket,name,args,allowChat} = await res.json();
      body = {ticket,result:execute(name,args,allowChat)};
    } catch {
      body = {};
      await new Promise(resolve=>setTimeout(resolve,1500));
    }
  }
}
void poll();

