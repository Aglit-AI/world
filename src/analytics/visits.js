// Dedicated page with no search terms, destination links, referrer or
// account information. Never start a tag just because the page was opened.
const id='G-C9YZ8Y8MJP', site='https://world.aglit.ai';
const reported=new Set();
function tag(){window.dataLayer.push(arguments)}
function start(){
  window.dataLayer=[];
  tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  tag('js',new Date());
  tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
    page_location:site+'/',page_title:'Aglitica',page_referrer:''});
  const script=document.createElement('script');
  script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.append(script);
}
addEventListener('message',e=>{
  if(parent===window||e.source!==parent||location.origin!==site||e.origin!==site||!Array.isArray(e.data?.cities))return;
  for(const city of e.data.cities){
    if(typeof city!=='string'||!/^[\p{L}\p{M} ,.’'()-]{1,100}$/u.test(city)||reported.has(city)||reported.size>=128)continue;
    if(!reported.size)start();
    reported.add(city);
    tag('event','game_city_visit',{game_city:city,send_to:id});
  }
});
