import {box as solid} from '../../../mechanics/climb/solids.js';

// Original, static low-poly interpretations. Local metres east, up, south.
// Contours and internal spacing are estimates within the catalog envelopes.
export function westus({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const base=ground(x,z),tau=2*Math.PI,{sin,cos}=Math;
  const p=(u,y,v)=>[x+u,base+y,z+v];
  const block=(u,y,v,w,h,d,c)=>box(...p(u,y,v),w,h,d,0,c);
  function hit(u,v,w,d,h,low=-Infinity){
    if(store)store.add(solid(offset.x+x+u,offset.z+z+v,w/2,d/2,0,
      offset.y+base+low,offset.y+base+h,'wall'));
  }
  // Walk a closed contour through successive stations. Caps share a pole.
  function skin(n,m,point,color){
    const row=j=>Array.from({length:n},(_,i)=>point(tau*i/n,j,i));
    let a=row(0);
    for(let j=0;j<m;j++){
      const b=row(j+1);
      for(let i=0;i<n;i++){
        const k=(i+1)%n,c=typeof color==='function'?color(j,i):color;
        if(a[i]===a[k])tri(a[i],b[k],b[i],c);
        else if(b[i]===b[k])tri(a[i],a[k],b[i],c);
        else quad(a[i],a[k],b[k],b[i],c);
      }
      a=b;
    }
  }
  function turn(u,v,profile,color,n=16){
    const poles=profile.map(([y,r])=>r===0?p(u,y,v):null);
    skin(n,profile.length-1,(a,j)=>{
      const [y,r]=profile[j];
      return poles[j]||p(u+r*cos(a),y,v-r*sin(a));
    },color);
  }
  const steel='#b8cbd1',bright='#e7f5f4',dark='#465960';
  const post=(u,v,y,h,r,c=steel,n=10)=>turn(u,v,[[y,0],[y,r],[h,r],[h,0]],c,n);
  const key=id.slice(7);
  if(key==='plaza-seat-cubes'){
    // One discovery for the photographed stair, keyway and sloping cut.
    // Positive local z faces Virginia. Sample each bearing independently.
    const yaw=.84,C=cos(yaw),S=sin(yaw),g=.6096,r=g/2;
    const shades=['#c4b8a5','#bab09f','#c2b5a4'];
    function seat(i,j,h,k){
      const X=x+g*(i*C+j*S),Z=z+g*(j*C-i*S),Y=ground(X,Z);
      const at=(u,y,v)=>[X+C*u+S*v,Y+y,Z+C*v-S*u];
      // Vertical extrusion. Outline runs clockwise in plan (+z down).
      function cast(lo,hi,path){
        const below=path.map(([u,v])=>at(u,lo,v)),above=path.map(([u,v])=>at(u,hi,v));
        for(let b=0;b<path.length;b++){
          const a=(b+1)%path.length;
          quad(below[b],above[b],above[a],below[a],shades[k]);
        }
        for(let a=2;a<path.length;a++)tri(above[0],above[a],above[a-1],'#d2c7b5');
      }
      function slab(lo,hi,l,t,b,d){
        cast(lo,hi,[[l,t],[b,t],[b,d],[l,d]]);
      }
      slab(-.095,.018,-.286,-.286,.286,.286);
      if(k===0){
        // Four progressively wider chamfers expose three narrow treads.
        const levels=[.018,h-.24,h-.16,h-.08,h];
        for(let a=0;a<4;a++){
          const cut=[.015,.092,.168,.245][a];
          cast(levels[a],levels[a+1],[[-r,-r],[r,-r],[r,r],[cut-r,r],[-r,r-cut]]);
        }
      }else if(k===1){
        slab(.018,h,-r,-r,r,r-.076);
        slab(.018,h,-r,r-.076,-.098,r);
        slab(.018,h,.091,r-.076,r,r);
      }else{
        const side=u=>[[u,.018,-r],[u,h,-r],[u,h,.10],[u,.17,r],[u,.018,r]].map(q=>at(...q));
        const l=side(-r),b=side(r);
        for(let a=0;a<5;a++){
          const n=(a+1)%5;
          quad(l[a],l[n],b[n],b[a],a===1?'#d2c7b5':shades[k]);
        }
        for(let a=2;a<5;a++){
          tri(l[0],l[a],l[a-1],shades[k]);tri(b[0],b[a-1],b[a],shades[k]);
        }
      }
      // Sparse exposed aggregate, vertex colour only. Stay inside the cuts.
      let seed=349+k*17;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let n=0;n<85;n++){
        const u=.56*(rand()-.5),v=-.28+rand()*(k===2?.36:.49),s=.002+.006*rand();
        const tone=n%3?'#b6aa97':'#e4dbca';
        if(k||v-u<.34)tri(at(u,h+.001,v),at(u+s,h+.001,v+s),at(u+s,h+.001,v-s),tone);
        const y=.04+rand()*(h-.06),w=k===0?-.28+rand()*.29:v;
        tri(at(-r-.001,y,w),at(-r-.001,y+s,w+s),at(-r-.001,y+s,w-s),tone);
      }
      if(store){
        const support=(from,to,tilt=0)=>{
          const v=(from+to)/2;
          store.add(solid(offset.x+X+v*S,offset.z+Z+v*C,r,(to-from)/2,yaw,
            offset.y+Y-.095,offset.y+Y+h,'thing',{fixed:true,tilt,thick:h+.095}));
        };
        if(k===2){support(-r,.10);support(.10,r,.17-h)}
        else support(-r,r);
      }
    }
    seat(2,1,.48,0);seat(0,0,.56,1);seat(-2,-1,.432,2);
    return;
  }
  // Local x along each work, +z toward the chosen public side.
  if(key==='tonbi'||key==='petros'||key==='elephant-car-wash'){
    const yaw=key==='tonbi'?-1.437:key==='petros'?.708:-.835;
    const C=cos(yaw),S=sin(yaw);
    let lift=0;
    const P=(u,y,v)=>p(u*C+v*S,y+lift,v*C-u*S);
    const slab=(u,y,v,w,h,d,color)=>box(...P(u,y,v),w,h,d,yaw,color);
    function contact(u,v,w,d,top,lo=-Infinity){
      if(!store)return;
      const [a,,b]=P(u,0,v);
      store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,offset.y+base+lift+lo,offset.y+base+lift+top,'thing',{fixed:true}));
    }
    if(key==='tonbi'){
      // Angular bronze wings cut across one another above the runnel.
      // This is an ornamental basin. Never register it as lake terrain.
      // Keep the pool level above the uphill paving and its footing embedded.
      for(const u of [-4.1,4.1])for(const v of [-3.6,3.6]){
        const [a,,b]=P(u,0,v);
        lift=Math.max(lift,ground(a,b)-base-.16);
      }
      slab(0,-.12-lift/2,0,8.2,.58+lift,7.2,'#5e5851');
      slab(0,.166,0,7.96,.026,6.96,'#526965');
      for(const j of [-1,1]){
        slab(j*4.04,.18,0,.12,.087,7.2,'#9f9284');
        slab(0,.18,j*3.54,7.96,.087,.12,'#91877a');
      }
      contact(0,0,8.2,7.2,.19);
      function folded(stations,ink){
        let prev;
        for(const [h,l,r,d] of stations){
          const q=[P(l,h,d+.105),P(r,h,d+.105),P(r,h,d-.105),P(l,h,d-.105)];
          if(prev)for(let k=0;k<4;k++){
            const n=(k+1)%4;
            quad(prev[k],prev[n],q[n],q[k],ink[k]);
          }else quad(q[3],q[2],q[1],q[0],ink[1]);
          prev=q;
        }
        quad(...prev,ink[1]);
      }
      folded([[.16,.56,.82,.41],[.45,.48,.87,.32],[.78,.61,.72,.23],[1.1,.34,.61,.14],
        [1.52,.46,.53,.07],[1.74,.19,.71,.03],[2.06,.26,.63,-.03],[2.35,-.05,.88,-.08],
        [2.73,.04,.82,-.13],[3.01,-.33,1.14,-.18],[3.38,-.22,1.06,-.22],
        [3.51,-.54,1.32,-.24],[3.91,-.46,.53,-.31],[4.37,-.98,-.37,-.4],[4.95,-1.16,-1.05,-.52]],
        ['#937e70','#c2b3a0','#52483f','#312925']);
      folded([[.16,-1.19,-.14,.28],[.47,-.84,.26,.2],[.82,-.86,.34,.16],
        [1.1,-.42,.47,.12],[1.47,-.46,.49,.08],[1.79,.09,.55,.03],[2.22,-.32,.18,-.16],
        [2.65,-.43,.06,-.43],[3.17,-.69,-.41,-.67],[3.66,-.75,-.69,-.88]],
        ['#564537','#95745c','#372d2a','#80664f']);
      for(let i=-5;i<=5;i++)slab(.27+.031*i,.51-.012*i,.15,.021,.68-.024*i,.023,i%2?'#95aaa4':'#d7e3d7');
      for(let j=1;j<=5;j++)for(let i=0;i<32;i++){
        const q=(n,r)=>P(.24+cos(tau*n/32)*r,.182+.0006*j,.17+sin(tau*n/32)*r);
        const r=.23+j*j*.093;
        if((i+2*j)%7)quad(q(i,r),q(i+1,r),q(i+1,r+.024),q(i,r+.024),j<3?'#c6d5ca':'#768783');
      }
      contact(0,0,1.87,.83,2.5);
      contact(.02,-.35,2.36,.89,4.86,2.5);
    }
    if(key==='petros'){
      // Hand-shaped facet stations, asymmetrical chamfers on the large
      // upright and the low companion. Leave the path to the southeast clear.
      const facet=(u,v,rows,colors)=>{
        const sections=rows.map(([h,l,r,back,front,bevel,tilt])=>
          [[l,front-bevel],[l+bevel,front],[r-bevel,front],[r,front-bevel],
           [r,back+bevel],[r-bevel,back],[l+bevel,back],[l,back+bevel]]
          .map(([a,b])=>P(u+a,h+tilt*(a-l),v+b)));
        for(let j=1;j<sections.length;j++){
          const a=sections[j-1],b=sections[j];
          for(let i=0;i<8;i++){
            const k=(i+1)%8;
            quad(a[i],a[k],b[k],b[i],colors[j-1][i%4]);
          }
        }
        const top=sections.at(-1);
        for(let i=1;i<7;i++)tri(top[0],top[i],top[i+1],'#dbe3e7');
      };
      facet(0,-.39,[
        [-.07,-1.26,1.26,-.5,.49,.22,0],[.66,-1.26,1.19,-.5,.55,.21,-.061],
        [1.47,-1.22,.77,-.39,.44,.26,-.1],[1.98,-.89,.01,-.22,.18,.14,-.19]],
        [['#717477','#858488','#acabaf','#636b70'],['#a7a7ad','#bab9bb','#e1eaef','#858b92'],
        ['#bdc3c7','#bbbdc0','#f1f6f7','#8b9298']]);
      facet(-.43,.59,[
        [-.055,-.45,.51,-.36,.35,.13,0],[.39,-.71,.68,-.44,.47,.16,.079],
        [.73,-.53,.49,-.33,.29,.14,.049]],
        [['#737c82','#555960','#9fa9ae','#74777d'],['#b9b9b6','#e2e2e5','#c4c9cf','#90969e']]);
      contact(0,-.39,2.5,1,1.38);if(store){
        const [a,,b]=P(-.45,0,-.39),cx=offset.x+a,cz=offset.z+b,y0=offset.y+base;
        store.add(solid(cx,cz,.54,.33,yaw,y0+1.38,y0+1.98,'thing',{fixed:true,
          sampleTop:(x,z)=>y0+1.98-.19*Math.max(0,Math.min(.9,.44+(x-cx)*C-(z-cz)*S))}));
      }
      contact(-.43,.59,1.29,.83,.75);
    }
    if(key==='elephant-car-wash'){
      // Single-sided neon cabinet. The pink return and the upright are
      // physical geometry. Colored tube strokes share ordinary art lighting.
      const rose='#ed669a',basecoat='#ac4164',white='#f5f2e9';
      slab(0,1.28,0,.302,2.76,.285,white);
      slab(-.09,2.49,0,2.13,.22,.26,white);
      slab(-.085,2.695,0,2.48,.106,.31,'#d7d8d4');
      contact(0,0,.31,.3,2.74);
      function stroke(points,w,ink,d=.172,thick=.014){
        for(let i=1;i<points.length;i++){
          const [a,b]=points[i-1],[c,e]=points[i],k=w*.5/Math.hypot(c-a,e-b);
          const U=(e-b)*k,V=(a-c)*k;
          const corners=[[a+U,b+V],[c+U,e+V],[c-U,e-V],[a-U,b-V]];
          const f=corners.map(([u,y])=>P(u,y,d));
          quad(...f,ink);
          if(thick>.02){
            const back=corners.map(([u,y])=>P(u,y,d-thick));
            quad(...back.reverse(),ink);back.reverse();
            for(let j=0;j<4;j++)quad(f[j],f[(j+1)%4],back[(j+1)%4],back[j],ink);
          }
        }
      }
      const brace=[[0,.55],[1.02,2.07],[1.03,2.27],[.93,2.45],[.75,2.49]];
      stroke(brace,.2,white,.12,.24);
      // Follow the diagonal with short head-height checks so the high end stays open.
      if(store){
        const [run,end]=brace[1],start=brace[0][1],slope=(end-start)/run;
        const half=.1*Math.hypot(1,slope),step=run/12;
        for(let i=0;i<12;i++){
          const u=(i+.5)*step,[a,,b]=P(u,0,0),y=offset.y+base+start+u*slope;
          store.add(solid(offset.x+a,offset.z+b,step/2,.12,yaw,y-half,y+half,'thing',{fixed:true,crossbar:true}));
        }
      }
      for(let i=1;i<5;i++)slab(i*.129,1.49+i*.095,0,.025,1.86-i*.194,.042,'#b9bab5');
      function cabinet(rows){
        for(let i=1;i<rows.length;i++){
          const [a,l,r]=rows[i-1],[b,u,v]=rows[i];
          const sheet=d=>[P(l,a,d),P(r,a,d),P(v,b,d),P(u,b,d)];
          const f=sheet(.152),g=sheet(-.152);
          quad(...f,rose);quad(...g,basecoat);
          for(const j of [1,3])quad(f[j],f[(j+1)%4],g[(j+1)%4],g[j],basecoat);
          if(i===1)quad(f[0],g[0],g[1],f[1],basecoat);
          if(i===rows.length-1)quad(f[3],f[2],g[2],g[3],rose);
        }
      }
      const outline=[[3.02,-1.03,.86],[3.54,-1.37,1.15],[4.03,-1.55,1.25],[4.54,-1.48,1.38],
        [4.92,-1.3,1.29],[5.11,-1.01,.91],[5.22,-.61,.03]];
      cabinet(outline);
      cabinet([[2.75,-.98,-.42],[3.02,-1.03,-.48]]);
      cabinet([[2.75,.47,.83],[3.02,.52,.86]]);
      cabinet([[4.22,1.13,1.51],[4.53,.65,1.55],[4.97,.45,1.45],[5.37,.68,1.26],[5.54,.9,1.1]]);
      const trunk=[[.9,4.92],[.65,4.87],[.42,5.05],[.15,5.52],[-.04,5.63],[-.18,5.58],[-.27,5.4]];
      stroke(trunk,.218,rose,.151,.303);
      const hot='#ffe4d9',green='#91f597',shadow='#682036';
      stroke([[-1.52,3.85],[-1.42,4.5],[-1.24,4.9],[-1,5.06],[-.64,5.18],[-.19,5.16]],.022,hot);
      stroke([[-1.44,4.04],[-.95,2.8],[-.46,2.8],[-.49,3.065],[.51,3.065],[.49,2.8],[.8,2.8],[1.11,3.56],[1.2,4.18]],.021,hot);
      stroke(trunk,.02,hot);
      stroke([[.7,4.91],[.8,5.01],[1,4.94],[1.16,4.77],[1.12,4.49],[1.22,4.28],[1.48,4.24],[1.52,4.53],[1.41,4.98],[1.22,5.33],[.97,5.48],[.79,5.41],[.52,5.12]],.019,hot);
      stroke([[.77,4.86],[.65,4.58],[.83,4.51],[1.05,4.54],[1.14,4.69]],.019,hot);
      stroke([[.82,5.14],[.89,5.22],[1.01,5.15]],.036,'#81d4fb');
      stroke([[.86,5.08],[.91,5.12],[.99,5.045]],.032,white);
      stroke([[1.01,5.49],[1.17,5.68],[1.41,5.47],[1.32,5.31],[1.01,5.49]],.032,'#ff9560');
      for(let i=-2;i<=2;i++)stroke([[-.26,5.39],[-.26+i*.066,5.26],[-.26+i*.14,4.975+Math.abs(i)*.04]],.023,green);
      // Cabinet inscriptions in local metres, with a hand-drawn script line.
      const letters={E:'20000222 0121',L:'000222',P:'0200202101',H:'0002 0121 2022',A:'021022 0121',
        N:'02002220',T:'0020 1012',C:'20000222',R:'0200202101 1122',W:'0002112220',
        S:'200001212202',O:'0002222000'};

      function word(text,u,h,w,k,ink){
        for(const ch of text){
          for(const line of (letters[ch]||'').split(' ')){
            if(!line)continue;
            const path=line.match(/../g).map(([a,b])=>[u+w*.35*a,h-k*.5*b]);
            stroke(path,w*.29,shadow,.18);stroke(path,w*.13,ink,.19);
          }
          u+=w;
        }
      }
      word('ELEPHANT',-1.05,4.866,.18,.267,'#ffbe8b');
      word('CAR WASH',-.972,3.544,.235,.314,'#ffb58a');
      slab(0,2.937,0,1.08,.204,.292,'#582537');
      word('OPEN',-.25,3.005,.137,.155,'#ff8956');
      const cursive=[[-.7,4.15],[-.59,4.37],[-.87,4.4],[-1.28,4.21],[-1.21,4.09],[-.81,4.1],[-.74,3.96],[-1.06,3.74],[-1.26,3.8]];
      const tail=[[-.42,4.21],[-.55,3.89],[-.43,3.84],[-.16,4.18],[-.29,3.87],[-.16,3.85],[.06,4.16],[-.12,3.65],[.12,4.16],[.25,4.13],[.23,3.91],[.06,3.86],[.49,4.03],[.51,4.14],[.42,4.17],[.34,4.02],[.42,3.87],[.6,3.9],[.78,4.15],[.92,4.09],[.86,3.91],[.96,3.88],[1.09,4.01]];
      for(const path of [cursive,tail]){stroke(path,.095,'#401e32',.18);stroke(path,.023,green,.193)}
      contact(0,0,3.1,.305,5.68,2.36);
    }
    return;
  }
  if(key==='black-sun'){
    block(0,.22,0,.88,.48,1.42,'#706e6a');
    skin(48,14,(a,j)=>{
      const b=tau*j/14,r=.935+.435*cos(b)+.05*sin(5*a+b)-.04*cos(3*a-b);
      return p(.38*sin(b)+.065*sin(4*a),1.77+r*cos(a),r*sin(a));
    },(j,i)=>j===3&&i%8<3?'#45484c':j>4&&j<10?'#16181c':'#282b30');
    hit(0,0,.92,2.74,2.85);
  }
  if(key==='cloud-haiku'){
    for(const [v,y,w,d,h,tilt] of [[-3.58,.53,.96,.99,.45,.12],[-1.25,.74,1,1.05,.59,-.18],[1.23,.57,.94,1.1,.48,.1],[3.63,.76,1.04,.94,.61,-.16]]){
      const power=t=>Math.sign(t)*Math.pow(Math.abs(t),.44);
      skin(24,10,(a,j)=>{
        const t=(j-5)*Math.PI/10,s=power(cos(t)),u=power(cos(a)),b=power(sin(a));
        const pinch=.16*Math.pow(u*b,4)+.045*cos(8*a)*s;
        return p(w*s*u,y+(h-pinch)*sin(t)+tilt*s*b,v-d*s*b);
      },j=>j===4?'#c1c4ce':j<4?'#dbdce3':'#fffaf1');
      hit(0,v,w*1.86,d*1.85,y+h);
    }
  }
  if(key==='naramore-fountain'){
    // Continue the concrete footing below grade on the downhill (north) side.
    turn(0,0,[[-.26,1],[-.1,1]],'#aea391',24);
    turn(0,0,[[-.1,1],[.43,1.1],[.48,.99],[.36,.96],[.36,0]],j=>j===3?'#528c92':'#aea391',24);
    post(0,0,.36,4.5,.12,'#264c46');
    for(let k=0;k<7;k++){
      const y=.66+k*.53,r=.94-k*.064;
      skin(30,4,(a,j)=>{
        const f=[.13,.73,1,.89,.12][j],lip=cos(5*a+k*2);
        return p(r*f*cos(a),y+[0,.19,.58,.55,.12][j]+f*.13*lip,-r*f*sin(a));
      },j=>['#29493e','#44796a','#89ad8a','#326456'][j]);
      for(let i=0;i<5;i++){
        const a=(tau*(i+.5)-k*2)/5;
        post(r*cos(a),-r*sin(a),y-.26,y+.46,.022,'#abe1dc',5);
      }
    }
    hit(0,0,2.2,2.2,.48);hit(0,0,1.6,1.6,4.52);
  }
  if(key==='bad-buoys'){
    for(let i=0;i<5;i++){
      const u=(i-2)*2.33,v=.75*sin(i*1.5);
      turn(u,v,[[-.14,.24],[.05,.305],[.21,.25],[.31,.11],[.31,0]],'#ff681c');
      turn(u,v,[[.3,.08],[1.94,.034],[2.01,0]],'#1269ae',8);
      for(let j=0;j<5;j++){
        const y=.54+j*.298,r=.28-.023*j;
        turn(u,v,[[y,0],[y+.025,r],[y+.053,r],[y+.066,0]],j<=i?'#ff8926':'#2ecdf4',12);
      }
      hit(u,v,.62,.62,2);
    }
  }
  if(key==='pillar-of-the-community'){
    const black='#383839',red='#ad5544',white='#d3cdc1';
    block(0,.095,0,3.35,.19,3.35,black);
    turn(0,0,[[.19,1.35],[.38,1.35],[.53,.84],[.61,.84],[.61,0]],red,8);
    post(0,0,.61,1.1,.58,black);
    for(let i=0;i<12;i++)post(.57*cos(tau*i/12),.57*sin(tau*i/12),.68,1.02,.064,white,6);
    turn(0,0,[[1.1,.54],[1.22,.54],[1.31,.36],[3.55,.36],[3.67,.53],[3.8,.53],[3.85,.4],[4.2,.27],[4.22,.34],[4.42,.34],[4.42,0]],
      j=>[0,4,8].includes(j)?red:j===2?white:black,24);
    for(let j=0;j<7;j++)post(0,0,1.36+j*.34,1.39+j*.34,.37,'#aaa49d',24);
    for(const s of [-1,1])block(s*.55,3.7,0,.22,.26,.23,red);
    hit(0,0,3.35,3.35,.19);hit(0,0,2.46,2.46,.54);hit(0,0,1.2,1.2,4.42);
  }
  if(key==='wind-and-water'){
    block(0,.045,0,1.18,.09,4.26,dark);
    // A ribbon per pair of tubes, with alternating polished edges.
    for(let i=0;i<54;i++){
      const t=i/53;
      skin(4,9,(a,j)=>{
        const f=j/9,b=5*t+4*f;
        return p(.48*sin(b)+.024*cos(a),.08+f*(2.39+.57*sin(4*t+.2)),(t-.5)*3.55+.32*sin(6*f+3*t)-.024*sin(a));
      },(j,k)=>[bright,steel,'#81979e',steel][k]);
    }
    hit(0,0,1.2,4.26,2.85);
  }
  if(key==='rainier-chess'){
    for(const s of [-1,1]){
      const u=1.14*s,k=s<0;
      turn(u,0,[[0,.49],[.12,.53],[.19,.53],[.23,.45],[.31,.45],[.52,.31],[1.53,.16],[1.72,.39],[1.82,.39],[1.88,.26],[2.01,.28],[2.34,k?.43:.54],[2.39,0]],
        j=>[1,7,9].includes(j)?'#ffe2a1':j%3===0?dark:steel,20);
      if(k){
        block(u,2.68,0,.15,.74,.16,steel);
        block(u,2.8,0,.48,.14,.16,bright);
      }else for(let i=0;i<9;i++){
        const a=tau*i/9;
        turn(u+.52*cos(a),.52*sin(a),[[2.3,.085],[2.65,.046],[2.7,.073],[2.74,0]],bright,8);
      }
      hit(u,0,1.08,1.08,k?3.05:2.74);
    }
  }
  if(key==='dreamboats'){
    for(const s of [-1,1]){
      post(0,s*1.5,0,3,.09,dark);
      for(let j=0;j<8;j++)post(0,s*1.5,.12+j*.09,.2+j*.09,.102,j%2?'#278491':'#ead194');
      hit(0,s*1.5,.25,.25,3);
      block(s*.34,2.95,0,.05,.055,3.9,steel);
      block(s*.34,2.95,s*1.75,.19,.065,.58,'#d2934b');
    }
    skin(12,20,(a,j)=>{
      const t=j/10-1,w=1-t*t;
      return p(.23*w*cos(a),3.09+.18*t*t+.26*w*sin(a),2.665*t);
    },(j,i)=>i===0||i===5?'#f1d696':i<6?'#275871':'#379c9c');
    hit(0,0,.9,5.33,3.35,2.82);
  }
  if(key==='quarry-rings'){
    // Local offsets of FIDs 74,75,76,77,225 relative to group midpoint.
    // Pin spread exceeds the stated 75 feet. Keep all five mapped centers.
    for(const [u,v,h,r] of [[-12.55,-12.45,4.57,2],[-5.65,.65,3.5,2.2],[5.42,-11.61,4,1.85],[12.48,4.39,3.8,2],[5.83,12.73,3.3,1.9]]){
      for(let i=0;i<6;i++){
        const a=tau*i/6,b=u+(r-.29)*cos(a),c=v+(r-.29)*sin(a);
        post(b,c,0,h-.7,.086,dark,6);hit(b,c,.2,.2,h-.7);
      }
      skin(32,4,(a,j,i)=>{
        const d=r-(j===2||j===3 ? .58:0);
        return p(u+d*cos(a),j===1||j===2?h:h-.85,v-d*sin(a));
      },(j,i)=>['#6e6257','#968673','#514941','#b1a294','#74695f'][(i*7+j+i%3)%5]);
      for(let i=0;i<32;i++)post(u+r*cos(tau*i/32),v+r*sin(tau*i/32),h-.86,h,.024,dark,4);
      for(const y of [h-.82,h-.44,h-.04])turn(u,v,[[y,r+.02],[y+.045,r+.02]],dark,32);
      hit(u,v,2*r,2*r,h,h-.85);
    }
  }
  if(key==='bamboo-luminous'){
    for(const [u,v,h] of [[-.8,0,3.21],[-.42,.64,4.4],[.09,.8,3.8],[.2,-.76,4.28],[.87,-.2,3.6],[.71,.57,4.74],[-.26,-.19,4.88]]){
      post(u,v,0,.44,.18,dark);
      post(u,v,.44,h,.127,h>4?'#daef48':'#aacb31');
      for(let y=.52;y<h-.06;y+=h/7)post(u,v,y,y+.055,.144,'#859c34');
      hit(u,v,.36,.36,h);
    }
  }
  if(key==='rainier-fire-tower'){
    const bronze='#885037',edge='#ce945c';
    block(0,.17,0,1.22,.34,1.22,dark);
    block(0,1.14,0,.95,1.65,.95,bronze);
    for(const s of [-1,1]){
      for(const t of [-1,1])block(.47*s,1.16,.47*t,.09,1.78,.09,edge);
      for(let i=0;i<9;i++){
        const d=(i-4)*.09,h=.18+.07*((i*5+3*s+6)%8);
        block(d,.5+h/2,.49*s,.075,h,.04,edge);
        block(.49*s,.53+h/2,d,.04,h,.079,'#b47a51');
        block(.49*s,1.53+.1*sin(i+s),d,.04,.045,.09,edge);
      }
    }
    for(const y of [.4,1.88,2.04,2.36])block(0,y,0,1.12,.082,1.12,edge);
    block(0,2.21,0,.87,.28,.87,'#ffd78b');
    for(const s of [-1,1])for(const t of [-1,1])block(.45*s,2.21,.45*t,.075,.31,.075,steel);
    turn(0,0,[[2.39,.69],[2.59,0]],bronze,4);
    hit(0,0,1.22,1.22,2.59);
  }
  if(key==='perch'){
    for(const s of [-1,0,1]){
      const u=2.59*s,v=.52*cos(s*3),c='#ae653e';
      post(u,v,0,.1,.22,steel);
      skin(8,8,(a,j)=>p(u+.04*cos(a)+.21*(1-cos(j*.197)),2.32*sin(j*.196),v-.04*sin(a)),dark);
      turn(u+.21,v,[[2.31,.15],[2.4,.193],[2.61,.173],[2.61,.211],[2.74,0]],c,10);
      block(u+.21,2.51,v+.18,.082,.094,.02,'#352320');
      block(u+.21,2.43,v+.23,.025,.023,.16,steel);
      hit(u,v,.4,.4,2.74);
    }
    for(const s of [-1,1]){
      const r=s<0?.3:.51;
      turn(s,.2,[[0,r],[.14,r*.6],[.34,.16],[.46,r],[.483,0]],'#978c80',7);
      hit(s,.2,2*r,2*r,.48);
    }
  }
  if(key==='periscope-tree'){
    post(0,0,0,3.48,.19,steel);
    for(let i=0;i<7;i++){
      const a=i*tau/7,h=4.74-.27*(i%4);
      skin(8,8,(b,j)=>{
        const f=j/8,d=f*f*(3-2*f),r=j>6?.16:.094;
        return p(d*cos(a)+r*cos(b),2.3+f*(h-2.3),d*sin(a)-r*sin(b));
      },(j,k)=>k%3?steel:bright);
      post(cos(a),sin(a),h,h+.14,.18,dark);
    }
    block(.22,1.47,0,.17,.22,.25,dark);block(.31,1.47,0,.02,.14,.18,'#7cc1db');
    hit(0,0,.48,.48,3.48);
  }
  if(key==='lightbulb-benches'){
    for(let i=0;i<=16;i++){
      const a=Math.PI*i/16;
      const shape=[[0,.42],[.87,.42],[1.26,.6],[1.74,1.03],[2.28,1.19],[2.87,1.06],[3.34,.74],[3.61,.32],[3.66,0]];
      skin(6,8,(b,j)=>{
        const [y,r]=shape[j];
        return p(r*cos(a)+.024*cos(b),y,.34-r*sin(a)-.024*sin(b));
      },i%2?steel:bright);
    }
    for(let i=0;i<6;i++)block(0,.1+i*.14,.33,.91,.075,.1,dark);
    for(const s of [-1,1]){
      block(.68*s,.24,.73,.08,.48,.45,dark);
      block(.21*s,1.74,.25,.04,1.7,.05,steel);
    }
    block(0,2.59,.25,.47,.066,.05,bright);
    for(let i=0;i<6;i++)block(0,.49,.5+i*.092,2.32,.07,.08,steel);
    hit(0,.72,2.32,.58,.53);hit(0,-.22,2.38,1.16,3.6);
  }
  if(key==='moon-gates'){
    for(const s of [-1,1]){
      const u=4*s,h=s<0?2.59:1.89;
      skin(40,12,(a,j)=>{
        const b=tau*j/12,f=.5+.5*cos(b),d=s<0?1/(Math.abs(cos(a))+Math.abs(sin(a))):1;
        return p(u+.77*cos(a)*(1-f)+f*d*(1.8*cos(a)+(s<0?.73:0)*sin(a)),
          h+sin(a)*(.77*(1-f)+h*f*d),.52*sin(b));
      },j=>j<5?'#785337':'#483630');
      hit(u,0,3.5,1.04,2*h);
    }
    skin(32,10,(a,j)=>{
      const r=1-j*.0999;
      return p(1.44*r*cos(a),1.37+1.37*r*sin(a),-1.4+.75*r*r);
    },'#996e46');
    hit(0,-1,2.88,.82,2.74);
  }
}
