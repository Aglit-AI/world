import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Minneapolis Sculpture Garden. Local space in metres. Each reference image,
// collection entry and mapped bearing is recorded separately in civicwalkArt.
// One indexed batch per mounted work, with fixed poses for the kinetic pieces.
const {sin,cos,PI,sqrt}=Math, tau=2*PI, pair=[-1,1];
const mix=(p,q,t)=>p.map((a,j)=>a+t*(q[j]-a));
const add=(p,q)=>p.map((a,j)=>a+q[j]);
const V=p=>new T.Vector3(...p);
const limestone=0xc5bfb3,slate=0x858580,iron=0x372d2a;
export function civicwalk({id,x,z,work},ground,{parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,post,shape,face,grid,block,beam,disk,oval,tube,hoop,path}=g;
  const yaw=Number.isFinite(work.yaw)?work.yaw:Math.atan2(work.pose[0][0],work.pose[0][2]);
  frame(0,0,yaw);
  const ball=(x,y,z,a,b,c,k,t=0,p=0,n=9)=>oval(x,y,z,a,b,c,k,t,p,n);
  const rod=(p,q,r,c,end=r,n=7)=>beam(p,q,r,c,end,n);
  const wire=(pts,r,c,n=6)=>tube(pts,r,c,false,n,pts.length*2);
  function floor(a,b,w,d,h,k){
    const lo=Math.min(-.06,...pair.flatMap(i=>pair.map(j=>grade(a+i*w*.495,b+j*d*.495)-.08)));
    block(a,(h+lo)/2,b,w,h-lo,d,k);
    contact(a,b,w,d,h);
  }
  // A rectangular section, or an I section with two thin flanges.
  function bar(p,q,w,d,c,flange){
    const a=V(p),b=V(q),delta=b.clone().sub(a),h=delta.length();
    if(h<1e-5)return;
    const up=delta.normalize(),right=up.clone().cross(V(Math.abs(up.z)>.985?[1,0,0]:[0,0,1])).normalize();
    const frame=new T.Matrix4().makeBasis(right,up,right.clone().cross(up)).setPosition(a.lerp(b,.5));
    const part=(u,v,r,k)=>shape(new T.BoxGeometry(u,h,v).translate(0,0,r).applyMatrix4(frame),k);
    if(flange){
      part(.13*w,d*.84,0,c);
      for(const i of pair)part(w,.087*d,i*.456*d,flange);
    }else part(w,d,0,c);
  }
  function plate(pts,shift,c,rim=c,back=c){
    const q=pts.map(p=>add(p,shift));
    face(pts,c);face(q.slice().reverse(),back);
    for(let j=0;j<q.length;j++){
      const k=(j+1)%q.length;
      face([pts[j],pts[k],q[k],q[j]],rim);
    }
  }
  // Tapered sweeps, following an XY silhouette with a separate depth radius.
  function sweep(rows,c,n=10,steps=rows.length*2){
    const line=new T.CatmullRomCurve3(rows.map(([x,y,z])=>V([x,y,z])));
    const xs=path(steps+1,(_,j)=>{
      const t=j/steps,u=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(u));
      const f=line.getTangent(t),norm=Math.hypot(f.x,f.y)||1;
      const [, , ,r,b]=mix(rows[i],rows[i+1],u-i);
      return [line.getPoint(t),-r*f.y/norm,r*f.x/norm,b];
    });
    grid(n,steps,(u,v)=>{
      const [p,dx,dy,b]=xs[Math.round(v*steps)],a=tau*u;
      return [p.x+dx*cos(a),p.y+dy*cos(a),p.z+b*sin(a)];
    },c);
  }
  function bell(profile,c,inside,n=32){
    const arc=([y,r],u)=>[r*cos(tau*u),y,r*sin(tau*u)];
    const surface=(rows,k)=>grid(n,rows.length-1,(u,v)=>arc(rows[Math.round(v*(rows.length-1))],u),k);
    const [bottom,r]=profile[0];
    surface(profile,c);
    surface([[bottom+.037,.004],[bottom+.04,r-.092],[bottom,r-.039],[bottom,r]],inside);
  }
  switch(id){
    case 'civicwalk-8379831636':{
      // Hahn/Cock. One blue throughout, with deep folds in the flight feathers.
      const blue=0x1263d9,mid=0x1455c8,low=0x103fa8,high=0x2875ec;
      const base=3.1,white=0xf0f0eb;
      for(const i of pair){
        face([[-3.35,-.12,i*1.75],[3.35,-.12,i*1.75],[1.98,base,i*.851],[-1.98,base,i*.851]],white);
        face([[i*3.35,-.12,-1.75],[i*3.35,-.12,1.75],[i*1.98,base,.851],[i*1.98,base,-.851]],0xe1e5e6);
      }
      face([[-1.98,base,-.851],[-1.98,base,.851],[1.98,base,.851],[1.98,base,-.851]],white);
      for(let j=0;j<5;j++)contact(0,0,6.7-.548*j,3.5-.36*j,.62*(j+1),0,j===0?-Infinity:j*.62);
      for(const i of pair){
        const u=-.364+i*.127,v=i*.25;
        rod([u,base+.04,v],[u+.006,3.788,v],.064,blue,.095,8);
        rod([u+.004,3.36,v],[u+.157,3.452,v],.04,mid,.007,6);
        for(let j=-1;j<=1;j++)wire([[u+.067,3.207,v],[u,3.143,v],[u-.205,3.139,v+j*.093],[u-.344+j*.038,3.121,v+j*.151]],.032,blue);
        rod([u,3.142,v],[u+.169,3.122,v],.039,blue,.018);
        ball(u+.031,3.966,v,.265,.415,.217,mid,-.24);
      }
      sweep([[-1.348,6.973,0,.016,.016],[-1.301,6.607,0,.342,.346],[-1.205,6.046,0,.502,.475],
        [-1.035,5.468,0,.659,.574],[-.545,4.961,0,.812,.719],[.14,4.616,0,.789,.741],
        [.749,4.559,0,.652,.584],[1.152,4.929,0,.421,.431],[1.467,5.485,0,.022,.02]],blue,18,25);
      for(const i of pair){
        ball(-.029,4.896,i*.469,.985,.504,.268,blue,-.492,.089*i,13);
        for(let j=0;j<7;j++){
          const u=j*.068;
          sweep([[-.893+u,5.456,i*.461,.012,.01],[-.373+u,5.016+u*.38,i*(.735-u*.168),.122,.065],
            [.215+u,4.528+u*.65,i*(.658-u*.09),.104,.061],[.592+u,4.023+u*.612,i*.44,.014,.011]],j%3?blue:mid,7,8);
        }
        // Two ranks of high arching sickles above short, turned-under tips.
        for(let j=0;j<6;j++){
          const s=j*.086,v=i*(.083+s);
          sweep([[.59,4.48,v,.093,.042],[.974,5.447-s,v,.218,.106],[1.398,6.437-s*2.3,v,.159,.106],
            [1.816-s*.295,6.297-s*2.21,v,.111,.081],[1.985-s*.321,5.57-s*1.84,v,.088,.057],
            [1.851-s*.536,4.935-s*1.59,v,.011,.009]],j%2?mid:high,7,14);
        }
      }
      ball(-1.43,6.722,0,.389,.362,.327,blue,-.093,0,14);
      rod([-1.675,6.783,0],[-2.08,6.726,0],.119,mid,.011);
      rod([-1.677,6.708,0],[-2.008,6.69,0],.079,low,.009);
      for(const i of pair){
        ball(-1.653,6.434,i*.126,.172,.234,.109,mid,.18);
        ball(-1.504,6.612,i*.248,.181,.159,.101,high);
        ball(-1.547,6.814,i*.303,.069,.048,.039,low);
        ball(-1.566,6.83,i*.339,.023,.02,.009,high);
      }
      const crest=[[-1.809,7.152],[-1.68,7.386],[-1.543,7.48],[-1.389,7.419],[-1.22,7.316],[-1.04,7.197],[-.878,6.99]];
      for(let j=1;j<crest.length;j++){
        const [u,y]=crest[j-1],[v,h]=crest[j];
        plate([[u,6.843,.043],[u,y,.043],[(u+v)*.5,Math.min(y,h)-.107,.043],[v,6.82,.043]],[0,0,-.086],blue,high);
        ball(u,y-.033,0,.057,.052,.059,blue);
      }
      ball(-1.311,6.971,0,.491,.139,.079,blue,-.304);
      break;
    }
    case 'civicwalk-574151474':{
      // Spoonbridge. Its handle arches from the NW bank and dips at the heel.
      // Keep the mapped pond intact. The bowl is a shallow shell, not a disk.
      const silver=0xd6dde1,lip=0xf1f3f3,underside=0x98a4ac;
      const handle=[[-7.8486,.168,.031],[-7.651,.26,.741],[-7.05,.43,.947],[-5.93,.727,.858],
        [-4.281,1.162,.713],[-2.431,1.636,.635],[-1.13,1.779,.535],[.042,1.576,.475],
        [1.216,.941,.389],[2.22,.226,.331],[2.601,.128,.354],[2.992,.23,.426]];
      const curve=new T.CatmullRomCurve3(handle.map(([u,h,w])=>V([u,h,w])));
      const rows=Array.from({length:47},(_,j)=>curve.getPoint(j/46));
      grid(14,46,(u,v)=>{
        const p=rows[Math.round(v*46)],a=u*tau;
        return [p.x,p.y+.139*Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.69),p.z*cos(a)];
      },silver);
      // Sweep two mesh spans per box. Test the raised handle at torso height.
      if(store)for(let j=0;j<46;j+=2){
        const a=rows[j],b=rows[j+1],d=rows[j+2],base=offset.y+g.base;
        const [dx,,dz]=g.point((a.x+d.x)/2,0,0);
        store.add({x:x+offset.x+dx,z:z+offset.z+dz,hx:(d.x-a.x)/2,hz:Math.max(a.z,b.z,d.z),
          c:cos(yaw),s:sin(yaw),lo:base+Math.min(a.y,b.y,d.y)-.139,
          top:base+Math.max(a.y,b.y,d.y)+.139,kind:'thing',fixed:true,crossbar:true});
      }
      const bowl=(u,v,t)=>{
        const f=2*u-1,a=PI*v,w=2.0574*Math.pow(Math.max(0,sin(a)),.553)*(.925+.144*v);
        const x=2.78+5.0686*v,edge=.146+4.312*v;
        const y=edge-.768*sin(a)*(1-f*f);
        return [x,y+t,w*f];
      };
      grid(20,32,(u,v)=>bowl(u,v,0),silver);
      grid(20,32,(u,v)=>bowl(u,v,-.086),underside);
      for(const i of [0,1]){
        grid(1,32,(u,v)=>bowl(i,v,-.086*u),lip);
        tube(path(29,(_,j)=>bowl(i,j/28,-.013)),.023,lip,false,5,34);
      }
      for(let j=0;j<8;j++){
        const [u,h,v]=bowl(1,(j+.5)/8,0);
        contact(u,0,.642,2*v,h+.204,0,h-1.032);
      }
      const red=0xc5222c;
      ball(5.925,4.359,0,1.527,1.498,1.527,red,0,0,28);
      ball(5.987,5.813,.018,.242,.059,.233,0x8b191b);
      const stem=[[5.98,5.756,.019],[6.033,6.446,.014],[5.86,7.478,.012],[5.287,8.338,0],[4.433,8.806,-.013]];
      tube(stem,.149,0x26262c,false,12,25);
      rod(stem[4],[4.339,8.847,-.014],.209,0x393839,.238,14);
      rod([4.342,8.846,-.014],[4.33,8.85,-.014],.164,0x19191b,.164,14);
      post(5.925,0,1.504,5.857,2.84);
      break;
    }
    case 'civicwalk-1385583790':{
      // Flanagan's flattened ears, curved forepaws and kicked-back feet.
      const hare=0x313d3a,shine=0x4a5149;
      floor(0,0,1.905,1.905,.183,0x98978c);
      for(const t of [PI,PI/3,-PI/3]){
        const u=.737*sin(t),v=.737*cos(t);
        block(u,.347,v,.318,.33,.301,0xdad0b5,-t);
        post(u,v,.184,.512);
      }
      const profile=[[.51,.834],[.543,.824],[.571,.795],[.697,.766],[.733,.704],[.792,.637],
            [.915,.525],[1.082,.445],[1.37,.364],[1.608,.319],[1.741,.264],[1.809,.153],[1.826,.006]];
      bell(profile,0x755547,0x3a302e);
      // The raised lip clears the step probe but intersects a walker's torso.
      if(store)for(let i=1;i<profile.length;i++){
        const [lo,r]=profile[i-1],base=offset.y+g.base;
        store.add({x:x+offset.x,z:z+offset.z,r,lo:base+lo,top:base+profile[i][0],
          kind:'thing',fixed:true,crossbar:true});
      }
      sweep([[-.481,2.261,0,.029,.03],[-.292,2.187,0,.103,.114],[-.126,1.995,0,.179,.167],
        [.108,1.946,0,.153,.149],[.378,1.982,0,.103,.112],[.678,2.031,0,.131,.131],[.806,2.006,0,.067,.068]],hare,12,16);
      ball(-.321,2.276,0,.172,.113,.117,hare,.173);
      ball(-.441,2.237,0,.06,.055,.074,shine);
      ball(.659,2.148,0,.057,.094,.051,hare,.449);
      for(const i of pair){
        const z=i*.093;
        ball(-.379,2.304,z,.025,.021,.018,iron);
        sweep([[-.272,2.32,z,.02,.02],[-.049,2.38+.063*i,z,.041,.061],
          [.145,2.425+.108*i,z,.057,.073],[.259,2.453+.116*i,z,.012,.023]],shine,8,9);
        sweep([[-.215,2.107,z,.098,.063],[-.385,1.992,z,.061,.052],[-.569,2.06+.037*i,z,.044,.043],
          [-.798,2.107+.042*i,z,.038,.031],[-.994,2.063+.051*i,z,.056,.045],[-1.088,2.048+.058*i,z,.01,.014]],hare,8,11);
        sweep([[.465,2.009,z,.073,.067],[.716,2.024,z,.101,.068],[1.002,1.872+i*.034,z,.059,.049],
          [1.185,1.827+i*.041,z,.046,.034],[1.431,1.922+i*.038,z,.047,.041],[1.578,1.95+i*.069,z,.059,.049],
          [1.737,1.996+i*.097,z,.011,.019]],hare,8,14);
      }
      contact(.29,0,2.833,.42,2.478,0,1.79);
      break;
    }
    case 'civicwalk-8379831435':{
      // Martin's bell is intentionally hollow. The pivots sit inside the frame.
      const rust=0x794935,edge=0x956047,brass=0xb59a6e;
      floor(0,0,5.01,4.44,.058,limestone);
      for(const i of pair){
        const u=i*2.006;
        for(const j of pair){
          const footZ=j*1.729;
          block(u,.077,footZ,.306,.038,.282,iron);
          bar([u,.096,footZ],[u,4.132,0],.185,.185,rust);
          for(const k of pair)disk(u+.122*k,footZ,.096,.021,.017,slate,.017,6);
          // The legs lean inward. Include the head sweep under each support.
          if(store)for(let k=0;k<10;k++){
            const [dx,,dz]=g.point(u,0,footZ*(1-(k+.5)/10));
            const lo=offset.y+g.base+.096+k*.4036;
            store.add({x:x+offset.x+dx,z:z+offset.z+dz,hx:.0925,hz:.1875,
              c:cos(yaw),s:sin(yaw),lo,top:lo+.4036,kind:'thing',fixed:true,crossbar:true});
          }
        }
        block(u,4.978,0,.188,2.001,.187,rust);
        block(i*1.821,4.572,0,.16,1.083,.243,iron,0,i*.069);
        for(const a of [4.171,4.446])rod([u-.141,a,0],[u+.141,a,0],.033,slate);
        rod([i*1.808,4.726,0],[i*2.058,4.726,0],.092,slate);
      }
      block(0,5.888,0,4.199,.181,.187,rust);
      block(0,4.722,0,3.582,.234,.229,edge);
      block(0,4.538,0,.538,.132,.363,iron);
      for(let j=-2;j<=2;j++){
        const u=.083*j;
        for(const i of pair){
          rod([u*.617,4.244,i*.077],[u,4.862,i*.139],.017,iron);
          disk(u,i*.139,4.86,.042,.032,slate,.029,6);
        }
      }
      disk(0,0,4.246,.226,.194,iron,.129,12);
      bell([[3.125,.747],[3.175,.747],[3.265,.69],[3.346,.623],[3.481,.549],[3.71,.467],[4.079,.421],
            [4.166,.411],[4.22,.341],[4.252,.246],[4.27,.005]],brass,0x403526);
      for(const [y,r] of [[3.154,.754],[3.31,.657],[3.359,.615],[3.427,.588],[4.132,.422]])
        disk(0,0,y,.013,r,0x816847,r-.005,32);
      for(let j=0;j<18;j++){
        const a=j*tau/18;
        ball(.424*sin(a),4.055,.424*cos(a),.027,.043,.027,0x97805a,0,0,6);
      }
      block(0,3.881,.465,.199,.208,.024,0x8e714d);
      hoop(0,3.948,.479,.092,.013,brass,0,0,14);
      ball(0,3.888,.482,.046,.077,.019,brass);
      post(0,0,.747,4.26,3.125);
      break;
    }
    case 'civicwalk-1385583795':{
      // Arikidea. Three girders share a crown. A separate suspended assembly
      // includes the skew beam, cut plates, two cables and low wooden seat.
      const rust=0x683d30,edge=0x864f38,shadow=0x472c27,cable=0x59483e;
      const legs=[[-6.19,1.63],[3.35,5.27],[3.88,-5.118]];
      for(const [u,v] of legs){
        const y=grade(u,v),a=[u,y-.135,v],b=[u*.023,6.826,v*.049];
        bar(a,b,.404,.573,rust,edge);
        for(let j=0;j<9;j++){
          const [x0,h,z0]=mix(a,b,(j+.5)/9);
          post(x0,z0,.429,h+.433,h-.438);
        }
      }
      bar([-.62,5.999,.571],[.271,7.38,-.275],.366,.51,shadow,edge);
      const crown=[[-.298,6.45],[-.476,6.835],[-.51,7.284],[-.326,7.573],[.074,7.758],
                    [.162,7.978],[.309,8.034],[.408,7.914],[.659,7.831],[.904,7.591],
                    [.936,7.218],[.793,6.894],[.484,6.533]];
      grid(crown.length-1,1,(u,v)=>{
        const [x,y]=crown[Math.round(u*(crown.length-1))],r=v ? .715 : 1;
        return [.159+r*(x-.159),6.381+r*(y-6.381),-.031+x*.08];
      },edge);
      hoop(.277,7.91,.004,.054,.026,shadow,0,0,14);
      bar([-2.317,4.361,.926],[1.979,4.403,-1.283],.432,.457,shadow,edge);
      bar([-4.825,7.924,.888],[-.392,5.416,.536],.389,.448,rust,shadow);
      bar([-2.267,2.312,1.035],[-.4,5.604,.426],.424,.487,shadow,edge);
      bar([-1.899,3.964,1.051],[6.53,3.913,-.167],.436,.404,rust,edge);
      for(const [u,y,z0,a,h,b] of [[-.319,7.079,.47,-.423,5.456,.531],[.206,6.379,-.469,-1.264,3.979,-.648],
                                [1.776,4.703,1.576,2.477,3.991,.415],[-1.105,3.904,.647,-1.173,4.374,.606]]){
        rod([u,y,z0],[a,h,b],.021,cable);
        hoop(u,y,z0,.073,.02,shadow,0,0,11);
        hoop(a,h,b,.084,.023,shadow,0,0,11);
      }
      hoop(2.509,3.96,.407,.415,.066,rust,0,1.286,20);
      for(const i of pair){
        plate([[-2.936,4.489,.896*i],[-2.416,4.643,.992*i],[-1.532,4.487,.887*i],
               [-1.287,3.389,.932*i],[-2.289,3.328,.964*i]],[0,0,.057*i],i>0?rust:shadow,edge);
        for(let j=0;j<4;j++)rod([-2.45+j*.143,3.73+j*.122,.909*i],[-2.45+j*.143,3.73+j*.122,1.046*i],.039,iron,.039,6);
      }
      floor(.4,-.19,2.541,1.723,.033,slate);
      disk(.4,-.19,.034,.31,.083,shadow,.077,9);
      for(let i=-2;i<=2;i++)block(.4,.384,-.19+i*.191,1.896,.091,.178,i%2?0x85502c:0x97663d);
      for(const i of pair)block(.4+i*.714,.307,-.19,.089,.076,.971,iron);
      contact(.4,-.19,1.893,.943,.427);
      break;
    }
    case 'civicwalk-1385583815':{
      // Twenty-one courses. Use quads for the contrasting joints instead of
      // hundreds of individual box meshes with invisible interior faces.
      const siteX=x,siteZ=z;
      const unit=.6096,h=.2032,stone=0xabaeac,grout=0x777976;
      function run(x,z,w,d,y0,y1,vertical){
        const h0=y0*h,h1=y1*h;
        block(x,(h1+h0)*.5,z,w,h1-h0,d,stone);
        for(const i of pair){
          const half=(vertical?d:w)/2;
          const pt=(a,y)=>vertical?[x+i*(w/2+.001),y,z+a]:[x+a,y,z+i*(d/2+.001)];
          const stripe=(a,b,u,v)=>face([pt(a,u),pt(b,u),pt(b,v),pt(a,v)],grout);
          for(let j=y0;j<y1;j++){
            if(j>0)stripe(-half,half,j*h,j*h+.009);
            const step=2*h;
            for(let a=-half+(j%2 ? .5 : 1)*step;a<half-.01;a+=step)stripe(a-.004,a+.004,j*h+.008,(j+1)*h);
          }
        }
      }
      for(const t of [false,true]){
        const rect=(u,n,a,b)=>{
          const x=t?0:u,z=t?u:0,w=t?unit:n*unit,d=t?n*unit:unit;
          run(x,z,w,d,a,b,t);
          // Match each masonry run, leaving the twelve window slots clear.
          if(a<18)contact(x,z,w,d,b*h);
          else if(store){
            // Check head clearance under the lintels during jumps.
            const [dx,,dz]=g.point(x,0,z),base=offset.y+g.base;
            store.add({x:siteX+offset.x+dx,z:siteZ+offset.z+dz,hx:w/2,hz:d/2,
              c:cos(yaw),s:sin(yaw),lo:base+a*h,top:base+b*h,kind:'thing',fixed:true,crossbar:true});
          }
          if(a===0){
            const low=Math.min(-.035,grade(x,z)-.055);
            block(x,low/2,z,w,-low,d,stone);
          }
        };
        for(const side of pair){
          rect(side*3.5*unit,6,0,3);
          rect(side*3.5*unit,6,18,21);
          for(let k=1;k<=3;k++)rect(side*2*k*unit,1,3,18);
        }
      }
      contact(0,0,unit,unit,21*h);
      block(0,2.0736,0,unit,4.3872,unit,stone);
      for(const t of [false,true])for(const i of pair)for(let j=1;j<21;j++){
        const pt=(u,v)=>t?[i*.306,v,u]:[u,v,i*.306];
        face([pt(-.305,j*h),pt(.305,j*h),pt(.305,j*h+.009),pt(-.305,j*h+.009)],grout);
      }
      break;
    }
    case 'civicwalk-2178788355':{
      const granite=0xc69f86,red=0x774535,patina=0x513428;
      floor(0,0,2.6416,.7112,.072,0xa88774);
      block(0,.432,0,2.6416,.06945,.7112,granite);
      const quartz=[0x936f60,0x926c5e,0xe0b394,0xab826f,0xe5bfa5];
      for(let j=0;j<29;j++){
        const u=-1.464+.098*j;
        const pts=path(12,v=>{
          const x=Math.max(-1.319,Math.min(1.319,u+.308*v+.083*sin(v*6+u*4)+.023*cos(17*v+j)));
          return [x,.4673,v*.766-.351];
        });
        for(let n=1;n<pts.length;n++){
          const a=pts[n-1],b=pts[n],dx=.005+.009*(1+sin(j*5+n));
          const edge=([x,y,z])=>[Math.min(x+dx,1.3208),y,z];
          face([a,b,edge(b),edge(a)],quartz[(n+2*j)%5]);
        }
      }
      // Six separate crystal profiles, extruded through the depth of the bench.
      function crystal(mid,paths,lift=0){
        const at=([a,b],z)=>[mid+a,.072+lift+b,z];
        for(const line of paths)for(let j=1;j<line.length;j++){
          const a=line[j-1],b=line[j];
          const t=Math.atan2(b[1]-a[1],b[0]-a[0]),r=.012;
          const plus=([x,y],s)=>[x-s*r*sin(t),y+s*r*cos(t)];
          plate([at(plus(a,-1),.277),at(plus(a,1),.277),at(plus(b,1),.277),at(plus(b,-1),.277)],
                [0,0,-.554],red,patina);
        }
      }
      const diamond=[[-.07,.006],[0,.205],[.07,.006],[.133,.166],[.089,.316],[-.087,.316],[-.131,.173],[-.07,.006]];
      const stem=[[0,.002],[0,.321]],branch=[[-.085,.094],[0,.188],[.083,.094]];
      crystal(-1.09,[[[-.062,.004],[-.085,.201],[-.036,.318],[.04,.318],[.083,.203],[.062,.004],[0,.082],[-.062,.004]],[[0,.081],[0,.31]],branch]);
      crystal(-.74,[diamond,[[-.085,.316],[0,.025],[.089,.316]]]);
      crystal(-.202,[diamond,[[-.09,.317],[0,.034],[.075,.198],[.128,.086]],[[.073,.197],[.048,.281]]]);
      crystal(.174,[[[-.121,.006],[-.121,.142],[0,.318],[.12,.141],[.12,.009],[0,.108],[-.121,.006]],stem,branch]);
      block(.607,.113,0,.327,.082,.551,0xb08a75);
      crystal(.607,[[[-.157,.104],[-.114,.227],[.109,.227],[.156,.097],[.081,.107],[.101,.021],[0,.094],[-.09,.019],[-.071,.105],[-.157,.104]],
        [[-.071,.105],[0,.228],[.081,.107]],[[0,.094],[0,.229]]],.082);
      crystal(1.064,[[[-.078,.005],[-.078,.181],[.049,.321],[.109,.321],[.07,.204],[.07,.003],[0,.085],[-.078,.005]],stem,branch]);
      contact(0,0,2.6416,.7112,.466725);
      break;
    }
    case 'civicwalk-8379831761':{
      const black=0x303338,red=0xe5392c,blue=0x16458e,gold=0xf1c229,steel=0x9c9c92;
      floor(0,0,3.166,2.865,.058,slate);
      const neck=[0,3.861,0],feet=[[-1.087,.121,.291],[.032,.168,.816],[1.068,.121,.226],[.017,.121,-.973]];
      for(let j=0;j<feet.length;j++){
        const a=feet[j],b=feet[(j+1)%4];
        face([a,b,neck],j%2?black:0x24262b);
        rod(a,neck,.031,black,.02,6);
        block(a[0],.105,a[2],.146,.099,.177,black);
        for(let k=1;k<25;k++){
          const [u,y,v]=mix(a,neck,k/25);
          rod([u-.036,y,v],[u+.037,y,v],.019,0x15191f,.018,5);
        }
      }
      disk(0,0,3.812,1.531,.043,black,.039,9);
      for(let j=0;j<4;j++){
        const t=PI*j*.5+.22;
        grid(2,16,(v,u)=>{
          const r=v*.381*Math.pow(Math.max(0,sin(PI*u)),.788);
          return [r*sin(t+u*.391),3.866+1.212*u,r*cos(t+u*.391)];
        },j===1?gold:blue);
      }
      const bow=path(19,(_,i)=>{const u=i/9-1;return [u*2.396,5.365-.241*u*u,.014]});
      for(let i=1;i<bow.length;i++)bar(bow[i-1],bow[i],.074,.072,steel);
      const pivot=(p,h,dz=0)=>{
        rod(p,add(p,[0,-h,dz]),.023,iron);
        hoop(p[0],p[1]-h*.59,p[2],.053,.011,steel,0,0,9);
      };
      pivot([-2.396,5.124,.014],.225,.019);pivot([2.396,5.124,.014],.186);
      rod([-2.865,4.934,0],[-1.711,4.849,.081],.017,iron);
      rod([1.321,4.463,.253],[4.298,5.916,-.341],.019,iron);
      pivot([-2.853,4.939,0],.19,-.048);
      rod([-3.658,5.13,.182],[-2.315,4.494,-.201],.012,iron);
      function fin(points,c){
        const edges=path(points.length,(_,i)=>mix(points[i],points[(i+1)%points.length],.5));
        const perimeter=[];
        for(let j=0;j<points.length;j++){
          const a=edges[(j+points.length-1)%points.length],b=points[j],d=edges[j];
          for(const t of [0,.25,.5,.75])perimeter.push(mix(mix(a,b,t),mix(b,d,t),t));
        }
        plate(perimeter,[0,0,-.019],c,iron);
      }
      fin([[.789,4.523,.305],[1.491,4.895,.21],[1.941,4.218,.144],[1.099,3.785,.277]],red);
      fin([[3.245,5.388,-.112],[3.851,5.954,-.133],[4.458,5.992,-.383],[3.946,5.539,-.456]],red);
      fin([[-2.074,4.959,.102],[-1.37,5.281,.091],[-1.171,4.226,.039],[-1.88,4.427,.057]],black);
      fin([[-3.763,5.394,.218],[-3.405,5.02,.134],[-3.814,4.918,.271]],red);
      fin([[-2.656,4.584,-.171],[-2.018,4.623,-.158],[-2.387,3.962,-.245]],red);
      contact(0,0,2.167,1.788,3.865);
      break;
    }
    case 'civicwalk-1385583768':{
      // The two arcs bow in, preserving the 40 in transverse chord of each.
      const h=5.4864;
      for(const side of pair){
        const p=(u,v,r)=>{
          const t=v*2-1,x=.791+.211*t*t+.034*v;
          return [side*(x+1.016*(u-.5)),v*h,r*.05715];
        };
        for(const k of pair){
          grid(1,26,(u,v)=>p(u,v,k),0x332e31);
          grid(1,26,(u,v)=>p((k+1)/2,v,u*2-1),0x42393a);
        }
        for(const v of [0,1])face([p(0,v,-1),p(1,v,-1),p(1,v,1),p(0,v,1)],0x3d3538);
        const u=side*1.002,lo=Math.min(-.04,grade(u,0)-.08);
        block(u,lo/2,0,1.016,-lo,.1143,0x332e31);
        // Sweep each band across its mesh rows. Keep the base above step height.
        if(store)for(let i=1;i<13;i++){
          const centers=(i===1?[-2,-1,0,1,2]:[0,1,2]).map(j=>p(.5,(2*i+j)/26,0)[0]);
          const left=Math.min(...centers),right=Math.max(...centers);
          const [dx,,dz]=g.point((left+right)/2,0,0);
          const base=offset.y+g.base;
          store.add({x:x+offset.x+dx,z:z+offset.z+dz,hx:.51+(right-left)/2,hz:.059,
            c:cos(yaw),s:sin(yaw),lo:i===1?-Infinity:base+h*i/13,top:base+h*(i+1)/13,
            kind:'thing',fixed:true,crossbar:true});
        }
      }
      break;
    }
    case 'civicwalk-1385583794':{
      // Five separate freestanding plates, two edge-on. The poles are down
      // in the turf. Vary the weathering along each broad face and its edge.
      const rust=[0x794b39,0x663f32,0x835343,0x704335,0x82533d];
      const panels=[
        [-3.304,.683,-1.742,-1.194,-.175,-.169],
        [-1.751,-1.203,-1.356,1.197,.118,-.021],
        [-1.328,1.199,1.096,1.128,.325,.033],
        [1.181,1.103,1.367,-1.333,.117,.091],
        [1.365,-1.33,3.264,.172,.205,-.204]
      ];
      for(const [j,[a,b,c,d,s,t]] of panels.entries()){
        const w=Math.hypot(c-a,d-b),theta=Math.atan2(b-d,c-a);
        const dx=.036*sin(theta),dz=.036*cos(theta),bottom=Math.min(-.036,grade(a,b)-.043,grade(c,d)-.043);
        const pt=(u,v,k)=>[a+(c-a)*u+v*s+k*dx,bottom+(2.4384-bottom)*v,b+(d-b)*u+v*t+k*dz];
        plate([pt(0,0,1),pt(1,0,1),pt(1,1,1),pt(0,1,1)],[-2*dx,0,-2*dz],rust[j],0x462d27);
        for(const i of pair)for(let n=0;n<23;n++){
          const u=.027+((n*103+j*7)%79)/85,v=.143+(n*41+j*7)%59/75;
          const du=.0017+.003*(1+sin(n)),dv=.008+.018*(1+cos(n*9));
          face([pt(u-du,v,i*1.009),pt(u,v+dv,i*1.009),pt(u+du,v,i*1.009),pt(u,v-dv,i*1.009)],n%5?rust[(j+1)%5]:0x965d42);
        }
        // Sweep each band over its lean. Upper bands must stop the torso
        // even when the player's feet clear the lower edge.
        if(store){
          const n=6,angle=yaw+theta;
          const hx=w/2+Math.abs(s*cos(theta)-t*sin(theta))/(2*n);
          const hz=.036+Math.abs(s*sin(theta)+t*cos(theta))/(2*n);
          for(let k=0;k<n;k++){
            const [u,,v]=g.point(...pt(.5,(k+.5)/n,0));
            const level=i=>offset.y+g.base+bottom+(2.4384-bottom)*i/n;
            store.add({x:x+offset.x+u,z:z+offset.z+v,hx,hz,c:cos(angle),s:sin(angle),
              lo:k?level(k):-Infinity,top:level(k+1),kind:'thing',fixed:true,crossbar:true});
          }
        }
      }
      for(const i of pair){
        const a=[-1.697*i,.017,1.482*i],b=[1.641*i,.017,2.599*i];
        rod(a,b,.133,0x734839,.133,14);
        const t=Math.atan2(a[2]-b[2],b[0]-a[0]);
        contact(0,2.04*i,3.523,.264,.148,t);
        for(const [s,p] of [[1,b],[-1,a]])rod(p,add(p,[.004*i*s,0,.0013*i*s]),.112,0x402924,.112,14);
      }
      break;
    }
    case 'civicwalk-1385583806':{
      // Amaryllis. Two angular solids meet along the sloping side of the
      // central notch. The small differences in black let the facets read
      // against one another in the Journal's diffuse light.
      const ink=0x222329,glint=0x393b42,shadow=0x191b1e;
      floor(0,0,2.68,3.884,.054,limestone);
      const a=[-1.143,.054,1.753],b=[-.042,.054,1.753],c=[1.141,.054,.114],
            d=[1.141,1.185,-1.323],e=[-.028,1.185,-.018],f=[-1.143,1.185,1.753];
      const g0=[-1.143,.054,-.031],p=[-1.143,1.185,-.035];
      face([a,b,e,f],glint);
      face([b,c,d,e],ink);
      face([a,g0,p,f],shadow);
      face([f,e,d,p],0x494b50);
      face([p,d,c,g0],ink);
      face([a,g0,c,b],shadow);
      const l=[-.721,2.331,.008],m=[-.991,3.5052,.113],
            n=[.18,3.5052,-1.225],r=[.44,2.331,-1.7526],s=[-.77,2.331,-1.461];
      face([e,d,n,l],ink);
      face([l,n,m],glint);
      face([n,d,r],shadow);
      face([m,n,r,s],ink);
      face([m,s,l],glint);
      face([d,e,s,r],shadow);
      face([s,e,l],ink);
      contact(0,.475,2.286,2.552,1.185);
      contact(0,-.604,2.225,1.858,2.377,0,1.181);
      contact(-.296,-.658,1.44,1.883,3.5052,0,2.375);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x383839,shininess:39});
  reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
