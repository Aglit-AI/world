import('./view.js').catch(error=>{
  const status=document.getElementById('status');
  status.hidden=false;
  status.textContent='Real World could not load. '+error.message;
  console.error(error);
});
