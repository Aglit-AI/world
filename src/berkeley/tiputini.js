// Puma plot, Tiputini Biodiversity Station. Approximate centre and survey
// spacing from Blake, J. Field Ornithology 95(3):12, Fig. 1. Individual
// stems, gaps and understory are inferred, never inventory observations.
import {hash2} from '../core.js';
import {treeHeight} from './crown.js';

export const puma=[-.625,-76.161];
const half=500;
export function inPuma(lat,lon){
  return Math.abs(lat-puma[0])*110574<half&&Math.abs(lon-puma[1])*111313<half;
}

// Scientific names shared by the regional catalogue and the Tiputini
// acoustic study or Field Museum field guide 904. No new range claims.
export const tiputiniRecords=new Set([
  'Amazona farinosa','Ara macao','Attila spadiceus','Brotogeris cyanoptera',
  'Capito auratus','Chiroxiphia pareola','Crypturellus cinereus','Crypturellus variegatus',
  'Geotrygon montana','Lepidothrix coronata','Lipaugus vociferans','Mitu salvini',
  'Patagioenas plumbea','Pionites melanocephalus','Querula purpurata','Ramphastos tucanus',
  'Ramphastos vitellinus','Saltator grossus','Tinamus guttatus','Tinamus major',
  'Trogon melanurus','Trogon rufus','Trogon viridis','Turdus albicollis',
  'Turdus lawrencii','Tyranneutes stolzmanni',
  'Panthera onca','Tapirus terrestris','Pecari tajacu','Tayassu pecari',
  'Mazama americana','Cuniculus paca','Dasyprocta fuliginosa'
]);

// Generate in plot coordinates so adjoining streamed blocks agree. Keep
// mapped individuals and let the normal water, paving and contact checks run.
export function pumaTrees(frame,key,cell,rows){
  const [cx,cz]=frame.position(...puma);
  const [i,j]=key.split(',').map(Number);
  const x0=i*cell-cx,z0=j*cell-cz;
  if(x0>half||z0>half||x0+cell< -half||z0+cell< -half)return rows;
  const result=rows.filter(([x,z,type,data])=>type==='mapped'||data||
    Math.abs(x-cx)>=half||Math.abs(z-cz)>=half);
  const step=10;
  for(let a=Math.floor(x0/step);a*step<x0+cell;a++){
    for(let b=Math.floor(z0/step);b*step<z0+cell;b++){
      const rand=k=>hash2(a,b,k);
      const x=step*(a+.14+.72*rand(1)),z=step*(b+.14+.72*rand(2));
      if(x<x0||x>=x0+cell||z<z0||z>=z0+cell||Math.max(Math.abs(x),Math.abs(z))>=half)continue;
      // Narrow survey lines and a small clear arrival at their crossing.
      if(Math.abs(x-200*Math.round(x/200))<2.3||Math.abs(z-100*Math.round(z/100))<2.3||x*x+z*z<25)continue;
      const r=rand(3),s=rand(4);
      const gap=hash2(Math.floor(a/3),Math.floor(b/3),8)<.085;
      let data;
      if(r<.12)data={kind:'featherPalm',height:7+11*s};
      else if(r<.21||gap)data={kind:r<.5?'fern':'shrub'};
      else{
        const high=r>.43,emergent=r>.94;
        const kind=emergent?'tree_twisted_b':high?'tree_round_b':s<.5?'tree_round_c':'tree_round_a';
        const height=emergent?36+8*s:high?22+11*s:5+11*s;
        data={kind,label:'Amazon broadleaf tree',rise:height/treeHeight[kind],spread:emergent?1.22:high?1.55+.56*rand(5):.72+.52*s,
          tint:['#305e40','#457940','#638842','#376f50','#789947'][Math.floor(rand(6)*5)]};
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
  const mature=tree.rise>2;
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
  const a=phase*7,px=x+1.45*Math.cos(a),pz=z+1.45*Math.sin(a);
  const h=ground(px,pz)-.04,base=[px,h,pz];
  for(let i=0;i<7;i++){
    const angle=a+i*2.4,u=Math.cos(angle),v=Math.sin(angle);
    const reach=.55+.36*Math.sin(i+phase),rise=.53+.15*i;
    const tip=[px+u*reach,h+rise*.81,pz+v*reach];
    const mid=[px+u*reach*.48,h+rise*.73,pz+v*reach*.48];
    for(const side of [-1,1]){
      const rim=[mid[0]-v*.14*side,mid[1]-.085,mid[2]+u*.14*side];
      const tint=side<0?'#326444':i%2?'#659948':'#4d883d';
      tri(base,mid,rim,tint);
      tri(mid,tip,rim,tint);
    }
  }
}
