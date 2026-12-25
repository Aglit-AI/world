import {sculpt,foxSquirrel} from './campusWildlife.js';

export {nativeSpecies,wildlifeSpecies} from '../wildlife/nativeSpecies.js';

const ink='#1b1822',light='#fffcf0';
// The jay has a sober grey mantle between blue shoulders, a long stepped
// fan and a dark eye stripe. The finch has a short seed bill, wing flashes,
// forked tail and the olive back of a western male.
function oakBird(def){
  const {tube,oval,finish}=sculpt(),jay=def.taxon==='Aphelocoma californica';
  const [cap,mantle,belly,flight,bill]=def.paint;
  const blue=jay?'#568fe1':'#95994d',buff=jay?'#f0ebdd':'#ffdd51';
  tube(0,(_,h)=>h<.13?belly:mantle,[
    [0,.153,-.103,0],[0,.142,-.082,.039,.038],[0,.135,-.023,.071,.065],
    [0,.127,.033,.067,.075],[0,.145,.077,.047,.059],[0,.162,.104,0]],12);
  oval(1,cap,0,.202,.061,.056,.055,.065,11);
  oval(1,buff,0,.178,.094,.043,.035,.042,10);
  tube(1,bill,[[0,.204,.107,.023,.019],[0,.201,.133,.016,.011],
    [0,.197,jay?.187:.152,0]],8);
  for(const s of [-1,1]){
    oval(1,jay?'#28334a':buff,.046*s,.204,.079,.014,.021,.035,9);
    if(jay){
      tube(1,'#e6f1ed',[[.041*s,.22,.113,.002],[.053*s,.229,.074,.005],[.04*s,.223,.021,0]],6);
      tube(0,blue,[[.054*s,.168,.059,.007],[.04*s,.148,.09,.009],[.008*s,.142,.102,0]],6);
    }
    oval(1,ink,.055*s,.213,.09,.012,.012,.012,9);
    oval(1,light,.063*s,.218,.095,.004);
    oval(0,blue,.056*s,.149,-.018,.023,.05,.08,9);
    for(let i=0;i<5;i++){
      const y=.177-i*.016;
      tube(0,i%2?flight:cap,[[.071*s,y,.022,.004,.008],[.079*s,y,-.047,.008,.012],
        [.049*s,y-.009,-.13+i*.006,.012,.006],[.035*s,.125,-.171+i*.01,0]],6);
    }
    if(!jay)for(let i=0;i<2;i++)tube(0,light,[
      [.075*s,.182,-.004-i*.033,.004],[.088*s,.149,-.028-i*.029,.006],[.072*s,.113,-.047-i*.023,0]],6);
    for(let i=0;i<3;i++){
      const length=jay?.27-i*.014:.174+i*.012;
      tube(2,i===2?blue:flight,[[s*.005*i,.141,-.061,.009,.009],
        [s*(i+.4)*.013,.157,-length+.022,.012,.005],[s*(i+.4)*.015,.159,-length,0]],7);
    }
    tube(3,'#6f5146',[[s*.028,.094,.01,.009],[s*.03,.044,-.01,.006],[s*.034,.009,.01,.005]],6);
    for(const i of [-1,0,1])tube(3,'#5b4041',[[s*.034,.009,.01,.005],[s*.034+i*.016,.003,i?.038:.05,0]],4);
  }
  return finish();
}

