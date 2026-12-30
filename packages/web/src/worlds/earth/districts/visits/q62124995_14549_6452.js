import {worldDate} from '../calendar.js';
// Hachikō, Takeshi Andō, 1948. Q62124995, OSM node 597685675.
// © OpenStreetMap contributors (ODbL). Positive local Z faces the plaza.
// https://withnews.jp/article/f0170408001qq000000000000000W06d10601qq000015004A
// https://www.lib.city.shibuya.tokyo.jp/shibuya/about-shibuya/hachiko/
// Front: Commons Tokyo-Shibuya-and-Shinbashi---2025-07-13_095.jpg
// Profile: Commons Hachiko_(49994232413).jpg. Plinth and yaw estimated.
// Do not carry over the first statue's height or temporary election signs.
import {ShapeUtils,Vector2,Matrix4,Vector3,CanvasTexture,Mesh,MeshLambertMaterial,PlaneGeometry,SRGBColorSpace} from 'three';
import {ginkgo} from '../ginkgo.js';
import {handmade} from '../handmade.js';
import {box as solid,round} from '../../../../mechanics/climb/solids.js';

const id='shibuya-hachiko';
const angle=Math.PI/2+.136;
export function apply(data,frame,key,i,j){
  if(i!==14549||j!==6452)return;
  const [x,z]=frame.position(35.6590597,139.7006279);
  const cell=data.cells.get(key(x,z));
  if(!cell)return;
  for(const part of data.cells.values())for(const site of part.sites){
    if(site.id===id||site.art?.id===id||
       site.kind==='monument'&&Math.hypot(site.x-x,site.z-z)<.86)return;
  }
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const ring=[at(-.495,-.721),at(.495,-.721),at(.495,.721),at(-.495,.721)];
  treeSeats(data,frame,key);
  memorialBed(data,key,at);
  cell.sites.push({...handmade,id,kind:'monument',type:'statue',x,z,ring,
    draw(site,ground,kit,store,offset){
      const base=(ground.pavingBase??ground)(x,z)+.082;
      site.art={...handmade,id,x,z,viewBase:base,view:at(-.24,3.12),radius:.88,courtRadius:3.8};
      hachikoFigure(kit,x,z,angle,base,store,offset);
    }});
}

