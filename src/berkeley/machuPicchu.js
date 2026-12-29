// Guardian’s House overlook, looking north-northeast across the citadel.
// The map and the outdoor visit share one camera and one destination ID.
export const machuPicchu={
  siteId:'machu-picchu',name:'Machu Picchu',title:'Machu Picchu',
  loc:[-13.165647,-72.544969],yaw:(180-16.270447)*Math.PI/180,
  view:{pitch:.12},resume:true,outdoor:true
};

// Upper terrace, along the footpath between the two stair approaches.
// OSM contributors, way 629491773. Pixel centres in Terrarium 14/4890/8796.
// Keep the DEM's local datum. Estimate a gentle crossfall on the grass
// and blend back into the ridge outside the tread. Distances in metres.
export function overlookGround(col,row,ground,datum){
  const east=(col-101.350954)*9.303491,south=(row-134.357649)*9.303491;
  const along=.953*east-.303*south,cross=.303*east+.953*south;
  const end=Math.max(0,-14-along,along-9);
  const side=Math.max(0,Math.abs(cross)-4);
  const t=Math.min(1,Math.hypot(end/15,side/14));
  const turf=datum-.01*along+.035*cross;
  return turf+(ground-turf)*t*t*(3-2*t);
}

// Pedestrian views inside the existing Machu Picchu destination.
// Only the overlook belongs in Popular. Keep the unqualified name
// focused on that view even when the district visits are available.
export const machuPicchuWalks=[
  ['w844863621','Casa del Inka',[-13.16396829, -72.54484295],[-13.16391951, -72.54487204],.11,'royal residence royal palace residencia real casa del inca palacio del inca conjunto 16'],
  ['w1436032058','Templo del Cóndor',[-13.16353866,-72.54455757],[-13.16358666,-72.54454005],.19,'temple of the condor templo del condor cripta condor temple wings'],
  ['w844865415','Espejos de Agua',[-13.16328558, -72.54460048],[-13.16326945, -72.54454593],.25,'sala de los morteros sala de espejos de agua water mirrors reflecting pools stone mortars'],
  ['q634026','Templo de la Luna',[-13.15142901,-72.54626587],[-13.15148658,-72.54621011],.015,'gran caverna great cavern temple of the moon waynapicchu huayna picchu'],
  ['q845427','Montaña Huayna Picchu',[-13.15667085,-72.54603309],[-13.16359884,-72.54525499],.30,'waynapicchu wayna picchu huaynapicchu mountain cima summit'],
  ['n3675820727','Huchuy Picchu',[-13.16097783,-72.54670896],[-13.16310355,-72.54565801],.07,'huchuypicchu montaña mountain cima summit'],
  ['n5942890354','Control Waynapicchu',[-13.16162133,-72.54582199],[-13.16157532,-72.54580077],.01,'huayna picchu wayna picchu mountain checkpoint huchuy picchu caseta de control montaña'],
  ['n9726879350','Roca Sagrada',[-13.16177285,-72.54583103],[-13.1617231,-72.54578382],.01,'sacred rock roca sagrada waka huaca wayranas'],
  ['w1436032059','Templo del Sol',[-13.16414856,-72.54482924],[-13.16413289,-72.54478375],-.24,'temple of the sun torreón torreon sun temple'],
  ['w1436032059-cave','Tumba Real',[-13.16403714,-72.54466372],[-13.16405688,-72.54472104],-.19,'royal tomb mausoleum mausoleo real cave cueva'],
  ['n13198843223','Roca Funeraria',[-13.16536238,-72.54471376],[-13.16538949,-72.54470743],.36,'funerary stone rock mortuary piedra funeraria'],
  ['w1591393591','Casa del Guardián',[-13.16529434,-72.54468964],[-13.1652645,-72.54465136],-.11,'guard house guardian s house watchman hut guardhouse casa vigilante'],
  ['n874540069','Puerta de la Ciudad',[-13.16479426,-72.545042],[-13.1647471,-72.545042],.18,'city gate main entrance sacred gate portada principal'],
  ['n874540036','Intihuatana',[-13.16310355,-72.54565801],[-13.16307493,-72.54568306],.12,'intiwatana intihuantana sun stone'],
  ['w844865406-court','Plaza Sagrada',[-13.16368522,-72.54533285],[-13.16365586,-72.54532697],.05,'sacred plaza temple square'],
  ['w844865406','Templo Principal',[-13.16367878,-72.5453288],[-13.16359317,-72.54537954],.02,'principal temple main temple'],
  ['w844865407','Templo de las Tres Ventanas',[-13.16366971,-72.54532668],[-13.16361233,-72.54525427],.03,'temple of the three windows 3'],
  ['w844865408','Casa del Sacerdote',[-13.16368125,-72.54530211],[-13.16375442,-72.54523728],.04,'house of the high priest priests house'],
  ['w1436032057','Casa de los Ornamentos',[-13.16349103,-72.54543951],[-13.16353595,-72.54541183],.07,'sacristy sacristia cámara chamber of ornaments']
];