// Stocky corvid silhouette, stepped primaries and a short, nearly square fan.
// At the registry's 1.8 scale the bill-to-tail length is about 52 cm.
function crow([head,back,breast,flight,bill]){
  const {tube,oval,finish}=sculpt();
  const sheen='#586385',shadow='#121322';
  tube(0,(_,y)=>y<0?breast:back,[[0,.137,-.081,0],[0,.134,-.05,.034,.037],
    [0,.119,-.006,.054,.052],[0,.123,.033,.055,.058],
    [0,.14,.065,.043,.047],[0,.155,.087,0]],12);
  tube(9,(_,y)=>y>.54?flight:head,[[0,.168,.006,0],[0,.174,.032,.04,.04],
    [0,.175,.061,.049,.048],[0,.171,.086,.044,.038],[0,.17,.109,.024,.022],
    [0,.17,.12,0]],12);
  tube(9,(_,y)=>y>.65?flight:bill,[[0,.17,.092,.027,.019],
    [0,.17,.117,.018,.015],[0,.17,.139,.009,.008],[0,.166,.15,0]],9);
  for(const k of [-1,1]){
    oval(9,shadow,.041*k,.181,.087,.013,.014,.014,9);
    oval(9,light,.05*k,.186,.094,.0045);
    tube(9,sheen,[[.039*k,.191,.093,0],[.046*k,.197,.072,.003],[.039*k,.19,.038,0]],5);
    oval(0,flight,.045*k,.137,-.006,.018,.037,.055,9);
    for(let i=0;i<4;i++){
      const y=.158-.012*i;
      tube(0,(_,h)=>h>.55?sheen:i%2?head:back,[[k*.053,y,.027,.005],
        [k*.063,y,-.008,.006,.009],[k*.047,y-.006,-.062,.009,.008],
        [k*.024,y-.011,-.099+.009*i,0]],6);
    }
    for(let i=0;i<3;i++){
      const x=k*(i+.5)*.011;
      tube(2,i===1?flight:head,[[x*.5,.126,-.045,.009,.007],
        [x,.139,-.127,.008,.004],[x,.14,-.14+.003*i,0]],6);
    }
    tube(3,bill,[[k*.022,.091,.009,.011],[k*.024,.051,-.013,.006],
      [k*.028,.009,.009,.005]],6);
    for(const toe of [-1,0,1])tube(3,bill,[[k*.028,.009,.009,.005],
      [k*.028+.014*toe,.003,toe?.033:.045,0]],4);
    tube(3,bill,[[k*.028,.009,.009,.004],[k*.028,.002,-.012,0]],4);
  }
  return finish();
}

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
  if(def.taxon==='Spinus psaltria'||def.taxon==='Aphelocoma californica')return oakBird(def);
  if(def.kind==='bird'&&def.taxon.startsWith('Corvus '))return crow(def.paint);
  if(def.kind==='bird')return songbird(def.paint);
  if(def.kind==='rabbit')return rabbit(def.paint);
  return butterfly(def.paint);
}

export function wildlifeMotion(shader){
  shader.vertexShader='attribute float joint; attribute vec4 motion;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      // Reuse each pivot rotation for the lighting and the silhouette.
      bool headJoint=joint==1. || joint==4. || joint==7. || joint==9.;
      float turn=motion.x,hop=motion.y,dip=motion.z;
      float angle=joint==8. ? sign(position.x)*turn : turn;
      mat2 swivel=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
      mat2 peck=mat2(1.);
      if(joint==9.){
        float pitch=.92*dip-.11*hop;
        peck=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch));
        objectNormal.yz=peck*objectNormal.yz;
      }
      if(headJoint) objectNormal.xz=swivel*objectNormal.xz;
      if(joint==8.) objectNormal.xy=swivel*objectNormal.xy;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(headJoint){
        if(joint==9.){
          vec2 neck=vec2(.125,.044);
          transformed.yz=peck*(position.yz-neck)+neck;
        }
        float reach=joint==1. || joint==9. ? .063 : .127;
        vec2 p=transformed.xz-vec2(0.,reach);
        transformed.xz=swivel*p+vec2(0.,reach);
        transformed.y-=dip*(joint==9. ? .060 : joint==1. ? .072 : .068+position.z*.15);
        transformed.z+=dip*(joint==9. ? .017 : .041);
        if(joint==7.) transformed.x+=sign(position.x)*(position.y-.29)*motion.w;
      } else if(joint==2.){
        transformed.y+=(-position.z-.07)*(.36*dip+.24*turn);
      } else if(joint==3. || joint==5. || joint==6.){
        transformed.y+=hop*.029;
        transformed.z+=hop*(joint==6. ? .06 : -.034);
      } else if(joint==8.) transformed.xy=swivel*position.xy;
    `);
}
