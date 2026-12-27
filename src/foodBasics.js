import * as T from 'three';
import {makeDish,foodViewer as createViewer} from './foodBase.js';

// These fixed dishes need neither the recipe index nor the ingredient library.
export function classic(id){
  return makeDish(id,id.split('/')[0],plate);
}
export function foodViewer(host,items,label){
  return createViewer(host,items,label,classic);
}

function plate(form,{root,oval,disk,hoop,loaf,add,cream,teal,gold}){
  const crust=0xad521c,bread=0xf6a746,beef=0x602917,red=0xd53919,green=0x68a933;
  const spots=(n,fn)=>{
    for(let i=0;i<n;i++){
      const a=i*2.4,r=Math.sqrt((i+1)/n);
      fn(r*Math.cos(a),r*Math.sin(a),i);
    }
  };
  function sauce(x,z,c=red){
    disk(teal,x,.24,z,.31,.23,.23);
    disk(c,x,.36,z,.279,.02);
    hoop(cream,x,.36,z,.3,.018);
  }
  function herbs(y){
    spots(7,(x,z,i)=>oval(green,x*.6,y,z*.45,.08,.018,.039).rotation.y=i);
  }
  function grill(y,length){
    for(let k=-2;k<=2;k++)loaf(crust,k*.226,y,0,.036,.012,length).rotation.y=.36;
  }
  root.userData.pitch=.59;
  root.userData.center=.38;
  switch(form){
    case 'hamburger':case 'cheeseburger':case 'double-cheeseburger':{
      const count=form==='double-cheeseburger'?2:1;
      oval(bread,0,.29,0,.81,.174,.81);
      disk(green,0,.423,0,.74,.073);
      for(let i=0;i<17;i++){
        const a=i*2*Math.PI/17;
        const leaf=oval(i%2?0x76ad28:0x47881a,.709*Math.sin(a),.426,.709*Math.cos(a),.21,.054,.163);
        leaf.rotation.set(.31*Math.cos(3*a),a,.24);
      }
      for(let i=0;i<4;i++)disk(red,.417*Math.cos(i*1.57),.499,.417*Math.sin(i*1.57),.36,.074);
      hoop(0xe89cb2,0,.54,0,.686,.035);
      for(let j=0;j<count;j++){
        disk(beef,0,.605+j*.22,0,.752,.184);
        for(let i=0;i<36;i++){
          const a=i*Math.PI/18;
          oval(i%3?0x542211:0x773017,.728*Math.sin(a),.607+j*.22,.728*Math.cos(a),.084,.078+.015*Math.sin(7*a),.077);
        }
        if(form!=='hamburger')loaf(0xffba12,0,.712+j*.22,0,1.27,.046,1.27).rotation.y=.51+j*.6;
      }
      const h=.525+count*.22;
      const bun=[[0,0],[.72,0],[.79,.04],[.816,.109],[.786,.187],[.705,.26],[.58,.323],[.4,.37],[.23,.393],[0,.402]];
      add(new T.LatheGeometry(bun.map(p=>new T.Vector2(...p)),40),0xde7824,0,h,0);
      hoop(0xffbb59,0,h+.063,0,.788,.023);
      spots(33,(x,z,i)=>oval(cream,x*.63,h+.414-.108*(x*x+z*z),z*.63,.044,.014,.021).rotation.y=i);
      root.userData.pitch=.33;
      root.userData.center=.57;
      break;
    }
    case 'plain-fries':
      for(let j=0;j<15;j++){
        loaf(j%3?0xffc044:gold,-.21+(j%5-2)*.239,.195+Math.floor(j/5)*.122,.036*(j%4),.124,.123,1.15+.13*(j%4)).rotation.y=.63*Math.sin(j*4);
      }
      sauce(.84,-.32);break;
    case 'plain-naan':
      oval(0xf7c681,0,.242,0,1.1,.125,.808);
      spots(13,(x,z,i)=>oval(i%3?0xc97733:crust,.892*x,.37-.051*(x*x+z*z),.64*z,.081,.022,.055));
      break;
    case 'ham-croissant':
      for(const s of [-1,1]){
        loaf(0xffc24a,.22*s,.39,.06,.69,.04,.77).rotation.y=s*.42;
        for(let j=0;j<4;j++)oval(0xe28373,s*(.13+j*.15),.426,.14,.155,.061,.312).rotation.x=j*.14;
      }
      // fall through
    case 'croissant':
      for(let i=-4;i<=4;i++){
        const a=i*.323,r=.38-Math.abs(i)*.059;
        const x=.89*Math.sin(a),z=.59-.94*Math.cos(a),sandwich=form==='ham-croissant';
        if(sandwich)oval(crust,x,.247,z,.218,.13,r*1.23).rotation.y=-a;
        const y=sandwich?.45+r*.68:.122+r;
        oval(i%2?0xd9721d:bread,x,y,z,.217,sandwich?r*.7:r,r*1.26).rotation.y=-a;
      }
      break;
    case 'chai':case 'espresso':case 'orange-juice':{
      const juice=form==='orange-juice',r=juice? .39:form==='chai'? .513:.417,h=juice?1.3:.678;
      disk(juice?0xff9f09:teal,0,.12+h/2,0,r,h,r*.71);
      hoop(cream,0,.12+h,0,r,.025);
      disk(juice?0xffc837:form==='chai'?0xc17738:0x57220c,0,.12+h,0,r-.018,.017);
      if(!juice){
        hoop(teal,r+.073,.469,0,.176,.053).rotation.x=0;
        hoop(bread,0,.134+h,0,r-.066,.019);
      }else root.userData.center=.68;
      break;
    }
    case 'lasagna':
      for(let i=0;i<3;i++){
        loaf(i===2?red:crust,0,.204+i*.163,0,1.46,.156,1.08);
        loaf(i===2?cream:bread,0,.297+i*.163,0,1.51,.045,1.13);
      }
      spots(10,(x,z)=>oval(gold,x*.66,.651,z*.47,.11,.02,.073));
      herbs(.685);break;
    case 'cheese-sticks':case 'shrimp-tempura':case 'potato-croquette':{
      const shrimp=form==='shrimp-tempura',round=form==='potato-croquette';
      for(let j=-1;j<=1;j++){
        const x=j*.44-.21;
        if(round)oval(0xd67b22,x,.32,0,.215,.205,.518);
        else disk(gold,x,.276,0,.151,1.18,shrimp? .096:.151).rotation.x=1.57;
        if(shrimp)for(const s of [-1,1])oval(0xed5727,x+s*.061,.28,-.682,.056,.043,.159).rotation.y=-s*.45;
        if(!round)for(let k=-2;k<=2;k++)oval(bread,x+.048*Math.sin(k),.388,k*.21,.082,.057,.091);
      }
      sauce(.792,.08,shrimp?beef:red);break;
    }
    case 'lanzhou-beef':case 'spicy-noodles':case 'bone-noodles':{
      const spicy=form==='spicy-noodles',bone=form==='bone-noodles';
      const profile=[[0,.12],[.54,.12],[.57,.17],[.72,.23],[.89,.4],[1,.67],[1.02,.77],[.965,.77],[.94,.68],[0,.68]];
      add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48),0x174862,0,0,0);
      hoop(cream,0,.77,0,.997,.033);
      hoop(gold,0,.695,0,1.006,.012);
      disk(spicy?0x932e10:0xb75517,0,.708,0,.96,.042);
      spots(36,(x,z,i)=>oval(i%3?0xf08b1b:0xab300e,x*.89,.731,z*.89,.049,.004,.027));
      for(let i=0;i<10;i++){
        const path=Array.from({length:24},(_,j)=>{
          const a=j*.34+i*1.7,r=.38+.036*i+.065*Math.sin(4*a+i);
          return new T.Vector3(r*Math.cos(a),.761+.048*Math.sin(a*3+i)+i*.004,r*Math.sin(a)*.89);
        });
        add(new T.TubeGeometry(new T.CatmullRomCurve3(path),64,.029,5,false),i%2?0xffdf8b:cream,0,0,0);
      }
      if(spicy){
        spots(72,(x,z,i)=>oval([beef,0xa8390e,0xcd4813][i%3],x*.56,.989-.12*(x*x+z*z),z*.49,.108,.069,.078).rotation.y=i);
      }else{
        for(let j=0;j<5;j++){
          const x=-.46+j*.21,y=.87+j*.024,z=-.32+.038*j;
          oval(0x7e3518,x,y,z,.22,.06,.328).rotation.y=-.36;
          oval(0xba673e,x,y+.034,z,.188,.033,.292).rotation.y=-.36;
        }
        if(bone){
          disk(0xffdda0,.36,1.022,-.26,.159,.321,.175);
          disk(0x9b562b,.36,1.186,-.26,.099,.016);
        }
      }
      spots(24,(x,z,i)=>oval(i%2?0x367620:green,-.43+x*.244,.922+.025*Math.sin(i),.343+z*.159,.077,.036,.042).rotation.y=i);
      spots(16,(x,z,i)=>oval(i%2?red:0xa7290e,.39+x*.218,.89,.301+z*.127,.065,.034,.042).rotation.y=i);
      for(let j=0;j<9;j++)hoop(0x96c638,.19*Math.sin(j*4),.955+.088*spicy,.23+.128*Math.cos(j*3),.045,.016);
      root.userData.center=.52;root.userData.pitch=.71;
      break;
    }
    case 'xiaolongbao':{
      disk(0xb76a2a,0,.291,0,1.1,.33);
      hoop(bread,0,.456,0,1.066,.054);
      hoop(gold,0,.214,0,1.097,.019);
      disk(0xffdaa0,0,.46,0,1.014,.019);
      for(let i=0;i<7;i++){
        const x=i?.66*Math.cos(i*Math.PI/3):0,z=i?.66*Math.sin(i*Math.PI/3):0;
        oval(cream,x,.655,z,.301,.219,.301);
        for(let j=0;j<10;j++){
          const a=j*Math.PI/5;
          const fold=oval(0xffe4b1,x+.112*Math.sin(a),.817,z+.112*Math.cos(a),.063,.134,.089);
          fold.rotation.order='YXZ';fold.rotation.y=a+.28;fold.rotation.x=-.64;
        }
        hoop(cream,x,.924,z,.062,.029);
      }
      root.userData.center=.51;root.userData.pitch=.65;
      break;
    }
    case 'birria':{
      // Lay two tortillas on their folds. The front lip lifts to expose the filling.
      const half=new T.Shape();
      half.absarc(0,0,.78,0,Math.PI,false);
      half.closePath();
      const shell=new T.ExtrudeGeometry(half,{depth:.035,bevelThickness:.014,bevelSize:.014,bevelSegments:2});
      for(const [x,z,y] of [[-.34,-.78,.17],[-.1,-.16,.23]]){
        add(shell,0xd56a18,x,y,z).rotation.x=1.57;
        add(shell,0xef8524,x,y+.055,z).rotation.x=1.19;
        disk(0xb54b11,x,y+.02,z,.047,1.55).rotation.z=Math.PI/2;
        for(let i=0;i<21;i++){
          const u=(i-10)*.069,v=Math.sqrt(.58-u*u);
          oval(i%3?0x7e2912:0xa94317,x+u,y+.15*v,z+v*.87,.104,.13*v,.117).rotation.y=i;
          oval(i%4?0x602313:0xd86f28,x+u,y+.21*v,z+v,.08,.031,.036).rotation.z=.47*Math.sin(i);
          if(i%2)loaf(cream,x+u,y+.29*v,z+v,.058,.056,.06).rotation.y=i;
          oval(i%2?0x448116:0x73aa22,x+u+.028,y+.34*v,z+v-.03,.068,.02,.042).rotation.y=2*i;
        }
        spots(31,(u,v,i)=>{
          const d=Math.abs(v)*.655;
          oval([0x9d380e,0xffb239,0xc14e10][i%3],x+u*.68,y+.116+d*.372,z+d*.928,
            .026+i%5*.012,.012,.021+i%3*.012).rotation.x=-.38;
        });
      }
      sauce(.73,-.49,0x7c240d);
      spots(14,(u,v,i)=>oval(i%3?0xef7518:green,.73+u*.236,.377,-.49+v*.236,.027,.008,.02));
      for(const s of [-1,1]){
        const x=-.58+s*.19;
        oval(0x599719,x,.235,.803,.209,.123,.146);
        oval(0xd6e868,x,.294,.818,.192,.084,.139);
        for(let j=-1;j<=1;j++)oval(cream,x+j*.075,.376,.82,.009,.005,.081).rotation.y=j*.42;
      }
      root.userData.pitch=.71;
      break;
    }
    case 'dosa':
      disk(bread,0,.351,-.16,.231,2.09).rotation.z=1.57;
      disk(crust,-1.049,.351,-.16,.191,.01).rotation.z=1.57;
      sauce(-.433,.57,cream);sauce(.378,.57,0xcb6922);break;
    case 'breakfast-burrito':case 'burrito':{
      const egg=form==='breakfast-burrito';
      for(const side of [-1,1]){
        const x=side*.389,z=side*.19;
        disk(0xf5cb89,x,.477,z,.366,1.22,.345).rotation.x=1.57;
        oval(0xe9b875,x,.477,z-.59,.343,.342,.153);
        disk(0x9b562b,x,.477,z+.61,.32,.016).rotation.x=1.57;
        hoop(cream,x,.477,z+.613,.338,.028).rotation.x=0;
        const filling=egg?[0xffbe22,0xffda68,0xa34b20,red,green]:[cream,0xb25a28,0x632615,red,green];
        spots(38,(u,v,i)=>oval(filling[i%5],x+u*.282,.477+v*.282,z+.628,.064,.05,.034).rotation.z=i);
        for(let j=-2;j<=2;j++){
          const dz=z+j*.218;
          for(let k=-4;k<=4;k++){
            const a=k*.24;
            oval(j%2?0xb05a20:0xd78534,x+.354*Math.sin(a),.477+.359*Math.cos(a),dz+.085*Math.sin(a),.058,.01,.023).rotation.z=-a;
          }
        }
      }
      sauce(.917,-.45);
      root.userData.pitch=.47;
      break;
    }
    case 'folded-wrap':
      disk(bread,0,.244,0,.904,.244);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        loaf(cream,.432*Math.sin(a),.38+.002*j,.432*Math.cos(a),.74,.056,.778).rotation.y=a+.14;
      }
      grill(.424,.673);break;
    case 'dal':
      disk(teal,0,.37,0,.866,.49,.53);
      hoop(cream,0,.621,0,.858,.032);
      disk(0xe18a13,0,.609,0,.84,.03);
      spots(24,(x,z,i)=>oval(i%2?gold:crust,x*.738,.627,z*.738,.058,.031,.062));
      herbs(.674);break;
    case 'meatball-sub':
      for(const s of [-1,1])oval(bread,0,.381,s*.296,1.051,.256,.214);
      for(let i=-1;i<=1;i++){
        oval(beef,i*.54,.487,0,.27,.27,.27);
        oval(red,i*.54,.714,0,.231,.069,.203);
      }
      herbs(.793);break;
    case 'chicken-katsu':
      oval(cream,0,.291,-.35,.849,.181,.553);
      oval(0xb15614,0,.2,.299,.98,.083,.551);
      for(let i=-3;i<=3;i++)loaf(0xdb751a,i*.209,.405,.125,.189,.179,.883-i*i*.043).rotation.x=.17;
      break;
    default:throw new RangeError('Unknown classic dish '+form);
  }
  return root;
}
