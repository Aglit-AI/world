// Shared by the menu and renderer. The URL is a preview until a player picks a style.
export const styles = {
  default: ['Base','#7ccbe4','#578935','#ebbd76','#b8442e'],
  anime: ['Anime','#79d8ff','#75b951','#ffe093','#ec5454'],
  storybook: ['Storybook','#a0d2cb','#61785b','#e1bc82','#af5950'],
  ink: ['Ink','#74cee8','#559238','#ecbc74','#302441'],
  paper: ['Paper','#97cace','#788748','#efd6a9','#bc5b42'],
  gouache: ['Gouache','#8bdae1','#699040','#f7c980','#ee7961'],
  comicbook: ['Comic Book','#3bcbe8','#80b91a','#ffcd33','#df3526'],
  diorama: ['Diorama','#71cce4','#628824','#f9c776','#c84c33'],
  clay: ['Clay','#a1c8c9','#728049','#edb978','#b75537'],
  watercolor: ['Watercolor','#b7dfe5','#a8b585','#f0d8b4','#cf8c73'],
  retro3d: ['Retro 3D','#8794bb','#537d30','#ddaa87','#ac3f36'],
  ukiyoe: ['Ukiyo-e','#72a0b2','#556254','#dec49b','#a93521'],
  ukiyoecolor: ['Ukiyo-e Color','#58bcdb','#578a38','#e7b871','#cc432c'],
  pixelart: ['Pixel Art','#48d7ff','#42881b','#ffc45a','#881b39'],
  noir: ['Noir','#ede9df','#353339','#aba9a2','#a11527'],
  pastel: ['Pastel','#cceaf2','#b7cb9b','#fbe2ca','#ec9ca1'],
};
const defaultStyle = 'ink';
const key = 'aglit.world.style';
function initialStyle(){
  const params = new URLSearchParams(globalThis.location?.search);
  let id = params.get('style') ?? (params.get('ink')==='1' ? 'ink' : null);
  if(id===null) try { id=globalThis.localStorage?.getItem(key); } catch {}
  id=(id||defaultStyle).toLowerCase().replace(/[ _‐‑–-]/g,'');
  if(id==='halftone')id='comicbook';
  return Object.hasOwn(styles,id)?id:defaultStyle;
}
export let worldStyle=initialStyle();
const listeners=new Set();
export function onWorldStyle(fn){
  listeners.add(fn);
  return ()=>listeners.delete(fn);
}
export function chooseStyle(id){
  if(!Object.hasOwn(styles,id))return;
  try { globalThis.localStorage?.setItem(key,id); } catch {}
  if(globalThis.location){
    const url=new URL(location.href);
    if(url.searchParams.has('style')||url.searchParams.has('ink')){
      url.searchParams.delete('ink');
      url.searchParams.set('style',id);
      history.replaceState(history.state,'',url);
    }
  }
  if(worldStyle===id)return;
  worldStyle=id;
  for(const fn of listeners)fn(id);
}
