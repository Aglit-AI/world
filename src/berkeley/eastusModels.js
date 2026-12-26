import {ShapeUtils,Vector2} from 'three';
import {box as solid} from '../climb/solids.js';

// Local metres. Study geometry and internal proportions are estimates.
export function eastus({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const y=ground(x,z), tau=2*Math.PI, {cos,sin}=Math;
  const p=([a,b,c])=>[x+a,y+b,z+c];
  const block=(a,b,c,w,h,d,color,yaw=0)=>box(...p([a,b,c]),w,h,d,yaw,color);
  function stop(a,c,w,d,h,lo=-Infinity){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+c,w/2,d/2,0,offset.y+y+lo,offset.y+y+h,'wall'));
  }
  const face=(a,b,c,d,col)=>quad(p(a),p(b),p(c),p(d),col);
  function strip(a,b,col){
    a.forEach((v,i)=>{const j=(i+1)%a.length;face(v,a[j],b[j],b[i],col)});
  }
  function loop(n,fn){return Array.from({length:n},(_,i)=>fn(tau*i/n,i))}
  function plate(points,z0,z1,col,edge=col){
    const front=points.map(([u,v])=>[u,v,z1]),back=points.map(([u,v])=>[u,v,z0]);
    for(const [a,b,c] of ShapeUtils.triangulateShape(points.map(v=>new Vector2(...v)),[])){
      tri(p(front[a]),p(front[b]),p(front[c]),col);
      tri(p(back[c]),p(back[b]),p(back[a]),col);
    }
    strip(back,front,edge);
  }
  function rod(a,b,r,col,s=r,n=10,open=false){
    const [u,v,w]=b.map((q,i)=>q-a[i]),len=Math.hypot(u,v,w),l=Math.hypot(u,w);
    const m=l?w/l:1,k=l?-u/l:0;
    const rim=(o,R)=>loop(n,t=>[o[0]+R*(m*cos(t)+v*k/len*sin(t)),
      o[1]+R*l/len*sin(t),o[2]+R*(k*cos(t)-v*m/len*sin(t))]);
    const A=rim(a,r),B=rim(b,s);
    strip(A,B,col);
    if(open){
      const C=rim(a,r*.92),D=rim(b,s*.92);
      strip(C,A,col);strip(B,D,col);strip(D,C,'#671818');
    }else for(let i=0;i<n;i++){
      const j=(i+1)%n;
      tri(p(a),p(A[j]),p(A[i]),col);tri(p(b),p(B[i]),p(B[j]),col);
    }
  }
  function wire(path,r,col){path.slice(1).forEach((v,i)=>rod(path[i],v,r,col,r,6))}
  const silver='#bdcbd1', dark='#303339', gold='#e2ac42', red='#db3025';
  switch(id){
  case 'eastus-clothespin':{
    block(0,.21,0,4.5,.5,2.3,'#a89c91');stop(0,0,4.5,2.3,.46);
    for(const side of [-1,1]){
      const jaw=[[.02,13.72],[1.51,13.52],[1.45,8.5],[1.22,8.35],[1.45,8.1],[1.5,5.6],
        [2.03,.45],[.84,.45],[.06,5.68],[.43,6],[.55,6.45],[.34,6.92],[.03,7.14],
        [.03,9.6],[.34,9.92],[.39,10.38],[.02,10.88]].map(([a,b])=>[a*side,b]);
      plate(side<0?jaw:jaw.reverse(),-.75,.75,'#964c31','#613527');
      stop(side*1.37,0,1.36,1.5,5.6);
    }
    for(let i=-3;i<=3;i++)rod([0,6.42,i*.215-.09],[0,6.42,i*.215+.09],.63,silver,.63,18);
    wire([[-1.49,8.38,.79],[1.48,8.38,.79],[.32,6.95,.79]],.115,silver);
    wire([[-.45,6.8,-.79],[1.53,5.42,-.79],[1.53,5.42,.77],[.32,5.92,.81]],.11,silver);
    break;
  }
  case 'eastus-love':{
    const blue='#13668a',ink='#df292c';
    block(0,.075,0,2.44,.15,1.22,silver);
    for(const a of [-.72,.72])block(a,1.11,0,.17,1.98,.76,silver);
    block(0,2.05,0,2.44,.16,1.22,silver);stop(0,0,2.44,1.22,3.96);
    function letter(u,v,pts){plate(pts.map(([a,b])=>[u+a*.915,v+b*.915]),-.457,.457,ink,blue)}
    letter(-.915,3.045,[[0,0],[1,0],[1,.41],[.9,.41],[.78,.11],[.52,.11],[.52,.89],[.68,.89],[.68,1],[0,1],[0,.89],[.11,.89],[.11,.11],[0,.11]]);
    letter(-.915,2.13,[[0,1],[.61,1],[.61,.9],[.5,.9],[.72,.32],[.9,.9],[.78,.9],[.78,1],[1,1],[1,.9],[.68,0],[.45,0],[.09,.9],[0,.9]]);
    letter(0,2.13,[[0,0],[1,0],[1,.35],[.9,.35],[.8,.1],[.48,.1],[.48,.46],[.64,.46],[.7,.32],[.77,.32],[.77,.68],[.7,.68],[.64,.56],[.48,.56],[.48,.9],[.8,.9],[.9,.68],[1,.68],[1,1],[0,1],[0,.9],[.09,.9],[.09,.1],[0,.1]]);
    const oval=(r,h,z)=>loop(32,t=>[.458+r*cos(t)*.91-h*sin(t)*.415,3.502+r*cos(t)*.415+h*sin(t)*.91,z]);
    const outer=z=>oval(.455,.455,z),inner=z=>oval(.146,.385,z);
    strip(outer(-.457),outer(.457),blue);strip(inner(.457),inner(-.457),blue);
    strip(outer(.457),inner(.457),ink);strip(inner(-.457),outer(-.457),ink);
    break;
  }
  case 'eastus-split-button':{
    // Four perforated quadrants, with each half tilted about a different lip.
    for(const s of [-1,1]){
      const point=(u,v,h)=>[s*(u*.96+.04)+.15*v,.075+(2.44-u)*(s>0?.33:.25)+h,v-.15*s*u];
      for(const k of [-1,1]){
        const outer=[],hole=[];
        for(let i=0;i<32;i++){
          const a=tau*i/32,c=cos(a),b=sin(a),q=.58*(c+b);
          const d=Math.min(Math.sqrt(q*q+2.39**2-2*.58**2)-q,c<0?-.58/c:10,b<0?-.58/b:10);
          outer.push([.58+d*c,k*(.58+d*b)]);hole.push([.58+.265*c,k*(.58+.265*b)]);
        }
        if(k*s>0){outer.reverse();hole.reverse()}
        const layer=(list,h)=>list.map(([u,v])=>point(u,v,h));
        strip(layer(outer,.29),layer(hole,.29),'#fffef4');
        strip(layer(hole,0),layer(outer,0),'#cacac2');
        strip(layer(hole,.29),layer(hole,0),'#a9afad');
        outer.forEach(([u,v],i)=>{
          const [a,b]=outer[(i+1)%32];
          if(Math.abs(v)+Math.abs(b)<.001)return;
          face(point(u,v,0),point(a,b,0),point(a,b,.29),point(u,v,.29),'#e1e1d9');
          rod(point(u,v,.29),point(a,b,.29),.045,'#fffdf3',.045,6);
        });
      }
      for(let i=0;i<4;i++)stop(s*(i+.5)*.59,0,.59,2*Math.sqrt(2.4**2-(i*.59)**2),1.2-i*.2);
    }
    break;
  }
  case 'eastus-covenant':{
    // Leave the path underneath the open spans clear.
    for(const [a,b,r] of [
      [[-8.9,.48,-2],[-2.2,11,-1],1.08],[[-3.8,12.4,-1],[8.9,1,3.1],1.16],
      [[-9,5.6,-2.6],[5.7,11.4,1.75],.96],[[5,.24,-4],[4,10.9,2],1.03],
      [[-3.6,.5,3.6],[-.8,11,-2],1.15],[[-7.7,9.4,2.7],[7.8,6,-2],.86],
      [[-2,12.7,-3.7],[-1.3,10.4,3.5],.94]
    ]){
      rod(a,b,r,'#dc321e',r,18,true);
      const steps=Math.ceil(Math.hypot(...b.map((v,i)=>v-a[i]))/1.3);
      for(let i=0;i<=steps;i++){
        const [u,h,v]=a.map((q,j)=>q+(b[j]-q)*i/steps);
        stop(u,v,2*r,2*r,h+r,h-r);
      }
    }
    break;
  }
  case 'eastus-the-china-gate':{
    const jade='#248077',blue='#164673',tile='#c68622';
    for(const s of [-1,1]){
      const a=s*4.38;
      block(a,1,0,.92,2.15,.92,'#b8b5aa');
      for(const h of [.15,.39,1.86,2.08])block(a,h,0,1.08,.13,1.08,'#d9d6cb');
      rod([a,2,0],[a,10.6,0],.34,red,.32,16);
      for(const h of [2.25,7.18,8.64,9.8])rod([a,h,0],[a,h+.16,0],.38,gold);
      stop(a,0,1.08,1.08,10.6);
    }
    stop(0,0,10.36,3,12.7,7);
    for(const h of [7.25,8.55,9.94]){
      block(0,h,0,9.9,.45,1.12,blue);
      for(const k of [-1,1])block(0,h+k*.235,0,10,.065,1.22,gold);
      for(let i=-9;i<=9;i++)block(i*.5,h,0,.27,.28,1.18,jade);
    }
    block(0,9.2,0,8.8,1,1,red);block(0,9.2,0,3.75,1.25,1.23,gold);
    block(0,9.2,0,3.61,1.12,1.26,blue);
    for(const s of [-1,1]){
      for(let i=-4;i<=4;i++){
        block(i,10.5,0,.28,.83,1.4,red);block(i,10.68,0,.77,.2,1.85,jade);
        block(i,10.89,0,.95,.14,2.15,blue);
      }
      for(let i=0;i<4;i++){
        const a=(i-1.5)*.8;
        for(const k of [-1,1])block(a+k*.17,9.2,.65*s,.052,.62,.05,gold);
        for(const h of [9,9.23,9.46])block(a,h,.65*s,.51,.05,.05,gold);
      }
      for(const k of [-1,1]){
        const path=loop(15,(t,i)=>[k*(2+i*.147),9.21+.24*sin(t*2),s*.56]);
        wire(path,.083,gold);
        rod(path[0],[k*1.95,9.4,s*.63],.14,gold,.075);
      }
      const roof=(u,t)=>[u,12.31-1.99*t+1.02*t*t+.78*t*(u/5.18)**6,s*t*1.52];
      for(let i=-24;i<24;i++){
        const u=5.18*i/24,v=5.18*(i+1)/24;
        for(let j=0;j<3;j++){
          const a=j/3,b=(j+1)/3;
          face(roof(u,a),roof(v,a),roof(v,b),roof(u,b),tile);
          rod(roof(u,a),roof(u,b),.036,gold,.036,5);
        }
      }
      rod([s*4.35,12.3,0],[s*4.93,12.62,0],.2,gold,.08);
    }
    block(0,12.39,0,8.8,.23,.28,gold);
    break;
  }
  case 'eastus-whispering-bells-a-tribute-to-crispus-attucks':{
    block(0,.12,0,2.29,.27,2.29,'#969182');stop(0,0,2.29,2.29,6.1);
    for(const a of [-1,1])for(const b of [-1,1])block(a,3.1,b,.105,6,.105,dark);
    for(let i=0;i<5;i++){
      const h=6-i*1.11;
      for(const s of [-1,1]){
        block(0,h,s,2.19,.11,.09,dark);block(s,h,0,.09,.11,2,dark);
      }
      const n=i===0?1:3;
      for(let j=0;j<n;j++){
        const t=j*tau/3+i,a=n===1?0:.61*cos(t),b=n===1?0:.61*sin(t),r=.28+.025*i;
        block(a,h,b,.076,.087,2,dark);
        rod([a,h,b],[a,h-.28,b],.043,dark);
        const rim=(f,v)=>loop(14,q=>[a+r*f*cos(q),h-.24-v*r,b+r*f*sin(q)]);
        const profile=[[0,.06],[.47,.13],[.62,.33],[.75,1.11],[1,1.42],[1.03,1.55],[.91,1.56],[.65,1.1],[.45,.43],[0,.38]];
        for(let l=1;l<profile.length;l++)strip(rim(...profile[l-1]),rim(...profile[l]),l>6?'#70512c':l===5?gold:'#b38948');
      }
    }
    break;
  }
  case 'eastus-three-way-piece-number-1-points':{
    block(0,.04,0,2.13,.13,2.13,'#212526');stop(0,0,2.13,2.13,1.48);
    // Continuous bronze skin with three feet drawn out from the underside.
    let prev;
    for(const [h,r,drop,dx,dz,phase] of [
      [.84,.01,0,0,0,0],[.74,.48,.31,0,0,0],[.69,.81,.58,0,0,0],
      [.93,.97,.67,0,0,.02],[1.21,.95,.38,0,0,.09],[1.5,.86,.19,.05,-.04,.22],
      [1.83,.65,.12,.14,-.05,.36],[2.12,.42,.08,.19,.04,.55],[2.29,.23,.04,.28,.13,.65],[2.31,0,0,.29,.17,0]
    ]){
      const ring=loop(36,t=>{
        const lobe=((1+cos(3*t))/2)**2,R=r*(.81+.34*lobe);
        return [dx+R*cos(t+phase),h-drop*lobe,dz+R*sin(t+phase)];
      });
      if(prev)strip(ring,prev,h<1?'#423831':h<2?'#70553a':'#90714c');
      prev=ring;
    }
    break;
  }
  case 'eastus-bolt-of-lightning-a-memorial-to-benjamin-franklin':{
    block(0,.36,0,9.75,.8,9.75,'#827970');stop(0,0,9.75,9.75,.76);
    block(0,4.04,0,1.35,7.3,1.35,dark);stop(0,0,1.35,1.35,7.7);
    for(const h of [1.7,3.54])block(1.42,h,0,1.8,1.02,1.34,dark);
    const ring=loop(24,t=>[2.18*cos(t),8.86+2.18*sin(t),0]);
    wire([...ring,ring[0]],.44,dark);
    plate([[0,10.9],[.49,17.89],[-2.28,16.3],[.47,25.18],[2.56,25.87],[-.9,18.42],[1.88,19.97]],-.38,.38,silver,'#747f88');
    const kite=[[1,23.84],[-2.47,28.2],[1.9,30.91],[5.1,27.74]];
    plate(kite,-.14,.14,'#e3e8e7',silver);
    for(const z of [-.18,.18])for(const i of [0,1])rod([...kite[i],z],[...kite[i+2],z],.096,dark);
    for(const a of [-1,1])for(const b of [-1,1])rod([4.3*a,.75,4.3*b],[1,24,0],.024,silver,.024,5);
    break;
  }
  case 'eastus-alamo':{
    // Body diagonal vertical. Turn each panel into the same local face frame.
    rod([0,-.12,0],[0,.67,0],.28,'#17191a',.16,16);
    stop(0,0,.56,.56,.55);
    stop(0,0,2.14,2.14,1.5,.62);
    stop(0,0,3.35,3.35,3.5,1.5);
    const r=1.2192;
    for(let axis=0;axis<3;axis++)for(const s of [-1,1]){
      function panel(u,v,d=0){
        const a=[s*(r+d),s*u,v];
        const i=a[axis],j=a[(axis+1)%3],k=a[(axis+2)%3];
        return [(i-j)/Math.sqrt(2),2.42+(i+j+k)/Math.sqrt(3),(-i-j+2*k)/Math.sqrt(6)];
      }
      function skin(l,b,w,h,d,col){
        const outline=z=>[[l,b],[l+w,b],[l+w,b+h],[l,b+h]].map(([u,v])=>panel(u,v,z));
        face(...outline(d),col);
        if(d)strip(outline(0),outline(d), '#121519');
      }
      skin(-r,-r,2*r,2*r,0,'#141617');
      const tone=['#303335','#26292b','#202325'][axis];
      for(const v of [-r,r-.09]){
        skin(-r,v,2*r,.09,.045,tone);skin(v,-r,.09,2*r,.045,tone);
      }
      const seam=.32*s;
      skin(-1.09,-1.09,.77,1.06+seam,.035,tone);
      skin(-1.09,seam,1.27,1.08-seam,.057,tone);
      skin(-.29,-1.09,.48,1.04+seam,.078,tone);
      skin(.23,-1.09,.86,1.17,.042,tone);
      skin(.23,.12,.49,.97,.042,tone);
      skin(.76,.12,.33,.97,.08,tone);
      skin(-.77,.49,.48,.11,.105,'#343638');
      skin(.54,-.9,.09,.63,.108,'#363739');
    }
    break;
  }
  case 'eastus-sutton-armillary':{
    const brass='#7b744b',oxide='#40675c';
    const post=(a,b,r,s,col)=>rod([0,a,0],[0,b,0],r,col,s,24);
    post(-.06,.1,.25,.25,'#aaa18a');post(.1,.19,.22,.155,'#d4c9ad');
    post(.19,.88,.152,.145,'#b9af96');post(.88,.98,.15,.21,'#d5cbb3');
    post(.98,1.04,.215,.215,oxide);post(1.04,1.13,.09,.055,brass);
    const at=(u,v,w)=>[u,1.43+.653*v-.757*w,.757*v+.653*w];
    for(const angle of [0,Math.PI/2,Math.PI/4]){
      const edge=r=>loop(40,t=>at(r*cos(t)*cos(angle),r*sin(t),r*cos(t)*sin(angle)));
      strip(edge(.38),edge(.354),oxide);strip(edge(.354),edge(.38),oxide);
    }
    const belt=h=>loop(48,t=>at(.369*cos(t),h,.369*sin(t)));
    strip(belt(.036),belt(-.036),brass);strip(belt(-.036),belt(.036),brass);
    for(let i=0;i<24;i++){
      const t=tau*i/24;
      rod(at(.371*cos(t),-.03,.371*sin(t)),at(.371*cos(t),i%3?.004:.03,.371*sin(t)),.004,'#d8bd73',.004,4);
    }
    rod(at(0,-.49,0),at(0,.46,0),.014,brass);
    rod(at(0,.44,0),at(0,.55,0),.04,brass,.001);
    stop(0,0,.66,.66,1.81);
    break;
  }
  case 'eastus-athens-doric':{
    const granite='#c9c4bb',light='#e1ddd3';
    const curve=(a,r)=>[r*sin(a),5.9-r*cos(a)];
    for(const t of [-.42,0,.42]){
      const [a,b]=curve(t,5.9);
      block(a,.17,b,1.23,.4,1.23,granite,-t);
      const course=(h,r)=>loop(60,(q,i)=>{
        const d=r*(i%3?.962:1);
        return [a+d*cos(q),h,b+d*sin(q)];
      });
      for(let j=0;j<8;j++){
        const r=.517-.014*j,h=.37+j*.815;
        strip(course(h+.806,r-.014),course(h,r),granite);
        rod([a,h+.795,b],[a,h+.819,b],r-.035,'#a7a095',r-.035,20);
      }
      rod([a,6.88,b],[a,7.19,b],.401,light,.577,24);
      block(a,7.28,b,1.15,.19,1.15,light,-t);
      stop(a,b,1.27,1.27,7.4);
    }
    for(let i=-8;i<=8;i++){
      const t=i*.054,[a,b]=curve(t,5.9);
      for(const [h,w,d,col] of [[7.56,.38,1.02,granite],[7.8,.11,1.12,light],[8.1,.51,1,granite],[8.46,.29,1.26,light]]){
        block(a,h,b,.36,w,d,col,-t);
      }
      if(i%2===0)for(const q of [-.07,0,.07]){
        const [u,v]=curve(t+q/6,6.42);
        block(u,8.1,v,.044,.45,.065,'#938e84',-t);
      }
    }
    stop(0,.34,6.1,1.8,8.61,7.3);
    break;
  }
  case 'eastus-unisphere':{
    // Secondary dimensions, tilt and fountain arrangement per
    // https://en.wikipedia.org/wiki/Unisphere . Static, jets off.
    const R=18.29,H=24.38,deg=Math.PI/180;
    const basin=(r,h)=>loop(96,t=>[r*cos(t),h,r*sin(t)]);
    rod([0,-.3,0],[0,.15,0],47.24,'#70979f',47.24,96);
    strip(basin(47.5,.47),basin(47.5,-.44),'#999995');
    strip(basin(47,.47),basin(47.5,.47),'#c7c5bd');
    strip(basin(47,.14),basin(47,.47),'#888983');
    for(let i=0;i<48;i++){
      const t=tau*i/48;
      for(const q of [-.009,.009]){
        const a=cos(t+q),b=sin(t+q);
        rod([44*a,.13,44*b],[43.87*a,.49,43.87*b],.12,dark,.072,6);
      }
    }
    for(let i=-15;i<=15;i++){
      const d=Math.sqrt(47.5**2-(i*3)**2);
      stop(0,i*3,d*2,3.02,.47);
    }
    stop(0,0,16,95,.47);
    for(let i=0;i<3;i++){
      const a=cos(tau*i/3),b=sin(tau*i/3);
      rod([8*a,.15,8*b],[1.8*a,6.57,1.8*b],1.26,silver,.86,4);
      rod([8*a,.15,8*b],[4.7*a,6.9,4.7*b],.49,'#89989e',.26,4);
      stop(5*a,5*b,6,6,6.3);
    }
    const sphere=(lon,lat,r=R)=>{
      const v=lat*deg,t=(lon+5)*deg,tilt=23.5*deg;
      const u=r*cos(v)*sin(t),h=r*sin(v);
      return [u*cos(tilt)-h*sin(tilt),H+h*cos(tilt)+u*sin(tilt),r*cos(v)*cos(t)];
    };
    for(let i=0;i<24;i++){
      const edge=d=>Array.from({length:25},(_,j)=>sphere(i*15+d,-90+j*7.5));
      const l=edge(-.32),r=edge(.32);
      for(let j=0;j<24;j++){
        face(l[j],r[j],r[j+1],l[j+1],silver);
        face(l[j+1],r[j+1],r[j],l[j],'#85959b');
      }
    }
    for(let i=-5;i<=5;i++){
      const edge=d=>loop(48,t=>sphere(t/deg,i*15+d));
      strip(edge(-.33),edge(.33),silver);strip(edge(.33),edge(-.33),'#869498');
    }
    // Subdivide the hand-drawn coastlines in angular space before projection.
    function patch(a,b,c){
      const edges=[[a,b,c],[b,c,a],[c,a,b]];
      const length=([u,v])=>Math.hypot(u[0]-v[0],u[1]-v[1]);
      for(const [u,v,w] of edges.sort((a,b)=>length(b)-length(a))){
        if(Math.hypot(u[0]-v[0],u[1]-v[1])<=16)continue;
        const mid=[(u[0]+v[0])/2,(u[1]+v[1])/2];
        patch(u,mid,w);patch(mid,v,w);return;
      }
      const point=v=>p(sphere(...v,18.58+.16*sin(v[0]*.2)*cos(v[1]*.25)));
      tri(point(a),point(b),point(c),'#d4dadd');
      tri(point(c),point(b),point(a),'#87979d');
    }
    for(const land of [
      [[-168,66],[-154,71],[-96,74],[-81,69],[-96,58],[-79,52],[-67,62],[-54,48],[-71,42],[-81,32],[-81,25],[-85,30],[-97,26],[-92,18],[-83,20],[-78,8],[-87,11],[-106,22],[-123,39],[-124,51],[-143,60],[-164,55]],
      [[-73,77],[-30,83],[-17,73],[-45,59],[-54,68]],
      [[-80,9],[-68,12],[-50,2],[-35,-6],[-42,-23],[-55,-35],[-67,-55],[-74,-51],[-71,-19],[-81,-5]],
      [[-17,15],[-9,32],[10,37],[32,31],[43,12],[51,11],[41,-2],[39,-17],[31,-34],[18,-35],[9,-12],[9,4],[-6,5]],
      [[-10,36],[-7,44],[7,54],[5,59],[24,71],[39,67],[31,58],[66,69],[103,77],[130,71],[175,66],[161,58],[157,50],[144,59],[134,45],[126,38],[119,24],[106,20],[104,3],[96,18],[88,22],[78,7],[68,24],[57,27],[51,17],[44,12],[35,32],[24,40],[15,46],[16,38],[6,44],[1,37]],
      [[113,-22],[130,-12],[138,-17],[143,-11],[154,-28],[149,-38],[133,-32],[115,-35]],
      [[-6,50],[-5,59],[1,52]],[[130,31],[144,45],[142,35]],[[95,5],[106,-6],[115,-9],[101,-6]],[[109,4],[118,7],[119,-4],[111,-4]],[[47,-13],[50,-15],[45,-26],[43,-22]]
    ]){
      for(const ids of ShapeUtils.triangulateShape(land.map(v=>new Vector2(...v)),[]))patch(...ids.map(i=>land[i]));
    }
    for(const [tilt,yaw,r] of [[.3,.5,20.1],[.83,2,21.3],[1.33,-.5,22.5]]){
      const orbit=loop(72,t=>{
        const a=r*cos(t),b=r*sin(t)*cos(tilt);
        return [a*cos(yaw)-b*sin(yaw),H+r*sin(t)*sin(tilt),a*sin(yaw)+b*cos(yaw)];
      });
      wire([...orbit,orbit[0]],.085,silver);
    }
    break;
  }
  }
}
