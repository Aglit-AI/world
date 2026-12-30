// Puma plot, Tiputini Biodiversity Station. Approximate centre and survey
// spacing from Blake, J. Field Ornithology 95(3):12, Fig. 1. Individual
// stems, gaps and understory are inferred, never inventory observations.
import {hash2} from '../../../core.js';
import {treeHeight} from './crown.js';

export const puma=[-.625,-76.161];
// Blake & Loiselle, Protocol for Use of 100-ha Plots, lines 5–7.
// Centre the 1,000 by 900 m transects on the approximate mapped centre.
// Individual bearings, tag appearance and side offsets are illustrative.
const half=500,northSouth=450,interval=50;
const arrival=[100,56];
export const pumaArrival=[puma[0]-arrival[1]/110574,puma[1]+arrival[0]/111313];
const transects=[],markers=[];
for(let z=-northSouth;z<=northSouth;z+=100){
  transects.push([-half,z,half,z]);
  for(let x=-half;x<=half;x+=interval)markers.push([x+1.12,z+1.12]);
}
for(let x=-half;x<=half;x+=200){
  transects.push([x,-northSouth,x,northSouth]);
  // The east-west run already owns every intersection.
  for(let z=-northSouth+interval;z<northSouth;z+=100)markers.push([x+1.12,z]);
}

export function pumaMarkers(frame,key,cell,roads,draw){
  if(frame.home||!key||!cell)return;
  const [cx,cz]=frame.position(...puma);
  if(Math.max(Math.abs(cx),Math.abs(cz))>14000)return;
  const [i,j]=key.split(',').map(Number);
  if(!Number.isFinite(i+j))return;
  const left=i*cell-cx,top=j*cell-cz;
  if(left>half+2||top>northSouth+2||left+cell< -half||top+cell< -northSouth)return;
  for(const [u,v] of markers){
    if(u<left||u>=left+cell||v<top||v>=top+cell)continue;
    const x=cx+u,z=cz+v;
    if(roads.surface(x,z)==='woods')draw(x,z);
  }
}

export function pumaMap(ctx,frame,x,z,radius,ppm){
  if(frame.home)return;
  const [cx,cz]=frame.position(...puma);
  if(Math.abs(x-cx)>radius+half+2||Math.abs(z-cz)>radius+northSouth+2)return;
  ctx.save();
  ctx.translate(cx,cz);
  ctx.strokeStyle='#416541';
  ctx.lineWidth=1.35/ppm;
  ctx.setLineDash([4/ppm,2/ppm]);
  ctx.beginPath();
  for(const [a,b,c,d] of transects){ctx.moveTo(a,b);ctx.lineTo(c,d)}
  ctx.stroke();
  if(ppm>.28){
    ctx.fillStyle='#fff3c4';
    const r=1.65/ppm;
    for(const [u,v] of markers)if(Math.abs(u+cx-x)<radius&&Math.abs(v+cz-z)<radius)
      ctx.fillRect(u-r,v-r,2*r,2*r);
  }
  ctx.restore();
}

export function inPuma(lat,lon){
  return Math.abs(lat-puma[0])*110574<half&&Math.abs(lon-puma[1])*111313<half;
}

// Scientific names shared by the regional catalogue and the Tiputini
// acoustic study or Field Museum field guide 904. No new range claims.
export const tiputiniRecords=new Set([
  // Blake 2024 Appendix 1, both counts present, Puma > 0 and exact local survey match.
  'Amazona amazonica','Ancistrops strigilatus','Ara ararauna',
  'Ara severus','Aratinga weddellii','Automolus infuscatus',
  'Automolus melanopezus','Bucco capensis','Cacicus cela',
  'Celeus elegans','Celeus flavus','Ceratopipra erythrocephala',
  'Cercomacroides serva','Chamaeza nobilis','Cnipodectes subbrunneus',
  'Conopophaga peruviana','Corythopis torquatus','Crypturellus soui',
  'Cyanocorax violaceus','Cymbilaimus lineatus','Dendrocolaptes certhia',
  'Dendroma erythroptera','Dichrozona cincta','Electron platyrhynchum',
  'Epinecrophylla erythrura','Epinecrophylla haematonota','Eubucco richardsoni',
  'Euphonia rufiventris','Euphonia xanthogaster','Formicarius analis',
  'Formicarius colma','Galbula albirostris','Glyphorynchus spirurus',
  'Grallaria dignissima','Gymnopithys leucaspis','Habia rubica',
  'Hafferia fortis','Herpetotheres cachinnans','Herpsilochmus dugandi',
  'Hypocnemis hypoxantha','Hypocnemis peruviana','Ibycter americanus',
  'Isleria hauxwelli','Jacamerops aureus','Lanio fulvus',
  'Legatus leucophaius','Leptotila rufaxilla','Lophostrix cristata',
  'Lophotriccus vitiosus','Malacoptila fusca','Megascops watsonii',
  'Melanerpes cruentatus','Micrastur gilvicollis','Micrastur semitorquatus',
  'Microcerculus marginatus','Mionectes oleagineus','Monasa morphoeus',
  'Myiarchus tuberculifer','Myiothlypis fulvicauda','Myrmoborus myotherinus',
  'Myrmothera campanisona','Myrmotherula axillaris','Myrmotherula brachyura',
  'Myrmotherula ignota','Myrmotherula longipennis','Myrmotherula menetriesii',
  'Nasica longirostris','Nonnula brunnea','Notharchus hyperrhynchus',
  'Nyctibius grandis','Nyctibius griseus','Nyctiphrynus ocellatus',
  'Odontophorus gujanensis','Patagioenas subvinacea','Penelope jacquacu',
  'Phaethornis malaris','Pheugopedius coraya','Philydor pyrrhodes',
  'Phoenicircus nigricollis','Piculus flavigula','Pionus menstruus',
  'Piprites chloris','Pitangus sulphuratus','Pithys albifrons',
  'Polioptila plumbea','Psarocolius bifasciatus','Psarocolius decumanus',
  'Pseudopipra pipra','Psophia crepitans','Pteroglossus azara',
  'Pteroglossus pluricinctus','Pygiptila stellaris','Ramphocaenus melanurus',
  'Rhegmatorhina melanosticta','Rhytipterna simplex','Sclerurus caudacutus',
  'Terenotriccus erythrurus','Thamnomanes ardesiacus','Thamnomanes caesius',
  'Thamnophilus murinus','Thamnophilus schistaceus','Tityra cayana',
  'Tolmomyias assimilis','Tolmomyias poliocephalus','Trogon ramonianus',
  'Veniliornis affinis','Willisornis poecilinotus','Xiphocolaptes promeropirhynchus',
  'Amazona farinosa','Ara macao','Attila spadiceus','Brotogeris cyanoptera',
  'Capito auratus','Chiroxiphia pareola','Crypturellus cinereus','Crypturellus variegatus',
  'Geotrygon montana','Lepidothrix coronata','Lipaugus vociferans','Mitu salvini',
  'Patagioenas plumbea','Pionites melanocephalus','Querula purpurata','Ramphastos tucanus',
  'Ramphastos vitellinus','Saltator grossus','Tinamus guttatus','Tinamus major',
  'Trogon melanurus','Trogon rufus','Trogon viridis','Turdus albicollis',
  'Turdus lawrencii','Tyranneutes stolzmanni',
  // Blake 2024 Appendix 1. Single populated count column is Puma for
  // DENFUL and TANSCH. Exclude Harpia-only detections.
  // Already in the local active survey. Existing habitat, time, clearance
  // and duplicate gates stay in force. No checklist fallback.
  'Dendrocincla fuliginosa','Tangara schrankii',
  // Blake 2024 App. 1: EPIORN and POECAP have counts in the Puma
  // column only. Both already have active Tiputini survey IDs.
  'Epinecrophylla ornata','Poecilotriccus capitalis',
  'Panthera onca','Tapirus terrestris','Pecari tajacu','Tayassu pecari',
  'Mazama americana','Cuniculus paca','Dasyprocta fuliginosa'
]);

// Visual analogues only. The unchanged broadleaf label is the host key
// used by groundFlora.onTrunk, never a taxonomic or Journal assertion.
// Fit the canonical crown assets within the previous clearance envelopes.
function habit(h){
  if(h>34)return 'kapok';
  if(h>23)return 'clarisia';
  if(h>13)return 'cecropia';
  return h>8?'brownea':'cacao';
}
const crowns={
    kapok:['tree_twisted_b',1,'#467947'],
    clarisia:['tree_round_b',1,'#2e6244'],
    cecropia:['tree_round_b',.72,'#719756'],
    brownea:['tree_round_c',1,'#315f37'],
    cacao:['tree_round_c',.78,'#426e3c']
};
function profile(h,spread){
  const [kind,width,tint]=crowns[habit(h)];
  return {kind,label:'Amazon broadleaf tree',rise:h/treeHeight[kind],spread:spread*width,tint};
}

