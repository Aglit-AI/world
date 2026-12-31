import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Sculptural studies in World metres. See jacarandaArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1',silver='#afc1cb',shine='#e0eeee',steel='#8493a1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function jacaranda({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1],iron='#45515a';
  const rust='#90442a',corten='#653626',lightRust='#b66135';
  const lime='#cdc0a1',cream='#e1d4ba',grey='#92908b';
  const black='#20262a',graphite='#35383b',edge='#4d5354';
  let seed=197568;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  const add=(a,b)=>a.map((x,i)=>x+b[i]);
  function plate(points,d,col,rim,back=col){
    const q=points.map(p=>add(p,d));
    face(points,col);face(q.slice().reverse(),back);
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length;
      face([points[i],points[j],q[j],q[i]],rim);
    }
  }
  function bar(p,q,w,d,col,twist=0){
    const a=vec(p),b=vec(q),delta=b.clone().sub(a),length=delta.length();
    if(length<.0001)return;
    const center=a.lerp(b,.5),turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    shape(new T.BoxGeometry(w,length,d).rotateY(twist).applyQuaternion(turn).translate(center.x,center.y,center.z),col);
  }

  const darkBronze='#433228',bronze='#73513a',gold='#d9a452',amber='#ac7744',patina='#385348',verdigris='#5b786b';
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270',water='#518898',foam='#b1dce0';
  const around=(n,fn)=>{for(let j=0;j<n;j++)fn(tau*j/n,j)};
  const addY=(p,h)=>[p[0],p[1]+h,p[2]];
  // Stacked cross sections for masonry and drapery. A level is
  // [height,xRadius,zRadius,xOffset,zOffset]. Stagger folds with height.
  function profiles(rows,ink,n=24,pleats=0){
    const at=(row,a)=>{
      const [h,w,d,x=0,z=0]=row,f=1+pleats*cos(13*a+.48*h);
      return [x+w*f*sin(a),h,z+d*f*cos(a)];
    };
    grid(n,rows.length-1,(u,v)=>at(rows[Math.round(v*(rows.length-1))],tau*u),ink);
    face(path(n,u=>at(rows.at(-1),u*tau)),ink);
    face(path(n,u=>at(rows[0],-u*tau)),ink);
  }
  function lathe(rows,ink,n=48){
    grid(n,rows.length-1,(u,v)=>{
      const [y,r]=rows[Math.round(v*(rows.length-1))];
      return radial(tau*u,r,y);
    },ink);
  }
  function pedestal(levels){
    for(const [y,w,d,h,col] of levels)block(0,y+h/2,0,w,h,d,col);
  }
  // Indicate lettering as rows of shallow chisel marks. No transcribed
  // inscriptions, guessed names, text textures or imported photographs.
  function marks(x,y,z,w,h,n,col){
    for(let j=0;j<n;j++){
      const length=w*(.57+random()*.42);
      block(x-w/2+length/2,y+h*(.5-(j+.5)/n),z,length,.37*h/n,.008,col);
    }
  }
  function slab(a,b,w,d,h,ink=shade){
    const g=Math.min(-.12,grade(a,b)-.12);
    block(a,(h+g)/2,b,w,h-g,d,ink);
    contact(a,b,w,d,h);
  }
  function limb(a,b,c,r,tint,hand=.43){
    beam(a,b,r,tint,r*.73);
    oval(...b,r*.81,r*.808,r*.81,tint,0,0,10);
    beam(b,mix(b,c,.32),r*.735,tint,r*.809);
    beam(mix(b,c,.316),c,r*.805,tint,r*hand);
    oval(...c,r*hand*1.23,r*hand*1.35,r*hand*1.21,tint,0,0,9);
  }
  function facet([x,y,z],w,h,d,ink){
    const loop=[[x-w,y,z],[x,y,z+d],[x+w,y,z],[x,y,z-d]];
    for(let i=0;i<4;i++){
      const a=loop[i],b=loop[(i+1)%4];
      face([a,b,[x,y+h,z]],ink);face([b,a,[x,y-h,z]],ink);
    }
  }
  // Extrude a concave profile without filling in the intervening air.
  function relief(points,z,depth,tint,bevel=0){
    const outline=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
    const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:!!bevel,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel});
    shape(g.translate(0,0,z),tint);
  }
  // Low-facet face with an actual brow, cheeks, nose and chin.
  function head(x,y,z,s,ink,shadow=darkBronze,stare=graphite,tilt=0){
    const p=(a,h,d)=>[x+s*a,y+s*(h*cos(tilt)-d*sin(tilt)),z+s*(d*cos(tilt)+h*sin(tilt))];
    oval(x,y,z,.409*s,.538*s,.446*s,ink,0,tilt,11);
    oval(...p(0,-.236,.167),.32*s,.298*s,.281*s,ink,0,tilt,9);
    beam(p(0,-.306,0),p(0,-.863,0),.201*s,ink,.267*s,9);
    for(const k of sides){
      oval(...p(k*.398,-.031,0),.062*s,.116*s,.076*s,ink,0,0,7);
      bar(p(k*.043,.053,.431),p(k*.276,.063,.341),.061*s,.054*s,shadow);
      bar(p(k*.071,-.017,.436),p(k*.224,-.017,.393),.031*s,.026*s,stare);
    }
    facet(p(0,-.064,.431),.082*s,.179*s,.119*s,ink);
    bar(p(-.102,-.287,.446),p(.102,-.287,.446),.029*s,.036*s,shadow);
  }
  const red='#af3125',warm='#d44e32',sky='#7197ae';
  // Faceted mass for long friezes. Eight triangles on the sides and four
  // on the ends keep even the 37-figure procession inexpensive.
  const chip=(p,q,r,tint,end=r)=>{
    const d=vec(q).sub(vec(p)).normalize(),e=new T.Vector3(0,0,1);
    if(Math.abs(d.z)>.92)e.set(1,0,0);
    const a=d.clone().cross(e).normalize(),b=a.clone().cross(d);
    const ring=(c,w)=>sides.flatMap(k=>[add(c,a.clone().multiplyScalar(k*w).toArray()),add(c,b.clone().multiplyScalar(k*w).toArray())]);
    const l=ring(p,r),m=ring(q,end);
    face(l,tint);face(m.slice().reverse(),tint);
    for(let j=0;j<4;j++){
      const u=(j+1)%4;
      face([l[j],l[u],m[u],m[j]],tint);
    }
  };
  function mount(x,y,z,s,c,detail){
    const P=(a,b,d)=>[x+a*s,y+b*s,z+d*s];
    const plane=(a,b,r,t=r)=>chip(P(...a),P(...b),r*s,c,t*s);
    const egg=(a,b,d,w,h,l,t=0)=>oval(...P(a,b,d),w*s,h*s,l*s,c,0,t,detail?12:7);
    egg(0,1.46,0,.427,.534,1.19);
    plane([0,1.439,.708],[0,2.244,1.154],.519,.274);
    egg(0,2.091,1.393,.212,.211,.496,.487);
    for(const k of sides){
      plane([k*.126,2.218,1.224],[k*.148,2.492,1.278],.094,.011);
      for(const e of sides){
        const rise=e>0&&k===1?.321:0,shift=.16*e*k;
        const knee=[k*.251,.731+rise,.761*e+shift];
        plane([k*.222,1.498,.683*e],knee,.26,.119);
        plane(knee,[k*.241,.08+rise,.784*e+shift+.115],.113,.072);
        block(...P(k*.241,.083+rise,.784*e+shift+.134),.174*s,.151*s,.261*s,c);
      }
      plane([0,1.951,-.102],[k*.463,1.673,.255],.18,.147);
      plane([k*.463,1.673,.255],[k*.433,1.138,.192],.151,.098);
    }
    plane([0,1.576,-.824],[0,.392,-1.329],.271,.061);
    plane([0,1.798,-.079],[0,2.817,.026],.321,.429);
    if(detail){
      head(...P(0,3.105,.083),.413*s,c,patina,graphite);
      egg(0,3.252,.076,.2,.128,.215);
      disk(x,z+.091*s,y+3.207*s,.042*s,.248*s,c);
      for(let k of sides){
        tube([[x+k*.219*s,y+2.043*s,z+1.578*s],P(.341*k,1.913,.913),P(.308*k,2.397,.536)],.021*s,c);
      }
      plane([.301,2.688,0],[.548,3.124,.218],.148,.103);
      plane([.548,3.124,.218],[.476,3.559,.351],.116,.062);
      beam(P(.479,3.467,.332),P(.48,4.136,.643),.03*s,silver,.006*s);
      beam(P(.48,3.637,.247),P(.48,3.52,.527),.026*s,c);
      plane([-.294,2.73,0],[-.389,2.34,.092],.162,.109);
      plane([-.389,2.34,.092],[-.179,2.389,.611],.126,.084);
      for(let i=0;i<7;i++){
        const u=i*.087;
        plate([P(-.236,2.733-u,.01),P(-.452,1.605-u,-1.208),P(-.137,1.837-u,-1.456),P(.117,2.799-u,-.063)],[0,.063*s,0],c,patina);
      }
    }else{
      egg(0,3.057,.102,.235,.283,.255);
      facet(P(0,3.053,.326),.063*s,.098*s,.097*s,c);
      for(let k of sides)plane([k*.282,2.69,.043],[k*.326,2.205,.628],.162,.073);
    }
  }
  switch(id){
    case 'jacaranda-3273658965':{
      frame(0,0,PI+.245);
      // Fingers and thumb belong to a single cut profile so the valleys
      // between them stay open against the white exhibition hall.
      relief([[-.924,-.22],[-.962,1.384],[-1.217,1.941],[-1.757,2.766],[-2.617,3.844],[-2.7,4.07],[-2.614,4.237],[-2.331,4.247],[-2.092,4.116],[-1.47,3.587],[-1.288,3.636],[-1.346,4.217],[-1.941,6.063],[-1.912,6.276],[-1.747,6.41],[-1.497,6.352],[-1.354,6.149],[-.634,4.419],[-.52,4.343],[-.436,4.477],[-.515,6.639],[-.435,6.912],[-.267,7],[-.031,6.94],[.074,6.648],[.191,4.58],[.293,4.461],[.374,4.573],[.693,6.43],[.839,6.648],[1.049,6.673],[1.209,6.499],[1.181,6.174],[.978,4.313],[1.067,4.166],[1.179,4.224],[1.792,5.467],[1.977,5.582],[2.162,5.51],[2.244,5.249],[1.693,3.818],[1.417,2.65],[.992,1.451],[.998,-.22]],-.269,.538,'#b2aba0',.037);
      // The isthmus and the trail below Patagonia continue into the wrist.
      relief([[-1.29,4.035],[-.945,3.864],[-.678,3.852],[-.614,3.621],[-.427,3.503],[-.523,3.358],[-.317,3.087],[-.067,3.262],[.286,3.201],[.427,3.018],[.711,2.892],[.89,2.744],[.793,2.408],[.672,2.289],[.529,1.926],[.297,1.761],[.112,1.411],[.078,1.07],[-.037,1.13],[-.064,1.569],[-.171,1.925],[-.155,2.154],[-.419,2.379],[-.57,2.681],[-.41,2.973],[-.7,3.174],[-.84,3.347],[-1.071,3.429]],.301,.021,'#c22920');
      for(const [x,y,w,h] of [[.046,.71,.082,.88],[.23,1.067,.051,.91],[-.061,1.21,.044,.94],[.478,1.945,.045,.763]]){
        block(x,y,.312,w,h,.019,'#b42720');
        oval(x,y-h/2,.313,w*.56,w*.94,.016,red,0,0,8);
      }
      contact(0,0,1.987,.621,2.17);
      break;
    }
    case 'jacaranda-4041217309':{
      frame(0,0,2.531);
      for(let k of sides){
        const panel=(u,v,w)=>{
          let h=4.834-.967*u+.154*cos(u*PI),t=-.182+(h+.182)*v;
          return [k*(.121+3.49*u+.093*sin(v*PI)),t,k*(.093+1.027*sin(2.92*u)+.78*v)+w];
        };
        for(const s of sides)grid(24,12,(u,v)=>panel(u,v,s*.078),s===1?'#8b9da4':'#63747c');
        for(let i=0;i<2;i++){
          grid(1,12,(u,v)=>panel(i,v,.156*u-.078),steel);
          grid(24,1,(u,v)=>panel(u,i,.156*v-.078),shine);
        }
        for(let j=0;j<6;j++){
          const [x,,z]=panel((j+.5)/6,0,0);
          const f=panel((j+.1)/6,0,0),q=panel((j+.9)/6,0,0);
          contact(x,z,.727,.323,4,-Math.atan2(q[2]-f[2],q[0]-f[0]));
        }
        for(let j=1;j<8;j++)tube(path(9,u=>panel(j/8,u*9/8,.083)),.006,shine,false,4,9);
      }
      break;
    }
    case 'jacaranda-3019231196':{
      frame(0,0,3.06);
      slab(0,0,2,1.4,2.66,'#acaaa2');
      const coat='#425747',deep='#273c33';
      for(const k of sides){
        block(k*.356,2.789,0,.513,.273,.843,deep);
        beam([k*.348,2.822,0],[k*.299,5.16,0],.231,coat,.29,8);
      }
      profiles([[4.385,.834,.442],[4.981,.859,.411],[6.966,.696,.361],[8.412,.884,.415],[8.702,.809,.403],[8.978,.322,.27]],coat,15);
      for(let k of sides){
        plate([[k*.614,8.621,.239],[k*.233,8.947,.255],[k*.106,7.411,.393],[k*.5,8.216,.394]],[0,0,.089],verdigris,patina);
        bar([k*.743,8.52,0],[k*.819,6.695,.068],.309,.464,coat);
        bar([k*.814,6.734,.087],[k*.647,5.734,.312],.322,.359,coat);
        oval(k*.641,5.642,.311,.14,.277,.132,patina,0,.203,9);
      }
      bar([0,4.397,.433],[0,7.526,.401],.034,.039,deep);
      head(0,9.59,0,1.013,verdigris,patina,deep);
      oval(0,9.948,-.133,.432,.219,.423,patina,0,-.105,12);
      marks(0,1.441,.709,1.458,.472,3,slate);
      break;
    }
    case 'jacaranda-2355019428':{
      frame(0,0,2.922);
      const metal='#9b9986',truss='#636056';
      disk(0,0,-.175,.451,2.123,grey);
      for(let k of sides)for(let j of sides){
        const a=[k*.815,.263,j*.679-.67],b=[k*1.187,5.3,j*.917-.744];
        bar(a,b,.222,.225,grey);
        post(a[0],a[2],.176,5.26);
      }
      block(0,1.146,1.066,.94,1.863,.886,shade);
      oval(0,2.311,1.066,.463,.286,.22,bronze);
      head(0,2.746,1.116,.557,bronze);
      oval(0,2.969,1.066,.232,.147,.211,darkBronze);
      contact(0,1.066,1.012,.856,2.68);
      // Santos Dumont's canard biplane. Box cells rise in pronounced
      // dihedral, with the isolated control cell ahead of the pilot.
      const corner=(k,t,v,s)=>[k*(.376+5.624*t),4.357+1.393*t+1.486*v,-1.094+s*.948];
      for(let k of sides){
        for(let v=0;v<2;v++)plate([corner(k,0,v,-1),corner(k,1,v,-1),corner(k,1,v,1),corner(k,0,v,1)],[0,.043,0],silver,truss);
        for(let i=0;i<=3;i++){
          const t=i/3;
          plate([corner(k,t,0,-1),corner(k,t,1,-1),corner(k,t,1,1),corner(k,t,0,1)],[.024,0,0],metal,steel);
          if(i<3)for(let s of sides){
            beam(corner(k,t,0,s),corner(k,t+1/3,1,s),.021,truss);
            beam(corner(k,t,1,s),corner(k,t+1/3,0,s),.019,truss);
          }
        }
        for(let v=0;v<2;v++){
          const a=[k*.375,4.392+v*1.312,-2.015],b=[k*.207,5.433+v*.677,6.035];
          beam(a,b,.047,truss,.026);
          for(let j=0;j<7;j++){
            const p=mix(a,b,j/7),q=mix(a,b,(j+1)/7);
            const dy=(v?-1:1)*(1.22-.669*j/7);
            beam(p,addY(q,dy),.019,steel,.016,6);
          }
        }
        block(k*.746,5.838,6.962,.046,1.643,1.879,metal);
        block(0,5.838+k*.802,6.962,1.52,.043,1.879,silver);
        hoop(k*.541,3.949,-.401,.412,.047,iron,0,PI/2,21);
        beam([k*.541,3.949,-.401],[k*.234,4.875,-.941],.046,steel);
      }
      block(0,4.757,-1.691,.53,.661,.712,iron);
      beam([0,4.754,-1.727],[0,4.754,-2.602],.134,steel);
      bar([-.541,3.96,-2.596],[.541,5.54,-2.596],.136,.048,edge);
      break;
    }
    case 'jacaranda-13093132331':{
      frame(0,0,.614);
      for(let i=0;i<24;i++){
        const x=(i-11.5)*.5;
        block(x,2.879,-.116,.481,6.23,.102,alabaster);
        for(let j=0;j<19;j++){
          const h=1.05+j*.183,w=.268+.127*random();
          face([[x-.177,h,-.062],[x-.177+w,h,-.062],[x-.177+w,h+.037,-.062],[x-.177,h+.037,-.062]],slate);
        }
      }
      contact(0,-.116,11.991,.139,6);
      for(const [a,b,h,w,t] of [[-5.54,-4.98,3.26,.49,.24],[-4.36,-3.97,4.58,.62,.37],[-3.394,-4.012,2.65,.57,.49],[-2.53,-1.93,4.41,.521,.326],[-1.74,-1.17,5.61,.574,.098],[-.516,-.817,2.927,.382,.172],[.607,1.32,4.42,.58,.215],[1.391,1.205,5.03,.463,.434],[2.365,3.297,3.882,.618,.315],[3.72,3.017,2.712,.656,.495],[4.452,4.928,5.404,.602,.247],[5.563,5.17,3.715,.571,.483]]){
        plate([[a-w,-.16,t],[a+w*.41,-.16,t],[b+w*.36,h-.356,t+.084],[b-w*.49,h,t]],[0,0,.061],corten,lightRust);
        contact(a,t,w,.119,1.51);
      }
      break;
    }
    case 'jacaranda-125450967':{
      frame(0,0,-2.72);
      const g='#c0b6a6';
      slab(0,0,3.862,3.351,.235,grey);
      pedestal([[.235,2.573,2.36,.412,shade],[.647,2.365,2.126,1.211,g],[1.858,2.523,2.258,.142,cream]]);
      relief([[-.294,1.696],[.294,1.696],[.259,1.271],[0,1.039],[-.259,1.271]],1.07,.046,bronze);
      around(5,a=>facet([.141*sin(a),1.424+.156*cos(a),1.119],.036,.063,.018,gold));
      for(const s of sides){
        const knee=[s*.343,3.194,.221+s*.154];
        beam([s*.377,4.026,.051],knee,.295,patina,.233);
        beam(knee,[s*.441,2.159,s*.379],.209,bronze,.136);
        oval(s*.441,2.122,s*.379+.127,.169,.131,.41,bronze,0,0,10);
        limb([s*.532,5.649,.061],[s*1.218,5.762,.343],[s*1.921,6.343,.592],.267,patina);
        for(let j=0;j<4;j++)beam([s*1.922,6.328,.49+j*.064],[s*(2.046+.012*j),6.53-j*.013,.5+j*.073],.035,verdigris,.028,6);
      }
      profiles([[3.138,.843,.678,0,-.099],[4.486,.556,.463],[4.735,.492,.386],[5.572,.715,.392],[5.904,.412,.305],[6.186,.253,.242]],patina,38,.052);
      disk(0,0,4.472,.168,.577,bronze);
      head(0,6.481,.143,.821,verdigris,patina,iron,-.128);
      oval(0,6.818,.055,.489,.184,.473,patina,.092,0,13);
      oval(0,6.157,.414,.246,.326,.187,patina,.053,0,10);
      beam([-.619,4.754,.16],[-1.324,2.237,.093],.045,bronze,.037);
      beam([-1.04,4.53,.119],[-.297,4.405,.138],.044,amber);
      for(let k of sides)grid(18,1,(u,v)=>[k*(1.14+3.623*u),.31+5.117*sin(PI*u)+.436*v,-1.963+.344*v],shade);
      contact(0,0,2.37,2.233,2.018);
      break;
    }
    case 'jacaranda-11010811427':{
      frame(0,0,-2.372);
      const alloy='#60503b',shawl='#475141';
      slab(0,0,1.18,1.02,.781,slate);
      block(0,.442,.524,.884,.346,.027,bronze);
      marks(0,.434,.542,.611,.244,5,gold);
      for(let s of sides){
        const p=[.097*s,.851,.19*s],q=[s*.111,1.334,.047*s];
        beam(p,q,.041,alloy,.069,9);
        oval(p[0],.83,p[2]+.084,.076,.046,.147,alloy,0,0,9);
      }
      profiles([[1.227,.22,.184],[1.681,.168,.131],[1.961,.136,.124,0,.038],[2.239,.192,.166,0,.107],[2.341,.074,.061,0,.127]],shawl,30,.062);
      for(let j=0;j<8;j++){
        const y=1.731+.078*j;
        tube([[-.135,y,.07],[-.059,y-.115,.162],[.097,y-.14,.179],[.181,y-.081,.061]],.016,alloy,false,6,8);
      }
      limb([-.149,2.214,.136],[-.227,1.948,.186],[-.276,2.082,.414],.061,alloy);
      limb([.162,2.211,.11],[.229,1.91,-.012],[.156,1.735,.108],.074,shawl);
      beam([-.281,.785,.434],[-.28,2.351,.406],.019,bronze,.015);
      head(0,2.434,.205,.27,alloy,bronze,iron,.206);
      for(let s of sides)hoop(.052*s,2.414,.331,.039,.004,amber,0,0,12);
      beam([-.022,2.419,.331],[.022,2.419,.331],.004,amber);
      post(0,0,.214,2.577);
      break;
    }
    case 'jacaranda-14277418188':{
      frame(0,0,-1.157);
      const c='#d3cfc3',shade2='#a5a396';
      slab(0,0,1.116,2.42,.52,grey);
      block(0,.571,0,1.149,.112,2.527,shade);
      oval(0,1.231,-.135,.325,.368,.774,c,0,.067,15);
      oval(0,1.315,.414,.389,.412,.373,c);
      for(const k of sides){
        limb([k*.191,1.245,.398],[k*.192,.969,.341],[k*.271,.704,.641],.122,c,.538);
        limb([k*.241,1.273,-.571],[k*.264,.944,-.407],[k*.242,.723,-.723],.159,c,.446);
        for(const z of [.652,-.634])for(let j=-1;j<=1;j++)oval(k*.248+j*.058,.697,z,.054,.065,.093,c,0,0,7);
      }
      tube([[.103,1.338,-.827],[.239,1.035,-.987],[.37,.739,-.877],[.41,.751,-.273]],.028,shade2,false,6,11);
      oval(.408,.746,-.232,.047,.055,.133,shade);
      oval(0,1.583,.499,.418,.407,.367,shade);
      around(16,(a,i)=>oval(.324*sin(a),1.571+.306*cos(a),.592,.108,.172,.158,i%3?c:shade,-.42*sin(a),.21,8));
      oval(0,1.681,.767,.27,.242,.243,c);
      for(let k of sides){
        oval(k*.112,1.702,.973,.049,.027,.021,slate,0,0,8);
        oval(k*.102,1.582,.981,.116,.077,.127,c,0,0,8);
        beam([k*.115,1.564,1.046],[k*.094,1.493,1.067],.025,white,.006,7);
      }
      oval(0,1.473,.974,.139,.065,.128,slate,0,0,10);
      oval(0,1.399,.962,.164,.086,.135,c,0,0,11);
      post(0,0,.462,1.52);
      break;
    }
    case 'jacaranda-6579410093':{
      frame(0,0,-.278);
      const sheets=[[-2.575,4.43,-.228],[-2.575,1.14,-.228],[-.106,.017,.032],[-.106,3.107,.032]];
      for(const k of sides){
        const ps=sheets.map(([x,y,z])=>[x*k,y,k*(z+.061)]);
        for(let i=0;i<3;i++){
          const a=ps[i],b=ps[i+1],u=[0,0,k*.799],v=[0,0,-k*.215];
          const n=vec(b).sub(vec(a)).cross(new T.Vector3(0,0,1)).normalize().multiplyScalar(.063);
          plate([add(a,v),add(a,u),add(b,u),add(b,v)],n.toArray(),i===1?warm:'#c1342e','#711f1a',red);
        }
        block(k*.142,.017,k*.37,.194,.081,1.017,iron);
        contact(k*.554,k*.311,1.021,1.017,1.391);
        contact(2.521*k,.136*k,.114,1.015,4.43,1.079);
      }
      break;
    }
    case 'jacaranda-6579434757':{
      frame(0,0,-1.727);
      const c='#88776a';
      slab(0,0,1.1,1.05,.4,shade);
      profiles([[.395,.46,.442],[.904,.617,.474],[1.321,.721,.654],[1.968,.652,.781],[2.695,.807,.821],[3.023,.671,.652],[3.342,.994,.845],[3.69,.946,.887],[4.028,.675,.793],[4.286,.805,.618]],c,22);
      oval(0,4.759,-.317,1.077,.844,.638,c,0,0,20);
      // Recess under an overhanging cap.
      grid(32,9,(u,v)=>{
        const a=tau*u,t=.903*v+.126;
        return [t*sin(a),4.743+.666*t*cos(a),-.083+.541*t*t];
      },'#625448');
      for(let k of sides){
        relief([[k*.548,4.218],[k*.671,4.982],[k*.402,5.42],[k*.966,5.293],[k*1.057,4.791],[k*.916,4.26]],-.227,.961,c,.046);
        beam([k*.128,1.424,.625],[k*.36,2.984,.593],.094,slate,.044);
      }
      oval(0,5.327,.175,.83,.277,.728,c);
      post(0,0,.681,5.6);
      break;
    }
    case 'jacaranda-6579435978':{
      frame(0,0,-2.658);
      const g='#c3b8a0';
      slab(0,0,.821,.61,.394,grey);
      block(0,4.259,0,.399,7.892,.583,g);
      for(let k of sides){
        const fin=points=>relief(points.map(([x,y])=>[x*k,y]),-.28,.56,g,.013);
        fin([[.14,.172],[.394,.172],[.394,1.265],[.999,1.903],[.994,2.79],[.179,2.14]]);
        fin([[.169,2.634],[1.089,3.198],[1.089,3.441],[.168,3.441]]);
        fin([[.171,3.863],[.89,3.863],[.89,4.339],[.429,4.339],[.429,4.692],[.176,4.692]]);
        fin([[.145,5.438],[.842,5.871],[1.289,6.61],[1.289,5.038],[.934,4.961],[.931,5.541],[.138,5.114]]);
        fin([[.166,6.274],[.878,6.913],[.878,7.417],[.166,6.998]]);
      }
      hoop(0,7.527,0,.481,.148,g,0,0,32);
      contact(0,0,.812,.614,2.343);
      break;
    }
    case 'jacaranda-6579436729':{
      frame(0,0,.486);
      slab(0,0,1,.99,1.2,grey);
      for(let k of sides){
        const wing=(u,v,r)=>{
          const a=PI*(v-.5),q=.212+.832*Math.sqrt(u);
          return [k*(1.3*u+r*q*.281*cos(a)),1.639+1.429*u+k*(.547*u*u+r*q*.525*cos(a)),k*(1.327*u+r*q*.711*sin(a))];
        };
        for(const t of [1,.93])grid(21,19,(u,v)=>wing(u,v,t),t===1?shine:steel);
        for(let j=0;j<2;j++){
          grid(19,1,(u,v)=>wing(u,j,1-.07*v),silver);
          grid(19,1,(u,v)=>wing(j,u,1-.07*v),steel);
        }
        for(let j=1;j<4;j++)tube(path(15,u=>wing(j*.25,15*u/14,1.004)),.008,steel,false,4,15);
      }
      profiles([[1.158,.289,.279],[1.479,.385,.316],[1.87,.237,.286]],silver,12);
      post(0,0,.507,2.219);
      break;
    }
    case 'jacaranda-6579476726':{
      frame(0,0,-.267);
      slab(0,0,1.30,.9,.1,grey);
      for(let k of sides){
        const xs=Array.from({length:19},()=>.57+random()*.087);
        const point=(j,a)=>[k*a,.077+j*.1845,0];
        for(let j=0;j<18;j++){
          const a=point(j,.071),b=point(j+1,.071),c=point(j+1,xs[j+1]),d=point(j,xs[j]);
          const mid=mix(c,d,.564);mid[0]+=k*.071*random();
          const coords=[a,d,mid,c,b].map(p=>add(p,[0,0,-.435]));
          plate(coords,[0,0,.87],slate,'#5a5e60');
          for(let e of sides){
            const q=(p,f)=>add(p,[0,0,e*f]);
            const p=q(mid,.484);
            for(const [x,y] of [[a,b],[b,c],[c,d],[d,a]])face([q(x,.439),q(y,.439),p],['#575853','#656462','#767573','#595d5a'][Math.floor(random()*4)]);
          }
        }
        block(k*.069,1.749,0,.018,3.293,.854,'#333c3b');
        contact(k*.341,0,.571,.875,3.393);
      }
      break;
    }
    case 'jacaranda-6579491944':{
      frame(0,0,1.108);
      disk(0,0,-.124,.462,.671,grey,.657);
      disk(0,0,.339,.108,.389,graphite);
      const p=[0,.364,0],q=[1.556,1.986,.008],r=[-.198,3.457,-.081],t=[-1.549,1.916,-.036];
      const a=[-.739,2.214,.615],b=[.64,1.259,-.671],c=[.147,2.043,.248];
      for(const [x,y,z,h] of [[p,q,c,shine],[q,r,c,silver],[r,a,c,steel],[r,t,a,shine],[t,p,a,sky],[p,c,a,graphite],[r,q,b,sky],[q,p,b,silver],[p,t,b,shine],[t,r,b,steel]])face([x,y,z],h);
      for(const [x,y] of [[p,q],[q,r],[r,t],[t,p],[a,c]])beam(x,y,.015,shine,.015,5);
      post(0,0,.681,.468);
      contact(0,0,2.128,.965,3.061,1.198);
      break;
    }
    case 'jacaranda-6579501095':{
      frame(0,0,1.015);
      // A pair of cut-and-fold planes open along a diagonal.
      for(let k of sides){
        const flap=(u,v,d=0)=>{
          const y=3.48*u;
          const lean=.214+.51*u;
          const w=k*(1.67-.25*u);
          return [v*w+(1-v)*k*lean,y,k*(.19+1.032*v+.136*u)+d];
        };
        for(const side of [0,-.062])grid(7,3,(u,v)=>flap(u,v,side),side?corten:rust);
        for(let j=0;j<2;j++){
          grid(7,1,(u,v)=>flap(j,u,-v*.062),lightRust);
          grid(7,1,(u,v)=>flap(u,j,-v*.062),corten);
        }
        plate([flap(0,0),flap(1,0),[k*.041,2.531,.004],[k*.029,-.157,.041]],[0,0,.074],k===1?lightRust:corten,rust);
        contact(k*.979,k*.706-.031,1.87,.41,3.48,-.62);
        contact(k*.165,.049+k*.098,.37,.24,2.531,-.5);
      }
      break;
    }
    case 'jacaranda-3375718988':{
      frame(0,0,-2.527);
      profiles([[-.19,.392,.372],[.257,.587,.416],[.772,.408,.487], [1.094,.759,.422],[1.269,.532,.336],[1.371,.29,.227]],patina,23);
      // Open ellipse beneath the lifted wings.
      tube(path(36,u=>[.697*sin(u*tau),1.728-.617*cos(u*tau),.164*sin(2*u*tau)]),.231,patina,true,10,38);
      for(const k of sides){
        const line=new T.CatmullRomCurve3([[.538,1.508,.067],[.853,2.068,.015],[1.069,2.744,-.32],[1.262,3.215,-.547]].map(([x,y,z])=>vec([k*x,y,z])));
        grid(21,22,(u,v)=>{
          const q=line.getPoint(u),r=Math.pow(1-u,.636)*(.393+.213*sin(PI*u));
          return [q.x+r*.815*cos(v*tau),q.y,q.z+r*1.369*sin(tau*v)];
        },patina);
      }
      oval(0,2.29,.345,.245,.217,.539,patina,0,-.219);
      post(0,0,.627,2.5);
      break;
    }
    case 'jacaranda-6585818830':{
      frame(0,0,.12);
      slab(0,0,1.96,2.05,4.5,grey);
      block(0,2.36,1.037,1.336,.79,.04,edge);
      marks(0,2.392,1.069,.966,.365,3,amber);
      for(const k of sides)oval(k*.332,4.614,.146,.212,.162,.355,patina);
      profiles([[4.637,.835,.499],[5.033,.847,.498],[6.591,.533,.336],[6.733,.531,.352],[7.513,.617,.312],[7.68,.305,.211]],patina,42,.098);
      disk(0,0,6.524,.089,.513,iron);
      limb([-.486,7.473,.061],[-.977,7.833,.202],[-1.006,8.426,.37],.243,patina);
      limb([.495,7.466,0],[.79,6.937,.076],[.447,6.733,.487],.243,patina);
      block(.481,6.916,.539,.389,.499,.122,bronze,-.121,-.176);
      block(-1.011,8.781,.354,.094,1.177,.092,bronze);
      block(-1.011,9.053,.356,.636,.091,.098,bronze);
      head(0,8.028,.046,.601,verdigris,patina,iron,-.231);
      oval(0,8.204,-.021,.257,.131,.274,patina);
      break;
    }
    case 'jacaranda-4897257221':{
      frame(0,0,3.191);
      slab(0,0,1.424,1.36,1.154,slate);
      marks(0,.616,.691,1.001,.424,5,cream);
      profiles([[1.153,.603,.452],[1.957,.523,.429],[2.794,.406,.319],[3.561,.472,.349],[3.861,.543,.353],[4.042,.239,.216]],bronze,36,.091);
      for(let j=0;j<7;j++){
        const y=3.972-.125*j;
        tube([[-.371,y,-.075],[-.397,y-.13,.248],[-.159,y-.276,.404],[.305,y-.661,.308],[.544,y-.942,.006]],.064,patina);
      }
      limb([-.42,3.836,.046],[-.644,3.391,.277],[-.399,3.212,.524],.181,bronze);
      limb([.445,3.809,.034],[.643,3.372,.218],[.47,3.475,.516],.159,bronze);
      block(.051,3.443,.54,.776,.452,.044,verdigris,0,.132);
      for(let k of sides)beam([k*.342,3.171,.571],[k*.421,3.719,.566],.047,bronze);
      head(0,4.344,.049,.551,bronze,darkBronze,iron,-.34);
      oval(0,4.122,.236,.18,.296,.181,darkBronze,0,-.271);
      for(let j=-3;j<=3;j++)beam([j*.05,4.212,.359],[j*.039,3.92+.026*Math.abs(j),.394],.027,bronze,.014,6);
      post(0,0,.428,4.639);
      break;
    }
    case 'jacaranda-2135983920':{
      disk(0,0,-.12,.241,1.242,grey,1.242,6);
      disk(0,0,.121,.127,.876,slate,.876,6);
      disk(0,0,.248,1.089,.539,alabaster,.539,6);
      disk(0,0,1.337,.083,.589,bronze,.589,6);
      around(6,(a,j)=>{
        frame(0,0,a+PI/6);
        marks(0,.504,.472,.332,.093,2,slate);
        block(0,1.425,.282,.012,.014,.361,amber);
        block(0,1.162,.475,.301,.038,.019,bronze);
        if(j===0){
          relief([[-.193,.784],[-.106,.701],[.122,.706],[.196,.784]],.469,.024,bronze);
          block(0,.874,.489,.022,.24,.02,bronze);
          face([[.018,.976,.485],[.034,.824,.488],[.153,.843,.49]],patina);
        }else if(j===1){
          block(0,.836,.482,.025,.342,.02,bronze);
          for(let i=0;i<4;i++)beam([0,.781+i*.044,.487],[.153-.017*i,.855+i*.05,.487],.017,patina,.027,6);
        }else if(j===2){
          block(0,.837,.486,.174,.226,.027,patina);
          block(0,.984,.489,.306,.052,.03,bronze);
          beam([-.1,.973,.489],[.126,.672,.489],.017,amber);
        }else if(j===3){
          relief([[-.186,.919],[-.09,.756],[.089,.756],[.18,.919]],.469,.027,patina);
        }else if(j===4){
          for(let k of sides)beam([k*.142,.734,.49],[-k*.126,.973,.49],.02,bronze);
          block(.111,.96,.49,.159,.039,.052,patina,0,.531);
        }else{
          oval(.091,.799,.485,.083,.158,.022,patina,0,0,8);
          for(let i=-1;i<2;i++)beam([-.101,.955,.49],[-.101+.08*i,.861,.49],.014,bronze,.029,6);
        }
      });
      post(0,0,.553,1.428);
      break;
    }
    case 'jacaranda-5034585047':{
      slab(0,0,3.027,1.269,.133,graphite);
      block(0,.19,0,2.796,.164,.944,slate);
      for(let k of sides){
        block(k*.974,1.035,0,.462,1.533,.521,cream);
        for(let i=0;i<6;i++)block(k*.971,.291+.251*i,0,.479,.017,.538,shade);
      }
      for(let i=0;i<15;i++){
        const a=i*PI/15,b=(i+1)*PI/15-.006;
        const p=(t,r)=>[r*cos(t),1.781+r*sin(t),-.254];
        plate([p(a,.738),p(b,.738),p(b,1.222),p(a,1.222)],[0,0,.507],i%3?cream:alabaster,shade);
      }
      lathe([[1.085,.504],[1.163,.489],[1.268,.39],[1.758,.27],[1.898,.219],[1.966,.048],[1.966,0]],bronze,34);
      for(let [y,r] of [[1.112,.499],[1.204,.45],[1.733,.292]])hoop(0,y,0,r,.02,amber,PI/2);
      disk(0,0,1.946,.676,.047,iron);
      oval(0,1.087,0,.086,.158,.089,darkBronze);
      contact(0,0,2.372,.563,2.987);
      break;
    }
    case 'jacaranda-1068372310':{
      // Measured OSM outline ~54 by 15.5 m along the NW–SE axis. The
      // Brecheret archive gives 50 by 16 m and 37 participants. Strip
      // joints cross the procession where the granite blocks abut.
      frame(0,0,-3*PI/4);
      const stone=['#a99e91','#b5a796','#b0a599','#a2998f'];
      slab(0,0,14.82,50.52,.811,shade);
      for(let i=0;i<20;i++){
        const z=-23.79+i*2.5,h=1.416+i*.061;
        block(0,.788+h*.5,z,13.31,h,2.476,stone[i%4]);
      }
      for(let k of sides)mount(2.214*k,3.313,19.492,2.247,stone[k+1],false);
      // Two files with a smaller rank behind. Every shoulder and head
      // advances before the feet, most strongly where the tow is taut.
      const person=(x,z,i,scale)=>{
        const w=scale,ground=2.128+(z+24)*.024,c=stone[i%4],t=.319+.174*sin(i);
        const p=(u,h,v)=>[x+u*w,ground+h*w,z+v*w+t*w*h];
        const link=(a,b,r,e)=>chip(p(...a),p(...b),r*w,c,e*w);
        for(let k of sides){
          const knee=[.147*k,.467,.197*k+.083],foot=[k*.158,.025,.426*k-.188];
          link([k*.102,.936,0],knee,.179,.109);
          link(knee,foot,.122,.083);
          link([.22*k,1.399,.019],[k*.301,1.187,.271],.103,.077);
          link([k*.301,1.187,.271],[k*.139,1.231,.531],.083,.068);
        }
        link([0,.752,0],[0,1.411,.01],.239,.359);
        link([0,1.416,.018],[0,1.749,.113],.112,.163);
        facet(p(0,1.773,.11),w*.191,w*.224,w*.213,c);
        facet(p(0,1.724,.281),.103*w,.143*w,.14*w,c);
      };
      for(let k of sides){
        for(let i=0;i<13;i++)person(k*(3.766+.321*sin(i*.648)),12.883-i*2.562,i+(k+1),2.924+.49*cos(.38*i));
        beam([k*3.971,6.947,15],[k*4.013,5.382,-20],.146,stone[1],.141,7);
      }
      for(let i=0;i<9;i++)person((i%2?1:-1)*1.365,-1.234+i*1.897,i,3.578);
      for(let k of sides)grid(14,3,(u,v)=>[k*(.312+2.411*sin(PI*u))*(.263+.738*v),2.348+v*2.256+1.735*(1-u)**6,-24.548+20.145*u],stone[3]);
      contact(0,0,11.45,48.15,6.31);
      break;
    }
    case 'jacaranda-125450979':{
      const c='#e0d8c3';
      // Four cardinal faces. The crypt is below the published 72 m.
      frame(0,0,.858);
      for(let i=0;i<9;i++){
        const h=.186*(9-i);
        block(0,h/2,7.19+.374*i,8.182,h,.391,shade);
        contact(0,7.189+.374*i,8.182,.391,h);
      }
      frame();
      slab(0,0,14.536,14.536,1.762,shade);
      for(let i=0;i<41;i++){
        const y=1.72+i*1.593,w=4.339-i*.0541,h=w-.0541;
        for(let k=0;k<4;k++){
          frame(0,0,k*PI/2);
          face([[-w,y,w],[w,y,w],[h,y+1.591,h],[-h,y+1.591,h]],i%4?c:cream);
          for(let n=-1;n<=1;n++){
            const x=(n+(i%2?.24:0))*.54;
            face([[x*w,y,w+.004],[x*w+.021,y,w+.004],[x*h+.021,y+1.592,h+.004],[x*h,y+1.592,h+.004]],shade);
          }
          block(0,y,w,w*2,.021,.021,shade);
        }
      }
      around(4,a=>{
        frame(0,0,a);
        face([[-2.128,67.013,2.128],[2.128,67.013,2.128],[0,72,0]],c);
        for(let j=0;j<4;j++){
          const y=6.471+j*5.776,z=4.34-.034*(y-1.72);
          for(let n=-2;n<=2;n++){
            const x=n*.73,t=y+.294*cos(n*1.821+j);
            chip([x,y-1.277,z+.121],[x,t+.346,z+.19],.336,shade,.444);
            oval(x,t+.681,z+.219,.232,.309,.177,alabaster,0,.114,8);
            chip([x-.29,t-.119,z+.416],[x+.23,t+.417,z+.39],.109,c,.129);
          }
          marks(0,y-1.833,z+.09,3.121,.307,2,slate);
        }
      });
      contact(0,0,8.473,8.473,67.82);
      break;
    }
    case 'jacaranda-2157624155':{
      const rock='#aa8c82';
      slab(0,0,12.05,12.05,.435,grey);
      pedestal([[.435,11.04,11.04,.361,shade],[.796,9.442,9.442,.48,rock],[1.276,8.524,8.524,.289,grey],[1.565,7.47,7.47,3.222,rock],[4.787,7.899,7.899,.42,shade],[5.207,6.661,6.661,.719,grey]]);
      for(let i=0;i<17;i++){
        const w=3.94-i*.091;
        block(0,8.347+i*.811,0,w,.807,w,i%2?grey:shade);
      }
      around(4,a=>{
        frame(0,0,a);
        block(0,3.151,3.751,6.438,2.483,.12,patina);
        for(let j=-5;j<=5;j++){
          const x=j*.545,y=3.44+sin(j*1.278+a)*.287;
          chip([x+.087,2.128,3.912],[x,y,3.991],.29,verdigris,.263);
          facet([x,y+.198,4.011],.167,.242,.229,verdigris);
          beam([x-.162,y-.097,4.116],[x+.142,y+.081,4.109],.084,bronze,.069,6);
        }
        beam([0,5.787,3.11],[0,5.787,3.491],.642,bronze,.655,24);
        oval(0,5.86,3.548,.281,.415,.123,patina,0,0,10);
        block(0,6.928,2.765,4.313,1.957,1.546,grey);
        for(let i=-2;i<=2;i++){
          const x=i*.742;
          chip([x,5.969,3.478],[x-.045,7.363,3.601],.311,patina,.35);
          oval(x-.035,7.559,3.653,.201,.249,.206,verdigris,0,0,8);
          beam([x-.217,7.311,3.567],[x+.27,6.793,3.891],.109,verdigris,.076,6);
        }
      });
      frame(0,0,-2.931);
      pedestal([[21.724,2.93,2.93,.346,shade],[22.07,2.59,2.59,.101,patina]]);
      profiles([[22.126,.711,.612],[22.995,.548,.394],[23.559,.301,.216],[24.177,.399,.312],[24.36,.212,.203]],patina,30,.069);
      head(0,24.587,.029,.426,patina,iron);
      for(let k of sides)limb([k*.317,24.211,0],[k*.633,24.584,.025],[k*.884,25.056,.047],.126,patina);
      beam([-.886,24.789,0],[-.889,25.473,.012],.067,bronze,.141);
      facet([-.883,25.502,0],.137,.253,.152,amber);
      for(let i=0;i<8;i++)facet([.886+.093*sin(i),24.956+i*.077,.012],.099,.119,.069,verdigris);
      contact(0,0,8.253,8.253,6.133);
      break;
    }
    case 'jacaranda-12516719210':{
      // Staggering each section gives the glass and aluminium skin
      // independent triangle normals. The throat runs up from the plaza.
      frame(0,0,2.873);
      const shades=['#b8c9d2','#9ab0c1','#cedfe5','#728f9f','#9bb9c8','#dae3e7'];
      const sections=[[-9.91,.01,.09,.09],[-8,1.348,1.6,1.21],[-5.97,2.74,2.33,2.283],[-3.399,4.173,3.186,2.861],[-.346,6.392,4.638,3.272],[2.564,8.343,4.973,3.623],[5.413,10.604,4.273,3.597],[7.229,12.148,3.782,2.715],[8.264,13.257,2.614,1.591],[9.677,14.469,.334,.331],[9.874,14.615,.02,.01]];
      const hull=(i,j)=>{
        const u=i/22,t=u*10,q=Math.min(9,Math.floor(t)),[x,y,w,d]=mix(sections[q],sections[q+1],t-q);
        const a=tau*(j+(i%2)*.5)/20;
        return [x-d*.586*cos(a),y+d*.818*cos(a),w*sin(a)];
      };
      for(let i=0;i<22;i++)for(let j=0;j<20;j++){
        const a=hull(i,j),b=hull(i,j+1),c=hull(i+1,j+1),d=hull(i+1,j);
        face([a,b,d],shades[Math.floor(random()*6)]);face([d,b,c],shades[Math.floor(random()*6)]);
      }
      for(let k of sides){
        const p=[.531,6.96,4.35*k],q=[-2.467,4.641,7.261*k],t=[-6.16,3.349,8.46*k];
        chip(p,q,1.615,silver,.827);chip(q,t,.827,steel,.044);
        oval(4.017,9.752,k*4.503,.184,.165,.122,iron,0,0,9);
        plate([[-9.872,-.084,0],[-9.651,.464,k*4.24],[-7.55,1.43,k*2.66],[-6.16,2.281,0]],[0,-.354,0],silver,steel);
      }
      for(let j=0;j<7;j++)tube(path(9,u=>hull(6+u*10,7+j)),.042,steel,false,4,9);
      contact(-6.411,0,7.015,4.163,4.302);
      break;
    }
    case 'jacaranda-203621976':{
      frame(0,0,-1.017);
      slab(0,0,6.7,11.51,1.942,grey);
      pedestal([[1.942,6.479,11.118,.713,slate],[2.655,5.733,10.412,21.399,grey],[24.054,6.469,11.221,.593,shade],[24.647,5.851,10.798,.633,slate]]);
      around(4,(a,i)=>{
        frame(0,0,-1.017+a);
        const w=i%2?9.401:5.114,z=i%2?2.87:5.21,n=i%2?14:8;
        block(0,6.349,z,w,5.126,.122,patina);
        for(let j=0;j<n;j++){
          const x=((j+.5)/n-.5)*w,y=6.123+.613*sin(j*17.41+i);
          chip([x-.331,4.348,z+.185],[x,y+.274,z+.24],.329,patina,.434);
          oval(x,y+.552,z+.297,.231,.299,.199,verdigris,0,0,8);
          beam([x+.433,y-.766,z+.41],[x-.353,y+1.37,z+.44],.036,verdigris,.026,6);
          chip([x-.283,y+.17,z+.404],[x+.273,y-.36,z+.566],.171,bronze,.151);
        }
        for(let j=0;j<17;j++)block(0,9.426+j*.839,z,w+.548,.021,.02,slate);
        marks(0,12.043,z+.033,w*.819,1.16,3,iron);
      });
      frame(0,0,-1.017);
      mount(0,25.28,-.675,3.835,'#394942',true);
      contact(0,0,5.829,10.589,25.28);
      break;
    }
    // The composer at the head of the monumental stair. The other
    // memorial figures along the square are not separate collectibles.
    case 'jacaranda-512188051':{
      frame(0,0,.747);
      const pink='#ad897c',frock='#3e5049';
      const foot=Math.min(0,grade(-4.4,-2.075),grade(-4.4,2.075),grade(4.4,-2.075),grade(4.4,2.075))-.12;
      block(0,(.437+foot)/2,0,8.8,.437-foot,4.15,pink);
      contact(0,0,8.8,4.15,.437);
      pedestal([[.437,8.142,3.994,.474,shade],[.911,7.983,3.867,.387,pink],[1.298,6.987,3.418,2.951,pink],[4.249,7.361,3.671,.217,shade],[4.466,6.96,3.42,.534,pink]]);
      for(let k of sides){
        block(k*3.617,2.231,0,.769,2.371,3.494,pink);
        block(k*3.522,3.513,0,1.286,.233,3.615,shade);
        for(let j=0;j<5;j++)bar([k*(2.85+j*.086),1.549,1.773],[k*(2.575+j*.133),3.502,1.789],.052,.094,bronze);
      }
      marks(0,2.774,1.726,3.212,.553,2,bronze);
      block(0,5.712,-.215,2.43,1.428,1.479,frock);
      block(0,6.669,-.681,2.19,2.251,.42,frock);
      for(const k of sides){
        const p=[k*.35,6.404,-.241],q=[k*.529,6.331,.829],r=[k*.611,5.231,.591];
        beam(p,q,.422,frock,.32,11);beam(q,r,.319,frock,.18);
        oval(...r,.23,.192,.444,patina);
        block(k*1.04,6.572,0,.269,.436,1.631,bronze);
      }
      profiles([[6.317,.682,.544,0,-.106],[6.945,.544,.411,0,-.071],[7.639,.744,.401,0,.14],[7.88,.265,.234,0,.178]],frock,20);
      limb([-.577,7.522,.118],[-.904,6.782,.546],[-.222,7.957,.656],.218,patina);
      limb([.571,7.55,.081],[.965,6.874,.296],[.87,6.614,.854],.225,patina);
      head(0,8.195,.386,.662,verdigris,patina,iron,.171);
      for(let j=0;j<7;j++)oval(.293*sin(j*.71-.6),8.388+.068*sin(j*.66),.361-.219*cos(j*.63-.442),.138,.177,.131,patina,0,0,8);
      oval(0,8.068,.66,.162,.059,.052,patina,0,0,10);
      contact(0,0,7.182,3.412,5.016);
      contact(0,-.215,2.43,1.479,6.426,0,5);
      contact(0,-.681,2.19,.42,7.794,0,6.426);
      for(const k of sides)contact(k*.57,.7,.49,.56,6.62,0,5.04);
      contact(0,.04,1.33,.91,7.81,0,6.4);
      post(0,.386,.327,8.6,7.81);
      break;
    }
    case 'jacaranda-555852184':{
      frame(0,0,2.871);
      const g='#987f73';
      slab(0,0,4.503,4.461,.242,grey);
      for(let j=0;j<3;j++)block(0,.372+.265*j,0,3.711-j*.539,.268,3.711-j*.539,g);
      pedestal([[1.036,2.157,2.157,.316,shade],[1.352,1.717,1.717,.246,g],[1.598,1.42,1.446,2.409,g],[4.007,1.707,1.718,.151,shade],[4.158,1.481,1.485,.212,g]]);
      marks(0,2.578,.732,1.06,.923,9,iron);
      for(const k of sides){
        for(let j=0;j<9;j++){
          const a=j*PI/13;
          oval(k*.351*sin(a),3.162+.331*(1-cos(a)),.754,.059,.096,.031,patina,-k*a,0,8);
        }
      }
      profiles([[4.368,.41,.292],[4.512,.665,.31],[4.853,.544,.243],[4.966,.245,.185]],patina,21);
      head(0,5.286,.062,.556,verdigris,patina,iron);
      oval(0,5.104,.178,.196,.256,.143,patina,0,.062,10);
      for(const k of sides){
        oval(k*.208,5.241,-.067,.103,.214,.19,patina,0,-.203,9);
        plate([[k*.486,4.851,.168],[k*.172,5.033,.145],[0,4.553,.334]],[0,0,.04],verdigris,patina);
      }
      oval(0,5.493,.027,.257,.112,.241,patina,.094,0,11);
      contact(0,0,2.758,2.756,1.396);
      contact(0,0,1.428,1.465,4.361);
      break;
    }
    case 'jacaranda-751061171':{
      // Keep both bowls level on the sloping plaza. Sample the approach
      // at walking radius and extend the footing below the downhill edge.
      let lift=0,foot=-.334;
      around(32,a=>{
        lift=Math.max(lift,grade(4.75*sin(a),4.75*cos(a))-.1);
        foot=Math.min(foot,grade(4.3*sin(a),4.3*cos(a))-.12);
      });
      disk(0,0,foot-lift,.269+lift-foot,4.291,shade);
      lathe([[.267,4.251],[.521,4.28],[.601,4.333],[.648,4.317],[.663,4.126],[.507,4.062],[.261,4.021]],cream);
      disk(0,0,.263,.144,4.148,water);
      lathe([[.343,1.324],[.631,1.239],[.779,.907],[1.233,.581],[1.495,.618],[1.667,1.838],[1.828,2.117],[2.019,2.156],[2.123,2.049],[2.071,1.971],[1.924,1.821]],alabaster);
      disk(0,0,1.86,.187,1.966,water);
      around(12,(a,i)=>{
        frame(0,0,a);
        // Fluted scallops and the segmented bodies of the crustaceans.
        for(let j=-3;j<=3;j++)beam([0,.288,4.261],[j*.071,.56-.009*j*j,4.331],.021,alabaster,.049,6);
        for(let j=0;j<4;j++)beam([0,2.099,1.791+j*.117],[0,2.139,1.899+j*.117],.069,bronze,.079,6);
        for(let k of sides){
          beam([0,2.128,2.072],[k*.125,2.096,2.279],.031,bronze,.042,6);
          facet([k*.128,2.081,2.28],.062,.046,.128,patina);
        }
      });
      frame();
      disk(0,0,2.013,.452,.625,cream,.387,20);
      oval(0,3.047,0,.273,.454,.217,alabaster,-.135);
      for(let k of sides){
        limb([k*.214,3.293,0],[k*.327,3.56,.16],[k*.155,3.947,0],.089,alabaster);
        beam([k*.087,2.751,0],[k*.273,2.357,.162],.164,alabaster,.113);
      }
      oval(0,3.563,.059,.135,.168,.136,cream);
      for(let i=1;i<vertices.length;i+=3)vertices[i]+=lift;
      post(0,0,4.333,lift+.663);
      post(0,0,1.239,lift+.779,lift+.343);
      post(0,0,.75,lift+1.495,lift+.779);
      post(0,0,1.838,lift+1.667,lift+1.495);
      post(0,0,2.156,lift+2.123,lift+1.667);
      post(0,0,.55,lift+2.465,lift+2.123);
      post(0,0,.31,lift+3.73,lift+2.465);
      post(0,0,.25,lift+3.999,lift+3.73);
      break;
    }
    case 'jacaranda-4640796824':{
      frame(0,0,-.27);
      const colours=['#e2ab2e','#de5e37','#509b70','#497bac'];
      for(let i=0;i<4;i++){
        const p=(u,v,h)=>{
          const t=u*PI*1.953-.178*i;
          return [(i-1.5)*2.039+1.843*(v-.5),(.16+3.773*sin(t)**2)+h,-19.97+39.94*u];
        };
        grid(52,1,(u,v)=>p(u,v,.242),grey);
        grid(52,1,(u,v)=>p(u,v,0),colours[i]);
        for(let k=0;k<=1;k++)grid(52,1,(u,v)=>p(u,k,v*.246),k===1?colours[i]:shade);
        for(let j=0;j<3;j++){
          const z=-19.97+39.94*Math.min(1,(j*PI+.178*i)/(1.953*PI));
          const [x,y]=p((z+19.97)/39.94,.5,.05);
          block(x,(y-.318)/2,z,1.808,y+.318,.571,grey);
          contact(x,z,1.844,2.423,y+.433);
        }
      }
      break;
    }
    case 'jacaranda-4647546583':{
      frame(0,0,-1.108);
      const chipColours=['#76503b','#8c6553','#755843','#956c51','#583b2e','#ab7e5e'];
      // Broad patches of individual basalt and marble tesserae on the
      // coat, in alternating courses around the concrete armature.
      slab(0,0,3.75,3.191,1.868,grey);
      block(0,1.978,0,3.962,.227,3.342,shade);
      for(let k of sides){
        block(.674*k,2.379,.211,.729,.594,1.248,corten);
        beam([k*.626,2.517,0],[k*.589,5.938,0],.429,darkBronze,.559,12);
        disk(k*.62,0,4.287,.287,.579,bronze,.596,12);
      }
      const rings=[[5.141,1.575,1.189],[6.204,1.463,.977],[7.394,1.184,.932],[9.928,1.686,.844],[10.378,.703,.586]];
      profiles(rings,corten,28);
      const pos=(a,y)=>{
        const j=rings.findIndex(q=>q[0]>y);
        const r=mix(rings[j-1],rings[j],(y-rings[j-1][0])/(rings[j][0]-rings[j-1][0]));
        return [(r[1]+.029)*sin(a),y,(r[2]+.029)*cos(a)];
      };
      for(let i=0;i<38;i++)around(35,a=>{
        const b=(i%2)*.09+a,y=5.143+i*.136;
        face([pos(b,y),pos(b+.172,y),pos(b+.172,y+.129),pos(b,y+.129)],chipColours[Math.floor(random()*6)]);
      });
      limb([-1.397,9.836,0],[-1.88,8.531,.248],[-1.885,8.413,1.235],.537,bronze);
      limb([1.383,9.799,0],[1.837,8.284,.175],[1.238,7.024,.831],.544,bronze);
      bar([-1.845,2.069,1.252],[-1.888,8.661,1.184],.337,.43,darkBronze);
      beam([-1.895,6.64,1.262],[-1.925,11.018,1.347],.106,iron);
      block(0,7.191,.964,2.319,.391,.194,darkBronze);
      block(0,7.194,1.087,.486,.331,.117,amber);
      head(0,11.108,.153,1.681,'#b08d70',darkBronze);
      oval(0,10.657,.609,.582,.728,.409,darkBronze);
      disk(0,0,11.786,.196,1.417,darkBronze,1.468,24);
      disk(0,0,11.962,1.037,.839,bronze,.709,24);
      contact(0,0,3.441,2.553,10.167);
      break;
    }
    case 'jacaranda-2081876309':{
      frame(0,0,1.58);
      const stone='#b7ac9e',sun='#cdc2ae',low='#8b8072';
      slab(0,0,1.82,2,1.72,'#a99683');
      // Keep the stone figure solid above the climbable plinth.
      contact(0,0,1.34,1.34,1.84,0,1.72);
      contact(0,-.19,1.04,.84,2.98,0,1.84);
      for(const k of sides)post(.405*k,.28,.19,k>0?3.23:2.81,1.84);
      contact(0,-.04,.76,.62,4.30,0,2.98);
      post(.018,.04,.26,5,4.30);
      profiles([[1.72,.701,.707],[1.84,.688,.713],[2.176,.542,.447,0,-.192],[2.714,.504,.418,0,-.265],[2.978,.322,.332,0,-.222]],stone,10);
      profiles([[2.451,.35,.335,0,-.208],[3.023,.419,.361,0,-.124],[3.502,.336,.304],[3.938,.471,.369],[4.156,.503,.338],[4.303,.273,.271]],stone,16);
      for(let k of sides){
        const lift=k>0?.421:0;
        limb([.22*k,2.788,-.19],[.479*k,2.808+lift,.355],[k*.374,1.967,.173],.245,stone,.507);
        oval(.377*k,1.916,.261,.141,.119,.248,low,0,0,10);
        beam([k*.402,1.922,.388],[k*.413,1.806,.513],.126,stone,.149);
        oval(.232*k,3.993,.211,.227,.134,.118,sun,0,0,10);
      }
      head(.018,4.698,.04,.638,stone,low,iron,-.351);
      for(let k of sides){
        tube([[k*.17,4.793,-.152],[k*.321,4.983,-.16],[k*.286,5.049,.008],[k*.207,4.93,.113]],.067,low);
        plate([[k*.177,4.627,.08],[k*.437,4.822,-.034],[k*.271,4.556,-.021]],[0,0,.076],sun,low);
      }
      for(let j=-3;j<=3;j++)tube([[j*.053,4.58,.271],[j*.057,4.423,.366],[j*.034,4.203,.359]],.037,low,false,6,5);
      limb([-.401,4.112,0],[-.546,3.558,.202],[-.208,4.178,.491],.157,sun,.699);
      limb([.397,4.132,0],[.522,3.491,.154],[.289,3.85,.524],.168,sun,.702);
      for(let a=0;a<6;a++)beam([-.091-a*.052,4.475-a*.027,.459],[-.061-a*.052,3.984+a*.019,.545],.032,stone,.029,8);
      for(let row=0;row<4;row++)for(let j=0;j<4-row;j++){
        const a=(j-(3-row)*.5)*.095;
        oval(.192+a,3.84-row*.091,.577-.56*Math.abs(a),.063,.071,.064,low,0,0,8);
      }
      break;
    }
    case 'jacaranda-2081876311':{
      frame(0,0,.617);
      slab(0,0,.46,.39,1.6,'#ad9f93');
      contact(0,.01,.4,.24,1.88,0,1.6);
      post(0,.014,.14,2.2,1.88);
      block(0,1.212,.204,.349,.254,.02,patina);
      marks(0,1.224,.221,.274,.157,6,amber);
      const alloy='#4f6051';
      profiles([[1.594,.13,.118],[1.672,.189,.13],[1.766,.215,.105],[1.824,.208,.114],[1.885,.099,.094]],alloy,18);
      for(const k of sides){
        plate([[k*.05,1.906,.057],[k*.152,1.822,.108],[k*.109,1.813,.13],[k*.024,1.64,.137]],[0,0,.014],verdigris,patina);
        facet([k*.034,1.818,.121],.033,.032,.026,darkBronze);
      }
      head(0,2.037,.014,.287,alloy,patina,black,-.087);
      oval(-.005,2.114,-.025,.125,.084,.14,patina,0,-.288,10);
      for(let k of sides){
        tube([[k*.009,2.002,.156],[k*.048,1.997,.146],[k*.078,1.977,.119]],.013,patina);
        for(let i=0;i<4;i++)tube([[k*.011,2.181,-.024+i*.025],[k*.091,2.157,-.031+i*.014],[k*.115,2.068,-.036+i*.014]],.009,edge);
      }
      break;
    }
    case 'jacaranda-2087120718':{
      frame(0,0,1.596);
      const body='#4d4d3b',light='#6e7057',deep='#343831';
      // Embed the downhill edge and follow the narrowing bronze above the granite.
      const foot=Math.min(-.12,...sides.flatMap(i=>sides.map(j=>grade(i*1.485,j*.9)-.08)));
      block(0,(1.44+foot)/2,0,2.97,1.44-foot,1.8,slate);
      contact(0,0,2.97,1.8,1.44);
      contact(0,0,2.22,1.22,1.94,0,1.44);
      contact(-.17,.035,1.46,1.04,2.32,0,1.94);
      contact(-.18,.17,1.14,.86,2.63,0,2.32);
      post(-.24,-.15,.38,3.03,2.63);
      post(-.253,-.08,.226,3.65,3.03);
      marks(-.265,.803,.905,1.114,.705,13,shade);
      bar([.872,.364,.918],[.872,1.175,.918],.045,.032,shade);
      bar([.634,1.01,.918],[1.098,1.01,.918],.036,.035,shade);
      profiles([[1.436,1.232,.701],[1.537,1.292,.722],[1.674,1.126,.691,-.085],[1.944,.904,.532,-.081],[2.197,.483,.417,-.189,-.167],[2.304,.41,.352,-.179,-.201]],body,32,.05);
      profiles([[2.021,.436,.377,-.189,-.167],[2.317,.363,.26,-.204,-.201],[2.748,.414,.335,-.243,-.143],[2.951,.428,.228,-.253,-.173],[3.038,.217,.206,-.249,-.155]],body,14);
      limb([-.612,2.842,-.182],[-.792,2.323,.208],[-.403,2.36,.511],.158,light,.546);
      limb([.129,2.84,-.158],[.37,2.283,.196],[.011,2.127,.563],.157,body,.564);
      head(-.253,3.323,-.062,.506,light,deep,black,.157);
      oval(-.236,3.495,-.128,.253,.143,.245,patina,-.168,.28,12);
      for(let j=-2;j<=2;j++)tube([[-.253+.044*j,3.604,-.083],[-.067+.026*j,3.513,.082],[-.024+.021*j,3.427,-.079]],.027,body);
      for(let j=-3;j<=3;j++)tube([[-.211+.081*j,2.16,.118],[j*.237,1.898,.456],[j*.298,1.553,.644-j*j*.019]],.022,light);
      oval(-.363,2.521,.393,.181,.183,.172,light,0,0,12);
      oval(-.111,2.322,.459,.155,.323,.143,light,-.918,-.072,11);
      limb([-.224,2.446,.524],[-.014,2.521,.472],[-.066,2.672,.203],.063,light);
      limb([.075,2.2,.478],[.244,2.369,.409],[.438,2.157,.43],.097,light,.5);
      limb([.061,2.132,.449],[.242,2.099,.535],[.304,1.889,.608],.098,body,.45);
      break;
    }
    case 'jacaranda-4272498210':{
      frame(0,0,2.366);
      slab(0,0,2.25,2.25,.179,grey);
      const courses=[[.179,1.98,1.98,.072,slate],[.251,1.811,1.81,.647,shade],[.898,1.899,1.899,.072,grey],[.97,1.967,1.967,.09,alabaster],[1.06,1.41,1.08,.144,alabaster]];
      pedestal(courses);
      for(const [y,w,d,h] of courses)contact(0,0,w,d,y+h,0,y);
      // Keep the projecting plinth clear above its cap and separate the legs.
      for(const k of sides){
        const t=k===1?.168:-.208;
        post(.259*k,t+.128,.14,1.434,1.204);
        post(.264*k,t,.162,2.11,1.31);
      }
      contact(0,0,.81,.52,3.43,0,2.11);
      post(-.024,0,.17,3.68,3.43);
      post(-.053,.042,.265,4.279,3.68);
      marks(0,.62,.91,1.172,.154,1,slate);
      for(let k of sides){
        const t=k===1?.168:-.208;
        oval(.259*k,1.309,t+.128,.139,.125,.258,alabaster,0,0,10);
        beam([.254*k,1.30,t],[.267*k,1.91,t],.099,alabaster,.167,12);
        beam([.264*k,1.803,t],[.267*k,1.941,t],.191,white,.176);
        beam([.268*k,1.919,t],[.201*k,2.557,.021],.152,white,.249);
        for(let j=0;j<3;j++)oval(.262*k,1.515+j*.065,t,.139,.042,.143,alabaster,.103*j,0,9);
      }
      profiles([[2.11,.462,.268,.057,-.046],[2.507,.428,.292],[2.729,.328,.232],[3.298,.456,.284,-.031],[3.429,.411,.219,-.032],[3.534,.171,.181,-.024]],white,32,.037);
      profiles([[2.601,.419,.287],[2.703,.399,.267]],shade,18);
      for(let j=-2;j<=2;j++)tube([[j*.142,3.4,.186],[j*.085-.071,3.039,.263],[j*.106+.028,2.703,.236]],.023,alabaster);
      limb([-.371,3.321,0],[-.567,2.865,.11],[-.603,2.362,.213],.149,white,.694);
      limb([.404,3.342,.003],[.534,2.907,.064],[.236,3.187,.311],.166,alabaster,.616);
      head(-.053,3.925,.042,.553,alabaster,shade,slate,-.105);
      oval(-.073,4.091,-.041,.296,.187,.255,white,.116,-.127,11);
      for(let k=-3;k<=3;k++){
        tube([[k*.066-.063,3.811,.227],[k*.054-.052,3.641,.288],[k*.039-.069,3.487,.228]],.036,white);
        tube([[k*.047-.03,4.221,.111],[k*.081-.043,4.132,-.011],[k*.062-.041,3.569,-.203]],.051,alabaster);
      }
      break;
    }
    case 'jacaranda-4690414591':{
      frame(0,0,-2.901);
      slab(0,0,2.87,2.87,.249,slate);
      const courses=[[.249,2.514,2.514,.211,grey],[.46,2.222,2.222,.113,shade],[.573,2.075,2.075,.132,grey],[.705,1.884,1.884,1.468,'#a6a49d'],[2.173,1.961,1.961,.062,grey],[2.235,2.048,2.048,.117,shade],[2.352,1.823,1.823,.096,grey],[2.448,1.649,1.649,.148,shade]];
      pedestal(courses);
      for(let k of sides){
        block(0,1.435,k*.942,1.248,.984,.041,grey);
        block(0,1.435,k*.964,1.157,.903,.03,shade);
        block(k*.942,1.435,0,.041,.984,1.248,grey);
        block(k*.964,1.435,0,.03,.903,1.157,shade);
      }
      const section=(h,r)=>[[-r,h,-r],[-r,h,r],[r,h,r],[r,h,-r]];
      const lower=section(2.596,.674),upper=section(8.092,.34);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        face([lower[i],lower[j],upper[j],upper[i]],'#bbb5a4');
        face([upper[i],upper[j],[0,8.78,0]],shade);
        for(let t of [.278,.551,.773,.996])bar(mix(lower[i],upper[i],t),mix(lower[j],upper[j],t),.014,.014,grey);
      }
      for(const [y,w,d,h] of courses)contact(0,0,w,d,y+h,0,y);
      // Enclose each taper from its wider edge, within 9 cm per side.
      for(const [bottom,top,r0,r1] of [[2.596,8.092,.674,.34],[8.092,8.78,.34,0]]){
        for(let i=0;i<4;i++){
          const w=2*(r0+(r1-r0)*i/4),step=(top-bottom)/4;
          contact(0,0,w,w,bottom+(i+1)*step,0,bottom+i*step);
        }
      }
      break;
    }
    case 'jacaranda-9223973118':{
      frame(0,0,-2.391);
      slab(0,0,.62,.58,.67,slate);
      // Keep the granite ledge free around the marble and its raised arm.
      post(0,0,.273,.775,.67);
      post(.012,0,.188,1.596,.775);
      post(-.013,0,.229,2.16,1.596);
      post(-.026,.012,.135,2.41,2.16);
      post(-.206,.006,.071,2.42,2.16);
      contact(-.111,.014,.27,.107,2.448,0,2.34);
      block(0,.43,.294,.388,.141,.012,grey);
      marks(0,.434,.304,.315,.046,1,shade);
      profiles([[.662,.267,.25],[.722,.279,.259],[.775,.206,.218]],alabaster,24);
      profiles([[.741,.128,.12,.061,-.078],[1.147,.119,.079,.082,-.076],[1.517,.131,.114,.064,-.047]],alabaster,13);
      limb([.111,1.618,-.014],[.061,1.189,-.042],[-.047,.811,-.054],.099,white,.454);
      limb([-.051,1.596,.039],[-.086,1.214,.075],[.094,.824,.076],.102,white,.42);
      oval(-.05,.78,.012,.047,.037,.091,white);
      oval(.102,.785,.14,.046,.036,.104,white);
      profiles([[1.446,.101,.104,.044],[1.596,.176,.137,.041],[1.829,.109,.089],[2.014,.149,.117,-.021],[2.101,.183,.093,-.039],[2.16,.064,.068,-.049]],white,22);
      head(-.027,2.277,.037,.202,white,shade,grey,.176);
      oval(-.017,2.324,.006,.111,.085,.107,alabaster,0,.31,12);
      oval(.02,2.273,-.074,.064,.071,.047,shade);
      limb([.118,2.071,0],[.166,1.791,-.057],[.027,1.718,-.097],.054,alabaster);
      limb([-.187,2.103,-.017],[-.23,2.38,.001],[.002,2.406,.028],.057,white,.55);
      for(let j=-2;j<3;j++)tube([[.036*j-.023,2.356,.089],[.045*j-.022,2.384,.013],[.036*j,2.302,-.085]],.009,alabaster);
      break;
    }
    case 'jacaranda-4983985823':{
      frame(0,0,.046);
      const coat='#50594e',cape='#38493e';
      slab(0,0,1.1,1.1,3.3,'#a49b90');
      marks(0,2.445,.558,.761,.166,1,graphite);
      profiles([[3.298,.49,.489],[3.397,.454,.455]],patina,14);
      // Keep the bronze inside the granite ledge.
      post(0,0,.47,3.397,3.298);
      for(const k of sides)post(.155*k,.163*k+.047,.107,4.41,3.397);
      post(0,.016,.291,4.58,4.297);
      contact(0,0,.514,.383,5.273,0,4.58);
      post(-.008,.059,.182,5.855,5.273);
      for(let k of sides){
        oval(.163*k,3.474,.194*k+.086,.103,.074,.221,coat,0,0,11);
        limb([.126*k,4.479,.036],[.156*k,4.051,.158*k+.071],[.163*k,3.501,.194*k],.144,coat,.526);
        beam([k*.156,4.037,.158*k+.071],[k*.153,4.437,.041],.131,patina,.186);
      }
      profiles([[4.297,.354,.305,0,.029],[4.471,.297,.242],[4.712,.224,.18],[5.184,.349,.208],[5.273,.181,.159]],coat,31,.031);
      profiles([[4.649,.256,.191],[4.731,.253,.199]],graphite,16);
      for(let k=-4;k<=4;k++){
        const x=k*.078;
        plate([[x,5.196,-.106],[x+.053,5.131,-.133],[x+.177,3.577-.049*k,-.556+2*x*x],[x+.107,3.629-.05*k,-.612+2*x*x]],[0,0,.078],cape,patina);
      }
      limb([-.301,5.161,0],[-.413,4.747,.184],[-.184,4.868,.411],.116,coat,.532);
      limb([.289,5.148,-.033],[.383,4.689,-.071],[.363,4.288,.049],.12,coat,.542);
      block(-.097,4.83,.443,.255,.312,.066,patina,-.319,.334);
      for(let j=0;j<9;j++)oval(.217*sin(.469*j-1.887),5.273,.203*cos(.469*j-1.887),.044,.049,.052,verdigris,0,0,7);
      head(-.008,5.608,.059,.412,verdigris,patina,black,-.097);
      for(let k=-3;k<=3;k++){
        const u=k*.048;
        oval(u,5.773,.007,.077,.083,.148,patina,0,.114,8);
        tube([[u,5.556,.192],[u*.865,5.45,.221],[u*.583,5.325,.207]],.034,cape,false,5,6);
      }
      break;
    }
    case 'jacaranda-4983985824':{
      frame(0,0,.112);
      slab(0,0,.711,.619,1.369,'#a99e98');
      // Keep the granite corners clear beside the narrower bronze bust.
      post(0,-.021,.199,1.624,1.369);
      post(-.023,.025,.235,1.969,1.624);
      post(-.026,-.054,.166,2.108,1.969);
      for(let j=0;j<48;j++){
        const w=.003+random()*.01;
        block(-.331+random()*.66,.051+random()*1.293,.31,w,w*1.4,.003,j%2?grey:shade,0,random());
      }
      profiles([[1.361,.211,.223],[1.412,.191,.183],[1.624,.176,.169,-.018,-.057]],patina,13);
      head(-.023,1.816,.025,.534,'#486053','#2e4038',black,.049);
      oval(-.026,1.969,-.054,.211,.137,.187,patina,0,.214,15);
      for(let k of sides){
        plate([[.036*k,1.965,.202],[.116*k,1.949,.172],[.154*k,1.864,.159],[.024*k,1.864,.236]],[0,0,.018],verdigris,patina);
        facet([.136*k,1.757,.184],.062,.104,.035,verdigris);
        tube([[.102*k,1.977,.18],[.196*k,1.943,.046],[.201*k,1.889,-.076],[.134*k,1.79,-.172]],.022,edge);
      }
      marks(0,1.078,.319,.422,.105,2,iron);
      break;
    }
    case 'jacaranda-4985408721':{
      frame(0,0,.701);
      const c='#435648',skin='#5f7261';
      slab(0,0,1.1,2.2,1.2,'#9f9282');
      profiles([[1.198,.411,.969],[1.276,.425,.934],[1.342,.358,.824],[1.384,.265,.69]],c,18);
      limb([-.124,1.705,-.237],[-.194,1.435,.132],[-.231,1.423,-.526],.126,c,.478);
      limb([.115,1.717,-.187],[.283,1.857,.387],[.287,1.406,.446],.127,skin,.385);
      oval(-.224,1.401,-.647,.068,.064,.182,c);
      oval(.28,1.377,.511,.071,.063,.164,skin);
      profiles([[1.556,.112,.105,0,-.19],[1.675,.197,.183,0,-.188],[1.808,.139,.146,0,-.113],[2.061,.212,.14,.018,.066],[2.156,.224,.109,.03,.152],[2.225,.074,.086,.034,.196]],skin,16);
      head(.034,2.352,.267,.262,skin,c,black,-.012);
      oval(.031,2.425,.225,.132,.092,.163,c,0,0,12);
      for(let k=-3;k<4;k++)tube([[k*.036+.034,2.465,.181],[k*.041,2.346,.095],[k*.047-.014,2.234,.014]],.025,c);
      limb([.196,2.119,.116],[.326,2.031,.466],[.171,2.027,.796],.078,skin,.612);
      limb([-.142,2.156,.152],[-.314,2.244,-.116],[-.195,2.423,.172],.084,skin,.611);
      break;
    }
    case 'jacaranda-4987268785':{
      frame(0,0,2.617);
      const alloy='#635943',low='#4b4137',fur='#4f5242';
      slab(0,0,1.62,1.23,1.62,'#999588');
      profiles([[1.617,.779,.509],[1.715,.882,.514],[1.773,.693,.409]],low,21);
      limb([-.431,2.567,-.046],[-.631,2.174,-.098],[-.791,1.794,-.176],.148,alloy,.413);
      limb([-.299,2.592,.042],[-.152,2.299,.322],[-.291,1.801,.308],.143,alloy,.399);
      for(let p of [[-.78,1.771,-.151],[-.263,1.78,.339]])oval(...p,.128,.057,.101,alloy);
      profiles([[2.414,.151,.172,-.393],[2.567,.189,.188,-.372],[2.711,.149,.139,-.398],[3.024,.224,.155,-.338],[3.154,.251,.141,-.312],[3.206,.116,.108,-.281]],alloy,15);
      head(-.259,3.349,.079,.236,alloy,low,black,.38);
      oval(-.275,3.406,.036,.142,.111,.16,low,0,.236,10);
      limb([-.494,3.127,0],[-.421,2.879,.368],[-.056,2.793,.246],.096,alloy,.66);
      limb([-.102,3.131,-.008],[.144,3.274,-.091],[.277,2.965,-.067],.102,alloy,.634);
      oval(.343,2.294,-.066,.291,.528,.282,fur,-.212,.111,14);
      oval(.275,2.693,-.02,.207,.247,.219,fur,0,0,11);
      beam([.287,2.79,.034],[-.126,2.966,.133],.141,fur,.048,13);
      oval(.246,2.828,.141,.037,.027,.032,black);
      for(let k of sides){
        limb([.37,2.123,.161*k],[.19,1.933,.263*k],[.257,1.784,.28*k],.137,fur,.441);
        limb([.254,2.591,.167*k],[.068,2.612,.338*k],[-.098,2.88,.229*k],.095,fur,.66);
        for(let j=-1;j<=1;j++)tube([[-.088,2.874,.224*k+j*.031],[-.163,2.94,.211*k+j*.031],[-.192,2.876,.186*k+j*.029]],.011,low,false,5,5);
      }
      for(let j=-4;j<=4;j++)tube([[.446,2.317,-.091+j*.029],[.638,2.019+j*.032,-.061+j*.046],[.835,1.898+j*.026,.065+j*.061],[.918,1.746,.271+j*.024]],.042,j%3?fur:low,false,5,8);
      break;
    }
    case 'jacaranda-5057371022':{
      frame(0,0,-2.055);
      const alloy='#46594d',lapel='#608173',hair='#2d392f';
      slab(0,0,1.599,1.376,.187,slate);
      contact(0,0,.994,.911,2.2);
      pedestal([[.187,1.355,1.154,.135,grey],[.322,1.21,1.017,.129,slate],[.451,.994,.911,1.642,grey],[2.093,1.041,.943,.071,slate],[2.164,.853,.782,.036,shade]]);
      marks(0,1.56,.46,.689,.125,1,iron);
      marks(0,1.29,.46,.633,.229,3,iron);
      block(0,.821,.464,.516,.273,.023,patina);
      marks(0,.826,.482,.361,.208,5,grey);
      profiles([[2.189,.305,.247],[2.263,.359,.27],[2.483,.503,.26],[2.562,.464,.213],[2.698,.332,.198],[2.732,.197,.166]],alloy,18);
      for(let k of sides){
        plate([[.163*k,2.812,.113],[.337*k,2.644,.145],[.267*k,2.587,.207],[.054*k,2.217,.247]],[0,0,.035],lapel,patina);
        facet([k*.073,2.617,.234],.084,.045,.053,hair);
      }
      head(-.018,3.029,.054,.528,alloy,hair,black,-.082);
      for(let j=0;j<23;j++){
        const a=j*2.399,u=Math.sqrt(j/24);
        oval(-.022+.204*cos(a)*u,3.316-.114*u*u,-.015+.207*sin(a)*u,.069,.083,.078,hair,0,0,7);
      }
      for(let k=-4;k<=4;k++){
        const d=k*.045;
        tube([[d-.019,2.989,.286-.435*Math.abs(d)],[d-.021,2.842,.297-.274*Math.abs(d)],[.754*d-.027,2.683+Math.abs(d)*.632,.263]],.039,hair,false,6,6);
      }
      break;
    }
    case 'jacaranda-5057371222':{
      // The original pointed ears are missing on the São Paulo marble.
      frame(0,0,.115);
      slab(0,0,1.8,.93,.23,'#a5a096');
      contact(-.03,.015,1.44,.55,.997);
      profiles([[.227,.739,.301],[.286,.762,.32],[.324,.654,.262]],shade,22);
      oval(.041,.476,-.064,.534,.186,.173,alabaster,.017,0,16);
      oval(.391,.443,-.074,.207,.145,.172,alabaster,.211,0,12);
      beam([-.252,.432,-.081],[-.432,.816,-.05],.189,alabaster,.117,14);
      oval(-.454,.853,-.054,.142,.141,.143,white,0,0,16);
      beam([-.521,.842,-.018],[-.658,.817,.032],.091,white,.054);
      oval(-.662,.834,.033,.032,.026,.045,shade);
      for(let k of sides){
        oval(-.51,.886,-.051+.112*k,.021,.017,.012,grey);
        oval(-.462,.958,-.05+.081*k,.047,.039,.042,alabaster,0,0,8);
        tube([[-.292,.559,-.059+.098*k],[-.36,.369,-.069+.13*k],[-.61,.338,-.054+.131*k]],.043,white);
        oval(-.667,.337,-.067+.132*k,.072,.043,.047,white);
      }
      tube([[.456,.484,-.153],[.682,.367,-.142],[.608,.326,.031],[.474,.319,.075]],.036,alabaster);
      oval(.197,.41,.154,.247,.104,.103,white,-.199,0,13);
      oval(-.038,.535,.093,.105,.09,.091,white);
      oval(-.117,.512,.141,.068,.045,.061,alabaster);
      oval(.02,.544,.168,.045,.071,.024,shade,-.353,0,9);
      tube([[-.089,.557,.149],[-.067,.549,.18],[-.052,.561,.164]],.008,grey);
      tube([[.093,.401,.193],[-.019,.37,.223],[-.177,.342,.192]],.03,alabaster);
      break;
    }
    case 'jacaranda-5057375121':{
      frame(0,0,1.316);
      slab(0,0,1.94,1.2,1.27,'#afa8a1');
      contact(0,0,1.49,.77,1.377,0,1.265);
      contact(-.31,-.04,.81,.36,1.81,0,1.357);
      post(.041,.042,.129,2.09,1.72);
      post(.436,0,.17,1.95,1.357);
      post(.267,.023,.115,2.265,1.90);
      profiles([[1.265,.791,.409],[1.332,.787,.423],[1.377,.708,.371]],alabaster,21);
      oval(-.309,1.602,-.066,.422,.218,.199,alabaster,.057,0,15);
      oval(-.554,1.52,.043,.176,.15,.163,white,.179,0,10);
      beam([-.127,1.568,-.061],[.048,1.903,.028],.152,alabaster,.12);
      oval(.041,1.931,.042,.13,.163,.122,white,.46,.31,14);
      oval(.16,1.876,.096,.121,.062,.102,alabaster);
      for(let k of sides){
        oval(.143,1.981,.041+.094*k,.017,.014,.019,shade);
        oval(-.029,1.988,.06+.139*k,.036,.039,.113,alabaster,0,-k*.204,10);
        oval(.242,1.892,.088+.049*k,.014,.012,.015,grey);
        tube([[-.098,1.571,k*.114-.034],[.035,1.416,k*.178],[.208,1.408,.218*k]],.041,alabaster);
        oval(.239,1.412,k*.216,.065,.042,.046,shade);
      }
      profiles([[1.357,.235,.236,.449,-.009],[1.491,.221,.237,.457,.013],[1.684,.159,.166,.461],[1.847,.122,.133,.389],[1.955,.157,.091,.374],[1.988,.084,.087,.344]],white,27,.04);
      head(.267,2.111,.023,.223,white,shade,grey,.352);
      oval(.286,2.183,-.012,.122,.086,.109,alabaster,.337,0,12);
      for(let j=-2;j<=2;j++)tube([[.263+j*.035,2.244,.021],[.335+j*.037,2.156,-.064],[.382+j*.041,2.043,-.092]],.023,shade);
      limb([.462,1.911,.024],[.327,1.717,.228],[.026,1.789,.192],.059,white,.578);
      limb([.283,1.928,-.048],[.132,1.868,-.192],[-.051,1.983,-.071],.052,white,.502);
      oval(.446,1.498,.197,.117,.109,.124,alabaster,0,0,11);
      oval(.641,1.427,-.096,.094,.067,.084,alabaster,0,0,10);
      break;
    }
    case 'jacaranda-5062364124':{
      frame(0,0,1.59);
      const c='#496252',high='#587266',dark='#314a3f';
      slab(0,0,3.6,1.6,.86,'#b0a198');
      profiles([[.854,1.304,.315],[.922,1.314,.318],[.952,1.21,.279]],dark,29);
      // Keep the granite rim clear around the reclining bronze.
      contact(0,0,2.38,.46,.952,0,.854);
      contact(-.759,0,.517,.373,1.856,0,1.358);
      post(-1.017,.016,.145,2.16,1.777);
      contact(-.198,0,.634,.396,1.411,0,.952);
      contact(.57,-.078,.411,.26,1.583,0,1.217);
      contact(.619,.177,.897,.214,1.301,0,1.008);
      // Longitudinal rings keep the hip, waist and shoulder continuous.
      const sections=[[-1.04,1.655,.11,.152],[-.872,1.682,.21,.211],[-.689,1.588,.217,.238],[-.511,1.429,.164,.178],[-.323,1.276,.187,.203],[-.182,1.173,.264,.27],[.039,1.126,.185,.232],[.207,1.109,.116,.192]];
      grid(sections.length-1,20,(u,v)=>{
        const [a,y,r,d]=sections[Math.round((sections.length-1)*u)];
        return [a,y+r*sin(tau*v),d*cos(tau*v)];
      },c);
      limb([-.037,1.134,.099],[.591,1.222,.224],[1.16,1.024,.13],.178,high,.345);
      limb([.015,1.186,-.104],[.567,1.495,-.078],[1.053,1.031,-.134],.159,c,.404);
      for(let k of sides)oval(1.171+.041*k,.995,k*.106,.111,.063,.078,c,-.232,0,10);
      limb([-.918,1.657,-.073],[-1.161,1.351,-.121],[-1.237,1.008,.056],.093,dark,.685);
      limb([-.777,1.762,.091],[-.608,2.133,.141],[-1.034,2.054,.169],.087,high,.721);
      head(-1.009,1.963,.026,.308,c,dark,black,-.126);
      oval(-1.086,2.048,-.057,.154,.137,.167,dark,.177,0,12);
      for(let j=-2;j<=2;j++)tube([[-.966+j*.035,2.119,.072],[-1.095+j*.039,2.14,-.054],[-1.182+j*.031,1.862,-.134],[-1.248+j*.023,1.559,-.156]],.035,c);
      break;
    }
    case 'jacaranda-5062372722':{
      frame(0,0,-2.387);
      const c='#5c6656',armor='#657962',cloak='#43544b';
      slab(0,0,1.22,1.66,2.4,'#9c938a');
      marks(0,1.894,.835,.754,.216,2,iron);
      block(0,2.461,0,1.157,.132,.962,patina);
      // Keep the pedestal ledge clear around the bronze base and figure.
      contact(0,0,1.157,.962,2.527,0,2.395);
      post(-.19,.1,.122,3.733,2.525);
      post(.19,-.15,.122,3.733,2.525);
      contact(0,0,.61,.422,4.89,0,3.514);
      post(.005,.039,.173,5.38,4.89);
      for(let k of sides){
        const t=k>0?-.204:.126;
        limb([.162*k,3.733,-.023],[k*.192,3.203,t+.056],[k*.217,2.641,t],.164,c,.43);
        oval(k*.218,2.594,t+.099,.091,.069,.18,c,0,0,12);
      }
      profiles([[3.514,.361,.284],[3.839,.327,.261],[4.104,.225,.184],[4.681,.351,.207],[4.814,.37,.178],[4.89,.163,.141]],armor,23);
      for(let j=-5;j<6;j++){
        const a=j*.286;
        bar([.258*sin(a),4.021,.202*cos(a)],[.397*sin(a),3.535,.292*cos(a)],.09,.065,c,a);
      }
      for(let j=-2;j<=2;j++)tube([[-.293,3.925+j*.056,0],[-.141,3.777+j*.038,.288],[.198,3.858+j*.047,.239],[.444,4.219+j*.025,.166]],.062,cloak);
      for(let k of sides){
        facet([.13*k,4.626,.207],.111,.057,.035,verdigris);
        chip([.13*k,4.331,.185],[.094*k,4.473,.203],.039,patina);
        bar([.13*k,4.416,.21],[0,4.493,.215],.023,.021,verdigris);
        oval(.089*k,4.517,.228,.027,.029,.026,patina,0,0,7);
        for(let j=-1;j<2;j++)oval(k*(.146+j*.037),4.259,.178,.027,.042,.027,verdigris,0,0,7);
      }
      for(let i=0;i<6;i++){
        const a=i*.039;
        tube([[.541-a,4.346,.189],[.614-a,4.028,.056],[.542-a,3.449,.04],[.647-a,3.178+i*.061,.148]],.042,cloak);
      }
      limb([.312,4.781,-.011],[.436,4.337,.062],[.406,4.461,.412],.108,c,.683);
      limb([-.331,4.774,0],[-.691,4.992,.163],[-.913,5.411,.222],.112,c,.549);
      for(let j=-1;j<=2;j++)bar([-.921+j*.023,5.408,.226],[-.948+j*.026,5.531-.012*j,.25],.018,.017,armor);
      head(.005,5.149,.039,.407,c,patina,black,-.123);
      oval(0,5.271,.018,.181,.109,.214,cloak,0,-.171,12);
      for(let j=-3;j<=3;j++)tube([[j*.028,5.348,.059],[j*.041,5.316,.147],[j*.039-.012,5.221,.193-.009*j*j]],.023,patina);
      break;
    }
    case 'jacaranda-11835618019':{
      frame(0,0,3.137);
      slab(0,0,1.93,1.535,.465,shade);
      profiles([[.464,.762,.602],[.665,.787,.618,.022],[1.31,.715,.544,.028],[2.146,.691,.52,.046],[2.512,.695,.543,.042],[3.057,.771,.59,.029],[3.384,.687,.503,-.03],[3.673,.516,.417,-.165],[3.974,.254,.221,-.192],[4.129,.149,.159,-.104]],alabaster,38);
      oval(-.192,4.019,.197,.367,.479,.396,white,-.381,.25,19);
      oval(.267,3.632,.435,.247,.275,.256,white,.227,.119,17);
      oval(.294,3.197,.514,.227,.439,.195,alabaster,.338,.11,16);
      tube([[-.476,3.538,.031],[-.635,3.128,.204],[-.442,2.814,.421],[.027,2.953,.671],[.368,3.18,.563]],.151,white,false,11,28);
      tube([[.541,3.431,.124],[.677,2.986,.188],[.37,2.803,.51],[.293,3.202,.568]],.128,white,false,11,23);
      for(let j=0;j<4;j++)tube([[.164,3.095+j*.027,.658],[.332,3.118+j*.024,.708],[.387,3.218+j*.018,.628]],.024,alabaster);
      break;
    }
    case 'jacaranda-11837431621':{
      frame(0,0,.163);
      const muted='#4f5045',dark='#373b37',high='#6b6c57';
      slab(0,0,1.374,1.04,.691,'#a09987');
      profiles([[.681,.62,.453],[.78,.638,.461],[.921,.572,.393],[1.273,.526,.326,-.018,-.03],[1.486,.471,.274,-.032,-.062],[1.679,.315,.196,.037,-.102]],dark,12);
      const people=[
        [-.317,1.722,-.003,-.286,.224,.17,muted],
        [.135,1.856,-.059,.193,.265,.174,high],
        [.359,1.42,.179,.229,.185,.135,muted],
        [-.073,1.366,.31,-.311,.179,.132,high]
      ];
      for(let [u,y,v,tilt,h,w,c] of people){
        const knee=[u*.961,y-h*3.037,v+.104];
        profiles([[.758,.137,.13,u*.975,v*.93],[knee[1],w*1.086,w*1.151,knee[0],knee[2]],[y-1.402*h,1.329*w,1.031*w,u-.029,v-.062],[y-.704*h,.774*w,.681*w,u,v-.026]],c,11);
        oval(u,y,v,w,h,w,c,tilt,.216,12);
        facet([u-.012,y-.154*h,v+.96*w],.199*w,.377*h,.311*w,high);
        for(let k of sides){
          bar([u+k*.146*w,y+.06*h,v+w],[u+k*.622*w,y+.09*h,v+.817*w],.024,.023,dark);
          const a=[u+k*w,y-1.408*h,v-.008],b=[u+k*1.15*w,y-h*2.718,v+w*.62],q=[u+.013*k,y-2.738*h,v+1.16*w];
          chip(a,b,.511*w,c,.43*w);
          chip(b,q,.443*w,c,.251*w);
          chip([u+k*.453*w,knee[1],knee[2]],[u+k*.449*w,.752,knee[2]],.508*w,c,.326*w);
        }
      }
      break;
    }
    case 'jacaranda-11837431625':{
      frame(0,0,-1.945);
      const metal='#404d48',mane='#293938',snake='#5b7162';
      slab(0,0,2.34,1.334,.139,grey);
      pedestal([[.139,2.144,1.217,.929,'#b9b6a6'],[1.068,2.283,1.353,.135,grey]]);
      profiles([[1.198,1.082,.579],[1.272,1.14,.615],[1.372,1.008,.548],[1.446,.699,.441]],mane,24);
      oval(.087,1.939,-.024,.786,.349,.331,metal,-.041,0,15);
      oval(.527,1.786,-.018,.383,.409,.367,metal,-.279,0,13);
      for(let k of sides){
        limb([.611,1.961,.153*k],[.397,1.632,.248*k],[.769,1.379,.287*k],.154,metal,.573);
        limb([-.324,2.006,.196*k],[-.429,1.753,.251*k],[-.68,1.42,.357*k],.163,metal,.64);
        oval(-.704,1.403,.351*k,.18,.087,.115,metal,0,0,11);
        for(let j=-1;j<=1;j++)oval(-.832,1.384,.345*k+j*.069,.065,.051,.033,metal,0,0,8);
      }
      oval(-.427,2.199,.028,.403,.463,.38,mane,0,0,14);
      for(let i=0;i<20;i++){
        const a=i*2.4,b=.5+.32*sin(i*.89);
        tube([[-.54,2.291,.07],[-.446+.223*sin(a),2.267+.324*cos(a),.058+.284*sin(a)],[-.247-.383*b,2.003+.522*cos(a),.035+.404*sin(a)]],.064,i%4?mane:metal,false,6,7);
      }
      oval(-.697,2.267,.231,.248,.255,.239,metal,.067,.157,14);
      for(let k of sides){
        oval(-.703+k*.173,2.459,.16,.078,.092,.074,metal,0,0,9);
        oval(-.741+k*.089,2.271,.436,.028,.023,.024,graphite,0,0,8);
        oval(-.742+k*.058,2.166,.444,.089,.069,.081,metal,0,0,10);
        facet([-.743+k*.066,2.102,.478],.019,.066,.021,grey);
      }
      facet([-.744,2.199,.521],.063,.041,.029,mane);
      oval(-.743,2.018,.432,.107,.055,.101,metal);
      tube([[.661,1.988,-.08],[.953,2.331,-.105],[.945,2.574,.035],[.683,2.71,.033],[.438,2.582,-.014]],.038,metal);
      oval(.432,2.573,-.023,.082,.103,.074,mane,-.384,0,10);
      tube([[.109,1.514,-.29],[.356,1.427,-.44],[.372,1.404,.323],[-.284,1.411,.533],[-.835,1.419,.235],[-.903,1.452,-.23],[-1.029,1.693,.063],[-.965,1.874,.333],[-.776,1.921,.433]],.052,snake,false,8,43);
      oval(-.766,1.926,.439,.109,.056,.054,snake,.437,0,10);
      break;
    }
    case 'jacaranda-14175819850':{
      frame(0,0,-.059);
      const stag='#596457',fur='#404a41',low='#2e3837';
      slab(0,0,2.564,1.398,.143,grey);
      pedestal([[.143,2.274,1.185,.896,'#b4b1a1'],[1.039,2.503,1.374,.146,grey]]);
      profiles([[1.179,1.17,.639],[1.257,1.22,.659],[1.386,1.035,.577],[1.506,.741,.412]],low,26);
      oval(.028,2.114,.009,.716,.313,.248,stag,-.167,0,13);
      beam([-.413,2.154,0],[-.65,2.757,.029],.246,stag,.11,13);
      oval(-.739,2.737,.042,.247,.124,.113,stag,-.073,0,12);
      oval(-.958,2.752,.047,.058,.049,.066,low,0,0,9);
      for(let k of sides){
        oval(-.792,2.785,.048+k*.101,.021,.019,.016,low,0,0,7);
        chip([-.601,2.774,.042+k*.069],[-.445,2.903,.043+k*.166],.049,stag,.006);
        tube([[-.683,2.789,.043+k*.046],[-.57,3.051,.046+k*.155],[-.281,3.154,.027+k*.231],[-.134,3.254,.03+k*.267]],.027,stag,false,6,13);
        for(let j=0;j<3;j++)chip([-.551+j*.125,3.052+j*.049,k*(.17+.037*j)],[-.653+j*.143,3.229+j*.023,k*(.203+.04*j)],.024,stag,.005);
        const front=[-.497,1.823,.16*k],hind=[.427,1.758,.138*k];
        chip([-.42,2.241,.112*k],front,.098,stag,.051);
        chip(front,[-.926,1.413,.201*k],.043,stag,.026);
        chip([.551,2.001,.059*k],hind,.162,stag,.054);
        chip(hind,[.664,1.412,.189*k],.056,stag,.027);
      }
      // The two sides and hindquarters are attacked along different axes.
      const cats=[
        [[.718,1.591,.228],[.812,1.961,.11],[.626,2.211,.036],-.931],
        [[-.761,1.539,-.295],[-.483,1.889,-.178],[-.396,2.159,-.115],.757],
        [[.159,1.546,.433],[-.164,1.682,.343],[-.338,1.856,.201],.321]
      ];
      for(let [hip,chest,p,angle] of cats){
        beam(hip,chest,.174,fur,.159,11);
        oval(...hip,.234,.193,.189,fur,angle,0,10);
        oval(...chest,.206,.211,.167,fur,angle,0,10);
        oval(...p,.169,.163,.142,fur,angle,0,10);
        const dx=p[0]-hip[0],sign=hip[2]<0?-1:1;
        for(let k of sides){
          const hand=[p[0]+k*.161,p[1]+.128,p[2]-sign*.096];
          chip(add(chest,[k*.11,0,0]),hand,.074,fur,.049);
          oval(...hand,.068,.041,.065,fur,0,0,7);
          chip(add(hip,[k*.109,.026,0]),[hip[0]+k*.198,1.348,hip[2]],.114,fur,.049);
          oval(...add(p,[k*.114,.101,0]),.051,.062,.044,low,0,0,7);
          oval(...add(p,[k*.055,.02,.129]),.017,.019,.015,low,0,0,7);
        }
        oval(...add(p,[0,-.059,.103]),.083,.063,.081,fur,0,0,8);
        tube([hip,[hip[0]-dx*.631,1.466,hip[2]+.173*sign],[hip[0]-dx*.974,1.392,hip[2]+.134*sign],[hip[0]-dx-.128,1.568,hip[2]+.074*sign]],.021,low,false,6,11);
      }
      break;
    }
    case 'jacaranda-14175826434':{
      frame(0,0,-3.029);
      const rock='#c5b8a0',dark='#988d76';
      slab(0,0,1.611,1.471,1.079,'#afa89a');
      block(0,.708,.746,.634,.243,.029,slate);
      marks(0,.711,.77,.539,.158,3,shade);
      profiles([[1.074,.795,.711],[1.167,.763,.68],[1.302,.667,.557],[1.351,.526,.426]],rock,13);
      profiles([[1.26,.26,.253,.412,-.132],[1.602,.179,.187,.465,-.145],[2.183,.168,.144,.571,-.135],[2.671,.106,.123,.482,-.118]],rock,9);
      for(let j=-2;j<=2;j++){
        const d=.055*j;
        chip([.473+d,2.159,-.028],[.378+d*1.42,2.514+j*.055,-.007],.046,shade,.022);
      }
      limb([.073,2.162,.119],[.228,1.761,.257],[.351,1.358,.158],.16,white,.466);
      limb([-.171,2.138,.08],[-.413,1.876,.265],[-.349,1.38,.392],.151,alabaster,.431);
      for(let k of sides)oval(k*.367,1.362,.346-k*.123,.083,.071,.17,white,0,0,9);
      profiles([[2.006,.157,.138,-.031,.131],[2.199,.236,.17,-.051,.087],[2.372,.163,.145,-.069,.045],[2.679,.263,.175,-.139],[2.819,.282,.143,-.19],[2.899,.091,.087,-.184]],alabaster,18);
      for(let k of sides)oval(-.136+k*.111,2.686,.129,.129,.089,.069,white,.114*k,0,10);
      limb([.05,2.766,0],[.292,2.426,.036],[.539,2.414,-.061],.112,alabaster,.632);
      limb([-.378,2.785,-.011],[-.587,2.522,.107],[-.567,2.177,.152],.124,white,.61);
      head(-.234,3.016,.013,.271,alabaster,shade,slate,-.53);
      for(let i=0;i<11;i++){
        const a=i*.567;
        oval(-.233+.098*cos(a),3.091-.061*sin(a),-.04+.099*sin(a),.061,.064,.064,rock,0,0,8);
      }
      oval(-.297,1.867,-.209,.308,.584,.258,rock,.453,0,14);
      oval(-.458,2.257,-.072,.231,.239,.206,rock);
      for(let j=-4;j<=4;j++){
        const a=.567*j;
        tube([[-.474,2.346,-.114],[-.451+.221*sin(a),2.203+.218*cos(a),-.15],[-.487+.18*sin(a),2.108+.227*cos(a),-.209]],.048,dark,false,6,8);
      }
      oval(-.46,2.277,.062,.111,.086,.103,shade);
      limb([-.307,2.167,-.188],[-.474,2.056,.081],[-.178,2.178,.227],.082,rock,.713);
      limb([-.177,1.607,-.327],[.071,1.488,-.302],[.223,1.292,-.213],.119,rock,.56);
      tube([[.004,1.681,-.361],[.172,1.536,-.498],[-.281,1.403,-.464],[-.543,1.574,-.188]],.033,shade);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x373937,shininess:37});
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
