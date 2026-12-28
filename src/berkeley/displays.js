// Street-facing dioramas. Each bay uses a unit square above its sill.
// Relief and stock share the district's existing solid and painted batches.
export function display(type,{piece,quad,point,w,h,seed}){
  const span=w/2-1.06,rise=h-1.3;
  if(span<.72||rise<1)return;
  const cream='#fff0c6',gold='#efb74e',plum='#844364',oak='#684046',ink='#34314c';
  const leaf='#50955d',jade='#267a72',coral='#e36658',berry='#ac3455',sky='#76c5cc';
  const tones=[plum,sky,coral,jade,gold,berry],variant=Math.abs(seed|0);
  for(const side of [-1,1]){
    const mid=side*(span/2+.8),x=u=>mid+span*(u-.5),y=v=>.45+v*rise;
    const tone=i=>tones[(variant+i+(side>0?3:0))%tones.length];
    const box=(u,v,a,b,color,d=.88,depth=.14)=>piece(x(u),y(v),d,a*span,b*rise,depth,color);
    // A tapered face and a narrow stroke cover curved silhouettes and handles.
    const taper=(u,v,a,b,t,color,d=.975)=>quad(
      point(x(u-a/2),y(v),d),point(x(u+a/2),y(v),d),
      point(x(u+b/2),y(v+t),d),point(x(u-b/2),y(v+t),d),color);
    function line(a,b,c,e,color,d=1.01,k=.024){
      const dx=x(c)-x(a),dy=y(e)-y(b),r=k*Math.min(span,rise)/Math.hypot(dx,dy);
      const px=dy*r/2,py=-dx*r/2;
      quad(point(x(a)+px,y(b)+py,d),point(x(c)+px,y(e)+py,d),
        point(x(c)-px,y(e)-py,d),point(x(a)-px,y(b)-py,d),color);
    }
    function oval(u,v,a,b,color,d=.98){
      taper(u,v-b/2,a*.54,a,b*.28,color,d);
      taper(u,v-b*.22,a,a,b*.44,color,d);
      taper(u,v+b*.22,a,a*.54,b*.28,color,d);
    }
    const shelf=v=>box(.5,v,1,.044,oak,.91,.39);
    shelf(.042);
    box(.5,.045,.94,.012,gold,1.12,.025);

    if(type==='fashion'){
      box(.5,.85,.88,.026,ink);
      for(const u of [.27,.71]){
        const fabric=tone(u<.5?1:4);
        line(u,.85,u,.76,cream);
        taper(u,.64,.4,.16,.12,fabric);
        taper(u,.23,.32,.24,.42,fabric);
        taper(u,.22,.32,.32,.03,cream,1);
        line(u-.06,.75,u,.7,cream,1);
        line(u+.06,.75,u,.7,cream,1);
      }
    }else if(type==='salon'){
      oval(.5,.62,.58,.64,gold);oval(.5,.62,.52,.58,sky,1);
      line(.36,.54,.54,.8,cream,1.02,.04);
      box(.5,.16,.07,.19,ink,1.06);box(.5,.11,.47,.04,ink,1.07);
      box(.5,.29,.44,.18,tone(1),1.055);box(.5,.21,.53,.07,ink,1.09);
    }else if(type==='jewelry'){
      taper(.5,.08,.55,.29,.19,ink);taper(.5,.27,.29,.68,.42,ink);
      taper(.5,.69,.68,.23,.12,ink);
      for(const s of [-1,1])line(.5+s*.17,.77,.5,.44,gold,1,.036);
      oval(.5,.42,.095,.115,cream,1.02);
    }else if(type==='devices'||type==='shoes'){
      for(let j=0;j<2;j++){
        if(j)shelf(.45);
        for(const u of [.26,.73]){
          const y=.07+j*.41;
          if(type==='devices'){
            box(u,y+.155,.22,.31,ink);box(u,y+.16,.186,.245,tone(j),.98,.03);
            line(u-.07,y+.15,u+.02,y+.26,cream);
          }else{
            taper(u,y+.038,.4,.18,.128,tone(j),1);
            taper(u,y,.42,.4,.044,cream,1.015);
            box(u-.057,y+.15,.14,.08,tone(j),1,.045);
          }
        }
      }
    }else if(type==='goods'){
      // Unknown stock stays abstract instead of turning every store into a grocer.
      for(let j=0;j<2;j++){
        const y=.065+j*.365;
        if(j)shelf(y-.02);
        for(let i=0;i<3;i++){
          const u=.19+.31*i,tall=.14+.04*((variant+i+j)%4);
          box(u,y+tall/2,.23,tall,tone(i+j));
          box(u,y+tall*.6,.13,.033,cream,.96,.02);
        }
      }
    }else if(type==='books'){
      for(let row=0;row<2;row++){
        const base=.064+.43*row;
        if(row)shelf(base-.022);
        for(let i=0;i<6;i++){
          const tall=.23+((variant+3*i+row)%5)*.028,u=.115+i*.15;
          box(u,base+tall/2,.137,tall,tone(i+row),.87,.23);
          taper(u,base+tall-.075,.102,.102,.025,cream,1);
        }
      }
    }else if(type==='florist'){
      for(let i=0;i<3;i++){
        const u=.18+i*.32,t=i===1?.82:.6;
        line(u,.23,u,t,leaf,.94,.04);
        line(u,t-.17,u-.1,t-.08,leaf,.95,.067);
        line(u,t-.21,u+.1,t-.13,jade,.95,.064);
        taper(u,.064,.17,.245,.18,side<0?plum:'#c76542');
        box(u,.25,.275,.05,cream,.995,.08);
        oval(u,t,.245,.19,[coral,cream,berry][(variant+i)%3]);
        oval(u,t,.105,.082,gold,1);
      }
    }else if(type==='bike'){
      const r=Math.min(span*.164,rise*.25),v=.066+r/rise;
      for(const u of [.205,.795]){
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6,b=a+Math.PI/6;
          line(u+Math.cos(a)*r/span,v+Math.sin(a)*r/rise,
            u+Math.cos(b)*r/span,v+Math.sin(b)*r/rise,ink,.94,.039);
        }
      }
      const paint=side<0?berry:jade;
      for(const [a,b,c,e] of [[.205,0,.39,.29],[.205,0,.51,0],[.51,0,.35,.38],
        [.39,.29,.7,.29],[.51,0,.7,.29],[.795,0,.66,.42]])line(a,v+b,c,v+e,paint,1,.038);
      line(.62,v+.42,.76,v+.42,ink,1.02,.03);
      line(.275,v+.38,.415,v+.38,ink,1.02,.045);
      oval(.51,v,.086,.086,gold,1.03);
    }else if(type==='bakery'){
      if(side<0){
        for(const v of [.064,.48]){
          if(v>.1)shelf(v-.022);
          oval(.5,v+.125,.84,.246,v>.1?'#d67d39':'#bb6339');
          for(const u of [.3,.5,.7])line(u-.055,v+.1,u+.04,v+.218,cream,1,.034);
        }
      }else{
        box(.5,.106,.79,.086,cream);
        for(let i=0;i<3;i++){
          const width=.68-i*.15,v=.15+i*.17;
          box(.5,v+.08,width,.16,i%2?plum:'#dc8a65');
          box(.5,v+.139,width+.023,.052,cream,.91);
        }
        for(const u of [.39,.5,.61])oval(u,.705,.097,.088,berry);
      }
    }else if(type==='noodles'||type==='restaurant'){
      box(.5,.105,.85,.08,oak);
      if(type==='noodles'){
        taper(.5,.145,.36,.88,.315,side<0?berry:jade);
        box(.5,.466,.92,.06,cream,.99,.085);
        for(let i=0;i<4;i++)oval(.24+i*.17,.535,.159,.115,i%2?gold:cream);
        for(const u of [.44,.58])line(u,.51,u+.22,.92,oak,1.02,.033);
        taper(.5,.24,.32,.44,.059,gold,1.01);
      }else{
        oval(.5,.36,.75,.43,side<0?jade:plum);
        oval(.5,.36,.6,.34,cream,1);
        oval(.5,.36,.44,.24,'#cc8443',1.02);
        for(const u of [.33,.53,.66])oval(u,u===.53?.42:.34,.088,.09,u===.33?leaf:coral,1.04);
      }
    }else if(type==='icecream'){
      taper(.5,.065,.033,.4,.42,'#c77d3d');
      for(const v of [.26,.34,.42])taper(.5,v,v*.78,v*.81,.023,gold,1);
      for(const [i,u] of [.37,.63,.5].entries())oval(u,i===2?.73:.536,.31,.254,[cream,'#ec87a0','#81c9ac'][(variant+i+(side>0?1:0))%3],1.01+.012*i);
      oval(.5,.89,.094,.083,berry,1.06);
    }else if(type==='market'||type==='produce'){
      for(const v of [.064,.43]){
        if(v>.1)shelf(v-.022);
        const col=v>.1?leaf:side<0?coral:gold;
        for(let i=0;i<4;i++){
          const u=.155+i*.23;
          oval(u,v+.19,.205,.183,col);
          line(u,v+.26,u+.067,v+.32,jade,1.01,.039);
        }
        for(const dv of [.035,.116])box(.5,v+dv,.97,.066,'#b87042',1.025,.075);
        for(const u of [.06,.94])box(u,v+.074,.074,.147,oak,1.08,.055);
      }
    }else if(type==='pharmacy'&&side<0){
      box(.5,.46,.69,.18,jade);
      box(.5,.46,.2,.605,jade,.9);
      taper(.5,.425,.5,.5,.07,cream,1);
      taper(.5,.25,.08,.08,.42,cream,1.01);
    }else if(['tea','bar','pharmacy'].includes(type)){
      for(let row=0;row<2;row++){
        const v=.064+row*.43;
        if(row)shelf(v-.022);
        for(let i=0;i<4;i++){
          const u=.15+i*.233,tea=type==='tea',body=tea?.24:.18;
          const color=type==='pharmacy'?cream:type==='bar'?(i%2?jade:oak):tone(i+row);
          box(u,v+body/2,.171,body,color);
          box(u,v+body/2,.123,.083,type==='pharmacy'?jade:cream,.97,.022);
          if(!tea)box(u,v+body+.054,.072,.108,color);
          box(u,v+(tea?.259:.305),tea?.184:.095,.035,gold);
        }
      }
    }
  }
}
