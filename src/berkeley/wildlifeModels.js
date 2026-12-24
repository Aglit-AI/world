import {sculpt,foxSquirrel} from './campusWildlife.js';

// Restrict each model to an explicit taxon and silhouette. Common names
// and translations are for the label only. An unknown observation is skipped.
const species=new Map();
export const nativeSpecies=new Map();
function register(group,names,kind,size,paint){
  for(const taxon of names.split('|')){
    // Stable across changes to the observation order or the player's language.
    const id='native_'+taxon.toLowerCase().replaceAll(' ','_');
    const def={id,taxon,group,kind,size,paint};
    species.set(taxon,def);nativeSpecies.set(id,def);
  }
}
// Head, back, breast, primaries, bill, face, wing bar.
const bird=(names,size,...paint)=>register('Aves',names,'bird',size,paint);
bird('Corvus brachyrhynchos|Corvus corone|Corvus macrorhynchos|Corvus caurinus|Corvus orru',1.8,'#1d2031','#25283a','#252835','#393952','#171722');
bird('Turdus migratorius',1.22,'#413f44','#776f68','#d36939','#645858','#ffbc55','#ece6d5');
bird('Turdus merula',1.15,'#2c2932','#343039','#332f32','#423944','#ffa939');
bird('Erithacus rubecula',.86,'#a27852','#837454','#f48849','#695945','#322934','#ec813d');
bird('Junco hyemalis',.93,'#3d4354','#6b605c','#f7eee2','#595969','#e6b091');
bird('Passer domesticus',.95,'#926047','#b98453','#c4b7a2','#735546','#372d2d','#d9cdbb','#e6ddd0');
bird('Passer montanus',.88,'#a56644','#a98257','#dbd3bd','#674934','#42342c','#fff8e0','#e6d6b0');
bird('Melospiza melodia|Zonotrichia capensis',.94,'#866550','#ad875e','#d6c6ad','#694b3e','#473735','#d9ccb3','#bc976e');
bird('Poecile atricapillus|Poecile rufescens',.81,'#272738','#746967','#e3c8a7','#595762','#312637','#fff6e0');
bird('Parus major',.88,'#152439','#789349','#f1ce45','#42536b','#282334','#fff5db','#f9edc2');
bird('Sialia mexicana|Sialia sialis',.97,'#3779c2','#437db3','#c47047','#354d82','#26233b');
bird('Aphelocoma californica|Aphelocoma woodhouseii',1.35,'#37649d','#837d79','#e5dfcd','#3167a5','#232038','#dadbd0');
bird('Sturnus vulgaris',1.06,'#384459','#494056','#264b46','#333443','#edbe51','#4b4056','#cbbb99');
bird('Zenaida macroura',1.26,'#9e8f8a','#a59078','#ceac9c','#806c64','#332734');
bird('Columba livia',1.48,'#576473','#8393a6','#625978','#465467','#322e3c','#4e887e','#29293b');
bird('Columba palumbus',1.72,'#596980','#728493','#a48996','#49576b','#dca167','#f7f8ee','#eeeaff');
bird('Zosterops japonicus',.74,'#a3b637','#8fa748','#f4de6c','#789248','#393031','#fcf9dc');
bird('Acridotheres tristis',1.14,'#2f2d35','#89664b','#9e7959','#352f34','#ffbc42','#efb245','#f9f6f5');

register('Mammalia','Sciurus niger','squirrel',1.14);
register('Mammalia','Sciurus carolinensis|Sciurus griseus','squirrel',1.04,{
  '#b66031':'#777172','#e49c50':'#aba093','#ffe1a7':'#fcf7ed','#6e3925':'#4c4444',
  '#945537':'#827773','#724130':'#605959','#bd7950':'#98928b','#edb77b':'#e9e4da',
  '#84533c':'#686362','#844326':'#867967'
});
register('Mammalia','Sylvilagus floridanus|Sylvilagus bachmani|Sylvilagus nuttallii|Oryctolagus cuniculus','rabbit',1.15,['#a17d5f','#d2b390']);
register('Mammalia','Sylvilagus audubonii','rabbit',1.1,['#c4a489','#e8cbad']);
register('Insecta','Danaus plexippus','butterfly',1.42,['#ef842b','#21192a','veins']);
register('Insecta','Vanessa cardui','butterfly',1.22,['#ec955b','#392233','spots']);
register('Insecta','Vanessa atalanta','butterfly',1.25,['#312839','#1e1622','red']);
register('Insecta','Pieris rapae|Pieris brassicae','butterfly',1.04,['#fffbdc','#535044','white']);
register('Insecta','Colias eurytheme|Phoebis sennae|Gonepteryx rhamni','butterfly',1.1,['#ffdf55','#96763c','yellow']);

export function wildlifeSpecies(group,taxon){
  const def=species.get(taxon.name);
  if(def?.group===group&&!taxon.introduced&&!taxon.extinct&&taxon.native!==false)return def;
}

