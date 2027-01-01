addEventListener('unhandledrejection',e=>document.querySelector('main').textContent=String(e.reason))
addEventListener('error',e=>document.querySelector('main').textContent=e.message)
const {indoorMap}=await import('../maps/indoorMap.js')
if(['https://world.dev.aglit.ai','http://localhost:19424'].includes(location.origin)){
 const lot=Number(new URLSearchParams(location.search).get('lot'))||902
 if(![902,906,910].includes(lot))throw Error('Unknown address')
 document.querySelector('a[href="?lot='+lot+'"]').setAttribute('aria-current','page')
 const plans=[]
 for(let n=1;n<=(lot===910?1:2);n++)plans.push((await import('./d'+lot+'L'+n+'.js')).default)
 if(lot===906){
  const evidence=plans[0].unitEvidence[0]
  const note=document.createElement('p')
  note.textContent='Unit A photos only · '+evidence.observations.join(' · ')+'. '+evidence.placement
  document.querySelector('header').append(note)
 }
 const site={plans,id:'1',name:lot+' Delaware · inferred',planOnly:true}
 indoorMap(document.querySelector('main'),site)
}
