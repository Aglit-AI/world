// Unit length along +X. One triangle stream for schools and Animals portraits.
export function shoalSculpt(species,family,color,tri){
  const reef=family==='Pomacentridae'||family==='Acanthuridae'||/Acanthurus|Chromis|Dascyllus|Abudefduf|Naso|Kyphosus/.test(species),tuna=/^(Thunnus|Katsuwonus) /.test(species);
  const smelt=family==='Osmeridae',slender=smelt||family==='Engraulidae';
  const albacore=species==='Thunnus alalunga';
  const h=reef?.23:tuna?.135:slender?.063:.095;
  const dark=((color&0xfefefe)>>1);
  const fin=tuna?(species==='Thunnus albacares'?0xffdc37:0x536fa2):color;
  let last;
  for(let j=0;j<=16;j++){
    const x=j/16,r=.09+.91*Math.sin(Math.PI*x)**.72;
    const ring=Array.from({length:8},(_,i)=>[.84*x-.34,h*r*Math.cos(i*Math.PI/4),.084*r*Math.sin(i*Math.PI/4)]);
    if(last)for(let i=0;i<8;i++){
      const k=(i+1)%8;
      const stripe=(species==='Acanthurus triostegus'&&j%3===1)||
        (species==='Dascyllus aruanus'&&[3,4,8,9,13,14].includes(j))||
        (species==='Abudefduf vaigiensis'&&[3,6,9,12,15].includes(j));
      const tint=stripe?0x193944:i===3||i===4?0xddf9ee:i===2||i===5?0x93d4cf:i===0||i===7?dark:color;
      tri(last[i],ring[i],ring[k],tint);tri(last[i],ring[k],last[k],tint);
    }
    last=ring;
  }
  for(const s of [-1,1]){
    tri([-.30,0,0],[-.5,s*(tuna?.205:slender?.107:.168),0],[tuna?-.376:-.436,0,0],fin);
    tri([.15,h*s*.8,0],[-.11,h*s*1.58,0],[-.04,h*s*.8,0],fin);
    tri([.24,0,s*.08],[albacore?-.21:.06,-h*.52,s*.155],[.17,-h*.22,s*.08],color);
    if(smelt&&s===1)tri([-.18,.052,0],[-.24,.084,0],[-.23,.042,0],dark);
    if(tuna)for(let k=0;k<5;k++){
      const x=-.13-k*.04,y=h*(.83-k*.10);
      tri([x,s*y,0],[x-.045,s*(y+.032),0],[x-.04,s*(y-.02),0],fin);
    }
    // Paired gill cover, iris, and dark pupil.
    tri([.238,h*.46,s*.077],[.20,-h*.03,s*.086],[.247,-h*.49,s*.073],dark);
    const eye=[.33,h*.16,s*.062];
    for(let i=0;i<8;i++){
      const edge=k=>[eye[0]+.024*Math.cos(k*Math.PI/4),eye[1]+.024*Math.sin(k*Math.PI/4),eye[2]-s*.004*Math.cos(k*Math.PI/4)];
      tri(eye,edge(i),edge(i+1),0x061c29);
      const outer=k=>[eye[0]+.032*Math.cos(k*Math.PI/4),eye[1]+.032*Math.sin(k*Math.PI/4),eye[2]-s*.004*Math.cos(k*Math.PI/4)];
      tri(edge(i),outer(i),outer(i+1),0xeed9a1);
      tri(edge(i),outer(i+1),edge(i+1),0xeed9a1);
    }
  }
}
