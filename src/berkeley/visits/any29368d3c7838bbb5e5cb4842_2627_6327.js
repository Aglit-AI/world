// OSM contributors, Google Maps aerial and March 2025 street views.
// Dana is the setback house behind the parking court, not 2410.
// Its bays, both rear elevations, planting species and heights are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,lat,lon,floors] of [[672832530,37.8663304,-122.2615599,3],[672832533,37.8661931,-122.2613449,2]]){
  const north=floors===3, H=floors*3.15, hits=[];
  const [cx,cz]=frame.position(lat,lon);
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0],xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
   const w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs);
   if(Math.hypot(Math.min(...xs)+w/2-cx,Math.min(...zs)+d/2-cz)<1.1&&
      Math.abs(w-(north?17:12.2))<2&&Math.abs(d-(north?30:11.5))<2)hits.push({cell,h,ring});
  }
  if(hits.length!==1)continue;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
     [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
     'hidden part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId lift tiered mappedEntry residence booked reconstruction'.split(' ').some(k=>h[k]))continue;
  const walls=ring.map(([x,z],k)=>{
   const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z);
   return {x,z,L,dx:(u-x)/L,dz:(v-z)/L};
  });
  const front=walls.find(w=>w.L>8&&(north?w.dx>.93&&w.z<cz-10:w.dz>.93&&w.x>cx+3));
  if(!front)continue;
  const entry=front.L*(north?.64:.3);
  function blockedAt(x,z){
   return walls.some(w=>{
    const a=(x-w.x)*w.dx+(z-w.z)*w.dz,d=(x-w.x)*w.dz-(z-w.z)*w.dx;
    if(w===front){
     const u=a-entry;
     if(Math.abs(u)<.71)return false;
     if(north&&((d>=0&&d<=1.73&&(Math.abs(u+3.3)<.12||Math.abs(u-.9)<.12))||
        (Math.abs(d-1.6)<.14&&u>=-3.3&&u<=.9)))return true;
    }
    return a>=-.12&&a<=w.L+.12&&Math.abs(d)<.13;
   });
  }
  function draw(b,api){
   const {T,tri,quad,ground}=api,B=b.base,top=B+H,plaster=north?'#ede8dc':'#d4c5ac',brick='#af7750',iron='#332f30';
   const contour=ring.map(([x,z])=>new T.Vector2(x,z));
   for(const face of T.ShapeUtils.triangulateShape(contour,[])){
    const points=face.map(n=>[ring[n][0],top,ring[n][1]]);
    tri(...points.reverse(),north?'#ddd9d4':'#857875',true);
   }
   for(const w of walls){
    const {x,z,dx,dz,L}=w,{band,p}=surface(x,z,dx,dz,api);
    const street=w===front;
    const low=Math.min(B,ground(x,z),ground(x+L*dx,z+L*dz))-.18;
    const wall=(l,r,y,t)=>band((l+r)/2,(t+y)/2,0,r-l,t-y,.2,plaster);
    if(street){
     wall(0,entry-.73,low,top);wall(entry+.73,L,low,top);wall(entry-.73,entry+.73,B+2.65,top);
     for(const s of [-1,1])band(entry+s*.76,B+1.33,-.28,.1,2.66,.66,iron);
     band(entry,B+2.64,-.27,1.55,.14,.74,iron);
    }else wall(0,L,low,top);
    band(L/2,top+.12,0,L+.08,.29,.26,plaster);
    band(L/2,top+.29,0,L+.14,.07,.35,'#82756a');
    const count=Math.floor(L/2.85);
    for(let k=0;k<count;k++)for(let f=0;f<floors;f++){
     const a=L*(k+.5)/count,y=B+1.69+3.15*f;
     if(street&&((!f&&Math.abs(a-entry)<1.55)||(north&&f<2&&Math.abs(a-entry+1.2)<2.65)))continue;
     band(a,y,.115,1.58,1.69,.09,'#faf5e6','windowFrame');
     band(a,y,.174,1.38,1.5,.045,'#455762','pane');
     band(a,y,.21,.06,1.51,.05,plaster);
     band(a,y+.23,.21,1.4,.055,.05,plaster);
     band(a,y-.84,.21,1.73,.1,.25,'#b6ad9b');
    }
    if(!street)continue;
    if(north){
     const mid=entry-1.2,left=mid-2.1,right=mid+2.1;
     for(const a of [left,right])band(a,B+2.72,.8,.16,5.44,1.6,brick);
     for(const [l,r] of [[left,entry-.74],[entry+.74,right]])band((l+r)/2,B+2.72,1.6,r-l,5.44,.22,brick);
     band(entry,B+4.37,1.6,1.48,2.14,.22,brick);
     for(let k=0;k<16;k++){
      const arc=n=>entry-.74+n*1.48/16;
      const rise=n=>B+2.56+Math.sqrt(Math.max(0,.74**2-(arc(n)-entry)**2));
      quad(p(arc(k),rise(k),1.72),p(arc(k+1),rise(k+1),1.72),p(arc(k+1),B+3.31,1.72),p(arc(k),B+3.31,1.72),brick);
      quad(p(arc(k),rise(k),1.72),p(arc(k+1),rise(k+1),1.72),p(arc(k+1),rise(k+1),1.48),p(arc(k),rise(k),1.48),iron);
     }
     for(let row=0;row<26;row++)for(let n=0;n<9;n++){
      const a=left+.23+n*.45+(row%2)*.12;
      if(row<16&&Math.abs(a-entry)<.98)continue;
      band(a,B+.12+row*.206,1.72,.425,.18,.035,['#ac6947','#cf9865','#82533e','#bd845a'][(row*7+n*3+n*row)%4]);
     }
     band(mid,B+4.44,1.79,1.08,1.39,.09,iron);
     for(const t of [-.26,.26])band(mid+t,B+4.44,1.85,.45,1.25,.05,'#42505a');
     tri(p(left,B+5.44,1.7),p(mid,B+6.28,1.7),p(right,B+5.44,1.7),brick);
     for(const a of [left-.14,right+.14])quad(p(a,B+5.43,0),p(mid,B+6.32,0),p(mid,B+6.32,1.85),p(a,B+5.43,1.85),'#663e34');
    }
    // Setback walk follows the sampled yard slope. Leave the shared drive clear.
    if(!north){
     const corner=(a,d)=>{const [x,,z]=p(a,0,d);return [x,ground(x,z)+.034,z]};
     for(let k=0;k<6;k++){
      const d=1.1+k*.78;
      quad(corner(entry-.68,d),corner(entry+.68,d),corner(entry+.68,d+.76),corner(entry-.68,d+.76),'#b3a99a');
      quad(corner(L-3,d),corner(L-.5,d),corner(L-.5,d+.78),corner(L-3,d+.78),'#747a49');
     }
    }
    const reach=north?1.75:.22;
    for(let n=0;n<3;n++){
     const d=reach+.16+n*.3,[u,,v]=p(entry,0,d),g=ground(u,v);
     band(entry,g+.065*(3-n),d,1.88+n*.14,.13*(3-n),.32,north?'#86523c':'#97938e');
     for(const s of [-1,1]){
      band(entry+s*.93,g+.45,d,.045,.91,.045,iron);
      band(entry+s*.93,g+.92,d,.06,.06,.34,iron);
     }
    }
    const a=north?1.3:L-1.6,[u,,v]=p(a,0,.85),g=ground(u,v);
    band(a,g+.035,.85,2.4,.08,1.3,'#747949');
    for(let k=0;k<7;k++)band(a-.92+k*.3,g+.21,.8+.16*Math.sin(k),.45,.38+.1*Math.sin(k*2),.52,k%2?'#54633a':'#657747');
   }
  }
  replaceDefault(cell,h,{id:'berkeley-'+id,height:H,draw,blockedAt});
 }
}
