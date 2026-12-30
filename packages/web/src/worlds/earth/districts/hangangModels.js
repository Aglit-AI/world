import * as T from 'three';
import {sculpture} from './artGeometry.js';

// SOMA red trail. Original metric studies from the individual catalogue photos.
// Kinetic works are caught in one position. Local +Z faces the approach.
export function hangang({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,contact,post,shape,grid,block:B,oval:O,beam:L,disk:D,tube:Tub,hoop:H}=sculpture(x,z,ground,store,offset);
  frame(0,0,work.yaw);
  const {sin,cos,PI:P}=Math, pair=[-1,1], W=0xeee9dc,G=0xaaa597,K=0x262529,
    S=0xcddbe0,A=0x788b95,R=0x91482f,U=0x663829,V=0x504639,F=0x486961,Y=0xeeb431;
  const each=(n,f)=>{for(let i=0;i<n;i++)f(i,2*P*i/n)};
  function plate(points,d,c,z=0){
    const outline=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
    shape(new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false}).translate(0,0,z-d/2),c);
  }
  function slab(w,d,h=.12,c=G){
    B(0,h/2-.04,0,w,h+.08,d,c);contact(0,0,w,d,h);
  }
  function rod(points,r,c){for(let i=1;i<points.length;i++)L(points[i-1],points[i],r,c)}
  switch(id){
  case 'hangang-camargo': {
    slab(.72,.68,.19);
    plate([[-.2,.19],[-.14,1.61],[-.02,1.69],[-.04,.19]],.36,W);
    plate([[-.03,.19],[.04,1.65],[.18,1.68],[.2,.19]],.39,0xdedbd2);
    contact(0,0,.4,.4,1.69);
    break;
  }
  case 'hangang-crest': {
    slab(2.68,.54,.23,W);
    each(6,i=>{
      const r=.21+i*.206;
      grid(32,1,(t,j)=>{const a=-1.32+t*4.38,q=r-.065*j;return [q*cos(a),.3+r*.84+q*sin(a)*.81,.015]},V);
      L([-.32*r,.24,0],[-.52*r,.3+.53*r,0],.026,V);
    });
    contact(0,0,2.6,.12,2.1);
    break;
  }
  case 'hangang-shawl': {
    slab(1,.83,.16);
    O(0,1,0,.39,.89,.29,V);O(0,1.88,.04,.19,.26,.21,V);
    O(0,1.88,.2,.122,.164,.091,0x89735b);O(0,1.86,.29,.032,.057,.036,V);
    for(const s of pair){
      O(.14*s,.23,.1,.11,.07,.19,K);
      Tub([[0,2.13,0],[s*.22,1.81,.11],[s*.34,1.48,.16],[s*.07,1.2,.29],[s*.25,.41,.18]],.079,F);
      O(.055*s,1.21,.34,.065,.099,.06,V);
      each(4,i=>L([s*.08,1.12,.29],[s*(.04+.071*i),.32,.24-.025*i],.017,V));
    }
    post(0,0,.41,2.16);
    break;
  }
  case 'hangang-arrow': {
    slab(.84,.74,.14);
    each(8,i=>{const r=.25-.014*i;D(0,0,.14+i*.33,.34,r,i%2?V:K,r*.72,7);D(0,0,.15+i*.33,.041,r,F,r,7)});
    D(0,0,2.77,.57,.062,V,.019,6);post(0,0,.26,3.34);
    break;
  }
  case 'hangang-naraha': {
    slab(.54,.54,.38,0x494543);
    plate([[-.25,.38],[.25,.38],[.05,.9],[-.07,.9]],.48,0x696364);
    B(0,.895,0,.11,.016,.48,V);contact(0,0,.51,.51,.91);
    break;
  }
  case 'hangang-signal': {
    D(0,0,-.08,5.18,.059,K,.026);D(0,0,0,.18,.25,V);
    each(15,i=>{B(-.115,.42+i*.219,0,.32,.061,.17,K);D(0,0,.4+i*.219,.055,.09,A)});
    post(0,0,.27,5.1);
    break;
  }
  case 'hangang-mobile': {
    D(0,0,-.1,2.07,.047,A,.022);D(0,0,1.89,.15,.091,S);
    each(4,(i,a)=>{const p=[1.63*cos(a),2.42+.36*(i%2),1.63*sin(a)];L([0,1.96,0],p,.021,S);L(p,[p[0]*.94,p[1]+.12,p[2]*.94],.038,A)});
    post(0,0,.14,2.05);
    break;
  }
  case 'hangang-brace': {
    for(const s of pair){
      B(-.29,.65,s*.66,.21,1.38,.24,A,-.03,-.51);
      B(.33,1.02,s*.66,1.19,.22,.24,G,0,-.49);
      L([s*.38,.29,-.77],[s*.38,.29,.77],.29,A);
      L([s*.38,.29,.77],[s*.38,.29,.8],.12,K);
    }
    B(.65,.59,0,.19,.73,1.53,A,0,-.5);contact(0,0,1.79,1.6,1.3);
    break;
  }
  case 'hangang-odds': {
    each(4,i=>Tub(Array.from({length:18},(_,j)=>{const a=j*P/9;return [(-.53+i*.33)+(.72-.08*i)*cos(a),.87+(.78-.09*i)*sin(a),.31*sin(2*a+i)]}),.077+i*.014,i%2?U:R,true));
    Tub([[.14,.54,0],[.6,1.8,.3],[1.32,2.16,0],[.52,2.36,-.4],[-.25,2.11,0],[.7,1.76,.42],[.27,.18,.18]],.035,U);
    contact(0,0,2.44,1.12,1.7);
    break;
  }
  case 'hangang-cascella': {
    slab(1.1,.6,.19);
    O(0,.35,0,.55,.31,.29,W);
    for(const s of pair)B(.29*s,1.13,0,.22,1.36,.35,W);
    H(0,1.99,0,.34,.17,W);
    B(0,1.63,0,.85,.14,.54,G,0,.13);
    contact(0,0,.97,.55,2.5);
    break;
  }
  case 'hangang-rickey': {
    slab(.82,.75,.46);
    D(0,0,.46,4.66,.103,A,.061);
    L([-1.13,5,0],[1.13,5,0],.054,S);
    for(const s of pair){
      L([s*1.1,5,-.14],[s*1.1,5,.14],.102,A);
      L([s*1.1,5,.12],[s*1.75,5+1.8*s,.12],.083,S,.014,4);
      L([s*1.1,5,.12],[s*.49,5-1.53*s,.12],.083,S,.024,4);
    }
    post(0,0,.16,5.13);
    break;
  }
  case 'hangang-lake-city': {
    each(12,i=>{
      const a=(i%4-1.5)*.91,b=(Math.floor(i/4)-1)*.65,h=.53+.89*(.5+.5*sin(i*13));
      D(a,b,-.1,2.43,.043,V);post(a,b,.09,2.32);
      B(a,2.28+h/2,b,.67,h,.59,i%2?F:V);
      B(a,2.29+h,b,.74,.046,.65,K);
      each(3,j=>B(a-.19+j*.19,2.56,b+.3,.076,.235,.025,K));
    });
    break;
  }
  case 'hangang-sphinx': {
    slab(.83,.7,.42,V);O(-.16,.61,0,.29,.2,.31,K);
    B(-.045,.83,0,.79,.062,.56,V);
    each(5,i=>B(.075,.91+i*.071,0,.85,.052,.62,K,0,i*.068));
    contact(0,0,.9,.64,1.39);
    break;
  }
  case 'hangang-rosas': {
    B(0,.52,0,.39,1.09,.37,G);
    each(9,i=>B(-.18+i*.044,.53,.188,.033,1+.045*cos(i),.035+.03*sin(i),i%2?G:V));
    L([0,1.26,-.19],[0,1.26,.105],.24,W);
    H(0,1.26,.109,.16,.077,W);O(.01,1.26,.108,.095,.087,.016,G);
    contact(0,0,.4,.4,1.5);
    break;
  }
  case 'hangang-light': {
    slab(3.4,3.4,.19,V);
    each(4,(i,a)=>{
      const u=1.63*cos(a)-1.63*sin(a),v=1.63*sin(a)+1.63*cos(a);
      L([u,.18,v],[0,5.5,0],.075,U);
      L([u,.18,v],[-v*.46,3.05,u*.46],.037,R);
      each(8,j=>{const t=1-j/9,h=.22+j*.586;
        L([u*t,h,v*t],[-v*t,h,u*t],.028,j%2?A:V);
        L([u*t,h+.026,v*t],[-v*t,h+.026,u*t],.014,S);
      });
      each(5,j=>L([u-(u+v)*j/5,.19,v+(u-v)*j/5],[0,5.48,0],.022,0x94b9bb));
    });
    contact(0,0,2.98,2.98,2.55);
    break;
  }
  case 'hangang-isaac': {
    plate([[-1.45,4.19],[-.36,4.7],[.36,4.7],[1.45,4.19],[.56,4.15],[.42,1.56],[1.5,.39],[1.36,.16],[.36,.72],[.2,0],[-.23,0],[-.39,.73],[-1.4,.14],[-1.5,.4],[-.42,1.6],[-.59,4.16]],.2,U);
    for(const s of pair){
      plate([[0,4.32],[.51*s,4.23],[.24*s,3.02],[0,2.89]],.044,R,.13);
      O(s*.225,3.82,.16,.069,.096,.018,K);
      O(s*.14,.83,.11,.083,.048,.019,K);
      B(0,1.25+s*.14,.12,.54,.047,.03,K);
    }
    contact(0,0,2.98,.31,4.7);
    break;
  }
  case 'hangang-rider': {
    O(0,1.17,0,.8,.51,.45,0xbe4126);
    for(const s of pair)for(const t of pair){
      D(.49*s,.28*t,0,1.23,.113,0x99291d,.15);
      D(.49*s,.28*t,0,.14,.13,K);
    }
    L([.06,1.45,0],[-.21,2.82,0],.366,0xd1271b,.29);
    O(-.36,3.11,0,.33,.44,.33,Y,.41);O(-.57,3.56,0,.21,.25,.22,R);
    for(const s of pair)O(-.44,3.15,s*.31,.053,.062,.034,K);
    contact(0,0,1.56,.89,1.61);
    break;
  }
  case 'hangang-impact': {
    grid(26,16,(t,q)=>{const a=t*2*P,h=q*P,r=sin(h)**.62*(1+.061*cos(5*a+2*h));return [1.46*r*cos(a),1.18-1.22*cos(h),.92*r*sin(a)]},G);
    each(7,i=>Tub(Array.from({length:12},(_,j)=>{const a=.32+j*.219,h=1.15+.09*i+.09*sin(a*5+i),r=sin(h)**.62*(1+.061*cos(5*a+2*h));return [1.46*r*cos(a),1.18-1.22*cos(h),.92*r*sin(a)]}),.016,V));
    contact(0,0,2.64,1.72,2.27);
    break;
  }
  case 'hangang-six-nine': {
    for(const s of pair)B(.09*s,.95+s*.755,0,1.42,.39,1.18,K);
    each(3,i=>{for(const s of pair)D(-.48+.48*i,.26*s,.38,1.15,.221,Y)});
    contact(0,0,1.6,1.2,1.9);
    break;
  }
  case 'hangang-score': {
    slab(2.62,.81,.16,W);
    B(0,.73,0,2.6,1.14,.13,K);
    each(30,i=>B(-1.25+i*.086,.74,.073,.016,1.11,.02,0x353438));
    B(1.25,.71,0,.08,1.19,.79,K);contact(0,0,2.6,.2,1.31);
    break;
  }
  case 'hangang-context': {
    for(const s of pair){
      L([-2.85,0,s],[2.88,8,s],.127,R);
      L([2.49,0,s],[.41,7.3,s],.16,U);
      L([-2.4,0,s],[-.8,0,s],.16,V);
      contact(2.4,s,.65,.42,2);contact(-2.45,s,1.2,.42,2);
    }
    each(6,i=>L([-2.69+.64*i,.25+.9*i,-1],[-2.69+.64*i,.25+.9*i,1],.083,A));
    L([-3,4,1.28],[3,4.77,1.28],.15,R);
    each(5,i=>L([-2+i,4.12+i*.13,1.23],[-2.44+i,3.11+i*.22,1.26],.072,V));
    break;
  }
  case 'hangang-butterfly': {
    slab(1.15,.53,.36);
    for(const s of pair){
      Tub([[0,1.37,0],[s*.61,1.58,0],[s*1.49,1.03,0],[s*1.15,.62,0],[s*.32,.83,0],[0,.55,0]],.045,R,true);
      each(3,i=>Tub([[0,1.14,0],[s*(.35+i*.38),1.25-i*.07,0],[s*(.48+i*.34),.83,0]],.026,U));
    }
    D(0,0,.35,1.23,.084,R);contact(0,0,3.08,.2,1.6);
    break;
  }
  case 'hangang-signal-change': {
    slab(1.3,1.3,.25,0x193351);
    plate([[-.41,.23],[.41,.23],[.41,3.16],[-.58,3.5]],.65,0x16345c);
    plate([[-.58,3.23],[.62,2.92],[.62,2.28],[-.54,2.59]],.81,0x65bcc7);
    plate([[-.51,2.65],[.14,2.47],[.1,1.5],[-.48,1.65]],.05,Y,.44);
    B(.04,2.57,.48,.17,1.64,.035,W,0,.086);contact(0,0,1,1,3.5);
    break;
  }
  case 'hangang-family': {
    for(const s of pair){
      L([s*.43,0,0],[s*.49,2.28,0],.223,W,.412);
      O(s*.48,2.09,0,.48,.3,.98,W);
      O(s*.49,3.05,0,.27,.62,.73,W,s*.25);
      post(s*.45,0,.35,2.4);
    }
    O(0,2.35,0,.84,.29,.88,W);
    O(.03,3.45,0,.76,.28,.72,W);
    H(.1,4.28,0,.45,.27,W,0,-.32);
    O(.59,4.32,-.19,.28,.68,.57,W,-.12);
    break;
  }
  case 'hangang-balance': {
    each(7,i=>{
      const a=(i-3)*.354,b=.4*cos(i*1.23),h=1.1+.1*sin(i*1.4);
      B(a,h/2,b,.26,h,.48,i%3?W:0xdcd5c9,.19*cos(i),.16*sin(i*2));
      contact(a,b,.3,.53,h);
    });
    break;
  }
  case 'hangang-bloom': {
    // Keep the top fixed and bury the low corner on the sloping lawn.
    B(0,.13,0,2,.50,1.5,G);contact(0,0,2,1.5,.38);
    for(const s of pair)B(.861*s,1.33,0,.18,2.06,1.44,S,0,s*.104);
    B(0,2.31,0,1.83,.17,1.5,A,0,-.083);
    plate([[-.7,.38],[-.48,.84],[-.61,1.02],[-.4,1.17],[-.67,1.29],[-.4,1.67],[-.46,1.84],[-.19,2.1],[.55,2],[.71,.38]],.52,G);
    O(-.27,1.64,.26,.096,.04,.02,V);
    contact(0,0,2.116,1.44,2.4);
    break;
  }
  case 'hangang-decades': {
    each(7,(i,a)=>{
      const u=1.43*cos(a),b=1.36*sin(a),r=.23+.146*cos(2*a);
      L([u-.38,.4,b-.1],[u+.38,.4,b+.1],r+.03,A,r*.77,7);
      L([u+.38,.4,b+.1],[u+.43,.4,b+.12],r*.81,V,r*.81,7);
      B(u,.2,b,.41,.4,.32,A,a,.12);
      contact(u,b,.86,.73,.4+r);
    });
    break;
  }
  case 'hangang-sky': {
    each(7,i=>{
      const u=(i-3)*.756,h=[12.7,14.3,13.5,15,14.1,13.1,14.6][i],d=1.7+1.79*Math.abs(cos(i));
      B(u,h*.48,0,.71,h*.96,d,i%2?G:0xc4b99f);
      plate([[u-.355,h*.96],[u+.355,h*.96],[u+.355,h],[u-.355,h-.43]],d,V);
      B(u,h*.48,d/2,.094,h*.96,.067,V);
      contact(u,0,.75,d,h);
    });
    break;
  }
  case 'hangang-love': {
    for(const s of pair){
      plate([[.04*s,0],[.4*s,0],[.59*s,2.37],[.4*s,2.71],[.44*s,3.28],[.6*s,3.61],[.6*s,4.2],[.04*s,4.2],[.06*s,3.48],[.26*s,3.15],[.28*s,2.83],[.055*s,2.43]],.88,W);
      B(.37*s,1.21,.444,.018,2.35,.014,G,0,-s*.07);
    }
    contact(0,0,1,.89,4.2);
    break;
  }
  case 'hangang-construction': {
    each(6,i=>{
      const u=(i-2.5)*1.1,b=1.1*sin(i*2);
      for(const s of pair) {
        L([u-s*.82,0,b-.29],[u+s*.82,2.1,b+.29],.072,s>0?K:W,.072,4);
        contact(u-s*.54,b,.72,.64,2.1);
      }
    });
    L([-3.47,1,0],[3.47,1,0],.055,K);contact(0,0,7,.15,1.1);
    break;
  }
  case 'hangang-globe': {
    D(0,0,-.1,1.11,.16,A,.11);
    each(14,i=>H(0,2,0,1.08,.017,S,0,i*P/14,26));
    each(5,i=>H(0,2+.34*(i-2),0,Math.sqrt(1.16-(i-2)**2*.1156),.016,A,P/2));
    post(0,0,1.09,3.1);
    break;
  }
  case 'hangang-flamingo': {
    for(const s of pair){
      L([s*.94,0,1],[0,4.94,0],.064,A);
      L([s*.94,0,1],[0,0,-1.1],.045,A);
      post(s*.94,1,.19,1.8);
    }
    L([0,0,-1.1],[0,4.94,0],.056,S);
    rod([[-.95,2,.56],[.52,3.17,0],[-.29,4.26,0],[.52,5.77,0],[.85,5.66,0]],.043,A);
    O(-.72,2.09,.51,.24,.52,.14,0xd32e27,-.36);O(.73,.29,.88,.28,.28,.23,0xcc3532);contact(0,0,1.6,1.8,2);
    break;
  }
  case 'hangang-broglia': {
    slab(1.1,1,.61,W);
    for(const s of pair){
      const a=s>0?-.51:P-.51;
      plate(Array.from({length:19},(_,j)=>[.12*s+1.02*cos(a+j*P/18),1.4+.78*sin(a+j*P/18)]),.66,R);
    }
    B(0,1.44,.39,.18,1.84,.22,S,0,-.59);
    each(5,i=>B(-.39+i*.17,.93+i*.25,.51,.22,.045,.03,K,0,-.59));
    contact(0,0,2.28,1.08,2.21);
    break;
  }
  case 'hangang-legend': {
    slab(1.5,1.2,.36);
    grid(32,6,(t,q)=>{const a=t*2*P,j=Math.round(q*6),r=[.47,.91,1.23,.87,1.14,1.05,.91][j];return [r*cos(a),.36+q*7.64+(j%6?.39*cos(a+j*2):0),.59*sin(a)]},W);
    each(5,i=>Tub(Array.from({length:18},(_,j)=>{const a=j*P/9;return [[.91,1.23,.87,1.14,1.05][i]*cos(a),.36+(i+1)*7.64/6+.39*cos(a+i*2+2),.59*sin(a)]}),.024,G,true));
    O(0,7.98,0,.91,.02,.59,W);contact(0,0,2.07,1.2,8);
    break;
  }
  case 'hangang-witness': {
    each(7,i=>{
      const a=i*1.34-4.02;
      B(a,1.75,0,.11,3.5,3.27,i%2?R:U);
      contact(a,0,.14,3.28,3.5);
      if(i<6){B(a+.67,1.44,0,1.34,2.88,.12,U);contact(a+.67,0,1.34,.14,2.88)}
    });
    break;
  }
  case 'hangang-column': {
    slab(1,1,.42);
    each(8,i=>{const s=i%2?1:-1;B(0,.64+.417*i,0,.79,.291,.65,i%2?Y:0xc08112,0,s*.56);
    plate([[-s*.38,.46+i*.417],[s*.38,.81+i*.417],[s*.38,.46+i*.417]],.031,0x895117,.34)});
    contact(0,0,.89,.72,3.8);
    break;
  }
  case 'hangang-circle': {
    slab(2.12,.74,.22,W);
    for(const s of pair){
      H(0,1.22,s*.23,.934,.066,0xb72139);
      B(s*.21,1.22+s*.13,0,.11,1.85,.54,0x94152f,0,-.56);
    }
    each(6,i=>B((i-2.5)*.145,1.22+(i-2.5)*.231,0,.57,.058,.52,0xc63142,0,-.56));
    contact(0,0,1.97,.6,2.22);
    break;
  }
  case 'hangang-fable': {
    each(20,i=>D(0,0,i*.15,.152,.232,i<5?(i%2?0x246785:0xcc9864):i%2?0x935937:0x824531,.23,16));
    each(5,(i,a)=>{
      const b=.96+i*.427,u=.18*sin(a),v=.18*cos(a);
      O(u,b,v,.143,.16,.127,0xc78252);O(1.64*u,b,1.64*v,.048,.073,.052,U);
      for(const s of pair)O(u*1.48+s*.053*cos(a),b+.06,v*1.48-s*.053*sin(a),.024,.024,.024,K);
    });
    post(0,0,.31,3);
    break;
  }
  case 'hangang-moving': {
    D(0,0,-.18,.34,4,A);
    each(24,(i,a)=>{
      const r=i<16?3.23:i<23?1.68:0,angle=i<16?i*P/8:(i-16)*2*P/7,u=r*cos(angle),v=r*sin(angle),h=3.56-r*.36+.16*sin(4*a);
      D(u,v,.14,h-.14,.37,S,.39,16);
      O(u,h,v,.59,.39,.59,0x83aab9,0,0,8);
      H(u,h-.11,v,.535,.03,S,P/2,0,10);
    });
    post(0,0,4,4);
    break;
  }
  case 'hangang-pyramid': {
    D(0,0,-.08,.46,1.46,K);
    each(4,(i,a)=>{
      const u=1.34*cos(a),v=1.34*sin(a);
      L([u,.38,v],[0,2.9,0],.044,V);
      L([u,.51,v],[-v,.51,u],.036,V);
      L([u,.38,v],[u,2.36,v],.028,V);
      L([u,2.36,v],[-v,2.36,u],.025,K);
    });
    post(0,0,1.48,2.36);
    break;
  }
  case 'hangang-mclean': {
    each(4,i=>{
      const u=i*1.16-1.79;
      H(u,1.29+.29*sin(i*4),.19*sin(i),.49,.037,W,.18,i*.29);
      L([u-.52,0,.36],[u+.26,1.63,0],.033,G);
      L([u+.2,0,-.35],[u+.2,1.42,0],.031,W);
    });
    rod([[-2.4,1.47,0],[-.63,.5,0],[.72,1.32,.2],[2.45,.9,-.1]],.041,W);
    contact(0,0,4.83,.85,1.95);
    break;
  }
  case 'hangang-vane': {
    slab(1,.8,.53,K);
    plate([[-.47,.53],[-.12,1.11],[0,1.69],[.12,1.11],[.47,.53]],.24,S);
    for(const s of pair)plate([[0,1.58],[s*1.48,1.48],[s*1.5,1.7],[0,1.77]],.21,S,s*.13);
    O(0,1.65,0,.14,.14,.19,A);contact(0,0,1,.4,1.67);contact(0,0,3,.49,1.81,0,1.46);
    break;
  }
  case 'hangang-shield': {
    slab(.79,.57,.2);
    O(0,1.36,0,.49,1.14,.234,S);
    plate([[-.27,1.78],[.09,2.14],[.34,1.66],[.19,1.24],[.23,.93],[-.07,.72],[-.31,1.45]],.047,K,.222);
    each(13,i=>{
      const a=.91+i*.082;
      B(.059*sin(i),a,.26,.28+.1*cos(i),.038,.072,i%2?A:W,0,.23*sin(i));
      B(.17*cos(i*3.14),a,.29,.062,.052,.067,S,0,.63);
    });
    contact(0,0,1,.58,2.5);
    break;
  }
  case 'hangang-roulin': {
    B(0,1.55,0,.496,3.1,.49,R);
    each(3,i=>{
      const h=.53+i*1.08;
      B(0,h,.249,.49,.12,.019,U,0,.13);
      O(.12*cos(i*4),h,.25,.107,.153,.092,V,.4);
      each(4,j=>O(.12*cos(i*4)+j*.027-.04,h-.117,.297,.021,.071,.034,F,.17));
    });
    contact(0,0,.53,.62,3.1);
    break;
  }
  case 'hangang-dialogue': {
    for(const s of pair){
      const u=s*1.67,c=s>0?G:0x655e54;
      B(u,.71,0,2.37,1.42,1.64,c);
      O(u,1.61,-.21,1.13,1.26,.68,c,.35*s);
      O(.82*s,2.73,.04,.58,.57,.55,c,.41*s);
      L([u,2.36,.22],[u+s*.91,1.19,.42],.33,c,.46);
      O(u-s*.61,1.29,.42,.51,.43,.44,c);
      contact(u,0,2.6,1.8,2.58);
    }
    break;
  }
  case 'hangang-journey': {
    each(16,i=>{
      const u=i*.706-5.29,v=.69*sin(i*2),r=.48+.31*cos(i*1.71);
      H(u,r,v,r,.046,R,0,0,27);
      each(6,(j,a)=>L([u,r,v],[u+r*cos(a),r+r*sin(a),v],.018,U));
      L([u,r,v-.27],[u,r,v+.27],.076,V);
      contact(u,v,r*2,.48,r*2);
    });
    for(const s of pair)B(0,.055,.78*s,12,.11,.13,U);
    break;
  }
  case 'hangang-below': {
    L([2.62,.8,-.18],[2.62,.8,.18],.8,K,.8,32);
    L([2.62,.8,-.66],[2.62,.8,.66],.123,V);
    for(const s of pair){
      L([-3.64,.04,s*.49],[2.62,.8,s*.49],.085,V,.085,5);
      contact(-.52,s*.49,6.32,.2,.83);
    }
    contact(2.62,0,1.61,1.42,1.6);
    break;
  }
  case 'hangang-opening': {
    for(const s of pair){
      const pt=t=>[10.9*t-5.45,.27+6.73*t*t,s*(.49+1.48*t)];
      each(28,i=>{
        const a=i/28,b=(i+1)/28,p=pt(a),q=pt(b);
        B((p[0]+q[0])/2,(p[1]+q[1])/2-.29,(p[2]+q[2])/2,Math.hypot(.39,q[1]-p[1])+.04,.6,.87,W,-s*.135,Math.atan2(q[1]-p[1],.39));
        contact(p[0],p[2],.45,.87,q[1],0,Math.max(-.3,p[1]-.65));
      });
    }
    break;
  }
  case 'hangang-retreat': {
    for(const s of pair){
      B(s*2.17,1.68,0,.16,3.36,3.5,0x173765);
      B(s*1.09,3.62,0,2.31,.15,3.5,0x193056,0,-s*.27);
      contact(s*2.17,0,.19,3.5,3.42);
      each(6,i=>B(s*2.083,1.62,-1.6+.59*i,.016,3.24,.025,A));
    }
    B(0,.055,0,4.5,.11,3.5,A);contact(0,0,4.5,3.5,.11);contact(0,0,4.5,3.5,4,0,3.22);
    break;
  }
  case 'hangang-lock': {
    B(.32,.86,0,2.23,1.72,1.82,U);
    Tub([[-2.74,.19,0],[-2.51,1.81,0],[-1.24,2.8,0],[.69,2.69,0],[1.51,1.63,0]],.195,R);
    O(.36,1.09,.93,.28,.28,.036,K);B(.36,.63,.94,.23,.63,.035,K);
    each(7,i=>{
      const a=1.43+1.13*sin(i*.56),b=(i-3)*.786;
      H(a,.47,b,.414,.092,U,i%2?P/2:0,P/2,24);post(a,b,.46,.92);
    });
    contact(.32,0,2.27,1.85,1.76);contact(-2.55,0,.77,.45,2.12);
    break;
  }
  default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  const polished=/steel|alumin/i.test(work.material);
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:polished ? .34 : .73,metalness:polished ? .55 : .09});
  const mesh=new T.Mesh(g,m);
  mesh.position.set(x,base,z);mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>m.dispose());
  parent.add(mesh);
}
