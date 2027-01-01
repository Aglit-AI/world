import {glazing} from './monumentGlazing.js';
import {box as solid,round} from '../../../mechanics/climb/solids.js';

// Original faceted studies. Local metres, +z south. The park axis tilts east of north.
export function eastasia({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const base=ground(x,z),{sin,cos,PI}=Math,tau=2*PI;
  let yaw=0;
  function p([a,h,b]){
    return [x+a*cos(yaw)+b*sin(yaw),base+h,z+b*cos(yaw)-a*sin(yaw)];
  }
  function block(a,h,b,w,t,d,c,r=0){box(...p([a,h,b]),w,t,d,r+yaw,c)}
  function wall(a,b,w,d,top,low=-Infinity,r=0){
    if(!store)return;
    const [u,v,k]=p([a,0,b]);
    store.add(solid(offset.x+u,offset.z+k,w/2,d/2,r+yaw,offset.y+v+low,offset.y+v+top,'wall'));
  }
  const panel=(a,b,c,d,col)=>quad(p(a),p(b),p(c),p(d),col);
  const facet=(a,b,c,col)=>tri(p(a),p(b),p(c),col);
  // Horizontal rings, each [height, east radius, south radius, east shift, south shift].
  function turn(a,h,b,rows,col,n=16){
    const at=([y,r,s=r,u=0,v=0],i)=>[a+u+r*cos(tau*i/n),h+y,b+v+s*sin(tau*i/n)];
    for(let j=1;j<rows.length;j++){
      const l=rows[j-1],t=rows[j];
      for(let i=0;i<n;i++){
        const A=at(l,i),B=at(t,i),C=at(t,i+1),D=at(l,i+1);
        if(!l[1])facet(A,B,C,col);
        else if(!t[1])facet(A,B,D,col);
        else panel(A,B,C,D,col);
      }
    }
  }
  function oval(a,h,b,w,t,d,col,n=12){
    turn(a,h,b,Array.from({length:7},(_,i)=>{
      const r=i===6?0:sin(i*PI/6);
      return [-t*cos(i*PI/6),w*r,d*r];
    }),col,n);
  }
  // A tapered spar with end caps and an orthonormal section.
  function rod(A,B,r,col,s=r,n=8){
    const [u,v,w]=B.map((b,i)=>b-A[i]),L=Math.hypot(u,v,w),D=Math.hypot(u,w);
    if(!L)return;
    const m=D?w/D:1,k=D?-u/D:0;
    function edge(P,d,i){
      const a=d*cos(tau*i/n),b=d*sin(tau*i/n)/L;
      return [P[0]+m*a+v*k*b,P[1]+(w*m-u*k)*b,P[2]+k*a-v*m*b];
    }
    for(let i=0;i<n;i++){
      const a=edge(A,r,i),b=edge(A,r,i+1),c=edge(B,s,i+1),d=edge(B,s,i);
      panel(a,b,c,d,col);
      facet(A,b,a,col);facet(B,d,c,col);
    }
  }
  function line(points,r,col,n=6){
    for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,col,r,n);
  }
  const stone='#b6aaa0',light='#e2d9c9',dark='#3b3935',gold='#e8ad39',
    patina='#3d695e',bronze='#36534d',metal='#77848b',ink='#242429',sides=[-1,1];
  switch(id){
    case 'eastasia-sejong':{
      const robe='#ca8e35',fold='#9e6329',gilt='#ffce70';
      block(0,.24,0,8.8,.48,6.2,stone);
      block(0,2.14,0,7.9,3.34,5.55,'#9e9489');
      block(0,4,0,8.3,.4,5.98,light);
      for(const s of sides){
        for(let j=-2;j<=2;j++)for(let k=0;k<3;k++){
          block(s*3.96,1.36+k*.68,j*.87,.05,.44,.08,dark);
          block(s*3.96,1.47+k*.68,j*.87+.13,.052,.07,.26,dark);
        }
        block(s*1.76,5.39,-.42,.45,2.38,2.96,fold);
        block(s*1.76,6.6,-.4,.51,.21,3.07,gold);
        oval(s*1.76,6.83,1.02,.25,.3,.29,gilt);
        oval(s*.67,4.5,1.47,.43,.24,.87,fold);
      }
      block(0,6.71,-1.43,3.86,4.96,.42,fold);
      turn(0,4.2,0,[[.33,1.73,1.5,0,.38],[1.7,1.51,1.67,0,.14],[2.1,1.49,1.5],[2.48,1.12,.89,0,-.31],[3.93,1.4,.84,0,-.38],[4.27,.55,.56,0,-.26]],robe,20);
      for(let j=-4;j<=4;j++)rod([j*.34,4.56,1.89-.047*j*j],[j*.28,6.21,1.52-.04*j*j],.066,fold,.032);
      for(const s of sides){
        rod([s*1.01,8.01,-.3],[s*1.61,6.76,.59],.6,robe,.54);
        rod([s*1.61,6.76,.59],[s*1.15,7.02,1.36],.54,gold,.37);
        line([[s*.56,8.4,.02],[0,7.69,.61],[-s*.43,7.25,.61]],.066,gilt);
      }
      oval(0,7.32,.61,.51,.51,.12,gilt);
      oval(0,7.32,.73,.32,.32,.06,fold);
      oval(0,8.99,-.23,.7,.84,.68,gold,18);
      oval(0,8.98,.43,.13,.22,.15,gilt);
      for(const s of sides){
        oval(s*.26,9.12,.392,.132,.04,.044,fold);
        rod([s*.07,8.82,.47],[s*.44,8.61,.36],.075,fold,.023);
        oval(s*.68,8.95,-.24,.095,.21,.13,robe);
        oval(s*.77,9.73,-.64,.36,.21,.14,robe);
      }
      turn(0,0,-.19,[[9.47,.7],[9.91,.65],[10.33,.54,.49,0,-.21],[10.4,0]],fold);
      rod([0,8.68,.26],[0,8.05,.56],.34,fold,.06);
      block(.96,7.12,1.48,1.04,.26,.81,fold,.14);
      block(.96,7.14,1.49,1,.14,.83,light,.14);
      oval(-1.08,7.22,1.46,.29,.19,.21,gilt);
      for(let i=0;i<4;i++)rod([-1.24+i*.095,7.3,1.53],[-1.28+i*.105,7.6-.03*Math.abs(2-i),1.67],.047,gilt);
      wall(0,0,8.8,6.2,.48);wall(0,0,8.3,5.98,4.2);wall(0,0,4.3,4.18,8.42);wall(0,-.2,1.51,1.5,10.4);return;
    }
    case 'eastasia-admiral-yi':{
      const armor='#374741',trim='#718371';
      block(0,.36,0,8.6,.72,7.6,stone);
      block(0,1.21,0,7,.98,6.5,'#77736d');
      block(0,5.84,0,3.52,8.3,3.2,'#817d78');
      block(0,10.23,0,4.11,.54,3.71,stone);
      block(0,6.57,1.62,.85,5.02,.08,dark);
      for(let i=0;i<7;i++){
        block(.04,8.54-i*.65,1.68,.35,.065,.05,gold);
        block(-.07,8.44-i*.65,1.68,.07,.25,.05,gold);
      }
      for(const s of sides){
        oval(s*.54,10.72,.13,.32,.26,.6,armor);
        rod([s*.54,10.8,0],[s*.41,12.32,0],.27,bronze,.42);
        rod([s*.76,15,0],[s*1.14,13.89,0],.42,armor,.34);
        rod([s*1.14,13.89,0],[s*.92,13.24,.62],.35,trim,.21);
        oval(s*.92,13.24,.62,.24,.26,.24,bronze);
        oval(s*.89,14.88,0,.58,.33,.66,trim);
        rod([s*2.53,1.68,.32],[s*2.53,2.49,.32],.56,bronze);
        for(const h of [1.79,2.38])turn(s*2.53,h,.32,[[0,.59],[.09,.59]],trim);
      }
      turn(0,0,0,[[11.25,1.19,.8],[13.27,.73,.58],[14.82,1,.68],[15.25,.43]],armor);
      for(let i=0;i<8;i++){
        const r=.76+Math.abs(i-4)*.107;
        turn(0,11.41+i*.45,0,[[0,r,.84-i*.027],[.066,r-.02,.83-i*.027]],trim);
      }
      oval(0,15.78,.06,.52,.66,.49,bronze);
      oval(0,15.77,.53,.095,.14,.13,trim);
      for(const s of sides)oval(s*.2,15.94,.51,.12,.038,.04,ink);
      rod([0,15.53,.42],[0,14.75,.71],.29,armor,.04);
      turn(0,16.02,0,[[0,.83],[.13,.66],[.6,.41],[.73,.11],[.98,0]],armor);
      rod([-1.39,10.64,.87],[-.84,13.85,.55],.083,trim);
      rod([-1.26,13.11,.64],[-.57,13.22,.61],.071,armor);
      turn(0,1.7,2.43,[[0,1.17,.42],[.51,1.71,.68],[.58,1.65,.61],[.92,1.1,.43],[1,0]],bronze);
      for(let i=-4;i<=4;i++)rod([i*.32,2.13,2.87],[i*.32-.19,1.71,3.38],.042,trim);
      line([[-1.34,2.08,2.43],[-1.64,2.66,2.43],[-2.01,2.67,2.43]],.12,trim);
      wall(0,0,8.6,7.6,.72);wall(0,0,7,6.5,1.7);wall(0,0,3.6,3.24,10.5);
      wall(0,2.55,4,1.65,2.77);for(const s of sides)wall(2.53*s,.32,1.18,1.18,2.5);
      wall(0,0,2.69,1.9,15.2,10.5);wall(0,0,1.5,1.5,17,15);return;
    }
    case 'eastasia-budai-shoe':{
      // Cross sections run from the tip through the instep to the raised counter.
      const profiles=[[-12.58,0,.7,.31],[-11.6,0,2.58,3.4],[-9,0,4,5.26],[-6,0,4.77,5.955],
        [-3,.02,4.46,5.72],[-1,.74,4.32,5.1],[1,2.55,5.83,4.47],[3,5.44,8.45,3.96],
        [5.6,8.82,12.36,4],[8,10.47,16.48,4.39],[10.3,10.71,17.76,3.58],[12.58,11.4,17.25,.28]];
      const blues=['#3c94b5','#74c1d2','#57adc4','#337d9f'],rim='#c2e4ee';
      function pane(i,j){
        const [a,lo,hi,w]=profiles[i],q=j*PI/8;
        return [a,lo+(hi-lo)*(.5+.5*cos(q)),w*sin(q)];
      }
      for(let i=0;i<profiles.length;i++)for(let j=0;j<16;j++){
        const a=pane(i,j),b=pane(i,j+1);
        rod(a,b,.048,rim,.048,4);
        if(i===0||i===11)facet(a,b,[profiles[i][0],(profiles[i][1]+profiles[i][2])/2,0],blues[0]);
        if(i===11)continue;
        const c=pane(i+1,j+1),d=pane(i+1,j);
        facet(a,b,c,blues[(i+j)%4]);facet(a,c,d,blues[(3*i+j+1)%4]);
        rod(a,d,.046,rim,.046,4);rod(a,c,.031,metal,.031,4);
      }
      turn(9.72,0,0,[[0,1.45],[1,1.13],[7,.99],[9,1.51],[11.6,2.63]],blues[3],12);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        line([[9.72+1.45*cos(a),0,1.45*sin(a)],[9.72+.99*cos(a),7,.99*sin(a)],[9.72+2.58*cos(a),11.59,2.58*sin(a)]],.06,rim);
      }
      for(let i=1;i<profiles.length;i++){
        const [a,l,h,w]=profiles[i-1],[b,m,t,v]=profiles[i];
        wall((a+b)/2,0,b-a,2*Math.max(w,v),Math.max(h,t),Math.min(l,m));
      }
      wall(9.72,0,2.85,2.85,11.6);return;
    }
    case 'eastasia-wind-of-may':{
      // Widening spiral with seams between the courses, pinched again at the summit.
      const red=['#e43822','#be261d','#f14a2d','#a82217'];
      function curl(t,j){
        const q=t*15*PI,r=3.5+8.36*sin(t*PI)**.77;
        const section=[[.86,-1.47],[1.61,-.78],[1.49,.8],[.63,1.57],[-1.27,1.29],[-1.46,-1.3]];
        const [dr,dy]=section[j];
        return [(r+dr)*cos(q),1.47+26.96*t+dy,(r+dr)*sin(q)];
      }
      for(let i=0;i<240;i++)for(let j=0;j<6;j++){
        const k=(j+1)%6;
        panel(curl(i/240,j),curl(i/240,k),curl((i+1)/240,k),curl((i+1)/240,j),red[[1,0,2,0,3,3][j]]);
      }
      for(const t of [0,1])for(let j=1;j<5;j++){
        const face=[curl(t,0),curl(t,j),curl(t,j+1)];
        facet(...(t?face:face.reverse()),red[1]);
      }
      turn(0,0,0,[[0,5.33],[1.6,6.1],[5,7.19],[9,9.41],[18,9],[24,5],[28.3,2.47],[28.3,0]],red[3],32);
      for(let i=0;i<6;i++)wall(0,0,12.5,3.5,4,-Infinity,i*PI/6);
      wall(0,0,15,15,9,3);wall(0,0,21,21,24,9);wall(0,0,12,12,30,24);return;
    }
    case 'eastasia-peoples-heroes':{
      const gray='#b8b5ae',pale='#eee4d0';
      for(let i=0;i<6;i++){
        block(0,.145+i*.29,0,42-i*1.31,.29,31-i*1.3,pale);
        wall(0,0,42-i*1.31,31-i*1.3,.29*(i+1));
      }
      for(const s of sides){
        for(let j=-8;j<=8;j++){
          if(Math.abs(j)<2)continue;
          block(j*2,2.29,s*11.6,.32,1.1,.32,light);
          oval(j*2,2.91,s*11.6,.21,.2,.21,pale,8);
          if(j!==-2&&j<8)block(j*2+1,2.23,s*11.6,1.77,.6,.15,pale);
        }
        for(const k of sides)wall(s*10,k*11.6,12.5,.4,3.1);
      }
      block(0,2,0,23,.52,15,gray);
      block(0,3.57,0,21,2.66,13,light);
      for(const s of sides)for(let i=-1;i<=1;i++){
        block(i*6.77,3.55,s*6.51,6.39,2.21,.08,gray);
        for(let j=-5;j<=5;j++){
          const a=i*6.77+j*.52,h=3.88+.22*cos(j*4+i);
          rod([a,2.59,s*6.56],[a+.15,h,s*6.56],.2,pale,.14);
          oval(a+.15,h+.16,s*6.56,.14,.16,.082,pale,6);
          rod([a,h-.38,s*6.6],[a-.36,h+.22,s*6.6],.062,pale);
        }
      }
      for(const s of sides)for(const k of sides){
        block(s*10.52,3.55,k*3.17,.11,2.13,5.86,gray);
        for(let j=-3;j<=3;j++)rod([s*10.58,2.7,k*3.17+j*.61],[s*10.58,4.12,k*3.17+j*.61+.36],.19,light,.1);
      }
      for(const [h,w,t,d,c] of [[5.18,22,.57,14,pale],[5.91,14,.92,10,gray],[6.6,13,.5,9,light],[7.36,11,1.04,7,gray],[8.23,12,.7,8,pale],[21.95,8.4,26.8,5.48,gray],[35.7,9.1,.78,6,light],[36.4,10.2,.64,7,pale],[37,9.18,.6,6.5,gray],[37.62,7,.64,4.56,light]])block(0,h,0,w,t,d,c);
      for(const s of sides){
        block(s*3.62,21.91,-2.76,1.08,26.68,.13,stone);
        for(let i=0;i<12;i++)block(s*3.62,9.82+i*2.17,-2.84,1.08,.045,.04,gray);
      }
      for(let i=0;i<8;i++){
        const h=31.52-i*2.52;
        block(0,h,-2.78,1.43,.16,.1,gold);
        block((i%3-1)*.25,h,-2.79,.17,1.6,.1,gold);
        rod([-.66,h-.69,-2.8],[.6,h+.54,-2.8],.082,gold);
      }
      wall(0,0,23,15,5.47);wall(0,0,14,10,8.58);wall(0,0,8.4,5.5,37.94);return;
    }
    case 'eastasia-sun':{
      const white='#f7f0df',red='#bd352b';
      turn(0,0,0,[[0,10],[10,8.1],[27,7],[36,8.6],[44,6.6],[59,3.9],[65,3],[65,0]],white,32);
      for(const s of sides){
        rod([s*5,36,0],[s*17,40,0],6.9,white,4.3,20);
        rod([s*17,40,0],[s*32,51,0],4.3,white,.24,20);
        oval(s*17,40,0,4.3,4.3,4.3,white);
        // Lightning slashes follow the front of the belly.
        const bolt=[[7.5,5,6.1],[3.1,16,7.1],[5.4,15,5.5],[2.6,27,6.8],[5,28,5.35],[7,36,5.1]];
        for(let i=1;i<bolt.length;i++){
          const edge=(j,w)=>{const [a,h,b]=bolt[j];return [s*(a+w),h,b-w*.7+.4]};
          const pts=[edge(i-1,-.76),edge(i-1,.76),edge(i,.76),edge(i,-.76)];
          panel(...(s<0?pts.reverse():pts),red);
        }
        for(let j=0;j<3;j++)oval(s*(12+j*4),39+j*1.6,4.9-j*.8,1.1,1.5,.5,red);
      }
      oval(0,36,8,6,6,2.7,'#ddd5c2',28);
      oval(0,36,10.7,1.05,2.4,1.6,white);
      rod([-.9,33.7,10.53],[.9,33.7,10.53],.18,dark);
      oval(0,64.7,1,5.3,5.3,1.6,gold,32);
      rod([0,65,2],[0,63.7,6],1.35,gold,.32);
      for(const s of sides){
        oval(s*2.6,37,10.35,1.6,.42,.35,dark);
        oval(s*2.5,65.6,2.35,1.35,1.12,.55,ink);
        oval(s*2.5,65.6,2.88,.45,.45,.12,white);
        rod([s*4,65,1],[s*7.2,67,0],1.3,gold,.1);
      }
      oval(0,35,-8.6,4,4,.9,ink,24);
      for(let i=0;i<12;i++){
        const a=i*tau/12;
        rod([3*cos(a),35+3*sin(a),-8.8],[6*cos(a),35+6*sin(a),-8.6],.72,ink,.09);
      }
      for(const s of sides)oval(s*1.5,35.5,-9.44,.7,.35,.14,'#b9c99f');
      for(let i=0;i<5;i++)wall(0,0,19.6,6.3,10,-Infinity,PI*i/5);
      wall(0,0,13,13,60,10);return;
    }
    case 'eastasia-cenotaph':{
      yaw=-.29;
      block(0,.14,0,8.7,.28,4.2,stone);
      block(0,.58,0,3.24,.6,1.28,'#68605b');
      block(0,.93,0,3.36,.12,1.39,light);
      for(let i=-10;i<=10;i++)block(i*.13,.62,.647,.065,.085,.018,dark);
      // Open barrel vault with flared feet and a recessed soffit.
      const arch=(i,r,s)=>[r*cos(i*PI/24),.28+r*sin(i*PI/24),s*(1.15+.42*cos(i*PI/24)**4)];
      for(let i=0;i<24;i++){
        for(const s of sides){
          const pts=[arch(i,3.32,s),arch(i+1,3.32,s),arch(i+1,2.91,s),arch(i,2.91,s)];
          panel(...(s<0?pts.reverse():pts),light);
        }
        panel(arch(i,3.32,-1),arch(i+1,3.32,-1),arch(i+1,3.32,1),arch(i,3.32,1),stone);
        panel(arch(i,2.91,1),arch(i+1,2.91,1),arch(i+1,2.91,-1),arch(i,2.91,-1),'#998d83');
      }
      wall(0,0,8.7,4.2,.28);wall(0,0,3.36,1.39,.99);
      for(const s of sides)wall(s*2.9,0,1,3.1,2.4);
      wall(0,0,5,2.45,3.6,2.36);return;
    }
    case 'eastasia-flame':{
      yaw=-.29;
      block(0,.24,0,2.5,.48,2.4,dark);
      for(const s of sides){
        const path=[[0,.36,1],[.9,1.5,1.3],[2,1.86,1.65],[4,2.03,1.75],[5.7,2.65,1.65]];
        const edge=(i,k,j)=>{const [a,h,d]=path[i];return [s*a,h+j*(.75-i*.14),k*d]};
        for(let i=0;i<4;i++){
          const ring=j=>[edge(j,-1,0),edge(j,1,0),edge(j,1,1),edge(j,-1,1)];
          const a=ring(i),b=ring(i+1);
          for(let k=0;k<4;k++){
            const l=(k+1)%4,pts=[a[k],b[k],b[l],a[l]];
            panel(...(s<0?pts.reverse():pts),[stone,light,'#f6ecda',light][k]);
          }
        }
        wall(s*3,0,5.5,3.45,2.84,1.23);
      }
      block(0,1.94,0,2,.42,1.94,dark);
      for(let i=-2;i<=2;i++)turn(i*.24,2.1,0,[[0,.16],[.33,.23],[1.3-.28*Math.abs(i),0,0,.17]],i%2?'#ef6720':'#ffc431',7);
      wall(0,0,2.6,2.5,2.15);return;
    }
    case 'eastasia-crane':{
      yaw=-.29;
      turn(0,0,0,[[0,3.12],[.25,3.12],[.25,0]],stone,32);
      // Three cut-outs separate the legs of the domed pedestal.
      for(let i=0;i<36;i++){
        const pt=(j,h,r)=>[r*cos(j*tau/36),h,r*sin(j*tau/36)];
        const lip=j=>pt(j,.25+2.8*Math.sin((j%12)*PI/12)**2,2.95-.8*Math.sin((j%12)*PI/12)**2);
        panel(lip(i),pt(i,4,1.73),pt(i+1,4,1.73),lip(i+1),stone);
        panel(pt(i,4,1.73),pt(i,5.88,.34),pt(i+1,5.88,.34),pt(i+1,4,1.73),light);
        line([lip(i),lip(i+1)],.1,light);
      }
      for(let i=0;i<3;i++){
        const a=tau*i/3;
        wall(2.42*cos(a),2.42*sin(a),1.22,2.45,3,-Infinity,-a);
      }
      wall(0,0,3.55,3.55,5.88,2.89);wall(0,0,6,6,.25);
      turn(0,2.19,0,[[0,.41],[.15,.35],[.64,.26],[.77,0]],bronze);
      rod([0,2.2,0],[0,4.6,0],.04,bronze);
      rod([0,.52,0],[0,2.2,0],.022,gold);
      function child(a,h,b,k,lean){
        const at=(u,y)=>[a+k*(u+lean*y),h+k*y,b];
        oval(...at(0,1.54),.16*k,.2*k,.18*k,bronze);
        rod(at(0,.65),at(0,1.39),.23*k,bronze,.13*k);
        for(const s of sides){
          line([at(.12*s,.78),at(.13*s,.39),at(s*.19,0)],.066*k,bronze);
          line([at(0,1.25),at(.35*s,1.43),at(.59*s,1.95)],.058*k,bronze);
        }
      }
      child(0,5.88,0,1.18,0);
      for(const s of sides){
        child(s*1.37,3.16,1.58,.83,s*.43);
        const a=[0,8.4,0],b=[s*1.39,9,-.11],c=[s*.61,8.11,.04],d=[0,8.3,.41];
        for(const pts of [[a,b,c],[c,d,a],[b,d,c]]){
          facet(...pts,gold);facet(...pts.reverse(),'#ffd566');
        }
      }
      line([[0,8.22,.32],[.22,8.76,.44],[.46,8.62,.5]],.065,gold);
      return;
    }
    case 'eastasia-gates':{
      yaw=-.29;
      // Batch the glass between the existing rails, leaving each portal open.
      const panes=glazing(parent);
      const glass='#96c6ca',etch='#d6ebdd';
      for(let i=0;i<10;i++){
        const a=(i-4.5)*7.8;
        for(const s of sides){
          const u=a+2.19*s;
          panes.pane(p([u,.28,-.45]),p([u,.28,.45]),p([u,8.94,.45]),p([u,8.94,-.45]));
          for(const k of sides)block(u,4.5,k*.45,.105,9,.065,glass);
          block(u,.14,0,.27,.28,1.06,metal);
          for(let j=0;j<26;j++){
            const y=.4+j*.32;
            block(u,y,0,.09,.045,.89,glass);
            for(let k=-1;k<=1;k++){
              const b=k*.26;
              block(u,y+.14,b,.085,.19,.032,etch);
              block(u,y+.1+.055*((k+j+i)%3),b+.084,.084,.03,.14,etch);
            }
          }
          wall(u,0,.29,1.08,9);
          block(a,8.94,s*.45,4.46,.12,.09,glass);
        }
        for(let j=-9;j<=9;j++)block(a+j*.225,8.91,0,.045,.11,.9,etch);
        panes.pane(p([a-2.19,8.94,-.45]),p([a+2.19,8.94,-.45]),
          p([a+2.19,8.94,.45]),p([a-2.19,8.94,.45]));
        wall(a,0,4.4,1,9,8.82);
      }
      panes.finish();
      return;
    }
    case 'eastasia-bell':{
      turn(0,0,0,[[0,2.69],[.21,2.69],[.21,2.4],[.37,2.4],[.37,0]],stone,24);
      for(const a of sides)for(const b of sides){
        rod([a*1.75,.32,b*1.51],[a*1.37,3.7,b*1.13],.135,patina);
        wall(a*1.56,b*1.32,.62,.62,3.75);
      }
      turn(0,3.57,0,[[0,0],[0,2.68],[.15,2.68],[.64,1.98],[.95,1.13],[1.08,0]],patina,28);
      for(let i=0;i<16;i++){
        const a=tau*i/16;
        line([[2.68*cos(a),3.73,2.68*sin(a)],[1.98*cos(a),4.23,1.98*sin(a)],[0,4.8,0]],.036,bronze);
      }
      rod([0,2.88,0],[0,3.63,0],.13,dark);
      turn(0,1.01,0,[[0,.71],[.14,.69],[.26,.62],[1.62,.55],[1.84,.46],[1.98,0]],bronze,24);
      for(const h of [1.08,1.31,2.31,2.67])turn(0,h,0,[[0,h<1.4?.72:.59],[.048,h<1.4?.72:.59]],patina,24);
      for(let i=0;i<16;i++)for(let j=0;j<3;j++)oval(.55*cos(i*PI/8),2.38+j*.11,.55*sin(i*PI/8),.047,.047,.047,patina,6);
      oval(0,1.65,.61,.24,.24,.06,'#9b8252');
      for(let j=0;j<3;j++){
        const pts=[];
        for(let i=0;i<=16;i++){
          const a=i*PI/8,t=j*PI/3;
          pts.push([.2*cos(a)*cos(t)-.07*sin(a)*sin(t),1.65+.2*cos(a)*sin(t)+.07*sin(a)*cos(t),.678]);
        }
        line(pts,.012,ink,4);
      }
      rod([0,1.65,.79],[0,1.65,2.6],.11,'#6b482f');
      for(const b of [1.04,2.33])rod([0,1.65,b],[0,3.58,b],.024,dark);
      wall(0,0,5,5,.37);
      // The suspended bell and striker meet the walker above the step probe.
      if(store)for(const [dz,w,d,top,low] of [[0,1.43,1.43,3.53,.98],[1.67,.26,1.9,1.78,1.51]]){
        const y=offset.y+base;
        store.add({...solid(offset.x+x,offset.z+z+dz,w/2,d/2,0,y+low,y+top,'wall'),crossbar:true});
      }
      wall(0,0,4.9,4.9,4.76,3.54);return;
    }
    case 'eastasia-clock':{
      turn(0,0,0,[[0,1.45],[.45,1.45],[.56,1.19],[.56,0]],stone);
      oval(0,18.5,0,1.5,1.5,1.5,metal,24);
      for(let i=0;i<3;i++){
        yaw=i*tau/3;
        const path=[];
        for(let j=0;j<=18;j++){
          const a=(j/18-1)*PI/3,r=1.03-.51*sin(PI*j/18);
          path.push([r*sin(a),.5+j*.96,r*cos(a)]);
        }
        line(path,.19,'#919d9a',8);
        // The dial must clear the spherical housing at its centre.
        rod([0,18.5,1.06],[0,18.5,1.51],1.04,light,1.04,24);
        for(let j=0;j<12;j++){
          const a=j*PI/6;
          rod([.81*sin(a),18.5+.81*cos(a),1.53],[.96*sin(a),18.5+.96*cos(a),1.53],.027,ink);
        }
        for(const [a,l] of [[8.25*PI/6,.55],[PI/2,.8]])rod([0,18.5,1.55],[l*sin(a),18.5+l*cos(a),1.55],.042,ink);
      }
      if(store){
        const u=offset.x+x,v=offset.z+z,h=offset.y+base;
        store.add(round(u,v,1.45,-Infinity,h+.56));
        store.add(round(u,v,1.22,h+.5,h+17.8));
        store.add(round(u,v,1.84,h+17,h+20));
      }
      return;
    }
    case 'eastasia-pledge':{
      turn(0,0,0,[[0,1.52],[.19,1.52],[.27,1.44],[.27,0]],'#494c50',32);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        block(1.32*sin(a),.28275,-1.32*cos(a),.043,.0255,.16,metal,-a);
      }
      for(const [a,l,c] of [[PI/2,1.19,stone],[8.25*PI/6,.94,'#a79e91']]){
        block(l*.5*sin(a),.4375,-l*.5*cos(a),.22,.335,l,c,-a);
        wall(l*.5*sin(a),-l*.5*cos(a),.22,l,.605,-Infinity,-a);
        for(let j=1;j<=4;j++)block(j*l*.17*sin(a),.61,-j*l*.17*cos(a),.18,.018,.024,'#86796b',-a);
      }
      turn(0,.59,0,[[0,.14],[.06,.14],[.06,0]],bronze);
      if(store){
        for(const [r,h] of [[1.52,.27],[.14,.65]])
          store.add({x:offset.x+x,z:offset.z+z,r,lo:-Infinity,top:offset.y+base+h,kind:"wall"});
      }
      return;
    }
  }
}