// Generate in plot coordinates so adjoining streamed blocks agree. Keep
// mapped individuals and let the normal water, paving and contact checks run.
export function pumaTrees(frame,key,cell,rows){
  const [cx,cz]=frame.position(...puma);
  const [i,j]=key.split(',').map(Number);
  const x0=i*cell-cx,z0=j*cell-cz;
  if(x0>half||z0>half||x0+cell< -half||z0+cell< -half)return rows;
  const result=rows.filter(([x,z,type,data])=>type==='mapped'||data||
    Math.abs(x-cx)>=half||Math.abs(z-cz)>=half);
  if(x0<179&&x0+cell> -111&&z0<247&&z0+cell> -47){
    for(const [id,[x,z,height,spread]] of trailStand.entries()){
      if(x<x0||x>=x0+cell||z<z0||z>=z0+cell)continue;
      result.push([cx+x,cz+z,'wood',{...profile(height,spread),evergreen:true,
        puma:true,trailStem:id}]);
    }
  }
  // Taller rear cohorts behind both edges of the walk. Keep every
  // candidate in a single streamed block. Check across block seams too.
  if(x0<121&&x0+cell> -113&&z0<250&&z0+cell>24){
    for(const [x,z,data] of rearStand){
      if(x<x0||x>=x0+cell||z<z0||z>=z0+cell)continue;
      result.push([cx+x,cz+z,'wood',data]);
    }
  }
  const step=10;
  for(let a=Math.floor(x0/step);a*step<x0+cell;a++){
    for(let b=Math.floor(z0/step);b*step<z0+cell;b++){
      const rand=k=>hash2(a,b,k);
      const x=step*(a+.14+.72*rand(1)),z=step*(b+.14+.72*rand(2));
      if(x<x0||x>=x0+cell||z<z0||z>=z0+cell||Math.max(Math.abs(x),Math.abs(z))>=half)continue;
      // Narrow survey lines and a small clear arrival at their crossing.
      const along=Math.abs(z)<=northSouth&&Math.abs(x+half-200*Math.round((x+half)/200))<2.3;
      const across=Math.abs(z+northSouth-100*Math.round((z+northSouth)/100))<2.3;
      if(along||across||(x-arrival[0])**2+(z-arrival[1])**2<25)continue;
      // Keep ordinary clumps (up to 2.36 m from their stem) off the east walk.
      const east=x>107&&x<182&&Math.abs(z-50)<11;
      const west=x> -111&&x<=95&&Math.abs(z-50)<12;
      if((east||west)&&Math.abs(z-50)<4)continue;
      if(Math.abs(x-100)<20&&(Math.abs(z-150)<4.1||Math.abs(z-250)<4.1))continue;
      if(z>123&&z<252&&Math.abs(x-100)<4)continue;
      if(Math.abs(x+100)<4&&Math.abs(z-50)<29)continue;
      if((east||west||Math.abs(x-100)<14&&z> -49&&z<250)&&
        trailStand.some(([u,v])=>(u-x)**2+(v-z)**2<10))continue;
      if(x> -117&&x<125&&(Math.abs(z-50)<30||x>77&&z>=80&&z<253)&&
        rearStand.some(([u,v])=>(x-u)**2+(z-v)**2<8))continue;
      const r=rand(3),s=rand(4);
      const gap=hash2(Math.floor(a/3),Math.floor(b/3),8)<.085;
      let data;
      // Iriartea deltoidea in the subcanopy. Cyclodium trianae on the
      // shaded floor, with younger palms along the edge of openings.
      if(r<.12)data={kind:'featherPalm',height:12+10*s};
      else if(r<.21||gap)data=r<.5?{kind:'fern'}:{kind:'featherPalm',height:6+4*s};
      else{
        const high=r>.43,emergent=r>.94;
        const height=emergent?36+8*s:high?22+11*s:7+12*s;
        data=profile(height,emergent?1.22:high?1.55+.56*rand(5):.72+.52*s);
      }
      result.push([cx+x,cz+z,'wood',{...data,evergreen:true,puma:true}]);
    }
  }
  return result;
}

// Folded understory leaves around shaded tree bases. Follow the terrain
// at each clump and keep the open grid lines clear. Use the block's batch.
export function forestFloor(x,z,phase,{tri,ground},tree){
  const y=ground(x,z);
  if(y<=-96)return;
  if(tree.trailStem!==undefined)return trailEdge(x,y,z,tree.trailStem,tri,ground);
  const mature=tree.rise*treeHeight[tree.kind]>23;
  if(mature){
    for(let k=0;k<4;k++){
      const a=phase+k*1.57,r=1.2+.52*Math.sin(a*3),u=Math.cos(a),v=Math.sin(a);
      const tip=[x+r*u,ground(x+r*u,z+r*v)-.04,z+r*v];
      const ridge=[x+.32*u,y+1.25+.54*Math.cos(a),z+.32*v];
      const base=[x,y-.1,z];
      for(const side of [-1,1]){
        const foot=[x+.54*u-side*.18*v,y-.13,z+.54*v+side*.18*u];
        tri(ridge,foot,tip,side<0?'#554634':'#685541');
        tri(base,foot,ridge,'#493e31');
      }
    }
  }
  // Goeppertia variegata, low broad leaves on individual petioles.
  const a=phase*7,px=x+1.45*Math.cos(a),pz=z+1.45*Math.sin(a);
  const h=ground(px,pz)-.04,base=[px,h,pz];
  for(let i=0;i<7;i++){
    const angle=a+i*2.4,u=Math.cos(angle),v=Math.sin(angle);
    const reach=.48+.24*Math.sin(i+phase),rise=.38+.097*i;
    const tip=[px+u*reach,h+rise*.81,pz+v*reach];
    const mid=[px+u*reach*.48,h+rise*.73,pz+v*reach*.48];
    for(const side of [-1,1]){
      const rim=[mid[0]-v*.14*side,mid[1]-.085,mid[2]+u*.14*side];
      const tint=side<0?'#326444':i%2?'#659948':'#4d883d';
      const petiole=[px+u*.12,h+rise*.47,pz+v*.12];
      if(side===1)tri(base,petiole,[px+.018,h-.018,pz+.012],'#51763a');
      tri(petiole,mid,rim,tint);
      tri(mid,tip,rim,tint);
    }
  }
}

