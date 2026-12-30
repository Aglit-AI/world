import * as T from 'three';
import {G} from '../../../core.js';

// Furniture belongs to the mounted street batch. Share the exact frame
// and floor used by the renderer, including on a streamed rebuild.
function terraceActions({point,base},{parent,offset,x,z,addBench,id}){
  const stops=(parent.userData.inspectionStops??={})[id]=[];
  function inspect(key,name,fact,station,eye,target,fov,floor){
    const [u,,v]=point(station[0],0,station[1]);
    const pose=[point(...eye),point(...target),fov];
    stops.push({id:id+'-'+key,x:x+u,z:z+v,viewBase:base+floor,reach:station[2],
      work:{name,fact,pose:pose.map((p,i)=>i===2?p:[p[0]-u,p[1],p[2]-v]),fixedPortraitEye:true}});
  }
  function seat(u,v,width,height,yaw,floor){
    if(!addBench)return;
    const [a,h,b]=point(u,floor,v),cx=x+a,cz=z+b;
    const matrix=new T.Matrix4().makeRotationY(yaw)
      .scale(new T.Vector3(width/2.78,height/.52,1)).setPosition(cx,base+h,cz);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    addBench(parent,matrix,offset,{get inside(){
      const p=G.player?.pos;
      if(!p||!parent.visible||!parent.parent||Math.abs(p.y-offset.y-base-h)>.78)return false;
      const dx=p.x-offset.x-cx,dz=p.z-offset.z-cz;
      const along=dx*c-dz*s,front=dx*s+dz*c;
      // Only sit from the aisle. Stand returns to that approach.
      return Math.abs(along)<Math.max(.54,width/2)&&
        (G.player.seat?.bench?Math.abs(front)<.22:front<.16&&front> -1.03);
    }});
  }
  return {inspect,seat};
}

// Golden Gate Park. OSM contributors 34221099 and 136888944. The roof
// levels use USGS CA_SanFrancisco_1_B23 returns. Timber details, plant
// placement and the closed upper chambers are visual estimates.
export const pagodaPlaza=[[-40,18],[-35,13],[-29,14],[-24,16],[-18,18],
  [-17,22],[-21,29],[-24,34],[-33,31],[-39,27]];
// East, south and estimated canopy height in metres. Sampled from
// 2023 returns outside mapped paths, water, buildings and the plaza.
// These are canopy clusters, not surveyed trunk positions.
export const gardenCanopy=[
  [24,36,35],[18,32,35],[32,40,33],[-32,58,33],[26,46,32],[-38,54,32],[-44,58,32],
  [-46,50,32],[30,32,31],[-6,58,31],[-14,58,31],[-52,56,31],[-54,48,31],[20,50,29],
  [20,42,29],[-16,-20,29],[-32,48,29],[-38,44,29],[-22,56,27],[-22,48,26],[-48,14,26],
  [-38,-20,25],[24,28,24],[10,32,24],[-42,10,23],[-52,40,23],[-32,2,22],[-42,24,22],
  [-28,42,21],[-34,38,20],[-48,6,20],[-36,-4,19],[-46,-8,19],[36,32,17],[4,-10,16],
  [-28,-2,16],[-30,-16,16],[-42,-16,16],[-40,38,15],[14,-4,14],[10,-16,14],[-10,-16,14],
  [-34,8,14],[-52,18,14],[40,-6,13],[36,-18,13],[28,-12,13],[4,-16,13],[-50,-4,13],
  [-50,-12,13],[42,-12,12],[0,-6,12],[-2,-10,12],[-6,-12,12],[-12,-12,12],[-20,-16,12],
  [-24,2,12],[-24,-6,12],[-24,-18,12],[-28,-8,12],[-32,-6,12],[-34,-10,12],[-52,34,12],
  [-52,26,12],[14,12,11],[10,10,11],[8,4,11],[0,-18,11],[-28,10,11],[-36,34,11],
  [-40,32,11],[-44,30,11],[-46,-14,11],[-52,10,11],[-54,22,11],[-54,14,11],[12,6,10],
  [6,0,10],[-4,-16,10],[-22,-2,10],[-24,8,10],[-24,-12,10],[-30,36,10],[-48,32,10],
  [36,-12,9],[26,-8,9],[-8,-8,9],[-18,-10,9],[-52,0,9],[-54,4,9],[18,26,8],
  [14,28,8],[6,8,8],[2,10,8],[-54,-6,8],[32,28,7],[26,24,7],[24,-20,7],
  [20,4,7],[8,16,7],[0,6,7],[-12,-6,7],[-48,42,7],[38,28,6],[32,-10,6],
  [30,-6,6],[10,22,6],[4,14,6],[8,-20,5],[-4,4,5]
];

