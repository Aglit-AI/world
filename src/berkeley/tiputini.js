// Puma plot, Tiputini Biodiversity Station. Approximate centre and survey
// spacing from Blake, J. Field Ornithology 95(3):12, Fig. 1. Individual
// stems, gaps and understory are inferred, never inventory observations.
import {hash2} from '../core.js';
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
  if(x0<179&&x0+cell>87&&z0<74&&z0+cell> -47){
    for(const [id,[x,z,height,spread]] of trailStand.entries()){
      if(x<x0||x>=x0+cell||z<z0||z>=z0+cell)continue;
      result.push([cx+x,cz+z,'wood',{...profile(height,spread),evergreen:true,
        puma:true,trailStem:id}]);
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
      if(east&&Math.abs(z-50)<4)continue;
      if((east||Math.abs(x-100)<14&&z> -49&&z<74)&&
        trailStand.some(([u,v])=>(u-x)**2+(v-z)**2<10))continue;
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
  [171.7,45.3,28,1.61,true],[176.5,54.4,19,1.38,true]
];

function trailEdge(x,y,z,id,tri,ground){
  const [px,pz,height,spread,east]=trailStand[id];
  const lateral=east?pz-50:px-100,side=Math.sign(lateral);
  const offset=(across,along)=>east?[-along,across]:[across,along];
  const rand=k=>hash2(id+173,47,k),phase=6.28*rand(0);
  const form=habit(height),fit=profile(height,spread);
  const radius=fit.spread*(height>34?.91:height>13?.41:.38);
  const sample=(dx,dz)=>ground(x+dx,z+dz);
  const valid=h=>Number.isFinite(h)&&h> -96;
  const width=(dx,dz)=>Math.min(Math.abs(px+dx-100),Math.abs(Math.abs(pz+dz)-50))-1.55;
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
  if(east&&height>=26){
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
  for(let i=0;i<7;i++){
    const k=70+i*12;
    const across=i<3?side*(2.52+rand(k)*.57-Math.abs(lateral)):side*(rand(k)*4.4-.9);
    const [dx,dz]=offset(across,(i-3)*1.12+rand(k+1)*1.15);
    const size=Math.min(width(dx,dz)*.94,.54+rand(k+2)*1.25);
    if(size<.34)continue;
    const h=sample(dx,dz);
    if(valid(h))fan(dx,dz,h-.04,size,k+3,i===4);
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
  if(id===24||id===26||id===27||id===30||east&&height<12){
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