// Inferred terra firme stand at the Puma crossing. Plot metres, height,
// horizontal scale. Uneven recruitment along a small treefall opening.
// Use ordinary tree acceptance and let each accepted stem own its apron.
const trailStand=[
  [95.2,45.6,39,1.18],[104.6,53.9,27,1.66],[96.4,54.8,13,1.01],
  [103.8,44.2,23,1.65],[109.6,46,10,.84],[90.7,53.6,32,1.91],
  [96,39.7,9,.75],[106.6,37.2,36,1.12],[95.3,32.1,30,1.86],
  [103.6,30.3,12,.93],[96.2,26.7,17,1.32],[104.8,23.1,27,1.68],
  [94.4,17,37,1.2],[103.7,16.8,8,.87],[96,10.6,22,1.41],
  [106.1,6.5,29,1.83],[95.1,61.8,28,1.72],[103.9,64,12,1.08],
  [94.7,69.4,11,.86],[105.3,70.2,33,1.83],
  // North to the next crossing. Low regeneration in a break between tall crowns.
  [94.9,3.7,35,1.09],[103.9,-.9,12,.86],[96.2,-4.3,16,1.02],
  [105.1,-8,30,1.81],[94.6,-11.4,25,1.61],[103.8,-14,8,.77],
  [96,-18.2,7,.73],[106.7,-21,12,.98],[95.1,-25.5,38,1.21],
  [104.4,-28.3,32,1.72],[96.4,-32.5,10,.84],[105.9,-35.4,21,1.48],
  [94.2,-39.1,28,1.77],[103.7,-42.5,11,.91],[96,-45.4,18,1.33],
  // East arm from the existing crossing to the next 50 m survey pole.
  // Last field selects the lateral axis. Preserve previous stem IDs and seeds.
  [111.7,54.7,29,1.8,true],[115.2,45.6,23,1.51,true],
  [118.9,53.9,11,.91,true],[121.4,44.2,37,1.17,true],
  [125.8,55.6,33,1.86,true],[128.5,46.1,9,.8,true],
  [132.2,53.8,8,.74,true],[136.4,45.7,15,1.19,true],
  [139.6,55.1,26,1.52,true],[143.5,44.8,36,1.08,true],
  [146.7,54.3,12,1.03,true],[151.9,45.4,28,1.76,true],
  [152.8,56.2,20,1.36,true],
  // Continue beyond the second PVC pole. Leave the east-west sightline open.
  [157.4,45.1,31,1.78,true],[159.3,54.1,10,.91,true],
  [164.5,46.2,14,1.05,true],[166.2,55.6,37,1.17,true],
  [171.7,45.3,28,1.61,true],[176.5,54.4,19,1.38,true],
  // Opposite arm from the crossing toward the western river side.
  // The fifth field means an E-W transect; the sixth marks the west bed.
  [88.8,45.3,27,1.53,true,true],[85.3,54.1,11,1.07,true,true],
  [82,46,9,.83,true,true],[77.8,55.7,36,1.1,true,true],
  [73.3,44.6,26,1.6,true,true],[70.7,54.2,7,.91,true,true],
  [65.9,45.9,15,1.18,true,true],[61.4,54.6,21,1.51,true,true],
  [56.9,44.4,31,1.72,true,true],[53.3,54,12,.89,true,true],
  [48.4,45.2,17,1.24,true,true],
  // The next survey interval opens around low regrowth. Retain earlier
  // indices, and flag each new bed so distant blocks pay no extra cost.
  [43.2,54.3,27,1.52,true,true,1],[37.9,44.5,18,1.27,true,true,1],
  [32.4,54.9,12,.94,true,true,1],[27.2,45.8,7,.82,true,true,1],
  [20.8,54.4,14,1.08,true,true,1],[15.6,44.1,33,1.67,true,true,1],
  [9.8,55.6,24,1.48,true,true,1],[3.2,45.7,16,1.22,true,true,1],
  // A second interval on the same transect. The axis remains forest,
  // not a channel. Retain the stream mask as the only water authority.
  [-2.8,55.8,29,1.48,true,true,2],[-8.1,44.6,17,1.16,true,true,2],
  [-14.3,54.4,8,.87,true,true,2],[-19.7,45.7,12,.95,true,true,2],
  [-26.3,55.3,25,1.49,true,true,2],[-32.4,44.7,30,1.57,true,true,2],
  [-38.2,54.1,16,1.12,true,true,2],[-45.1,45.8,11,1.03,true,true,2],
  [-51.2,54.7,23,1.34,true,true,2],
  // Continue west along the same survey axis to the next crossing.
  // Leave a wider opening around both lines at the corner.
  [-56.8,45.4,28,1.58,true,true,3],[-62.7,54.1,11,.95,true,true,3],
  [-68.3,44.2,36,1.12,true,true,3],[-73.9,55.1,18,1.27,true,true,3],
  [-79.5,45.6,8,.82,true,true,3],[-85.2,54.3,14,1.14,true,true,3],
  [-91.4,44.2,26,1.65,true,true,3],[-93.6,55.1,28,1.56,true,true,3],
  [-106.6,44.8,16,1.22,true,true,3],[-107.2,55.6,30,1.7,true,true,3],
  // South return. Retain all earlier indices and vary the crown layers
  // between the last old stems and the next interval marker.
  [96.1,74.4,15,1.06],[104.3,76.3,10,.91],[93.9,80.8,34,1.73],
  [103.9,82.7,19,1.18],[96.3,85.1,11,.87],[105.8,87.6,37,1.13],
  [94.5,91.4,28,1.65],[103.7,93.6,9,.78],
  // Across the 100 m marker, retaining the measured transect axis.
  [95.9,97.3,12,1.02],[105.3,100.4,32,1.79],[94.7,104.8,38,1.11],
  [103.8,106.9,16,1.09],[95.9,110.6,10,.91],[106.4,116.1,27,1.62],
  [94.9,119.3,21,1.31],[103.8,122.6,12,.93],
  // Last interval before the south crossing. Keep all earlier host indices.
  [96.2,125.7,27,1.62],[105.6,128.8,35,1.08],[95.7,132.3,11,.99],
  [103.8,135.9,17,1.22],[94.8,139.4,30,1.55],[104.9,142.1,12,.94],
  [96.1,145.5,16,1.17],
  // Resume beyond the east-west line, leaving the marker in the open.
  [105.4,155.1,39,1.16],[96.3,156.8,12,.93],[104.1,160.3,18,1.04],
  [94.8,163.7,31,1.57],[103.9,167.5,10,.89],[96.2,170.1,15,1.19],
  [105.6,174.4,26,1.61],
  // South to the next pole. A lower break between taller evergreen
  // crowns leaves a sightline back along the original survey axis.
  [95.3,178.2,30,1.54],[104.2,182.6,16,1.11],[96.2,186.7,11,.92],
  [104.9,190.3,10,.88],[94.5,194.8,36,1.09],[105.3,197.2,28,1.56],
  // A small treefall opening beyond the intermediate pole.
  [95.4,202.1,33,1.58],[104.8,205.4,17,1.14],[106.4,212.7,10,.83],
  [95.8,215.3,12,.98],[104.5,218.1,16,1.21],[94.6,222.2,28,1.63],
  // Closed forest on the approach to the transverse line at z=250.
  [105.4,225.9,38,1.17],[96.3,229.4,15,1.13],[104.2,233.1,29,1.66],
  [94.9,237.8,32,1.73],[103.9,241.2,11,.87],[95.7,245.4,26,1.49]
];

// Unpruned terra firme, with small canopy breaks. The foreground
// still belongs to the fitted stems. Reuse the same crowns and contacts.
const rearStand=[];
for(let k=-14;k<=14;k++)for(const side of [-1,1]){
  const r=i=>hash2(k,side,810+i);
  if(r(0)<.12)continue;
  for(let j=0;j<3;j++){
    const x=k*8+1.9+4*r(1+j)+(j===1?2:0);
    const z=50+side*(9.8+j*5.1+3.1*r(4+j));
    if(Math.min(Math.abs(x-100),Math.abs(x+100))<4.25||
       trailStand.some(([a,b])=>(x-a)**2+(z-b)**2<15)||
       rearStand.some(([a,b])=>(x-a)**2+(z-b)**2<13))continue;
    const seed=r(7+j),growth=r(10+j);
    // Understory Brownea, slender Iriartea, a broken Clarisia canopy
    // and isolated Ceiba emergents. Avoid regularly repeated heights.
    const plant=j===0&&seed<.43?{kind:'featherPalm',height:12+9*growth}:
      j===0?profile(8.4+4.5*growth,.92+.31*seed):
      j===1&&seed<.28?profile(15+7*growth,1.18+.31*seed):
      j===2&&seed>.88?profile(35+6*growth,1.03):
      profile(24+9*growth,1.47+.43*seed);
    rearStand.push([x,z,{...plant,evergreen:true,puma:true}]);
  }
}

// Feather palms below broken Clarisia crowns beyond the south corridor.
// Keep both shoulders irregular and let existing mapped stems win.
for(const side of [-1,1])for(let i=0;i<30;i++){
  const rnd=k=>hash2(i,side,1860+k);
  for(let j=0;j<2;j++){
    if(rnd(j)<.22)continue;
    const x=100+side*(8.4+6*j+3.1*rnd(2+j)),z=75.4+5.86*i+3.2*rnd(4+j);
    // Keep the new cross-line clear behind the first rank too.
    if(Math.abs(z-150)<4.8||Math.abs(z-250)<4.8)continue;
    // Let light through behind the fallen tree, retaining the rear canopy.
    if(!j&&side>0&&z>206&&z<217)continue;
    if(trailStand.some(([u,v])=>(x-u)**2+(z-v)**2<16)||
      rearStand.some(([u,v])=>(x-u)**2+(z-v)**2<19))continue;
    const plant=!j&&rnd(6)<.67?{kind:'featherPalm',height:11+10*rnd(7)}:
      profile(24+9*rnd(8+j),1.42+.56*rnd(10+j));
    rearStand.push([x,z,{...plant,evergreen:true,puma:true}]);
  }
}

