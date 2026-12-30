import {box as solid} from '../../../mechanics/climb/solids.js';

// Section shapes and bearings are original approximations. Local +z faces the viewer.
export function southern({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const base=ground(x,z),pi=Math.PI,{sin,cos}=Math;
  let yaw=0;
  const point=([a,h,b])=>[x+a*cos(yaw)+b*sin(yaw),base+h,z+b*cos(yaw)-a*sin(yaw)];
  function block(a,h,b,w,H,d,c,r=0){box(...point([a,h,b]),w,H,d,yaw+r,c)}
  function wall(a,b,w,d,h,low=-Infinity,r=0){
    if(!store)return;
    const [X,Y,Z]=point([a,0,b]);
    store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw+r,offset.y+Y+low,offset.y+Y+h,'wall'));
  }
  const face=(a,b,c,d,col)=>quad(point(a),point(b),point(c),point(d),col);
  const fan=(a,b,c,col)=>tri(point(a),point(b),point(c),col);
  const polar=(t,r,h,u=0)=>[sin(t)*r+cos(t)*u,h,cos(t)*r-sin(t)*u];
  // Lathe or loft displaced elliptical sections [height, half width, half depth, east, south].
  function loft(rows,color,n=12,phase=0){
    let prev;
    for(const [h,w,d=w,a=0,b=0] of rows){
      const ring=Array.from({length:n},(_,i)=>{
        const t=phase+i*2*pi/n;
        return [a+w*sin(t),h,b+d*cos(t)];
      });
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        if(prev)face(prev[i],prev[j],ring[j],ring[i],color);
        else fan([a,h,b],ring[j],ring[i],color);
        if(h===rows.at(-1)[0])fan([a,h,b],ring[i],ring[j],color);
      }
      prev=ring;
    }
  }
  // Closed, cambered blades. Each horizontal slice carries a separate inner skin.
  function blade(t,rows,skin,lining,edge,thick){
    let last;
    for(const [h,r,w,bow] of rows){
      const strip=[];
      for(let i=0;i<=8;i++){
        const s=i/4-1,R=r+bow*(1-s*s);
        strip.push([polar(t,R,h,w*s),polar(t,R-thick,h,w*s)]);
        if(!last)continue;
        const [a,b]=last[i],[c,d]=strip[i];
        if(i){
          const [e,f]=last[i-1],[g,k]=strip[i-1];
          face(e,a,c,g,skin);face(b,f,k,d,lining);
          if(h===rows.at(-1)[0])face(g,c,d,k,edge);
        }
        if(i===0)face(a,c,d,b,edge);
        if(i===8)face(b,d,c,a,edge);
      }
      last=strip;
    }
  }
  const ivory='#eee6d5',stone='#bcb3a2',dark='#51473e',gold='#d69b42';
  switch(id){
    case 'southern-floralis':
      loft([[-.3,2.1],[1,2.9],[3,2],[5,2.7]],'#778a96');
      for(let i=0;i<6;i++){
        const t=i*pi/3;
        blade(t,[[2,1.6,.65,.2],[5,3.8,2.4,1],[10,6.4,4.4,2.2],[15,9.6,5.4,2.5],
          [18,12.8,4,1.4],[19.6,15,1.9,.6],[20,16,.08,0]],
          i%2?'#a6bac7':'#bdced6','#d6e4e8','#effaff',.18);
        const [a,,b]=polar(t,1.2,0);
        loft([[4,.24,.24,a,b],[15,.16,.16,a*2,b*2],[16,.45,.45,a*2,b*2],[17,.09,.09,a*2,b*2]],'#d3ae67',8);
      }
      wall(0,0,5.7,5.7,5);
      break;
    case 'southern-lahore':
      for(let i=0;i<4;i++){
        const r=24-3*i;
        loft([[2*i,r],[2*i+1.8,r-.7],[2*i+2,r-.7]],['#867565','#aa9681','#c8b9a1',ivory][i],30);
        for(let j=0;j<12;j++){
          const t=j*pi/6,[a,,b]=polar(t,r/2,0);
          wall(a,b,r*.51,r,2*i+2,-Infinity,t);
        }
      }
      for(let i=0;i<10;i++){
        const t=i*pi/5;
        blade(t,[[8,6,1.7,.5],[11,7.4,2.3,1],[14,9,2.2,.8],[17,11,.09,0]],ivory,stone,'#faf4da',.46);
        const [a,,b]=polar(t,6,0);
        wall(a,b,3.7,2,12,-Infinity,t);
        loft([[9,.52,.52,a,b],[23,.36,.36,a*.65,b*.65],[47,.2,.2,a*.43,b*.43]],ivory,6);
      }
      loft([[8,5.8],[21,3.6],[47,2.44],[50,2.7],[51,4.2],[52,4.2],[52.4,3.3],[59,3.1],[60,3.7],[61,3.7]],'#c5bca8',20);
      loft([[61,2.4],[62,2.4],[63.5,2.9],[65,2.5],[66.5,1],[67,.3],[70,.08]],ivory,20);
      for(let j=0;j<20;j++){
        const t=j*pi/10,[a,,b]=polar(t,3.23,0);
        block(a,55.8,b,.57,5.3,.22,'#595b59',t);
      }
      wall(0,0,10,10,21);
      break;
    case 'southern-revolucion':
      yaw=1.48;
      for(const a of [-15,15])for(const b of [-15,15]){
        block(a,17,b,12,34,12,'#c69e79');
        block(a,2,b,13,4,13,'#9d745b');
        wall(a,b,13,13,34);
        for(let j=-2;j<=2;j++){
          block(a+1.6*j,17,b*1.4,.56,26,.46,stone);
          block(a*1.4,17,b+1.6*j,.46,26,.56,stone);
        }
        // Silhouettes of the four allegorical groups against the drum.
        for(let i=-1;i<=1;i++){
          const u=a+i*2.5,v=b-i*2*Math.sign(a*b),h=39.5-Math.abs(i)*1.8;
          loft([[34,1.8,2,u,v],[h-1,1.65,1.6,u,v],[h,.77,.72,u,v],[h+1,.89,.9,u,v],[h+1.65,.51,.6,u,v]],'#b3987c',8);
        }
      }
      for(let j=0;j<4;j++){
        yaw=1.48+j*pi/2;
        block(0,32,15,19,4,12,'#cca881');
        for(let i=0;i<18;i++){
          const arc=(k,b)=>[9*cos(k*pi/18),21+9*sin(k*pi/18),b];
          for(const b of [9,21]){
            const p=arc(i,b),q=arc(i+1,b);
            face(p,q,[q[0],30,b],[p[0],30,b],'#cfaa87');
          }
          face(arc(i,9),arc(i+1,9),arc(i+1,21),arc(i,21),'#866654');
        }
        block(0,30.6,21,19,.7,.8,ivory);
      }
      wall(0,0,42,42,34,21);
      loft([[33,19],[36,19],[37,18],[41,18],[42,19]],'#b88059',32);
      const dome=[[42,19],[48,18.4],[54,16],[59,12],[63,7],[65,2.8],[67,.9]];
      loft(dome,'#af633c',32);
      for(let i=0;i<32;i++){
        const t=i*pi/16,[a,,b]=polar(t,18,0);
        block(a,39,b,1.4,3.5,.32,dark,t);
        for(let j=1;j<dome.length;j++){
          const [h,r]=dome[j-1],[H,R]=dome[j];
          face(polar(t,r+.1,h,-.13),polar(t,r+.1,h,.13),polar(t,R+.1,H,.13),polar(t,R+.1,H,-.13),gold);
        }
      }
      break;
    case 'southern-mano':
      yaw=1.2;
      loft([[-.6,3,1.6],[2,3.2,1.55],[4.4,3.05,1.3],[5.7,2.7,.93],[6,2.5,.7]],'#b1967d',16);
      // Four unequal knuckles, tapering pads and recessed bands at the joints.
      for(const [a,h,w,s] of [[-2.18,8.4,.63,-.48],[-.79,10.2,.73,-.23],[.67,11,.75,.12],[2.1,10,.68,.42]]){
        const section=(u,r)=>[5+(h-5)*u,w*r,.88*r,a+s*u,.42*u*u];
        loft([[4.4,w*1.15,1,a,0],section(.27,1),section(.32,.92),section(.37,1),
          section(.65,.88),section(.69,.83),section(.76,.87),section(.92,.76),section(.98,.48),section(1,.15)],'#bba08a');
      }
      loft([[.1,1,1,2,.2],[2,1.3,1,2.7,.6],[4,1,.9,3.5,1],[5.8,.8,.8,3.8,1.4],
        [6.4,.56,.6,3.7,1.6],[6.65,.16,.2,3.6,1.7]],'#ac9076');
      wall(0,0,6.2,3.1,5.8);wall(3.4,1,2,2,5);
      break;
    case 'southern-satelite':
      yaw=-.48;
      for(const [a,b,h,c,r] of [[-17,-8,37,'#fbf4df',.4],[-8,7,30,'#edb72c',.1],
        [0,-5,52,'#eeeada',.28],[10,5,45,'#bb3626',-.1],[19,-9,41,'#355689',.23]]){
        loft([[-.5,6,7,a,b],[h,6,7,a,b]],c,3,r);
        wall(a,b,10.6,11,h);
      }
      break;
    case 'southern-maqam':
      for(let i=0;i<3;i++){
        const t=i*2*pi/3;
        blade(t,[[-.3,25,8,2],[9,22,8.5,2.6],[22,16,7.5,3],[38,9,6,2.8],[52,5,5,2],
          [63,4,4.6,1.8],[73,6,4,1.4],[82,9,.24,.2]],'#cfbda2','#a19583',ivory,3.4);
        const [a,,b]=polar(t,24,0);
        wall(a,b,17,7,11,-Infinity,t);
        const [u,,v]=polar(t,28,0);
        block(u,.8,v,4,1.6,3,stone,t);
        for(const side of [-1,1]){
          const [j,,k]=polar(t,28,0,side*.46);
          loft([[1.6,.41,.46,j,k],[4.7,.5,.55,u+side*.22,v]],'#42453b',7);
        }
        loft([[4,.98,.8,u,v],[6.3,1.1,.97,u,v],[6.8,.53,.5,u,v],[7.5,.63,.6,u,v],[7.95,.25,.3,u,v]],'#48483c',9);
        wall(u,v,4,3,7.9,-Infinity,t);
      }
      loft([[55,4.5],[80,4.5],[82.4,5],[90,5],[90.3,5.4],[91,4.7],[94,3],[96,.2]],ivory,24);
      for(let i=0;i<20;i++){
        const t=i*pi/10,[a,,b]=polar(t,5,0);
        block(a,86,b,.75,5,.15,dark,t);
      }
      loft([[0,3],[1,2.7],[1.4,3.1]],dark);wall(0,0,6,6,1.4);
      break;
    case 'southern-savar':
      yaw=1.05;
      for(let i=0;i<7;i++){
        const w=27-3.65*i,h=[8,12,17,23,29,37,45.72][i],b=11-i*3.55;
        for(const s of [-1,1]){
          const a=[0,0,b],k=[s*w,0,b-5],p=[0,h,b-1];
          const back=([u,y,v])=>[u,y,v-.62];
          fan(a,k,p,s>0?'#cbbfb0':'#ede2d0');fan(back(p),back(k),back(a),stone);
          face(k,p,back(p),back(k),ivory);face(p,a,back(a),back(p),stone);
          wall(s*w/2,b-2.5,Math.hypot(w,5),1.6,h,-Infinity,s*Math.atan2(5,w));
        }
      }
      break;
    case 'southern-shaheed':
      yaw=pi;
      for(let i=0;i<5;i++){
        block(0,.1+.2*i,0,34-i,.2,11-i,'#b69583');
        wall(0,0,34-i,11-i,.2*(i+1));
      }
      for(const [a,h,w,b] of [[-13,6,3,2],[-7.8,8,3.5,.8],[0,11,7,0],[7.8,8,3.5,.8],[13,6,3,2]]){
        for(let i=0;i<=10;i++){
          const u=a-w/2+w*i/10,post=i===0||i===10||(!a&&i===5),d=post?.52:.066;
          const c=post?'#faf7ee':'#383534';
          block(u,1+h/2,b,d,h,d,c);
          if(!a){
            const r=d/2;
            for(const s of [-1,1]){
              face([u-r,12,b+s*r],[u+r,12,b+s*r],[u+r,14,b+2+s*r],[u-r,14,b+2+s*r],c);
              face([u+s*r,12,b-r],[u+s*r,12,b+r],[u+s*r,14,b+2+r],[u+s*r,14,b+2-r],c);
            }
          }
        }
        block(a,a?h+1:14,a?b:2,w+.54,.48,.55,ivory);
        wall(a,b,w+.5,.54,h+1);
      }
      for(let i=0;i<40;i++){
        const rim=t=>[4.8*cos(t),6.2+4.8*sin(t),-1.3];
        const u=rim(i*pi/20),v=rim((i+1)*pi/20);
        fan([0,6.2,-1.3],u,v,'#d02630');fan([0,6.2,-1.3],v,u,'#d02630');
      }
      wall(0,-1.3,9,.2,11,1.4);
      break;
    case 'southern-india-gate':{
      yaw=-1.78;
      const red='#b87c59',sand='#ddb38a';
      for(const s of [-1,1]){
        block(s*9,11,0,9,22,13,sand);
        wall(s*9,0,9,13,22);
        for(const [y,w,h,d,c] of [[1,11,2,15,red],[2.5,10,1,14,stone],[6,9.5,.55,13.6,red],[21.6,9.4,.8,13.6,ivory]]){
          block(s*9,y,0,w,h,d,c);
        }
        wall(s*9,0,11,15,2);
        for(const f of [-1,1]){
          block(s*9,13.6,f*6.55,6.8,12,.18,'#c79572');
          for(let i=0;i<14;i++)block(s*9,9+i*.71,f*6.66,5.4,.07,.06,'#aa805f');
        }
      }
      for(let i=0;i<20;i++){
        const p=(j,r,b)=>[r*cos(j*pi/20),22+r*sin(j*pi/20),b];
        const top=(j,b)=>[13.5*cos(j*pi/20),30,b];
        for(const s of [-1,1]){
          const b=s*6.5;
          face(p(i,4.5,b),p(i+1,4.5,b),top(i+1,b),top(i,b),sand);
          face(p(i,4.5,b*1.02),p(i+1,4.5,b*1.02),p(i+1,5.7,b*1.02),p(i,5.7,b*1.02),i%2?'#d09a71':'#e5be94');
        }
        face(p(i,4.5,-6.5),p(i+1,4.5,-6.5),p(i+1,4.5,6.5),p(i,4.5,6.5),red);
      }
      for(const s of [-1,1])block(s*9,26,0,9,8,13,sand);
      wall(0,0,27,13,38,22);
      for(const [y,w,h,d,c] of [[30,29,1,15,red],[31,30,1,16,ivory],[34,26,5,13,sand],
        [37,28,1,15,red],[38,22,1,12,sand],[39,17,1,10,red],[40,13,1,8,sand]])block(0,y,0,w,h,d,c);
      loft([[40.5,2.5],[41,3],[42,4]],red,24);
      break;
    }
    case 'southern-shakarparian':
      yaw=pi;
      for(let i=-3;i<=3;i++){
        const t=pi+i*.73,large=i%2!==0,k=large?1:.53;
        const rows=[[0,19,3,.7],[4,19.5,5,1.2],[10,17,6.6,2.6],[16,13,5.8,2.4],[21,8,3.1,1.2],[23,5,.14,.1]];
        blade(t,rows.map(([h,r,w,b])=>[h*k,19+(r-19)*k,w*k,b*k]),'#ae7052','#b88969','#edc6a1',.85);
        for(let j=-2;j<=2;j++){
          const [u,,v]=polar(t,18.7,0,j*k*1.35);
          block(u,2*k,v,k,3.9*k,.35,j%2?'#986146':'#d09a75',t);
        }
        const [a,,b]=polar(t,19,0);
        wall(a,b,9*k,3,6*k,-Infinity,t);
      }
      loft([[0,6],[.36,6],[.5,5.8]],'#393735',32);
      for(let i=0;i<5;i++)fan([0,.52,0],polar(i*2*pi/5,5,.52),polar((i+2)*2*pi/5,5,.52),gold);
      wall(0,0,10,10,.5);
      break;
  }
}
