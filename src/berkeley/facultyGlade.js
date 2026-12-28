// Faculty Glade, OSM node 9531600108, 2026-04-25. Metres from the
// Campanile. The circular apron and kneeling pose follow the Athletics
// guide and BARTable photograph. Dimensions and heading are estimates.
import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';
import {handmade} from './handmade.js';
import {credit} from './artCredits.js';

const id='berkeley-pappy-waldorf';
const source='https://newsarchive.berkeley.edu/news/berkeleyan/1995/0208/gazette.html';
const alumni='https://alumni.berkeley.edu/california-magazine/september-october-2008-sustainable-blueprint/spirit-pappy/';
export const facultyGladeWorks={
  [id]:{
    name:'Pappy Waldorf',place:'Faculty Glade, UC Berkeley',type:'sculpture',
    artist:'Douglas Van Howd',material:'Bronze',year:1994,yearEvent:'installation',
    credits:[credit('douglas-van-howd','sculptor',source),credit('lynn-waldorf','subject',alumni)],
    tags:['Cal football','Golden Bears','Rose Bowl','statue','4.0 Hill','Brutus Hamilton Redwood Grove','coach','Pappy’s Boys'],
    hint:'Look among the redwoods at the west end of Faculty Glade.',
    fact:'The football rests beside his knee. Douglas Van Howd set coach Lynn “Pappy” Waldorf in front of the redwood grove named for Brutus Hamilton, the athletic director who brought him to Cal in 1947. His teams went to three Rose Bowls.',
    source,center:[37.871284,-122.257017],view:[37.87127502,-122.25698286],
    pitch:.32,pose:[[2.19,1.22,-.18],[.06,.68,.01],46]
  }
};

