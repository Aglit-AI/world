import {box as solid} from '../../../mechanics/climb/solids.js';

// Original low-poly interpretations in metres. All internal proportions,
// bends, colours and bearings are estimates, not scans or engineering plans.
export function euro({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const y=ground(x,z), tau=Math.PI*2;
  const {sin,cos}=Math, sides=[-1,1];
  const point=([a,h,b])=>[x+a,y+h,z+b];
  const block=(a,h,b,w,t,d,c,yaw=0)=>box(x+a,y+h,z+b,w,t,d,yaw,c);
  function hit(a,b,w,d,top,lo=-Infinity){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,w/2,d/2,0,
      offset.y+y+lo,offset.y+y+top,'wall'));
  }
  const steel='#b7c8cf', light='#e6eeee', iron='#414952', dark='#232e36', red='#e33426';
  const add=(a,b,s=1)=>a.map((v,i)=>v+s*b[i]);
  const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  // Parallel transport keeps longitudinal seams continuous through bends.
  function tube(path,r,c,n=8,cap=c){
    let prev,u;
    path.forEach((p,i)=>{
      const t=unit(add(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)],-1));
      const v=unit(cross(t,u||(Math.abs(t[0])<.9?[1,0,0]:[0,0,1])));
      u=cross(v,t);
      const size=Array.isArray(r)?r[i]:r;
      const ring=Array.from({length:n},(_,j)=>point(add(add(p,u,size*cos(j*tau/n)),v,size*sin(j*tau/n))));
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        if(prev)quad(prev[j],prev[k],ring[k],ring[j],typeof c==='function'?c(i,j):c);
        if(!i&&cap)tri(point(p),ring[k],ring[j],typeof cap==='string'?cap:iron);
        if(i===path.length-1&&cap)tri(point(p),ring[j],ring[k],typeof cap==='string'?cap:iron);
      }
      prev=ring;
    });
  }
  const rod=(a,b,r,c,n)=>tube([a,b],r,c,n);
  const series=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/(n-1)));
  const shine=(i,j)=>[steel,light,'#92a6af','#778e98','#a5bbc6',light,'#94acb7',steel][j%8];
  if(id==='euro-chair'){
    const oak='#b96839',edge='#914526',grain='#ce8151';
    for(const a of sides)for(const b of sides){
      const lo=a===1&&b===1?4.45:-.24,hi=b===1?5.7:12;
      block(a*2.79,(lo+hi)/2,b*2.79,.75,hi-lo,.75,oak);
      hit(a*2.79,b*2.79,.75,.75,hi,lo>0?lo:-Infinity);
    }
    for(let i=0;i<9;i++){
      const a=2.46+i*.082;
      tube([[a,4.52,2.78],[a+.09*sin(i),3.1+.95*sin(i*8),2.78]],[.096,.009],i%2?grain:edge,4);
      block(0,5.89,(i-4)*.719,6.53,.39,.707,i%3?oak:grain);
    }
    for(const s of sides){
      block(0,5.31,s*2.8,5.1,.82,.52,edge);
      block(s*2.8,5.31,0,.52,.82,5.1,edge);
      for(const h of [5.17,5.49,9.9,11.5])block(s*2.79,h,h<6?3.17:-2.41,.11,.11,.04,edge);
    }
    for(let i=0;i<4;i++)block(0,9.45+i*.68,-2.79,5,.65,.61,i%2?oak:grain);
    hit(0,0,6.53,6.5,6.09,4.89);
    hit(0,-2.79,5,.62,11.83,9.1);
  }else if(id==='euro-sverd'){
    const patina='#46655c',ridge='#729383',shadow='#314941';
    for(const [a,b,h,lean,lobes] of [[-2,.8,8.5,-.7,3],[0,-.65,10,.15,5],[2,.3,8.9,.65,1]]){
      const p=(f,k=0,d=0)=>[a+f*lean+k,h*f,b+d];
      for(const s of sides)for(const q of sides){
        const face=[p(-.04,0,q*.16),p(-.04,s*.37),p(.69,s*.55),p(.69,0,q*.19)];
        quad(...(s*q>0?face:face.reverse()).map(point),s>0?patina:ridge);
      }
      tube([p(.695,-1.35),p(.67),p(.695,1.35)],[.15,.31,.15],shadow);
      rod(p(.68),p(.89),.26,patina);
      for(let i=0;i<11;i++)rod(p(.7+i*.016),p(.705+i*.016),.28,ridge);
      rod(p(.89,-.78),p(.89,.78),.2,shadow);
      for(let j=0;j<lobes;j++){
        const d=(j-(lobes-1)/2)*.32;
        tube([p(.89,d),p(.97-.05*Math.abs(d),d),p(1-.06*Math.abs(d),d)],[.74/lobes,.63/lobes,.05],patina);
      }
      hit(a,b,1,.42,h*.66);
    }
  }else if(id==='euro-metronome'){
    for(const b of sides){
      for(const s of sides){
        const foot=[s*6,.3,b*2],tip=[0,8,b*.94];
        rod(foot,tip,.27,iron);
        rod(foot,[0,3.3,b*1.6],.12,iron);
        block(s*6,.21,b*2,1.5,.53,1.1,dark);
        for(let j=0;j<5;j++)hit(s*(6-1.2*j),b*(2-.21*j),1.5,.8,1.5+1.6*j,j?1.6*j-.5:-Infinity);
      }
      rod([-6,.48,b*2],[6,.48,b*2],.18,iron);
      hit(0,2*b,12,.4,.67);
    }
    rod([0,8,-1.35],[0,8,1.35],.8,iron,14);
    rod([0,8,-1.4],[0,8,1.4],.36,red);
    tube([[-1.7,2.9,0],[0,8,0],[5.6,24.1,0]],[.36,.29,.14],red);
    rod([-1.65,3,0],[-1.17,4.6,0],1.08,dark,12);
    hit(-1.4,0,2.3,2.2,5,2.5);
  }else if(id==='euro-sibelius'){
    // Tapered ranks separated by a walk-through cleft.
    for(let i=0;i<29;i++)for(let j=0;j<4;j++){
      const a=(i-14)*.36,b=1.92*sin(i*.24)+(j-1.5)*.59;
      const foot=i===4||i===21||i===25;
      const lo=foot?-.15:2.48+.49*cos(i*.51)+.32*sin(i+j);
      const hi=6.55+1.36*sin(i*.36)+.58*cos(i*2+j);
      const r=.139+.036*sin(i+j*3);
      tube([[a,lo,b],[a,hi,b]],r,shine,6,dark);
      if(j===3)rod([a,lo+.03,b],[a,lo+.09,b],r+.015,light,6);
      hit(a,b,.34,.37,hi,foot?-Infinity:lo);
    }
    for(const i of [4,21,25])block((i-14)*.36,.08,1.92*sin(i*.24),.6,.2,2.5,iron);
  }else if(id==='euro-berlin'){
    for(const s of sides)for(const q of sides){
      const curve=[[q*1.18,-.15,s*3.6],[q*1.18,3,s*3.6],[q*1.18,4.8,s*3.25],
        [q*1.18,6.15,s*2.38],[q*1.18,6.89,s*1.13],[q*.93+s*.44,7,s*.32],
        [q*.72+s*1.25,6.8,-s*.55]];
      tube(curve,.96,shine,12,iron);
      for(let j=0;j<12;j++){
        const t=tau*j/12;
        tube(curve.map(([a,h,b],i)=>[a+.96*cos(t),h+.94*sin(t)*sin(i*.3),b+s*.94*sin(t)*cos(i*.3)]),.059,j%2?light:steel,4);
      }
      hit(q*1.18,s*3.6,2,2,5.4);
    }
  }else if(id==='euro-ocell'){
    const gold='#ffcb17',blue='#1868b6',black='#191c28',green='#399761';
    const palette=[red,red,blue,green,gold,red,blue,green];
    tube([[0,-.3,0],[0,3,0],[.3,8,0],[.56,12,0],[.31,15,0],[0,17,0]],
      [1.52,1.76,2,1.78,1.5,1.06],(i,j)=>j>=16-i%2&&j<=18?black:palette[(i+Math.floor(j/3))%8],22);
    tube([[1.1,16,0],[-.3,18,.1],[-1.6,19.6,.2]],1.37,(i,j)=>j%6<3?blue:red,16,black);
    tube([[-2.5,21.7,0],[-2,20.2,0],[-.75,19.7,0],[.8,20.3,0],[1.9,22,0]],[.04,.44,.7,.46,.02],gold);
    hit(.21,0,3.64,3.57,16);
  }else if(id==='euro-cadorna'){
    const p=(h,d=0)=>[.24*h+d,h,0];
    tube([p(-.4),p(10),p(13)],[.36,.54,.52],shine);
    for(const s of sides)tube([p(12),p(13.8,s*.9),p(16.8,s*.77),p(17.6)],.39,shine);
    [red,'#149955','#ffcf12'].forEach((c,i)=>{
      const d=(i-1)*.48;
      tube([[-3+d,-.2,1],[-2+d,5,2],[.2+d,11,3],[3.6+d,15,1],[3.6+d,15,-1],
        [1+d,13,-3],[-1+d,6,-2],[-.6+d,0,-1]],.248,c);
      tube(series(28,(_,t)=>[5+(2.8+d)*sin(t*tau*2),.12+3*sin(t*Math.PI)+1.05*sin(t*tau*3),15+2*cos(t*tau)+d]),.25,c);
    });
    for(const [a,b,w,d,h] of [[.35,0,1.45,1,4],[-3,1,1.65,1,4],[-.6,-1,1.5,.84,4],[5,15,6.8,5.4,4]])hit(a,b,w,d,h);
  }else if(id==='euro-zadkine'){
    const bronze='#3e5149',facet='#637369';
    block(0,.72,0,2.9,1.75,2.2,'#706d68');
    hit(0,0,2.9,2.2,1.6);
    for(const s of sides){
      block(s*.58,1.71,.12,.63,.24,.92,bronze);
      tube([[s*.6,1.78,0],[s*.46+.29,2.59,s*.36],[-.2+s*.27,3.54,.08]],[.22,.34,.46],bronze,5);
      tube([[-.33,3.53,.1],[s*.51,4.05,.02],[.14+s*.69,4.8,-.13],[.21,5.34,0]],[.46,.26,.27,.33],s>0?facet:bronze,4);
      const palm=[s*1.06,6.94+s*.18,.06];
      tube([[.13+s*.54,5.1,-.1],[s*1.18,5.92,-.4],palm],[.32,.21,.14],bronze,5);
      for(let j=-2;j<=2;j++)rod(add(palm,[j*.05,0,0]),add(palm,[j*.138,.47-.05*Math.abs(j),j*.046]),.054,facet,4);
    }
    tube([[.2,5.2,0],[.39,5.68,-.17],[.11,6.19,-.4]],[.23,.46,.29],bronze,5);
    rod([.42,5.69,.15],[.37,5.95,.34],.114,facet,4);
    hit(0,0,1.5,1.26,5.36,1.6);
  }else if(id==='euro-plait'){
    const hair=['#4a3029','#613c30','#342322'];
    for(let k=0;k<3;k++){
      for(let j=-2;j<=2;j++){
        const strand=series(33,(_,t)=>{
          const phase=t*13+k*tau/3;
          return [(.74-.51*t)*sin(phase)+j*(.128-.09*t),6.02*t,
            (.36-.21*t)*sin(2*phase)+.028*j*j];
        });
        tube(strand,series(33,(_,t)=>.14-.092*t),hair[(k+j+3)%3],5);
      }
    }
    rod([0,5.76,0],[0,6.04,0],.36,'#241817',12);
    for(let i=-4;i<=4;i++)rod([0,6,0],[.125*i,6.46-.04*Math.abs(i),.12*sin(i)],.1,hair[(i+6)%3],5);
    hit(0,0,2.16,1.12,4.1);
    hit(0,0,1.06,.77,6.5,4.1);
  }else if(id==='euro-knot'){
    block(0,.065,0,1.95,.33,1.12,'#938d86');
    const bend=[[-1.1,.4,0],[-.65,.64,.25],[0,1.32,.35],[.6,1.9,.19],
      [.88,1.86,-.07],[.97,1.42,-.27],[.72,.79,-.44],[.22,.43,-.41],
      [-.26,.4,-.26],[-.75,.78,-.18],[-.96,1.44,-.12],[-.8,1.92,-.13],
      [-.49,2,-.21],[.05,1.47,-.32],[.59,.78,.17],[1.11,.44,.24]];
    tube(bend,.19,(i,j)=>['#65533a','#846944','#ac8a54','#786448','#4f4733','#393d31'][j%6],12,'#57442e');
    hit(0,0,2.34,1.31,2.16);
  }else if(id==='euro-cascade'){
    const tar='#302e30',rim='#504c4b';
    for(let i=0;i<18;i++){
      const angle=2.4*i,a=.67*cos(angle),b=.67*sin(angle),h=.56+.433*i;
      const axis=unit([.54*sin(3*i),1,.48*cos(4*i)]);
      const p=t=>add([a,h,b],axis,t);
      rod(p(-.52),p(.52),.382,tar,10);
      for(const v of [-.5,-.18,.18,.5])rod(p(v-.02),p(v+.02),.404,rim,10);
      const head=[a*1.6,h+.25,b*1.6],waist=[a*1.34,h-.36,b*1.34];
      tube([waist,[a*1.62,h,b*1.62],head],[.12,.19,.065],tar,6);
      rod(head,add(head,[0,.14,0]),.13,tar);
      for(const s of sides){
        const j=angle+s*.62;
        tube([waist,[1.17*cos(j),h-.77,1.17*sin(j)],[.72*cos(j),h-1.21,.72*sin(j)]],.082,tar,5);
        tube([add(head,[0,-.23,0]),[1.19*cos(j),h+.06,1.19*sin(j)],
          [.83*cos(j),h+(i===9?.74:-.44),.83*sin(j)]],.073,tar,5);
      }
    }
    hit(0,0,2.44,2.44,8.5);
  }else if(id==='euro-tamanoir'){
    // Opposing cut plates splay outwards at the feet.
    const plate='#26292c';
    for(const s of sides){
      const contour=[[-3.23,.36,.06],[-1.61,2.22,.28],[-.48,2.77,.4],
        [.95,3.2,.32],[2.02,2.96,.45],[2.78,2.14,.71],[3.22,0,1.43]];
      const under=[[-3.11,.22,.08],[-1.65,1.53,.43],[-.5,1.92,.6],
        [.89,2.27,.58],[1.61,1.99,.69],[1.99,1.24,1.03],[2.17,0,1.43]];
      const v=([a,h,b])=>point([a,h,b*s]);
      function panel(a,b,c,d){
        quad(v(a),v(b),v(c),v(d),plate);
        quad(v(d),v(c),v(b),v(a),plate);
      }
      for(let i=1;i<7;i++)panel(contour[i-1],contour[i],under[i],under[i-1]);
      panel([-1.48,2,.34],[-.31,2.35,.51],[-.54,0,1.28],[-1.79,0,1.27]);
      for(const [a,h,b] of [[-1.3,1.95,.38],[-1,2.1,.42],[-.7,2.2,.49],[1.85,2.38,.62]]){
        rod([a,h,0],[a,h,s*(b+.08)],.066,iron,6);
      }
      hit(-1.1,s*.93,1.31,.86,2.21);
      hit(2.41,s*1.08,1.46,.83,2.24);
    }
    hit(-2.44,0,1.61,.72,1.42);
    hit(.53,0,2.35,1.24,3.16,1.92);
  }else if(id==='euro-rectangles'){
    block(0,1.86,0,.24,3.96,.25,steel);
    block(0,3.82,0,1.19,.16,.2,iron);
    for(const s of sides){
      const yaw=s>0?.49:-.12, edge=.46, trimWidth=.039, trimDepth=.105;
      rod([s*.51,3.77,0],[s*.51,4.12,0],.067,dark);
      block(s*.51,6,0,.95,4,.085,s>0?steel:light,yaw);
      for(const j of sides)block(s*.51+edge*j*cos(yaw),6,-edge*j*sin(yaw),trimWidth,4,trimDepth,light,yaw);
      // Both raised edge strips bound the panel in its local frame.
      if(store)store.add(solid(offset.x+x+s*.51,offset.z+z,edge+trimWidth/2,trimDepth/2,yaw,
        offset.y+y+4,offset.y+y+8,'wall'));
    }
    hit(0,0,.25,.25,3.92);
  }else if(id==='euro-depot'){
    const rust='#754532',cast='#56362d';
    for(let i=0;i<8;i++){
      const t=i*tau/8;
      function part(a,h,r,w,d,b,c){
        block(r*sin(t)+a*cos(t),h,r*cos(t)-a*sin(t),w,d,b,c,t);
      }
      for(const h of [.13,.94,1.79])part(0,h,3.55,2.99,.08,.83,cast);
      for(const r of [3.18,3.91])part(-1.45,.86,r,.066,1.93,.066,rust);
      for(let j=0;j<6;j++){
        const a=j%3-1,h=j<3?.18:.99,H=.31+.16*((i+j)%3),r=3.52;
        part(a,h+H/2,r,.82,H,.47,(i+j)%2?rust:cast);
        part(a,h+H+.084,r,.26,.035,.059,cast);
        for(const s of sides){
          part(a+s*.115,h+H+.04,r,.033,.09,.059,cast);
          part(a+s*.28,h+H/2,r,.041,H+.022,.494,'#432f29');
        }
        if(j<3)hit(r*sin(t)+a*cos(t),r*cos(t)-a*sin(t),1.15,1.15,1.83);
      }
    }
    rod([0,-.18,0],[0,3.18,0],.092,cast);
    tube([[0,3,0],[0,3.42,0],[0,3.5,0]],[.42,.17,.08],rust);
    hit(0,0,.22,.22,3.5);
  }
}
