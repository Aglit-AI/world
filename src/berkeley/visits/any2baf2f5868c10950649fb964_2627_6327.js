// OSM corners clockwise from Parker. March 2025 street views and aerial.
// Heights, hidden elevations, entrance depths, planting and grade fit inferred.
// 2408: upper story and pitch inferred behind branches. No legible shop name.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [418003451,6.6,[[3288,2807],[3333,2800],[3337,2824],[3292,2832]]],
 [418003453,5.25,[[3339,2803],[3354,2801],[3359,2837],[3344,2839]]],
 [418003455,6.1,[[3366,2797],[3380,2795],[3385,2829],[3372,2832]]],
 [418003458,4.15,[[3425,2782],[3449,2778],[3462,2861],[3438,2865]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,height,pins] of sites){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.78));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)continue;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const cedar=id===418003453,shop=id===418003458,dana=id===418003451;
  const trim=cedar?'#573e30':shop?'#302f32':dana?'#eee9db':'#e0ae43';
  const wall=cedar?'#806450':shop?'#ded6bf':dana?'#c4c3c3':'#79818a';
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const face=dana?3:0,door=edges[face].l*(shop?.72:dana?.49:cedar?.82:.2);
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>l+.1)return false;
    if(dana&&k===0&&u>=.23&&u<l-.18&&Math.abs(d-2.1)<.065)return true;
    if(id===418003455&&k===0){
     if(u<=.94&&Math.abs(d-4.51)<.08)return true;
     if(d>1.14&&d<4.48&&Math.abs(Math.abs(u-door)-.8)<.075)return true;
    }
    if(k!==face)return Math.abs(d+.1)<.17;
    const r=Math.abs(u-door);
    if(cedar&&Math.abs(d-3.1)<.09&&r>.69)return true;
    return r<.73?false:Math.abs(d+.1)<.17||(r<.86&&d>-.72&&d<0);
   });
  }
  function draw(b,kit){
   const {tri,ground,glassSheet}=kit,top=b.eave,roof=cedar?'#704e40':shop?'#545359':'#595756';
   const corners=ring.map(([x,z])=>[x,top,z]);
   const ridge=(a,c,f)=>[0,1,2].map(n=>n===1?top+(dana?1.65:2.05):
    (corners[a][n]+corners[c][n])*.5*(1-f)+(corners[3-a][n]+corners[3-c][n])*.5*f);
   // Inward facing floor and ceiling. No invented rooms or interior access.
   for(const [y,up] of [[b.base,true],[top-.035,false]]){
    const q=ring.map(([x,z])=>[x,y,z]);
    for(const n of [1,2])tri(q[0],q[up?n+1:n],q[up?n:n+1],up?'#948475':'#e6dfd0');
   }
   if(shop){
    tri(corners[0],corners[2],corners[1],roof);
    tri(corners[0],corners[3],corners[2],roof);
   }else{
    const r=dana?[[1,2],[0,3]]:[[0,1],[2,3]];
    const peaks=r.map(([a,c])=>dana?
     [0,1,2].map(n=>n===1?top+1.65:(corners[a][n]+corners[c][n])*.4+
      (corners[a===1?0:1][n]+corners[c===2?3:2][n])*.1):ridge(a,c,a===0?0:.14));
    for(let k=0;k<4;k++){
     const next=(k+1)%4,m=r[0].includes(k)?0:1,n=r[0].includes(next)?0:1;
     if(id===418003455&&!k){
      const {p}=surface(...ring[0],edges[0].dx,edges[0].dz,kit);
      const half=edges[0].l/2;
      for(const side of [-1,1]){
       const point=(a,h)=>p(half+side*a,top+h,0);
       const fill=(a,b,c)=>tri(a,side===1?b:c,side===1?c:b,wall);
       const foot=point(half,0),apex=point(0,2.05);
       const lo=point(.295,.295),hi=point(.295,1.165);
       fill(foot,point(0,0),lo);
       fill(lo,point(0,0),point(0,.295));
       fill(foot,lo,hi);
       fill(foot,hi,apex);
       fill(hi,point(0,1.165),apex);
      }
      continue;
     }
     tri(corners[k],peaks[m],corners[next],!dana&&!k?wall:roof);
     if(m!==n)tri(peaks[m],peaks[n],corners[next],roof);
    }
   }
   edges.forEach(({x,z,l,dx,dz},k)=>{
    const {band,p}=surface(x,z,dx,dz,kit);
    const grade=(u,d=.1)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const low=Math.min(b.base,grade(0),grade(l))-1;
    const raised=id===418003455,cuts=[];
    function pane(u,y,w,h,split=true){
     const a=u-w/2,c=u+w/2,f=y-h/2,t=y+h/2;
     cuts.push([a,c,f,t]);
     glassSheet(p(a,f,-.085),p(c,f,-.085),h);
     for(const side of [-1,1]){
      band(u+side*(w/2+.03),y,-.04,.06,h+.12,.17,trim);
      band(u,y+side*(h/2+.03),-.04,w,.06,.17,trim);
     }
     if(split)band(u,y,-.055,w,.045,.065,trim);
    }
    if(k===face){
     const sill=grade(door)+(raised?1.92:0),head=sill+2.55;
     cuts.push([door-.77,door+.77,raised?sill:low,head]);
     for(const s of [-1,1])band(door+s*.78,sill+1.28,-.33,.09,2.56,.76,trim);
     band(door,head,-.33,1.6,.11,.76,trim);
     band(door,sill-.055,-.36,1.55,.11,.78,'#999189');
     if(raised){
      band(door,sill-.1,.62,1.92,.2,1.28,wall);
      band(door,top-.66,.74,2.35,.16,1.62,trim);
      for(const s of [-1,1])band(door+s*.9,(sill+top-.66)/2,1.18,.11,top-.66-sill,.11,trim);
      for(let n=0;n<12;n++){
       const d=1.4+n*.265,y=sill-n*.16;
       band(door,y-.09,d,1.62,.18,.28,'#454965');
       for(const s of [-1,1]){
        band(door+s*.8,y+.41,d,.055,.84,.055,trim);
        band(door+s*.8,y+.84,d,.11,.17,.29,'#333b5d');
       }
      }
     }
    }
    band(l/2,top+.06,0,l+.25,shop?.72:.22,shop?.46:.48,shop?wall:trim);
    if(shop){
     // Flat membrane and narrow longitudinal roof strip in the aerial.
     // The strip's construction and joint spacing are inferred.
     band(l/2,top+.44,0,l+.26,.06,.48,'#777776');
     if(k===1){
      band(l/2,top-.12,1,l,.27,2.12,wall);
      const run=l*.76,centre=l*.57;
      band(centre,top+.13,-5.3,run,.23,1.58,'#978d83');
      band(centre,top+.27,-5.3,run-.14,.07,1.35,'#374755');
      for(let n=0;n<=30;n++)band(centre-run/2+n*run/30,top+.32,-5.3,.056,.075,1.51,'#aca9a0');
      for(let n=0;n<32;n++){
       const u=(n+.5)*l/32;
       band(u,grade(u,1.06)-.034,1.06,l/32-.014,.08,2.1,'#b2aa9e');
      }
     }
     if(!k){
      // The street photo shows dark framing and a continuous high transom.
      const y=grade(door);
      pane(door-1.42,y+2.94,1.22,.68,false);
      for(const off of [-.37,.37])pane(door+off,y+2.94,.66,.68,false);
     }
    }
    const count=(raised||cedar)&&!k?0:shop?(!k?1:k===1?8:0):Math.max(2,Math.round(l/3.5));
    for(let n=0;n<count;n++){
     const u=shop&&!k?door-1.42:(n+.5)*l/count;
     if(k===face&&Math.abs(u-door)<1.39)continue;
     // Keep the display head below the transom even on a sloping pavement.
     const w=shop?1.22:dana?.76:1.04;
     const H=shop?(!k?grade(door)+2.48-grade(u)-.275:2.45):2.13;
     const y=shop?grade(u)+.275+H/2:top-2.25;
     for(const off of dana?[-.425,.425]:[0]){
      pane(u+off,y,w,H,!shop);
      band(u+off,y-H/2-.09,.05,w+.17,.08,.24,trim);
     }
    }
    if(cedar&&!k){
     for(const u of [l*.23,l*.54]){
      const y=grade(u)+2.03;
      for(const off of [-.55,0,.55])pane(u+off,y,.49,1.33,false);
      band(u,y-.78,.08,1.98,.11,.28,trim);
     }
     for(const u of [l*.37,l*.59])pane(u,top-.86,.91,1.18);
    }
    if(raised&&!k){
     cuts.push([l*.704-1.58,l*.704+1.58,top-3.92,top-.22]);
     pane(l/2,top+.73,.59,.87,false);
    }
    // Clip both faces of the wall and the horizontal siding to the same jambs.
    function spans(f,t,emit){
     let left=0;
     for(const [a,c,y,h] of cuts){
      if(y>=t||h<=f)continue;
      if(a>left+.0001)emit((a+left)/2,a-left);
      left=Math.max(left,c);
     }
     if(l>left+.0001)emit((l+left)/2,l-left);
    }
    cuts.sort((a,b)=>a[0]-b[0]);
    const levels=[low,top,...cuts.flatMap(c=>c.slice(2)).filter(y=>y>low&&y<top)].sort((a,b)=>a-b);
    levels.slice(1).forEach((t,i)=>{
     const f=levels[i];
     if(t>f+.0001)spans(f,t,(u,w)=>band(u,(f+t)/2,-.1,w,t-f,.2,wall));
    });
    if(shop&&!k)for(let n=1;n<17;n++){
     const y=top-n*.222;
     spans(y-.006,y+.006,(u,w)=>band(u,y,.006,w,.012,.015,'#c7bfac'));
    }
    if(!shop){
     for(let y=top-.4;y>b.base+.1;y-=.23){
      if(k===face)continue;
      spans(y-.012,y+.012,(u,w)=>band(u,y,.009,w,.023,.024,cedar?'#604836':dana?'#aca9a2':'#616974'));
     }
     for(const u of [.1,l-.1])band(u,top-2.9,.06,.15,5.8,.15,trim);
    }
    if(cedar&&!k){
     // The photographed pedestrian gate is east of the front windows.
     for(const [a,c] of [[0,door-.69],[door+.69,l]]){
      const bays=Math.ceil((c-a)/1.32),span=(c-a)/bays;
      for(let n=0;n<=bays;n++){
       const u=a+n*span,y=grade(u,3.1);
       band(u,y+.87,3.1,.09,1.86,.11,'#594638');
       if(n===bays)break;
       for(let q=0;q<8;q++)band(u+(q+.5)*span/8,y+.76,3.1,span/8-.006,1.5,.055,
        ['#8d725c','#806450','#96775c'][(q+n)%3]);
       for(const h of [.15,1.52,1.76])band(u+span/2,y+h,3.12,span,.065,.09,trim);
       band(u+span/2,y+.08,2.84,span,.22,.4,'#435538');
      }
     }
     for(let n=0;n<10;n++){
      const d=.16+n*.32,[a,,c]=p(door,0,d);
      band(door,ground(a,c)-.028,d,1.31,.09,.323,'#93897e');
     }
     for(let y=top-.18;y>b.base;y-=.18)
      spans(y-.018,y+.018,(u,w)=>band(u,y,.012,w,.036,.035,'#604836'));
    }
    if(dana&&!k){
     for(let u=.25;u<l-.2;u+=.22){
      const y=grade(u,2.1);
      band(u,y+.61,2.1,.026,1.28,.03,'#333937');
      if(u<l-.5)band(u+.11,y+.93,2.1,.24,.04,.055,'#333937');
     }
     for(let u=.6;u<l-.4;u+=.85){
      const y=grade(u,1.41),h=.37+.12*Math.sin(u*3);
      band(u,grade(u,1.05)-.035,1.05,.89,.1,1.88,'#536143');
      band(u,y+h/2,1.41,.88,h,.68,'#405235');
      band(u,y+h,1.41,.67,.17,.48,'#617343');
     }
    }
    if(raised&&!k){
     for(const s of [-1,1]){
      for(let n=0;n<24;n++)band(l/2+s*l*(n+.5)/48,top+2.05*(1-(n+.5)/24),.16,l/46,.19,.2,trim);
     }
     // Parker's angled bay sits above the garage, east of the stair.
     const bay=l*.704,sill=top-3.92;
     for(const [a,d,c,e] of [[-1.58,0,-.8,.66],[-.8,.66,.8,.66],[.8,.66,1.58,0]]){
      const [X,,Z]=p(bay+a,0,d),[A,,B]=p(bay+c,0,e);
      const w=Math.hypot(A-X,B-Z);
      const {band:strip,p:local}=surface(X,Z,(A-X)/w,(B-Z)/w,kit);
      const foot=sill+.675,head=foot+2.33;
      strip(w/2,sill+.3375,-.07,w,.675,.15,wall);
      strip(w/2,head+.3475,-.07,w,.695,.15,wall);
      for(const u of [.0625,w-.0625])strip(u,foot+1.165,-.07,.125,2.33,.15,trim);
      glassSheet(local(.125,foot,-.065),local(w-.125,foot,-.065),2.33);
      for(const y of [foot,head])strip(w/2,y,.015,w,.085,.09,trim);
      if(d||e)tri(p(bay,sill,0),local(0,sill,0),local(w,sill,0),wall);
      for(const h of [.05,.42,1.84,3.22,3.63])
       strip(w/2,sill+h,.12,w+.05,.065,.16,h===1.84?'#34394c':trim);
      for(const u of [.065,w-.065])strip(u,sill+1.84,.08,.085,3.65,.15,'#b2b3ad');
      const at=(u,y,v)=>p(bay+u,y,v);
      tri(at(0,sill+3.7,0),at(c,sill+3.7,e),at(a,sill+3.7,d),roof);
     }
     const street=grade(bay);
     band(bay,street+.92,.035,2.6,1.85,.09,'#b7b9bb');
     for(let n=1;n<6;n++)band(bay,street+n*.3,.091,2.55,.019,.019,'#97989b');
     for(let n=0;n<14;n++){
      const d=(n+.5)*.33,[a,,c]=p(bay,0,d);
      band(bay,ground(a,c)-.028,d,3.06,.09,.334,'#a6a29b');
     }
     for(let n=0;n<6;n++){
      const u=.09+.15*n,[a,,c]=p(u,0,4.51);
      band(u,ground(a,c)+.53,4.51,.095,1.11,.07,trim);
     }
     for(const y of [.27,.88])band(.46,grade(.46,4.49)+y,4.49,.91,.065,.07,trim);
    }
   });
  }
  replaceDefault(cell,h,{id:'parker-'+id,height,draw,blockedAt});
 }
}