const X=71.61713,Z=86.38347;
export function facultyGlade(city,ground,offset,store,register){
  const art=sculpture(X,Z,ground,store,offset);
  const {frame,block,oval,disk,beam,tube,shape,post,contact}=art;
  const stone=0xbaad9a,coat=0x675949,cloth=0x5a5549,shade=0x393732;
  const edge=0x887453,skin=0x89704c,shine=0xae9165,patina=0x566057;
  const yaw=Math.atan2(3,1);
  frame(0,0,yaw);
  // The low uphill lip clears the survey while the downhill skirt meets soil.
  const lip=.12;
  disk(0,0,-.18,.28,.927,0x978977,.927,56);
  disk(0,0,.1,.02,.927,stone,.912,56);
  post(0,0,.927,lip,-Infinity,'roof');
  block(0,.125,.688,.346,.01,.195,edge);
  block(0,.131,.688,.33,.004,.18,shade);
  // Leave the inscription unresolved. Only the raised double border is modeled.
  for(const s of [-1,1]){
    block(s*.157,.134,.688,.003,.002,.164,edge);
    block(0,.134,.688+s*.082,.315,.002,.003,edge);
  }

  // Fit successive oval sections to the jacket seams, bent trousers and
  // skull. A phase shift between courses breaks up the straight cast folds.
  function cast(rows,color,fold=0,n=20){
    const v=[],faces=[];
    rows.forEach(([y,x,z,w,d],i)=>{
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,k=1+fold*Math.cos(5*a+i*.69);
        v.push(x+w*k*Math.sin(a),y,z+d*k*Math.cos(a));
        if(i){
          const l=i*n+j,r=i*n+(j+1)%n;
          faces.push(l-n,r-n,l,r-n,r,l);
        }
      }
    });
    const top=(rows.length-1)*n;
    for(let j=1;j<n-1;j++)faces.push(0,j+1,j,top,top+j,top+j+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setIndex(faces);shape(g,color);
  }
  const fold=(p,r=.005,col=edge)=>tube(p,r,col,false,5,10);

  // Right boot planted, left shin trailing diagonally into the grove.
  oval(-.173,.16,.335,.073,.037,.163,shade,-.02);
  oval(-.173,.193,.335,.071,.06,.154,cloth);
  oval(-.166,.235,.267,.064,.084,.093,coat);
  for(let i=0;i<5;i++){
    const z=.327+i*.014,y=.272-i*.005;
    fold([[-.207,y-.007,z],[-.171,y,z+.011],[-.143,y-.005,z]],.003,edge);
  }
  fold([[-.237,.192,.412],[-.18,.215,.427],[-.11,.19,.412]],.004);
  beam([.092,.21,-.025],[-.058,.226,-.432],.091,patina,.058,16);
  oval(-.105,.215,-.492,.072,.09,.13,cloth,-.2,-.45);
  beam([-.089,.269,-.441],[-.208,.151,-.605],.065,coat,.039);
  cast([[.247,-.165,.263,.052,.06],[.292,-.166,.27,.049,.057],
    [.336,-.168,.26,.06,.068],[.43,-.167,.258,.071,.076],
    [.535,-.17,.259,.074,.078],[.59,-.171,.266,.061,.065]],patina,.037);
  for(let i=0;i<3;i++)fold([[-.21,.271+i*.024,.291],[-.174,.267+i*.021,.329],[-.12,.278+i*.022,.298]],.005,cloth);
  cast([[.508,-.169,.249,.076,.093],[.548,-.17,.235,.102,.123],
    [.576,-.176,.232,.093,.13],[.601,-.174,.217,.105,.154],
    [.674,-.159,.17,.102,.192],[.735,-.126,.065,.108,.162],
    [.774,-.109,.003,.095,.103]],cloth,.047);
  oval(-.141,.627,.078,.123,.12,.236,cloth,0,.12);
  cast([[.127,.101,-.035,.058,.088],[.164,.104,-.032,.088,.11],
    [.221,.111,-.026,.101,.124],[.247,.112,-.026,.085,.104],
    [.294,.115,-.033,.09,.114],[.402,.112,-.041,.1,.118],
    [.47,.11,-.037,.097,.105],[.532,.097,-.038,.113,.134],
    [.593,.084,-.045,.102,.125],[.681,.075,-.05,.107,.13]],cloth,.054);
  oval(.012,.615,-.066,.206,.143,.155,cloth);
  for(let i=0;i<3;i++){
    const h=.342+i*.085;
    fold([[.03,h+.039,.044],[.086,h,.096],[.183,h-.028,.058]],.008,coat);
    fold([[-.26,h+.197,.268],[-.195,h+.21,.37],[-.111,h+.225,.345]],.006,coat);
  }

  // Open bomber jacket with ribbed waist and two raised zipper tapes.
  cast([[.56,.025,-.034,.184,.138],[.638,.016,-.028,.198,.169],
    [.722,0,-.028,.209,.174],[.854,-.016,-.012,.22,.158],
    [.966,-.024,-.006,.237,.149],[1.055,-.023,.013,.216,.129],
    [1.108,-.03,.025,.155,.101],[1.136,-.045,.047,.098,.09]],coat,.028,28);
  cast([[.615,-.011,.112,.076,.045],[.714,-.018,.13,.098,.054],
    [.881,-.027,.103,.068,.068],[1.05,-.042,.107,.036,.058],
    [1.114,-.049,.092,.015,.038]],patina,.021);
  for(const sign of [-1,1]){
    const seam=[[-.044+sign*.049,1.105,.124],[-.039+sign*.05,.99,.161],
      [-.021+sign*.078,.821,.172],[-.011+sign*.116,.68,.168],[sign*.135,.596,.13]];
    fold(seam,.014,shade);
    fold(seam.map(([x,y,z])=>[x+sign*.008,y,z+.012]),.006,edge);
  }
  fold([[-.09,.62,.14],[.062,.587,.155],[.166,.631,.093]],.011,cloth);
  // Shoulder to elbow, then forearm supported by the raised knee.
  cast([[.66,-.239,.215,.054,.066],[.73,-.239,.178,.098,.109],
    [.786,-.254,.149,.083,.107],[.893,-.253,.074,.092,.102],
    [.992,-.222,.033,.103,.108],[1.063,-.186,.019,.06,.07]],coat,.055);
  beam([-.245,.742,.226],[-.092,.776,.342],.084,coat,.06,18);
  oval(-.23,.746,.219,.098,.084,.102,coat);
  beam([-.125,.77,.32],[-.086,.781,.353],.068,cloth,.064,16);
  cast([[.495,.29,.116,.046,.05],[.544,.29,.105,.058,.061],
    [.607,.281,.09,.052,.063],[.651,.283,.067,.068,.064],
    [.738,.268,.057,.06,.075],[.814,.252,.024,.081,.085],
    [.962,.201,-.014,.09,.091],[1.042,.169,-.011,.058,.07]],coat,.058);
  beam([.29,.545,.11],[.299,.502,.124],.058,cloth,.052,16);
  for(let i=0;i<3;i++){
    fold([[-.331,.73+i*.036,.178],[-.278,.714+i*.04,.272],[-.213,.729+i*.039,.296]],.006,edge);
    fold([[.23,.55+i*.058,.119],[.287,.551+i*.06,.166],[.342,.582+i*.054,.102]],.005,edge);
  }
  oval(.315,.462,.149,.043,.066,.032,skin,.31);
  for(let j=0;j<4;j++){
    const x=.301+j*.015;
    fold([[x,.449,.155],[x+.006,.406,.171],[x-.019,.37+j*.005,.189]],.009,skin);
  }
  fold([[.294,.481,.164],[.27,.444,.188],[.269,.426,.19]],.012,skin);
  // Angled board with fingers curled over the upper edge.
  block(-.009,.745,.286,.222,.293,.015,cloth,-.2,.16,.56);
  oval(-.041,.802,.358,.073,.057,.041,skin,.27);
  for(let i=0;i<4;i++){
    const x=.019-i*.011,y=.782+i*.017;
    fold([[x-.049,y-.012,.389],[x,y,.392],[x+.012,y+.016,.366]],.01,skin);
  }
  fold([[-.075,.816,.368],[-.064,.861,.371],[-.04,.87,.353]],.014,shine);

  // Swept hair, high brow, broad cheeks and the narrow smile.
  beam([-.049,1.071,.045],[-.071,1.196,.085],.085,skin,.071);
  cast([[1.096,-.071,.125,.032,.048],[1.12,-.073,.111,.065,.085],
    [1.159,-.074,.097,.083,.102],[1.201,-.076,.093,.096,.108],
    [1.226,-.075,.091,.091,.101],[1.25,-.074,.086,.09,.107],
    [1.287,-.071,.077,.089,.108],[1.321,-.069,.072,.076,.084],
    [1.34,-.066,.071,.038,.049]],skin,0,28);
  cast([[1.192,-.066,.025,.076,.039],[1.256,-.071,.049,.101,.099],
    [1.297,-.073,.077,.101,.116],[1.343,-.074,.072,.089,.103],
    [1.361,-.069,.067,.046,.078],[1.365,-.067,.064,.019,.049]],cloth,0,24);
  for(const side of [-1,1]){
    const x=-.075+side*.04;
    oval(-.075+side*.094,1.198,.086,.017,.031,.019,skin);
    oval(-.075+side*.099,1.198,.097,.008,.017,.009,coat);
    oval(x,1.222,.184,.025,.008,.008,shade);
    oval(x,1.221,.187,.016,.005,.007,edge);
    fold([[x-side*.028,1.233,.197],[x,1.244,.19],[x+side*.028,1.239,.163]],.008,edge);
    fold([[x-side*.013,1.19,.199],[x+.003*side,1.173,.192],[x+side*.005,1.151,.184]],.0025,coat);
    for(let i=0;i<7;i++){
      const p=i/7;
      fold([[-.096+side*.011*i,1.293+p*.011,.184-p*.026],
        [-.084+side*(.036+p*.044),1.342-p*.021,.145-p*.022],
        [-.07+side*(.04+p*.057),1.36-p*.068,.069],
        [-.065+side*(.032+p*.046),1.314-p*.057,-.016]],.004,edge);
    }
  }
  beam([-.075,1.235,.189],[-.077,1.192,.218],.009,skin,.015,12);
  oval(-.076,1.186,.204,.023,.011,.014,edge);
  fold([[-.11,1.163,.193],[-.077,1.154,.201],[-.04,1.164,.193]],.004,shade);
  fold([[-.104,1.153,.194],[-.075,1.144,.2],[-.047,1.154,.194]],.005,edge);

  // A prolate ball rests off the left knee. Trace the leather panel seam.
  oval(.122,.21,.242,.141,.086,.086,patina,.284,-.11,24);
  fold([[-.01,.174,.242],[.042,.179,.316],[.123,.214,.328],[.205,.244,.305],[.256,.247,.242]],.0027,edge);
  contact(0,-.019,.53,.526,1.366,0,lip,'smooth');
  contact(-.161,.343,.151,.296,.527,0,lip,'smooth');
  contact(-.076,-.423,.18,.437,.322,.45,lip,'smooth');
  post(.133,.243,.127,.291,lip,'smooth');

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(art.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(art.rgb,3));
  geo.setIndex(art.indices);
  geo.computeVertexNormals();
  const finish=reliefFinish(new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.34}));
  const mesh=new T.Mesh(geo,finish);
  mesh.name='Faculty Glade · Pappy Waldorf';
  mesh.userData={...handmade,artId:id,glass:false,lightSource:false};
  mesh.position.set(X,art.base,Z);
  mesh.castShadow=mesh.receiveShadow=true;
  city.add(mesh);
  register(mesh,id,[[X,Z,.927,art.base]]);
}

