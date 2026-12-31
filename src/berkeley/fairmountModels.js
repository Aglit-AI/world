import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Metres. Published overall dimensions constrain the hand-drawn profiles.
// Local +Z faces the observer before rotation. No borrowed geometry.
export function fairmount({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,post,grid,face,block,oval,beam,disk}=g;
  frame(0,0,work.yaw);
  const {PI,sin,cos}=Math,tau=2*PI,S=[-1,1];
  const metal=0xbfcbd1,light=0xe4e9ec,dark=0x252829,bronze=0x50665c,patina=0x729081,
    stone=0xb5ada2,shadow=0x81796e,red=0xc63820,gold=0xc49641;
  function plinth(w,h,d,c=stone,y=0){
    block(0,y+h/2,0,w,h,d,c);
    contact(0,0,w,d,y+h);
  }
  function line(ps,r,c,n=7){
    for(let i=1;i<ps.length;i++)beam(ps[i-1],ps[i],Array.isArray(r)?r[i-1]:r,c,Array.isArray(r)?r[i]:r,n);
  }
  function ring(a,y,b,rx,ry,r,c,tilt=0,n=32){
    line(Array.from({length:n+1},(_,i)=>{
      const t=i*tau/n;return [a+rx*cos(t),y+ry*sin(t)*cos(tilt),b+ry*sin(t)*sin(tilt)];
    }),r,c,6);
  }
  function foot(a,b,r,h,c){
    const y=grade(a,b);
    disk(a,b,y-.13,.18,r,c,r,10);post(a,b,r,h);return [a,y,b];
  }
  // Small relief details use a short shared section rather than a
  // full sphere per lock of hair, fingertip or constellation point.
  function detail(x,y,z,w,h,d,c=bronze,t=0,p=0){
    const ct=cos(t),st=sin(t),cp=cos(p),sp=sin(p);
    const n=Math.max(w,h,d)>.215?8:5;
    grid(n,n===8?5:3,(u,v)=>{
      const a=tau*u,b=PI*(v-.5),r=cos(b);
      const i=w*r*sin(a),j=h*sin(b),k=d*r*cos(a),f=j*cp-k*sp;
      return [x+i*ct-f*st,y+i*st+f*ct,z+j*sp+k*cp];
    },c);
  }
  // Joined ridges and folds, including a narrow end on exposed strokes.
  function ridge(ps,rs,c,n=5){
    const dirs=[];
    let u=new T.Vector3(1,0,0);
    for(let i=0;i<ps.length;i++){
      const a=ps[Math.max(0,i-1)],b=ps[Math.min(ps.length-1,i+1)];
      const t=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      if(Math.abs(t.dot(u))>.96)u.set(0,Math.abs(t.y)<.75?1:0,Math.abs(t.y)<.75?0:1);
      u=u.clone().addScaledVector(t,-t.dot(u)).normalize();
      dirs.push([u,t.clone().cross(u)]);
    }
    grid(Math.min(n,6),ps.length-1,(f,v)=>{
      const i=Math.round(v*(ps.length-1)),p=ps[i],[a,b]=dirs[i];
      const r=Array.isArray(rs)?rs[i]:rs,h=r*cos(tau*f),k=r*sin(tau*f);
      return [p[0]+a.x*h+b.x*k,p[1]+a.y*h+b.y*k,p[2]+a.z*h+b.z*k];
    },c);
  }
  switch(id){
  case 'fairmount-iroquois':{
    // The tall outer upright and low return form an L. A second,
    // shorter upright carries a curved pivot plate between the braces.
    const vermilion=0xe24d31,web=0xcc3920,edge=0xa8321b;
    function girder(p,q,w=.68,d=.43,roll=0,ink=vermilion){
      const axis=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize();
      const u=new T.Vector3(-axis.y,axis.x,0).normalize().applyAxisAngle(axis,roll),v=axis.clone().cross(u);
      const at=(a,b,c)=>new T.Vector3(...a).addScaledVector(u,b).addScaledVector(v,c).toArray();
      function slab(b,t,l){
        const path=[[-t,-l],[t,-l],[t,l],[-t,l]];
        const r=path.map(([x,y])=>at(p,x+b,y)),s=path.map(([x,y])=>at(q,x+b,y));
        face(r,edge);face(s,ink);
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          face([r[i],r[j],s[j],s[i]],b?(i%2?ink:red):(i%2?red:web));
        }
      }
      slab(0,w*.5,.018);
      for(const s of S)slab(w*.5*s,.019,d*.5);
    }
    const leg=(x,z,w,d)=>{
      const y=grade(x,z);
      block(x,y+.019,z,w,.058,d,red);
      post(x,z,.38,2.45);
      return [x,y+.025,z];
    };
    const knee=[-.9,5.78,-.36],hinge=[-.9,7.37,-.36];
    girder(leg(1.93,1.41,.89,.71),[1.93,12.19,1.41],.62,.42);
    girder(leg(-.9,-.36,.98,.85),[-.9,8.08,-.36],.69,.45);
    girder([1.96,.378,1.41],[6.29,.378,1.41],.725,.53);
    face([[6.29,.015,1.41],[6.29,.748,1.41],[6.51,.015,1.41]],web);
    contact(4.15,1.41,4.44,.54,.77);
    for(const h of [2.99,6.79])girder([-.9,h,-.36],[1.93,h,1.41],.69,.51);
    for(const [x,z,t] of [[-5.3,4.16,.19],[-1.57,-4.55,-.28]]){
      girder(leg(x,z,1.11,.84),hinge,.76,.54,t);
      post(.88*x-.108,.88*z-.043,.366,2.13);
    }
    const tip=[-6.04,7.42,-2.79];
    girder([-.87,3.24,-.36],tip,.69,.51,-.22);
    const bar=[-3.16,7.79,2.68];
    girder(bar,[1.93,7.26,1.41],.61,.43);
    girder([-4.04,9.67,3.96],[-1.03,5.56,1.08],.47,.49,.1);
    girder([-1.03,5.56,1.08],[4.53,4.51,2.15],.36,.39);
    girder(knee,[-1.03,5.56,1.08],.57,.55);
    for(const s of S){
      beam([-4.79,6.65,-2.19+s*.13],[-2.32,7.74,2.44+s*.13],.013,dark,.013,5);
      beam([-4.79,6.65,-2.19+s*.13],[-4.54,6.804,-1.73+s*.13],.038,edge,.028,5);
    }
    block(-.9,6.13,-.075,.79,2.46,.105,edge);
    block(-.9,6.13,-.011,1.49,.71,.073,red);
    for(const s of S)for(let i=0;i<10;i++){
      const x=-.9+s*.239,y=4.26+.38*i;
      beam([x,y,-.15],[x,y,.085],.048,edge,.048,6);
    }
    // Rolled strip around the central joint, open below the pivot.
    grid(28,1,(u,v)=>{
      const t=-.72+5.14*u,r=.69+.435*v;
      return [-1.12-r*cos(t),6.3+r*sin(t),.24+.58*sin(t)];
    },vermilion);
    beam([-.91,6.25,-.62],[-.91,6.25,.53],.346,edge,.352,16);
    beam([-.91,6.25,.52],[-.91,6.25,.6],.218,red,.218,14);
    break;
  }
  case 'fairmount-symbiosis':{
    // Ewing's broadside and end views show two distinct feet, a torn
    // elbow and a finer stem pushing through the fallen crown.
    const steel=0xb7c5cd,seam=0x8d9da9;
    function stem(x,z,r,h){
      const y=grade(x,z);
      post(x,z,r,h);
      return [x,y-.13,z];
    }
    const a=stem(3.54,.27,.321,5.41),b=stem(.19,-.07,.139,5.44);
    const trunk=[a,[3.54,.87,.28],[3.47,1.71,.24],[3.54,2.14,.21],
      [3.57,3.19,.18],[3.48,3.67,.16],[3.49,4.51,.18],[3.42,5.19,.12],
      [3.21,5.41,.13],[2.19,5.53,.09],[1.47,5.52,.02],[.66,5.57,-.09],
      [.07,5.76,-.12],[-.69,6.12,-.32],[-1.48,6.38,-.24],[-2.07,6.72,.1]];
    const rs=[.327,.309,.296,.295,.281,.28,.266,.257,.253,.243,.226,.21,.192,.145,.102,.067];
    line(trunk,rs,steel,12);
    for(let i=1;i<13;i++){
      const p=trunk[i],q=trunk[i+1],r=rs[i]+.008;
      beam(p,p.map((v,j)=>v+(q[j]-v)*.064),r,i%3?metal:seam,r,10);
    }
    line([b,[.28,1.58,-.08],[.204,2.53,-.14],[.227,3.67,-.21],[.32,4.29,-.16],
      [.31,5.18,.113],[.5,5.55,.27],[.33,5.93,.31],[-.04,6.45,.4]],
      [.135,.124,.115,.111,.11,.105,.101,.086,.071],metal,9);
    // Crumpled, split pipe at the outside of the break.
    for(let i=0;i<11;i++){
      const t=i*tau/11,y=5.42+.239*cos(t),z=.12+.242*sin(t);
      const p=[3.4,y,z],q=[3.75,y+.043,z],tip=[4.19+.33*cos(2*t),y+.061,z+.09*sin(t)];
      face([p,q,tip,[3.7,y+.081*cos(t+1.4),z+.098*sin(t+1.4)]],i%2?seam:metal);
      beam(p,tip,.038,i%3?steel:shadow,.005,4);
      if(i%3===0)beam([3.58,4.52,.13],[3.88+.16*sin(t),5.03+.34*cos(t),z],.064,seam,.004,5);
    }
    // Each scaffold has its own direction and fork. End twigs follow
    // the parent with slight bends rather than a repeating fork angle.
    function spray(path,r,i){
      ridge(path,path.map((_,j)=>r*(1-.96*j/(path.length-1))),metal,6);
      for(let j=1;j<path.length-1;j++){
        const p=path[j],q=path[j+1],s=(i+j)%2?1:-1,h=.5+.22*cos(i*2+j);
        const x=(q[0]-p[0])*.64+s*.31,y=(q[1]-p[1])*.66+.19*sin(i+j),z=.41*cos(3*i+j);
        const at=(f,k)=>[p[0]+x*f+k*s*.09,p[1]+y*f+k*.13,p[2]+z*f-k*.14];
        ridge([p,at(.48,1),at(1,.4),at(1+h,1.5)],[r*.34,r*.24,r*.112,.004],light,4);
        if(j<4)ridge([at(.48,1),at(.84,1.8),at(1+h*.46,2.2)],[.016,.009,.003],steel,4);
      }
    }
    const c=trunk[12],d=trunk[14],e=trunk[15];
    [
      [e,[-2.74,6.92,.18],[-3.38,7.42,.24],[-3.66,7.37,.3],[-4.22,7.77,.36],[-4.95,8.05,.56]],
      [d,[-1.75,6.96,.24],[-1.52,7.65,.68],[-1.55,8.17,.77],[-1.82,8.63,.81],[-1.77,9.16,.84]],
      [d,[-2.61,5.99,-.68],[-3.91,6.04,-.95],[-4.46,6.32,-1.22],[-5.01,6.18,-1.31],[-5.69,6.41,-1.48]],
      [c,[-.65,5.8,.39],[-1.1,5.99,.65],[-1.8,5.71,.91],[-2.24,5.04,1.28],[-2.88,4.63,1.64],[-3.77,4.12,2.07],[-4.66,3.57,2.32]],
      [c,[-.48,6.02,-.72],[-1.3,6.12,-1.74],[-2.12,6.55,-2.32],[-2.9,6.45,-3.05],[-3.83,6.72,-3.21]],
      [e,[-2.62,7.78,-.22],[-2.71,8.67,-.63],[-3.01,9.18,-.77],[-3.39,9.41,-1.19],[-3.77,9.84,-1.47]],
      [[-.04,6.45,.4],[-.22,6.94,.6],[-.15,7.52,.76],[-.42,8.22,1.01],[-.31,8.84,1.19],[-.53,9.66,1.33],[-.47,10.358,1.44]],
      [[.33,5.93,.31],[.97,6.29,.69],[1.57,7.31,.7],[1.78,7.58,.91],[2.21,8.22,1.09]],
      [[.31,5.18,.113],[-.4,5.32,.69],[-1.38,5.19,1.24],[-2.29,5.59,2.12],[-2.97,5.59,2.71],[-3.37,5.73,3.16]],
      [c,[-.84,5.09,-.81],[-1.33,4.58,-1.22],[-1.83,4.43,-1.49],[-2.42,3.93,-1.81]],
      [d,[-2.15,6.12,.63],[-2.54,5.81,1.37],[-3.47,5.75,1.93],[-4.32,5.93,2.45]],
      [c,[.84,6.29,-.71],[1.18,7.16,-1.26],[1.54,7.54,-1.88],[2.49,7.95,-2.33]],
    ].forEach((p,i)=>spray(p,i===2||i===4?.114:.074,i));
    break;
  }
  case 'fairmount-kopernik':{
    // Square granite pedestal seen corner first. The wide oval is
    // a folded metal channel and the sun is crossed by two thin vanes.
    const granite=0x8c6a58,alloy=0xb4b4ab,edge=0x8f908e;
    block(0,.941,0,1.24,1.882,1.24,granite,PI/4);
    block(0,2.719,0,1.674,1.674,1.674,granite,PI/4);
    contact(0,0,1.674,1.674,3.556,PI/4);
    const wheel=(u,r,d)=>[2.4384*r*cos(tau*u),5.478+1.28*r*sin(tau*u),d+.36*r*sin(tau*u)];
    for(const s of S){
      grid(64,1,(u,v)=>wheel(u,.836+.164*v,s*.164),s>0?light:metal);
      grid(64,1,(u,v)=>wheel(u,s>0?1:.836,.328*v-.164),s>0?alloy:edge);
    }
    const bend=[[0,3.565,-.01],[.27,3.889,-.45],[.315,5.595,-.381]];
    for(let i=0;i<bend.length-1;i++){
      const a=bend[i],b=bend[i+1];
      for(const s of S)
        face([[s*.365,a[1],a[2]-.19],[s*.365,a[1],a[2]+.19],
          [s*.365,b[1],b[2]+.19],[s*.365,b[1],b[2]-.19]],alloy);
      for(const s of S)face([[-.365,a[1],a[2]+s*.19],[.365,a[1],a[2]+s*.19],
        [.365,b[1],b[2]+s*.19],[-.365,b[1],b[2]+s*.19]],s>0?metal:edge);
    }
    for(const s of S){
      face([[0,3.69,-.23],[s*.26,3.78,-.19],[s*2.18,4.881,-.28],[s*2.18,5.077,-.28]],alloy);
      face([[-.59,7.214,.418+s*.008],[.59,7.214,.418+s*.008],[0,5.489,.173+s*.008]],light);
    }
    beam([0,5.572,.036],[0,5.561,.057],.762,alloy,.762,48);
    beam([-.013,5.568,.021],[.013,5.568,.021],.831,metal,.831,48);
    const axis=[0,5.566,.048];
    for(const s of S)grid(40,1,(u,v)=>{
      const a=u*tau;
      return [axis[0]+.756*cos(a)*v,axis[1]+.422*sin(a)*v,axis[2]-.671*sin(a)*v+s*.011];
    },s>0?light:metal);
    break;
  }
  case 'fairmount-three-discs':{
    // Thin interlocking sheets. The third disc is a bite cut into
    // the curved edge of the long plate, open above and to the right.
    plinth(2.39,.04,2.07,0xbcb5a9);
    const iron=0x1c1e21,c=0x282b30;
    const sheet=(p,q,ink=iron)=>{
      for(let j=1;j<p.length;j++)face([p[j-1],p[j],q[j],q[j-1]],ink);
    };
    const A=[-.38,1.83,-.06],B=[-.33,.657,-.026],C=[1.056,.04,.56];
    const arc=Array.from({length:23},(_,i)=>{
      const t=1.237+i*4.7/22;
      return [.479+.207*cos(t),.887+.207*sin(t),.422+.103*cos(t)];
    });
    for(let i=1;i<arc.length;i++){
      const p=arc[i-1],q=arc[i],root=i<10?A:i<18?B:C;
      face([root,p,q],iron);
      if(i===10)face([A,B,p],iron);
      if(i===18)face([B,C,p],iron);
    }
    const outer=[.93,.53,.586],nose=[.995,.041,.526];
    face([C,arc[22],outer],iron);
    face([B,C,nose],iron);
    face([A,[.226,1.603,.238],arc[0]],iron);
    beam([.33,1.47,.327],[.323,1.47,.348],.244,iron,.244,32);
    // The oblique roundel and upturned fin emerge behind the saddle.
    beam([-.45,1.624,-.382],[-.433,1.624,-.388],.26,iron,.26,32);
    sheet([B,[-.5,.93,-.18],[-.79,1.818,-.335],[-1.019,2.54,-.42]],
      [A,[-.477,1.917,-.176],[-.845,2.416,-.361],[-1.063,2.591,-.439]],c);
    sheet([[.118,.04,-.855],[.07,.61,-.7],[-.134,1.436,-.433],[-.248,1.834,-.212],[-.145,2.547,-.086]],
      [[-.012,.04,-.829],[-.187,.571,-.595],[-.39,.88,-.218],[-.421,1.581,-.126],[-.251,2.457,-.027]],iron);
    sheet([[-1.06,.04,.854],[-.914,.677,.65],[-.687,1.287,.366],A,[-.187,2.591,-.277]],
      [[-.923,.04,.839],[-.673,.487,.549],[-.513,.627,.29],B,[-.226,1.748,-.174]],c);
    face([A,[-.185,2.586,-.276],[-.244,2.454,-.027]],iron);
    face([B,[-.02,1.15,.165],C],c);
    face([[-.468,1.21,.131],[-.864,1.913,-.348],A],iron);
    for(let i=0;i<8;i++)
      detail(-.328+i*.057,1.316-.016*i,.019+.027*i,.014,.014,.014,c);
    contact(0,0,1.89,1.47,1.66);
    // Low edges of the three splayed feet beyond the central contact.
    contact(-.99,.791,.14,.126,.65);
    contact(.053,-.794,.13,.122,.65);
    contact(1,.558,.112,.066,.65);
    break;
  }
  case 'fairmount-porthcurno':{
    plinth(.97,1.045,.88);
    // The lower oval opens again on the narrow side. The diagonal web separates
    // the two upper perforations. Model both mouths of each passage.
    const shell=0x374944,edge=0x435550,inside=0xa47751,lip=0x775942;
    const profile=[[-.231,1.103],[-.275,1.32],[-.32,1.67],[-.371,2.16],[-.378,2.42],
      [-.367,2.69],[-.309,3.04],[-.257,3.31],[-.223,3.593],[-.041,3.612],[.29,3.599],
      [.294,3.342],[.367,3.225],[.381,2.983],[.355,2.601],[.314,2.272],[.265,1.82],
      [.214,1.446],[.146,1.106]];
    const holes=[[-.045,1.718,.128,.424,-.027],[.094,3.114,.149,.335,-.015],[-.177,2.769,.085,.429,-.044]];
    const ovalPath=([a,y,w,h,lean],scale,side)=>Array.from({length:32},(_,i)=>{
      const t=tau*i/32,u=sin(t),v=cos(t);
      return [a+scale*(w*v*(1+.14*u*u)+lean*u)+side*.008,y+scale*h*u];
    });
    const skin=(x,y,s)=>s*(.247-.063*(y-2.4)**2-.294*x*x)+.028*sin(y*3+x*4);
    const at=(p,s)=>[...p,skin(...p,s)];
    function join(a,b,c,skip=()=>false){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        if(!skip(i))face([a[i],a[j],b[j],b[i]],c);
      }
    }
    const throats=[];
    for(const s of S){
      const rings=holes.map(h=>ovalPath(h,1.064,s));
      const vec=ps=>ps.map(p=>new T.Vector2(...p));
      const vs=[profile,...rings].flat().map(p=>at(p,s));
      for(const t of T.ShapeUtils.triangulateShape(vec(profile),rings.map(vec)))
        face(t.map(i=>vs[i]),shell);
      throats.push(rings.map((r,i)=>{
        const bore=ovalPath(holes[i],.928,s).map(p=>[...p,skin(...p,s)-s*.036]);
        join(r.map(p=>at(p,s)),bore,edge);
        return bore;
      }));
    }
    join(profile.map(p=>at(p,-1)),profile.map(p=>at(p,1)),shell,i=>i===2);
    for(let i=0;i<3;i++)join(throats[0][i],throats[1][i],i===1?lip:inside,j=>!i&&j>=12&&j<18);
    // Pierced return through the left cheek, connected to the first bore.
    const rim=[...S.flatMap(s=>[at(profile[s<0?3:2],s),at(profile[s<0?2:3],s)])];
    const vent=Array.from({length:14},(_,i)=>{
      const a=tau*(i-.5)/14,y=1.918+.196*cos(a);
      return [-.32-.051*(y-1.67)/.49,y,-.092*sin(a)];
    });
    const yz=ps=>ps.map(p=>new T.Vector2(p[1],p[2]));
    const cheek=rim.concat(vent);
    for(const t of T.ShapeUtils.triangulateShape(yz(rim),[yz(vent)]))face(t.map(j=>cheek[j]),shell);
    join(vent,throats[0][0].slice(12,19).concat(throats[1][0].slice(12,19).reverse()),inside);
    block(0,1.078,0,.71,.073,.439,0x303733);
    contact(0,0,.76,.535,3.612);
    break;
  }
  case 'fairmount-aero':{
    // Sims's column rises 9 ft 8 in. The open bronze globe is six
    // feet across within the larger meridian and equatorial cradle.
    const gray=0x5b5953,brass=0xdeaf50,pale=0xf0cc77,shade=0xab7735;
    for(const [y,h,r,t] of [[-.09,.187,.752,.748],[.097,.114,.687,.596],
      [.211,1.284,.566,.552],[1.498,1.137,.552,.529],[2.635,.036,.539,.538],
      [2.671,.082,.527,.479],[2.753,.177,.478,.469],[2.93,.016,.462,.462]])
      disk(0,0,y,h,r,gray,t,24);
    post(0,0,.722,2.946);
    // Bronze foot, curved supports and tapered globe above the granite.
    post(0,0,.455,3.08,2.946);
    post(0,0,.64,3.50,3.08);
    post(0,0,.85,3.91,3.50);
    post(0,0,1.096,4.79,3.91);
    post(0,0,.85,5.14,4.79);
    post(0,0,.51,5.385,5.14);
    disk(0,0,2.946,.061,.455,shade,.438,20);
    for(let i=0;i<13;i++){
      const a=i*tau/13;
      detail(.39*cos(a),3.021,.39*sin(a),.115,.077,.1,brass);
    }
    const y=4.352,R=.9144;
    for(const s of S){
      // Curled supports under the meridian.
      ridge([[.18*s,3.034,.104*s],[.34*s,3.171,.182*s],[.571*s,3.221,.119*s],
        [.602*s,3.308,.117*s],[.516*s,3.356,.109*s],[.455*s,3.305,.13*s]],
        [.105,.115,.067,.045,.037,.02],brass);
      for(let k=0;k<3;k++)ridge([[-.12*s,3.131,.19*s],[.147*s,3.139+.045*k,.327*s],
        [.4*s,3.262+.039*k,.272*s],[.473*s,3.264+.05*k,.151*s]],[.076,.043,.032,.004],k===1?brass:pale,5);
    }
    function orbit(x,h,z,w,d,r,c,t,n){
      grid(n,4,(u,v)=>{
        const a=u*tau,b=v*tau,dr=r*cos(b),s=r*sin(b),j=(d+dr)*sin(a);
        return [x+(w+dr)*cos(a),h+j*cos(t)-s*sin(t),z+j*sin(t)+s*cos(t)];
      },c);
    }
    orbit(0,y,0,1.004,1.004,.029,brass,0,40);
    orbit(0,y,0,1.05,1.05,.046,brass,PI/2,42);
    orbit(0,y,0,1.082,1.082,.011,pale,PI/2,42);
    const on=(a,h,r=R)=>[r*sin(a)*cos(h),y+r*sin(h),r*cos(a)*cos(h)];
    function stroke(ps,r,col){
      const path=ps.map(([a,h])=>on(a,h));
      const dirs=path.map((p,i)=>{
        const v=new T.Vector3(...p);v.y-=y;v.normalize();
        const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
        const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(v).normalize();
        return [v,d];
      });
      grid(3,path.length-1,(u,t)=>{
        const i=Math.round(t*(path.length-1)),p=path[i],[n,d]=dirs[i],w=Array.isArray(r)?r[i]:r;
        const a=w*cos(tau*u),b=w*sin(tau*u);
        return [p[0]+a*n.x+b*d.x,p[1]+a*n.y+b*d.y,p[2]+a*n.z+b*d.z];
      },col);
    }
    for(const s of S){
      const a=s*PI/2,h=s*.58;
      beam(on(a,h,.885),on(a,h,1.088),.034,shade,.027,8);
      detail(...on(a,h,1.067),.064,.061,.058,pale);
    }
    // Narrow struts behind the relief leave gaps between constellations.
    for(let k=0;k<6;k++){
      frame(0,0,work.yaw+PI*k/6);
      orbit(0,y,0,R,R,.014,shade,0,18);
    }
    frame(0,0,work.yaw);
    for(const t of [-.91,-.5,.49,.9])orbit(0,y+sin(t)*R,0,R*cos(t),R*cos(t),.012,shade,PI/2,18);
    for(let k=0;k<12;k++){
      const a=tau*k/12,h=.34*sin(a+.4),s=k%2?1:-1;
      const arc=(ps,r=.019,col=brass)=>stroke(ps.map(([u,v])=>[a+u,h+v]),r,col);
      const dot=(u,v,r,c=brass)=>detail(...on(a+u,h+v),r,r*.929,r*.88,c);
      if([0,1,4,9].includes(k)){
        arc([[-.176,.014],[-.054,.059],[.074,.046],[.129,.138]],[.044,.102,.089,.054]);
        dot(.152,.158,.062);
        for(const j of S){
          arc([[.105*j,.036],[.153*j,-.071],[.209*j,-.12]],[.048,.029,.012]);
          arc([[.149,.18],[.145+.061*j,.248],[.119+.042*j,.286]],[.027,.016,.011],pale);
        }
        arc([[-.162,.021],[-.21,.137],[-.182,.151]],.015,pale);
      }else if([2,5,8,10].includes(k)){
        for(const x of k===2?[-.097,.097]:[0]){
          dot(x,.154,.054,pale);
          arc([[x,.11],[x+.021,.037],[x-.017,-.076]],[.055,.075,.043]);
          for(const j of S){
            arc([[x,.084],[x+.076*j,.047],[x+.104*j,.136*j]],[.031,.023,.014]);
            arc([[x,-.057],[x+.057*j,-.137],[x+.069*j,-.241]],[.038,.028,.013]);
          }
        }
        if(k===8)arc([[.105,-.12],[.184,0],[.112,.182],[.105,-.12]],.014,pale);
        if(k===10)for(let i=0;i<3;i++)arc([[-.109,-.103],[-.18,.025*i-.139],[-.201,.025*i-.285]],.012,pale);
      }else if(k===6){
        arc([[-.211,.074],[.211,.074]],.022);
        arc([[0,-.12],[0,.207]],.026);
        for(const j of S)arc([[.139*j,.071],[.209*j,-.104],[.072*j,-.104],[.139*j,.071]],.016,pale);
      }else if(k===11){
        for(const j of S)arc([[-.191*j,.138*j],[-.052*j,.1*j],[.11*j,.119*j],[.196*j,.065*j]],[.017,.048,.081,.005]);
      }else{
        dot(-.044,0,.083);
        for(const j of S)for(let i=0;i<4;i++)arc([[-.051,0],[-.147+.072*i,.098*j],[-.174+i*.085,.16*j]],[.029,.016,.008]);
        if(k===7)arc([[0,0],[.16,.015],[.206,.097],[.174,.163],[.131,.124]],[.054,.033,.03,.018,.004]);
      }
      for(const j of S){
        const t=j*(.699+.116*sin(k*2.7));
        stroke([[a-.215,t],[a,t+.216*j],[a+.213,t-.119*j],[a+.025,t-.206*j]],.028,brass);
        stroke([[a,t],[a+.121,t+.215*j],[a+.285,t+.426*j]],[.092,.069,.018],pale);
        for(let i=0;i<5;i++){
          const q=i*tau/5;
          face([on(a+.016*cos(q-.96),t+.017*sin(q-.96),1.009),
            on(a+.051*cos(q),t+.041*sin(q),1.005),on(a+.016*cos(q+.96),t+.017*sin(q+.96),1.009)],dark);
        }
      }
    }
    break;
  }
  case 'fairmount-triune':{
    plinth(2.25,1.98,2.25,shadow);
    for(let i=0;i<3;i++){
      frame(0,0,work.yaw+i*tau/3);
      for(const s of S)grid(38,9,(u,v)=>{
        const t=tau*u,k=v-.5,r=1.46+.95*k*cos(t*.5)+.043*s;
        return [1.12+r*cos(t),5.02+(2.42+1.12*k)*sin(t),1.86*k*sin(t*.5)+.64*sin(t)+.045*s];
      },s===1?0x454a46:0x313934);
    }
    // The bronze sits above the square plinth. Keep the ground approach clear.
    post(0,0,1.52,3,1.98);
    break;
  }
  case 'fairmount-two-lines':{
    disk(0,0,-.15,.31,.51,stone);
    disk(0,0,.13,10.37,.177,metal,.066,14);post(0,0,.48,10.6);
    for(const s of S){
      const t=s>0?.98:.36;
      const p=[0,10.38,s*.16],q=[s*7.96*cos(t),10.38+7.96*sin(t),s*.16];
      beam(p,q,.087,light,.014,7);
      beam(p,[-s*1.18*cos(t),10.38-1.18*sin(t),s*.16],.105,metal,.139,8);
      beam([0,10.38,0],p,.15,dark,.15,12);
    }
    break;
  }
  case 'fairmount-we-lost':{
    // Four square posts. The beams over the two open doorways run
    // perpendicular to the low sills on the two window faces.
    const size=3.2512,w=size/4,d=1.5*w;
    const coat=0x191d25;
    for(const s of S){
      for(const t of S){
        const x=d*s,z=d*t,y=Math.min(0,grade(x,z))-.035;
        block(x,(size+y)/2,z,w,size-y,w,coat);
        contact(x,z,w,w,size);
      }
      block(0,size-w/2,s*d,2*w,w,w,coat);
      contact(0,s*d,2*w,w,size,0,size-w);
      const y=Math.min(0,grade(s*d,0))-.035;
      block(s*d,(w+y)/2,0,w,w-y,2*w,coat);
      contact(s*d,0,w,2*w,w);
    }
    break;
  }
  case 'fairmount-brick-house':{
    const c=0x4f4b4c,rib=0x585454,hair=0x3c393a,crease=0x231f20;
    const clay=[[0,1.333],[.62,1.331],[1.08,1.295],[1.54,1.216],
      [1.96,1.084],[2.26,.916],[2.488,.69],[2.586,.41],[2.68,.298],
      [3.09,.27],[3.42,.319]];
    body(clay.map(([y,r])=>[y,r,r]),c,28);
    post(0,0,1.37,2.58);
    // Stagger the breaks on adjacent ribs. Each raised section follows
    // the curve of the dome itself, with a recess between sections.
    for(let i=0;i<20;i++){
      frame(0,0,work.yaw+i*tau/20);
      const at=y=>{
        const k=clay.findIndex(([h])=>y<=h),[a,b]=clay[k-1],[h,r]=clay[k];
        return [0,y,b+(r-b)*(y-a)/(h-a)-.002];
      };
      const runs=i%2?[.016,.54,1.06,1.56,1.99,2.315,2.493]:[.016,.31,.87,1.37,1.83,2.17,2.429];
      for(let j=1;j<runs.length;j++){
        const lo=runs[j-1],hi=runs[j]-.014;
        const r=.048-.002*j;
        ridge([at(lo),at((lo+hi)/2),at(hi)],[r*.73,r,r*.74],rib,4);
      }
    }
    frame(0,0,work.yaw);
    // Continuous polished facial field from the nose up to the hairline.
    body([[3.01,.08,.08,0,.196],[3.08,.245,.283,0,.203],[3.24,.404,.41,0,.146],
      [3.48,.493,.483,0,.105],[3.71,.553,.537,0,.077],[3.97,.57,.551,0,.052],
      [4.21,.529,.501,0,.02],[4.4,.42,.42],[4.55,.255,.294],[4.67,.02,.03]],c,22);
    body([[3.54,.156,.168,0,-.219],[3.72,.471,.412,0,-.231],[4.05,.715,.682,0,-.284],
      [4.36,.724,.69,0,-.289],[4.58,.631,.607,0,-.232],[4.74,.477,.47,0,-.154],
      [4.831,.291,.33,0,-.144],[4.8768,.01,.012,0,-.14]],hair,20);
    detail(0,3.705,.592,.134,.077,.117,c);
    for(const s of S){
      detail(.118*s,3.676,.587,.098,.058,.084,c);
      detail(.103*s,3.648,.649,.046,.019,.025,crease);
    }
    for(const s of S)grid(16,5,(u,v)=>{
      const t=u*2-1,h=1-t*t;
      return [.253*t,3.48+.027*h+s*(.009+.1*h*sin(PI*v/2)),.533+h*(.17-.095*v*v)];
    },rib);
    ridge([[-.229,3.484,.556],[0,3.506,.691],[.229,3.484,.556]],[.006,.014,.006],crease);
    for(const s of S){
      for(let i=0;i<13;i++){
        const t=.14+.118*i;
        const row=[0,.27,.57,.8,1].map(v=>[s*(.538+.107*v)*sin(t-.07*v),
          3.864+(.526+.187*v)*cos(t-.07*v),.417-.196*v-.156*sin(t)]);
        ridge(row,[.017,.039,.048,.036,.018],hair,4);
      }
      // Two plaited runs to either shoulder, finished with cowries.
      for(const j of S){
        const braid=(v,phase)=>[s*(.571+.054*j+.081*v+.026*sin(phase)),3.953-v*1.563,
          .185+.087*j+.251*v+.027*cos(phase)];
        for(let i=0;i<3;i++){
          const strand=Array.from({length:27},(_,k)=>braid(k/26,i*tau/3+k*1.235));
          ridge(strand,.032,i===1?c:hair,3);
        }
        const [x,y,z]=braid(1,0);
        detail(x,y+.04,z,.057,.125,.053,rib,-.53*s);
        beam([x-.03*s,y-.021,z+.048],[x+.03*s,y+.117,z+.048],.008,hair);
      }
    }
    break;
  }
  case 'fairmount-frog':{
    plinth(.99,.432,.89,shadow);
    const c=0x98958a;
    egg(0,.66,-.08,.339,.34,.314,c,0,.49);
    egg(0,.99,.041,.249,.386,.221,c,0,.46);
    egg(0,1.206,.18,.261,.134,.227,c,0,-.27);
    for(const s of S){
      egg(.16*s,1.318,.16,.079,.078,.079,c);
      egg(.183*s,1.331,.205,.053,.043,.041,shadow);
      egg(.25*s,.649,-.107,.11,.178,.23,c,.32*s,-.37);
      line([[.17*s,1,.045],[.277*s,.849,.219],[.21*s,.642,.28]],[.083,.069,.041],c,8);
      for(let i=0;i<3;i++)beam([.21*s,.65,.28],[s*(.16+.045*i),.601,.353],.021,c,.013,5);
    }
    line([[-.23,1.177,.2],[0,1.246,.401],[.23,1.177,.2]],.009,dark);
    post(0,0,.4,1.4);
    break;
  }
  case 'fairmount-night':{
    plinth(1.98,.12,1.98,shadow);
    for(let i=0;i<7;i++)plinth(1.17,.085,1.17,i%2?0x915342:0x854938,.116+.085*i);
    const c=0x354538;
    body([[.71,.32,.26],[1.04,.26,.21,-.04],[1.53,.215,.18],[1.68,.164,.146],[1.98,.243,.14,-.04],[2.04,.067,.078]],c);
    for(let i=-3;i<=3;i++)line([[i*.087,.72,.15],[i*.057,1.43,.17],[i*.038,1.71,.12]],.022,bronze);
    portrait(.01,2.157,.054,.136,c,dark);
    line([[.161,1.966,0],[.417,2.145,0],[.28,2.387,0]],[.083,.06,.038],c);
    hand([.28,2.387,0],[.186,2.415,0],c,.038);
    line([[-.22,1.964,0],[-.26,1.692,.09],[.04,1.65,.188]],[.078,.061,.041],bronze);
    hand([.04,1.65,.188],[.128,1.69,.186],c,.038);
    grid(18,11,(u,v)=>[.183-.5*Math.pow(v,.55)+.049*sin(u*17)*v,2.428-.8*v*v-.08*u,.12-.42*u+.025*sin(v*11)],bronze);
    post(0,0,.39,2.36);
    break;
  }
  case 'fairmount-atmosphere':{
    // Penn installation, after Gregory Benson's 2019 aPA photographs.
    // Six staggered, open steel cabinets. Rows run from the plinth upwards.
    plinth(3.386,.762,1.84,0x908d87);
    const steel=0x494347,plate=0x625959,iron=0x393738;
    const rack=['bqshg','osorn','guggg','gtksg','gstoo','hngqr'];
    for(let i=0;i<6;i++){
      const x=.508*(i-2.5),z=[.435,.145,-.145,-.435,-.145,.145][i];
      const w=.498,h=1.079,d=.645;
      block(x,.835,z,.507,.146,d,0x6e5142);
      for(const s of S)block(x+s*.25,3.611,z,.012,5.418,d,steel);
      for(let j=0;j<6;j++){
        const y=.904+h*j;
        block(x,y,z,w,.012,d,steel);
        if(j===5)break;
        const motif=rack[i][j];
        for(const s of S){
          const p=z+s*.321;
          const panel=(u,a,b,c)=>block(x+u*w,y+a*h,p-s*.013,w*b,h*c,.023,plate);
          // Preserve open cells and the view through both faces of each bay.
          const arc=(fn)=>grid(16,1,(u,v)=>[x+w*fn(u,v),y+h*u,p],plate);
          if(motif==='g'){
            if(s<0)continue;
            block(x,y+h*.5,z,.012,h,d,iron);
            block(x,y+h*.5,z,w,.012,d,steel);
          }else if(motif==='s'||motif==='r'){
            if(motif==='s'){
              for(const b of [-1,1])grid(12,1,(u,v)=>{
                const k=u*.723;
                return [x+w*b*(.5-.55*v*(1+cos(PI*k/.723))*.5),y+h*(b>0?k:1-k),p];
              },plate);
            }else arc((u,v)=>.286*sin(PI*(u-.5))+.42*(v-.5));
          }else if(motif==='o'){
            beam([x,y+.821,z-s*.064],[x,y+.821,p],.242,plate,.242,28);
          }else if(motif==='h')arc((u,v)=>.5-(.57*v)*sin(PI*u));
          else if(motif==='q')arc((u,v)=>.5-v*Math.sqrt(1-(1-u)**2));
          else if(motif==='n')arc((u,v)=>-.5+v*Math.sqrt(1-u*u));
          else if(motif==='u')arc((u,v)=>.5-v*Math.sqrt(1-u*u));
          else if(motif==='b')panel(.13,.373,.74,.746);
          else if(motif==='t'){
            panel(.36,.745,.28,.51);
            panel(-.045,.633,.5,.734);
          }else if(motif==='k')arc((u,v)=>.5-.54*v*(1-u)**2);
        }
      }
    }
    contact(0,0,3.048,1.524,6.324);
    break;
  }
  case 'fairmount-land-buoy':{
    disk(0,0,-.21,16.974,.27,metal,.234,18);
    post(0,0,.32,16.76);
    const point=(i,r,h)=>[r*cos(i*.347),i*.168+h,r*sin(i*.347)];
    for(let i=0;i<29;i++){
      const p=point(i,.92,0);
      block(...p,1.28,.083,.43,metal,-i*.347);
      beam(point(i,1.52,0),point(i,1.52,1.07),.025,metal,.025,5);
      for(let j=1;j<=5;j++)beam(point(i,1.52,j*.214),point(i+1,1.52,j*.214),.018,metal,.018,5);
      if(i<14)post(p[0],p[2],.54,p[1]+.12);
    }
    disk(0,0,4.82,.1,1.58,metal);
    for(let i=0;i<18;i++)if(i>3)beam(point(i,1.54,4.92-i*.168),point(i,1.54,5.98-i*.168),.023,light,.023,5);
    for(let j=1;j<5;j++)ring(0,4.92+.26*j,0,1.54,1.54,.023,metal,PI/2,19);
    break;
  }
  case 'fairmount-schubert':{
    plinth(1.36,.29,1.36);plinth(1.04,2.76,1.04,stone,.28);plinth(1.29,.205,1.29,shadow,3.05);
    body([[3.25,.36,.24],[3.59,.62,.29],[3.77,.41,.27],[3.91,.19,.16]],patina);
    portrait(0,4.12,.05,.367,patina,bronze);
    for(const s of S){
      ring(.112*s,4.14,.342,.087,.077,.012,bronze,0,12);
      face([[0,3.31,.29],[s*.35,3.78,.23],[s*.16,3.86,.254]],bronze);
      for(let i=0;i<12;i++)egg(s*(.246+.04*sin(i)),4.05+i*.039,-.067+.14*cos(i),.073,.081,.086,bronze);
    }
    beam([-.034,4.15,.342],[.034,4.15,.342],.011,bronze);
    break;
  }
  case 'fairmount-verdi':{
    plinth(1.22,.28,1.22);plinth(.86,1.78,.86,stone,.27);plinth(.72,.55,.72,shadow,2.05);
    for(let i=0;i<3;i++){
      frame(0,0,work.yaw+i*PI/2);
      egg(0,1.52,.45,.139,.176,.096,stone,-.28);
      egg(-.029,1.06,.45,.227,.41,.14,stone,.19);
      line([[-.25,1.34,.47],[.21,.91,.54],[.01,.45,.49]],[.061,.093,.13],stone);
    }
    frame(0,0,work.yaw);
    body([[2.59,.39,.26],[3.01,.445,.264],[3.2,.16,.15]],patina);
    portrait(0,3.346,0,.31,patina,bronze);
    egg(0,3.1,.182,.216,.163,.144,bronze);
    for(const s of S){
      egg(.082*s,3.197,.264,.102,.039,.052,bronze,-s*.36);
      egg(.103*s,2.983,.273,.129,.061,.06,bronze,s*.19);
      face([[0,2.59,.267],[s*.34,3.01,.21],[s*.16,3.15,.208]],bronze);
    }
    break;
  }
  case 'fairmount-night-dog':{
    const c=0x483d33;
    disk(0,0,-.08,.183,.57,shadow,.52,18);post(0,0,.54,1.11);
    egg(.06,.504,-.07,.322,.414,.31,c,-.22);
    egg(-.034,.73,.106,.297,.349,.263,c);
    egg(-.084,1.023,.171,.248,.218,.21,c,.17);
    egg(-.106,.985,.337,.175,.128,.144,c);
    egg(-.117,.909,.345,.169,.097,.124,0x433934);
    ridge([[.187,.255,-.181],[.066,.168,-.307],[-.266,.155,-.307],[-.385,.141,-.158],[-.427,.136,.07]],[.069,.052,.049,.041,.021],c);
    egg(.204,.364,-.16,.185,.241,.192,c);
    egg(-.105,1,.45,.075,.049,.038,dark);
    for(const s of S){
      egg(.246*s,.297,-.126,.135,.201,.216,c);
      line([[.19*s,.72,.18],[.164*s,.43,.17],[.16*s,.166,.27]],[.107,.066,.049],c);
      egg(.16*s,.154,.313,.082,.054,.107,c);
      egg(-.08+s*.207,1.081,.16,.082,.125,.064,dark,s*.38);
      egg(-.094+s*.099,1.061+s*.013,.362,.023,.019,.019,dark);
      egg(-.104+s*.081,.937,.402,.087,.098,.067,c);
      line([[-.105+s*.043,1.077,.378],[-.106+s*.089,1.109,.367],[-.103+s*.148,1.077,.331]],.017,c);
      ridge([[-.104+s*.081,1.034,.432],[-.108+s*.164,.942,.392],[-.104+s*.149,.869,.351],[-.109+s*.081,.857,.308]],[.009,.018,.019,.011],0x5c5249);
      for(let j=-1;j<=1;j++)egg(s*.16+j*.04,.138,.393,.024,.033,.035,c);
    }
    for(let j=0;j<3;j++)line([[-.22,.88-j*.068,.25],[-.06,.76-j*.068,.36],[.19,.84-j*.068,.248]],.019,c);
    break;
  }
  case 'fairmount-billy':{
    plinth(1.35,.56,.69);
    plinth(1.072,.029,.394,dark,.56);
    egg(0,.909,0,.354,.149,.14);
    egg(-.315,1.021,0,.095,.165,.093,bronze,-.38);
    egg(-.435,1.131,0,.147,.075,.074,bronze,.21);
    beam([.29,.985,0],[.398,1.12,0],.046,bronze,.012);
    for(const s of S){
      for(const j of S){
        const a=j*.222,b=.087*s;
        line([[a,.93,b],[a+.086*s,.755,b],[a+.196*s,.611,b]],[.063,.031,.02],bronze);
        egg(a+.196*s,.61,b,.041,.026,.026,dark);
      }
      egg(-.459,1.146,.062*s,.013,.012,.009,dark);
      beam([-.39,1.157,0],[-.293,1.214,.095*s],.034,bronze,.004);
      for(let i=0;i<13;i++)beam([i*.039-.24,1.025,.064*s],[i*.039-.18,.891,.139*s],.026,bronze,.002,5);
    }
    contact(0,0,1.04,.36,1.21);
    break;
  }
  case 'fairmount-kelly':{
    plinth(1.55,1.55,1.524);
    egg(0,1.65,0,.33,.124,1.211);
    body([[1.69,.18,.17],[1.95,.195,.15,0,-.06],[2.41,.336,.169,0,.035],[2.52,.101,.101,0,.06]],bronze);
    portrait(0,2.73,.075,.223,bronze,bronze);
    for(const s of S){
      line([[s*.123,1.78,0],[s*.219,2.077,.392],[s*.167,1.728,.729]],[.143,.109,.052],bronze);
      line([[s*.293,2.39,.01],[s*.44,2.09,.18],[s*.16,2.06,.55]],[.098,.071,.043],bronze);
      hand([s*.16,2.06,.55],[s*.096,2.037,.56],bronze,.061);
      beam([s*.037,2.044,.55],[s*1.72,1.67,.82],.032,bronze);
      egg(s*1.632,1.69,.81,.23,.058,.022,bronze,-s*.24);
    }
    contact(0,.59,3.61,.47,2.1);
    break;
  }
  case 'fairmount-elephants':{
    const c=0x908f87;
    plinth(3.76,.208,2.54,shadow);
    function elephant(a,b,s,calf=false){
      frame(a*cos(work.yaw)+b*sin(work.yaw),b*cos(work.yaw)-a*sin(work.yaw),work.yaw+(calf?PI:0));
      const E=(x,y,z,w,h,d)=>egg(x*s,.2+y*s,z*s,w*s,h*s,d*s,c);
      E(.38,1.96,0,1.39,1.21,.836);E(-.843,2.37,0,.812,.88,.77);
      for(const j of S){
        for(const k of S){
          const x=(.36+.848*k)*s,z=.46*j*s;
          disk(x,z,.196,1.64*s,.32*s,c,.37*s,11);
          for(let l=-1;l<=1;l++)egg(x+l*.135*s,.28,z+.26*j*s,.074*s,.081*s,.064*s,shadow);
        }
        E(-.54,2.3,j*.69,.599,.729,.193);
        line([[-.924,2.688],[-.678,2.921],[-.386,2.97],[-.084,2.845],[.002,2.663]].map(([x,y])=>[x*s,.2+y*s,.801*j*s]),.053*s,c,7);
        const tusk=calf?-.17:-.49;
        line([[-1.364,2.045],[-1.443,1.817],[-1.508+tusk,calf?1.725:1.422]].map(([x,y])=>[x*s,.2+y*s,.366*j*s]),[.117*s,.094*s,.016*s],0xa4a59c,9);
        egg(-1.237*s,.2+2.389*s,.681*j*s,.088*s,.073*s,.069*s,0x625f59);
        egg(-1.257*s,.2+2.397*s,.721*j*s,.046*s,.047*s,.037*s,shadow);
      }
      line([[-1.32,2.47],[-1.63,1.76],[-1.68,.674],[-1.45,.305],[-1.16,calf?.122:.399]].map(([x,y])=>[x*s,.2+y*s,0]),[.34,.22,.166,.131,.125].map(v=>s*v),c,11);
    }
    elephant(0,-.313,1);elephant(-.51,.778,.494,true);
    break;
  }
  case 'fairmount-deinonychus':{
    const c=0x414744,m=0x555d59;
    disk(0,0,-.2,1.73,.671,0x907e73,.562,20);
    disk(0,0,1.483,.072,.577,0x76685e,.557,20);
    post(0,0,.7,1.56);
    // The supporting claw sweeps from a wide foot to a recurved tip.
    const sweep=[[-1.708,1.094,1.089,.005],[-1.259,1.546,1.247,.137],
      [-.785,1.978,1.419,.232],[-.455,2.153,1.515,.33],[.164,2.395,1.543,.353],
      [.49,2.506,1.617,.302],[.818,2.608,2.049,.184],[1.51,2.75,2.414,.096],
      [2.162,2.848,2.593,.054],[2.616,3.005,2.989,.009]];
    grid(10,sweep.length-1,(u,v)=>{
      const [x,a,b,w]=sweep[Math.round(v*(sweep.length-1))],k=tau*u;
      return [x,(a+b)/2+.5*(a-b)*cos(k),w*sin(k)];
    },c);
    for(const j of S)line(sweep.map(([x,a,b,d])=>[x,a*.754+b*.246,j*d*.87]),.019,m,5);
    for(const s of S){
      const lead=s<0,x=lead?-1.403:.252,y=lead?2.64:3.557,b=lead ? .29 : -.191;
      const p=(u,v,z=0)=>[x+u,y+v,b+z];
      const L=(ps,rs,col=c,n=6)=>line(ps.map(a=>p(...a)),rs,col,n);
      const E=(a,w,h,d,k=0,col=c)=>egg(...p(...a),w,h,d,col,k);
      E([0,0],.793,.294,.286,-.102);
      E([-.492,.021],.357,.28,.241,.246);
      L([[.44,.009],[.916,.072],[1.788,.232],[2.86,.465],[3.702,.693]],[.214,.159,.085,.034,.005]);
      L([[-.515,.091],[-.77,.182],[-.979,.491],[-1.147,.589]],[.249,.181,.135,.124]);
      E([-1.236,.628],.223,.178,.146,.128);
      L([[-1.203,.643],[-1.451,.626],[-1.671,.596]],[.136,.113,.071]);
      E([-1.502,.54],.193,.07,.085,.166);
      for(const j of S){
        E([-1.317,.694,.113*j],.052,.032,.027,-.16,dark);
        E([-1.311,.727,.108*j],.087,.022,.032,-.173,m);
        L([[-1.293,.609,j*.125],[-1.501,.573,.102*j],[-1.664,.563,.047*j]],.012,dark,4);
        E([-.086,.013,.179*j],.327,.185,.135,-.397);
        const touch=j===s;
        const step=touch?(lead?[.782,-.625,-.117]:[.631,-1.052,.132]):[.472,-.287,j*.271];
        L([[-.037,.091,.176*j],[-.389,-.271,j*.253],touch?[.187,-.427,j*.266]:[.117,-.597,j*.298],step],[.173,.113,.069,.043]);
        const [u,v,w]=step;
        for(let k=-1;k<=1;k++){
          const bend=k===0 ? .226 : .024;
          L([step,[u-.137,v-.027,w+k*.046],[u-.192,v+bend,w+k*.068],
            [u-.285,v+bend-.038,w+k*.064],[u-.271,v+bend-.111,w+k*.056]],[.038,.035,.029,.021,.004],m,5);
        }
        const reach=lead?-.369:-.546;
        L([[-.483,.086,.15*j],[-.33,-.18,.252*j],[-.816,reach,.215*j]],[.107,.074,.041]);
        for(let k=-1;k<=1;k++)L([[-.816,reach,.214*j],[-.913,reach-.032,.221*j+.047*k],
          [-.928,reach-.127,.226*j+.051*k],[-.845,reach-.161,.232*j+.05*k]],[.03,.026,.019,.002],m,5);
      }
    }
    break;
  }
  case 'fairmount-sunflower':{
    plinth(.914,.914,.61);
    for(const s of S){
      const a=.211*s;
      egg(a,1.4,0,.135,.305,.119,bronze,-s*.29);
      portrait(a*1.46,1.793,-.014,.142,bronze,bronze);
      for(const j of S){
        line([[a,1.29,j*.058],[a-.087*s,1.109,j*.092],[a+.049*s,.89,j*.096]],[.081,.061,.035],bronze);
        line([[a*1.23,1.564,j*.097],[a*.84,1.788,j*.133],[.036*s,2.014,j*.065]],[.059,.044,.026],bronze);
        hand([.036*s,2.014,j*.065],[.027*s,2.064,j*.049],bronze,.026);
        for(let k=0;k<5;k++)egg(a*1.46+.093*cos(k),1.899+.039*sin(k),j*.06,.049,.045,.051);
      }
    }
    disk(0,0,2.049,.159,.069,bronze,.176);
    for(let i=0;i<16;i++){frame(0,0,work.yaw+i*PI/8);egg(.206,2.185,0,.094,.026,.044,patina,.18)}
    disk(0,0,2.203,.02,.186,bronze);
    face([[0,2.22,0],[0,2.41,0],[.163,2.22,0]],bronze);
    post(0,0,.41,2.31);
    break;
  }
  case 'fairmount-serpent':{
    plinth(1.19,.965,2.34);
    egg(0,1.709,-.194,.394,.492,.691,bronze,0,.17);
    egg(0,1.757,.272,.402,.533,.398);
    catHead(-.083,1.585,.57,.305,bronze,-.44);
    egg(-.18,1.394,.804,.159,.082,.109,0x212321);
    egg(-.172,1.304,.807,.14,.047,.095,0x364135);
    for(const j of S)beam([-.203+j*.09,1.46,.898],[-.202+j*.089,1.365,.904],.026,0x998450,.003,5);
    for(let j=0;j<19;j++){
      const a=tau*j/19;
      ridge([[.287*cos(a)-.068,1.643+.266*sin(a),.669],[.413*cos(a)-.04,1.649+.393*sin(a),.496],[.453*cos(a+.182),1.64+.441*sin(a+.182),.097]],[.022,.076,.012],j%2?0x39473f:0x415441);
    }
    for(let j=0;j<16;j++){
      const t=j*PI/8;
      egg(.354*cos(t)-.062,1.646+.389*sin(t),.42,.119,.213,.151,0x3a463a,t);
    }
    for(const s of S){
      paw([s*.222,1.74,.276],[s*.31,1.352,.321],[s*.302,1.054,.71],.187);
      paw([s*.213,1.86,-.48],[s*.337,1.3,-.627],[s*.32,1.041,-.502],.193);
    }
    line(Array.from({length:24},(_,i)=>[.39*sin(i*.51),1.012+.128*Math.max(0,i-20),.54+i*.02+.08*cos(i*.57)]),.041,patina);
    egg(-.29,1.41,1.03,.068,.048,.095,patina);
    break;
  }
  case 'fairmount-boar':{
    plinth(1.7,.914,3.96);
    egg(0,2.197,-.226,.484,.556,1.198);
    egg(0,2.494,.678,.431,.483,.536);
    catHead(0,2.713,1.04,.435,bronze,-.19);
    for(const s of S){
      paw([.298*s,2.4,.53],[.311*s,1.73,.616],[.285*s,1.018,.602+s*.275],.226);
      paw([.306*s,2.201,-.94],[.344*s,1.534,-.935],[.331*s,1.03,-1.233-s*.291],.254);
      line([[.078*s,2.32,1.392],[.196*s,1.92,1.384],[.259*s,1.755,1.423]],[.086,.059,.033],dark);
    }
    // The suspended boar hangs snout upwards. A cub reaches up beside the paw.
    egg(0,2.066,1.449,.233,.468,.234,0x374c44);
    egg(-.006,2.393,1.506,.174,.177,.211,0x34473d);
    egg(-.042,2.459,1.686,.111,.079,.126,bronze);
    for(const j of S){
      beam([j*.11,2.47,1.612],[j*.16,2.565,1.656],.052,0x374a42,.007,6);
      line([[j*.11,2.249,1.556],[j*.151,2.225,1.747],[j*.16,2.169,1.806]],[.06,.043,.022],bronze);
      line([[.143*j,1.823,1.449],[.141*j,1.61,1.531],[.16*j,1.431,1.471]],[.061,.036,.027],0x34473d);
    }
    egg(.583,1.10,.415,.159,.167,.326,bronze);
    egg(.57,1.253,.59,.151,.177,.136,bronze);
    catHead(.534,1.396,.638,.149,bronze,-.82);
    paw([.504,1.241,.604],[.446,1.161,.749],[.331,1.153,.838],.078);
    paw([.651,1.241,.533],[.692,1.094,.721],[.615,.967,.869],.073);
    line([[0,2.382,-1.26],[.38,2.02,-1.68],[.49,1.653,-1.52],[.501,1.532,-1.276]],.055,bronze);
    break;
  }
  case 'fairmount-puma':{
    // The broad granite surround lies at grade. Above it a flared pier
    // supports the much smaller square seat and the wrapped tail.
    const black=0x242a32,blue=0x373f48,granite=0x8b8887;
    disk(0,0,-.063,.103,1.04,granite,1.03,12);
    for(const [y,h,w,d,W,D] of [[.037,.065,.387,.432,.347,.407],[.101,.439,.347,.407,.271,.302]]){
      const end=(k,a,b)=>[[-a,k,-b],[a,k,-b],[a,k,b],[-a,k,b]];
      const p=end(y,w,d),q=end(y+h,W,D);
      for(let i=0;i<4;i++)face([p[i],p[(i+1)%4],q[(i+1)%4],q[i]],granite);
    }
    block(0,.586,0,.526,.098,.593,0x757379);
    body([[.629,.109,.111,0,-.095],[.721,.138,.173,0,-.085],[.881,.129,.173,0,-.082],
      [1.036,.136,.161,0,-.024],[1.194,.151,.153,0,.012],[1.281,.122,.123,0,.035],
      [1.47,.082,.088,0,.063],[1.496,0,0,0,.064]],black,16);
    catHead(.006,1.517,.09,.127,black,.792);
    for(const s of S){
      oval(.122*s,.797,-.111,.079,.166,.136,black,0,-.18,11);
      line([[.093*s,1.217,.073],[.106*s,1.06,.087],[.092*s,.876,.129],[.087*s,.702,.149]],[.067,.061,.047,.037],black,11);
      egg(.088*s,.676,.175,.056,.047,.077,black);
      for(let j=-1;j<=1;j++)egg(.089*s+j*.025,.662,.229,.015,.024,.025,blue);
    }
    ridge([[0,.753,-.204],[.138,.689,-.238],[.206,.668,-.11],[.205,.667,.093],[.176,.664,.217],[.121,.664,.254],[.061,.661,.232]],[.047,.041,.037,.035,.034,.031,.021],black);
    contact(0,0,.784,.865,1.665);
    break;
  }
  case 'fairmount-lioness':{
    // Looking broadside, both adults face left. Two visible cubs,
    // one against the flank, one leaning over the spine.
    const c=0x4c5252,hair=0x3c4141,warm=0x625f57;
    plinth(1.435,.121,1.36,shadow);
    plinth(1.351,.954,1.289,0x948c84,.12);
    plinth(1.381,.043,1.312,shadow,1.074);
    plinth(1.435,.102,1.36,0xaaa49a,1.117);
    plinth(1.39,.041,1.304,hair,1.219);
    const first=g.vertices.length;
    detail(0,1.279,0,.729,.086,.641,c);
    // The lioness rests her muzzle on a paw. A shaft rises from the flank.
    detail(.036,1.541,.161,.498,.213,.235,c,.046);
    detail(-.248,1.562,.182,.226,.213,.216,c);
    catHead(-.468,1.567,.209,.157,c,-1.141,detail);
    for(const s of S){
      const z=.2+s*.115;
      ridge([[-.252,1.564,z],[-.317,1.393,z+.055],[-.599,1.322,z+.077],[-.696,1.269,z+.079]],[.092,.074,.045,.052],c);
      for(let j=-1;j<=1;j++)detail(-.704+j*.009,1.262,z+.08+j*.029,.061,.038,.024,c);
      detail(.374,1.528,z,.221,.172,.122,c,-.21);
      ridge([[.4,1.5,z],[.521,1.437,z],[.606,1.37,z-.035],[.695,1.34,z-.046]],[.109,.066,.047,.056],c);
      ridge([[.414,1.523,z],[.473,1.408,z+.035],[.613,1.336,z+.027]],[.072,.049,.044],c);
    }
    ridge([[-.026,1.731,.239],[.066,1.987,.215]],[.012,.01],hair);
    for(const s of S)face([[.036,1.917,.217],[.069,2.006,.215],[.07+s*.032,1.972,.213]],hair);
    detail(.188,1.399,.435,.171,.091,.096,warm,.459);
    catHead(.314,1.488,.416,.081,warm,1.08,detail);
    ridge([[.093,1.373,.447],[.016,1.342,.492],[-.074,1.35,.486],[-.117,1.382,.477]],.016,warm,5);
    detail(.195,1.722,-.038,.132,.117,.086,c);
    catHead(.184,1.816,.062,.096,c,.14,detail);
    for(const s of S){
      paw([.186+.06*s,1.766,-.004],[.18+.059*s,1.741,.077],[.17+.064*s,1.73,.124],.038,c);
      ridge([[.283,1.436,.42+.033*s],[.328,1.412,.381+.036*s],[.398,1.458,.368+.039*s]],.021,warm,5);
    }
    // Standing male. Exposed muzzle, swept locks, muscular shoulders,
    // flexed hind legs and a raised tail ending in a tuft.
    detail(.084,2.196,-.195,.503,.236,.223,c);
    detail(-.196,2.19,-.181,.238,.3,.241,c);
    for(const s of S){
      const z=-.201+.136*s;
      detail(.426,2.136,z,.169,.281,.134,c,.295);
      ridge([[.435,2.147,z],[.417,1.871,z],[.565,1.665,z],[.645,1.359,z]],[.143,.094,.077,.042],c);
      ridge([[-.223,2.194,z],[-.145,1.924,z],[-.216,1.609,z-.054],[-.23,1.361,z-.092]],[.109,.081,.053,.051],c);
      for(const x of [-.255,.6]){
        const a=z-(x<0?.09:0);
        detail(x,1.356,a,.101,.047,.06,c);
        for(let j=-1;j<=1;j++)detail(x-.069,1.338,a+.028*j,.043,.03,.023,c);
      }
    }
    ridge([[.435,2.296,-.19],[.635,2.302,-.214],[.788,2.28,-.271],[.839,2.22,-.374],[.751,2.066,-.44],[.693,2.015,-.441]],[.041,.027,.024,.021,.035,.004],c);
    detail(-.312,2.36,-.17,.267,.348,.234,hair,-.179);
    for(let i=0;i<14;i++){
      const a=tau*i/14,x=-.409+.18*cos(a),y=2.44+.215*sin(a);
      ridge([[x,y,-.036],[x+.019,y-.039,.011],[x+.071,y-.137,-.012],[x+.118,y-.203,-.076]],[.066,.052,.033,.004],i%3?hair:c,6);
    }
    for(let i=0;i<6;i++)detail(-.406+.056*i,2.616-.022*i,-.176,.083,.052,.163,c,-.221);
    catHead(-.444,2.473,-.045,.177,c,-.44,detail);
    detail(-.516,2.362,.094,.087,.055,.049,0x24211d);
    detail(-.515,2.321,.085,.097,.037,.061,c);
    for(const s of S)beam([-.524+s*.052,2.395,.131+s*.016],[-.525+s*.05,2.362,.133+s*.016],.009,warm,.002,5);
    // Match the documented 5 ft 9 in bronze above the stone.
    for(let i=first+1;i<g.vertices.length;i+=3)g.vertices[i]=1.26+1.173*(g.vertices[i]-1.26);
    break;
  }
  case 'fairmount-tiger':{
    // The cat lies on one hip. Its upper foreleg hangs across the chest,
    // the near hind foot reaches the soil and the muzzle curls over its back.
    const hide=0x647868,warm=0x82907b,deep=0x43584e;
    const slab=[[-.34,-.31],[-.092,-.55],[.307,-.665],[.432,-.49],
      [.444,.247],[.366,.615],[.135,.751],[-.318,.691],[-.409,.41]];
    const top=slab.map(([a,b])=>[a,.368,b]);
    const bottom=slab.map(([a,b])=>[a*.9,Math.min(-.045,grade(a,b)-.07),b*.91]);
    face(top,0xc4bda7);
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length;
      face([top[i],top[j],bottom[j],bottom[i]],i%3?0xaaa38f:0x978f79);
    }
    contact(.02,.049,.746,1.219,.368);
    // Cross sections through the rump, hollow flank, ribs and shoulders.
    const torso=[[-.628,-.07,.624,.028,.067],[-.559,-.053,.623,.147,.16],
      [-.425,-.041,.639,.233,.203],[-.247,-.024,.65,.239,.221],
      [-.066,-.018,.639,.218,.195],[.13,0,.642,.239,.22],
      [.266,0,.669,.25,.231],[.387,-.016,.708,.212,.192],[.481,-.023,.745,.158,.172]];
    grid(14,torso.length-1,(u,v)=>{
      const [z,x,y,w,h]=torso[Math.round(v*(torso.length-1))],a=u*tau;
      return [x+w*sin(a),y+h*cos(a)+.028*sin(a),z];
    },hide);
    oval(-.109,.482,.057,.134,.125,.246,deep,0,.16,9);
    // One leg foreshortened, the other stretched well beyond the base.
    ridge([[-.11,.686,-.321],[-.214,.568,-.436],[-.282,.464,-.553],[-.231,.432,-.708],[-.186,.41,-.808]],[.105,.132,.085,.054,.065],deep,6);
    oval(.137,.63,-.414,.147,.157,.273,hide,-.1,-.4,11);
    ridge([[.145,.64,-.36],[.211,.541,-.558],[.191,.386,-.73],[.194,.276,-.86],[.179,.092,-.934]],[.112,.133,.086,.056,.068],hide,6);
    detail(.177,.083,-.928,.078,.074,.138,deep,0,.22);
    ridge([[-.026,.694,-.49],[.016,.627,-.703],[.019,.485,-.863],[-.005,.209,-.983],[-.028,.014,-1.002]],[.063,.061,.046,.034,.032],hide,6);
    // Scapula and the two flexed paws. Pick out the tendons above each toe.
    for(const s of S){
      const x=s*.157,b=s>0?.29:.573;
      oval(x,.696,.245,.099,.161,.191,hide,s*.32,-.35,10);
      const arm=[[x,.726,.289],[x*1.58,.603,s>0?.139:.361],[x*1.86,.505,b-.079],[x*1.86,.45,b]];
      ridge(arm,[.105,.103,.067,.077],hide,6);
      detail(x*1.86,.439,b,.086,.065,.084,hide,s*.37);
      for(let j=0;j<4;j++){
        const dx=(j-1.5)*.036,dy=.437+.011*j;
        detail(x*1.86+dx,dy,b+.049,.021,.054,.046,warm,-.19,.52);
        ridge([[x*1.84+dx*.7,.49,b-.063],[x*1.86+dx,.493,b+.029],[x*1.86+dx,dy,b+.088]],[.005,.009,.003],hide);
      }
    }
    // The head turns back past vertical. Leave air between the canines.
    oval(-.02,.819,.507,.186,.225,.196,hide,0,.28,12);
    oval(.009,.934,.486,.159,.159,.153,hide,0,-.3,11);
    detail(.015,.925,.393,.111,.093,.082,0x2e3732);
    detail(.034,1.038,.338,.142,.063,.143,warm,0,-.027);
    detail(.049,1.041,.217,.078,.042,.051,deep);
    detail(.032,.849,.327,.107,.038,.153,hide,0,.21);
    for(const s of S){
      detail(.009+s*.146,.964,.542,.035,.059,.068,deep,-s*.31);
      detail(.037+s*.111,1.026,.397,.027,.013,.029,0x283831);
      detail(.03+s*.104,1.051,.405,.042,.019,.056,hide,-s*.25,.36);
      beam([.04+s*.085,1.002,.244],[.052+s*.08,.912,.232],.019,0xb1aa89,.003,6);
      beam([.046+s*.073,.845,.223],[.05+s*.072,.882,.214],.011,0x969575,.002,5);
      for(let j=0;j<3;j++){
        const z=.439+j*.038;
        ridge([[.119*s,.995,z],[.174*s,.902,z+.014],[.187*s,.822,z+.012],[.18*s,.77,z-.049]],[.005,.012,.018,.002],j===1?deep:warm);
      }
    }
    contact(0,0,.774,2.08,1.105);
    break;
  }
  case 'fairmount-mcclellan':{
    const granite=0xaaa7a3,trim=0x676e65,c=0x526760;
    // Broad low step with a narrower Quincy granite shaft and end wreaths.
    plinth(4.267,.154,4.19,granite);
    plinth(2.684,.237,4.01,granite,.154);
    plinth(2.355,.151,3.817,shadow,.391);
    plinth(2.127,2.062,3.574,granite,.542);
    // The projecting cap clears walkers on the lower steps.
    for(const [w,h,d,color,y] of [[2.247,.153,3.711,shadow,2.604],[2.396,.199,3.93,granite,2.757]]){
      block(0,y+h/2,0,w,h,d,color);
      contact(0,0,w,d,y+h,0,y);
    }
    plinth(1.255,.092,3.696,trim,2.956);
    for(const j of S){
      ridge(Array.from({length:17},(_,i)=>[.383*cos(i*PI/8),1.756+.416*sin(i*PI/8),j*1.803]),.026,trim,4);
      block(0,1.736,j*1.815,.324,.123,.043,trim);
      for(let i=-1;i<=1;i++)block(.132*i,1.809,j*1.815,.095,.132,.052,trim);
      for(let i=0;i<12;i++){
        const a=i*tau/12;
        detail(.398*cos(a),1.755+.421*sin(a),j*1.803,.057,.135,.043,trim,a+.45);
      }
      for(let i=0;i<3;i++){
        const points=Array.from({length:9},(_,k)=>[j*1.077,2.306-.319*sin(k*PI/8),-1.754+i*1.171+k*.146]);
        ridge(points,.046,trim,4);
        for(let k=1;k<8;k+=3)detail(...points[k],.056,.092,.134,trim,0,k*.31);
      }
    }
    const {ball,stroke,shade,edge}=mount(3.048,1.61,c,{
      breast:[1.297,.441,.356],flank:[1.247,-.534,.341],
      neck:[[0,1.694,.639],[.019,1.973,.723],[.031,2.174,.838]],
      poll:[.06,2.263,.951],nose:[.17,2.113,1.346],
      legs:[[.708,.544,.183,.622,0,.698],[.716,.524,.21,.453,0,.491],
        [.582,-.761,.157,-.645,0,-.573],[.711,-.684,.204,-.879,0,-.861]],
      tail:[[0,1.443,-.789],[.008,1.244,-.971],[.068,1.089,-1.114],[.077,.901,-1.252],[.143,.711,-1.403]],
      rider:[.051,2.504,-.011],arms:[[[-.344,1.917,-.133],[-.33,1.635,.135]],
        [[.329,1.93,-.032],[.162,1.88,.318]]],rein:1,seat:[1.625,.26,.203,.927]});
    ball([.051,2.641,-.031],.151,.095,.169,shade,-.084);
    ball([.089,2.612,.109],.143,.022,.117,shade,.02,-.109);
    for(const j of S){
      ball([.095+j*.043,2.441,.113-.016*j],.065,.021,.022,shade,-j*.349);
      for(let i=0;i<6;i++)ball([.024+j*.076,1.814+i*.077,.131],.014,.015,.014,edge);
      stroke([[j*.14,1.858,.068],[j*.247,1.656,.164],[j*.351,1.497,.103]],[.049,.061,.044]);
    }
    stroke([[.341,1.787,-.166],[.406,1.445,-.268],[.41,.863,-.698]],[.032,.026,.015],shade);
    stroke([[.341,1.776,-.159],[.413,1.683,-.072],[.384,1.61,-.151]],[.014,.016,.014],edge,4);
    for(let j=0;j<4;j++)
      stroke([[.265,1.66,.073-j*.039],[.209,1.618,-.158-j*.039],[.273,1.603,-.278-j*.039]],
        [.029,.035,.009],c,4);
    break;
  }
  case 'fairmount-grant':{
    // Pale, coursed granite, deep coping, bronze laurel below the cornice.
    const pale=0xc6b8a2,c=0x4c5856;
    // PASDA stone apron. The lower courses share the original 212 mm rise.
    plinth(6,.25,8,0xa99f90,-.15);
    plinth(4.53,.052,6.26,0xb8ac99,.1);
    plinth(3.29,.06,5.03,pale,.152);
    plinth(2.65,.289,4.421,pale,.212);
    plinth(2.283,.099,4.119,shadow,.501);
    plinth(2.115,.33,3.976,pale,.6);
    plinth(1.974,.119,3.82,pale,.93);
    plinth(1.835,.101,3.684,shadow,1.049);
    plinth(1.799,3.24,3.62,pale,1.15);
    for(let i=1;i<6;i++)for(const j of S){
      block(j*.9,1.15+.54*i,0,.003,.008,3.614,0xaca08f);
      block(0,1.15+.54*i,j*1.811,1.8,.008,.003,0xaca08f);
    }
    plinth(1.887,.126,3.727,pale,4.39);
    plinth(2.051,.092,3.902,shadow,4.516);
    plinth(2.265,.183,4.061,pale,4.608);
    plinth(1.839,.105,3.881,pale,4.791);
    plinth(1.265,.0824,3.711,c,4.896);
    for(const j of S)for(let i=0;i<13;i++){
      const a=2.58*i/12;
      detail(.337*j*sin(a),3.53-.35*cos(a),1.817,.048,.117,.033,c,j*(.47+a-PI/2));
    }
    const {P,ball,stroke,shade,edge}=mount(4.9784,1.59,c,{
      breast:[1.256,.553,.373],flank:[1.233,-.608,.387],
      neck:[[0,1.664,.746],[-.013,1.859,.903],[-.044,1.98,1.049]],
      poll:[-.063,1.966,1.186],nose:[-.151,1.529,1.287],
      legs:[[.696,.579,.183,.557,0,.595],[.726,.598,.178,.771,0,.813],
        [.617,-.839,.165,-.993,0,-.938],[.637,-.804,.168,-.597,0,-.542]],
      tail:[[0,1.457,-.885],[.031,1.316,-1.044],[.03,.961,-1.084],[.025,.662,-1.088],[.009,.31,-1.164]],
      rider:[0,2.53,-.077],arms:[[[-.287,1.949,-.036],[-.112,1.87,.218]],
        [[.313,1.903,-.027],[.166,1.851,.312]]],rein:1,seat:[1.621,.347,.298,.952]});
    ball([0,2.638,-.056],.271,.026,.246,shade,0,-.092);
    disk(0,-.112,9.17,.217,.245,c,.218,16);
    ball([0,2.421,.033],.105,.109,.085,shade);
    ball([0,1.271,.95],.079,.083,.021,edge);
    // Heavy cloak drapes over the saddle, open in front at both hands.
    grid(32,6,(u,v)=>{
      const a=.7+(tau-1.4)*u,w=.165+.319*v+.052*cos(11*a)*v;
      const y=2.352-.944*v+.099*cos(a)*v+.037*v*v*sin(7*a);
      return P([w*sin(a),y,w*cos(a)-.106-.112*v]);
    },c);
    for(const j of S){
      stroke([[j*.117,2.373,-.019],[j*.195,2.228,.089],[j*.249,1.946,.15],[j*.358,1.428,.162]],
        [.044,.05,.039,.023],edge,4);
      for(let i=0;i<5;i++)ball([j*.077,1.861+i*.081,.104],.019,.017,.016,edge);
      stroke([[j*.148,2.291,.066],[j*.058,2.093,.107],[j*.049,2.163,.119]],[.044,.026,.003],shade);
    }
    break;
  }
  case 'fairmount-joan':{
    const c=0xd9a842,shine=0xf1c96b;
    plinth(1.677,.214,3.048,shadow);
    plinth(1.477,.213,2.93,stone,.214);
    plinth(1.319,1.777,2.673,0x90897e,.427);
    plinth(1.56,.089,2.883,shadow,2.204);
    plinth(1.424,.131,2.761,stone,2.293);
    plinth(.981,.116,2.437,c,2.424);
    const {P,ball,stroke,panel,faceAt,shade}=mount(2.54,1.176,c,{
      breast:[1.288,.418,.348],flank:[1.207,-.429,.347],
      neck:[[0,1.69,.54],[.006,1.864,.661],[.035,2.025,.723]],
      poll:[.048,2.088,.836],nose:[.063,1.719,.991],
      legs:[[.694,.441,.201,.575,0,.634],[.897,.79,.448,.757,.319,.734,.266],
        [.616,-.641,.231,-.322,.124,-.247],[.651,-.581,.19,-.745,0,-.697]],
      tail:[[0,1.39,-.695],[.021,1.219,-.868],[.04,.917,-.902],[-.018,.681,-.916],[-.054,.474,-.963]],
      rider:[0,2.5,.036],arms:[[[-.367,2.513,.064],[-.473,2.881,.166]],
        [[.253,1.98,.247],[.079,1.86,.427]]],rein:1,seat:[1.576,.267,.23,1.054]});
    // The pole crosses the raised right gauntlet. The standard hangs
    // almost vertically from its tip with the loose ties flying behind.
    const staff=h=>[-.473+.433*(h-2.881),h,.166+.036*(h-2.881)];
    stroke([staff(1.24),staff(1.344),staff(3.775),staff(3.88)],[.005,.021,.021,.007],shine);
    ball(staff(3.774),.034,.061,.027,shine);
    const cloth=(u,v)=>{
      const [x,y,z]=staff(3.736-.495*v);
      return [x+u*(.135+.43*v)+.068*sin(13*u+v)*v,y-u*(.81-.039*v)-.096*sin(PI*u),
        z-u*(.228+.21*v+.059*sin(v*PI))+.088*sin(u*8+v*9)*u];
    };
    grid(13,8,(u,v)=>P(cloth(u,v)),c);
    for(const v of [0,1])
      stroke(Array.from({length:14},(_,i)=>cloth(i/13,v)),Array(14).fill(.009),shine,4);
    for(let i=1;i<4;i++){
      const v=i*.242;
      stroke(Array.from({length:14},(_,j)=>cloth(j/13,v)),Array(14).fill(.006),shine,4);
    }
    for(const j of S){
      const p=cloth(1,.47);
      grid(20,1,(u,v)=>P([p[0]+.269*u+.058*sin(tau*u)+j*.055*u,
        p[1]-.428*u-.083*sin(2*tau*u+j*u)+v*.068*(1-u),p[2]-.596*u+.144*u*j+.073*v*sin(4*PI*u)]),shine);
    }
    // Domed chamfron narrows to the nose. Rolled edges leave both eyes open.
    grid(14,7,(u,v)=>{
      const a=(u-.5)*2.73,k=.195-.068*v;
      return P(faceAt(v*.692,k*sin(a),.095-.104*v,k*cos(a)+.009));
    },shine);
    for(const j of S){
      const p=faceAt(.244,j*.164,.039,.065);
      ball(p,.042,.049,.057,shade);
      ball([p[0],p[1]+.043,p[2]+.017],.064,.019,.079,shine,j*.29);
      ball([j*.215,2.19,.029],.103,.119,.142,shine,-j*.34);
      for(let i=0;i<3;i++)ball([j*.247,2.162-.032*i,.032],.102-.008*i,.044,.104,c,-j*.42);
      ball([j*.401,1.391,.264],.092,.108,.119,shine);
      for(let i=0;i<3;i++)ball([j*.412,1.323-.035*i,.26],.089,.029,.098,c);
      for(let i=0;i<4;i++){
        const a=i*.644;
        panel([[j*.166*cos(a),2.607,-.129*sin(a)],[j*.158*cos(a+.42),2.627,-.155*sin(a+.42)],
          [j*.192*cos(a),2.727,-.188*sin(a)]],shine);
      }
    }
    ball([0,2.087,.113],.208,.198,.108,shine);
    for(let i=0;i<5;i++)ball([0,1.71+i*.052,.065],.282-.019*i,.044,.139,i%2?shine:c);
    for(let i=0;i<4;i++)ball([-.34-i*.026,2.47+i*.078,.059+i*.024],.097-.007*i,.048,.099-.01*i,shine,-.27);
    ball([0,2.566,-.043],.16,.125,.144,c);
    stroke([[0,2.549,-.055],[.023,2.426,-.16],[-.02,2.21,-.263],[.05,1.985,-.317],[.01,1.778,-.309]],
      [.091,.078,.094,.069,.017],shade);
    stroke([[.33,1.88,-.028],[.407,1.533,-.299],[.356,1.069,-.71]],[.031,.024,.006],shade);
    break;
  }
  case 'fairmount-reynolds':{
    const stonework=0x847f76,c=0x53665b;
    plinth(1.83,.183,3.35,shadow);
    plinth(1.652,.151,3.216,stonework,.183);
    plinth(1.47,2.389,2.912,stonework,.334);
    // Keep the projecting granite cap above the walkable steps.
    for(const [w,h,d,color,y] of [[1.74,.129,3.223,shadow,2.723],[1.69,.196,3.205,stonework,2.852]]){
      block(0,y+h/2,0,w,h,d,color);
      contact(0,0,w,d,y+h,0,y);
    }
    const {ball,stroke,shade,edge,P}=mount(3.048,1.302,c,{
      breast:[1.532,.472,.358],flank:[1.226,-.552,.379],
      neck:[[.026,1.893,.619],[.003,2.177,.687],[-.027,2.342,.735]],
      poll:[-.061,2.546,.818],nose:[-.287,2.32,1.042],
      legs:[[.941,.632,.426,.688,.291,.737,-.22],[1.407,.999,1.074,1.128,.846,1.136,.37],
        [.611,-.942,.159,-.608,.072,-.565],[.609,-.804,.171,-.519,.085,-.449]],
      tail:[[0,1.419,-.794],[.03,1.152,-1.026],[-.077,.892,-1.081],[-.108,.542,-1.1],[-.07,.189,-1.199]],
      rider:[-.095,2.511,-.065],arms:[[[-.545,2.349,.156],[-.693,2.454,.321]],
        [[.296,2.029,.076],[.148,1.977,.396]]],rein:1,seat:[1.632,.294,.279,1.036]});
    // Raised left foreleg and bent rear hocks. The bronze rock is
    // underneath the load-bearing right hoof, clear of the lifted toe.
    const mound=[[-1.154,.016],[-.719,.062],[-.408,.091],[.247,.138],[.491,.24],
      [.622,.295],[.798,.286],[1.045,.181],[1.179,.037]];
    grid(mound.length-1,8,(u,v)=>{
      const [z,y]=mound[Math.round(u*(mound.length-1))],k=2*v-1;
      return P([-.032+.511*k,y*(1-.077*k*k-.553*Math.pow(k,8)),z]);
    },shade);
    for(const j of S)grid(mound.length-1,1,(u,v)=>{
      const [z,y]=mound[Math.round(u*(mound.length-1))];
      return P([-.032+.511*j,y*.37*v,z]);
    },shade);
    ball([-.096,2.626,-.062],.157,.071,.177,shade,.115);
    ball([-.144,2.597,.042],.146,.024,.125,c,.037,-.043);
    ball([-.14,2.42,.03],.115,.092,.089,shade);
    stroke([[-.693,2.454,.321],[-.76,2.49,.362],[-.842,2.517,.417]],[.026,.019,.008],edge);
    for(let i=0;i<3;i++)ball([-.721+i*.019,2.432+i*.013,.37],.022,.032,.026,c);
    for(const j of S){
      for(let i=0;i<5;i++)ball([-.073+j*.097,1.929+.071*i,.092],.015,.018,.016,edge);
      stroke([[j*.148,1.839,-.139],[j*.244,1.663,-.361],[j*.334,1.444,-.433]],[.091,.113,.053],c);
    }
    ball([0,1.546,.839],.062,.065,.017,edge);
    stroke([[-.611,2.398,.226],[-.631,2.412,.246]],[.074,.081],edge);
    stroke([[-.697,2.479,.334],[-.718,2.528,.342]],[.019,.01],c);
    for(let j=0;j<5;j++){
      const t=j/5;
      stroke([[-.071,1.922-t*.14,-.124],[.113,1.968-t*.16,-.102],
        [.26,1.75-t*.13,-.236],[.322,1.546-t*.134,-.326]],[.037,.048,.036,.014],c,4);
    }
    break;
  }
  case 'fairmount-medicine-man':{
    const pale=0xb9b4aa,c=0x545d55;
    plinth(1.644,.424,2.89,pale);
    // Swept profile above the bottom slab, deep plain cap and slim plate.
    const skirt=[[.424,.744,1.343],[.522,.744,1.343],[.643,.613,1.21],
      [.769,.542,1.115],[.893,.503,1.073],[1.008,.482,1.051]];
    for(let i=1;i<skirt.length;i++){
      const [a,w,z]=skirt[i-1],[b,r,q]=skirt[i];
      for(const j of S){
        face([[-w,a,z*j],[w,a,z*j],[r,b,q*j],[-r,b,q*j]],pale);
        face([[w*j,a,-z],[w*j,a,z],[r*j,b,q],[r*j,b,-q]],pale);
      }
    }
    contact(0,0,1.476,2.684,.654);
    plinth(.984,1.151,2.124,pale,1.008);
    plinth(1.026,.382,2.171,pale,2.159);
    plinth(.846,.05,1.977,c,2.541);
    const {P,ball,stroke,panel,shade,edge}=mount(2.591,.825,c,{
      breast:[1.357,.455,.312],flank:[1.307,-.619,.314],
      neck:[[0,1.748,.651],[0,1.925,.776],[.018,2.127,.891]],
      poll:[.033,2.244,1.031],nose:[.048,2.096,1.458],
      legs:[[.678,.464,.171,.347,0,.395],[.589,.392,.224,.37,.093,.404],
        [.63,-.743,.189,-.612,0,-.54],[.652,-.841,.149,-1.05,0,-1.016]],
      tail:[[0,1.424,-.883],[.012,1.252,-1.053],[.035,.921,-1.096],[.093,.496,-1.15],[.103,.222,-1.207]],
      rider:[0,2.546,.009],arms:[[[-.408,2.434,.364],[-.458,2.771,.542]],
        [[.377,2.003,-.103],[.261,1.743,.131]]],seat:[1.637,.315,.344,.882]});
    // Feathered train behind the bent horns. The 1903 view has a thin
    // rein missing in the present view, so omit modern saddle and tack.
    for(const j of S){
      stroke([[j*.106,2.611,.012],[j*.191,2.648,.027],[j*.225,2.701,.01],
        [j*.22,2.773,-.016],[j*.197,2.823,-.019]],[.057,.046,.036,.023,.005],shade);
      for(let k=0;k<7;k++){
        const x=j*(.114+.016*k),y=2.59-k*.097;
        stroke([[x*.71,y+.063,-.064],[x,y+.02,-.196],[x+.026*j,y-.06,-.317],[x,y-.157,-.448]],
          [.022,.051,.052,.009],shade,4);
        stroke([[x,y+.03,-.18],[x,y-.149,-.448]],[.012,.003],edge,4);
      }
      for(let i=0;i<11;i++){
        const t=i/10;
        ball([j*(.154-.053*t),2.308-.428*t,.093+.091*sin(t*PI)],.026,.029,.028,edge);
      }
      ball([j*.114,2.153,.119],.119,.081,.058,c);
      for(let i=0;i<3;i++)ball([j*.423,.919+.027*i,.337],.072,.018,.078,shade);
    }
    for(let i=0;i<4;i++)ball([0,2.624-.029*i,-.025],.157,.038,.157,c);
    ball([-.467,2.815,.558],.063,.071,.037,c,-.22);
    for(let j=0;j<4;j++){
      const x=-.466+.029*(j-1.5),h=2.949-.013*Math.abs(j-1.52);
      stroke([[x,2.842,.565],[x-.017,2.893,.572],[x-.058+.012*j,h,.584]],
        [.015,.013,.01],c,5);
    }
    stroke([[-.419,2.792,.551],[-.385,2.837,.56],[-.379,2.876,.572]],[.023,.018,.01],c,5);
    break;
  }
  case 'fairmount-lincoln':{
    monument(3.72,6.858,3.45);
    const {E,L,head,arm,leg,coat}=figure(6.858,2.896);
    block(0,7.4,-.23,1.48,1.09,1.16,dark);
    block(0,8.032,-.74,1.44,1.92,.19,bronze);
    coat([[.32,.242,.186],[.59,.183,.149],[.764,.204,.127],[.813,.077,.091]]);
    head([0,.9,.021],.089);
    E([0,.844,.069],.059,.046,.041,0,0,dark);
    for(const j of S){
      leg([.112*j,.388,.061],[.144*j,.365,.318],[.157*j,.048,.34+j*.054],.093);
      block(j*.68,8.294,-.027,.139,.182,1.27,bronze);
      L([[j*.145,.781,.081],[j*.086,.551,.143],[j*.226,.324,.236]],[.022,.032,.018],patina);
    }
    arm([-.191,.747,0],[-.293,.59,.032],[-.36,.693,.224],[-.397,.702,.241],.059);
    arm([.177,.745,0],[.244,.539,.01],[.251,.51,.212],[.273,.48,.243],.055);
    L([[-.423,.727,.229],[-.331,.621,.269]],[.01,.002]);
    block(.716,8.3,.835,.47,.038,.67,patina,.186,0,.29);
    break;
  }
  case 'fairmount-dickens':{
    monument(2.18,2.045,1.93);
    block(0,2.403,-.14,.981,.716,.71,dark);
    block(0,2.881,-.484,1.01,1.38,.088,bronze);
    const f=figure(2.045,2.044);
    f.coat([[.29,.253,.162],[.516,.151,.151],[.722,.229,.12],[.795,.087,.079]]);
    f.head([-.036,.886,.072],.103);
    f.E([-.04,.779,.135],.069,.086,.049,-.214,0,dark);
    for(const j of S){
      f.E([j*.051-.036,.828,.158],.049,.016,.023,-j*.48);
      f.leg([j*.13,.353,0],[j*.129,.373,.287],[j*.135,.041,.311],.085);
      f.L([[.182*j,.713,.08],[.049*j,.462,.164],[.231*j,.299,.257]],[.031,.018,.026]);
    }
    f.arm([.171,.717,0],[.235,.561,.218],[.147,.762,.193],[.073,.795,.151]);
    f.arm([-.168,.71,0],[-.226,.506,.072],[-.189,.41,.267],[-.157,.402,.289]);
    const n=figure(.35,1.626,-.789,.947);
    n.coat([[0,.205,.166],[.287,.151,.11],[.57,.078,.069],[.722,.119,.09],[.785,.046,.043]]);
    n.head([.022,.875,-.028],.095);
    n.E([-.03,.84,.016],.093,.135,.066);
    for(const j of S)n.arm([j*.088,.71,0],[j*.092,.626,-.051],[j*.053,.68,-.133],[j*.031,.721,-.141],.035);
    contact(-.794,.95,.71,.61,2);
    break;
  }
  case 'fairmount-gardoqui':{
    plinth(1.3,1.1116,1.23,shadow);
    const f=figure(1.1116,2.4384);
    f.coat([[.32,.121,.078,0,-.042],[.47,.134,.107],[.611,.098,.081],[.784,.139,.081],[.833,.057,.059]]);
    f.head([-.011,.919,.018],.072,bronze);
    for(const s of S){
      f.leg([s*.055,.49,0],[s*.061,.266,.028],[s*.064,.034,s*.049],.058);
      f.E([s*.056,.898,-.04],.031,.047,.056);
      f.arm([s*.119,.755,0],[s*.144,.59,.029],[s*.061-.108,.478,.139],[s*.039-.123,.451,.143]);
    }
    f.E([-.206,.449,.139],.119,.018,.096,.537);
    f.E([-.218,.411,.127],.065,.056,.065,.537);
    for(let k=0;k<7;k++)f.E([0,.532+.037*k,.093],.008,.009,.009,0,0,patina);
    break;
  }
  case 'fairmount-miranda':{
    monument(2.1,1.397,1.89);
    // Keep the cap level while seating the granite on the sloping path.
    const bottom=Math.min(0,...S.flatMap(i=>S.map(j=>grade(i*1.05,j*.945))))-.04;
    block(0,bottom/2,0,2.1,-bottom,1.89,stone);
    // Boots to thighs, coat and portrait above the granite.
    for(const j of S)contact(.27*j,.08*j,.34,.35,2.87,0,1.397);
    contact(0,0,.72,.54,4.05,0,2.73);
    contact(.057,0,.4,.4,4.56,0,4.03);
    const f=figure(1.397,3.175);
    f.coat([[.418,.133,.116],[.599,.103,.083],[.781,.161,.097],[.835,.07,.071]]);
    f.head([.018,.915,0],.075);
    f.E([.022,.896,-.071],.069,.056,.067);
    for(const s of S){
      f.leg([s*.064,.47,0],[s*.083,.272,.034],[s*.105,.04,.053*s],.071);
      f.L([[0,.677,.11],[.14*s,.788,.069]],[.018,.029],patina);
    }
    f.arm([-.14,.763,0],[-.189,.624,.117],[.074,.548,.16],[.112,.528,.144],.053);
    f.arm([.133,.767,0],[.161,.569,.049],[.153,.426,.113],[.123,.404,.126]);
    grid(20,12,(u,v)=>f.P([.29*(u-.5)-.241*v*v,.788-.67*v+.117*v*sin(u*3),-.069-.24*v*u+.034*sin(u*27+v*3)]),bronze);
    f.L([[.149,.527,.129],[.183,.165,-.18]],[.013,.008]);
    break;
  }
  case 'fairmount-wanamaker':{
    monument(2.642,2.134,2.41);
    // Continue only the lowest granite course down to the plaza grade.
    const bottom=Math.min(0,...S.flatMap(i=>S.map(j=>grade(i*1.321,j*1.205))))-.04;
    block(0,bottom/2,0,2.642,-bottom,2.41,stone);
    // Legs, coat and head above the cap, in the portrait's local frame.
    for(const j of S)contact(.207*j,.052*j,.29,.29,2.97,0,2.134);
    contact(0,0,.72,.49,4.24,0,2.87);
    contact(.031,.041,.3,.31,4.72,0,4.22);
    const f=figure(2.134,2.59);
    f.coat([[.284,.167,.103,0,-.027],[.505,.164,.133],[.608,.149,.123],[.79,.174,.111],[.829,.071,.067]]);
    f.E([0,.608,.069],.131,.181,.081);
    f.head([.012,.918,.016],.076,bronze);
    for(const j of S){
      f.leg([.079*j,.438,0],[.08*j,.25,.024],[.08*j,.042,j*.04],.081);
      f.L([[.145*j,.773,.087],[.042*j,.677,.154],[.137*j,.324,.126]],[.027,.013,.036]);
    }
    f.arm([-.146,.767,0],[-.217,.62,.015],[-.208,.646,.146],[-.187,.681,.157],.06);
    f.arm([.152,.77,0],[.207,.618,0],[.148,.498,.092],[.137,.464,.106],.064);
    f.L([[-.114,.572,.127],[-.053,.53,.139],[.04,.524,.144],[.107,.578,.128]],[.005,.004,.004,.005],patina);
    break;
  }
  case 'fairmount-maja':{
    // Marcks's contrapposto, the lower elbow forward and hands folded
    // over the brow. The granite is estimated separately from the bronze.
    const c=0x635c47,t=0x5e5b49,shade=0x42443a;
    plinth(1.06,.478,.93,0x827c7b);
    disk(0,0,.478,.061,.279,shade,.278,26);
    body([[1.566,.045,.062,-.044,.018],[1.594,.136,.102,-.039,.002],
      [1.664,.198,.144,-.045,-.012],[1.724,.197,.159,-.041,-.018],
      [1.796,.174,.144,-.026,-.009],[1.86,.154,.123,-.012,.005],
      [1.962,.166,.124,-.007,.004],[2.061,.183,.123,-.007,.008],
      [2.155,.193,.123,-.012,.01],[2.211,.203,.096,-.016,.016],
      [2.25,.178,.084,-.015,.015],[2.273,.092,.071,-.012,.004],
      [2.321,.069,.069,-.01,.001],[2.403,.083,.078,-.008,.01]],c,18);
    detail(-.003,1.883,.128,.009,.007,.003,shade);
    for(const s of S){
      const near=s===1;
      const form=near?[[.57,.042,.047,.121,.074],[.641,.043,.049,.112,.064],
        [.735,.057,.058,.108,.044],[.868,.08,.069,.109,.044],[.945,.085,.082,.108,.061],
        [1.069,.076,.078,.096,.114],[1.153,.073,.069,.086,.164],[1.229,.08,.077,.081,.166],
        [1.353,.1,.101,.067,.13],[1.514,.113,.132,.063,.077],[1.618,.106,.132,.054,.025],[1.714,.094,.105,.038,.005]]:
        [[.57,.043,.046,-.065,.01],[.668,.044,.05,-.078,-.014],[.824,.066,.071,-.094,-.042],
        [.964,.071,.081,-.106,-.03],[1.098,.062,.067,-.112,.006],[1.165,.069,.074,-.116,.019],
        [1.299,.083,.088,-.121,.006],[1.474,.106,.112,-.132,-.007],[1.584,.112,.132,-.134,-.012],
        [1.695,.104,.119,-.112,-.016],[1.765,.079,.081,-.096,-.011]];
      body(form,c,14);
      const x=near?.13:-.072,z=near?.111:.041;
      detail(x,.579,z,.06,.057,.108,c,0,.12);
      detail(x+s*.036,.557,z+.092,.073,.033,.079,c);
      for(let j=0;j<5;j++)
        detail(x+s*(.007+.021*j),.552,z+.154-.007*j,.016,.017,.033-.003*j,t);
      detail(-.01+s*.087,2.096,.082,.092,.078,.068,c,.16*s);
    }
    body([[2.327,.026,.034,-.042,.072],[2.356,.062,.061,-.036,.052],
      [2.417,.078,.077,-.024,.046],[2.486,.092,.096,-.015,.025],
      [2.556,.087,.107,-.011,.014],[2.611,.071,.083,-.007,.002],[2.64,.019,.031]],c,18);
    for(const s of S){
      detail(-.049+s*.037,2.494,.109+s*.011,.027,.012,.01,t,.08*s);
      detail(-.018+s*.095,2.463,.005,.014,.035,.022,c);
      for(let i=0;i<5;i++)ridge([[-.065,2.586-i*.009,.093],
        [s*.084,2.584-i*.015,.031],[s*.064,2.542-i*.021,-.062],[.001,2.481-i*.019,-.092]],.012,shade);
    }
    detail(-.052,2.465,.123,.016,.043,.026,t,.18);
    detail(-.056,2.408,.122,.031,.009,.013,c);
    detail(-.054,2.422,.121,.029,.008,.014,shade);
    ridge([[-.147,2.173,.032],[-.171,2.216,.078],[-.21,2.294,.171],[-.222,2.388,.284],
      [-.22,2.423,.293],[-.194,2.505,.262],[-.156,2.564,.218],[-.112,2.654,.167]],
      [.091,.084,.079,.066,.062,.061,.055,.035],c,6);
    ridge([[.122,2.185,.013],[.166,2.23,.032],[.211,2.296,.041],[.291,2.421,.064],
      [.326,2.53,.04],[.304,2.565,.052],[.214,2.594,.097],[.106,2.637,.121],[.017,2.668,.137]],
      [.087,.081,.076,.068,.058,.063,.055,.052,.036],c,6);
    detail(-.044,2.654,.137,.085,.041,.05,c);
    for(let j=0;j<4;j++){
      const x=-.111+.026*j,h=2.694-.003*j;
      ridge([[x-.01,2.649,.158],[x,h,.17],[x+.036,h+.015,.179],[x+.041,h-.028,.193]],
        [.017,.014,.011,.01],t);
    }
    post(0,0,.26,1.82);
    break;
  }
  case 'fairmount-garfield':{
    // Saint-Gaudens and White. Republic holds the shield, with
    // Garfield's portrait above the projecting Ionic cornice.
    const pale=0xd0c2a6,b=0x494940,tint=0x606054;
    plinth(2.05,.3048,1.81);
    plinth(1.648,.158,1.486,pale,.3048);
    plinth(1.508,.481,1.35,stone,.462);
    plinth(1.677,.136,1.449,pale,.943);
    plinth(1.344,3.505,.873,stone,1.079);
    block(0,2.803,.447,1.144,3.435,.052,b);
    for(const s of S)for(const j of S){
      const x=.619*s,z=.45*j;
      for(const [y,h,r] of [[1.079,.071,.174],[1.15,.075,.143],[4.29,.062,.12],[4.351,.151,.145]])
        disk(x,z,y,h,r,pale,r,12);
      grid(48,1,(u,v)=>{
        const a=tau*u,r=.121-.018*v-.009*cos(12*a);
        return [x+r*sin(a),1.223+v*3.072,z+r*cos(a)];
      },pale);
      for(const side of S){
        const u=x+side*.113;
        beam([u,4.41,z],[u,4.41,z+j*.151],.076,stone,.093,10);
        detail(u,4.41,z+j*.154,.067,.067,.015,pale);
      }
      block(x,4.538,z,.41,.086,.343,pale);
    }
    for(const [y,h,w,d,c] of [[4.576,.061,1.756,1.467,pale],[4.637,.151,1.691,1.389,stone],
      [4.788,.048,1.749,1.46,pale],[4.836,.088,1.929,1.589,shadow],[4.924,.088,1.988,1.661,pale]])
      plinth(w,h,d,c,y);
    for(let k=-11;k<=11;k++)block(k*.074,4.842,.751,.038,.079,.091,pale);
    plinth(.948,.118,.611,b,5.01);
    body([[5.123,.432,.252],[5.271,.425,.246],[5.357,.289,.212],[5.414,.176,.164],[5.589,.154,.133]],b);
    portrait(0,5.697,.009,.222,b,b,true,detail);
    detail(.012,5.557,.159,.178,.137,.118,b);
    for(let k=-4;k<=4;k++)detail(k*.031,5.537+.027*Math.abs(k),.229,.044,.094,.027,tint,-k*.088);
    const f=figure(1.08,2.997,0,.558,b,detail,ridge);
    f.coat([[0,.155,.076],[.195,.139,.073],[.538,.128,.062],[.766,.166,.082],[.842,.065,.052]]);
    f.head([0,.911,.031],.074,b);
    f.E([0,.976,.012],.082,.037,.064);
    f.E([.008,1.009,-.007],.042,.037,.039);
    f.arm([-.129,.761,.011],[-.161,.623,.048],[-.121,.697,.126],[-.107,.711,.135],.042);
    f.arm([.137,.757,.002],[.19,.647,.051],[.018,.691,.137],[-.019,.711,.13],.045);
    for(const s of S)for(let k=0;k<4;k++)
      f.L([[s*(.102+.017*k),.004,.085],[s*(.074+.018*k),.35,.077],
        [s*(.141+.011*k),.564,.055],[s*.131,.739,.058]],[.022,.017,.029,.014],k%2?tint:b);
    for(let k=0;k<4;k++)f.L([[-.111,.742-.031*k,.062],[-.014,.762-.031*k,.092],[.095,.834-.025*k,.031]],[.008,.019,.006],tint);
    detail(0,2.126,.803,.465,1.045,.109,tint);
    ridge(Array.from({length:33},(_,k)=>[.46*cos(k*PI/16),2.126+1.038*sin(k*PI/16),.816]),.016,b,4);
    beam([-.33,3.086,.957],[-.341,3.532,.968],.027,b,.021,9);
    beam([-.459,3.318,.96],[-.212,3.318,.96],.023,tint,.024,7);
    detail(-.34,3.52,.965,.042,.048,.041,b);
    for(const s of S)for(let k=0;k<6;k++){
      const a=k*.31;
      detail(s*.141*cos(a),4.31+.138*sin(a),.491,.05,.022,.011,tint,s*(a+.83));
    }
    contact(0,.779,1.229,.428,4.14);
    break;
  }
  case 'fairmount-rebecca':{
    plinth(1.72,.233,.75);
    block(0,.944,0,1.489,1.49,.221,bronze);
    for(const j of S){
      block(.78*j,.941,0,.181,1.549,.392,stone);
      const f=figure(.291,1.262,.354*j,.122,bronze);
      f.coat([[0,.237,.068],[.37,.131,.042],[.621,.077,.034],[.746,.141,.066],[.817,.031,.041]]);
      f.head([-.039*j,.882,.048],.072,bronze);
      f.arm([-.105*j,.722,.054],[-.173*j,.572,.064],[-.239*j,.612,.093],[-.276*j,.621,.099]);
      for(let k=-2;k<=2;k++)f.L([[k*.039,.015,.062],[k*.032,.33,.051],[k*.021,.568,.039]],[.021,.012,.009]);
    }
    grid(18,1,(u,v)=>[1.74*u-.87,1.676+.303*sin(PI*u)*v,.212],stone);
    block(0,1.68,0,1.74,.153,.42,stone);
    egg(0,.991,.247,.119,.142,.085);
    disk(0,.243,1.078,.076,.058,bronze,.097,10);
    contact(0,0,1.73,.48,1.981);
    break;
  }
  case 'fairmount-silenus':{
    plinth(1.295,1.295,1.282);
    const f=figure(1.295,1.854);
    f.coat([[.428,.077,.079],[.517,.108,.09],[.615,.096,.078,-.026],[.749,.148,.098,-.016],[.811,.063,.067]]);
    f.leg([-.056,.474,0],[-.101,.241,.032],[-.189,.039,.113]);
    f.leg([.064,.475,0],[.071,.253,0],[.063,.035,-.024]);
    f.head([.015,.902,.061],.085);
    f.E([.012,.836,.12],.058,.059,.041);
    f.L([[.16,0,-.058],[.19,.479,-.061],[.169,.677,-.044]],[.104,.053,.062]);
    for(const j of S)f.arm([.117*j,.739,0],[.149*j,.576,.102],[.09*j,.688,.158],[.049*j,.702,.176]);
    f.E([0,.713,.155],.105,.062,.056,-.35);
    f.head([.128,.771,.155],.047);
    for(let k=0;k<7;k++)f.E([.128+.039*sin(k),.805,.15+.029*cos(k)],.017,.012,.017);
    for(const j of S)f.L([[-.064,.703,.155],[-.12,.721,.174+j*.032],[-.132,.671,.205+j*.032]],[.026,.021,.013]);
    break;
  }
  case 'fairmount-shakespeare':{
    // Seat the lowest marble course below the downhill corners.
    const w=2.45,h=4.318,d=2.09,c=0x383637;
    const bottom=Math.min(0,...S.flatMap(i=>S.map(j=>grade(i*w/2,j*d/2))))-.04;
    plinth(w,h*.1-bottom,d,c,bottom);
    plinth(w*.88,h*.084,d*.88,shadow,h*.1);
    plinth(w*.747,h*.708,d*.747,c,h*.184);
    plinth(w*.852,h*.046,d*.852,shadow,h*.892);
    plinth(w*.943,h*.062,d*.943,c,h*.938);
    // Seat, seated jester, Hamlet's coat and head.
    contact(.15,-.22,1.19,.812,5.1535,0,h);
    contact(-.59,.36,.49,.4,5.35,0,h);
    contact(.262,.05,.68,.68,5.8,0,5.1);
    contact(.379,.128,.35,.35,6.11,0,5.76);
    block(.15,4.734,-.22,1.19,.839,.812,dark);
    const prince=figure(4.318,1.829,.262,-.22);
    prince.coat([[.36,.211,.166],[.531,.141,.156],[.731,.193,.119,0,.128],[.82,.101,.097,0,.155]]);
    prince.head([.064,.884,.19],.096);
    prince.arm([-.13,.724,.131],[-.187,.564,.227],[-.066,.831,.267],[-.023,.848,.268]);
    prince.arm([.169,.729,.121],[.241,.557,.192],[.219,.448,.352],[.214,.419,.399]);
    prince.L([[-.032,.694,.261],[.053,.922,.246]],[.017,.003],patina);
    for(const j of S)prince.leg([.129*j,.446,0],[.157*j,.442,.36],[.172*j,.066,.414],.081);
    const fool=figure(4.318,1.46,-.521,.388);
    fool.E([0,.317,0],.16,.303,.132,.391);
    fool.head([-.125,.611,-.051],.104);
    fool.E([-.111,.579,.039],.039,.023,.011,0,0,dark);
    for(const j of S){
      fool.leg([.092*j,.167,0],[.276,.188,.112*j],[.512,.041,.116*j]);
      fool.L([[-.126,.68,0],[-.127+j*.151,.737,0],[-.126+j*.17,.638,.048]],[.081,.04,.006]);
      fool.arm([-.082+j*.099,.496,.061],[j*.167,.267,.123],[.094+j*.111,.194,.142],[.143+j*.111,.184,.146]);
    }
    break;
  }
  case 'fairmount-stone-age':{
    monument(2.22,1.27,1.86);
    const f=figure(1.27,2.286);
    f.coat([[0,.232,.162],[.273,.181,.129],[.521,.127,.106],[.651,.101,.082],[.794,.148,.097],[.839,.068,.063]]);
    f.head([-.022,.91,.004],.079,bronze);
    for(const s of S)for(let j=0;j<4;j++)f.L([[.044*s,.921,-.056],[s*(.087+.007*j),.812,-.038+j*.027],[s*.108,.743,.087]],[.022,.017,.006],dark);
    f.arm([.139,.764,.031],[.232,.569,.102],[.086,.587,.183],[.039,.612,.188]);
    f.arm([-.123,.761,0],[-.197,.639,0],[-.259,.468,.079],[-.269,.414,.089]);
    f.L([[-.299,.288,.06],[-.241,.528,.117]],[.024,.021]);
    f.E([.148,.694,.122],.068,.133,.071,-.409);
    f.head([.206,.804,.132],.052);
    f.L([[.161,.744,.161],[.036,.773,.187],[-.013,.751,.137]],[.024,.018,.016]);
    f.E([-.181,.093,.145],.125,.089,.071);
    f.E([-.281,.121,.161],.072,.067,.076);
    for(const j of S)f.E([-.285+j*.045,.174,.172],.022,.025,.024);
    for(let i=-3;i<=3;i++)f.L([[i*.063,.012,.114],[i*.034,.51,.086]],[.017,.008]);
    break;
  }
  case 'fairmount-thinker':{
    // Extend the downhill footing without raising the bronze.
    const bottom=Math.min(0,grade(-.895,-.845),grade(.895,-.845),grade(-.895,.845),grade(.895,.845))-.03;
    plinth(1.79,1.873-bottom,1.69,stone,bottom);
    // Seated figure and rock, with the upper contact following the forward lean.
    contact(0,-.12,1.08,.89,2.83,0,1.873);
    contact(-.36,.34,.32,.4,2.85,0,1.93);
    contact(.28,.4,.35,.4,2.93,0,1.93);
    contact(0,.16,.76,.68,3.54,0,2.81);
    contact(.04,.47,.39,.42,3.91,0,3.47);
    const f=figure(1.873,2.007);
    f.coat([[0,.321,.294,0,-.036],[.191,.264,.224,0,-.071],[.393,.214,.181,0,-.098]],dark);
    f.E([0,.426,-.073],.201,.136,.175);
    f.E([-.019,.653,.024],.186,.276,.144,-.113,.674);
    f.E([-.022,.766,.126],.235,.134,.161,.171,.59);
    f.head([.018,.887,.244],.108);
    f.E([.018,.943,.203],.113,.08,.107,0,.37,dark);
    f.leg([-.126,.428,-.091],[-.192,.408,.236],[-.188,.071,.09],.105);
    f.leg([.116,.43,-.066],[.134,.474,.213],[.141,.048,.146],.11);
    f.arm([-.173,.765,.161],[.131,.531,.222],[.067,.757,.341],[.018,.803,.333],.069);
    f.arm([.168,.707,.081],[.241,.528,.128],[.213,.386,.309],[.193,.324,.301],.066);
    for(const s of S)f.L([[s*.093,.57,-.082],[s*.171,.759,.061],[s*.068,.822,.157]],[.054,.059,.027]);
    break;
  }
  case 'fairmount-whitman':{
    plinth(1.676,1.219,1.829);
    const f=figure(1.219,2.591);
    f.coat([[.372,.169,.097,-.014,-.029],[.612,.136,.101],[.771,.169,.097],[.815,.098,.084]]);
    f.head([-.028,.918,.031],.072,bronze);
    f.E([-.024,.825,.114],.072,.106,.052,.154,.187,patina);
    for(const s of S){
      f.E([-.023+s*.061,.889,.002],.031,.077,.051);
      f.leg([s*.063,.444,0],[s*.061,.267,.023+s*.045],[s*.058,.039,s*.127],.067);
      f.L([[s*.071,.799,.09],[s*.101,.679,.096],[s*.122,.371,.114]],[.029,.022,.031]);
    }
    f.arm([-.148,.741,0],[-.193,.567,0],[-.211,.416,.018],[-.201,.39,.056],.056);
    f.arm([.139,.741,0],[.196,.588,.082],[.161,.492,.136],[.147,.456,.139],.057);
    f.E([-.207,.324,.054],.11,.12,.015,.28,.194);
    f.E([-.207,.324,.092],.061,.072,.049);
    f.L([[.16,.482,.146],[.166,0,.171]],[.01,.009]);
    break;
  }
  case 'fairmount-mckinley':{
    const wBase=3.175,hBase=4.42,dBase=3.912;
    plinth(wBase,hBase*.1,dBase);
    plinth(wBase*.88,hBase*.084,dBase*.88,shadow,hBase*.1);
    plinth(wBase*.747,hBase*.708,dBase*.747,stone,hBase*.184);
    // Keep the projecting cornice above walkers on the lower step.
    for(const [scale,rise,level,color] of [[.852,.046,.892,shadow],[.943,.062,.938,stone]]){
      const width=wBase*scale,depth=dBase*scale,height=hBase*rise,y=hBase*level;
      block(0,y+height/2,0,width,height,depth,color);
      contact(0,0,width,depth,y+height,0,y);
    }
    const f=figure(4.42,2.895);
    f.coat([[.305,.178,.114],[.587,.123,.103],[.771,.149,.09],[.834,.055,.065]]);
    f.head([0,.916,0],.076,bronze);
    for(const s of S)f.leg([s*.066,.498,0],[s*.07,.226,.023],[s*.084,.038,s*.048],.073);
    f.arm([-.131,.761,0],[-.207,.639,.032],[-.289,.712,.108],[-.331,.743,.115]);
    f.arm([.13,.762,0],[.187,.579,0],[.172,.439,.068],[.174,.399,.086]);
    const w=figure(.451,2.582,.244,1.673);
    w.coat([[0,.247,.221,0,.192],[.386,.219,.267,0,.12],[.572,.124,.154],[.756,.196,.111],[.82,.063,.061]]);
    w.head([-.052,.892,0],.091);
    w.E([-.03,.898,-.071],.121,.14,.121);
    w.arm([-.144,.746,0],[-.229,.67,.081],[-.339,.672,.157],[-.397,.673,.188]);
    w.arm([.154,.723,0],[.209,.537,.139],[.206,.503,.294],[.158,.501,.34]);
    block(.657,1.792,2.45,.501,.109,.488,bronze);
    const kid=figure(.512,1.649,-.517,2.087);
    kid.E([0,.536,0],.143,.251,.092);
    kid.head([.033,.831,.029],.114);
    for(const s of S){
      kid.leg([s*.064,.359,0],[s*.101,.349,.126],[s*.108,.048,.201]);
      kid.arm([s*.091,.664,0],[s*.164,.643,.09],[s*.204,.676,.088],[s*.237,.684,.099]);
    }
    contact(0,2.02,1.98,1.28,3);
    break;
  }
  case 'fairmount-craftsman':{
    // Extend the granite into the sloping plaza without raising the press.
    const bottom=Math.min(0,...S.flatMap(i=>S.map(j=>grade(i*1.462,j*1.09))))-.04;
    plinth(2.924,1.067-bottom,2.18,stone,bottom);
    const f=figure(1.067,3.048,-.511,-.31);
    f.coat([[.393,.116,.089],[.632,.103,.088,.02,.062],[.747,.157,.091,.037,.115],[.799,.063,.048,.046,.128]]);
    f.head([.047,.895,.164],.085);
    for(const s of S){
      f.leg([s*.054,.469,0],[s*.085,.247,.053],[s*.097,.039,.064*s],.069);
      f.E([s*.075+.04,.904,.147],.037,.08,.048);
      block(.625+s*.484,2.343,.297,.139,2.55,.231,bronze);
      block(.613+s*.377,1.646,.694,.121,1.146,.119,bronze);
      contact(.625+s*.484,.297,.139,.231,3.618,0,1.068);
      contact(.613+s*.377,.694,.121,.119,2.219,0,1.073);
      for(let i=-1;i<=1;i++)beam([.624+s*.484+i*.036,1.08,.414],[.642+s*.484+i*.032,3.49,.416],.005,patina,.006,4);
    }
    block(.63,3.56,.297,1.292,.171,.277,bronze);
    block(.627,2.237,.398,1.27,.171,1.051,bronze);
    contact(.63,.297,1.292,.277,3.6455,0,3.4745);
    contact(.627,.398,1.27,1.051,2.3225,0,2.1515);
    block(.637,2.575,.383,.722,.117,.564,dark);
    disk(.632,.306,2.613,.974,.09,dark,.09,10);
    for(let i=0;i<7;i++)disk(.632,.306,2.721+.099*i,.029,.115,bronze,.115,10);
    beam([.632,3.167,.321],[-1.117,2.903,.81],.057,bronze,.046);
    f.arm([-.101,.758,.129],[-.177,.685,.229],[-.115,.641,.34],[-.084,.631,.346],.051);
    f.arm([.159,.752,.1],[.229,.653,.153],[.038,.653,.281],[.012,.643,.322],.052);
    break;
  }
  case 'fairmount-leidy':{
    monument(1.524,3.048,1.524);
    // Keep the bronze contacts above the cap, including the extended hands.
    for(const s of S)contact(.19*s,.08*s,.32,.35,4.01,0,3.048);
    contact(0,0,.81,.6,5.15,0,3.96);
    contact(-.64,.23,.29,.53,4.82,0,4.43);
    contact(.49,.48,.29,.61,5.02,0,4.54);
    contact(0,0,.38,.39,5.629,0,5.13);
    const f=figure(3.048,2.591);
    f.coat([[.353,.168,.118],[.567,.146,.124],[.778,.158,.113],[.814,.071,.063]]);
    f.head([0,.915,0],.073,bronze);
    f.E([0,.868,.045],.073,.057,.057,0,0,dark);
    for(const s of S){
      f.leg([.063*s,.469,0],[.068*s,.256,.02],[.086*s,.041,s*.057],.068);
      f.L([[.094*s,.802,.097],[.041*s,.721,.124],[.071*s,.369,.108]],[.018,.026,.012]);
    }
    f.arm([-.138,.75,0],[-.237,.576,.024],[-.284,.606,.153],[-.315,.628,.188],.057);
    f.arm([.134,.762,0],[.212,.62,.052],[.208,.697,.241],[.181,.719,.281],.055);
    f.L([[.069,.826,.266],[.108,.739,.271],[.206,.732,.281],[.278,.777,.251]],[.016,.026,.023,.011],patina);
    for(let i=0;i<6;i++)f.L([[.125+i*.017,.745,.282],[.116+i*.017,.759+.019*(i%3),.282]],[.008,.002]);
    break;
  }
  case 'fairmount-martyrs':{
    plinth(2.286,1.245,2.134,0x625956);
    plinth(2.23,.0885,2.088,0x363633,1.245);
    const c=0x48484b,m=0x606166,d=0x292c30;
    // The torso and legs carry the cantilevered, open folds. Use angular
    // bronze facets so the interior reads differently from the flames.
    function fold(a,b,w,h,l,tilt,twist,col){
      block(a,b,l,w,h,.278,col,twist,tilt,.105);
    }
    ridge([[-.314,1.327,0],[-.292,1.845,.033],[-.301,2.666,.045],[-.018,3.558,0],[.104,4.92,-.098]],[.273,.279,.337,.468,.293],c);
    const mother=figure(1.33,1.69,-.185,.238,m,detail,ridge);
    mother.E([-.026,.499,.041],.302,.194,.196,.37);
    mother.head([-.273,.585,.046],.122,c);
    mother.arm([-.175,.611,.118],[-.244,.356,.083],[-.061,.206,.103],[-.034,.174,.079],.077);
    mother.arm([-.189,.585,-.041],[-.126,.301,-.051],[.045,.281,.058],[.085,.287,.081],.072);
    mother.leg([.171,.521,.036],[.47,.579,.062],[.508,.055,.049],.091);
    mother.leg([.141,.438,-.008],[.374,.426,-.156],[.332,.072,-.143],.103);
    const child=figure(1.993,1.786,.038,.562,m,detail,ridge);
    child.E([0,.512,0],.137,.32,.129,.309);
    child.head([-.085,.795,.015],.092,c);
    for(const s of S){
      child.arm([-.057+s*.103,.671,.012],[s*.195,.786,.03],[s*.269,.911,.031],[s*.285,.951,.027],.043);
      child.leg([s*.068,.316,0],[s*.138,.189,.11],[s*.221,.058,.062],.065);
      for(let k=0;k<3;k++){
        const y=2.906+.571*k;
        fold(s*.398,y,.771,.257,.146,-s*(.371+.152*k),s*.228,k%2?m:c);
        fold(s*.529,y+.213,.391,.86,-.131,s*.524,-s*.312,d);
      }
      // Open-handed prayer on one face, the Torah held by separate
      // hands on the other. A second pair closes around the daggers.
      ridge([[-.116,3.761,-.228],[s*.247,4.062,-.355],
        [s*.508,4.383,-.475],[s*.706,4.866,-.505]],[.183,.164,.125,.089],m);
      hand([s*.706,4.866,-.505],[s*.774,5.025,-.529],c,.081);
      ridge([[s*.309,3.711,.128],[s*.617,4.117,.313],[s*.382,4.552,.528]],[.134,.117,.087],m);
      hand([s*.382,4.552,.528],[s*.303,4.646,.58],c,.077);
      disk(.31*s,.559,4.26,.694,.087,c,.096,9);
      beam([.31*s,4.149,.559],[.31*s,5.084,.559],.026,m,.031,6);
      ridge([[s*.131,4.723,.069],[s*.463,4.99,.136],[s*.561,5.346,.352]],[.154,.137,.084],c);
      for(let i=0;i<4;i++)detail(.547*s,5.296+i*.051,.392,.099,.036,.084,c);
      beam([.405*s,5.429,.447],[.704*s,5.382,.449],.03,m,.031,5);
      for(const j of S)face([[s*.478,5.384,.447],[s*.584,5.396,.447],[s*.624,5.877,.401],[s*.53,5.512,.447+j*.034]],m);
    }
    detail(-.046,3.964,-.203,.342,.368,.26,c);
    portrait(-.055,4.323,-.363,.212,c,d,true,detail);
    block(0,4.627,.538,.577,.612,.063,m);
    for(const s of S){
      ridge([[s*.067,2.294,.21],[s*.134,2.492,.497],[s*.051,2.86,.552]],[.157,.117,.096],m);
      ridge([[s*.069,3.691,.179],[s*.276,3.866,.167],[s*.315,4.401,.505]],[.146,.201,.115],c);
      ridge([[s*.63,1.465,.24],[s*.435,1.766,.144],[s*.317,2.188,.088]],[.073,.107,.181],d);
    }
    for(let i=-3;i<=3;i++){
      const a=i/3,x=.717*a,h=6.812-.138*Math.abs(i)-.093*(i===2?1:0);
      const z=.261*cos(2*i);
      ridge([[.251*a,4.322,-.052],[.617*a,4.782,z],[.774*a+.13,5.278,z-.079],
        [x-.089,h-.557,z-.063],[x+.113,h-.264,z+.011],[x+.059,h,z-.031]],[.181,.213,.157,.163,.121,.007],i%2?c:m,5);
      ridge([[x-.056,h-.477,z+.067],[x+.109,h-.279,z+.119],[x+.061,h-.044,z+.016]],[.061,.057,.005],c,4);
    }
    contact(0,0,1.82,1.72,6.51);
    break;
  }
  case 'fairmount-fitzsimons':{
    monument(1.27,2.0066,1.27);
    // Keep the raised contacts close to the staggered legs, coat, sleeves and head.
    for(const j of S){
      contact(j*.18,j*.08,.24,.3,3.22,0,2.0066);
      contact(j*.38,.09,.2,.31,3.91,0,3);
    }
    contact(0,0,.65,.46,4.09,0,2.68);
    contact(-.03,.03,.33,.34,4.54,0,4.08);
    const f=figure(2.0066,2.54);
    f.coat([[.265,.139,.072,0,-.043],[.477,.122,.09],[.586,.107,.079],[.769,.141,.089],[.823,.056,.051]]);
    f.head([-.013,.914,.011],.076,bronze);
    for(const j of S){
      f.leg([j*.063,.496,0],[j*.057,.25,.033],[j*.079,.034,j*.052],.061);
      f.L([[j*.085,.89,-.021],[j*.092,.773,.042],[j*.058,.558,.101]],[.013,.027,.016]);
      for(let k=0;k<3;k++)f.E([-.012+j*.064,.884+.016*k,-.018],.024,.017,.053);
    }
    for(let k=0;k<5;k++)f.E([0,.659+k*.029,.113],.06-.006*k,.021,.031,-.126+.052*k,0,patina);
    f.arm([-.116,.76,0],[-.17,.572,.003],[-.153,.428,.079],[-.139,.387,.102],.047);
    f.arm([.122,.76,0],[.179,.604,-.012],[.146,.439,.101],[.119,.4,.128],.048);
    f.L([[.118,.41,.132],[.128,.252,.142]],[.021,.021]);
    break;
  }
  default:return;
  }
  // Sections are [height, half width, half depth, offset east, offset forward].
  function body(rows,c,n=12){
    grid(n,rows.length-1,(u,v)=>{
      const [y,w,d,a=0,b=0]=rows[Math.round(v*(rows.length-1))];
      return [a+w*sin(tau*u),y,b+d*cos(tau*u)];
    },c);
  }
  function egg(a,y,b,w,h,d,c=bronze,t=0,p=0){oval(a,y,b,w,h,d,c,t,p,8)}
  function portrait(a,y,b,s,c=bronze,hair=dark,eyes=true,part=egg){
    const e=(x,h,z,w,l,d,m=c,t=0)=>part(a+x*s,y+h*s,b+z*s,w*s,l*s,d*s,m,t);
    e(0,0,0,.76,1,.79);
    e(0,-.42,.18,.59,.59,.61);
    e(0,.49,-.17,.81,.62,.75,hair);
    for(const j of S){
      e(.73*j,-.12,0,.113,.23,.16);
      e(.31*j,-.26,.61,.29,.21,.14);
      if(eyes){
        e(.29*j,.035,.728,.19,.045,.038,dark);
        e(.29*j,.14,.7,.25,.055,.09,c,.12*j);
      }
    }
    e(0,-.15,.79,.136,.283,.16);
    e(0,-.34,.87,.19,.106,.14);
    e(0,-.56,.76,.27,.08,.085);
    e(0,-.607,.82,.21,.018,.021,dark);
    e(0,-.7,.68,.25,.083,.13);
  }
  function hand(p,q,c,r){
    const [x,y,z]=q;
    beam(p,q,r*1.23,c,r,7);
    for(let i=-1;i<=2;i++){
      const f=(i-.5)*r*.44;
      beam([x+f,y,z],[x+f*.84+(x-p[0])*.76,y+(y-p[1])*.75,z+(z-p[2])*.67],r*.24,c,r*.17,5);
    }
    beam(p,[x-r*1.25,y,z+r*.38],r*.4,c,r*.28,5);
  }
  function catHead(a,y,b,r,c,turn=0,shape=egg){
    const cs=cos(turn),sn=sin(turn);
    function part(x,h,z,w,l,d,m=c,t=0){
      shape(a+r*(x*cs+z*sn),y+r*h,b+r*(z*cs-x*sn),r*w,r*l,r*d,m,t);
    }
    part(0,0,0,.88,.89,.8);
    part(0,-.49,.52,.58,.37,.47);
    for(const s of S){
      part(.62*s,.69,-.18,.267,.38,.16,c,-s*.32);
      part(.6*s,.714,-.056,.161,.223,.054,dark);
      part(.36*s,.092,.727,.164,.067,.055,dark,s*.22);
      part(.369*s,.221,.693,.32,.103,.102,c,s*.23);
      part(.277*s,-.328,.831,.317,.238,.209);
    }
    part(0,-.174,1.009,.198,.14,.109,dark);
  }
  function paw(p,q,t,r,c=bronze){
    line([p,q,t],[r,r*.64,r*.44],c,8);
    egg(t[0],t[1],t[2]+r*.23,r*.65,r*.42,r*.86,c);
    for(let j=-1;j<=1;j++)egg(t[0]+j*r*.36,t[1]-.08*r,t[2]+r*.83,r*.206,r*.278,r*.35,c);
  }
  function monument(w,h,d,c=stone){
    plinth(w,h*.1,d,c);
    plinth(w*.88,h*.084,d*.88,shadow,h*.1);
    plinth(w*.747,h*.708,d*.747,c,h*.184);
    plinth(w*.852,h*.046,d*.852,shadow,h*.892);
    plinth(w*.943,h*.062,d*.943,c,h*.938);
  }
  // Hand-set joints in horse-length units. Riders use the same local scale.
  // Withers, poll, bit, four knees/hocks, saddle and hands are set per cast.
  function mount(h,s,c,{breast,flank,neck,poll,nose,legs,tail,rider,arms,seat,rein}){
    const P=([x,y,z])=>[x*s,h+y*s,z*s];
    const ball=(p,w,l,d,m=c,t=0,r=0)=>detail(...P(p),w*s,l*s,d*s,m,t,r);
    const stroke=(ps,rs,m=c,n=6)=>ridge(ps.map(P),rs.map(r=>r*s),m,n);
    const panel=(pts,m=c)=>face(pts.map(P),m);
    const joan=id==='fairmount-joan',dallin=id==='fairmount-medicine-man';
    const edge=joan?0xf1cd72:0x758378,shade=joan?0xab7525:0x3a4743;
    const [ch,cz,cw]=breast,[fy,fz,fw]=flank;
    // Hindquarter, barrel, deep chest and brisket share one surface.
    const barrel=[[fz-.402,fy+.062,.035,.039],[fz-.344,fy+.039,fw*.62,.276],
      [fz-.185,fy+.028,fw*.921,.358],[fz,fy,fw,.391],[fz+.207,fy-.01,fw*.91,.334],
      [-.12,(fy+ch)*.5-.059,.343,.384],[.102,(fy+ch)*.5-.063,.377,.416],
      [cz-.226,ch-.063,cw*.98,.421],[cz,ch,cw,.431],
      [cz+.195,ch+.009,cw*.854,.368],[cz+.314,ch+.034,cw*.562,.223],[cz+.367,ch+.068,.016,.023]];
    grid(14,barrel.length-1,(u,v)=>{
      const [z,y,w,d]=barrel[Math.round(v*(barrel.length-1))];
      return P([w*cos(tau*u),y+d*sin(tau*u),z]);
    },c);
    const [px,py,pz]=poll,[nx,ny,nz]=nose,[sx,sy,sz]=rider;
    const nape=[[0,ch+.015,cz],[.03*px,ch+.212,cz+.016],...neck,poll];
    stroke(nape,[cw*.939,.311,.264,.214,.167,.119]);
    ball(poll,.145,.154,.162,c);
    const faceAt=(t,a=0,b=0,z=0)=>[px+t*(nx-px)+a,py+t*(ny-py)+b,pz+t*(nz-pz)+z];
    stroke([faceAt(0),faceAt(.24),faceAt(.49),faceAt(.79),nose],[.146,.177,.142,.106,.116]);
    ball(faceAt(.32,0,-.067,-.041),.142,.144,.178);
    ball(nose,.121,.091,.126);
    ball(faceAt(.93,0,-.081,-.04),.084,.051,.115,shade);
    ball(faceAt(.925,0,-.12,-.044),.093,.047,.111,c);
    for(const j of S){
      stroke([faceAt(.03,j*.088,.074),faceAt(0,j*.11,.167),faceAt(0,j*.132,.245,-.047)],
        [.048,.045,.006],c,5);
      ball(faceAt(.27,j*.143,.032,.064),.03,.026,.031,shade);
      ball(faceAt(.24,j*.137,.06,.059),.041,.019,.068,c,-j*.22);
      ball(faceAt(1,j*.083,.034,.071),.026,.033,.032,shade);
      if(!dallin){
        const bit=faceAt(.96,j*.113,-.023,.006);
        stroke([faceAt(.012,j*.127,.116),faceAt(.39,j*.162,-.021),bit],[.019,.015,.016],shade,4);
        stroke([bit,[j*.127,ny-.087,nz-.036],[j*.091,ny-.16,nz-.03],[0,ny-.169,nz-.017]],[.014,.011,.011,.01],edge,4);
        const hand=arms[rein][1];
        stroke([bit,[j*.189,ny-.117,nz-.061],[j*.278,ny-.178,nz-.321],
          [j*.283,hand[1]-.115,.593],hand],[.016,.012,.016,.015,.013],shade,4);
        stroke([[0,ch+.009,cz+.374],[.188*j,ch+.086,cz+.308],[cw*j,ch+.222,cz+.04],[cw*j,ch+.179,.23]],
          [.03,.025,.026,.021],edge,4);
      }
    }
    // Strands follow the nape and the particular tail sweep.
    for(let i=0;i<11;i++){
      const u=i/11,t=1+u*3.98,k=Math.floor(t);
      const p=nape[k].map((v,j)=>v+(nape[k+1][j]-v)*(t-k));
      const [x,y,z]=p,w=.29-.15*u,d=joan?.085:dallin?.11:.265;
      if(id==='fairmount-reynolds'){
        stroke([[x,y,z-w*.61],[x-.091,y+.03,z-w-.093],[x-.079,y-.058,z-w-.16],
          [x-.139,y-.071+.057*cos(i),z-w-.314]],[.088,.072,.047,.003],shade);
      }else stroke([[x,y,z-w*.66],[x+.091,y+.013,z-w],[x+w*.897,y-.038,z-w*.782],
        [x+w,y-d+.052*sin(4*i),z-w*.45]],[.054,.063,.042,.006],shade,4);
    }
    stroke(tail,[.097,.127,.105,.084,.014],shade);
    for(const j of S)stroke(tail.map(([x,y,z],i)=>[x+j*.067*sin(.21+i*.591),y+.052*cos(i+j),z-.046]),
      [.031,.048,.046,.026,.003],c,4);
    // Each leg stores knee or hock, fetlock, then planted or lifted hoof.
    legs.forEach(([ky,kz,ay,az,hy,hz,x],i)=>{
      const j=i%2?1:-1,fore=i<2,u=j*.191,a=x??j*.212;
      const stifle=fore?[u,ch-.19,cz-.043]:[u,fy-.263,fz+.171];
      const knee=[a,ky,kz],ankle=[a,ay,az];
      const shank=[a,ky*.379+ay*.621,kz*.379+az*.621];
      const foot=[a,hy+.063,hz];
      stroke([[u,fore?ch:fy,fore?cz:fz],stifle,[a,(stifle[1]+ky)*.5,(stifle[2]+kz)*.5],
        knee,shank,ankle,foot],[fore?.167:.183,fore?.139:.162,fore?.095:.106,.078,.049,.063,.052]);
      ball(stifle,fore?.129:.151,fore?.18:.22,fore?.142:.179,c,0,fore?.09:-.3);
      ball(knee,.076,.087,.083);
      ball(ankle,.055,.059,.065);
      stroke([[a,hy+.104,hz-.025],[a,hy+.04,hz+.014],[a,hy+.002,hz+.023]],
        [.061,.084,.09],shade);
      ball([a,hy+.033,hz+.039],.086,.035,.103,shade);
    });
    const [saddleY,kneeZ,bootZ,bootY]=seat;
    if(!dallin){
      ball([0,saddleY-.038,0],.386,.121,.454,shade);
      for(const j of S){
        const x=.37*j;
        panel([[x,saddleY,-.435],[x,saddleY,.282],[x*1.054,1.238,.271],[x*1.042,1.239,-.468]],shade);
        stroke([[x,1.36,-.451],[x*1.069,1.25,-.49],[x*1.087,1.221,.273]],[.021,.018,.015],edge,4);
      }
    }
    for(const j of S){
      const a=.395*j;
      const knee=[a,saddleY-.186,kneeZ],heel=[a*1.09,bootY,bootZ];
      stroke([[j*.129,saddleY+.046,.038],[j*.31,saddleY-.048,kneeZ*.601],knee,
        [a*1.081,saddleY-.361,.44*kneeZ+.56*bootZ],heel],[.131,.129,.094,.091,.059]);
      ball(knee,.093,.101,.102);
      ball([heel[0],bootY-.036,bootZ+.066],.074,.056,.151,c,0,.102);
      if(!dallin){
        stroke([[a*1.067,saddleY-.014,.034],[a*1.169,bootY+.086,bootZ+.076],
          [a*1.226,bootY-.081,bootZ+.088],[a*.909,bootY-.087,bootZ+.088],[a*.91,bootY+.038,bootZ+.088]],
          [.015,.014,.019,.019,.012],shade,4);
      }
    }
    const torso=[[saddleY-.067,.228,.222,0,-.03],[saddleY+.068,.249,.181,0,-.012],
      [sy-.637,.184,.136,sx*.38,sz*.52],[sy-.364,.246,.163,sx*.782,sz*.853],
      [sy-.264,.228,.121,sx,sz],[sy-.217,.094,.095,sx,sz],[sy-.118,.084,.083,sx,sz]];
    body(torso.map(([a,w,d,x,z])=>[h+s*a,w*s,d*s,x*s,z*s]),c,12);
    const turn=id==='fairmount-reynolds'?-.452:id==='fairmount-mcclellan'?.357:0;
    if(turn){
      const x=sx*s,z=sz*s,t=work.yaw;
      frame(x*cos(t)+z*sin(t),z*cos(t)-x*sin(t),t+turn);
      portrait(0,h+sy*s,0,.152*s,c,shade,true,detail);
      frame(0,0,t);
    }else portrait(...P(rider),.152*s,c,shade,true,detail);
    arms.forEach(([el,q],i)=>{
      const a=[sx+(i?1:-1)*.208,sy-.297,sz];
      stroke([a,el,q],[.096,.078,.052]);
      ball(a,.091,.103,.103);
      ball(el,.075,.071,.075);
      ball(q,.056,.064,.063);
    });
    return {P,ball,stroke,panel,faceAt,shade,edge};
  }
  // Landmark coordinates in fractions of figure height above base.
  function figure(y,s,a=0,b=0,c=bronze,shape=egg,stroke=line){
    const P=([u,h,v])=>[a+s*u,y+s*h,b+s*v];
    const E=(p,w,h,d,t=0,r=0,m=c)=>shape(...P(p),w*s,h*s,d*s,m,t,r);
    const L=(pts,r,m=c)=>stroke(pts.map(P),r.map(k=>k*s),m);
    const head=(p,r=.081,hair=dark)=>portrait(...P(p),s*r,c,hair,true,shape);
    function coat(rows,m=c){body(rows.map(([h,w,d,x=0,z=0])=>[y+s*h,s*w,s*d,a+s*x,b+s*z]),m)}
    function arm(p,e,w,q,r=.046){
      L([p,e,w],[r,r*.78,r*.51]);
      E(e,r*.8,r*.8,r*.8);
      hand(P(w),P(q),c,r*s*.49);
    }
    function leg(p,k,f,r=.064){
      L([p,k,f],[r,r*.73,r*.49]);
      E(f,r*.54,r*.48,r*.55);
      E([f[0],f[1]-.014,f[2]+.036],r*.63,.021,.074);
    }
    return {P,E,L,head,arm,leg,coat};
  }
  if(!parent||!g.indices.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.61,metalness:.21
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