// One model in the street and the rotating inspection view. Horizontal
// casting sections are [height, lateral, fore, half-width, half-depth].
export function hachikoFigure({box,quad,parent},x=0,z=0,yaw=0,base=0,store,offset){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const pt=(u,y,v)=>[x+c*u+s*v,base+y,z-s*u+c*v];
  function slab(u,v,w,d,low,high,color,material){
    const [a,y,b]=pt(u,(low+high)/2,v);
    box(a,y,b,w,high-low,d,yaw,color);
    if(material&&store&&offset)store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,
      offset.y+base+low,offset.y+base+high,'wall',{material}));
  }
  slab(0,0,.982,1.434,-.122,.291,'#484848','stone');
  const granite=['#5c5a5b','#61605f','#575656','#605e5c'];
  for(const side of [-1,1]){
    for(let j=0;j<9;j++){
      const u=(j-4)*.11;
      slab(u,side*.673,.106,.096,.288,.309,granite[j%4]);
      slab(u,side*.716,.106,.01,.043,.257,granite[(j+2)%4]);
    }
    for(let j=0;j<11;j++){
      const v=(j-5)*.113;
      slab(side*.411,v,.168,.109,.288,.309,granite[j%4]);
      slab(side*.49,v,.01,.109,.043,.257,granite[(j+1)%4]);
    }
  }
  slab(0,0,.658,1.24,.29,1.351,'#77726b','stone');
  slab(0,0,.657,1.234,1.35,1.375,'#605851','stone');
  slab(0,0,.643,1.215,1.374,1.484,'#474440','metal');
  slab(0,0,.616,1.187,1.483,1.506,'#3c3937','metal');
  slab(0,.624,.119,.012,.809,1.231,'#443a36');
  if(parent&&typeof document!=='undefined'){
    const plate=document.createElement('canvas');
    plate.width=192;plate.height=768;
    const ctx=plate.getContext('2d');
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 164px "Hiragino Mincho ProN","Yu Mincho",serif';
    for(const [i,letter] of Array.from('忠犬ハチ公').entries()){
      const t=(i+.5)*153.6;
      ctx.fillStyle='#1e1915';ctx.fillText(letter,99,t+6);
      ctx.fillStyle='#ae8056';ctx.fillText(letter,96,t);
    }
    const map=new CanvasTexture(plate);map.colorSpace=SRGBColorSpace;
    const ink=new MeshLambertMaterial({map,transparent:true,alphaTest:.1,depthWrite:false});
    const face=new Mesh(new PlaneGeometry(.111,.394),ink);
    face.position.set(...pt(0,1.02,.631));face.rotation.y=yaw;
    face.receiveShadow=true;face.name='忠犬ハチ公';
    face.geometry.addEventListener('dispose',()=>{map.dispose();ink.dispose()});
    parent.add(face);
  }
  const bronze=['#44403a','#3f3b36','#423f3b','#48433d','#3b3b37','#404340'];
  const polished=['#86634b','#957155','#785942','#785d48'];
  const dark=['#292622','#302926','#2b2825'];
  function cast(rows,tones=bronze,n=16){
    const rim=([h,u,v,w,d],i)=>{
      const a=i*2*Math.PI/n;
      return pt(u+w*Math.cos(a),1.506+h,v+d*Math.sin(a));
    };
    for(let j=1;j<rows.length;j++)for(let k=0;k<n;k++){
      const a=rows[j-1],b=rows[j];
      quad(rim(a,k),rim(b,k),rim(b,k+1),rim(a,k+1),tones[(k*7+j*5+k*j)%tones.length]);
    }
  }
  // From the seat and flanks into the forward pitched chest and nape.
  cast([[0,0,-.114,.103,.155],[.04,0,-.115,.144,.187],[.133,0,-.098,.146,.217],
    [.201,0,-.075,.138,.213],[.305,0,-.016,.126,.19],[.402,0,.043,.148,.177],
    [.476,0,.077,.151,.161],[.535,0,.095,.138,.142],[.607,0,.121,.117,.116],
    [.674,0,.144,.108,.093],[.7,0,.147,0,0]],bronze,22);
  // Tail laid across the back of the base, with the tip curling left.
  cast([[0,-.019,-.317,.072,.195],[.027,-.018,-.313,.088,.206],
    [.073,-.026,-.304,.072,.158],[.106,-.038,-.26,.05,.093],[.126,-.05,-.22,0,0]]);
  cast([[0,-.09,-.463,.042,.06],[.032,-.094,-.464,.051,.069],[.066,-.085,-.445,0,0]]);
  for(const k of [-1,1]){
    cast([[0,k*.119,-.101,.069,.128],[.067,k*.125,-.092,.078,.136],
      [.145,k*.126,-.083,.071,.127],[.207,k*.12,-.065,.057,.097],[.249,k*.094,-.052,0,0]]);
    cast([[0,k*.149,.05,.047,.105],[.033,k*.15,.052,.05,.098],
      [.065,k*.145,.019,.038,.085],[.082,k*.13,-.018,0,0]],bronze,12);
    const u=k*.138;
    cast([[.018,u,.218,.034,.044],[.093,k*.131,.211,.037,.042],
      [.181,k*.125,.196,.039,.047],[.274,k*.117,.172,.049,.058],
      [.361,k*.104,.131,.065,.079],[.445,k*.081,.116,.07,.085],[.486,k*.078,.105,0,0]]);
    cast([[0,u,.241,.044,.068],[.026,u,.242,.047,.065],[.054,u,.221,.036,.046],
      [.066,u,.214,.031,.032]],polished,14);
    for(let j=-1;j<=1;j++){
      const toe=u+j*.027,v=.295-.008*Math.abs(j);
      cast([[0,toe,v,.013,.02],[.021,toe,v,.014,.019],[.034,toe,v-.006,0,0]],polished,9);
    }
  }
  cast([[.439,0,.064,.149,.17],[.449,0,.064,.157,.18],[.48,0,.075,.156,.17],
    [.49,0,.079,.15,.161]],dark,22);
  // Raised muzzle and brows. Anatomical left ear folds down.
  cast([[.567,0,.139,.077,.103],[.627,.003,.156,.124,.132],[.694,.006,.171,.134,.135],
    [.751,.008,.174,.124,.118],[.794,.008,.163,.09,.092],[.818,.004,.153,.038,.052],
    [.822,.004,.153,0,0]],bronze,22);
  cast([[.618,.009,.231,.05,.053],[.652,.012,.261,.077,.081],
    [.69,.015,.292,.071,.074],[.724,.016,.288,.061,.078],
    [.749,.014,.263,.046,.056],[.753,.012,.244,0,0]]);
  cast([[.7,.016,.348,.024,.016],[.721,.016,.353,.04,.025],[.743,.016,.35,.032,.02],
    [.751,.016,.335,0,0]],dark,14);
  for(const k of [-1,1]){
    const u=.009+k*.065;
    cast([[.716,u,.274,0,0],[.727,u,.275,.016,.009],[.738,u,.272,0,0]],dark,10);
    cast([[.732,u,.268,.023,.011],[.748,u,.265,.031,.015],[.759,u,.253,0,0]],bronze,12);
  }
  cast([[.732,-.086,.151,.045,.061],[.781,-.106,.145,.048,.044],
    [.822,-.127,.141,.032,.025],[.85,-.142,.136,0,0]]);
  cast([[.73,.144,.198,0,0],[.748,.14,.184,.029,.037],[.778,.115,.166,.049,.049],
    [.804,.083,.147,.032,.033],[.809,.075,.143,0,0]]);
  if(store&&offset){
    for(const [u,v,w,d,lo,hi] of [[0,-.114,.39,.46,0,.235],[0,.027,.286,.346,.235,.527],
      [0,.158,.242,.274,.527,.803],[0,.32,.12,.11,.648,.744],[0,-.397,.156,.24,0,.069],
      [-.133,.214,.081,.092,0,.36],[.133,.214,.081,.092,0,.36]]){
      const [a,,b]=pt(u,0,v);
      store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,offset.y+base+1.506+lo,
        offset.y+base+1.506+hi,'wall',{material:'metal'}));
    }
  }
}

