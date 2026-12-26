import {box as solid} from '../climb/solids.js';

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