const ink='#1b1822',light='#fffcf0';
function songbird([head,back,breast,wing,beak,cheek,bar]){
  const {tube,oval,finish}=sculpt();
  oval(0,(_,y)=>y<.23?breast:back,0,.126,0,.071,.079,.112,10);
  oval(1,head,0,.205,.063,.059,.059,.064,10);
  tube(1,beak,[[0,.202,.11,.024,.019],[0,.201,.145,.014,.011],[0,.196,.17,0]]);
  for(const k of [-1,1]){
    if(cheek)oval(1,cheek,.047*k,.198,.073,.016,.025,.036);
    oval(1,ink,.048*k,.22,.092,.013,.013,.012);
    oval(1,light,.054*k,.225,.098,.005);
    oval(0,back,k*.057,.142,-.018,.024,.049,.088);
    for(let i=0;i<4;i++){
      const h=.16-i*.013;
      tube(0,i%2?wing:back,[[.073*k,h,.004,.007,.012],[.081*k,h-.004,-.052,.007,.011],
        [.048*k,h-.031,-.15+i*.007,0]],5);
    }
    if(bar)tube(0,bar,[[k*.078,.176,-.018,.006],[k*.084,.113,-.048,.004]],5);
    tube(2,wing,[[k*.018,.132,-.07,.027,.018],[k*.021,.146,-.137,.028,.011],
      [k*.025,.153,-.222,.018,.004],[k*.025,.154,-.23,0]]);
    tube(3,'#674844',[[.029*k,.091,.018,.008],[.029*k,.038,-.003,.006],[.034*k,.009,.013,.005]],5);
    for(const i of [-1,1])tube(3,'#624246',[[.034*k,.009,.013,.005],[.034*k+i*.014,.004,.046,0]],4);
  }
  return finish();
}

function rabbit([fur,buff]){
  const {tube,oval,finish}=sculpt();
  const coat=(_,y,i,j)=>y<-.5?'#efe0cb':(i+j)%5===0?buff:fur;
  oval(0,coat,0,.152,-.041,.127,.137,.192,10);
  oval(0,'#f6edda',0,.154,-.228,.063,.064,.06);
  oval(4,coat,0,.245,.127,.102,.097,.115,10);
  oval(4,'#ae6966',0,.222,.257,.018,.012,.01);
  for(const k of [-1,1]){
    oval(0,coat,.093*k,.106,-.079,.058,.099,.114);
    oval(5,buff,.091*k,.027,-.001,.042,.024,.1);
    oval(6,buff,.057*k,.073,.103,.031,.073,.042);
    oval(6,'#e5c7a2',.057*k,.024,.136,.028,.022,.056);
    tube(7,fur,[[.045*k,.293,.102,.025],[.059*k,.419,.043,.035,.026],[.078*k,.5,.009,.021,.014],[.081*k,.517,0,0]],8);
    tube(7,'#e8aa9b',[[.045*k,.32,.121,.008],[.059*k,.42,.066,.021,.008],[.078*k,.498,.022,0]],7);
    oval(4,'#fff1dd',.079*k,.256,.175,.026,.031,.038);
    oval(4,ink,.087*k,.26,.183,.023,.024,.026,9);
    oval(4,light,.098*k,.268,.2,.007);
    oval(4,'#f9ebd7',.029*k,.208,.224,.037,.028,.031);
    for(const i of [-1,1])tube(4,'#a08d81',[[k*.037,.213,.238,.0023],[k*.146,.212+i*.021,.259,0]],4);
  }
  return finish();
}

function butterfly([base,border,pattern]){
  const {tube,oval,finish}=sculpt();
  oval(0,ink,0,0,0,.006,.005,.034);
  for(const k of [-1,1]){
    tube(0,ink,[[.002*k,0,.024,.0015],[.009*k,.007,.042,.001],[.019*k,.01,.051,0]],4);
    for(const d of [-1,1]){
      const r=d>0?.079:.058,z=d>0?.032:-.025;
      tube(8,(_,h,i)=>i>=3||Math.abs(h)>.97?border:i===2&&pattern==='red'?'#ed5638':base,
        [[k*.003,0,0,.002,.012],[k*r*.24,0,z*.54,.003,.025],[k*r*.63,0,z*.74,.003,.031],
          [k*r*.87,0,z,.002,.024],[k*r,0,z*1.45,0]],12,true);
      if(pattern==='veins')for(let j=-1;j<=1;j++)tube(8,ink,
        [[.006*k,.003,0,.001],[r*.78*k,.003,z+j*.018,.0014]],4);
      if(pattern==='white'||pattern==='yellow')oval(8,border,k*r*.6,.003,z*.7,.005,.0018,.005);
      else for(const j of [-1,0,1])oval(8,light,k*r*.85,.002,z+j*.012,.003,.0018,.003,5);
    }
  }
  return finish();
}
export function wildlifeModel(def){
  if(def.kind==='squirrel')return foxSquirrel(def.paint);
  if(def.kind==='bird')return songbird(def.paint);
  if(def.kind==='rabbit')return rabbit(def.paint);
  return butterfly(def.paint);
}

export function wildlifeMotion(shader){
  shader.vertexShader='attribute float joint; attribute vec4 motion;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      float flap=sign(position.x)*motion.x;
      mat2 flutter=mat2(cos(flap),sin(flap),-sin(flap),cos(flap));
      if(joint==8.) objectNormal.xy=flutter*objectNormal.xy;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float turn=motion.x,hop=motion.y,dip=motion.z;
      if(joint==1. || joint==4. || joint==7.){
        float reach=joint==1. ? .063 : .127;
        vec2 p=position.xz-vec2(0.,reach);
        transformed.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p+vec2(0.,reach);
        transformed.y-=dip*(joint==1. ? .072 : .068+position.z*.15);
        transformed.z+=dip*.041;
        if(joint==7.) transformed.x+=sign(position.x)*(position.y-.29)*motion.w;
      } else if(joint==2.){
        transformed.y+=(-position.z-.07)*(.36*dip+.24*turn);
      } else if(joint==3. || joint==5. || joint==6.){
        transformed.y+=hop*.029;
        transformed.z+=hop*(joint==6. ? .06 : -.034);
      } else if(joint==8.) transformed.xy=flutter*position.xy;
    `);
}