// Hachikō Square. OSM ways 155807191 and 155807195, fitted radial
// residuals under 0.02 m. Commons Shibuya_Hachiko_2021-02-22.jpg and
// Hachiko_square_2020-04-19.jpg. Heights and forks estimated from side
// views. Keep the surrounding furniture out of the bronze's miniature.
function treeSeats(data,frame,key){
  for(const [way,lat,lon,r,phase] of [
    [155807191,35.6590255,139.70069075,1.330,.53],
    [155807195,35.6591079,139.70067605,1.336,1.81]
  ]){
    const [x,z]=frame.position(lat,lon);
    const cell=data.cells.get(key(x,z));
    if(!cell)continue;
    const ring=Array.from({length:40},(_,k)=>[x+r*Math.cos(k*Math.PI/20),z+r*Math.sin(k*Math.PI/20)]);
    const name='hachiko-bed-'+way;
    if(cell.sites.some(s=>s.id===name||s.authored&&Math.hypot(s.x-x,s.z-z)<r))continue;
    cell.sites.push({...handmade,id:name,kind:'monument',type:'planter',x,z,ring,
      draw(site,ground,kit,store,offset){
        const y=(ground.pavingBase??ground)(x,z)+.082;
        roundGarden(kit,x,y,z,r,phase,store,offset);
      }});
  }
}

