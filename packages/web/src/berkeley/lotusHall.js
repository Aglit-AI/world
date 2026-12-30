import {lotusDoors} from './lotusDoors.js';

import {paintings} from './lotusMurals.js';

// Wat Muang Lotus Ubosot. OSM 448849017 (roof), 448853265 (outer path).
// Along +v is east-northeast. Petal count, stair heights, interior,
// trees and ornamental details are estimates from photographs.
const yaw=1.8275,{PI,cos,sin,abs,hypot}=Math,tau=2*PI,c=cos(yaw),s=sin(yaw);
export const lotusCourt=Array.from({length:64},(_,j)=>[29*cos(tau*j/64),29*sin(tau*j/64)]);
export function lotusHall(kit,{x,z,parent,store,outlineOnly}){
  const {frame,point,contact,post,base,block:B,oval:O,grid,face,beam:L,disk:D}=kit;
  const cream=0xffedba,gold=0xeeb940,amber=0xac671c,red=0x9a2322,dark=0x57202a,
    jade=0x197066,tile=0xdecec0,rose=0xec477d,pink=0xff92ac,leaf=0x458338;
  const sides=[-1,1],floor=2.52;
  const doors=[],doorIds=[],features=[],glazingLines=[];
  function at(u=0,v=0,t=0){frame(c*u+s*v,c*v-s*u,yaw+t)}
  const obstacles=[];
  function wall(u,v,w,d,y,h,k){
    if(y>=floor&&abs(v)<=14.5)obstacles.push([u,y,v,w,h,d]);
    B(u,y+h/2,v,w,h,d,k);contact(u,v,w,d,y+h,0,y);
  }
  function petal(size,k){
    grid(12,8,(a,b)=>{
      const r=(1-b)**.8*(.65+2.55*b)*size;
      return [1.58*r*cos(a*tau),.26+size*3.56*b,r*sin(a*tau)+size*.55*b];
    },k);
  }
  function roof(half,v,d,h,rise){
    for(const j of sides){
      const b=half*j;
      B(b/2,h+rise/2,v,hypot(half,rise),.19,d,red,0,-j*Math.atan2(rise,half));
      B(b,h,v,.18,.26,d,gold);
      for(const i of sides){
        const a=v+i*d/2;
        L([0,h+rise,a],[b,h,a],.115,gold);
        L([b,h,a],[b*1.055,h+.81,a+i*.24],.125,gold,.015);
        L([0,h+rise,a],[0,h+rise+1.02,a+i*.38],.146,gold,.025);
      }
    }
    B(0,h+rise,v,.23,.18,d,amber);
  }
  function gable(w,v,h,r){
    face([[-w,h,v],[w,h,v],[0,h+r,v]],red);
    for(let i=-4;i<=4;i++){
      const t=1-abs(i)/5;
      const u=i*w*.18;
      for(let m=1;m<=Math.ceil(t*5);m++){
        const y=h+(m-.55)*r*.18;
        if(y+.09*r>h+r*(1-abs(u)/w))break;
        B(u,y,v,w*.097,r*.121,.14,gold,0,PI/4);
        B(u,y,v,w*.054,r*.071,.16,jade,0,PI/4);
      }
    }
  }
  // Two nested rows leave clear openings at the ends of the long axis.
  for(let i=0;i<44;i++){
    const a=i*tau/44;
    if(abs(sin(a))<.13)continue;
    at(27.75*sin(a),27.75*cos(a),a);
    B(0,.19,0,4.12,.45,1.6,leaf);
    petal(1,i%2?rose:0xf6608a);
    contact(0,0,4.08,2.32,3.4);
    const b=a+tau/88;
    if(abs(sin(b))>.13){
      at(26.9*sin(b),26.9*cos(b),b);
      petal(1.1,pink);
    }
  }
  for(const j of sides){
    at(0,j*27.7,j<0?PI:0);
    for(const i of sides){
      wall(2.69*i,0,1.48,2.55,-.12,5.7,cream);
      for(const h of [.36,4.6,5.25])B(2.69*i,h,0,1.72,.32,2.77,gold);
      // Serpentine guardians on the outside of each portal.
      B(i*2.52,.32,3.13,.73,.8,4.13,gold);
      B(i*2.52,.38,3.13,.76,.36,4.1,jade);
      D(i*2.52,4.76,-.08,.97,.48,gold,.39);
      let p=[i*2.52,1.87,.96];
      for(let m=1;m<=10;m++){
        const q=[i*2.52,1.6-m*.085+.25*sin(m*.8),.96+m*.37];
        L(p,q,.21,gold);p=q;
      }
      O(i*2.52,1.1,4.71,.37,.49,.59,gold);
      O(i*2.52,1.15,5.12,.26,.108,.31,red);
      O(i*2.52,1.29,5.12,.29,.099,.38,gold);
      for(const j of sides){
        O(i*2.52+j*.235,1.38,4.95,.061,.066,.075,dark,0,0,8);
        L([i*2.52+j*.21,1.3,5.27],[i*2.52+j*.19,1.07,5.31],.044,cream,.01);
      }
      L([i*2.52,1.36,4.49],[i*2.52,2.07,4.03],.23,gold,.01);
      contact(i*2.52,3,.75,4.15,1.89);
    }
    B(0,5,0,6.74,1.12,2.54,gold);
    roof(3.56,0,3.53,5.46,4.4);
    for(const i of sides)gable(3.54,i*1.74,5.46,4.4);
  }
  at();
  wall(0,0,12.4,29,-.1,floor+.1,cream);
  for(const h of [.28,1.8,2.32])B(0,h,0,12.58,.18,29.18,h===1.8?jade:gold);
  B(0,floor-.03,0,12.52,.085,29.12,tile);
  for(const j of sides){
    for(let i=0;i<14;i++){
      const h=(14-i)*.18;
      wall(0,j*(14.5+(i+.5)*.34),9.86,.34,-.08,h+.08,tile);
    }
    for(const i of sides){
      const u=5.05*i;
      L([u,3.34,j*14.45],[u,.91,j*19.35],.24,gold);
      O(u,1.08,j*19.35,.35,.69,.36,gold);
      contact(u,j*16.9,.46,5.03,3.41);
      const door=i*3.72,end=j*10,clear=1.06-.18/2;
      const id='lotus-'+(j>0?'east':'west')+'-'+(i>0?'north':'south');
      doors.push([door,end,2*clear,0]);
      doorIds.push(id);
      features.push({kind:'exit',id,x:door,z:end,outdoors:true,publicEntry:true,to:[]});
      wall(i*5.43,j*10,1.42,.37,floor,10.2,cream);
      B(door,9.38,j*10,2.04,6.8,.42,cream);
      B(door,6,j*10,2.54,.27,.65,red);
      for(const side of sides){
        wall(door+side*(clear+.09),end,.18,.64,floor,3.54,gold);
      }
      for(let m=0;m<10;m++){
        const w=3.1-.29*m;
        B(door,6.32+.36*m,j*10,w,.35,.73,m%2?amber:gold);
        for(const k of sides)B(door+k*w*.51,6.59+.36*m,j*10,.12,.67,.63,gold,0,-k*.33);
      }
      L([door,9.8,j*10],[door,11.5,j*10],.144,gold,.017);
    }
    wall(0,j*10,5.44,.37,floor,10.2,cream);
    for(const i of sides)for(const u of [1.94,5.98]){
      for(const h of [2.82,3.24,11.71,12.35])B(i*u,h,j*13.75,.78,.21,.76,gold);
      B(i*u,7.5,j*14.03,.088,8.8,.065,gold);
    }
    // Tiled dado, cut-through casements and red and gold shutters.
    wall(j*5.95,0,.34,20,floor,1.12,0xe0dacc);
    B(j*5.95,9.31,0,.34,6.86,20,cream);
    for(let n=-3;n<=3;n++){
      const v=n*3.3;
      wall(j*5.95,v,.34,1.96,3.64,2.24,cream);
      if(n===3)continue;
      const q=v+1.65;
      glazingLines.push([j*5.95,q-.635,j*5.95,q+.635]);
      for(const i of sides){
        B(j*6.15,4.76,q+i*.73,.34,2.62,.19,gold);
        B(j*5.72,4.76,q+i*.98,.14,2.34,.6,red);
        B(j*5.63,4.76,q+i*.98,.044,2.18,.47,gold);
        for(let k=0;k<5;k++)B(j*5.59,3.94+.41*k,q+i*.98,.06,.25,.25,dark,0,0,PI/4);
      }
      B(j*6.16,3.6,q,.45,.18,1.74,red);
      B(j*6.16,5.94,q,.45,.18,1.74,red);
      for(let k=0;k<7;k++)B(j*6.29,6.18+k*.36,q,.27,.37,2.22-.3*k,k%2?amber:gold);
    }
    for(const v of [-13.75,-10,-6.6,-3.3,0,3.3,6.6,10,13.75]){
      wall(j*5.98,v,.62,.54,floor,10.25,cream);
      B(j*5.98,12.2,v,.86,1.03,.76,gold);
    }
    for(const i of sides)wall(i*1.94,j*13.75,.53,.53,floor,10.25,cream);
    gable(7.3,j*14.78,12.67,6.73);
    roof(7.42,j*11.48,7,12.66,6.86);
  }
  roof(7.85,0,19.62,13.04,7.75);
  B(0,12.7,0,14.6,.17,29.67,dark);
  if(!outlineOnly){
    D(0,0,-.34,.4,28.11,0xb7b6ae,28.11,72);
    for(const r of [8.7,21.84,25.31])for(let i=0;i<72;i++){
      const a=tau*i/72;
      B(r*sin(a),.067,r*cos(a),tau*r/72+.01,.012,.29,0xc08764,a);
    }
  }
  // Arched side shelters and curved perimeter galleries.
  for(const j of sides){
    at(j*8.18,0);
    grid(10,1,(a,b)=>[1.87*cos(PI*a),2.92+.7*sin(PI*a),b*26-13],0xf2e9d7);
    for(let i=-4;i<=4;i++){
      D(j*1.66,3.12*i,.06,2.98,.065,cream);
      post(j*1.66,3.12*i,.084,3);
    }
    for(let i=-8;i<=8;i++){
      const a=i*.15;
      at(j*23.56*cos(a),23.56*sin(a),j*(PI/2-a));
      grid(1,8,(p,q)=>[(p-.5)*3.87,3+.57*sin(PI*q),3.45*(q-.5)],cream);
      for(const k of sides){
        D(-1.72,k*1.54,.05,2.99,.06,cream);
        post(-1.72,k*1.54,.08,3);
      }
      B(0,.33,.84,3.66,.55,1.25,red);
      contact(0,.84,3.66,1.25,.61);
      if(!outlineOnly){
        O(0,.8,.8,.54,.24,.35,gold,0,0,8);
        O(0,1.17,.85,.34,.51,.23,amber,0,0,8);
        O(0,1.79,.85,.21,.26,.21,gold,0,0,8);
      }
    }
    for(const i of sides){
      at(6.89*j,i*15.72);
      D(0,0,.06,.82,.67,0x604580,.89);
      D(0,0,.88,.53,.96,rose,1.19);
      O(0,1.67,0,.35,.69,.16,tile);
      post(0,0,1.08,2.26);
    }
    if(!outlineOnly)for(const v of [-12,-6,0,6,12]){
      at(j*(15+.9*sin(v)),v);
      D(0,0,.05,2.14,.19,0x69472a,.14);
      post(0,0,.2,2.2);
      O(0,2.71,0,1.91,1.24,1.98,0x3a662e,0,0,10);
      O(.27,3.64,.32,1.53,1.08,1.44,leaf,0,0,10);
    }
  }
  at();
  if(store&&parent&&!outlineOnly){
    for(const i of sides){
      at(i*3.72,0);
      lotusDoors(kit);
    }
    at();
    paintings(kit,{x,z,parent});
    B(0,floor+.035,2.12,3.72,.036,13.75,red);
    for(const j of sides){
      B(j*1.73,floor+.059,2.12,.052,.01,13.75,gold);
      B(j*5.63,12.32,0,.12,.28,19.52,gold);
      B(0,12.32,j*9.59,11.26,.28,.14,gold);
    }
    // Wat Muang, readme.me/p/3397, photos 32dc and 32de. The central
    // Chinnarat image faces the long aisle. Orientation and scale inferred.
    const z0=-6.85,bright=0xffdc74;
    function band(u,h,v,w,d,k){
      B(u,h,v,w,.11,d,k);
      for(let m=0;m<Math.floor(w/.24);m++)
        B(u-w/2+.14+m*.24,h,v+d/2,.086,.086,.045,bright,0,PI/4);
    }
    wall(0,-6.68,5.52,3.42,floor,.72,red);
    band(0,2.67,-6.68,5.62,3.54,gold);
    band(0,3.06,-6.68,5.62,3.54,jade);
    band(0,3.24,-6.68,5.71,3.61,gold);
    for(let k=0;k<6;k++){
      const w=3.19-.36*sin(k*.65);
      B(0,3.41+k*.285,z0,w,.285,2.16,k%2?gold:amber);
      band(0,3.49+k*.285,z0,w+.18,2.27,k%2?red:gold);
    }
    function head(u,h,v,r,disciple=false){
      O(u,h,v,.74*r,r,.74*r,gold);
      O(u,h-.34*r,v+.14*r,.62*r,.66*r,.62*r,gold);
      O(u,h-.19*r,v+.84*r,.105*r,.22*r,.122*r,gold);
      O(u,h-.54*r,v+.77*r,.21*r,.032*r,.044*r,amber);
      for(const i of sides){
        O(u+i*.72*r,h-.19*r,v,.09*r,.36*r,.115*r,gold);
        O(u+i*.29*r,h-.04*r,v+.692*r,.15*r,.029*r,.046*r,0x704018,i*.15);
        O(u+i*.29*r,h+.08*r,v+.694*r,.21*r,.034*r,.049*r,amber,i*.19);
      }
      if(disciple)return;
      O(u,h+.47*r,v-.04*r,.79*r,.67*r,.79*r,amber);
      D(u,v,h+1.02*r,.85*r,.34*r,gold,.01,9);
      for(let n=0;n<15;n++){
        const a=tau*n/15;
        O(u+.74*r*sin(a),h+.43*r,v+.74*r*cos(a),.089*r,.103*r,.089*r,bright,0,0,6);
      }
    }
    for(const i of sides){
      O(i*.66,5.24,z0+.16,.92,.31,.66,gold);
      L([i*1.25,5.24,z0+.61],[-i*.45,5.39,z0+.86],.24,gold,.12);
      L([i*.87,6.72,z0],[i*1.15,5.97,z0+.19],.213,gold,.144);
      const palm=i<0?[i*1.19,5.24,z0+.88]:[.09,5.59,z0+.83];
      L([i*1.15,5.97,z0+.19],palm,.151,gold,.107);
      O(...palm,.16,i<0?.3:.09,.13,gold);
      // Paired flame borders.
      let last=[i*1.48,5,z0-.41];
      for(let k=1;k<=16;k++){
        const f=k/16,u=i*(1.48*(1-f**3)+.16*sin(f*3*PI)),h=5+4.46*f;
        const p=[u,h,z0-.41];
        L(last,p,.084,gold);
        L(p,[u+.19*i,h+.41,z0-.42],.1,bright,.005);
        last=p;
      }
    }
    O(0,6.1,z0,.81,1.02,.56,gold);
    O(0,6.67,z0,.98,.42,.49,gold);
    D(0,z0,6.81,.49,.3,gold,.24);
    head(0,7.74,z0,.536);
    // A cloth edge follows the chest and folds under the forearm.
    grid(12,9,(a,b)=>{
      const u=.47-1.04*b+(a-.5)*(.47+.17*b);
      const h=6.88-1.39*b+.21*(a-.5);
      const v=.568*Math.sqrt(Math.max(.09,1-(u/.84)**2-((h-6.1)/1.07)**2));
      return [u,h,z0+Math.max(v,.46*(1-b))+.055+.021*cos(6*PI*a)];
    },0xdb8628);
    for(let m=0;m<3;m++){
      const a=.43+m*.087;
      L([a,6.91,z0+.37],[a-.53,6.32,z0+.63],.019,bright,.013);
      L([a-.53,6.32,z0+.63],[a-1,5.66,z0+.45],.013,bright,.01);
    }
    O(.11,5.52,z0+.82,.29,.082,.148,gold);
    for(let n=0;n<4;n++){
      const u=-1.31+.074*n;
      L([u,5.18,z0+.96],[u,4.97+.027*abs(n-1),z0+.97],.036,gold,.028,6);
    }
    for(const i of sides){
      const u=i*2.07,v=-5.87;
      for(let k=0;k<4;k++)D(u,v,3.27+k*.14,.14,.59-.045*k,k%2?gold:red,.53-.045*k,12);
      at(u,v,-i*1.12);
      D(0,0,3.83,1.68,.372,gold,.29,12);
      O(0,5.56,0,.397,.62,.263,bright);
      head(0,6.38,0,.289,true);
      for(const k of sides){
        L([k*.34,5.95,0],[k*.43,5.38,.1],.098,gold);
        L([k*.43,5.38,.1],[k*.04,5.76,.42],.093,gold,.058);
        O(k*.056,5.84,.42,.052,.155,.09,gold);
      }
      at();
      for(const x1 of [.97,1.36]){
        D(i*x1,-5.28,3.3,.31,.105,jade,.14);
        for(let m=-2;m<=2;m++){
          const a=m*.087;
          L([i*x1,3.54,-5.28],[i*x1+a,3.92-abs(a),-5.28],.014,leaf);
          O(i*x1+a,3.94-abs(a),-5.28,.079,.11,.082,m%2?pink:cream,0,0,7);
        }
      }
    }
    D(0,-5.31,3.29,.23,.59,amber,.51);
    O(0,3.64,-5.31,.49,.14,.27,gold);
    O(0,3.93,-5.31,.26,.39,.16,gold);
    head(0,4.4,-5.31,.16);
    // Rosettes and suspended tiers above the prayer floor.
    for(const v of [-5,0,5]){
      for(const i of [-1,0,1]){
        D(i*3.22,v,12.47,.13,.42,gold,.58,12);
        D(i*3.22,v,12.38,.09,.2,amber,.29,12);
      }
      if(v===-5)continue;
      D(0,v,10.39,2,.034,gold);
      for(let k=0;k<4;k++)D(0,v,10.28+k*.28,.25,.89-k*.185,k%2?gold:red,.7-k*.185,24);
      O(0,10.14,v,.34,.4,.34,cream);
    }
  }
  if(store&&parent){
    const local=(X,Z)=>[c*(X-x)-s*(Z-z),s*(X-x)+c*(Z-z)];
    const name='Lotus Ubosot of Wat Muang';
    const plans=[{building:'siam-lotus',id:'1',revision:1,floorLabel:'F1',y:floor,
      rooms:[{x:-5.95,z:-10,w:11.9,d:20,kind:'hall',name},
        ...sides.map(j=>({x:-6.2,z:j<0?-14.5:10,w:12.4,d:4.5,kind:'terrace',name:'Porch'}))],
      doors,doorIds,features,windows:[],glazingLines,
      furniture:[[0,-6.68,5.52,3.42],...sides.flatMap(i=>sides.map(j=>[i*1.94,j*13.75,.53,.53]))]}];
    parent.userData.lotusDeck={
      door:{x,z},
      mapAt(X,Z,height){
        const [u,v]=local(X,Z),porch=abs(v)>10;
        if(abs(height-floor)>.72||abs(v)>14.5||abs(u)>(porch?6.2:5.95))return;
        return {name,room:porch?'Porch':name,id:'1',plans,x:u,z:v,planAngle:-yaw,
          obstacles,outline:true,outdoors:porch};
      },
      walkAt(X,Z){
        const [u,v]=local(X,Z),i=abs(u),j=abs(v);
        if(i<=6.2&&j<=14.5)return base+floor;
        if(i<=4.93&&j>=14.5&&j<19.26)return base+floor-.18*Math.floor((j-14.5)/.34);
        if(hypot(u,v)<28.11)return base+.06;
      },
      outdoorTitleAt(X,Z,feet){
        const y=this.walkAt(X,Z);
        if(y!=null&&abs(y-feet)<.58)return 'Lotus Ubosot of Wat Muang';
      }
    };
    const stops=(parent.userData.inspectionStops??={})['siam-lotus']=[];
    // Four views of one architectural detail, both inside the raised hall.
    for(const end of sides)for(const side of sides){
      const [u,,v]=point(side*3.72,0,end*7.75);
      const relative=(h,d)=>{const [a,,b]=point(side*3.72,h,end*d);return [a-u,h,b-v]};
      stops.push({id:'siam-lotus-doors',x:x+u,z:z+v,viewBase:base+floor,reach:1.24,
        work:{name:'Ordination hall doors',
          fact:'Notice how the red and gold doors fold back against the wall. A photograph from 2014 shows rows of paintings above the opening, all the way to the ceiling. Among them are stories from the Buddha’s earlier lives.',
          pose:[relative(1.56,5.48),relative(1.76,9.68),56]}});
    }
    function stop(id,name,fact,u,v,eye,target,fov,reach){
      const [a,,b]=point(u,0,v);
      const shot=p=>{const [i,h,k]=point(...p);return [i-a,h-floor,k-b]};
      stops.push({id:'siam-lotus-'+id,x:x+a,z:z+b,viewBase:base+floor,reach,
        work:{name,fact,pose:[shot(eye),shot(target),fov],fixedPortraitEye:true}});
    }
    stop('chinnarat','Phra Phuttha Chinnarat','Two standing disciples turn toward the seated Buddha. A flame-shaped arch rises behind the central figure.',
      0,-2.82,[0,6.08,2.35],[0,6.72,-6.49],54,2.57);
    for(const j of sides){
      const side=j>0?'north':'south';
      stop(side+'-wall','Painted stories','A ship in rough seas recalls Mahajanaka’s perseverance. A white elephant recalls the generosity of Vessantara. Both are stories of the Buddha’s earlier lives.',
        j*3.88,1.2,[-j*2.41,6.68,.5],[j*5.64,8.92,.3],57,2.31);
      stop(side+'-disciple','Standing disciple','The two disciples face inward with palms pressed together. Below them, the smaller images share the altar with flowers.',
        j*3.7,-5.47,[j*.45,4.93,-2.5],[j*1.99,5.23,-5.86],55,1.58);
      const [a,,b]=point(4.98*j,0,15.72);
      const shot=(u,h,v)=>{const [i,,k]=point(u,h,v);return [i-a,h,k-b]};
      stops.push({id:'siam-lotus-marker-'+(j>0?'north':'south'),x:x+a,z:z+b,viewBase:base,reach:1.67,
        work:{name:'Lotus pedestal',fact:'The small pink lotus beneath this marker repeats the shape of the wall around the ordination hall.',
          pose:[shot(4.13*j,2.45,17.17),shot(6.89*j,1.23,15.72),53]}});
    }
  }
}
