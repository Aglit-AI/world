// Original field-guide studies. Profiles are in hundredths of nominal bill-to-tail length.
// Adult proportions and markings informed by the Cornell Lab's All About Birds ID guides.
// Each mantle runs from the undertail to the crown without a joint at the neck.
const birds = new Map([
  // Western Amazon representatives. Peru Aves, Ramphastos tucanus and
  // R. vitellinus. Both have white throats and a yellow culmen here.
  ['Ramphastos tucanus',[.553,0x161924,0xfff9eb,0x11131b,0x222633,0x13151e,0x151824,0x201c25,'White-throated Toucan · long bill']],
  ['Ramphastos vitellinus',[.445,0x191d26,0xfffbed,0x11151e,0x252938,0x131625,0x171c27,0x191923,'Channel-billed Toucan · yellow bill base']],
  // length (m), mantle, breast, crown, wing, primaries, tail, bill, label
  // https://australian.museum/learn/animals/birds/laughing-kookaburra/
  // https://animals.sandiegozoo.org/animals/laughing-kookaburra
  // Adult at rest. Holmes, January 2006, https://avifauna.hkbws.org.hk/species/0260/033600
  ['Pica serica',        [.480,0x222730,0xf6f3e9,0x191e28,0x225466,0x1b2535,0x255055,0x333947,'Oriental magpie · graduated tail']],
  ['Dacelo novaeguineae',[.430,0x694934,0xeee4ce,0xf8eed5,0x75553e,0x47362f,0xb35b32,0x29262a,'Kookaburra · barred tail']],
  ['Calypte anna',       [.100,0x37814d,0xc3d0b8,0xe02465,0x3d7150,0x424655,0x29493d,0x171924,'Hovering male · rose gorget']],
  ['Cyanocitta stelleri',[.320,0x284678,0x25579e,0x202536,0x247ac6,0x15396e,0x1c5cb5,0x141822,'Crested jay']],
  ['Aphelocoma californica',[.290,0x7e7d79,0xe4dfd2,0x2078b2,0x2484c7,0x294979,0x326eb3,0x161b27,'Scrub-jay · blue necklace']],
  ['Turdus migratorius', [.245,0x656466,0xcf612e,0x33343c,0x646260,0x3e4047,0x34353c,0xffae24,'Robin · orange breast']],
  ['Junco hyemalis',     [.150,0x935d40,0xece8da,0x2b2a31,0x765848,0x433f43,0x3b393f,0xf8b79f,'Junco · Oregon plumage']],
  ['Corvus brachyrhynchos',[.460,0x242934,0x191c26,0x202432,0x252e40,0x151b27,0x1e2231,0x131622,'Crow · heavy bill']],
  ['Falco peregrinus',   [.425,0x596e82,0xf3e5c5,0x212d40,0x485f77,0x26354b,0x364862,0x394553,'Peregrine · barred breast']]
]);
const {cos,sin,PI,hypot,abs}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const at=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));
const add=(a,b,f=1)=>a.map((n,i)=>n+b[i]*f);
const tint=(c,k)=>[16,8,0].reduce((v,s)=>v|(Math.min(255,Math.round((c>>s&255)*k))<<s),0);

