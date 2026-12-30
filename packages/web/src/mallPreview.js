// Isolated Dev review of the actual Maps components. No game or account session.
if(['https://world.dev.aglit.ai','http://localhost:8801'].includes(location.origin)){
  const {mallDestinations,directoryPlan,mallPlan}=await import('./worlds/earth/districts/mallAtlas.js');
  const sites=await mallDestinations();
  const host=document.getElementById('plans');
  function show(){
    const item=sites.find(p=>(p.directory||p.mall).id===location.hash.slice(1));
    if(item){
      const back=()=>{location.hash=''};
      host.replaceChildren(item.mall?mallPlan(item.mall,back):directoryPlan(item.directory,back,new URLSearchParams(location.search).get('q')||''));
      return;
    }
    host.replaceChildren(...sites.map(item=>{
      const directory=item.directory||item.mall;
      const b=document.createElement('button');
      b.className='atlas-option';b.textContent=directory.city+' · '+directory.name;
      b.onclick=()=>{location.hash=directory.id};
      return b;
    }));
  }
  window.addEventListener('hashchange',show);
  show();
}
