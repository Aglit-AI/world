// Render offsets only. The controller, the route and the camera stay
// on the road. Rotate around the hips so the head clears the pavement.
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const clamp=x=>Math.max(0,Math.min(x,1));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
export function carBounce(pose,small=reduced?.matches){
  const t=pose.time,flight=clamp(t/.65),hop=clamp((t-.65)/.18);
  const arc=4*flight*(1-flight),spring=4*hop*(1-hop);
  const spin=small?0:2*Math.PI*ease((flight-.05)/.9);
  const height=1.18+Math.min(1.55,pose.speed*.076);
  const recoil=Math.sin(Math.PI*ease((t-.65)/.27));
  pose.pitch=-spin-.3*recoil;
  pose.roll=pose.side*(small?.03:.28)*(arc-.6*spring);
  pose.lift=small?.09*arc:height*arc+.82*(1-Math.cos(spin))+.32*spring;
  pose.shift=small?0:.8*Math.sin(spin);
  pose.anim=t<.12?'hit':t<.65?'fall':t<.78?'land':'wave';
}
const lines=[
  ["I'm okay!",'¡Estoy bien!'],
  ['Totally fine!','¡Todo bien!'],
  ['Nailed the landing!','¡Aterricé de maravilla!'],
  ['Still in one piece!','¡Sigo de una pieza!'],
  ['I meant to do that!','¡Lo hice a propósito!'],
  ['All good! Nice view up there.','¡Todo bien! Qué vista desde arriba.'],
  ['Ten out of ten!','¡Diez de diez!'],
  ['Yep, both shoes still on!','¡Todavía tengo los dos zapatos!'],
  ['I can still wiggle my toes!','¡Puedo mover los dedos de los pies!'],
  ['No worries, I bounce!','¡No pasa nada, reboto!'],
  ['Ta-da! Still standing!','¡Tarán! ¡Sigo de pie!'],
  ['Is my hair okay?','¿Sigo bien peinado?'],
  ['Just testing gravity!','¡Solo probaba la gravedad!'],
  ['I think I saw my house!','¡Creo que vi mi casa!'],
  ['Good as new!','¡Como nuevo!'],
  ['Counted all my fingers. We’re good!','¡Conté mis dedos y están todos!']
];
let next=0;
export function reassurance(locale){
  const row=lines[next++];
  if(next===lines.length){
    next=0;
    for(let i=lines.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [lines[i],lines[j]]=[lines[j],lines[i]];
    }
    if(lines[0]===row)[lines[0],lines[1]]=[lines[1],lines[0]];
  }
  return row[locale?.startsWith('es')?1:0];
}
