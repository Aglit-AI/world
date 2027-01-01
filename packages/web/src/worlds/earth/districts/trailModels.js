import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Grenoble sculpture trail in World metres. Published envelopes and
// collection dates are documented in trailArt. Faces, bearings, reliefs,
// colour, kinetic timing and unmeasured profiles are interpretations.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;
const iron='#536674';
const white='#ecebe1',silver='#afc1cb',shine='#e0eeee',steel='#8493a1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function trail({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1],rust='#874529',corten='#653421',oxidised='#a45132';
  const lime='#cdc0a1',cream='#e1d4ba',grey='#92908b',blue='#69747c',pink='#bd8c77';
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
  function girder(p,q,w,d,paint,lip){
    const dir=vec(q).sub(vec(p)).normalize(),v=vec([0,0,1]);
    const axis=v.addScaledVector(dir,-dir.dot(v)).normalize();
    bar(p,q,w*.112,d,paint);
    for(const e of sides){
      const offset=axis.clone().multiplyScalar(d*.469*e).toArray();
      bar(add(p,offset),add(q,offset),w,d*.105,lip);
    }
  }
  // A compact carved profile. Every course is [y, half-width, half-depth,
  // offset x, offset z, twist]. Chisel cuts are local to each piece.
  function carve(levels,ink,n=10,cut=.055,exponent=.48){
    const pow=v=>Math.sign(v)*Math.abs(v)**exponent;
    const rings=levels.map(([y,a,b,x=0,z=0,twist=0],i)=>path(n,u=>{
      const angle=tau*u+twist;
      const h=(i&&i<levels.length-1)?y+(random()-.5)*cut:y;
      return [x+a*pow(sin(angle))*(1+(random()-.5)*cut),h,z+b*pow(cos(angle))*(1+(random()-.5)*cut)];
    }));
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
      const k=(i+1)%n,A=rings[j],B=rings[j+1];
      face([A[i],A[k],B[k]],ink);face([A[i],B[k],B[i]],ink);
    }
    face(rings[0].slice().reverse(),ink);face(rings.at(-1),ink);
  }
  const granular=['gre-331','gre-277','gre-274','gre-267','gre-261','gre-363','uga-897927','gre-266','gre-258','gre-333'].includes(id);
  let axles;
  switch(id){
    case 'gre-287':{
      // Transformation instable IPB. Orthogonal columns with a staggered
      // diagonal rhythm. The mirrored surfaces are shaded in view space.
      frame(0,0,-.29);
      block(0,.034,0,3.832,.221,2.216,grey);
      const d=.728;
      for(let j=0;j<5;j++){
        const x=(j-2)*d,n=[3,5,6,5,3][j];
        for(let k=0;k<n;k++){
          const v=(j+k)%2?1:-1,y=.155+(k+.5)*d,z=.366*v;
          block(x,y,z,d,.724,.055,steel);
          for(const side of sides)block(x,y,z+.039*side,d-.024,.704,.031,shine);
          block(x+.351*v,y,0,.054,.728,.729,silver);
          block(x,y+.351,0,.728,.043,.719,shine);
          if(k===0)block(x,.161,0,.469,.122,.911,iron);
        }
        contact(x,0,d,.815,n*d+.16);
      }
      contact(0,0,3.832,2.216,.152);break;
    }
    case 'gre-337':{
      // Atome fleur. Thin irregular bronze loops interlace above the basin.
      frame(0,0,.275);
      disk(0,0,-.231,.476,3.128,grey,3.244,56);
      disk(0,0,.238,.043,3.06,'#5d9099',3.06,56);
      hoop(0,.289,0,3.073,.103,'#aaa59b',PI/2,0,62);
      for(let j=0;j<5;j++)hoop(0,.287,0,.951+j*.366,.013,'#9fc4c9',PI/2,0,42);
      disk(0,0,.279,.43,.723,'#827c74',.607);
      const green='#44635d',patina='#718477';
      for(let j=0;j<7;j++){
        const a=.18+j*tau/7;
        frame(0,0,a);
        const stem=[.062,.708,.08];
        const pivot=[.291,1.728+sin(2*a)*.345,.667];
        tube([stem,[.174,1.134,.116],pivot],.064,green);
        const petal=(u,v)=>{
          const t=u*tau,s=.817+.149*cos(3*a),scale=.774+.226*v;
          return [pivot[0]+.682*scale*sin(t)*(.86+.21*cos(t)),pivot[1]+.918*scale*cos(t)+.219,
            pivot[2]+scale*(.335*cos(t)+.085*sin(2*t))+.279*s];
        };
        for(const side of sides)grid(30,1,(u,v)=>add(petal(u,v),[0,0,side*.034]),side===1?green:patina);
        for(const k of [0,1])grid(30,1,(u,v)=>add(petal(u,k),[0,0,(v-.5)*.068]),patina);
        tube([pivot,petal(.357,.51),petal(.169,.551),petal(.812,.391)],.041,patina);
        tube([petal(.213,.39),[.271,2.54,.877],[0,2.917,.468]],.041,green);
      }
      post(0,0,3.156,.38);post(0,0,.695,2.25);break;
    }
    case 'uga-894417':{
      // Two intersecting hexagons, 12 inclined members. 14 × 10 × 3.5 m.
      frame(0,0,.163);
      for(const e of sides){
        const corners=path(6,(_,i)=>{
          const a=i*PI/3+e*.256;
          return [e*1.946+5.052*cos(a),((e>0?i+1:i)%2?3.317:.158),4.93*sin(a)];
        });
        for(let j=0;j<6;j++){
          const p=corners[j],q=corners[(j+1)%6];
          bar(p,q,.318,.286,white);
          block(...p,.312,.299,.31,white,.47);
          if(p[1]<1){
            block(p[0],.019,p[2],.482,.108,.526,grey);
            post(p[0],p[2],.234,.46);
          }
          // Narrow, stepped contacts leave passage beneath the high ends.
          for(let n=0;n<7;n++){
            const a=mix(p,q,n/7),b=mix(p,q,(n+1)/7),m=mix(a,b,.5),da=b[0]-a[0],db=b[2]-a[2];
            contact(m[0],m[2],Math.hypot(da,db),.307,Math.max(a[1],b[1])+.14,-Math.atan2(db,da),Math.min(a[1],b[1])-.146);
          }
        }
      }
      break;
    }
    case 'gre-331':{
      // Three limestone masses. Rounded backs break into stepped cut faces.
      frame(-1.942,.253,-.458);
      carve([[-.181,.889,.725],[.207,1.134,.866],[.84,1.11,.92,-.111],[1.43,.757,.71,-.334],[1.694,.427,.423,-.43]],lime,12,.128,.685);
      post(-.115,0,1.069,1.695);
      frame(.311,-.52,.52);
      carve([[-.129,1.131,.742],[.4,1.249,.847],[.991,1.167,.895,.052],[1.372,.841,.699,.233],[1.427,.622,.425,.192],
        [1.866,.568,.39,.309],[2.064,.326,.241,.429]],cream,11,.138,.619);
      post(0,0,1.133,2.08);
      frame(1.633,.856,.462);
      carve([[-.213,.868,.736],[.345,1.227,.847],[.926,1.122,.699,.25],[1.152,.827,.613,.414],[1.271,.443,.427,.604]],'#b9ab8e',13,.105,.537);
      post(.146,0,1.12,1.237);break;
    }
    case 'gre-269':{
      // Monsieur Loyal, 8 m high in the regional inventory.
      // https://patrimoine.auvergnerhonealpes.fr/dossier/IM38001082
      const panels=[
        [.037,[[-3.316,-.128],[-.063,4.736],[1.051,3.827],[-2.641,.023]]],
        [-.293,[[2.991,-.097],[1.723,.101],[-.284,4.319],[.525,6.371]]],
        [1.412,[[-2.737,-.096],[-.551,.021],[.408,5.556],[-.662,3.827]]],
        [.342,[[-.721,3.265],[.697,4.5],[-1.634,7.962],[-1.229,5.577]]],
        [-.587,[[-.361,4.296],[2.74,7.146],[1.097,4.347],[.624,3.891]]],
        [.761,[[-.851,4.227],[-3.027,6.147],[-.191,5.326]]],
        [-.123,[[-.494,4.779],[.347,5.556],[.048,8],[-.464,7.233]]]
      ];
      for(const [t,pts] of panels){
        frame(0,0,t);
        plate(pts.map(([a,y])=>[a,y,-.064]),[0,0,.128],black,edge,graphite);
        const a=[...pts[0],.069],b=[...pts[1],.069];
        bar(a,b,.068,.104,graphite);
        for(let j=1;j<10;j++){
          const p=mix(a,b,j/10);
          beam(p,add(p,[0,0,.05]),.038,edge,.042,6);
        }
      }
      frame();post(-2.634,.11,.817,2.411);post(2.135,.636,.873,2.218);
      contact(-.227,1.406,.539,2.03,1.989,-.158);break;
    }
    case 'gre-276':{
      // Étoile polaire. Grenoble records a 23 m height and an 18 m span.
      frame(0,0,-.229);
      const red='#af4c2d',lip='#c45b36',joint='#723322';
      const hub=[.271,10.271,.173];
      for(const p of [[-8.316,.217,.538],[7.842,.217,3.478],[2.683,.217,-6.51]]){
        const q=mix(p,hub,1.165);
        girder(p,q,.72,.86,red,lip);
        // Keep the bolt plane level and seat the downhill corners in the forecourt.
        const w=1.524,d=1.549;
        let bottom=-.1295;
        for(const e of sides)for(const k of sides)bottom=Math.min(bottom,grade(p[0]+e*w/2,p[2]+k*d/2)-.02);
        block(p[0],(.2415+bottom)/2,p[2],w,.2415-bottom,d,joint);
        for(const e of sides)for(const k of sides)disk(p[0]+e*.538,p[2]+k*.541,.233,.108,.078,iron,.081,6);
        const crossbar=mix(p,hub,.428);
        beam(crossbar,[.274,21.067,.193],.031,iron,.029,6);
        contact(p[0],p[2],w,d,.2415);
        for(let j=0;j<4;j++){
          const foot=mix(p,hub,j*.075);
          post(foot[0],foot[2],.54,foot[1]+.53,foot[1]-.472);
        }
      }
      girder([.274,6.99,.193],[.274,23,.193],.591,.817,red,lip);
      for(const e of sides){
        block(.273,10.471,.169+e*.574,1.711,1.331,.096,joint);
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)beam([.275+i*.58,10.45+j*.411,.17+e*.61],[.275+i*.58,10.45+j*.411,.17+e*.706],.062,lip,.067,6);
      }
      break;
    }
    case 'gre-296':{
      // Les Trois Pics, three inverted triangular plates. The station work
      // was fabricated in 1967 and presented for the 1968 Winter Games.
      // https://calder.org/works/monumental-sculpture/trois-pics-1967/
      for(let i=0;i<3;i++){
        frame(0,0,i*tau/3+.493);
        const h=[12,10.661,9.792][i],w=[3.871,3.289,3.437][i];
        const profile=(u,t)=>{
          const x=(u-.5)*(.583+2*w*t);
          return [x,h*t-(1-u)*2.25*t**3,2.916-5.832*t+.426*cos((u-.5)*PI)*sin(PI*t)];
        };
        for(const e of sides)grid(12,23,(u,t)=>add(profile(u,t),[0,0,.046*e]),e===1?graphite:black);
        for(const u of [0,.34,.66,1]){
          tube(path(18,(_,i)=>add(profile(u,i/17),[0,0,.052])),.064,edge,false,5,23);
          for(let j=1;j<15;j++){
            const q=profile(u,j/15);
            beam(add(q,[0,0,.061]),add(q,[0,0,.155]),.046,edge,.049,6);
          }
        }
        grid(18,1,(u,v)=>add(profile(u,1),[0,0,.092*v-.046]),edge);
        for(const u of [0,1])grid(23,1,(t,v)=>add(profile(u,t),[0,0,.092*v-.046]),edge);
        block(0,.069,2.896,.923,.254,.65,graphite);
        post(0,2.86,.568,.83);contact(0,2.381,1.608,.988,2.316,0,.562);
      }
      break;
    }
    case 'gre-277':{
      // Duna. Five 3 m discs rest on edge and meet at their upper ends.
      const vein='#b37a6f',cut='#d4ab93';
      disk(0,0,-.27,.684,2.908,'#9a8680',2.906,56);
      disk(0,0,.414,.106,2.76,pink,2.76,56);
      for(let j=0;j<5;j++){
        frame(0,0,.291+tau*j/5);
        const tilt=.512;
        const at=(x,y,z)=>[x,1.896+y*cos(tilt)+z*sin(tilt),1.261-y*sin(tilt)+z*cos(tilt)];
        beam(at(0,0,-.187),at(0,0,.187),1.487,pink,1.487,64);
        for(const e of sides){
          beam(at(0,0,e*.186),at(0,0,e*.21),1.487,cut,1.461,64);
          hoop(...at(0,0,.197*e),1.478,.022,vein,-tilt,0,56);
        }
        // Keep veins within each polished circular face.
        for(let k=0;k<4;k++){
          const a=(k-1.5)*.463;
          const line=path(11,(_,i)=>{
            const x=(i-5)*.214;
            return at(x,a+.158*x+.052*cos(3*x+j*.631)+random()*.023,.213);
          });
          tube(line,.007,vein,false,4,12);
        }
        contact(0,1.673,2.193,.681,1.62,0,.52);
      }
      // Follow the stepped granite plinth at walking height.
      post(0,0,2.908,.414);post(0,0,2.76,.52,.414);
      post(0,0,1.816,3.281,.52);break;
    }
    case 'gre-271':{
      frame(0,0,.124);
      // Venet's three industrial spirals. Square rolled bars have flat facets
      // and exposed ends, with a different pitch and lean for each line.
      for(let j=0;j<3;j++){
        const ink=['#523529','#654030','#48322a'][j],phase=[-.741,1.116,2.94][j];
        const pts=path(66,(_,i)=>{
          const t=i/65,a=tau*(1.164+j*.083)*t+phase;
          const r=1.86+.286*cos(2*a+.871*j);
          return [-3.116+5.93*t+.385*sin(a)+.13*j,2.078+r*cos(a),r*sin(a)+.583*(j-1)+.423*cos(.51*a)];
        });
        const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),frames=curve.computeFrenetFrames(122,false);
        const q=(k,t)=>{const a=.726+k*PI/2;
          return curve.getPointAt(t/122).addScaledVector(frames.normals[t],.188*sin(a)).addScaledVector(frames.binormals[t],.185*cos(a)).toArray()};
        for(let k=0;k<4;k++)grid(122,1,(u,v)=>q(k+v,Math.round(122*u)),k===2?corten:ink);
        for(const k of [0,122])face(path(4,(_,i)=>q(i,k)),rust);
        // Match the rolled bar's corner radius. Sample more closely to
        // keep contact continuous around the tighter bends.
        for(let k=0;k<=65;k++){
          const q=curve.getPointAt(k/65);
          if(q.y<2.628)post(q.x,q.z,.188,q.y+.188,q.y-.188);
        }
      }
      break;
    }
    case 'gre-275':{
      // Conversation. The two wind-driven L arms share an axis. Their short
      // ends carry the pivots. Small opposing arcs preserve the upper envelope.
      frame();
      block(0,.062,0,1.564,.392,1.52,grey);
      disk(0,0,.258,.386,.436,steel,.359,22);
      disk(0,0,.626,3.717,.181,silver,.132,20);
      disk(0,0,4.272,.331,.226,iron,.238,18);
      beam([0,4.411,-.741],[0,4.411,.741],.124,iron,.126,18);
      axles=[];
      for(const e of sides){
        const z=.613*e;
        beam([0,4.411,e*.49],[0,4.411,e*.724],.243,silver,.245,18);
        const start=vertices.length/3;
        const a=[0,4.411,z],b=[e*1.986,4.411,z],q=[e*2.576,7.366,z];
        const arm=(p,q,w)=>{
          const d=vec(q).sub(vec(p)).normalize(),n=new T.Vector3(-d.y,d.x,0).multiplyScalar(w*.484).toArray();
          const line=[add(p,n),add(q,n),add(q,n.map(v=>-v)),add(p,n.map(v=>-v))];
          plate(line,[0,0,.131],silver,steel);
          bar(mix(line[0],line[3],.325),mix(line[1],line[2],.325),.018,.157,shine);
        };
        arm(a,b,.195);arm(b,q,.214);
        block(...b,.219,.202,.174,steel);
        for(let j=1;j<8;j++)block(...mix(b,q,j/8),.213,.012,.147,shine,0,-e*.191);
        axles.push([start,vertices.length/3,e]);
      }
      contact(0,0,1.564,1.52,.258);
      // Separate the flared foot, tapered shaft and bearing cap.
      post(0,0,.397,.644);
      post(0,0,.169,2.485,.626);
      post(0,0,.144,4.343,2.485);
      post(0,0,.238,4.611,4.272);break;
    }
    case 'gre-326':{
      // The central void is kept open. Two sloping shoes take the load of
      // the dark lintel and retain a clear sight line to the Chartreuse.
      frame(0,0,.194);
      const h=5,top=3.396;
      for(const e of sides){
        const a=2.249*e;
        plate([[e*1.628,h,-.416],[e*1.628,1.367,-.416],[e*2.22,-.256,-.416],[e*2.896,-.256,-.416],[e*2.896,h,-.416]],
          [0,0,.832],graphite,edge,black);
        plate([[e*1.639,1.369,-.403],[e*2.217,-.152,-.403],[e*2.031,.01,.825],[e*1.639,1.369,.416]],
          [e*.341,0,0],black,edge);
        block(a,top,-.43,1.253,.036,.042,black);
        contact(e*2.262,0,1.268,.832,h);
        // The diagonal braces project beyond the front face near the ground.
        contact(e*2.20,.617,.35,.402,.26);
        contact(e*2.10,.565,.40,.298,.53);
        contact(e*2.00,.523,.47,.214,.87);
        contact(e*1.88,.47,.45,.108,1.19);
      }
      block(0,(h+top)/2,0,3.263,h-top,.832,graphite);
      block(0,4.973,.002,5.792,.061,.863,edge);
      contact(0,0,3.272,.842,h,0,top);break;
    }
    case 'gre-273':{
      // The single square trunk parts into four forged hooks.
      const yaw=-.371,c=cos(yaw),s=sin(yaw);
      frame(0,0,yaw);
      // Fit each forged segment and its elbow separately in the trunk frame.
      function fit(start,root=false){
        if(!store)return;
        let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity,low=Infinity,high=-Infinity;
        for(let k=start;k<vertices.length;k+=3){
          const x=c*vertices[k]-s*vertices[k+2],z=s*vertices[k]+c*vertices[k+2],y=vertices[k+1];
          left=Math.min(left,x);right=Math.max(right,x);
          near=Math.min(near,z);far=Math.max(far,z);
          low=Math.min(low,y);high=Math.max(high,y);
        }
        contact((left+right)/2,(near+far)/2,right-left+.002,far-near+.002,high+.001,0,root?-Infinity:low-.001);
      }
      const rootStart=vertices.length;
      carve([[-.312,.472,.45],[.216,.481,.449],[1.768,.441,.44],[2.718,.479,.446],[2.845,.479,.442]],rust,8,.036,.156);
      fit(rootStart,true);
      const paths=[
        [[.242,2.728,.218],[.238,3.617,.234],[1.023,3.62,.259],[1.028,4.271,.239],[1.526,4.285,.258]],
        [[-.24,2.728,.212],[-.231,3.148,.222],[-1.084,3.153,.227],[-1.084,3.928,.229],[-.619,3.928,.219]],
        [[-.236,2.728,-.217],[-.234,4.339,-.236],[-.247,4.338,-.957],[-.221,4.812,-.959]],
        [[.232,2.728,-.211],[.239,3.278,-.215],[.254,3.265,-.88],[1.077,3.267,-.868],[1.066,3.796,-.88]]
      ];
      for(const [j,ps] of paths.entries()){
        for(let i=1;i<ps.length;i++){
          const q=mix(ps[i-1],ps[i],i<ps.length-1?1.038:1);
          const start=vertices.length;
          bar(ps[i-1],q,.424,.413,j%2?corten:rust);
          if(i<ps.length-1)block(...ps[i],.432,.427,.43,rust);
          fit(start);
        }
      }
      // Uneven forging streaks run with the grain of the steel.
      for(let i=0;i<26;i++){
        const x=random()*.816-.408;
        bar([x,.073,.445],[x*.9,.375+2.04*random(),.443],.004+random()*.016,.008,i%2?corten:oxidised);
      }
      break;
    }
    case 'gre-274':{
      // Broad, distinct silhouettes with planes split away at the shoulders,
      // waist and knees. Deeply cut oblique scoring catches the side light.
      frame(-.645,-.061,-.297);
      carve([[-.232,.532,.398],[.317,.574,.448],[1.221,.446,.369,.092],[1.674,.574,.405,.183],
        [2.071,.351,.328,.251],[2.372,.608,.411,.102],[2.651,.463,.374,.083],[2.713,.199,.215,.014],
        [3.063,.266,.262,.107],[3.211,.174,.149,.185]],blue,9,.167,.332);
      plate([[-.478,.234,.279],[-.494,1.643,.327],[-.196,2.326,.273],[-.066,1.46,.457]],[0,0,-.452],'#69747b',grey);
      // Keep the broad shoulder contacts below the narrower, offset heads.
      post(0,0,.611,2.73);
      post(.135,0,.307,3.211,2.69);
      frame(.723,.14,.334);
      carve([[-.17,.503,.39],[.524,.528,.462,.023],[1.04,.382,.402,.062],[1.422,.561,.515,-.038],
        [1.964,.38,.369,-.114],[2.291,.496,.413,-.185],[2.559,.318,.274,-.09],[2.631,.197,.191,-.131],
        [2.97,.291,.221,-.246],[3.039,.133,.162,-.307]],'#747d83',8,.171,.447);
      plate([[.131,.316,.472],[.504,.842,.403],[.423,2.218,.236],[.134,1.773,.379]],[0,0,-.44],blue,'#566069');
      post(-.046,0,.625,2.64);
      post(-.242,0,.318,3.039,2.60);
      for(let j=0;j<10;j++)bar([.131+j*.019,.901+j*.044,.458],[.34+j*.016,1.207+j*.039,.398],.009,.013,'#9ca1a0');
      break;
    }
    case 'gre-364':{
      // Keep the north edge clear of the mapped garden footway.
      frame();
      const corners=path(3,t=>radial(t*tau,3.587,.185));
      for(let i=0;i<3;i++){
        const a=corners[i],b=corners[(i+1)%3],turn=-Math.atan2(b[2]-a[2],b[0]-a[0]);
        for(const e of sides){
          const p=mix(a,b,e<0?.033:.514),q=mix(a,b,e<0?.482:.974),m=mix(p,q,.5);
          // Seat each sleeper on the sloping ground without moving its top.
          let bottom=-.038;
          for(const u of sides)for(const v of sides){
            const dx=u*1.388,dz=v*.243;
            bottom=Math.min(bottom,grade(m[0]+dx*cos(turn)+dz*sin(turn),m[2]-dx*sin(turn)+dz*cos(turn))-.02);
          }
          block(m[0],(.408+bottom)/2,m[2],2.776,.408-bottom,.486,rust,turn);
          block(m[0],.421,m[2],2.781,.043,.483,corten,turn);
          for(let j=0;j<9;j++){
            const pos=mix(p,q,.049+.878*random());
            block(pos[0],.444,pos[2],.084+.154*random(),.009,.179,corten,turn);
          }
          contact(m[0],m[2],2.793,.492,.459,turn);
        }
      }
      break;
    }
    case 'gre-267':{
      // Slotted slabs of pale pink aggregate with real circular apertures.
      // Alternating directions give the interlocking panels their depth.
      const aggregate='#c8ab96',bevel=.012;
      for(const [a,z,t,h,w,r,y] of [[-.811,0,0,3.375,2.629,.721,2.296],[.473,.148,PI/2,2.327,3.527,.818,1.239],
        [1.161,-.691,0,2.639,1.744,.481,1.864],[-1.513,.543,PI/2,1.737,2.226,.442,.951]]){
        frame(a,z,.212+t);
        const profile=new T.Shape();
        profile.moveTo(-w/2,-.137);profile.lineTo(-w/2,h);profile.lineTo(w/2,h);profile.lineTo(w/2,-.137);profile.closePath();
        const hole=new T.Path();
        hole.absarc(0,y,r,0,tau,false);profile.holes.push(hole);
        shape(new T.ExtrudeGeometry(profile,{depth:.191,bevelEnabled:true,bevelSize:bevel,bevelThickness:.015,bevelSegments:1,curveSegments:24}).translate(0,0,-.097),aggregate);
        contact(0,0,w+2*bevel,.223,h+bevel);
        for(const e of sides)hoop(0,y,e*.11,r+.014,.017,pink,0,0,44);
      }
      frame(0,0,.212);
      block(-.063,.597,.077,3.813,.21,1.884,aggregate);
      contact(-.063,.077,3.813,1.884,.705,0,.481);break;
    }
    case 'uga-896323':{
      // Every straight grid line terminates exactly at the spherical boundary.
      // No glass shell in between, so the interference patterns change with view.
      frame(0,0,.072);
      const r=3.038,step=.312;
      for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
        const a=i*step,b=j*step,len=Math.sqrt(Math.max(0,r*r-a*a-b*b));
        if(len<.014)continue;
        beam([a,-.063,b],[a,len,b],.022,steel,.022,6);
        if(j<0)continue;
        beam([-len,b,a],[len,b,a],.022,silver,.022,6);
        beam([a,b,-len],[a,b,len],.022,shine,.022,6);
      }
      post(0,0,r,2.01);post(0,0,2.129,3.038,2.011);break;
    }
    case 'gre-261':{
      // Three six-metre steles at the points of a triangle, in one circular bed.
      disk(0,0,-.244,.351,3.609,grey,3.609,56);
      disk(0,0,.107,.059,3.519,'#c7bcaa',3.519,56);
      frame(-1.745,.837,-.116);
      carve([[.151,.671,.512],[.824,.655,.474],[1.818,.536,.473,-.131],[2.381,.577,.528,.057],
        [3.119,.468,.377,.151],[3.812,.726,.434,.147],[4.301,.571,.372,.244],[4.866,.331,.411,.162],
        [5.049,.559,.449,.202],[5.786,.442,.387,.337],[6.167,.181,.241,.54]],lime,8,.074,.246);
      plate([[-.511,2.987,.195],[-.872,3.767,.238],[-.557,4.979,.323],[-.162,4.067,.454]],[0,0,-.673],cream,'#a69c86');
      plate([[.515,3.652,.273],[.752,3.462,.281],[1.218,4.348,.19],[.562,4.054,.29]],[0,0,-.484],lime,cream);
      // Follow each carved lower profile so walkers can pass its shallow faces.
      contact(0,0,1.38,1.10,6.167);
      frame(1.705,.856,.192);
      carve([[.135,.513,.426],[2.153,.517,.434],[2.514,.449,.39],[3.367,.462,.423],
        [4.328,.593,.391],[4.651,.341,.324],[4.771,.316,.349],[5.927,.427,.391],[6.169,.29,.324,-.087]],cream,8,.066,.173);
      for(let i=0;i<3;i++)bar([-.467,3.432+i*.21,.423],[.478,3.614+i*.21,.413],.036,.046,'#aa9b7c');
      contact(0,0,1.07,.89,6.169);
      frame(0,-1.969,-.33);
      carve([[.133,.574,.503],[1.019,.607,.486],[2.913,.442,.411],[4.784,.471,.507],[5.147,.266,.294],
        [5.792,.386,.349],[6.161,.322,.287]],'#bcae93',9,.089,.391);
      for(const e of sides){
        plate([[.168*e,2.216,-.398],[.681*e,3.137,-.366],[.799*e,4.896,-.403],[.262*e,4.237,-.39]],[0,0,.39],lime,'#9a8872');
        for(let j=0;j<4;j++)bar([e*(.351+j*.032),3.196+j*.232,-.006],[.751*e,3.634+j*.281,-.006],.021,.02,cream);
      }
      contact(0,0,1.26,1.02,6.161);frame();post(0,0,3.609,.166);break;
    }
    case 'gre-363':{
      // The wave is a solid, forward-curling stone. Each oblique cut interrupts
      // the highlights across the crest, including at grazing angles.
      frame(0,0,-.16);
      const ridge=new T.CatmullRomCurve3([[-1.336,-.123,.952],[-1.513,.486,1.035],[-1.392,1.453,1.034],
        [-.925,2.329,.981],[-.243,2.795,.847],[.762,2.873,.767],[1.442,2.531,.729],[1.713,1.89,.709],
        [1.214,2.032,.808],[.53,1.798,.914],[.634,1.122,.982],[1.295,.503,1.037],[1.291,-.143,1.031]].map(vec));
      const crest=(u,t)=>{
        const p=ridge.getPoint(t),r=1-u*u;
        return [p.x*(.873+.127*r)-u*.179,p.y*(.897+.113*r),p.z*u];
      };
      grid(22,74,(u,t)=>crest(2*u-1,t),'#898b85');
      for(const e of sides){
        const corners=[[-.663,.466,e*.971],[-.696,1.987,e*.841],[-.057,2.157,e*.767]];
        for(let j=0;j<64;j++){
          const a=crest(e,j/64),b=crest(e,(j+1)/64),q=corners[j<10||j>48?0:j<22?1:2];
          face([a,b,q],j%2?'#7c807d':'#868a82');
          if(j===10)face([a,corners[0],corners[1]],grey);
          if(j===22)face([a,corners[1],corners[2]],grey);
          if(j===49)face([a,corners[2],corners[0]],grey);
        }
      }
      for(let i=0;i<31;i++){
        const u=i/16-.94;
        tube(path(20,(_,k)=>crest(u+.02*cos(k*.567+i),.147+k*.026)),.021,i%3?'#696e6b':'#b4b5a9',false,4,22);
      }
      // Keep the footing and follow the curling lip as the back recedes.
      contact(-.139,0,2.928,1.972,1.76);
      contact(.22,0,3.1,1.63,2.25,0,1.76);
      contact(.335,0,2.61,1.55,2.62,0,2.25);
      contact(.365,0,2.03,1.42,2.8,0,2.62);
      contact(.36,0,1.48,1.02,2.943,0,2.8);break;
    }
    case 'gre-335':{
      // 9.2 × 6.8 × 8.9 m. The elbows define the small open spaces underneath.
      // https://www.didierfaustino.com/les-racines-du-mal
      frame(0,0,.186);
      const roots=[[-4.487,-.812,-2.917,-1.41,2.276],[-3.013,2.732,-2.61,.471,1.861],
        [-.849,3.264,.516,2.17,1.449],[2.374,2.751,1.215,1.618,2.525],[4.478,.471,3.056,-.312,1.452],
        [2.67,-2.679,1.64,-1.397,1.917],[-.46,-3.258,-.956,-1.583,2.151]];
      for(const [x,z,a,b,h] of roots){
        const y=grade(x,z),foot=[x,y+.073,z],elbow=[a,h,b],crown=[0,3.286,0];
        disk(x,z,y-.109,.193,.241,steel,.23,12);
        beam(foot,elbow,.119,white,.119,12);beam(elbow,crown,.122,white,.134,12);
        oval(...elbow,.143,.143,.143,white);
        beam(mix(foot,elbow,.87),mix(foot,elbow,.954),.138,silver,.14);
        beam(mix(elbow,crown,.027),mix(elbow,crown,.1),.139,silver,.139);
        for(const [p,q] of [[foot,elbow],[elbow,crown]]){
          for(let j=0;j<5;j++){
            const f=mix(p,q,j/5),g=mix(p,q,(j+1)/5),u=mix(f,g,.5);
            if(u[1]>2.51)continue;
            contact(u[0],u[2],Math.hypot(g[0]-f[0],g[2]-f[2])+.063,.237,Math.max(f[1],g[1])+.119,
              -Math.atan2(g[2]-f[2],g[0]-f[0]),Math.min(g[1],f[1])-.116);
          }
        }
      }
      disk(0,0,3.185,.327,.39,silver,.254);
      disk(0,0,3.481,5.076,.163,white,.121,14);
      disk(0,0,8.561,.242,.324,grey,.367,12);
      disk(0,0,8.803,.094,.341,'#fff3b5',.304,14);
      break;
    }
    case 'uga-897927':{
      // L'Adret. Campus inventory 105 × 226 × 115 cm.
      frame(0,0,.13);
      for(const e of sides)block(e*.613,.124,0,.372,.384,.754,'#797c7c');
      const points=[[-1.124,.423,-.356],[-.839,.516,-.55],[.987,.414,-.527],[1.129,.352,-.298],
        [1.034,.472,.542],[.156,.523,.571],[-.853,.387,.492],[-1.102,.35,.304]];
      const crown=[[-.817,.836,-.224],[.512,1.049,-.019],[.946,.923,.079],[-.622,.923,.21]];
      for(const [a,b,c] of [[0,1,0],[1,2,1],[2,3,2],[3,4,2],[4,5,3],[5,6,3],[6,7,0],[7,0,0]]){
        face([points[a],points[b],crown[c]],'#91928d');
        face([points[a],points[b],[points[b][0]*.857,.248,points[b][2]*.858],[points[a][0]*.857,.248,points[a][2]*.858]],'#767974');
      }
      for(const [a,b,c] of [[1,0,1],[2,1,2],[4,2,3],[6,3,0]])face([points[a],crown[b],crown[c]],'#a0a197');
      face(points.map(([u,,v])=>[u*.857,.248,v*.858]),"#767974");
      face(crown,'#a6a496');
      contact(0,0,2.258,1.112,1.056);break;
    }
    case 'gre-334':{
      frame(0,0,.154);
      // A central cylinder ties together the projecting tetrahedral tips.
      disk(0,0,-.147,1.779,.724,corten,.753,28);
      hoop(0,1.583,0,.769,.066,oxidised,PI/2);
      for(let i=0;i<8;i++){
        const a=tau*(i/8),p=radial(a,.719,.265),q=radial(a,.752,1.535);
        bar(p,q,.052,.055,rust);
      }
      for(const e of sides){
        const shoulder=[.386*e,1.766,.162],tip=[e*3.361,3.537+e*.37,-.891],rear=[e*1.418,1.828,-1.128],fold=[e*1.396,2.676,.612];
        plate([shoulder,fold,tip],[0,0,.091],rust,oxidised);
        plate([tip,fold,rear],[0,0,-.088],corten,rust);
        face([rear,tip,shoulder],oxidised);face([shoulder,rear,fold],corten);
        beam(shoulder,tip,.047,oxidised,.023,6);
        plate([[0,1.26,-.434],[e*.542,2.173,-.117],[e*.631,1.218,.391]],[0,.047,0],rust,corten);
      }
      const head=[-.276,3.084,.719],beak=[-.819,2.813,1.441];
      for(const e of sides)face([[.343*e,1.42,.431],head,beak],e<0?rust:oxidised);
      face([[.343,1.42,.431],[-.343,1.42,.431],beak],corten);
      post(0,0,.842,2.194);contact(0,-.086,3.72,1.229,3.788,0,1.851);break;
    }
    case 'gre-266':{
      frame(0,0,-.137);
      for(const e of sides){
        const x=e*1.067;
        carve([[-.156,.562,.669,x],[.229,.561,.642,x],[.582,.491,.617,x],[1.324,.481,.614,x-.076],
          [1.91,.495,.632,x],[2.236,.566,.682,x]],lime,12,.083,.229);
        for(let j=0;j<35;j++){
          const u=x-.439+.882*random(),z=.611-.047*Math.abs((u-x)/.449);
          const y=.164+random()*1.671;
          const h=.141+random()*.298;
          bar([u,y,z],[u+.018,y+h,z],.013,.031,j%3?'#b9ab91':cream);
        }
        contact(x,0,1.124,1.288,2.248);
      }
      carve([[2.183,1.926,.778],[2.366,2.082,.79],[2.889,2.032,.721,-.113],[3.092,1.884,.768,-.093]],cream,12,.085,.181);
      for(let j=0;j<52;j++){
        const x=-1.69+j*.0654;
        bar([x,2.368,.759],[x-.041,2.47+random()*.358,.746],.018,.041,j%3?lime:'#aea18a');
      }
      contact(0,0,4.09,1.564,3.104,0,2.185);break;
    }
    case 'gre-258':{
      // Seven two-stone assemblages, not separate stops. Vary both components
      // of each pair independently, following the mutual support of the blocks.
      const groups=[
        [-6.664,.49,.33,1.112,1.35,.827,2.053,-.262],[-3.644,-3.735,-.51,1.873,.76,1.214,1.15,.137],
        [.544,-5.661,.282,1.318,1.109,.934,1.892,.483],[5.112,-3.564,-.34,1.059,1.593,.996,1.153,-.311],
        [6.713,.711,.538,1.684,.79,1.422,1.281,-.238],[2.94,3.052,-.539,1.208,1.772,.941,1.187,.491],
        [-2.811,4.206,.849,1.361,1.117,1.122,1.823,.129]
      ];
      for(const [i,[x,z,t,w,h,b,k,off]] of groups.entries()){
        frame(x,z,t);
        const y=grade(0,0);
        carve([[y-.239,w,1.14],[y+h*.699,w,.992],[y+h-.052,w*.933,.936,.071],[y+h,w*.918,.892,.113]],'#bc8e73',9,.081,.218);
        carve([[y+h-.055,b,.871,off],[y+h+.272,b,.872,off],[y+h+k*.794,b*(i%2?.551:.825),.751,off+.202,.021,.107],
          [y+h+k,b*.673,.639,off-.022,.084,.204]],i%2?'#dbac8d':'#d6a388',10,.164,.275);
        for(let j=0;j<5;j++){
          const a=(j-2)*w*.258;
          bar([a,y+.143,.99],[a+.041,y+h*.821,1.028],.021,.042,'#ac836c');
        }
        // Fit the four carved faces at walking height in the stone's frame.
        // Each row gives the extents along +X, -X, +Z and -Z.
        const [right,left,front,back]=[
          [1.110,1.060,1.033,1.027],[1.832,1.861,1.010,.962],[1.285,1.294,1.047,1.050],
          [1.022,1.068,1.074,1.066],[1.687,1.634,1.036,1.016],[1.188,1.197,1.086,1.059],
          [1.335,1.343,1.043,1.022]
        ][i];
        contact((right-left)/2,(front-back)/2,right+left,front+back,y+h);
        contact(off,0,b*1.899,1.695,y+h+k,0,y+h-.028);
      }
      break;
    }
    case 'gre-333':{
      // Two interlocking granite crescents of the 12 m Olympic Column.
      // https://www.sammlung-lipsi.ch/fr/morice-lipsi/biographie-expositions.html
      frame(0,0,2.623);
      const granite='#838d94',cut='#a1aab0';
      block(0,.201,0,2.451,.681,2.211,grey);
      for(const e of sides){
        const x=e*.482;
        carve([[.533,.501,.89,x],[2.567,.502,.846,x],[5.734,.45,.748,x],[7.341,.537,.721,x-.134*e]],granite,8,.026,.139);
        for(const y of [2.568,4.269,5.729])block(x,y,0,.943,.031,1.676,blue);
      }
      for(const e of sides){
        const z=e*.481;
        const arc=(u,v)=>{
          const a=-.29+u*2.719;
          const r=1.128+1.109*v;
          return [e*(.16+sin(a)*r),9.076-r*cos(a)+u*1.166,z];
        };
        for(let j=0;j<13;j++){
          const p=j/13,q=(j+1)/13,pts=[arc(p,0),arc(p,1),arc(q,1),arc(q,0)];
          plate(pts.map(a=>add(a,[0,0,-.465])),[0,0,.93],granite,j%3?cut:blue);
        }
        plate([[.065*e,7.987,z-.493],[1.19*e,7.998,z-.493],[.201*e,9.207,z-.493]],[0,0,.954],granite,blue);
      }
      contact(0,0,2.438,2.19,.561);contact(0,0,1.925,1.682,7.886);break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const polished=id==='gre-287'||id==='uga-896323'||!!axles;
  const finish=new T.MeshPhongMaterial({
    vertexColors:true,side:T.DoubleSide,specular:polished?0x909fa8:0x333333,shininess:polished?68:22
  });
  const mesh=new T.Mesh(geometry,finish);
  if(axles){
    const offsets=new Float32Array(vertices.length/3);
    for(const [lo,hi,side] of axles)offsets.fill(side,lo,hi);
    geometry.setAttribute('axle',new T.BufferAttribute(offsets,1));
    const clock={value:0};
    finish.onBeforeCompile=shader=>{
      shader.uniforms.windTime=clock;
      shader.vertexShader='attribute float axle; uniform float windTime;\n'+shader.vertexShader
        .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          float breeze=windTime*.437;
          float spin=axle*(.31*sin(breeze+axle*.57)+.148*cos(breeze*1.73+axle*.925)-.138);
          mat2 revolve=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
          objectNormal.xy=revolve*objectNormal.xy;
        `)
        .replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec2 pivot=vec2(0.,4.411);
          transformed.xy=pivot+revolve*(position.xy-pivot);
        `);
    };
    mesh.onBeforeRender=()=>{clock.value=performance.now()*.001};
    geometry.boundingSphere=new T.Sphere(new T.Vector3(0,4.28,0),4.79);
  }else if(granular){
    // Vary the grain in object space and filter it out on the long approach.
    finish.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 grainPosition;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\ngrainPosition=position;');
      shader.fragmentShader='varying vec3 grainPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 fleck=floor(grainPosition*89.);
        float hashValue=fract(sin(dot(fleck,vec3(13.79,27.82,8.143)))*27385.577);
        float filterGrain=1.-smoothstep(.002,.037,length(fwidth(grainPosition)));
        diffuseColor.rgb*=1.+(hashValue-.5)*filterGrain*.396;
      `);
    };
  }else if(id==='gre-287'){
    // Camera-dependent bands suggest the terrace and sky on the polished
    // squares. Keep the frame and concrete foot in their original colours.
    finish.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(diffuseColor.b>.744){
          vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          vec3 sky=mix(vec3(.85,.92,.96),vec3(.17,.47,.83),max(0.,reflected.y));
          vec3 groundColour=vec3(.32,.359,.282)+vec3(.095)*sin(14.*reflected.x);
          float treeLine=.074+.083*sin(reflected.z*17.3+reflected.x*9.61);
          vec3 reflection=mix(groundColour,sky,smoothstep(treeLine-.04,treeLine+.024,reflected.y));
          outgoingLight=mix(outgoingLight,reflection,.86);
        }
        #include <opaque_fragment>
      `);
    };
  }
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=!axles;
  mesh.receiveShadow=true;
  parent.add(mesh);
}
