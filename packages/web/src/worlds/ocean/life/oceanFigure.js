import {proportions} from '../../../wildlife/catalogShapes.js';
import {byAphia,seabirdForm} from '../../../wildlife/seabirds.js';
import {sculptNormals} from '../../../wildlife/sculptNormals.js';
import {seaForm} from './seaForms.js';
import {shoalSculpt} from './shoalSculpt.js';
import {marineSculpt} from './marineSculpt.js';
// Original unit-space specimens. Y is up, roots lie at zero. Emit one coloured
// triangle stream per form for both the journal and the nearby instance batches.
export function oceanFigure(T,kind,id,spec){
  const positions=[],colors=[],color=new T.Color(),tau=Math.PI*2,{sin,cos}=Math;
  function face(a,b,c,tint){
    positions.push(...a,...b,...c);color.setHex(tint);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  function stitch(a,b,c){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      face(a[i],a[j],b[i],c);face(b[i],a[j],b[j],c);
    }
  }
  function oval(x,y,z,w,h,d,c,n=8){
    // A pole collapses to one vertex. Skip its zero-area triangles.
    if(n%2)n++;
    if(!spec?.portrait&&n>10)n=10;
    let last;
    for(let j=0;j<=n/2;j++){
      const t=j*tau/n-Math.PI/2;
      const ring=Array.from({length:n},(_,i)=>[x+w*cos(t)*cos(i*tau/n),y+h*sin(t),z+d*cos(t)*sin(i*tau/n)]);
      if(last){
        if(j===1||j===n/2){
          for(let i=0;i<n;i++){
            const k=(i+1)%n;
            if(j===1)face(ring[i],last[k],ring[k],c);
            else face(last[i],last[k],ring[i],c);
          }
        }else stitch(last,ring,c);
      }
      last=ring;
    }
  }
  function tube(a,b,r,s,c,n=5){
    const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u=new T.Vector3(0,Math.abs(v.y)<.95?1:0,Math.abs(v.y)<.95?0:1).cross(v).normalize();
    const w=v.clone().cross(u);
    const ring=(p,k)=>Array.from({length:n},(_,i)=>new T.Vector3().fromArray(p).addScaledVector(u,k*cos(tau*i/n)).addScaledVector(w,k*sin(tau*i/n)).toArray());
    stitch(ring(a,r),ring(b,s),c);
  }
  function blade(p,q,w,c){
    const [x,y,z]=p,[a,b,d]=q;
    const l=[(x+a)/2-w,(y+b)/2+w,(z+d)/2+w*.5],r=[l[0]+2*w,l[1]-w,l[2]-w];
    face(p,l,r,c);face(l,q,r,c);
  }
  const ink=0x101323,bone=0xffe3b3,rust=0xb24128;
  const detail=spec?.portrait;
  // Keep the same taxon's proportions in both the dive batch and Journal.
  // Never change measured overall length or an individually sculpted record.
  const variant=spec?.regional&&spec.row?.[4]==='animal'?proportions(spec.row[1]):null;
  const shell=[0xa55535,0xad7048,0x79516c,0x995338,0x716789][id%5];
  if(kind==='bird'&&spec?.shoreProfile){
    seabirdForm(spec.shoreProfile,{face,oval,tube});
  }else if(kind==='bird'&&byAphia.has(spec.row.life?.aphia)){
    seabirdForm(byAphia.get(spec.row.life.aphia),{face,oval,tube});
  }else if(kind==='krill'){
    // Compact segmented body, tail fan, dark eyes and paired antennae.
    const pink=0xf6a98d,cream=0xffdfca;
    oval(.15,.02,0,.21,.085,.073,cream,detail?12:6);
    for(let i=0;i<5;i++){
      const x=-.035-.065*i,y=.015-i*i*.003;
      tube([x,y,0],[x-.07,y-.006*i,0],.068-i*.009,.059-i*.009,i%2?pink:cream,detail?8:5);
    }
    for(const side of [-1,1]){
      oval(.30,.083,.053*side,.032,.032,.032,ink,detail?8:4);
      blade([-.35,-.06,0],[-.48,-.09,.089*side],.047,pink);
      tube([.29,.034,.04*side],[.54,.09,.13*side],.009,.001,pink,3);
      for(let i=0;i<6;i++)blade([.22-.073*i,-.025,0],[.115-.073*i,-.146,.052*side],.013,pink);
    }
  }else if(kind==='fish'||kind==='lantern'){
    shoalSculpt(spec.row[1],spec.row[6],kind==='lantern'?0x354269:[0x4f95ae,0x75abb3,0xca945a,0x59848f][id%4],face);
    for(const side of [-1,1]){
      if(kind==='lantern')for(let i=0;i<8;i++){
        const x=i*.065-.19;
        oval(x,-.057,side*(.061-.26*(x-.07)**2),.009,.008,.009,0x9dfff2,4);
      }
      if(detail)for(let i=0;i<6;i++)tube([.21,-.01,side*.082],[.055+i*.012,-.048+i*.009,side*.145],.003,.001,bone,4);
    }
  }else if(kind==='snail'){
    oval(0,.075,0,.46,.082,.174,0xba9164);
    oval(.32,.15,0,.14,.115,.14,0xcba277);
    for(const sign of [-1,1]){
      tube([.38,.2,.063*sign],[.51,.34,.14*sign],.018,.009,0xdca870);
      oval(.51,.34,.14*sign,.019,.019,.019,ink,6);
    }
    // Expand a ribbed tube along a logarithmic spiral toward the aperture.
    let last;
    const steps=detail?88:44,segments=detail?14:8;
    const turns=variant?2.5*variant[0]:2.5;
    const spire=/^(Turritellidae|Epitoniidae|Cerithiidae)$/.test(spec?.row?.[6])?.46:.195;
    for(let j=0;j<=steps;j++){
      const t=j/steps,a=2.24-t*tau*turns,r=.21*Math.exp(2.18*(t-1));
      const ring=Array.from({length:segments},(_,k)=>{
        const b=k*tau/segments,w=r*(1+.77*cos(b));
        return [-.055+w*cos(a),.35+w*sin(a),spire*(1-t)+r*.98*sin(b)];
      });
      if(last)for(let k=0;k<segments;k++){
        const h=(k+1)%segments,c=j===steps||k%5===1?bone:j%5===0?rust:shell;
        face(last[k],last[h],ring[k],c);face(last[h],ring[h],ring[k],c);
      }
      last=ring;
    }
  }else if(kind==='bivalve'){
    const ribs=(detail?40:20)+(variant?2*(id%5):0);
    for(const sign of [-1,1]){
      let last;
      for(let j=0;j<=8;j++){
        const r=j/8;
        const ring=Array.from({length:ribs+1},(_,i)=>{
          const a=(i/ribs-.5)*(spec?.row?.[6]==='Pectinidae'?2.85:2.32)*(variant?.[0]??1);
          return [.5*r*sin(a),.19+sign*(.02+.155*sin(r*Math.PI)**.7)*(1+.08*cos(i*Math.PI))*cos(a),.66*r*cos(a)-.28];
        });
        if(last)for(let i=0;i<ribs;i++){
          const c=j===8?bone:i%2?shell:i%4?0xda9565:0xebbb85;
          face(last[i],ring[i],ring[i+1],c);face(last[i],ring[i+1],last[i+1],c);
        }
        last=ring;
      }
    }
  }else if(kind==='cucumber'||kind==='bristle'){
    const worm=kind==='bristle',n=detail?32:18;
    let last;
    for(let i=0;i<=n;i++){
      const t=i/n,x=t-.5,r=(worm?.036:.123)*(.24+.76*sin(t*Math.PI)**.42);
      const y=r*.9,z=.082*sin(t*tau);
      const ring=Array.from({length:10},(_,k)=>[x,y+r*sin(k*tau/10),z+r*cos(k*tau/10)]);
      if(last)stitch(last,ring,i%3===0?shell:worm?0xae4e39:0x9e4739);
      for(const side of [-1,1]){
        const w=r*side;
        tube([x,y,z+w*.78],[x-.023,y+r*(worm?.42:.58+.52*sin(i*7.4+side)),z+w*1.57],r*.24,.002,worm?bone:0xb7774d,4);
        if(!worm)tube([x,y+r*.75,z+w*.32],[x+.014,y+r*(1.25+.28*sin(3*i+side)),z+w*.4],r*.23,.002,0xbc805a,4);
      }
      last=ring;
    }
  }else if(kind==='cetacean'||kind==='pinniped'||(kind==='dolphin'&&spec.row[1]==='Stenella attenuata')){
    const unit=p=>[p[0]/spec.size,p[1]/spec.size-.18,p[2]/spec.size];
    marineSculpt(spec.row,(a,b,c,tint)=>face(unit(a),unit(b),unit(c),tint));
  }else if(kind==='shark'){
    const leopard=id===52297,back=leopard?0x978871:0x747f89;
    let prev;
    for(let j=0;j<=22;j++){
      const x=j/22,r=.08+.92*sin(Math.PI*x)**.68*(.52+.74*x);
      const ring=Array.from({length:10},(_,i)=>[x*.84-.34,.092*r*cos(i*tau/10),.078*r*sin(i*tau/10)]);
      if(prev)for(let i=0;i<10;i++){
        const k=(i+1)%10,tint=i>=3&&i<=6?bone:leopard&&j%4<2&&Math.min(i,9-i)<2?0x463d36:back;
        face(prev[i],ring[i],ring[k],tint);face(prev[i],ring[k],prev[k],tint);
      }
      prev=ring;
    }
    face([.13,.07,0],[-.052,.071,0],[.008,.154,0],back);
    face([.008,.154,0],[-.052,.071,0],[-.044,.218,0],leopard?back:ink);
    face([-.29,.018,0],[-.49,.166,0],[-.37,-.02,0],back);
    face([-.31,.019,0],[-.43,-.087,0],[-.37,.021,0],back);
    for(const side of [-1,1]){
      face([.21,-.02,side*.048],[-.036,-.09,side*.219],[.06,-.03,side*.053],back);
      oval(.382,.018,side*.058,.013,.013,.009,ink,6);
      for(let k=0;k<5;k++)tube([.225+k*.014,.027,side*.075],[.215+k*.014,-.025,side*.076],.003,.002,ink,3);
    }
  }else if(kind==='angler'){
    const charcoal=0x332b32;
    oval(0,.015,0,.334,.306,.26,charcoal,14);
    oval(.255,.062,0,.119,.184,.208,0x100c17,10);
    oval(.215,-.114,0,.176,.091,.207,0x523b40);
    for(const s of [-1,1]){
      oval(.18,.189,s*.154,.041,.039,.03,ink);
      oval(.2,.202,s*.17,.013,.012,.012,bone);
      for(let i=0;i<6;i++){
        const z=.028*i*s;
        tube([.346,-.085,z],[.353,.065-.012*i,z],.012,.001,bone);
        tube([.343,.162-.015*i,z],[.363,.082-.019*i,z],.009,.001,bone);
      }
      face([-.22,0,0],[-.5,.15*s,.009],[-.47,0,0],0x654746);
      face([.07,0,.21*s],[-.14,-.14,.35*s],[-.13,.03,.23*s],0x67494a);
    }
    tube([.07,.255,0],[.16,.49,0],.017,.012,charcoal);
    tube([.16,.49,0],[.39,.44,0],.012,.009,charcoal);
    oval(.397,.43,0,.048,.057,.048,0x92fffa);
  }else if(kind==='rockfish'){
    // Deep-bodied, mottled flanks, a broad jaw and a spiny dorsal fin.
    const gold=0xffc332,coal=0x262637,ochre=0xae691b;
    let last;
    for(let j=0;j<=30;j++){
      const t=j/30,x=-.34+.84*t,r=.24+.76*sin(Math.PI*t**1.35)**.65;
      const ring=Array.from({length:16},(_,k)=>[x,.29+.16*r*cos(k*tau/16),.112*r*sin(k*tau/16)]);
      if(last)for(let k=0;k<16;k++){
        const n=(k+1)%16,side=Math.min(k,15-k);
        const patch=sin(j*.86+side*1.48)+cos(j*.55-side*1.3)+.47*sin(j*7.5+side*2.7);
        const c=side>=7?0xe2b566:patch>.66?gold:patch>.28?ochre:coal;
        face(last[k],ring[k],ring[n],c);face(last[k],ring[n],last[n],patch>.49&&side<7?gold:c);
      }
      last=ring;
    }
    for(let i=0;i<13;i++){
      const x=-.23+.04*i,h=.41+.13*sin(i*.21);
      face([x,.34,0],[x-.038,h,0],[x+.06,.39,0],i%3?coal:ochre);
      tube([x,.34,0],[x-.038,h+.01,0],.007,.002,gold);
    }
    for(const s of [-1,1]){
      face([-.29,.29,0],[-.5,.29+s*.146,0],[-.48,.29,0],coal);
      for(let i=1;i<=4;i++)tube([-.32,.29,0],[-.49,.29+s*i*.034,0],.006,.003,gold);
      oval(.355,.336,s*.089,.041,.041,.019,gold);
      oval(.361,.34,s*.104,.028,.028,.011,ink);
      oval(.37,.352,s*.114,.008,.008,.004,bone,6);
      tube([.286,.35,s*.093],[.247,.238,s*.104],.008,.013,gold);
      for(let i=0;i<6;i++){
        const end=[-.04+i*.023,.245-i*.026,s*.158];
        face([.22,.285,s*.094],end,[end[0]+.03,end[1]-.026,end[2]],ochre);
        tube([.22,.285,s*.094],end,.005,.003,gold);
      }
    }
    oval(.41,.239,0,.097,.042,.077,coal);
    tube([.45,.25,-.06],[.45,.25,.06],.009,.009,ochre);
  }else if(kind==='kelp'&&id!==124748){
    const bull=id===120499,h=bull?.89:id===130231?.07:.38;
    tube([0,0,0],[.025,h,0],bull?.004:.022,bull?.01:.013,0x887126);
    if(bull)oval(.025,h,0,.018,.026,.018,0xa78023);
    for(let i=0;i<(bull?11:id===130231?2:7);i++){
      let p=[.025,h,0];
      const a=i*2.4,w=bull?.009:.063;
      for(let j=1;j<=8;j++){
        const t=j/8,r=t*(bull?.20:.31),q=[.025+r*cos(a),h+(1-h)*t+.032*sin(t*5+i),r*sin(a)];
        const edge=v=>[v[0]+w*sin(a),v[1]+.009*cos(j),v[2]-w*cos(a)];
        face(p,edge(p),q,0x887224);face(edge(p),edge(q),q,0x8d792a);p=q;
      }
    }
  }else if(kind==='kelp'||kind==='grass'||kind==='lettuce'){
    const kelp=kind==='kelp',short=kind==='lettuce';
    for(let j=0;j<(kelp?3:17);j++){
      let p=[0,0,0];
      const n=kelp?22:5,a=j*2.4,h=.68+.3*cos(j*12.17);
      for(let i=1;i<=n;i++){
        const t=i/n,y=h*t,r=kelp?.072:.53;
        const q=[t*r*cos(a)+r*.32*sin(6*t+a),y,t*r*sin(a)];
        if(kelp){
          tube(p,q,.0025,.0024,0x96812a,4);
          for(let k=0;k<3;k++){
            const theta=i*2.4+k*2;
            blade(q,[q[0]+.075*cos(theta),y+.052+.024*sin(theta),q[2]+.07*sin(theta)],.012,[0x8b9c28,0xc99329,0x567923][k]);
          }
          if(i%3===0)oval(...q,.006,.009,.006,0xc7aa36,4);
        }else{
          const w=short?.146:.036;
          const l=[p[0]+w,p[1],p[2]+w*sin(a)],b=[q[0]+w*(1-t*t),y,q[2]+w*(1-t*t)*sin(a)];
          face(p,q,l,0x478622);face(l,q,b,0x8bb631);
        }
        p=q;
      }
    }
  }else if(['branch','elkhorn','fan','deepfan'].includes(kind)){
    const fan=kind.endsWith('fan'),deep=kind==='deepfan';
    const coral=deep?0xdf405e:fan?0x9b4dbe:kind==='branch'?0xe27955:0xd58a34;
    for(let j=0;j<9;j++){
      const a=2.4*j,x=fan?(j-4)*.136:.45*cos(a),z=fan?.04*sin(a):.45*sin(a);
      const h=fan?1-x*x*1.45:.52+.25*sin(j*4);
      let p=[0,0,0];
      for(let k=1;k<=5;k++){
        const t=k/5,q=[x*t+.028*sin(a+k),h*t,z*t];
        const r=(fan?.024:.055)*(1.2-t);
        tube(p,q,r+.006,r,coral);
        for(const s of [-1,1]){
          const v=[q[0]+s*.091,q[1]+.077,q[2]+(fan?.006:.065)*sin(a+k)];
          tube(q,v,r*.78,r*.36,coral);
          tube(v,[v[0]+s*.017,v[1]+.059,v[2]],r*.39,.004,deep?0xff91ad:fan?0xf396c2:0xffdbc3,4);
        }
        p=q;
      }
    }
  }else if(kind==='plate'){
    for(let i=0;i<6;i++){
      const a=i*2.4,r=.35-i*.025,h=.023+i*.063;
      const x=.22*cos(a),z=.22*sin(a);
      tube([0,0,0],[x,h,z],.095,.068,0x804633);
      for(let j=0;j<16;j++){
        const edge=k=>[x+r*cos(k*tau/16),h+.048+.021*sin(k*tau*5/16),z+r*sin(k*tau/16)];
        const u=edge(j),v=edge(j+1);
        face([x,h,z],u,v,i%2?0xe17b54:0xb75457);
        tube(u,v,.009,.009,0xffc894,3);
      }
    }
  }else if(kind==='brain'){
    oval(0,.19,0,.5,.39,.49,0x726124,16);
    for(let i=0;i<16;i++){
      let p;
      for(let k=0;k<=12;k++){
        const a=i*tau/16+.09*sin(k*2+i),b=k*.147;
        const q=[.5*sin(b)*cos(a),.19+.39*cos(b),.5*sin(b)*sin(a)];
        if(p)tube(p,q,.023,.023,0xddc55a,4);
        p=q;
      }
    }
  }else if(['chimney','worm','sponge'].includes(kind)){
    const rock=kind==='chimney',worm=kind==='worm';
    for(let i=0;i<(rock?7:worm?14:5);i++){
      const a=i*2.4,h=.6+.37*cos(i*7),r=rock?.11:worm?.018:.098;
      const x=.25*cos(a),z=.22*sin(a),p=[x,h,z];
      const tint=rock?[0x54493c,0x706c63,0x886447][i%3]:worm?0xe7dabc:0xf6ae26;
      tube([x*.66,-.04,z*.6],p,r*1.49,r,tint,8);
      tube(p,[x,h+.03,z],r,r*.81,rock?0xb5ab88:bone,8);
      oval(x,h,z,r*.86,.012,r*.86,ink,8);
      if(worm)tube(p,[x+.034,h+.17,z],r*1.42,.007,0xed2422);
    }
  }else if(kind==='urchin'||kind==='anemone'){
    const soft=kind==='anemone';
    oval(0,.19,0,.29,.23,.29,soft?0xe97d5c:id===52290?ink:id===48035?0x3a1552:0x9a452e);
    for(let i=0;i<64;i++){
      const a=i*2.4,h=i/64,r=Math.sqrt(1-h*h);
      const q=[.5*r*cos(a),.2+h*(soft?.68:.5),.5*r*sin(a)];
      tube([q[0]*.3,.21,q[2]*.3],q,soft?.036:.017,soft?.019:0,soft?0xffd1aa:id===52290?ink:id===48035?0x73378f:0xc96845,4);
      if(soft)oval(...q,.028,.032,.028,0xf16fb5,4);
    }
  }else if(kind==='star'){
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      tube([0,.09,0],[.52*cos(a),.024,.52*sin(a)],id===48830?.146:.085,.018,id===49699?0xa44a5e:0xe3562e,7);
    }
  }else if(kind==='clam'||kind==='mussel'){
    if(kind==='clam'){
      for(let i=-4;i<=4;i++)oval(i*.093,.19,0,.108,.28-.008*i*i,.31,0xe5c291);
      for(let i=-5;i<=5;i++)oval(i*.075,.433-.007*i*i,.016,.094,.084,.24,i%2?0x105598:0x22aabb);
    }else for(let i=0;i<7;i++)oval(.35*cos(i*2.4),.21,.32*sin(i*2.4),.15,.26+.07*sin(i),.11,0x283348,6);
  }else if(kind==='crab'){
    const swimming=[49504,489750,127703].includes(id);
    const shell=({63697:0x985744,202315:0x8c5039,120553:0x99472a,49504:0x587458,
      489750:0x246c95,127703:0x376e89,1068091:0xeed9b4})[id]||rust;
    const legs=swimming?0x429ad2:id===63697?0xd68e63:shell;
    const tips=swimming||id===63697||id===1068091?bone:ink;
    const w=swimming?.27:.25,d=swimming?.148:.195;
    oval(0,.126,0,w,.082,d,shell,12);
    oval(0,.084,0,w*.91,.037,d*.91,bone);
    for(const s of [-1,1]){
      tube([s*.09,.14,-d*.72],[s*.114,.18,-d],.02,.012,legs);
      oval(s*.114,.18,-d,.024,.021,.021,ink,6);
      if(swimming)tube([s*.20,.13,0],[s*.36,.15,-.022],.055,.003,shell);
      for(let i=0;i<4;i++){
        const z=(i-1.35)*.076;
        const joint=[s*.357,.154,1.45*z],heel=[s*.455,.05,z*2];
        tube([s*.15,.113,z],joint,.032,.022,legs);
        tube(joint,heel,.025,.014,legs);
        if(swimming&&i===3)oval(s*.45,.045,.3,.045,.014,.08,legs,6);
        else tube(heel,[s*.5,.003,z*2.35],.015,.002,bone);
      }
      tube([s*.155,.11,-.067],[s*.354,.162,-.21],.053,.036,legs);
      tube([s*.354,.162,-.21],[s*.28,.175,-.326],.043,.059,legs);
      oval(s*.253,.177,-.334,.102,.069,.064,legs);
      for(const k of [-1,1])tube([s*.209,.177+k*.03,-.35],[s*.104,.173+k*.014,-.392],.036,.005,tips);
      for(let i=0;i<5;i++){
        const a=i*.215;
        tube([s*w*.91*cos(a),.13,-d*.91*sin(a)],[s*w*1.075*cos(a),.14,-d*1.075*sin(a)],.024,.002,shell);
        if(id===489750||id===127703)oval(s*(.055+.026*i),.205-.005*i,.055*cos(i*3),.014,.006,.012,bone,4);
      }
    }
  }else if(kind==='lobster'||kind==='shrimp'){
    const c=kind==='shrimp'?0xf8c4a6:rust;
    oval(0,.18,0,.158,.141,.242,c,12);
    for(let j=0;j<6;j++)oval(0,.18-j*.011,.20+j*.066,.136-j*.009,.096,.068,j%2?0xe59350:c);
    for(const s of [-1,1]){
      oval(s*.085,.263,-.215,.034,.036,.04,ink);
      for(let i=0;i<5;i++){
        const z=i*.09-.19,q=[s*.34,.21,z];
        tube([0,.17,z],q,.025,.018,c);tube(q,[s*.48,0,1.7*z],.019,.005,c);
      }
      tube([s*.07,.21,-.17],[s*.51,.5,-1.03],.019,.001,bone);
      oval(s*.068,.105,.601,.098,.024,.104,c);
      for(let i=0;i<5;i++)oval(s*.117,.263,i*.078-.14,.021,.017,.016,bone,4);
    }
  }else if(kind==='otter'){
    oval(0,0,0,.147,.135,.369,0x58392a,12);
    oval(0,.07,-.33,.132,.132,.13,0xaa8965,12);
    oval(0,.055,-.436,.078,.06,.055,0xe6c7a1);
    oval(0,.083,-.481,.033,.021,.017,ink);
    tube([0,0,.26],[0,-.05,.59],.065,.01,0x483022);
    for(const s of [-1,1]){
      oval(.073*s,.113,-.428,.018,.02,.018,ink);
      oval(.118*s,.114,-.3,.034,.041,.039,0x56392c);
      oval(.13*s,-.06,-.143,.06,.042,.113,0x43281d);
      oval(.10*s,-.046,.337,.079,.039,.132,0x42281f);
    }
  }else if(kind==='jelly'){
    oval(0,0,0,.38,.21,.38,0xb41952,14);
    for(let j=0;j<18;j++){
      const a=j*tau/18,x=.35*cos(a),z=.35*sin(a);
      oval(x,-.055,z,.05,.056,.05,0x48ecff,6);
      tube([x,-.07,z],[x*1.3,j===0?-2.6:-.47,z*1.3],.018,.002,0xed7591);
    }
  }else if(kind==='squid'||kind==='octopus'){
    const squid=kind==='squid',steps=detail?16:8,skin=squid?0xb93447:0xc44723;
    if(squid){
      oval(-.194,.02,0,.258,.086,.092,skin,24);
      for(const s of [-1,1]){
        oval(-.331,.021,s*.079,.141,.024,.109,0xe66166,16);
        if(detail)for(let i=0;i<32;i++)oval(-.33+i*.009,.043+.02*sin(i*5),s*(.074+.015*sin(i*.1)),.003,.002,.003,0xff9472,4);
      }
    }else oval(-.10,.23,0,.176,.215,.165,skin,14);
    const y=squid?0:.142;
    oval(.045,y,0,.104,.081,.098,0xd84c45,16);
    for(const s of [-1,1]){
      oval(.071,y+.018,s*.082,.034,.033,.021,0xf0bc83,12);
      oval(.074,y+.018,s*.095,.026,.028,.018,ink,10);
      oval(.082,y+.028,s*.11,.007,.008,.004,0xf5ffff,6);
    }
    for(let i=0;i<(squid?10:8);i++){
      const a=i*tau/8,long=i>=8;
      let p=[.064,y,0];
      for(let j=1;j<=steps;j++){
        const t=j/steps,r=t*(squid?.113:.5);
        const q=squid?[.075+t*(long?.485:.29)+.041*sin(a)*t,cos(a)*r-.12*t*t+.025*sin(t*7+a),sin(a)*r+.027*cos(t*8+a)]:
          [.064+r*sin(a+t*.67),.026+.113*(1-t)**5+.027*t*sin(t*9+a),r*cos(a+t*.67)];
        const w=long?.008+.012*Math.exp(-((t-.89)**2)*205):(.026*(1-t)+.003)*(squid?1:2);
        tube(p,q,w+.0015,w,j%4===0?0xea7861:skin,detail?7:5);
        if(detail&&j%2===0&&!long)oval(q[0],q[1]-w*.85,q[2],w*.46,w*.35,w*.46,0xffbe97,6);
        p=q;
      }
    }
  }else seaForm(kind,id,spec,{face,oval,tube,stitch,blade});
  if(spec?.regional){
    // Stable, subtle palette variation shared by the guide and dive batches.
    const gain=.87+.24*((id*17)%31)/30;
    const height=variant?.[1]??1,width=variant?.[2]??1;
    for(let i=0;i<colors.length;i+=3){
      colors[i]*=gain;colors[i+2]/=gain;
      positions[i+1]*=height;positions[i+2]*=width;
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));sculptNormals(g);
  // One unit from fin to tentacle tip before applying the catalog length.
  if(id===432480){
    g.computeBoundingBox();
    const unit=1/(g.boundingBox.max.x-g.boundingBox.min.x);
    g.scale(unit,unit,unit);
  }
  return g;
}

export function oceanPortrait(T,spec,compact=false){
  const g=oceanFigure(T,spec.shape,spec.row[0],{...spec,portrait:!compact});
  g.scale(spec.size,spec.size,spec.size);g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  return {obj:new T.Mesh(g,material),free(){g.dispose();material.dispose()}};
}
