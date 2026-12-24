import {sculpt,foxSquirrel} from './campusWildlife.js';

export {nativeSpecies,wildlifeSpecies} from '../wildlife/nativeSpecies.js';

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
