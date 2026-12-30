import * as T from 'three';
import {artworks,registerCampusArt} from './publicArt.js';
import {credit} from './artCredits.js';

const id='berkeley-campanile-lincoln';
const source='https://visit.berkeley.edu/campus-attractions/campanile-sather-tower/history-campanile/history-timeline';

// Original static study after the front and profile photographs. Dimensions
// estimated from the ashlar courses. Local +Z faces out of the south wall.
export function lincolnBust(parent,x,y,z,yaw,preview){
  const pos=[],colors=[],indices=[],color=new T.Color();
  function vertex(a,b,c,tint){
    pos.push(a,b,c);
    color.setHex(tint);
    const k=.96+.06*Math.sin(93*a+17*b)*Math.sin(49*c-71*b);
    colors.push(color.r*k,color.g*k,color.b*k);
  }
  function join(i,j){
    indices.push(i-1,i,j,j,i,j+1);
  }
  // Horizontal sections from chin to crown. Recess the sockets, hollow
  // the cheeks and bring the brow, cheekbones and lower jaw forward.
  function cast(rows,face=false){
    const n=48;
    rows.forEach(([h,r,back,front,tint],row)=>{
      for(let i=0;i<=n;i++){
        const t=i*2*Math.PI/n,u=Math.sin(t),v=Math.cos(t),a=u*r;
        let depth=(front+back+v*(front-back))/2;
        if(face&&v>0){
          const relief=(cx,cy,w,b)=>Math.exp(-(((Math.abs(a)-cx)/w)**2+((h-cy)/b)**2));
          depth+=v*(.052*relief(.19,.48,.085,.07)-.062*relief(.14,.61,.094,.052)
            +.038*relief(.11,.69,.11,.048)-.042*relief(.21,.32,.064,.1));
        }
        const k=pos.length/3;
        vertex(a,h,depth,tint);
        if(i&&row)join(k-n-1,k-1);
      }
    });
  }
  const dark=0x253b34,mid=0x536957,high=0x78977a,green=0x60947f;
  function ridge(tint,r,...pts){
    const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    const tube=new T.TubeGeometry(curve,12,r,7,false),p=tube.attributes.position,base=pos.length/3;
    for(let i=0;i<p.count;i++)vertex(p.getX(i),p.getY(i),p.getZ(i),tint);
    for(const i of tube.index.array)indices.push(base+i);
    tube.dispose();
  }
  // Rough square pedestal with a vertical band of copper staining.
  const plinth=2.25;
  for(let side=0;side<3;side++){
    const n=20;
    for(let j=0;j<=32;j++)for(let i=0;i<=n;i++){
      const t=i/n,h=j/32,w=.485-.046*h;
      const a=side===0?-w:side===1?w*(2*t-1):w;
      const b=side===0?t:side===1?1:1-t;
      const rough=Math.sin(32*a+j)*Math.sin(21*b-j*.42);
      const stain=Math.abs(a+.05*Math.sin(j*.4))<.11+.09*h+.057*rough;
      const k=pos.length/3;
      vertex(a,(h-1)*(plinth+.22),b*(.68-.06*h+.013*rough),
        stain?(rough>0?0x659487:0x859e8d):rough>.25?0xc2b29e:0xaa9d8c);
      if(j&&i)join(k-n-1,k-1);
    }
  }
  const top=pos.length/3;
  vertex(0,0,.31,0xa89b89);
  for(let side=0;side<3;side++){
    const start=side*33*21+32*21;
    for(let i=start;i<start+20;i++)indices.push(top,i,i+1);
  }
  cast([[-.03,.44,-.02,.64,green],[.06,.45,-.03,.625,high],[.15,.39,-.02,.55,mid],
    [.22,.32,0,.4,dark],[.23,.001,.2,.201,dark]]);
  cast([[.05,.01,.38,.41,dark],[.09,.16,.19,.62,dark],[.145,.208,.1,.69,mid],
    [.21,.256,.06,.684,mid],[.25,.27,.05,.642,dark],[.31,.282,.03,.667,mid],
    [.38,.31,.01,.639,mid],[.46,.338,0,.632,high],[.53,.352,0,.633,mid],
    [.60,.353,0,.613,mid],[.655,.357,0,.638,dark],[.70,.362,0,.65,mid],
    [.8,.358,0,.602,high],[.9,.31,0,.52,green],[1,.24,.04,.41,green],
    [1.04,.001,.24,.241,high]],true);
  cast([[.39,.015,.569,.62,dark],[.427,.084,.56,.745,dark],[.465,.076,.57,.78,mid],
    [.512,.054,.57,.755,high],[.65,.041,.575,.66,mid],[.7,.005,.6,.61,mid]]);
  for(const s of [-1,1]){
    const line=(t,r,...p)=>ridge(t,r,...p.map(([a,b,c])=>[a*s,b,c]));
    line(dark,.014,[.058,.59,.58],[.132,.613,.574],[.228,.586,.545]);
    line(high,.011,[.063,.58,.58],[.14,.575,.57],[.223,.58,.545]);
    line(mid,.025,[.037,.68,.659],[.141,.699,.65],[.267,.665,.53]);
    line(dark,.009,[.054,.443,.729],[.07,.44,.701],[.075,.452,.661]);
    line(mid,.013,[.07,.438,.65],[.125,.373,.62],[.168,.277,.58]);
    line(mid,.035,[.325,.57,.295],[.409,.595,.241],[.386,.45,.246],[.321,.388,.32]);
    line(green,.035,[.17,.11,.52],[.375,.168,.33],[.425,.2,.08]);
    for(let j=0;j<6;j++){
      const a=.018*j;
      line(j%2?green:mid,.046,[.10,.94,.30+a],[.31,.895-a,.23+a],
        [.372,.72-a,.15+a],[.34,.55-a,.14+a]);
    }
  }
  ridge(dark,.009,[-.158,.298,.59],[-.078,.317,.653],[0,.316,.671],[.093,.308,.647],[.153,.278,.595]);
  ridge(high,.012,[-.084,.291,.646],[0,.29,.664],[.094,.283,.642]);
  for(let i=0;i<6;i++){
    const h=.022*i;
    ridge(i%2?green:high,.043,[-.32,.75,.352+h],[-.205,.96,.425+h],
      [-.066,1.014,.46+h],[.074,.977,.448+h],[.165,.865,.422+h]);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.17}));
  mesh.name=id;
  mesh.position.set(x,y+plinth,z);
  mesh.rotation.y=yaw;
  parent.add(mesh);
  if(preview)return;
  // drawHall transfers children out of its staging group. Register only
  // once that transfer succeeds, with the same live owner as the tower.
  function mounted(){
    mesh.removeEventListener('added',mounted);
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const coords=d=>[37.87206-(z+d*c)/111319.49,-122.257832+(x+d*s)/87880];
    artworks[id]={
      name:'Abraham Lincoln',artist:'Gutzon Borglum',material:'Bronze',type:'sculpture',
      place:'South face of Sather Tower, UC Berkeley',year:1921,yearEvent:'installation',
      credits:[credit('gutzon-borglum','sculptor',source)],source,
      tags:['Lincoln bust','Campanile','Sather Tower','UC Berkeley','bronze'],
      hint:'Walk around the Campanile to the side opposite its entrance.',
      fact:'Gutzon Borglum modeled the face that rises above the green-streaked stone. Eugene Meyer gave Berkeley this cast in 1909. It took its place on the tower on Lincoln’s birthday in 1921.',
      center:coords(.41),view:coords(3.15),pitch:-.33,
      pose:[[s*2.4+.43*c,1.92,c*2.4-.43*s],[0,2.93,0],49]
    };
    registerCampusArt(mesh.parent,id,[[x+.41*s,z+.41*c,2.12,y]]);
  }
  mesh.addEventListener('added',mounted);
}