function trailEdge(x,y,z,id,tri,ground){
  const [px,pz,height,spread,east,west,bed]=trailStand[id];
  const lateral=east?pz-50:px-100,side=Math.sign(lateral);
  const offset=(across,along)=>east?[-along,across]:[across,along];
  const rand=k=>hash2(id+173,47,k),phase=6.28*rand(0);
  const form=habit(height),fit=profile(height,spread);
  const radius=fit.spread*(height>34?.91:height>13?.41:.38);
  const sample=(dx,dz)=>ground(x+dx,z+dz);
  const valid=h=>Number.isFinite(h)&&h> -96;
  // At the next cross-line measure the nearest 100 m survey interval.
  const width=(dx,dz)=>Math.min(Math.abs(Math.abs(px+dx)-100),
    pz>200?Math.abs(pz+dz-250):pz>123?Math.abs(pz+dz-150):Math.abs(Math.abs(pz+dz)-50))-1.55;
  // Tapered, fluted buttresses. Sample each toe independently on slopes.
  if(height>23)for(let i=0;i<6;i++){
    const a=phase+i*1.047+.38*rand(i+1),u=Math.cos(a),v=Math.sin(a);
    const length=Math.min(width(0,0),radius+1+rand(10+i));
    const h=sample(length*u,length*v);
    if(!valid(h))continue;
    const point=(r,H,w)=>[x+u*r-v*w,H,z+v*r+u*w];
    const top=point(radius*.72,y+(form==='kapok'?3.1:1.15)+1.7*rand(20+i),0);
    const bend=point(radius+.29,y+.82+.67*rand(30+i),.12);
    const toe=point(length,h-.05,.03);
    for(const s of [-1,1]){
      const foot=point(radius+.34,y-.17,.29*s);
      const flank=point(radius*.46,y-.13,.42*s);
      const bark=s<0?'#594837':'#776348';
      const face=(a,b,c,t)=>s<0?tri(a,c,b,t):tri(a,b,c,t);
      face(top,bend,foot,bark);face(top,foot,flank,'#493829');
      face(bend,toe,foot,i%3?bark:'#596039');
    }
  }
  // Faceted woody climbers and fallen timber share the district vertex bin.
  function limb(a,b,r,t,vertical){
    const ring=(p,w,j)=>{
      const angle=j*2*Math.PI/5,c=w*Math.cos(angle),s=w*Math.sin(angle);
      return vertical?[p[0]+c,p[1],p[2]+s]:[p[0]+c,p[1]+s,p[2]];
    };
    for(let j=0;j<5;j++){
      const A=ring(a,r,j),B=ring(b,t,j),C=ring(b,t,j+1),D=ring(a,r,j+1);
      const tint=vertical?['#635336','#473e29','#384425','#796544','#53432b'][j]:
        ['#596437','#738044','#4f462e','#392e23','#5b4632'][j];
      if(vertical){tri(A,B,C,tint);tri(A,C,D,tint)}
      else{tri(A,D,C,tint);tri(A,C,B,tint);tri(b,B,C,'#ac8055');tri(a,D,A,'#856144')}
    }
  }
  if(height>16){
    for(let j=0;j<2;j++){
      let last;
      for(let i=0;i<=10;i++){
        const a=phase+j*2.9+i*(j?.16:-.43),r=i===10?0:radius+.1+.38*Math.sin(i*.64)**2;
        const H=i?y+i*(.81+.3*rand(44+j)):sample(r*Math.cos(a),r*Math.sin(a))-.14;
        if(!valid(H))break;
        const p=[x+r*Math.cos(a),H,z+r*Math.sin(a)];
        if(last)limb(last,p,j?.036:.073,j?.036:.073,true);
        last=p;
      }
    }
  }
  if(id===3||id===10||id===16){
    const dx=side*1.42,dz=pz<50?-1:1;
    const a=sample(dx,0),b=sample(dx+.54,dz*4.3);
    if(valid(a)&&valid(b))limb([x+dx,a+.21,z],[x+dx+.54,b+.14,z+dz*4.3],.32,.21,false);
  }
  // Wild, unpruned tiers. All branch ends stay inside the axis clearance.
  // No annual bloom or synchronized bare season inferred from one photo.
  function leaflet(start,a,length,w,drop,tone){
    const u=Math.cos(a),v=Math.sin(a);
    const p=(t,s)=>[start[0]+u*t*length-v*s,start[1]-drop*t+
      .14*length*Math.sin(t*Math.PI)-.28*Math.abs(s),start[2]+v*t*length+u*s];
    const mid=p(.47,0),tip=p(1,0);
    for(const side of [-1,1]){
      const edge=p(.47,side*w),tint=side<0?'#345e39':tone;
      const face=(a,b,c)=>side<0?tri(a,c,b,tint):tri(a,b,c,tint);
      face(start,edge,mid);face(mid,edge,tip);
    }
  }
  const low=height<=13,split=form==='cecropia',kapok=form==='kapok';
  for(let j=0;j<(low?4:3);j++){
    const a=phase+2.4*j,u=Math.cos(a),v=Math.sin(a);
    const reach=Math.min(width(0,0)-.72,low?.84:split?1.24:kapok?2.65:1.83);
    const H=y+(low?1.7+.34*j:height*(.42+.063*j));
    const joint=[x+u*reach,H+(low?.41:1.05),z+v*reach];
    limb([x,H,z],joint,low?.067:.17,low?.019:.065,true);
    if(form==='brownea'){
      // Pendant young pinnate flush, with opposite leaflets.
      let prev=joint;
      for(let k=1;k<=4;k++){
        const p=[joint[0]+u*.051*k,joint[1]-.115*k,joint[2]+v*.051*k];
        limb(p,prev,.009,.011,true);
        for(const s of [-1,1])leaflet(p,a+s*1.22,.19,.046,.143,j?'#62903c':'#bb9569');
        prev=p;
      }
    }else if(split||kapok){
      // Cecropia blades have connected lobes. Ceiba has separate leaflets.
      for(let k=0;k<7;k++){
        const angle=a+k*2*Math.PI/7;
        if(split){
          const web=q=>[joint[0]+.175*Math.cos(q),joint[1]+.043,joint[2]+.175*Math.sin(q)];
          tri(joint,web(angle+.898),web(angle),'#7ca455');
        }
        leaflet(joint,angle,split?.51:.31,split?.132:.055,split?.054:.094,split?'#98af68':'#699447');
      }
    }else{
      const cacao=form==='cacao';
      for(let k=0;k<6;k++)leaflet(joint,a+k*1.05,cacao?.36:.22,cacao?.082:.053,
        cacao?.21:.08,cacao&&j===3?'#b38c58':'#6c9441');
    }
  }
  // Juvenile Philodendron brandtianum follows the shaded trunk face.
  if(height>23&&id%2){
    for(let j=0;j<7;j++){
      const a=phase+.19*j,r=radius*.89;
      // Heart-shaped blade with a basal notch, silver interveinal sectors
      // and alternating petioles. Keep the stem attached to its host.
      const u=Math.cos(a),v=Math.sin(a),d=j%2?1:-1;
      const p=[x+r*u,y+.32+.22*j,z+r*v];
      const leaf=(w,t)=>[p[0]+u*(.14+.08*t)-v*(w+d*.095),
        p[1]+.09-.225*t-.28*Math.abs(w),p[2]+v*(.14+.08*t)+u*(w+d*.095)];
      const notch=leaf(0,0),mid=leaf(0,.46),tip=leaf(0,1);
      limb(p,notch,.009,.006,true);
      for(const sign of [-1,1]){
        const lobe=leaf(.058*sign,-.16),edge=leaf(.094*sign,.28),vein=leaf(.048*sign,.49);
        const face=(a,b,c,color)=>sign>0?tri(a,b,c,color):tri(a,c,b,color);
        face(notch,lobe,edge,'#446540');face(notch,edge,mid,'#97a97c');
        face(mid,edge,vein,'#53774b');face(vein,edge,tip,'#829b73');
        face(mid,vein,tip,'#3a6442');
      }
    }
  }
  // Shade herbs, pinnate juvenile palms and trunk rosettes. Fold each
  // blade along its midrib. Keep even the longest tips off both axes.
  function fan(dx,dz,h,size,seed,pinnate){
    // Heliconia schumanniana in the openings: two ranks on a common
    // pseudostem. Wide, arched Goeppertia leaves in the deeper shade.
    const herb=!pinnate&&seed>=73&&seed<160&&(height<=13||id===24);
    const count=pinnate?4:herb?6:7;
    if(herb)limb([x+dx,h,z+dz],[x+dx,h+size*.91,z+dz],size*.042,size*.017,true);
    for(let i=0;i<count;i++){
      const a=phase+seed+(herb?i*Math.PI+.11*i:i*2.4),u=Math.cos(a),v=Math.sin(a);
      if(herb){
        const base=[x+dx,h+size*(.30+.12*i),z+dz];
        leaflet(base,a,size*(.75+.17*rand(seed+i)),size*.128,-size*(.22+.086*i),'#709843');
        continue;
      }
      const w=size*(.65+.35*rand(seed+i)),rise=w*(.87+.13*i);
      const point=(t,d=0,drop=0)=>[x+dx+u*w*t-v*d,h+rise*t*(2.6-1.74*t)-drop,z+dz+v*w*t+u*d];
      if(!pinnate){
        // Goeppertia variegata, individually stalked broad folded blades.
        const stalk=point(.29);
        limb(point(0),stalk,.012,.008,true);
        // Goeppertia: oval blade, tapering tip and a raised midrib.
        // Only the crossing-side leaves get the extra folding.
        if(seed===73||seed===85){
          const blade=(t,b)=>[stalk[0]+w*(u*.62*t-v*b),
            stalk[1]+rise*(.23*t+.11*Math.sin(t*Math.PI))-.32*w*Math.abs(b),
            stalk[2]+w*(v*.62*t+u*b)];
          const mid=blade(.48,0),tip=blade(1,0);
          for(const side of [-1,1]){
            const A=blade(.24,side*.119),B=blade(.59,side*.153),C=blade(.83,side*.087);
            const face=(a,b,c,t)=>side>0?tri(a,b,c,t):tri(a,c,b,t);
            face(stalk,A,mid,'#466f3e');face(mid,A,B,side>0?'#70974c':'#365c36');
            face(mid,B,C,side>0?'#83a855':'#548043');face(mid,C,tip,'#537d45');
          }
        }else leaflet(stalk,a,.64*w,.154*w,-rise*.23,i%2?'#799b51':'#547e44');
        continue;
      }
      const base=point(0),mid=point(.5),tip=point(1);
      for(const s of [-1,1]){
        const tint=s<0?(i%2?'#25573a':'#386535'):(i%3?'#619440':'#87ab47');
        const rim=point(.5,s*w*.023,w*.066);
        const blade=(a,b,c)=>s<0?tri(a,c,b,tint):tri(a,b,c,tint);
        blade(base,rim,mid);blade(mid,rim,tip);
        for(let k=0;k<5;k++){
          const t=.25+k*.126;
          const spine=q=>q<=.5?point(q,0,rise*1.74*q*(.5-q)):point(q,0,rise*1.74*(q-.5)*(1-q));
          blade(spine(t),point(t+.2,s*w*(.32-.032*k),w*.19),spine(t+.105));
        }
      }
    }
  }
  // Guzmania lingulata: short, narrow radial tank on the lower trunk.
  if(height>16){
    const [dx,dz]=offset(-side*radius*.87,0);
    const base=[x+dx,y+2.6+rand(48)*2,z+dz];
    for(let k=0;k<11;k++)leaflet(base,phase+2.4*k,.39-.022*k,.034,-.065-.024*k,'#8ea946');
  }
  // High branch forks with banded tank rosettes, inspired by the station's
  // canopy Aechmea. Illustrative only, never a ground-level collection target.
  if((east&&height>=26)||id===134||id===137){
    const fork=y+height*(.47+.08*rand(610));
    const dz=side*(radius+.86),dx=.39*(rand(611)-.5);
    const joint=[x+dx,fork+.68,z+dz];
    const span=(a,b,r,t)=>side>0?limb(a,b,r,t,false):limb(b,a,t,r,false);
    span([x,fork,z],joint,.26,.16);
    span(joint,[x+dx+.42,fork+1.24,z+dz+side*.91],.16,.057);
    span(joint,[x+dx-.53,fork+1.56,z+dz+side*.52],.12,.046);
    for(let j=0;j<12;j++){
      const angle=phase+j*2.4,u=Math.cos(angle),v=Math.sin(angle);
      const reach=.73-.04*j,rise=.37+.042*j;
      function blade(t,w){
        const r=t*reach;
        return [joint[0]+r*u-w*v,joint[1]+rise*t*(1.86-.86*t)-Math.abs(w)*.27,
          joint[2]+r*v+w*u];
      }
      for(let k=0;k<5;k++){
        const t=k/5,s=(k+1)/5,w=k===0?.021:.067,W=k===4?0:.067;
        const A=blade(t,w),B=blade(t,-w),C=blade(s,W),D=blade(s,-W);
        const tint=k%2?'#704632':j%3?'#91ad44':'#75903a';
        tri(B,A,C,tint);
        if(W)tri(B,C,D,tint);
      }
    }
  }
  // Woody loops drop in pairs from the lower canopy. Keep both legs
  // rooted in the same trunk and train the bight along the forest edge.
  if(east&&height>25){
    const drop=2.8+rand(510)*1.65;
    for(let j=0;j<2;j++){
      let prev;
      for(let k=0;k<=12;k++){
        const t=k/12,bow=Math.sin(Math.PI*t);
        const [dx,dz]=offset(-side*bow*(radius+.39+j*.17),
          bow*(1.38+2.3*t+j*.31)+.27*Math.sin(t*6.28));
        const p=[x+dx,y+drop+j*.49+(5.3+j)*(1-bow),z+dz];
        if(prev)limb(k<=6?p:prev,k<=6?prev:p,.041-j*.016,.041-j*.016,true);
        prev=p;
      }
    }
  }
  // Retain the near blades but trade some back-row fans for lower cover.
  for(let i=0;i<(bed?4:7);i++){
    const k=70+i*12;
    const across=i<3?side*(2.52+rand(k)*.57-Math.abs(lateral)):side*(rand(k)*4.4-.9);
    const [dx,dz]=offset(across,(i-3)*1.12+rand(k+1)*1.15);
    const size=Math.min(width(dx,dz)*.94,.54+rand(k+2)*1.25);
    if(size<.34)continue;
    const h=sample(dx,dz);
    if(valid(h))fan(dx,dz,h-.04,size,k+3,i===4);
  }
  // Cyclodium trianae analogue. A ground-level rosette, arching rachis
  // with tapering lateral pinnae, and one terminal blade per frond.
  function fern(dx,dz,scale,seed){
    const h=sample(dx,dz),size=Math.min(scale,.84*width(dx,dz));
    if(!valid(h)||size<.35||Math.abs(h-y)>1.4)return;
    for(let j=0;j<5;j++){
      const a=phase+2.4*j+seed,u=Math.cos(a),v=Math.sin(a);
      const L=size*(.68+.29*rand(seed+j));
      const point=(t,w=0)=>[x+dx+L*(t*u-w*v),
        h-.025+L*(1.43*t-.99*t*t-.29*Math.abs(w)),z+dz+L*(t*v+w*u)];
      const shade=j%2?'#39623b':'#497739';
      for(let i=0;i<5;i++){
        const t=i*.18,b=t+.18;
        const A=point(t,-.012),B=point(t,.012),C=point(b,.012),D=point(b,-.012);
        tri(A,B,C,'#839453');tri(A,C,D,'#839453');
        if(!i)continue;
        const w=.26-.031*i,left=point(b+.015,w),right=point(b+.035,-w);
        tri(B,left,C,shade);tri(A,D,right,j%2?'#6a9142':'#518139');
      }
      tri(point(.9,-.012),point(.9,.012),point(1.06),'#71984c');
    }
  }
  // Follow large buttress toes over the local relief. Each ridge
  // narrows into the soil, without raising or flattening the surface.
  if(id>=108&&id<=139&&height>23){
    for(let i=0;i<6;i++){
      const a=phase+i*1.047+.38*rand(i+1),u=Math.cos(a),v=Math.sin(a);
      const L=Math.min(width(0,0),radius+1+rand(10+i));
      let prior;
      for(let k=0;k<=5;k++){
        const t=k/5,r=L-.51+t*(1.52+.85*rand(2010+i));
        const w=.03+.17*Math.sin(t*5+i),dx=u*r-v*w,dz=v*r+u*w;
        const h=sample(dx,dz),b=.21-.175*t;
        if(!valid(h)||width(dx,dz)<b+.04||Math.abs(h-y)>1.32||
          prior&&Math.abs(h-prior.h)>.33){
          if(prior)tri(prior.C,prior.A,prior.B,'#56402a');
          break;
        }
        const A=[x+dx-v*b,h-.09,z+dz+u*b],B=[x+dx+v*b,h-.09,z+dz-u*b];
        const C=[x+dx,h+.31-.35*t,z+dz];
        if(prior){
          tri(prior.C,prior.A,C,'#5f4a30');tri(C,prior.A,A,'#56402a');
          tri(prior.B,prior.C,B,'#725939');tri(B,prior.C,C,'#685337');
        }
        prior={A,B,C,h};
        if(k===4&&i%2===0)fern(dx-v*.43,dz+u*.43,.83,2040+6*i);
      }
    }
  }
  if(bed){
    fern(1.5,-side*.94,.84,710);
    fern(-1.05,-side*1.22,.63,720);
  }
  // Fallen stem sections follow ground height along the forest edge.
  // Rooted shade fern pockets along one side of each bole.
  if(bed===3&&(height===18||height===26)){
    const dx=-1.43,dz=side*1.02;
    let previous;
    for(let j=0;j<=5;j++){
      const u=dx-.18*j,v=dz+.79*j*side,h=sample(u,v);
      if(!valid(h)||width(u,v)<.58||Math.abs(h-y)>1.4){previous=null;continue}
      const r=.29-.028*j,p=[x+u,h+.51*r,z+v];
      if(previous&&Math.abs(previous[1]-p[1])<.45){
        if(side>0)limb(previous,p,r+.028,r,false);
        else limb(p,previous,r,r+.028,false);
      }
      if(j%2)fern(u-.48,v,.56+.16*rand(900+j),910+j*6);
      previous=p;
    }
  }
  // Costus scaber in small breaks in the canopy. One spiral of leaves
  // around each gently bowed cane. No fixed annual flower calendar.
  if((bed===2&&height<=17)||id===110||id===113||id===131){
    for(let j=0;j<3;j++){
      const [dx,dz]=east?[-2.15+.38*j,-side*(.76+.27*rand(761+j))]:
        [-side*(1.12+.39*rand(761+j)),-1.71+.54*j];
      const h=sample(dx,dz);
      if(!valid(h)||Math.abs(h-y)>1.1||width(dx,dz)<.78)continue;
      const H=.91+.74*rand(768+j),angle=phase+j*2.13;
      const stem=t=>[x+dx+.21*t*t*Math.cos(angle),h+H*t,z+dz+.21*t*t*Math.sin(angle)];
      let prev=stem(-.04);
      for(let k=0;k<8;k++){
        const t=.3+k*.1,p=stem(t),a=angle+k*1.23;
        limb(prev,p,.016,.013,true);
        leaflet(p,a,.26+.096*Math.sin(t*3),.064,k<4?.046:-.082,
          k<3?'#497439':k<6?'#679142':'#91a84d');
        prev=p;
      }
      // Sparse terminal bracts on mature canes. Individual timing inferred.
      if(j!==1||H<1.15)continue;      limb(prev,[prev[0],prev[1]+.096,prev[2]],.017,.009,true);
      for(let k=0;k<9;k++){
        const a=angle+2.4*k,u=Math.cos(a),v=Math.sin(a);
        const r=.038-.0018*k,b=h+H+.011*k;
        const base=[prev[0],b,prev[2]],tip=[prev[0]+r*u,b+.041,prev[2]+r*v];
        const left=[tip[0]-.021*v,b+.018,tip[2]+.021*u];
        const right=[tip[0]+.021*v,b+.018,tip[2]-.021*u];
        tri(base,left,tip,'#a63422');tri(base,tip,right,'#df6230');
        tri(left,right,tip,'#c24624');
      }
    }
  }
  // Heliconia stricta habit. Two ranks of arching blades per shoot,
  // wine petioles and raised midribs. Leave the grid crossing open.
  if(id===0||id===3){
    for(let j=0;j<5;j++){
      const dx=100+side*(3.22+.39*j)-px,dz=46.82-.25*j+.46*rand(921+j)-pz;
      const h=sample(dx,dz),H=1.03+rand(941+j)*1.07;
      if(!valid(h)||Math.abs(h-y)>1.35||width(dx,dz)<1.16)continue;
      const X=x+dx,Z=z+dz,bearing=phase+j*.92;
      limb([X,h-.07,Z],[X,h+H,Z],.052,.028,true);
      for(let k=0;k<6;k++){
        const a=bearing+k*Math.PI+.34*rand(961+6*j+k),u=Math.cos(a),v=Math.sin(a);
        const reach=Math.min(width(dx,dz)-.23,1.24-.116*k),rise=.31+.21*k;
        const pt=(t,w=0)=>[X+u*t*reach-v*w,h+H*(.4+.12*k)+rise*t+
          .39*Math.sin(Math.PI*t)-.49*w*w*5,Z+v*t*reach+u*w];
        for(let i=0;i<5;i++){
          const l=i/5,r=(i+1)/5,A=pt(l),B=pt(r);
          for(const sign of [-1,1]){
            const edge=t=>pt(t,sign*[.012,.016,.154,.18,.123,0][Math.round(t*5)]);
            const C=edge(l),D=edge(r),tone=i===0?'#793e34':sign<0?'#295538':k>3?'#659747':'#417942';
            const face=(a,b,c)=>sign>0?tri(a,b,c,tone):tri(a,c,b,tone);
            face(A,C,B);
            if(i<4)face(B,C,D);
          }
        }
      }
    }
  }
  // Socratea exorrhiza in the next opening. Open stilt cones, tilted
  // crownshafts and irregular clusters of pinnae on rising rachises.
  if(id===6||id===7){
    const dx=100+side*(id===6?2.85:3.12)-px,dz=(id===6?37.55:39.65)-pz;
    const h=sample(dx,dz),H=id===6?5.67:4.76;
    if(valid(h)&&Math.abs(h-y)<1.45&&width(dx,dz)>.85){
      const foot=[x+dx,h+1.23,z+dz],top=[x+dx-side*.68,h+H,z+dz+.26];
      for(let j=0;j<7;j++){
        const a=phase+j*.898,r=.52+.32*rand(1020+j);
        const U=dx+r*Math.cos(a),V=dz+r*Math.sin(a),b=sample(U,V);
        if(valid(b)&&Math.abs(b-h)<.8)limb([x+U,b-.07,z+V],foot,.036,.063,true);
      }
      limb(foot,top,.104,.081,true);
      for(let j=0;j<10;j++){
        const a=phase+j*2.4,u=Math.cos(a),v=Math.sin(a),L=2.07-.009*j*j;
        const pt=(t,w=0)=>[top[0]+L*t*u-v*w,top[1]+(.24*j-.39)*t+
          .63*Math.sin(Math.PI*t),top[2]+L*t*v+u*w];
        for(let i=0;i<8;i++){
          const l=i/8,r=l+.125,A=pt(l,.025),B=pt(l,-.025),C=pt(r,.025),D=pt(r,-.025);
          tri(A,C,B,'#69833b');tri(B,C,D,'#69833b');
          if(!i)continue;
          for(const s of [-1,1]){
            const f=rand(1030+16*j+2*i+s),len=(.43+.32*f)*Math.sin(Math.PI*l)**.43;
            leaflet(pt(l+.05*f),a+s*(.84+.57*f),len,.098+.061*f,
              len*(.12+.78*f-.047*j),j<4?'#34633b':'#578644');
          }
        }
      }
    }
  }
  // Loop each woody liana back to its own accepted host. No dependence
  // on a second stem surviving the terrain and spacing filters.
  if(id===0||id===3){
    const reach=Math.abs(lateral)-(id===0?.34:.83);
    for(let j=0;j<(id===0?2:1);j++){
      const strand=t=>{
        const bow=Math.sin(Math.PI*t);
        return [x-side*bow*(reach-.68*j+.12*Math.sin(13*t)),
          y+8.4+j*.94-(4.28+.35*j)*bow+1.48*t+side*.44,
          z+bow*(3.4*(t-.5)+1.43*j+.32*Math.cos(15*t))];
      };
      for(let k=0;k<18;k++){
        const A=strand(k/18),B=strand((k+1)/18),r=j?.029:.065;
        // Rotate the section through the low bend.
        const ring=(p,i)=>{
          const a=Math.PI*(p===A?k:k+1)/18,w=r*Math.cos(i*1.571);
          return [p[0]+side*w*Math.sin(a),p[1]+w*Math.cos(a),p[2]-side*r*Math.sin(i*1.571)];
        };
        for(let i=0;i<4;i++){
          const a=ring(A,i),b=ring(B,i),c=ring(A,i+1),d=ring(B,i+1);
          const tone=i===0||i===3?'#635538':'#423b28';
          tri(a,c,b,tone);tri(b,c,d,tone);
        }
        // Guzmania lingulata analogue on the heavier vine, away from
        // the lowest point. Channelled overlapping strap leaves.
        if(j||![2,4,5,13,15].includes(k))continue;
        for(let m=0;m<13;m++){
          const a=phase+k+m*2.4,u=Math.cos(a),v=Math.sin(a);
          const L=.37+.23*rand(1200+k*13+m),tilt=.07*m;
          const pt=(t,w)=>[A[0]+u*t*L-v*w,A[1]+tilt*t*L+.16*Math.sin(t*3.14)
            +.53*Math.abs(w),A[2]+v*t*L+u*w];
          for(const s of [-1,1]){
            const edge=pt(.52,s*.047),mid=pt(.52,0),tip=pt(1,0);
            const face=(p,q,r)=>s<0?tri(p,r,q,'#456331'):tri(p,q,r,m<6?'#779134':'#96ac49');
            face(A,edge,mid);face(mid,edge,tip);
          }
        }
      }
    }
  }
  // North opening. Low spreading Brownea scaffold, paired leaflets
  // and occasional pendant young flush at the distal forks.
  if(id===6||id===9||id===17||id===125){
    const base=y+(id===17?3.81:3.18)+rand(1331)*.74;
    for(let j=0;j<(id===17||id===125?3:4);j++){
      const a=(side>0?Math.PI:0)+(j-1.5)*.74+rand(1332+j)*.26;
      const L=2.47+rand(1340+j)*.92;
      const start=[x,base+j*.34,z];
      const elbow=[x+L*.56*Math.cos(a),start[1]+.83,z+L*.56*Math.sin(a)];
      limb(start,elbow,.109,.065,true);
      for(const s of [-1,1]){
        const b=a+s*.51;
        const end=[elbow[0]+L*.53*Math.cos(b),elbow[1]+.44+rand(1350+2*j+s)*.43,
          elbow[2]+L*.53*Math.sin(b)];
        limb(elbow,end,.064,.023,true);
        for(let m=0;m<5;m++){
          const angle=b+2.4*m,flush=m===2&&s>0&&j%2;
          let last=end;
          for(let k=1;k<=4;k++){
            const d=k*(flush?.046:.154);
            const p=[end[0]+d*Math.cos(angle),end[1]+(flush?-.146*k:.21*Math.sin(k*.73)-m*.029*k),
              end[2]+d*Math.sin(angle)];
            const edge=q=>[q[0]-.01*Math.sin(angle),q[1],q[2]+.01*Math.cos(angle)];
            tri(last,edge(last),p,'#6b7939');tri(p,edge(last),edge(p),'#6b7939');
            for(const sign of [-1,1])leaflet(p,angle+sign*1.17,.246,.067,flush?.19:.09,
              flush?'#c29b75':m<3?'#699546':'#39713e');
            last=p;
          }
        }
      }
    }
  }
  // Return toward the south. A fan of climbing aroids against the
  // shaded sides of the two Clarisia hosts. Juvenile silver sectors
  // give way to larger green blades as the shoots ascend.
  if(id===16||id===1||id===133||id===136){
    for(let j=0;j<2;j++){
      const count=12+Math.floor(rand(1420+j)*8);
      let prev;
      for(let k=0;k<=count;k++){
        const a=(side>0?Math.PI:0)-side*(-.41+j*.86+.27*Math.sin(.38*k+j));
        const u=Math.cos(a),v=Math.sin(a),r=radius*.94+.06;
        const p=[x+r*u,y+.17+.32*k,z+r*v];
        if(!k){
          const h=sample(r*u,r*v);
          if(!valid(h)||Math.abs(h-y)>.94)break;
          p[1]=h-.04;
        }
        if(prev)limb(prev,p,.018,.016,true);
        prev=p;
        if(!k)continue;
        const d=k%2?1:-1,L=.23+.019*k,reach=L*.76;
        const leaf=(t,w)=>{
          const U=reach+L*(.33*t-.44*Math.abs(w)),V=L*(w+d*(.41+.21*t));
          return [p[0]+U*u-V*v,p[1]+.14-L*t,p[2]+U*v+V*u];
        };
        const notch=leaf(0,0),mid=leaf(.48,0),tip=leaf(1,0);
        limb(p,notch,.013,.009,true);
        for(const s of [-1,1]){
          const lobe=leaf(-.17,s*.22),rim=leaf(.26,s*.39),low=leaf(.64,s*.23);
          const face=(a,b,c,t)=>s<0?tri(a,c,b,t):tri(a,b,c,t);
          face(notch,lobe,rim,'#396442');face(notch,rim,mid,k<8?'#93a779':'#57803e');
          face(mid,rim,low,'#315737');face(mid,low,tip,k<8?'#859767':'#466f38');
        }
      }
    }
  }
  // Broad, oblique blades of Goeppertia variegata on separate
  // petioles. Broken patches at the four approaches to the crossing.
  if(id<4){
    const near=pz>50;
    for(let j=0;j<(near?4:6);j++){
      const dx=100+side*(2.48+.85*rand(1510+j))-px;
      const dz=(near?52.64:47.23)+(near?1:-1)*(.83*j+.39*rand(1520+j))-pz;
      const h=sample(dx,dz),size=Math.min(width(dx,dz)-.06,.83+.39*rand(1530+j));
      if(!valid(h)||size<.57||Math.abs(h-y)>1.15)continue;
      for(let m=0;m<7;m++){
        const a=phase+j+2.4*m,u=Math.cos(a),v=Math.sin(a);
        const H=size*(.34+.073*m),L=size*(.93-.057*m);
        const pt=(t,w=0)=>[x+dx+L*t*u-v*w,h-.035+H*Math.min(1,t/.32)+
          size*(.17*Math.sin(Math.PI*t)+.15*t)-.41*Math.abs(w),z+dz+L*t*v+u*w];
        for(const s of [-1,1]){
          const face=(p,q,r,t)=>s>0?tri(p,q,r,t):tri(p,r,q,t);
          let A=pt(0),B=pt(0,s*.016);
          for(const [t,w] of [[.32,.012],[.52,.124],[.73,.138],[1,0]]){
            const C=pt(t),D=pt(t,w*size*s*(s>0?1:.78));
            const tint=t<.4?'#526637':s<0?'#325a33':m%2?'#57803c':'#679447';
            face(A,B,C,tint);
            if(w)face(B,D,C,t===.52&&m%3===0?'#8aa153':tint);
            A=C;B=D;
          }
        }
      }
    }
  }
  // Treefalls in the north and south openings. Fit a single decaying bole to
  // the local grade, keeping a ragged exposed end toward the approach.
  if(id===7||id===130){
    let prev;
    for(let j=0;j<=7;j++){
      const dx=(id===7?105.18-.34*j:104.32-.22*j)-px;
      const dz=(id===7?31.78+.84*j:207.82+.96*j)-pz;
      const h=sample(dx,dz),r=id===7?.28+.026*j:.43-.024*j;
      if(!valid(h)||width(dx,dz)<r+.16||Math.abs(h-y)>1.36||
        prev&&Math.abs(h-prev.h)>.37){
        if(prev)for(let k=0;k<9;k++)tri(prev.mid,prev.rim[k],prev.rim[(k+1)%9],'#634628');
        break;
      }
      const mid=[x+dx,h+.62*r,z+dz],rim=[];
      for(let k=0;k<9;k++){
        const a=k*2*Math.PI/9,R=r*(.91+.16*rand(1610+k));
        rim.push([mid[0]+R*Math.cos(a),mid[1]+R*Math.sin(a),
          mid[2]+.35*R*Math.cos(a)+(j===7?.37*rand(1630+k):0)]);
      }
      for(let k=0;k<9;k++){
        const n=(k+1)%9,A=rim[k],B=rim[n];
        if(prev){
          const C=prev.rim[k],D=prev.rim[n];
          const bark=k<4&&rand(1650+j*9+k)<.63?'#596333':k%2?'#50402b':'#654f35';
          tri(C,D,A,bark);tri(A,D,B,bark);
        }else tri(mid,B,A,'#58412a');
        if(j===7)tri(mid,A,B,k%3?'#9a7240':'#745736');
      }
      if(j===2||j===5){
        const fork=[mid[0]+.53,mid[1]+.55,mid[2]-.28];
        limb(mid,fork,.169,.103,true);
        limb(fork,[fork[0]+.17,fork[1]+.45,fork[2]+.16],.103,.058,true);
      }
      if(j%2===1)fern(dx+.82,dz-.29,.69+.14*rand(1720+j),1730+j*6);
      prev={rim,h,mid};
    }
  }
  // Juvenile Cecropia sciadophylla in light breaks. Single slender
  // shoot with a terminal spiral of long petioles and radiating blades.
  if(id===0||id===3||id===92||id===95||id===128||id===131){
    const dx=100+side*(3.35+.41*rand(1800))-px,dz=pz<50?-2.89:2.52;
    const h=sample(dx,dz),H=2.05+1.17*rand(1801);
    if(valid(h)&&width(dx,dz)>1.54&&Math.abs(h-y)<1.25){
      const top=[x+dx-side*.19,h+H,z+dz];
      limb([x+dx,h-.08,z+dz],top,.054,.032,true);
      for(let j=0;j<9;j++){
        const a=phase+j*2.4,u=Math.cos(a),v=Math.sin(a),L=.86-.041*j;
        const base=[top[0]+side*.019*(8-j),top[1]-.069*(8-j),top[2]];
        const hub=[base[0]+u*L,base[1]+.09+.087*j,base[2]+v*L];
        limb(base,hub,.019,.011,true);
        const pt=(b,r)=>[hub[0]+r*Math.cos(b),hub[1]+r*(.27*Math.cos(b-a)-.15),
          hub[2]+r*Math.sin(b)];
        for(let k=0;k<10;k++){
          const b=a+k*Math.PI/5,len=(.45+.087*Math.cos(b-a))*(1-.042*j);
          const P=pt(b-.314,.108),Q=pt(b+.314,.108),M=pt(b,len*.63),T=pt(b,len);
          const R=pt(b-.16,len*.59),S=pt(b+.16,len*.59);
          tri(hub,Q,P,'#537d3e');tri(P,Q,M,'#629345');
          tri(P,M,R,'#547f40');tri(R,M,T,'#547f40');
          tri(M,Q,S,'#86a84f');tri(M,S,T,'#86a84f');
        }
      }
    }
  }
  // Windthrow beside the southern opening. Lower edge of the soil
  // plate sinks into the grade. Skip the whole fall on uneven ground.
  if(id===103){
    const X=104.28-px,Z=109.61-pz;
    const samples=[[0,0],[-1.1,0],[1.1,0],[-.26,1.4],[-.49,2.8],[-.62,4.2]];
    const heights=samples.map(([u,v])=>sample(X+u,Z+v));
    const h=heights[0];
    if(heights.every(H=>valid(H)&&Math.abs(H-h)<.38)&&Math.abs(h-y)<1.14){
      const center=[x+X,h+.59,z+Z];
      const rim=(k,d)=>{
        const i=k%13,a=i*2*Math.PI/13,r=.92+.22*rand(1940+i);
        return [center[0]+1.17*r*Math.cos(a),center[1]+r*Math.sin(a),
          center[2]+d+.11*Math.cos(3*a)];
      };
      const back=[center[0],center[1],center[2]+.48];
      for(let k=0;k<13;k++){
        const A=rim(k,0),B=rim(k+1,0),C=rim(k,.35),D=rim(k+1,.35);
        tri(center,B,A,k%2?'#573c29':'#483424');tri(back,C,D,'#523825');
        tri(A,B,C,'#775635');tri(B,D,C,'#65502d');
        if(k<7){
          const tip=[A[0]+.44*(A[0]-center[0]),A[1]+.14+.42*rand(1960+k),A[2]-.39];
          limb(A,back,.063,.111,false);limb(tip,A,.018,.063,false);
        }
      }
      let prev=center;
      for(let j=3;j<6;j++){
        const [u,v]=samples[j],p=[x+X+u,heights[j]+.22,z+Z+v];
        limb(prev,p,.52-.041*j,.52-.041*(j+1),false);
        prev=p;
      }
      fern(X-.92,Z-.66,.78,1980);fern(X+.85,Z+1.52,.91,1990);
    }
  }
  // Geonoma macrostachys. One ground-level crown with folded blades
  // and deeply split ends. Vary spread with clearance, not ground slope.
  const southPocket=id===16||id===19||id===94||id===97||id===122||id===126||id===134||id===139;
  for(let clump=0;clump<(southPocket?4:west&&height>20?1:0);clump++){
    const dx=southPocket?side*(2.87+.77*rand(1830+clump))-lateral:1.63+rand(605)*.56;
    const dz=southPocket?clump*1.19-2.28:-side*.85;
    const h=sample(dx,dz),size=Math.min(southPocket?.97+.62*rand(1840+clump):.86+.25*rand(606),width(dx,dz)*.9);
    if(southPocket&&Math.abs(h-y)>1.12)continue;
    if(valid(h)&&size>.54){
      for(let j=0;j<6;j++){
        const a=phase+j*2.4+clump*1.83,u=Math.cos(a),v=Math.sin(a);
        const length=size*(.7+.26*rand(620+j+clump*6)),rise=size*(.65+.095*j);
        const pt=(t,w)=>[x+dx+length*u*t-v*w,h-.03+rise*t*(2-t)-.22*Math.abs(w),z+dz+length*v*t+u*w];
        const heel=pt(.38,0),rib=pt(.69,0),notch=pt(.78,0);
        limb(pt(0,0),heel,.013,.009,true);
        for(const s of [-1,1]){
          const edge=pt(.69,s*length*.19),tip=pt(1,s*length*.17);
          const face=(a,b,c,t)=>s<0?tri(a,c,b,t):tri(a,b,c,t);
          face(heel,edge,rib,s<0?'#285436':'#617e38');
          face(rib,edge,notch,'#486e3a');
          face(notch,edge,tip,s<0?'#39603d':'#739244');
        }
      }
    }
  }
  // Recolonising a fallen bole in the northern gap. Short chords follow
  // local relief. Keep the decomposing wood outside the walking line.
  if(id===25){
    let prev;
    for(let j=0;j<=7;j++){
      const dx=1.2+.16*j,dz=.55-.87*j,h=sample(dx,dz);
      if(!valid(h)){prev=null;continue}
      const r=.36-.027*j,p=[x+dx,h+r*.63,z+dz];
      if(prev&&Math.abs(prev[1]-p[1])<.55)limb(p,prev,r,r+.027,false);
      if(j%2)fan(dx,dz,p[1]+r*.69,.31+.13*rand(410+j),430+j,false);
      prev=p;
    }
  }
  // Slender understory palms in the light well. Lean away from the
  // transect and fit the basal roots to the sampled terrain.
  if(id===24||id===26||id===27||id===30||id===124||id===135||id===138||east&&height<12){
    const [dx,dz]=offset(side*.37,2.23),h=sample(dx,dz),H=2.2+rand(460)*1.75;
    if(valid(h)){
      const [leanX,leanZ]=offset(side*.51,-.29);
      // Socratea exorrhiza juvenile. Open stilt cone, no centre post.
      const foot=[x+dx,h+.67,z+dz],crown=[x+dx+leanX,h+H,z+dz+leanZ];
      limb(foot,crown,.087,.055,true);
      for(let j=0;j<5;j++){
        const a=phase+j*1.257,u=dx+.45*Math.cos(a),v=dz+.45*Math.sin(a),b=sample(u,v);
        if(valid(b))limb([x+u,b-.05,z+v],foot,.035,.058,true);
      }
      fan(dx+leanX,dz+leanZ,h+H-.04,1.66,480,true);
      fan(dx+leanX,dz+leanZ,h+H-.04,1.22,491,true);
    }
  }
  // Curling dry leaves washed up at the trail margin.
  for(let i=0;i<38;i++){
    const k=180+i*4,[dx,dz]=offset(side*(1.17+rand(k)*3.5-Math.abs(lateral)),6*rand(k+1)-3);
    const h=sample(dx,dz);
    if(!valid(h))continue;
    const a=rand(k+2)*6.28,r=.08+.16*rand(k+3),u=r*Math.cos(a),v=r*Math.sin(a);
    const X=x+dx,Z=z+dz,A=[X-u,h+.021,Z-v],B=[X+u,h+.036,Z+v];
    tri(A,[X-v*.41,h+.064,Z+u*.41],B,i%2?'#986934':'#675033');
    tri(B,[X+v*.34,h+.049,Z-u*.34],A,i%3?'#80623a':'#b28c4a');
  }
}
