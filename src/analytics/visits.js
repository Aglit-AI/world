// Dedicated page with no search terms, destination links, referrer or
// account information. Never start a tag just because the page was opened.
const id='G-C9YZ8Y8MJP', site='https://world.aglit.ai';
const reported=new Set();
function tag(){window.dataLayer.push(arguments)}
let running=false;
function start(){
  if(running)return;
  running=true;
  window.dataLayer=[];
  tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  tag('js',new Date());
  tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
    page_location:site+'/',page_title:'Aglitica',page_referrer:''});
  const script=document.createElement('script');
  script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.append(script);
}
// Recheck both opt-ins and the payload at the boundary. No arbitrary event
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
     typeof where!=='string'||!/^(?:[a-zA-Z0-9_/-]{1,54}\.js:[0-9]{1,6}|runtime|renderer|promise|page|boot|world|npc)$/.test(where))return;
  const description=reason+' '+where;
  if(incidents.has(description))return;
  incidents.add(description);start();
  tag('event',kind,{send_to:id,description,game_error:description,game_release:release,
    game_phase:phase,game_client:client,...(kind==='exception'?{fatal:phase==='boot'}:{})});
}
addEventListener('message',e=>{
  if(parent===window||e.source!==parent||location.origin!==site||e.origin!==site)return;
  if(Array.isArray(e.data?.faults)&&enabled('world.shareErrors.v1')){
    for(const row of e.data.faults.slice(0,8))incident(row);
  }
  if(!Array.isArray(e.data?.cities)||!enabled('world.shareGameCities.v1'))return;
  for(const city of e.data.cities){
    if(typeof city!=='string'||!/^[\p{L}\p{M} ,.’'()-]{1,100}$/u.test(city)||reported.has(city)||reported.size>=128)continue;
    start();reported.add(city);
    tag('event','game_city_visit',{game_city:city,send_to:id});
  }
});
