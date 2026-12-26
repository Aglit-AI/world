import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Local metres. Original faceted studies, with estimated profiles and patinas.
export function brussels({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,contact,post,face,grid,block:B,oval,beam:L,disk:D,tube:C,hoop:H}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI}=Math,tau=2*PI,S=[-1,1];
  const b='#51665a',k='#303f3b',e='#829588',g='#aaa89e',i='#353639',w='#eae8df',r='#a25637';
  const O=(x,y,z,a,h,d,col=b,t=0,p=0)=>oval(x,y,z,a,h,d,col,t,p,9);
  function slab(a,h,d,col=g){
    B(0,h/2-.04,0,a,h+.08,d,col);
    B(0,h-.03,0,a+.04,.06,d+.04,col);
    contact(0,0,a,d,h);
  }
  function limb(points,r,col=b,end=.58){
    for(let j=1;j<points.length;j++){
      const f=(1-end)/(points.length-1),a=r*(1-f*j);
      L(points[j-1],points[j],a+r*f,col,a,8);
      O(...points[j],a,a*1.09,a,col);
    }
  }
  function head(x,y,z,a,col=b,t=0){
    O(x,y,z,a,1.2*a,a,col,t);
    O(x,y-.39*a,z+.4*a,.74*a,.81*a,.63*a,col,t);
    L([x,y+.25*a,z+.87*a],[x,y-.31*a,z+1.26*a],.12*a,col,.2*a,5);
    for(const s of S){
      O(x+s*a*.42,y+.09*a,z+.94*a,.28*a,.09*a,.07*a,k,s*.15);
      O(x+s*a*.96,y-.14*a,z,.16*a,.31*a,.18*a,col);
    }
  }
  function loft(rows,col=b,n=12){
    const pt=(j,m)=>{const [x,y,z,a,d]=rows[m],t=tau*j/n;return [x+a*cos(t),y,z+d*sin(t)]};
    for(let m=1;m<rows.length;m++)for(let j=0;j<n;j++)
      face([pt(j,m-1),pt(j,m),pt(j+1,m),pt(j+1,m-1)],col);
    for(const m of [0,rows.length-1])face(Array.from({length:n},(_,j)=>pt(j,m)),col);
  }
  // Centre of pelvis, breastbone and skull, then four independent joint chains.
  function figure(p,c,h,legs,arms,a=.135,col=b){
    const at=(v,f)=>p.map((s,j)=>s+(v[j]-s)*f);
    O(...p,a*1.63,a*1.39,a*1.16,col);
    L(p,c,a*1.18,col,a*1.48);
    O(...c,a*1.88,a*1.72,a*1.18,col);
    L(c,h,a*.74,col,a*.6);
    head(...h,a,col);
    for(const [j,s] of S.entries()){
      const hip=at(c,.03),shoulder=at(c,1.07);
      hip[0]+=s*a*.82;shoulder[0]+=s*a*1.46;
      limb([hip,...legs[j]],a*.89,col,.46);
      const foot=legs[j][1];
      O(foot[0],foot[1]-.21*a,foot[2]+.43*a,a*.53,a*.39,a*1.03,col);
      limb([shoulder,...arms[j]],a*.64,col,.54);
      O(...arms[j].at(-1),a*.44,a*.62,a*.37,col);
    }
  }
  function horse(x,y,z,a,t,col,feet){
    const pt=(u,v,d=0)=>[x+a*(u*cos(t)-v*sin(t)),y+a*(v*cos(t)+u*sin(t)),z+a*d];
    O(x,y,z,a*.93,a*.43,a*.37,col,t);
    O(...pt(-.64,0),a*.45,a*.45,a*.39,col);
    limb([pt(.58,0),pt(.92,.67),pt(1.14,.83)],a*.358,col,.52);
    O(...pt(1.3,.66),a*.42,a*.195,a*.194,col,t-.67);
    O(...pt(1.57,.46),a*.16,a*.145,a*.152,col);
    for(const s of S){
      L(pt(1.06,.92,.11*s),pt(1.02,1.18,.15*s),a*.078,col,.009);
      O(...pt(1.26,.76,.18*s),a*.041,a*.042,a*.024,k);
      C([pt(1.56,.44,.138*s),pt(1,.12,.24*s),pt(.34,.48,.19*s)],a*.019,e);
    }
    for(let j=0;j<8;j++)L(pt(.52+j*.06,.28+j*.1),pt(.29+j*.079,.27+j*.115),a*.098,k,.014);
    C([pt(-.92,.11),pt(-1.32,-.27),pt(-1.48,-.93),pt(-1.68,-1.19)],a*.104,k);
    feet.forEach(([u,v,f,h],j)=>{
      const d=(j%2?1:-1)*.255;
      limb([pt(j<2?-.64:.59,-.13,d),pt(u,v,d),pt(f,h,d)],a*.161,col,.41);
      O(...pt(f,h-.04,d),a*.107,a*.096,a*.101,k);
    });
  }
  switch(id){
  case 'brussels-beam-drop':{
    slab(8,.28,8);
    for(let j=0;j<96;j++){
      const a=j*2.4,u=3.7*Math.sqrt(j/96),t=.45*sin(j*7.2),h=7.8+2.9*sin(j*4.18),d=.18+.085*cos(j*5);
      for(const s of [-1,0,1]){
        const v=u+h*sin(t)/2+s*d*.48*cos(t);
        B(v*cos(a),.21+h*cos(t)/2-s*d*.48*sin(t),-v*sin(a),s?.025:d,h,s?d:.025,[r,'#66392d','#ba6640'][j%3],a,-t);
      }
    }
    post(0,0,4.35,5);
    break;
  }
  case 'brussels-endless-ribbon':{
    slab(1.4,.29,1.1);
    const p=(u,v,h)=>{const a=tau*u,d=.87+v*cos(a/2)-h*sin(a/2);return [d*sin(a),1.17-d*cos(a),v*sin(a/2)+h*cos(a/2)]};
    for(const s of S){
      grid(72,3,(u,v)=>p(u,(v-.5)*.59,s*.073),'#c0c2bc');
      grid(72,1,(u,v)=>p(u,.295*s,(v-.5)*.146),'#858983');
    }
    post(0,0,.93,2.25);
    break;
  }
  case 'brussels-stone-book':{
    slab(1.78,.41,1.19,i);
    for(const s of S){
      B(s*.48,.471,0,.95,.115,1.32,'#64584e',0,s*.08);
      for(let j=0;j<8;j++)B(s*.462,.54+j*.03,0,.904,.029,1.247,j%2?g:'#c7bfb0',0,s*.104);
      grid(12,2,(u,v)=>[s*u*.92,.72+.102*sin(u*2.5)+u*.026,(v-.5)*1.25],w);
    }
    L([0,.67,-.61],[0,.67,.61],.05,i);
    break;
  }
  case 'brussels-polar-bear':{
    slab(3.5,.23,1.24);
    O(-.22,1.05,0,1.12,.61,.47,w);
    O(.69,1.24,0,.7,.405,.373,w,-.17);
    O(1.2,1.1,0,.42,.265,.263,w,-.21);
    O(1.53,1.035,0,.095,.088,.14,g);
    for(const s of S){
      O(1.04,1.45,.207*s,.085,.091,.061,w);
      O(1.29,1.18,.244*s,.028,.023,.015,i);
      for(const a of S){
        const f=a*.77+s*a*.27;
        loft([[f,.23,s*.26,.19,.133],[f,.38,s*.26,.159,.131],[a*.75,.79,s*.24,.25,.18],[a*.71,1.31,s*.19,.31,.218]],w);
        O(f+.086,.3,s*.26,.245,.077,.143,w);
      }
    }
    O(-1.27,1.02,0,.14,.17,.12,w);
    break;
  }
  case 'brussels-balzac':{
    slab(1.95,.49,1.6);
    loft([[0,.49,0,.84,.67],[-.08,.9,0,.73,.58],[0,1.91,0,.5,.46],[.05,2.45,0,.63,.47],[.11,2.82,-.09,.45,.36],[.13,2.94,-.1,.23,.21]],k);
    for(let j=-3;j<=3;j++)C([[.08+j*.12,2.69,.21],[j*.119,2.1,.45-.028*j*j],[j*.218,.54,.66-.038*j*j]],.052,b);
    head(.135,3.12,-.11,.215,b,-.17);
    for(let j=0;j<11;j++)O(.1+.248*sin(j*.54),3.21+.11*cos(j*2),-.21+.152*cos(j*.54),.082,.121,.098,k);
    O(.16,3.02,.122,.143,.051,.044,k);
    C([[-.45,2.7,.09],[-.17,2.51,.41],[.48,2.79,.21]],.088,e);
    break;
  }
  case 'brussels-ammonite':{
    slab(2,.29,.85);
    const p=t=>[.065*t*cos(t),1.15+.065*t*sin(t),0];
    for(let j=1;j<=64;j++){
      const a=j*.217,d=.022+a*.019;
      L(p(a-.217),p(a),d,b,d+.018);
      if(j%2===0)O(...p(a),d*1.13,d*1.12,d*1.16,k);
    }
    post(0,0,.96,2);
    break;
  }
  case 'brussels-fenster':{
    for(const s of S){
      B(1.27*s,1.68,0,.28,3.44,.48,g);
      B(0,1.75+s*1.49,0,2.38,.31,.48,'#bdbbb3');
      for(let j=0;j<5;j++)O(s*1.27,.42+.62*j,.242,.033,.033,.008,i);
    }
    B(0,.12,0,3,.29,.8,g);
    contact(0,0,2.83,.58,3.4);
    break;
  }
  case 'brussels-tennis-wall':{
    B(0,1.53,0,8,3.14,.26,i);
    for(let j=0;j<8;j++){
      B(j-3.5,1.55,.146,.994,3.07,.044,j%2?'#96b9bf':'#aac6c6');
      face([[j-4,2,.17],[j-3,2.72,.17],[j-3,2.94,.17],[j-4,2.22,.17]],'#c7dad9');
    }
    B(0,.92,.18,8,.052,.02,w);
    contact(0,0,8,.4,3.1);
    break;
  }
  case 'brussels-green-white':{
    slab(4.9,.21,1.52);
    for(const s of S)for(let j=0;j<35;j++){
      const f=j/34,a=s*(4.42*f-2.21),h=.44+2.54*f,d=.094-.063*f;
      B(a,.21+h/2,s*.34,d,h,.087,s>0?'#30964c':w);
    }
    contact(0,0,4.6,.87,3.2);
    break;
  }
  case 'brussels-funhouse':{
    const p=u=>[5*u-2.5,1.4*sin(tau*u)];
    for(let j=0;j<24;j++){
      const [a,d]=p(j/24),[c,f]=p((j+1)/24),t=Math.atan2(d-f,c-a),len=Math.hypot(c-a,f-d);
      for(const y of [.065,2.57])B((a+c)/2,y,(d+f)/2,len+.03,.105,.11,g,t);
      for(let n=0;n<10;n++)B((a+c)/2,.19+.241*n,(d+f)/2,len,.129,.031,n%3?'#9cbebe':'#c9ddda',t);
      if(j%4===0)B(a,1.3,d,.092,2.6,.092,i);
      contact((a+c)/2,(d+f)/2,len,.13,2.65,t);
    }
    B(2.5,1.3,0,.09,2.6,.09,i);
    break;
  }
  case 'brussels-bridge':{
    for(let j=0;j<42;j++){
      const x=(j-20.5)*.214,y=.08+.24*cos(x*.35);
      B(x,y-.11,0,.211,.23,2.7,'#99775b');
      for(const s of S){
        const d=.19*sin(x*3+s)+.082*cos(8*x)+.11*sin(6*x+s);
        B(x,y+.48,s*(1.11+d*.5),.21,.96,.37+d,j%2?'#72513d':'#89684b');
      }
    }
    for(const s of S)contact(0,s*1.16,9,.56,1.35);
    break;
  }
  case 'brussels-misconceivable':{
    const p=(u,v)=>{
      const f=Math.sin(PI*(u*.83+.17)),a=1.6*Math.pow(u,5);
      return [7.5*u-3.75-.94*a+v*v*.43*sin(a),2.36-2.13*a*.68+v*v*.63*f,1.26*v*f];
    };
    grid(38,16,(u,v)=>p(u,2*v-1),w);
    grid(38,6,(u,v)=>{const [x,y,z]=p(u,2*v-1);return [x,p(u,1)[1],z]},'#d6d6cc');
    for(const s of S)C(Array.from({length:21},(_,j)=>p(j/20,s)),.055,'#324f6d');
    B(-1.01,3.01,0,2.6,.56,1.44,w,0,.025);
    for(const s of S)for(let j=0;j<3;j++)B(-1.81+.76*j,3.08,s*.73,.63,.24,.036,'#314457');
    L([-3.37,0,0],[-3.37,2.53,0],.13,i);
    contact(-.35,0,6.9,2.25,3.3);
    break;
  }
  case 'brussels-firmament':{
    const net=(x,y,z,a,h,d,tilt,n,m)=>{
      const p=(j,l)=>{
        const v=PI*l/m,u=tau*(j+.34*sin(7*l))/n,f=sin(v)*(1+.11*sin(13*j+5*l)),q=a*f*cos(u),t=h*cos(v);
        return [x+q*cos(tilt)-t*sin(tilt),y+q*sin(tilt)+t*cos(tilt),z+d*f*sin(u)];
      };
      for(let j=0;j<n;j++)for(let l=0;l<m;l++){
        if(l)L(p(j,l),p(j+1,l),.038,i,.038,4);
        L(p(j,l),p(j,l+1),.038,i,.038,4);
      }
    };
    net(-.6,4.39,0,2.65,4.3,2.68,-.9,12,7);
    net(3.49,6.13,0,1.52,1.68,1.46,.12,9,5);
    for(const s of S){
      net(.2,1.83,s*2.03,3.8,1.79,1.17,.14,9,5);
      net(3,2.94,s*2.3,.85,3.29,.88,.48,7,5);
      contact(0,s*2.14,7.8,2.2,4.5);
    }
    break;
  }
  case 'brussels-calder-dog':{
    for(const s of S){
      for(const a of S)face([[a*.62,1.06,0],[a*1.24,0,s*.51],[a*.69,0,s*.39],[a*.22,.81,0]],i);
      face([[-1.13,1.29,0],[1,1.16,0],[.83,.57,s*.28],[-.84,.72,s*.28]],i);
      face([[.57,1.05,0],[.81,1.68,s*.21],[1.32,.98,s*.19]],k);
      face([[.76,1.34,0],[1.8,.95,0],[1.46,.76,s*.17],[.8,.86,s*.28]],i);
      O(1.14,1.11,s*.184,.042,.045,.024,g);
    }
    C([[-.84,.93,0],[-1.46,1.39,0],[-1.7,1.28,0]],.059,i);
    contact(0,0,2.7,1.1,1.5);
    break;
  }
  case 'brussels-cardinal':{
    slab(1.41,.29,1.26);
    B(0,.69,-.32,.82,.88,.51,k);
    loft([[0,.29,.14,.63,.45],[0,.98,.12,.51,.46],[0,1.34,-.06,.36,.26],[0,1.49,-.11,.19,.17]],b,9);
    head(0,1.56,-.052,.151);
    for(const s of S){
      face([[-.19,1.65,s*.13-.065],[.19,1.65,s*.13-.065],[0,1.98,s*.14-.107]],e);
      limb([[.27*s,1.31,.03],[.34*s,1.06,.27],[.14*s,1.03,.43]],.086);
      C([[s*.14,1.44,.1],[s*.14,.97,.57],[s*.19,.31,.58]],.019,e);
    }
    break;
  }
  case 'brussels-king-queen':{
    slab(2.76,.32,1.42);
    B(0,.86,-.18,2.38,.14,.77,b);
    for(const s of S){
      const x=.56*s;
      B(x,.57,-.18,.21,.56,.58,k);
      loft([[x,.88,-.1,.34,.29],[x,1.11,-.15,.26,.18],[x,1.58,-.21,.38,.164],[x,1.72,-.21,.125,.097]],b);
      for(const d of S){
        limb([[x+d*.14,1,-.1],[x+d*.16,1,.36],[x+d*.14,.38,.44]],.119);
        O(x+d*.14,.36,.51,.096,.055,.165);
        limb([[x+d*.31,1.58,-.19],[x+d*.37,1.18,.03],[x+d*.15,1.09,.29]],.076);
      }
      if(s<0){H(x,1.884,-.21,.146,.052,b);L([x,1.91,-.11],[x,1.84,.047],.046,b);}
      else O(x,1.866,-.19,.13,.192,.132,b,.17);
      B(x,2.045,-.21,.31,.057,.23,b);
    }
    break;
  }
  case 'brussels-skipping':{
    slab(1.46,.18,.85);
    figure([0,.89,0],[.025,1.25,0],[.04,1.5,.03],[[[-.13,.56,.09],[-.12,.25,0]],[[.22,.62,.01],[.19,.34,-.2]]],[[[-.32,1.06,0],[-.56,1.01,.13]],[[.34,1.09,0],[.55,1.03,.1]]],.108);
    C([[-.56,1.01,.13],[-.67,1.63,-.08],[0,1.97,-.26],[.68,1.63,-.08],[.55,1.03,.1]],.016,k,false,6,25);
    O(.04,1.59,-.04,.128,.09,.11,k);
    break;
  }
  case 'brussels-skater':{
    slab(1.69,.21,.89);
    figure([-.12,.89,0],[.15,1.27,.09],[.31,1.51,.14],[[[-.41,.65,0],[-.73,.44,-.16]],[[.27,.63,.11],[.03,.34,.12]]],[[[-.21,1.13,.08],[-.5,1.02,.03]],[[.49,1.17,.12],[.73,1.32,.17]]],.121);
    loft([[-.17,.74,0,.35,.26],[-.06,1,0,.17,.15]],k);
    for(const [x,y,z] of [[-.73,.44,-.16],[.03,.34,.12]]){
      O(x,y,z,.172,.073,.084,k);
      B(x,y-.1,z,.364,.041,.019,e);
    }
    break;
  }
  case 'brussels-walking-sisters':{
    slab(1.94,.19,1.14);
    for(const s of S){
      const a=s*.415,h=1.73+s*.077;
      loft([[a,.28,.12*s,.38,.34],[a,.89,0,.287,.216],[a-.05,h-.32,.03,.31,.194],[a-.055,h-.12,.04,.18,.159]],k);
      head(a-.06,h,.082,.13,b,.09*s);
      O(a-.06,h+.022,-.036,.184,.204,.171,k);
      for(const d of S){
        O(a+.14*d,.242,.27*s*d,.101,.067,.158);
        limb([[a+.2*d,h-.32,.11],[a+.23*d,h-.59,.21],[a+.04*d,h-.48,.327]],.089);
        C([[a+.11*d,1,.181],[a+.17*d,.67,.24],[a+.23*d,.3,.26+s*.12]],.027,b);
      }
    }
    break;
  }
  case 'brussels-age-bronze':{
    slab(1.08,.39,.86);
    figure([.023,1.31,0],[-.03,1.82,-.032],[.02,2.079,-.04],[[[-.14,.9,.084],[-.2,.464,.04]],[[.14,.89,0],[.23,.48,-.18]]],[[[-.42,1.56,.08],[-.49,1.86,.18]],[[.39,2.04,.05],[.083,2.22,-.016]]],.132);
    for(let j=0;j<8;j++)O(.02+.093*cos(j),2.178,-.068+.084*sin(j),.063,.059,.051,k);
    C([[-.16,1.94,.09],[0,1.89,.131],[.149,1.94,.083]],.014,e);
    break;
  }
  default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:36,specular:0x454849});
  const mesh=new T.Mesh(geo,finish);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>finish.dispose());
  parent.add(mesh);
}