// This document never imports the game or touches browser storage.
// Explicit top-level artist link only, never automatic in an ordinary visit.
// ?street=LAT,LON&heading=170.36&pitch=-5.72 (optionally &pano=ID)
// ?street=1&start=LAT,LON&look=LAT,LON  or  ?street=1&x=EAST&y=SOUTH
// Add &photo=1&pano=ID&fov=75 only for a known public contributor panorama.
// Local x,y are Berkeley campus metres from the Campanile. look is WGS84.
// https://developers.google.com/maps/documentation/urls/get-started
async function streetReview(q){
  const invalid=()=>{throw Error('Invalid Street View position or angle')};
  for(const k of ['street','start','x','y','look','heading','pitch','pano','photo','fov'])
    if(q.getAll(k).length>1)invalid();
  function decimal(v,min,max){
    if(!/^-?\d{1,5}(?:\.\d{1,12})?$/.test(v)||Number(v)<min||Number(v)>max)invalid();
    return Number(v);
  }
  function coordinates(value){
    const pair=value?.split(',');
    if(pair?.length!==2)invalid();
    return [decimal(pair[0],-90,90),decimal(pair[1],-180,180)];
  }
  const direct=q.get('street')!=='1',local=q.has('x')||q.has('y');
  if(Number(direct)+Number(local)+Number(q.has('start'))!==1)invalid();
  let point;
  if(local){
    const x=decimal(q.get('x'),-5000,5000),z=decimal(q.get('y'),-5000,5000);
    const {projection}=await import('./worlds/earth/geography/projection.js');
    point=projection().coords(x,z);
  }else point=coordinates(q.get(direct?'street':'start'));
  const url=new URL('https://www.google.com/maps/@?api=1&map_action=pano');
  url.searchParams.set('viewpoint',point.map(n=>n.toFixed(10)).join(','));
  if(q.has('look')){
    if(q.has('heading'))invalid();
    const [lat,lon]=coordinates(q.get('look')),rad=Math.PI/180;
    const a=point[0]*rad,b=lat*rad,d=(lon-point[1])*rad;
    const east=Math.cos(b)*Math.sin(d);
    const north=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d);
    if(Math.hypot(east,north)<1e-12)invalid();
    const bearing=(Math.atan2(east,north)/rad+360)%360;
    url.searchParams.set('heading',bearing.toFixed(5));
  }else if(q.has('heading'))url.searchParams.set('heading',decimal(q.get('heading'),-180,360));
  if(q.has('pitch'))url.searchParams.set('pitch',decimal(q.get('pitch'),-90,90));
  if(q.has('pano')){
    if(!/^[\w-]{1,256}$/.test(q.get('pano')))invalid();
    url.searchParams.set('pano',q.get('pano'));
  }
  let destination=url.href;
  if(q.has('photo')){
    if(q.get('photo')!=='1'||!q.has('pano'))invalid();
    const fov=q.has('fov')?decimal(q.get('fov'),10,100):75;
    const heading=Number(url.searchParams.get('heading')??0);
    // Contributor panoramas use Maps' shared 3a path. Here 90t is the
    // horizon. Never take a URL, path, thumbnail or data blob as input.
    const tilt=90-Number(url.searchParams.get('pitch')??0);
    const angle=n=>String(Number(n.toFixed(8)));
    const view=url.searchParams.get('viewpoint');
    destination='https://www.google.com/maps/@'+view+',3a,'+angle(fov)+'y,'+
      angle((heading+360)%360)+'h,'+angle(tilt)+'t/data=!3m4!1e1!3m2!1s'+q.get('pano')+'!2e10';
  }
  const policy=document.createElement('meta');
  policy.name='referrer';policy.content='no-referrer';
  document.head.append(policy);
  location.replace(destination);
}
async function launch(){
  const hosted=location.origin==='https://world.dev.aglit.ai';
  if(window!==window.top||(!hosted&&location.origin!=='http://localhost:8801'))return;
  const params=new URLSearchParams(location.search);
  const pins=params.getAll('qaVersion');
  if(pins.length&&(!hosted||params.has('plan')||params.has('street')||
     pins.length!==1||!/^(?:latest|[a-f0-9]{10})$/.test(pins[0]))){
    document.body.textContent='Use one qaVersion ID or latest for a hosted World Dev guest scene.';return;
  }
  if(params.has('street')){
    try{await streetReview(params)}
    catch{document.body.textContent='Invalid or unavailable Street View. Use street=LAT,LON and optional heading and pitch in degrees.'}
    return;
  }
  if(!('credentialless' in HTMLIFrameElement.prototype))return;
  const admission=pins.length?AbortSignal.timeout(10000):undefined;
  const read=async path=>{
    const r=await fetch(path,{signal:admission,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error('Dev unavailable');
    return r.json();
  };
  let health,auth;
  // Wait only before creating a fixed guest. No retries after a failed
  // identity check, fetch failure or navigation.
  for(let attempt=0;;attempt++){
    [health,auth]=await Promise.all([read('/health'),read('/auth/status')]);
    if(!health.ok||!(/^[a-f0-9]{10}$/).test(health.version?.id)||
       auth.signedIn!==false)return;
    // The normal guest Play button also works on the team's Dev origin.
    // Never open a release, a host providing live inference or an account.
    if(hosted){
      if(health.voice?.live!==false||auth.available!==true)return;
    }else if(auth.preview!==true||auth.available!==false)return;
    if(!pins.length||(!health.newerServerWaiting&&!(health.uptime<4)))break;
    if(attempt===3){
      document.body.textContent='Dev restart pending · guest not opened';return;
    }
    document.body.textContent='Waiting for World Dev before opening guest…';
    await new Promise(resolve=>setTimeout(resolve,2000));
  }
  // Real floor renderer in isolation. No WebGL, multiplayer, or saved position.
  const plan=new URLSearchParams(location.search).get('plan');
  if(plan){
    const src='/v/'+health.version.id+'/src/';
    const {indoorMap}=await import(src+'indoorMap.js');
    let plans;
    if(plan==='beckman')plans=(await import(src+'berkeley/beckmanPlan.js')).beckmanPlans;
    else if(plan==='starr')plans=(await import(src+'berkeley/starrPlan.js')).starrPlans;
    else if(plan==='mccone')plans=(await import(src+'berkeley/mcconePlan.js')).mcconePlans();
    else if(plan==='mlk')plans=(await import(src+'berkeley/mlkPlan.js')).unionPlans;
    else if(plan==='doe')plans=(await import(src+'berkeley/libraryPlans.js')).plans;
    else if(plan==='denon'||plan==='deep-time')
      plans=(await import(src+'berkeley/galleryPlans.js')).galleryPlans.filter(f=>f.building===plan);
    if(!plans?.length)throw Error('Unknown floor plan');
    document.title='World · '+plan+' · '+health.version.id;
    document.body.style.cssText='margin:0;height:100dvh;--world-surface:#fff9ed;--world-ink:#193c3c;--world-gold:#eac464;--f-body:system-ui;--f-display:serif';
    document.body.replaceChildren();
    if(plan==='mccone'){
      const site={name:'McCone Hall',plans,id:'G',room:'South entrance',x:0,z:0};
      if(new URLSearchParams(location.search).get('mini')==='1'){
        // Relative headings from the south sill. Draw only on demand.
        const {indoorMini}=await import(src+'submaps/mini.js');
        document.body.style.display='flex';
        document.body.style.flexWrap='wrap';
        for(const floor of plans){
          const button=document.createElement('button'),canvas=document.createElement('canvas');
          canvas.width=canvas.height=180;
          canvas.style.cssText='display:block;border-radius:50%';
          button.append(floor.id,canvas);
          document.body.append(button);
          let turn=0;
          function draw(){
            indoorMini(canvas.getContext('2d'),canvas.width,{...site,id:floor.id},turn*Math.PI/4);
          }
          button.onclick=()=>{turn=(turn+1)%8;draw()};
          draw();
        }
      }else indoorMap(document.body,site);
      return;
    }
    if(plan==='starr')indoorMap(document.body,{name:'C. V. Starr East Asian Library',plans,id:'3',x:0,z:0});
    else indoorMap(document.body,{name:plan,plans,id:plans[0].id,x:0,z:plan==='beckman'?21:0});
    return;
  }
  const frame=document.createElement('iframe');
  frame.credentialless=true;
  if(frame.credentialless!==true)return;
  frame.name='world-guest-qa';
  frame.title='World · artwork and interaction QA · published fits only';
  // New tabs do not inherit credentialless storage. Keep external navigation
  // (including Google Street View) out of the user's regular browser profile.
  // Without Dev mode, guest play still uses the native confirmation form.
  frame.sandbox='allow-scripts allow-same-origin allow-pointer-lock allow-forms';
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
  if(location.hash==='#dev'&&query.getAll('qaTitle').length===1&&query.get('qaTitle')==='minimal'&&
     (!hosted||query.get('qaRate')!=='full')){
    // Forward only the preview choice. The hosted frame never inherits #dev.
    target.searchParams.set('qaTitle','minimal');
    // Report browser visibility in the tab list without driving hidden frames.
    const title=document.title;
    const visibility=()=>{document.title=document.hidden?'World QA · hidden · frames paused':title};
    document.addEventListener('visibilitychange',visibility);
    visibility();
  }
  const devFlags=[...query].filter(([key])=>key.toLowerCase()==='dev');
  // Local guest previews can request Solo testing with #dev alone.
  // Explicit query flags take precedence, including an opt-out or duplicates.
  const localPreview=!hosted&&location.hash==='#dev'&&devFlags.length===0;
  if(localPreview||(devFlags.length===1&&['','1'].includes(devFlags[0][1])))target.searchParams.set('dev','1');
  if(location.origin==='http://localhost:8801'&&location.hash==='#dev'&&query.get('wallTrace')==='1')target.searchParams.set('wallTrace','1');
  if(location.origin==='http://localhost:8801'&&location.hash==='#dev'&&query.get('loadArea')==='1')target.searchParams.set('loadArea','1');
  const fps=query.get('fps');
  if(query.getAll('fps').length===1&&/^\d{1,3}$/.test(fps)&&Number(fps)>0&&Number(fps)<=120)
    target.searchParams.set('fps',Number(fps)<6?'6':fps);
  for(const key of ['music','audio'])if(query.get(key)==='0')target.searchParams.set(key,'0');
  // The game checks language against its own catalog.
  const lang=query.get('lang');
  if(lang && /^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,2}$/i.test(lang))target.searchParams.set('lang',lang);
  if(!hosted&&location.hash==='#dev')target.hash='dev';
  frame.referrerPolicy='no-referrer';
  if(pins.length){
    const id=health.version.id;
    if(pins[0]!=='latest'&&pins[0]!==id){
      document.body.textContent='QA '+pins[0]+' is no longer current. Start a separate comparison.';return;
    }
    // Keep the comparison ID on this launcher only. Navigate the same
    // current root as ordinary guests, then verify the actual frame.
    if(target.searchParams.get('dev')==='1')target.searchParams.set('qaFixed','1');
    frame.inert=true;
    const address=new URL(location.href);
    address.searchParams.set('qaVersion',id);
    history.replaceState(history.state,'',address);
    const path='/v/'+id+'/src/main.js';
    const notice=document.createElement('div');
    notice.style.cssText='position:fixed;top:0;left:0;right:0;z-index:1;text-align:center;background:#17172b;color:white;pointer-events:none';
    let generation=0,loaded=false,expired=false;
    function report(message){
      document.title='World QA · '+id+(message?' · '+message:'');
      frame.inert=!!message;
      notice.hidden=!message;
      notice.textContent='QA '+id+' · '+message;
    }
    let timer;
    async function verify(){
      clearTimeout(timer);
      const ticket=++generation;
      if(document.hidden){report('hidden · evidence paused');return}
      if(expired){report('missing scenery · stop review');return}
      if(!loaded){
        report('waiting for frame');
        timer=setTimeout(()=>report('frame load unfinished · evidence paused'),45000);
        return;
      }
      const until=performance.now()+8000;
      function reason(doc,win){
        if(!doc||!win)return 'frame inaccessible · stop review';
        if(frame.credentialless!==true||win.credentialless!==true)
          return 'credentialless isolation failed · stop review';
        const entry=doc.getElementById('world-entry');
        if(!entry)return 'entry script missing · stop review';
        if(entry.src!==location.origin+path){
          const actual=new URL(entry.src);
          const parts=actual.pathname.split('/');
          if(actual.origin===location.origin&&parts[1]==='v'&&/^[a-f0-9]{10}$/.test(parts[2])&&
             actual.pathname==='/v/'+parts[2]+'/src/main.js'&&parts[2]!==id)
            return 'entry build '+parts[2]+' differs · stop review';
          return 'unexpected entry URL · stop review';
        }
        // The entry element can be present even if its module graph failed.
        if(win.__bootErr)return 'game file failed to load · stop review';
        if(doc.getElementById('boot-stuck'))return 'boot stalled · evidence paused';
        if(win.worldPreview?.guestQA===undefined)return 'pending';
        if(win.worldPreview.guestQA!==true)return 'guest isolation failed · stop review';
        return '';
      }
      async function check(){
        if(ticket!==generation)return;
        try{
          const doc=frame.contentDocument,win=frame.contentWindow;
          const issue=reason(doc,win);
          if(issue==='pending'){
            if(performance.now()>=until){report('guest boot unfinished · evidence paused');return}
            report('waiting for guest boot');
            timer=setTimeout(check,250);
            return;
          }
          if(issue){report(issue);return}
          win.addEventListener('world:missing-scenery',onMissing);
          report('checking source version');
          const response=await fetch(path,{method:'HEAD',cache:'no-store',credentials:'omit',
            signal:AbortSignal.timeout(8000),redirect:'error',referrerPolicy:'no-referrer'});
          if(ticket!==generation)return;
          if(doc!==frame.contentDocument){report('frame changed · evidence paused');return}
          const after=reason(doc,win);
          if(after){report(after==='pending'?'guest boot unfinished · evidence paused':after);return}
          const version=response.headers.get('X-World-Version');
          if(!response.ok||!version){report('source unavailable · evidence paused');return}
          report(version===id?'':'source version differs · stop review');
        }catch{
          if(ticket===generation)report('verification unavailable · evidence paused');
        }
      }
      await check();
    }
    function onMissing(){expired=true;void verify()}
    document.addEventListener('visibilitychange',verify);
    frame.addEventListener('load',()=>{loaded=true;void verify()});
    frame.src=target.href;
    document.body.replaceChildren(frame,notice);
    void verify();
    return;
  }
  frame.src=target.href;
  document.body.replaceChildren(frame);
}
launch().catch(()=>{document.body.textContent='Local guest QA unavailable.'});