function roundGarden({box,quad,tri,put,parent,addBench},x,y,z,r,phase,store,offset){
  const tau=Math.PI*2,theta=i=>phase+tau*i/64;
  const at=(t,d,h)=>[x+d*Math.sin(t),y+h,z+d*Math.cos(t)];
  const stone=['#65625d','#6b6862','#605e5a','#66635d','#625e59'];
  const steel=['#707478','#9c9e9f','#d1d2d1','#adb5bc','#84898f','#606569','#484d51','#585c60'];
  const seat=r+.471,back=r+.101;
  const ready=store&&offset;
  if(ready)store.add(round(x+offset.x,z+offset.z,r,y+offset.y-.16,y+offset.y+.916,'wall',{material:'stone'}));
  for(let k=0;k<64;k++){
    const a=theta(k),b=theta(k+1);
    const edge=(d,h,t=a)=>at(t,d,h);
    function course(d,h,e,g,tint){
      quad(edge(d,h),edge(d,h,b),edge(e,g,b),edge(e,g),tint);
    }
    course(r,-.154,r,.813,stone[k%5]);
    course(r+.024,.808,r+.024,.847,'#484541');
    course(r+.024,.847,r-.077,.947,stone[(k+2)%5]);
    course(r-.077,.947,r-.153,.947,'#777472');
    course(r-.153,.947,r-.153,.903,'#474039');
    tri(edge(r-.153,.903),edge(r-.153,.903,b),[x,y+.903,z],'#52473a');
    const [u,,v]=edge(r,.42);
    box(u,y+.421,v,.007,.807,.008,a,'#474541');
    // Hollow polished tubes with a dark coupling every eighth section.
    for(const [radius,h] of [[seat,.435],[back,.625]]){
      const point=(t,i)=>at(t,radius+.046*Math.cos(i*tau/8),h+.046*Math.sin(i*tau/8));
      for(let i=0;i<8;i++)quad(point(a,i),point(b,i),point(b,i+1),point(a,i+1),steel[i]);
      if(k%8===0){
        const [p,,q]=at(a,radius,h);
        box(p,y+h,q,.022,.095,.096,a,'#44464a');
      }
    }
    if(k%8===0){
      const [p,,q]=edge(seat,0);
      box(p,y+.192,q,.026,.463,.065,a,'#696e70');
      const [i,,j]=edge(r+.248,0);
      box(i,y+.382,j,.026,.042,.472,a,'#686c6f');
      const [m,,n]=edge(back,0);
      box(m,y+.496,n,.024,.218,.057,a,'#696e70');
    }
    if(k%4===0){
      const yaw=theta(k+2),width=2*seat*Math.sin(Math.PI/16);
      const [p,,q]=at(yaw,seat*Math.cos(Math.PI/16),0);
      if(ready){
        store.add(solid(p+offset.x,q+offset.z,width/2,.062,yaw,y+offset.y,y+offset.y+.481,'wall',{material:'metal'}));
        const [i,,j]=at(yaw,back*Math.cos(Math.PI/16),0);
        store.add(solid(i+offset.x,j+offset.z,width/2*back/seat,.06,yaw,y+offset.y+.38,y+offset.y+.671,'wall',{material:'metal'}));
        if(addBench&&parent){
          const matrix=new Matrix4().makeRotationY(yaw);
          matrix.scale(new Vector3(width/2.78,.481/.52,1)).setPosition(p,y,q);
          addBench(parent,matrix,offset);
        }
      }
    }
  }
  // Ginkgo biloba inferred from the plaza planters. No specimen ID.
  const date=worldDate(),day=100*(date.getUTCMonth()+1)+date.getUTCDate();
  const bare=day>=1216||day<405;
  const contact=(a,h,b,rise,height)=>{
    if(ready)store.add(round(a+offset.x,b+offset.z,rise,h+offset.y,h+offset.y+height,
      'wall',{material:'wood',tree:'Tree',form:'tree',base:h+offset.y}));
  };
  ginkgo(x,y+.903,z,bare?()=>{}:tri,contact,
    {phase,spread:phase>1?.88:.82,rise:phase>1?.91:.86,gold:day>=1110},false,tri);

}

