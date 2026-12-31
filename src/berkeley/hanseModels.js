import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Original metric studies. Profiles, colours and internal spacing are approximations.
export function hanse({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,contact,post,face,grid,block:B,oval:O,beam:L,disk:D,tube:C,path}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI:p}=Math,t=2*p,S=0xbac3c5,G=0x596065,R=0x914a30,K=0x292827,W=0xd8c6a0,A=0x999b94;
  const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i*t/n)};
  switch(id){
  case 'hanse-shortened-sky':{
    B(0,.7,0,.1,1.4,.1,S);
    for(const s of [-1,1]){
      B(.066*s,.23,0,.023,.5,.12,G);
      for(const y of [.085,.37])B(0,y,.061*s,.18,.045,.024,K);
    }
    repeat(2,i=>repeat(7,j=>B((j-3)*.01,1.401,i*.026-.013,.006,.002,.012,G,j*.23)));
    contact(0,0,.19,.17,1.4);
    break;
  }
  case 'hanse-sanctuarium':{
    repeat(80,(i,a)=>{
      frame(6.8*sin(a),6.8*cos(a),a);
      const c=[R,0x9f553b,0x88432d][i%3];
      // Seat the brickwork 20 cm below datum across the sloping ground.
      if(i%20)B(0,1.33,0,.55,3.06,.4,c);
      else{
        B(0,.42,0,.55,1.24,.4,R);B(0,2.46,0,.55,.8,.4,R);
        grid(32,1,(u,v)=>[.27*cos(t*u),1.55+.51*sin(t*u),v*.42-.21],W);
        for(const z of [-.22,.22])C(path(24,u=>[.32*cos(t*u),1.55+.53*sin(t*u),z]),.09,W,true,5,20);
      }
      B(0,2.93,0,.56,.14,.55,W);
      if(i%20)repeat(5,j=>{
        const y=.4+j*.55;
        face([[-.27,y,.202],[.27,y,.202],[.27,y+.014,.202],[-.27,y+.014,.202]],0x703c2b);
      });
      contact(0,0,.55,.4,3);
      if(i%5===0)O(0,2.4,-2,.96,1.1+.6*sin(a*3),1.2,i%2?0x557237:0x446136,0,0,8);
    });
    break;
  }
  case 'hanse-aasee-rings':{
    for(const r of [7.2,6.45])repeat(72,(i,a)=>{
      frame(r*sin(a),r*cos(a),a);
      const top=r>7?1.5-.6*cos(a):1.5;
      B(0,top/2-.34,0,r*.088,top+.68,.6,i%9?0xc2c0b6:A,0,r>7?.083*sin(a):0);
      contact(0,0,r*.088,.6,top);
    });
    break;
  }
  case 'hanse-pool-balls':{
    for(const [u,v,c] of [[-6,5,0xc0bbae],[1,-8,0xb5b3ab],[6,3,0xc9c4ba]]){
      const y=ground(x+u,z+v)-base;
      O(u,y+1.7,v,1.75,1.75,1.75,c,0,0,32);
      post(u,v,1.74,y+3.45);
    }
    break;
  }
  case 'hanse-cherries':{
    D(0,0,0,.26,1.07,W,.98);D(0,0,.26,.35,.92,W,.47);
    D(0,0,.61,3.05,.47,W,.37);D(0,0,3.66,.15,.54,A);
    D(0,0,3.81,.63,.53,W,1.13);D(0,0,4.44,.13,1.16,W);
    for(const s of [-1,1]){
      O(.48*s,4.98,0,.53,.49,.55,0xcf1e24,.13*s,0,24);
      C([[.44*s,5.36,0],[.34*s,5.66,0],[.11,5.96,0]],.039,0x523927);
    }
    post(0,0,1.07,.61);post(0,0,.48,4,.61);post(0,0,1.15,5.5,4);
    break;
  }
  case 'hanse-schlaun':{
    B(0,.91,0,1.5,2,1.5,0x84452e,.25,0,.12217);
    frame(0,0,.25);
    repeat(9,i=>{
      const y=.38+.055*i;
      B(-.48+i*.12,.91+y*.9925-.092,.746+y*.122,.016,.48,.009,0x733b26,0,0,.12217);
    });
    frame();
    contact(0,0,1.53,1.76,2,.25);
    break;
  }
  case 'hanse-yews':{
    for(const s of [-1,1]){
      frame(3.95*s,0,s*.08);
      repeat(28,i=>{
        const h=3.4+i*.04;
        B((i-13.5)*.25*s,h/2,0,.255,h,3.5,[0x354b29,0x354928,0x354a25][i%3]);
        for(const z of [-1,1])O((i-13.5)*.25*s,h-.13,1.63*z,.18,.17,.18,0x405830,0,0,6);
      });
      contact(0,0,7,3.5,4.5);
    }
    break;
  }
  case 'hanse-dolomit':{
    repeat(9,i=>{
      const u=(i-4)*.8;
      frame(u,0);
      const P=[[-.39,0,-.57],[.39,0,-.57],[.39,2.94,-.57],[-.39,2.94,-.57]];
      const Q=P.map(([a,b])=>[a,b?3.3:0,.58+.02*sin(i)]);
      face(P,A);face(Q,i%2?0x989e8b:0x95998a);
      repeat(4,j=>face([P[j],P[(j+1)%4],Q[(j+1)%4],Q[j]],0x797c70));
      contact(0,0,.8,1.2,3.3);
    });
    break;
  }
  case 'hanse-brick-pair':{
    // Extend the masonry 10 cm below datum over the Schlossplatz slope.
    B(-2.7,2.41,0,1.86,5.02,1.86,R);
    contact(-2.7,0,2.06,2.06,4.92);
    repeat(4,(i,a)=>{
      frame(-2.7,0,a);
      for(const s of [-1,1])B(s*.78,2.41,.97,.5,5.02,.12,0x984a32);
      B(0,4.52,.97,1.12,.8,.12,R);
      repeat(18,j=>{
        const b=(j+.5)*p/18;
        B(.61*cos(b),3.58+.61*sin(b),.984,.18,.112,.14,j%2?R:0xa55938,0,b);
      });
      repeat(49,j=>B(0,j*.1,.931,1.1,.008,.01,0x653928));
      frame(2,0,a);
      B(0,.2,1.31,1.5,.6,1.41,R);B(.98,.18,1.1,.46,.34,1.04,0x9a5036,0,0,.22);
      contact(0,1.16,2.4,1.72,.5);
    });
    B(0,.2,0,1.5,.6,1.5,R);contact(0,0,1.5,1.5,.5);
    break;
  }
  case 'hanse-bodenobjekt':{
    B(.51,.55,0,.74,1.1,1.06,A);
    B(-.38,.51,0,1.34,.18,1.02,0xb6b2a6,0,.72);
    for(const z of [-.47,.47])face([[-.925,0,z],[.2,0,z],[.2,1.02,z]],0x939081);
    contact(0,0,1.85,1.06,1.1);
    break;
  }
  case 'hanse-doppelkreuz':{
    repeat(2,i=>{
      frame(0,0,i*.54);
      B(0,.045+.09*i,0,.58,.09,.19,i?R:0x663828);
      for(const s of [-1,1])B(0,.045+.09*i,s*.192,.19,.09,.194,i?R:0x663828);
    });
    post(0,0,.31,.18);
    break;
  }
  case 'hanse-alpha':{
    const section=(j,y)=>[[-.105,y,-.12],[.11,y,-.12],[.12-.075*j,y,.12],[-.11+.04*j,y,.12]];
    repeat(8,i=>{
      const a=section([0,1,2,1][i%4],i*.245),b=section([1,2,1,0][i%4],(i+1)*.245);
      repeat(4,j=>face([a[j],a[(j+1)%4],b[(j+1)%4],b[j]],j%2?G:0x41413c));face(b,G);
    });
    contact(0,0,.24,.24,1.96);
    break;
  }
  case 'hanse-offener':{
    repeat(4,(i,a)=>{
      frame(0,0,a);
      for(const y of [.055,1.38])B(0,y,.66,1.32,.11,.11,S);
      const h=.25+.28*i;
      B(.66,h/2,.66,.11,h,.11,S);D(.66,.66,h,.19,.043,G);
      B(.66,(1.625+h)/2,.66,.11,1.245-h,.11,S);
    });
    contact(0,0,1.435,1.435,1.435);
    break;
  }
  case 'hanse-bill-column':{
    D(0,0,0,.25,.44,K);D(0,0,.25,.5,.125,0x323337);
    repeat(3,i=>{
      const f=(u,n,y)=>{const a=t*u,b=t/n,r=.125*cos(b/2)/cos(a%b-b/2);return [r*sin(a),y,r*cos(a)]};
      grid(60,1,(u,v)=>f(u,3+i+v,.75+.5*(i+v)),0x373738);
    });
    D(0,0,2.25,.5,.125,K,.125,6);post(0,0,.44,.25);post(0,0,.13,2.75);
    break;
  }
  case 'hanse-schlemmer':{
    B(0,.09,0,4.6,.18,4.4,0xe3dfd1);
    for(const s of [-1,1]){
      B(s*1.46,1.53,0,1.48,2.76,.075,0x6a563d,s*.65,s*.29);
      repeat(3,j=>L([-1.87,.42+j*.18,s*1.34],[1.64,2.45+j*.16,-s*.8],.022,K));
      L([.12,.94,0],[.52*s,.2,.33*s],.1,G);
    }
    O(0,1.32,0,.39,.54,.33,0x584736);O(0,2,0,.27,.27,.27,G);
    contact(0,0,4.6,4.4,.18);contact(0,0,4,2.7,3);
    break;
  }
  case 'hanse-yzi':{
    B(0,.07,0,.32,.14,.32,G);
    L([0,.14,0],[.39,3,-.48],.022,K);
    L([0,.14,0],[0,2.22,0],.027,K);L([0,2.22,0],[-2.11,2.22,.12],.021,K);
    post(0,0,.28,2.3);contact(-1,.06,2.2,.12,2.26,0,2.17);
    break;
  }
  case 'hanse-slender':{
    B(-.38,.56,.18,2.66,.58,1.47,0x854832,.38,.34);
    B(.21,3.22,0,1.01,4.94,.7,0x672e25,-.53,-.09);
    B(.41,5.46,0,.93,.46,.72,R,-.53,-.28);
    contact(-.32,.15,2.72,1.6,1.2,.38);contact(.26,0,1.36,.76,5.8,-.53);
    break;
  }
  case 'hanse-lager':{
    // Seat the lower slab across the slope at the tile boundary.
    B(0,.12,0,4.7,.44,4,A);
    B(0,1.68,0,4.7,.34,4,A);
    repeat(5,i=>B(i*1.08-2.16,.92,0,.34,1.2,3.98,i%2?0x88847c:A));
    contact(0,0,4.7,4,1.85);
    break;
  }
  case 'hanse-baalbek':{
    repeat(8,i=>{
      const u=(i%4-1.5)*1.21,v=i<4?-.62:.62;
      repeat(14,j=>D(u,v,j*.228,.226,.596,j%2?0x67564c:0x584944,.555,14));
      post(u,v,.6,3.2);
    });
    break;
  }
  case 'hanse-marlsku':{
    const c=0xe6e4d9;
    for(const s of [-1,1]){
      // Extend the sloping feet into the bank without moving the upper joints.
      B(s*(.82+.1*sin(.18)),1.44-.1*cos(.18),0,.68,3.06,1.35,c,0,s*.18);
      B(s*.55,3.45,0,.68,2,1.61,c,0,-s*.12);
      B(0,2.61,s*.78,2.42,.54,.76,c);
      contact(s*.82,0,1,1.5,4.45);
    }
    B(0,3.99,0,1.62,.55,1.3,c);
    break;
  }
  case 'hanse-gruppe':{
    B(0,.25,0,1.21,.5,.76,A,.03);
    for(const s of [-1,1]){
      B(s*.35,.71,0,.22,.47,.47,G,s*.2);
      B(s*.27,1.17,0,.53,.68,.73,A,-s*.23,0,s*.07);
    }
    contact(0,0,1.21,.76,1.53);
    break;
  }
  case 'hanse-grunder':{
    repeat(9,i=>B(.06*sin(i*4),.211+i*.422,0,.63,.421,.54,i%2?A:0x898d85,.28*sin(i*2),.04*cos(i)));
    contact(0,0,.76,.66,3.8);
    break;
  }
  case 'hanse-plough':{
    for(const s of [-1,1]){
      const P=[[0,0,2],[s*1.6,0,-1.9],[s*.77,1.64,-1.9],[0,.38,2]];
      face(P,s>0?R:0x683727);
      L(P[2],P[3],.042,0x5d3526);
      contact(s*.65,0,1.2,4,1.64,-s*.33);
    }
    B(0,.78,-1.83,1.5,1.56,.08,R);
    break;
  }
  case 'hanse-scheiben':{
    for(const s of [-1,1]){
      frame(.18*s,0,.15*s);
      O(0,.925,0,.9,.925,.043,S,0,0,26);
      frame(.13*s,0,p/2);
      O(0,.925,0,.9,.925,.032,0x959e9f,0,0,26);
    }
    frame();contact(0,0,2.15,.41,1.85);contact(0,0,.42,1.8,1.85);
    break;
  }
  case 'hanse-scale':{
    B(0,.085,0,1.1,.23,1.8,K);B(0,.22,.17,1,.05,1.32,G);
    B(0,.9,-.59,.38,1.53,.34,S);
    L([0,1.45,-.77],[0,1.45,-.36],.45,S,.45,36);
    L([0,1.45,-.36],[0,1.45,-.34],.4,0xefe9d9,.4,40);
    repeat(36,(i,a)=>B(.34*sin(a),1.45+.34*cos(a),-.326,.012,i%3?.035:.072,.01,K,0,-a));
    L([0,1.45,-.31],[.14,1.73,-.31],.014,R);
    contact(0,0,1.1,1.8,.26);contact(0,-.57,.92,.48,1.9);
    break;
  }
  case 'hanse-tempel':{
    const stone=0x837768;
    for(const y of [.245,2.755])B(0,y,0,2,.49,1.5,stone);
    for(const s of [-1,1]){
      B(s*.758,1.5,0,.48,2,1.49,stone);
      const n=s===1?2:1;
      repeat(n,i=>B((i-(n-1)/2)*1.02/n,1.5,.517*s,1.02/n-.009,2,.46,0x908675));
      for(const y of [.5,2.5])repeat(14,i=>O(-.91+i*.14,y,s*.748,.026,.041,.008,G,0,0,6));
    }
    contact(0,0,2,1.5,3);
    break;
  }
  case 'hanse-rhythmus':{
    D(0,0,0,.16,.42,A);
    const curve=(a,b)=>{
      const v=3*a,theta=2*a;
      const r=.42+.26*cos(v)+b*.082*cos(1.5*a);
      return [r*sin(theta),1.19+.96*sin(v)+.08*b*sin(1.5*a),r*cos(theta)];
    };
    grid(168,6,(u,v)=>curve(u*t,v*2-1),0xe2d8c2);
    C(path(156,u=>curve(u*2*t,1)),.057,0xd3c9b4,true,6,310);
    post(0,0,.76,2.25);
    break;
  }
  case 'hanse-sieben':{
    const blocks=[[-.54,-.55],[.54,-.55],[-.54,.55],[.54,.55],[-.51,-.44],[.53,-.4],[0,.57],[0,0]];
    blocks.forEach(([u,v],i)=>{
      // Seat the bottom row in the slope beside Kennedybrücke.
      const embed=i<4?.06:0,y=i<4?.53:i<7?1.59:2.65;
      B(u,y-embed/2,v,1.02-.043*sin(i),1.056+embed,.99+.04*cos(i),[0x93624c,G,0xbb8d75,0x453c39,0x815749,0xaa8b76,0x645148,0x5e453c][i],.067*sin(i),.017*cos(i));
    });
    contact(0,0,2.18,2.2,2.12);contact(0,0,1.05,1.05,3.2,0,2.12);
    break;
  }
  case 'hanse-moorweide':{
    for(const [y,n] of [[0,2],[1,2],[2,2],[3,1]]){
      repeat(n,i=>B((i-(n-1)*.5),y+.5,0,2/n-.008,1,.7,[0x96918b,0x9d9990,0x96938e][(i+y)%3]));
      if(y)for(const s of [-1,1])repeat(13,j=>O(-.9+j*.15,y,.35*s,.019,.034,.008,G,0,0,6));
    }
    contact(0,0,2,.7,4);
    break;
  }
  case 'hanse-orbit':{
    D(0,0,-.08,.26,1.31,A);
    repeat(3,(i,a)=>{
      const u=.67*sin(a),v=.67*cos(a);
      D(u,v,.18,2.44,.044,S);
      repeat(6,j=>{
        const y=.41+j*.38+i*.066,b=a+.52*j;
        for(const s of [-1,1]){
          const q=[u+s*.45*sin(b),y,v+s*.45*cos(b)];
          L([u,y,v],q,.023,G);O(...q,.145,.145,.145,S,0,0,10);
        }
      });
    });
    post(0,0,1.31,2.65);
    break;
  }
  case 'hanse-normandy':{
    repeat(4,i=>{
      const u=(i%2?1:-1)*1.16,v=i<2?-1:1;
      frame(u,v,.045*i);
      for(const s of [-1,1]){
        B(.43*s,.54,0,.85,1.07,.59*2.5,A);
        B(.43*s,1.13,0,.847,.12,1.46,0xafa99d,0,s*.022);
        repeat(6,j=>O(.43*s,1.19,j*.235-.59,.024,.009,.043,G,0,0,6));
      }
      contact(0,0,1.74,1.49,1.2);
    });
    break;
  }
  case 'hanse-brahms':{
    const c=0x975d50;
    // Embed the plinth 4 cm on the sloping plaza, keeping its top at 28 cm.
    B(0,.12,0,2.04,.32,2.04,0x77493f);B(0,1.19,0,1.82,1.82,1.82,c);
    repeat(4,(i,a)=>{
      frame(0,0,a);
      O(0,1.28,.91,.37,.51,.11,0xaa7263);
      O(0,.61,.91,.67,.2,.078,c);
      O(.05,1.28,1.02,.062,.14,.052,c);
      for(const s of [-1,1])O(.145*s,1.41,1.01,.089,.024,.021,0x6d433d);
      repeat(9,j=>O(.38*cos(j*.39),1.31+(.54-i*.014)*sin(j*.39),.96,.09,.13,.063,0x794737,0,0,7));
      if(i)O(0,1.02-i*.046,.986,.32,.105+i*.087,.09,0x88564c);
    });
    contact(0,0,2.05,2.05,2.1);
    break;
  }
  case 'hanse-lohmuehlen':{
    const widths=[.22,.22,.43,.63,.63,.34,.34,.63,.63,.43,.22,.22];
    const corner=(i,j)=>[widths[i]*(j%3===0?1:-1),i*2.7/11,widths[i]*(j<2?1:-1)];
    repeat(11,i=>repeat(4,j=>face([corner(i,j),corner(i,(j+1)%4),corner(i+1,(j+1)%4),corner(i+1,j)],i%2?0x959988:0x888d80)));
    face(path(4,(_,j)=>corner(11,j)),A);contact(0,0,1.26,1.26,2.7);
    break;
  }
  case 'hanse-oak':{
    let y=0;
    for(const [u,w,h,d] of [[0,.54,.31,.45],[-.07,.34,.94,.38],[.03,.53,.54,.43],[-.04,.46,.38,.33],[.01,.61,.73,.44],[.06,.23,.19,.29],[-.01,.43,.51,.4]]){
      B(u,y+h/2,0,w,h,d,K);y+=h;
    }
    contact(0,0,.63,.45,3.6);
    break;
  }
  case 'hanse-frames':{
    for(const [u,y,b] of [[-1.08,1.12,0],[1.08,1.12,0],[-1.08,3.28,0],[1.1,3.91,p/4]]){
      const pt=(i,j,k)=>[u+1.08*(i*cos(b)-j*sin(b)),y+1.08*(i*sin(b)+j*cos(b)),1.2*k];
      for(const i of [-1,1])for(const j of [-1,1]){
        L(pt(-1,i,j),pt(1,i,j),.094,R,.094,4);
        L(pt(i,-1,j),pt(i,1,j),.094,R,.094,4);
        L(pt(i,j,-1),pt(i,j,1),.094,R,.094,4);
        if(y<2)contact(u+i*1.08,j*1.2,.2,.2,4.44);
      }
    }
    for(const v of [-1.2,1.2])contact(0,v,4.5,.17,.13);
    for(const u of [-2.16,0,2.16])contact(u,0,.17,2.4,.13);
    contact(0,0,4.5,2.57,2.38,0,2.1);
    break;
  }
  case 'hanse-naturmaschine':{
    B(0,.09,0,5.1,.18,2.3,A);
    repeat(3,i=>{
      const u=(i-1)*1.51;
      B(u,.48,0,1.29,.61,1.29,S);
      repeat(9,j=>{
        const z=(j-4)*.125;
        C([[u-.57,.57,z],[u-.49,1.14,z],[u+.16*sin(i*4),1.5358-.52*z*z,z],[u+.49,.92,z+.18],[u+.57,.55,z]],.072,j%3?S:0x99a8ac,false,6,13);
      });
      contact(u,0,1.42,1.55,1.61);
    });
    contact(0,0,5.1,2.3,.18);
    break;
  }
  case 'hanse-kreuzstueck':{
    for(const s of [-1,1])for(const k of [-1,1]){
      B(.396*s,.18,.158*k,.768,.36,.288,R);
      B(.135*s,.18,.471*k,.246,.36,.338,0x834734);
    }
    contact(0,0,1.56,.61,.36);contact(0,0,.53,1.28,.36);
    break;
  }
  case 'hanse-floating':{
    repeat(3,(i,a)=>{
      const u=.43*sin(a),v=.43*cos(a);
      D(u,v,0,3.53,.048,G);post(u,v,.08,3.6);
      frame(0,0,a);
      B(.29,3.42+.1*i,.65,2.73,.24,.53,0x456d60,.25);
      B(-1,3.67,.28,.41,.46,2.34,0x497465,.32);
      B(.23,3.86,-.9,2.08,.26,.32,0x385d52,-.45);
    });
    frame();contact(0,0,3.5,3.4,4,0,3.28);
    break;
  }
  case 'hanse-inside':{
    repeat(60,(i,a)=>{
      if(i%15===0)return;
      const r=i<15?1.49:i<30?1.08:i<45?1.37:1.51;
      frame(r*sin(a),r*cos(a),a);
      const h=.11+.3*(i%15)/14;
      B(0,h/2,0,r*.106,h,.105,0x75422e);
      contact(0,0,r*.106,.11,h);
    });
    break;
  }
  case 'hanse-split':{
    B(0,-.35,0,1.06,.86,1.08,G);
    const course=(2.74-.08)/3;
    repeat(3,i=>{
      B(0,.08+course*(i+.5),0,1.06,course,1.08,i===1?0x666971:0x707379);
      repeat(3,(j)=>{
        frame(0,0,j*p/2);
        repeat(8,k=>O(k*.13-.46,.085+i*course,.54,.019,.043,.009,0x38393b,0,0,6));
      });
      frame();
    });
    contact(0,0,1.06,1.08,2.74);
    break;
  }
  case 'hanse-ganglion':{
    for(const [u,y,r,a] of [[-.39,.58,.58,0],[.43,.86,.54,.24],[0,.67,.37,1.57]]){
      frame(u,0,a);
      for(const s of [-1,1]){
        grid(48,1,(v,w)=>{
          const b=v*t,d=w?r/Math.max(Math.abs(sin(b)),Math.abs(cos(b))):r*.79;
          return [d*cos(b),y+d*sin(b),s*r*.74];
        },S);
        B(s*r,y,0,.03,2*r,1.48*r,0x9ea9aa);
      }
    }
    frame();contact(0,0,1.95,1.18,1.4);
    break;
  }
  case 'hanse-inclined':{
    B(0,.06,0,2.25,.12,1.42,K);
    B(.15,1.12,0,.59,2.42,.61,G,0,.36);
    B(-.61,2.49,0,.22,1.54,.66,K,0,.33);
    B(.22,2.58,0,2.46,.52,.88,0x553a31);
    B(-.51,2.37,0,2.95,.07,1.32,G);
    repeat(4,i=>B(-.46+i*.13,2.85,0,.043,.9,.81,K));
    contact(0,0,2.25,1.42,.12);contact(.09,0,1.48,.68,2.33);contact(-.29,0,3.37,1.32,3.3,0,2.29);
    break;
  }
  case 'hanse-receiver':{
    B(0,.04,0,1.38,.08,1.18,G);
    B(-.15,1.07,0,.37,2.1,.33,K);
    B(.27,.73,0,.41,1.37,.52,0x543934);
    repeat(5,i=>B(-.33+i*.11,1.71,0,.025,.69+i*.058,.79,G));
    B(.12,1.75,0,1.73,.051,.95,K);B(-.2,1.56,0,.64,.15,1.18,0x62483b);
    contact(0,0,1.38,1.18,.09);contact(0,0,.99,.62,1.52);contact(.1,0,1.76,1.18,2.2,0,1.45);
    break;
  }
  case 'hanse-signal':{
    const red=0xb53226,blue=0x183876;
    B(-.2,.62,0,.47,1.24,.44,blue);
    B(.18,.57,0,.29,1.14,.56,red);
    B(.34,1.59,0,.23,.92,.67,blue);
    B(-.14,1.66,0,.42,.88,.35,red);
    B(0,1.18,0,1.2,.048,.8,K);
    for(const s of [-1,1]){
      B(s*.14,2,0,.036,.6,.91,s>0?red:blue);
      B(.1,1.7,s*.31,.74,.071,.047,K);
    }
    contact(0,0,1.13,.86,2.3);
    break;
  }
  case 'hanse-melon':{
    // Seat the downhill rim on the sloping square while keeping the top level.
    D(0,0,-.05,.27,.76,A);D(0,0,.22,.42,.64,A,.35);
    D(0,0,.64,2.28,.35,A,.32);D(0,0,2.92,.54,.32,A,.61);
    repeat(3,(i,a)=>{
      frame(0,0,a);
      const v=(u,w,z)=>[z,3.4+u*1.6,.07+u*.67+w*.34*sin(p*u)];
      for(const s of [-1,1])grid(16,1,(u,w)=>v(u,w,s*.106),0xde332b);
      grid(16,1,(u,w)=>v(u,1,(w-.5)*.23),0x28633b);
      grid(16,1,(u,w)=>v(u,0,(w-.5)*.21),0xb41624);
      repeat(6,j=>O(...v(.23+j*.1,.41,.11),.014,.038,.019,K,0,0,6));
    });
    frame();post(0,0,.76,.64);post(0,0,.36,2.95);post(0,0,1,5,2.95);
    break;
  }
  case 'hanse-wind':{
    D(0,0,0,4.2,.096,S,.07);
    for(const y of [1.55,2.35,3.88])D(0,0,y,.11,.125,G);
    grid(20,1,(u,v)=>[-.12-.62*u,1.58+.73*v,.26*sin(u*p)],S);
    grid(20,1,(u,v)=>[.09+.29*u,2.44+v*1.76,-.51*u+.14*sin(u*p)],0xa9b1b4);
    L([-.73,1.62,0],[.4,1.62,0],.04,G);
    post(0,0,.13,4.2);post(0,0,.77,4.2,1.53);
    break;
  }
  case 'hanse-greco':{
    B(0,.035,0,.66,.13,.54,K);
    B(-.09,1.25,0,.108,2.51,.23,0x46342c,0,.135);
    L([.03,0,.09],[.13,3.25,-.13],.056,G,.018,6);
    C([[-.06,.6,0],[-.15,1.7,0],[.35,2.03,.13],[.43,2.58,.1],[.16,2.81,0]],.068,0x52372b);
    face([[-.09,1.24,0],[-.45,2.52,0],[.09,1.82,.33]],K);
    L([-.22,1.94,0],[-.39,2.63,-.32],.071,K,.021);
    post(0,0,.45,2.81);
    break;
  }
  case 'hanse-steinkreis':{
    repeat(40,(i,a)=>{
      frame(6.73*sin(a),6.73*cos(a),a);
      B(0,1.6,0,.53,3.2,.51,i%3?A:0x85837d);
      if(!i||i===14)B(0,2.89,0,.54,.32,.52,i?0xbc422b:0x345782);
      contact(0,0,.53,.51,3.2);
    });
    frame();
    L([0,2.89,6.73],[6.73*sin(.7*p),2.89,6.73*cos(.7*p)],.018,R);
    for(const s of [-1,1]){
      O(s*1.82,.42,s*.87,1.18,.81,.94,G,s*.34,.17,9);post(s*1.82,s*.87,1.12,1.21);
    }
    break;
  }
  case 'hanse-so-und-so':{
    repeat(4,(i,a)=>{
      frame(0,0,a);
      B(0,.5,.91,.62,.039,.66,R);B(0,.5,.38,.15,.039,.41,R);
      for(const s of [-1,1]){
        B(.29*s,.25,1.2,.044,.5,.042,K);
        B(.29*s,.72,.61,.045,.56,.04,R);
      }
      B(0,.87,.61,.59,.25,.043,0x79412b);
      B(0,.14,1.2,.58,.26,.04,R);
      contact(0,.89,.63,.69,1);
    });
    frame();B(0,.5,0,.45,.039,.45,R);
    break;
  }
  case 'hanse-cylinder':{
    D(0,0,0,7.5,.25,S,.25,44);
    repeat(11,(i,a)=>{
      grid(3,1,(u,v)=>[.251*sin(a+.18*u),v*7.498,.251*cos(a+.18*u)],i%3?0xb0babc:0xcbd3d2);
    });
    // Seat the collar below the downhill edge without raising its top.
    D(0,0,-.02,.075,.27,G);post(0,0,.27,7.5);
    break;
  }
  default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58,metalness:.18});
  const mesh=new T.Mesh(g,material);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
