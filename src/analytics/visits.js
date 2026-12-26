// Dedicated page with no search terms, destination links, referrer or
// account information. Never start a tag just because the page was opened.
const id='G-C9YZ8Y8MJP', site='https://world.aglit.ai';
const reported=new Set();
function notify(status){parent.postMessage({worldReportsV2:status},site)}
function tag(){window.dataLayer.push(arguments)}
let running=false,pageReported=false;
function start(){
  if(running)return;
  running=true;
  window.dataLayer=[];
  // Only reachable after a valid report and a fresh, category-specific
  // cookie opt-in. No tag, page view or denied-storage ping before then.
  tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  tag('js',new Date());
  tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
    cookie_prefix:'__Host-worldga',cookie_domain:'none',cookie_path:'/',cookie_expires:0,
    cookie_flags:'Secure;SameSite=Strict',page_location:site+'/',page_title:'Aglitica',page_referrer:''});
  const script=document.createElement('script');
  script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  script.onload=()=>notify('loaded');
  script.onerror=()=>notify('unavailable');
  document.head.append(script);
}
// Recheck category opt-ins and the payload at the boundary. No arbitrary event
// names, URLs, raw exception strings, stacks, identifiers or location data.
const incidents=new Set();
function enabled(key){try{return localStorage.getItem(key)==='yes'}catch{return false}}
function incident(row){
  if(!row||incidents.size>=8)return;
  const {kind,reason,where,release,phase,client}=row;
  if(!['exception','graphics_lost','play_interrupted'].includes(kind)||
     !['Error','TypeError','RangeError','ReferenceError','SyntaxError','SecurityError','QuotaExceededError','NetworkError','AbortError','OutOfMemory','InvalidStateError','WebGL','Discarded','UncleanExit','Unknown'].includes(reason)||
     !['boot','title','earth','dream','menu','background','graphics','loading'].includes(phase)||
     !['iphone_chrome','iphone_safari','iphone_other','ipad','android','desktop'].includes(client)||
     typeof release!=='string'||!/^[a-f0-9]{12}$/.test(release)||
     typeof where!=='string'||!/^(?:[a-zA-Z0-9_/-]{1,54}\.js:[0-9]{1,6}|runtime|renderer|promise|page|boot|world|npc|peer|welcome|network)$/.test(where))return;
  const description=reason+' '+where;
  if(incidents.has(description))return;
  incidents.add(description);start();
  tag('event',kind,{send_to:id,description,game_error:description,game_release:release,
    game_phase:phase,game_client:client,...(kind==='exception'?{fatal:phase==='boot'}:{})});
}
addEventListener('message',e=>{
  if(parent===window||e.source!==parent||location.origin!==site||e.origin!==site)return;
  const reports=e.data?.worldReportsV2;
  if(reports?.page===true&&!pageReported&&enabled('world.sharePageViews.v1')){
    pageReported=true;
    start();
    tag('event','page_view',{send_to:id,page_location:site+'/',page_title:'Aglitica',page_referrer:''});
  }
  if(Array.isArray(reports?.faults)&&enabled('world.shareErrors.v2')){
    for(const row of reports.faults.slice(0,8))incident(row);
  }
  if(!Array.isArray(reports?.cities)||!enabled('world.shareGameCities.v2'))return;
  for(const city of reports.cities){
    if(typeof city!=='string'||!/^[\p{L}\p{M} ,.’'()-]{1,100}$/u.test(city)||reported.has(city)||reported.size>=128)continue;
    start();reported.add(city);
    tag('event','game_city_visit',{game_city:city,send_to:id});
  }
});
if(parent!==window&&location.origin===site)notify('ready');
