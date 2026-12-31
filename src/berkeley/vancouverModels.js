import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Vancouver Public Art Registry IDs, measurements and source links in vancouverArt.
// Original mesh studies in metres. Orientations, secondary proportions and
// individual positions within a series are visual estimates around its pin.
const {sin,cos,PI}=Math,tau=2*PI;
const steel='#a7bcc3',pale='#dfe9ea',dark='#35434a',black='#232934';
const verdigris='#557064',bronze='#735444',gold='#d8ac61',warm='#b7a697';
const stone='#aaa39e',light='#d4cdbe',slate='#565867',rust='#94442e';
export function vancouver({x,z,id,work},ground,{parent},store,offset){
  const {base,vertices,indices,rgb,frame,point,grade,contact,post,shape,face,grid,
    block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const art=Number(id.slice(4));
  const v=a=>new T.Vector3(...a);
  const sides=[-1,1];
  function ring(h,r,tint,y=0){
    hoop(0,h,y,r,.018,tint,PI/2);
  }
  function rock(u,h,w,rx,ry,rz,tint,seed=0,flat=false){
    const mesh=new T.DodecahedronGeometry(1,flat?0:1);
    const p=mesh.attributes.position;
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k),c=p.getZ(k);
      const r=1+.11*sin(a*4.6+b*2.5+seed)*cos(c*7+seed);
      const cap=flat?Math.max(-.62,Math.min(.62,b*r))/.62:b*r;
      p.setXYZ(k,u+(a*r+b*.1)*rx,h+cap*ry,w+c*rz*r);
    }
    shape(mesh,tint);
  }
  // A swept steel section, retaining the recess between adjacent members.
  function girder(start,end,w,d,ink){
    const a=v(start),b=v(end),dir=b.clone().sub(a),len=dir.length();
    const m=a.lerp(b,.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
    shape(new T.BoxGeometry(w,len,d).applyQuaternion(q).translate(m.x,m.y,m.z),ink);
  }
  function dial(garden){
    const jade='#365849',gnomon='#56432c';
    if(garden){
      disk(0,0,-.23,.42,.81,slate,.72,12);
      disk(0,0,.19,.68,.38,jade,.285,10);
      disk(0,0,.87,.18,.43,jade,.72,28);
    }else{
      block(0,.05,0,.97,.32,.97,slate);
      block(0,.75,0,.69,1.14,.69,stone);
      for(let i=0;i<4;i++){
        frame(0,0,i*PI/2);
        for(let j=-1;j<=1;j++){
          const a=j*.177;
          block(a,.75,.347,.014,.94,.012,slate);
          for(let k=0;k<4;k++)block(a+.043,.402+k*.22,.352,.107,.022,.014,slate,0,(k%2?1:-1)*.78);
        }
      }
      frame();
      block(0,1.307,0,.8,.08,.8,light);
    }
    const y=garden?1.08:1.39,r=garden?.69:.45;
    disk(0,0,y-.05,.056,r,verdigris,r,36);
    ring(y+.008,r*.98,gold);
    for(let i=-8;i<=8;i++){
      const a=Math.atan2(.758*sin(i*PI/12),cos(i*PI/12));
      const len=r*(i%3?.13:.23),q=r*.91-len*.5;
      block(q*sin(a),y+.013,-q*cos(a),.016,.015,len,gold,-a);
    }
    for(const s of sides)face([[s*.019,y,.12],[s*.019,y,-r*.59],[s*.019,y+r*.81,-r*.59]],gnomon);
    beam([0,y,.12],[0,y+.81*r,-r*.59],.024,gold);
    post(0,0,r*.8,y);
  }
  switch(art){
    case 3:case 297:dial(art===297);break;
    case 438:{
      // Tangent at the contact patch, changing continuously to the fine tip.
      const axis=new T.Vector3(.267,.964,.025).normalize();
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis);
      const profile=[[0,-.04],[.54,.04],[1.03,.29],[1.51,.74],[1.77,1.31],[1.83,1.96],
        [1.74,2.78],[1.5,3.77],[1.19,4.96],[.93,6.33],[.68,7.94],[.49,9.76],[.32,11.9],[.17,14],[.08,16],[.015,17.98],[0,18]];
      shape(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),42).applyQuaternion(q),'#1488dd');
      post(.49,.04,1.81,3.67);
      break;
    }
    case 110:{
      const r=4.572/2,t=.9144;
      frame(0,0,.32);
      block(0,.01,0,7.93,.2,8.53,'#a0978c');
      for(let i=-7;i<=7;i++)block(0,.112,i*.52,7.86,.009,.016,'#81766a');
      // Twist the broken lower sill in opposite directions.
      function loop(y,side,inner){
        const r0=inner?r-t:r;
        return path(4,(_,i)=>[side*(i<2?r0:r0-t),y,(i===1||i===2?t/2:-t/2)+side*(1-y/(r*2))*.97]);
      }
      block(0,2*r+.11-t/2,0,2*r,t,t,rust);
      for(const s of sides){
        const lo=loop(.11,s,false),hi=loop(2*r-t+.11,s,false);
        for(let i=0;i<4;i++)face([lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i]],['#9d4a31','#763623','#8b412c','#b25a37'][i]);
        block(s*(r-t)/2,.11+t/2,s*.868,r-t,t,t,rust);
        contact(s*(r-t/2),s*.81,t,t,2*r);contact(s*(r-t)/2,s*.868,r-t,t,t+.11);
      }
      contact(0,0,r*2,t,2*r+.11,0,2*r-t+.11);
      break;
    }
    case 172:{
      frame(0,0,-.4);
      // Broad flat bearing faces. Deliberately keep daylight between the legs.
      for(const s of sides){
        rock(s*.86,.29,0,.86,.39,.87,'#88858a',s,true);
        rock(s*.93,1.34,.04,.61,.69,.62,s<0?'#a39d95':'#767277',s+2,true);
        rock(s*.84,2.25,0,.75,.27,.68,stone,s,true);
        post(s*.85,0,.62,2.47);
      }
      rock(0,2.86,0,1.87,.42,.83,'#8d8780',2,true);
      rock(.12,3.51,0,1.16,.29,.69,'#686667',.38,true);
      rock(.02,4.14,0,3.15,.41,.74,'#9b9188',3.4,true);
      rock(-.16,4.82,0,1.02,.32,.6,'#8a8784',2.6,true);
      rock(-.1,5.54,0,.62,.46,.54,'#a39d98',4,true);
      contact(0,0,3.3,1.22,3.4,0,2.42);
      contact(0,0,5.55,1.2,4.48,0,3.77);
      break;
    }
    case 667:{
      disk(0,0,-.14,.29,.93,'#aaa49a',.93,16);
      for(let k=0;k<30;k++){
        const t=k*tau/30,u=.75*cos(t),w=.75*sin(t);
        oval(u,.135,w,.119,.055,.085,k%3?stone:slate,0,0,7);
      }
      for(let j=0;j<7;j++){
        const r=.625-.018*j;
        rock(.1*sin(j*3),.53+.852*j,.07*cos(j*2),r,.457,r*.92,j?j%2?steel:'#a2afb4':'#91877b',j*5.1);
      }
      post(0,0,.58,6.1);break;
    }
    case 638:{
      contact(0,0,2.32,2.32,.235,0,-.145);
      block(0,.045,0,2.32,.38,2.32,stone);
      rock(0,1.85,0,.93,.67,.626,'#656166',3);
      const glass=new T.MeshPhongMaterial({color:0xa7f0f1,specular:0xffffff,shininess:91,opacity:.17,transparent:true,depthWrite:false,side:T.DoubleSide});
      const pane=new T.PlaneGeometry(2.12,3);
      pane.addEventListener('dispose',()=>glass.dispose());
      for(const turn of [.42,.42+PI/2]){
        frame(0,0,turn);
        const sheet=new T.Mesh(pane,glass);
        sheet.rotation.y=turn;sheet.position.set(x,base+1.735,z);parent.add(sheet);
        for(const u of [-1.06,1.06])block(u,1.735,0,.018,3,.035,'#68b6b4');
        block(0,3.235,0,2.12,.016,.035,'#7ccac6');
        block(0,.26,0,2.12,.07,.09,steel);
        contact(0,0,2.12,.05,3.235);
      }
      post(0,0,.77,2.46,1.18);break;
    }
    case 27:{
      disk(0,0,-.22,.44,.82,slate);
      for(let k=0;k<14;k++){
        const t=k/13;
        frame(0,0,t*2.22-.41);
        const p=[-.32,.22,.1],q=[.62+.99*t,4.32-2*t,.12];
        girder(p,q,.21,.087,k%2?'#a96942':'#996043');
        girder([-.36,.21,0],[q[0]-.085,q[1]+.12,.025],.04,.109,steel);
      }
      post(0,0,.68,3.38);break;
    }
    case 178:{
      disk(0,0,-.19,.4,1.04,slate,1.04,24);
      for(const s of sides){
        face([[-.81,.21,s*.23],[.81,.21,s*.23],[.12,3.35,s*.12],[-.36,3.22,s*.12]],steel);
        face([[s*.81,.21,-.23],[s*.81,.21,.23],[s*.24-.12,3.32,.12],[s*.24-.12,3.32,-.12]],pale);
      }
      const hull=[[.19,0],[.24,.08],[.21,.25],[.34,.72],[.49,1.54],[.46,2.03],[.36,2.6],[.24,3.02],[.12,3.38],[0,3.66]];
      const launch=g=>g.rotateZ(-.8).translate(-1.15,2.68,0);
      shape(launch(new T.LatheGeometry(hull.map(p=>new T.Vector2(...p)),26)),'#c8c7b5');
      for(let j=0;j<4;j++){
        const t=PI/2*j;
        const pts=[[.17,.25],[.84,-.01],[.67,.41],[.34,1.18]].map(([r,y])=>new T.Vector3(r*cos(t),y,r*sin(t)).applyAxisAngle(new T.Vector3(0,0,1),-.8).add(new T.Vector3(-1.15,2.68,0)).toArray());
        face(pts,bronze);beam(pts[1],pts[2],.029,gold);
        shape(launch(new T.TorusGeometry(.118,.021,6,18).translate(0,1.98,.46).rotateY(t)),bronze);
        shape(launch(new T.SphereGeometry(.114,10,7).scale(1,1,.21).translate(0,1.98,.46).rotateY(t)),dark);
      }
      contact(0,0,1.48,.51,3.52);break;
    }
    case 281:{
      const length=66*.3048;
      block(0,.78,0,2.19,.2,length,light);
      for(const end of sides){
        for(const w of [.6,4.45,8.77]){
          block(0,.285,end*w,1.6,.86,.26,warm);
          block(0,.644,end*w,1.98,.085,.48,stone);
        }
        block(0,.44,end*10.6,.56,.15,.6,slate);
        block(0,.214,end*10.6,.36,.49,.36,stone);
        block(0,.796,end*10.86,.56,.69,.1,slate);
        contact(0,end*10.67,.57,.7,1.08);
        block(end*1.54,.42,0,.48,.16,16.62,stone);
        for(let i=-4;i<=4;i++)block(end*1.54,.17,1.97*i,.31,.47,.22,slate);
        contact(end*1.54,0,.49,16.62,.5);
      }
      for(const w of [-8,-4,0,4,8]){
        block(0,.884,w,.96,.01,.96,bronze);
        for(let j=0;j<8;j++)for(let k=j%2;k<8;k+=2)
          block((k-3.5)*.114,.892,w+(j-3.5)*.114,.114,.008,.114,light);
      }
      contact(0,0,2.19,length,.88);break;
    }
    case 456:{
      // The pair have different markings, eye lines and stances. Work in a
      // bird's local frame, breast towards +z. Both feet follow the paving.
      for(const male of [false,true]){
        const s=male?1:-1;
        frame(s*5.7,-s*1.65,-s*.72);
        const g=grade(0,0),breast=male?'#a49785':'#bcaa8a',cap=male?'#726a5f':'#987550';
        const wing=male?'#673c29':'#896042',mask=male?'#302923':'#604934';
        const main=g+2.56,head=g+(male?4.38:4.2);
        for(const j of sides){
          const a=j*.65,b=.05+.31*j;
          const h=grade(a,b)+.103;
          beam([a,h,b],[a*.85,main-.95,-.34],.136,'#795742',.198);
          for(const t of [-1,0,1]){
            const q=[a+t*.48,h,b+1.05-.15*Math.abs(t)];
            tube([[a,h,b],[a+t*.23,h+.065,b+.45],q],.092,'#775642');
            beam(q,[q[0]+t*.07,h-.046,q[2]+.25],.086,black,.012);
          }
          beam([a,h,b],[a+.14*j,h,b-.57],.12,bronze,.06);
          post(a,b,.23,main-.55);
        }
        for(let i=-3;i<=3;i++)
          oval(.194*i,main-.11,-2.71,.21,.112,1.98,i%2?wing:cap,0,.18,10);
        oval(0,main,0,1.52,1.48,2.04,breast,0,-.4,24);
        oval(0,main+.66,-.47,1.47,1.03,1.7,wing,0,-.4,19);
        oval(0,head,1.24,1.067,1.07,1.18,breast,0,0,24);
        oval(0,head+.47,1.15,1,.65,1.08,cap,0,0,18);
        if(male)oval(0,head-.79,1.969,.76,.81,.333,black,0,.06,14);
        for(const j of sides){
          oval(j*1.26,main+.13,-.58,.436,1.02,1.72,wing,0,-.31,18);
          for(let k=0;k<7;k++)oval(j*(1.32+.16*cos(k*.57)),main-.592+.16*k,-1.59+.138*k,.17,.146,1.38,k%2?mask:cap,0,-.21-.044*k,10);
          oval(j*1.624,main+.51,-.27,.126,.12,.82,'#efe4cf',0,-.38,11);
          oval(.933*j,head+.045,1.53,.184,.352,.71,mask,0,.06);
          oval(.917*j,head-.22,.94,.185,.327,.536,'#d9cbb7');
          oval(1.043*j,head+.13,1.71,.154,.191,.202,'#191716');
          oval(1.155*j,head+.2,1.805,.042,.047,.05,pale,0,0,8);
          if(!male)oval(j*.995,head+.345,1.34,.111,.086,.711,'#d9c5a7',0,.08,10);
        }
        beam([0,head,2.15],[0,head-.14,3.04],.345,male?black:bronze,.035,8);
        beam([0,head-.21,2.16],[0,head-.17,2.96],.238,mask,.017,7);
        post(0,0,1.46,head+.45,main-1.45);
      }
      break;
    }
    case 530:{
      const white='#f2f1eb',cream='#d0cfd1',h=7.84;
      disk(0,0,-.17,.42,.48,slate,.43,16);
      disk(0,0,.21,7.4,.194,steel,.127,18);
      disk(0,0,7.52,.25,.25,pale,.89);
      disk(0,0,7.77,.078,.89,steel);
      frame(0,0,-.74);
      oval(0,h+.82,-.17,.339,.39,.68,white,0,-.085);
      oval(0,h+1.15,.34,.409,.574,.433,white,0,.18);
      oval(0,h+1.76,.49,.349,.337,.36,white);
      oval(0,h+1.675,.77,.196,.14,.286,white);
      oval(0,h+1.71,1.016,.071,.069,.06,dark);
      for(const s of sides){
        oval(.31*s,h+1.594,.387,.16,.314,.152,cream,0,.03);
        oval(s*.196,h+1.79,.769,.035,.048,.037,black,0,0,8);
        for(const j of sides){
          const a=.208*s,w=j*.489;
          beam([a,h+.103,w],[a,h+.87,w-.051],.09,cream,.126);
          oval(a,h+.225,w,.171,.188,.172,white);
          oval(a,h+.084,w+.04,.118,.087,.191,white);
        }
      }
      beam([0,h+.87,-.66],[0,h+1.264,-.99],.061,white,.043);
      oval(0,h+1.325,-1,.188,.194,.19,white);
      ring(h+1.491,.25,gold,.41);
      post(0,0,.23,7.78);break;
    }
    case 404:{
      const yaw=.44;
      frame(0,0,yaw);
      for(const s of sides)for(const j of sides){
        disk(s*1.1,j*1.53,-.36,1.82,.152,slate,.157,11);
        for(let k=0;k<3;k++)hoop(s*1.1,1.08+k*.078,j*1.53,.16,.024,steel,PI/2);
        post(s*1.1,j*1.53,.159,1.44);
      }
      block(0,1.36,0,2.69,.17,3.88,steel);
      block(0,2.477,0,2.52,2.16,3.65,'#87969c');
      for(const s of sides){
        face([[-1.26,3.55,1.825*s],[0,4.32,1.825*s],[1.26,3.55,1.825*s]],steel);
        block(.729*s,3.929,0,1.73,.105,4.05,pale,0,-s*.556);
        for(let j=0;j<16;j++){
          const h=1.464+j*.135;
          block(1.269*s,h,0,.054,.123,3.68,j%3?steel:'#bac7ca');
          block(0,h,1.856*s,2.54,.124,.05,j%4?steel:'#c6d1d2');
        }
        for(let j=-7;j<=7;j++)block(.729*s,3.996,j*.268,1.73,.025,.032,steel,0,-s*.556);
        block(0,2.332,1.904*s,1.31,1.784,.036,'#7c8e98');
        for(const i of sides){
          block(.665*i,2.33,1.947*s,.066,1.806,.064,pale);
          block(.322*i,2.31,1.941*s,.598,1.66,.06,steel);
          girder([.09*i,1.611,1.987*s],[.57*i,3.16,1.987*s],.05,.058,pale);
        }
        block(1.329*s,2.803,.368,.064,.651,.95,slate);
        for(let j=-1;j<=1;j++)block(1.374*s,2.803,.368+j*.455,.045,.66,.04,pale);
        block(1.374*s,2.803,.368,.045,.034,.96,pale);
      }
      // The raised floor is below head height between the pilings.
      if(store)store.add({x:x+offset.x,z:z+offset.z,hx:1.31,hz:1.915,c:cos(yaw),s:sin(yaw),
        lo:offset.y+base+1.283,top:offset.y+base+3.62,kind:'thing',fixed:true,crossbar:true});
      break;
    }
    case 358:{
      const skin='#668582';
      for(let j=0;j<3;j++){
        const a=j*tau/3+.3,u=.79*cos(a),w=.79*sin(a),g=grade(u,w);
        oval(u,g+.17,w,.207,.209,.207,verdigris);
        beam([u,g+.187,w],[u*.49,.891,w*.49],.087,skin,.162,12);
      }
      const profile=[[0,.55],[.36,.63],[.74,.84],[.87,1.07],[.87,1.31],[.77,1.5],[.56,1.62],[.22,1.706],[.147,1.94],[.059,2.03],[0,2.04]];
      shape(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),25),skin);
      ring(1.09,.875,bronze);
      for(let i=0;i<42;i++){
        const t=i*2.4,y=1.09+.221*sin(i*13.4),r=.864;
        oval(r*cos(t),y,r*sin(t),.046,.027,.04,i%2?'#92a698':'#928776',0,0,6);
      }
      post(0,0,.844,1.74);break;
    }
    case 79:{
      // A tipped shank and two swept arms, one fluke below grade.
      const p=(u,h)=>[u*.813+h*.582,h*.813-u*.582+.804,0];
      girder(p(0,-.19),p(0,2.76),.33,.418,stone);
      hoop(...p(0,2.98),.33,.112,light);
      girder(p(-.83,2.11),p(.83,2.11),.245,.295,warm);
      for(const s of sides){
        tube([p(0,0),p(s*.65,.102),p(s*1.14,.431),p(s*1.48,.985)],.177,stone);
        for(const j of sides){
          const poly=[[1.09,.75],[1.68,1.5],[1.82,.584]].map(([u,h])=>{
            const [a,b]=p(s*u,h);return [a,b,.19*j];
          });
          face(poly,light);
          for(let i=0;i<3;i++)girder(poly[i],poly[(i+1)%3],.055,.047,warm);
        }
      }
      contact(.614,0,1.1,.54,2.62);break;
    }
    case 188:{
      // Three tapered folds on a triangular footing.
      for(let j=0;j<3;j++){
        frame(0,0,j*tau/3+.4);
        const a=[-.72,-.1,-.52],b=[.72,-.1,-.52],c=[0,-.1,.97],tip=[.36,4.93-j*.438,2.96];
        face([a,b,tip],'#574747');face([b,c,tip],'#824e3d');face([c,a,tip],'#4e4649');
        beam(c,tip,.022,'#9d6744',.007,5);
      }
      post(0,0,1.04,2.62);break;
    }
    case 229:{
      for(const s of sides){
        frame(s*2.66,s*.18,s*.24);
        disk(0,0,-.09,4.29,.078,steel,.058,11);
        const y=4.85;
        for(const j of sides){
          beam([0,4.08,0],[0,y,.092*j],.032,steel);
          hoop(0,y,.015*j,.661,.032,steel,0,0,36);
        }
        hoop(0,y,0,.701,.043,dark,0,0,40);
        for(let i=0;i<32;i++){
          const t=i*tau/32;
          beam([.062*sin(t+.33),y+.062*cos(t+.33),i%2?.055:-.055],[.65*sin(t),y+.65*cos(t),0],.006,pale,.006,4);
        }
        beam([0,y,-.103],[0,y,.103],.073,steel);
        post(0,0,.097,4.86);
      }
      break;
    }
    case 604:{
      // Tapered truss and a 16-row slice of grandstand. Keep the spaces
      // beneath each bay clear. The stair treads share their top with collision.
      const steps=80,run=.5,rise=.193;
      for(let j=0;j<steps;j++){
        const h=.151+rise*j,w=19.75-run*j;
        block(0,h-.065,w,4,.13,run+.006,j%5?steel:pale);
        contact(0,w,4,run,h,0,h-.22,'roof');
        if(j%5===3){
          for(const u of j===3?[-1.32,-.664,0,.664]:[-1.27,-.56,.15]){
            block(u,h+.205,w,.089,.412,.088,slate);
            block(u,h+.412,w,.553,.069,.38,'#dd644a');
            block(u,h+.624,w-.17,.534,.404,.066,'#ea8c57',0,0,-.08);
          }
        }
        if(j%4===3)for(const s of sides){
          const u=1.946*s;
          beam([u,h,w],[u,h+1.135,w],.036,slate);
          if(j>3)for(const y of [.28,.55,.83,1.126])
            beam([u,h+y,w],[u,h+y-4*rise,w+2],.023,steel);
        }
      }
      for(const s of sides){
        const u=s*1.69;
        girder([u,-.16,19.98],[u,15.32,-20],.213,.284,steel);
        for(let j=1;j<=10;j++){
          const w=20-j*4,h=j*8*rise-.148,g=grade(u,w);
          girder([u,g-.2,w],[u,h,w],.192,.209,steel);
          contact(u,w,.194,.21,h);
          girder([u,h,w],[u,g,w+4],.126,.132,slate);
          if(j>1)girder([u,g,w],[u,h-rise*8,w+4],.12,.13,steel);
        }
      }
      break;
    }
    default:return;
  }
  const meshGeo=new T.BufferGeometry();
  meshGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  meshGeo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  meshGeo.setIndex(indices);meshGeo.computeVertexNormals();
  const glossy=art===438||art===178||art===404||art===530;
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    shininess:glossy?63:16,specular:glossy?0x829da7:0x282629});
  const mesh=new T.Mesh(meshGeo,finish);
  mesh.name=work.name;mesh.position.set(x,base,z);
  mesh.castShadow=true;mesh.receiveShadow=true;
  meshGeo.addEventListener('dispose',()=>finish.dispose());
  parent.add(mesh);
}