// The operator's Tea House and Gift Shop photographs show the open
// counter, irori and merchandise. OSM 34220947 and 34220963 locate
// the rooms. East pavilion, fittings and aisle widths are estimates.
function teaTerrace({frame,grade,block:B,contact,disk:D,beam:L,oval:O,grid},outlineOnly,actions){
  const cedar=0x79533b,oak=0xb58251,trim=0x493227,paper=0xe1d5b7,
    iron=0x303438,china=0xede9dd,blue=0x356177;
  const yaw=.44,c=Math.cos(yaw),s=Math.sin(yaw);
  let floor;
  function solid(x,z,w,d,h,ink,lo=0){
    B(x,floor+(h+lo)/2,z,w,h-lo,d,ink);
    contact(x,z,w,d,floor+h,0,floor+lo);
  }
  function pavilion(x,z,w,d,shop){
    frame(x,z,yaw);
    const h=shop?3.38:2.97;
    solid(0,0,w*2,d*2,0,cedar,-.24);
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        const u=a*(w-.13),v=b*(d-.13);
        solid(u,v,.18,.18,h,trim,Math.min(-.24,grade(u,v)-floor-.15));
        B(u,floor+h-.35,v,.43,.19,.42,cedar);
      }
      B(0,floor+h-.21,a*(d-.13),2*w,.23,.19,trim);
      B(a*(w-.13),floor+h-.21,0,.19,.23,2*d,trim);
    }
    contact(0,0,2*w+.95,2*d+1.24,floor+h+1.92,0,floor+h-.18,'roof');
    // Cedar shingle courses under the raised vent cap.
    for(let i=0;i<19;i++){
      const t=i/19;
      B(0,floor+h+i*.079,0,2*(w+.48-(w-1.06)*t),.093,
        2*(d+.62-(d+.12)*t),i%2?0x89604b:0x946c53);
    }
    B(0,floor+h+1.62,0,2.94,.31,1.17,trim);
    for(let i=-9;i<=9;i++)B(.15*i,floor+h+1.62,.596,.084,.27,.046,cedar);
    for(let i=0;i<5;i++)B(0,floor+h+1.8+i*.063,0,3.63-i*.36,.078,1.77-i*.32,cedar);
    if(!outlineOnly)for(let i=-10;i<=10;i++){
      B(i*w/11,floor+h-.09,0,.082,.14,d*2+1.08,cedar);
      B(i*w/11,floor+.002,0,w/11-.009,.012,d*2,i%2?0x9f7755:0xa87c56);
    }
  }
  // Open profiles, from the foot over the lip and back to the inner
  // bottom. Shared rings keep the many cups and bowls inexpensive.
  function vessel(u,y,v,profile,inks){
    for(let j=1;j<profile.length;j++){
      const [r,h]=profile[j-1],[R,H]=profile[j];
      grid(18,1,(t,k)=>{
        const radius=k?R:r,angle=t*2*Math.PI;
        return [u+radius*Math.cos(angle),y+(k?H:h),v+radius*Math.sin(angle)];
      },inks[j-1]);
    }
  }
  function cup(u,y,v){
    vessel(u,y,v,[[.032,0],[.033,.009],[.045,.014],[.054,.087],[.055,.101],
      [.056,.116],[.05,.116],[.049,.099],[0,.099]],
      [blue,china,china,blue,china,china,0xc2b9a3,0x8b853b]);
  }
  // A folded wafer around a paper slip. The two halves meet along
  // the turned seam, with a deep crease on the inside of the bend.
  function cookie(){
    const shell=(t,k)=>{
      const angle=(t-.5)*3.48,phi=2*Math.PI*k;
      const edge=Math.pow(Math.max(0,Math.sin(Math.PI*t)),.46);
      const r=.087+edge*(.032*Math.cos(phi)-.015*Math.sin(phi));
      return [1.45+r*Math.sin(angle),floor+1.205+edge*(.022+.036*Math.sin(phi)),
        -1.52-r*Math.cos(angle)];
    };
    grid(32,14,shell,0xe4a34e);
    grid(32,2,(t,k)=>{
      const p=shell(t,.25+.025*(k-.5));
      p[1]+=.002+.004*(1-Math.abs(2*k-1));
      return p;
    },0xb87527);
    B(1.533,floor+1.218,-1.483,.029,.003,.094,china,.23);
  }
  function daruma(u,y,v,a){
    const red=0xb72819,gold=0xf2bf57;
    O(u,y+.168,v,.143,.151,.136,red,0,0,14);
    D(u,v,y+.026,.024,.069,red,.086,12);
    O(u-a*.106,y+.197,v,.049,.089,.105,0xf6d3a1,0,0,13);
    const paint=(h,b,face=true)=>{
      const r=face ? .106+.049*Math.sqrt(Math.max(0,1-((h-.197)/.089)**2-(b/.105)**2)):
        .143*Math.sqrt(Math.max(0,1-((h-.168)/.151)**2-(b/.136)**2));
      return [u-a*(r+.002),y+h,v+b];
    };
    for(const k of [-1,1]){
      const eye=paint(.21,k*.04);
      O(...eye,.009,.025,.025,gold,0,0,9);
      eye[0]-=a*.004;
      O(...eye,.008,.021,.021,china,0,0,9);
      for(const [h,d,rise,ink] of [[.233,.017,.018,iron],[.151,.008,.01,iron],[.163,.008,.005,red]]){
        grid(8,1,(t,j)=>paint(h+rise*Math.sin(t*Math.PI)+j*.009*(1-t*.68),k*(d+t*.065)),ink);
      }
      for(let i=0;i<3;i++)grid(6,1,(t,j)=>paint(.063+t*.061,k*(.019+i*.024+j*.009)*(.7+.3*t),false),gold);
    }
  }
  frame(21.7,-10.2,yaw);
  // The west threshold can straddle two ground triangles. Fit the
  // whole platform to the upper terrace rather than its downhill lip.
  floor=-Infinity;
  for(let u=-8;u<=8;u+=2)for(const v of [-3.44,0,3.44])
    floor=Math.max(floor,grade(u,v)+.12);
  // A recessed lower tread lets the visitor step up from the west path.
  solid(-8.24,0,.48,5.94,-.06,cedar,-.45);
  for(const a of [-1,1]){
    pavilion(21.7+4*a*c,-10.2-4*a*s,4,3.44,false);
    solid(0,3.24,7.82,.18,.84,0xa59976);
    solid(0,3.08,7.88,.57,.92,oak,.84);
    for(let i=-2;i<=2;i++){
      const u=i*1.38;
      solid(u,2.42,.43,.44,.49,cedar,.39);
      actions?.seat(u,2.42,.43,.49,yaw,floor);
      for(const side of [-1,1])B(u+side*.17,floor+.2,2.42,.064,.4,.36,trim);
      if(!outlineOnly)cup(u,floor+.92,3.08);
    }
    if(a<0){
      // Recessed hearth with three charcoal trays and hanging hook.
      solid(0,0,3.24,1.26,.75,cedar);
      solid(0,0,3.65,1.54,.85,oak,.75);
      for(const side of [-1,1]){
        solid(0,side*1.04,3.56,.37,.42,cedar);
        actions?.seat(0,side*1.04,3.56,.42,yaw+(side>0?Math.PI:0),floor);
      }
      actions?.inspect('irori','Irori table',
        'Three shallow trays run along the middle of this shared table. Follow the hook above them up to the rafters. The Tea House had this table made for the garden.',
        [-2.25,0,1.19],[-2.96,2.22,1.17],[0,1.26,0],53,floor);
      actions?.inspect('tea-pot','Tea service',
        'The handle arches over the lid. The tea cup has no handle, so you can wrap both hands around it.',
        [2.25,.17,1.14],[2.34,1.44,.74],[1.54,1.05,.24],44,floor);
      B(0,floor+.854,0,2.75,.019,.61,iron);
      for(let j=-1;j<=1;j++){
        B(.9*j,floor+.868,0,.83,.012,.52,0x575052);
        if(!outlineOnly)for(let i=0;i<11;i++)
          O(.9*j+.32*Math.sin(i*8),floor+.889,.17*Math.cos(i*1.6),.073,.04,.062,iron);
      }
      D(0,0,floor+1.34,1.64,.036,trim,.043);
      L([0,floor+1.34,0],[.12,floor+1.44,0],.021,iron);
      if(!outlineOnly){
        // Set the foot on the timber beyond the last charcoal tray.
        const pot=1.556;
        D(pot,.14,floor+.85,.024,.081,iron,.092,16);
        O(pot,floor+.956,.14,.137,.101,.132,iron,0,0,18);
        D(pot,.14,floor+1.037,.027,.093,iron,.058,18);
        D(pot,.14,floor+1.064,.017,.014,iron,.023,10);
        O(pot,floor+1.083,.14,.027,.012,.027,iron);
        L([pot+.081,floor+.943,.14],[pot+.218,floor+1.036,.14],.049,iron,.024);
        for(let i=0;i<10;i++){
          const grip=t=>[pot,floor+1.007+.211*Math.sin(t),.14+.112*Math.cos(t)];
          L(grip(i*Math.PI/10),grip((i+1)*Math.PI/10),.012,oak,.012,7);
        }
        cup(pot-.141,floor+.85,.437);
      }
    }else{
      solid(.8,-1.55,4.86,.76,.96,cedar);
      solid(.8,-1.55,5,.86,1.04,oak,.96);
      solid(.83,-3.29,5.69,.13,2.82,paper);
      for(let i=0;i<5;i++)B(.8+i-2,floor+1.77,-3.2,.64,.79,.038,blue);
      if(!outlineOnly)for(let i=0;i<6;i++)cup(i*.18-.6,floor+1.04,-1.55);
      // The operator serves arare with a folded fortune cookie.
      if(!outlineOnly){
        vessel(1.45,floor+1.04,-1.54,[[.075,0],[.083,.018],[.164,.082],[.188,.127],
          [.177,.127],[.165,.106],[0,.106]],[blue,blue,blue,china,china,0xd1c1a2]);
        for(let j=0;j<17;j++){
          const r=.033*Math.sqrt(j);
          O(1.45+r*Math.cos(j*2.4),floor+1.169,-1.54+r*Math.sin(j*2.4),
            .032,.023,.032,j%3?0xe2ac56:0x9b562a,0,0,7);
        }
        cookie();
      }
      actions?.inspect('arare','Arare and fortune cookie',
        'Look among the rice crackers for a folded cookie. The Tea House still pairs them in a bowl. The garden once made the cookies by hand with an iron mold called a kata.',
        [1.45,-.64,1.16],[1.73,1.63,-.86],[1.45,1.21,-1.54],42,floor);
      actions?.inspect('cups','Tea cups',
        'A blue band circles each cup just below the rim. Across the room, a row of stools faces the garden pond.',
        [-.23,-.64,1.13],[.09,1.55,-.65],[-.2,1.14,-1.55],49,floor);
    }
  }
  // Gift Shop. Keep the front threshold and central aisle open.
  frame(21,-24,yaw);
  floor=grade(0,2.84)+.09;
  pavilion(21,-24,4,2.84,true);
  solid(0,-2.74,8,.16,3.24,paper);
  for(const a of [-1,1]){
    solid(a*3.91,0,.16,5.62,3.24,paper);
    solid(a*2.56,2.71,2.66,.17,1.02,cedar);
    solid(a*1.22,2.71,.15,.18,3.21,trim);
    solid(a*3.49,0,.73,4.78,2.23,cedar);
    const side=a<0?'west':'east';
    actions?.inspect('daruma-'+side,'Daruma dolls',
      'Look for the round red bodies and pale faces. Gold stripes fan out below the painted brows. The taller wooden dolls beside them are kokeshi.',
      [a*2.36,-1.31,1.12],[a*1.98,1.67,-1.37],[a*3.02,1.55,-1.29],46,floor);
    actions?.inspect('ceramics-'+side,'Glazed ceramics',
      'Compare the rims on the lower shelf with the narrow necks above. The shop displays glazed bowls and vases alongside tea and sake sets.',
      [a*2.36,0,1.12],[a*1.2,1.71,.24],[a*2.96,1.61,0],65,floor);
    actions?.inspect('kokeshi-'+side,'Kokeshi dolls',
      'Follow the painted bands around the narrow bodies. Each round head sits directly on a turned wooden body.',
      [a*2.36,1.38,1.12],[a*1.98,1.7,1.61],[a*3.02,1.57,1.36],47,floor);
    for(let j=0;j<3;j++){
      const y=floor+.73+j*.59;
      B(a*2.97,y,0,.36,.051,4.76,oak);
      contact(a*2.97,0,.36,4.76,y+.0255,0,j?y-.0255:floor);
      if(!outlineOnly)for(let i=-5;i<=5;i++){
        const v=i*.414,u=a*2.96;
        if(j===1&&i>=2){
          const dye=i%2?0x98412a:blue;
          D(u,v,y+.027,.239,.078,oak,.059,12);
          for(const h of [.053,.088,.202])D(u,v,y+h,.016,.08-(h-.05)*.074,dye,.08-(h-.05)*.074,12);
          O(u,y+.338,v,.104,.099,.104,0xe7ba81);
          O(u+a*.018,y+.378,v,.103,.075,.108,iron);
          for(const k of [-1,1])O(u-a*.097,y+.33,v+k*.034,.008,.01,.008,iron,0,0,7);
        }else if(j===1){
          daruma(u,y,v,a);
        }else if(j===0){
          vessel(u,y+.026,v,[[.052,0],[.054,.024],[.124,.084],[.145,.151],
            [.147,.166],[.135,.166],[.116,.093],[.062,.041],[0,.041]],
            [blue,china,i%2?blue:china,blue,china,china,china,0xc4b8a0]);
        }else{
          const glaze=i%2?blue:0x678f82;
          vessel(u,y+.026,v,[[.073,0],[.12,.097],[.117,.16],[.052,.212],
            [.044,.283],[.053,.292],[.042,.292],[.035,.264],[0,.26]],
            [glaze,glaze,glaze,glaze,china,china,glaze,iron]);
        }
      }
    }
  }
  solid(0,-1.36,3.1,.74,.93,cedar);
  solid(0,-1.36,3.24,.82,1,oak,.93);
  B(0,floor+2.86,2.72,7.86,.57,.14,trim);
  for(let i=-2;i<=2;i++)B(i*.466,floor+2.43,2.77,.45,.49,.046,blue);
}

