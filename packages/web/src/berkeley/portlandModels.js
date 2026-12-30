import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Dimensions in metres. Keep the local origin on the pavement.
export function portland({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,block,oval,beam,grid,tube}=g;
  const sides=[-1,1];
  switch(id){
    case 'portland-dog-bowl':{
      // Parks fixture point is the bowl. Ten one-foot squares along the
      // path, eight into the lawn. Off-centre bowl from the RACC path view.
      frame(0,0,-1.537);
      const foot=.3048;
      const slab=(a,b,w,d,h,col)=>grid(2,2,(u,v)=>{
        const px=a+(u-.5)*w,pz=b+(.5-v)*d;
        return [px,grade(px,pz)+h,pz];
      },col);
      slab(2.5*foot,0,10*foot,8*foot,.009,0x676159);
      for(let row=0;row<8;row++)for(let col=0;col<10;col++){
        const a=(col-2)*foot,b=(3.5-row)*foot;
        // Turf distribution uncertain beneath tree shadow.
        const turf=row>=6&&col>=6&&col<8;
        const tone=turf?0x525a3a:(row+col)%2?0x777670:0xc4bdb0;
        slab(a,b,foot-.003,foot-.003,turf?.023:.015,tone);
        if(turf)for(let k=0;k<9;k++){
          const px=a+.103*(k%3-1),pz=b+.096*(Math.floor(k/3)-1);
          slab(px,pz,.093,.086,.024,k%2?0x555f3b:0x606647);
        }
      }
      // Turn a hollow bronze section, including the rolled foot and
      // worn inside of the lip. No collision across the walkable apron.
      const profile=[[.158,-.006],[.158,.019],[.15,.025],[.14,.029],
        [.119,.121],[.117,.129],[.11,.132],[.105,.126],[.106,.11],
        [.1,.067],[.074,.044],[.019,.04]];
      for(let i=1;i<profile.length;i++){
        const [r,h]=profile[i-1],[s,k]=profile[i];
        grid(24,1,(u,v)=>{
          const t=u*2*Math.PI,d=r+(s-r)*v;
          return [d*Math.sin(t),h+(k-h)*v,d*Math.cos(t)];
        },[0,0x524638,0xa69570,0x85775b,0x756b52,0xab976d,
          0xc5ac79,0x9b8459,0x685c40,0x514634,0x403b2d,0x302f27][i]);
      }
      g.disk(0,0,.031,.01,.02,0x25251e,.02,10);
      contact(0,0,.31,.31,.132);
      break;
    }
    case 'portland-pod':{
      // Static phase. Feet indexed against the 2025 PortlandMaps aerial.
      const silver=0xbfbeb8,edge=0xd7d4ce,shade=0x898a89,pi=Math.PI;
      for(const angle of [-1.28,.29,2.39]){
        frame(0,0,angle);
        const floor=grade(0,2.01);
        beam([-.118,floor+.33,2.01],[.118,floor+.33,2.01],.354,silver,.354,20);
        for(const s of sides){
          beam([s*.119,floor+.33,2.01],[s*.135,floor+.33,2.01],.316,edge,.31,20);
          beam([s*.134,floor+.33,2.01],[s*.172,floor+.33,2.01],.075,shade,.069,10);
        }
        contact(0,2.01,.39,.71,1.95);
        // Progressively turn each plate from the vertical into the hub.
        // Inner and outer edges are separate to retain the cut bevel.
        const bands=[[.2+floor,2.00,.124],[1+floor*.75,1.99,.19],
          [2.02+floor*.41,1.9,.236],[2.8,1.72,.253],[3.39,1.43,.26],
          [3.78,1.08,.244],[4.00,.7,.203],[4.099,.27,.16]];
        const section=(i,k)=>{
          const [y,r,w]=bands[i],a=bands[Math.max(0,i-1)],b=bands[Math.min(7,i+1)];
          const m=Math.atan2(a[1]-b[1],b[0]-a[0]),f=k===1||k===2?1:-1;
          return [k<2?-.145:.145,y+f*w*Math.sin(m),r+f*w*Math.cos(m)];
        };
        for(let i=0;i<7;i++)for(let j=0;j<4;j++)
          grid(1,1,(u,v)=>section(i+u,(j+v)%4),[silver,edge,silver,shade][j]);
        for(let i=1;i<7;i++)for(let j=0;j<4;j++)
          beam(section(i,j),section(i,(j+1)%4),.006,shade,.006,4);
      }
      frame();
      g.disk(0,0,3.945,.3222,.435,silver,.435,24);
      g.disk(0,0,3.9,.056,.315,shade,.315,20);
      g.disk(0,0,4.2672,.047,.248,shade,.24,20);
      // Gored bronze counterweight with a narrow shoulder.
      const bulb=[[1.88,.024],[1.93,.165],[2.04,.292],[2.24,.357],
        [2.46,.342],[2.64,.25],[2.83,.132],[3.04,.094],[3.95,.118]];
      for(let j=0;j<10;j++)grid(4,8,(u,v)=>{
        const [y,r]=bulb[Math.round(v*8)],a=(j+u)*pi/5;
        const d=r*(.90+.1*Math.sin(pi*u));
        return [Math.cos(a)*d,y,Math.sin(a)*d];
      },j%2?0x473d35:0x524639);
      g.disk(0,0,1.87,.028,.036,0x302820,.043,10);
      contact(0,0,.714,.714,3.96,0,1.87);
      // A central rod and six concentric ranks. The tips splay as the
      // bundle curves away from the crown of the tripod.
      for(let ring=0;ring<=6;ring++){
        const count=ring===0?1:2*ring+5;
        for(let j=0;j<count;j++){
          const a=2*pi*(j/count+.046*ring);
          const stem=t=>{
            const r=ring*(.026+.04*t*t);
            return [Math.cos(a)*r+.22*t+.66*t*t,4.29+4.854*t,
              Math.sin(a)*r+.12*t+.31*t*t];
          };
          for(let k=0;k<4;k++)
            beam(stem(k/4),stem((k+1)/4),.011,j%3?0x999a99:0xc7c5bb,.011,4);
        }
      }
      break;
    }
    case 'portland-shemanski-fountain':{
      const stone=0xc0a879,rim=0xd9c596,dusk=0x927856,iron=0x403931,gold=0x75614a;
      const yaw=-.365,turn=2*Math.PI/3;
      const bead=(x,y,z,w,h,d,c,n=7)=>oval(x,y,z,w,h,d,c,0,0,n);
      const round=(r,y,h,c,t=r,n=15)=>g.disk(0,0,y,h,r,c,t,n);
      // Triangular pavilion. Adjacent portals share the same corner pier.
      // A second little scallop below each human basin faces the dogs.
      for(let i=0;i<3;i++){
        frame(0,0,yaw+i*turn);
        const bottom=Math.min(-.03,grade(0,1.08)-.03,grade(.56,.323)-.03);
        g.disk(0,.4,bottom,.19-bottom,.687,stone,.663,15);
        g.disk(0,.4,.19,.055,.67,rim,.634,15);
        block(0,.532,.22,1.22,.59,.56,stone);
        contact(0,.39,1.34,1.26,.91);
        contact(.56,.323,.31,.31,3.25);
        for(const [z,y,r] of [[.949,.245,.187],[.651,.826,.291]]){
          g.disk(0,z,y-.15,.13,r*.45,dusk,r,14);
          g.disk(0,z,y-.026,.04,r*1.03,rim,r,14);
          g.disk(0,z,y+.014,.004,r*.856,0x675540,r*.856,14);
          for(let j=-4;j<=4;j++){
            const t=j*.34;
            beam([.47*r*Math.sin(t),y-.14,z+.47*r*Math.cos(t)],
              [.96*r*Math.sin(t),y-.025,z+.96*r*Math.cos(t)],.012,stone,.031,5);
          }
        }
        block(.56,1.803,.323,.268,2.02,.268,stone);
        for(const [y,w,h,c] of [[.843,.354,.13,rim],[.951,.301,.084,dusk],
          [2.686,.32,.083,rim],[2.804,.361,.064,dusk],[2.88,.394,.095,rim]])
          block(.56,y,.323,w,h,w,c);
        for(let j=-1;j<2;j++)bead(.56+.091*j,2.771,.474,.046,.073,.045,stone);
        g.disk(.56,.323,2.926,.124,.145,stone,.113,8);
        bead(.56,3.104,.323,.095,.105,.095,rim);
        g.disk(.56,.323,3.19,.089,.052,stone,.009,7);
        block(0,2.764,.323,1.135,.173,.251,stone);
        block(0,2.887,.323,1.135,.073,.3,rim);
        // Fan-shaped voussoirs and the curved intrados, open underneath.
        for(let j=0;j<11;j++){
          const p=(u,v,z)=>{
            const a=Math.PI*(j+u)/11;
            return [.438*Math.cos(a),2.20+(.412*Math.sin(a))*(1-v)+.49*v,z];
          };
          grid(1,1,(u,v)=>p(u,v,.461),j%2?stone:rim);
          grid(1,1,(u,v)=>p(u,v,.186),stone);
          grid(1,1,(u,v)=>p(u,0,.186+.275*v),dusk);
        }
        block(0,2.61,.47,.114,.162,.052,rim);
        for(const s of sides)bead(.353*s,2.565,.458,.051,.077,.022,dusk);
      }
      frame(0,0,yaw);
      // Overlapping courses of the low red cupola with a stone finial.
      for(let i=0;i<5;i++)round(.697-i*.112,2.924+i*.089,.094,
        i%2?0x784836:0x92583d,.563-i*.112,12);
      round(.156,3.362,.045,dusk,.13,10);
      round(.078,3.407,.2506,stone,.045,8);
      round(.295,.826,.094,stone,.245);
      round(.225,.92,.314,stone,.178);
      round(.19,1.234,.053,rim,.221);
      round(.218,1.287,.033,stone,.185);
      // Barrett's bronze, 42 inches including the low integral foot plate.
      round(.153,1.32,.023,iron,.15);
      const cloth=[[1.343,-.009,.116,.091],[1.399,.008,.121,.096],
        [1.57,.017,.107,.086],[1.765,.041,.13,.098],[1.856,.033,.122,.087],
        [1.934,.011,.085,.071],[2.026,-.014,.118,.082],[2.103,-.014,.141,.069],
        [2.129,-.017,.052,.052]];
      grid(36,8,(u,v)=>{
        const [y,x,r,d]=cloth[Math.round(v*8)],t=u*2*Math.PI;
        const ripple=1+(.113-.074*v)*Math.sin(10*t+5*v+.83*Math.cos(9*v));
        return [x+r*ripple*Math.sin(t),y,d*ripple*Math.cos(t)];
      },iron);
      for(const s of sides)bead(s*.057,1.36,.074,.036,.025,.058,gold);
      for(let k=0;k<3;k++)for(let j=0;j<5;j++){
        const fold=t=>[-.094+.231*t,1.816+.118*t+.016*k,.038+.046*Math.sin(Math.PI*t)];
        beam(fold(j/5),fold((j+1)/5),.009,k===1?gold:iron,.01,5);
      }
      beam([-.019,2.09,0],[-.028,2.194,0],.049,iron,.038,7);
      bead(-.032,2.206,.008,.071,.094,.077,iron,10);
      bead(-.033,2.197,.044,.059,.074,.056,0x60503f,9);
      bead(-.036,2.184,.098,.01,.019,.014,gold);
      for(const s of sides){
        bead(-.036+s*.024,2.207,.094,.019,.005,.005,iron,5);
        bead(-.036+s*.024,2.217,.093,.022,.005,.006,gold,5);
        bead(-.032+s*.065,2.198,.026,.01,.02,.012,gold,5);
        for(let j=0;j<3;j++)bead(-.032+s*(.025+.013*j),2.267-.012*j,.063,
          .026,.019,.023,iron,6);
      }
      bead(-.035,2.163,.094,.019,.004,.005,iron,5);
      // One straight arm, the other folded over the crown. Fingers close
      // around the opposing wrist with a narrow gap above the hair.
      const limb=(a,b,r,t)=>beam(a,b,r,iron,t,8);
      limb([-.146,2.075,0],[-.173,2.236,.021],.047,.031);
      limb([-.173,2.236,.021],[-.155,2.344,.042],.032,.02);
      limb([.102,2.082,0],[.136,2.218,0],.043,.032);
      limb([.136,2.218,0],[.127,2.324,.019],.032,.034);
      limb([.127,2.324,.019],[-.118,2.338,.047],.033,.019);
      bead(-.146,2.348,.05,.035,.029,.029,gold);
      for(let j=0;j<4;j++)limb([-.173+.013*j,2.355,.07],
        [-.169+.013*j,2.3818-.003*j,.044],.005,.005);
      break;
    }
    case 'portland-running-horses':{
      // Hardy's sheet-like planes. Stations in the broad RACC elevation
      // are x, y above the pedestal, transverse centre, half height, depth.
      frame(0,0,1.207);
      const h=1.397,bronze=0x504a43,patina=0x404540,glint=0x756954;
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.267*i,.27*j))))-.03;
      block(0,(h+low)/2,0,.5334,h-low,.53975,0x64594c);
      block(0,h-.017,0,.542,.034,.548,glint);
      contact(0,0,.54,.55,h);
      contact(0,0,3.05,.61,h+.915,0,h+.14);
      const leg=(pts,ink=bronze)=>{
        for(let i=1;i<pts.length;i++){
          const [x,y,z,r]=pts[i-1],[a,b,c,s]=pts[i];
          beam([x,h+y,z],[a,h+b,c],r,ink,s,6);
        }
      };
      function hide(stations,c){
        grid(8,stations.length-1,(u,v)=>{
          const [x,y,z,r,d]=stations[Math.round(v*(stations.length-1))];
          const t=u*Math.PI*2;
          return [x+r*.23*Math.cos(t),h+y+r*Math.cos(t),z+Math.sin(t)*d];
        },c);
      }
      function head(x,y,z,t){
        // Jaw, narrow muzzle, ears, eyes and punched nostrils.
        leg([[x-.023,y,z,.059],[x+.051,y+.006,z,.045],
          [x+.15,y+t,z,.027],[x+.174,y+t+.009,z,.023]],bronze);
        for(const s of sides){
          leg([[x,y+.02,z+.027*s,.016],[x-.026,y+.065,z+.041*s,.003]],patina);
          oval(x+.052,h+y+.013,z+s*.044,.011,.008,.006,glint,0,0,5);
          oval(x+.151,h+y+t+.005,z+s*.026,.008,.005,.003,0x292922,0,0,5);
        }
      }
      // Left: a high poll and a folded tail fan. Forelegs sweep back
      // into the lifted quarters of the middle horse.
      hide([[-1.39,.557,-.055,.009,.01],[-1.262,.61,-.06,.135,.104],
        [-1.155,.578,-.044,.112,.092],[-.964,.54,-.018,.078,.09],
        [-.813,.572,0,.112,.106],[-.755,.712,.027,.058,.067],
        [-.707,.847,.02,.043,.052],[-.659,.85,.022,.005,.005]],patina);
      head(-.696,.843,.022,-.04);
      leg([[-1.246,.582,-.05,.068],[-1.438,.678,-.086,.075],[-1.514,.802,-.09,.009]]);
      leg([[-1.255,.567,-.106,.06],[-1.476,.456,-.2,.025],[-1.384,.386,-.224,.015]]);
      leg([[-1.198,.52,.02,.048],[-1.254,.431,.072,.028],[-1.159,.389,.104,.012]]);
      leg([[-.82,.55,0,.068],[-.65,.537,.025,.033],[-.475,.462,.032,.022]]);
      leg([[-.85,.536,-.04,.057],[-.722,.407,-.079,.033],[-.558,.486,-.049,.021]]);
      // Centre: only these two slender forelegs meet the pedestal.
      hide([[-.648,.547,-.027,.009,.009],[-.481,.497,.01,.117,.102],
        [-.356,.432,.028,.113,.104],[-.17,.35,.043,.082,.083],
        [.003,.356,.025,.112,.106],[.104,.479,-.009,.086,.063],
        [.174,.64,-.071,.052,.052],[.205,.646,-.076,.008,.01]],bronze);
      head(.168,.629,-.066,-.072);
      for(const s of sides){
        leg([[.003,.35,s*.045,.05],[.018+s*.026,.216,s*.058,.028],
          [s*.073,.046,s*.062,.022],[s*.105,.027,s*.065,.023],
          [s*.126,-.008,s*.065,.024]],s>0?glint:patina);
      }
      leg([[-.424,.466,.05,.063],[-.598,.289,.134,.031],[-.514,.187,.16,.024],
        [-.587,.158,.181,.016]]);
      leg([[-.378,.436,-.014,.05],[-.428,.301,-.087,.021],[-.287,.249,-.124,.016]]);
      leg([[-.499,.507,.009,.052],[-.578,.62,.056,.034],[-.684,.639,.057,.005]]);
      // Right: long reaching stride and broad raised mane.
      hide([[.256,.565,-.086,.01,.01],[.439,.63,-.09,.101,.071],
        [.579,.582,-.079,.139,.121],[.797,.504,-.035,.085,.096],
        [.969,.487,.02,.107,.128],[1.082,.601,.044,.103,.092],
        [1.163,.754,.077,.088,.066],[1.287,.773,.08,.012,.012]],patina);
      head(1.216,.775,.088,-.039);
      leg([[.496,.596,-.09,.066],[.288,.43,-.164,.029],[.338,.359,-.198,.015]]);
      leg([[.574,.573,-.05,.057],[.461,.428,.038,.028],[.691,.389,.073,.014]]);
      leg([[.979,.478,.071,.054],[1.199,.377,.17,.035],[1.387,.325,.243,.021],
        [1.4,.264,.28,.014]]);
      leg([[1.018,.474,-.044,.06],[1.223,.413,-.137,.032],[1.474,.394,-.257,.018],
        [1.507,.356,-.287,.016]]);
      leg([[1.096,.58,.028,.041],[1.034,.773,.048,.047],[1.186,.814,.068,.023]]);
      break;
    }
    case 'portland-thor':{
      // The back is a deep recess, not a solid block. Work in a section
      // opening east to the brick walk. The two lips taper independently.
      frame(0,0,1.207);
      const copper=0x4d4942,ox=0x45554f,lip=0x655c50,shadow=0x302f2d;
      const shell=[[.49,.54],[.553,.21],[.56,-.245],[.419,-.473],[.14,-.541],
        [-.28,-.49],[-.491,-.317],[-.565,.026],[-.54,.569],[-.426,.586],
        [-.409,.17],[-.337,-.008],[-.16,-.132],[.108,-.145],[.279,-.039],
        [.362,.148],[.409,.547]];
      const section=(i,t)=>{
        const [x,z]=shell[i];
        const lower=grade(x,z)-.029,upper=1.9+.21*x-.028*z;
        return [x*(1-.187*t)+.017*t,lower*(1-t)+upper*t,z*(1-.28*t)-.036*t];
      };
      for(let i=0;i<shell.length;i++){
        const j=(i+1)%shell.length;
        for(let k=0;k<6;k++){
          const panel=(u,v)=>section(u?j:i,(k+v)/6);
          grid(1,1,panel,i>=9&&i<16?(k%3?shadow:0x393936):
            [copper,ox,0x514d44,0x49514a][(i*5+k)%4]);
          const a=panel(0,0),b=panel(1,0);
          beam(a,b,.003,shadow,.003,4);
          if(i<9)for(const u of [.14,.75]){
            const [x,y,z]=section(i,(k+u)/6);
            oval(x,y,z,.007,.007,.007,lip,0,0,5);
          }
        }
      }
      for(let i=0;i<8;i++)grid(1,1,(u,v)=>section(v?16-i-u:i+u,1),lip);
      // Angled cheeks and projecting hammer head, over a dark reveal.
      block(.008,1.901,-.19,.833,.17,.498,shadow,-.116,.04);
      block(.187,1.951,.19,.505,.31,.617,copper,.144,.067,-.036);
      block(-.178,1.918,-.386,.645,.35,.317,ox,-.2,.06,.02);
      block(-.11,1.971,-.522,.554,.256,.061,lip,-.2,.063,.015);
      block(-.38,1.844,.129,.223,.324,.482,0x53524a,-.19,-.12);
      contact(0,0,1.13,1.2,2.134);
      break;
    }
    case 'portland-raising-a-child':{
      frame(0,0,1.207);
      const b=0x55483a,d=0x332d28,l=0x78644b,p=0x63594a;
      const form=(x,y,z,w,h,f,c=b,n=7)=>oval(x,y,z,w,h,f,c,0,0,n);
      const rod=(a,q,r,s=r,c=b)=>beam(a,q,r,c,s,6);
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.427*i,.291*j))))-.025;
      block(0,(.824+bottom)/2,0,.855,.824-bottom,.582,0xaa927a);
      block(0,.841,0,.781,.034,.501,d);
      contact(0,0,.86,.59,1.51);
      // Lean coyote, long pointed muzzle, four unevenly braced paws.
      form(-.021,1.324,0,.339,.125,.116,b,10);
      form(-.229,1.363,0,.113,.137,.114,p);
      for(const s of sides){
        const rear=[-.294+s*.044,.887,s*.137],front=[.266+s*.066,.887,.129*s];
        const knee=[-.345,1.095,s*.11],wrist=[.186+s*.041,1.087,s*.104];
        rod([-.236,1.344,s*.059],knee,.066,.036);
        rod(knee,rear,.037,.02);
        rod([.201,1.303,s*.061],wrist,.05,.031);
        rod(wrist,front,.034,.023);
        for(const [x,y,z] of [rear,front]){
          form(x+.013,y,z,.045,.031,.035);
          for(let j=-1;j<2;j++)form(x+.04,y-.009,z+.017*j,.018,.014,.01,l,5);
        }
      }
      rod([.199,1.328,0],[.349,1.301,.027],.11,.101);
      form(.363,1.312,.023,.109,.104,.094,b,9);
      rod([.388,1.302,.02],[.541,1.276,.029],.071,.036);
      form(.535,1.286,.027,.029,.025,.036,d);
      rod([.405,1.25,.029],[.513,1.232,.027],.031,.014);
      for(const s of sides){
        rod([.339,1.376,.021+s*.056],[.276,1.486,.019+s*.119],.045,.005,p);
        form(.418,1.339,.022+.073*s,.019,.015,.009,d);
        form(.421,1.341,.022+.081*s,.007,.007,.004,l,5);
      }
      // Grandmother mask faces back at the rump, below the killdeer.
      form(-.325,1.32,0,.077,.127,.087,p);
      for(const s of sides){
        form(-.392,1.348,s*.036,.008,.01,.029,d);
        rod([-.384,1.381,0],[-.391,1.372,s*.071],.009,.006,l);
      }
      form(-.405,1.306,0,.023,.044,.016,l);
      form(-.396,1.263,0,.007,.007,.036,d);
      form(-.331,1.475,0,.073,.043,.04,p);
      form(-.386,1.519,0,.033,.035,.035,b);
      rod([-.407,1.522,0],[-.478,1.507,.004],.011,.002,d);
      rod([-.3,1.484,0],[-.206,1.499,0],.029,.004,d);
      // Burden basket, the two fish sweeping around it in opposite
      // directions, and the lamprey attached to one flank.
      g.disk(-.036,0,1.414,.36,.114,b,.192,14);
      for(let j=0;j<9;j++)g.disk(-.036,0,1.465+j*.038,.009,.13+.0084*j,p,.13+.0084*j,14);
      g.disk(-.036,0,1.774,.009,.184,d,.184,14);
      for(const s of sides){
        const fish=t=>[s*(.361-.673*t),1.494+.174*t+.024*Math.sin(6*t),
          s*(.098+.115*Math.sin(Math.PI*t))];
        for(let i=0;i<8;i++){
          const girth=t=>.025+.039*Math.sin(Math.PI*t)+.025*(1-t);
          rod(fish(i/8),fish((i+1)/8),girth(i/8),girth((i+1)/8),s>0?p:b);
        }
        form(s*.345,1.502,s*.132,.061,.046,.04);
        form(s*.367,1.515,s*.166,.009,.01,.007,d,5);
        for(const f of sides)rod(fish(1),[-s*.391,1.671+.056*f,.074*s],.027,.013,l);
        rod(fish(.45),[-s*.012,1.463,.246*s],.028,.006,l);
      }
      for(let j=0;j<9;j++){
        const eel=t=>[.158+.017*Math.sin(t*8),1.55-.426*t,.217+.033*Math.sin(5*t)];
        rod(eel(j/9),eel((j+1)/9),.021-j*.001,.02-j*.001,d);
      }
      // Smiling child at the rim, facing the pedestrian aisle.
      form(-.017,1.787,.061,.091,.052,.062);
      form(-.013,1.867,.082,.089,.09,.086,p,10);
      form(-.014,1.904,.067,.094,.063,.085,d,9);
      for(const s of sides){
        form(-.012+s*.081,1.86,.1,.018,.026,.016,l);
        form(-.013+s*.032,1.877,.159,.018,.005,.005,d,5);
        form(-.013+s*.043,1.85,.151,.021,.016,.01,l,6);
      }
      form(-.013,1.861,.168,.012,.013,.011,l);
      for(let i=0;i<6;i++){
        const smile=t=>[-.045+.064*t,1.838-.011*Math.sin(t*Math.PI),.16];
        rod(smile(i/6),smile((i+1)/6),.004,.004,d);
      }
      // Tall split feather with incised vanes, perched and flying birds.
      rod([-.084,1.747,-.095],[-.071,3.138,-.062],.079,.055,d);
      for(const s of sides)for(let i=0;i<18;i++){
        const y=1.965+i*.062;
        rod([-.079,y,-.055],[-.08+s*(.121-.002*i),y+.052,-.061],
          .043,.022,i%3?b:p);
      }
      for(let j=0;j<3;j++)rod([-.09+j*.047,3.034,-.067],
        [-.132+j*.057,3.193-j*.018,-.068],.027,.007);
      rod([-.317,2.392,.025],[.316,2.345,.024],.032,.031,p);
      beam([.312,2.345,-.01],[.312,2.345,.067],.073,b,.073,10);
      beam([.312,2.345,.067],[.312,2.345,.071],.056,0xb19560,.056,10);
      form(-.075,2.467,.067,.152,.061,.056);
      form(.052,2.514,.071,.049,.047,.045);
      rod([.085,2.508,.071],[.178,2.476,.069],.019,.002,d);
      for(const s of sides){
        const tip=[-.231,2.73,.068+s*.176];
        rod([-.099,2.474,.062],tip,.047,.009);
        for(let j=0;j<5;j++)rod([-.121,2.524,.067+s*.048],
          [-.265+.03*j,2.68+.014*j,.061+s*(.128+.021*j)],.02,.004,j%2?p:d);
      }
      beam([-.14,2.869,-.124],[-.14,2.869,-.075],.151,p,.151,13);
      form(.063,2.795,-.021,.106,.047,.041);
      rod([.091,2.797,-.021],[.274,2.704,.021],.036,.005);
      rod([.091,2.804,-.021],[.212,2.923,-.06],.037,.004);
      contact(0,0,.73,.47,3.2,0,1.51);
      break;
    }
    case 'portland-whistlestop':{
      // Broad face from the street. Build the stepped windchest from
      // mitred sheets rather than stacking disconnected floating boxes.
      frame(0,0,1.205);
      const steel=0xb0afaa,trim=0xd9d7cc,grey=0x898b90;
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.83*i,.353*j))))-.026;
      block(0,(low+.06)/2,0,1.66,.06-low,.706,0x635953);
      contact(0,0,1.66,.71,.335);
      const steps=[[.06,.833,.354],[.146,.833,.354],[.174,.791,.313],
        [.193,.794,.315],[.28,.737,.26],[.31,.731,.257],[.338,.682,.222]];
      for(let k=0;k<6;k++){
        const [h,a,b]=steps[k],[y,c,e]=steps[k+1];
        for(const s of sides){
          grid(1,1,(u,v)=>[(u*2-1)*(v?c:a),v?y:h,s*(v?e:b)],k%2?trim:steel);
          grid(1,1,(u,v)=>[s*(v?c:a),v?y:h,(u*2-1)*(v?e:b)],k%2?steel:grey);
        }
      }
      block(0,.338,0,1.364,.012,.444,trim);
      // Flared left bell with a recessed dark mouth.
      for(const [y,h,r,q,c] of [[.344,1.413,.057,.144,steel],[1.757,.087,.144,.189,trim],
        [1.844,.061,.189,.293,steel],[1.905,.019,.293,.294,trim]])
        g.disk(-.49,0,y,h,r,c,q,12);
      g.disk(-.49,0,1.924,.002,.263,0x544e48,.263,12);
      contact(-.49,0,.302,.302,1.92);
      const pipe=(a,b,y,w,Y,W,c)=>{
        for(const s of sides){
          grid(1,1,(u,v)=>[a+(u-.5)*(v?W:w),v?Y:y,b+s*(v?W:w)/2],c);
          grid(1,1,(u,v)=>[a+s*(v?W:w)/2,v?Y:y,b+(u-.5)*(v?W:w)],s===1?grey:trim);
        }
        block(a,Y,b,W,.004,W,c);
      };
      pipe(.019,0,.344,.148,1.368,.245,steel);
      pipe(.02,0,1.368,.02,1.554,.078,trim);
      pipe(.389,-.028,1.028,.204,2.247,.081,steel);
      pipe(.619,.068,.344,.067,.99,.146,steel);
      // A folded hexagonal passage with daylight right through.
      const edge=[[.104,1.002],[.376,1.134],[.681,.991],[.678,.761],
        [.38,.625],[.105,.756]];
      const loop=(i,s,z)=>{
        const [a,y]=edge[i%6];
        return [.386+s*(a-.386),.874+s*(y-.874),z];
      };
      for(let j=0;j<6;j++){
        for(const s of sides)grid(1,1,(u,v)=>loop(j+u,v?.538:1,s*.179),j%2?steel:trim);
        for(const t of [1,.538])grid(1,1,(u,v)=>loop(j+u,t,.358*v-.179),t===1?steel:grey);
      }
      contact(.318,0,.75,.38,1.35);
      contact(.392,0,.21,.21,2.249,0,1.35);
      break;
    }
    case 'portland-daddy-long-legs':{
      frame(0,0,1.205);
      const black=0x28272a,red=0xd33717,green=0x4cb968;
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.398*i,.344*j))))-.028;
      block(0,(low+.165)/2,0,.796,.165-low,.688,0xc6bcb0);
      contact(0,0,.796,.688,.165);
      for(const s of sides){
        const a=.179*s;
        block(a,.18,0,.233,.03,.447,black);
        for(const t of sides){
          g.disk(a,.175*t,.195,.015,.017,0x8c8884,.017,6);
          grid(1,1,(u,v)=>[a+.006*(u-.5),v?.277:.195,v?0:t*.114],0x48484a);
        }
      }
      // Ruled strips through a thin cut-out, with matching paint on the
      // back. Each station contains the two ends of a pattern seam.
      function cut(rows,depth,c){
        const sample=(i,u,z)=>{
          const [x,y,a,b]=rows[i];
          return [x+(a-x)*u,y+(b-y)*u,z];
        };
        for(const s of sides)grid(1,rows.length-1,(u,v)=>
          sample(Math.round(v*(rows.length-1)),u,s*depth),c);
        for(const end of [0,1])grid(1,rows.length-1,(u,v)=>
          sample(Math.round(v*(rows.length-1)),end,(2*u-1)*depth),c);
        for(const k of [0,rows.length-1])grid(1,1,(u,v)=>sample(k,u,(2*v-1)*depth),c);
      }
      cut([[-.274,.194,-.085,.194],[-.287,1.285,-.076,1.285]],.019,black);
      cut([[.087,.194,.271,.194],[.072,1.245,.287,1.245]],.019,black);
      cut([[-.286,1.144,.286,1.144],[-.286,1.433,.289,1.433],
        [-.185,1.446,.188,1.506],[-.18,1.646,.177,1.64]],.02,black);
      cut([[-.183,1.509,-.039,1.638],[-.331,1.965,-.124,2.007],
        [-.463,2.151,-.19,2.129]],.022,green);
      cut([[.066,1.403,.187,1.449],[.094,1.655,.241,1.581],
        [-.043,1.879,.208,1.943],[-.155,2.011,.336,2.078]],.023,green);
      cut([[-.12,2.037,-.178,2.286],[.022,1.998,-.008,2.251],
        [.139,1.926,.137,2.194],[.254,1.821,.248,2.081],[.268,1.821,.27,1.928]],.026,red);
      cut([[-.187,1.885,-.19,1.888],[-.132,1.769,-.081,1.868],
        [-.044,1.677,.068,1.819],[.114,1.586,.24,1.76],[.227,1.567,.224,1.677]],.027,red);
      grid(20,1,(u,v)=>[-.194+.14*Math.cos(u*Math.PI*2),
        1.408+.101*Math.sin(u*Math.PI*2)+.039*Math.cos(u*Math.PI*2),.056*v-.028],red);
      for(const s of sides)grid(20,1,(u,v)=>[-.194+v*.14*Math.cos(u*Math.PI*2),
        1.408+v*(.101*Math.sin(u*Math.PI*2)+.039*Math.cos(u*Math.PI*2)),s*.028],red);
      contact(0,0,.574,.12,1.53);
      contact(-.06,0,.81,.12,2.286,0,1.53);
      break;
    }
    case 'portland-lodge-grass':{
      frame(0,0,-1.935);
      const green=0x41665e,cut=0x52756b,dark=0x28453f;
      const limb=(a,b,r,t,c=green)=>beam(a,b,r,c,t,7);
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*.31,j*.31))))-.02;
      block(0,(low+1.18)/2,0,.62,1.18-low,.62,0x574b46);
      block(0,1.211,0,.373,.062,.338,dark);
      // Successive polygonal cross sections retain the cuts of the wooden original.
      const carve=rows=>{
        const at=(i,u)=>{
          const [x,y,z,r,d]=rows[i],a=u*Math.PI*2;
          return [x+Math.cos(a)*r,y,z+Math.sin(a)*d];
        };
        for(let i=1;i<rows.length;i++)for(let k=0;k<10;k++)
          grid(1,1,(u,v)=>at(i-1+v,(k+u)/10),[cut,green,green,0x385c55][(i+3*k)%4]);
      };
      for(const s of sides){
        block(.093*s,1.271,.032,.105,.058,.214,green,s*.08);
        carve([[.091*s,1.282,0,.042,.053],[.105*s,1.444,-.02,.056,.071],
          [.12*s,1.567,-.03,.074,.086],[.12*s,1.722,.012,.064,.081],
          [.11*s,1.93,0,.107,.128],[.097*s,2.065,-.025,.119,.143],
          [.088*s,2.145,-.017,.084,.102],[.075*s,2.17,0,0,0]]);
        const elbow=[s*.431,2.245,-.014],wrist=[s*.221,2.155,.108];
        limb([s*.162,2.444,0],elbow,.058,.034,cut);
        limb(elbow,wrist,.044,.029);
        limb(wrist,[s*.153,2.155,.127],.034,.031,dark);
        for(let j=0;j<4;j++)limb([s*.17,2.18-j*.014,.133],
          [s*(.094+j*.009),2.16-j*.018,.142],.008,.005,cut);
        limb(wrist,[s*.175,2.203,.102],.011,.007);
        limb([s*.079,2.33,.068],[s*.105,2.305,.158],.076,.024,green);
      }
      carve([[0,1.975,0,0,0],[0,2.062,-.018,.207,.148],[0,2.14,0,.174,.13],
        [0,2.237,0,.138,.094],[0,2.368,0,.173,.118],[0,2.451,0,.219,.085],
        [0,2.495,0,.135,.052],[0,2.496,0,0,0]]);
      // Offset mirrored cones and branching three-headed thistle.
      g.disk(.105,0,2.458,.202,.05,dark,.139,10);
      g.disk(.105,0,2.66,.133,.139,cut,.002,10);
      limb([-.162,2.422,0],[-.168,2.69,0],.026,.019);
      for(const [x,y,k] of [[-.283,2.783,2.607],[-.18,2.92,2.658],[-.063,2.828,2.682]]){
        limb([-.168,k,0],[x,y-.031,0],.018,.011,dark);
        oval(x,y,0,.048,.064,.048,green,0,0,7);
        for(let j=0;j<8;j++){
          const a=j*.785398,dx=Math.cos(a),dz=Math.sin(a);
          limb([x+.03*dx,y+.019,.03*dz],[x+.049*dx,y+.078,.049*dz],.014,.001,cut);
        }
      }
      contact(0,0,.64,.64,3);
      break;
    }
    case 'portland-winter-rider':{
      frame(0,0,1.207);
      const grey=0x919b9d,light=0xb2bbba,shade=0x606b71;
      const rod=(a,b,r,t,c=grey)=>beam(a,b,r,c,t,8);
      const mass=(x,y,z,w,h,d,c=grey)=>oval(x,y,z,w,h,d,c,0,0,9);
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.58*i,.394*j))))-.021;
      block(0,(low+.133)/2,0,1.16,.133-low,.788,0x888582);
      block(0,.471,0,.764,.676,.546,0x746f6c);
      contact(0,0,1.16,.79,1.19);
      // One long spike supports the whole horse. Keep daylight beneath its chest.
      rod([0,.808,0],[.014,1.752,0],.068,.208);
      rod([-.599,1.811,0],[.627,1.795,0],.126,.154,shade);
      mass(-.583,1.769,0,.31,.201,.195);
      mass(.667,1.804,0,.294,.307,.227);
      rod([.65,1.773,0],[.56,1.392,0],.201,.034,shade);
      rod([.689,1.917,0],[.61,2.38,0],.194,.083);
      rod([.597,2.349,0],[.976,2.624,0],.131,.037,light);
      rod([.717,2.321,0],[.987,2.544,0],.084,.024);
      rod([.696,2.387,0],[.968,2.582,0],.027,.015,shade);
      rod([.641,2.297,0],[.369,2.416,0],.094,.018,shade);
      for(const s of sides){
        rod([.62,2.407,.061*s],[.541,2.593,.107*s],.045,.008);
        mass(.751,2.482,.083*s,.039,.028,.02,shade);
        rod([-.416,1.881,.084*s],[-.79,1.777,.153*s],.125,.147,light);
        rod([-.79,1.777,.153*s],[-1.117,1.583,.151*s],.15,.016);
        mass(-.676,1.632,.108*s,.188,.17,.111,shade);
        // Crescents sweep up either flank below a tiny folded rider.
        rod([-.353,1.803,.14*s],[-.131,1.966,.213*s],.086,.105);
        mass(-.094,1.976,.206*s,.142,.162,.06);
        rod([-.116,2.012,.225*s],[.09,1.781,.212*s],.078,.035,light);
        rod([-.01,2.551,.145*s],[.016,2.269,.179*s],.064,.044);
        rod([.016,2.269,.179*s],[.181,2.25,.058*s],.042,.024,light);
      }
      rod([-.594,1.93,0],[-.684,2.061,0],.065,.042);
      rod([-.684,2.061,0],[-.902,2.002,0],.049,.018,light);
      mass(-.026,2.056,0,.149,.145,.19);
      rod([-.031,2.075,0],[.003,2.537,0],.104,.162);
      mass(-.004,2.55,0,.127,.055,.196,light);
      rod([0,2.565,0],[.018,2.795,0],.039,.057,shade);
      mass(.019,2.822,0,.122,.102,.095);
      rod([.048,2.857,0],[-.238,2.779,0],.078,.021);
      mass(.042,2.903,0,.093,.04,.063,light);
      rod([.084,2.811,0],[.153,2.771,0],.039,.013);
      contact(-.065,0,2.18,.61,2.95,0,1.35);
      break;
    }
    case 'portland-kvinneakt':{
      frame(0,0,2.775);
      const b=0x4b3931,h=0x705445,d=0x2b2321,l=0x896953;
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*.474,j*.381))))-.02;
      block(0,(low+.108)/2,0,.948,.108-low,.762,0x958c84);
      grid(4,1,(u,v)=>{
        const i=Math.round(u*4)%4;
        return [(i===1||i===2?1:-1)*(.365-v*.062),.108+.071*v,(i<2?1:-1)*(.282-v*.062)];
      },b);
      block(0,.175,0,.607,.009,.441,h);
      // Bands follow the asymmetric waist and the forward bend of the knees.
      const skin=(rows,n=14)=>grid(n,rows.length-1,(u,v)=>{
        const [x,y,z,w,f]=rows[Math.round(v*(rows.length-1))],a=u*Math.PI*2;
        return [x+w*Math.cos(a),y,z+f*Math.sin(a)];
      },b);
      for(const s of sides){
        const foot=.181*s,hip=.105*s-.038;
        oval(foot,.209,.061,.053,.034,.114,h,0,-.055,8);
        skin([[foot,.205,-.018,.044,.056],[foot,.294,-.017,.036,.041],
          [foot-.012,.453,-.031,.066,.079],[foot-.025,.537,-.011,.067,.077],
          [foot-.045,.658,.041,.061,.067],[foot-.051,.71,.054,.069,.072],
          [hip,.911,.001,.097,.12],[hip,1.035,-.038,.111,.143],
          [hip,1.117,-.041,.105,.133],[hip,1.194,-.018,0,0]],10);
      }
      skin([[-.04,.986,0,0,0],[-.04,1.045,-.037,.174,.149],[-.039,1.136,-.023,.211,.17],
        [-.031,1.219,-.006,.213,.172],[-.026,1.348,.005,.232,.187],
        [-.023,1.482,.011,.225,.157],[-.035,1.588,0,.257,.134],
        [-.044,1.671,0,.198,.122],[-.042,1.733,.064,.085,.07],[-.042,1.76,.071,0,0]]);
      for(const s of sides){
        oval(-.024+s*.105,1.471,.126,.114,.084,.101,b,s*.087,0,9);
        const a=[s*.202-.041,1.586,0],e=[s*.294-.024,1.346,.022],
          w=[s*.372-.014,1.167,-.036+s*.052];
        beam(a,e,.077,b,.049,8);
        beam(e,w,.062,b,.026,8);
        const p=[w[0]+s*.038,1.135,w[2]+.01];
        beam(w,p,.027,h,.029,6);
        for(let i=0;i<4;i++){
          const t=[p[0],p[1]+.014-i*.01,p[2]+i*.009];
          beam(t,[t[0]+s*(.064-i*.006),t[1]-.018-i*.01,t[2]+.011],.008,h,.004,5);
        }
        beam(w,[w[0]+s*.052,1.169,w[2]+.044],.012,b,.006,5);
      }
      // Hood cut away at the face. The far wing sweeps out past the elbow.
      const bands=[[1.106,.39,-.039,.073],[1.213,.457,-.088,.105],
        [1.394,.368,-.078,.141],[1.604,.266,-.057,.188],[1.757,.235,-.023,.25],
        [1.858,.248,-.014,.259],[1.941,.143,-.012,.176],[1.9824,.003,-.015,.003]];
      const fold=(u,v)=>{
        const j=Math.round(v*7),[y,w,z,f]=bands[j];
        const a=(j<3 ? .47 : .29)+(Math.PI*2-2*(j<3 ? .47 : .29))*u;
        const swell=1+.055*Math.cos(6*a);
        return [-.028+w*Math.sin(a)*swell,y-(1-v)*.22*Math.min(0,Math.sin(a)),z+f*Math.cos(a)*swell];
      };
      grid(24,7,fold,b);
      for(const u of [0,.098,.92,1])tube(bands.map((_,j)=>fold(u,j/7)),.008,u===0||u===1?h:d,false,5,12);
      oval(-.031,1.774,.158,.082,.119,.084,d,0,-.12,10);
      for(const s of sides){
        beam([-.03+s*.013,1.804,.224],[-.031+s*.058,1.82,.206],.009,h,.005,5);
        oval(-.031+s*.033,1.79,.217,.017,.004,.005,b,0,0,5);
      }
      beam([-.03,1.81,.213],[-.031,1.754,.242],.009,h,.016,6);
      beam([-.064,1.734,.213],[-.003,1.733,.215],.006,l,.005,6);
      contact(0,0,.95,.77,1.99);
      break;
    }
    case 'portland-allow-me':{
      frame(0,0,2.286);
      const suit=0x302e30,lapel=0x413e3d,skin=0x715748,shine=0x98755b,
        boot=0x211e21,shirt=0xb5aba0,maroon=0x783a40;
      const line=(a,b,r,c,t=r)=>beam(a,b,r,c,t,6);
      const front=grade(.014,.193),rear=grade(-.093,-.269);
      // The trailing shoe rests on its toe. The other foot takes his weight.
      oval(.014,front+.052,.193,.062,.05,.146,boot,0,0,9);
      block(.014,front+.018,.19,.112,.025,.23,boot);
      oval(-.093,rear+.103,-.269,.061,.057,.15,boot,0,.66,9);
      for(const [s,ankle,knee] of [[1,[.014,front+.098,.13],[.057,.524,.163]],
        [-1,[-.093,rear+.174,-.334],[.012,.543,-.079]]]){
        const hip=[s*.083,.914,-.051];
        line(ankle,knee,.081,suit,.079);
        line(knee,hip,.084,suit,.108);
        line(ankle,[ankle[0],ankle[1]+.051,ankle[2]+.006],.086,lapel,.083);
        line([ankle[0],ankle[1]+.04,ankle[2]+.076],[knee[0],knee[1],knee[2]+.081],.005,lapel);
        line([knee[0],knee[1],knee[2]+.081],[hip[0],hip[1],.049],.005,lapel);
      }
      oval(0,.914,-.049,.177,.146,.124,suit,0,0,9);
      line([0,.857,-.066],[.028,1.393,.073],.15,suit,.181);
      oval(.023,1.403,.081,.25,.095,.138,suit,0,0,10);
      // Open jacket tails, notch lapels and a red tie folded over the waistcoat.
      for(const s of sides){
        grid(8,5,(u,v)=>{
          const a=.315+.39*(1-v)**2+u*2.73;
          return [.026*v+s*(.21+.042*(1-v))*Math.sin(a),
            .753+.681*v-.068*Math.sin(a)*(1-v),
            -.104+v*.202+(.175-.028*v)*Math.cos(a)];
        },suit);
        line([.026+s*.121,1.432,.205],[.015+s*.035,1.14,.177],.036,lapel,.011);
        line([.028+s*.059,1.451,.179],[.027+s*.067,1.346,.23],.044,shirt,.004);
        line([s*.124,.984,.063],[s*.194,.977,.009],.011,lapel);
      }
      for(let j=0;j<3;j++)oval(.002,1.118-.081*j,.171-j*.026,.011,.011,.009,boot,0,0,5);
      line([.024,1.413,.241],[.021,1.365,.245],.031,maroon,.016);
      line([.021,1.365,.245],[.008,1.172,.2],.014,maroon,.034);
      line([.008,1.172,.2],[.011,1.123,.188],.034,maroon,.001);
      line([.024,1.411,.119],[.028,1.564,.158],.074,skin,.065);
      oval(.03,1.612,.164,.096,.131,.101,skin,-.075,.08,11);
      oval(.031,1.69,.143,.105,.074,.105,boot,0,0,9);
      for(const s of sides){
        oval(.03+s*.094,1.606,.152,.016,.036,.019,skin,0,0,6);
        line([.03+s*.012,1.646,.257],[.03+s*.063,1.65,.231],.011,boot,.005);
        oval(.03+s*.039,1.629,.255,.016,.006,.006,boot,0,0,5);
        line([.03+s*.067,1.606,.231],[.03+s*.045,1.548,.24],.008,shine,.003);
        for(let j=0;j<4;j++)line([.024,1.752,.168+j*.017],
          [.03+s*.091,1.703-j*.009,.159+j*.013],.009,lapel,.006);
      }
      line([.03,1.638,.255],[.032,1.591,.283],.011,shine,.016);
      line([-.005,1.561,.25],[.067,1.559,.252],.007,boot);
      line([.004,1.552,.25],[.056,1.55,.251],.005,shine);
      const grip=[-.21,1.341,.371],point=[.446,1.534,.518];
      for(const [s,e,p] of [[-1,[-.287,1.127,.147],grip],[1,[.405,1.335,.253],point]]){
        line([.023+s*.195,1.404,.095],e,.078,suit,.063);
        line(e,p,.071,suit,.043);
        const cuff=e.map((q,i)=>q*.216+p[i]*.784);
        line(cuff,p,.05,shirt,.039);
        if(s===1){
          line(cuff,[.441,1.508,.48],.054,boot,.048);
          oval(.445,1.533,.46,.031,.015,.032,shine,0,0,7);
        }
        oval(...p,.044,.052,.048,skin,0,0,7);
      }
      for(let j=0;j<4;j++){
        line([-.236,1.368-j*.019,.398],[-.169,1.364-j*.019,.403],.012,shine,.009);
        const a=[.424+j*.016,1.554-j*.012,.538];
        line(a,[a[0]+.003,a[1]+(j?-.021:.05),j ? .589 : .644],.011,shine,.008);
      }
      line([-.18,1.326,.377],[-.192,1.39,.4],.015,skin);
      line([.417,1.54,.515],[.397,1.594,.555],.016,skin,.009);
      // A hooked handle, eight scalloped panels and exposed underside stays.
      tube([[-.21,1.341,.371],[-.224,1.222,.393],[-.19,1.182,.39],
        [-.142,1.194,.375],[-.139,1.247,.369]],.013,shine,false,6,10);
      line(grip,[-.121,2.0828,.168],.009,lapel);
      const canopy=(a,r)=>[-.125+.565*r*Math.cos(a),2.047-.188*r*r+
        .037*r**4*Math.sin(a*4)**2-.047*r*Math.sin(a),.177+.564*r*Math.sin(a)];
      grid(48,6,(u,v)=>canopy(u*2*Math.PI,v),0x292830);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        tube([0,.33,.67,1].map(r=>canopy(a,r)),.007,lapel,false,5,6);
        line([-.144,1.878,.222],canopy(a,.54),.005,lapel);
      }
      contact(0,-.027,.39,.74,1.77);
      contact(-.125,.177,1.13,1.13,2.083,0,1.8);
      contact(.394,.41,.22,.5,1.62,0,1.26);
      break;
    }
    case 'portland-city-reflections':{
      frame(0,0,1.207);
      const gold=0xb48255,shine=0xd8b47c,black=0x242326,red=0x764931;
      const rod=(a,b,r,t,c)=>beam(a,b,r,c,t,8);
      // Front and rear photos give 80/102 and 79/106 metres between axes.
      // Flush granite ovals follow the pavement rather than hovering over it.
      const shadow=(x,z,w,d,yaw)=>grid(28,4,(u,v)=>{
        const a=u*Math.PI*2,r=w*v*Math.cos(a),s=d*v*Math.sin(a);
        const i=x+r*Math.cos(yaw)+s*Math.sin(yaw),j=z+s*Math.cos(yaw)-r*Math.sin(yaw);
        return [i,grade(i,j)+.008,j];
      },0x535157);
      shadow(.541,-.354,.3302,.7366,-.37);
      shadow(-.539,-.067,.3429,.6096,.88);
      const X=.383,Y=grade(X,0)+.008;
      const P=(x,y,z)=>[X+x,Y+y,z];
      const cast=(x,y,z,w,h,d,c,lean=0,pitch=0)=>oval(...P(x,y,z),w,h,d,c,lean,pitch,9);
      cast(0,.043,.071,.065,.045,.152,shine);
      for(let i=0;i<5;i++)cast(-.044+i*.023,.034,.208-.005*i,.012,.018,.024-i*.002,gold);
      const body=[[.048,.054,.057],[.909,.151,.123],[1.047,.168,.125],
        [1.173,.116,.101],[1.335,.137,.108],[1.534,.191,.141],
        [1.622,.193,.128],[1.693,.087,.071],[1.738,.057,.062]];
      const surface=(i,u)=>{
        const [y,w,d]=body[i],a=u*2*Math.PI;
        return P(Math.sin(a)*w,y,Math.cos(a)*d);
      };
      for(let i=0;i<body.length-1;i++)for(let j=0;j<20;j++){
        const patch=i===0?(j<4||j>12):i<3?(j>1&&j<6):i===5?(j>11):false;
        grid(1,1,(u,v)=>surface(i+v,(j+u)/20),patch?black:gold);
      }
      for(const s of sides){
        cast(.183*s,1.586,0,.081,.089,.104,black);
        cast(.083*s,1.498,.103,.073,.061,.049,gold);
        const a=P(.204*s,1.58,0),b=P(.236*s,1.364,s*.055),
          c=P(.169*s,1.193,s*.09),hand=P(.081*s,1.117,s*.112);
        rod(a,b,.061,.042,s===1 ? black:gold);
        rod(b,c,.043,.029,s===1?shine:black);
        rod(c,hand,.031,.023,gold);
        for(let j=0;j<4;j++)rod(P((.087+j*.009)*s,1.121-j*.007,s*.11),
          P((.038+j*.013)*s,1.072-j*.006,s*.124),.006,.004,shine);
      }
      tube([P(-.145,1.183,.019),P(-.088,1.291,.087),P(.052,1.318,.105),
        P(.133,1.26,.04)],.007,red,false,5,10);
      tube([P(-.167,1.558,-.061),P(-.066,1.434,-.111),P(.078,1.307,-.09),
        P(.117,1.21,-.029)],.006,black,false,5,9);
      rod(P(0,1.672,0),P(0,1.811,0),.052,.066,shine);
      cast(0,1.894,.008,.117,.149,.122,gold);
      cast(0,1.979,-.021,.121,.081,.12,black);
      cast(.041,2.051,-.08,.055,.132,.071,black,.24,-.27);
      cast(-.064,1.85,.095,.043,.053,.019,black,.41);
      for(const s of sides){
        cast(s*.049,1.917,.117,.028,.007,.009,black);
        cast(s*.11,1.883,.006,.019,.035,.027,shine);
      }
      rod(P(0,1.94,.12),P(0,1.878,.15),.009,.017,shine);
      cast(0,1.848,.128,.032,.008,.008,black);
      contact(X,0,.49,.28,Y+2.185);
      // Seated dog with head cocked up toward the standing figure.
      const D=(x,y,z)=>[-.383+x,grade(-.383+x,z)+.008+y,z];
      const dog=(x,y,z,w,h,d,c,l=0,p=0)=>oval(...D(x,y,z),w,h,d,c,l,p,8);
      dog(-.043,.154,-.042,.134,.152,.177,gold);
      dog(-.01,.34,.021,.131,.216,.146,black,-.19,.24);
      rod(D(.024,.444,.054),D(.065,.675,.116),.121,.064,shine);
      dog(.058,.666,.119,.096,.099,.099,gold);
      rod(D(.087,.671,.158),D(.181,.767,.201),.068,.039,shine);
      dog(.182,.773,.206,.039,.031,.037,black);
      dog(-.043,.755,.112,.11,.073,.041,black,-.51);
      dog(.119,.639,.177,.041,.086,.032,black,.46);
      dog(.074,.72,.197,.009,.01,.009,black);
      for(const s of sides){
        const paw=D(.102*s+.047,.048,.244-s*.029);
        rod(D(.082*s,.425,.091),D(.091*s+.017,.219,.16),.045,.031,black);
        rod(D(.091*s+.017,.219,.16),paw,.033,.022,gold);
        oval(...paw,.034,.041,.059,shine,0,0,7);
        dog(.087*s-.031,.127,-.076,.069,.117,.11,s===1?black:gold);
      }
      tube([D(-.066,.099,-.152),D(-.094,.051,-.27),D(-.098,.059,-.326),
        D(-.065,.083,-.364)],.036,black,false,6,8);
      contact(-.383,-.027,.39,.734,D(0,.84,0)[1]);
      break;
    }
    case 'portland-floribunda':{
      frame(0,0,-1.935);
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*.485,j*.557))))-.015;
      block(0,(.653+low)/2,0,.97,.653-low,1.114,0x79685f);
      block(0,.659,0,.97,.012,1.114,0x918177);
      // The two families of ribs turn in opposite senses and meet at
      // a scalloped equator. Flatten the globe to leave room for the knot.
      const bronze=0x393331,light=0x514945,shadow=0x282727;
      for(const s of sides){
        const surface=(u,v)=>{
          const a=u*Math.PI*2,p=v*Math.PI*.5;
          const turn=a+.83*v;
          const flute=.5+.5*Math.cos(28*a);
          const y=.884+s*(.219*Math.sin(p)+.007*flute*Math.sin(2*p));
          const r=(.277+.02145*flute)*Math.cos(p);
          return [r*Math.sin(turn),y,r*Math.cos(turn)];
        };
        for(let j=0;j<112;j++)grid(1,12,(u,v)=>surface((j+u)/112,v),
          [light,bronze,shadow,bronze][j%4]);
      }
      // Rolled fan on top, its grooves run across the short axis.
      oval(.006,1.145,0,.098,.087,.075,bronze,-.23,0,12);
      for(let j=-3;j<=3;j++){
        const z=j*.021,r=.097*Math.sqrt(1-(z/.085)**2);
        grid(24,4,(u,v)=>{
          const a=u*Math.PI*2,b=r+.007*Math.sin(v*Math.PI);
          return [.004+b*Math.cos(a)+z*.3,1.145+b*Math.sin(a),z+.021*(v-.5)];
        },j%2?bronze:light);
      }
      contact(0,0,.97,1.114,1.2492);
      break;
    }
    case 'portland-puzzle-tower':{
      frame(0,0,-1.935);
      const metal=0xaba6a3,lit=0xc5c1bd,dull=0x8f8b89;
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*.276,j*.268))))-.023;
      // Five silhouettes from the transit guide. Hand-set facet tones
      // stand in for reflected pavement and the hammered steel grain.
      const sheet=(left,right,base,top,z,c)=>{
        for(let j=0;j<5;j++)for(let k=0;k<5;k++){
          const face=(u,v)=>[left+(right-left)*(j+u)/5,base+(top-base)*(k+v)/5,
            z+Math.sign(z)*(.001+.002*Math.sin(11*(j+u)+7*(k+v)))];
          grid(1,1,face,[c,c,0xb4aeaa,c,0xa29d99,c,0xada9a5][(j*9+k*3+j*k)%7]);
        }
      };
      block(0,(low+.436)/2,0,.552,.436-low,.536,dull);
      block(.018,.613,0,.36,.354,.369,metal);
      block(.009,1.18,.012,.278,.78,.263,lit);
      block(.009,1.48,.012,.28,.194,.265,0x967d73);
      for(const s of sides){
        sheet(-.276,.276,.005,.434,s*.269,0x989390);
        sheet(-.162,.198,.437,.789,s*.185,metal);
        sheet(-.13,.148,.793,1.38,.012+s*.132,lit);
      }
      // Left return and stepped lintel. On the reverse the overhang
      // extends beyond the shoulder, leaving the notch in silhouette.
      block(-.026,1.884,-.012,.324,.64,.371,metal);
      block(-.093,2.291,-.012,.519,.177,.371,lit);
      for(const s of sides){
        sheet(-.188,.136,1.577,2.201,-.012+s*.186,metal);
        sheet(-.352,.166,2.205,2.378,-.012+s*.186,lit);
      }
      // The right cheek narrows toward the stem on both faces.
      const corner=(i,t)=>[i%3===0 ? .112 : .175+.168*t,1.563+.665*t,
        (i<2?1:-1)*(.111+.069*t)];
      for(let i=0;i<4;i++)grid(1,1,(u,v)=>corner((i+u)%4,v),[lit,dull,metal,dull][i]);
      for(const t of [0,1])grid(1,1,(u,v)=>corner(v?3-u:u,t),t?lit:dull);
      contact(0,0,.56,.54,2.38);
      break;
    }
    case 'portland-bike-library':{
      frame(0,0,-2.51);
      const stone=0x81776e,iron=0x393a3c,brass=0xc69536,leaf=0xe4bb5d;
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.754*i,.754*j))))-.035;
      g.disk(0,0,low,.28-low,1.0668,stone,1.0668,28);
      g.disk(0,0,.28,.57,.924,0x766d67,.924,28);
      g.disk(0,0,.85,.049,.924,stone,.9,28);
      g.disk(0,0,.899,3.752,.095,iron,.067,10);
      contact(0,0,2.14,2.14,3.21);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        const loop=[0,.2,.5,.8,1].map(t=>{
          const r=.81+.09*Math.sin(t*Math.PI);
          return [Math.sin(a+t*.13)*r,.894+.105*Math.sin(t*Math.PI),Math.cos(a+t*.13)*r];
        });
        tube(loop,.015,iron,false,5,5);
      }
      const helix=Array.from({length:33},(_,i)=>{
        const r=.655-i*.017;
        return [r*Math.sin(i*.45),.946+i*.078,r*Math.cos(i*.45)];
      });
      tube(helix,.025,iron,false,6,46);
      for(let j=0;j<32;j+=4)beam([0,helix[j][1],0],helix[j],.02,iron,.02,5);
      // Banana saddle, raised bars and a smaller front wheel on the gold bike.
      // The changing lending stack below is represented by five small frames.
      const bike=(a,r,h,tilt,size,ink,top=false)=>{
        const pt=(x,y,z=0)=>{
          const i=size*(x*Math.cos(tilt)-y*Math.sin(tilt));
          const j=r+z*size;
          return [i*Math.cos(a)+j*Math.sin(a),h+size*(x*Math.sin(tilt)+y*Math.cos(tilt)),j*Math.cos(a)-i*Math.sin(a)];
        };
        const strut=(p,q,w=.014,c=ink)=>beam(pt(...p),pt(...q),size*w,c,size*w,5);
        if(!top){
          const hub=pt(-.057,.049);
          beam([0,hub[1],0],hub,.018,iron,.018,5);
        }
        const trim=top?leaf:0x9d9c95;
        for(const [x,y,rad] of [[-.39,0,.191],[.408,-.033,.159]]){
          const rim=(u,v)=>{
            const b=2*Math.PI*u,t=v*2*Math.PI,R=rad+.022*Math.cos(t);
            return pt(x+R*Math.cos(b),y+R*Math.sin(b),.023*Math.sin(t));
          };
          grid(top?20:12,5,rim,top?brass:0x25262a);
          for(let j=0;j<(top?6:3);j++){
            const t=j*Math.PI/(top?6:3),dx=rad*Math.cos(t),dy=rad*Math.sin(t);
            strut([x-dx,y-dy],[x+dx,y+dy],.004,trim);
          }
          strut([x,y,-.043],[x,y,.043],.022,trim);
        }
        const pedal=[-.057,.049],seat=[-.16,.291],fork=[.24,.27];
        for(const [p,q] of [[[ -.39,0],pedal],[[-.39,0],seat],[seat,pedal],
          [pedal,[.249,.212]],[seat,fork],[fork,[.408,-.033]],[fork,[.207,.368]]])strut(p,q);
        strut([.207,.368],[.29,.509],.011,trim);
        strut([.29,.509,-.21],[.29,.509,.21],.015,trim);
        for(const s of sides)strut([.29,.509,.21*s],[.207,.509,.21*s],.02,top?brass:iron);
        strut(seat,[-.185,.402],.012,trim);
        strut([-.39,0],[-.442,.461],.009,trim);
        strut([-.442,.461],[-.103,.394],.036,top?brass:iron);
        strut([-.057,.049,-.054],[-.057,.049,.055],.054,trim);
        strut([-.057,.049,.055],[-.156,.006,.055],.009,trim);
      };
      bike(0,0,4.6526,0,1,brass,true);
      bike(.19,.838,1.138,-.26,.88,0x4b5c8a);
      bike(1.81,.703,1.308,.64,.87,0x884334);
      bike(3.46,.543,1.631,-.81,.9,0x546a66);
      bike(5.12,.452,1.889,.46,.84,0x8f8b89);
      bike(6.94,.297,2.346,1.01,.82,0x692e39);
      break;
    }
    case 'portland-sacajawea':{
      frame(0,0,-1.22);
      const bronze=0x46443e,edge=0x716d60,deep=0x2d302d,moss=0x9e997d;
      // Irregular boulder. Hard planes at the broken lower corner, sloping crown.
      const rings=[[.66,.548,-.009,0],[.684,.57,.01,.248],[.602,.591,-.06,.567],
        [.772,.606,.023,.766],[.721,.56,-.014,1.186],[.642,.479,-.075,1.562],
        [.402,.354,-.027,1.81]];
      const rock=(i,j)=>{
        const [w,d,shift,y]=rings[i],a=j%13*2*Math.PI/13;
        const f=1+.074*Math.sin(3*a+i*2)+.064*Math.cos(5*a-i);
        const x=w*f*Math.sin(a)+shift,z=d*f*Math.cos(a);
        return [x,i===0?grade(x,z)-.047:y+(i<6 ? .095*Math.cos(i+3*a):0),z];
      };
      for(let i=0;i<6;i++)for(let j=0;j<13;j++)
        grid(1,1,(u,v)=>rock(i+v,j+u),[moss,0xaea58c,0xb7b098,0x928d77,0xaba68c][(i+2*j)%5]);
      grid(13,1,(u,v)=>v?[0,1.81,0]:rock(6,Math.round(u*13)),moss);
      contact(0,0,1.48,1.17,3.946);
      const base=1.81,P=(x,y,z)=>[x,base+y,z];
      const part=(x,y,z,w,h,d,c=bronze,l=0,p=0,n=8)=>oval(...P(x,y,z),w,h,d,c,l,p,n);
      const rod=(a,b,r,t,c=bronze)=>beam(P(...a),P(...b),r,c,t,7);
      const seam=(a,w=.009,c=edge)=>tube(a.map(p=>P(...p)),w,c,false,5,a.length+3);
      part(0,.046,0,.407,.064,.351,bronze,0,0,11);
      for(const s of sides){
        const foot=[s*.135,.108,s*.158];
        part(...foot,.073,.068,.145,bronze,.04,s*.11);
        rod(foot,[s*.122,.56,s*.13],.061,.098);
        for(let j=0;j<4;j++)part(s*.134,.171+.034*j,s*.158,.071,.024,.074,edge);
      }
      // Uneven hem around the forward shin. Folds continue down the back.
      const cloth=(u,v)=>{
        const a=u*Math.PI*2,pleat=.017*Math.cos(13*a+v*2)+.012*Math.sin(7*a-3*v);
        const r=.164+.12*(1-v)**2+pleat;
        return [Math.sin(a)*r-.047*(1-v),.261+.925*v+.11*(1-v)*Math.sin(3*a+.7),
          Math.cos(a)*(r+.036*(1-v))];
      };
      grid(52,9,cloth,bronze);
      for(let j=0;j<34;j++){
        const [x,y,z]=cloth(j/34,0);
        rod([x,y,z],[x+.011,y-.052-.026*Math.cos(j),z-.01],.009,.003,j%3?bronze:edge);
      }
      part(0,1.238,0,.196,.338,.156,bronze,-.1,.1);
      // Baby leans over the left shoulder. The sling cuts across the chest.
      part(.188,1.414,-.184,.166,.251,.168,deep,.16,-.24);
      part(.213,1.628,-.167,.089,.104,.091,bronze,.17,.16);
      part(.233,1.675,-.199,.084,.069,.077,deep);
      part(.177,1.614,-.084,.014,.013,.019,edge);
      part(.156,1.635,-.098,.013,.005,.007,deep);
      part(.201,1.64,-.079,.014,.005,.007,deep);
      rod([.219,1.534,-.121],[.11,1.531,.018],.035,.023,edge);
      part(.103,1.532,.024,.031,.024,.025,edge);
      for(let j=0;j<5;j++){
        const t=.036*j;
        seam([[.287,1.562-t,-.224],[.267,1.505-t,.005],[.159,1.451-t,.149],
          [-.08,1.374-t,.159],[-.191,1.29-t,.002],[-.07,1.344-t,-.172],
          [.222,1.464-t,-.298],[.287,1.562-t,-.224]],.032,j===0?edge:bronze);
      }
      rod([.186,1.397,.029],[.297,1.078,.032],.101,.068);
      rod([.297,1.078,.032],[.294,.831,.103],.072,.042);
      part(.292,.804,.123,.051,.078,.055);
      for(let j=0;j<4;j++)rod([.267+.015*j,.796,.16],[.263+.014*j,.745,.135],.009,.006,edge);
      rod([0,1.44,.042],[-.019,1.633,.062],.089,.066);
      part(-.027,1.729,.065,.105,.142,.112,bronze,-.14,-.22,11);
      part(-.009,1.791,.024,.114,.104,.121,deep);
      for(const s of sides){
        part(-.054+s*.041,1.746,.163,.023,.005,.008,deep,-.08);
        rod([-.053+s*.018,1.76,.175],[-.051+s*.077,1.767,.128],.009,.005,edge);
        seam([[0,1.883,.063],[.088*s,1.835,.106],[.108*s,1.709,.052],
          [.119*s,1.577,-.008],[.158*s,1.438,-.065]],.027,deep);
      }
      rod([-.057,1.753,.164],[-.078,1.712,.195],.013,.016,edge);
      rod([-.093,1.679,.166],[-.039,1.68,.173],.006,.007,edge);
      // Raised open hand beyond the fringed sleeve.
      rod([-.12,1.432,.066],[-.353,1.705,.232],.115,.064);
      rod([-.353,1.705,.232],[-.537,1.983,.373],.069,.035);
      rod([-.537,1.983,.373],[-.594,2.047,.416],.036,.032,edge);
      for(let j=0;j<4;j++)rod([-.58-.01*j,2.043,.401+.012*j],
        [-.658-.004*j,2.125-.007*Math.abs(j-1),.429+.013*j],.01,.006,edge);
      rod([-.562,2.012,.407],[-.565,2.068,.466],.014,.008);
      for(let j=0;j<15;j++){
        const t=j/14;
        seam([[-.158-.185*t,1.456+.228*t,.132+.084*t],
          [-.234-.135*t,1.368+.147*t,.098+.088*t],
          [-.24-.142*t,1.138+.202*t+.044*Math.sin(j*4),.055+.13*t]],.016,j%4?bronze:edge);
      }
      break;
    }
    case 'portland-araminta':{
      frame(0,0,.51);
      const rim=0x433d36,base=0x605950;
      const low=Math.min(0,grade(.375,0),grade(-.375,0),grade(0,.375),grade(0,-.375))-.019;
      g.disk(0,0,low,.824-low,.381,base,.334,18);
      g.disk(0,0,.024,.017,.38,rim,.38,18);
      g.disk(0,0,.814,.053,.348,rim,.351,12);
      // Narrowing tiers, with the glass seams on successive courses staggered.
      // Warm reflection colors are baked in. There is no simulated light source.
      const rings=[.865,1.365,1.85,2.318,2.766,3.194,3.601,3.988,
        4.35,4.685,4.997,5.278,5.527,5.742,5.915,6.032];
      const radius=y=>.341-.0598*(y-.865);
      const glass=[0xb87842,0xd9a359,0xc5865a,0xd6b571,0xd88c76,0xd3a163,0xcea963];
      for(let k=0;k<rings.length-1;k++){
        const y=rings[k],h=rings[k+1]-y,r=radius(y);
        const n=k<9?8:6,band=k<11 ? .029:.019;
        g.disk(0,0,y,band,r+.009,rim,r+.008,16);
        for(let j=0;j<n;j++){
          const at=(u,v)=>{
            const a=(j+u+(k%2)*.5)*Math.PI*2/n,q=y+h*v;
            return [Math.sin(a)*radius(q),q,Math.cos(a)*radius(q)];
          };
          grid(3,1,at,glass[(j*5+3*k)%7]);
          beam(at(0,0),at(0,1),k<8 ? .009:.005,rim,k<8 ? .008:.004,5);
          grid(1,1,(u,v)=>at(.14+.052*u,.12+.83*v),0xe2b97a);
        }
      }
      g.disk(0,0,6.032,.02,.04,rim,.039,10);
      g.disk(0,0,6.052,.044,.035,0xe7bd72,.007,8);
      contact(0,0,.762,.762,6.096);
      break;
    }
    case 'portland-lovejoy-fountain':{
      frame(0,0,0);
      // Survey outline in east/south metres, rounded to decimetres.
      // Split at the fall so the west pool can sit above the east pool.
      const shelf=(p,y,top,wall,base=null)=>{
        const contour=p.map(([a,b])=>new T.Vector2(a,b));
        for(const f of T.ShapeUtils.triangulateShape(contour,[])){
          g.face(f.reverse().map(i=>[p[i][0],y,p[i][1]]),top);
        }
        p.forEach(([a,b],i)=>{
          const [c,d]=p[(i+1)%p.length];
          g.face([[a,y,b],[c,y,d],[c,base??Math.min(y-.03,grade(c,d)-.05),d],
            [a,base??Math.min(y-.03,grade(a,b)-.05),b]],wall);
        });
      };
      const concrete=0xa99b87,shadow=0x736859,foam=0xd3e3df;
      const lower=[[-1.9,-5.5],[-2.1,-4.4],[-2.9,-4.3],[-3.4,-6.1],[-4.2,-6.3],
        [-4.9,2.8],[-1.6,6],[-2.5,7.9],[-.4,8.1],[2.4,4.4],[4.3,4.7],[4.7,4.7],
        [5.4,5.1],[4.9,6.3],[4.7,7.5],[8.9,6.1],[15.6,7],[17.8,3],[19.7,-1],
        [15.6,-6.6],[13.6,-7.3],[8.4,-7],[4.9,-5.7],[4.9,-4.9],[3.5,-4.5],[1.5,-4]];
      shelf(lower,.085,0x648385,shadow);
      const high=[[-4.3,-11.3],[-13.5,-11.7],[-17.3,-1.8],[-9.8,5.7],[-7.7,4.7],
        [-7.2,3.7],[-4.9,2.8],[-4.2,-6.3]];
      shelf(high,3.25,concrete,0x958973);
      shelf(high.map(([a,b])=>[-10+(a+10)*.945,-3+(b+3)*.955]),3.29,0x537878,shadow,3.23);
      const stones=[
        [[1.8,-3.7],[4.8,-4.5],[5,-3.6],[2.6,-3.1]],
        [[2.9,-2.9],[5.2,-3.4],[5.7,-2.5],[3,-2.1]],
        [[3,-1.9],[6,-2.2],[6.2,-1.3],[3.1,-.9]],
        [[3.1,-.5],[5.2,-.9],[6.3,-.9],[6.9,.5],[5.3,.3],[3.2,.6]],
        [[3.2,1],[5.3,.6],[7,1],[7.2,2.3],[5.5,1.6],[3.2,1.7]],
        [[6.9,2.6],[5.4,1.9],[3.1,2.1],[2.8,3.1],[5.5,3.1],[6.3,3.6]],
        [[2.7,3.4],[5.3,3.4],[6.1,4],[5.6,4.8],[4.7,4.4],[2.5,4.1]]
      ];
      for(const p of stones)shelf(p,.215,0xc6b79d,shadow);
      // Separate flights interrupt the sheet at different depths.
      for(const [z,w,n,run,rise] of [[-5.15,2,7,2.4,1.33],[-3.37,1.56,13,4.54,3.17],
        [-1.47,2.24,14,5.38,3.17],[.44,1.58,11,4.8,2.58],[1.96,1.46,9,3.7,1.78]]){
        const lip=-4.54-.077*(z+1.75);
        for(let j=0;j<n;j++){
          const a=lip+run*(1-j/n),y=.1+rise*(j+1)/n;
          const foot=Math.min(grade(a,z),0)-.06;
          block(a-run/n/2-.06,(y+foot)/2,z,run/n+.12,y-foot,w,j%3?concrete:0x978973);
          block(a-.03,y-.038,z,.062,.075,w+.009,shadow);
          if(rise>2){
            const b=z-w*.39;
            grid(8,2,(u,v)=>[a+.035+.04*Math.sin(v*Math.PI),y+.023-v*(rise/n+.02),b+u*w*.78],0x94b9bb);
            block(a-run/n/2,y+.011,z,run/n+.08,.022,w*.78,0xacc7c5);
            for(let k=0;k<5;k++)beam([a+.045,y+.024,b+w*.15*k],[a+.078,y-rise/n,b+w*.15*k+.04],.023,foam,.042,5);
          }
        }
        if(rise<3)grid(6,1,(u,v)=>[lip-.32+.38*v,3.29-v*(3.18-rise),z+w*(u-.5)*.75],0xbad4d0);
      }
      for(const [a,b,w,d,h] of [[-10,-3,11,12,3.29],[-9,-9,9,5,3.29],[-2,-1.7,5.6,9,3.29],
        [2,0,5,8,.25],[11,0,13,12,.24],[18,-1,2,5,.22],[-.5,5.3,3,4,.23]])contact(a,b,w,d,h);
      break;
    }
    case 'portland-keller-fountain':{
      // Local +X faces the auditorium. Horizontal limits from the two OSM
      // rings in street axes. Vertical breaks inferred from visitors at lip.
      frame(0,0,-.365);
      const stone=0xa08c76,dark=0x725c49,edge=0xc3ac8d,pool=0x537779;
      function ledge(l,r,b,d,y,col,wet=false){
        const bottom=Math.min(0,grade(l,b),grade(r,b),grade(l,d),grade(r,d))-.085;
        block((l+r)/2,(bottom+y)/2,(b+d)/2,r-l,y-bottom,d-b,col);
        if(wet)block((l+r)/2,y+.012,(b+d)/2,r-l-.14,.024,d-b-.14,pool);
        contact((l+r)/2,(b+d)/2,r-l,d-b,y+.025);
      }
      ledge(-.6,11.32,-3.94,5.91,.09,stone,true);
      ledge(2,2.39,-10.4,-6.1,.083,dark,true);
      ledge(.8,2.12,-6.1,-4,.097,dark,true);
      ledge(-13,-.6,-2,6.3,5.46,stone,true);
      ledge(-15.86,-13,3.38,5.57,5.3,dark,true);
      ledge(-10.18,-3.61,-11.82,-6.4,5.41,stone,true);
      ledge(-7.53,-3.61,-6.4,-2,5.35,dark,true);
      ledge(-4.42,.85,6.3,11.56,4.88,dark,true);
      ledge(-12.89,-4.42,6.3,9.36,5.42,stone,true);
      // Thick wet lips, open curtains and a broken line of white water.
      function spill(a,b,d,top,low){
        const w=d-b;
        block(a,top-.044,(b+d)/2,.115,.092,w,0x957056);
        const sheet=(u,v)=>[a+.07+.19*Math.sqrt(v)+.037*Math.sin(23*u+4*v),
          top+.024-(top-low)*v,b+w*u];
        grid(14,5,sheet,0x93afb2);
        for(let j=0;j<14;j++){
          const u=(j+.35)/14;
          grid(1,5,(s,v)=>{
            const p=sheet(u+s*(.009+.013*v),v);
            p[0]+=.043;return p;
          },j%3?0xc1d1d0:0xe6eeeb);
          const reach=.29+.13*Math.sin(j*4);
          g.face([[a+.13,low+.04,b+w*u-w/20],[a+.18,low+.115,b+w*u],
            [a+.13,low+.04,b+w*u+w/20],[a+.33+reach,low+.035,b+w*u]],0xd5e5e0);
        }
      }
      // Stepped headrace, looking along the upper pools.
      for(const [l,r,b,d,h] of [[-12.8,-10.2,-1.8,2.8,5.92],[-10.2,-7,-1.8,1.2,5.7],
        [-9.8,-6.8,-11.6,-8.65,5.77],[-8,-4.8,2.6,6.28,5.72],[-10,-6,6.36,8.3,5.66]]){
        ledge(l,r,b,d,h,stone,true);
        spill(r,b+.3,d-.28,h,5.49);
      }
      // Deep projecting piers divide the front into unequal bays.
      for(const [l,r,b,d,h] of [[-3.61,2,-10.4,-6.1,4.65],[-3.61,.8,-6.1,-4,5.24],
        [-3.61,2.16,-4,-2,3.73],[-.6,.42,-2,.54,5.32],
        [-.6,1,.54,2.15,4.18],[-.6,.65,2.15,4.66,5.13],[-.6,.96,4.66,6.3,4.56]]){
        ledge(l,r,b,d,h,dark,true);
        for(let i=0;i<9;i++)block(r+.009,h/2,b+(i+.5)*(d-b)/9,.024,h,(d-b)/9-.017,i%3?stone:dark);
        spill(r,b+.14,d-.17,h,.12);
        block(r-.18,h+.05,b+.035,.62,.1,.12,edge);
      }
      for(const [l,r,b,d,h] of [[1.13,3.68,-.25,3.54,.34],[3,6.22,-3.06,-.32,.38],
        [6.31,8.27,-2.92,-1.29,.29],[3.76,6.94,-.18,4.9,.39],[7.04,10.12,-1.05,3.01,.32]]){
        ledge(l+.19,r-.19,b+.16,d-.16,h-.13,dark);
        block((l+r)/2,h-.065,(b+d)/2,r-l,.13,d-b,0xc6bca9);
        block((l+r)/2,h+.002,(b+d)/2,.015,.005,d-b,stone);
      }
      break;
    }
    case 'portland-friendship-circle':{
      frame(0,0,0);
      const steel=0xbec6c6,deep=0x737d84,light=0xe1ded3,lip=0xb4a795;
      // Concentric concrete seating courses around an open planting bed.
      for(const [r,inner,y] of [[4.84,4.27,.23],[4.29,3.69,.46],[3.71,3.24,.68]]){
        const ring=(u,rad,h)=>[rad*Math.cos(2*Math.PI*u),h,rad*Math.sin(2*Math.PI*u)];
        grid(40,1,(u,v)=>ring(u,inner+(r-inner)*v,y),lip);
        for(const q of [r,inner])grid(40,1,(u,v)=>{
          const [a,,b]=ring(u,q,0);
          return [a,y+(Math.min(0,grade(a,b))-.06-y)*v,b];
        },q===r?0x91877b:0x6f6455);
      }
      for(let i=0;i<16;i++){
        const t=i*Math.PI/8;
        contact(2.45*Math.cos(t),2.45*Math.sin(t),4.86,1.02,.68,-t);
      }
      // Folded square sections. Each face catches a different value.
      function shaft(a,b,levels){
        const corner=([y,r],i)=>[a+r*Math.cos(.62+i*Math.PI/2),y,b+r*Math.sin(.62+i*Math.PI/2)];
        for(let j=1;j<levels.length;j++){
          const lo=levels[j-1],hi=levels[j];
          for(let i=0;i<4;i++)g.face([corner(lo,i),corner(hi,i),corner(hi,i+1),corner(lo,i+1)],
            (hi[1]>lo[1]?[deep,0x929b9b,steel,0x838e93]:[steel,light,0xa1aaab,0xd0d5d0])[i]);
        }
        g.face([3,2,1,0].map(i=>corner(levels[levels.length-1],i)),light);
      }
      const base=.69;
      // Summer aerial feet near pixels (76,158) and (99,174).
      const a=-2.73,b=-3.25,c=-1.54,d=-2.42;
      const diamonds=[[base,.75],[base+1.52,.28],[base+3.94,.28]];
      for(let i=0;i<4;i++)diamonds.push([base+4.36+.84*i,.548],[base+4.78+.84*i,.28]);
      shaft(a,b,diamonds);
      const foot=grade(c,d)-.045;
      block(c,(base+foot)/2,d,1.63,base-foot,1.55,lip,-.62);
      shaft(c,d,[[base,.49],[base+.38,.49],[base+.72,.64],[base+4.48,.49],
        [base+4.78,.39],[base+5.01,.22],[base+6.7056,.16]]);
      for(let i=0;i<7;i++){
        const h=base+5.13+i*.244;
        block(c,h,d,1.06,.108,.66,steel,-.62);
        block(c,h-.046,d,1.071,.022,.672,deep,-.62);
        block(c,h+.049,d,1.072,.012,.672,light,-.62);
      }
      const seat=Math.min(0,grade(a,b))-.04;
      block(a,(base+seat)/2,b,1.34,base-seat,1.28,lip,-.62);
      contact(a,b,1.34,1.28,8.01,-.62);
      contact(c,d,1.63,1.55,7.4,-.62);
      break;
    }
    case 'portland-contact-ii':{
      frame(0,0,-1.41);
      const red=0xc52e1e,lit=0xe74a2a,cut=0x891e16;
      const foot=Math.min(0,...Array.from({length:12},(_,i)=>grade(1.84*Math.cos(i*Math.PI/6),1.84*Math.sin(i*Math.PI/6))))-.027;
      g.disk(0,0,foot,.043-foot,1.85,0xbab6ad,1.85,36);
      contact(0,0,3.7,3.7,.045);
      // Two sails start on opposite sides of the hoop. One has a
      // concave cut, the other curls back on itself under a convex crown.
      const sail=(u,v,s)=>{
        const t=u*Math.PI/2;
        if(s<0)return [-1.217+1.06*Math.sin(t),.085+2.03*v*(1-Math.cos(t)),.115-.815*Math.cos(t)];
        const h=2.0916*Math.cos(t);
        return [.162+1.054*Math.sin(t),.085+h*v,.753-1.42*Math.cos(t)+.52*v*Math.sin(2*t)];
      };
      for(const s of sides){
        grid(18,6,(u,v)=>sail(u,v,s),s<0?lit:red);
        grid(18,6,(u,v)=>{
          const p=sail(1-u,v,s);p[2]-=.021;return p;
        },s<0?red:lit);
        for(const k of [0,1])grid(18,1,(u,v)=>{
          const p=sail(u,k,s);p[2]-=.021*v;return p;
        },cut);
        const tip=s<0?1:0;
        grid(1,1,(u,v)=>{const p=sail(tip,v,s);p[2]-=.021*u;return p;},cut);
        for(const t of [.12,.88]){
          const [a,,b]=sail(t,0,s);
          block(a,.067,b,.122,.047,.118,cut);
          g.disk(a,b,.09,.018,.021,0x883124,.02,6);
        }
      }
      const ring=(u,r,z)=>[r*Math.cos(2*Math.PI*u),.84+r*Math.sin(2*Math.PI*u),z];
      for(const r of [.746,.694])grid(36,1,(u,v)=>ring(u,r,.019+.121*v),r>.7?red:cut);
      for(const z of [.019,.14])grid(36,1,(u,v)=>ring(u,.694+.052*v,z),lit);
      block(0,.083,.079,.16,.079,.122,red);
      contact(-.67,-.3,1.12,.91,2.13);
      contact(.68,0,1.1,1.53,2.18);
      contact(0,.08,1.5,.16,1.59);
      break;
    }
    case 'portland-echo-gate':{
      // The seam in the folded sheet runs up the crown. The hollow
      // throat projects toward the viewer on the river side.
      frame(0,0,-.187);
      const copper=0x96674c,shade=0x533d36,edge=0xc1916b;
      const west=grade(-1.24,.76)-.035,east=grade(1.22,.34)-.035;
      const outline=[
        [-1.12,west,-1.37,west],[-1.19,.45,-1.37,.45],[-1.22,1.18,-1.37,1.18],
        [-1.17,1.86,-1.37,1.86],[-1.01,2.43,-1.37,2.43],[-.78,2.89,-1.37,3.9624],
        [-.48,3.2,-.72,3.9624],[-.29,3.31,-.29,3.9624],[.13,3.43,.13,3.9624],
        [.58,3.39,.58,3.9624],[.94,3.09,1.37,3.9624],[1.08,2.64,1.37,2.64],
        [1.10,1.85,1.37,1.85],[1.09,.62,1.37,.62],[1.03,east,1.37,east]
      ];
      const fold=a=>-.70+(a<-.29?1.38: .68)*Math.abs(a+.29);
      const at=(i,q,r=0)=>{
        const [a,h]=outline[i],s=Math.sin(Math.PI*i/14);
        const dz=(.37+.54*Math.max(0,1-i/7)+.66*Math.exp(-((i-2)**2)/5))*q;
        return [a+(a-.02)*r,h+(h-1.45)*r*s,fold(a)-dz];
      };
      for(let i=0;i<14;i++){
        const outer=k=>[outline[k][2],outline[k][3],fold(outline[k][2])];
        const panel=[at(i,0),at(i+1,0),outer(i+1),outer(i)];
        g.face(panel,copper);
        g.face(panel.map(([a,y,b])=>[a,y,b+.035]).reverse(),0x805641);
        beam(outer(i),outer(i+1),.022,edge,.022,5);
        for(let j=0;j<9;j++){
          const p=(k,l)=>at(k,l/9,l%2?-.054:0);
          g.face([p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],j%2?shade:0x725346);
          if(j%2)beam(p(i,j),p(i+1,j),.013,0xaa8063,.013,5);
        }
      }
      for(const k of [0,14]){
        const [a,y,b]=at(k,0);
        for(const s of sides)beam([a,y+.32,b-.08],[a+s*.094,y+.04,b-.25],.034,shade,.065,6);
        contact(a<0?-1.23:1.21,b-.23,.4,a<0?1.2:.72,3.9624);
      }
      contact(0,-.39,2.25,1.36,3.9624,0,2.47);
      break;
    }
    case 'portland-alluvial-wall':{
      // East retaining wall. Local X runs downstream to upstream.
      frame(0,0,-1.49);
      const rust=[0x755136,0x634632,0x95663c,0x805634,0x514031];
      // Fold narrow, irregular strips around a dark edge. The branches
      // lie forward of the long courses, with gaps all the way through.
      function strip(n,sample,c){
        let prev;
        for(let i=0;i<=n;i++){
          const [a,h,b,dx,dy]=sample(i/n);
          const p=[[a-dx,h-dy,b],[a+dx,h+dy,b],[a+dx,h+dy,b-.042],[a-dx,h-dy,b-.042]];
          if(prev){
            for(let k=0;k<4;k++){
              const j=(k+1)%4;
              g.face([prev[k],p[k],p[j],prev[j]],[c,0xb08757,0x493b2e,0x382d27][k]);
            }
          }else g.face(p,0x513829);
          prev=p;
        }
        g.face(prev.slice().reverse(),0x91714e);
      }
      for(let i=0;i<12;i++){
        const a=[-.96,-1.04,-1.14,-.88,-1.07,-1.4,-1.46,-1.6,-1.72,-1.8,-1.94,-2.0574][i];
        const end=[1.87,1.67,1.89,2.04,1.79,1.4,1.79,1.59,2.0574,1.74,1.66,1.91][i];
        strip(15,u=>{
          const x=a+u*(end-a),bow=Math.sin(u*5+i*.38);
          const h=.074+i*.077+.044*bow+.02*Math.sin(19*u+i)+.36*(1-u)**4*(i/11)**2+.26*u**4*(i>6?-.42:.5);
          return [x,h,-.09+.039*Math.cos(11*u+i)+.016*(i%3),0,.029+.007*bow];
        },rust[i%5]);
      }
      for(let j=0;j<8;j++){
        const start=.54+j*.109,root=grade(start+.17*Math.sin(j*.17)+.074*Math.sin(j),.087);
        strip(19,u=>{
          const x=start-(2.05-.093*j)*u+.17*Math.sin(6.1*u+j*.17)+.074*Math.sin(12*u+j);
          const h=root*(1-u)+u*[1.79,2.01,1.93,2.072,1.73,1.96,1.84,1.91][j];
          return [x,h,.082+.043*Math.sin(u*9+j)+.012*j,.038+.011*Math.cos(10*u+j),.018];
        },rust[(j+2)%5]);
      }
      for(let j=0;j<11;j++){
        const a=-.84+j*.208,h=.18+.073*(j%8);
        oval(a,h,.029,.058,.035,.042,0x9e7947,.22*j,0,6);
        beam([a,h,.05],[a+.03,h+.022,.073],.015,0x654932,.011,5);
      }
      contact(0,.012,4.115,.46,2.09);
      break;
    }
    case 'portland-streetcar-stop':{
      // The opening follows Broadway. Coordinates trace the fan of ribs
      // on the winter orthophoto relative to the mapped artwork node.
      frame(0,0,0);
      const rim=0x493931,inside=[0xd75924,0xe88427,0xf4ae24,0xa8321e,0xf7c334];
      const skin=[0x786055,0xbca999,0x846b58,0xa58571,0x605650,0xd1c8b9];
      const feet=[[-2.58,3.12],[-1.24,3.13],[.12,2.93],[1.23,2.45],[2.19,1.77],
        [3.03,.96],[3.61,-.07],[3.75,-1.32],[3.68,-2.49],[3.5,-3.68],[3.12,-4.97]];
      const hub=[-.74,.05];
      for(const [i,[a,b]] of feet.entries()){
        const angle=Math.atan2(b-hub[1],a-hub[0]),co=Math.cos(angle),si=Math.sin(angle);
        const length=Math.hypot(a-hub[0],b-hub[1]),end=i===0||i===10;
        const w=end ? .62:.38,base=grade(a,b)-.028;
        const levels=[[length,base,w],[length-.03,1.1,w],[length-.18,1.86,w*.94],
          [length-(end ? .75:.52),2.43+.19*Math.sin(i*.33),w*.92],
          [length*.52,3.13+.27*Math.sin(i*.32),.245],[length*.26,4.12,.136],[.32,4.52,.049]];
        const corner=(k,s,d)=>{
          const [r,y,l]=levels[k];
          return [hub[0]+(r+d)*co-s*l*si,y,hub[1]+(r+d)*si+s*l*co];
        };
        for(let k=0;k<6;k++){
          for(const d of [-.043,.043]){
            const p=corner(k,-1,d),q=corner(k,1,d),r=corner(k+1,1,d),t=corner(k+1,-1,d);
            const palette=d<0?inside:skin,n=palette.length;
            g.face([p,q,r],palette[(i*7+k*3)%n]);
            g.face([p,r,t],palette[(i*7+k*3+2)%n]);
            if(d<0)beam(p,r,.012,rim,.012,4);
            beam(p,q,.016,rim,.016,4);
          }
          for(const s of sides){
            const p=corner(k,s,-.043),q=corner(k+1,s,-.043);
            g.face([p,q,corner(k+1,s,.043),corner(k,s,.043)],0x9e4026);
            beam(p,q,.022,rim,.022,5);
          }
        }
        contact(a-.07*co,b-.07*si,2*w+.06,.38,2.26,Math.PI/2-angle);
      }
      // Open oculus with a narrow metal collar.
      for(let j=0;j<20;j++){
        const p=k=>[hub[0]+.32*Math.cos(k*Math.PI/10),4.52,hub[1]+.32*Math.sin(k*Math.PI/10)];
        beam(p(j),p(j+1),.041,0x813528,.041,6);
      }
      // Two short panelled seats turn with the inner wall.
      for(const [a,b,yaw] of [[2.51,-1.42,1.53],[1.44,.66,.81]]){
        frame(a,b,yaw);
        block(0,.25,0,1.39,.45,.45,rim);
        for(let j=0;j<4;j++)block(.345*(j-1.5),.256,-.23,.331,.39,.025,inside[j]);
        block(0,.475,0,1.43,.064,.49,0x735445);
        contact(0,0,1.45,.51,.51);
        frame(0,0,0);
      }
      break;
    }
    case 'portland-interlocking-forms':{
      frame(0,0,1.212);
      const pale=0xc4b7aa,limestone=0xbeb1a4,shadow=0xaa9d92;
      // Rounded rectangular horizontal sections. The high shoulders
      // narrow to a neck where the circular tenon comes through.
      function ashlar(rows,c){
        let prior;
        for(const [h,a,b,w,d,e] of rows){
          const ring=[];
          for(let j=0;j<20;j++){
            const theta=j*Math.PI/10,soft=v=>Math.sign(v)*Math.abs(v)**e;
            const u=a+w*soft(Math.cos(theta)),v=b+d*soft(Math.sin(theta));
            ring.push([u,h===null?grade(u,v)-.025:h,v]);
          }
          if(prior){
            for(let j=0;j<20;j++){
              const k=(j+1)%20;
              g.face([prior[j],ring[j],ring[k],prior[k]],c);
            }
          }else g.face(ring,c);
          prior=ring;
        }
        g.face(prior.slice().reverse(),c);
      }
      ashlar([[null,-2.17,0,.57,.56,.55],[.09,-2.17,0,.573,.56,.54],
        [.39,-2.16,0,.544,.53,.57],[.64,-2.12,0,.50,.48,.58],[.81,-2.11,0,.441,.43,.55]],limestone);
      // Long top stone has a humped left end and squared right joint.
      const profile=[[-2.57,.766],[-2.60,1.025],[-2.56,1.26],[-2.46,1.426],
        [-2.33,1.507],[-2.18,1.524],[-2.03,1.49],[-1.84,1.424],[-1.55,1.391],
        [.061,1.38],[.061,.81],[-1.61,.794]];
      for(const s of sides)g.face(profile.map(([a,h])=>[a,h,.431*s]),pale);
      for(let j=0;j<profile.length;j++){
        const [a,h]=profile[j],[b,t]=profile[(j+1)%profile.length];
        g.face([[a,h,-.431],[a,h,.431],[b,t,.431],[b,t,-.431]],j>9?shadow:pale);
      }
      beam([-2.08,.806,-.46],[-2.08,.806,.655],.236,limestone,.236,18);
      beam([-2.08,.806,.654],[-2.08,.806,.672],.236,pale,.218,18);
      ashlar([[null,.54,0,.47,.55,.31],[.09,.54,0,.49,.58,.32],[.28,.52,0,.506,.61,.39],
        [.57,.49,0,.488,.57,.39],[.75,.34,0,.343,.494,.3],[.815,.29,0,.237,.442,.15],
        [1.38,.29,0,.23,.433,.14]],limestone);
      ashlar([[null,1.86,-.31,.767,.6,.22],[.52,1.86,-.31,.766,.6,.24],
        [.79,1.86,-.31,.724,.59,.32],[.902,1.91,-.31,.61,.577,.35],
        [.97,2.01,-.31,.45,.55,.42],[1.004,2.1,-.31,.26,.52,.42]],shadow);
      ashlar([[null,2.344,.595,.398,.314,.46],[.147,2.344,.595,.399,.319,.47],
        [.56,2.316,.58,.347,.31,.46],[.78,2.283,.57,.315,.30,.46],
        [.91,2.28,.57,.334,.318,.51],[.986,2.28,.57,.301,.29,.57],
        [1.042,2.28,.57,.221,.245,.58],[1.06,2.28,.57,.127,.185,.61]],pale);
      contact(-2.17,.04,1.15,1.25,1.524);
      contact(-.83,0,1.56,.9,1.39,0,.765);
      contact(.527,0,1.05,1.22,1.38);
      contact(1.86,-.31,1.54,1.2,1.01);
      contact(2.34,.59,.81,.65,1.06);
      break;
    }
    case 'portland-little-prince':{
      // Crown lies on its side. The wide band faces the plaza, the
      // hollow, tapering points flare away across the planting.
      frame(0,0,-1.01);
      const patina=[0x5b9187,0x619f93,0x739f8d,0x498679,0x62998d];
      const level=grade(0,-.32),metal=0x91b7a4;
      function polar(t,r,z){
        const a=r*Math.cos(t),h=level+1.807+r*Math.sin(t);
        return [a,h,z+.08*a];
      }
      const sectors=10,step=2*Math.PI/sectors;
      for(let n=0;n<sectors;n++){
        const theta=Math.PI/2+step*n;
        const upper=Math.sin(theta),lift=Math.max(0,upper);
        const reach=upper<-.45?1.56:2.22+.29*lift;
        const base=(t,v,d)=>polar(t,1.96+d+.035*Math.cos(3*t),-.92+.81*v);
        for(let j=0;j<5;j++){
          const t=theta+step*(j/5-.5),u=t+step/5;
          for(const d of [0,-.145]){
            g.face([base(t,0,d),base(u,0,d),base(u,1,d),base(t,1,d)],d<0?0x345f59:patina[n%5]);
          }
          for(const v of [0,1])g.face([base(t,v,0),base(u,v,0),base(u,v,-.145),base(t,v,-.145)],metal);
        }
        // Inside and outside sheets meet at a thin bright cutting edge.
        function leaf(v,s,d){
          const t=theta+s*step*.5*(1-v)**1.65;
          const spread=upper<-.45?.12:1.19+.48*lift;
          const r=1.96+spread*v*v+.035*Math.cos(3*t)+d*(1-.91*v);
          const p=polar(t,r,-.11+reach*v);
          if(upper<-.45)p[1]=Math.max(p[1],grade(p[0],p[2])-.045);
          return p;
        }
        for(let j=0;j<9;j++){
          const v=j/9,w=(j+1)/9;
          for(const s of sides){
            for(const d of [0,-.145]){
              g.face([leaf(v,s,d),leaf(v,0,d),leaf(w,0,d),leaf(w,s,d)],
                d<0?0x345d53:patina[(n+(s>0?1:0))%5]);
            }
            g.face([leaf(v,s,0),leaf(w,s,0),leaf(w,s,-.145),leaf(v,s,-.145)],metal);
          }
        }
      }
      contact(0,-.51,1.96,1.13,.63);
      contact(0,.41,2.99,2.25,.53);
      for(const s of sides)contact(1.76*s,-.03,.78,2.29,3.28);
      contact(0,.15,3.22,2.68,5.472,0,3.25);
      break;
    }
    case 'portland-mimir':{
      frame(0,0,-Math.PI/2);
      const dark=0x302e29,bronze=0x514e46,rub=0x888070,cut=0x211f1b;
      // Tapered exposed aggregate pedestal with a recessed bronze tablet.
      const plinth=(s,h)=>[[-s,h,-s],[s,h,-s],[s,h,s],[-s,h,s]];
      const lower=plinth(.371,-.055),upper=plinth(.259,1.85);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        lower[j][1]=grade(lower[j][0],lower[j][2])-.035;
        lower[k][1]=grade(lower[k][0],lower[k][2])-.035;
        g.face([lower[j],lower[k],upper[k],upper[j]],0xa59581);
      }
      g.face(upper,0x908575);
      for(let i=0;i<130;i++){
        const h=.07+1.73*((i*73)%131)/131,a=((i*37)%129/129-.5)*(.685-.106*h);
        if(Math.abs(a)<.22&&h>.84&&h<1.17)continue;
        const z=.369-.059*h;
        g.face([[a-.012,h,z+.003],[a+.013,h+.007,z+.003],[a,h+.021,z+.003]],i%2?0x7d7266:0xbeaf96);
      }
      block(0,1.006,.317,.406,.258,.027,dark,0,0,-.059);
      for(let row=0;row<7;row++){
        let prev;
        for(let j=0;j<=16;j++){
          const a=-.188+j*.0235,h=.915+row*.03+.011*Math.sin(.53*j+row*.52);
          const p=[a,h,.334-.059*(h-1)];
          if(prev)beam(prev,p,.0038,rub,.0038,4);
          prev=p;
        }
      }
      for(const [a,h,s] of [[-.104,1.045,-1],[.045,1.057,1],[.118,.974,-1],[-.055,.943,1]]){
        beam([a,h,.341],[a+s*.026,h+.046,.339],.006,bronze,.006,4);
        beam([a+s*.026,h+.046,.339],[a+s*.047,h+.035,.339],.006,bronze,.006,4);
      }
      // The neck sweeps back. The jaw and angular nose point up.
      oval(0,1.88,-.014,.343,.104,.25,bronze,0,0,12);
      oval(0,2.014,-.071,.153,.227,.147,dark,0,-.29,12);
      for(const s of sides){
        beam([0,2.065,-.065],[s*.322,1.87,.027],.129,bronze,.088,9);
        for(let i=0;i<4;i++)beam([s*.06,1.895+i*.039,.176-i*.031],
          [s*(.279-i*.04),1.884+i*.044,.133-i*.027],.013,rub,.011,5);
      }
      oval(0,2.323,-.045,.214,.235,.199,bronze,0,.27,16);
      oval(0,2.27,.127,.195,.142,.237,bronze,0,-.18,14);
      oval(0,2.29,.305,.083,.069,.095,rub,0,0,10);
      beam([0,2.39,.13],[0,2.475,.271],.061,bronze,.022,8);
      beam([-.046,2.359,.266],[.046,2.359,.266],.012,cut,.012,5);
      for(const s of sides){
        oval(s*.153,2.386,.119,.063,.04,.051,cut,0,0,9);
        oval(s*.157,2.388,.127,.056,.033,.046,rub,0,0,9);
        beam([s*.061,2.465,.188],[s*.21,2.417,.033],.032,bronze,.018,7);
        beam([s*.204,2.382,.049],[s*.19,2.33,.12],.011,dark,.008,5);
      }
      // Undulating crest over the brows, with individual squared peaks.
      for(let j=0;j<32;j++){
        const crest=(k,top,r)=>{
          const t=k*Math.PI/16;
          return [r*Math.sin(t),top?2.545+.073*Math.cos(t*6):2.424+.025*Math.cos(t),r*Math.cos(t)-.045];
        };
        for(const r of [.216,.187])g.face([crest(j,0,r),crest(j+1,0,r),crest(j+1,1,r),crest(j,1,r)],bronze);
        beam(crest(j,1,.21),crest(j+1,1,.21),.009,rub,.009,4);
      }
      contact(0,0,.78,.8,2.63);
      break;
    }
    case 'portland-terra-incognita':{
      // The two pale roofs are about 100 pixels apart on the city
      // winter tile at 5.23 cm per pixel. Local X heads nearly south.
      frame(0,0,-1.62);
      const bark=[0x46382d,0x302620,0x584132,0x413027,0x392d28];
      const stone=[0xb3a898,0x998f83,0xc6bbaa,0x888075,0xaba497,0x726e64];
      const iron=0x383633;
      for(const pier of [-5.22,0,5.22]){
        block(pier,1.32,0,2.12,2.64,2.12,0x31271e);
        for(let j=0;j<8;j++)for(let i=0;i<8;i++){
          const a=pier+(i-3.5)*.327,b=(j-3.5)*.327;
          const m=i*17+j*23+Math.round((pier+5.22)*10);
          const edge=i===0||j===0||i===7||j===7;
          const foot=edge?grade(a,b)-.08:2.41;
          const h=2.72+.077*Math.sin(2.07*m);
          if(edge)beam([a,foot,b],[a,h-.21,b],.17,bark[m%5],.165,6);
          beam([a,h-.22,b],[a+.015*Math.cos(m),h,b],.17,0x795a3e,.024,4);
        }
        contact(pier,0,2.65,2.65,2.8);
      }
      for(const s of sides){
        const a=s*2.61;
        block(a,2.618,0,2.95,.178,2.42,iron);
        for(let j=0;j<5;j++){
          const y=2.69+j*.524;
          const cuts=j%2?[-1.34,-.58,.37,1.34]:[-1.34,-.82,.04,.83,1.34];
          for(let k=1;k<cuts.length;k++){
            const mid=(cuts[k-1]+cuts[k])*.5;
            const w=cuts[k]-cuts[k-1];
            const seed=j*11+k*7+s;
            block(a+mid,y+.257,0,w-.013,.51,2.62+.067*Math.cos(seed),stone[seed%6],.013*Math.sin(seed));
            for(const face of sides){
              const z=face*(1.319+.033*Math.cos(seed));
              g.face([[a+mid-.35*w,y+.14,z],[a+mid+.24*w,y+.075,z],
                [a+mid+.41*w,y+.26,z],[a+mid-.15*w,y+.37,z]],stone[(seed+1)%6]);
            }
          }
        }
        for(const side of sides){
          for(const d of [-.94,0,.94]){
            block(a+d,3.972,side*1.362,.029,2.62,.029,iron);
            block(a+side*1.354,3.972,d,.031,2.62,.028,iron);
          }
          for(const y of [2.71,4.24,5.278]){
            block(a,y,side*1.37,2.74,.031,.028,iron);
            block(a+side*1.37,y,0,.028,.031,2.74,iron);
          }
        }
        contact(a,0,2.77,2.78,5.31,0,2.525);
      }
      break;
    }
    case 'portland-uroboros':{
      // The plaque faces the path. Heights scaled from the full RACC elevation.
      frame(0,0,-2.78);
      const h=1.49,edge=t=>.705+.014*Math.sin(7*t)+.009*Math.cos(13*t);
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2;
        grid(4,3,(u,v)=>{
          const w=.344-.054*v,l=(2*u-1)*w;
          const dx=l*Math.cos(a)+w*Math.sin(a),dz=w*Math.cos(a)-l*Math.sin(a);
          return [dx,.79*v+(1-v)*(grade(dx,dz)-.055),dz];
        },0x827d71);
      }
      block(0,.774,0,.58,.032,.58,0x92887c);
      block(0,.488,.316,.237,.144,.019,0x897e64,0,0,-.067);
      block(0,.488,.327,.213,.12,.007,0x494639,0,0,-.067);
      for(let j=0;j<4;j++)block(0,.52-j*.019,.331+j*.0013,j===0?.094:.157,.005,.004,0xb6aa89);
      // Sweep an annular section. A small bevel catches light at the bore.
      const section=[[.171,.129],[.184,.15],[0,.15],[0,-.138],[-.018,-.159],[.188,-.159],[.171,-.14],[.171,.129]];
      for(let j=0;j<7;j++){
        grid(52,1,(u,v)=>{
          const t=-u*2*Math.PI,[r,z]=section[j+v],rad=r>0?r:edge(t)+r;
          return [rad*Math.cos(t),h+rad*Math.sin(t),z];
        },[0xb19d89,0x866e60,0x90796b,0xb09b8c,0xa99384,0xb59e8b,0x806e63][j]);
      }
      // Broken diagonal courses, with the inner opening left clear.
      const a=.51,c=Math.cos(a),s=Math.sin(a);
      for(let j=-6;j<=6;j++)for(let i=-4;i<=4;i++){
        const u=i*.189+(j%2)*.094,v=j*.107;
        if(Math.hypot(u,v)>.686||Math.hypot(Math.max(0,Math.abs(u)-.091),Math.max(0,Math.abs(v)-.05))<.183)continue;
        const k=(i*7+j*11+110)%5,d=[.038,.075,.059,.097,.052][k];
        block(u*c-v*s,h+u*s+v*c,.145+d/2,.182,.1,d,[0x977763,0xa88776,0x826958,0x937e68,0xaf9078][k],0,a);
      }
      contact(0,0,.7,.7,.8);
      contact(0,.04,1.46,.45,2.22,0,.78);
      break;
    }
    case 'portland-intersection':{
      // Local +z follows the platform southeast. Profile in metres, foot to head.
      frame(0,0,.895);
      const profile=[[-.072,-.077],[.072,-.077],[.072,-.062],[.011,-.044],[.011,.014],[.035,.028],[.035,.068],[-.035,.068],[-.035,.028],[-.011,.014],[-.011,-.044],[-.072,-.062]];
      const rail=(a,b,t,knots,r)=>{
        const c=Math.cos(t),s=Math.sin(t);
        const at=(u,h,d=0)=>[a+c*u-s*d,h,b+s*u+c*d];
        const lerp=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
        const toward=(p,q)=>lerp(p,q,Math.min(.43,r/Math.hypot(p[0]-q[0],p[1]-q[1])));
        const path=[];
        for(let i=0;i<knots.length;i++){
          const p=knots[i];
          if(i===0||i===knots.length-1){
            const [u,,v]=at(...p);
            path.push([p[0],grade(u,v)-.065]);
          }else{
            const l=toward(p,knots[i-1]),m=toward(p,knots[i+1]);
            for(let j=0;j<=5;j++){
              const f=j/5;
              path.push(lerp(lerp(l,p,f),lerp(p,m,f),f));
            }
          }
        }
        const rings=path.map(([x,y],i)=>{
          const l=path[Math.max(i-1,0)],m=path[Math.min(i+1,path.length-1)];
          const angle=Math.atan2(m[1]-l[1],m[0]-l[0]);
          return profile.map(([d,h])=>at(x-h*Math.sin(angle),y+h*Math.cos(angle),d));
        });
        for(let k=0;k<12;k++)grid(path.length-1,1,(u,v)=>rings[Math.round(u*(path.length-1))][(k+v)%12],
          [0x713a24,0x995631,0xa46139,0x7b3c24,0x925132,0x9e5e3c,0xbf8252,0x985537,0x8e502d,0x773b25,0x9e5c39,0x864326][k]);
      };
      // Two continuous bent lengths. The narrow loop stands above the broad one.
      rail(0,.12,.11,[[-.44,0],[-.44,3.8],[-1.13,4.25],[-1.13,6.32],[1.03,6.32],[1.03,4.57],[.37,4.09],[.37,0]],.34);
      rail(.015,0,1.42,[[-.53,0],[-.53,3.27],[.96,3.93],[.96,5.65],[.23,6.06],[.23,6.97],[-.91,6.97],[-.91,4.83],[.52,4.24],[.52,0]],.285);
      contact(0,0,1.1,1.24,3.36);
      contact(0,0,2.47,2.15,7.05,0,3.36);
      // Low companion rails on the same strip of pavers. Separate foot grades.
      const seat=grade(0,5.82);
      rail(-.31,5.82,Math.PI/2,[[-1.51,0],[-1.41,.51+seat],[-.55,.51+seat],[-.32,.27+seat],[.33,.27+seat],[.61,.52+seat],[1.43,.52+seat],[1.52,0]],.155);
      rail(.32,5.82,Math.PI/2,[[-1.51,0],[-1.41,.51+seat],[-.76,.51+seat],[-.55,.93+seat],[.48,.93+seat],[.7,.51+seat],[1.42,.51+seat],[1.52,0]],.17);
      for(let j=0;j<5;j++)block(-.025,seat+.441,5.82+(j-2)*.111,.59,.053,.104,j%2?0x8b5435:0xa16844);
      for(const dz of sides)block(0,seat+.37,5.82+dz*.197,.68,.092,.048,0x50362b);
      contact(0,5.82,.84,3.19,seat+1.02);
      break;
    }
    case 'portland-trio':{
      // TriMet's three folded forms, west to east. The tops fan out over
      // narrower footprints. Positions scaled from the city roof silhouettes.
      const weather=0xa04e23,edge=0xd88a45;
      const panel=(a,b,c,d,color)=>{
        grid(2,3,(u,v)=>a.map((n,i)=>(n*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v),color);
        beam(a,d,.014,edge,.014,5);
        beam(b,c,.014,weather,.014,5);
      };
      const fold=(x,z,h,angle,foot,cap)=>{
        frame(x,z,angle);
        const bottom=foot.map(([u,v])=>[u,grade(u,v)-.035,v]);
        const top=cap.map(([u,v,r])=>[u,h+r,v]);
        for(let i=0;i<3;i++){
          const [l,r,p,q]=[bottom[i],bottom[i+1],top[i+1],top[i]];
          panel(l,r,p,q,[0xbc612c,0xc6c9c4,0x914221][i]);
          beam(q,p,.018,edge,.018,5);
        }
        panel(top[3],top[2],top[1],top[0],0xdddcd1);
        const seam=top.map((p,i)=>p.map((v,j)=>v*.87+bottom[i][j]*.13));
        beam(seam[1],seam[2],.008,0x747578,.008,4);
        contact(0,0,.81,.88,h+.13);
      };
      fold(-.89,-.07,3.85,.05,
        [[-.36,.3],[-.34,-.25],[.33,-.25],[.39,.31]],
        [[-.56,.33,.12],[-.19,-.51,.02],[.22,-.5,-.06],[.48,.18,-.2]]);
      fold(.01,-.12,3.59,-.69,
        [[-.24,.42],[-.15,-.37],[.19,-.36],[.28,.23]],
        [[-.39,.47,-.04],[-.15,-.56,.02],[.22,-.64,.12],[.32,.34,.07]]);
      fold(1.36,.08,3.23,-.08,
        [[-.64,.56],[-.29,-.21],[.36,-.25],[.43,.47]],
        [[-.4,.49,.05],[-.35,-.48,.05],[.31,-.48,.03],[.43,.53,.02]]);
      frame();
      contact(.85,.46,.32,.39,1.2);
      // Two contrasting bands of river rock in the work's own trapezoidal bed.
      const bed=(u,v)=>{
        const z=-1.14+2.78*v,x=-1.88-.52*v+u*(4.13+.83*v);
        return [x,grade(x,z)+.024,z];
      };
      grid(12,9,(u,v)=>bed(u,1-v),0x74402a);
      grid(4,10,(u,v)=>{
        const p=bed(.68+.23*(1-v)+u*.076,1-v);
        p[1]+=.013;
        return p;
      },0xb1afa4);
      for(let j=0;j<24;j++)for(let i=0;i<3;i++){
        const v=(j+.45+.17*Math.sin(i+j))/24;
        const [px,y,pz]=bed(.68+.23*v+.025*(i+.5),v);
        oval(px,y+.026,pz,.056,.033,.067,[0xd1cdc0,0x959893,0xb6b4a9][(i+j)%3],0,0,5);
      }
      break;
    }
    case 'portland-holon':{
      frame(0,0,-.58);
      const bricks=[0x624632,0x866047,0x72513c,0x553d33,0x76604a];
      const foot=Math.min(...sides.flatMap(a=>sides.map(b=>grade(a*.42,b*.22))))-.04;
      block(0,(foot+.54)/2,0,.823,.54-foot,.41,0x948471);
      for(let k=0;k<4;k++)for(let j=0;j<4;j++)for(const s of sides){
        block((j-1.5)*.21,.04+k*.08,s*.11,.201,.073,.208,bricks[(j+2*k+s+5)%5]);
      }
      for(let j=0;j<10;j++)for(const s of sides)
        block((j-4.5)*.084,.433,s*.11,.078,.219,.208,bricks[(3*j+s+5)%5]);
      block(0,.435,.22,.304,.208,.019,0x8c7856);
      block(0,.435,.232,.276,.181,.01,0x372f29);
      for(let j=0;j<7;j++)block(0,.49-j*.018,.239,j%3?.213:.144,.004,.003,0xa89168);
      // Rounded outer cheeks and a shallow scoop in the sill.
      const pale=0xd1cdc2;
      block(0,.632,0,.47,.18,.265,pale);
      grid(18,1,(u,v)=>[(u-.5)*.226,.722+.031*(2*u-1)**4,.1325-.265*v],pale);
      for(const s of sides){
        for(const [y,h,c] of [[.542,.209,pale],[.754,.756,0xd7d3ca]]){
          block(.174*s,y+h/2,0,.124,h,.265,c);
          g.disk(.236*s,0,y,h,.132,c,.132,18);
        }
        block(s*.23,1.512,0,.23,.006,.247,0x867e73);
      }
      // The crosspiece turns through the crown and curls down behind the opening.
      g.disk(0,0,1.507,.009,.129,0x948f85,.129,18);
      grid(24,14,(u,v)=>{
        const t=u*2*Math.PI,a=v*Math.PI/2;
        return [.368*Math.cos(t)*Math.cos(a),1.515+.222*Math.sin(a),.135*Math.sin(t)*Math.cos(a)];
      },0xd5d1c7);
      grid(18,1,(u,v)=>[(v-.5)*.157,1.515+.265*Math.sin(Math.PI*u),.205*Math.cos(Math.PI*u)],0xe2ddd3);
      for(const s of sides)grid(18,1,(u,v)=>[s*.0785,1.515+.265*v*Math.sin(Math.PI*u),.205*v*Math.cos(Math.PI*u)],0xcac5bb);
      block(0,1.364,-.123,.157,.303,.163,0xc6c1b7);
      block(0,1.238,-.048,.157,.051,.151,0xc6c1b7);
      grid(12,1,(u,v)=>[(v-.5)*.157,1.263-.151*Math.sin(u*Math.PI/2),-.054-.151*Math.cos(u*Math.PI/2)],0xc6c1b7);
      for(const s of sides)grid(12,1,(u,v)=>[s*.0785,1.263-.151*v*Math.sin(u*Math.PI/2),-.054-.151*v*Math.cos(u*Math.PI/2)],0xbcb7ae);
      block(0,1.188,-.013,.157,.152,.082,0xc6c1b7);
      contact(0,0,.85,.49,1.78);
      break;
    }
    case 'portland-leland-1':{
      // East is the tall pair in the view from the lower walk.
      const oxide=0x764738,dark=0x482f27,lip=0x362423;
      function steel(a,b,w,d,y,h,c){
        const low=y===0?Math.min(grade(a-w/2,b),grade(a+w/2,b),0)-.075:y;
        block(a,(low+h)/2,b,w,h-low,d,c);
        contact(a,b,w,d,h,0,low);
      }
      function enamel(a,b,w,h,y,t){
        const n=h>3?3:2;
        const panel=(u,v,z,width,height,depth,c)=>block(a+u*Math.cos(t)+z*Math.sin(t),v,b-u*Math.sin(t)+z*Math.cos(t),width,height,depth,c,t);
        panel(0,y,0,w,h,.06,lip);
        for(let i=0;i<2;i++)for(let j=0;j<n;j++){
          const px=(i-.5)*w/2,py=y+((j+.5)/n-.5)*h;
          panel(px,py,.039,w/2-.035,h/n-.035,.026,[0xa82819,0x922216,0xb93820,0xa9311a][(i+2*j)%4]);
          panel(px,py+h/(2*n)-.027,.055,w/2-.05,.012,.008,0xd85b32);
        }
      }
      steel(-1.73,-.29,.78,1.59,0,3.61,oxide);
      steel(-1.73,-.29,2.17,1.64,3.61,4.36,0x85523e);
      steel(-1.73,-.29,2.19,1.66,3.6,3.65,dark);
      // The inner lintel bridges perpendicular leaves. Preserve the gap at the corner.
      steel(.58,-.82,1.58,.52,0,2.81,0x683c2e);
      steel(.07,1.01,.51,1.34,0,2.81,oxide);
      enamel(.58,-1.11,1.51,2.75,1.41,Math.PI);
      enamel(.355,1.01,1.31,2.74,1.41,Math.PI/2);
      steel(.28,.26,1.73,3.19,2.81,2.87,lip);
      steel(.28,.26,1.73,3.19,2.87,3.79,0x845141);
      // Offset blades above the narrow foot, with a strip of sky between.
      steel(3.14,-.94,.92,1.48,0,1.96,0x704032);
      steel(3.35,-.94,1.48,1.53,1.96,2.06,dark);
      steel(2.88,-.22,.54,1.78,2.06,5.92,0x744233);
      steel(3.89,-1.39,.66,2.04,2.06,6.19,0x865241);
      enamel(3.18,-.22,1.73,3.78,3.98,Math.PI/2);
      enamel(3.53,-1.39,1.98,4.06,4.12,-Math.PI/2);
      for(const [a,b,w,d,h] of [[2.88,-.22,.54,1.78,5.92],[3.89,-1.39,.66,2.04,6.19]])
        block(a,h-.024,b,w+.018,.048,d+.018,0x98634a);
      break;
    }
    case 'portland-west-untitled':{
      // Long edge follows Sixth. A recessed, continuous weld runs around both ends.
      frame(0,0,-1.205);
      const seam=u=>1.08+.104*Math.sin(2*Math.PI*u-.63)-.038*Math.sin(4*Math.PI*u);
      const floor=Math.min(grade(-.58,0),grade(.58,0))-.056;
      const w=.576,d=.128;
      for(const s of sides){
        const skin=(u,v)=>{
          const wave=seam(u);
          return [floor,wave-.008,wave+.008,1.726][v];
        };
        for(let j=0;j<3;j++){
          const color=[0x9e9c92,0x504e48,0xbebdb2][j];
          grid(40,1,(u,v)=>[(2*u-1)*w,skin(u,j+v),s*(d+.002*Math.sin(4*Math.PI*u))],color);
          grid(1,1,(u,v)=>[s*w,skin((1+s)/2,j+v),(2*u-1)*d],j===1?0x46433f:0x888881);
        }
        grid(40,1,(u,v)=>[(2*u-1)*w,seam(u)+.009+.009*v,s*(d+.003+.002*Math.sin(4*Math.PI*u))],0xd9d8ce);
        // Narrow rolled edges at the corners.
        for(const q of sides)beam([q*w,floor,s*d],[q*w,1.726,s*d],.005,0xaca99e,.005,5);
      }
      block(0,1.729,0,1.154,.006,.258,0xd4d3ca);
      block(0,.008,0,1.17,.018,.272,0x58534b);
      contact(0,0,1.18,.29,1.732);
      break;
    }
    case 'portland-sun-stones':{
      // Three concrete pads traced on the summer aerial. Each openwork panel
      // uses narrow strips between the cutouts, so the opposite face shows through.
      const orange=0xe86a35,rose=0xc26959,gold=0xf3ae19;
      function gem(low,c){
        for(let j=0;j<6;j++){
          const a=Math.PI*j/3;
          const point=(u,y,r)=>[(u-.5)*r*Math.cos(a)+.866*r*Math.sin(a),low+y,
            .866*r*Math.cos(a)-(u-.5)*r*Math.sin(a)];
          for(const [b,h,r,t] of [[0,.335,.226,.642],[.335,1.51,.642,.642],[1.51,1.845,.642,.226]]){
            const pt=(u,v)=>point(u,b+v*(h-b),r+v*(t-r));
            const strip=(x1,y1,x2,y2,w)=>{
              const dx=(x2-x1)*(r+t)/2,dy=(y2-y1)*(h-b),k=w/Math.hypot(dx,dy);
              grid(1,1,(u,v)=>pt(x1+u*(x2-x1)+(v-.5)*dy*k*2/(r+t),
                y1+u*(y2-y1)-(v-.5)*dx*k/(h-b)),c);
            };
            strip(0,0,0,1,.036);
            strip(0,0,1,0,.034);
            if(b===0||t<r){
              strip(0,0,1,1,.023);
              strip(1,0,0,1,.023);
              strip(.5,0,.5,1,.018);
              strip(0,.5,1,.5,.021);
              if(t<r)strip(0,1,1,1,.028);
              continue;
            }
            // Paired six-point stars and concentric diamonds on the long facets.
            for(const y of [.25,.75]){
              const ray=(i,m)=>[.5+m*.476*Math.sin(i*Math.PI/6),y+m*.238*Math.cos(i*Math.PI/6)];
              for(let i=0;i<12;i++){
                const p=ray(i,i%2?.55:1),q=ray(i+1,i%2?1:.55);
                strip(...p,...q,.02);
                if(i%2===0){
                  strip(...ray(i,.31),...p,.017);
                  strip(...ray(i,.31),...ray(i+2,.31),.021);
                  strip(...ray(i,.79),...ray(i+2,.79),.014);
                }
              }
            }
            strip(0,.5,1,.5,.026);
            for(const side of [0,1])for(const v of [0,.5]){
              strip(side,v+.25,.5,v,.017);
              strip(side,v+.25,.5,v+.5,.017);
            }
          }
        }
      }
      for(const [a,b,colors] of [[-20.14,-1.26,[orange]],[0,0,[gold,rose]],[16.12,-1.94,[orange,gold,rose]]]){
        frame(a,b,.12);
        const floor=grade(0,0);
        g.disk(0,0,floor-.094,.122,.877,0xbfb9aa,.868,20);
        for(let i=0;i<colors.length;i++){
          const y=floor+.028+1.845*i;
          g.disk(0,0,y-.006,.014,.221,colors[i],.221,6);
          gem(y,colors[i]);
        }
        contact(0,0,1.27,1.27,floor+.028+1.845*colors.length);
      }
      break;
    }
    case 'portland-joy':{
      frame(0,0,1.17);
      const bronze=0x574f42,shade=0x373831,shine=0x827562,green=0x56645b;
      const limb=(p,q,r,s,c=bronze)=>beam(p,q,r,c,s,7);
      const form=(x,y,z,a,b,d,c=bronze,tilt=0,n=8)=>oval(x,y,z,a,b,d,c,tilt,0,n);
      const base=Math.min(grade(-.52,0),grade(.52,0))-.07;
      block(0,(.38+base)/2,0,1.04,.38-base,.76,0x696458);
      block(0,.404,0,.984,.048,.71,0x8e897b);
      block(0,.433,0,.89,.018,.62,green);
      // The three shallow drinking cups grow from interlaced stems.
      for(const [a,b,h,u,v] of [[.57,.06,1.04,-.16,.1],[-.37,.36,1.19,.09,.09],[-.45,-.27,1.34,.19,-.08]]){
        tube([[u,.43,v],[u*.85,.67,v],[a*.82,h-.16,b*.93],[a,h,b]],.029,green,false,6,9);
        tube([[-u,.43,-v],[a*.46,.8,b*.53],[a,h,b]],.022,bronze,false,6,7);
        g.disk(a,b,h-.025,.075,.036,bronze,.154,12);
        g.disk(a,b,h+.05,.012,.157,shine,.157,12);
        g.disk(a,b,h+.062,.005,.139,shade,.139,12);
        limb([a,h+.06,b],[a+.017,h+.13,b],.022,.016,shine);
      }
      limb([.02,.426,0],[.025,1.362,.016],.051,.039,green);
      // One foot balances over the stems, the opposite heel kicks backward.
      form(.069,1.36,.065,.129,.045,.051,shine,.21);
      limb([.009,1.389,.065],[.16,1.695,.068],.052,.088);
      limb([.16,1.695,.068],[-.032,1.99,.045],.092,.128);
      limb([-.085,1.997,-.068],[.034,1.72,-.106],.118,.088);
      limb([.034,1.72,-.106],[-.353,1.55,-.095],.087,.046);
      form(-.398,1.493,-.098,.043,.113,.043,bronze,-.5);
      limb([-.35,1.403,-.1],[-.439,1.525,-.102],.023,.046,shade);
      // A flared hem sweeps away from the bent knee.
      const sections=[[-.121,1.53,.286,.191],[-.068,1.719,.235,.182],[-.055,1.976,.182,.167],
        [-.078,2.126,.127,.123],[-.085,2.29,.146,.17],[-.061,2.405,.11,.176],[-.053,2.456,.073,.09]];
      for(let j=1;j<sections.length;j++)grid(32,1,(u,v)=>{
        const [a,h,w,d]=sections[j-1+v],t=u*2*Math.PI;
        const fold=1+(.024+.087*(2.46-h))*Math.cos(9*t+h*3);
        return [a+w*fold*Math.cos(t),h+(j===1&&!v?.119*Math.cos(t)+.023*Math.sin(6*t):0),d*fold*Math.sin(t)];
      },[0,0x49463c,bronze,0x625949,bronze,0x615445,shine][j]);
      limb([-.053,2.407,0],[-.038,2.536,0],.067,.052);
      form(-.032,2.608,0,.092,.122,.086,bronze,.32,11);
      form(.027,2.594,0,.058,.077,.066,shine,.38);
      limb([.063,2.644,0],[.107,2.626,0],.019,.009);
      form(.075,2.573,0,.013,.007,.029,shade);
      form(-.074,2.661,0,.093,.087,.097,shade);
      for(let j=-2;j<=2;j++)
        tube([[-.052,2.72,j*.025],[-.158,2.661,j*.035],[-.238,2.598,j*.024],[-.34,2.582+j*.014,j*.019]],.021,j%2?shade:bronze,false,5,7);
      for(const s of sides){
        form(.056,2.638,s*.041,.015,.008,.01,shade);
        form(-.047,2.594,s*.084,.024,.033,.011,shine);
        const elbow=[.198,2.369+.024*s,s*.192],hand=[.349,2.626+.032*s,s*.069];
        limb([-.051,2.397,s*.151],elbow,.059,.038);
        limb(elbow,hand,.044,.024,shine);
        form(...hand,.047,.063,.027,bronze,-.54);
        for(let j=0;j<3;j++)limb([.339+j*.016,hand[1]+.019,s*.086],[.314+j*.015,hand[1]+.076,s*.061],.009,.006,shine);
      }
      // Child leans into the mother's upturned face, arms extended.
      form(.369,2.695,0,.091,.164,.089,bronze,.78,10);
      form(.461,2.602,0,.079,.078,.092,shade);
      limb([.312,2.765,0],[.274,2.82,0],.042,.04);
      form(.268,2.86,0,.081,.086,.079,bronze,.13,10);
      form(.266,2.897,0,.081,.056,.081,shade);
      form(.192,2.841,0,.023,.022,.024,shine);
      for(const s of sides){
        form(.199,2.867,s*.037,.008,.006,.009,shade);
        const knee=[.561,2.56+s*.035,.066*s],heel=[.664,2.578+s*.054,s*.08];
        limb([.454,2.618,.041*s],knee,.048,.035);
        limb(knee,heel,.035,.022);
        form(heel[0]+.011,heel[1]-.029,heel[2],.024,.052,.021,shine,-.41);
        const wrist=[.104,2.734+s*.036,s*.076];
        limb([.321,2.753,.063*s],[.218,2.709,s*.104],.032,.024);
        limb([.218,2.709,s*.104],wrist,.026,.016);
        form(...wrist,.032,.024,.019,shine);
      }
      contact(0,0,1.09,.79,.44);
      contact(.055,.02,1.45,1.06,2.953,0,.42);
      break;
    }
    case 'portland-kelly-fountain':{
      // Parks lists 22 ft 7 in for the fountain. Use as basin diameter.
      frame(0,0,.426);
      const steel=0xaaa9a3,silver=0xcacac4,wet=0x777b7c,r=3.442;
      g.disk(0,0,-.126,.143,r,0x706960,r,48);
      g.disk(0,0,.017,.013,r-.13,0x566563,r-.13,48);
      for(let i=0;i<18;i++){
        const t=2*Math.PI*i/18;
        contact(2.84*Math.sin(t),2.84*Math.cos(t),1.18,1.21,.19,t);
      }
      contact(0,0,4.62,4.62,7.28);
      // Two crossing screens. The tall plate sits on a pair of narrow legs.
      function sheet(a,b,w,d,y,top,c){
        block(a,(y+top)/2,b,w,top-y,d,c);
        block(a,top-.017,b,w+.012,.034,d+.012,silver);
      }
      sheet(-1.33,-1.06,.33,.28,.022,4.18,wet);
      sheet(1.36,-1.06,.36,.28,.022,4.18,steel);
      sheet(.015,-1.06,3.06,.28,4.18,7.28,silver);
      sheet(1.16,.49,.255,3.74,2.52,5.25,steel);
      sheet(1.16,.64,.255,1.91,.023,2.52,wet);
      sheet(-1.53,.43,.24,2.98,1.62,3.87,0x949494);
      sheet(-1.53,1.64,.24,.56,.026,1.62,steel);
      sheet(-.28,.89,.23,1.56,.022,2.52,steel);
      sheet(.12,.35,2.12,.25,.023,1.12,wet);
      sheet(-.63,-.56,1.72,1.28,2.23,3.48,0xa29e96);
      // Fine parallel welds and the grid of water outlets near the lower corner.
      for(let j=1;j<32;j++)for(const s of sides)
        block(.015,4.18+.096*j,-1.06+s*.142,3.05,.006,.006,j%3?0xb2b1ad:0xaaa9a6);
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
        const a=-1.047+.119*i,h=4.35+.103*j;
        beam([a,h,-1.195],[a,h,-1.242],.033,steel,.027,6);
        beam([a,h,-1.242],[a,h,-1.246],.017,0x3f4545,.017,6);
      }
      for(let j=0;j<6;j++)block(1.16,2.42,.29+j*.26,.269,.19,.026,silver);
      break;
    }
    case 'portland-water-please':{
      // Axis joins the two pads visible through the trees in winter.
      frame(0,0,.618);
      const white=0xd1d3d1,shadow=0x909592,pi=Math.PI;
      const centers=3.87;
      for(const s of sides){
        const z=s*centers,y=grade(0,z);
        const profile=s<0?[[.58,0],[.707,.18],[.788,.48],[.79,.75],[.718,1.06],
          [.584,1.42],[.426,1.81],[.311,2.18],[.24,2.55],[.196,2.98],[.178,3.4],[.16,3.62],[.12,3.7],[0,3.72]]:
          [[.38,0],[.53,.14],[.65,.33],[.73,.55],[.761,.715],[.76,.76],[.62,.77],[.29,.748],[0,.736]];
        for(let j=1;j<profile.length;j++){
          const [a,b]=profile[j-1],[r,h]=profile[j];
          grid(24,1,(u,v)=>[(a+v*(r-a))*Math.sin(u*2*pi),y+b+v*(h-b),z+(a+v*(r-a))*Math.cos(u*2*pi)],j%2?white:0xc6c9c7);
        }
        if(s<0)for(let j=1;j<10;j++){
          const [a,b]=profile[j];
          g.disk(0,z,y+b-.005,.01,a+.002,0xa7aca9,a+.002,20);
        }
        contact(0,z,1.6,1.6,y+(s<0?3.72:.77));
        for(const [i,r] of [1.54,2.92,4.36].entries()){
          // Leave alternating breaks in the rail, including the approach to the bowl.
          for(let j=0;j<4;j++){
            const start=(j*.5+.048)*pi+.14*i;
            const path=t=>[r*Math.sin(t),y+.54,z+r*Math.cos(t)];
            const stop=start+.387*pi;
            if(i===2&&s*Math.cos((start+stop)/2)<-.48)continue;
            grid(19,6,(u,v)=>{
              const t=start+(stop-start)*u,d=r+.048*Math.cos(v*2*pi);
              return [d*Math.sin(t),y+.54+.048*Math.sin(v*2*pi),z+d*Math.cos(t)];
            },white);
            for(const t of [start+.11,stop-.11]){
              const [a,h,b]=path(t);
              g.disk(a,b,grade(a,b)-.04,Math.max(.07,h-grade(a,b)+.04),.019,shadow,.019,6);
            }
            for(let k=0;k<5;k++){
              const t=start+(stop-start)*(k+.5)/5,[a,h,b]=path(t);
              contact(a,b,r*.25,.114,h+.05,t);
            }
          }
        }
      }
      const y=grade(0,0);
      g.disk(0,0,y-.055,1.03,.051,shadow,.051,10);
      block(0,y+.86,0,.44,.024,.44,white);
      for(let j=1;j<4;j++)grid(24,1,(u,v)=>{
        const d=.046*j+.009*v;
        return [d*Math.cos(2*pi*u),y+.873,d*Math.sin(2*pi*u)];
      },shadow);
      contact(0,0,.45,.45,y+.98);
      break;
    }
    case 'portland-da-tung':{
      frame(0,0,-1.546);
      const patina=0x405956,deep=0x263835,rim=0x698078,worn=0x99886a;
      const knob=(a,h,b,w,d,e,c,n=8)=>oval(a,h,b,w,d,e,c,0,0,n);
      const line=(p,r,c,n=7)=>tube(p,r,c,false,5,n);
      // Squared vessel body with a slightly flattened back.
      const sq=t=>Math.sign(t)*Math.pow(Math.abs(t),.59);
      grid(24,14,(u,v)=>{
        const a=2*Math.PI*u,b=(v-.5)*Math.PI,r=sq(Math.cos(b));
        return [-.63+1.446*r*sq(Math.cos(a)),1.81+.84*sq(Math.sin(b)),.797*r*sq(Math.sin(a))];
      },patina);
      knob(.564,2.026,0,.646,.72,.776,patina,14);
      for(const s of sides){
        for(const a of [-1.59,.204]){
          const z=.473*s,h=grade(a,z)-.045;
          g.disk(a,z,h,1.48-h,.394,patina,.419,14);
          g.disk(a,z,.209,.043,.407,deep,.406,14);
          for(let j=-2;j<=2;j++){
            const t=j*.545;
            knob(a+.348*Math.sin(t),.102,z+.347*s*Math.cos(t),.092,.113,.079,j%2?rim:worn,6);
          }
          for(let i=0;i<2;i++){
            const t=i*.33+.456;
            line([[a-.206,t,z+.352*s],[a-.105,t+.123,z+.395*s],[a+.118,t+.093,z+.394*s],[a+.183,t-.032,z+.366*s]],.028,rim,5);
          }
          contact(a,z,.81,.81,1.6);
        }
        // Relief scrolls follow the upper flank, with a raised bird below.
        for(let i=0;i<3;i++){
          const a=-1.48+.589*i;
          grid(22,4,(u,v)=>{
            const t=u*2.69*Math.PI,r=.304-.257*u+.026*Math.cos(v*2*Math.PI);
            const x=a+r*Math.cos(t),y=2.095+r*Math.sin(t);
            const z=.797*Math.max(.001,1-Math.abs((x+.63)/1.446)**3.39-Math.abs((y-1.81)/.84)**3.39)**.295;
            return [x,y,s*(z+.019+.026*Math.sin(2*Math.PI*v))];
          },rim);
        }
        line([[-1.34,1.54,s*.777],[-.96,1.78,s*.82],[-.53,1.69,s*.821],[-.384,1.466,s*.815],[-.565,1.37,s*.787],[-.7,1.485,s*.814]],.049,deep,12);
        knob(-.557,1.507,s*.82,.064,.064,.046,worn);
        knob(.855,2.184,.656*s,.146,.137,.087,deep);
        knob(.876,2.204,.726*s,.082,.081,.04,worn);
        knob(.889,2.215,.758*s,.049,.052,.024,deep);
        line([[.406,2.498,.75*s],[.144,2.581,.824*s],[.201,2.096,.89*s],[.392,1.914,.854*s],[.484,2.064,.799*s],[.362,2.207,.844*s]],.097,deep,13);
        line([[.709,1.566,.555*s],[1.042,1.485,.546*s],[1.316,1.562,.51*s],[1.278,1.723,.456*s]],.097,rim);
      }
      // Hollow spout with a flared lip. Sweep perpendicular to the rising trunk.
      const path=new T.CatmullRomCurve3([[.88,1.66],[1.36,1.29],[1.872,1.37],[2.116,1.904],[1.845,2.95],[1.89,3.303],[2.28,3.39]].map(([a,h])=>new T.Vector3(a,h,0)));
      const trunk=(u,v,inside)=>{
        const p=path.getPoint(u),d=path.getTangent(u),t=2*Math.PI*v;
        const r=(.411-.21*u+.044*u**10)*(inside?.56:1);
        return [p.x-d.y*r*Math.cos(t),p.y+d.x*r*Math.cos(t),r*Math.sin(t)];
      };
      grid(30,14,(u,v)=>trunk(u,v,false),patina);
      grid(6,14,(u,v)=>trunk(.82+.18*u,v,true),deep);
      grid(1,14,(u,v)=>trunk(1,v,!!u),rim);
      for(let i=1;i<12;i++)grid(1,14,(u,v)=>trunk(.33+i*.052+u*.004,v,false).map((q,j)=>j===2?q*1.035:q+.002),rim);
      line([[-1.926,2.308,0],[-2.124,2.002,0],[-2.154,1.404,0],[-2.067,1.167,0]],.076,deep);
      // Small lid elephant has a straight brow and a much tighter curl.
      knob(-.47,3.049,0,.498,.266,.239,deep,10);
      knob(-.052,3.13,0,.192,.239,.218,patina);
      for(const s of sides){
        for(const a of [-.769,-.162])g.disk(a,s*.148,2.601,.398,.102,deep,.112,8);
        knob(-.135,3.149,.217*s,.074,.133,.042,rim);
        knob(.035,3.166,.188*s,.031,.031,.019,worn,6);
      }
      line([[.045,3.085,0],[.273,3.049,0],[.296,3.259,0],[.263,3.498,0],[.452,3.551,0]],.087,patina,12);
      line([[-.849,3.157,0],[-.969,2.954,0],[-1.03,2.806,0]],.042,deep);
      contact(-.47,0,3.25,1.81,3.64,0,.932);
      contact(1.735,0,1.4,.86,3.66,0,.91);
      break;
    }
    case 'portland-triad':{
      // Long axis of the pad from the summer aerial. The plate projects
      // beyond the concrete and the short return is folded across its end.
      frame(0,0,-.98);
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*1.41,j*.49))))-.035;
      block(0,(.525+low)/2,0,2.82,.525-low,.98,0xa6a194);
      block(0,.542,0,2.79,.034,.965,0x706e65);
      block(0,.58,0,2.94,.042,1.06,0xc4c5bd);
      contact(0,0,2.94,1.06,.61);
      contact(-.82,0,1.69,.69,2.45,0,.59);
      contact(.68,0,1.89,.48,1.65,0,.59);
      // Each section is left edge, right edge, elevation and half depth.
      // Join the two faces around the rim, leaving the opening below the bill.
      function plate(rows,z0,tone){
        const pt=([a,b,y,d],i,j)=>[i?a:b,y,z0+j*d];
        for(let k=1;k<rows.length;k++){
          const a=rows[k-1],b=rows[k];
          for(const s of sides){
            grid(1,1,(u,v)=>pt(v?b:a,u,s),tone);
            grid(1,1,(u,v)=>pt(v?b:a,s>0,2*u-1),s>0?0x9c9f99:0x858782);
          }
        }
        for(const r of [rows[0],rows[rows.length-1]])
          grid(1,1,(u,v)=>pt(r,u,2*v-1),0xe0dfd4);
      }
      plate([[-1.09,-.72,.60,.11],[-1.11,-.70,.65,.115],
        [-1.25,-.46,.71,.19],[-1.40,-.31,.83,.245],[-1.54,-.22,1.03,.29],
        [-1.64,-.16,1.34,.31],[-1.69,-.25,1.73,.31],[-1.70,-.48,2.02,.30],
        [-1.51,-.43,2.17,.28],[-1.23,-.41,2.33,.26],[-.95,-.42,2.426,.24],
        [-.73,-.445,2.445,.222],[-.59,-.48,2.45,.21]],0,0xbabbb2);
      // Hook cut into the outer cheek. The blade sits behind the lip.
      for(const s of sides)plate([[-.56,-.21,1.22,.018],[-.68,-.405,1.76,.018],
        [-.70,-.49,1.79,.018],[-.69,-.315,1.93,.018],[-.63,-.25,2.20,.018],
        [-.58,-.29,2.363,.045],[-.57,-.49,2.43,.056]],s*.285,0xc4c5bc);
      plate([[-.47,1.12,1.22,.153],[-.49,1.28,1.265,.18],[-.55,1.57,1.405,.20],
        [-.55,1.67,1.49,.195],[-.55,.15,1.508,.193],[-.52,.195,1.68,.195],
        [-.49,.13,1.92,.195],[-.38,-.035,2.107,.186],[-.27,-.16,2.16,.18]],0,0xadafa8);
      plate([[.922,1.055,.60,.109],[.92,1.07,.69,.12],[.91,1.19,1.09,.195],
        [.84,1.21,1.31,.23],[.81,1.18,1.49,.24],[.85,1.1,1.58,.22]],0,0xcaccc5);
      for(const s of sides)grid(2,2,(u,v)=>[.98+.28*u+.06*v,1.36+.18*v+.065*u,
        s*(.19+.19*u-.025*v)],0xd9dcd6);
      break;
    }
    case 'portland-fifth-wind':{
      // Folded chrysalis. Stagger the crease heights as they spiral around
      // the shaft. A small flat collar takes the load at the pavement.
      const tau=Math.PI*2,steel=[0xb6b6b3,0xd6d4cf,0x959897,0xc9c7c1,0xa9abaa];
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.19*i,.19*j))))-.025;
      g.disk(0,0,low,.052-low,.281,0x858688,.27,10);
      const levels=[[.045,.216,0,0],[.47,.309,.28,.025],[.85,.272,.58,0],
        [1.26,.368,.91,-.04],[1.85,.39,1.16,-.08],[2.34,.57,1.58,-.07],
        [2.91,.568,1.96,.04],[3.34,.41,2.34,.086],[3.55,.27,2.55,.09]];
      const node=(i,k)=>{
        const [y,r,a,drift]=levels[k],t=tau*i/8+a;
        return [Math.cos(t)*r,y+(k?.39*r*Math.sin(t+.7):0),drift+Math.sin(t)*r];
      };
      for(let k=1;k<levels.length;k++)for(let i=0;i<8;i++)
        grid(1,1,(u,v)=>node(i+u,k-1+v),steel[(i+3*k)%5]);
      contact(0,0,1.13,1.26,3.68);
      const glass=[0xc35b32,0xe2a52a,0x93352d,0xf0cc58,0xa3c6cb,0xdccfb5];
      // Azimuth, throw, tip elevation, widest chord, sweep and twist.
      const wings=[[-1.31,1.85,4.87,.65,-.22,.61],[-.29,1.26,5.31,.77,.21,-.41],
        [1.18,.69,5.60,.81,-.26,.64],[2.56,1.16,4.99,.68,.23,-.68],
        [4.46,1.91,4.67,.55,.13,.49]];
      wings.forEach(([a,r,y,w,b,t],i)=>{
        const point=(u,v)=>{
          const bell=Math.sin(Math.PI*v),d=.12+(r-.12)*v+b*bell;
          const side=(u-.5)*(.025+w*Math.pow(Math.max(0,bell),.68)*(.7+.6*v));
          const angle=a+t*(v-.5),fold=.14*Math.abs(side);
          return [d*Math.cos(a)-side*Math.sin(angle)+fold*Math.cos(a),
            3.42+(y-3.42)*v+.18*side,.08+d*Math.sin(a)+side*Math.cos(angle)+fold*Math.sin(a)];
        };
        for(const u of [0,.5,1]){
          const path=Array.from({length:14},(_,k)=>point(u,k/13));
          tube(path,u===.5?.014:.021,0x989d9e,false,5,13);
        }
        for(let j=0;j<13;j++)for(let k=0;k<6;k++){
          const patch=(x0,x1,y0,y1,c)=>grid(1,1,(p,q)=>
            point((k+x0+p*(x1-x0))/6,(j+y0+q*(y1-y0))/13),c);
          const seed=(11*j+7*k+3*i+j*k)%17;
          const c=steel[(j+k+i)%5];
          if(j<2||j===12||seed===2||seed===10){patch(0,1,0,1,c);continue;}
          // Round piercings between the coloured panes.
          if(seed===5||seed===12){
            grid(8,1,(u,v)=>{
              const h=tau*u,co=Math.cos(h),si=Math.sin(h);
              const rad=v?.5/Math.max(Math.abs(co),Math.abs(si)):.34;
              return point((k+.5+rad*co)/6,(j+.5+rad*si)/13);
            },c);
          }else{
            patch(0,.14,0,1,c);patch(.86,1,0,1,c);
            patch(.14,.86,0,.12,c);patch(.14,.86,.88,1,c);
            if(seed%4)patch(.14,.86,.12,.88,glass[seed%6]);
          }
        }
      });
      g.disk(0,.09,3.43,.12,.28,0x747879,.224,8);
      break;
    }
    case 'portland-frank-beach':{
      // 12 ft overall. Relative plan read from Portland summer orthophotos.
      // The steel changes value at the joints. Keep the openings under both arms.
      const steel=0xaaa9a3,top=0xc7c6bc,edge=0x93938c,joint=0x585954;
      const H=3.6576;
      function pier(a,b,w,d,h,cut){
        const low=Math.min(0,grade(a,b))-.055;
        block(a,(low+cut)/2,b,w,cut-low,d,edge);
        block(a,cut,b,w+.004,.021,d+.004,joint);
        block(a,(cut+h)/2,b,w,h-cut,d,steel);
        block(a,h-.008,b,w+.003,.016,d+.003,top);
        contact(a,b,w,d,h);
      }
      pier(-.32,-1.31,.63,.62,3.32,.91);
      pier(-1.38,1.17,.58,.63,3.47,.99);
      pier(1.34,1.17,.59,.63,H,1.04);
      // Flat welded fascia with a shallow change of pitch at the crossing.
      function lintel(a,b,c,d,ya,yb,w,h){
        const span=Math.hypot(c-a,d-b),yaw=Math.atan2(b-d,c-a);
        const tilt=Math.atan2(yb-ya,span),len=Math.hypot(span,yb-ya)+.012;
        block((a+c)/2,(ya+yb)/2,(b+d)/2,len,h,w,steel,yaw,tilt);
        block((a+c)/2,(ya+yb+h)/2,(b+d)/2,len,.013,w,top,yaw,tilt);
        block((a+c)/2,(ya+yb-h)/2,(b+d)/2,len,.009,w,edge,yaw,tilt);
      }
      lintel(-.32,-1.34,-.32,.04,2.81,2.79,.52,.47);
      lintel(-.32,.04,-.32,1.18,2.79,2.93,.52,.47);
      lintel(-2.04,1.17,2.04,1.17,2.98,3.03,.54,.55);
      contact(-.32,-.08,.52,2.53,3.19,0,2.54);
      contact(0,1.17,4.08,.54,3.32,0,2.69);
      for(const [a,b,h] of [[-1.26,.01,1.22],[1.20,-1.01,1.06]]){
        pier(a,b,.325,.325,h,.12);
        block(a,h+.002,b,.261,.005,.261,edge);
        g.disk(a,b,h+.004,.007,.047,joint,.047,10);
        g.disk(a,b,h+.011,.007,.024,top,.019,8);
      }
      // Flush catch grilles. Flow is seasonal.
      for(const [a,b] of [[-1.26,.01],[1.20,-1.01],[-.32,-1.31],[-1.38,1.17],[1.34,1.17]]){
        const y=grade(a,b);
        block(a,y+.003,b,.79,.008,.79,joint);
        for(let j=-7;j<=7;j++)block(a+j*.052,y+.009,b,.031,.006,.79,edge);
      }
      break;
    }
    case 'portland-river-guardian':{
      // Look west across the greenway. +X is south in this frame.
      frame(0,0,-Math.PI/2);
      const umber=0x67362c,patina=0x86472f,amber=0xe9a944,gold=0xffd886;
      const low=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(.23*i,.19*j))))-.025;
      block(0,(.344+low)/2,0,.456,.344-low,.38,0xa7a08e);
      contact(0,0,.52,.42,2.8956);
      // Undulating glass strata wrap around all four corners. The column
      // sways toward the north as it rises, with a slight waist at the copper.
      const bands=[.344,.57,.83,1.035,1.135,1.904,2.055,2.116,2.25,2.333];
      const inks=[0x123e46,0x115378,0x16477c,0x079eab,0xb46329,0x177da1,
        0x506672,0xa7adab,0x127ea1];
      function shell(t,k){
        const i=Math.floor(t)%4,f=t%1;
        const u=[2*f-1,1,1-2*f,-1][i],v=[1,1-2*f,-1,2*f-1][i];
        const y=bands[k]+(k===0?0:(k<4?.046:.024)*Math.cos(t*2*Math.PI+k*.71));
        const h=(y-.344)/2;
        return [u*(.23+.024*h-.033*Math.sin(h*Math.PI))-.099*h,
          y,v*(.18+.019*h)+.021*Math.sin(h*Math.PI*2)];
      }
      for(let k=0;k<inks.length;k++){
        for(let j=0;j<4;j++){
          if(k===4){
            // A warm field of hammered square cells between the blue courses.
            for(let col=0;col<7;col++)for(let row=0;row<11;row++){
              const edgePoint=(u,v)=>{
                const t=j+(col+u)/7,a=shell(t,k),b=shell(t,k+1);
                return a.map((p,i)=>p+(b[i]-p)*(row+v)/11);
              };
              const rim=[edgePoint(0,0),edgePoint(1,0),edgePoint(1,1),edgePoint(0,1)];
              const m=edgePoint(.5,.5);
              m[0]+=[0,.005,0,-.005][j];m[2]+=[.005,0,-.005,0][j];
              const colors=[0xad592d,0xbd682e,0xc07035,0x9e4f26,0xb76329];
              for(let s=0;s<4;s++)g.face([rim[s],rim[(s+1)%4],m],colors[(col*3+row*7+s+j)%5]);
            }
          }else grid(7,1,(u,v)=>{
            const a=shell(j+u,k),b=shell(j+u,k+1);
            return a.map((p,i)=>p+(b[i]-p)*v);
          },inks[k]);
        }
      }
      for(const k of [0,9]){
        const ring=g.path(28,t=>shell(4*t,k));
        for(let i=0;i<28;i++)g.face([ring[i],ring[(i+1)%28],[-.011*k,bands[k],0]],umber);
      }
      const cx=-.1,cy=2.578;
      block(cx,2.36,0,.071,.125,.074,umber);
      beam([cx,cy,-.062],[cx,cy,.062],.214,umber,.214,24);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,r=i===0?.3176:i===4?.241:.271;
        beam([cx+.204*Math.sin(a),cy+.204*Math.cos(a),0],
          [cx+r*Math.sin(a),cy+r*Math.cos(a),0],.016,patina,.015,6);
      }
      // Round boss, high cheeks, arched brows and narrow closed eyelids.
      g.hoop(cx,cy,0,.206,.013,patina,0,0,24);
      g.hoop(cx,cy,.062,.139,.012,patina,0,0,24);
      oval(cx,cy,.062,.123,.134,.048,amber,0,0,14);
      for(const s of sides){
        oval(cx+s*.058,cy-.024,.094,.043,.036,.015,gold,0,0,8);
        tube([[cx+s*.009,cy+.031,.109],[cx+s*.045,cy+.066,.105],
          [cx+s*.091,cy+.044,.09]],.009,gold,false,5,6);
        tube([[cx+s*.026,cy+.019,.111],[cx+s*.052,cy+.024,.109],
          [cx+s*.079,cy+.016,.103]],.004,patina,false,4,5);
        oval(cx+s*.023,cy-.071,.106,.028,.008,.008,gold,s*.16,0,7);
      }
      beam([cx,cy+.055,.108],[cx,cy-.035,.122],.011,gold,.018,7);
      oval(cx,cy-.039,.121,.025,.013,.013,amber,0,0,8);
      oval(cx,cy-.079,.104,.037,.004,.006,patina,0,0,7);
      break;
    }
    case 'portland-source-fountain':{
      // City inventory 14 gives the square basin as 13 ft. Estimate the
      // profile from the stepped brick courses in HLC's close view.
      const brick=[0x934931,0x8c412e,0x79402e,0x984d37,0x833923,0xa34e30];
      frame(0,0,-.366);
      contact(0,0,3.9624,3.9624,.17);
      contact(0,0,2.32,2.32,.42);
      contact(0,0,1.55,1.55,1.014);
      block(0,.04,0,3.48,.087,3.48,0x56463b);
      block(0,.986,0,.50,.012,.50,0x343b37);
      const widths=[2.32,2.05,1.84,1.67,1.53,1.41,1.30,1.20,1.12,1.05,.99,.94,.9,.88];
      for(let j=0;j<4;j++){
        frame(0,0,j*Math.PI/2-.366);
        const bottom=Math.min(0,grade(-1.74,1.86),grade(1.97,1.86))-.045;
        block(.1206,(.157+bottom)/2,1.8606,3.7212,.157-bottom,.2412,0x847e73);
        for(let k=0;k<15;k++)block(-1.616+.248*k,.16,1.86,.246,.01,.241,
          [0x918c7f,0x9b9386,0x8f897c][(k+j)%3]);
        // Alternate the corner bond and leave the spring open at the top.
        for(let i=0;i<widths.length;i++){
          const w=widths[i],y=.069+i*.0675,depth=(w-.5)/2;
          const across=j%2===i%2,len=across?w:w-.37,n=Math.round(len/.22);
          block(0,y+.032,.25+depth/2,across?w:.5,.065,depth,0x57332a);
          for(let k=0;k<n;k++){
            const a=((k+.5)/n-.5)*len;
            block(a,y+.03375,w/2-.09,len/n-.003,.064,.19,brick[(i*3+k*5+j)%6]);
          }
          // Broken reflections along the wet risers.
          for(let k=0;k<2;k++){
            const a=.19*Math.sin(i*1.7+j+k*9)+.15*(k-.5);
            block(a,y+.066,w/2+.005,.055+.025*k,.004,.008,0xb7a490);
          }
        }
      }
      break;
    }
    case 'portland-salmon-street-springs':{
      // Flush interactive pavement. The rings follow grade and are walkable.
      // One still of the central plume, not a reconstruction of the plumbing.
      const tau=2*Math.PI;
      const polar=(r,a,h)=>{
        const u=r*Math.cos(a),v=r*Math.sin(a);
        return [u,grade(u,v)+h,v];
      };
      const band=(r,R,c,h=.035)=>grid(72,1,(u,v)=>polar(r+(R-r)*v,tau*u,h),c);
      const edges=[.001,.94,1.92,2.85,3.39,3.77,4.12,6.43,8.09,9.144];
      const tones=[0x827b70,0x706c65,0x79736a,0x9a8972,0x685e52,0xb49d7d,0x876956,0xa18d75,0xb9ada0];
      for(let i=0;i<tones.length;i++){
        band(edges[i],edges[i+1],tones[i]);
        band(edges[i+1]-.039,edges[i+1],i===4?0x362f28:0x63594e,.041);
      }
      grid(72,1,(u,v)=>polar(9.144,tau*u,.035-.11*v),0x867e76);
      for(let k=0;k<24;k++){
        const a=.13+tau*k/24;
        grid(8,1,(u,v)=>polar(2.8+6.34*u,a+.008*(.5-v),.045),0xc9bda8);
      }
      // Wet metal fittings and short spurts on the outer apron.
      for(let k=0;k<24;k++){
        const a=.13+tau*k/24,[u,y,v]=polar(6.43,a,.045);
        g.disk(u,v,y,.012,.091,0x494640,.088,6);
        g.disk(u,v,y+.012,.008,.05,0xb1b6a3,.04,5);
        if(k%3===0)beam([u,y+.02,v],[u,y+.21,v],.024,0xaecddc,.009,4);
      }
      // Stagger the breaks in the jets and keep air between the tiers.
      for(const [r,n,h] of [[.21,6,3.55],[.74,12,2.54],[1.54,18,1.34],[2.13,24,.45]]){
        for(let k=0;k<n;k++){
          const a=tau*k/n+r,H=h*(.93+.07*Math.cos(7*k));
          const jet=(t,s)=>polar(r+.26*t*t+s,a+.025*Math.sin(9*t+k),.05+H*(2*t-t*t));
          const c=[0xbad6df,0xe0eef2,0x92b4c4,0xf5f8ee][k%4];
          grid(4,3,(u,v)=>{
            const t=.89*v,w=.026+.043*t,p=jet(t,0);
            return [p[0]+w*Math.cos(tau*u),p[1],p[2]+w*Math.sin(tau*u)];
          },c);
          beam(jet(.93,.017),jet(1,.047),.026,0xe9f3f4,.012,4);
          if(h>1)beam(jet(.78,.16),jet(.7,.19),.018,0xcfe2ec,.009,3);
        }
      }
      break;
    }
    case 'portland-the-dreamer':{
      // 35 ft pool. The stepped support climbs toward the northeast.
      const R=5.334,tau=2*Math.PI;
      g.disk(0,0,-.12,.174,R-.18,0x535753,R-.18,72);
      for(let i=0;i<32;i++){
        const t=i*tau/32;
        frame(0,0,t);
        contact(0,R-.09,1.06,.25,.19);
        const rim=(r,y)=>[r*Math.sin(y),r*Math.cos(y)];
        for(const [r1,h1,r2,h2,c] of [
          [R,-.12,R,.146,0x756c60],[R,.146,R-.02,.161,0xb1a48e],
          [R-.02,.161,R-.18,.161,i%3?0x928673:0xa09683],
          [R-.18,.161,R-.2,.14,0x857660],[R-.2,.14,R-.2,.025,0x574d41]
        ])grid(3,1,(u,v)=>{
          const [a,b]=rim(v?r2:r1,(u-.5)*tau/32);
          return [a,v?h2:h1<0?Math.min(h1,grade(a,b)-.055):h1,b];
        },c);
      }
      frame(0,0,.78);
      contact(0,0,3.94,1.35,1.02);
      contact(.87,0,2.18,1.27,4.07);
      block(0,.145,0,3.94,.22,1.35,0x645e51);
      block(0,.27,0,3.91,.048,1.32,0x51483b);
      block(0,.604,0,3.85,.63,1.28,0x987c5a);
      block(.88,1.255,0,2.09,.678,1.28,0x987c5a);
      // Each section gives centre, two radii and roll. Flattened folds
      // alternate broad sunlit planes with pinched seams on the far side.
      const gold=0xc09642,light=0xd6ae56,shade=0x936b32;
      function fold(vertical,sections,color){
        const curve=(i,j)=>sections[Math.max(0,Math.min(i,sections.length-1))][j];
        grid(14,3*(sections.length-1),(u,v)=>{
          const k=v*(sections.length-1),i=Math.floor(k),f=k-i;
          const [x0,y0,z0,r,d,t]=sections[0].map((_,j)=>{
            const p=curve(i,j),q=curve(i+1,j);
            return p+(q-p)*f*f*(3-2*f)+.42*f*(1-f)*((1-f)*(q-curve(i-1,j))-f*(curve(i+2,j)-p));
          });
          const a=tau*u,flute=1+.085*Math.sin(3*a+v*3);
          const m=Math.max(0,r)*Math.cos(a)*flute,n=Math.max(0,d)*Math.sin(a)*flute;
          const b=m*Math.cos(t)-n*Math.sin(t),z1=z0+n*Math.cos(t)+m*Math.sin(t);
          return vertical?[x0+b,y0,z1]:[x0,y0+b,z1];
        },color);
      }
      // Long lifted knee sweeping down to a folded foot on the low step.
      fold(false,[[-1.81,1.1,.08,0,0,0],[-1.64,1.22,.06,.23,.35,.4],
        [-1.26,1.36,.03,.38,.48,.6],[-.94,1.61,.03,.55,.46,.83],
        [-.71,1.87,0,.48,.52,.32],[-.47,2.04,-.08,.32,.42,-.16],
        [.05,2.05,-.1,.27,.4,-.25],[.68,2.09,-.04,.16,.26,.16],[.88,2.12,0,0,0,0]],gold);
      fold(false,[[-1.73,.99,-.31,0,0,0],[-1.58,1.14,-.4,.19,.15,-.4],
        [-1.36,1.26,-.43,.28,.23,-.65],[-1.1,1.34,-.29,.18,.21,-.8],[-.92,1.52,-.2,0,0,0]],light);
      // Arched back, open below the waist, and the returning narrow brace.
      fold(false,[[.22,2.08,0,0,0,0],[.51,2.16,.04,.24,.39,-.4],
        [.93,2.18,.08,.28,.48,.25],[1.27,2.1,.04,.3,.39,.76],
        [1.54,1.89,0,.31,.28,.12],[1.67,1.66,-.02,.105,.18,0],[1.7,1.59,0,0,0,0]],shade);
      fold(false,[[.48,1.59,.29,0,0,0],[.59,1.67,.32,.077,.12,.2],
        [.93,1.89,.35,.08,.14,.46],[1.32,2.16,.29,.16,.19,.57],[1.5,2.21,.2,0,0,0]],light);
      fold(true,[[.66,2.04,.05,0,0,0],[.83,2.19,.05,.57,.46,-.2],
        [.92,2.43,0,.55,.4,.27],[.89,2.71,-.01,.35,.37,.6],
        [1,2.99,.02,.16,.23,.36],[1.06,3.19,.04,.08,.11,.11],[1.08,3.24,0,0,0,0]],gold);
      // Bifurcated crest. The two flared ends meet only at the neck.
      fold(false,[[.01,3.65,-.1,0,0,0],[.19,3.68,-.1,.2,.27,.15],
        [.52,3.68,-.05,.38,.34,.49],[.75,3.49,.03,.32,.29,.74],
        [.98,3.25,.02,.16,.2,.12],[1.26,3.18,0,0,0,0]],gold);
      fold(false,[[1,3.12,0,0,0,0],[1.18,3.22,.05,.14,.18,-.37],
        [1.57,3.34,0,.29,.42,-.62],[1.86,3.44,-.04,.39,.4,-.32],
        [2.03,3.36,-.12,.2,.29,.07],[2.09,3.3,-.16,0,0,0]],light);
      break;
    }
    case 'portland-thompson-elk':{
      // West is -X. Rebuilt octagonal basin surveyed April 2026.
      // Ashlar profile estimated from the 1900 view and 2026 repair photos.
      const stone=0x969491,edge=0xb6b3ad,deep=0x615e5b;
      frame(0,0,Math.PI/8);
      for(const [y,h,r,top,c] of [[-.16,.29,2.76,2.76,stone],[.13,.09,2.72,2.62,edge],
        [.22,.11,2.59,2.59,deep],[.33,.38,2.54,2.54,stone],[.71,.085,2.55,2.64,edge],
        [.795,.07,2.64,2.6,stone],[.865,.008,2.41,2.41,0x657573]]){
        g.disk(0,0,y,h,r,c,top,8);
      }
      for(let k=0;k<8;k++){
        frame(0,0,k*Math.PI/4);
        contact(0,1.27,2.13,2.56,.89);
        block(0,.52,2.35,.016,.38,.009,deep);
        block(0,.15,2.48,2.08,.055,.13,0xaaa59d);
      }
      frame();
      contact(0,0,2.36,1.53,5.14);
      for(const [y,h,w,d,c] of [[.873,.12,2.32,1.52,deep],[.993,.12,2.22,1.43,stone],
        [1.113,.66,2.02,1.25,edge],[1.773,.08,2.15,1.36,deep],
        [1.853,.12,2.35,1.51,edge],[1.973,.26,2.2,1.36,stone],
        [2.233,.102,2.36,1.52,edge],[2.335,.065,2.21,1.38,deep]]){
        block(0,y+h/2,0,w,h,d,c);
      }
      for(const s of sides){
        block(0,.705,s*2.18,2.1,.49,.68,stone);
        block(0,.958,s*2.18,1.89,.022,.52,0x637778);
        for(const j of sides){
          block(j*1.01,.97,s*2.18,.12,.067,.72,edge);
          block(0,.97,s*2.18+j*.31,1.94,.067,.1,edge);
        }
        beam([0,1.25,s*.62],[0,1.25,s*.73],.072,deep,.046,8);
      }
      const bronze=0x403933,patina=0x52605a,dark=0x252623,sun=0x746553;
      // Heights local to the bronze casting, including its rocky bed.
      const H=2.4;
      const mass=(a,y,b,w,h,d,c,t=0,n=8)=>oval(a,H+y,b,w,h,d,c,t,0,n);
      function stroke(points,c,n=6){
        for(let i=1;i<points.length;i++){
          const [x1,y1,z1,r]=points[i-1],[x2,y2,z2,r2]=points[i];
          beam([x1,H+y1,z1],[x2,H+y2,z2],r,c,r2,n);
        }
      }
      mass(0,.057,0,1.16,.088,.52,bronze,0,12);
      for(let i=0;i<9;i++)mass(-.91+.226*i,.103,.2*Math.sin(i*4),.23,.069,.18,i%2?patina:bronze,0,6);
      mass(.08,1.28,0,.87,.339,.302,bronze,-.045,12);
      mass(.63,1.31,0,.37,.32,.295,bronze,-.1,9);
      mass(-.47,1.365,0,.369,.41,.331,patina,-.32,10);
      mass(-.73,1.67,0,.49,.262,.243,bronze,-.87,10);
      mass(-.91,1.89,0,.31,.174,.174,patina,-.95);
      for(let i=0;i<6;i++){
        const a=-.69-.055*i,y=1.24+.091*i;
        stroke([[a,y+.24,0,.09],[a+.074,y,0,.012]],i%2?dark:bronze);
      }
      mass(.974,1.314,0,.086,.177,.076,dark,.44);
      // Near foreleg straight, far foreleg set forward. Separate hocks
      // carry the weight over the near hoof and stretch out behind it.
      for(const s of sides){
        const z=s*.18,front=s<0?-.46:-.73,rear=s<0?.51:1.11;
        mass(-.45,1.2,z,.173,.32,.123,bronze,-.25);
        stroke([[-.45,1.19,z,.124],[-.41,.92,z,.087],[front+.04,.65,z,.06],
          [front+.015,.55,z,.048],[front,.255,z,.039],[front-.04,.178,z,.058]],bronze,7);
        mass(.614,1.187,z,.21,.342,.139,bronze,.25);
        const hock=s<0?.62:.99;
        stroke([[.64,1.2,z,.163],[s<0?.46:.68,.917,z,.099],[hock,.66,z,.072],
          [hock,.57,z,.051],[rear,.248,z,.042],[rear-.044,.162,z,.057]],bronze,7);
        for(const hoof of [front,rear])mass(hoof-.076,.158,z,.095,.053,.06,dark,.13,6);
      }
      mass(-1.039,2.022,0,.222,.165,.155,bronze,.12,10);
      mass(-1.235,1.98,0,.183,.092,.114,patina,.19);
      mass(-1.376,1.961,0,.068,.079,.1,dark,.22);
      mass(-1.209,1.91,0,.17,.043,.085,bronze,.13);
      for(const s of sides){
        mass(-1.095,2.054,s*.14,.043,.03,.015,dark,.13,6);
        mass(-1.091,2.091,s*.134,.068,.015,.024,sun,.07,6);
        mass(-1.397,1.982,s*.087,.024,.018,.009,bronze,.15,5);
        stroke([[-.96,2.09,s*.089,.035],[-.862,2.147,s*.206,.063],[-.787,2.18,s*.315,.004]],patina);
        // Swept main beam with paired brow tines and a forked crown.
        const dz=s*.018;
        stroke([[-1,2.134,s*.092,.054],[-.93,2.26,s*.19,.047],[-.63,2.37,s*.32,.04],
          [-.23,2.46,s*.49,.035],[.21,2.506,s*.666,.028],[.59,2.51,s*.81,.021],
          [.856,2.56+dz,s*.91,.004]],bronze,7);
        for(const [a,y,b,w,h] of [[-.93,2.26,.19,-.302,.119],[-.63,2.37,.32,-.11,.217],
          [-.23,2.46,.49,.032,.265],[.21,2.506,.666,.083,.205],[.59,2.51,.81,.032,.145]]){
          stroke([[a,y,s*b,.031],[a+w*.23,y+h*.57,s*(b+.038),.019],
            [a+w,y+h+dz,s*(b+.058),.002]],bronze,5);
        }
      }
      break;
    }
    case 'portland-skidmore-fountain':{
      // Ankeny Plaza. Eight-foot upper bowl and fourteen-foot total height.
      const rose=0x967863,granite=0xb49b83,lip=0xcbb9a1,bronze=0x454238,
        shadow=0x292925,high=0x6d6b59,water=0x657263;
      const turn=-.38;
      frame(0,0,turn+Math.PI/8);
      for(const [y,h,r,t,c] of [[-.14,.3,2.93,2.93,granite],[.16,.16,2.63,2.63,rose],
        [.32,.09,2.32,2.22,lip],[.41,.47,2.19,2.19,rose],[.88,.115,2.19,2.31,granite],
        [.995,.08,2.31,2.28,lip],[1.075,.009,2.12,2.12,water]]){
        g.disk(0,0,y,h,r,c,t,8);
      }
      for(let j=0;j<8;j++){
        frame(0,0,turn+j*Math.PI/4);
        contact(0,1.05,1.83,2.1,1.08);
        contact(0,2.38,2.22,.68,j%2?.33:.59);
        if(j%2)continue;
        block(0,.28,2.39,1.38,.48,.86,rose);
        block(0,.522,2.39,1.17,.018,.68,water);
        for(const s of sides)block(s*.636,.539,2.41,.11,.11,.86,granite);
        block(0,.538,2.789,1.3,.112,.11,granite);
        // Cast lion spouts above the four lower troughs.
        oval(0,.752,2.036,.114,.132,.043,bronze,0,0,7);
        oval(0,.725,2.078,.062,.062,.044,high,0,0,6);
        for(const s of sides)oval(.05*s,.774,2.078,.015,.014,.012,shadow,0,0,4);
        beam([0,.711,2.104],[0,.69,2.152],.023,shadow,.019,6);
      }
      frame(0,0,turn);
      contact(0,0,.85,1.36,4.27);
      block(0,1.346,0,.84,.53,1.17,rose);
      block(0,1.62,0,.91,.077,1.23,granite);
      block(0,2.786,0,.64,2.26,.64,granite);
      block(0,3.903,0,.81,.12,.86,rose);
      // The paired caryatids are back to back. Their upper arms open
      // away from the column while the hands turn inward under the bowl.
      for(const face of [0,Math.PI]){
        frame(0,0,turn+face);
        const robe=[[1.66,.304,.178,.485],[1.77,.288,.176,.48],
          [2.23,.244,.172,.5],[2.57,.244,.178,.51],[2.84,.214,.149,.492],
          [2.89,.245,.182,.506],[3.19,.243,.187,.516],[3.32,.285,.155,.486],
          [3.365,.114,.097,.479]];
        grid(24,16,(u,v)=>{
          const i=Math.min(7,Math.floor(v*8)),t=v*8-i;
          const [y,w,d,z]=robe[i].map((val,k)=>val+(robe[i+1][k]-val)*t);
          const a=2*Math.PI*u,r=1+.076*Math.sin(9*a+v*4)+.049*Math.cos(6*a-v*8);
          return [r*w*Math.cos(a)+.025*Math.sin(v*6),y,z+d*r*Math.sin(a)];
        },bronze);
        const shape=(a,y,z,w,h,d,c,t=0,n=6)=>oval(a,y,z,w,h,d,c,t,0,n);
        const rod=(p,q,r,t,c=bronze)=>beam(p,q,r,c,t,6);
        for(const s of sides){
          shape(.129*s,1.685,.611,.072,.034,.122,high);
          rod([s*.24,3.246,.48],[s*.41,3.57,.614],.095,.067);
          rod([s*.41,3.57,.614],[s*.287,3.899,.527],.07,.046);
          shape(s*.263,3.927,.52,.082,.048,.083,high);
          for(let i=0;i<3;i++)rod([s*.26,3.946,.475+i*.04],[s*.155,3.965,.482+i*.04],.019,.012);
          shape(s*.227,3.164,.48,.091,.204,.156,bronze,-s*.11);
          for(let i=0;i<3;i++)rod([s*(.228-.04*i),3.32,.58],[s*(.052+.042*i),3.105-i*.059,.698],.022,.009,high);
        }
        shape(0,2.854,.505,.23,.037,.161,shadow,0,8);
        shape(0,3.383,.514,.094,.163,.098,bronze);
        shape(0,3.58,.556,.151,.194,.139,high,.03,9);
        shape(0,3.694,.523,.173,.126,.151,bronze,0,8);
        shape(0,3.795,.501,.146,.048,.124,shadow);
        for(const s of sides){
          shape(s*.135,3.577,.497,.052,.089,.066,bronze);
          shape(s*.055,3.604,.681,.043,.012,.01,shadow,s*.08,5);
          shape(s*.055,3.631,.684,.05,.011,.013,high,s*.08,5);
        }
        shape(0,3.565,.694,.022,.046,.028,bronze);
        shape(0,3.514,.684,.039,.009,.009,shadow);
      }
      frame();
      for(const [y,h,r,t,c] of [[3.825,.13,.31,.46,shadow],[3.955,.113,.46,.92,bronze],
        [4.068,.11,.92,1.202,bronze],[4.178,.055,1.202,1.2192,high],
        [4.233,.0332,1.2192,1.206,bronze],[4.2662,.001,1.14,1.14,water]]){
        g.disk(0,0,y,h,r,c,t,32);
      }
      for(let i=0;i<24;i++){
        const t=i*Math.PI/12;
        beam([.49*Math.sin(t),3.957,.49*Math.cos(t)],[1.146*Math.sin(t),4.148,1.146*Math.cos(t)],.011,high,.017,4);
      }
      break;
    }
    case 'portland-company-h':{
      // Published overall envelope 89 by 63 by 31 inches. The niche
      // opens toward Fourth. Rear masonry and shell depth are estimates.
      frame(0,0,-1.923);
      const stone=0xb09d82,trim=0xc8b79c,ash=0x92816b,bronze=0x554332;
      contact(0,0,1.6,.79,2.26);
      const low=Math.min(-.036,grade(-.78,.38)-.036,grade(.78,.38)-.036);
      block(0,(low+.096)/2,0,1.6,.096-low,.7874,trim);
      block(0,.934,-.335,1.47,1.676,.117,ash);
      for(const s of sides){
        block(s*.607,.935,-.055,.254,1.68,.666,stone);
        block(s*.697,.304,-.032,.131,.42,.672,ash);
        block(s*.623,.937,.286,.116,1.677,.064,trim);
        block(s*.622,1.671,.31,.168,.18,.062,stone);
        block(s*.624,1.547,.316,.191,.044,.083,trim);
        block(s*.67,1.781,-.022,.259,.057,.696,ash);
        block(s*.662,1.829,-.021,.276,.04,.724,trim);
        for(const y of [.53,1.315])block(s*.619,y,.32,.145,.007,.005,ash);
      }
      // Concave vault with radiating scallops and three moulded archivolts.
      const spring=1.61;
      grid(40,4,(u,v)=>[.484*Math.cos(Math.PI*u),.096+v*(spring-.096),.246-.51*Math.sin(Math.PI*u)],stone);
      grid(80,12,(u,v)=>{
        const a=u*Math.PI,r=Math.sin(v*Math.PI/2);
        return [.482*r*Math.cos(a),spring+.481*r*Math.sin(a),
          .247-(.492+.028*Math.cos(30*a))*Math.cos(v*Math.PI/2)];
      },0x998264);
      for(const [r,R,z,c] of [[.478,.512,.288,trim],[.512,.552,.267,ash],
        [.552,.597,.289,stone],[.597,.622,.309,trim],[.622,.6506,.317,ash]]){
        const arc=(u,r,z)=>[r*Math.cos(u*Math.PI),spring+r*Math.sin(u*Math.PI),z];
        grid(32,1,(u,v)=>arc(u,r+(R-r)*v,z),c);
        grid(32,1,(u,v)=>arc(u,R,z-(z+.393)*v),c);
        grid(32,1,(u,v)=>arc(u,r+(R-r)*v,-.393),stone);
      }
      grid(32,1,(u,v)=>[.478*v*Math.cos(Math.PI*u),spring+.478*v*Math.sin(Math.PI*u),-.393],ash);
      grid(32,1,(u,v)=>[.478*Math.cos(Math.PI*u),spring+.478*Math.sin(Math.PI*u),.244+.045*v],trim);
      oval(0,1.625,-.221,.099,.052,.05,ash,0,0,9);
      // Curved engraved lines, broken into words without invented lettering.
      for(let i=0;i<10;i++){
        const span=[.47,.73,.84,.74,.76,.5,.81,.78,.6,.43][i];
        for(let k=0;k<5;k++)grid(5,1,(u,v)=>{
          const a=1.57+span*((k+.86*u)/5-.5)*2;
          return [.481*Math.cos(a),1.459-.034*i+.013*v,.249-.509*Math.sin(a)];
        },0x806b53);
      }
      // Spiral-ribbed bronze support and shallow rolled bowl.
      for(const [y,h,r,t,c] of [[.096,.103,.095,.092,bronze],[.199,.051,.095,.074,0x685946],
        [.25,.569,.072,.066,0x373431],[.819,.042,.069,.121,bronze],[.861,.072,.121,.31,bronze],
        [.933,.057,.31,.307,0x453a31],[.99,.022,.308,.32,0x81694c],[1.012,.007,.301,.301,0x73746b]]){
        g.disk(0,.05,y,h,r,c,t,20);
      }
      for(let j=0;j<8;j++)grid(2,10,(u,v)=>{
        const a=j*Math.PI/4+v*2.5+u*.31,r=.072+.006*Math.sin(u*Math.PI)-v*.005;
        return [r*Math.sin(a),.25+.569*v,.05+r*Math.cos(a)];
      },0x6d604f);
      g.disk(.117,.212,1.019,.028,.028,0x87765f,.018,7);
      break;
    }
    default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.57,metalness:.28
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
