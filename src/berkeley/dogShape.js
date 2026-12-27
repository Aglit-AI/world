// Shared by the walking batches and the rotatable field portrait.
// The thorax has a raised tuck behind the ribs. Withers sit at y=.38 m.
// The animation reads separate head, diagonal paw and tail joints.
export function dogShape(kind,fur,{tube,oval,finish}){
  const tiny=kind==='chihuahua',bull=kind==='bulldog',gold=kind==='golden';
  const ink='#231d26',nose='#342630',cream=bull?'#fff9ed':tiny?'#f6d9ad':gold?'#ffe0a2':'#f2d6b1';
  const shadow=bull?'#93533c':gold?'#b9742e':tiny?'#a86940':fur;
  const width=bull?.165:tiny?.087:gold?.116:.109;
  const length=bull?.82:tiny?.89:1;
  const chest=(c,s)=>s<-.58?cream:fur;
  tube(0,chest,[[0,.25,-.276*length,0],[0,.253,-.21*length,width*.81,.102],
    [0,.272,-.127*length,width*.87,.087],[0,.282,-.046*length,width*.78,bull?.096:.073],
    [0,.265,.057*length,width*.96,.11],[0,.253,.136*length,width,.127],
    [0,.262,.199*length,width*.8,.104],[0,.268,.24*length,0]],14);
  tube(0,chest,[[0,.244,.137*length,width*.84,.098],[0,.329,.192*length,width*.9,.098],
    [0,.414,.239*length,width*.7,.074]],12);
  const y=bull?.389:tiny?.453:.424,z=.252*length,w=bull?.157:tiny?.122:.105;
  const tip=z+(bull?.128:tiny?.147:.214);
  const crown=tiny?.121:bull?.098:.101;
  oval(1,fur,0,y,z,w,crown,.113,14);
  // Bridge and paired cheeks sit well inside the muzzle even during a sniff.
  tube(1,(_,h)=>h<-.1?cream:fur,[[0,y-.025,z+.04,w*.72,.063],
    [0,y-.033,tip-.047,bull?.086:tiny?.046:.057,bull?.058:.043],
    [0,y-.03,tip-.012,bull?.05:.034,.026]],12);
  oval(1,ink,0,y-.072,tip-.037,bull?.063:.038,.013,.046);
  oval(1,'#e98082',0,y-.081,tip-.009,.021,.024,.012);
  oval(1,nose,0,y-.021,tip,bull?.038:.028,.019,.019,10);
  oval(1,'#8d7880',-.008,y-.011,tip+.013,.007,.003,.004);
  for(const s of [-1,1]){
    const x=w*.48*s,eye=tiny?.025:.018;
    oval(1,bull?shadow:fur,x,y+.023,z+.082,.032,.029,.017);
    oval(1,ink,x,y+.014,z+.1,eye*1.05,eye,.014,12);
    oval(1,'#865033',x,y+.011,z+.108,eye*.81,eye*.78,.009);
    oval(1,ink,x,y+.016,z+.115,eye*.54,eye*.62,.005);
    oval(1,'#fffdf2',x-.005,y+.021,z+.12,.0049);
    oval(1,cream,s*(bull?.044:.023),y-.052,tip-.027,bull?.049:.03,bull?.049:.026,.034);
    if(tiny){
      // A wide base, a thin rim and the recessed rose inner ear.
      tube(1,fur,[[.06*s,y+.05,z,.057,.031],[.101*s,y+.119,z-.013,.053,.022],
        [.143*s,y+.184,z-.018,.025,.014],[.15*s,y+.207,z-.012,0]],10);
      tube(1,'#d78476',[[.078*s,y+.081,z+.029,0],[.106*s,y+.117,z+.013,.035,.008],
        [.142*s,y+.186,z-.002,0]],8);
    }else if(bull){
      tube(1,shadow,[[.095*s,y+.054,z-.022,.04,.025],[.145*s,y+.086,z-.05,.04,.023],
        [.166*s,y+.034,z-.074,.018,.017],[.146*s,y+.012,z-.077,0]],9);
      tube(1,cream,[[0,y+.052,z+.092,.006],[s*.055,y+.058,z+.083,.012],
        [s*.093,y+.049,z+.067,0]],7);
    }else{
      tube(1,shadow,[[s*.066,y+.054,z-.02,.036,.035],[s*.109,y+.029,z-.04,.044,.066],
        [s*.127,y-.05,z-.045,.033,.06],[s*.118,y-(gold?.132:.103),z-.019,0]],10);
    }
    for(const end of [-1,1]){
      const fore=end>0,j=s*end>0?2:3,x=s*width*(bull?.78:.67),a=end*.151*length;
      const r=bull?.044:tiny?.021:.029;
      tube(j,fur,[[x,.267,a,r*1.69,r*1.95],[x,.197,a+(fore?-.02:.038),r*1.46,r*1.57],
        [x,.106,a-(fore?.012:.044),r*.92,r],[x,.032,a,r*.79,r*.85]],9);
      if(gold)for(let i=0;i<3;i++)tube(j,cream,[[x,.218-i*.027,a-.029,.021],
        [x,.19-i*.027,a-.059,.015],[x,.146-i*.025,a-.078,0]],5);
      const sock=bull||tiny?cream:fur;
      oval(j,sock,x,.023,a+.011,r*1.22,.023,r*1.56,9);
      for(const toe of [-1,0,1])oval(j,sock,x+toe*r*.56,.014,a+r*1.39,r*.44,.014,r*.57,6);
    }
    if(gold)for(let i=0;i<4;i++)tube(0,i%2?cream:fur,
      [[s*(.028+.014*i),.332,.223,.031],[s*(.044+.014*i),.249,.235-i*.008,.026],
        [s*(.051+.015*i),.136+.012*i,.213-i*.008,0]],7);
  }
  if(tiny)tube(4,fur,[[0,.282,-.171,.024],[0,.334,-.244,.021],[.003,.381,-.259,.019],
    [.009,.424,-.24,.016],[.015,.444,-.201,.014],[.022,.441,-.161,.011],[.027,.421,-.138,.007],[.03,.395,-.13,0]],9);
  else if(bull)tube(4,fur,[[0,.279,-.169,.038],[.019,.256,-.244,.026],[-.014,.21,-.247,0]],8);
  else{
    if(gold)tube(4,fur,[[0,.265,-.191,.044,.052],[0,.23,-.285,.052,.074],[0,.239,-.364,.042,.072],
      [0,.263,-.444,.031,.055],[0,.32,-.539,0]],11);
    tube(4,fur,[[0,.277,-.187,.043],[0,.267,-.307,.032],[0,.29,-.416,.027],[0,.324,-.537,0]],9);
    if(gold)for(let i=0;i<8;i++){
      const b=-.249-i*.031,h=.253+i*.004;
      tube(4,i%3?fur:cream,[[0,h,b,.038],[0,h-.045,b-.037,.035],[0,h-.117+i*.012,b-.083,0]],8);
    }
  }
  // A thin band follows the diagonal neck. The tag hangs at the throat.
  tube(0,'#ac3944',[[0,.327,.182*length,width*.99,.108],[0,.35,.197*length,width*.96,.104]],14);
  oval(0,'#ffcc53',0,.287,.194*length+.103,.017,.021,.007,9);
  return finish();
}
