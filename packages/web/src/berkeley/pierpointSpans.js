// Pierpoint Lane. Both OpenStreetMap rings remain the collision volumes.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2621/6333.pbf
// https://www.thorntontomasetti.com/project/uber-technologies-headquarters
// https://sfocii.org/sites/default/files/inline-files/RESO%20CBD%20SD%20Exh%202.pdf#page=4
// https://sfplanning.s3.amazonaws.com/commissions/cpcpackets/2008.0850OFA-02%20UBER.pdf#page=86
// Stylized glazing, estimated joint spacing and truss proportions.
import {finishBatch} from './sfOfficePanes.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {winding} from './shops.js';

// OSM ways 1047709619 and 1047709620 preserve unrounded vertical
// dimensions. F2 starts at 16 ft 8 in, typical rise is 14 ft 4 in.
// SF Planning 2008.0850OFA-02. Dimensions are not an access grant.
export const firstRise=5.08,officeRise=4.3688;
export function pierpointSpans(data,frame){
  const [x,z]=frame.position(37.76982,-122.3885);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.model||h.campusArt||h.rim.length!==1||h.rim[0].length!==4||
       h.size<45||h.size>110)continue;
    const upper=h.lift===22&&h.height===27;
    if(!upper&&(h.lift!==13||h.height!==19))continue;
    if(Math.hypot(h.x-x+(upper?34.22:48.38),h.z-z-(upper?1.89:2.95))>=2)continue;
    const lift=firstRise+(upper?4:2)*officeRise;
    Object.assign(h,{lift,height:lift+officeRise,shape:'flat',pitched:false,unknown:false,tiered:true,levels:1,
      colour:'#304653',tile:'#735048',metadata:{...h.metadata,'building:material':'metal'},
      campusArt:{officeSpan:true,drawElevation:spanElevation,wall:spanWall,reverse:winding(h.rim[0])<0,upper}});
  }
}

// SFGATE, Thomas Smith, Pierpoint view (31006660). Open the long sides
// through both elevations, retaining the roof and lifted collision volume.
const iron='#27343b',edge='#b59c78',joint='#18252c';
function spanElevation(b,kit){
  if(kit.i===0&&b.campusArt.deck){
    const {base,quad}=kit;
    // Both caps follow the skewed span, even when the first edge is short.
    const [nw,ne,se,sw]=b.campusArt.deck;
    const at=(a,b,t,y)=>[a[0]+t*(b[0]-a[0]),y,a[1]+t*(b[1]-a[1])];
    for(let j=0;j<16;j++){
      const t=j/16,u=(j+1)/16;
      for(const [y,color] of [[base,j%2?'#39454a':'#455159'],[base-.18,j%2?'#293438':'#344045']]){
        const corners=[at(nw,sw,t,y),at(nw,sw,u,y),at(ne,se,u,y),at(ne,se,t,y)];
        quad(...(y===base?corners:corners.reverse()),color);
      }
    }
    for(const [a,b] of [[nw,sw],[se,ne]])quad(at(a,b,0,base),at(a,b,1,base),at(a,b,1,base-.18),at(a,b,0,base-.18),iron);
  }
  if(kit.l<10){
    // The bridge continues through both end walls at walking height.
    const {x,z,u,v,l,base,top}=kit;
    const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
    band(l/2,top-.42,0,l,.84,.16,iron);
    return true;
  }
  spanWall(b,{...kit,wall:kit.top},true);
  return true;
}
function spanWall(b,kit,open=false){
  const {base,wall,l,i,quad}=kit;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const h=wall-base;
  if(l<10){
    // End shoes tuck into the existing curtain walls. No ground posts.
    for(const y of [base+.38,wall-.38])band(l/2,y,.32,l,.74,.88,iron);
    return;
  }
  const lo=base+.65,hi=wall-.68;
  band(l/2,base+.32,.1,l,.64,.31,iron);
  band(l/2,wall-.34,.1,l,.68,.31,iron);
  for(const y of [lo-.08,hi+.08])band(l/2,y,.29,l,.1,.11,edge);
  for(const a of [.26,l-.26])band(a,(wall+base)/2,.21,.5,h,.42,joint);
  const side='pierpoint/'+(b.campusArt.upper?'upper':'lower')+'/'+i;
  const glass=open?finishBatch(kit,side):null;
  const n=Math.round((l-1)/1.55),w=(l-1)/n;
  for(let j=0;j<=n;j++){
    const a=.5+j*w;
    band(a,(hi+lo)/2,.12,.065,hi-lo,.12,iron);
    band(a,wall+.51,.02,.045,1.02,.05,iron);
    if(j===n||!glass)continue;
    glass.face(j,p(a,lo,.12),p(a,hi,.12),p(a+w,hi,.12),p(a+w,lo,.12));
    glass.face('guard/'+j,p(a,wall,.02),p(a,wall+1,.02),p(a+w,wall+1,.02),p(a+w,wall,.02));
  }
  glass?.mount();
  band(l/2,wall+1.02,.02,l,.055,.065,iron);
  band(l/2,hi-.4,-.24,l,.22,.12,edge);
  band(l/2,lo+1.05,-.23,l-1,.055,.07,'#939fa0');
  // King / queen post silhouettes. Keep the braces clear of the glazing.
  const nodes=b.campusArt.upper?[.5]:[1/3,2/3];
  let a=.45,y=hi;
  for(const f of [...nodes,1]){
    const c=f===1?l-.45:f*l,v=f===1?hi:lo+.13;
    quad(p(a,y-.065,-.16),p(a,y+.065,-.16),p(c,v+.065,-.16),p(c,v-.065,-.16),iron);
    if(f!==1)band(c,(hi+lo)/2,-.16,.13,hi-lo,.13,iron);
    a=c;y=v;
  }
}
