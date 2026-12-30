import * as T from 'three';
import {sculpture} from './artGeometry.js';
import {round as rockSolid} from '../../../mechanics/climb/solids.js';

// Sculptural studies in World metres. See magueyArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function maguey({id,x,z,work,outlineOnly=false},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1],iron='#45515a';
  const rust='#90442a',corten='#653626',lightRust='#b66135';
  const cream='#e1d4ba',grey='#92908b';
  const graphite='#35383b';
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

  const darkBronze='#433228',bronze='#73513a',gold='#d9a452',patina='#385348',verdigris='#5b786b';
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270',water='#518898',foam='#b1dce0';
  const around=(n,fn)=>{for(let j=0;j<n;j++)fn(tau*j/n,j)};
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
  // A low-facet cross-section for small figurative details.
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
  const blue='#1c4880', cobalt='#183767',orange='#ee7125',yellow='#ffd742';
  // Side-on sculptures use a cross section through XY. The open bands
  // model actual through-holes, keeping both faces visible from the walk.
  function band(a,h,b,w,r,th,depth,c,n=40,tilt=0){
    const point=(u,i)=>{
      const t=u*tau,x=(w-i*th)*cos(t),y=(r-i*th)*sin(t);
      return [a+x*cos(tilt)-y*sin(tilt),h+x*sin(tilt)+y*cos(tilt),b];
    };
    for(let i=0;i<n;i++)plate([point(i/n,0),point((i+1)/n,0),point((i+1)/n,1),point(i/n,1)],[0,0,depth],c,c);
  }
  const prism=(foot,top,c)=>{
    face(foot,c);face(top.slice().reverse(),c);
    for(let j=0;j<foot.length;j++){
      const next=(j+1)%foot.length;
      face([foot[j],foot[next],top[next],top[j]],c);
    }
  };
  const marine='#44685f',polished='#aa8048',seaDark='#324d48',aqua='#57897b';
  // Profiles and undercuts for the coastal bronzes.
  function pinion(x,y,z,s,ink){
    const p=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
    plate([p(-.306,-.072,-.012),p(-.129,-.244,-.045),p(.225,-.164,-.123),p(.315,.156,-.024),p(-.242,.204,.065)],[0,.017*s,.091*s],ink,seaDark);
    bar(p(-.251,.024,.064),p(.221,.041,.047),s*.017,s*.023,bronze);
  }
  function torso(hip,neck,r,col){
    const mid=mix(hip,neck,.59);
    beam(hip,mid,r*.79,col,r*.944,12);
    beam(mid,neck,r*.947,col,r*.638,12);
    oval(...hip,r*.889,r*.753,r*.734,col,0,0,10);
    oval(...mix(hip,neck,.818),r*1.181,r*.667,r*.678,col,0,0,10);
  }
  function palm(p,s,col){
    oval(...p,s*.624,s*.241,s*.667,col,0,0,8);
    for(let j=-1;j<=2;j++)bar(add(p,[s*j*.216,0,.009]),add(p,[s*j*.246,s*.131,s*(.784-.103*Math.abs(j))]),s*.152,s*.137,col);
  }
  function horseHead(p,s,ink,turn=1){
    const u=(a,b,d)=>[p[0]+a*s*turn,p[1]+b*s,p[2]+d*s];
    oval(...p,.244*s,.265*s,.139*s,ink,turn*.475,0,12);
    const nose=u(.368,-.249,0);
    beam(u(.016,.009,0),nose,.172*s,ink,.118*s,11);
    oval(...nose,.137*s,.126*s,.114*s,ink,0,0,10);
    for(let k of sides){
      beam(u(-.13,.151,k*.057),u(-.127,.372,k*.136),s*.067,ink,s*.016,7);
      oval(...u(.123,.058,.123*k),s*.034,s*.026,s*.033,polished,0,0,7);
      oval(...u(.41,-.229,.103*k),s*.033,s*.02,s*.021,seaDark,0,0,6);
    }
  }
  switch(id){
    case 'maguey-4143247400':{
      // UNAM 0325024, PDF p.79: twenty 4 m steel squares over 15 m.
      // Quarter turn and bearing fit from Bestiario geométrico (UNAM)
      // and Conoce CU, Paseo de las Esculturas (2018). Outdoor work.
      frame(0,0,-.146);
      const stops=['#f8ce16','#ffb913','#ff9913','#f2841b','#eb6e1b','#e45b1d','#db4620','#d43221','#cf2620','#bb231e'];
      // The yellow portal casts a warm reflected edge on the inside
      // flanges. Keep the section, supports, clear span and yaw unchanged.
      const lip=stops.map(hex=>new T.Color(hex).lerp(new T.Color('#ffdc76'),.16));
      const web=stops.map(hex=>new T.Color(hex).multiplyScalar(.77));
      // Closed I section (radius, depth). Each radius runs to its own
      // mitre. No overlapping flange ends or daylight behind the web.
      const outer=2,inner=1.8535,depth=.105;
      const section=[
        [outer,depth],[outer,.067],[1.986,.067],[1.986,-.067],
        [outer,-.067],[outer,-depth],[inner,-depth],[inner,-.067],
        [1.878,-.067],[1.878,.067],[inner,.067],[inner,depth]
      ];
      const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
      const run=15-2*depth,slab=.115;
      // Sample both edges so the low footing reaches the volcanic grade
      // without leveling the surrounding path or adding an indoor floor.
      let bottom=-.12;
      for(const k of sides)for(let i=0;i<=10;i++)
        bottom=Math.min(bottom,grade(k*1.34,7.5-1.5*i)-.08);
      block(0,(slab+bottom)/2,0,2.68,slab-bottom,15,shade);
      contact(0,0,2.68,15,slab,0,bottom);
      for(let j=0;j<20;j++){
        const u=j/19,angle=u*PI/2,c=cos(angle),s=sin(angle),z=(.5-u)*run;
        const h=.258+outer*(s+c),ink=stops[Math.floor(j/2)];
        const p=(a,b,d)=>[a*c-b*s,h+b*c+a*s,z+d];
        const rings=section.map(([r,d])=>corners.map(([a,b])=>p(a*r,b*r,d)));
        for(let i=0;i<rings.length;i++){
          const row=rings[i],next=rings[(i+1)%rings.length];
          const tint=i===2||i===8?web[j>>1]:i===5||i===11?lip[j>>1]:ink;
          for(let k=0;k<4;k++){
            const t=(k+1)%4;
            face([row[k],row[t],next[t],next[k]],tint);
          }
        }
        // Intersect the two lower edges with each concrete bearing.
        // A vertex can fall inside a seat, so split the sloping top there.
        const low=x=>h+Math.max((s*x-outer)/Math.max(c,1e-8),
          (-c*x-outer)/Math.max(s,1e-8));
        const corner=outer*(s-c);
        for(const k of sides){
          const left=k*1.14-.15,right=k*1.14+.15;
          const xs=corner>left&&corner<right?[left,corner,right]:[left,right];
          for(let i=1;i<xs.length;i++){
            const a=xs[i-1],b=xs[i],ya=low(a),yb=low(b);
            const side=d=>[[a,slab,z+d],[b,slab,z+d],[b,yb,z+d],[a,ya,z+d]];
            const front=side(depth),back=side(-depth);
            face(front,shade);face(back.slice().reverse(),shade);
            if(i===1)face([back[0],front[0],front[3],back[3]],grey);
            if(i===xs.length-1)face([front[1],back[1],back[2],front[2]],grey);
            face([front[3],front[2],back[2],back[3]],shade);
          }
          contact(k*1.14,z,.3,depth*2,low(k*1.14),0,slab);
        }
        // Follow the inclined sides instead of a fixed pair of invisible
        // posts at ±1.804 m. Keep contacts off the centre of the aperture.
        const radius=(outer+inner)/2;
        for(let i=0;i<4;i++){
          const edge=([a,b])=>p(a*radius,b*radius,0);
          const [ax,ay]=edge(corners[i]),[bx,by]=edge(corners[(i+1)%4]);
          const dx=bx-ax,dy=by-ay,length=2*radius;
          const count=Math.max(1,Math.ceil(Math.abs(dx)/.62));
          const width=Math.abs(dx)/count+.15*Math.abs(dy)/length;
          const halfHeight=(Math.abs(dy)/count+.15*Math.abs(dx)/length)/2;
          for(let n=0;n<count;n++){
            const t=(n+.5)/count,x=ax+t*dx,y=ay+t*dy;
            if(Math.abs(x)<.9||y-halfHeight>3.64)continue;
            contact(x,z,width,2*depth,y+halfHeight,0,y-halfHeight);
          }
        }
      }
      break;
    }
    case 'maguey-4143247396':{
      frame(0,0,-2.142);
      const crimson='#bc2226',flank='#e03532';
      slab(0,0,6.045,4.115,.229,'#47637b');
      for(const [a,b,yaw,dx,dz] of [[-2.05,.43,.04,-.24,.59],[-1.17,-1.14,.99,-.319,-.31],[.047,.814,1.854,.059,.7],[1.115,-.976,3.33,.29,-.443],[2.091,.699,4.384,.31,.569]]){
        const pts=path(3,t=>[a+.84*sin(t*tau+yaw),.218,b+.84*cos(t*tau+yaw)]);
        const tip=[a+dx,12,b+dz];
        for(let k=0;k<3;k++){
          const p=pts[k],q=pts[(k+1)%3];
          bar(p,tip,.102,.116,crimson);
          for(let j=0;j<32;j++){
            const v=(j+.29)/32;
            bar(mix(p,tip,v),mix(q,tip,v),.171,.067,k===1?flank:crimson);
          }
        }
        post(a,b,.643,10.89);
      }
      break;
    }
    case 'maguey-4143247395':{
      frame(0,0,2.93);
      const ochre='#e26829',tangerine='#ec7b2d';
      // Five bisected volumes, exposing the diagonal cuts as full planes.
      const wing=(p,q,r,d,col)=>prism([p,q,r],[add(p,d),add(q,d),add(r,d)],col);
      wing([-3.212,-.14,-1.673],[-.134,1.048,-1.672],[-1.426,4.121,-1.662],[.039,0,3.274],ochre);
      // Seat the return edge on the rising half cube, including from the rear.
      wing([-3.812,2.369,-2.706],[-1.006,4.097,-2.659],[-2.732,6.892,-2.628],[.027,.067,3.389],tangerine);
      wing([-5.756,6.489,-2.617],[-2.44,6.869,-2.599],[-2.049,3.54,-2.597],[.049,.075,3.408],ochre);
      wing([-.444,1.013,-1.67],[3.103,-.096,-1.69],[4.198,3.48,-1.787],[.055,.04,3.601],tangerine);
      wing([.715,2.018,-.173],[4.223,6.401,-.118],[6.923,2.217,-.165],[.002,1.589,3.574],ochre);
      contact(-1.721,0,2.792,3.236,2.574);contact(2.014,.074,3.162,3.561,2.335);
      break;
    }
    case 'maguey-4143247397':{
      frame(0,0,-1.393);
      const cast='#979186',lit='#b0a896';
      for(const k of sides){
        const points=[[k*2.355,-.173,-1.895],[k*2.424,-.183,1.948],[k*.237,-.179,.337]];
        prism(points,points.map(([a,h,b])=>[a*.806,3.556,b*.764]),cast);
        contact(1.587*k,0,1.45,2.81,3.884);
      }
      block(0,3.905,0,5,.803,3.427,lit);
      const p=[[-1.847,4.236],[-.166,4.236],[-.534,9.947],[-1.056,10]];
      relief(p,-1.308,1.572,cast);
      relief([[.202,4.22],[2.164,4.22],[1.389,8.995],[.732,9.404]],-.446,1.688,lit);
      // Short casting seams break the two broad exposed end faces.
      for(let k of sides)for(let j=0;j<4;j++)block((j-1.5)*1.011,3.906,k*1.715,.009,.799,.009,j%2?cast:grey);
      break;
    }
    case 'maguey-4478203257':{
      frame(0,0,-2.978);
      const ink='#1b4279',edge='#235c91';
      const nodes=[[-2.817,-.189,.319],[-2.256,3.318,-1.303],[.306,2.408,-1.721],[2.822,-.157,-.016],
        [2.733,4.874,.817],[1.644,7.961,-1.571],[-.216,9.984,-.609],[-1.606,7.162,.637]];
      const fronts=[[-1.626,1.546,2.654],[-.685,3.801,1.456],[.979,2.677,2.287],
        [1.494,2.235,2.731],[1.269,5.511,2.068],[.384,7.393,.76],[-.864,8.463,.799],[-1.714,6.603,.802]];
      for(let j=0;j<7;j++){
        const a=nodes[j],b=nodes[j+1],p=fronts[j],q=fronts[j+1];
        plate([a,b,p],[.087,.095,-.133],j%2?ink:blue,cobalt);
        plate([b,q,p],[.087,.095,-.133],j%2?blue:edge,cobalt);
      }
      plate([nodes[1],[-2.903,4.177,-2.392],[-2.748,5.86,-1.876],fronts[1]],[.126,0,-.137],ink,edge);
      plate([fronts[1],[-2.765,5.831,-1.85],[-2.023,4.468,1.811]],[.163,.043,-.062],blue,ink);
      for(let k of sides)contact(k*2.114,.742,1.191,2.682,2.422);
      break;
    }
    case 'maguey-4143247399':{
      frame(0,0,3.044);
      const coal='#323634',light='#88847e',hot='#dd402a';
      slab(0,0,2.159,2.059,.262);
      band(-.232,3.078,-.581,.581,.917,.193,.374,coal,34,-.261);
      for(let k of sides)bar([k*.673,.194,-.412],[-.232+k*.414,2.711,-.418],.212,.322,coal);
      bar([-.937,.344,.223],[.773,3.556,-.223],.121,.159,light);
      bar([.923,.245,.346],[-.713,2.237,.669],.194,.126,graphite);
      bar([.954,2.276,.601],[-.967,1.316,-.466],.141,.139,iron);
      prism([[-.348,1.23,-.518],[.451,1.346,-.448],[.028,2.347,-.317]],
        [[-.348,1.238,.936],[.451,1.35,.865],[.028,2.353,.684]],hot);
      band(.525,2.477,-.043,.396,.539,.072,.13,orange,24,.566);
      contact(0,0,1.509,1.405,3.659);
      break;
    }
    case 'maguey-4158677143':{
      frame(0,0,-.154);
      const steelBlack='#39383a',silk='#4e4d50';
      slab(0,0,5.733,4.446,.157,shade);
      pedestal([[.148,5.273,4.012,.156,white],[.299,4.782,3.528,.179,alabaster],[.471,4.315,3.015,.179,shade]]);
      prism([[-1.033,.601,.771],[1.301,.601,.092],[-.881,.601,-.974]],
        [[-.237,17.971,.188],[.087,18,.112],[-.171,17.947,-.162]],steelBlack);
      for(const k of sides){
        const z=k*.343;
        band(k*1.283,10.969,z-.158,1.189,2.188,.431,.491,steelBlack,36,-k*.518);
        band(k*1.015,13.953,z-.141,.947,1.766,.324,.432,silk,36,-k*.497);
        relief([[0,8.806],[2.156*k,9.76],[.334*k,9.651],[.082*k,15.02]],z-.16,.322,steelBlack);
        bar([0,13.157,z],[1.913*k,16.171,z],.14,.215,silk);
      }
      contact(0,0,5.273,4.012,.304);
      contact(0,0,4.782,3.528,.478);
      contact(0,0,4.315,3.015,.650);
      post(0,0,1.047,11.81);
      break;
    }
    case 'maguey-368811117':{
      // The mapped inner lava field gives the centre of the outer 120 m
      // circle. Preserve the rough rock core and foot gaps between modules.
      const aggregate=['#aeaaa1','#c4bfb4','#b9b5ad','#a7a39b'];
      const rims=[46.39,60];
      const ledge=(a,r)=>grade(r*sin(a),r*cos(a))+.14;
      grid(128,4,(u,v)=>{
        const r=46.39+13.61*v,a=u*tau;
        return radial(a,r,ledge(a,r));
      },shade);
      for(let r of rims)grid(128,1,(u,v)=>radial(u*tau,r,ledge(u*tau,r)-.49*v),slate);
      grid(96,14,(u,v)=>{
        const a=u*tau,r=46.392*v,f=(1-v)*v*4;
        return radial(a,r,ledge(a,r)-.075+f*(.115*sin(13*a+11*r)+.386*cos(35*a+12*r)));
      },'#4a4a49');
      around(64,(a,j)=>{
        const x=53.266*sin(a),z=53.266*cos(a);
        frame(x,z,a);
        const q=grade(0,0)+.115;
        const section=d=>[[-1.5,q-.231,d],[1.5,q-.231,d],[1.5,q+(d<0?.037:4),d],[-1.5,q+(d<0?.037:4),d]];
        prism(section(-4.5),section(4.5),aggregate[j%4]);
        block(0,q+.007,.031,3.063,.153,9.085,slate);
        contact(0,1.032,3,7,4.05+q);
      });
      frame();
      for(let j=0;j<152;j++){
        const p=radial(tau*random(),45*Math.sqrt(random()),0);
        p[1]=grade(p[0],p[2])-.339;
        facet(p,.681+random()*1.837,.64+random()*.574,.76+random()*1.826,j%3?'#444342':'#5b5956');
      }
      break;
    }
    case 'maguey-4143232899':{
      frame(0,0,-2.932);
      const obsidian='#292929', chalk='#deded5';
      slab(0,0,3.911,2.718,.183,shade);
      const lower=[[-1.938,.173],[1.882,.173],[.722,3.13],[1.746,4.389],[-1.789,4.389],[-.756,3.128]];
      relief(lower,-1.101,2.202,obsidian);
      relief(lower.map(([a,h])=>[a,10.673-h]),-.958,1.916,chalk);
      block(0,5.338,0,10.086,1.982,2.242,chalk);
      // Bas-relief strokes cast the negative forms of the letters.
      for(let k of sides){
        const mark=(p,q)=>bar([p[0],p[1],k*1.176],[q[0],q[1],k*1.176],.226,.178,obsidian);
        const glyph=(seq)=>{for(let n=1;n<seq.length;n++)mark(seq[n-1],seq[n])};
        glyph([[-4.634,4.525],[-4.634,6.061],[-3.927,5.158],[-3.255,6.054],[-3.255,4.516]]);
        glyph([[-1.521,6.041],[-2.75,6.041],[-2.75,4.625],[-1.511,4.625]]);
        mark([-2.79,5.356],[-1.918,5.356]);mark([-2.331,6.211],[-1.923,6.322]);
        for(let sign of sides)mark([-.633+sign*.657,4.577],[-.633-sign*.657,6.084]);
        mark([.518,4.549],[.518,6.109]);
        for(let j=0;j<17;j++){
          const p=t=>[1.931+.754*cos(.672+4.911*t),5.353+.714*sin(.672+4.911*t)];
          mark(p(j/17),p((j+1)/17));
        }
        band(3.894,5.364,k*1.192-.103,.821,.791,.225,.209,obsidian,22);
      }
      contact(0,0,3.14,2.233,4.194);contact(0,0,10.13,2.302,6.34,0,4.31);
      break;
    }
    case 'maguey-4143232900':{
      frame(0,0,-2.235);
      const jet='#2b2b2c',gloss='#343537';
      // A continuously rotating rectangular section ends in two planar cuts.
      const section=t=>{
        const a=1.025+t*5.703,c=cos(a),s=sin(a),h=2.889+2.236*s;
        return path(4,(u,j)=>{
          const phi=t*PI*.972+u*tau+.081;
          const d=cos(phi)*.94;
          return [(2.96+d)*c,h+s*d,.995*sin(phi)+1.587*(t-.5)];
        });
      };
      let edge=section(0);
      face(edge,gloss);
      for(let j=1;j<=63;j++){
        const q=section(j/63);
        for(let n=0;n<4;n++)face([edge[n],edge[(n+1)%4],q[(n+1)%4],q[n]],n%2?jet:gloss);
        if(j%4===0||j===63){
          const a=1.025+j*5.703/63,y=2.889+2.236*sin(a);
          contact(2.953*cos(a),1.587*(j/63-.5),1.45,1.231,y+.69,0,y-.73);
        }
        edge=q;
      }
      face(edge.slice().reverse(),jet);
      break;
    }
    case 'maguey-4143232901':{
      frame(0,0,-1.942);
      slab(0,0,7.024,3.806,.283,shade);
      for(const [x,z,yaw,h,tint,phase] of [[-2.351,-.306,-.196,11.895,'#e95b79',.214],[.072,.566,.121,12.5,'#bd77bb',1.816],[2.137,-.468,.353,11.166,'#df5081',3.834]]){
        const points=(u)=>{
          const y=.277+(h-.277)*u;
          const r=.77+.232*sin(u*15+phase)+.091*cos(u*17),d=.693+.154*sin(19*u+phase);
          return path(8,t=>{
            const a=t*tau+PI/8;
            const v=r*Math.sign(cos(a))*Math.sqrt(Math.abs(cos(a))),w=d*Math.sign(sin(a))*Math.sqrt(Math.abs(sin(a)));
            return [x+v*cos(yaw)+w*sin(yaw)+.17*sin(10*u+phase),y,z-v*sin(yaw)+w*cos(yaw)+.18*cos(8*u+phase)];
          });
        };
        grid(8,43,(u,v)=>points(v)[Math.round(u*8)%8],tint);
        face(points(1),tint);contact(x,z,1.591,1.532,h,yaw);
      }
      break;
    }
    case 'maguey-4143232902':{
      frame(0,0,.349);
      disk(0,0,-.256,.369,11.916,slate,11.953,72);
      disk(0,0,.112,.034,11.721,'#b59c7f',11.692,72);
      const cones=[[-7.063,-.153,2.059,2.159,.294,1.38,.035,'#cb642c'],
        [-4.086,1.167,2.134,4.184,.221,-.54,-.636,'#fac536'],
        [-1.207,-5.476,2.361,2.604,.177,.264,.591,'#ce472c'],
        [.11,.113,2.605,5,.288,.213,-.319,'#ed932a'],
        [3.987,-2.862,2.19,3.764,.278,.166,.617,'#f6c43a'],
        [6.415,.909,1.926,2.874,.097,.867,.784,'#ed6f2c'],
        [1.948,5.916,2.464,2.077,.267,-1.001,.097,'#ad4c2d']];
      for(const [x,z,r,h,t,u,v,col] of cones){
        profiles([[.112,r,r,x,z],[h,t,t,x+u,z+v]],col,32);
        post(x,z,r*.819,h*.76);
      }
      break;
    }
    case 'maguey-4143232903':{
      frame(0,0,1.516);
      const ultramarine='#135bbb',deep='#164691';
      // Two curved solids follow opposite sides of a fine recessed joint.
      const cut=t=>[.161+.655*sin(6.19*t+.367),.286+6.944*t];
      for(let k of sides){
        const t=k<0?.037:.101;
        const p=path(46,u=>[3.77*k*sin(PI*u),3.776-3.724*cos(PI*u)]);
        p.push([0,7.50]);
        for(let n=0;n<=35;n++){
          const [a,y]=cut(1-n/35);
          p.push([a*k>0?k*Math.min(a*k+.06,3.54*Math.sqrt(Math.max(0,1-((y-3.767)/3.72)**2))):a+k*.059,y]);
        }
        relief(p,-.605+k*.096,1.21,ultramarine,t);
      }
      block(0,-.049,0,3.996,.682,1.491,deep);
      contact(0,0,4.347,1.334,1.642);contact(0,0,6.975,1.387,6.164,0,1.626);
      break;
    }
    case 'maguey-4143232904':{
      frame(0,0,-.971);
      const verde='#317d5c',marble='#e5e6d9';
      slab(0,0,4.622,3.222,.276,shade);
      relief([[-1.426,.266],[1.472,.266],[1.329,4.058],[-1.652,4.052]],-.971,1.951,verde);
      for(let k of sides)block(-.354,2.164,.981*k,.666,3.787,.021,marble);
      relief([[-2.031,3.918],[2.073,4.175],[2.279,7.799],[-2.286,7.754]],-.794,1.632,'#c93d34');
      block(0,4.233,0,4.23,.426,1.778,marble);
      // The shallow central body reads as an open palm from the side.
      relief([[-1.086,7.731],[-1.117,8.632],[-2.019,9.321],[-2.144,9.906],[-1.842,9.983],[-1.09,9.627],[-1.415,10.619],[-1.091,10.814],[-.539,9.866],[-.572,10.954],[-.248,10.982],[-.01,9.932],[.405,10.931],[.755,10.797],[.627,9.86],[1.434,10.425],[1.746,10.286],[1.359,9.549],[2.121,9.293],[1.429,9.025],[.859,7.711]],-.48,.953,marble,.041);
      contact(0,0,3.059,2.071,4.174);
      break;
    }
    case 'maguey-4143232905':{
      frame(0,0,-3.024);
      for(let k of sides){
        const col=k<0?'#28282a':'#eeeedf';
        const levels=[[0,0,1.78,1.806],[.132,2.216,1.971,1.731],[.281,3.704,1.926,1.677],[.483,4.309,1.656,1.407],
          [.672,4.293,1.198,1.083],[.838,3.596,.847,.823],[.949,2.718,.456,.501],[1,2.033,.163,.185]];
        profiles(levels.map(([u,x,w,d])=>[u*18,w,d,k*x,k*(.19+.614*u)]),col,32);
        block(1.071*k,.187,0,2.631,.623,3.183,col);
        contact(k*2.152,0,4.302,3.331,3.268);
        contact(k*3.584,0,3.224,2.849,9.527,0,3.176);
      }
      break;
    }
    case 'maguey-4143232906':{
      frame(0,0,1.149);
      const sun='#f6c02d',deep='#c1861c';
      slab(0,0,4.014,1.743,.157,shade);
      disk(0,0,.092,16.13,.47,deep,.464,16);
      for(let j=0;j<33;j++){
        const a=.636*sin((j-6)*PI/22),h=.334+.4989*j;
        block(0,h,0,10.112,.397,1.254,sun,a);
        block(0,h-.208,0,9.944,.049,1.196,'#e2a622',a);
        if(j<6)contact(0,0,10.111,1.266,h+.184,a,h-.219);
      }
      break;
    }
    case 'maguey-4143232907':{
      frame(0,0,-2.805);
      const green='#285846',rim='#3a6756';
      slab(0,0,6.39,3.407,.314,slate);
      relief([[-2.502,.279],[2.509,.279],[1.462,3.127],[-1.59,3.132]],-1.255,2.51,green);
      // The near-circle parts in depth as well as in elevation at the top.
      const edge=(u,v,d)=>{
        const a=6.164*(u-.5),r=6.027+1.812*v;
        return [r*sin(a),9.846-r*cos(a)+.148*u,2.403*(u-.5)+.751*d];
      };
      for(let k of sides)grid(68,1,(u,v)=>edge(u,v,k),green);
      for(let j=0;j<2;j++){
        grid(68,1,(u,v)=>edge(u,j,2*v-1),j?rim:green);
        grid(1,1,(u,v)=>edge(j,u,2*v-1),rim);
      }
      contact(0,0,4.866,2.555,3.181);
      for(let k of sides)contact(4.419*k,.238*k,3.87,1.421,7.15,0,2.477);
      break;
    }
    case 'maguey-4143232908':{
      frame(0,0,.432);
      const hues=['#1b548e','#298893','#e9d846','#e26837','#b33942','#8c4880'];
      // Three painted ovoids meet above a clear central space.
      around(3,(a,j)=>{
        frame(0,0,.432+a);
        const shell=(t,u)=>{
          const phi=t*tau,q=sin(phi),r=cos(phi);
          return [2.432*q,6.273+.643*r+.312*q-.41*u,2.617+3.745*r];
        };
        for(let i=0;i<36;i++){
          const tint=hues[(Math.floor(i/4)+2*j)%hues.length];
          for(let k of [0,1])face([[0,6.273-.41*k,2.617],shell(i/36,k),shell((i+1)/36,k)],tint);
          face([shell(i/36,0),shell(i/36,1),shell((i+1)/36,1),shell((i+1)/36,0)],tint);
        }
        const stand=(v,a)=>{
          const w=.495+.519*v;
          return [1.043*w*sin(a),v*6.342,4.073+.645*w*cos(a)+.856*sin(v*PI)];
        };
        for(let i=0;i<9;i++)grid(14,1,(u,v)=>stand((i+v)/9,u*tau),hues[(i+j*2)%6]);
        post(0,4.41,.8,6.342);
      });
      break;
    }
    case 'maguey-4661027359':{
      frame(0,0,-2.881);
      const cast='#beb7a8',shadow='#514f4b',soffit='#989385';
      // Continuous hollow drum with a true doorway, niches and an offset
      // lantern. The blocked openings are shaded recesses, not black decals.
      const n=44;
      disk(0,0,-.15,.264,5.287,soffit,5.287,n);
      for(let j=0;j<n;j++){
        const a=tau*(j+.5)/n,b=tau*j/n,c=tau*(j+1)/n;
        const door=j===0||j===n-1,slot=[2,8,14,22,30,37,40].includes(j);
        const s=3.849+2.15*(.5+.5*sin(j*7.13));
        const floors=door?[[2.493,8.931]]:slot?[[.091,s],[s+.626,8.931]]:[[.091,8.931]];
        for(const [lo,hi] of floors){
          const section=y=>[radial(b,4.763,y),radial(b,5.126,y),radial(c,5.126,y),radial(c,4.763,y)];
          prism(section(lo),section(hi),j%5===0?'#b6b09e':cast);
        }
        if(slot)face([radial(b,4.85,s),radial(c,4.85,s),radial(c,4.85,s+.638),radial(b,4.85,s+.638)],shadow);
        if(!door)contact(4.953*sin(a),4.953*cos(a),.767,.41,8.922,a);
      }
      disk(0,0,8.924,.321,5.152,cast,5.152,n);
      disk(.796,-.534,9.211,3.712,2.306,cast,2.306,28);
      disk(.796,-.534,12.899,.101,2.357,soffit,2.357,28);
      for(let k of sides){
        oval(k*.526,6.289,5.065,.439,.428,.342,cast,0,0,9);
        block(k*2.004,.515,-1.613,1.491,.8,1.395,cast);
        contact(k*2.004,-1.613,1.491,1.395,.918);
      }
      for(let j=0;j<7;j++){
        const x=-5.678+j*.412,h=.261*(j+1);
        block(x,h/2,4.317,.413,h,1.172,cast);
        contact(x,4.317,.414,1.172,h);
        block(1.225,9.627+j*.433,1.744,.371,.143,.254,soffit);
      }
      block(-2.897,1.63,4.177,1.95,.393,1.711,cast);
      block(.846,10.913,1.744,.497,1.056,.17,shadow);
      break;
    }
    case 'maguey-5604929855':{
      frame(0,0,-1.61);
      const moon='#f5f4e9',shadow='#d2d5ce';
      for(let k of sides){
        const p=(u,v,r,s)=>{
          const a=PI*(u*.894+s*.958+k*.074),f=v*PI;
          return [4.513*k+r*cos(a)*sin(f),3.467+3.5*cos(f),r*sin(a)*sin(f)];
        };
        for(let s=0;s<2;s++){
          grid(22,19,(u,v)=>p(u,v,3.502,s),moon);
          for(let j=0;j<2;j++)grid(19,1,(u,v)=>p(j,u,3.502*v,s),shadow);
        }
        disk(4.513*k,0,-.221,.444,1.375,shade,1.267,24);
        post(4.513*k,0,2.891,5.993);
      }
      break;
    }
    case 'maguey-4143213685':{
      frame(0,0,-.756);
      const sea='#236995',shallow='#2e988d',teal='#1c7f8f';
      // Overlapping blue and green planes mask the central medallion when
      // seen edge-on. OSM and the Patronato give 18 m, Escobedo recalls 15 m.
      for(let k of sides){
        for(let j=0;j<3;j++){
          const a=(3.819+1.14*j)*k,z=(.494-.79*j)*k,ang=k*(-.226+.167*j);
          block(a,8.972,z,1.031,18.056,4.107,j===1?teal:j===0?shallow:sea,ang);
          contact(a,z,1.064,4.131,18.006,ang);
        }
        bar([2.68*k,9.526,0],[4.11*k,9.526,0],.896,.577,shallow);
      }
      band(0,9.521,-.522,3.427,3.573,.993,1.06,teal,46);
      break;
    }
    case 'maguey-4143220113':{
      frame(0,0,2.8);
      const frameRed='#cc3427',milk='#f4f1e4';
      slab(0,0,6.672,1.675,.18,'#afaaa0');
      for(let k of sides){
        block(k*3.006,5.573,0,.286,10.852,.326,frameRed);
        contact(k*3.006,0,.29,.335,11);
      }
      block(0,10.839,0,6.264,.316,.331,frameRed);
      block(0,.316,0,6.26,.306,.325,frameRed);
      const trace=(t,side,z)=>{
        const a=t*tau*1.73;
        return [1.239*sin(a-.806)+.976*side,.281+10.498*t,z];
      };
      for(let k of sides){
        grid(1,56,(u,v)=>trace(v,u*2-1,k*.298),milk);
        grid(1,56,(u,v)=>trace(v,k,u*.596-.298),'#dadbd2');
      }
      for(let j=0;j<8;j++){
        const p=trace(j/8,0,0),q=trace((j+1)/8,0,0);
        contact((p[0]+q[0])*.5,0,1.97+Math.abs(p[0]-q[0]),.626,q[1],0,p[1]);
      }
      break;
    }
    case 'maguey-4143229319':{
      frame(0,0,.983);
      // The long axis follows the landscaped verge. The central opening
      // runs right through the stacked five-sided profiles.
      const side=(lower,upper,width,peak,z,col,turn)=>{
        const outer=[[-width,lower],[width,lower],[width,upper],[peak,7.5],[-width,upper]];
        const inner=[[-width+.823,lower+.7],[width-.823,lower+.7],[width-.823,upper-.389],[peak,6.453],[-width+.823,upper-.389]];
        const p=([a,y])=>[a+turn*.41,y,z+turn*.097*a];
        for(let j=0;j<5;j++){
          const f=(j+1)%5;
          plate([p(outer[j]),p(outer[f]),p(inner[f]),p(inner[j])],[0,0,.617],col,col);
        }
      };
      side(-.143,4.811,3.919,-1.285,-.465,'#efbd2a',1);
      side(.015,5.134,3.695,1.634,.004,'#21538d',-1);
      for(let k of sides)contact(k*3.422,0,1.422,1.436,5.109);
      contact(0,0,7.648,1.032,.661);
      break;
    }
    case 'maguey-4143229320':{
      frame(0,0,2.118);
      const pink='#da467d',plum='#804781',sun='#edb332',apricot='#f3773d';
      // Seven separate silhouettes, one composed gathering. Leave walking
      // gaps between the lower masses and the central stepped forms.
      const rock=(x,z,w,d,h,c)=>{slab(x,z,w,d,h,c)};
      rock(-5.436,-1.597,2.177,3.016,4.379,sun);
      block(-5.909,5.089,-1.815,3.126,1.428,2.575,sun);
      rock(-2.605,-3.587,2.571,2.579,8.313,pink);
      block(-2.018,8.899,-3.583,1.394,1.217,2.576,pink);
      rock(.876,-2.715,2.286,3.645,10,blue);
      block(2.72,6.145,-2.36,1.433,6.638,1.909,blue);
      rock(5.519,-2.201,2.343,3.381,6.253,plum);
      rock(6.959,-1.204,1.087,1.386,3.925,plum);
      rock(4.819,2.319,3.029,2.648,3.968,apricot);
      block(5.141,4.827,2.568,2.37,1.736,2.133,apricot);
      rock(-.224,2.066,2.113,2.752,5.826,sun);
      block(-.237,6.766,2.068,3.235,1.901,2.776,sun);
      rock(-4.563,3.032,3.217,2.341,1.973,pink);
      rock(-5.587,3.011,1.257,2.32,4.692,pink);
      break;
    }
    case 'maguey-10607446287':{
      frame(0,0,-.581);
      const chalk='#e9e8df',basalt='#292a2d';
      const left=[[-4.084,-.06],[-.342,-.06],[-.342,2.521],[-1.066,3.564],[-4.084,4.137]];
      const right=[[-4.084,4.137],[-1.066,3.564],[-.342,2.521],[-.342,6.815],[-2.747,6.815],[-2.747,5.746],[-4.084,5.746]];
      for(let k of sides){
        const q=points=>points.map(([x,y])=>[k*x,y+(k===1?.179:0)]);
        relief(q(left),k*.726-1.366,2.731,k>0?chalk:basalt,.035);
        relief(q(right),k*.726-1.366,2.731,k>0?basalt:chalk,.031);
        if(k>0)block(-2.13,.018,.726,3.733,.226,2.724,chalk);
        contact(-k*2.176,k*.726,3.764,2.802,6.855);
      }
      break;
    }
    case 'maguey-12219201586':{
      frame(0,0,-2.042);
      const moss='#598070';
      for(let k of sides)slab(k*.884,0,.254,.613,.439,cream);
      block(0,.466,0,2.699,.155,.714,alabaster);contact(0,0,2.718,.726,.559);
      for(let k of sides){
        const x=.259*k,y=1.411+.052*k;
        const start=[x,.654,-.034],neck=[.157*k,y-.227,-.022];
        const patina=k===1?moss:marine;
        torso(start,neck,.191,patina);
        beam([neck[0],neck[1]-.051,neck[2]],[.129*k,y-.077,0],.097,patina,.065,11);
        oval(.127*k,y,0,.116,.144,.127,patina,.184*k,0,14);
        for(let j of sides){
          const a=x+.114*j,b=x+.093*j+.084*k;
          // The knees and lap are polished bright by people sitting for a picture.
          const knee=[b,.598,.368];
          beam([a,.637,.031],knee,.107,marine,.092,11);
          beam(knee,[b+.06*k,.102,.477],.092,marine,.063,11);
          oval(...knee,.097,.095,.092,'#ab7845',0,0,10);
          beam([a*.68+b*.32,.634,.139],[b,.624,.367],.088,'#98683f',.08,11);
          oval(b+.062*k,.059,.532,.071,.066,.131,marine,.152,0,11);
        }
        // The inside hands rest together on the stone between the two figures.
        const shoulder=[.187*k,y-.318,-.02];
        oval(...shoulder,.217,.112,.126,patina,0,0,14);
        const elbow=[x+.189*k,.843,.055];
        limb([.346*k,y-.335,-.02],elbow,[x+.113*k,.721,.25],.069,patina,.62);
        oval(x+.112*k,.71,.278,.051,.041,.083,patina,0,0,10);
        limb([.081*k,y-.332,-.04],[.065*k,.866,.079],[.033*k,.613,.265],.059,patina,.66);
        oval(.035*k,.588,.281,.047,.044,.078,marine,0,0,10);
        contact(x,.193,.532,.751,1.343);
      }
      break;
    }
    case 'maguey-12219201585':{
      frame(0,0,.883);
      const motley='#43746d',ruby='#935948',onyx='#191e24';
      for(let k of sides){
        oval(.197*k,.102,.061,.189,.102,.268,marine,.125*k,0,12);
        beam([.185*k,.063,0],[.176*k,.509,0],.081,seaDark,.123);
        oval(.211*k,.566,-.011,.243,.362,.331,motley,.097*k,0,13);
        for(let j=0;j<2;j++){
          const x=k*(.156+.081*j);
          tube([[x,.279,.19],[x-.086*k,.544,.321],[x+.087*k,.832,.243]],.025,marine);
          head(x,.411+.187*j,.311,.127,verdigris,seaDark,graphite);
        }
      }
      profiles([[.595,.334,.246],[.782,.441,.337],[1.232,.377,.304],[1.342,.251,.187],[1.627,.362,.219],[1.705,.147,.132]],motley,24);
      oval(0,1.041,.169,.369,.387,.286,onyx,0,0,15);
      oval(-.101,1.233,.408,.037,.061,.012,'#839eab',.319,0,7);
      for(let k of sides)relief([[.41*k,.722],[.317*k,1.499],[.188*k,1.322],[.267*k,1.174],[.229*k,.963],[.354*k,.753]],.163,.143,marine);
      head(0,1.927,.031,.467,motley,seaDark,graphite,-.164);
      oval(.004,1.881,.239,.077,.058,.061,ruby);
      oval(0,1.788,.265,.081,.046,.026,graphite);
      limb([.289,1.581,.013],[.487,1.309,.203],[.295,1.683,.449],.097,motley,.532);
      palm([.278,1.671,.462],.147,marine);
      oval(.226,1.792,.459,.098,.137,.097,onyx,.288);
      limb([-.286,1.576,.012],[-.506,1.271,.211],[-.657,1.321,.537],.085,motley,.619);
      palm([-.676,1.333,.567],.16,polished);
      post(0,.061,.45,2.152);
      break;
    }
    case 'maguey-12219201584':{
      frame(0,0,.951);
      slab(0,0,2.224,1.043,.449,shade);
      block(0,.437,0,2.274,.104,1.107,cream);
      tube(path(41,u=>{
        const a=2.097*PI*u-.417,r=.133+.545*u;
        return [-.471+r*cos(a),1.041+r*sin(a),0];
      }),.148,marine,false,11,48);
      beam([-.648,.66,0],[-.277,1.507,0],.145,seaDark,.237);
      oval(-.076,1.513,0,.689,.325,.21,marine,.239,0,16);
      tube([[.244,1.465,0],[.495,1.815,0],[.501,2.108,0],[.593,2.266,0]],.218,marine,false,11,14);
      horseHead([.658,2.233,0],.935,marine);
      for(let j=0;j<8;j++){
        const a=.363-.019*j,h=2.334-j*.092;
        plate([[a,h,-.032],[a-.374+.14*cos(j),h+.141,-.032],[a-.126,h-.161,-.032]],[0,0,.087],aqua,seaDark);
      }
      beam([.789,2.331,0],[1.138,2.996,0],.068,polished,.004,10);
      for(let k of sides)limb([.413,1.622,.12*k],[.821,1.467+.119*k,.163*k],[.578,1.223+.144*k,.146*k],.084,marine,.713);
      contact(-.34,0,1.374,.432,1.642);
      break;
    }
    case 'maguey-12219201583':{
      frame(0,0,.973);
      const contour=(a,r)=>[.316+r*cos(a),.892+r*sin(a)];
      const crest=[[-1.412,.004],[-1.573,.097],[-1.213,.347],[-.683,1.058],[-.497,1.549]];
      for(let j=0;j<=35;j++)crest.push(contour(2.385-j*.161,1.02-.017*j));
      for(let j=35;j>=0;j--)crest.push(contour(2.385-j*.161,.791-.016*j));
      crest.push([-.463,.806],[-.035,.009]);
      relief(crest,-.433,.86,marine,.035);
      oval(.345,.909,.056,.349,.317,.505,aqua,.184,0,17);
      tube(path(37,u=>{
        const [x,y]=contour(u*8.57,.048+.22*u);
        return [x,y,.546-.129*u];
      }),.029,polished,false,6,37);
      for(let k of sides)bar([-.073,.021,.346*k],[.623,.469,.31*k],.181,.238,marine);
      contact(0,0,2.163,.927,1.479);
      break;
    }
    case 'maguey-12219201582':{
      frame(0,0,.879);
      const green='#4c6256',accent='#97794e';
      const rung=(h,k)=>[.451*k,h,1.285-.387*h];
      for(let k of sides)bar(rung(0,k),rung(6.8,k),.09,.096,green);
      for(let j=1;j<=20;j++){
        const y=.34*j;
        bar(rung(y,-1),rung(y,1),.069,.058,j<7?accent:marine);
        if(j<=7)contact(0,rung(y,0)[2],1.002,.186,y+.055,0,y-.053);
      }
      // Concave pillow heads sit at the top of long, softly draped robes.
      const climber=(x,h,z,s,standing)=>{
        const p=(a,y,b)=>[x+a*s,h+y*s,z+b*s];
        const cloak=[[.414,.373,.252],[.73,.293,.209],[1.149,.214,.178],[1.32,.281,.193],[1.427,.13,.146]];
        profiles(cloak.map(([y,w,d])=>[h+y*s,w*s,d*s,x,z]),green,12,.074);
        const points=[[-.435,1.457],[-.091,1.512],[.417,1.451],[.347,1.746],[.446,2.063],[0,1.978],[-.447,2.052],[-.366,1.757]];
        relief(points.map(([u,v])=>[x+u*s,h+v*s]),z-.165*s,.302*s,green,.033*s);
        for(let k of sides){
          const ky=k>0&&!standing ? .298 : 0;
          bar(p(.156*k,.532,0),p(.151*k,.114+ky,-.17),.105*s,.104*s,marine);
          oval(...p(.154*k,.066+ky,-.183),.089*s,.082*s,.177*s,green,0,0,8);
          const shoulder=p(.231*k,1.311,.025);
          const hand=standing?p(k*.887,1.637,.161):p(.431*k,1.429+.344*k,-.263);
          limb(shoulder,p(k*(standing?.561:.412),1.382,-.047),hand,.083*s,green,.642);
          bar(p(.055*k,1.79,.164),p(.237*k,1.818,.161),.021*s,.03*s,accent);
        }
        facet(p(0,1.728,.171),.04*s,.106*s,.068*s,polished);
      };
      climber(1.454,0,1.329,1.013,true);
      climber(0,2.722,.386,.78,false);
      climber(0,6.46,-1.017,1.154,false);
      post(1.457,1.335,.381,2.141);
      break;
    }
    case 'maguey-3215255790':{
      const shades=['#6b5a41','#5d604f','#8d693f','#4c5c4d'];
      disk(0,0,-.086,.131,5.989,shade,5.989,52);
      around(8,(t,j)=>{
        const angle=t+.289,ink=shades[j%4],h=[3.509,2.977,3.224,2.658,3.694,3.183,2.819,3.452][j];
        frame(4.341*sin(angle),4.341*cos(angle),PI+angle);
        for(let k of sides){
          for(let d of sides)chip([k*.314,.469,d*.267],[k*.437,.049,d*.369],.081,ink,.113);
          bar([k*.405,.599,-.277],[k*.418,.782,.277],.085,.089,ink);
        }
        block(0,.531,0,.899,.101,.741,polished);
        const a=[-.119,.277,-.268,.177,-.013,.022,.077,-.253][j];
        prism([[-.466,.468,-.521],[.441,.46,-.52],[.44,.491,-.251],[-.44,.485,-.251]],
          [[a-.206,h-.526,-.681],[a+.216,h-.526,-.68],[a+.211,h-.529,-.436],[a-.214,h-.519,-.439]],ink);
        if(j===0||j===3){
          // A long beak and paired pinions.
          facet([a,h-.408,-.405],.269,.438,.282,ink);
          chip([a,h-.348,-.316],[a-.082,h-.512,.37],.183,polished,.015);
          pinion(a-.336,h-.653,-.509,1.18,ink);pinion(a+.326,h-.641,-.522,1.12,ink);
        }else if(j===2||j===6){
          facet([a,h-.382,-.38],.57,.316,.19,ink);
          facet([a-.584,h-.361,-.38],.182,.398,.108,polished);
          facet([a+.27,h-.348,-.194],.042,.066,.044,polished);
        }else{
          facet([a,h-.39,-.387],j===1?.434:.266,.43,.235,ink);
          for(let k of sides){
            bar([a+.099*k,h-.374,-.213],[a+.17*k,h-.332,-.205],.031,.051,polished);
            if(j!==5)chip([a+.09*k,h-.36,-.365],[a+.358*k,h+.032,-.426],.087,ink,.012);
          }
          chip([a,h-.313,-.198],[a,h-.464,.099],.076,polished,.04);
        }
        contact(0,0,.9,.755,.593);
        contact(a*.5,-.412,.757,.362,h);
        const mid=angle+PI/8;
        frame(4.687*sin(mid),4.687*cos(mid),mid+PI);
        const y=.411+.12*(j%4);
        for(let k of sides)chip([k*.179,.039,.036],[k*.092,y,.034],.111,ink,.074);
        facet([0,y,0],.379,.164,.29,polished);
        facet([j%2?.144:-.144,y+.188,0],.173,.23,.132,ink);
        post(0,0,.291,y+.232);
      });
      break;
    }
    case 'maguey-3217453099':{
      frame(0,0,1.329);
      disk(0,0,-.148,1.222,.848,shade,.837,37);
      disk(0,0,1.07,.117,.905,cream,.901,37);post(0,0,.879,1.189);
      const tail=path(32,u=>{
        const a=-u*PI*2.01,r=.064+.453*u;
        return [.16+r*cos(a),1.677+r*sin(a),0];
      });
      tube(tail,.134,marine,false,10,36);
      tube([tail.at(-1),[.042,1.969,0],[-.227,2.317,0],[-.586,2.55,0],[-.722,2.942,0]],.187,marine,false,10,23);
      oval(-.122,2.26,0,.428,.432,.239,marine,.42);
      horseHead([-.767,2.958,0],.84,marine,-1);
      for(let j=0;j<6;j++)facet([-.503+.042*j,3.064-j*.107,0],.167,.094,.071,aqua);
      torso([.079,2.57,.046],[.043,3.178,.073],.201,marine);
      head(.04,3.336,.097,.316,marine,seaDark);
      beam([.127,3.033,-.213],[.127,3.047,-.266],.351,marine,.353,24);
      oval(.127,3.043,-.262,.184,.166,.125,marine);
      for(let k of sides)limb([.054,2.65,k*.144],[-.184,2.41,k*.281],[-.117,2.104,k*.192],.095,marine,.517);
      limb([-.107,3.076,.066],[-.313,3.403,.108],[-.409,3.822,.191],.082,marine);
      oval(-.412,3.834,.179,.062,.103,.041,polished);
      limb([.181,3.089,.09],[-.022,2.927,.265],[-.498,2.731,.112],.076,marine);
      post(-.071,.007,.431,2.989);
      break;
    }
    case 'maguey-3217453109':{
      frame(0,0,.784);
      disk(0,0,-.123,.439,2.047,grey,2.093,36);
      disk(0,0,.304,.087,1.923,water,1.917,36);
      hoop(0,.359,0,2.023,.103,cream,PI/2);
      post(0,0,2.102,.382);
      // Each arc is a swept, tapering body. Keep the fins distinct in silhouette.
      for(const [x,z,scale,k] of [[-.693,-.374,1.147,-1],[.016,.624,.844,1],[.656,-.51,.981,1]]){
        const p=(a,b,d)=>[x+a*scale*k,.364+b*scale,z+d*scale];
        const spine=[[.116,0,.029,.079],[-.093,.361,.036,.121],[-.211,.796,.031,.177],
          [-.264,1.323,.001,.248],[-.158,1.963,0,.305],[.057,2.383,0,.301],[.373,2.724,0,.229],
          [.562,2.836,0,.124],[.811,2.993,0,.052],[.879,3.056,0,.013]];
        grid(14,spine.length-1,(u,v)=>{
          const j=Math.round(v*(spine.length-1)),[a,h,d,r]=spine[j],m=spine[Math.min(j+1,spine.length-1)],n=spine[Math.max(j-1,0)];
          const t=Math.atan2(m[0]-n[0],m[1]-n[1]),w=r*sin(tau*u);
          return p(a+w*cos(t),h-w*sin(t),d+.924*r*cos(tau*u));
        },marine);
        for(let sign of sides){
          plate([p(-.086,1.872,sign*.127),p(.142,2.208,sign*.216),p(.339,1.593,sign*.58)],[0,.054,0],aqua,marine);
          plate([p(.096,.061,0),p(-.074,.311,0),p(.242,.093,sign*.487)],[0,.038,0],marine,seaDark);
          oval(...p(.389,2.789,sign*.174),.034,.034,.034,polished,0,0,7);
        }
        plate([p(-.378,1.518,0),p(-.381,2.058,0),p(-.805,1.496,0)],[0,0,.062],marine,marine);
        post(x,z,.327,2.722);
      }
      break;
    }
    case 'maguey-5750601694':{
      frame(0,0,1.043);
      slab(0,0,9.818,2.856,.311,grey);
      block(0,.334,0,9.465,.067,2.548,water);
      for(let k of sides){
        block(0,.405,1.372*k,9.807,.261,.159,shade);
        block(4.831*k,.405,0,.174,.268,2.742,shade);
      }
      // Five bronzes installed to date, grouped along the low trough.
      const dark='#50483e',golden='#b48853';
      relief([[-4.563,1.254],[-4.188,.604],[-3.237,.569],[-2.783,1.207],[-3.614,.941]],-.343,.648,dark,.033);
      for(let t of [-4.111,-3.433])disk(t,0,.32,.321,.077,bronze,.101,9);
      oval(-1.911,1.008,.395,.841,.507,.347,patina,.273,0,12);
      beam([-2.416,.829,.395],[-2.651,1.466,.312],.212,patina,.079);
      for(let k of sides)facet([-2.633,1.544,.312+.167*k],.187,.114,.248,verdigris);
      disk(-1.817,.409,.365,.351,.142,bronze,.114,9);
      tube([[-1.689,1.486,.366],[-1.572,1.977,.408],[-1.199,2.059,.491],[-.907,1.601,.634],[-.858,.361,.782]],.016,foam);
      disk(-.021,-.231,.318,1.016,.137,dark,.059,9);
      facet([0,1.336,-.226],.693,.304,.232,bronze);
      for(let k of sides){
        beam([.118*k,1.339,-.234],[.388*k,2.082,-.198],.101,dark,.062);
        facet([.467*k,2.098,-.211],.247,.131,.108,golden);
        pinion(.531*k,1.513,-.185,1.45,bronze);
      }
      prism([[1.413,.284,-.449],[2.44,.284,-.451],[2.44,.284,.481],[1.413,.284,.481]],
        [[1.572,1.303,-.278],[2.309,1.303,-.278],[2.309,1.303,.314],[1.572,1.303,.314]],dark);
      for(let k of sides){
        bar([1.931+.342*k,1.257,0],[1.931+.342*k,2.76,0],.079,.139,dark);
        beam([1.93,2.03,0],[1.93,2.034+.591*k,0],.034,golden,.291,16);
      }
      facet([1.932,2.838,0],.497,.674,.373,dark);
      band(3.802,1.398,-.149,.962,1.076,.194,.272,patina,32);
      around(7,a=>bar([3.802,1.392,0],[3.802+.809*sin(a),1.404+.951*cos(a),0],.071,.093,dark));
      beam([3.802,1.392,-.211],[3.802,1.392,.204],.152,bronze);
      contact(0,0,9.712,2.793,.642);
      break;
    }
    case 'maguey-6535970285':{
      frame(0,0,2.968);
      const jacket='#497066',hair='#35564f';
      slab(0,0,1.397,1.207,.108,shade);
      for(let k of sides){
        for(let j of sides)bar([k*.283,.105,j*.257],[k*.283,.573,-j*.239],.045,.051,seaDark);
        bar([.273*k,.555,-.218],[.273*k,.982,-.293],.04,.046,seaDark);
        block(.286*k,.753,.002,.049,.044,.501,marine);
      }
      block(0,.543,0,.612,.048,.498,marine);
      block(0,.914,-.282,.594,.21,.044,seaDark,0,0,-.185);
      for(let k of sides){
        limb([k*.111,.682,-.113],[k*.217,.641,.272],[k*.258,.196,.467],.115,marine,.578);
        oval(.259*k,.171,.519,.099,.062,.172,seaDark,.131,0,9);
      }
      torso([0,.667,-.054],[.041,1.218,.177],.222,jacket);
      head(.058,1.367,.275,.287,jacket,hair,seaDark,.24);
      oval(.047,1.467,.232,.139,.087,.137,hair,0,.227,11);
      oval(.062,1.289,.344,.104,.105,.074,hair,0,0,9);
      limb([.236,1.118,.139],[.243,.802,.292],[.076,1.243,.395],.092,jacket,.672);
      limb([-.179,1.138,.081],[-.317,.836,.055],[-.122,.729,.307],.092,jacket,.661);
      for(let k of sides)bar([.08*k,1.195,.295],[.021,.934,.229],.038,.039,hair);
      contact(0,.124,.714,.813,1.364);
      break;
    }
    case 'maguey-10733297910':{
      frame(0,0,2.716);
      const coat='#725643',shirt='#5e554b',worn='#b88d52';
      // Bernardo digs in. The crouching boy braces his feet to the rear.
      oval(-.074,.899,0,.61,.341,.245,coat,.079,0,14);
      beam([.334,.914,0],[.608,1.275,.029],.185,bronze,.119);
      horseHead([.621,1.233,.037],.756,coat);
      for(let k of sides){
        beam([.575,1.311,.061*k],[.498,1.591,.142*k],.059,bronze,.019,8);
        for(let j of sides){
          const x=.389*j-.063;
          const knee=[x+.135*j,.41,.114*k],ankle=[x+.179*j,.087,.169*k];
          chip([x,.843,.111*k],knee,.126,coat,.069);
          chip(knee,ankle,.079,bronze,.041);
          oval(...ankle,.087,.081,.064,darkBronze,0,0,7);
        }
      }
      tube([[-.637,.994,0],[-.772,.753,0],[-.695,.374,-.034]],.036,bronze);
      oval(-.703,.381,-.038,.057,.142,.05,bronze,0,0,8);
      for(let k of sides){
        const x=k>0?1.39:-1.243,h=k>0?1.178:.996;
        torso([x,.664,.019],[x-.261*k,h,0],.142,shirt);
        head(x-.311*k,h+.112,.013,.229,bronze,darkBronze);
        oval(x-.311*k,h+.176,.004,.119,.081,.121,darkBronze,0,0,9);
        for(let j of sides){
          const shoulder=[x-.234*k,h-.058,.121*j];
          const hand=[k>0?.983:-.653,k>0?1.027:.921,.109*j];
          chip(shoulder,hand,.055,bronze,.039);
          oval(...hand,.051,.05,.051,worn,0,0,7);
          const foot=[x+.168*k+.102*j,.057,.136*j];
          chip([x,.636,.08*j],foot,.096,shirt,.053);
          oval(...foot,.108,.061,.066,bronze,0,0,8);
        }
        post(x,0,.256,h);
      }
      for(let j=0;j<3;j++)chip([.962,1.059,.097*j],[.823,1.11+.048*j,.032],.021,worn,.004);
      oval(-.912,.279,.489,.226,.116,.089,bronze,.243,0,8);
      oval(-.69,.433,.518,.102,.092,.087,darkBronze,0,0,8);
      for(let k of sides)for(let j of sides)chip([-.918+k*.159,.275,.482],[-.906+k*.161,.01,.488+j*.061],.033,bronze,.019);
      chip([-1.107,.269,.484],[-1.218,.456,.455],.022,bronze,.014);
      contact(0,0,1.272,.542,1.124);
      break;
    }
    case 'maguey-12219201357':{
      frame(0,0,-1.177);
      const granite='#b4ac9e',robe='#3c6259',silk='#5b796a';
      slab(0,0,2.478,2.176,.166,shade);
      pedestal([[.159,2.126,1.873,.157,granite],[.311,1.789,1.537,.229,slate],[.538,1.526,1.321,1.284,granite],
        [1.812,1.701,1.472,.119,shade],[1.927,1.487,1.284,.081,slate]]);
      block(0,1.209,.677,.979,.689,.048,bronze);
      marks(0,1.207,.705,.753,.428,6,gold);
      contact(0,0,1.778,1.504,2.024);
      for(let k of sides){
        const x=.165*k;
        oval(x,2.067,.107,.106,.067,.222,seaDark,0,0,10);
        beam([x,2.092,0],[x,2.893,0],.112,marine,.151);
      }
      profiles([[2.201,.392,.237,0,-.036],[2.758,.306,.228],[3.199,.244,.177],[3.686,.308,.194],[3.79,.151,.145]],robe,33,.079);
      for(let k of sides)bar([.147*k,3.72,.164],[0,3.413,.216],.063,.037,silk);
      head(.007,4.001,0,.343,marine,seaDark);
      oval(.002,4.108,-.028,.142,.087,.146,seaDark,.137,0,11);
      oval(.008,3.904,.077,.128,.129,.097,seaDark,0,.029,10);
      limb([-.245,3.623,0],[-.359,3.249,.149],[-.209,3.218,.302],.114,robe,.502);
      block(-.263,3.297,.299,.254,.361,.086,bronze,.179,-.294,.047);
      block(-.256,3.297,.344,.214,.309,.014,patina,.179,-.294,.047);
      limb([.244,3.629,0],[.384,3.22,.116],[.584,3.239,.368],.111,robe,.581);
      palm([.602,3.24,.392],.104,marine);
      break;
    }
    case 'maguey-12219201526':{
      frame(0,0,1.036);
      // Tapered spines radiate in slightly staggered rows. Fine
      // end facets keep the silhouette crisp without expensive round tubes.
      for(const [x,y,z,r,count] of [[-.709,.628,.061,.394,126],[.753,.412,-.019,.271,97]]){
        oval(x,y,z,r,r*.881,r,corten,0,0,12);
        for(let j=0;j<count;j++){
          const a=j*2.39996323,t=1-2*(j+.5)/count,c=Math.sqrt(1-t*t);
          const point=d=>[x+d*c*cos(a),Math.max(.023,y+d*t*.846),z+d*c*sin(a)];
          chip(point(r*.78),point(r*(1.808+.577*random())),r*.129,j%4?rust:lightRust,r*.016);
        }
        post(x,z,r*1.743,y+.626);
      }
      break;
    }
    case 'maguey-12219201527':{
      frame(0,0,.989);
      disk(0,0,-.198,.376,1.426,shade,1.427,40);post(0,0,1.413,.194);
      const suit='#473a31',skirt='#ece6cf',ribbon='#c0342b';
      // A flared skirt lifted by the dancers' hands. Ribbon courses follow
      // the same rolling hem and folds as the fabric between them.
      const gown=(u,v)=>{
        const a=tau*u,r=.17+(.711+.058*sin(16*a))*v;
        return [-.591+r*cos(a),1.174-v*(.843-.737*Math.pow(Math.abs(cos(a)),3))+.049*sin(16*a)*v,
          .095+r*sin(a)*.762];
      };
      let start=0;
      for(const [v,c] of [[.569,skirt],[.606,blue],[.681,skirt],[.728,yellow],[.798,skirt],[.863,ribbon],[.926,skirt],[.961,blue],[1,skirt]]){
        grid(57,1,(u,t)=>gown(u,start+t*(v-start)),c);start=v;
      }
      for(let k of sides){
        const x=-.594+k*.104;
        beam([x,.211,.076],[x,1.163,.043],.073,bronze,.107);
        oval(x,.229,.147,.088,.058,.149,darkBronze,0,0,8);
        limb([-.596+.169*k,1.525,.036],[-.533+.479*k,1.284,.023],gown(k>0?0:.5,.997),.078,bronze,.548);
      }
      torso([-.584,1.097,.042],[-.529,1.604,.066],.163,skirt);
      head(-.517,1.771,.066,.236,bronze);
      oval(-.535,1.856,-.005,.118,.095,.118,darkBronze);
      oval(-.657,1.856,.033,.091,.071,.074,ribbon,0,0,8);
      block(-.571,1.179,.055,.32,.079,.295,ribbon);
      torso([.849,1.079,.009],[.599,1.627,.143],.201,suit);
      for(let k of sides){
        const p=[.891+k*.208,.249,.057*k],knee=[.791+k*.131,.629,.168];
        limb([.843+.074*k,1.091,0],knee,p,.112,suit,.684);
        oval(...p,.118,.073,.136,darkBronze,0,0,8);
        bar([.851+k*.128,1.071,.139],add(knee,[0,0,.071]),.019,.02,gold);
        limb([.61+.182*k,1.518,.113],[.901+.183*k,1.251,-.091],[1.033,1.303,-.139],.081,suit,.563);
      }
      head(.51,1.773,.161,.271,bronze,darkBronze,graphite,.229);
      oval(.509,1.929,.136,.468,.051,.418,bronze,.162,.029,20);
      oval(.488,1.996,.117,.195,.157,.177,bronze,.162,.029,15);
      facet([.62,1.593,.275],.099,.067,.04,ribbon);
      contact(-.593,.127,1.383,.945,1.477);contact(.819,0,.607,.534,1.791);
      break;
    }
    case 'maguey-12219201574':{
      frame(0,0,1.676);
      const ocean='#485e52',lock='#32483c';
      slab(0,0,3.287,1.803,.311,shade);
      slab(-.741,0,1.604,1.647,.938,grey);
      slab(.848,0,1.473,1.636,.600,grey);
      // The lower tail and the higher trident make two opposing diagonals.
      const tail=(points,radii)=>{
        for(let j=1;j<points.length;j++)beam(points[j-1],points[j],radii[j-1],ocean,radii[j],13);
      };
      tail([[.613,1.262,.014],[.986,1.042,.049],[1.352,.768,.116],[1.692,.995,.091],[1.782,1.243,.033]],[.208,.267,.228,.157,.093]);
      for(let k of sides)plate([[1.741,1.173,.055],[1.667+.431*k,1.609,-.153],[1.795,1.466,.116]],[.037,.019,.047],verdigris,ocean);
      torso([.62,1.205,0],[.412,1.815,.008],.188,ocean);
      head(.343,1.951,.053,.256,ocean,lock,graphite,-.222);
      for(let j=0;j<7;j++){
        const z=(j-3)*.049;
        tube([[.276,2.021,z],[.436,2.055,z],[.588,1.891,z],[.757+.033*j,1.617,z-.052]],.032,lock,false,5,9);
      }
      limb([.247,1.718,.056],[.119,1.954,.079],[-.023,2.14,.089],.075,ocean,.561);
      limb([.578,1.707,0],[.856,1.554,-.091],[1.074,1.323,-.096],.076,ocean);
      torso([-.824,1.849,0],[-.593,2.496,.07],.243,ocean);
      head(-.519,2.674,.139,.319,ocean,lock,graphite,.198);
      oval(-.532,2.768,.069,.169,.122,.16,lock,.038,0,9);
      oval(-.468,2.579,.204,.132,.152,.097,lock,0,0,9);
      for(let k of sides)limb([-.828+.076*k,1.854,.021],[-.782+.211*k,1.439,.192],[-.898+.278*k,1.006,.096],.143,ocean,.61);
      limb([-.398,2.396,.107],[-.239,2.238,.196],[-.016,2.157,.089],.106,ocean,.531);
      limb([-.821,2.358,.081],[-1.184,2.076,.118],[-1.334,2.364,.047],.113,ocean,.493);
      bar([-1.418,.918,0],[-1.291,3.324,.043],.046,.047,bronze);
      for(let k of sides){
        const p=[-1.297+k*.163,3.058,.041];
        bar([-1.312,2.965,.036],p,.037,.042,bronze);
        chip(p,[-1.291+k*.176,3.262,.033],.037,bronze,.007);
      }
      chip([-1.289,3.284,.047],[-1.288,3.36,.043],.046,bronze,.003);
      contact(-.769,0,1.039,.523,2.517);contact(.857,.036,.864,.512,1.79);
      contact(1.693,.065,.36,.32,1.29);
      contact(1.93,-.055,.41,.21,1.628);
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
  if(!outlineOnly&&id==="maguey-4143247400")pedregal(x,z,ground,parent,store,offset);
}

// Xitle flow: irregular cracked plates, cavities and worn edges.
// https://ciencia.unam.mx/contenido/infografia/263/naturaleza-sobre-un-volcan-extinto-
// https://www.gaceta.unam.mx/el-ecosistema-del-pedregal-de-san-angel-unico-en-el-mundo/
// One repeating linear albedo tile. No baked sun direction or external assets.
function lavaGrain(){
  const size=128,pixels=new Uint8Array(size*size*4);
  let state=92713;
  const next=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<pixels.length;i+=4){
    const c=190+Math.floor(next()*59);
    pixels[i]=c;pixels[i+1]=c;pixels[i+2]=c;pixels[i+3]=255;
  }
  // Wrap the vesicles and paler mineral rims over both seams.
  for(let j=0;j<390;j++){
    const u=next()*size,v=next()*size,r=.6+next()**3*3.2;
    for(let i=-5;i<=5;i++)for(let k=-5;k<=5;k++){
      const x=Math.floor(u)+i,y=Math.floor(v)+k;
      const d=((x-u)**2+1.55*(y-v)**2)/(r*r);
      if(d>1.6)continue;
      const p=4*((x&127)+size*(y&127));
      if(d<1){
        const c=pixels[p]*(.34+.5*d);
        pixels[p]=c;pixels[p+1]=c;pixels[p+2]=c;
      }else{
        pixels[p]=252;pixels[p+1]=238;pixels[p+2]=220;
      }
    }
  }
  const map=new T.DataTexture(pixels,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

// Closed radial polygon, vertical joint faces and a broken bevel. U,V are
// coefficients of two adjacent rays. The bevel diagonal runs outer i to
// inner j, exactly as in the drawn triangles. The routine closest-point and height paths allocate nothing.
function lavaContact(store,x,z,r,top,edges,inset){
  function project(px,pz,out,boundary=false){
    const dx=px-x,dz=pz-z;
    let best=Infinity,bx=0,bz=0,nx=0,nz=0;
    for(const p of edges){
      const u=dx-p.x,v=dz-p.z;
      if(!boundary){
        const a=(dx*p.ez-dz*p.ex)*p.inv;
        if(a>=0&&a<=1&&(p.x*dz-p.z*dx)>=0&&(dx*p.qz-dz*p.qx)>=0){
          out.x=px;out.z=pz;out.u=dx;out.v=dz;return 0;
        }
      }
      const t=Math.max(0,Math.min(1,(u*p.ex+v*p.ez)*p.il));
      const d=(u-t*p.ex)**2+(v-t*p.ez)**2;
      if(d<best){
        best=d;bx=p.x+t*p.ex;bz=p.z+t*p.ez;
        nx=p.ez;nz=-p.ex;
      }
    }
    out.x=x+bx;out.z=z+bz;out.u=bx;out.v=bz;
    if(boundary){const l=Math.hypot(nx,nz);out.nx=nx/l;out.nz=nz/l}
    return Math.sqrt(best);
  }
  function sampleTop(px,pz){
    const dx=px-x,dz=pz-z;
    for(const p of edges){
      const u=(dx*p.qz-dz*p.qx)*p.inv,v=(p.x*dz-p.z*dx)*p.inv;
      if(u< -1e-7||v< -1e-7)continue;
      const w=Math.min(1,Math.max(0,(u+v-inset)/(1-inset)));
      const first=Math.min(w,Math.max(0,u));
      return top-first*p.drop-(w-first)*p.nextDrop;
    }
    return top;
  }
  function boundary(px,pz){const out={};project(px,pz,out,true);return out}
  store.add(rockSolid(x,z,r,-Infinity,top,'rock',{fixed:true,project,sampleTop,boundary}));
}

// Pedregal de San Ángel · offsets in metres east/south of 4143247400.
// OpenStreetMap contributors, ODbL, 2026-12-28. Main path 156360962,
// junctions 26804606, 233443292, 26530901 and scrub way 1085907994.
// https://www.openstreetmap.org/way/156360962
// https://www.openstreetmap.org/way/1085907994
// Xitle basalt and palo loco scrub, UNAM 2019, PDF p31:
// https://tesiunamdocumentos.dgb.unam.mx/ptd2019/agosto/0793199/0793199.pdf#page=31
// Opposite views of the yellow end, concrete feet and low lava ledges:
// https://mxc.com.mx/wp-content/uploads/2015/10/Archivo-MXCityPaseo-de-las-Esculturas-coatl-2.png
// https://i0.wp.com/conocecu.wordpress.com/wp-content/uploads/2018/11/paseo-de-las-esculturas-coatl-unam-cu.jpg?fit=1200%2C800&ssl=1
// https://img.chilango.com/2021/05/coatl-de-helen-escobedo-espacio-escultorico-de-la-unam.jpg
// Positions of individual outcrops and plants are estimates, not specimens.
// Retain the district's graded pavement, original art IDs and separate MUAC.
function pedregal(x,z,ground,parent,store,offset){
  const {base,vertices,rgb,indices,face,grade,post}=sculpture(x,z,ground,store,offset);
  const walk=[
    [139.5,48],[123.8,46.1],[108.2,44.1],[90.8,41.9],[80.1,50.9],[55.3,37.7],
    [35.5,42.5],[25.4,39.1],[16.7,25.8],[2,8.4],[-10.1,5.8],[-21.1,-18.1],
    [-36.3,-30.8],[-67.6,-30.5],[-81.1,-25.7],[-96.4,-36.2],[-98.3,-57.9]];
  const paths=[walk,[
    [-135.8,-57.9],[-98.3,-57.9],[-80.6,-68.2],[-47,-102.3],[-41.5,-117],[-24.6,-154]],
    [
    [1,140.4],[6.2,137],[31.2,134.4],[37,137.7],[39.9,137],[43.1,133],
    [47.8,131],[52.5,132.1],[55.2,134.3],[59.2,137.7],[62.6,137.5],[65.4,136.4],
    [67.5,133.9],[68.6,130.3],[67.9,126.7],[67.5,123.8],[68.4,119.8],[71.1,116.5],
    [75.3,114.9],[84.2,111.1],[86,108.4],[86.7,105.5],[86.3,102.2],[84.2,98.3],
    [82.5,95],[83.3,90.3],[86.3,87.4],[90.5,85.1],[92.5,82.4],[93,79.5],
    [91.8,76],[89,73.1],[86.2,71.3],[84.7,68.8],[85.3,66.3],[90.8,41.9],
    [93.7,27.4],[95.7,23.2],[105,18.8],[108.4,13.4],[105,2.7],[115,-12],
    [114.7,-16],[112.5,-20.7],[109.8,-22.7],[103.5,-20.7],[99.2,-19.2],[92.8,-20.1],
    [87.9,-22.3],[85.1,-25.9],[83.6,-30.8],[84.6,-36.6],[86.6,-40.9],[87.7,-47.1],
    [89.4,-52.3],[90.3,-60.2],[90.2,-65.4],[90,-72],[90.8,-75.7],[93.2,-81.2],
    [96.1,-85.8],[97.7,-88.9],[97.2,-92.1],[92.1,-96.5],[85.7,-100.8],[80.2,-103.7],
    [71.3,-100.2],[68.4,-100.3],[66,-104.6],[64.6,-107.1],[64.9,-111.8],[67.8,-115.2],
    [68.4,-118.7],[66.7,-124.1],[67.9,-127.6],[70.6,-130.8],[73.8,-131],[77.1,-133.4],
    [79.9,-136.2],[83.6,-141.7],[85.1,-144.3],[89.2,-153.8]],
    [
    [99,168.8],[97.6,150.1],[96,128.8],[99.5,89.6],[103.5,68.6],[108.2,44.1],
    [112.2,23.7],[122.7,-31.1],[123.1,-57.6],[118.7,-85.9],[109.1,-111.7]]];
  const scrub=[
    [114.1,348.5],[21.8,352.5],[9.5,286.5],[1.5,229.7],[-2.1,207.7],[3.7,201.6],
    [6.8,178.9],[-3.6,161.1],[-18.7,-192.8],[64.4,-177.3],[71.7,-172],[77.7,-164.4],
    [83.3,-152],[88.9,-138.2],[101,-108.9],[105.8,-97],[108.6,-88.9],[110.9,-86.9],
    [111.2,-83.5],[115.4,-81.3],[117.1,-74.8],[118.8,-73.4],[120.8,-59.3],[121.7,-30.9],
    [110.4,27.5],[80.7,25.4],[77.8,63.9],[102.9,66.5],[98.2,88.5],[94,129.3],
    [95.3,185.6],[114.1,348.5]];
  // Protect the six existing works and the view corridors to them.
  const art=[[-62.7,-62.2,7],[32.6,-57.4,10],[-36.5,-106.4,7],
    [-66.9,-21.1,8],[-90,.92,6]];
  let seed=4143247400;
  const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const pick=list=>list[Math.floor(rand()*list.length)];
  const segments=[];
  for(const line of paths)for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[u,v]=line[j],dx=u-a,dz=v-b;
    segments.push([a,b,dx,dz,1/(dx*dx+dz*dz)]);
  }
  function clear(a,b,r){
    if(Math.abs(a)<4.4+r&&Math.abs(b)<10.6+r)return false;
    if(Math.abs(a-2.65)<3.6+r&&b>7&&b<16.5+r)return false;
    for(const [u,v,w] of art)if((a-u)**2+(b-v)**2<(w+r)**2)return false;
    const margin=(1.65+r)**2;
    for(let j=0;j<segments.length;j++){
      const [u,v,dx,dz,inv]=segments[j];
      const t=Math.min(1,Math.max(0,((a-u)*dx+(b-v)*dz)*inv));
      if((a-u-dx*t)**2+(b-v-dz*t)**2<margin)return false;
    }
    return true;
  }
  function reserve(a,b){
    let yes=false;
    for(let j=1;j<scrub.length;j++){
      const [u,v]=scrub[j-1],[p,q]=scrub[j];
      if((v>b)!==(q>b)&&a<u+(p-u)*(b-v)/(q-v))yes=!yes;
    }
    // West shoulder adjoining the mapped trail. Stop before buildings
    // 50507349 and 272187560 and the hardscape to the south.
    return (yes&&a<97&&b> -139&&b<126)||
      (a>=-99&&a<0&&b>-119&&b<23&&(b>-69||a>-54));
  }
  const basalt=['#403c3b','#51494a','#403f43','#393a3d','#494448'];
  const skins=['#655e58','#716558','#554f4e','#655f60'];
  const green=['#687437','#586931','#7a803e','#425735','#536032'];
  const straw=['#b6a263','#c2b073','#948443','#929451','#777f40'];
  // Keep the path, reserve and artwork buffers. All radii stay inside the
  // existing disk. Retain every placement draw including both face picks.
  const lava=sculpture(x,z,ground,null,offset),uv=[];
  function rock(a,b,r,h,solid){
    const y=grade(a,b),start=tau*rand(),n=r>.8?7:5;
    const major=solid&&h>.45,inset=.34+.31*Math.abs(cos(3*start));
    const aspect=.56+.41*Math.abs(sin(2*start)),c=cos(start),s=sin(start);
    const low=[],rim=[],lip=[],peak=[a,y+h,b],edges=[];
    for(let j=0;j<n;j++){
      const t=tau*(j+rand()*.26)/n;
      const length=r*(.67+.33*rand()),u=length*cos(t),v=length*aspect*sin(t);
      const dx=c*u-s*v,dz=s*u+c*v;
      const drop=h*(.12+.48*rand()),outside=major?grade(a+dx,b+dz):y;
      low.push([a+dx,Math.min(y,outside)-.22-r*.35,b+dz]);
      rim.push([a+dx,y+h-drop,b+dz]);
      lip.push([a+dx*inset,major?y+h:y+h-drop*.46,b+dz*inset]);
    }
    const horizontal=p=>uv.push(p[0]*.81,p[2]*.81);
    const crust=skins[Math.floor(4*start/tau)];
    for(let i=0;i<n;i++){
      const j=(i+1)%n,p=rim[i],q=rim[j],ex=q[0]-p[0],ez=q[2]-p[2];
      const joint=pick(basalt),skin=pick(skins);
      const left=i===0||i===3?'#353435':joint;
      lava.face([low[i],p,q,low[j]],left);
      const l=Math.hypot(ex,ez),s0=a+i*.41;
      uv.push(s0,low[i][1],s0,p[1],s0+l,q[1],s0+l,low[j][1]);
      lava.face([p,lip[j],q],joint);
      horizontal(p);horizontal(lip[j]);horizontal(q);
      lava.face([p,lip[i],lip[j]],i%3?skin:joint);
      horizontal(p);horizontal(lip[i]);horizontal(lip[j]);
      lava.face([lip[i],peak,lip[j]],crust);
      horizontal(lip[i]);horizontal(peak);horizontal(lip[j]);
      if(major&&store){
        const dx=p[0]-a,dz=p[2]-b;
        edges.push({x:dx,z:dz,qx:q[0]-a,qz:q[2]-b,ex,ez,
          inv:1/(dx*ez-dz*ex),il:1/(ex*ex+ez*ez),drop:y+h-p[1],nextDrop:y+h-q[1]});
      }
    }
    if(major&&store)lavaContact(store,x+offset.x+a,z+offset.z+b,r,offset.y+base+y+h,edges,inset);
  }
  // Arching grass and folded succulent leaves grow out of the sampled soil.
  function tuft(a,b,h,wide){
    const y=grade(a,b)-.045,n=wide?13:7;
    const start=rand()*tau;
    for(let j=0;j<n;j++){
      const t=start+j*2.4,u=cos(t),v=sin(t),w=h*(wide ? .094 : .046);
      const l=h*(.53+.54*rand()),d=h*(.2+.65*j/n);
      const left=[a-v*w,y,b+u*w],right=[a+v*w,y,b-u*w];
      const tip=[a+d*u,y+l*(1-.44*j/n),b+d*v];
      if(wide){
        const mid=[a+.38*d*u,y+l*.57,b+.38*d*v];
        face([left,tip,mid],pick(['#567765','#729074','#748b61']));
        face([mid,tip,right],pick(['#335647','#4c6744','#53664b']));
      }else face([left,tip,right],pick(straw));
    }
  }
  function stem(p,q,r){
    for(let j=0;j<4;j++){
      const t=j*PI/2,u=cos(t)*r,v=sin(t)*r;
      face([[p[0]+u,p[1],p[2]+v],[p[0]-v,p[1],p[2]+u],
        [q[0]-v*.58,q[1],q[2]+u*.58],[q[0]+u*.58,q[1],q[2]+v*.58]],j%2?'#635046':'#89755c');
    }
  }
  function thicket(a,b,h){
    const y=grade(a,b),joint=[a+h*.044,y+h*.36,b-h*.05];
    stem([a,y-.15,b],joint,h*.055);
    const start=rand()*tau;
    for(let i=0;i<5;i++){
      const t=start+i*2.4,dx=h*.29*cos(t),dz=h*.29*sin(t);
      const p=[a+dx,y+h*(.59+.32*rand()),b+dz];
      stem(joint,p,h*.029);
      const cap=[p[0],p[1]+h*.24,p[2]],root=[p[0],p[1]-h*.13,p[2]];
      const edge=[];
      for(let j=0;j<5;j++){
        const u=t+j*tau/5,r=h*(.19+.12*rand());
        edge.push([p[0]+cos(u)*r,p[1]+h*.08*rand(),p[2]+sin(u)*r]);
      }
      for(let j=0;j<5;j++){
        const k=(j+1)%5;
        face([root,edge[j],edge[k]],pick(['#344932','#465231','#455534']));
        face([edge[k],edge[j],cap],pick(green));
      }
    }
    if(h>1.6)post(a,b,.054*h,y+h*.49,y-.15,'plant');
  }
  // Fine shoulder material follows both bends through the first view.
  // The road renderer owns the 2.30 m walk. Do not lay a second deck.
  for(let j=1;j<walk.length;j++){
    const [a,b]=walk[j-1],[u,v]=walk[j],l=Math.hypot(u-a,v-b);
    const nx=(b-v)/l,nz=(u-a)/l;
    for(const side of [-1,1])for(let d=.4;d<l;d+=.62+rand()*.83){
      const w=side*(1.86+rand()*1.18),px=a+nz*d+nx*w,pz=b-nx*d+nz*w;
      if(!reserve(px,pz)||!clear(px,pz,.35))continue;
      if(rand()<.54)rock(px,pz,.14+.21*rand(),.07+.19*rand(),false);
      else tuft(px,pz,.17+rand()*.27,false);
    }
  }
  // Broken lava fans and straw patches beside, never across, the steel.
  for(const side of [-1,1])for(let i=0;i<115;i++){
    const a=side*(3.9+rand()*9),b=rand()*31-15;
    if(Math.hypot(a-2.65,b-9.12)<3.4||!clear(a,b,.23))continue;
    if(i%4===0)rock(a,b,.36+rand()*.31,.16+.22*rand(),false);
    else tuft(a,b,.25+.43*rand(),i%8===1);
  }
  // The ground at the yellow portal stays low. Smaller fractures and
  // grass at the slab edge keep the sightline through all twenty frames.
  for(let i=0;i<90;i++){
    const u=(i%2?1:-1)*(2.5+rand()*1.9),v=rand()*12-6;
    const a=u*cos(-.146)+v*sin(-.146),b=v*cos(-.146)-u*sin(-.146);
    if(b>4.1||Math.abs(a)<2.2)continue;
    if(i%3)tuft(a,b,.17+rand()*.18,false);
    else rock(a,b,.14+.23*rand(),.07+.09*rand(),false);
  }
  for(let i=0;i<435;i++){
    const radius=i<150?9+rand()*38:35+rand()*114,t=rand()*tau;
    const a=radius*cos(t),b=radius*sin(t);
    if(!reserve(a,b)||!clear(a,b,2.5))continue;
    const size=.7+rand()*1.5;
    rock(a,b,size,size*(.32+.31*rand()),true);
    if(i%3!==0){
      const h=.86+rand()*(radius<20?1.35:3.4);
      const u=a+size*.81,v=b+size*.56;
      if(clear(u,v,h*.6))thicket(u,v,h);
    }
    for(let j=0;j<(radius<38?6:2);j++){
      const u=a+(rand()-.5)*5,v=b+(rand()-.5)*5;
      if(!clear(u,v,.75))continue;
      if(j%3===0)rock(u,v,.42+.32*rand(),.17+.23*rand(),false);
      else tuft(u,v,.36+.56*rand(),j%3===1);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,base,z);
  // Separate basalt from the grass so only solid lava casts new shadows.
  const stone=new T.BufferGeometry();
  stone.setAttribute('position',new T.Float32BufferAttribute(lava.vertices,3));
  stone.setAttribute('color',new T.Float32BufferAttribute(lava.rgb,3));
  stone.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  stone.setIndex(lava.indices);stone.computeVertexNormals();
  const map=lavaGrain(),finish=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
  const outcrop=new T.Mesh(stone,finish);
  outcrop.name='Pedregal · Xitle';
  outcrop.position.copy(mesh.position);
  outcrop.castShadow=outcrop.receiveShadow=true;
  parent.add(outcrop);
  stone.addEventListener('dispose',()=>{map.dispose();finish.dispose()});
  mesh.name='Pedregal · Paseo de las Esculturas';
  mesh.receiveShadow=true;
  parent.add(mesh);
  geometry.addEventListener('dispose',()=>material.dispose());
}
