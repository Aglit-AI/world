import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Original metric studies. Local +z faces the approach, with a slight
// three-quarter turn. Bearings and internal proportions are interpretive.
export function sutro({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,block,oval,beam,disk,tube,grid,contact,post}=sculpture(x,z,ground,store,offset);
  const [east,,south]=work.pose[0];
  frame(0,0,Math.atan2(east,south)-.24);
  const bronze=0x504338, light=0x867459, dark=0x302f2b, green=0x48625a, stone=0x98938b;
  const plinth=(w,h,d,c=stone)=>{
    block(0,h*.5-.04,0,w,h+.08,d,c);
    block(0,h*.05,0,w+.06,.10,d+.06,c);
    block(0,h-.035,0,w+.025,.07,d+.025,c);
  };
  // Tapered portrait forms and small relief features, all cast in the batch.
  const portrait=(a,y,b,s,c,hair)=>{
    const o=(u,v,w,i,j,k,color=c,lean=0)=>oval(a+s*u,y+s*v,b+s*w,i*s,j*s,k*s,color,lean,0,9);
    o(0,.02,0,.135,.17,.143);
    o(0,-.067,.04,.11,.118,.106);
    o(0,-.012,.144,.025,.055,.033,light);
    o(0,-.095,.14,.05,.008,.009,dark);
    for(const side of [-1,1]){
      o(.132*side,-.01,0,.02,.045,.026);
      o(.056*side,.037,.13,.046,.013,.014,c,.12*side);
      o(.057*side,.017,.131,.025,.008,.009,dark);
      o(.106*side,.07,-.043,.046,.091,.108,hair);
    }
    o(0,.088,-.072,.139,.105,.101,hair);
  };
  switch(id){
    case 'sutro-knife-edge':{
      // Breastbone-like blade, asymmetric shoulder and projecting keel.
      disk(0,0,-.08,.61,.635,stone);
      disk(0,0,.53,.09,.48,dark);
      disk(0,0,.62,.09,.41,green,.36);
      const ribs=[[.71,0,.29,.22],[.83,.02,.33,.28],[1.17,.01,.19,.16],
        [1.57,-.03,.12,.13],[1.86,.04,.28,.21],[2.21,.03,.42,.2],
        [2.46,.02,.58,.15],[2.56,-.08,.51,.14],[2.72,-.12,.19,.09],
        [2.85,-.09,.075,.066],[2.98,-.08,.08,.07],[3.08,-.10,.128,.09],
        [3.19,-.09,.079,.063],[3.226,-.09,0,0]];
      grid(20,ribs.length-1,(u,v)=>{
        const [y,a,w,d]=ribs[Math.round(v*(ribs.length-1))],t=2*Math.PI*u;
        return [a+w*Math.cos(t),y+(y>2&&y<2.8?-.24*w*Math.cos(t):0),
          d*Math.sin(t)*(1-.6*Math.abs(Math.cos(t)))];
      },green);
      tube([[0,.78,.21],[.08,1.4,.11],[.11,1.96,.2],[-.03,2.51,.15],[-.14,2.72,.077]],.021,0x788371);
      post(0,0,.65,3.23);
      break;
    }
    case 'sutro-furuseth':{
      // Tall splayed granite shaft and recessed union tablet.
      const granite=0xb6b2aa;
      // Keep the top at +14 cm and seat the downhill edge on Harrison Street.
      block(0,-.01,0,1.524,.30,1.37,stone);
      grid(4,1,(u,v)=>{
        const [a,b]=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]][Math.round(u*4)];
        return [a*(.735-.33*v),.13+2.88*v,b*(.65-.27*v)];
      },granite);
      block(0,3,0,.84,.09,.79,granite);
      block(0,2.12,.47,.84,.77,.047,dark,0,0,-.093);
      for(let j=0;j<9;j++)block(0,2.39-j*.063,.477+j*.006,j===0?.55:.68,.009,.012,light);
      block(0,3.1,0,.62,.13,.5,bronze);
      oval(0,3.26,0,.39,.15,.212,green);
      beam([0,3.22,0],[0,3.52,0],.19,green,.11);
      portrait(0,3.595,.026,1.11,bronze,dark);
      for(const s of [-1,1])beam([0,3.2,.21],[s*.18,3.38,.115],.025,light,.055);
      contact(0,0,1.54,1.4,3.81);
      break;
    }
    case 'sutro-frank-marini':{
      // Seat the projecting granite trim on the downhill side of Marini Plaza.
      const granite=0xaaa298;
      block(0,.51,0,.59,1.18,.37,granite);
      block(0,.035,0,.65,.14,.43,granite);
      block(0,1.065,0,.615,.07,.395,granite);
      block(0,.65,.19,.434,.51,.019,bronze);
      for(let j=0;j<8;j++)block(0,.83-.045*j,.202,j%3===0?.26:.34,.006,.005,light);
      block(0,1.147,0,.32,.094,.25,dark);
      beam([0,1.19,0],[0,1.48,0],.165,green,.268,12);
      oval(0,1.48,0,.292,.094,.164,green);
      beam([0,1.42,0],[0,1.69,0],.143,bronze,.084);
      for(const s of [-1,1]){
        tube([[s*.058,1.22,.157],[s*.135,1.47,.224],[s*.086,1.577,.115]],.033,0x627366);
        beam([s*.065,1.545,.156],[0,1.495,.226],.026,light);
      }
      beam([0,1.503,.245],[0,1.245,.184],.024,dark,.043);
      portrait(0,1.711,.014,.87,green,dark);
      contact(0,0,.66,.53,1.88);
      break;
    }
    case 'sutro-hidalgo':{
      plinth(2.89,2.375,2.89,0x373a3d);
      block(0,1.47,1.452,1.22,.84,.035,bronze);
      for(let j=0;j<8;j++)block(0,1.74-j*.08,1.477,j<2?.69:.97,.014,.01,light);
      block(0,2.43,0,1.2,.115,.91,bronze);
      for(const s of [-1,1]){
        beam([.246*s,2.54,0],[.19*s,3.6,0],.103,dark,.165);
        oval(.25*s,2.57,.068,.14,.1,.265,bronze);
      }
      // Frock coat, with a flared hem and vertical creases.
      grid(36,10,(u,v)=>{
        const t=2*Math.PI*u,r=.47-.21*v+.017*Math.sin(9*t);
        return [r*Math.cos(t),3.19+1.28*v,.83*r*Math.sin(t)];
      },bronze);
      oval(0,4.75,0,.386,.664,.31,bronze);
      oval(0,5.16,0,.518,.26,.27,bronze);
      beam([0,5.23,0],[0,5.65,0],.165,bronze);
      portrait(0,5.715,0,1.60,bronze,green);
      for(let i=0;i<6;i++)oval(.04,4.28+.124*i,.286,.023,.025,.023,light,0,0,7);
      for(const s of [-1,1])beam([s*.18,5.35,.17],[0,4.92,.31],.069,green,.022);
      // One hand pressed to the heart, the other opened low.
      beam([-.41,5.22,0],[-.45,4.69,.2],.162,bronze,.116);
      beam([-.45,4.69,.2],[.018,5,.373],.125,bronze,.083);
      oval(.09,5.06,.37,.18,.089,.064,light,.52);
      beam([.41,5.19,0],[.54,4.66,.015],.148,bronze,.108);
      beam([.54,4.66,.015],[.746,4.32,.145],.117,bronze,.086);
      oval(.8,4.25,.176,.079,.147,.062,bronze,.69);
      for(let i=0;i<4;i++)beam([.812,4.211,.133+i*.031],[.919,4.153,.156+i*.036],.019,bronze,.013);
      contact(0,0,2.98,2.98,6.04);
      break;
    }
    case 'sutro-ark':{
      // Estimated bearing along the 1.5 m concrete walk (OSM way 387798237).
      // Keep both the bronze and its contact clear of the path's near edge.
      frame(0,0,.11);
      plinth(1.38,1.10,.72,0x87847b);
      // Deep courses interrupted by two apertures and an off-centre crown.
      const rows=[
        [[-.57,.48],[.07,.67],[.73,.54]],
        [[-.76,.39],[.13,.41],[.86,.32]],
        [[-.59,.88],[.24,.62],[.87,.36]],
        [[-.84,.42],[-.04,.35],[.68,.71]],
        [[-.75,.63],[-.05,.67],[.64,.78]],
        [[-.36,.58],[.44,.86]],[[.48,.49]]
      ];
      rows.forEach((row,j)=>row.forEach(([a,w],i)=>{
        const y=1.215+j*.193,b=.046*Math.sin(5*i+7*j),c=[0x45443e,0x554c40,0x3f3f39][(i+j)%3];
        block(a,y,b,w,.217,.46,c,.06*Math.cos(j+i),.055*Math.sin(i-j));
        for(let k=0;k<4;k++){
          const u=a+(k-1.5)*w*.22;
          oval(u,y+.038*Math.cos(k+j),b+.211,w*.16,.086+.039*Math.sin(k+i),.083,c,k*.44,0,7);
        }
      }));
      contact(0,0,2.19,.82,2.52);
      break;
    }
    case 'sutro-abundance':{
      // Two continuous, individually tapered glass skins. Each row is a
      // cross section [east, height, south, half depth in profile].
      function fish(rows,colors){
        const rings=rows.map(([a,y,b,r],i)=>{
          const p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+1)];
          const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
          return Array.from({length:16},(_,k)=>{
            const t=k*Math.PI/8,l=r*Math.cos(t);
            return [a-l*Math.sin(angle),y+l*Math.cos(angle),b+.71*r*Math.sin(t)];
          });
        });
        for(let j=1;j<rings.length;j++)for(let k=0;k<16;k++){
          const tint=colors[(j*7+k*3+j*k)%colors.length];
          grid(1,1,(u,v)=>rings[j-1+u][(k+v)%16],tint);
        }
        const [a,y,b,r]=rows[1];
        for(const s of [-1,1]){
          oval(a,y,b+s*r*.69,.052,.052,.02,0xdab85c,0,0,8);
          oval(a,y,b+s*(r*.69+.016),.028,.029,.01,dark,0,0,8);
        }
      }
      fish([[-.43,1.87,0,0],[-.46,1.77,0,.139],[-.46,1.51,0,.2],[-.53,1.18,0,.215],
        [-.69,.91,0,.20],[-.99,.8,0,.19],[-1.31,.94,0,.155],[-1.46,1.29,0,.133],
        [-1.47,1.68,0,.109],[-1.38,2.04,0,.076],[-1.19,2.36,0,.044],[-1.01,2.54,0,0]],
        [0xbac7ca,0xf2efe3,0x788e96,0x9eacb7,0x566c77]);
      for(const s of [-1,1])beam([-1.15,2.4,0],[-1.03+s*.094,2.59-s*.07,0],.022,0xd6dedb,.007);
      fish([[.22,.48,.1,0],[.39,.58,.1,.154],[.59,.673,.1,.239],[.89,.73,.1,.263],
        [1.16,.69,.1,.217],[1.4,.56,.1,.117],[1.5,.44,.1,.069],[1.67,.35,.1,.194],[1.71,.32,.1,0]],
        [0xcb512f,0xe88b52,0x994538,0xb23827,0xebae71]);
      for(let j=0;j<7;j++)beam([.56+j*.094,.83,.1],[.61+j*.094,.98+.084*Math.sin(.56*j),.1],.042,0xb44631,.008,6);
      for(const a of [-1,.85])disk(a,0,-.07,.76,.054,0x767f7e);
      contact(-.98,0,1.36,.5,2.68);
      contact(.95,.06,1.54,.59,1.1);
      break;
    }
    case 'sutro-strength':{
      // Three girls clasp hands above the column. The witness stands
      // separately at grade, looking back toward the group.
      disk(0,0,-.06,.19,.66,stone);
      disk(0,0,.13,1.39,.456,0xa49e91);
      disk(0,0,1.52,.055,.498,bronze);
      const yaw=Math.atan2(east,south)-.24;
      const at=(a,b,t)=>frame(a*Math.cos(yaw)+b*Math.sin(yaw),b*Math.cos(yaw)-a*Math.sin(yaw),yaw+t);
      for(let i=0;i<3;i++){
        const t=i*Math.PI*2/3;
        at(.294*Math.sin(t),.294*Math.cos(t),t);
        for(const s of [-1,1]){
          beam([s*.074,1.59,0],[s*.086,2.16,0],.042,bronze,.072);
          oval(s*.073,1.604,.033,.056,.036,.099,dark,0,0,8);
          beam([s*.146,2.69,0],[s*.205,2.43,-.04],.064,bronze,.042);
          beam([s*.205,2.43,-.04],[s*.255,2.26,-.147],.044,bronze,.03);
          oval(s*.255,2.26,-.147,.046,.058,.044,light,0,0,8);
        }
        const hem=[1.76,1.98,1.89][i];
        disk(0,0,hem,2.41-hem,[.226,.174,.204][i],i===1?green:bronze,.116,12);
        oval(0,2.524,0,.17,.241,.113,bronze,0,0,10);
        beam([0,2.685,0],[0,2.85,0],.07,bronze);
        portrait(0,2.895,.014,.79,bronze,dark);
        oval(0,2.959,-.024,.115,.095,.126,dark,0,0,9);
        if(i!==1)tube([[0,2.96,-.092],[.05,2.8,-.117],[.035,2.66,-.117]],.039,dark);
        if(i===0)beam([-.125,2.69,.06],[.105,2.43,.08],.021,light);
      }
      frame(0,0,yaw);
      post(0,0,.67,3.06);
      at(1.43,.91,-2.05);
      disk(0,0,-.04,.126,.38,bronze);
      disk(0,0,.08,.858,.327,green,.182,16);
      oval(0,1.054,.068,.238,.302,.192,bronze,-.06,.22,10);
      for(const s of [-1,1]){
        beam([s*.183,1.21,.077],[s*.226,.967,.153],.091,bronze,.077);
        beam([s*.226,.967,.153],[s*.069,.849,.25],.079,bronze,.044);
        oval(s*.045,.849,.25,.078,.054,.046,light,0,0,8);
      }
      portrait(0,1.378,.155,.89,bronze,green);
      oval(0,1.45,.021,.09,.079,.074,green,0,0,8);
      post(0,0,.4,1.57);
      break;
    }
    case 'sutro-bronze-horse':{
      plinth(.98,.72,.64,0x958b80);
      block(-.04,.753,0,.91,.061,.48,dark);
      const hide=0x495d59;
      // Slightly hollow back, narrow paired legs, neck drawn straight out.
      oval(-.08,1.543,0,.495,.185,.207,hide,-.025);
      oval(-.395,1.554,0,.228,.226,.224,hide);
      oval(.218,1.535,0,.221,.217,.189,hide,.26);
      for(const s of [-1,1]){
        const b=s*.112;
        beam([-.409,1.555,b],[-.36,1.115,b],.126,hide,.057,8);
        beam([-.36,1.12,b],[-.332,.79,b],.06,hide,.032,8);
        beam([.234,1.52,b],[.19,1.157,b],.092,hide,.043,8);
        beam([.19,1.157,b],[.187,.795,b],.043,hide,.029,8);
        for(const a of [-.327,.198])oval(a,.802,b,.054,.045,.041,dark,0,0,8);
      }
      beam([.252,1.62,0],[.826,1.704,0],.158,hide,.076,9);
      oval(.877,1.695,0,.181,.08,.076,hide,-.083);
      for(const s of [-1,1]){
        beam([.771,1.748,s*.043],[.72,1.84,s*.06],.029,hide,.006,6);
        oval(.845,1.716,s*.072,.016,.015,.01,dark,0,0,7);
      }
      tube([[-.48,1.67,0],[-.617,1.526,0],[-.56,1.263,0]],.034,hide);
      contact(.18,0,1.78,.7,1.85);
      break;
    }
    case 'sutro-horizon':{
      // Each folded strip has its own crest. Double-sided undersurfaces
      // and narrow bright edges keep the changing silhouette legible.
      plinth(1.64,.53,.84,0x797974);
      const folds=[
        [[-2.18,1.61],[-1.63,1.71],[-.84,1.38],[.07,1.95],[.62,2.21],[1.82,2.02],[2.16,1.67]],
        [[-1.85,1.29],[-1.52,1.63],[-.44,2.27],[.23,2.388],[1.11,1.92],[1.68,1.43],[2.1,1.48]],
        [[-1.94,.87],[-1.29,1.05],[-.74,1.65],[-.13,1.75],[.62,1.06],[1.41,1.22],[2.19,1.64]]
      ];
      folds.forEach((line,j)=>{
        const strip=(i,t)=>{
          const [a,y]=line[i];
          return [a*(1-.19*t),Math.max(.28,y-t*(.83+.21*Math.cos(i+j))),(j-1)*.46+.28*Math.sin(1.31*i+j+t*2)];
        };
        for(let i=0;i<line.length-1;i++){
          grid(1,9,(u,v)=>strip(i+u,v),[0xb9bdc2,0x919ba3,0xd0d0cc][(i+j)%3]);
          beam(strip(i,0),strip(i+1,0),.016,0xe1e0d9,.016,6);
        }
      });
      contact(0,0,4.43,1.53,2.39);
      break;
    }
    case 'sutro-francis':{
      plinth(1.054,.934,.648,0xaa8c81);
      const red=0x9b6a55;
      const levels=[[.934,.095,.12],[1.018,.119,.158],[1.17,.143,.171],
        [1.53,.215,.201],[1.717,.246,.187],[1.778,.052,.06]];
      grid(24,5,(u,v)=>{
        const [y,w,d]=levels[Math.round(5*v)],t=2*Math.PI*u;
        return [w*Math.sin(t),y,d*Math.cos(t)];
      },red);
      oval(0,1.435,.181,.039,.166,.047,0xb27d64);
      for(const s of [-1,1]){
        tube([[s*.015,1.507,.201],[s*.067,1.556,.198],[s*.149,1.57,.135]],.016,0x825643);
        oval(s*.086,1.49,.176,.056,.013,.011,0x6e4939,.13*s);
        beam([s*.089,1.032,0],[s*.282,1.017,0],.08,red,.046);
      }
      tube([[-.089,1.308,.145],[0,1.276,.187],[.089,1.308,.145]],.009,0x674436);
      tube([[-.056,1.266,.159],[0,1.252,.184],[.056,1.266,.159]],.012,0xbb8469);
      contact(0,0,1.13,.72,1.78);
      break;
    }
    case 'sutro-red-gothic':{
      // Parallel cut plates. Alternate broad end webs and slim pointed
      // openings, with the opposite bays bowing in the same direction.
      const crimson=0x9d3034;
      block(0,.043,0,1.32,.126,.912,stone);
      for(let i=0;i<6;i++){
        const b=(i-2.5)*.17,c=i%2?0xba4440:crimson;
        for(const side of [-1,1]){
          const edge=(v,u)=>{
            const bow=.269*Math.sin(v*Math.PI);
            const width=(i===0||i===5 ? .228 : .048)+.22*Math.pow(Math.abs(2*v-1),7);
            return [side*(.474-u*width)+bow-.141,.103+2.031*v,b];
          };
          for(const dir of [-1,1])grid(1,24,(u,v)=>{
            const [a,y,z]=edge(v,u);
            return [a,y,z+dir*.011];
          },c);
          for(const u of [0,1])grid(1,24,(w,v)=>{
            const [a,y,z]=edge(v,u);
            return [a,y,z+(w-.5)*.022];
          },0x772129);
        }
        block(-.141,2.106,b,.956,.054,.026,crimson);
      }
      for(const a of [-.593,.306])beam([a,2.094,-.456],[a,2.094,.456],.019,0x652b27);
      contact(0,0,1.33,.93,2.14);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62,metalness:.22});
  const mesh=new T.Mesh(geometry,material);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
