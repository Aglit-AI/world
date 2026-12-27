// Sea-page offsets are hints for this edition only. Validate the AphiaID
// before using a row. Wingspans in metres are illustrative adult sizes.
export const seabirds=new Map([
  [64935,[212583,'Wandering albatross',3.25,'albatross']],
  [164394,[344104,'Laysan albatross',2.05,'albatross']],
  [164396,[344106,'Black-footed albatross',2.13,'albatross','dark']],
  [164398,[212631,'Light-mantled albatross',2.1,'albatross','grey']],
  [212340,[225760,'Grey-headed albatross',2.2,'albatross','cap']],
  [212343,[343995,'Black-browed albatross',2.34,'albatross']],
  [174633,[212651,'White-chinned petrel',1.38,'shearwater','dark']],
  [182212,[137201,'Great shearwater',1.12,'shearwater','cap']],
  [182213,[137202,'Sooty shearwater',1.02,'shearwater','dark']],
  [182222,[137203,'Manx shearwater',.83,'shearwater','cap']],
  [182224,[225770,'Short-tailed shearwater',.98,'shearwater','dark']],
  [144884,[137190,"Wilson’s storm petrel",.4,'storm','dark']],
  [83563,[137195,'Northern fulmar',1.08,'fulmar']],
  [83564,[212638,'Southern fulmar',1.16,'fulmar']],
  [188474,[137156,'Black-legged kittiwake',.95,'gull']],
  [203923,[137162,'Common tern',.78,'tern']],
  [203927,[137165,'Arctic tern',.8,'tern']]
]);
export const byAphia=new Map([...seabirds.values()].map(p=>[p[0],p]));

// Unit wingspan. The journal and the surface flock share this silhouette.
export function seabirdForm(profile,{face,oval,tube}){
  const [id,,,group,mark]=profile;
  const long=group==='albatross',tern=group==='tern',storm=group==='storm';
  const black=0x272932,white=0xfaf6e9,grey=0x9aa6b3,brown=0x453d39;
  const dark=mark==='dark'||mark==='grey',light=group==='fulmar'||group==='gull'||tern;
  const back=light?grey:mark==='grey'?0x85878c:dark?brown:0x393b44;
  const belly=dark?brown:white,head=tern?white:mark==='cap'||dark?black:white;
  const bill=tern?0xe74629:storm||mark==='cap'||id===344106||id===212631?black:
    long&&id!==343995?0xefad95:0xeeb655;
  const length=long?.135:tern?.14:.157;
  oval(0,0,0,length,.052,.045,belly,10);
  oval(-.016,.024,0,length*.86,.032,.042,back,8);
  oval(length*.85,.032,0,.052,.043,.04,head,8);
  if(tern)oval(length*.86,.053,0,.052,.026,.041,black);
  if(storm)oval(-.119,.012,0,.039,.028,.042,white);
  const beak=length*.85+.04;
  tube([beak,.032,0],[beak+.065,.026,0],.014,.005,bill,6);
  if(!tern)tube([beak+.061,.026,0],[beak+.065,.016,0],.007,.002,bill,5);
  for(const sign of [-1,1]){
    oval(length*.85+.019,.043,.036*sign,.007,.007,.005,0x090b12,6);
    if(id===343995)tube([length*.85+.024,.05,.035*sign],[.08,.057,.026*sign],.005,.002,black);
    face([-.09,0,0],[-.205,.012,sign*.065],[tern?-.13:-.207,.013,0],light?white:back);
    if(storm)tube([-.12,-.02,.018*sign],[-.24,-.04,.025*sign],.004,.002,black,4);
    // Shoulder, elbow, wrist and swept primaries. Give the wing a pale
    // underside and a dark leading edge rather than a flat coloured plane.
    const chord=long?.069:tern?.095:.123;
    let last;
    for(const [span,x,width,h] of [[.023,.056,1,.023],[.15,.057,1.04,.046],
      [.29,.084,.84,.034],[.39,.054,.63,.016],[.5,tern?-.063:-.027,.012,-.015]]){
      const z=sign*span,w=chord*width;
      const next=[[x,h,z],[x-w*.44,h+.009,z],[x-w,h-.005,z],[x-w*.46,h-.009,z]];
      if(last)for(let j=0;j<4;j++){
        const k=(j+1)%4,tint=span>.4&&!tern?black:j<2?back:j===2&&!dark?white:back;
        face(last[j],next[j],next[k],tint);face(last[j],next[k],last[k],tint);
      }
      last=next;
    }
  }
}
