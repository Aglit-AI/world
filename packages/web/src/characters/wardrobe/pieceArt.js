import {critters,plush} from './critters.js';
// Flat lays for the wardrobe. Only literal geometry and catalog dyes enter SVG.
import {PALETTE as P} from '../../buildings/creator/objects.js';
const {ink,cream,gold,sky,rose,white,teal,indigo}=P;
const dye=(v,f)=>typeof v==='string'&&Object.hasOwn(P,v)?P[v]:f;
const wrap=s=>'<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true" fill="none" stroke="'+ink+'" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">'+s+'</svg>';
const g=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const at=(x,y,z,s)=>g('translate('+x+' '+y+') scale('+z+')',s);
const pair=s=>s+g('translate(52 0) scale(-1 1)',s);
const fill=(c,w)=>' fill="'+c+'" stroke-width="'+w+'"/>';
const p=(d,c='none',w=1.55)=>'<path d="'+d+'"'+fill(c,w);
const e=(x,y,r,c,h=r,w=1.55)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"'+fill(c,w);
const line=(d,c=cream,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const shade=d=>'<path d="'+d+'" fill="'+ink+'" opacity=".23" stroke="none"/>';
const star=(x,y,r,c=gold)=>at(x,y,r/10,p('M0 -10L3 -3L10 -3L5 2L6 9L0 5L-6 9L-5 2L-10 -3L-3 -3Z',c));
const bow=c=>pair(p('M26 25Q6 5 5 17L6 34Q8 40 26 28Z',c)+shade('M25 26L8 33L15 25Z'))+e(26,26,6,c);
function hat(v,c,t){
  const toy=critters.find(row=>row[1]===v);
  if(toy){
    let svg='';
    plush(toy,(color,x,y,z,a,b,d,turn=0)=>{
      const px=26+x*.151,py=39-y*.151;
      svg+=g('rotate('+(-turn*57.3)+' '+px+' '+py+')',e(px,py,a*.151,color,b*.151,a>15?.9:0));
    },c);
    return svg;
  }
  const brim=e(26,32,23,c,7)+shade('M5 32Q28 40 47 31Q47 43 12 37Z');
  const band=p('M11 25Q26 30 41 25V31Q26 36 11 31Z',t);
  const pin=g('rotate(-23 26 26)',p('M8 23H41Q47 26 41 29H8Z',c));
  switch(v){
    case 'orbitHelmet':return e(26,25,21,cream)+p('M9 19Q26 11 43 19V31Q26 40 9 31Z',indigo)+line('M13 27V22L23 19',sky,3)+pair(p('M5 21H9V33H5Z',gold))+p('M19 39H33V45H19Z',c);
    case 'blossom':return Array.from({length:5},(_,i)=>g('rotate('+72*i+' 26 26)',p('M26 28Q9 7 24 5L26 8L29 5Q43 10 26 28Z',rose))).join('')+e(26,26,6,gold);
    case 'starclip':return pin+star(19,28,16)+star(40,14,7,cream);
    case 'ears':return pair(p('M4 7Q18 9 25 29L9 40Z',c)+p('M10 16L19 29L12 32Z',rose))+p('M6 43Q26 11 46 43Q26 23 6 43Z',c);
    case 'phones':return p('M5 34V26C5 -2 47 -2 47 26V34H41V25C41 6 11 6 11 25V34Z',c)+pair(p('M4 24H13Q18 24 18 42Q14 47 5 41Z',indigo)+line('M9 29V37',t,3));
    case 'halo':return e(26,26,22,gold,10)+e(26,26,16,cream,5)+star(39,14,8)+star(9,37,5);
    case 'crown':return p('M9 39L4 13L17 24L26 8L35 24L48 13L43 39Z',gold)+p('M9 34H43V40H9Z',t)+e(26,28,4,rose);
    case 'beanie':return e(26,10,7,t)+p('M9 37Q8 13 26 13Q44 13 43 37Z',c)+pair(p('M19 32Q17 21 24 14'))+p('M7 32H45V43H7Z',t)+p('M14 35V40M20 35V40M26 35V40M32 35V40M38 35V40');
    case 'pins':return at(0,-5,1,pin)+at(1,6,1,pin)+e(11,27,5,rose)+e(39,27,5,sky);
    case 'beret':return p('M23 14L25 7H30L28 14',c)+p('M11 34Q-6 26 13 15Q39 4 48 21Q52 32 36 34Z',c)+p('M10 31L41 28L39 36L13 40Z',t)+star(33,21,6);
    case 'ribbon':return pair(p('M26 23L9 44L20 41L24 46Z',t))+bow(c);
    case 'leaves':return pair(p('M26 36Q6 27 8 10Q21 12 20 26Q21 10 26 8V38Q7 42 3 26Q15 25 26 36Z',P.leaf))+e(26,35,5,gold);
    case 'stars':return star(17,29,14)+star(36,17,10,c)+star(38,37,6,cream);
    case 'feelers':return pair(p('M24 43Q21 13 10 12Q30 14 26 43Z',gold)+e(11,12,6,c));
    case 'lampcap':return brim+p('M10 31Q9 9 26 9Q43 9 42 31Z',c)+band+e(26,23,10,gold)+e(26,23,6,cream);
    case 'bearskin':return p('M13 39Q1 1 26 4Q51 1 39 39Z',ink)+line('M14 31Q26 59 38 31',gold,3)+line('M16 20L18 12M21 23L22 18',P.slate)+star(35,25,6);
    case 'campaign':return brim+p('M10 30L19 9L26 13L33 9L42 30Z',c)+band;
    case 'alpine':return brim+p('M10 30L17 11L33 15L42 30Z',c)+band+p('M35 29Q32 9 45 5Q48 18 35 29Z',rose);
    case 'conical':return p('M3 33L26 10L49 33Q26 43 3 33Z',P.sand)+p('M13 34L26 10L39 34M26 10V36');
    case 'boater':return brim+p('M11 17Q26 12 41 17V30H11Z',P.butter)+band;
    case 'flatbrim':return p('M8 32Q7 10 26 10Q43 10 44 32Z',c)+p('M8 30H44L49 36H15Z',t)+star(25,21,7);
    case 'bowler':return brim+p('M11 31V23C11 3 41 3 41 23V31Z',c)+band;
    case 'fez':return p('M9 37L16 12H36L43 37Q26 44 9 37Z',c)+e(26,12,10,t,3)+p('M26 12L41 17L43 28L37 29L40 18Z',gold);
    case 'pillbox':return p('M9 17H43V34Q26 42 9 34Z',c)+e(26,17,17,t,6)+star(34,29,6);
    case 'charro':return p('M11 32Q14 10 26 9Q38 10 41 32Z',c)+band+p('M3 25Q26 39 49 25Q49 53 3 37Z',c)+line('M7 32Q26 42 45 32',gold,3);
  }
  return '';
}
function coat(v,c,t,a){
  const long=['long','kurta','robe','tunic'].includes(v);
  const flare=['haori','happi','robe','andean'].includes(v);
  const front=p(long?'M14 12L19 7H33L38 12L41 47H11Z':'M14 12L19 7H33L38 12V41H14Z',c);
  const arms=pair(p(flare?'M19 7L8 13L2 37L17 39Z':v==='bomber'?'M19 7Q0 9 5 36L13 38Z':'M19 7L9 12L3 34L12 37Z',v==='varsity'?t:c)+line('M5 31L12 33',t,3));
  const lapel=p('M18 8L26 25L34 8L38 15L26 26L14 15Z',t);
  const zip=p('M26 14V41');
  const tabs=pair(p('M15 20H23V27L19 29L15 27Z',t));
  const belt=p('M14 30H38V35H14Z',t);
  const knot=at(11.7,4,.55,bow(a));
  const detail={
    haori:p('M18 8L23 19V41H18V20L14 12Z',t)+line('M34 11L29 19V40',t,4),
    happi:lapel+belt+star(26,32,5,a),
    jeogori:line('M19 9L35 23M33 9L19 23M14 23H38',t,4)+at(22,11,.45,bow(a)),
    tang:zip+line('M21 19H31M21 26H31M21 33H31',t,3),
    kurta:line('M26 10V27M13 43H39',t,3)+e(26,23,2,a),
    guayabera:tabs+at(0,10,1,tabs)+zip,
    andean:line('M15 20L22 26L27 20L33 26L37 20M15 34H37',t,4),
    nordic:p('M11 12Q26 36 41 12L33 7H19Z',t)+line('M17 13L21 17L26 14L31 17L35 13',c),
    breton:line('M15 19H37M15 25H37M15 31H37M15 37H37',t,3),
    alpine:zip+pair(line('M16 34L22 30M15 15L21 18',t,3)),
    tunic:belt+line('M13 43H39M20 9L26 20L32 9',t,3),
    denim:tabs+zip+line('M15 36H37',t),
    bomber:zip+line('M15 39H37M16 31L21 28M31 28L36 31',t,4),
    cardigan:lapel+zip+e(26,32,2,a)+e(26,38,2,a),
    cove:lapel+p('M23 13H29L31 29L26 35L21 29Z',a),
    grove:zip+belt+star(33,20,5,a),
    coast:p('M16 9Q26 -4 36 9L26 19Z',t)+p('M20 29H32L36 36H16Z',t),
    bay:zip+line('M14 21H38',t,5)+e(32,21,3,a),
    dawn:line('M15 22Q26 31 37 22M15 28Q26 37 37 28',t,3),
    fieldday:zip+at(0,0,1,p('M29 19H36V27H29Z',t)),
    studio:line('M15 37H37',t,4)+star(26,25,9,t),
    club:lapel+knot+zip,
    blazer:lapel+zip+star(33,24,4,a),
    varsity:zip+line('M15 38H37M29 20L32 28L36 20',t,3),
    field:tabs+zip+belt,
    sailor:p('M12 12L26 26L40 12L33 7H19Z',t)+at(15,14,.42,bow(a)),
    long:lapel+zip+belt+line('M26 36V47',ink),
    robe:line('M18 9L34 29M33 9L18 29L20 46',t,4)+belt,
    puffer:line('M15 21H37M15 28H37M15 35H37',t,3)+zip+p('M15 10Q26 -5 37 10L26 18Z',t),
    guard:line('M19 16H33M19 22H33M19 28H33M19 34H33',t,3)+pair(p('M8 12L17 7L19 12L9 16Z',gold))
  };
  return arms+front+e(26,8,7,t,4)+(Object.hasOwn(detail,v)?detail[v]:'')+shade('M35 14L38 12V41H17L34 37Z');
}
function lower(v,c,t){
  const skirt=['pleats','tiers','aline'].includes(v);
  const leg={wide:'M12 8L8 45H24L26 20V8',tapered:'M12 8L14 45H22L26 20V8',cargo:'M12 8L10 43H23L26 20V8',joggers:'M12 8Q6 27 15 44H22L26 20V8',flareleg:'M12 8L14 28L7 45H24L26 20V8'};
  let art=skirt?p('M15 8H37L47 39Q26 47 5 39Z',c):pair(p(Object.hasOwn(leg,v)?leg[v]:leg.wide,c)+shade('M26 12L24 43H19Z'));
  if(v==='tiers')art+=p('M15 10H37L44 30Q26 37 8 30Z',c)+p('M15 10H37L41 21Q26 27 11 21Z',t);
  if(v==='pleats')art+=pair(p('M18 14L12 40M23 14L21 43')+shade('M18 14L12 40H17Z'));
  if(v==='cargo')art+=pair(p('M7 22H19V32L13 35L7 32Z',t)+p('M7 25H19'));
  if(v==='joggers')art+=pair(p('M13 39H23V45H13Z',t)+line('M24 11L20 21',t));
  return art+p('M14 7H38V13H14Z',t)+e(26,10,2,gold);
}
function extra(k,v,c,t){
  if(k==='hat')return hat(v,c,t);
  if(k==='face'){
    if(v==='diveMask')return p('M5 14H47V30H32L26 24L20 30H5Z',sky,4)+e(26,37,8,ink)+e(26,37,4,cream)+p('M33 37Q47 43 46 24','none',3);
    if(v==='rounds'||v==='halfmoon')return pair(v==='rounds'?e(14,26,10,sky,10,3):p('M4 23H24Q19 44 6 34Z',sky,3))+p('M24 25Q26 22 28 25')+pair(line('M10 28L15 23',white));
    if(v==='petal')return g('rotate(33 26 26)',p('M26 45C-1 24 11 0 26 13C41 0 53 24 26 45Z',rose)+line('M17 19V25',cream,3));
    return pair(e(14,13,4,gold)+(v==='spark'?star(14,29,10,c):v==='hoops'?e(14,29,9,'none',13,4)+line('M14 16A9 13 0 1 0 15 16',gold):v==='drops'?p('M14 17Q-4 41 14 43Q32 41 14 17Z',c):e(14,24,9,cream)+e(11,21,3,white,3,0)));
  }
  if(k==='back'){
    if(v==='wings')return pair(p('M26 26Q-5 -14 7 24L16 28Q1 47 19 44L26 32Z',c)+e(14,20,5,t)+e(17,36,3,gold));
    if(v==='sash')return pair(p('M24 25L6 46L17 42L20 48Z',c))+at(0,-7,1,bow(t));
    if(v==='scrolls')return g('rotate(32 26 26)',p('M17 5H35V47H17Z',cream)+p('M15 14H37V40H15Z',c)+e(26,6,9,cream,4)+star(26,26,8));
    if(v==='airTank')return p('M23 5H32V11H23ZM15 20Q15 8 26 8Q37 8 37 20V44H15Z',sky)+line('M16 22H36M16 36H36',ink,5);
    return p('M18 13Q26 -3 34 13M10 20Q10 10 20 10H32Q42 10 42 20V44H10Z',c,3)+(v==='pack'?p('M15 27H37V40H15Z',t)+p('M11 17Q26 32 41 17')+e(26,23,3,gold):pair(p('M6 14H14V39H6Z',sky))+e(26,21,8,cream)+line('M20 34H32',ink,4));
  }
  if(k==='hip'){
    if(v==='book')return g('rotate(-14 26 26)',p('M11 8H41V44H11Z',cream)+p('M11 8H41V39H11Z',c)+p('M17 8V39')+star(29,23,8));
    return e(26,11,7,'none',7,3)+(v==='charm'?star(26,31,17,c):v==='bell'?e(26,40,5,gold)+p('M10 38Q15 34 15 26Q26 3 37 26Q37 34 42 38Z',gold):p('M16 10H36L32 19C66 54 -14 54 20 19Z',c)+line('M18 19H34',t,4));
  }
  if(k==='aura')return [[14,16,.74],[36,13,.62],[28,29,1],[9,36,.45],[42,39,.5]].map(([x,y,z])=>at(x,y,z,v==='stars'?star(0,0,11):v==='fireflies'?e(0,0,9,P.butter,9,0)+e(0,0,4,gold):v==='frost'?line('M0 -11V11M-10 -6L10 6M-10 6L10 -6',P.blue,4):v==='embers'?p('M4 -12Q-14 2 -3 9Q11 14 4 -12Z',P.ember):v==='lilac'?e(0,-4,6,P.lilac)+e(-5,4,5,P.violet)+e(5,4,5,P.lilac):p('M-8 -6L-3 -4L-1 -9Q10 -8 5 9Q-10 6 -8 -6Z',rose))).join('');
  return '';
}
function art(k,v,l){
  const t=dye(l.trim,cream),a=dye(l.accent,gold);
  if(k==='coat')return coat(v,dye(l.main,indigo),t,a);
  if(k==='lower')return lower(v,dye(l.legs,P.slate),t);
  if(k==='boot'){
    const c=dye(l.shoes,P.oak);
    return pair(p(v==='tall'?'M10 6H24V44H3Q1 33 10 32Z':'M9 16H24V44H3Q1 33 10 32Z',c)+p('M3 41H24V46H3Z',ink)+(v==='snow'?p('M7 13Q16 9 25 13V23H7Z',t):v==='laced'?line('M12 20L21 31M21 20L12 31M12 25H21',t):p('M9 6H24V13H9Z',t)));
  }
  if(k==='cape'){
    const c=dye(l.scarf,P.maroon);
    return (v==='short'?p('M17 9H35L48 31Q26 42 4 31Z',c):p('M17 9H35L47 45Q26 39 5 45Z',c))+pair(shade('M23 14L13 31L21 32Z'))+(v==='hood'?p('M13 17Q26 -9 39 17L26 25Z',c)+e(26,14,7,ink):p('M14 11L26 19L38 11L33 7H19Z',t))+e(26,20,4,gold);
  }
  return extra(k,v,dye(l.bits,P.clay),t);
}
export function pieceArt(key,value,look={}){
  return wrap(art(key,value,look||{}));
}
export function setArt(look={}){
  const l=look||{};
  const slot=(k,v,x,y,z)=>at(x,y,z,art(k,l[k]||v,l));
  const accent=['hat','back','face','hip','aura'].find(k=>l[k]);
  return wrap((l.cape?slot('cape','',-1,0,.94):'')+slot('lower','tapered',22,2,.62)+slot('boot','laced',25,29,.47)+g('rotate(-9 17 22)',slot('coat','field',-1,2,.74))+(accent?slot(accent,'',1,30,.45):''));
}
