import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original low-poly interpretations of the municipal descriptions. See mapleArt
// for envelopes. Section profiles, patinas, spacing and local rotations estimated.
export function maple({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact:C,post:P,block:B,oval:O,
    beam:L,disk:D,tube:Tub,hoop:H,face:F,path,grid}=sculpture(x,z,ground,store,offset);
  const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
  const rust=0x9d482b,iron=0x393837,steel=0xb4c3c9,white=0xedeade,stone=0xb6aca0,
    sand=0xdac9aa,grey=0x827f7d,black=0x252627,red=0xc93224,bronze=0x46665c;
  const both=[-1,1];
  function line(points,r,c){for(let i=1;i<points.length;i++)L(points[i-1],points[i],r,c,r,7)}
  // Extrude a simple silhouette along local Z. Ear clipping preserves notches.
  function plate(points,z,d,c){
    const p=points.map(([x,y])=>new T.Vector2(x,y));
    for(const t of T.ShapeUtils.triangulateShape(p,[])){
      for(const sign of both)F(t.map(i=>[...points[i],z+sign*d/2]),c);
    }
    points.forEach(([x,y],i)=>{
      const [u,v]=points[(i+1)%points.length];
      F([[x,y,z-d/2],[u,v,z-d/2],[u,v,z+d/2],[x,y,z+d/2]],c);
    });
  }
  function rock(x,y,z,w,h,d,c,n=8){
    const ring=(a,b)=>path(n,(t,i)=>[x+w*b*cos(t*tau+a*.24),y+h*(a+.09*sin(i*5)),z+d*b*sin(t*tau+a*.24)]);
    const rings=[ring(-1,.64),ring(-.19,1),ring(.68,.83),ring(.96,.42)];
    F(rings[3],c);F(rings[0],c);
    rings.slice(1).forEach((r,k)=>r.forEach((p,i)=>{
      const j=(i+1)%n;F([p,r[j],rings[k][j],rings[k][i]],c);
    }));
  }
  function foot(a,b,w,d,h,c){
    const g=Math.min(0,grade(a,b))-.08;
    B(a,(h+g)/2,b,w,h-g,d,c);C(a,b,w,d,h);
  }
  switch(id){
    case 'maple-vire-au-vent': {
      frame(0,0,pi/2);
      D(0,0,-.1,.45,1.45,iron,1.1);D(0,0,.35,1.65,1.1,grey,.36);P(0,0,1.36,2);
      for(const s of both){
       B(3*s,3.47,0,.1,2.96,.14,red);B(0,3.47+1.43*s,0,6,.1,.14,red);
       const k=s*.28;
       O(k,4.37,k,.19,.21,.05,iron);
       plate([[k-.23,4.14],[k+.22,4.14],[k+.15,3.25],[k-.3,3.25]],k,.08,iron);
       for(const j of both)line([[k,3.31,k],[k+.45*j,2.85,k],[k+.77*j,2.17,k]],.085,iron);
       line([[k-.22,4,k],[k-.6,3.55,k],[k-.95,3.79,k]],.07,black);
      }
      L([0,2,0],[0,4.9,0],.05,steel);
      for(let j=0;j<5;j++)B(.64+j*.44,3.7,0,.39,1.25-j*.12,.06,iron);
      break;
    }
    case 'maple-hermes': {
      for(const s of both){
       for(const t of both){
        foot(s*1.75,t*1.6,.1,.1,3.2,white);
        B(0,1.6+t*1.54,s*1.6,3.55,.11,.11,white);B(s*1.75,1.6+t*1.54,0,.11,.11,3.2,white);
       }
       plate([[-2.85,.22],[-1,1.46],[-2,2.85],[-.36,2.4],[.56,2.93],[2.8,.43],[1,.85],[-.8,.44]],s*1.62,.045,white);
       for(let i=0;i<7;i++)O(-1+i*.43,1.3+.32*sin(i*3),s*1.65,.13,.26,.03,black,i);
       C(0,s*1.62,5.7,.1,3);
      }
      for(let i=-1;i<=1;i++){B(i,1.6,0,.93,.93,.09,white);B(i,1.6,.05,.69,.69,.02,black);B(i,1.6,0,.04,3,.04,black)}
      break;
    }
    case 'maple-china-wall': {
      for(const s of both){
       for(let j=0;j<12;j++){
        const t=j/6-1,u=t+1/6;
        F([[2.445*t,-.06,s*.885],[2.445*u,-.06,s*.885],[1.36*u,2.25,s*.29],[1.36*t,2.25,s*.29]], [rust,0x99472c,0xa14d2e][j%3]);
       }
       F([[s*2.445,-.06,-.885],[s*2.445,-.06,.885],[s*1.36,2.25,.29],[s*1.36,2.25,-.29]],0x813b27);
      }
      B(0,2.23,0,2.72,.04,.58,rust);C(0,0,4.89,1.77,2.25);
      break;
    }
    case 'maple-la-ville-blanche': {
      D(0,0,-.1,6.6,.58,white,.55);P(0,0,.58,6.5);
      for(let j=0;j<8;j++){
       const a=j*pi/4;frame(11.44*sin(a),11.44*cos(a),a);
       for(const s of both){B(2.7*s,2,0,.22,4.31,.33,rust,0,s*.35);C(2.7*s,0,1.6,.36,4)}
       B(0,4,0,4.25,.24,.33,rust);C(0,0,4.25,.33,4.12,0,3.88);
      }
      break;
    }
    case 'maple-signal-pour-takis': {
      for(const s of both){
       for(let j=0;j<6;j++){
        const x=(j-2.5)*3.3,h=1.35+2*sin(j*pi/5);
        foot(x,s*1.9,3.28,.17,h,rust);
        for(let k=0;k<5;k++)L([x-1.46,h*(k+.5)/5,s*1.78],[x-1.46,h*(k+.5)/5,s*2.04],.065,iron);
        rock(x,h*.21,s*.81,1.68,h*.38,.93,grey);
       }
       B(s*2,4,s*3,.56,9.7,.55,iron,0,s*.57);C(s*3.8,s*3,1.8,.6,3);
      }
      break;
    }
    case 'maple-souvenir-de-1955-ou-2026-roberval': {
      foot(-4,0,1,1,3.6,iron);rock(-4,4,0,1,.65,.82,stone);B(-1,.05,0,6,.1,.84,rust);
      function house(x,y,z){
       B(x,y+.26,z,.58,.52,.79,grey);plate([[x-.37,y+.52],[x,y+.84],[x+.37,y+.52]],z,.87,rust);
       B(x,y+.2,z+.4,.15,.39,.04,black);
      }
      foot(3,0,4,3,.32,iron);
      for(let i=0;i<5;i++)for(const j of both)house(1.5+i*.73,.32,j*.75);
      foot(0,-3,.33,.41,2.4,rust);house(0,2.4,-3);
      for(let i=0;i<2;i++){const h=.6+i*.5;B(-2+3*i,h,3,2,.14,.9,iron);for(const j of both)for(const k of both)L([-2+3*i+j*.7,0,3+k*.46],[-2+3*i+j*.7,h,3],.06,rust);C(-2+3*i,3,2,.9,h)}
      break;
    }
    case 'maple-cheval-a-plume': {
      for(const s of both)rock(s*.69,.27,0,.67,.38,1.05,grey);
      plate([[-1.53,.9],[-1.18,1.32],[.18,1.86],[.76,2.04],[.66,1.77],[1.55,.43],[.1,.39],[-.25,.96],[-1.32,.55]],0,1.23,sand);
      for(const s of both){rock(.17,1.48,s*.6,.14,.1,.04,grey);rock(-1.2,.91,s*.6,.12,.085,.04,grey)}
      plate([[.26,1.78],[.57,2.24],[1.49,2.45],[1.14,2.1],[.75,1.94]],0,.32,red);C(0,0,3.1,1.92,2);
      break;
    }
    case 'maple-site-interlude': {
      for(let i=-2;i<=2;i++){
       const a=i*20.87,b=i*3.1,g=grade(a,b);
       frame(a,b,.15);
       for(let j=0;j<7;j++){
        const r=.27+j*.043,y=g+.29+j*.555;
        rock(0,y,0,r,.33,r,j%2?grey:stone,6);H(0,y,0,r+.04,.026,steel,pi/2,0,10);
       }
       for(let j=0;j<9;j++){
        const t=tau*j/9;L([.28*cos(t),g,.28*sin(t)],[.6*cos(t),g+4,.6*sin(t)],.028,steel);
       }
       for(let j=1;j<=3;j++){rock(0,g+.23,-j*.4,.31,.26,.29,grey);H(0,g+.24,-j*.4,.32,.025,steel,0,0,10)}
       C(0,-.44,1.16,1.94,g+4);
      }
      break;
    }
    case 'maple-la-pierre-et-le-feu': {
      plate([[-2,0],[-.9,.7],[-1.4,.86],[-.3,1.39],[-.56,2.46],[.14,1.93],[1.15,3.04],[.53,1.41],[2,1.88],[.63,.38],[1.35,0]],0,.48,rust);
      for(const s of both)F([[-1.81,.04,s*.24],[.45,.9,s*.61],[1.11,3,s*.24]],0xc26b42);
      C(0,0,3.5,1.1,1.6);
      break;
    }
    case 'maple-les-voutes-dulysse': {
      for(let j=0;j<12;j++)for(let k=0;k<6;k++)B(j-5.5,0,(k-2.5)*.92,.99,.14,.91,(j+k)%2?stone:grey);
      for(let i=-1;i<=1;i++){
       B(0,.11,i*1.8,12.26,.1,.33,iron);
       grid(32,1,(u,v)=>[12.26*u-6.13,.14+.96*sin(pi*u),i*1.8+v*.39],rust);
       for(let j=-5;j<=5;j++)C(j,i*1.8+.13,1,.62,.14+.96*cos(j*pi/12));
      }
      break;
    }
    case 'maple-from-a': {
      for(let i=-1;i<=1;i++){
       const f=(u,v)=>{const t=(i*2+u*1.91-.955)*.24,a=tau*v,r=.72+.03*cos(a*18);return [(3.85+r*cos(a))*sin(t),(3.85+r*cos(a))*cos(t)-2.9,r*sin(a)]};
       grid(10,72,f,stone);C(i*1.84,0,2,1.5,i?1.32:1.7);
       if(i<1)L(f(1,.25).map((n,k)=>k===2?0:n),[(3.85)*sin((i*2+1.05)*.24),3.85*cos((i*2+1.05)*.24)-2.9,0],.74,black);
      }
      break;
    }
    case 'maple-ecluses': {
      for(let j=-3;j<=3;j++){
       const s=j%2?1:-1;
       B(0,2.04,j*.16,.24,4.29,.15,s===1?steel:0x8599a1,0,s*.26);
       B(0,2.04,j*.16+.066,.11,4.26,.025,white,0,s*.26);
      }
      L([0,2,-.67],[0,2,.67],.132,grey);C(0,0,1.35,1.14,4.15);
      break;
    }
    case 'maple-explorer': {
      for(let i=0;i<3;i++){
       const t=tau*i/3;L([sin(t),-.1,cos(t)],[0,3.21,0],.074,iron,.04);
      }
      P(0,0,1,3.24);plate([[-1.06,3.63],[-.62,3.24],[.67,3.24],[1.06,3.62]],0,.43,rust);
      for(let j=-1;j<=1;j++){
       const x=j*.63,y=4.13-.14*Math.abs(j);
       L([x,3.46,0],[x,y+.71,0],.031,steel);
       grid(9,9,(u,v)=>[x+(u-.5)*.58,y+v-.51,.16*sin(pi*v)],sand);
       O(x,y,.16,.154,.228,.084,stone);O(x,y,.25,.03,.063,.04,sand);
       for(const s of both)O(x+s*.069,y+.044,.238,.036,.014,.012,iron);
       line([[x-.29,y+.5,0],[x+.29,y+.5,0]],.023,grey);
      }
      break;
    }
    case 'maple-le-phare-darchimede': {
      D(0,0,-.1,6.29,.69,white,.6);P(0,0,.7,6.2);
      for(const s of both)B(s*.55,6.83,0,.37,1.56,.87,black,0,-s*.69);
      for(let j=0;j<12;j++){
       const t=j*tau/12,r=3.5+.67*cos(j*8);
       frame(r*sin(t),r*cos(t),t+.47);
       if(j%3){rock(0,.44,0,.85,.57,.65,j%2?grey:stone);P(0,0,.8,1)}
       else{L([-1,.62,0],[1,.62,0],.65,white);C(0,0,2,1.3,1.3)}
      }
      frame();B(2,1.09,1,.28,3.35,.44,iron,0,-.79);C(2,1,2.6,.44,2.4);
      break;
    }
    case 'maple-hommage-a-rene-levesque': {
      for(let j=-4;j<=4;j++){
       const x=j*2.1,z=1.48*sin(j*1.2),y=4.04-.22*Math.abs(j);
       foot(x,z,1.49,1.49,.38,stone);D(x,z,.38,y-.38,.5,stone);D(x,z,y-.2,.25,.54,steel);P(x,z,.52,y);
       O(x,y+.41,z,.31,.52,.31,0xe6ac51,-.24);
       L([x+.11,y+.58,z],[x-.18,y+1.14,z],.22,0xffdb88,.01);
      }
      break;
    }
    case 'maple-les-cariatides': {
      B(0,0,0,17.23,.12,6.1,white);
      for(const s of both){B(0,.09,s*3,17.23,.17,.14,iron);B(s*8.54,.09,0,.15,.17,6,iron)}
      D(-4,0,0,2.6,.37,grey);P(-4,0,.37,2.6);
      for(const [x,z,a] of [[7,0,pi/2],[-6.2,0,pi/2],[-8.1,0,pi/2],[-7.15,1,0],[-7.15,-1,0]]){
       frame(x,z,a);
       for(const s of both)plate([[1.01,.06],[.38,.06],[.16,1.2],[.22,1.63],[.83,2.4],[1.01,2.4]].map(([x,y])=>[x*s,y]),0,.11,rust);
       plate([[-.65,2.4],[-.16,1.9],[-.2,2.16],[0,2.31],[.2,2.16],[.16,1.9],[.65,2.4]],0,.11,rust);
       B(0,2.5,0,2.45,.24,x===7?.5:1.1,grey);C(0,0,2,.16,2.62);
      }
      break;
    }
    case 'maple-story-rock': {
      O(0,1.12,0,1.2,1.32,1.1,grey,0,0,17);P(0,0,1.14,2.44);
      const mark=(u,v)=>[u,1.12+v,1.1*Math.sqrt(1-u*u/1.44-v*v/1.7424)];
      Tub(path(68,t=>mark(.57*t*cos(17*t),.57*t*sin(17*t))),.023,sand);
      for(let i=0;i<15;i++){
       const a=i*tau/15;
       line([[.71,-.12],[.93,0],[.71,.12],[.78,0]].map(([r,t])=>mark(r*cos(a+t),r*sin(a+t))),.023,sand);
      }
      break;
    }
    case 'maple-vortexit-ii': {
      for(const s of both)for(let i=0;i<9;i++){
       const r=.22+.064*i,x=-6.85+1.25*i,z=s*(3.6-.19*i)+1.02*sin(i*.61);
       rock(x,r*.78,z,r,r,r,grey);P(x,z,r,1.78*r);
      }
      for(let i=-1;i<=1;i++){
       rock(5.75,1.06,i*2,.58,1.22,.58,stone);P(5.75,i*2,.58,2.2);
       if(i)rock(5.75,2.41,i,.62,.29,1.25,grey);
      }
      break;
    }
    case 'maple-the-passing-song': {
      for(let j=0;j<12;j++){
       const a=j*tau/12;frame(0,0,a);foot(0,3.21,1.6,.94,.16,stone);
       L([0,.16,3.42],[0,3.36,3.42],.064,iron);P(0,3.42,.09,3.36);
       for(let k=0;k<3;k++){
        const r=3.02-k*.93,y=3.57+.42*k,w=r*.17;
        const p=[[-.46,-.54],[-1,-.39],[-.69,-.21],[-.76,.19],[-1,.35],[-.32,.43],[0,.64],[.32,.43],[1,.35],[.76,.19],[.69,-.21],[1,-.39],[.46,-.54],[0,-.43]].map(([u,v])=>[u*w,y-v*.45,r+v]);
        for(let i=0;i<p.length;i++)F([[0,y,r],p[i],p[(i+1)%p.length]],j%2?rust:0x733924);
       }
       L([0,3.34,3.43],[0,4.56,.69],.041,iron);
      }
      frame();H(0,4.53,0,.7,.05,iron,pi/2);
      break;
    }
    case 'maple-sans-titre-1480': {
      rock(0,.32,0,1.03,.42,.67,grey);
      for(const s of both){
       Tub(path(19,t=>[1.67*t-.79,1.39+s*(.65-.52*sin(pi*t*18/19)),0]),.21,sand,false,10);
       B(s*.77,2.08,0,.47,.72,.63,stone);
      }
      C(0,0,2,1.22,2.38);
      break;
    }
    case 'maple-sans-titre-1488': {
      foot(0,0,1.35,1.22,.4,stone);
      D(0,0,.4,.94,.48,grey,.53);
      for(const s of both)Tub([[s*.14,1.19,0],[s*.34,1.68,0],[s*.29,2.55,.09*s],[s*.32,3.16,0],[0,3.59,0]],.194,grey);
      D(0,0,3.4,.72,.47,grey,.022,8);
      for(let i=0;i<42;i++)rock((i%2?1:-1)*(.28+.09*sin(i)),1.48+i*.044,.18,.024,.028,.023,stone,4);
      P(0,0,.53,4.1);
      break;
    }
    case 'maple-optimax': {
      plate([[-6.25,0],[6.25,0],[5.49,.82],[-5.49,.82]],-.32,1.82,grey);
      for(const s of both){
       B(4.07*s,.38,.91,3.19,.76,.61,stone);
       B(s*.68,2.26,0,1.32,1.32,1.32,s>0?white:sand);
      }
      plate([[-2.22,1.61],[0,.81],[2.22,1.61]],0,1.58,0x965540);
      C(0,0,12.5,2.46,.83);C(0,0,3.12,1.6,2.92);
      break;
    }
    case 'maple-sans-titre-1851': {
      foot(0,0,3.35,2.67,.4,grey);
      plate([[-1.4,.4],[-.88,2],[-1.28,2.47],[-.26,3.48],[1.13,3.17],[1.46,1.15],[.98,.4]],0,1.55,sand);
      O(-.49,1.45,.65,.96,1.05,.64,stone,.44);
      for(let i=0;i<17;i++)L([.29+i*.047,.85,.79],[-.08+i*.059,3.12,.79],.016,grey);
      for(let i=0;i<9;i++)B(-.57,1.09+i*.1,1.24,1.12,.028,.04,sand,0,.3);
      C(0,0,2.85,2.38,3.32);
      break;
    }
    case 'maple-sans-titre-1865': {
      rock(0,.33,0,.59,.43,.89,grey);
      for(const s of both){
       const fold=(u,v)=>[.13*sin(tau*u)+s*v*(.43-.09*cos(8*u)),.59+u*(2.77-.32*v),.55*v-.33+.26*cos(7*u+s*v)];
       grid(30,12,fold,s===1?white:sand);
       Tub(path(26,t=>fold(t*26/25,1)),.071,sand);Tub(path(18,t=>fold(1,t*18/17)),.066,white);
      }C(0,0,1.17,1.53,3.29);
      break;
    }
    case 'maple-sans-titre-1897': {
      plate([[-.635,0],[.57,0],[.63,2.39],[.28,2.74],[-.54,2.65]],0,.77,white);
      for(const s of both){
       for(let i=1;i<18;i++)B(0,i*.14,s*.387,1.14,.019,.038,stone);
       for(let i=1;i<10;i++)B(s*.59,i*.241,0,.069,.041,.8,stone);
      }C(0,0,1.27,.81,2.74);
      break;
    }
    case 'maple-les-soeurs-cardinales': {
      foot(0,0,3.6,1,.32,grey);
      for(const s of both){
       plate([[0,.31],[1.73,.31],[1.32,1.54],[1.7,2.44],[1.03,3.22],[1.27,3.62],[.72,4.4],[.22,3.85],[.04,2.76]].map(([u,v])=>[u*s,v]),0,.84,white);
       O(s*.89,3.62,.38,.28,.4,.11,stone,s*.38);
       line([[s*1.36,2.72,.39],[s*.84,1.8,.41],[0,2.04,.42]],.14,sand);
       for(let i=1;i<6;i++)L([s*i*.27,.35,.43],[s*i*.19,1.64,.43],.026,stone);
      }C(0,0,3.4,1,4.36);
      break;
    }
    case 'maple-lange-de-pierre': {
      plate([[-.73,0],[.65,0],[.76,1.3],[.44,1.52],[.56,2.08],[-.29,2.02],[-.38,1.73],[-.76,1.5]],0,.69,white);
      grid(19,22,(u,v)=>[(u-.5)*1.32,.12+v*1.4,.36+.19*Math.abs(sin(36*u+v*7)*cos(v*24-u*3))],sand);
      for(let j=0;j<6;j++)rock(-.23+j*.12,1.69,.34,.09,.22,.12,white,5);
      C(0,0,1.52,.95,2);
      break;
    }
    case 'maple-la-force': {
      for(let j=0;j<6;j++){
       const t=tau*j/6;
       for(let i=0;i<4;i++){
        const x=i*.7*cos(t),z=i*.33*sin(t),y=.55+i*.32+.45*sin(j*9);
        rock(x,y,z,.56,.51,.42,[iron,0x563e31,0x78422e,black][(i+j)%4],5);P(x,z,.45,y+.42);
       }
      }rock(0,.55,0,.92,.84,.91,black);
      break;
    }
    case 'maple-sans-titre-1974': {
      foot(0,0,1.02,.84,.62,stone);
      for(const s of both)for(const t of both){
       H(.211*s,1.29+t*.28,0,.211,.103,sand,.13*t,.22*s);
       Tub([ [0,1.29,0],[.33*s,1.29+.1*t,.14],[.39*s,1.29+.42*t,0],[.1*s,1.29+.56*t,-.03]],.1,white);
      }C(0,0,1,.53,1.97);
      break;
    }
    case 'maple-obelisque-oblique': {
      L([-.42,-.1,0],[.49,5.46,0],.52,steel,.012,4);
      for(let i=0;i<4;i++){
       const y=1.15+i*.97;frame(-.42+.91*y/5.46,0,i*pi/2);
       const p=[[-.38,y-.39,0],[1.02,y+.33,0],[-.23,y+.43,0],[-.38,y-.39,0]];
       line(p,.067,steel);for(let j=1;j<4;j++)F([p[j-1],p[j],[...p[j].slice(0,2),.23],[...p[j-1].slice(0,2),.23]],steel);
       // Follow each pointer in its rotated frame, leaving space below the tip.
       C(-.14,.1,.56,.32,y+.49,0,y-.44);
       C(.37,.1,.48,.32,y+.46,0,y-.14);
       C(.84,.1,.48,.32,y+.42,0,y+.09);
      }frame();P(-.33,0,.65,3);
      // Follow the taper above the ground contact.
      P(.14,0,.22,3.8,3);
      P(.28,0,.15,4.6,3.8);
      P(.42,0,.09,5.46,4.6);
      break;
    }
    case 'maple-trois-disques': {
      for(const [a,w,h,tip,r] of [[.11,10.8,11.2,-6.1,2.28],[1.12,8.37,9.6,5,1.95],[-.85,9,13.8,3.21,2.69]]){
       frame(0,0,a);
       for(const s of both){
        const edge=(t,k)=>[s*(w*cos(t*pi/2)*(1-.24*k)+.74*k),h*sin(t*pi/2)*(1-.3*k),0];
        grid(24,1,edge,steel);
        for(let j=0;j<11;j++){
         const [u,v]=edge(j/12,.32);L([u,v,-.13],[u,v,.13],.084,grey);
        }
        L(edge(0,.89),edge(.97,.89),.11,grey);
        C(s*w*.898,0,w*.24,.44,4.2);
       }
       const y=h+4.81;
       plate([[-3,h-1.56],[tip,y+.5],[.7,h-.62],[1,h-2.7]],0,.19,steel);
       L([tip,y,-.11],[tip,y,.11],r,steel,r,44);
       if(a<1)plate([[0,h-1.55],[-tip*1.28,h+5.42],[1.44,h-1]],0,.17,steel);
      }
      break;
    }
    case 'maple-la-ville-imaginaire': {
      for(const [x,z,a,h,w] of [[0,0,0,19,7.2],[-8,-3,.78,9,4],[8,4,.8,6,3.9],[-9,5,-.65,3.6,3],[10,-6,-.71,4.8,4]]){
       frame(x,z,a);
       for(const s of both){
        foot(w*s/2,0,1.66,1.82,h-1.22,stone);
        for(let i=1;i<h-1.3;i+=1.48)B(w*s/2,i,0,1.69,.027,1.85,grey);
       }
       B(0,h-.61,0,w+2.06,1.22,1.92,sand);C(0,0,w,1.92,h,0,h-1.22);
      }
      break;
    }
    case 'maple-larc': {
      const arc=t=>[-2.02*cos(pi*t),2.82*sin(pi*t),.12*sin(7*t)];
      Tub(path(34,t=>arc(t*34/33)),.229,grey,false,13);
      for(let i=0;i<12;i++){
       const a=tau*i/12;
       Tub(path(27,t=>{const [x,y,z]=arc(t*27/26);return [x+.22*cos(a)*cos(t*pi),y-.22*cos(a)*sin(t*pi),z+.22*sin(a)]}),.018,stone);
      }
      for(const s of both){
       for(let i=0;i<6;i++)L([s*1.96,.68,0],[s*2+.35*cos(i),0,.55*sin(i)],.17,grey,.065);
       P(s*1.98,0,.43,1.84);
       // Bridge each curved shoulder between the root and crown contacts.
       C(s*1.44,-s*.11,.74,.5,2.16,0,1.8);
      }C(0,0,3.2,.6,3.05,0,2.14);
      break;
    }
    case 'maple-orbite-optique-no-2': {
      D(0,0,-.1,.32,6.15,grey);D(0,0,.22,.06,5.99,0x528791);D(0,0,.28,6,.65,grey,.31);
      for(const n of [31,48])for(let j=0;j<n;j++){
       const a=j*tau/n,r=n===31?2:5.72,h=n===31?6.93+1.07*sin(5*a):2.34+.77*cos(3*a);
       frame(r*sin(a),r*cos(a),a+pi/2);
       plate([[-.22,.22],[.15,.22],[.48,h*.64],[r,h],[.26,h*.86],[-.27,h*.44]],0,.12,j%2?stone:white);
      }frame();P(0,0,6.15,1.33);
      break;
    }
    case 'maple-totem-kwakiutl': {
      const cedar=0xa35b36;
      D(0,0,-.1,21.24,.475,cedar,.41,18);P(0,0,.59,21.3);
      for(let i=0;i<6;i++){
       const y=1.95+3.49*i;
       // The carved faces project beyond the shaft. Keep the beak overhead.
       C(0,.55,.76,.46,y+.48,0,i?y-.68:0);
       if(i===2||i===4)C(0,.74,.8,.26,y-.37,0,y-.61);
       if(i===5)C(0,1,.3,.76,y+.15,0,y-.31);
       D(0,0,y-1.77,.17,.49,black);
       O(0,y,.32,.47,.99,.32,i%2?black:cedar,0,0,10);
       for(const s of both){
        O(s*.22,y+.32,.58,.23,.24,.105,bronze,s*.32,0,9);
        O(s*.22,y+.32,.66,.16,.1,.053,white,0,0,8);
        O(s*.22,y+.32,.71,.069,.082,.034,black,0,0,8);
        O(s*.32,y+.94,.26,.145,.36,.154,black,-.27*s,0,8);
        Tub([[s*.34,y-.74,.4],[s*.4,y-1.22,.31],[s*.13,y-1.41,.47]],.073,black);
       }
       O(0,y-.41,.61,.4,.16,.107,red,0,0,10);
       if(i===5)L([0,y,.53],[0,y-.19,1.37],.31,black,.04);
       else if(i===3)for(const s of both)O(s*.41,y,.52,.18,.32,.215,red);
       else if(i===4||i===2){O(0,y-.49,.74,.48,.11,.12,stone);O(.31,y-.45,.85,.03,.03,.02,black)}
       else if(i===1)for(const s of both)B(s*.1,y-.51,.73,.16,.38,.05,white);
       else O(0,y,.59,.126,.24,.19,cedar);
      }
      break;
    }
    case 'maple-iris': {
      D(0,0,0,.71,.42,steel,.24);P(0,0,.71,1.7);
      for(let i=0;i<4;i++){
       frame(0,0,i*pi/2);
       const petal=(u,v)=>[(u-.5)*(.2+1.44*sin(pi*v)),.43+2.87*v-.3*u*u,.13+1.56*v*v+.25*sin(pi*u)];
       grid(15,28,petal,steel);
       // Follow the four flaring petals above the central post.
       C(0,.76,1.62,.36,2.05,0,1.7);
       C(0,1,1.46,.42,2.45,0,2.05);
       C(0,1.29,1.08,.46,2.85,0,2.45);
       C(0,1.64,.58,.6,3.3,0,2.85);
       for(let j=1;j<12;j++)Tub(path(8,t=>petal(t*8/7,j/12)),.019,grey,false,5,9);
      }
      break;
    }
    case 'maple-fontaine-wallace': {
      foot(0,0,.82,.82,.16,bronze);B(0,.55,0,.59,.78,.59,bronze);
      C(0,0,.59,.59,.94);P(0,0,.35,2.2);
      P(0,0,.41,1.06,.95);P(0,0,.41,2.52,2.2);
      P(0,0,.29,2.58,2.52);P(0,0,.18,2.61,2.58);P(0,0,.09,2.75,2.61);
      D(0,0,.95,.11,.31,bronze,.41);
      for(let i=0;i<4;i++){
       frame(0,0,i*pi/2);
       L([0,.23,.31],[0,.81,.31],.014,black);
       for(const s of both)line([[0,.58,.31],[.09*s,.66,.31],[.09*s,.81,.31]],.013,black);
       Tub([[-.16,.33,.31],[.1,.43,.31],[.16,.53,.31],[.07,.57,.31]],.034,bronze);
       D(0,.25,1.06,.59,.15,bronze,.076,11);
       O(0,1.77,.25,.113,.2,.089,bronze);O(0,2.05,.25,.09,.13,.083,bronze);
       for(const s of both)line([[.084*s,1.86,.24],[.17*s,2,.26],[.12*s,2.23,.26]],.033,bronze);
       H(0,2.2,.25,.071,.023,bronze);
      }
      D(0,0,2.24,.09,.41,bronze);
      O(0,2.32,0,.396,.29,.396,bronze);D(0,0,2.58,.17,.09,bronze,.02);
      break;
    }
    case 'maple-signe-solaire': {
      foot(0,0,1.38,.84,.44,grey);
      for(const s of both)grid(62,26,(u,v)=>{
       const a=pi*u,r=sin(v*pi),y=cos(v*pi);
       return [1.65*cos(a)*r,1.59+1.18*y,s*(.45+.076*sin(32*y)-.32*Math.exp(-65*y*y))*r*sin(a)];
      },0x967347);
      C(0,0,3.3,1.004,2.77);
      break;
    }
    case 'maple-girafes': {
      for(let i=0;i<4;i++){
       const a=i*pi/2,h=11.31-.66*i;frame(.73*sin(a),.73*cos(a),a);
       for(const s of both)for(const k of both){
        line([[s*.29,0,k*.29],[s*.21,3.21,k*.23],[s*.18,h-.63,.22+k*.14],[s*.18,h,.79]],.042,iron);
       }
       for(let j=0;j<12;j++){
        const y=.41+(h-.81)*j/12,r=.31+.13*sin(j*.56);
        Tub(path(10,t=>[r*cos(5.83*t),y+.31*t,.02*y+r*sin(5.83*t)]),.031,rust,false,5,11);
       }
       Tub([[0,h-.86,.17],[0,h+.42,.29],[0,h,.86],[0,h-.16,.56]],.067,iron);
       P(0,0,.45,h);
      }
      break;
    }
    case 'maple-migration': {
      for(let i=0;i<6;i++){
       const t=i*tau/6,k=cos(t),s=sin(t);
       const p=[.62*k,2.26+.46*s,.49*s],q=[1.27*k,3.11,.89*s];
       Tub([[0,2,0],p,q],.24,iron);
       // The outer caps complete the municipal 4.06 m span.
       L(q,[2.02*k,4.65-.84*Math.abs(s),1.13*s],.23,iron,.012);
       if(i<5){
        const a=1.62*k,b=.99*s;
        L(p,[a,Math.min(0,grade(a,b)-.04),b],.34,iron,.051);
        P(1.42*k,.93*s,.31,2.26);
       }
       L(p,[p[0],p[1],p[2]+.29],.073,grey,.073,6);
      }P(0,0,.86,2.66,1.52);
      break;
    }
    case 'maple-puerta-de-la-amistad': {
      const gold=0xe59214;
      for(let j=-1;j<=1;j++){
       const y=5.5+j*1.28;
       const bottom=Math.min(0,grade(2.28*j,0))-.03,top=y/7-.007;
       B(2.28*j,(bottom+top)/2,0,.91,top-bottom,1.14,gold);
       for(let k=1;k<7;k++)B(2.28*j,y*(k+.5)/7,0,.91,y/7-.014,1.14,gold);
       for(let k=0;k<3;k++)B(2.28*j,y-.27+k*.125,0,.94+.09*k,.117,1.2,0xfab423);
       C(j*2.28,0,1,1.2,y);
      }
      B(0,5.64,0,6.04,.75,1.04,gold,0,.51);
      for(let i=-3;i<=3;i++)B(i*.74,5.883+i*.412,0,.47,.61,1.13,0xffbf37,0,.51);
      break;
    }
    case 'maple-le-phare-du-cosmos': {
      const blue=0x28558a;
      for(let i=0;i<3;i++){
       const a=i*tau/3;frame(0,0,a);
       L([0,0,1.19],[0,3.23,.27],.21,blue,.36,5);P(0,1.1,.31,2.2);
      }
      frame();D(0,0,2.64,4.48,.67,blue,.81,8);D(0,0,7.12,1.92,1.34,blue,1.16,8);
      for(let j=0;j<8;j++){
       frame(0,0,j*pi/4);
       for(let i=0;i<7;i++)B(.12*sin(i),3.14+i*.54,.67+.02*i,.49,.19,.12,i%2?steel:iron);
       H(0,8,1.18,.36,.073,steel);B(0,8,1.14,.53,.56,.12,black);
      }
      D(0,0,9,.6,1.16,blue,.4,8);P(0,0,.72,7.12,2.61);
      P(0,0,1.24,9.04,7.12);P(0,0,.78,9.6,9.04);
      break;
    }
    case 'maple-porte-de-jour': {
      for(const s of both){
       frame(3*s,0,s*.21);
       for(const t of both){
        foot(t*1.53,0,1.53,.12,2.98,rust);
        B(t*2.23,1.49,t*s*.84,.12,2.98,1.77,0x783820,-s*.15);
        C(t*2.23,t*s*.84,.12,1.77,2.98,-s*.15);
       }
       B(0,2.64,0,1.55,.68,.12,rust);C(0,0,1.55,.12,2.98,0,2.3);
      }
      break;
    }
    case 'maple-hommage-a-jerome-le-royer-de-la-dauversiere': {
      foot(0,0,1.79,.69,.67,iron);
      B(0,.735,0,1.93,.13,.81,rust);B(0,.815,0,1.91,.03,.79,0x813f2b);
      for(let j=0;j<6;j++)for(let k=0;k<33-j*2;k++){
       if((k+j)%7===0)continue;
       const x=k*.048-.81,z=j*.104-.26;
       B(x,.834,z,.009,.008,.055,0xffda8d);
       B(x+.011,.834,z+.018*cos(k),.024,.009,.009,sand);
      }C(0,0,1.93,.81,.84);
      break;
    }
    case 'maple-monument-a-jean-drapeau': {
      foot(0,0,2,2,.08,grey);
      for(const s of both){
       const z=s*.14;
       O(s*.23,.161,z+.09,.144,.109,.287,iron);
       L([s*.23,.21,z],[s*.17,1.36,0],.119,bronze,.171);
       L([s*.35,2.18,0],[s*.56,1.79,z+.16],.159,bronze,.122);
       L([s*.56,1.79,z+.16],[s*.77,2+s*.16,.53],.122,bronze,.086);
       O(s*.82,2+s*.16,.61,.107,.068,.146,bronze,s*.6);
       for(let j=0;j<4;j++)L([s*(.75+j*.042),2+s*.16,.67],[s*(.78+j*.045),2.07+s*.16,.83],.018,bronze);
      }
      O(0,1.8,0,.478,.598,.274,bronze);
      plate([[-.41,1.21],[.41,1.21],[.39,2.26],[-.39,2.26]],0,.418,bronze);
      plate([[-.21,2.29],[0,1.79],[.2,2.29]],.264,.023,iron);
      L([0,2.22,0],[0,2.55,0],.13,bronze);
      O(0,2.61,.05,.202,.26,.21,bronze);O(0,2.72,-.017,.205,.137,.18,iron);
      O(0,2.601,.257,.043,.065,.056,bronze);
      for(const s of both){H(s*.091,2.66,.234,.068,.013,iron);O(s*.2,2.6,0,.041,.069,.051,bronze)}
      P(0,0,.59,2.82);
      break;
    }
    case 'maple-memoire-ardente': {
      // Seat the steel plinth below the downhill edge of the promenade.
      const bottom=Math.min(0,grade(-.93,-.93),grade(-.93,.93),grade(.93,-.93),grade(.93,.93))-.08;
      B(0,(.13+bottom)/2,0,1.86,.13-bottom,1.86,steel);
      C(0,0,1.86,1.86,.13);
      for(let j=0;j<4;j++){
       frame(0,0,j*pi/2);
       for(let k=-1;k<=1;k++)for(let l=-1;l<=1;l++){
        const x=k*.655,y=1.04+l*.6;
        grid(36,1,(u,v)=>{
         const a=tau*u,r=v?1/Math.max(Math.abs(cos(a)),Math.abs(sin(a))):.32;
         return [x+r*.328*cos(a),y+r*.302*sin(a),.984];
        },(k+l)%2?0xbb8879:0xc69183);
        H(x,y,.952,.11,.028,0x80574c,0,0,12);
       }
       for(let i=0;i<8;i++)B(0,.39+i*.16,.861,1.19+.22*sin(i),.018,.014,iron);
      }
      frame();B(0,1.925,0,1.97,.09,1.97,0xc59182);C(0,0,1.97,1.97,1.97);foot(1.54,.29,.15,.17,1.69,steel);
      break;
    }
    case 'maple-mastodo': {
      for(let i=0;i<3;i++){
       const a=tau*i/3,x=1.16*cos(a),z=1.16*sin(a);
       D(x,z,-.1,2.47+x*.42,.29,0x977331);P(x,z,.29,2.37+x*.42);
      }
      const bowl=(u,v)=>{const r=.42+2.24*v,x=r*cos(tau*u),y=1.26*v*v;return [.92*x-.39*y,1.89+.39*x+.92*y,r*sin(tau*u)]};
      grid(52,14,bowl,bronze);Tub(path(52,t=>bowl(t,1)),.087,0x856441,true,7,52);D(0,0,1.78,.17,.53,bronze);
      P(0,0,2.57,3.4,1.31);
      break;
    }
    case 'maple-fontaine': {
      foot(0,0,14.5,11.95,.19,stone);B(0,.2,0,13.91,.035,11.34,0x54878a);
      for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
       if(!i&&!j)continue;
       const x=i*1.48,z=j*1.71;
       D(x,z,.2,4.06,.068,steel,.061,9);D(x,z,4.26,.19,.114,grey,.079,9);
       H(x,4.45,z,.071,.027,steel,pi/2,0,10);P(x,z,.13,4.48);
      }
      break;
    }
    case 'maple-la-peur': {
      foot(-.36,0,2.48,1.21,.18,grey);
      for(let i=-2;i<=2;i++){
       B(-.73+i*.06,1.91,0,.044,3.47,.23,steel);
       B(-.73,2.74+i*.06,.11,1.68,.044,.11,i%2?grey:steel);
      }
      L([-.64,.79,.19],[-.64,.87,.44],.63,steel,.63,32);
      line([[-.53,.82,.44],[-.49,.88,.58],[-.48,1.02,.63]],.039,sand);
      for(let i=0;i<3;i++)B(.42,.31+i*.25,0,.79,.25,.74,[sand,stone,white][i]);
      rock(1.34,.26,0,.29,.31,.32,0x38754b);P(1.34,0,.32,.58);C(-.6,0,1.48,1.18,1.46);C(-.73,0,.34,.33,3.65);C(.42,0,.8,.75,.94);
      break;
    }
    case 'maple-force': {
      for(const s of both){
       foot(s*11.3,0,22.4,29,.16,stone);
       B(s*11.3,.17,0,21.69,.04,28.3,0x447981);
      }
      for(let i=-3;i<=3;i++){
       frame(5.26*i+1.64,0,.18);
       for(const s of both){
        const pts=[[1.53,0],[1.53,3.3]];
        for(let j=10;j>=0;j--)pts.push([j%2?.48:.12,j*.33]);
        plate(pts.map(([x,y])=>[s*x,y]),0,1.24,stone);
        for(let j=1;j<10;j+=2)line([[s*.48,j*.33,.63],[s*.12,j*.33+.33,.63]],.032,grey);
       }
       C(0,0,3.06,1.24,3.3);
      }
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const metal=/steel|bronze|iron|aluminium/i.test(work.material);
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:metal?.46:.79,metalness:metal?.42:.03});
  reliefFinish(material);
  const mesh=new T.Mesh(geometry,material);
  mesh.name=work.name;mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
