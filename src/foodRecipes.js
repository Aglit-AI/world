// Geometry shared by the game and the menu author's browser. Offsets in
// metres in the same local tabletop frame as the handmade dishes.
import * as T from 'three';

const fruit=[0xe33641,0x393476,0xffaf13,0xff966c,0x9c1228,0xdd1751,0xffde85,0x8bb732,0xffca20,0x412349];
const coffee=[0xffdfb1,0x714032,0x81a14d,0xc27125,0x956245,0xf6899b,0xa44d2c,0x522917,0xfff3ce,0xb5c966];
const TAU=2*Math.PI;
export function plateRecipe(r,kit){
  const {oval,disk,loaf,hoop,add,root,teal,gold,cream}=kit;
  const {group:g,index:i,a,b,main,finish}=r;
  root.name=r.id;
  const crust=0xb76021,bun=0xeaa545,rice=0xffefcc,leaf=0x52932d,cheese=0xffc030,red=0xd13723,dark=0x582d20;
  const color=g===9?coffee[a]:fruit[a];
  const circle=(n,radius,fn,turn=0)=>{
    for(let j=0;j<n;j++){
      const angle=TAU*j/n+turn;
      fn(radius*Math.cos(angle),radius*Math.sin(angle),angle,j);
    }
  };
  function strand(c,ps,w){
    const curve=new T.CatmullRomCurve3(ps.map(v=>new T.Vector3(...v)));
    return add(new T.TubeGeometry(curve,Math.max(10,ps.length*2),w,6,false),c,0,0,0);
  }
  function bowl(h,r,col=teal){
    // Open profile with a foot and rolled lip. A capped cone hides the broth.
    const profile=[[0,0],[.46,0],[.47,.09],[.62,.16],[.78,.32],[.91,.58],
      [.985,.89],[1,1],[.965,1],[.91,.74],[.75,.41],[.48,.22],[0,.22]];
    add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x*r,y*h)),48),col,0,.12,0);
    hoop(cream,0,h+.12,0,r*.986,.029);
    hoop(gold,0,.12+.88*h,0,r*.986,.012);
    hoop(col,0,.135,0,r*.45,.021);
    return h+.12;
  }
  function seeds(c,y,radius,n,size=.05){
    for(let j=0;j<n;j++){
      const angle=j*2.4,dist=radius*Math.sqrt((j+.5)/n);
      oval(c,dist*Math.cos(angle),y,dist*Math.sin(angle),size,size*.45,size*.55).rotation.y=angle;
    }
  }
  function topping(x,y,z,j){
    const angle=j*2.4;
    switch(main){
      case 'tomato':
        disk(red,x,y,z,.17,.066);
        for(let k=0;k<3;k++)oval(0xff8960,x+.084*Math.sin(k*2.09),y+.035,z+.084*Math.cos(k*2.09),.04,.01,.026);
        break;
      case 'mushroom':
        disk(0xffdfb5,x,y,z,.069,.16);
        oval(0xae7451,x,y+.086,z,.154,.087,.135);break;
      case 'chicken':
      case 'beef':{
        const meat=main==='beef';
        oval(meat?0x824020:0xd98d38,x,y+.02,z,.205,meat ? .075:.11,.134).rotation.y=.26;
        for(const dx of [-.06,.04])loaf(meat?0x41201b:0x905221,x+dx,y+(meat ? .094:.125),z,.018,.013,.139).rotation.y=.36;
        break;
      }
      case 'tofu':loaf(0xffe6b2,x,y+.045,z,.23,.184,.219).rotation.y=angle;break;
      case 'spinach':
        oval(leaf,x,y,z,.195,.06,.106).rotation.y=angle;
        oval(0x317333,x,y+.05,z,.145,.036,.095).rotation.y=angle+.7;break;
      case 'avocado':
        for(let k=0;k<3;k++)oval(k===0?0x469032:0xb4d657,x+.057*k,y+.028*k,z,.079,.052,.174).rotation.y=.35;
        break;
      case 'salmon':
        loaf(0xf57550,x,y+.025,z,.287,.134,.204);
        for(const dx of [-.084,0,.084])loaf(0xffceb0,x+dx,y+.093,z,.019,.008,.2).rotation.y=-.25;
        break;
      case 'shrimp':
        add(new T.TorusGeometry(.105,.063,8,18,4.6),0xff804f,x,y+.03,z).rotation.set(Math.PI/2,0,angle);
        break;
      case 'aubergine':
        disk(0x4c2449,x,y,z,.163,.074);
        disk(0xe7c983,x,y+.04,z,.135,.011);break;
      case 'squash':loaf(0xee8319,x,y+.02,z,.21,.14,.235).rotation.y=angle;
        loaf(0xffad21,x+.055,y+.11,z,.173,.11,.15).rotation.y=-angle;
    }
  }
  function garnish(x,y,z,t){
    if(finish==='none')return;
    switch(finish){
      case 'basil': case 'mint':
        for(const s of [-1,1])oval(s<0?leaf:0x75b83b,x+s*.056,y+.02,z,.061,.025,.132).rotation.y=s*.7;
        break;
      case 'scallions':case 'olives':
        hoop(b===1?0x5fa831:0x352333,x,y,z,b===1 ? .048:.073,b===1 ? .019:.031);break;
      case 'sesame':case 'sweetcorn':case 'sprinkles':case 'hazelnuts':case 'coconut':
        for(let k=0;k<4;k++){
          const nut=finish==='hazelnuts',corn=finish==='sweetcorn',small=finish==='sesame';
          const c=nut?0xab5825:corn?0xffc832:finish==='sprinkles'?fruit[k*2]:0xfff4cb;
          oval(c,x+Math.cos(k*1.57)*.068,y+.013*k,z+Math.sin(k*1.57)*.067,nut ? .058:small ? .033:.053,nut ? .054:corn ? .04:.016,nut ? .051:corn ? .04:.015).rotation.y=t+k;
        }break;
      case 'radish':
        disk(0xc42254,x,y,z,.114,.031);disk(0xfff0dc,x,y+.017,z,.097,.008);break;
      case 'chilli':case 'onion':case 'peppers':
        add(new T.TorusGeometry(b===5 ? .138:.107,b===4 ? .028:.037,6,16,b===5?4.55:2.74),b===4?red:b===5?0xd89bca:0xff8e14,x,y,z).rotation.set(Math.PI/2,0,t);
        break;
      case 'feta':case 'chocolate':
        loaf(finish==='feta'?cream:dark,x,y,z,.134,.105,.126).rotation.y=t;break;
      case 'almonds':case 'pistachio':case 'pecan':
        for(const s of [-1,1])oval(finish==='pistachio'?0x899b38:finish==='pecan'?0x874328:0xd59852,x+.046*s,y,z,.041,.037,.093).rotation.y=s*.54;
        break;
      case 'caramel':oval(0xc2691a,x,y,z,.185,.027,.054).rotation.y=t;break;
      case 'wafers':loaf(0xe0a24d,x,y+.093,z,.091,.23,.045).rotation.z=.35;
    }
  }
  function dumpling(x,z,t,j){
    // A crescent with a broad steamed base and a pinched, pleated seam.
    const skin=new T.SphereGeometry(1,48,18);
    const pos=skin.attributes.position;
    for(let k=0;k<pos.count;k++){
      const u=pos.getX(k),v=pos.getZ(k),h=(1+pos.getY(k))/2;
      const pleat=Math.sin(29*u+j)*h*h;
      pos.setXYZ(k,.39*u*(1+.18*h),
        .018+.307*h+.018*pleat,
        .157*u*u+v*(.228-.123*h)+.033*pleat);
    }
    skin.computeVertexNormals();
    const angle=-t+Math.PI/2;
    add(skin,0xffdfaa,x,.114,z).rotation.y=angle;
    const ridge=Array.from({length:39},(_,k)=>{
      const u=(k-19)/20,h=(1+Math.sqrt(1-u*u))/2;
      const pleat=Math.sin(29*u+j)*h*h;
      return [.39*u*(1+.18*h),.018+.307*h+.018*pleat,.157*u*u+.033*pleat];
    });
    const seam=strand(0xf2bd71,ridge,.024);
    seam.position.set(x,.114,z);seam.rotation.y=angle;
    // Leave one wrapper partly open so the chosen filling is visible.
    if(j===0){
      const start=root.children.length;
      topping(x,.422,z,j);
      for(const part of root.children.slice(start)){
        part.scale.multiplyScalar(.65);
        part.position.sub(new T.Vector3(x,.422,z)).multiplyScalar(.65).add(new T.Vector3(x,.418,z));
      }
      for(const s of [-1,1])oval(cream,x+s*.075,.415,z,.035,.036,.154).rotation.x=.12*s;
    }
    garnish(x,j===0?.503:.449,z,t);
  }
  function fruitPiece(x,y,z,t){
    if(a===0||a===4){
      if(a===0){
        const berry=new T.LatheGeometry([[0,0],[.055,.033],[.113,.125],[.124,.174],[.1,.218],[0,.233]]
          .map(p=>new T.Vector2(...p)),16);
        add(berry,color,x,y-.026,z);
        for(let k=0;k<15;k++){
          const angle=k*2.4,r=[.084,.111,.122][k%3];
          oval(0xffb566,x+r*Math.sin(angle),y+.055+.045*(k%3),z+r*Math.cos(angle),.009,.015,.009);
        }
      }else oval(color,x,y+.065,z,.121,.142,.116);
      if(a===4)strand(0x486027,[[x,y+.17,z],[x+.02,y+.285,z],[x+.09,y+.35,z]],.012);
      else circle(4,.045,(u,v,q)=>oval(leaf,x+u,y+.212,z+v,.082,.014,.035).rotation.y=-q);
    }else if(a===1||a===5||a===9){
      const count=[0,3,0,0,0,6,0,0,0,8][a];
      circle(count,.07,(u,v,q,j)=>oval(color,x+u,y+.04+.02*(j%3),z+v,.067,.075,.064),t);
      if(a!==1)oval(color,x,y+.148,z,.061,.063,.061);
    }else if(a===6||a===7){
      disk(color,x,y+.015,z,a===7 ? .148:.128,.08);
      disk(cream,x,y+.06,z,.049,.017);
      if(a===7)circle(7,.084,(u,v)=>oval(dark,x+u,y+.059,z+v,.009,.008,.017));
    }else if(a===3){
      oval(color,x,y+.04,z,.174,.075,.101).rotation.y=t;
      oval(0xffc27d,x,y+.097,z,.14,.031,.085).rotation.y=t;
    }else loaf(color,x,y+.056,z,a===8 ? .126:.178,.16,a===8 ? .235:.159).rotation.y=t;
  }
  function scatter(y,radius=.59,count=6){
    circle(count,radius,(x,z,t,j)=>{
      if(g<5)topping(x,y,z,j);else fruitPiece(x,y,z,t);
    });
    circle(count,radius*.65,(x,z,t)=>garnish(x,y+.027,z,t),Math.PI/count);
  }
  let center=.25,pitch=.69;
  if(g===0){
    // Different bread silhouettes and crusts, with a clear centre for toppings.
    const [w,d,h]=[[1.1,1.1,.15],[1.13,.73,.1],[.87,.68,.31],[.94,.52,.25],[.84,.84,.32],[.76,.74,.17],[.99,.61,.26],[.95,.85,.14],[1.12,.82,.16],[1.04,.55,.19]][i];
    if(i===4){
      hoop(crust,0,.31,0,.554,.273).scale.z=.69;
      hoop(cream,0,.448,0,.55,.225).scale.z=.27;
    }else if([2,5].includes(i)){
      loaf(crust,0,.12+h/2,0,2*w,h,2*d);
      loaf(i===2?bun:0xffdfa1,0,.13+h,0,w*1.89,.032,d*1.89);
    }else{
      disk(crust,0,.12+h/2,0,w,h,w*.96).scale.z=d/w;
      disk(i===0?cheese:i===7?cream:0xf5bd67,0,.12+h,0,w*.91,.04).scale.z=d/w;
      hoop(bun,0,.12+h,0,w*.937,i===0 ? .083:.047).scale.y=d/w;
    }
    circle(6,w*.65,(x,z,t,j)=>{
      topping(x,.18+h,z*d/w,j);
      garnish(x*.89,.305+h,z*.89*d/w,t);
    });
  }else if(g===1){
    const isLong=i===2||i===3;
    const size=isLong?1.045:i===1 ? .574:.794;
    const depth=isLong ? .406:size;
    if(i<=5){
      const bread=(y,h,top)=>{
        if(i>=4)loaf(top?bun:crust,0,y,0,1.56,h*2,i===4?1.26:1.09);
        else oval(top?bun:crust,0,y,0,size,h,depth);
      };
      bread(.287,.17,false);
      circle(8,.56*size,(x,z,t)=>oval(leaf,x,.428,z*depth/size,.31,.08,.244).rotation.y=-t);
      if(i<=1&&main==='beef')disk(0x713324,0,.55,0,size*.96,.195);
      else circle(8,size*.74,(x,z,t,j)=>topping(x,.557,z*depth/size,j));
      circle(6,size*.846,(x,z,t)=>garnish(x,.664,z*depth/size,t));
      bread(.816,i===0 ? .315:i===2 ? .237:.17,true);
      if(i===0||i===1)circle(12,size*.414,(x,z,t)=>oval(cream,x,i===0?1.107:.976,z,.038,.012,.019).rotation.y=t);
      else if(i!==4)for(let k=-2;k<=2;k++)loaf(crust,k*.27,i===2?1.048:.99,0,.039,.012,i===5 ? .84:.4).rotation.y=.48;
      center=.48;pitch=.37;
    }else if(i===6||i===9){
      const shell=new T.CylinderGeometry(.44,.44,1.73,24,1,true,i===6 ? .94:.17,Math.PI*(i===6?1.4:1.87));
      const wrap=add(shell,i===6?cheese:cream,0,.56,0);
      wrap.material.side=T.DoubleSide;
      wrap.rotation.z=Math.PI/2;
      if(i===6){wrap.rotation.x=-Math.PI/2;wrap.scale.x=.96}
      for(let k=0;k<6;k++){
        const x=(k-2.5)*.293;
        if(i===6){
          oval(leaf,x,.671,.083,.205,.141,.213).rotation.y=k*.55;
          topping(x,.743,-.047,k);
          garnish(x,.868,.056,k);
        }else{
          topping(x,.934,0,k);
          garnish(x,1.05,.024,k);
        }
      }
    }else{
      disk(bun,0,.22,0,.93,.19);
      if(i===8)disk(cream,0,.33,0,.87,.074);
      scatter(i===8 ? .42:.36);
    }
  }else if(g===2||g===3){
    const y=bowl([.63,.54,.45,.74,.41,.27,.475,.568,.304,.223][i],i===9?1.13:.991,i%2?0x38567c:teal);
    const grain=[rice,0xffeee2,0xab6334,rice,0xe49828,0xeec388,0xda9328,0xb76838,0xffd889,0xfba321][i];
    const spread=i===9?1.088:.953;
    disk(g===2?grain:i<4?0xa55120:0xc7481b,0,y-.037,0,spread,.06,spread*.91);
    if(g===2){
      oval(grain,0,y-.017,0,spread,.091,spread);
      const size=[.068,.061,.064,.068,.065,.083,.064,.044,.055,.076][i];
      for(let k=0;k<125;k++){
        const a=k*2.4,r=Math.sqrt((k+.4)/125)*.93;
        const tint=k%4===0?0xe7b267:k%4===1?cream:grain;
        oval(tint,spread*r*Math.sin(a),y-.016+.089*Math.sqrt(1-r*r),spread*r*Math.cos(a),
          size,.022,.031).rotation.y=k*1.71;
      }
      if(i===9)for(const s of [-1,1])hoop(dark,s*1.18,y-.06,0,.188,.04);
    }else if(i<6){
      // Coil individual strands in the stock with alternating submerged ends.
      const width=[.026,.052,.038,.03,.022,.036][i];
      for(let k=0;k<(i===1?8:13);k++){
        const path=Array.from({length:36},(_,j)=>{
          const a=j*.27+k*2.4,r=.17+.51*j/35+.09*Math.sin(a*3+k)+.058*Math.sin(7*a);
          return [r*Math.cos(a)+.085*Math.sin(k),y+.064+.04*Math.sin(4*a+k)-.115*Math.pow(j/35,6),r*Math.sin(a)+.081*Math.cos(k)];
        });
        strand(i===3?0xad7548:i===2||i===1?cream:k%2?0xf6d075:0xf9bc51,path,width);
      }
      if(i<4){
        seeds(0xe98625,y-.005,.89,38,.034);
        if(i===0){
          // A halved, soft-set egg at the edge of the ramen.
          oval(cream,0,y+.113,-.713,.236,.115,.192);
          oval(0xff940e,0,y+.212,-.713,.134,.037,.111);
        }
      }
    }else circle(14,.677,(x,z,t)=>{
      if(i===6)disk(0xffcd5f,x,y+.041,z,.074,.307).rotation.z=1.28;
      if(i===7)loaf(0xffcf6a,x,y+.035,z,.244,.095,.226).rotation.y=t;
      if(i===8)oval(0xffde87,x,y+.034,z,.136,.106,.091).rotation.y=t;
      if(i===9)for(let k=0;k<4;k++)hoop(0xffb739,x,y+.04+k*.04,z,.072,.029).rotation.z=k*.26;
    });
    scatter(y+(g===2 ? .103:.125),.506,6);
    if(g===2&&finish==='sesame')seeds(0x61381d,y+.073,.36,17,.031);
    center=y*.6;
  }else if(g===4){
    if(i===0){
      const y=bowl(.49,1.05);
      circle(15,.62,(x,z,t)=>oval(t>3?leaf:0x88b640,x,y,z,.36,.152,.199).rotation.y=-t);
      scatter(y+.168);
    }else if(i===1){
      for(const z of [-.49,0,.49]){
        disk(0xb4783e,0,.3,z,.024,2.24).rotation.z=Math.PI/2;
        for(let k=-2;k<=2;k++){topping(k*.33,.29,z,k);garnish(k*.33,.414,z,k)}
      }
    }else if(i===2||i===5){
      // A shallow mound with overlapping edges instead of a hollow ring.
      const fries=i===5;
      const chip=new T.CylinderGeometry(.32,.33,.046,3);
      for(let j=0;j<33;j++){
        const t=j*2.4,r=.84*Math.sqrt((33-j)/33),x=r*Math.cos(t),z=r*Math.sin(t);
        const y=.224+.009*j;
        const c=[0xf6ab24,0xffcb4a,0xe68d18,0xffdb69][j%4];
        const m=fries?loaf(c,x,y,z,.103,.089,.61+.055*(j%5)):add(chip,c,x,y,z);
        m.rotation.set(.27*Math.sin(j*4),t*1.41,.31*Math.cos(j));
      }
      const loaded=fries&&main==='chicken'&&finish==='chilli';
      if(!fries||loaded){
        for(let j=0;j<42;j++){
          const t=j*2.4,r=.76*Math.sqrt((j+1)/42),x=r*Math.cos(t),z=r*Math.sin(t);
          const y=.541-.27*r*r;
          oval(0xffad0c,x,y,z,.194,.047,.119).rotation.y=t;
          if(main==='tomato'||loaded){
            loaf(j%3?red:cream,x,y+.062,z,.078,.074,.084).rotation.y=t;
            oval(leaf,x+.042,y+.111,z,.056,.017,.034).rotation.y=t;
          }
          if(loaded&&j%3===1)oval(j%2?0xa84718:0xc66520,x,y+.117,z,.125,.091,.092).rotation.y=j;
          if(loaded&&j%8===0)hoop(0x37762c,x,y+.164,z,.081,.025);
        }
        if(loaded){
          oval(0x8eb730,-.17,.73,.04,.246,.139,.219);
          oval(cream,.19,.712,.016,.203,.131,.21);
        }
      }
      if(!loaded){
        if(main==='tomato'&&!fries)circle(7,.51,(x,z,t)=>garnish(x,.622,z,t));
        else scatter(.588);
      }
      center=.39;
    }else if(i===6){
      oval(crust,0,.48,0,.959,.36,.614);
      oval(cream,0,.665,0,.842,.26,.466);
      for(let k=-2;k<=2;k++){topping(k*.281,.934,0,k);garnish(k*.281,1.04,.102,k)}
      center=.49;
    }else if(i===7||i===8){
      disk(i===7?0xffbd26:crust,0,i===7 ? .235:.336,0,.959,i===7 ? .226:.432);
      if(i===8)disk(0xffcc63,0,.55,0,.88,.06);
      scatter(i===7 ? .39:.617);
    }else if(i===3){
      circle(5,.767,dumpling);
      disk(teal,0,.196,0,.285,.15,.206);
      hoop(gold,0,.273,0,.276,.012);
      disk(0x552218,0,.276,0,.247,.014);
      seeds(cream,.284,.187,9,.025);
      pitch=.81;
    }else{
      circle(6,.69,(x,z,t,j)=>{
        disk(0x17312a,x,.283,z,.293,.32);
        disk(cream,x,.434,z,.27,.03);
        circle(18,.224,(u,v,q,k)=>{
          oval(k%3?cream:0xeec992,x+u,.451+.006*(k%2),z+v,.046,.018,.024).rotation.y=q*2;
        });
        // Recess the cut filling into the rice rather than balancing it on top.
        const start=root.children.length;
        topping(x,.445,z,j);
        for(const part of root.children.slice(start)){
          part.position.x=x+(part.position.x-x)*.77;
          part.position.z=z+(part.position.z-z)*.77;
          part.scale.multiplyScalar(.77);
          part.position.y=.445+(part.position.y-.445)*.77;
        }
        loaf(0x81ae36,x+.096,.43,z+.112,.096,.09,.063).rotation.y=-.4;
        garnish(x,.497,z,t);
      });
      pitch=.88;
    }
  }else if(g===5||g===6){
    let y=.12,r=.768;
    if(g===5&&[3,4,5,6,8,9].includes(i)){
      const h=[0,0,0,.437,.55,.377,.713,0,.5,.317][i];
      const top=bowl(h,i===6 ? .664:.918,i===4?0x8ebfc0:teal);
      disk([0,0,0,0xe2ab68,cream,0xc68a39,0xaea09e,0,0xefd08c,color][i],0,top-.03,0,i===6 ? .642:.886,.06);
      if(i===5||i===8||i===6)seeds(i===6?dark:0xc7874a,top,.59,47,i===6 ? .024:.078);
      y=top;r=i===6 ? .478:.797;
    }else if(g===5){
      const count=i===0?4:i===7?6:2;
      const h=i===7 ? .036:i===0 ? .123:.179;
      for(let j=0;j<count;j++){
        if(i===1||i===2)loaf(i===1?bun:crust,0,y+h/2,0,1.51,h,1.3).rotation.y=j*.194;
        else if(i===0){
          const r=.86+.016*Math.sin(j*4);
          const cake=new T.LatheGeometry([[0,0],[r-.04,0],[r,.028],[r,.084],[r-.025,.112],[r-.085,h],[0,h]]
            .map(p=>new T.Vector2(...p)),48);
          add(cake,0xf5bc68,.018*Math.cos(j*3),y,.02*Math.sin(j*3));
          disk(0xc67228,0,y+h-.002,0,r-.074,.01);
        }else disk(j%2?bun:0xe28b33,0,y+h/2,0,1.013,h);
        y+=h;
      }
      if(i===1){
        for(let j=-3;j<=3;j++)for(let k=0;k<2;k++)
          loaf(0xfeca6f,k?0:j*.203,y,k?j*.18:0,k?1.44:.052,.084,k?.05:1.26).rotation.y=.194;
      }else if(i===0||i===7){
        disk(0xa94311,0,y,0,.58,.028);
        if(i===0){
          for(const a of [.4,1.8,2.23,4.7,5.6]){
            const drop=.21+.12*Math.cos(a*4);
            const trail=[[.51,.006],[.76,.007],[.854,-.018],[.881,-.08],[.876,-drop]]
              .map(([r,h])=>[r*Math.sin(a),y+h,r*Math.cos(a)]);
            strand(0xa94311,trail,.032);
            oval(0xa94311,...trail[4],.041,.052,.04);
          }
          loaf(0xffdc60,0,y+.058,0,.32,.084,.296).rotation.y=.36;
        }
      }
    }else if(i===0||i===3){
      disk(i===0?0x67a6b1:0x9b6340,0,.418,0,.604,.596,.453);
      circle(22,.538,(x,z,t)=>loaf(i===0?0x85c2bf:bun,x,.411,z,.054,.569,.046).rotation.set(-.24*Math.sin(t),-t,.24*Math.cos(t)));
      oval(i===0?cream:bun,0,.713,0,.65,.224,.65);
      if(i===0)for(let k=0;k<5;k++)hoop(k%2?0xffe3d1:cream,0,.835+.074*k,0,.423-.076*k,.115);
      y=i===0?1.285:.91;r=i===0 ? .244:.421;
    }else if(i===4){
      hoop(crust,0,.377,0,.601,.253);
      hoop(color,0,.472,0,.607,.197);
      y=.659;r=.98;
    }else if(i===7||i===9){
      const roll=i===9;
      const pastry=disk(roll?0xefaa5d:crust,0,roll ? .522:.39,0,roll ? .403:.269,1.53);
      pastry.rotation.z=Math.PI/2;
      if(roll)for(const s of [-1,1]){
        for(const [k,c] of [cream,color,cream,color].entries())
          disk(c,s*(.768+.002*k),.522,0,.344-.078*k,.012).rotation.z=Math.PI/2;
      }
      else oval(dark,0,.592,0,.789,.083,.229);
      for(let k=-2;k<=2;k++){
        fruitPiece(.288*k,roll ? .93:.675,0,k);garnish(.277*k,roll ? .922:.667,.122,k);
      }
      y=roll ? .954:.681;r=0;
    }else{
      const count=i===5?3:i===8?2:1;
      for(let j=0;j<count;j++){
        const h=i===2 ? .17:i===1 ? .48:.243;
        if(i===6)loaf(dark,0,y+h/2,0,1.54,h,1.315);
        else disk(i===1?0xffdb94:bun,0,y+h/2,0,.826,h);
        y+=h;
        disk(i===6?0x64321d:cream,0,y+.052,0,i===6 ? .61:.828,.107);
        y+=.107;
        if(i===2)hoop(crust,0,y-.04,0,.827,.074);
      }
    }
    if(r)scatter(y+.022,.63*r,r<.5?3:6);
    center=.56*y;pitch=.54;
  }else if(g===7){
    let y=.12;
    if(i===4){
      // A waffle cone rests in a brass holder.
      disk(gold,0,.153,0,.401,.066);
      disk(gold,0,.532,0,.061,.764);
      disk(bun,0,.747,0,.464,1.04,.059);
      for(let k=0;k<7;k++)hoop(0xc66920,0,.52+.108*k,0,.174+.042*k,.013);
      y=1.256;
    }else if(i===5||i===6||i===9){
      const h=i===5 ? .68:i===6 ? .55:.405;
      disk(i===5?0xe8af61:cream,0,.12+h/2,0,.509,h,.75);
      y+=h;disk(i===9?0xc67223:color,0,y,0,.515,.048);
    }else if(i===3||i===8||i===7){
      const n=i===3?6:i===8?4:3;
      for(let j=0;j<n;j++){
        disk(j%2?color:i===7?dark:cream,0,y+.096,0,.55,.192);
        y+=.192;
      }
      hoop(0xffece0,0,y,0,.55,.025);
    }else{
      disk(teal,0,.166,0,.425,.092);
      disk(gold,0,.33,0,.079,.312);
      disk(i===1?teal:0x5080a4,0,.666,0,.759,.49,.31);
      hoop(gold,0,.91,0,.76,.03);y=.926;
    }
    if(i<3||i===4){
      if(i!==4)circle(i===2?2:3,.316,(x,z,t,j)=>oval(j===1&&i===0?cream:color,x,y,z,.39,.356,.38));
      const rad=i===4 ? .482:i===2 ? .25:.361;
      oval(i===0?cream:color,0,y+.255,0,rad,rad,rad);
      if(i===4)circle(10,.418,(x,z)=>oval(color,x,y+.165,z,.099,.082,.086));
      y+=.255+rad;
    }
    scatter(y+.023,i<3||i===4 ? .153:.326,3);
    center=y*.51;pitch=.338;
  }else{
    const hot=g===9&&[0,1,2,3,8].includes(i);
    // Profile: foot radius, lip radius, height, stem length. Glasses have
    // a solid meniscus and a raised rim to avoid alpha sorting in the game.
    const [foot,lip,h,stem]=g===8?[
      [.326,.453,1.18,0],[.351,.374,1.346,0],[.225,.586,.817,.29],[.27,.347,1.491,0],
      [.291,.437,.767,.503],[.327,.565,1.16,0],[.28,.454,1.34,.125],[.389,.491,1.003,0],
      [.312,.396,1.208,.067],[.343,.353,.93,0]
    ][i]:[
      [.334,.619,.732,0],[.34,.664,.539,0],[.349,.588,.475,0],[.257,.379,.438,0],
      [.352,.364,1.142,0],[.283,.495,1.28,0],[.23,.49,1.138,.188],[.315,.404,1.376,0],
      [.363,.43,.883,0],[.346,.454,1.234,0]
    ][i];
    let y=.185+stem;
    const rim=hot?cream:0xc5e4e0;
    disk(rim,0,.154,0,stem ? .354:foot,.067);
    if(stem)disk(rim,0,.184+stem/2,0,.058,stem);
    const c=hot?teal:color;
    disk(c,0,y+h/2,0,lip,h,foot);
    if(hot){
      hoop(teal,lip+.042,y+h*.509,0,h*.326,.061).rotation.x=0;
      hoop(gold,0,y+h*.912,0,lip-(lip-foot)*.088,.016);
    }else{
      const fill=g===8?[0xffdd51,0x984522,0xd92f38,0xbddada,0xffdc8f,0xfed3b5,cream,0xffdfaf,0x68c7ae,0xffb347][i]:
        i===4?0x562a1a:i===9?0xad734c:0xffe6c6;
      const f=.24+.027*a;
      disk(fill,0,y+h*f/2,0,foot+(lip-foot)*f+.003,h*f,foot+.003);
      if(g===9&&i===9)circle(10,foot,(x,z,t,k)=>oval(dark,x,.258+(k%2)*.088,z,.042,.041,.042));
      if(g===8&&[3,4,8].includes(i))circle(14,lip*.75,(x,z,t,k)=>oval(cream,x,y+h*(.56+k*.026),z,.024,.027,.024));
    }
    y+=h;
    hoop(rim,0,y,0,lip,.022);
    disk(hot?color:cream,0,y,0,lip-.024,.018);
    if(hot){
      circle(4+a%4,lip*.306,(x,z,t)=>oval(a===0?0xb67542:cream,x,y+.014,z,lip*.27,.009,lip*.091).rotation.y=-t);
      hoop(a===0?0xc38156:cream,0,y+.013,0,lip*.708,.009+.001*a);
    }else{
      disk(teal,.158,y+.168,-.099,.032,.731).rotation.z=-.197;
      if(g===8)fruitPiece(-lip*.64,y+.055,.119,.25);
      else circle(3,.162,(x,z,t)=>loaf(color,x,y+.039,z,.152,.127,.156).rotation.y=t);
    }
    if(finish==='none'){
      // Leave the surface bare.
    }else if(g===8){
      if(b<=2||b===5){
        const radius=[.19,.238,.217,0,0,.169][b];
        for(const [k,tint] of [[1,[leaf,0xff8b13,cheese,0,0,0x397339][b]],[.84,cream],[.73,b===5?0xb0dc7c:0xffcb46]])
          disk(tint,lip*.79,y+.056,.175+.021*(1-k)*4,radius*k,.022).rotation.x=Math.PI/2;
      }else if(b===3||b===4||b===7){
        const n=b===3?4:b===4?3:8;
        for(let k=0;k<n;k++)oval(b===4?0x378742:leaf,.23+.024*(k%2),y+.06+k*.035,.08,b===7 ? .032:.062,.112,.028).rotation.z=k%2 ? .57:-.57;
      }else circle(b===6?3:7,lip*.57,(x,z)=>oval(b===6?bun:b===8?cream:dark,x,y+.092,z,b===8 ? .097:.057,.065,.06));
    }else if(b===0){
      for(let j=0;j<5;j++)hoop(cream,0,y+.041*j,0,.17-.036*j,.047);
    }else if(b===4||b===9){
      loaf(b===4?crust:bun,-.16,y+.151,.078,b===4 ? .235:.091,b===4 ? .29:.455,.057).rotation.z=.185;
    }else if(b===8){
      for(let j=0;j<3;j++)hoop(0xcd7b2d,0,y+.106,0,.106+j*.055,.019);
    }else circle([0,9,4,6,0,7,5,13][b],lip*.65,(x,z,t)=>{
      if(b===3||b===6)loaf(b===3?0xe6b05e:cream,x,y+.067,z,b===3 ? .05:.114,.085,.074).rotation.y=t;
      else oval(b===1?dark:b===7?0xae6840:b===2?cream:0x2c201f,x,y+.082,z,b===2 ? .09:.041,b===7 ? .023:.053,.042);
    });
    center=y*.49;pitch=hot?.598:.287;
  }
  root.userData.center=center;
  root.userData.pitch=pitch;
  return root;
}
