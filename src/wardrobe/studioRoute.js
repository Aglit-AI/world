// Dev disallows the standalone base URL and inline import map.
// Use the root document's approved map and the same local wardrobe.
if(location.origin==='https://world.dev.aglit.ai' && window===window.top){
  location.replace('/?studio=outfits');
}