// The coarse DEM misses both summits. Estimated ridge sections, south
// to north: distance north of the overlook, easting, crest metres ASL,
// west and east fall per metre. Huayna crest from geological fig. 1
// (Carlotto, modified 1999), Huchuy from OSM node 3675820727.
// Intervening heights and transverse profiles are not surveyed sections.
const spine=[
  [533,-139,2424,.35,.42],[584,-123,2405,.34,.4],
  [614,-107,2396,.34,.37],[648,-104,2401,.39,.32],
  [680,-94,2413,.45,.39],[712,-93,2429,.5,.42],
  [744,-110,2447,.51,.46],[772,-112,2461,.54,.51],
  [810,-108,2483,.57,.6],[832,-111,2498,.62,.62],
  [855,-125,2515,.68,.6],[874,-138,2531,.75,.52],
  [894,-119,2550,.56,.55],[912,-119,2569,.56,.68],
  [938,-115,2597,.62,.68],[956,-112,2617,.85,.74],
  [977,-111,2642,.98,.85],[995,-111,2670,1.02,.99],
  [1006,-111,2677,1.04,1.02],[1024,-113,2654,1.01,.93],
  [1057,-124,2606,.81,.86],[1110,-116,2548,.57,.61],
  [1190,-93,2498,.6,.7]
];
function fade(t){
  const k=Math.max(0,Math.min(1,t));
  return k*k*(3-2*k);
}
export function mountainGround(a,b,y){
  const x=(a-101.350954)*9.303491,n=(134.357649-b)*9.303491;
  if(x< -393||x>131||n<467||n>1190)return y;
  // Small western spur above the lower branching path.
  const r=Math.hypot((x+188.83)*.87,(n-520.71)*.73);
  if(r<53){
    const crown=2479-1.16*Math.max(0,r-7.6);
    y+=Math.max(0,crown-96-y)*fade((53-r)/36);
  }
  if(n<=533)return y;
  let k=1;
  while(k<spine.length-1&&n>spine[k][0])k++;
  const lo=spine[k-1],hi=spine[k],t=(n-lo[0])/(hi[0]-lo[0]);
  const lerp=i=>lo[i]+(hi[i]-lo[i])*t;
  const dx=x-lerp(1),dist=Math.abs(dx);
  const crestY=lerp(2)-96;
  const summit=fade((n-974)/23)*fade((1024-n)/14);
  const half=8+3*summit;
  const ledge=Math.max(0,dist-half);
  const cut=lerp(dx<0?3:4)*ledge;
  let crest=crestY-cut*ledge/(ledge+4);
  // Canted shoulder under the hairpins. The eastward return crosses
  // the contours, gaining height even when it turns toward the city.
  if(n>850&&n<944){
    const shoulder=fade((n-850)/30)*fade((944-n)/30)*fade((67-dist)/40);
    const bench=2553-96+.74*(x+121)+.48*(n-885)+.52*Math.max(0,n-897);
    crest+=(bench-crest)*shoulder;
  }
  // The north saddle and the narrow eastern spur carry the return
  // loop. Leave an irregular crown between the two mapped approaches.
  if(n>910&&n<1080){
    const apron=fade((n-910)/47)*fade((1080-n)/45)*fade((90-dist)/44);
    const east=Math.max(0,x+109);
    const rim=2616+1.27*(n-951)-.36*east;
    const lip=2614+.15*east+.58*(n-952);
    const cap=2677-1.02*Math.max(0,Math.hypot((x+110)*.88,(n-1001)*.77)-10);
    const shelf=Math.min(cap,Math.max(rim,lip));
    crest+=(shelf-96-crest)*apron;
  }
  const mix=fade((n-533)/128)*fade((1190-n)/120)*fade((221-dist)/158);
  let slope=y+(crest-y)*mix;
  // Round the cliff above the north switchbacks. The DEM blend cuts
  // through this shoulder where the summit path doubles back below it.
  if(n>1018&&x> -125){
    const w=fade((n-1018)/34)*fade((1190-n)/54)*fade((x+125)/46)*fade((58-x)/75);
    const ledge=2648-.85*(n-1038)-.22*(x+70)-96;
    const elbow=fade((n-1070)/45)*fade((1185-n)/36)*fade((x+120)/42);
    const bench=2572-.20*(n-1115)+.26*(x+55)-96;
    slope+=(ledge+(bench-ledge)*elbow-slope)*w;
  }
  // A gentler west bench carries the long contour trail below the crown.
  if(x< -127&&n>803){
    const flank=fade((n-886)/82);
    const w=fade((-151+24*flank-x)/(48+59*flank))*fade((365+x)/90)*fade((n-803)/85)*fade((1130-n)/100);
    const shelf=2501+.26*(x+222)-.11*(n-948)-96;
    slope+=(shelf-slope)*w;
  }
  return slope;
}
