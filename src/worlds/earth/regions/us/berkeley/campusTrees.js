import {approachPlanting} from '../../../../../berkeley/sproulBotany.js';
import {doeTerracePlanting} from '../../../../../berkeley/doeTerracePlanting.js';
import {bayShrub,gardenShrubs} from '../../../ecology/plantIdentity.js';
import {besideDurantPlant} from '../../../../../berkeley/durantGarden.js';
import {crownRadius,treeHeight as heights} from '../../../../../berkeley/crown.js';

// Share the already baked survey mask with park interactables. The street
// service and landscape share the footprint lookup even when the tower
// steps extend only the landscape's copy of the paths.
export const plantingMasks=new WeakMap();

// Platanus × acerifolia north of the Campanile, keyed to the exact
// campus.json trunk coordinates. Comments give OpenStreetMap node IDs.
// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
const londonPlanes=new Set([
  '-16.3,-68', // 2440326495
  '-25.2,-52.9', // 2440326497
  '-14.3,-61.8', // 2440326499
  '-30.6,-51', // 2440326500
  '-29.6,-64.2', // 2440326501
  '-20.3,-54.8', // 2440326507
  '-2.3,-59.4', // 2440326514
  '-21.6,-60.3', // 2440326515
  '-11.1,-70', // 2440326520
  '-34.1,-62.3', // 2440326521
  '-12.9,-56.2', // 2440326522
  '-7.5,-57.7', // 2440326525
  '-22.8,-67.2', // 2440326541
  '-5.7,-71.3', // 2440326558
  '-32.3,-56.6', // 2440326566
]);

// A survey point is a canopy observation. Try a narrower silhouette at the
// same point before reducing its height. Leave room for eaves and leaf sway.
const margin=.94;
function fitTree(x,z,h,n,fits){
  let key=h>13?(n<.5?'tree_twisted_a':'tree_twisted_b'):n<.33?'tree_round_c':n<.68?'tree_round_a':'tree_round_b';
  const u=.82+.26*n,v=1.07-.23*n;
  for(;;){
    const scale=Math.min(key.startsWith('tree_twisted')?2.2:1.85,h/heights[key]);
    const reach=crownRadius[key]*Math.max(u,v);
    for(const k of [1,.81,.66]){
      const width=scale*k,r=reach*width;
      if(fits(x,z,r+margin))return {key,w:width*u,h:Math.min(scale,width*1.18),d:width*v,r};
    }
    if(key==='tree_twisted_a')key='tree_twisted_b';
    else if(key==='tree_twisted_b')key='tree_round_b';
    else break;
  }
  // A small ornamental tree can still fit in a narrow courtyard.
  for(const scale of [1,.72,.52,.36]){
    const r=scale*crownRadius.tree_round_c;
    if(fits(x,z,r+margin))return {key:'tree_round_c',w:scale,h:scale*1.15,d:scale,r};
  }
}