// The 2025 works removed the globe at the crossing end of OSM way
// 155807204. Keep only the arc visible beside Hachikō after the works.
// https://biz.shibuyabunka.com/watch/73/
// Commons Tokyo-Shibuya-and-Shinbashi---2025-07-13_090 through 095.
// Local metres from node 597685675. The plaza edge follows the mapped
// vertices. The shortened return against the street is estimated.
function memorialBed(data,key,at){
  const outline=[[-3.41,-5.817],[-3.436,-2.232],[-4.424,-2.157],
    [-4.431,-.214],[-4.06,-.218],[-3.717,-.591],[-3.49,-1.345],
    [-2.782,-2.581],[-2.087,-3.307],[-.479,-3.809],[1.258,-3.525],
    [2.601,-2.666],[3.392,-1.471],[3.674,-.164],[3.87,-.036],
    [4.284,-.028],[4.283,-4.429],[3.79,-4.962],[.411,-5.624]];
  const ring=outline.map(p=>at(...p));
  const [x,z]=at(0,-4.43),cell=data.cells.get(key(x,z));
  const name='hachiko-dry-garden';
  if(!cell||cell.sites.some(t=>t.id===name||t.authored&&Math.hypot(t.x-x,t.z-z)<1.25))return;
  const faces=ShapeUtils.triangulateShape(ring.map(([a,b])=>new Vector2(a,b)),[]);
  cell.sites.push({...handmade,id:name,kind:'monument',type:'planter',x,z,ring,
    draw(site,ground,{box,quad,tri,parent,put,addBench},store,offset){
      const y=(ground.pavingBase??ground)(x,z)+.082,ready=store&&offset;
      const pt=(u,v,h)=>{const [a,b]=at(u,v);return [a,y+h,b]};
      const surf=i=>pt(...outline[i],.627);
      for(const [a,b,c] of faces)tri(surf(a),surf(c),surf(b),'#dfdcd1');
      if(ready)store.add(solid(x+offset.x,z+offset.z,7,7,0,-Infinity,y+offset.y+.627,'wall',{
        material:'stone',footprint(a,b){
          a-=offset.x;b-=offset.z;
          let inside=false,last=ring.at(-1);
          for(const point of ring){
            const [u,v]=point,[i,j]=last;
            if((v>b)!==(j>b)&&a<u+(b-v)*(i-u)/(j-v))inside=!inside;
            last=point;
          }
          return inside;
        }
      }));
      // Local +Z points out toward the plaza on the concave edge.
      for(let k=0;k<ring.length;k++){
        const [a,b]=ring[k],[p,q]=ring[(k+1)%ring.length];
        const w=Math.hypot(p-a,q-b),c=(p-a)/w,s=(b-q)/w,yaw=Math.atan2(s,c);
        const loc=(u,v,h)=>[a+c*u+s*v,y+h,b-s*u+c*v];
        function block(u,v,width,d,lo,hi,tint,material){
          const [i,t,j]=loc(u,v,(lo+hi)/2);
          box(i,t,j,width,hi-lo,d,yaw,tint);
          if(material&&ready)store.add(solid(i+offset.x,j+offset.z,width/2,d/2,yaw,
            offset.y+y+lo,offset.y+y+hi,'wall',{material}));
        }
        block(w/2,-.063,w+.018,.126,-.22,.56,'#635f59','stone');
        const n=Math.ceil(w/.146),step=w/n;
        for(let j=0;j<n;j++){
          const l=j*step+.002,r=(j+1)*step-.002;
          const tint=['#77716b','#79756e','#6d6862','#746f69'][(j+k)%4];
          block((l+r)/2,.001,r-l,.009,.009,.531,tint);
          quad(loc(l,.018,.539),loc(r,.018,.539),loc(r,-.087,.653),loc(l,-.087,.653),tint);
          quad(loc(l,-.087,.653),loc(r,-.087,.653),loc(r,-.168,.653),loc(l,-.168,.653),'#88847d');
          block((l+r)/2,-.123,r-l,.091,.539,.649,tint);
        }
        if(k<6||k>11)continue;
        // Stainless leaning rails on independent feet. Break at each
        // course joint so the inner ends do not cross on a tight bend.
        const length=w-.174,steel=['#797d7c','#aeb7bd','#d5d6d3','#a0aaa9','#707374','#494c4d','#626568','#939797'];
        for(const [v,h] of [[.164,.539],[.382,.416]]){
          const tube=(u,i)=>loc(u,v+.041*Math.cos(i*Math.PI/4),h+.041*Math.sin(i*Math.PI/4));
          const l=(w-length)/2,r=w-l;
          for(let i=0;i<8;i++){
            quad(tube(l,i),tube(l,i+1),tube(r,i+1),tube(r,i),steel[i]);
            tri(loc(l,v,h),tube(l,i),tube(l,i+1),'#5f6261');
            tri(loc(r,v,h),tube(r,i+1),tube(r,i),'#5f6261');
          }
          if(ready){
            const [i,t,j]=loc(w/2,v,h);
            store.add(solid(i+offset.x,j+offset.z,length/2,.046,yaw,
              y+offset.y,t+offset.y+.041,'wall',{material:'metal'}));
          }
        }
        for(const u of [.116,w-.116]){
          block(u,.353,.025,.05,-.091,.41,'#696767');
          block(u,.249,.025,.277,.355,.399,'#6d7071');
          block(u,.16,.025,.05,.385,.546,'#737777');
        }
        if(ready&&addBench){
          const [i,h,j]=loc(w/2,.382,0);
          const m=new Matrix4().makeRotationY(yaw);
          m.scale(new Vector3(length/2.78,.457/.52,1)).setPosition(i,h,j);
          addBench(parent,m,offset);
        }
        if(k===8||k===10){
          block(w/2,.009,.486,.024,.051,.217,'#363837');
          block(w/2,.023,.423,.01,.081,.19,'#878980');
        }
      }
      function block(u,v,w,d,low,high,tint,material){
        const [i,h,j]=pt(u,v,(low+high)/2);
        box(i,h,j,w,high-low,d,angle,tint);
        if(ready&&material)store.add(solid(i+offset.x,j+offset.z,w/2,d/2,angle,
          offset.y+y+low,offset.y+y+high,'wall',{material}));
      }
      // Granite frame with paired metal tablets, Japanese on the right.
      // Keep the two panels separate pending a legible transcription.
      block(2.165,-4.045,1.256,.229,.624,1.329,'#aca18b','stone');
      block(1.878,-3.924,.389,.018,.738,1.217,'#666f64');
      block(2.373,-3.924,.581,.018,.738,1.217,'#62675d');
      function lathe(u,v,profile,n,phase,colors){
        const p=([h,r],j)=>pt(u+r*Math.cos(phase+j*2*Math.PI/n),v+r*Math.sin(phase+j*2*Math.PI/n),h);
        for(let i=1;i<profile.length;i++)for(let j=0;j<n;j++){
          const a=profile[i-1],b=profile[i];
          quad(p(a,j),p(b,j),p(b,j+1),p(a,j+1),colors[(j+i)%colors.length]);
        }
      }
      const stone=['#8b8068','#857963','#95866e','#877c69'];
      // Four curved feet under the hexagonal snow-viewing lantern.
      const u=-1.747,v=-4.098;
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2+.785;
        const point=(i,side,edge)=>{
          const t=i*Math.PI/16,r=.151+.123*Math.cos(t)+edge*.043;
          return pt(u+r*Math.cos(a)-side*.063*Math.sin(a),v+r*Math.sin(a)+side*.063*Math.cos(a),
            .611+.205*Math.sin(t)+edge*.042*Math.sin(t));
        };
        for(let i=0;i<8;i++)for(const side of [-1,1]){
          quad(point(i,side,-1),point(i,side,1),point(i+1,side,1),point(i+1,side,-1),stone[k]);
          quad(point(i,-1,side),point(i,1,side),point(i+1,1,side),point(i+1,-1,side),stone[3-k]);
        }
      }
      const profile=[[.788,.176],[.854,.225],[.859,.261],[.899,.305],[.958,.305],[.972,.23],[.974,0]];
      lathe(u,v,profile,6,0,stone);
      lathe(u,v,[[.973,.154],[1.174,.154]],6,0,['#332f25']);
      for(let j=0;j<6;j++)block(u+.185*Math.cos(j*Math.PI/3),v+.185*Math.sin(j*Math.PI/3),
        .054,.054,.97,1.174,'#887c61');
      lathe(u,v,[[.971,.213],[1.014,.213],[1.016,.15]],6,0,stone);
      lathe(u,v,[[1.152,.16],[1.156,.212],[1.183,.212],[1.17,.437],[1.214,.448],
        [1.248,.328],[1.318,.199],[1.339,.132],[1.352,.176],[1.389,.16],[1.411,.089],[1.446,0]],6,0,stone);
      if(ready){
        const [i,j]=at(u,v);
        store.add(round(i+offset.x,j+offset.z,.291,y+offset.y+.626,y+offset.y+1.446,'wall',{material:'stone'}));
      }
      for(const [a,b,r,h] of [[-2.74,-3.81,.312,.297],[-2.937,-4.77,.245,.228],[-1.97,-5,.362,.192],
        [-.77,-4.82,.312,.34],[.765,-4.421,.277,.183],[1.478,-4.778,.315,.293],[3.33,-3.56,.41,.406]]){
        lathe(a,b,[[.619,r],[.626+h*.58,r*.83],[.626+h,r*.406],[.629+h,0]],7,a,stone);
        if(ready){
          const [i,j]=at(a,b);
          store.add(round(i+offset.x,j+offset.z,r*.84,y+offset.y+.626,y+offset.y+.626+h,'rock',{material:'stone'}));
        }
      }
      for(const [a,b] of [[-2.72,-4.34],[-3.02,-3.331],[-1.051,-4.458],[-.59,-4.787],[.343,-4.689],[3.516,-3.036],[3.58,-2.222]]){
        const [i,j]=at(a,b);
        const month=worldDate().getUTCMonth()+1;
        // Dwarf mondo grass inferred between stones. Arching evergreen blades.
        for(let k=0;k<7;k++){
          const t=a+k*2.4,d=k?.145:0;
          // Short racemes sit among the blades, below the taller tips.
          if(k%3===0&&(month===7||month===8||month>=11||month===1)){
            const fruit=month!==7&&month!==8;
            const stem=(r,h,w)=>[i+(d+r)*Math.cos(t)-w*Math.sin(t),y+.628+h,j+(d+r)*Math.sin(t)+w*Math.cos(t)];
            for(const w of [-.0016,.0016])
              quad(stem(0,0,w),stem(0,0,-w),stem(.025,.09,-w),stem(.025,.09,w),'#688046');
            for(let n=0;n<5;n++){
              const side=n%2?1:-1,h=.049+.009*n,r=.025*h/.09;
              const base=stem(r,h,0),tip=stem(r,h-.005,side*.012);
              const ring=m=>stem(r+.005*Math.sin(m),h-.002+.005*Math.cos(m),side*.006);
              for(let m=0;m<5;m++){
                const l=ring(m*1.257),q=ring((m+1)*1.257);
                tri(base,l,q,fruit?'#263b72':'#a997be');
                tri(tip,q,l,fruit?'#4060a4':'#e7dcec');
                tri(base,q,l,fruit?'#263b72':'#a997be');
                tri(tip,l,q,fruit?'#4060a4':'#e7dcec');
              }
            }
          }
          for(let m=0;m<13;m++){
            const angle=t+m*2.4,c=Math.cos(angle),s=Math.sin(angle);
            const tip=(r,h,w)=>[i+d*Math.cos(t)+r*c-w*s,y+.628+h,j+d*Math.sin(t)+r*s+w*c];
            const h=.081+.035*Math.cos(m*4),r=.074+.034*Math.sin(m);
            const tint=['#304f2d','#436937','#638048'][m%3];
            for(const w of [-.005,.005]){
              quad(tip(0,0,w),tip(0,0,-w),tip(r*.54,h,-w),tip(r*.54,h,w),tint);
              tri(tip(r*.54,h,w),tip(r*.54,h,-w),tip(r,h*.63,0),tint);
            }
          }
        }
      }
    }});
}
