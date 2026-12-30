import * as T from 'three';
import {batch,sculpt,foxSquirrel} from '../regions/us/berkeley/campusWildlife.js';

export {nativeSpecies,wildlifeSpecies} from '../../../wildlife/nativeSpecies.js';

const ink='#1b1822',light='#fffcf0';
// The jay has a sober grey mantle between blue shoulders, a long stepped
// fan and a dark eye stripe. The finch has a short seed bill, wing flashes,
// forked tail and the olive back of a western male.
function oakBird(def){
  const {tube,oval,finish}=sculpt(),jay=def.taxon.startsWith('Aphelocoma ');
  const [cap,mantle,belly,flight,bill]=def.paint;
  const blue=jay?(def.taxon==='Aphelocoma californica'?'#568fe1':'#6484b0'):'#95994d',buff=jay?'#f0ebdd':'#ffdd51';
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
// The neutral rig is 29 cm from bill to tail before species scaling.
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

// Adult peregrines around Sather Tower. The pair stays clear of the tower,
// with no nest marker or trap target. https://visit.berkeley.edu/news/cal-falcons-berkeleys-unofficial-mascots
// Joint 8 shares the mirrored wing stroke already used for butterflies.
export function peregrine(){
  const {tube,oval,finish}=sculpt();
  const slate='#546482',hood='#20283d',wing='#33425d',cream='#f7ebd1',gold='#ffc149';
  tube(0,(_,h,i)=>h>0?slate:i===2||i===4||i===6?wing:cream,[
    [0,0,-.153,0],[0,0,-.119,.034,.025],[0,0,-.087,.05,.038],
    [0,0,-.068,.054,.045],[0,0,-.056,.058,.05],[0,0,-.037,.06,.055],
    [0,0,-.026,.062,.058],[0,0,.045,.075,.075],[0,0,.097,.061,.067],[0,.011,.15,0]],12);
  oval(0,(_,h)=>h>-.23?hood:cream,0,.016,.129,.05,.053,.061,10);
  tube(0,(_,h,i)=>i<2?gold:hood,[
    [0,.013,.166,.023,.017],[0,.012,.186,.018,.014],[0,.007,.199,.012,.012],[0,-.012,.205,0]],8);
  for(const s of [-1,1]){
    oval(0,cream,s*.047,.002,.117,.01,.025,.024);
    oval(0,hood,s*.046,-.004,.144,.01,.032,.011);
    oval(0,gold,s*.045,.025,.149,.009,.013,.013);
    oval(0,ink,s*.048,.025,.15,.008,.01,.01);
    oval(0,light,s*.054,.029,.154,.003);
    // Swept tips with dark primary feathers and a pale, barred underside.
    tube(8,(h,_,i)=>h>0?slate:i%2?wing:'#d2d1c5',[
      [s*.014,0,.022,.024,.067],[s*.095,.008,.02,.031,.09],
      [s*.157,.012,.025,.029,.093],[s*.215,.016,.031,.025,.092],
      [s*.272,.019,.042,.02,.083],[s*.33,.016,.043,.017,.066],
      [s*.387,.011,.02,.013,.051],[s*.445,-.003,-.022,.009,.039],
      [s*.55,-.027,-.137,0]],10,true);
    for(let i=0;i<5;i++){
      const r=.14+.047*i;
      tube(8,i%2?wing:hood,[[s*r,.006,.04,.009,.018],
        [s*(r+.08),.004,-.012,.012,.048],[s*(r+.155),-.005,-.089-i*.011,0]],7,true);
    }
    for(let i=0;i<3;i++){
      const x=s*(i+.5)*.02;
      tube(0,(_,h,j)=>j===2?hood:j===3?cream:wing,[
        [x*.3,0,-.09,.01,.008],[x*.8,.01,-.18,.014,.008],
        [x,.012,-.239,.014,.005],[x,.012,-.254,.012,.004],[x,.012,-.264,0]],6);
    }
  }
  return finish();
}

export function towerPeregrines(city,tower,origin){
  if(!tower)return ()=>null;
  const pair=batch(city,'Peregrine falcons',peregrine,2,wildlifeMotion);
  const pose=new T.Object3D(),label={name:'Peregrine falcon'};
  return (x,y,z,t,night)=>{
    // Stay on the existing campus batch. The mesh is created only on the
    // first daylight approach and never rebuilt on a change of destination.
    const d2=(x-tower.x)**2+(z-tower.z)**2+(y-tower.base-70)**2;
    let closest=12**2;
    if(d2<245**2&&night<.8){
      const fade=(1-T.MathUtils.smoothstep(d2,210**2,245**2))*(1-T.MathUtils.smoothstep(night,.5,.8));
      for(let i=0;i<2;i++){
        const speed=i?.33:.46,a=t*speed+i*2.3;
        const w=i?42:29,d=i?31:20,s=Math.sin(a),c=Math.cos(a);
        const climb=i?.21:.31,lift=t*climb+2*i,amplitude=i?12:8;
        const u=tower.x+w*s,v=tower.z+d*c;
        const h=tower.base+(i?79:63)+amplitude*Math.sin(lift);
        const vx=w*speed*c,vz=-d*speed*s,vy=amplitude*climb*Math.cos(lift);
        const horizontal=Math.hypot(vx,vz);
        const bank=-Math.atan2(w*d*speed**3,9.81*horizontal);
        pose.position.set(u,h,v);
        pose.rotation.set(-Math.atan2(vy,horizontal),Math.atan2(vx,vz),bank,'YXZ');
        pose.scale.setScalar((i?.87:1.04)*fade);
        const beat=T.MathUtils.smoothstep(Math.cos(lift),.35,.88);
        pair.show(pose,.07+beat*.51*Math.sin(26*t+i),0,0,0);
        const distance=(x-u)**2+(z-v)**2+(y-h)**2;
        if(distance<closest){
          closest=distance;
          label.x=origin.x+u;label.y=origin.y+h+.33;label.z=origin.z+v;
        }
      }
    }
    pair.flush();
    return closest<12**2?label:null;
  };
}

// Small woodland birds. Use the articulated peck joint for the whole
// face, the tail fan for balance and the foot joint for the hop.
function woodlandBird(taxon){
  const eyeRing=taxon==='Zosterops japonicus';
  const chestnut=taxon==='Poecile rufescens';
  const {tube,oval,finish}=sculpt();
  const mantle=eyeRing?'#8f9e35':chestnut?'#a84e28':'#77808a';
  const crown=eyeRing?'#a3b43c':chestnut?'#392b2a':'#171b24';
  const flight=eyeRing?'#515c35':chestnut?'#55494a':'#394352';
  const edge=eyeRing?'#b6ba54':chestnut?'#ac9a91':'#e6e8e4';
  const flank=eyeRing?'#bdb8a1':chestnut?'#bc754c':'#ddbb88';
  const throat=eyeRing?'#f1d94e':crown;
  const torso=(_,h,i)=>h>.12?mantle:h<-.52?eyeRing?'#e6e5cb':light:i===1?mantle:flank;
  const width=eyeRing?.058:chestnut?.066:.07;
  tube(0,torso,[[0,.149,-.132,0],[0,.14,-.09,.044,.042],
    [0,.126,-.035,width,.069],[0,.13,.025,width,eyeRing?.068:.08],
    [0,.146,.073,.047,.053],[0,.159,.095,0]],12);
  // A prominent bib under the cheek, or the white-eye's yellow throat.
  oval(9,throat,0,.156,.09,eyeRing?.032:.042,.036,.025,8);
  const h=eyeRing?.199:.207,r=eyeRing?.05:chestnut?.061:.065;
  oval(9,crown,0,h,.065,r,r,.065,12);
  if(eyeRing){
    // Slim, slightly decurved nectar bill.
    tube(9,ink,[[0,.2,.119,.014,.012],[0,.201,.147,.008,.007],
      [0,.198,.165,.004,.004],[0,.191,.179,0]],8);
  }else{
    tube(9,ink,[[0,.209,.12,.017,.014],[0,.208,.139,.011,.008],[0,.205,.157,0]],8);
  }
  const end=eyeRing?-.192:chestnut?-.214:-.246;
  for(const k of [-1,1]){
    const x=k*r;
    if(eyeRing){
      oval(9,throat,x*.69,h-.023,.098,.012,.016,.023);
      oval(9,light,x*.88,h+.005,.091,.012,.021,.021,12);
    }else{
      // Broad white cheek sweeps back to the nape below the dark cap.
      tube(9,light,[[x*.52,h-.012,.012,0],[x*.83,h-.014,.04,.011,.023],
        [x*.89,h-.019,.073,.012,.022],[x*.65,h-.019,.107,.01,.013],
        [x*.35,h-.01,.121,0]],9);
    }
    oval(9,'#100f13',x*.96,h+.005,.091,.011,.012,.012,9);
    oval(9,light,x*1.1,h+.009,.096,.0035,.0035,.0035,5);
    // Folded primaries taper past the rounded shoulder. Light outer
    // webs are most conspicuous on the black-capped chickadee.
    tube(0,(_,y)=>y>.55?mantle:flight,[[k*.036,.148,-.136,0],
      [k*(width-.009),.143,-.078,.017,.026],[k*width,.146,-.02,.019,.043],
      [k*(width-.004),.145,.021,.015,.029],[k*.04,.142,.052,0]],10);
    for(let i=0;i<3;i++)tube(0,edge,[[k*(width+.018),.159-i*.014,-.018,.003],
      [k*(width+.01),.153-i*.011,-.068,.003],[k*.042,.147-i*.006,-.122+i*.01,0]],5);
    for(let i=0;i<3;i++){
      const a=k*(.006+.011*i),tip=end+(eyeRing?-.003:.005)*i;
      tube(2,i===2&&!eyeRing?edge:flight,[[a,.146,-.088,.009,.006],
        [a,.16,-.143,.01,.005],[a*1.25,.176,tip+.009,.009,.004],
        [a*1.28,.178,tip,0]],6);
    }
    tube(3,'#655953',[[k*.026,.09,0,.007],[k*.026,.043,-.014,.005],[k*.028,.009,.009,.005]],5);
    for(const j of [-1,0,1])tube(3,'#534945',[[k*.028,.009,.009,.005],
      [k*.028+j*.012,.003,j===0?-.016:.038,0]],4);
  }
  return finish();
}

function songbird({paint:[head,back,breast,wing,beak,cheek,bar],taxon}){
  const seed=/^(Passer |Junco |Melospiza |Zonotrichia )/.test(taxon);
  const pigeon=/^(Columba |Zenaida )/.test(taxon);
  const streaming=taxon==='Zenaida macroura';
  const house=taxon==='Passer domesticus',tree=taxon==='Passer montanus';
  const robin=taxon==='Turdus migratorius',blackbird=taxon==='Turdus merula';
  const wood=taxon==='Columba palumbus',starling=taxon==='Sturnus vulgaris';
  const billBase=tree?.022:house?.026:seed?.031:pigeon?.017:starling?.014:.021;
  const billTip=tree?.149:house?.155:starling?.188:blackbird?.181:.17;
  const tail=starling?.175:tree?.201:house?.215:blackbird?.253:wood?.249:.23;
  const {tube,oval,finish}=sculpt();
  oval(0,(_,y,i)=>robin&&i<2&&y<0?light:y<.23?breast:back,
    0,.126,0,wood?.092:pigeon?.084:tree?.064:.071,pigeon?.089:robin?.087:.079,pigeon?.138:starling?.103:.112,10);
  oval(1,(_,y,i)=>house&&y>.55?'#96928a':(house||tree)&&y<-.4&&i>=3?ink:head,
    0,.205,.063,wood?.052:.059,starling?.051:.059,.064,10);
  tube(1,beak,[[0,.202,.11,billBase,billBase*.84],[0,.201,.145,billBase*.55,billBase*.46],[0,.196,billTip,0]],8);
  if(pigeon)oval(1,'#e3d6c5',0,.216,.126,.014,.009,.017);
  for(const k of [-1,1]){
    if(wood)oval(1,light,.046*k,.181,.046,.009,.014,.028);
    else if(robin)oval(1,light,.046*k,.234,.087,.009,.004,.019);
    else if(cheek&&!starling)oval(1,cheek,.047*k,.198,.073,.016,.025,.036);
    if(tree)oval(1,ink,.062*k,.196,.066,.005,.011,.012,5);
    if(blackbird)oval(1,beak,.048*k,.22,.092,.014,.016,.015,6);
    oval(1,ink,.048*k,.22,.092,.013,.013,.012);
    oval(1,light,.054*k,.225,.098,.005);
    oval(0,starling?(_,y,i,j)=>i>0&&i<5&&(j+2*i)%5===0?bar:back:back,
      k*(wood?.077:pigeon?.068:.057),.142,-.018,.024,.049,.088);
    if(taxon==='Columba livia')for(const z of [-.058,-.084])
      tube(0,wing,[[k*.076,.172,z+.02,.008],[k*.09,.143,z,.009],[k*.076,.117,z-.011,0]],6);
    if(streaming)for(let i=0;i<3;i++)oval(0,ink,.088*k,.138+i*.009,-.019-i*.02,.006);
    for(let i=0;i<4;i++){
      const h=.16-i*.013;
      tube(0,i%2?wing:back,[[.073*k,h,.004,.007,.012],[.081*k,h-.004,-.052,.007,.011],
        [.048*k,h-.031,-.15+i*.007,0]],5);
    }
    if(bar&&!starling)tube(0,bar,[[k*.078,.176,-.018,.006],[k*.084,.113,-.048,.004]],5);
    for(let i=0;i<3;i++){
      const x=k*(.007+i*.012),end=-tail+i*(streaming?.024:.006);
      tube(2,i===2&&streaming?light:wing,[[x,.132,-.07,.014,.012],[x,.146,-.137,.013,.009],
        [x,.153,end+.008,.009,.004],[x,.154,end,0]],6);
    }
    tube(3,'#674844',[[.029*k,.091,.018,.008],[.029*k,.038,-.003,.006],[.034*k,.009,.013,.005]],5);
    for(const i of [-1,1])tube(3,'#624246',[[.034*k,.009,.013,.005],[.034*k+i*.014,.004,.046,0]],4);
  }
  return finish();
}

function rabbit({paint:[fur,buff],taxon}){
  const short=taxon==='Sylvilagus bachmani';
  const ear=h=>.293+(h-.293)*(short?.63:taxon==='Sylvilagus audubonii'?.99:.81);
  const {tube,oval,finish}=sculpt();
  const coat=(_,y,i,j)=>y<-.5?'#efe0cb':(i+j)%5===0?buff:fur;
  oval(0,coat,0,.152,-.041,.127,.137,.192,10);
  oval(0,short?buff:'#f6edda',0,.154,-.228,short?.043:.063,short?.044:.064,.06);
  oval(4,coat,0,.245,.127,.102,.097,.115,10);
  oval(4,'#ae6966',0,.222,.257,.018,.012,.01);
  for(const k of [-1,1]){
    oval(0,coat,.093*k,.106,-.079,.058,.099,.114);
    oval(5,buff,.091*k,.027,-.001,.042,.024,.1);
    oval(6,buff,.057*k,.073,.103,.031,.073,.042);
    oval(6,'#e5c7a2',.057*k,.024,.136,.028,.022,.056);
    tube(7,fur,[[.045*k,.293,.102,.025],[.059*k,ear(.419),.043,.035,.026],[.078*k,ear(.5),.009,.021,.014],[.081*k,ear(.517),0,0]],8);
    tube(7,'#e8aa9b',[[.045*k,ear(.32),.121,.008],[.059*k,ear(.42),.066,.021,.008],[.078*k,ear(.498),.022,0]],7);
    oval(4,'#fff1dd',.079*k,.256,.175,.026,.031,.038);
    oval(4,ink,.087*k,.26,.183,.023,.024,.026,9);
    oval(4,light,.098*k,.268,.2,.007);
    oval(4,'#f9ebd7',.029*k,.208,.224,.037,.028,.031);
    for(const i of [-1,1])tube(4,'#a08d81',[[k*.037,.213,.238,.0023],[k*.146,.212+i*.021,.259,0]],4);
  }
  return finish();
}

function butterfly([base,border,pattern],taxon){
  const brimstone=taxon==='Gonepteryx rhamni',large=taxon==='Pieris brassicae';
  const sulphur=taxon==='Colias eurytheme',monarch=pattern==='veins';
  const {tube,oval,finish}=sculpt();
  oval(0,ink,0,0,0,.006,.005,.034);
  for(const k of [-1,1]){
    tube(0,ink,[[.002*k,0,.024,.0015],[.009*k,.007,.042,.001],[.019*k,.01,.051,0]],4);
    for(const d of [-1,1]){
      const fore=d>0,r=fore?.079:brimstone?.067:monarch?.055:.058,z=fore?.032:-.025;
      // The same five rings form pointed leaf tips, rounded sulphur
      // wings or elongated monarch forewings. No extra wing meshes.
      const tip=brimstone?1.92:monarch&&fore?1.78:pattern==='red'&&fore?1.58:sulphur?1.04:large?1.5:pattern==='spots'?1.32:1.38;
      tube(8,(_,h,i)=>{
        if(brimstone)return '#e4eb65';
        if(pattern==='white')return fore&&(i>=4||large&&i===3||i===3&&h*k>.4)?border:base;
        if(pattern==='red'&&(fore?i===2:i>=3))return '#ed5638';
        if(i>=3||Math.abs(h)>.97)return border;
        return sulphur?'#ffa833':base;
      },[[k*.003,0,0,.002,.012],[k*r*.24,0,z*.54,.003,.025],[k*r*.63,0,z*.74,.003,large?.034:.031],
          [k*r*.87,0,z,.002,brimstone?.018:sulphur?.028:.024],[k*r,0,z*tip,0]],12,true);
      if(pattern==='veins')for(let j=-1;j<=1;j++)tube(8,ink,
        [[.006*k,.003,0,.001],[r*.78*k,.003,z+j*.018,.0014]],4);
      if(pattern==='white'||pattern==='yellow'){
        if(fore||pattern==='yellow')oval(8,brimstone?'#dc892b':sulphur&&!fore?light:border,k*r*.6,.003,z*.7,.005,.0018,.005);
      }
      else if(pattern==='spots'&&!fore){
        for(const j of [-1,0,1])oval(8,ink,k*r*.72,.003,z+j*.011,.004,.0018,.004,5);
      }else for(const j of [-1,0,1])oval(8,light,k*r*.85,.002,z+j*.012,.003,.0018,.003,5);
    }
  }
  return finish();
}
// Keep the campus shader's tail, face, blink and paw pivots. A broad
// silver plume and upright ears distinguish the western gray from the
// warmer eastern gray with a narrower, white-fringed S-shaped brush.
function graySquirrel(west){
  const {tube,oval,finish}=sculpt();
  const silver=west?'#95999b':'#93877b',shadow=west?'#525662':'#65594e';
  const flank=west?'#b6b9bb':'#b49270',white='#f2f0e7';
  const fur=(_,h,i,j)=>h<-.42?white:h<.18?flank:(i+j)%4?silver:shadow;
  const tail=west?
    [[0,.107,-.105,.022],[0,.17,-.227,.048],[0,.28,-.32,.082],
     [0,.408,-.342,.113],[0,.535,-.292,.121],[0,.59,-.194,.102],
     [0,.593,-.079,.059],[0,.556,.002,0]]:
    [[0,.106,-.084,.021],[0,.166,-.218,.041],[0,.265,-.25,.068],
     [0,.352,-.216,.079],[0,.441,-.203,.091],[0,.513,-.241,.076],
     [0,.547,-.326,.048],[0,.529,-.401,0]];
  tube(1,(x,h,i,j)=>i===7||Math.abs(h)>.83?white:
    Math.abs(h)>.64?shadow:(i+j)%3?silver:shadow,tail,14);
  for(let i=2;i<7;i++)for(const k of [-1,1]){
    const [,y,z,r]=tail[i],next=tail[i+1];
    tube(1,i%2?white:silver,[[k*r*.68,y,z,.017],[k*r,y+.015,z,.013],
      [k*r*.9,next[1]+.014,next[2],0]],5);
  }
  oval(0,fur,0,.136,-.041,west?.103:.096,.129,west?.162:.138,12);
  oval(0,fur,0,.199,.045,.083,.138,.101,10);
  oval(0,white,0,.182,.123,.061,.101,.038);
  const nose=west?.254:.239;
  tube(2,fur,[[0,.289,.027,0],[0,.294,.08,.081,.081],
    [0,.291,.142,west?.092:.098,.088],[0,.278,.195,.071,.056],
    [0,.266,nose-.012,.036,.028],[0,.266,nose,0]],12);
  for(const k of [-1,1]){
    const top=west?.433:.406;
    tube(2,(_,h)=>h>.25?flank:shadow,[[k*.047,.337,.102,.021],
      [k*.063,.372,.093,.032,.02],[k*.069,top-.016,.086,west?.022:.028,.014],
      [k*.071,top,.083,0]],9);
    oval(2,west?'#b38070':'#b98e79',k*.064,.379,.111,.018,west?.031:.019,.006);
    oval(2,white,k*.044,.253,nose-.04,.035,.023,.033);
    oval(2,white,k*.071,.302,.183,.026,.027,.021,9);
    oval(10,ink,k*.076,.304,.192,.021,.022,.019,10);
    oval(10,light,k*.079,.312,.207,.006);
    for(const j of [-1,1])tube(2,shadow,[[k*.043,.262,nose-.018,.0017],
      [k*.118,.263+j*.019,nose-.027,0]],4);
    oval(4,silver,k*.076,.091,-.081,.057,.082,.089,9);
    oval(4,shadow,k*.081,.024,-.022,.034,.023,.078);
    for(let j=-1;j<=1;j++)oval(4,flank,k*.081+j*.014,.015,.044,.008,.011,.024,5);
    tube(3,flank,[[k*.065,.218,.061,.033],[k*.071,.15,.115,.029],[k*.035,.166,.173,.016]]);
    oval(3,shadow,k*.026,.17,.18,.023,.021,.029);
  }
  oval(2,ink,0,.27,nose,.016,.012,.01);
  return finish();
}

export function wildlifeModel(def){
  if(def.taxon==='Poecile rufescens'||def.taxon==='Poecile atricapillus'||def.taxon==='Zosterops japonicus')
    return woodlandBird(def.taxon);
  if(def.taxon==='Sciurus griseus')return graySquirrel(true);
  if(def.taxon==='Sciurus carolinensis')return graySquirrel(false);
  if(def.kind==='squirrel')return foxSquirrel(def.paint);
  if(def.taxon==='Spinus psaltria'||def.taxon?.startsWith('Aphelocoma '))return oakBird(def);
  // Named campus pets have a paint palette but no species metadata.
  // Only identified Corvus birds get the crow rig. All others can hop.
  if(def.kind==='bird'&&typeof def.taxon==='string'&&def.taxon.startsWith('Corvus '))return crow(def.paint);
  if(def.kind==='bird')return songbird(def);
  if(def.kind==='rabbit')return rabbit(def);
  return butterfly(def.paint,def.taxon);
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