export function birdDetail(row,tri,compact=false){
  const name=row[1],look=birds.get(name);
  if(!look)return;
  const [length,back,breast,head,wing,primary,tail,bill,label]=look;
  const magpie=name==='Pica serica';
  const kook=name==='Dacelo novaeguineae';
  const hum=name==='Calypte anna',crest=name==='Cyanocitta stelleri',scrub=name==='Aphelocoma californica';
  const junco=name==='Junco hyemalis',crow=name==='Corvus brachyrhynchos',hawk=name==='Falco peregrinus',robin=name==='Turdus migratorius';
  const unit=length/100,ink=0x101423,cream=0xfff3da;
  const v=p=>[p[0]*unit,p[1]*unit,p[2]*unit];
  let movingWing=0;
  const face=(a,b,c,color)=>tri(v(a),v(b),v(c),color,movingWing);
  function quad(a,b,c,d,color){
    face(a,b,c,color);face(a,c,d,color);
  }
  function stem(a,b,r,t,c,n=compact?4:6){
    const [x,y,z]=b.map((v,i)=>v-a[i]),l=hypot(x,y,z),h=hypot(x,y);
    const u=h?[-y/h,x/h,0]:[1,0,0],w=[-z*u[1]/l,z*u[0]/l,h/l];
    const p=(pos,i,r)=>add(add(pos,u,r*cos(i*2*PI/n)),w,r*sin(i*2*PI/n));
    for(let i=0;i<n;i++){
      const m=p(a,i,r),d=p(a,i+1,r);
      if(t)quad(m,d,p(b,i+1,t),p(b,i,t),c);
      else face(m,d,b,c);
    }
  }
  // Split vanes share a raised shaft. Width and arch vectors follow the feather plane.
  function feather(a,b,width,lift,c,d=tint(c,.8),bars=false){
    const sections=bars==='rufous'?
      [[0,.58],[.31,1],[.4,1],[.53,1],[.63,1],[.76,.98],[.86,.94],[.94,.82],[1,0]]:
      compact?[[0,.41],[.64,1],[1,0]]:bars?
      [[0,.38],[.38,1],[.55,.99],[.59,.97],[.74,.96],[.78,.92],[.9,.75],[1,0]]:
      [[0,.36],[.36,.99],[.74,.91],[.93,.54],[1,0]];
    let last;
    for(const [t,w] of sections){
      const foot=add(at(a,b,t),lift,sin(t*PI)*.68);
      const cur=[add(foot,width,-w),add(foot,lift,w*.35),add(foot,width,w)];
      if(last){
        for(let k=0;k<2;k++){
          const f=bars==='rufous'&&t===1?cream:
            bars==='rufous'&&(t===.4||t===.63||t===.86)?0x33262a:
            bars&&(t===.59||t===.78)?tint(c,.55):k?d:c;
          face(last[k],last[k+1],cur[k],f);
          if(w)face(cur[k],last[k+1],cur[k+1],f);
        }
      }
      last=cur;
    }
  }
  // Short tarsi, a deep chest and a broad, almost square kingfisher head.
  // Low sloping mantle and flattened crown above a full, forward-set throat.
  const longBill=name==='Ramphastos tucanus',toucan=longBill||name==='Ramphastos vitellinus';
  const rings=toucan?[
    [9,-5,-5,0],[11,-13,5,6],[14,-21,11,9],[18,-25,14,10],
    [22,-23,16,11],[24,-20,16.6,11],[26,-17,17,10.7],[29,-13,17,10],
    [33,-8,17,8.8],[37,-4,18,8.3],[41,-3,18,8.5],[45,-2,17,7.7],
    [48,1,15,6],[50,4,12,3.6],[50.8,8,8,0]
  ]:magpie?[
    [13,-3,-3,0],[14,-9,2,4],[16,-13,8,7.4],[18,-20,12,8.8],
    [20,-25,15,9.8],[23,-26,18,10.4],[26,-24,20,10.5],[29,-21,21.4,10.1],
    [32,-16,22.4,9.4],[35,-9,23.8,8.5],[38,-1,25.2,7.4],[40,6,26.6,6.7],
    [42,11.5,27.1,6.5],[44,14.7,26.3,5.7],[45.5,17.2,24.6,3.9],[46.1,21,21,0]
  ]:kook?[
    [11,0,0,0],[12,-10,9,6],[15,-17,15,10],[19,-21,18,13],
    [24,-22,20,15],[29,-19,21,15.5],[34,-13,22,14.6],[38,-7,22,12.7],
    [41,-5,23,12.5],[44,-5.5,25,13.4],[47,-6,26,13.9],[50,-5,26,13.8],
    [53,-3.5,25,12.7],[56,-1.5,23,10.4],[58,2,20.5,8],[59.6,6,17,5],[60.5,12,12,0]
  ]:hum?[
    [18,-18,-18,0],[21,-20,-9,4],[25,-20,-1,7],[30,-17,6,9.9],[36,-13,11,11.4],
    [41,-9,13.2,11.2],[45,-5,13.7,9.9],[48,-2,14,8.8],[51,-.4,16,8.55],
    [54,.3,18.8,9.35],[57,1.3,20.6,9.6],[60,3,21.4,9.1],[63,5.5,20.4,7.7],
    [65,7.8,18.7,5.8],[66.5,10,16,3.3],[67,13.3,13.3,0]
  ]:[
    [16,-5,-5,0],[17,-15,4,5],[19,-21,10,9.3],[22,-23,15,12.3],[26,-21,18,14.4],
    [30,-16.4,19.7,14.9],[34,-10.5,20.9,14.25],[37,-5,21.3,12.9],[40,.5,22.3,11.4],
    [43,3.6,24.8,10.4],[46,5,26.8,10.1],[49,6.3,27,9.8],[52,7.8,25.7,8.45],
    [54.5,10.3,23.4,6.3],[56,13.4,20.8,3.9],[56.6,17,17,0]
  ];
  const bulk=hawk?1.12:scrub?.92:junco?1.06:1;
  function surface(y,a,out=0){
    let i=1;
    while(i<rings.length-1&&rings[i][0]<y)i++;
    const prev=rings[i-1],next=rings[i],t=(y-prev[0])/(next[0]-prev[0]);
    const rear=mix(prev[1],next[1],t),front=mix(prev[2],next[2],t),depth=mix(prev[3],next[3],t)*bulk;
    return [(front+rear)*.5+((front-rear)*.5+out)*cos(a),y,(depth+out)*sin(a)];
  }
  function plumage(y,a){
    const f=cos(a);
    if(toucan){
      if(y<15&&f<-.45)return 0xcb2934;
      if(y>17&&y<24&&f<-.86)return cream;
      const bib=longBill?22:24;
      if(y>=bib&&y<44&&f>.67-(y-bib)*.043){
        if(y<bib+2)return 0xc92b32;
        return breast;
      }
      return y>34?head:back;
    }
    if(magpie){
      if(y>34)return head;
      if(y<16)return back;
      // Dark bib reaches down the sternum. Black undertail bounds the white flanks.
      if(f>1.02-Math.max(0,y-17)*.039)return head;
      return f<-.32?back:breast;
    }
    if(kook){
      if(y>58||y>53&&f<-.78)return 0x78553b;
      if(y>39)return head;
      return f>-.27?breast:back;
    }
    if(hum){
      if(y>61&&f>-.66)return head;
      if(y>55&&f>-.52)return 0x292331;
      if(y>45&&f>(y>50?-.17:.16))return 0x9e1647;
      if(y>55)return 0x406540;
      return f>.53?breast:f>.13?0x94ae78:f>-.36?0x59954c:back;
    }
    if(y>48)return head;
    if(y>39){
      if(scrub)return f>.42?cream:f>-.38?0x253d54:head;
      if(hawk)return f>.68||f<.12&&f>-.49?cream:head;
      if(robin&&f>.62)return f>.85?cream:0x545058;
      return head;
    }
    if(crest&&y>33)return y>36?0x242b40:0x263e67;
    if(scrub&&y>34&&f>-.26&&f<.91)return head;
    if(junco&&y>34)return head;
    if(junco&&f<.52&&f>-.4)return 0xb9774d;
    if(robin&&y<21&&f<.32)return cream;
    return f>(hawk?-.22:-.03)?breast:back;
  }
  const sides=magpie?(compact?16:32):compact?10:22;
  let previous;
  for(let i=0;i<rings.length;i++){
    const y=rings[i][0],curr=Array.from({length:sides},(_,j)=>surface(y,j*2*PI/sides));
    if(previous)for(let j=0;j<sides;j++){
      const next=(j+1)%sides,a=(j+.5)*2*PI/sides;
      const c=plumage((y+rings[i-1][0])/2,a);
      if(i>1)face(previous[j],curr[j],previous[next],c);
      if(i<rings.length-1)face(curr[j],curr[next],previous[next],c);
    }
    previous=curr;
  }
  if(toucan){
    // Closed cross sections around the culmen, cutting edge and lower
    // mandible. The shorter bill carries a broader yellow basal plate.
    const reach=longBill?35:29,tip=14+reach,gold=0xffcb44;
    const profile=[[0,1],[.55,.89],[.93,.5],[1,.05],[.93,-.08],[.77,-.57],
      [0,-.78],[-.77,-.57],[-.93,-.08],[-1,.05],[-.93,.5],[-.55,.89]];
    let prev;
    for(const [t,y,r,w] of [[0,39,6,5],[.09,39,7,5.5],[.19,39,7.4,5.4],
         [.49,39,7,4.2],[.74,38.8,5.5,3],[.91,38,3.5,1.8],[.98,36.7,1.7,.9],[1,34.8,0,0]]){
      const ring=profile.map(([z,h])=>[14+reach*t,y+h*r,z*w]);
      if(prev)for(let j=0;j<profile.length;j++){
        const k=(j+1)%profile.length,top=j===0||j===11;
        const color=top&&t<.98?gold:t<=(longBill?.09:.19)?
          (j>=4&&j<=7?longBill?0x963837:0x879ba0:longBill?0xeee7bc:gold):
          j===3||j===8?0x080914:j===1||j===10?0x383544:bill;
        face(prev[j],prev[k],ring[j],color);
        if(w)face(ring[j],prev[k],ring[k],color);
      }
      prev=ring;
    }
    for(const s of [-1,1]){
      // Bare blue orbit, iris, pupil and catchlight against the black hood.
      const disc=(x,y,z,r,c)=>{
        const n=compact?10:18;
        const point=i=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n),z*s];
        for(let i=0;i<n;i++)face(point(i),point(i+1),[x,y,(z+.23)*s],c);
      };
      disc(9,41,8.55,3.9,0x439bca);
      disc(9,41,8.88,2.05,0x92d9dc);
      disc(9,41,9.17,1.57,ink);
      disc(9.48,41.52,9.46,.43,0xffffff);
      for(let i=0;i<5;i++){
        const z=s*(9.8-i*.43);
        feather([4,28-i*1.8,z],[-24-i*.55,17-i*.68,s*(6-i*.42)],
          [0,2.45,s*.38],[0,.45,s*1.9],i<2?wing:primary);
      }
      for(let i=0;i<3;i++)feather([-16,17,s*(i+.45)*1.7],
        [tip-100+i*1.1,13+i*.65,s*(i+.44)*2.8],[0,0,1.83],[0,1.35,0],tail);
      const ankle=[-2,5,s*4],foot=[1,1.1,s*4],blue=0x57778b;
      stem([0,14,s*4],ankle,1.65,1.1,blue);
      stem(ankle,foot,1.1,.86,blue);
      // Zygodactyl feet, two toes in each direction.
      for(const d of [-1,1])for(const k of [-1,1]){
        const end=[1+d*(k>0?5:4),.58,s*(4+1.54*k)];
        stem(foot,end,.63,.4,blue);
        stem(end,[end[0]+d,.05,end[2]],.4,0,ink);
      }
    }
    return label;
  }
  // Layer short tips directly over the loft so plumage wraps around the throat and crown.
  function fleck(y,a,h,w,c,slant=0){
    const l=surface(y,a-w,.23),r=surface(y,a+w,.23);
    const tip=surface(y-h,a+slant,.46),top=surface(y+h*.38,a,.17);
    face(l,top,tip,c);face(tip,top,r,tint(c,1.13));
  }
  if(kook){
    for(const s of [-1,1]){
      // Broaden the dark mask behind the eye and taper it towards the nape.
      let last;
      for(const [a,y,w] of [[.36,47.5,.36],[.72,48,1.4],[1.18,48.6,2.22],[1.6,48.4,2.75],
                            [1.99,47.8,3.25],[2.38,47.3,3.1],[2.72,46.5,1.85],[2.96,46,.43]]){
        const band=[surface(y-w,s*a,.42),surface(y,s*a,.39),surface(y+w,s*a,.42)];
        if(last)for(let j=0;j<2;j++)quad(last[j],last[j+1],band[j+1],band[j],j?0x38292a:0x4c3429);
        last=band;
      }
      for(let j=0;j<5;j++){
        const a=s*(1.45+j*.23);
        fleck(57+.85*sin(j),a,2.5,.16,j%2?0xbe9a71:0x92674a,s*.32);
        fleck(45.7-j*.57,a,1.1,.14,0x503931,s*.18);
      }
      if(!compact)for(let j=0;j<4;j++)
        feather([10+j*1.8,58,s*3],[-5+j*1.1,55+j*1.46,s*(4.4-j*.75)],
          [0,.85,1.14],[0,.94,s*.68],j%2?0x89674c:0xac8b64);
    }
  }
  if(hum){
    const reds=[0xfe396b,0xb81555,0xfd5982,0xd81a5d,0xef2d72];
    for(let k=0;k<5;k++){
      const n=compact?4:8;
      for(let j=-n;j<=n;j++){
        const a=(j+(k%2)*.45)*1.45/n;
        fleck(54.7-k*1.83-.98*cos(a*3),a,2.4,1.44/n,reds[(j+n+k*3)%5],.05*sin(a));
      }
    }
    if(!compact)for(let k=0;k<3;k++)for(let j=-9;j<=9;j++)
      fleck(62.3+k*1.42,.24*(j+(k%2)*.45),1.7,.22,reds[(j+9+k)%5]);
  }
  // The culmen and lower mandible share a dark cutting edge.
  const bx=magpie?23:kook?21:hum?18:24,by=magpie?42:hum?58.1:46.3;
  const bl=magpie?10:kook?23:hum?22:junco?9.1:hawk?9.7:crow?16:robin?12.1:13.3;
  const bd=magpie?2.03:kook?5.15:hum?1.08:junco?3.35:hawk?4.1:crow?3.4:robin?2:2.55;
  const tip=hawk?-4.7:hum?1.4:junco?-1.7:-1.35;
  const path=[[0,0,1.1],[.31,hum?.38:.24,.86],[.74,hum?1:.04,hawk?.73:.48],[.94,hawk?-1.72:tip*.61,hawk?.39:.19],[1,tip,0]];
  const bound=kook?(compact?8:12):compact?6:10;
  for(let i=1;i<path.length;i++){
    const point=([t,y,r],j)=>[bx+bl*t,by+y+r*bd*cos(j*2*PI/bound),r*bd*.84*sin(j*2*PI/bound)];
    for(let j=0;j<bound;j++){
      const c=kook&&j>=bound/4&&j<3*bound/4?tint(0xf1c78b,1+.15*cos((j+.5)*2*PI/bound)):
        hawk&&i===1?0xf3ac35:tint(bill,1+.25*cos((j+.5)*2*PI/bound));
      const p=point(path[i-1],j),q=point(path[i-1],j+1),r=point(path[i],j);
      face(p,q,r,c);
      if(i<path.length-1)face(r,q,point(path[i],j+1),c);
    }
  }
  if(!compact){
    for(const s of [-1,1])for(let i=1;i<path.length;i++){
      const p=([t,y,r])=>[bx+bl*t,by+y-.12*r*bd,s*.84*r*bd];
      stem(p(path[i-1]),p(path[i]),.108,.065,ink,3);
    }
  }
  const eyeY=magpie?43:kook?48.6:hum?58.8:47.8,side=magpie?1.48:hum?1.28:1.23,eyeR=magpie?1.12:hawk||kook?2.07:junco?1.79:1.59;
  for(const s of [-1,1]){
    const center=surface(eyeY,side*s,kook?.63:.09);
    const point=(x,y,z)=>[center[0]+x*.95+z*.31,center[1]+y,center[2]+s*(z*.95-x*.31)];
    function lens(r,depth,c){
      const n=compact?7:15;
      const edge=i=>point(r*cos(i*2*PI/n),r*sin(i*2*PI/n),depth);
      for(let i=0;i<n;i++)face(edge(i),edge(i+1),point(0,0,depth+.19),c);
    }
    lens(eyeR*1.28,.19,magpie?0x464953:hawk?0xffbe32:robin?cream:hum?0xaf886f:0x797168);
    lens(eyeR*1.10,.40,0x362834);
    lens(eyeR*.87,.61,0x060b16);
    const glint=point(.34,.52,.89);
    face(point(.03,.6,.82),point(.6,.83,.82),point(.36,.21,.86),0xffffff);
    if(!compact)stem(glint,point(.34,.52,.97),.42,.01,0xffffff,7);
    if(hum)for(let k=0;k<4;k++)fleck(58.65-k*.22,(1.64+.109*k)*s,1.25,.118,cream,s*.14);
    if(crest||scrub||robin)for(let k=0;k<7;k++)
      fleck(50.75-.115*(k-2)**2,(.72+k*.17)*s,crest?.76:1.1,.17,crest?0x81b9df:cream,s*.17);
    if(crest)for(let j=0;j<4;j++)
      feather([18+j*1.6,53,s*3],[10+j*.77,65+j*1.21,s*(.36+j*.28)],[1.75,.11,0],[.18,0,s*.83],j===3?0x31384a:head);
  }
  if(crest){
    stem([16,50,0],[13,64,0],7.75,3.2,head,compact?6:12);
    stem([13,64,0],[12,69,0],3.22,0,head,compact?6:12);
  }
  if(!compact){
    for(let i=0;i<5;i++)for(let k=-6;k<=6;k++){
      const a=(k+(i%2)*.5)*.242;
      const y=(hum?42:34)-i*2.39-.65*cos(2*a);
      if(magpie&&y<32)continue;
      const c=plumage(y,a);
      fleck(y,a,hawk?.72:2.18,hawk?.145:.116,hawk?0x484554:tint(c,.91),.073*sin(a));
    }
  }
  for(const s of [-1,1]){
    if(magpie){
      // Compact and Journal use the same stepped outline, with narrower,
      // separately shafted feathers at close range. Sheen is painted into
      // the two vanes, keeping the scene's single vertex-colour material.
      const pairs=compact?4:6;
      for(let j=0;j<pairs;j++){
        const u=j/(pairs-1),z=s*(.52+u*4.8);
        const end=[-67+20*u*u,16.45+2.9*u*u-2.25*u,z];
        const start=[-16,25.8-2.6*u,s*(.34+3.72*u)];
        const c=tint(tail,1.05-.31*u);
        // The outer rectrices cup below the centre pair in profile.
        feather(start,end,[0,-.59,s*7.2/pairs],[0,.83,0],c,j%2?0x293649:0x222e36);
        const underside=add(end,[.84,-.68,0]);
        feather(add(start,[0,-1.17,0]),underside,[0,-.61,s*7.4/pairs],
          [0,.46,0],0x233136,0x222534);
        if(!compact){
          const a=at(start,end,.34),b=at(start,end,.92);
          a[1]+=.87;b[1]+=.37;
          feather(a,b,[0,0,s*.53],[0,.19,0],j%2?0x484059:0x316167,0x242638);
        }
      }
      // Deep blue flight feathers under steel-blue coverts. Both rows
      // start inside the thorax and turn out over the sides of the ribs.
      for(let j=0,n=compact?6:11;j<n;j++){
        const u=j/(n-1);
        const a=[8+6*u,33.1-5*u,s*(6.4+2.3*u)];
        const b=[-31+18*u*u,24.1+2.1*u,s*(2+7*u)];
        const col=u>.79?primary:tint(0x254875,1.18-.28*u);
        feather(a,b,[-1.1,10/n,-s*7/n],[0,1.8,s*5.9],col,tint(col,.68));
        const top=[11+4*u,34-6*u,s*(6.3+2.8*u)];
        feather(top,[-12+13*u,31-6*u,s*(8+2.4*u)],
          [-1,8/n,-s*4/n],[0,1.1,s*3.4],tint(wing,1.16-.47*u),0x263749);
      }
      // White scapulars sit high, separated from the flanks by the folded wing.
      for(let j=0,n=compact?4:8;j<n;j++){
        const u=j/(n-1);
        feather([14-u,34.2-u,s*(5.1+3.7*u)],[-5+8*u,31.4-u,s*(9.4+2.7*u)],
          [0,6/n,-s*4/n],[0,2.65,s*3.45],breast,tint(breast,.94));
      }
      const ankle=[-6-s*1.1,10.1,s*4.9],foot=[4-s*1.6,1,s*5.7];
      stem([-3,17,s*4.25],ankle,3.6,1.59,head);
      stem(ankle,foot,.84,.59,0x424650);
      for(let i=-1;i<=2;i++){
        const end=[foot[0]+(i===2?-5:8-1.9*abs(i)),.71,foot[2]+(i===2?0:i*3.4)];
        const tip=add(end,[i===2?-1:1,.16,0]);
        stem(foot,end,.48,.35,0x333741);
        stem(end,tip,.36,.25,0x252734);
        stem(tip,add(tip,[i===2?-.55:.55,-.87,0]),.25,0,ink);
      }
      continue;
    }
    // Graduated rectrices. The white outer pair is visible on the Oregon junco.
    const count=compact?3:5;
    for(let j=0;j<count;j++){
      const u=(j+.5)/count;
      if(kook){
        const c=tint(tail,1.1-u*.24);
        feather([-13,23,s*u*6],[-46+4*u*u,3+2*u,s*u*9],[.5,-.72,s*12/count],
          [0,1.6,0],c,tint(c,.8),'rufous');
        continue;
      }
      const start=hum?[-12,27,s*u*4]:[-14,24,s*u*6];
      const end=hum?[-40+u*5,1+u*1.8,s*u*13]:[-55+(scrub?-3:crow?3:0)+(crow?1:6)*u*u,9+u*1.9,s*u*8.1];
      const c=junco&&j===count-1?cream:tint(tail,1.13-u*.26);
      feather(start,end,[.5,-.82,s*(hum?14:11)/count],[0,2.1,0],c,tint(c,.79),crest||hawk);
    }
    if(hum){
      movingWing=s;
      // Back-swept wings at the top of the upstroke. The two fans have different projections.
      const n=compact?9:16;
      let lastWing;
      for(let i=0;i<n;i++){
        const u=i/(n-1),h=u**1.4;
        const start=[-3-4*u,45-u*7,s*(5+2*u)];
        const end=[-27-15*u+14*h*h,80-39*h,s*(41-25*h)];
        const col=i===0?0x506e65:tint(primary,1.32-.44*u);
        const inner=at(start,end,.92);
        if(lastWing)quad(lastWing[0],start,inner,lastWing[1],0x303244);
        lastWing=[start,inner];
        const sweep=u**.4;
        feather(start,end,[(15-35*u**1.8)/n,(10+38*sweep)/n,s*(10+18*sweep)/n],
          [.52,.45,s*1.16],col,tint(col,.69));
      }
      for(let k=0;k<(compact?1:2);k++){
        const n=compact?5:10;
        for(let i=0;i<n;i++){
          const u=i/(n-1),reach=1-.29*k;
          const a=[-1-5*u,45-u*7,s*(8+.4*k)];
          const b=[a[0]-(11+10*u)*reach,a[1]+(16-13*u)*reach,s*(9+(16-7*u)*reach)];
          feather(a,b,[15/n,18/n,s*6/n],[.5,.5,s*1.9],tint(wing,1.36-u*.38),0x35584b);
        }
      }
      movingWing=0;
      const toe=[-8,25,4.9*s];
      stem([-4,30,4*s],toe,.75,.41,ink);
      for(let i=-1;i<=1;i++)stem(toe,[-5,23.8,4.9*s+i*.86],.31,0,ink);
    }else{
      // Closed wing. Each row of coverts follows the ribcage around the shoulder.
      const layers=compact?2:3;
      for(let k=0;k<layers;k++){
        const n=compact?6:10;
        for(let i=0;i<n;i++){
          const u=i/(n-1),arc=sin(PI*u);
          const a=[5-8*u+3*arc+k*2,38-10*u-k*1.35,s*((9.4+4.4*u+arc)*bulk+k*.83)];
          const b=k===0?[-(hawk?47:crow?41:36)+u*u*13,15+u*6,s*(2.4+u*7.5)*bulk]:
            k===1?[-23+7*u*u,28-8*u,s*(8+4.7*u)*bulk]:[-11+3.8*u*u,34-10*u,s*(13+1.6*u)*bulk];
          const c=tint(k?wing:primary,1.13-u*.25+arc*.08);
          feather(a,b,[-10/n,14/n,-s*5/n],[0,1,s*(k===0?4:k===1?3.5:1.98)],c,tint(c,.79),crest&&k===0);
          if(kook&&k&&i%4!==3){
            const start=at(a,b,.45+.11*(i%3));
            start[2]+=s*(k===1?3.94:2.45);
            const blue=i%2?0x76c6dd:0x4487a3;
            feather(start,add(start,[-3.5,-1.3,s*.1]),[-.4,1,0],[0,.1,s*.35],blue);
          }
        }
      }
      const leg=kook?0x68514c:hawk?0xe9a933:robin?0x735244:0x333444;
      const ankle=[-6-s*.75,kook?7:11.4,s*6],foot=[.8-s*1.75,.93,s*6.45];
      stem([1,23,s*5.4],ankle,hawk?4.2:2.9,hawk?1.6:1.02,breast);
      stem(ankle,foot,hawk?1.36:.88,hawk?1.12:.67,leg);
      for(let i=-1;i<=2;i++){
        const end=[foot[0]+(i===2?-5:8-1.68*abs(i)),.52,foot[2]+(i===2?0:i*3.75)];
        stem(foot,end,hawk?.85:.48,.26,leg);
        if(!compact)stem(end,[end[0]+(i===2?-1.1:1.1),0,end[2]],.29,0,ink,4);
      }
    }
  }
  return label;
}