export function teaGarden(kit,outlineOnly,mount){
  const {frame,grade,block:B,contact,post,oval:O,beam:L,disk:D,grid,face}=kit;
  const actions=mount&&!outlineOnly?terraceActions(kit,mount):null;
  const red=0xb13924,verm=0xd1452c,deep=0x5c2019,wood=0x573527,shadow=0x2b2522,
    gold=0xc69b52,slate=0x31393a,rim=0x536060,stone=0xada899,cream=0xeee2c7;
  const {PI,cos,sin}=Math,signs=[-1,1];
  // Swept eaves, continuous ridge caps, rafters and turned-up corners.
  function roof(y,w,d,rise,hip){
    const surface=(a,b)=>{
      const q=Math.max(Math.abs(a),Math.abs(b));
      const lift=hip?1-q:1-Math.abs(b);
      return [w*a,y+rise*lift*lift+.24*a*a*b*b,d*b];
    };
    grid(20,20,(i,j)=>surface(2*i-1,2*j-1),slate);
    for(const s of signs){
      for(const axis of [0,1]){
        const edge=(t,h)=>{const p=axis?surface(s,t):surface(t,s);p[1]+=h;return p};
        grid(20,1,(i,j)=>edge(2*i-1,.025-j*.14),rim);
        grid(20,1,(i,j)=>edge(2*i-1,-.115-j*.085),deep);
        for(let j=-8;j<=8;j++){
          const [u,h,v]=edge(j/9,-.21);
          B(u*.954,h,v*.954,axis?.47:.09,.1,axis?.09:.47,wood);
          B(u*.988,h,v*.988,.085,.085,.085,cream);
        }
      }
      for(const t of signs){
        for(let i=0;i<9;i++){
          const p=i/9,q=(i+1)/9;
          const edge=f=>surface(s*(hip?f:1),t*f);
          L(edge(p),edge(q),.074,rim,.074,6);
        }
        const [u,h,v]=surface(s,t);
        L([u,h,v],[u+s*.11,h+.18,v+t*.11],.096,rim,.043);
      }
    }
    if(!hip)B(0,y+rise+.03,0,2*w+.16,.15,.2,rim);
    B(0,y-.15,0,1.92*w,.1,1.92*d,deep);
  }
  function balcony(y,w,d){
    B(0,y,0,w*2,.12,d*2,red);
    for(const s of signs){
      for(const h of [.18,.42]){
        B(0,y+h,s*d,2*w+.1,.065,.06,verm);
        B(s*w,y+h,0,.06,.065,2*d+.1,verm);
      }
      for(let j=-4;j<=4;j++){
        B(j*w/4,y+.24,s*d,.065,.48,.065,red);
        if(Math.abs(j)<4)B(s*w,y+.24,j*d/4,.065,.48,.065,red);
      }
    }
  }
  frame(-32.74,22.1,-.38);
  const pl=grade(0,0);
  B(0,pl-.18,0,5.58,.74,5.58,stone);contact(0,0,5.58,5.58,pl+.19);
  B(0,pl+.37,0,4.56,.36,4.56,0x858275);
  contact(0,0,4.56,4.56,pl+.55);
  // Five diminishing storeys. Do not invent visitor access to the tower.
  for(let i=0;i<5;i++){
    const y=pl+4.38+i*1.405,w=1.65-.09*i,lo=i?y-1.48:pl+.55;
    B(0,(lo+y)/2,0,2*w,y-lo,2*w,deep);
    contact(0,0,2*w,2*w,y,0,lo);
    for(const a of signs)for(const axis of [0,1]){
      const trim=(u,h,b,width,height,depth,k)=>axis?
        B(a*b,h,u,depth,height,width,k):B(u,h,a*b,width,height,depth,k);
      for(let j=-2;j<=2;j++){
        const u=j*w*.49;
        trim(u,(lo+y)/2,w+.04,.12,y-lo,.16,verm);
        trim(u,y-.43,w+.17,.27,.14,.44,red);
        trim(u,y-.31,w+.31,.41,.11,.58,cream);
        trim(u,y-.22,w+.5,.46,.12,.67,verm);
      }
      trim(0,y-.67,w+.04,2*w,.11,.16,red);
      trim(0,lo+.11,w+.04,2*w,.15,.16,red);
      if(!i){
        trim(0,pl+1.82,w+.1,1.38,2.34,.12,wood);
        for(let j=-5;j<=5;j++)trim(.116*j,pl+2.08,w+.18,.044,1.29,.054,red);
        trim(0,pl+2.89,w+.18,1.53,.13,.11,gold);
      }
    }
    if(i)balcony(y-1.03,w+.39,w+.39);
    const radius=2.76-.071*i;
    roof(y,radius,radius,i===4?1.87:1.08,true);
    contact(0,0,2*radius,2*radius,y+.14,0,y-.21,'roof');
  }
  D(0,0,pl+11.75,4.02,.083,shadow,.035,10);
  for(let i=0;i<9;i++)D(0,0,pl+12.04+i*.277,.097,.45-i*.033,rim,.35-i*.031,16);
  O(0,pl+15.46,0,.15,.21,.15,gold);
  // Temple Gate spans the path from way 136898971 to 34220912.
  frame(-24.1,38.15,-.409);
  const g=grade(0,0);
  for(const a of signs)for(const b of signs){
    const u=a*1.45,v=b*.975,y=grade(u,v);
    D(u,v,y-.28,.51,.35,stone,.29,12);
    D(u,v,y+.23,g+3.86-y,.215,verm,.192,14);
    post(u,v,.31,g+4.13);
    for(const h of [.32,2.67,3.17])D(u,v,g+h,.126,.233,gold,.233,12);
    for(let j=0;j<4;j++)B(u,g+3.25+j*.16,v,.49+j*.17,.16,.5+j*.14,j%2?cream:red);
  }
  for(const s of signs){
    B(0,g+2.99,s*.98,3.46,.34,.27,red);
    B(0,g+3.38,s*.98,4.14,.18,.35,wood);
    B(s*1.45,g+3.08,0,.28,.35,2.87,red);
  }
  balcony(g+3.84,2.22,1.58);
  B(0,g+4.72,0,3.48,1.74,2.24,red);
  contact(0,0,4.5,3.2,g+5.6,0,g+2.8,'roof');
  for(const s of signs){
    for(let j=-1;j<=1;j++){
      B(j*.98,g+4.74,s*1.14,.79,1.06,.09,shadow);
      for(let k=-2;k<=2;k++)B(j*.98+k*.14,g+4.74,s*1.2,.056,1.06,.05,0x477267);
    }
    for(let j=-2;j<=2;j++)B(j*.9,g+5.38,s*1.35,.33,.32,.62,gold);
    // Keep the gate gable beneath the swept tiles at each roof row.
    const gable=t=>[s*2.83,g+5.567+1.75*(1-Math.abs(t))**2+.24*(2.83/3.37*t)**2,2.54*t];
    for(let i=-9;i<9;i++){
      const left=gable(Math.max(-2.21/2.54,i/10)),right=gable(Math.min(2.21/2.54,(i+1)/10));
      face([[left[0],g+5.56,left[2]],[right[0],g+5.56,right[2]],right,left],deep);
    }
  }
  roof(g+5.57,3.37,2.54,1.75,false);
  contact(0,0,6.74,5.08,g+6.6,0,g+5.36,'roof');
  teaTerrace(kit,outlineOnly,actions);
  if(outlineOnly)return;
  frame();
  // Tatsuyama stone lanterns and seven pruned Japanese black pines.
  for(const [u,v] of [[-26,20],[-28.2,27.4],[-37.4,25.6],[-29.4,15.8]]){
    const y=grade(u,v);
    D(u,v,y-.22,.46,.44,stone,.29,8);D(u,v,y+.24,.75,.163,stone,.145,8);
    D(u,v,y+.96,.14,.386,stone,.32,8);B(u,y+1.3,v,.42,.4,.42,shadow);
    for(const s of signs)for(const t of signs)B(u+s*.212,y+1.3,v+t*.212,.084,.44,.084,stone);
    D(u,v,y+1.5,.32,.61,stone,.12,6);O(u,y+1.9,v,.11,.14,.11,stone);
    post(u,v,.34,y+2);
  }
  for(const [u,v,r] of [[-37,15,.82],[-30,12,1],[-23.2,19.8,.94],[-24.9,26,1.15],
    [-29,29,.81],[-36,28.2,.98],[-39.7,20.3,1.06]]){
    const y=grade(u,v);
    O(u,y-.04,v,1.3,.32,1.12,0x718343,0,0,9);
    const trunk=[[u,y,v],[u+.28,y+r,v-.17],[u-.23,y+2*r,v+.09],[u+.1,y+3.36*r,v]];
    for(let j=0;j<3;j++)L(trunk[j],trunk[j+1],.21-.052*j,wood,.16-.052*j,8);
    for(let j=0;j<8;j++){
      const a=u+2.4*j,d=r*(1.55-.174*j),h=r*(1.68+j*.265);
      const p=[u+d*cos(a),y+h,v+d*sin(a)];
      L(trunk[j<3?1:2],p,.094,wood,.039,6);
      O(...p,r*(1.08-j*.036),.34*r,.78*r,j%2?0x365a3d:0x254c36,.1*cos(a),.1*sin(a),9);
    }
    post(u,v,.29,y+3*r);
  }
}
