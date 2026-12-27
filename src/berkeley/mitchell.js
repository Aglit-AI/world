import {miniature} from './miniatures.js';

// Howard's dry drinking fountain. The campus survey supplies the center.
// Match the old 1.70 m envelope and estimate profiles from Berkeley News,
// "A splendid esplanade" (2014), especially the foundry and bench photos.
export function mitchellFountain(art,x,y,z){
  const yaw=Math.PI+.285,c=Math.cos(yaw),s=Math.sin(yaw),tau=2*Math.PI;
  const at=(u,h,d)=>[x+c*u+s*d,y+h,z-s*u+c*d];
  const stone='#c9c5bc',warm='#dad5ca',shade='#a9a59d';
  const green='#447368',verdigris='#689382',bronze='#655341',dark='#293f3a',edge='#ad9469';
  const block=(v,w,h,color)=>art.box(color,x,y+v,z,w,h,w,0,yaw);
  block(.043,.76,.164,stone);
  block(.134,.736,.025,warm);
  // A single square shaft with a slight batter, a chamfer and a ball.
  for(const side of [0,1,2,3]){
    art.surface(1,1,(u,v)=>{
      const w=.337-.035*v,a=w*(1-2*u);
      const [dx,dz]=[[a,w],[w,-a],[-a,-w],[-w,a]][side];
      return [...at(dx,.145+.931*v,dz),v?warm:stone];
    },false);
  }
  // “John Mitchell was armorer from 1895 to 1904.” Lettering layout is
  // estimated. See fig. 10, https://rjcenter.berkeley.edu/sites/default/files/platt_makinghist_print_file_jan2022.pdf#page=7
  // Cut strokes into the same vertex batch so the face needs no material
  // or texture of its own. Each point is a pair of coordinates on a 4×6 grid.
  const glyph={
    A:'002640 1232',C:'4536160501103041',E:'46060040 0323',F:'000646 0333',
    H:'0006 0343 4046',I:'0646 2620 0040',J:'0646 3631201001',
    L:'060040',M:'0006234640',N:'00064046',O:'103041453616050110',
    R:'00063645443303 1340',S:'4536160504133341301001',T:'0646 2620',
    W:'0610233046',1:'152620 1030',8:'13334445361605041302011030414233',
    9:'1030414536160504133344',5:'4606033341301001',0:'103041453616050110',
    4:'3036 360242'
  };
  for(const [line,baseline,step] of [['JOHN MITCHELL',.526,.038],['WAS ARMORER',.445,.032],['FROM 1895 TO 1904',.373,.031]]){
    for(let i=0;i<line.length;i++){
      const letter=glyph[line[i]];
      if(!letter)continue;
      for(const trail of letter.split(' '))for(let j=2;j<trail.length;j+=2){
        const a=(i-line.length/2+.16+trail[j-2]*.17)*step;
        const b=baseline+trail[j-1]*step*.183;
        const dx=(trail[j]-trail[j-2])*step*.17,dy=(trail[j+1]-trail[j-1])*step*.183;
        const t=step*.061/Math.hypot(dx,dy);
        art.surface(1,1,(u,v)=>{
          const w=(v*2-1)*t,h=b+u*dy-w*dx;
          return [...at(a+u*dx+w*dy,h,.339-.035*(h-.145)/.931),'#766c5e'];
        },false);
      }
    }
  }
  block(1.08,.607,.026,stone);
  block(1.104,.592,.024,warm);
  block(1.118,.29,.012,shade);
  art.surface(24,16,(u,v)=>{
    const lat=Math.PI*(v-.5),r=.29*Math.cos(lat);
    return [...at(Math.cos(u*tau)*r,1.41+.29*Math.sin(lat),Math.sin(u*tau)*r),stone];
  });

  // One fluted half-shell, turning back over a scalloped lip into the bowl.
  const profile=[[.01,.655,dark],[.32,.676,green],[.55,.698,bronze],
    [.89,.785,green],[1,.824,bronze],[1,.84,edge],[.955,.845,verdigris],
    [.91,.822,green],[.69,.77,verdigris],[.36,.736,green],[.005,.726,dark]];
  art.surface(60,profile.length-1,(u,v)=>{
    const [r,h,tint]=profile[Math.round(v*(profile.length-1))];
    const a=Math.PI*u,fold=Math.sin(10*a)**2;
    const size=r*(1-.057*fold);
    return [...at(.247*Math.cos(a)*size,h-.018*fold*r,.306+.233*Math.sin(a)*size),
      v>.14&&v<.39&&fold>.7?dark:tint];
  },false);
  const bead=(color,u,v,d,w,h=w,l=w)=>art.bead(color,...at(u,v,d),w,h,l,yaw);
  function sweep(color,r,path){
    for(let i=1;i<path.length;i++)art.rod(color,at(...path[i-1]),at(...path[i]),r);
  }
  // Shray's fountainhead has scrolls spreading like wings from a beaked
  // mask. Keep the mouth hollow and the ridges lighter than the recesses.
  for(const sign of [-1,1]){
    const curl=[[.015,.897,.34],[.059,.925,.35],[.093,.922,.351],[.128,.9,.34],
      [.185,.875,.329],[.222,.883,.328],[.222,.898,.328],[.21,.896,.328]];
    const mirror=path=>path.map(([u,h,d])=>[sign*u,h,d]);
    sweep(green,.018,mirror(curl));
    sweep(verdigris,.005,mirror(curl.map(([u,h,d])=>[u,h+.011,d+.012])));
    bead(dark,sign*.074,.888,.345,.041,.035,.028);
    sweep(verdigris,.009,mirror([[.112,.906,.357],[.096,.877,.369],[.079,.868,.376],
      [.06,.877,.377],[.059,.896,.378],[.076,.902,.379],[.081,.891,.379]]));
    art.rod(green,at(sign*.008,.994,.337),at(sign*.032,1.042,.349),.014,true);
    bead(verdigris,sign*.021,.963,.373,.025,.025,.024);
    bead(dark,sign*.019,.957,.395,.009);
    bead(edge,sign*.018,.959,.402,.0035);
    for(let i=0;i<3;i++)bead(i%2?verdigris:green,sign*(.022-i*.006),.88-.022*i,.342,.017,.022,.012);
  }
  bead(green,0,.953,.345,.058,.065,.048);
  bead(verdigris,0,.935,.389,.05,.013,.029);
  bead(dark,0,.918,.384,.036,.013,.024);
  bead(green,0,.905,.382,.035,.009,.018);
}

export function mitchellFigure(parent){
  const art=miniature(true);
  mitchellFountain(art,0,0,0);
  return art.mesh(parent);
}
