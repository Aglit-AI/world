// This document never imports the game or touches browser storage.
async function launch(){
  const hosted=location.origin==='https://world.dev.aglit.ai';
  if(window!==window.top||(!hosted&&location.origin!=='http://localhost:8801')||
     !('credentialless' in HTMLIFrameElement.prototype))return;
  const read=async path=>{
    const r=await fetch(path,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error('Dev unavailable');
    return r.json();
  };
  const [health,auth]=await Promise.all([read('/health'),read('/auth/status')]);
  if(!health.ok||!(/^[a-f0-9]{10}$/).test(health.version?.id)||
     auth.signedIn!==false)return;
  // The normal guest Play button also works on the team's Dev origin.
  // Never open a release, a host providing live inference or an account.
  if(hosted){
    if(health.voice?.live!==false||auth.available!==true)return;
  }else if(auth.preview!==true||auth.available!==false)return;
  // Real floor renderer in isolation. No WebGL, multiplayer, or saved position.
  const plan=new URLSearchParams(location.search).get('plan');
  if(plan){
    const src='/v/'+health.version.id+'/src/';
    const {indoorMap}=await import(src+'indoorMap.js');
    let plans;
    if(plan==='beckman')plans=(await import(src+'berkeley/beckmanPlan.js')).beckmanPlans;
    else if(plan==='doe')plans=(await import(src+'berkeley/libraryPlans.js')).plans;
    else if(plan==='denon'||plan==='deep-time')
      plans=(await import(src+'berkeley/galleryPlans.js')).galleryPlans.filter(f=>f.building===plan);
    if(!plans?.length)throw Error('Unknown floor plan');
    document.title='World · '+plan+' · '+health.version.id;
    document.body.style.cssText='margin:0;height:100dvh;--world-surface:#fff9ed;--world-ink:#193c3c;--world-gold:#eac464;--f-body:system-ui;--f-display:serif';
    document.body.replaceChildren();
    indoorMap(document.body,{name:plan,plans,id:plans[0].id,x:0,z:plan==='beckman'?21:0});
    return;
  }
  const frame=document.createElement('iframe');
  frame.credentialless=true;
  if(frame.credentialless!==true)return;
  frame.name='world-guest-qa';
  frame.title='World · artwork and interaction QA · published fits only';
  // New tabs do not inherit credentialless storage. Keep external navigation
  // (including Google Street View) out of the user's regular browser profile.
  // Hosted guest Play requires a native form submission for the age and privacy choices.
  frame.sandbox='allow-scripts allow-same-origin allow-pointer-lock'+(hosted?' allow-forms':'');
  frame.allow='fullscreen; gamepad';
  frame.style.cssText='position:fixed;inset:0;border:0;width:100%;height:100%';
  // Build a fresh URL. Never inherit invitations, identity or arbitrary flags.
  const query=new URLSearchParams(location.search),target=new URL('/',location.origin);
  for(const key of ['start','look']){
    const values=query.getAll(key);
    if(!values.length)continue;
    const pair=values[0].split(',');
    if(values.length!==1||pair.length!==2||
       !pair.every(v=>/^-?\d{1,3}(?:\.\d{1,12})?$/.test(v))||
       Math.abs(Number(pair[0]))>85||Math.abs(Number(pair[1]))>180){
      document.body.textContent='Invalid '+key+'. Use one decimal latitude,longitude pair within ±85 and ±180.';
      return;
    }
    target.searchParams.set(key,pair.join(','));
  }
  // Only use normal game cadence for a deliberate motion/performance review.
  if(query.get('qaRate')==='full')target.searchParams.set('qaRate','full');
  // Match day and night from the same isolated QA pose. Unix seconds only.
  const time=query.get('time');
  if(query.getAll('time').length===1&&/^\d{1,10}$/.test(time))target.searchParams.set('time',time);
  if(query.get('meter')==='1')target.searchParams.set('meter','1');
  const fps=query.get('fps');
  if(/^\d{2,3}$/.test(fps)&&Number(fps)>=10&&Number(fps)<=120)target.searchParams.set('fps',fps);
  for(const key of ['music','audio'])if(query.get(key)==='0')target.searchParams.set(key,'0');
  // The game checks language against its own catalog.
  const lang=query.get('lang');
  if(lang && /^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,2}$/i.test(lang))target.searchParams.set('lang',lang);
  if(!hosted&&location.hash==='#dev')target.hash='dev';
  frame.referrerPolicy='no-referrer';
  frame.src=target.href;
  document.body.replaceChildren(frame);
}
launch().catch(()=>{document.body.textContent='Local guest QA unavailable.'});
