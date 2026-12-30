import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// San Francisco civic collection. One indexed, cell-local mesh per work.
// The pose is at rest. No per-frame callbacks, lights, textures or extra scene nodes.
const {cos,sin,PI}=Math, tau=2*PI, sides=[-1,1];
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
const V=p=>new T.Vector3(...p);
const stone=0xb7ada1,cap=0xd4c9b9,vein=0x817970;
const bronze=0x46584f,light=0x627368,dark=0x2c3e38,shadow=0x1f302e;

export function baywalk({id,x,z,work},ground,{parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,post,block,beam,disk,oval,hoop,grid,face,shape,path,tube}=g;
  const yaw=work.yaw??Math.atan2(work.pose[0][0],work.pose[0][2]);
  frame(0,0,yaw);
  const dot=(x,y,z,a,b,c,k,tilt=0,pitch=0,n=8)=>oval(x,y,z,a,b,c,k,tilt,pitch,n);
  const rod=(p,q,r,k,t=r,n=7)=>beam(p,q,r,k,t,n);
  const rope=(ps,r,k)=>tube(ps,r,k,false,5,ps.length*2);
  function slab(x,z,w,d,h,c,turn=0){
    const y=Math.min(-.06,...sides.flatMap(i=>sides.map(j=>grade(x+i*w/2,z+j*d/2)-.085)));
    block(x,(y+h)/2,z,w,h-y,d,c,turn);
    contact(x,z,w,d,h,turn);
  }
  // Local Y runs from p to q. The side vector controls the flanges on an I section.
  function girder(p,q,w,d,c,flange){
    const a=V(p),b=V(q),up=b.clone().sub(a),h=up.length();
    const u=up.normalize(),s=new T.Vector3().crossVectors(u,Math.abs(u.z)>.97?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize();
    const m=new T.Matrix4().makeBasis(s,u,s.clone().cross(u)).setPosition(a.lerp(b,.5));
    const section=(width,depth,z,ink)=>shape(new T.BoxGeometry(width,h,depth).translate(0,0,z).applyMatrix4(m),ink);
    if(flange){
      section(w*.14,d*.91,0,c);
      for(const i of sides)section(w,.106*d,i*.447*d,flange);
    }else section(w,d,0,c);
  }
  function rings(rows,n,c,flute=0){
    const point=([h,a,b,x=0,z=0],t)=>{
      const f=1+flute*cos(t*12+1.8*h);
      return [x+sin(t)*a*f,h,z+cos(t)*b*f];
    };
    grid(n,rows.length-1,(u,v)=>point(rows[Math.round(v*(rows.length-1))],u*tau),c);
    face(path(n,u=>point(rows.at(-1),u*tau)),c);
    face(path(n,u=>point(rows[0],-u*tau)),c);
  }
  function courses(rows){
    for(const [y,h,w,d,k,z=0] of rows)block(0,y+h/2,z,w,h,d,k);
  }
  // Joint positions are individually set for each figure. Pose axes orient the
  // shoulders, boots and portrait independently of the street bearing.
  function figure(hip,neck,t,s,legs,arms,miner=false){
    const c=cos(t),r=sin(t);
    const at=([x,y,z],a,b,h)=>[x+s*(a*c+h*r),y+b*s,z+s*(h*c-a*r)];
    const coat=miner?dark:bronze;
    const bands=[[0,.185,.147],[.16,.24,.164],[.35,.181,.132],[.54,.209,.138],[.74,.269,.172],[.89,.29,.135],[1,.099,.093]];
    grid(12,6,(u,v)=>{
      const [h,a,b]=bands[Math.round(v*6)];
      return at(mix(hip,neck,h),a*sin(u*tau),0,b*cos(u*tau));
    },coat);
    const jaw=at(neck,0,.125,.066),brow=at(neck,0,.244,.084);
    rod(neck,jaw,.094*s,coat,.082*s);
    dot(...jaw,.107*s,.117*s,.106*s,bronze);
    dot(...brow,.13*s,.134*s,.132*s,bronze);
    dot(...at(brow,0,.062,-.032),.141*s,.095*s,.139*s,dark);
    rod(at(brow,0,.007,.102),at(brow,0,-.081,.157),.018*s,light,.027*s,5);
    rod(at(jaw,-.036,.036,.102),at(jaw,.037,.036,.102),.009*s,shadow);
    if(miner){
      const [a,b,d]=at(brow,0,.072,-.01);
      disk(a,d,b,.028,.234,dark,.239,14);
      disk(a,d,b+.023,.118,.155,bronze,.135,12);
      disk(a,d,b+.032,.028,.158,shadow,.156,12);
      girder(at(hip,-.18,.21,.099),at(neck,.167,-.041,.082),.066,.032,light);
      dot(...at(hip,.21,.07,0),.062,.167,.062,dark,-.22);
    }
    for(const [j,i] of sides.entries()){
      const [knee,foot]=legs[j],[elbow,hand]=arms[j];
      const thigh=at(hip,i*.113,.046,0),shoulder=at(mix(hip,neck,.84),i*.236,0,0);
      const trouser=miner?bronze:dark;
      rod(thigh,knee,s*.14,trouser,s*.092,8);
      dot(...knee,s*.096,s*.104,s*.104,trouser);
      rod(knee,foot,s*.097,trouser,s*.066,8);
      if(miner)rod(mix(foot,knee,.58),foot,.112,shadow,.08);
      rod(at(foot,0,0,-.04),at(foot,0,-.016,.163),.084*s,shadow,.071*s,8);
      dot(...shoulder,s*.118,s*.127,s*.114,coat);
      rod(shoulder,elbow,.102*s,coat,.074*s,8);
      dot(...elbow,s*.079,s*.083,s*.08,bronze);
      rod(elbow,hand,.083*s,bronze,.049*s,8);
      dot(...hand,.068*s,.078*s,.068*s,light);
      rod(at(hand,-.039,.04,.045),at(hand,.023,.004,.067),.017*s,bronze);
      dot(...at(jaw,i*.105,.069,-.026),s*.027,s*.043,s*.03,bronze,0,0,6);
      rod(at(brow,i*.021,-.014,.125),at(brow,i*.085,-.003,.098),.012*s,shadow);
      if(!miner)rod(at(hip,i*.081,.24,.132),at(neck,i*.107,-.15,.135),.033*s,bronze,.042*s);
    }
  }

  switch(id){
    case 'baywalk-3830941':{
      // USGS 3DEP CA_SanFrancisco_1_B23 at the mapped footprint. The large
      // band fits 45 outer returns. Axes below are east and south in metres.
      // Port installation photo: https://www.sfport.com/visit/art-port
      frame(.645,-.032,0);
      const red=0xb63324,orange=0xd7472c,oxide=0x88221b,steel=0xc4c8c7,cool=0x8c9598;
      const feet=[[-1.52,-3.76],[-4.157,1.959],[2.086,3.941],[3.799,-1.507]];
      // Centre lines fitted to separate clusters of inclined beams below 11 m.
      for(const [u,v] of feet){
        const a=Math.atan2(u,v),dx=cos(a),dz=-sin(a);
        slab(u,v,.69,.67,.105,vein,a);
        block(u,.129,v,.64,.045,.618,oxide,a);
        for(const i of sides)for(const j of sides)
          disk(u+.209*i,v+.162*j,.149,.047,.039,0x774239,.038,6);
        const leg=(h,l=0,r=0)=>{
          const f=(17.77-h)/17.623;
          return [u*f+dx*l+sin(a)*r,h,v*f+dz*l+cos(a)*r];
        };
        const sheet=(l0,l1,r0,r1,color)=>grid(1,1,(s,t)=>leg(.147+17.25*t,l0+(l1-l0)*s,r0+(r1-r0)*s),color);
        sheet(-.014,.014,-.203,.203,red);
        for(const side of sides){
          sheet(-.186,.186,.207*side,.207*side,orange);
          sheet(-.186,.186,.17*side,.17*side,red);
          for(const e of sides)sheet(e*.186,e*.186,.17*side,.207*side,oxide);
          // The bright stainless faces end in a curved cut beneath the ring.
          grid(8,1,(s,t)=>leg(1.33+t*(6.26+s*.76-.51*sin(PI*s)),(s-.5)*.345,.211*side),steel);
        }
        for(const h of [1.22,2.82,4.42]){
          const [a,,b]=leg(h);post(a,b,.387,h+.8,h-.8);
        }
        post(u,v,.36,.66);
        const joint=leg(9.44);
        block(...joint,.382,.64,.45,red,a);
        for(const i of sides)for(const j of sides)block(...leg(9.44+j*.202,i*.123,.235),.04,.049,.024,oxide,a);
        // Red splayed arms under the suspended band.
        for(const sign of sides){
          const p=leg(11.95),q=[1.84*sin(a+.31*sign),12.38,1.84*cos(a+.31*sign)];
          const end=[3.24*sin(a+.48*sign),12.97,3.24*cos(a+.48*sign)];
          girder(p,q,.14,.19,red);girder(q,end,.119,.15,orange);
        }
      }
      function band(r,h,t,b,c,detail){
        const n=r>2?64:48;
        const section=[[r-b/2,h-t/2],[r+b/2,h-t/2],[r+b/2,h+t/2],[r-b/2,h+t/2]];
        for(let i=0;i<4;i++)grid(n,1,(u,v)=>{
          const [w,y]=section[(i+v)%4];return [w*sin(tau*u),y,w*cos(tau*u)];
        },i%2?c:detail);
      }
      band(3.28,13.15,.734,.086,steel,cool);
      for(const sign of sides){
        band(3.28,13.15+sign*.352,.046,.182,cool,steel);
        block(sign*3.27,13.568,0,.081,.157,.317,steel);
      }
      band(1.1,14.88,.159,.19,oxide,red);
      band(1.56,15.76,.187,.097,steel,cool);
      band(1.593,17.392,.187,.132,oxide,red);
      const cross=(side,d,h)=>[side*1.55+d*.178,h,d-.22*side];
      // Flattened J profiles clasp the inner ring and turn up toward the bars.
      for(const side of sides)for(const end of sides){
        const ps=[[.15,14.76],[.72,14.65],[1.23,14.81],[1.62,15.23],[1.78,15.91],[2.17,16.86],[2.63,17.35]];
        const at=(a,h)=>[.91*side*(1-(h-14.6)/3.45)+.19*end*a,h,end*a];
        for(let j=1;j<ps.length;j++)girder(at(...ps[j-1]),at(...ps[j]),.218,.243,red);
      }
      for(const h of [17.19,17.87]){
        girder(cross(0,-2.7,h),cross(0,2.7,h),.327,.345,red,orange);
      }
      disk(0,0,16.79,1.217,.26,oxide,.205,16);
      for(const e of sides){
        girder(cross(0,e*2.38,17.21),cross(0,e*2.38,17.84),.238,.226,red);
        hoop(...cross(0,e*1.37,18.112),.1,.025,orange,0,1.39,14);
      }
      break;
    }
    case 'baywalk-8722065772':{
      // A single smooth porphyry huddle with three steel chest inserts.
      // Follow each chest over its own changing cross-section.
      slab(0,0,1.372,1.194,.179,vein);
      block(0,.191,0,1.344,.025,1.164,stone);
      const rust=0x874936,red=0x9c5c46,silver=0xbcc9cc;
      function bird(rows,turn,small){
        const point=(u,v,raised=0)=>{
          const j=v*(rows.length-1),a=Math.min(rows.length-2,Math.floor(j));
          const [y,x,z,w,d]=mix(rows[a],rows[a+1],j-a);
          return [x+(w+raised)*sin(u),y,z+(d+raised)*cos(u)];
        };
        grid(22,rows.length-1,(u,v)=>point(u*tau,v),small?red:rust);
        grid(11,16,(u,v)=>point(turn+(2*u-1)*1.1*Math.pow(Math.max(0,sin(PI*v)),.42),.07+v*.607,.005),silver);
        const [y,x,z,w,d]=rows.at(-4);
        const q=(t,r,h)=>[x+r*w*sin(t+turn),y+h*d,z+r*d*cos(t+turn)];
        const a=q(-.31,.9,.16),b=q(.31,.9,.16),p=q(0,1.48,small ? .167 : .739),f=q(0,1,-.21);
        face([a,b,p],0x784133);face([a,p,f],0x59372e);face([f,p,b],0x694034);
        for(const s of sides){
          dot(...q(.83*s,.984,.166),.112*w,.112*w,.112*w,shadow,0,0,6);
          dot(...q(.8*s,1.048,.202),.044*w,.044*w,.044*w,cap,0,0,5);
        }
        face(path(16,u=>point(u*tau,1)),small?red:rust);
      }
      bird([[.202,0,-.055,.353,.27],[.655,.012,-.07,.413,.312],
            [1.27,.015,-.089,.442,.315],[1.94,.009,-.101,.401,.314],
            [2.31,-.014,-.108,.326,.27],[2.529,-.028,-.092,.265,.239],
            [2.794,-.047,-.043,.269,.232],[2.979,-.066,-.046,.205,.188],
            [3.065,-.079,-.049,.117,.105],[3.099,-.085,-.049,.016,.016]],.13,false);
      for(const i of sides){
        const h=i>0?1.649:1.819;
        bird([[.202,i*.201,.112,.223,.194],[.418,i*.235,.142,.23,.208],
              [.811,i*.248,.165,.226,.216],[1.109,i*.264,.187,.217,.221],
              [h-.437,i*.263,.201,.194,.203],[h-.312,i*.25,.214,.181,.189],
              [h-.221,i*.237,.229,.182,.186],[h-.089,i*.229,.241,.14,.143],
              [h-.028,i*.224,.244,.085,.088],[h,i*.221,.246,.009,.009]],-i*.974,true);
      }
      contact(0,0,.96,.86,3.099);
      block(0,.106,.601,.449,.091,.019,shadow);
      for(let i=0;i<3;i++)block(0,.131-i*.024,.612,.304-i*.048,.009,.005,stone);
      break;
    }
    case 'baywalk-386573810':{
      // Polk's pedestal and shaft. Keep space for the bronze on the front ledge.
      slab(0,0,2.286,1.7526,.145,vein);
      courses([[.145,.11,2.19,1.66,stone],[.255,.084,2.044,1.59,cap],
               [.339,.15,1.774,1.464,stone],[.489,.98,1.538,1.27,stone],
               [1.469,.073,1.68,1.36,cap],[1.542,.154,1.792,1.472,stone],
               [1.696,.064,1.927,1.555,vein],[1.76,.0688,1.968,1.665,cap]]);
      contact(0,0,1.77,1.49,1.829);
      for(const i of sides){
        block(0,1,.637*i,1.13,.705,.033,vein);
        block(0,1,.657*i,1.061,.634,.017,stone);
        for(let j=0;j<7;j++)block(0,1.197-.065*j,.669*i,j%3===0 ? .586 : .793,.015,.009,vein);
        // A bear above each basin. Curl the octopus arms across the step below.
        const a=i*.819;
        dot(a,1.209,0,.171,.223,.201,bronze);
        dot(i*.966,1.169,0,.135,.11,.14,light);
        dot(i*1.062,1.19,0,.054,.047,.088,shadow);
        for(const k of sides){
          dot(i*.859,1.39,k*.134,.065,.07,.068,dark);
          dot(i*.949,1.269,k*.09,.022,.018,.022,shadow);
          rope([[i*.919,1.132,k*.087],[i*.904,1.202,k*.226],[i*.828,1.08,k*.271],
                [i*.826,.974,k*.218],[i*.902,.94,k*.124]],.025,light);
        }
        dot(i*.931,.814,0,.211,.097,.319,dark);
        contact(i*.947,0,.358,.43,.921,0,.717);
        post(i*.966,0,.135,1.279,1.059);
        dot(i*.942,.86,0,.192,.061,.306,light);
        dot(i*.946,.453,0,.105,.164,.125,bronze);
        for(const k of sides)for(let j=0;j<4;j++){
          const x=i*(.94+.048*j);
          rope([[i*.973,.411,k*.056],[x,.333,k*(.114+j*.034)],[x,.288-j*.02,k*(.203+j*.091)],
                [x,.304-j*.025,k*(.156+j*.076)]],.016,bronze);
        }
      }
      const zc=-.251;
      for(const [y,h,a,b,k] of [[1.8288,.157,.484,.45,stone],[1.9858,.07,.455,.417,cap],
                               [2.0558,.081,.413,.391,vein],[6.925,.109,.341,.365,stone],
                               [7.034,.121,.365,.445,cap],[7.155,.069,.445,.445,stone]])
        disk(0,zc,y,h,a,k,b,28);
      grid(80,3,(u,v)=>{
        const t=tau*u,r=.39-.051*v-.011*(1-cos(t*20));
        return [sin(t)*r,2.1368+4.789*v,zc+cos(t)*r];
      },stone);
      block(0,7.2696,zc,.928,.0912,.928,cap);
      post(0,zc,.427,7.315);
      // Miner raising the flag with the pick carried behind his right shoulder.
      disk(0,.484,1.8288,.054,.364,dark,.356,14);
      figure([.024,2.847,.468],[-.067,3.497,.473],-.126,1.049,
        [[[-.208,2.473,.698],[-.249,1.972,.513]],[[.203,2.405,.421],[.24,1.972,.409]]],
        [[[-.477,3.131,.445],[-.476,3.425,.257]],[[.614,3.531,.415],[.485,3.96,.365]]],true);
      rod([-.474,2.907,.252],[-.502,3.908,.241],.034,bronze);
      const pick=[[-.817,3.823,.234],[-.637,3.915,.245],[-.498,3.919,.246],[-.272,3.855,.248]];
      for(let i=0;i<3;i++)rod(pick[i],pick[i+1],i===0 ? .012 : .052,dark,i===2 ? .013 : .052);
      rod([.286,3.046,.483],[.654,4.778,.263],.024,light,.02);
      dot(.656,4.803,.262,.039,.053,.039,light);
      const flag=(u,v)=>[.646-u*1.283-v*.116,4.733-v*.683-u*.087+.061*sin(9*u+v),
                          .281+.139*sin(12*u+v*.78)+.057*u];
      grid(24,7,flag,bronze);
      for(let j=1;j<7;j++)rope(path(12,u=>flag(u*12/11,j/7)),.008,light);
      grid(8,3,(u,v)=>{const p=flag(.389*u,.54*v);p[2]+=.016;return p},dark);
      // Winged figure on the globe, pleated hem, separate feather tips and open book.
      dot(0,7.477,zc,.187,.18,.187,dark);
      rings([[7.59,.28,.201,-.035,zc],[7.852,.246,.171,-.055,zc],[8.16,.204,.15,-.021,zc],
             [8.454,.182,.143,.018,zc],[8.584,.147,.127,.045,zc],[8.811,.253,.157,.017,zc+.029],
             [8.958,.204,.121,0,zc],[9.056,.08,.078,0,zc]],28,bronze,.112);
      rod([0,8.971,zc],[0,9.229,zc+.035],.082,bronze);
      dot(0,9.235,zc+.049,.132,.178,.134,light,0,.13,11);
      dot(0,9.302,zc-.002,.146,.1468,.135,dark);
      dot(0,9.213,zc+.181,.021,.037,.024,bronze);
      for(const i of sides){
        dot(i*.098,9.163,zc-.023,.069,.147,.078,dark,.097*i);
        dot(i*.051,9.242,zc+.172,.034,.01,.011,dark);
        for(let j=0;j<7;j++){
          const a=[i*.121,8.789,zc-.048],b=[i*(.328+.023*j),8.954-.043*j,zc-.184];
          const tip=[i*(.509+.074*j),9.385-j*.144,zc-.254-.041*sin(j*.55)];
          rod(a,b,.092,dark,.099);
          rod(b,tip,.092,j%2?bronze:light,.009);
        }
        rod([i*.203,8.885,zc+.017],[i*.342,8.648,zc+.241],.072,light,.063);
        rod([i*.342,8.648,zc+.241],[i*.25,8.874,zc+.464],.063,bronze,.04);
        dot(i*.254,8.905,zc+.459,.057,.075,.061,light);
        block(i*.137,9.022,zc+.432,.285,.341,.044,dark,-i*.222,0,-.138);
        block(i*.138,9.025,zc+.466,.252,.312,.027,light,-i*.222,0,-.138);
        for(let j=0;j<3;j++)block(i*.137,9.084-j*.053,zc+.479+j*.007,.168-j*.024,.014,.011,dark,-i*.222);
      }
      break;
    }
    case 'baywalk-358803325':{
      // Tiered stonework and recessed basin. The five bronze figures use the
      // top of the granite as their local zero, 180 inches below the lever tip.
      slab(0,0,5.4356,5.4356,.172,vein);
      block(0,.181,0,5.166,.03,5.166,0x708988);
      for(const i of sides){
        block(i*2.621,.255,0,.193,.203,5.436,stone);
        block(0,.255,i*2.621,5.049,.203,.193,stone);
      }
      courses([[.176,.312,3.985,3.985,vein],[.488,.176,3.733,3.733,stone],[.664,.131,3.495,3.495,cap],
               [.795,.142,3.323,3.323,vein],[.937,1.129,2.989,2.989,stone],[2.066,.211,3.033,3.033,cap],
               [2.277,.092,3.143,3.143,vein],[2.369,.143,3.353,3.353,cap],[2.512,.1042,3.146,3.146,stone]]);
      contact(0,0,5.4356,5.4356,.354);
      contact(0,0,3.63,3.63,2.6162);
      for(let side=0;side<4;side++){
        frame(0,0,yaw+side*PI/2);
        for(let j=0;j<12;j++){
          const x=-1.386+.252*j;
          block(x,2.23,1.518,.207,.021,.008,vein);
          block(x-.093,2.171,1.518,.021,.138,.008,vein);
          block(x+.033,2.112,1.518,.233,.021,.008,vein);
          block(x+.088,2.198,1.518,.021,.071,.008,vein);
          block(x+.046,2.169,1.518,.098,.021,.008,vein);
        }
      }
      frame(0,0,yaw);
      // Chiseled lines of the dedication.
      for(const [j,w] of [1.655,1.812,1.569,1.232].entries()){
        for(let n=0;n<15;n++)block(w*(n-7)/15,1.814-.171*j,1.497,.043,.079-.009*(n%3),.009,vein);
      }
      const f=2.6162,p=(a,b,c)=>[a,b+f,c],q=([a,b,c])=>p(a,b,c);
      rings([[f,1.364,1.345],[f+.145,1.347,1.34],[f+.307,1.206,1.21],[f+.412,1.107,1.11]],16,dark);
      block(...p(0,.76,-.151),1.134,1.239,.85,dark);
      block(...p(0,1.421,.151),1.878,.101,1.45,bronze);
      block(...p(.048,1.511,.548),1.937,.071,.806,light,.095);
      block(...p(0,2.018,-.36),.73,1.872,.606,shadow);
      block(...p(0,2.559,.008),.818,.67,1.31,dark);
      for(const i of sides){
        block(...p(i*.338,2.059,-.033),.097,1.282,.079,bronze);
        block(...p(i*.303,2.581,.667),.071,.592,.056,bronze);
        rod(p(i*.317,1.568,.454),p(i*.317,2.274,.454),.069,dark);
      }
      disk(0,.403,f+1.542,.773,.162,bronze,.11,10);
      for(const i of sides){
        const a=i*.123,b=2.586-i*.071;
        rod(p(a,b,.66),p(a,b,.704),.159,light,.159,16);
        dot(...p(a,b,.707),.136,.136,.027,dark);
        dot(...p(a,b,.73),.063,.092,.021,light);
        dot(...p(a+.049,b-.009,.73),.031,.031,.021,light);
      }
      // Wheel, rail, anvil and screw at the foundry workers' feet.
      hoop(-.5,f+.639,.965,.483,.067,bronze,0,0,20);
      rod(p(-.5,.639,.906),p(-.5,.639,1.09),.126,light,.102,12);
      for(let j=0;j<10;j++)rod(p(-.5,.639,.984),p(-.5+.457*cos(tau*j/10),.639+.457*sin(tau*j/10),.984),.039,bronze,.026,5);
      girder(p(.062,.406,1.027),p(.974,.301,1.046),.182,.196,shadow,bronze);
      block(...p(.59,.628,.961),.339,.36,.287,dark);
      block(...p(.566,.842,.963),.551,.135,.296,bronze);
      rod(p(.297,.852,.963),p(.126,.855,.979),.079,light,.017);
      for(let j=0;j<3;j++){
        const a=tau*j/3;
        dot(...p(.983+.16*sin(a),.491+.16*cos(a),.734),.126,.258,.061,bronze,-a,.22);
      }
      rod(p(.983,.491,.59),p(.983,.491,.872),.101,dark);
      // A pair of long lever arms rising behind the portrait plate.
      for(const i of sides){
        girder(p(i*.284,2.844,.213),p(i*.454,4.455,-.724),.142,.189,bronze);
        rod(p(i*.384,2.792,.198),p(i*.454,2.792,.198),.127,light,.127,10);
      }
      rod(p(-.981,4.468,-.724),p(.979,4.468,-.724),.104,light,.104,10);
      function worker(a,b,t,s,bs,as){
        const limbs=plans=>plans.map(pair=>pair.map(q));
        figure(q(a),q(b),t,s,limbs(bs),limbs(as));
      }
      // Two bent over the boilerplate. Their outboard knees bear the load.
      worker([-.998,1.051,.368],[-.718,1.942,.698],.919,1.236,
        [[[-1.191,.857,.037],[-1.087,.429,-.323]],[[-.852,.864,.859],[-.728,.354,.704]]],
        [[[-.514,1.699,.112],[-.245,1.581,.297]],[[-.669,1.749,.975],[-.349,1.578,.864]]]);
      worker([.985,1.084,.271],[.773,1.864,.615],-1.122,1.135,
        [[[.943,.866,.698],[.901,.442,.439]],[[1.199,.791,.102],[1.064,.397,-.209]]],
        [[[.65,1.77,1.07],[.347,1.572,.873]],[[.556,1.663,.136],[.411,1.583,.342]]]);
      // Three figures brace against the same bar at the back of the machine.
      for(const i of sides){
        girder(p(i*.427,.728,-.527),p(i*.807,2.164,-.612),.226,.288,dark);
        block(...p(i*.744,2.094,-.554),.63,.113,.735,bronze);
      }
      worker([-.784,2.946,-.4],[-.932,3.715,-.231],1.219,1.19,
        [[[-.813,2.611,-.955],[-.591,2.238,-.852]],[[-.811,2.716,.055],[-.898,2.24,-.247]]],
        [[[-1.137,4.049,-.574],[-.895,4.451,-.728]],[[-.681,4.053,.048],[-.577,4.422,-.651]]]);
      worker([.804,3.005,-.414],[.997,3.713,-.147],-1.41,1.163,
        [[[.847,2.698,.119],[.861,2.239,-.234]],[[.814,2.651,-.887],[.769,2.226,-.809]]],
        [[[.618,4.117,-.066],[.491,4.425,-.682]],[[1.125,4.039,-.614],[.865,4.451,-.713]]]);
      block(...p(0,1.923,-.917),1.101,.177,.548,dark);
      girder(p(0,.276,-.786),p(0,1.889,-.931),.513,.416,bronze);
      worker([-.042,2.991,-1.045],[.055,3.786,-1.107],-.163,1.241,
        [[[-.399,2.592,-.778],[-.353,2.101,-.918]],[[.263,2.585,-.868],[.311,2.107,-1.077]]],
        [[[-.341,4.062,-1.107],[-.195,4.434,-.773]],[[.366,4.096,-1.021],[.294,4.446,-.758]]]);
      contact(0,0,2.739,2.739,7.1882,0,f);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x454039,shininess:36});
  reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
