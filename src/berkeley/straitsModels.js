import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Original metric studies. Local front (+z) faces the approach. Small features
// exaggerate relief for readability. Water pieces use the bank as eye position.
export function straits({id,x,z,work,outlineOnly},ground,{box,quad,tri,parent},store,offset){
  const {vertices,rgb,indices,base,frame,block:B,oval:ellipsoid,beam:L,disk:D,tube:C,hoop:H,
    path:P,contact:K,post:R,grid:G,face:F,point,grade}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI:pi,atan2,pow}=Math,tau=2*pi,S=[-1,1];
  const [ex,,ez]=work.pose[0];
  frame(0,0,atan2(ex,ez));
  const br='#70513d',hi='#a27b54',pat='#42746a',deep='#342e2c',steel='#b6cbd3',
    glint='#e8f4f4',dark='#536771',stone='#aea99f',ivory='#f4eee1',red='#c33324',gold='#dca746';
  const repeat=(n,f)=>{for(let i=0;i<n;i++)f(i,i*tau/n)};
  // Small facial details and joints need fewer sections than a figure's silhouette.
  function O(x,y,z,w,h,d,c,roll=0,pitch=0,n){
    const r=Math.max(w,h,d);
    ellipsoid(x,y,z,w,h,d,c,roll,pitch,n??(r<.065?6:r<.12?8:r<.18?10:14));
  }
  function head(a,y,b,r,c){
    O(a,y,b,r,.99*r,.94*r,c);
    O(a,y-.43*r,b+.28*r,.77*r,.74*r,.72*r,c);
    O(a,y-.16*r,b+r,.15*r,.28*r,.2*r,c);
    for(const s of S){
      O(a+s*r*.94,y-.15*r,b,r*.18,r*.31,r*.18,c);
      O(a+s*r*.37,y+.03*r,b+.88*r,.23*r,.055*r,.06*r,deep);
    }
  }
  function limb(p,q,t,r,c){
    L(p,q,r,c,r*.77);O(...q,r*.79,r*.79,r*.79,c);L(q,t,r*.77,c,r*.51);
    O(...t,r*.64,r*.78,r*.59,c);
  }
  // Lofts through keyed elliptical cross sections along local X.
  function loft(rows,c,n=16){
    G(rows.length-1,n,(u,v)=>{
      const [a,y,b,h,d]=rows[Math.round(u*(rows.length-1))];
      return [a,y+h*sin(tau*v),b+d*cos(tau*v)];
    },c);
  }
  function plinth(w,h,d,c=stone){
    B(0,h/2-.04,0,w,h+.08,d,c);K(0,0,w,d,h);
  }
  // Skeleton in local metres. Arms end at the supplied task-specific hand points.
  function person(a,b,k,left,right,step=0,seat=0,c=br,y=0){
    const p=(u,h,v)=>[a+u*k,y+(h-seat)*k,b+v*k];
    O(...p(0,1.13,0),.243*k,.39*k,.154*k,c);
    L(p(0,1.12,0),p(0,.79,0),.17*k,c,.222*k);
    L(p(0,1.4,0),p(0,1.55,0),.083*k,c);
    head(...p(0,1.61,.024),.128*k,c);
    O(...p(0,1.69,.001),.138*k,.08*k,.131*k,deep);
    for(const s of S){
      const [u,h,v]=s<0?left:right;
      limb(p(s*.192,1.34,0),p(s*.29+u*.26,1.05+(h-1)*.52,v*.36),p(u,h,v),.083*k,c);
      const f=[a+s*k*.121,y+.08*k,b+k*(s*step+seat)];
      limb(p(s*.112,.86,0),[a+s*k*.13,y+.456*k,b+k*(s*step*.47+seat+.057)],f,.126*k,c);
      O(f[0],f[1]-.016*k,f[2]+.068*k,.078*k,.064*k,.146*k,deep);
    }
  }
  const down=[-.3,.78,.06],rest=[.31,.81,.09];
  switch(id){
    case 'straits-moongate':{
      H(0,1.86,0,1.62,.28,br);
      G(100,12,(u,v)=>{
        const a=tau*u,t=tau*v,r=1.57+(.31+.08*sin(17*a+3*t)+.035*cos(32*a-t))*cos(t);
        return [r*cos(a),1.86+r*sin(a),.36*sin(t)];
      },hi);
      repeat(39,(i,a)=>C(P(7,u=>{
        const t=a+.11*u,r=1.22+.34*u+.06*sin(i);
        return [r*cos(t),1.86+r*sin(t),.12+.25*sin(u*pi*.6)];
      }),.028,br));
      K(0,0,2,.65,.64);
      for(const s of S)K(1.52*s,0,.58,.68,3.3);
      K(0,0,2.5,.65,3.8,0,3);
      for(const s of S)K(s*.96,0,.46,.66,1.07);
      break;
    }
    case 'straits-planet':{
      const c=ivory;
      loft([[-2.7,1.55,0,.05,.1],[-2,1.64,0,.76,1],[-.7,1.75,0,.97,1.02],[.42,1.72,0,.81,.86],[1.22,1.52,0,.96,1.14],[2,1.6,0,.3,.5]],c);
      O(-3.25,1.8,0,1.24,1.18,1.1,c);
      O(-2.95,2.24,.5,.88,.63,.68,c);
      O(-3.04,2.84,.49,.18,.15,.17,c);
      O(-3.4,1.86,1.05,.27,.31,.11,c);
      C([[-3.46,2.63,.69],[-3.3,2.64,.8],[-3.12,2.65,.85]],.027,stone);
      limb([-1.72,1.78, .68],[-1.55,.94,1.26],[-1.01,.25,1.33],.49,c);
      O(-.84,.13,1.37,.52,.16,.35,c);
      repeat(5,i=>L([-.85,.13,1.13+i*.12],[-.26,.09,1.08+i*.15],.082,c,.057));
      limb([-1.7,1.9,-.61],[-2.41,2.27,-1.25],[-3.5,2.26,-1.1],.45,c);
      for(const s of S){
        limb([1.1,1.6,s*.52],[2.42,1.91+s*.43,s*.92],[3.86,1.37+s*.25,s*.71],.7,c);
        O(4,1.6+s*.25,s*.71,.41,.64,.29,c,-.42);
        repeat(5,i=>O(4.23,2.07+s*.25,.51*s+i*.095*s,.13,.15,.09,c));
      }
      K(-.91,1.3,1.18,.72,1.1);K(0,0,8.65,2.2,2.98,0,.62);
      break;
    }
    case 'straits-bull':{
      loft([[-1.24,1.22,0,.12,.16],[-1,1.28,0,.58,.51],[-.5,1.28,0,.55,.5],[.24,1.33,0,.69,.59],[.7,1.49,0,.72,.57],[1.21,1.36,0,.32,.28]],br);
      O(1.24,1.28,.12,.49,.52,.41,br,.35);
      O(1.61,1,.19,.28,.2,.32,deep);
      for(const s of S){
        O(1.38,1.41,.12+s*.35,.065,.05,.04,gold);
        C([[1.28,1.58,.12+s*.26],[1.37,1.68,.12+s*.58],[1.69,1.88,.12+s*.71]],.074,hi);
        L([1.69,1.88,.12+s*.71],[1.83,2,.12+s*.7],.075,hi,.003);
        for(const t of S){
          const a=t*.81,b=.35*s,f=a+s*.19;
          O(a,1.07,b,.29,.53,.24,br);
          limb([a,1.12,b],[a-t*.17,.55,b],[f,.12,b],.19,br);
          B(f,.085,b,.24,.18,.19,deep);
        }
      }
      C([[-1,1.68,0],[-1.38,1.39,.11],[-1.47,.86,.35],[-1.73,.78,.29]],.045,br);
      O(-1.74,.73,.28,.1,.18,.07,deep,-.5);K(0,0,2.45,1.12,2.1);
      break;
    }
    case 'straits-riders':{
      for(const s of S){
        const a=s*3.3,b=s*1.28,y=2.88+.24*s,c=s<0?'#148fd3':red;
        L([a,0,b],[a,y,b],.12,dark);R(a,b,.2,y);
        O(a,y,b,.46,.45,.88,steel);
        repeat(9,i=>O(a,y+.04*i,b-.8-i*.36,.22-i*.012,.2-i*.012,.25,dark,0,0,8));
        for(const t of S){
          O(a+t*.27,y,b+.91,.32,.35,.32,c);
          O(a+t*.29,y+.14,b+1.18,.09,.08,.07,gold);
          for(const j of S){
            const wing=(u,v)=>[a+t*(.16+2.78*u),y+.44*u+.1*sin(pi*u),b+j*(.16+.74*u)+v*.42*sin(pi*u)];
            G(12,2,(u,v)=>wing(u,2*v-1),j===1?'#85bfc9':'#cfad69');
            for(const h of S)C(P(13,(_,i)=>wing(i/12,h)),.036,steel,false,5,13);
            repeat(8,i=>L(wing(.1*i+.1,-1),wing(.1*i+.2,1),.021,dark,.021,5));
          }
          limb([a+t*.21,y+.5,b],[a+t*.48,y+.18,b+.26],[a+t*.51,y-.42,b],.16,br);
          limb([a+t*.23,y+1.17,b],[a+t*.39,y+.96,b+.5],[a+t*.24,y+.53,b+.81],.11,br);
        }
        O(a,y+.84,b,.32,.56,.27,br);head(a,y+1.63,b,.31,br);
        K(a,b,5.9,2.7,y+.55,0,y-.35);
      }
      break;
    }
    case 'straits-kingfishers':{
      for(const j of [-1,0,1]){
        const a=3.85*j,y=j?2.4+j*.44:4.36,b=j?0:-1;
        L([a,0,b],[a,y-.43,b],j?.17:.07,dark);R(a,b,.23,y);
        O(a,y,b,.58,.98,.64,dark,0,j?.3:1.1);
        O(a,y,b+.34,.51,.81,.48,glint,0,.32);
        O(a,y+.72,b+.46,.61,.57,.65,steel);
        L([a,y+.66,b+.86],[a-.58,y+.55,b+2.46],.21,dark,.008);
        for(const s of S){
          O(a+.41*s,y+.81,b+.89,.117,.13,.1,deep);
          repeat(9,i=>{
            const p=[a+s*.36,y+.38,b+.22-i*.08];
            L(p,[a+s*(j?.54:2.65-i*.085),y+(j?-1.02:.91)-i*.068,b-.42-i*.14],.165,i%2?steel:dark,.028);
          });
        }
        K(a,b,1.11,1.3,y+1.2,0,y-1.1);
      }
      break;
    }
    case 'straits-blooms':{
      repeat(12,(i,t)=>{
        const a=3.86*cos(t),b=1.55*sin(t),h=1.5+(i*7%12)*.134;
        C([[a,0,b],[a+.12,h*.48,b+.09],[a,h-.4,b]],.047,dark);
        repeat(5,(_,v)=>O(a+.19*cos(v),h-.34,b+.19*sin(v),.145,.37,.15,steel,-.54*cos(v),.54*sin(v),8));
        O(a,h-.35,b,.116,.21,.12,glint,0,0,7);R(a,b,.23,h);
        if(i===2||i===7){
          L([a-.32,h+.08,b],[a+.32,h+.08,b],.045,dark);
          for(const s of S)for(const j of S)O(a+s*.08,h+.1,b+j*.21,.066,.026,.24,glint,0,0,7);
        }
      });
      break;
    }
    case 'straits-fiore':{
      const rust='#994e31';
      plinth(1.45,.19,1.12,deep);
      O(0,1.38,0,.82,1.29,.63,rust);O(0,1.12,.61,.1,.43,.14,br);
      for(const s of S)C([[s*.08,1.39,.63],[s*.3,1.43,.6],[s*.58,1.53,.46]],.04,deep);
      repeat(15,(i,t)=>{
        const a=1.56*sin(t),h=3+.89*cos(t),b=.36*sin(3*t);
        C([[0,2,0],[a*.65,2.27,b],[a,h,b]],.054,br);
        repeat(5,(_,q)=>O(a+.23*cos(q),h+.23*sin(q),b,.24,.111,.052,i%3?rust:hi,q,0,7));
        O(a,h,b+.05,.145,.14,.084,br,0,0,7);
      });K(0,0,1.52,1.24,2.6);K(0,0,3.81,1.1,4.3,0,2.17);
      break;
    }
    case 'straits-seashell':{
      plinth(1.6,.54,1.39,deep);
      O(0,1.57,0,.81,1.14,.61,pat);L([0,1.71,.55],[0,1.23,.75],.06,br,.12);
      O(0,1.02,.55,.18,.037,.05,br);
      G(72,18,(u,v)=>{
        const t=u*2.7*pi,r=(.14+1.48*u)*(1+.046*sin(51*t));
        return [r*cos(t),2.7+.83*r*sin(t),.86*cos(v*pi)+.08*cos(t)];
      },hi);
      for(const s of S)C(P(64,u=>[(.14+1.48*u)*cos(2.7*pi*u),2.7+.83*(.14+1.48*u)*sin(2.7*pi*u),s*.86+.08*cos(u*2.7*pi)]),.081,br);
      K(0,0,1.57,1.22,2.25);K(0,0,2.92,1.77,4,0,1.86);
      break;
    }
    case 'straits-rea':{
      loft([[-1.81,.07,.5,.01,.01],[-1.42,.12,.12,.085,.09],[-.92,.18,-.09,.14,.16],[-.33,.25,0,.23,.37],[.4,.25,0,.23,.39],[.76,.29,0,.17,.24],[1,.32,0,.21,.27],[1.61,.25,0,.109,.15],[1.78,.27,0,.02,.05]],br);
      for(const s of S){
        for(const t of S)limb([.49*t,.28,.21*s],[.5*t,.14,.51*s],[.71*t,.05,.53*s],.113,br);
        O(1,.465,.15*s,.13,.115,.109,hi);O(1.06,.49,.228*s,.043,.04,.037,deep);
        L([1,.29,.26*s],[1.74,.24,.093*s],.015,deep);
        repeat(10,i=>L([1+i*.066,.29,.26*s-i*s*.014],[1+i*.066,.224,.26*s-i*s*.014],.024,ivory,.002));
        repeat(17,i=>B(-1.25+.126*i,.21+.28*sin(i*.15),s*.112,.1,.11,.075,hi,0,.45));
      }
      K(.31,0,2.68,.85,.52);K(-1.35,.16,.79,.54,.23);
      break;
    }
    case 'straits-hibo':{
      O(-.38,.82,0,1.34,.69,.72,br);
      O(.83,.96,0,.72,.53,.57,br);
      O(1.31,.67,0,.58,.37,.59,hi);
      O(1.29,.48,0,.58,.21,.55,br);
      for(const s of S){
        for(const a of [-1.09,.46]){
          L([a,.02,.43*s],[a,.72,.4*s],.19,br,.26);
          repeat(3,i=>O(a+.14,.079,.45*s+.088*(i-1),.079,.063,.05,hi));
        }
        O(.58,1.43,s*.42,.09,.15,.117,br,.4);
        O(1.03,1.31,s*.34,.14,.125,.14,hi);O(1.1,1.33,s*.43,.063,.059,.055,deep);
        O(1.68,.91,s*.24,.087,.046,.066,deep);
      }
      C([[1,.51,.51],[1.74,.51,.36],[1.88,.52,0],[1.74,.51,-.36],[1,.51,-.51]],.021,deep);
      K(-.41,0,2.56,1.34,1.5);K(1.21,0,1.32,1.06,1.4);
      break;
    }
    case 'straits-genestream':{
      D(0,0,0,.07,2,dark);
      repeat(12,(i,t)=>{
        const c=['#c47142','#49938c','#d8af63','#678484'][i%4];
        const petal=(u,v)=>{const a=t+v*.23*pow(sin(pi*u),.63),r=1.64-.78*u*u;return [r*cos(a),.07+2.92*u,r*sin(a)]};
        G(10,4,(u,v)=>petal(u,2*v-1),c);
        for(const s of S)C(P(12,(_,j)=>petal(j/11,s)),.026,steel,false,5,12);
        C(P(10,u=>petal(u,0)),.022,ivory,false,5,11);
        repeat(4,j=>{for(const s of S)L(petal(.22+j*.14,0),petal(.33+j*.14,s*.81),.021,gold,.021,5)});
        L([0,.084,0],petal(0,0),.036,c);
        R(1.49*cos(t),1.49*sin(t),.32,2.9);
      });
      break;
    }
    case 'straits-merlion':{
      D(0,0,-.2,.55,2.38,steel,2.16);
      repeat(11,(i,t)=>O(1.76*cos(t),.69,1.76*sin(t),.61,.51,.61,glint,0,0,9));
      G(32,16,(u,v)=>{
        const r=1.46-.45*sin(pi*v);
        return [r*cos(u*tau),.55+5.26*v,r*sin(u*tau)+.72*v-.49];
      },ivory);
      repeat(7,i=>repeat(10,(j,t)=>{
        const a=t+i*.31,v=.08+i*.118,r=1.44-.45*sin(pi*v);
        O(r*cos(a),.55+5.26*v,r*sin(a)+.72*v-.49,.42,.51,.42,glint,0,0,8);
      }));
      for(const s of S){
        O(s*1.28,1.54,-1.59,.68,1.69,.39,ivory,-s*.69);
        O(s*1.15,7.94,.16,.52,.61,.37,ivory);
        repeat(6,i=>C([[s*.52,8.05-i*.46,.94],[s*1.43,7.5-i*.45,.13],[s*1.69,7.12-i*.44,-.87],[s*1.24,6.53-i*.44,-1.36]],.355,i%2?ivory:glint));
      }
      O(0,6.59,.1,1.64,1.98,1.63,ivory);
      O(0,5.54,1.62,1.07,.63,.69,ivory);
      O(0,5.89,2.07,.68,.54,.31,deep);
      for(const s of S){
        O(.67*s,7.07,1.53,.26,.24,.17,red);
        O(.53*s,6.49,1.91,.73,.52,.64,glint);
        O(.73*s,7.43,1.4,.68,.18,.28,glint,s*.29);
      }
      O(0,6.83,2.31,.49,.24,.29,stone);
      C([[0,5.98,2.3],[0,5.9,3.3],[0,5.12,5.6],[0,3.41,7.9],[0,0,10.4]],.17,'#a3dbeb');
      R(0,0,2.41,8.6);K(0,1.72,2.16,1.41,6.79,0,4.91);
      break;
    }
    case 'straits-hours':{
      for(const [a,b,r] of [[-3,.24,.78],[-1.52,-1.09,.97],[.29,.35,1.09],[2.09,-1,.91],[3.18,.71,.71]]){
        O(a,r-.04,b,r,r,r,steel,0,0,26);
        O(a,r,b+.97*r,.21*r,.21*r,.05,dark);
        H(a,r,b+r,.205*r,.022,glint);
        repeat(5,i=>B(a,r+(i-2)*.06*r,b+r+.015,.273*r,.013,.02,steel));
        R(a,b,r,r*2);
      }
      break;
    }
    case 'straits-chuan':{
      plinth(2.5,.34,1.18,dark);
      function stroke(points){for(let i=1;i<points.length;i++)L(points[i-1].slice(0,3),points[i].slice(0,3),points[i-1][3],br,points[i][3],6)}
      stroke([[-1,.31,0,.2],[-.42,1.14,.06,.3],[-.26,2.66,0,.15],[-.66,3.83,.12,.025]]);
      stroke([[-1.24,2.1,.1,.036],[-.84,2.52,.08,.16],[.41,2.25,.12,.18],[1.29,3.03,0,.025]]);
      stroke([[.72,3.64,0,.035],[.52,2.86,0,.11],[.72,1.28,.13,.24],[.14,.39,0,.12]]);
      C([[-1.18,1.45,0],[-.28,1.86,.05],[.28,1.56,0],[.1,.91,.08]],.115,hi);
      K(0,0,1.87,.58,3.41);
      break;
    }
    case 'straits-rising-moon':{
      repeat(22,i=>{
        const t=(i/21-.5)*pi*1.12,a=3.18*sin(t),b=-2.3*cos(t),h=.31+1.61*cos(t*.85);
        B(a,h/2,b,.54,h,.34,'#96452e',-t);
        R(a,b,.32,h);
      });
      repeat(5,(i,t)=>{
        const a=1.55*cos(t),b=.75+sin(t),h=.65+.21*sin(3*t);
        O(a,h*.42,b,.68,h*.64,.57,stone,t,0,7);
        const pt=j=>[a+.49*sin(j*pi*.4),h+.1,b+.49*cos(j*pi*.4)];
        repeat(5,j=>F([[a,h+.1,b],pt(j),pt(j+2)],ivory));R(a,b,.62,h+.1);
      });
      break;
    }
    case 'straits-seeds':{
      repeat(4,i=>{
        const a=(i-1.5)*1.97,b=.46*sin(i*4),h=.56+.081*i;
        for(const s of S)O(a+s*.315,h-.06,b,.49,h,.76,i%2?stone:dark,s*(.1+i*.083),.21);
        C([[a,h*.64,b+.7],[a,h*1.58,b+.48],[a,h*1.82,b],[a,h*1.53,b-.53]],.056,deep);
        R(a,b,.8,h*2);
      });
      break;
    }
    case 'straits-family':{
      [-2,-1,0,1,2].forEach((a,i)=>{
        const h=[1.39,2.43,1.14,2.1,1.57][i],b=.32*cos(i*3);
        O(a,h*.45,b,.47,h*.52,.41,pat,a*.09);
        O(a-.08*a,h,b,.298,.325,.292,pat);
        for(const s of S)C([[a,h*.77,b],[a+s*.44,h*.6,b+.09],[a+s*.48,h*.49,b+.31]],.084,br);
        R(a,b,.47,h+.33);
      });
      break;
    }
    case 'straits-explorer':{
      // Keep the cap level and bury the downhill edge of the plinth.
      let foot=0;
      repeat(16,(_,t)=>{foot=Math.min(foot,grade(1.39*cos(t),1.39*sin(t))-.02)});
      D(0,0,foot,.22-foot,1.39,stone);
      L([0,.2,0],[0,5.87,0],.142,steel);
      for(const [a,y,r] of [[0,1.29,1.12],[.26,3.16,.82],[-.14,4.54,.63],[.06,5.55,.44],[.1,6.12,.19]]){
        O(a,y,0,r,r,r,y>5?gold:dark);
        H(a,y,0,r,.035,steel,1.17,.31);
        H(a,y,0,r,.021,gold,.36,1.02);
      }
      R(0,0,1.22,6.3);
      break;
    }
    case 'straits-tonnes':{
      repeat(6,(i,t)=>{
        const a=2.75*cos(t),b=2*sin(t),h=2.14+.28*cos(t*2);
        B(a,h/2-.05,b,1.35,h+.1,.51,i%2?stone:'#92897b',-t+.2);
        repeat(8,j=>{
          const rise=.015+.055*cos(j*7+i);
          if(rise>0)B(a+(j-3.5)*.15*cos(t-.2),h+rise/2-.005,b+(j-3.5)*.15*sin(t-.2),.149,rise+.01,.50,stone,.2-t);
        });
        K(a,b,1.4,.56,h,.2-t);
      });
      break;
    }
    case 'straits-red-dot':{
      D(0,0,0,.42,.73,dark);
      repeat(8,(i,t)=>{
        G(14,8,(u,v)=>{
          const r=.14+1.89*u,q=t+.5*(v-.5)*2*sin(pi*u);
          return [r*cos(q),.41+u*u*(1.72+.26*sin(3*t))+.21*cos(tau*v)*sin(pi*u),r*sin(q)];
        },i%2?steel:glint);
      });
      O(0,.91,0,.71,.64,.71,red);R(0,0,1.7,1.66);
      break;
    }
    case 'straits-pedas':{
      G(28,32,(u,v)=>{
        const r=.04+.58*pow(sin(pi*v),.69)*(.41+v),a=tau*u;
        return [.39*cos(v*pi*1.54)+r*cos(a),.06+3.17*v,r*sin(a)+.07*sin(3*a)*r];
      },'#ad3322');
      C([[.04,3,0],[.23,3.41,.06],[.62,3.68,0],[.51,3.84,0]],.092,pat);
      repeat(6,(_,t)=>L([.15,3.26,0],[.34*cos(t),2.98,.32*sin(t)],.12,pat,.012));
      D(0,0,0,.12,.64,deep);R(-.18,0,.88,3.3);
      break;
    }
    case 'straits-first-generation':{
      repeat(5,i=>{
        const a=i*.86-1.72,y=[.82,.96,1.21,1.18,.78][i],t=[.18,-.24,.44,.83,1.72][i],b=.54-i*.26;
        const p=(u,h,v)=>[a+u,y+h*cos(t)+v*sin(t),b-h*sin(t)+v*cos(t)];
        O(...p(0,.14,0),.17,.34,.115,br,0,-t);head(...p(0,.55,0),.11,br);
        for(const s of S){
          limb(p(s*.11,-.09,0),p(s*.12,-.44,-.17),i<2?[a+s*.13,.065,b+.14*s]:p(s*.14,-.72,.15+s*.12),.093,br);
          limb(p(s*.15,.31,0),p(s*.28,.28+i*.058,.09*s),p(s*(.42-.06*i),.09+i*.16,.22*s),.061,br);
        }
        R(a,b,.29,y+.52);
      });
      break;
    }
    case 'straits-river-merchants':{
      person(-3,0,1,down,[.54,1.16,.18]);person(-2.21,-.14,1.06,[-.32,1.33,.24],[.42,1.14,.28]);
      person(-1.39,.1,.99,[-.45,1,.31],rest);B(-2.21,1.82,-.13,.38,.044,.39,deep);
      B(1.79,.74,0,1.67,.12,1.14,br);
      for(const s of S){
        H(1.79,.51,s*.62,.49,.055,deep);
        repeat(10,(_,t)=>L([1.79,.51,s*.62],[1.79+.49*sin(t),.51+.49*cos(t),s*.62],.02,hi));
        L([1.6,.77,s*.42],[3.67,.49,s*.42],.054,br);
      }
      repeat(6,i=>O(1.4+.69*(i%2),.99+.31*Math.floor(i/2),0,.38,.21,.51,hi,.08*sin(i)));
      person(.47,.24,.98,[-.13,1.62,.04],[.4,1.48,.04],.23);O(.46,1.69,.07,.53,.22,.22,hi);
      person(-.24,-.43,.92,down,[.45,1.14,.27],-.22);
      K(-2.22,0,2.26,.81,1.81);K(.94,0,2.98,1.36,1.7);K(3.11,0,1.18,1,.73);
      break;
    }
    case 'straits-chettiars':{
      B(-1.48,.03,0,1.6,.06,1.42,hi);
      O(-1.47,.27,-.13,.32,.18,.21,br);
      O(-1.47,.55,-.13,.228,.37,.169,br);head(-1.47,1,-.09,.135,br);
      for(const s of S){
        limb([-1.47,.24,-.1],[-1.47+s*.44,.14,.13],[-1.47-s*.19,.11,.22],.13,br);
        limb([-1.47+s*.18,.76,-.08],[-1.47+s*.29,.49,.11],[-1.47+s*.16,.4,.47],.083,br);
      }
      B(-1.47,.22,.53,.98,.38,.38,deep);B(-1.47,.43,.53,.52,.024,.28,hi);
      person(.02,-.11,.97,[-.24,1.1,.35],[.15,1.16,.38]);
      C([[.02,1.6,-.21],[.05,1.24,-.34],[.23,.88,-.21]],.037,deep);
      B(.02,1.08,.28,.56,.071,.29,hi);
      person(1.48,0,1.04,[-.34,1.57,.13],[.36,1.03,.32],.2);
      B(1.48,1.22,.17,.09,.4,.04,deep);K(-1.47,0,1.26,1.38,1.14);R(0,0,.48,1.7);R(1.49,0,.49,1.82);
      break;
    }
    case 'straits-emporium':{
      // Keep each bronze and its load rigid above the knees on the sloped bank.
      const yaw=atan2(ex,ez),c=cos(yaw),s=sin(yaw);
      let first=vertices.length;
      function settle(a,b,k,step=0){
        const sole=t=>grade(a+t*.121*k,b+t*k*step)+.008*k;
        const left=sole(-1),right=sole(1),rise=(left+right)/2;
        for(let j=first;j<vertices.length;j+=3){
          const side=vertices[j]*c-vertices[j+2]*s-a;
          const blend=Math.min(1,Math.max(0,(.46*k-vertices[j+1])/(.31*k)));
          vertices[j+1]+=rise+blend*((side<0?left:right)-rise);
        }
        first=vertices.length;
        return rise;
      }
      person(-1.86,.1,1.04,down,[.49,1.17,.31]);
      const trader=settle(-1.86,.1,1.04);
      person(-.92,0,1,[-.32,1,.32],[.32,1,.32]);
      for(const s of S)B(-.92,1.1+s*.175,.34,.66,.046,.06,br);
      repeat(9,i=>{
        const a=-1.21+.072*i;
        L([a,.94,.34],[a,1.26,.34],.012,hi);
        repeat(4,j=>O(a,.98+.048*j+.05*sin(i),.34,.029,.022,.029,deep));
      });
      const counter=settle(-.92,0,1);
      person(.54,.08,.94,[-.41,1.47,.04],[.29,1.48,.04],.22);
      L([-.24,1.39,.09],[1.34,1.39,.09],.039,hi);
      for(const a of [-.19,1.29]){
        L([a,.64,.09],[a,1.4,.09],.019,br);O(a,.49,.09,.31,.24,.26,br);
      }
      const porter=settle(.54,.08,.94,.22);
      person(1.98,-.43,.96,[-.21,1.51,.11],[.21,1.51,.11]);O(1.98,1.75,-.41,.46,.22,.29,hi);
      const carrier=settle(1.98,-.43,.96);
      K(-1.38,0,1.61,.9,Math.max(1.84+trader,1.78+counter));
      K(.84,0,3.03,1.44,Math.max(1.67+porter,1.97+carrier));
      break;
    }
    case 'straits-makan-angin':{
      person(-2.11,0,.66,[-.53,1.21,.18],[.6,1.52,.04],.33);
      person(-1.36,0,.99,[-.39,1.02,.04],[.38,.88,.05],-.19);
      person(-.46,.11,.61,[-.76,1.31,0],[.52,1.72,.03],.24);
      person(.42,-.07,1.02,[-.53,1.13,.18],rest,.19);
      person(1.56,.12,.73,down,[.64,1.47,.02],-.38);
      O(-1.09,.63,.1,.19,.24,.11,hi);
      C([[-1.23,.7,.1],[-1.04,.97,.1],[-.93,.68,.1]],.021,br);
      for(const a of [-2.11,-1.36,-.46,.42,1.56])R(a,0,.345,a===-.46?1.12:1.78);
      break;
    }
    case 'straits-visit':{
      // The photograph happens across the forecourt. Keep the model in
      // the museum frame when the inspection camera moves off axis.
      frame(0,0,work.yaw??pi/3);
      person(-.47,.03,.98,[-.33,.84,.09],[.45,.855,.09],.12);
      person(.275,0,.63,[-.475,1.328,.193],[.38,1.99,-.248],.31);
      // Seat the shoes on the sloping forecourt. Fade the local slope
      // out below the joined hands and leave the balcony on its own datum.
      const dx=ground(x+.5,z)-ground(x-.5,z),dz=ground(x,z+.5)-ground(x,z-.5);
      for(let i=0;i<vertices.length;i+=3){
        const y=vertices[i+1];
        if(y<.45){
          const rise=dx*vertices[i]+dz*vertices[i+2];
          vertices[i+1]+=Math.max(-.15,Math.min(.15,rise))*Math.min(1,(.45-y)/.32);
        }
      }
      L([-.81,grade(-.81,.284),.284],[-.795,.855,.118],.022,deep);
      L([.275,.28,0],[.275,.61,0],.175,br,.105);
      O(.275,1.031,-.052,.116,.112,.091,deep);
      R(-.47,.03,.39,1.67);R(.275,0,.31,1.23);
      // One bay of balustrade, backed into the footprint of way 127348526.
      // The public walkway underneath remains open.
      const u=-2.47,v=-12.17,h=4.91;
      const trim=0xe3dbcb,railing=0xd6c6af;
      B(u,h-.139,v-.151,3.98,.28,1.87,trim);
      B(u,h-.291,v-.151,3.91,.096,1.815,railing);
      B(u,h+.073,v+.553,3.79,.146,.216,trim);
      B(u,h+.869,v+.553,3.95,.134,.249,ivory);
      for(const s of S){
        B(u+1.874*s,h+.45,v+.553,.242,.91,.25,trim);
        B(u+1.874*s,h+.94,v+.553,.302,.103,.313,ivory);
        B(u+1.874*s,h+.876,v-.173,.197,.105,1.51,trim);
        L([u+1.49*s,h-.293,v+.431],[u+1.49*s,h-1.16,v-.796],.19,trim,.123,6);
        for(let i=1;i<5;i++)B(u+1.874*s,h+.415,v+.55-.254*i,.106,.848,.103,trim);
      }
      for(let i=-7;i<=7;i++){
        const a=u+i*.225,z=v+.553;
        D(a,z,h+.126,.185,.079,railing,.054,7);
        D(a,z,h+.31,.191,.054,trim,.083,7);
        D(a,z,h+.50,.31,.081,ivory,.046,7);
      }
      person(u,v,.94,[-.42,1.92,.24],[.185,1.31,.316],0,0,br,h);
      L([u,h+.368,v],[u,h+.885,v],.259,br,.165,12);
      for(let i=0;i<3;i++)for(let j=-3;j<=3;j++){
        const t=j*.453+(i%2)*.192,r=.246-i*.029;
        O(u+r*sin(t),h+.467+i*.139,v+r*cos(t),.018,.019,.018,hi,0,0,5);
      }
      B(u+.09,h+1.222,v+.326,.223,.143,.11,deep);
      L([u+.081,h+1.225,v+.35],[u+.081,h+1.218,v+.439],.062,hi,.048,10);
      K(u,v-.151,3.98,1.87,h,0,h-.34);
      K(u,v+.553,3.95,.24,h+.953,0,h);
      K(u,v,.74,.623,h+1.677,0,h);
      break;
    }
    case 'straits-procession':{
      const yaw=atan2(ex,ez),c=cos(yaw),s=sin(yaw);
      for(const a of [-1.18,0,1.18]){
        const first=vertices.length,step=a?-.24:.25;
        const sole=t=>grade(a+t*.121*.95,.95*(t*step+.068));
        const left=sole(-1),right=sole(1),rise=(left+right)/2;
        person(a,0,.95,[-.12,1.07,.36],[.21,1.43,.31],step);
        L([a-.12,.61,.32],[a+.28,2.94,.32],.028,hi);
        L([a-.3,2.77,.32],[a+.72,2.77,.32],.028,hi);
        if(a)G(8,5,(u,v)=>[a-.29+.91*u,2.76-v*.76,.36+.09*sin(u*tau+v)],pat);
        else{
          O(.59,2.29,.31,.264,.38,.23,hi);
          repeat(5,i=>H(.59,2.07+i*.105,.31,.25-.019*(i-2)**2,.016,br,pi/2));
          L([.59,1.79,.31],[.59,2.77,.31],.026,br);
        }
        // Fit each shoe to the slope while keeping the carried assembly rigid.
        for(let j=first;j<vertices.length;j+=3){
          const side=vertices[j]*c-vertices[j+2]*s-a;
          const blend=Math.min(1,Math.max(0,(.46-vertices[j+1])/.31));
          vertices[j+1]+=rise+blend*((side<0?left:right)-rise);
        }
        R(a,.09,.44,2.81+rise);
      }
      break;
    }
    case 'straits-settlers':{
      const yaw=atan2(ex,ez),c=cos(yaw),s=sin(yaw);
      for(const a of [-.71,.43]){
        const b=a<0?.11:-.11,k=a<0?1:.98,step=a<0?-.19:.12;
        // Seat each rounded ankle just below grade and blend into the shins.
        const sole=t=>grade(a+t*.121*k,b+k*(t*step+.068))+.014*k;
        const left=sole(-1),right=sole(1),rise=(left+right)/2,first=vertices.length;
        if(a<0)person(a,b,k,[-.32,1.04,.31],[.42,1.22,.24],step);
        else person(a,b,k,[-.36,1.11,.38],[.36,.89,.21],step);
        L([a,.31,b],[a,.91,b],.269,br,.195);
        repeat(5,i=>B(a+(i-2)*.067,.59,b+.214,.021,.56,.034,hi,0,.03*i));
        for(const s of S)O(a,1.69,b,.188,.097,.162,hi,s*.23);
        for(let j=first;j<vertices.length;j+=3){
          const side=vertices[j]*c-vertices[j+2]*s-a;
          const blend=Math.min(1,Math.max(0,(.46-vertices[j+1])/.31));
          vertices[j+1]+=rise+blend*((side<0?left:right)-rise);
        }
        R(a,b,.4,1.8+rise);
      }
      O(1.09,.24,.04,.31,.29,.29,br);R(1.09,.04,.3,.51);
      break;
    }
    case 'straits-samsui-women':{
      repeat(3,i=>{
        const a=(i-1)*1.2,b=i===1?.31:-.12;
        // Keep each carving upright and blend the two sole heights into the shins.
        const yaw=atan2(ex,ez),c=cos(yaw),s=sin(yaw);
        const first=vertices.length,step=i===1?.2:-.19;
        const sole=s=>grade(a+s*.121*.95,b+.95*(s*step+.068));
        const left=sole(-1),right=sole(1),rise=(left+right)/2;
        person(a,b,.95,[-.21,1.25,.19],[.21,1.27,.2],step,0,stone);
        B(a,1.16,b-.33,.61,.81,.39,'#918778',0,.07,.15);
        B(a,1.67,b,.49,.17,.52,stone,.14,-.13);
        F([[a-.29,1.74,b+.24],[a+.32,1.8,b+.23],[a+.27,1.33,b-.36],[a-.24,1.39,b-.32]],stone);
        for(const s of S)C([[a+.19*s,1.22,b+.19],[a+.18*s,1.46,b],[a+.24*s,1.37,b-.47]],.038,dark);
        for(let j=first;j<vertices.length;j+=3){
          const side=vertices[j]*c-vertices[j+2]*s-a;
          const blend=Math.min(1,Math.max(0,(.46-vertices[j+1])/.31));
          vertices[j+1]+=rise+blend*((side<0?left:right)-rise);
        }
        K(a,b-.13,.68,.89,1.78+rise);
      });
      break;
    }
    case 'straits-kit':{
      for(const a of [-2.44,.73,2.44]){L([a,0,0],[a,2.84,0],.056,steel);R(a,0,.08,2.84)}
      for(const y of [.08,1.32,2.84])L([-2.44,y,0],[y===1.32?.73:2.44,y,0],.051,steel);
      B(-1.53,2,0,1.24,.56,.21,dark);
      C([[-1.82,2.22,0],[-1.53,2.55,0],[-1.23,2.22,0]],.049,steel);
      for(const a of [-1.9,-.98])H(a,.39,0,.239,.042,steel);
      L([-2.19,.32,0],[-.71,1.23,0],.044,steel);L([-1,.44,0],[-1.94,1.02,0],.055,steel);
      B(-1.52,.95,0,.72,.32,.14,steel);
      H(-.15,2.08,0,.45,.076,steel);B(-.15,.63,0,.58,.72,.15,dark);
      for(const a of [-1.53,-.15])L([a,1.13,0],[a,2.83,0],.031,steel);
      K(-.87,0,3.16,.21,2.87);K(1.58,0,1.7,.15,2.91,0,2.76);
      break;
    }
    case 'straits-pioneers':{
      plinth(3.45,.43,1.22,dark);
      loft([[-2.74,1.62,0,.01,.01],[-1.67,.97,0,.54,.65],[1.46,.97,0,.54,.67],[2.76,1.85,0,.01,.01]],br,6);
      for(const a of [-1.16,.17,1.31]){
        const h=3.99-.56*Math.abs(a);
        L([a,1.17,0],[a,h,0],.052,gold);
        G(9,6,(u,v)=>[a+.05-1.12*u*(1-.69*v),1.46+v*(h-1.53),.36*sin(u*pi)],hi);
        repeat(5,i=>L([a,1.57+i*.31,.09],[a-.97+i*.078,1.57+i*.31,.09],.024,gold));
      }
      K(0,0,4.76,1.23,1.52);
      break;
    }
    case 'straits-survival':{
      plinth(3.99,.35,1.21,dark);
      for(const s of S){
        C([[-2.43,1.78,0],[-1.48,.79,.52*s],[.65,.59,.57*s],[2.33,1.54,0]],.19,br);
        repeat(8,i=>L([-1.57+i*.44,.73+.08*(i-4)**2*.24,.47*s],[-2+i*.57,1.5,.56*s],.059,hi));
      }
      L([-.29,.7,0],[.31,3.43,0],.072,br);
      repeat(9,i=>L([.31,3.39,0],[-2+i*.46,1.42,.22*sin(i)],.025,gold));
      G(14,6,(u,v)=>[.17+u*1.77*(1-v),1.53+v*1.71,.34*sin(u*pi)],pat);
      K(0,0,4.36,1.32,1.66);
      break;
    }
    case 'straits-dancer':{
      D(0,0,0,.79,.42,stone,.28);D(0,0,.79,.095,.43,ivory);
      O(-.06,1.21,0,.19,.43,.17,ivory,-.31);
      C([[-.18,.88,0],[.06,1.51,0],[-.16,1.88,.04]],.084,ivory);
      O(-.19,1.96,.04,.115,.143,.11,ivory,.51);
      for(const s of S){
        G(10,4,(u,v)=>[s*u*.74,1.43+u*u*(.44+s*.12)-v*.35*(1-u),.14*sin(v*pi)+s*.18*u],ivory);
        C([[0,1.45,0],[s*.49,1.59,s*.11],[s*.74,1.87+s*.12,s*.18]],.043,ivory);
      }
      R(0,0,.43,1.65);
      break;
    }
    case 'straits-civilian':{
      for(let i=0;i<6;i++)B(0,.11+.21*i,0,18-i*1.24,.23,18-i*1.24,stone);
      repeat(6,i=>K(0,0,18-i*1.24,18-i*1.24,.225+.21*i));
      for(const a of S)for(const b of S){
        const corner=(i,h)=>[a*(2.22+((i===0||i===3)?-1:1)*(1.62-.016*h)),h,b*(2.22+(i<2?-1:1)*(1.62-.016*h))];
        repeat(4,i=>F([corner(i,1.2),corner((i+1)%4,1.2),corner((i+1)%4,67),corner(i,67)],ivory));
        F([0,1,2,3].map(i=>corner(i,67)),ivory);
        K(a*2.22,b*2.22,3.2,3.2,67);
      }
      B(0,2,0,1.36,1.64,1.36,dark);D(0,0,2.82,.93,.4,br,.62);D(0,0,3.75,.16,.67,hi);
      break;
    }
    case 'straits-cenotaph':{
      // Keep the viewer pose independent from the actual Padang facade.
      frame(0,0,work.inspectionFootprint?.[2]??-2.0032041024);
      // Singapore, Esplanade Park. OpenFreeMap 20261220_080001_pt z14
      // 12918/8133: pedestrian court 72189893 has a 24.3 x 14.4 m
      // opening for 1663112810; 1720131970 is the monument above.
      // Preserve the existing court and both footways 473450170 and
      // 1060868950. No extra ground sheet across the mapped paving.
      // https://www.nas.gov.sg/archivesonline/data/pdfdoc/20110103003/20101221_media_release_2010_gazette_final.pdf#page=7
      // https://www.nparks.gov.sg/images/default-source/parks-img/esplanade-park/esplanade-park-cenotaph.jpg
      // https://wanderon-images.gumlet.io/blogs/new/2024/11/cenotaph-singapore.jpg
      // Waterfront dates, side lamp, low lights and flowering trees:
      // https://psmedia.asia/publicartsg/static/1f08e1b2d7d2d9d400b31a1e817a0be4/4fe8c/2020-12-2717.36.37.jpg
      // https://wanderon-images.gumlet.io/blogs/new/2024/11/history-of-the-cenotaph-singapore.jpg
      // https://wanderon-images.gumlet.io/blogs/new/2024/11/location-of-the-cenotaph-singapore.jpg?auto=compress%2Cformat&w=1280
      // Estimated rise and relief. Existing planting retained. No species
      // claim. +Z Padang, -Z Queen Elizabeth Walk. One top per tread.
      const seat=1.76,half=12.12,edge=7.2,run=.8,landing=edge-5*run;
      const inner=2.06,outer=4.95,cut=6.6,topHalf=9.12;
      const ash='#bcb5a7',pale='#d3ccbb';
      function flat(a,b,l,r,y,lo,color=ash){
        F([[a,y,r],[b,y,r],[b,y,l],[a,y,l]],color);
        K((a+b)/2,(l+r)/2,b-a,r-l,y,0,lo===0?-1:lo,'smooth');
      }
      function lip(a,b,d,lo,hi,color=stone){
        const low=x=>lo===0?Math.min(-.15,grade(x,d)-.08):lo;
        F([[a,low(a),d],[b,low(b),d],[b,hi,d],[a,hi,d]],color);
      }
      function end(x,l,r,lo,hi){
        const low=z=>lo===0?Math.min(-.15,grade(x,z)-.08):lo;
        F([[x,low(l),l],[x,low(r),r],[x,hi,r],[x,hi,l]],stone);
      }
      // Both flights use half-risers within the dated centre and outer
      // blocks. Open only the central strip for the seven reverse tiers.
      function course(side,i,count,w){
        const step=(edge-landing)/count,d=edge-step*i,t=d-step,m=(d+t)/2;
        const lo=seat*i/count,hi=seat*(i+1)/count,mid=(lo+hi)/2;
        const band=(a,b,start,finish,h,bottom)=>{
          flat(a,b,side>0?finish:-start,side>0?start:-finish,h,bottom);
          lip(a,b,side*start,bottom,h);
        };
        band(-inner,inner,d,t,hi,lo);
        for(const k of S){
          const span=(a,b)=>k>0?[a,b]:[-b,-a];
          band(...span(outer,w),d,t,hi,lo);
          const [a,b]=span(inner,outer);
          band(a,b,d,m,mid,lo);
          band(a,b,m,t,hi,mid);
          for(const x of [a,b])end(x,side*d,side*m,mid,hi);
        }
      }
      repeat(5,i=>{
        const w=half-.6*i,d=edge-run*i,t=d-run;
        const lo=seat*i/5,hi=seat*(i+1)/5;
        course(1,i,5,w);
        for(const k of S){
          const a=k>0?w-.6:-w,b=a+.6;
          flat(a,b,-t,t,hi,lo);
          end(k*w,-d,d,lo,hi);
          const l=k>0?cut:-w,r=k>0?w:-cut;
          flat(l,r,-d,-t,hi,lo);
          lip(l,r,-d,lo,hi);
        }
      });
      repeat(7,i=>course(-1,i,7,cut));
      // Close just the differing heights at the 5/7 tier joint.
      const breaks=[...new Set([0,7,14,21,28,35,5,10,15,20,25,30])].sort((a,b)=>a-b);
      for(let i=1;i<breaks.length;i++){
        const a=breaks[i-1],b=breaks[i];
        const y=seat*Math.ceil(b/7)/5,h=seat*Math.ceil(b/5)/7;
        if(Math.abs(y-h)>.001)for(const k of S)end(k*cut,-edge+4*a/35,-edge+4*b/35,y,h);
      }
      // Level landing around the projecting die and bronze tablet wings.
      // No tread continues through the stone. Supports start below the
      // landing, leaving the sole exposed contact at each actual top.
      for(const k of S){
        flat(-topHalf,topHalf,k>0?2.12:-landing,k>0?landing:-2.12,seat,0);
        flat(k>0?8.05:-topHalf,k>0?topHalf:-8.05,-2.12,2.12,seat,0);
        const a=k>0?3.32:-8.05,b=k>0?8.05:-3.32;
        flat(a,b,-2.12,-.66,seat,0);flat(a,b,.66,2.12,seat,0);
        const u=k*5.685;
        B(u,seat+.37,0,4.73,.74,1.32,ash);
        B(u,3.12,0,4.73,1.24,1.16,pale);
        B(u,3.83,0,4.73,.18,1.32,ash);
        K(u,0,4.73,1.32,3.92,0,0);
        for(const s of S){
          B(u,3.13,s*.62,3.98,.66,.08,deep);
          for(let j=0;j<4;j++){
            const a=u+(j-1.5)*.97;
            B(a,3.13,s*.676,.934,.56,.032,pat);
            for(const r of S)B(a+r*.4,3.13,s*.7,.026,.46,.016,br);
          }
        }
      }
      B(0,2.84,0,6.64,2.16,4.24,ash);
      K(0,0,6.64,4.24,3.92,0,0);
      // Tapered stone courses share their arrises, not stacked boxes.
      const section=y=>[3.16-(y-3.92)*.093,1.95-(y-3.92)*.051];
      repeat(13,i=>{
        const l=3.92+i*.8,h=l+.8,[a,b]=section(l),[p,q]=section(h);
        for(const k of S){
          F([[-a,l,k*b],[a,l,k*b],[p,h,k*q],[-p,h,k*q]],i%2?pale:'#cbc4b6');
          F([[k*a,l,-b],[k*a,l,b],[k*p,h,q],[k*p,h,-q]],ash);
        }
      });
      // Match the taper at each course midpoint to within 38 mm.
      repeat(13,i=>{
        const lo=3.92+.8*i,[w,d]=section(lo+.4);
        K(0,0,2*w,2*d,lo+.8,0,lo);
      });
      B(0,14.58,0,5.61,.52,3.56,stone);
      for(const k of S){
        for(const a of [-2.04,-.68,.68,2.04])
          B(a,15.6,k*1.09,.48,1.52,.49,pale);
        H(0,12.91,k*1.56,.61,.079,pat);
        repeat(5,i=>L([(i-2)*.128,12.74,k*1.59],[(i-2)*.19,13.05,k*1.59],.052,pat,.024));
      }
      B(0,16.56,0,5.54,.4,3.42,ash);
      for(const k of S)for(const a of S)B(a*1.15,17.15,k*.82,.43,.78,.4,pale);
      B(0,17.75,0,4.37,.42,2.92,stone);
      K(0,0,5.61,3.56,14.84,0,14.32);
      for(const k of S){
        for(const a of [-2.04,-.68,.68,2.04])K(a,k*1.09,.48,.49,16.36,0,14.84);
        for(const a of S)K(a*1.15,k*.82,.43,.4,17.54,0,16.76);
      }
      K(0,0,5.54,3.42,16.76,0,16.36);
      K(0,0,4.37,2.92,17.96,0,17.54);
      if(outlineOnly)break; // Surface lettering adds no footprint.
      // One small atlas for both inscriptions and all twelve dated risers.
      const sheet=document.createElement('canvas');sheet.width=512;sheet.height=1024;
      const pen=sheet.getContext('2d');
      if(pen){
        pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='#39362d';
        const pos=[],uv=[];
        let row=0;
        function lettering(text,k,y,z,w,h,slope=0){
          pen.font='bold 52px Georgia, serif';
          pen.fillText(text,256,32+64*row,495);
          for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
            const dy=h*(b-.5);
            pos.push(...point(k*(a-.5)*w,y+dy,k*(z-slope*dy)));
            uv.push(a,1-(row+1-b)/16);
          }
          row++;
        }
        for(const k of S){
          const n=k>0?5:7,year=k>0?1914:1939;
          for(let j=0;j<n;j++)lettering(String(year+j),k,seat*(j+.5)/n,edge-4*j/n+.009,1.61,seat*.84/n);
          lettering(year+' – '+(year+n-1),k,2.98,2.129,3.36,.4);
          if(k>0)lettering('OUR GLORIOUS DEAD',k,7.95,section(7.95)[1]+.012,4.32,.55,.051);
        }
        const texture=new T.CanvasTexture(sheet);
        texture.colorSpace=T.SRGBColorSpace;
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        geo.computeVertexNormals();
        const mat=new T.MeshLambertMaterial({map:texture,alphaTest:.32});
        const letters=new T.Mesh(geo,mat);
        letters.position.set(x,base,z);parent.add(letters);
        geo.addEventListener('dispose',()=>{texture.dispose();mat.dispose();sheet.width=sheet.height=0});
      }
      break;
    }
    case 'straits-bo-seng':{
      repeat(3,i=>D(0,0,.21*i,.22,2.49-i*.29,stone,2.49-i*.29,8));
      D(0,0,.63,.47,1.28,ivory,1.14,8);D(0,0,1.1,1.74,.92,ivory,.92,8);
      repeat(4,(i,t)=>{
        const a=1.32*cos(t+.785),b=1.32*sin(t+.785);
        B(.87*sin(t),1.96,.87*cos(t),.59,1.21,.12,br,t+.39);
        O(a,.97,b,.23,.44,.25,br);head(a,1.37,b,.22,br);
        repeat(7,(_,u)=>O(a+.19*cos(u),1.41+.2*sin(u),b,.09,.094,.11,hi));
      });
      D(0,0,2.84,.61,1.51,dark,.48,8);
      repeat(8,(_,t)=>C([[.34*cos(t),3.49,.34*sin(t)],[cos(t),3.08,sin(t)],[1.61*cos(t),3.14,1.61*sin(t)]],.061,pat));
      D(0,0,3.44,.49,.34,stone,.067);O(0,4,0,.149,.149,.149,hi);R(0,0,1.96,1.37);R(0,0,.95,4.16);
      break;
    }
    case 'straits-tan-fountain':{
      D(0,0,0,.46,2.61,pat);D(0,0,.46,.05,2.43,'#699fa4');
      D(0,0,.51,.98,1.13,deep,.83);D(0,0,1.49,.38,.95,pat,1.91);
      D(0,0,1.87,2.1,.46,pat,.32);D(0,0,3.97,.35,.44,pat,1.46);
      D(0,0,4.32,1.51,.29,pat,.08);
      for(const [y,r] of [[.49,2.51],[1.88,1.91],[4.33,1.46],[5.45,.49]])H(0,y,0,r,.078,gold,pi/2);
      repeat(4,(_,t)=>{
        const a=.74*cos(t),b=.74*sin(t);
        head(a*1.31,1.09,b*1.31,.26,hi);
        C([[a*1.43,1,b*1.43],[a*2,1.05,b*2],[a*2.69,.48,b*2.69]],.039,glint);
        L([a,1.87,b],[a,3.14,b],.34,ivory,.19);
        O(a,3.21,b,.23,.4,.21,ivory);head(a,3.72,b,.174,ivory);
        C([[a,3.13,b],[a*1.5,3.36,b*1.5],[a,3.63,b]],.081,ivory);
      });
      R(0,0,2.57,.52);R(0,0,1.87,1.91);
      break;
    }
    case 'straits-chopin':{
      // Keep the keyboard and chair level at the pianist's feet on the sloping bank.
      const seat=grade(-1.12,.56),listener=grade(1.43,-.96);
      person(-1.12,.08,.99,[-.07,1.23,.38],[.57,1.22,.27],0,.41);
      B(-1.11,.428,0,.52,.096,.5,deep);
      for(const s of S)for(const t of S)L([-1.11+s*.2,grade(-1.11+s*.2,t*.2)-seat-.012,t*.2],[-1.11+s*.2,.43,t*.2],.031,br);
      B(-1.12,.69,-.22,.56,.55,.055,br);
      const page=vertices.length;
      B(-1.44,.032,.49,.36,.039,.47,hi,-.18);
      repeat(6,i=>B(-1.44,.055,.38+i*.042,.261,.009,.011,br,-.18));
      for(let i=page;i<vertices.length;i+=3)
        vertices[i+1]+=ground(x+vertices[i],z+vertices[i+2])-base-seat-.015;
      B(-.52,.732,.44,1.49,.122,.344,br);
      repeat(29,i=>B(-1.21+i*.05,.809,.418,.044,.044,.21,i%3?hi:deep));
      O(.79,.79,.08,1.044,.134,.75,br);
      B(.224,.79,.16,.85,.24,1.23,br);
      for(const [a,b] of [[-.03,.62],[.12,-.39],[1.49,.01]])L([a,grade(a,b)-seat-.012,b],[a,.8,b],.057,br,.096);
      C([[-.22,1.04,.74],[.79,1.29,.79],[1.76,1.54,.07],[.63,1.31,-.56],[-.22,1.04,-.48]],.047,hi,true);
      L([1.51,.84,.12],[1.64,1.53,.18],.024,br);
      const companion=vertices.length;
      O(1.43,.41,-.96,.22,.53,.18,br);head(1.44,1.17,-.94,.128,br);
      C([[1.51,.82,-.96],[1.25,.62,-.75],[.81,.19+grade(.81,-.84)-listener,-.84]],.125,br);
      for(let i=0;i<vertices.length;i+=3)vertices[i+1]+=i<companion?seat:listener;
      K(.24,0,3.27,1.61,1.47+seat);R(1.37,-.99,.32,1.35+listener);
      break;
    }
    case 'straits-bicycle':{
      for(const a of [-.59,.59]){
        H(a,.35,0,.329,.029,br);O(a,.35,0,.046,.046,.071,hi);
        repeat(14,(_,t)=>L([a,.35,0],[a+.325*cos(t),.35+.325*sin(t),0],.009,pat,undefined,5));
      }
      for(const [a,y,u,h] of [[-.59,.35,-.12,.81],[-.59,.35,.01,.28],[.01,.28,.41,.78],[-.14,.88,.01,.28],[.59,.35,.36,.98],[-.12,.79,.41,.78]])L([a,y,0],[u,h,0],.024,br);
      O(-.136,.856,0,.15,.043,.092,deep);
      O(-.04,1.159,0,.159,.325,.151,br,-.34);
      head(.114,1.56,0,.122,br);O(.047,1.63,-.04,.139,.108,.129,deep);
      L([.34,.98,-.24],[.34,.98,.24],.024,hi);
      for(const s of S){
        limb([-.09,.91,s*.091],[.172,.654+s*.102,s*.136],[.05,.307+s*.14,s*.144],.083,br);
        limb([.034,1.32,s*.114],[.184,1.083,s*.21],[.34,.98,s*.23],.053,br);
      }
      H(.01,.28,0,.103,.021,hi);K(0,0,1.77,.48,1.49);
      // Pitch the complete bronze along the axle-to-axle grade, keeping both tires seated.
      const rear=grade(-.59,0),front=grade(.59,0),pitch=Math.atan2(front-rear,1.18);
      const axis=new T.Vector3(...point(0,0,1)),v=new T.Vector3();
      for(let i=0;i<vertices.length;i+=3){
        v.fromArray(vertices,i).applyAxisAngle(axis,pitch).toArray(vertices,i);
        vertices[i+1]+=(rear+front)/2;
      }
      break;
    }
    case 'straits-hammock':{
      const sling=(u,v)=>[(u-.5)*3.1,.38+4*(u-.5)**2+.19*v*v,.48*v*sin(pi*u)];
      G(22,8,(u,v)=>sling(u,2*v-1),pat);
      repeat(11,i=>C(P(16,(_,j)=>sling(j/15,i*.2-1)),.019,hi));
      for(const s of S)L([s*1.49,grade(s*1.49,0)-.04,0],[s*1.56,1.59,0],.045,br);
      O(-.31,.67,0,.474,.194,.208,br,-.31);head(-.8,.94,.02,.146,br);
      O(-.91,.92,0,.161,.15,.151,deep);
      for(const s of S){
        limb([.02,.609,s*.109],[.46,.803+.147*s,s*.15],[.95,.86,s*.087],.119,br);
        limb([-.58,.78,s*.167],[-.75,.77,s*.27],[-.93,1.065,s*.068],.066,br);
      }
      // Follow the taper of the sling into the two narrow posts.
      K(0,0,1.7,1,1.21);
      for(const s of S){
        K(s*.95,0,.2,.67,1.12);
        K(s*1.15,0,.2,.51,1.24);
        K(s*1.43,0,.36,.33,1.59);
      }
      break;
    }
    case 'straits-swing':{
      B(0,.71,.19,.73,.062,.29,br);
      O(0,1.04,.094,.169,.339,.124,br,0,-.39);
      head(0,1.465,-.083,.126,br);O(0,1.52,-.15,.148,.121,.14,deep);
      for(const s of S){
        L([s*.33,.68,.19],[s*.41,2.79,-.41],.019,br);
        limb([s*.13,1.23,.01],[s*.28,1.11,.066],[s*.36,1.5,-.044],.057,br);
        limb([s*.092,.85,.18],[s*.128,.78,.504],[s*.18,.68+s*.084,.895],.085,br);
        O(s*.17,.681+s*.084,.971,.058,.063,.139,hi);
        L([s*.09,1.08,.064],[s*.095,.804,.302],.107,pat,.177);
      }
      // Bronze support follows the sweep of the branch above the swing.
      C([[-.74,0,-.45],[-.8,1.29,-.51],[-.72,2.49,-.48],[-.49,2.78,-.42],[-.14,2.8,-.41],[.76,2.73,-.39]],.054,br);
      L([-.74,grade(-.74,-.45)-.04,-.45],[-.8,1.29,-.51],.104,br,.054);
      R(-.76,-.47,.104,2.72);
      // The low seat blocks walkers even on the downhill side.
      K(0,.25,.78,1.39,1.66);
      K(0,.99,.46,.24,.83);
      break;
    }
    case 'straits-mama':{
      const c='#35463e';
      O(-.62,.62,0,.35,.65,.29,c,-.13);
      O(-.53,1.19,0,.249,.432,.22,c,.21);
      O(-.65,1.68,0,.177,.22,.183,c,.41);
      O(.61,.86,0,.346,.168,.18,c,.31);O(.39,.985,0,.164,.17,.159,c);
      for(const s of S){
        C([[-.53,1.32,.14*s],[-.19,1.51,.22*s],[.026,1.33,.23*s],[.19,1.19,.2*s],[.48,.9,.11*s]],.085,c);
        C([[.78,.92,.07*s],[.97,1.01,.108*s],[1.18,1.17+s*.086,.14*s]],.093,c);
        O(-.59+s*.2,.095,.11*s,.218,.11,.209,c);
      }
      K(-.55,0,.74,.64,1.84);
      // The swinging child is below head height, above the walking probe.
      K(.44,0,1.55,.51,1.42);
      break;
    }
    case 'straits-oculus':{
      const r=10.668;
      D(0,0,-.12,.18,r,dark);
      G(76,14,(u,v)=>{
        const q=.79+v*(r-.79);
        return [q*cos(u*tau),.09+1.1*pow(v,.49),q*sin(u*tau)];
      },'#6c9eac');
      repeat(12,(i,t)=>C(P(23,v=>{
        const a=t+4*v,q=1.01+v*9.7;
        return [q*cos(a),.13+1.1*pow(v,.49),q*sin(a)];
      }),.032,i%2?glint:steel));
      H(0,1.21,0,r,.099,steel,pi/2,0,88);
      repeat(36,(_,t)=>L([r*cos(t),0,r*sin(t)],[r*cos(t),1.22,r*sin(t)],.052,dark));
      D(0,0,.01,.11,.81,deep);R(0,0,10.77,1.26);
      break;
    }
    case 'straits-mirror':{
      D(0,0,0,.16,.93,deep);
      for(const s of S){
        L([.41*s,.12,0],[.66*s,1.23,-.46],.104,dark);
        G(54,16,(u,v)=>{
          const a=tau*u,r=1.45*v,y=r*sin(a),z=.31*v*v+s*.042;
          return [r*cos(a),1.59+.936*y+.352*z,.936*z-.352*y];
        },s===1?'#add3e4':steel);
      }
      H(0,1.7,.29,1.45,.045,glint,-.36);
      K(0,0,2.32,1.25,3.05);
      break;
    }
    case 'straits-recline':{
      plinth(9.26,.16,3.38,dark);
      loft([[-4.46,.55,0,.03,.04],[-3.74,.59,.11,.42,.57],[-2.58,.67,.28,.49,.74],[-1.53,.87,.34,.64,.88],[-.38,.53,.11,.32,.69],[.68,.88,-.16,.73,1.09],[1.46,1.13,-.18,.85,1.23],[2.38,1.81,-.42,.36,.66],[3.09,2.69,-.41,.56,.72],[3.76,2.41,-.37,.36,.42],[4.46,.31,-.19,.16,.22]],pat,22);
      C([[-3.96,.49,-.45],[-3.52,2.31,-.72],[-2.96,2.63,-.85],[-1.93,1.04,-.51],[-.79,.47,-.31]],.34,pat);
      C([[-3.2,.37,.83],[-2.88,.96,1.21],[-2.09,1.23,.99],[-1.41,.64,.83]],.216,br);
      O(-3.47,2.97,-.68,.48,.446,.391,pat,.26);
      O(-3.74,3.07,-.48,.24,.147,.29,hi);
      C([[.89,.84,.49],[2.26,1.04,1.12],[3.58,.44,1.19],[4.31,.31,.75]],.31,pat);
      K(0,0,8.81,2.53,1.52);K(-3,0,1.91,2.26,3.42);K(3.09,0,1.98,1.83,3.16);
      break;
    }
    case 'straits-soul':{
      function alphabet(a,y,b,w,h,d,n){
        repeat(n,i=>{
          const v=(i+.5)/n,q=1-2*v,r=Math.sqrt(1-q*q),t=2.4*i;
          const x=a+w*r*cos(t),z=b+d*r*sin(t),u=y+h*q;
          const p=(m,k)=>[x-.124*m*sin(t),u+.132*k,z+.124*m*cos(t)];
          // Thin plates in the local tangent plane preserve the open
          // lettering without thousands of miniature closed cylinders.
          const line=(j,k,l,m)=>{
            const f=.176/Math.hypot(k-m,l-j),du=(k-m)*f,dv=(l-j)*f;
            F([p(j-du,k-dv),p(l-du,m-dv),p(l+du,m+dv),p(j+du,k+dv)],ivory);
          };
          if(i%4===0){line(-1,-1,0,1);line(0,1,1,-1);line(-.55,0,.55,0)}
          if(i%4===1){line(-1,1,1,1);line(0,1,0,-1);line(-1,0,1,0)}
          if(i%4===2){line(-1,-1,-1,1);line(-1,0,1,0);line(1,-1,1,1)}
          if(i%4===3){line(-1,1,1,1);line(1,1,-1,-1);line(-1,-1,1,-1)}
        });
      }
      alphabet(0,1.59,-.45,1.07,1.54,.78,246);
      alphabet(0,3.59,-.18,.68,.87,.73,142);
      for(const s of S){
        alphabet(s*.85,1.21,.72,.51,1.14,.68,113);
        alphabet(s*1.07,2.24,.25,.31,.37,.93,68);
        alphabet(s*.44,.34,1.18,.67,.29,.39,57);
      }
      K(0,.11,2.61,2.77,2.53);R(0,-.19,.72,4.46);
      break;
    }
    case 'straits-nutmeg':{
      for(const s of S){
        G(32,16,(u,v)=>{
          const a=tau*u,t=pi*.5*v;
          return [s*1.09+1.19*sin(t)*cos(a),1.24+1.3*sin(t)*sin(a),-.98*cos(t)+.19*s*sin(t)*cos(a)];
        },br);
        O(s*1.09,1.24,0,1.19,1.29,.21,hi);
        O(s*1.09,1.21,.18,.71,.86,.19,deep);R(s*1.09,0,1.15,2.44);
      }
      O(1.09,1.21,.37,.67,.84,.63,br);
      repeat(13,(i,t)=>C(P(9,u=>{
        const a=pi*u+.08,r=sin(a),q=t+.26*sin(5*a+i);
        return [1.09+.688*r*cos(q),1.21+.86*cos(a),.37+.661*r*sin(q)];
      }),.042,'#bb5427'));
      C([[.76,2.27,-.13],[1.02,2.56,-.12],[1.41,2.66,-.27]],.076,pat);
      break;
    }
    case 'straits-brushstrokes':{
      const inks=[red,'#2371b3',gold,ivory,red,'#175299'];
      repeat(6,i=>{
        const a=(i-2.5)*2.87,b=1.44*cos(i*2.68),h=[4.7,6.6,5.35,8.2,6.84,4.36][i];
        const mark=(u,v,d)=>{
          const t=i*.86+u*(3.5+i*.37);
          return [a+.78*sin(t)+v*(.16+.63*sin(pi*u)),.04+h*u+.25*v*u,b+d+.38*cos(t)];
        };
        for(const s of S){
          G(14,2,(u,v)=>mark(u,2*v-1,s*.12),inks[i]);
          G(14,1,(u,v)=>mark(u,s,(v-.5)*.24),deep);
          C(P(15,(_,j)=>mark(j/14,s,.12)),.067,deep);
        }
        C(P(12,u=>mark(.11+.82*u,.33,.145)),.061,i===3?deep:ivory);
        repeat(3,j=>L(mark(.79,j*.5-.5,0),mark(1,j*.98-.77,.08),.134,inks[i],.016));
        K(a+.78*sin(i*.86+.62),b,2.18,1.17,h);
      });
      break;
    }
    case 'straits-raffles':{
      // Extend the level foundation below its lowest corner and seat the first course.
      let foot=-.08;
      for(const u of S)for(const v of S)foot=Math.min(foot,grade(u*1.34,v*1.27)-.02);
      B(0,(.33+foot)/2,0,2.68,.33-foot,2.54,stone);
      K(0,0,2.68,2.54,.33);
      B(0,.51,0,2.26,.38,2.18,ivory);
      B(0,1.98,0,1.68,2.64,1.56,stone);
      B(0,2.19,.79,1.18,.81,.047,br);
      repeat(5,i=>B(0,2.45-i*.117,.818,.79+.14*cos(3*i),.021,.024,hi));
      B(0,3.34,0,2.04,.22,1.92,ivory);B(0,3.57,0,1.86,.24,1.71,br);
      person(0,0,1.73,[.245,1.24,.19],[-.21,1.19,.23],.087,0,br,3.69);
      for(const s of S){
        L([s*.247,5.92,.181],[s*.028,5.44,.29],.062,hi,.017);
        B(s*.196,5.07,-.22,.4,1.11,.2,br,0,.089*s,.13);
        repeat(4,i=>O(s*.105,5.58-i*.13,.319,.026,.026,.026,hi));
      }
      K(0,0,2.13,1.97,3.69);R(0,0,.65,6.75);
      break;
    }
    default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const metal=id!=='straits-cenotaph'&&/bronze|steel|iron|copper|aluminium/i.test(work.material);
  const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,
    metalness:metal ? .36 : .03,roughness:metal ? .38 : .75});
  const mesh=new T.Mesh(g,m);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>m.dispose());
  parent.add(mesh);
}
