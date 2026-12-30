"""Bundle the Berkeley lab for local file use. Run at project root with esbuild on PATH."""
import base64
import json
from pathlib import Path
import re
import subprocess
import sys

folder = Path('src/worlds/earth/districts')
vendor = Path('assets/vendor')
anime = Path('assets/anime')
kit = anime / 'world'
assets = [folder/'campus.json', folder/'places.json', folder/'model.json', folder/'scan.bin', kit/'world.json', kit/'world.bin',
          anime/'moves.bin', *(anime/(hero+'.vrm') for hero in ['tock','maren','niv','sorrel'])]
images = [kit/'tex'/('v_'+name+'.jpg') for name in ['plaster','wood','brick','tiles','metal','rocktrim']]
images.extend(kit/'tex'/name for name in ['p_props.jpg','p_metal.jpg','p_furniture.jpg','bark_brown.jpg','leaves_round.png','leaves_pine.png','bark_twisted.jpg','leaves_twisted.png','flowers_atlas.png'])
def encoded(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')

bundle = subprocess.check_output([
    'esbuild', 'src/worlds/earth/districts/view.js', '--bundle', '--minify', '--target=safari16',
    '--alias:three/addons=./assets/vendor/three/examples/jsm',
    '--alias:three=./assets/vendor/three/build/three.module.js',
    '--alias:@pixiv/three-vrm=./assets/vendor/three-vrm/three-vrm.module.min.js',
    '--define:import.meta.url="https://offline.invalid/src/characters/line/files.js"'
]).decode()
# Resolve the same requests from memory while retaining the normal VRM blob loader.
preface = 'const embedded='+json.dumps({p.name:encoded(p) for p in assets})+""";
const nativeFetch=window.fetch.bind(window);
window.fetch=(url,opts)=>{
  const asset=embedded[String(url).split('/').pop()];
  if(!asset)return nativeFetch(url,opts);
  const str=atob(asset),buf=new Uint8Array(str.length);
  for(let i=0;i<str.length;i++)buf[i]=str.charCodeAt(i);
  return Promise.resolve(new Response(buf));
};
"""
textures = {p.name:'data:image/'+('png' if p.suffix=='.png' else 'jpeg')+';base64,'+encoded(p) for p in images}
preface+='const embeddedTextures='+json.dumps(textures)+';'
page = re.sub('<script type="importmap">.*?</script>', '', (folder/'index.html').read_text())
credits='\n'.join(p.read_text() for p in [vendor/'three/LICENSE.txt',vendor/'three-vrm/LICENSE.txt',anime/'CREDITS.txt'])
script=(preface+bundle).replace('</script','<\\/script')
page=page.replace('<script type="module" src="start.js"></script>','<!--'+credits+'--><script>'+script+'</script>')
Path(sys.argv[1]).write_text(page)