// Run once when assembling campus. Only accepted plantings contribute to
// baked shadows, collision and the squirrel routes.
export function campusTrees(data,kit,rand,ground,inside,soil,city,offset){
  const terraceShrubs=[];
  const fits=data.treeFits,trees=[],shade=[];
  const approachBeds=city&&approachPlanting(city,kit,ground,soil,fits);
  // Memorial Glade, west stand. 2009 observation, p. 128:
  // https://escholarship.org/content/qt0v08q5qf/qt0v08q5qf.pdf#page=128
  // https://newsarchive.berkeley.edu/news/berkeleyan/1998/0304/enrichment.html §8
  // Stand-level inference only. Keep the existing west canopy samples,
  // clearance, contacts and unknown species. No assignment to the north row.
  const westStand=new Set(['-228,-117','-229,-107','-221,-92','-201,-114']);
  // Memorial Glade's low maples turn red, orange and yellow. Use the
  // stand's palette on low canopy samples, without assigning a species.
  // https://newsarchive.berkeley.edu/news/media/releases/2005/11/15_autumn.shtml
  const gladeColor=new Set(['-94,-134','-105,-129','-180,-124','-90,-124','-104,-120','-104,-91']);
  const creek=data.paths.filter(([width])=>!width).flatMap(([,path])=>path);
  const approach=(x,z,h)=>data.entries?.some(({a,c,nx,nz})=>{
      const dx=x-a,dz=z-c,d=dx*nx+dz*nz;
      return d>0&&d<24&&Math.abs(dx*nz-dz*nx)<Math.min(4,1.5+h*.12);
  });
  for(const [x,z,h] of data.trees){
    const n=rand();
    if(approach(x,z,h))continue;
    const tree=soil(x,z,.32)&&fitTree(x,z,h,n,fits);
    const tone=rand()<.04?'#65874b':['#68bb53','#abce4d','#47ae79','#97c53e'][Math.floor(rand()*4)];
    const yaw=rand()*6.28;
    // Tower conifers have individual Berkleaf positions, replacing these
    // scan peaks. Still consume the planting draws to keep other sites stable.
    const replaced=(x===7&&z===-17)||(x===-11&&z===-11)||(x===24&&z===-22)||
      (x===22&&z===14)||(x===-11&&z===23)||(x===31&&z===-4)||(x===4&&z===35);
    if(tree&&!replaced){
      // Berkeley Space Plan II 2.7 describes mature live oaks south of Birge.
      // Species inferred for this stand, preserving the surveyed stems.
      const birgeOak=(x===73&&z===-2)||(x===57&&z===9)||(x===36&&z===12);
      const oak=birgeOak||h>=7&&h<=21&&n<.52&&creek.some(([u,v])=>(x-u)**2+(z-v)**2<27*27);
      const west=westStand.has(x+','+z);
      if(!approachBeds?.tree(x,z,tree.h*heights[tree.key],tree.r,yaw))
        kit.put(tree.key,x,ground(x,z)-.18,z,yaw,tree.w,tree.h,tree.d,
        oak?(n<.25?'#588e54':'#719748'):west?(n<.5?'#4f784e':'#557b54'):tone,
        oak?'Coast live oak':undefined,false,west||oak?true:gladeColor.has(x+','+z)?false:undefined);
      trees.push([x,z,tree.h*heights[tree.key]]);
      shade.push({x,z,r:Math.min(6,h*.38,tree.r),s:.65});
    }
    for(let j=0;j<3;j++){
      const a=rand()*6.28,r=rand()*3+1,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      if(inside(u,v)>-1.25||!soil(u,v,1.25))continue;
      const size=.55+rand()*.68;
      if(!tree||!fits(u,v,crownRadius.bush*size+.6))continue;
      // Leave the Mining Circle turf open beneath mapped crowns.
      // Filter only after sampling so the next tree keeps its random seed.
      if((u-73.4)**2+(v+180.8)**2<28**2)continue;
      if(replaced||u*u+v*v<29*29||(u-279.4)**2+(v-284.5)**2<32||Math.abs(u+80)<5&&Math.abs(v+218.4)<3)continue;
      if(besideDurantPlant(u,v)||approachBeds?.reserved(u,v))continue;
      const name=bayShrub(u,v,j===0),[mesh,tint,rise]=gardenShrubs.get(name);
      kit.put(mesh,u,ground(u,v)-.13,v,a,size,size*rise,size,tint,name);
      if(u> -125&&u< -90&&v> -101&&v< -70)terraceShrubs.push([u,v,crownRadius.bush*size]);
    }
  }
  // The separate trunk survey includes small trees missed by the canopy scan.
  // Keep the existing fitted crowns. Only accepted survey trunks get
  // species names, never a nearby canopy or a replacement planting.
  const nearby=(rows,x,z,d)=>rows.some(([a,b])=>(a-x)**2+(b-z)**2<d*d);
  for(const [x,z] of data.surveyTrees||[]){
    if(!soil(x,z,.7)||approach(x,z,7)||nearby(data.pollards||[],x,z,4.8)||
       nearby(data.trees,x,z,4)||nearby(trees,x,z,4))continue;
    const seed=Math.abs(Math.sin(x*7.31+z*3.97));
    const tree=fitTree(x,z,5.2+1.6*seed,seed,fits);
    if(!tree)continue;
    kit.put(tree.key,x,ground(x,z)-.18,z,seed*6.28,tree.w,tree.h,tree.d,
      seed<.5?'#719748':'#68a54d',londonPlanes.has(x+','+z)?'London plane':undefined);
    trees.push([x,z,tree.h*heights[tree.key]]);
    shade.push({x,z,r:tree.r,s:.56});
  }
  // Toyon in the South Fork restoration palette. Estimated bank pockets,
  // not individual observations at the Dwinelle crossing.
  // https://creeks.berkeley.edu/sites/default/files/publications/2016.wfc_.asbuiltreport.final__0.pdf#page=5
  const [shrub,leaves,rise]=gardenShrubs.get('Toyon');
  for(const [x,z,size] of [[-272,224.2,.87],[-270,225.4,.64],[-264,226,.73],
    [-255.5,226.3,.62],[-253.6,226.4,.8],[-247,226.8,.94],
    [-264.7,217.1,.8],[-256.1,217.4,.68],[-249.7,216.8,.79]]){
    if(soil(x,z,1.25)&&fits(x,z,crownRadius.bush*size+.6)&&!nearby(trees,x,z,1.65))
      kit.put(shrub,x,ground(x,z)-.13,z,size*9,size,size*rise,size,leaves,'Toyon');
  }
  approachBeds?.finish();
  if(city)doeTerracePlanting(city,data,kit,ground,soil,trees,shade,terraceShrubs,offset);
  data.trees=trees;
  return shade;
}
