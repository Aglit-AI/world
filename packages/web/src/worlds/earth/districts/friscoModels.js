// Original metric studies. One batched draw per site. Only the touched street
// cell owns geometry and material, even when a work spans a group of sculptures.
import * as T from 'three';
import {sculpture} from './artGeometry.js';

const seeingCenters=[[-3.03,-7.9],[-8.39,.39],[-2.19,8.15],[6.56,-5.28],[7.05,4.64]];

// From USGS 3DEP B23 and Surfacedesign’s plan at Piers 9–15. These
// footprints share the current street tile’s paving mask. Both models
// supply the visible paving and the matching walkable surface.
const apronYaw=.61025,inner=-5.1,outer=7.86,north=-12.04,south=25.68;
frisco.pavingOutline=id=>{
  // Clip the tall procedural meadow only inside the mown part of the lawn.
  // The ground layer still supplies grass, paths and terrain.
  if(id==='sf-crows')return [[-6.16,-3.54],[4.92,-4.2],[6.23,-1.7],[6.01,2.39],
    [3.28,4.57],[-2.05,4.96],[-4.42,3.58],[-5.85,1.46]];
  if(id==='sf-hilltop')return Array.from({length:48},(_,i)=>{
    const t=i*Math.PI/24;
    return [9.46*Math.sin(t),9.46*Math.cos(t)];
  });
  if(id!=='sf-barnacles')return;
  const c=Math.cos(apronYaw),s=Math.sin(apronYaw);
  return [[inner,north],[outer,north],[outer,south],[inner,south]].map(([a,b])=>[a*c+b*s,b*c-a*s]);
};

// The lawn faces the Ashbury crossing. The pair and its label are set
// directly on turf. Tree offsets and bark patterns estimated from both
// Masaki Omori views at bigartloop.org/jack-champion-an-attempted-murder.
// Keep these out of the journal turntable and the two sculpture outlines.
function panhandle({frame,grade,beam,oval,block,face,post}){
  const {sin,cos}=Math;
  frame();
  const y=grade(-.16,2.32);
  block(-.16,y+.147,2.32,.49,.037,.347,0x505454,0,0,.56);
  block(-.16,y+.166,2.333,.462,.009,.321,0xebe7d6,0,0,.56);
  for(const sign of [-1,1]){
    beam([sign*.17-.16,y-.06,2.23],[sign*.17-.16,y+.2,2.23],.016,0x373b39,.016,5);
    const a=sign*5.68,b=sign*.16,h=grade(a,b);
    block(a,h+.036,b,.27,.024,.19,0xb7b8aa,sign*.08,0,.16);
  }
  // Daisies, shed gum leaves and low blades, scattered in small colonies.
  for(let j=1;j<=164;j++){
    const u=j*2.399963,r=Math.sqrt(j/164);
    const x=5.72*cos(u)*r,z=.87+3.57*sin(u)*r;
    if(Math.abs(z)<.54&&Math.abs(x)>2||Math.abs(x+.16)<.35&&Math.abs(z-2.32)<.35)continue;
    const h=grade(x,z)+.016;
    for(let i=0;i<3;i++){
      const a=x+.076*sin(4*u+i),b=z+.086*cos(3*u+i);
      face([[a-.026,h-.019,b],[a+.026,h-.019,b],[a+.053*sin(u+i),h+.043+.024*cos(j+i),b+.038]],i?0x74973c:0x9ba451);
      if(j%6===0)face([[a-.032,h+.04,b],[a,h+.05,b+.025],[a+.026,h+.051,b],[a,h+.04,b-.022]],0xfff1ca);
    }
    if(j%4===1)face([[x-.095,h,z],[x,h+.009,z+.035],[x+.094,h,z+.036],[x,h+.012,z-.01]],0xb3945f);
  }
  // Two pale, peeling trunks set back from the bronze tails. Keep both
  // cross paths and the approach from Oak clear. All in the site's batch.
  for(const [x,z,r,hand] of [[-5.66,-7.2,.82,-1],[4.33,-7.81,.68,1]]){
    const h=grade(x,z),P=(a,b,c)=>[x+a*hand,h+b,z+c];
    const root=P(0,-.36,0),fork=P(-.34,5.97,.25);
    beam(root,fork,r,0xb49b79,r*.62,12);
    post(x,z,r*.93,h+5.85);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,c=cos(a),s=sin(a),t=.31+.46*sin(j*14)**2;
      const at=(v,w)=>P(r*(1-.38*v)*cos(a+w)-.34*v,6.33*v-.36,r*(1-.38*v)*sin(a+w)+.25*v);
      face([at(.02,0),at(t*.45,.21),at(t,.12),at(.38*t,-.15)],[0xdbcbac,0x8b694a,0xd2b793,0x73533e][j%4]);
      if(!(j%2))beam(P(c*r*.5,.75,s*r*.5),P(c*r*1.84,-.1,s*r*1.84),r*.37,0x876a4e,.054,6);
    }
    for(let j=0;j<5;j++){
      const a=j*2.4+hand,dx=cos(a),dz=sin(a),b=9+(j%3)*1.55;
      const arm=P(dx*1.96-.34,b,dz*1.83),top=P(dx*4.06,b+4.46,dz*3.68);
      beam(fork,arm,r*.46,0xbda684,.216,8);
      beam(arm,top,.225,0xd6c29c,.082,7);
      const twig=P(dx*4.68-dz*1.94,b+1.52,dz*4.22+dx*1.93);
      beam(arm,twig,.148,0xb9a383,.041,6);
      oval(...top,3.18,2.85,3.45,j%2?0x577847:0x4c7048,.23*dx,.3*dz,8);
      oval(...twig,2.35,2.29,2.7,j%2?0x698952:0x456946,-.22*dx,.19,7);
    }
  }
}

function pierNine({frame,grade,block,contact}){
  frame(0,0,apronYaw);
  // The coarse shoreline drops into the bay before the actual quay.
  // Sample only the landward edge. Surveyed surface approx 3.35–3.50 m,
  // rail at +7.14 m across and about 1.23 m above the promenade.
  let high=-Infinity,low=-.26;
  for(let j=0;j<=10;j++){
    const z=north+(south-north)*j/10;
    high=Math.max(high,grade(inner,z),grade(-3,z));
    low=Math.min(low,grade(outer,z)-.18);
  }
  const top=high+.065,d=south-north,z=(south+north)*.5;
  const w=outer-inner,x=(outer+inner)*.5;
  block(x,(top+low)/2,z,w,top-low,d,0xa8a39d);
  contact(x,z,w,d,top);
  for(let j=0;j<=23;j++){
    const y=north+j*d/23;
    if(j&&j<23)block(x,top+.002,y,w,.004,.023,0x938e89);
    block(7.14,top+.654,y,.079,1.18,.085,0x465c63);
    block(7.14,top+.19,y,.226,.25,.242,0x8e8d84);
  }
  for(let j=1;j<8;j++)block(inner+j*w/8,top+.003,z,.018,.004,d,0x99938f);
  block(7.14,top+.07,z,.33,.14,d,0xb6b4a7);
  for(const h of [.336,.528,.721,.914,1.22]){
    const r=h>1?.086:.026;
    block(7.14,top+h,z,r,r,d,h>1?0x7e9495:0x455d61);
  }
  contact(7.14,z,.28,d,top+1.263,0,top);
  return top;
}

export function frisco({id,x,z,work,art},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,point,grade,shape,contact,post,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const {PI,cos,sin,sqrt}=Math,tau=2*PI;
  const silver=0xb9cbd2,bright=0xeef8fd,edge=0x637888,gold=0xe9ac42,bronze=0x99613b,blue=0x237bb1,
    ink=0x1b2030,cream=0xf5e5c9,red=0xc52d30,rose=0xef6962;
  const pair=[-1,1],around=(n,fn)=>{for(let i=0;i<n;i++)fn(i*tau/n,i)};
  const rod=(p,q,r,c)=>beam(p,q,r,c,r,6);
  function loop(pts,r,c){
    for(let j=0;j<pts.length;j++)rod(pts[j],pts[(j+1)%pts.length],r,c);
  }
  function triangle(a,b,c,color){face([a,b,c],color)}
  function baseRing(r,h=.16){disk(0,0,-.15,h+.15,r,edge,r*.97)}
  function eye(a,h,b,r){
    oval(a,h,b,r,r,r,ink,0,0,10);
    oval(a+.2*r,h+.35*r,b+.81*r,.21*r,.21*r,.19*r,bright,0,0,6);
  }
  function profile(pts,d,c){
    const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    shape(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),c);
  }
  function head(mask){
    const col=mask?0x637589:0xceb6a0;
    const center=mask?2.8:2.16;
    const bands=[[-2,.46,.79],[-1.55,1.21,1.39],[-.73,1.54,1.56],[0,1.64,1.59],[.85,1.69,1.55],[1.58,1.35,1.26],[2.04,.81,.69],[2.2,.13,.13]];
    const scale=mask?1.11:1;
    function at(i,j){
      const [h,w,d]=bands[j],a=i*tau/16;
      return [w*sin(a),center+h*scale,d*cos(a)];
    }
    for(let i=0;i<16;i++)for(let j=0;j<7;j++){
      if(!mask&&((i===2||i===3)&&j>3||i>10&&i<14&&j<4||i===15&&j===6))continue;
      const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
      triangle(a,b,c,col+((i+j)%3)*0x060607);
      triangle(a,c,d,col);
      if(mask){
        const tint=[0x4bceff,0x6dfdeb,0xbc7bff,0x489dd5][(i+j)%4];
        rod(a,c,.025,tint);rod(a,b,.022,tint);rod(a,d,.022,tint);
      }
    }
    for(const s of pair){
      oval(.64*s,center+.04,1.44,.43,.095,.06,ink,s*.12);
      beam([.12*s,center+.25,1.59],[1.22*s,center+.34,1.18],.16,col,.07);
    }
    for(const s of pair)triangle([0,center+.28,1.62],[.38*s,center-.55,1.53],[0,center-.58,2.04],col);
    tube([[-.52,center-.98,1.4],[0,center-.93,1.55],[.5,center-.96,1.4]],.064,ink);
    disk(0,0,-.15,center-1.68,.96,edge,.76);
    if(mask)post(0,0,1.5,center+2.3);
    else{
      // Alta Plaza: temple band, projecting nose and brows.
      post(0,0,1.69,center+2.2);
      post(0,1.66,.38,center+.34);
      for(const sign of pair)post(sign*1.04,1.32,.26,center+.42);
    }
  }
  switch(id){
  case 'sf-crows':{
    // Champion's birds have very different throats and stances. Loft the
    // figures in profile, then run the pinions down into their supporting tails.
    for(const side of pair){
      const tall=side===1;
      frame(3.62*side,.09*side,tall?PI-.045:.055);
      const coat=0x29292c,jet=0x19191c,rim=0x565557;
      const datum=grade(0,0),start=vertices.length;
      const turf=(a,b)=>grade(a,b)-datum;
      const h=tall?1.84:1.51;
      function skin(stations,col,segments=14){
        grid(stations.length-1,segments,(u,v)=>{
          const [a,y,r,w]=stations[Math.round(u*(stations.length-1))];
          return [a,y+r*cos(tau*v),w*sin(tau*v)];
        },col);
      }
      skin([[-1.01,.68,.025,.025],[-.81,.81,.178,.21],[-.51,.94,.32,.32],
        [-.22,1.02,.39,.389],[.04,tall?1.13:1.066,.381,.377],
        [.32,tall?1.35:1.14,tall?.36:.33,.325],[.57,h-.409,.282,.306],
        [.8,h-.309,.252,.251],[1.03,h-.227,.179,.19],[1.115,h-.205,.022,.03]],coat);
      skin([[.36,h-.4,.082,.113],[.52,h-.27,.177,.209],[.73,h-.202,.19,.236],
        [.855,h-.17,.175,.226],[1.038,h-.17,.143,.171],[1.18,h-.16,.078,.11],[1.24,h-.155,.021,.029]],0x252836);
      const gape=h-.19;
      skin([[.997,gape,.06,.131],[1.115,gape+.035,.087,.13],[1.29,gape+.078,.059,.105],
        [1.5,gape+(tall?.124:.075),.045,.068],[1.692,gape+(tall?.146:.061),.025,.031],[1.765,gape+(tall?.13:.032),.004,.004]],rim,10);
      skin([[.9,gape-.103,.079,.146],[1.14,gape-.119,.069,.115],[1.38,gape-.154,.045,.083],
        [1.55,gape-(tall?.169:.177),.034,.065],[1.698,gape-(tall?.16:.178),.006,.008]],jet,10);
      for(const t of pair){
        oval(.937,h-.147,t*.206,.048,.048,.023,0x705b3d,0,0,10);
        oval(.94,h-.145,t*.219,.039,.039,.022,jet,0,0,10);
        oval(.952,h-.128,t*.238,.011,.011,.008,bright,0,0,6);
        oval(1.204,gape+.081,t*.109,.057,.017,.014,ink,.13,0,7);
        const hip=-.14+.127*t,ankle=hip-.14;
        const foot=ankle+.286,depth=t*.198;
        const y=turf(foot,depth)+.052;
        // Low steel shoe under each foot, not a shared raised plinth.
        block(foot+.088,y-.061,depth,.443,.052,.248,0x343537);
        const knee=[ankle,.49,depth],toe=[foot,y,depth];
        beam([hip,.97,t*.166],knee,.143,jet,.068,9);
        beam(knee,toe,.063,0x514f4b,.042,8);
        for(let i=0;i<6;i++){
          const k=.15+i*.13;
          beam([ankle+.286*k,.49+(y-.49)*k,depth],[ankle+.286*(k+.035),.49+(y-.49)*(k+.035),depth],.067-.023*k,rim,.062-.02*k,7);
        }
        for(const d of [-1,0,1]){
          const b=depth+.117*d;
          tube([toe,[foot+.143,y+.014,depth+.07*d],[foot+.306-.039*Math.abs(d),turf(foot+.27,b)+.031,b]],.025,coat,false,5,5);
        }
        // Tapered, overlapping flight feathers, folded against the flank.
        oval(-.28,tall?1.139:1.087,t*.267,.663,.284,.161,coat,tall?.49:.33);
        for(let j=0;j<7;j++){
          const a=.1-j*.073,b=.282+.029*sin(j*.8),f=tall?.17:.035;
          const front=[a,1.27+f-.057*j,t*b];
          const back=[-1.44+j*.096,.42-.021*j,t*(.124+.032*j)];
          beam(front,back,.122,j%2?0x302e2e:0x413f40,.018,8);
          beam([a,front[1],front[2]+t*.117],[back[0],back[1]+.008,back[2]+t*.018],.013,rim,.004,5);
        }
        for(let j=0;j<4;j++)for(let k=0;k<4;k++){
          const a=.061-.133*k-.058*j,y=1.234-.034*k-.082*j+(tall?.075:0);
          oval(a,y,t*(.376+.044*sin((k+1)*.65)-.017*j),.161,.062,.033,(k+j)%2?0x414042:0x353638,tall?.52:.35,0,7);
          const v=t*(.409+.044*sin((k+1)*.65)-.017*j);
          face([[a+.071,y+.038,v],[a-.135,y-.041-(tall?.026:0),v-t*.011],[a-.039,y+.003,v+t*.007]],0x585757);
        }
      }
      for(let j=-3;j<=3;j++){
        const b=.096*j,end=-1.816+.027*Math.abs(j);
        tube([[-.48,.951,j*.039],[-.973,.697,b*.51],[-1.384,.34,b*.78],[end,turf(end,b)+.044,b]],.083,(j&1)?jet:coat,false,7,8);
      }
      for(let j=0;j<5;j++)beam([.661+j*.045,h-.443,.026],[.486+j*.038,h-.695,.01],.079,ink,.007,6);
      for(let j=start+1;j<vertices.length;j+=3)vertices[j]+=datum;
      contact(-.213,0,1.87,.86,datum+h-.123);
      contact(-1.431,0,.758,.68,datum+.54);
    }
    if(store)panhandle({frame,grade,beam,oval,block,face,post});
    break;
  }
  case 'sf-jax':
    for(const [a,b,t,col] of [[-4,-.8,-.2,red],[-2,1.54,1,blue],[0,-1.3,-.51,gold],[2.3,1.46,.63,0x699348],[4.31,-1.6,.2,0xd46028]]){
      frame(a,b,t);
      around(3,(v,j)=>{
        for(const s of pair){
          const p=[.95*cos(v)*s,.69+.67*s,.95*sin(v)*s];
          beam([0,.69,0],p,.143,col,j===0?.032:.111);
          if(j!==0){
            const r=.194;
            oval(...p,r,r,r,col);
            // The raised steel balls extend beyond the central post at torso height.
            if(store&&s>0){
              const [u,h,w]=point(...p),y=offset.y+base+h;
              store.add({x:x+offset.x+u,z:z+offset.z+w,r,lo:y-r,top:y+r,
                kind:'thing',fixed:true,crossbar:true});
            }
          }
        }
      });post(0,0,.6,1.32);
    }break;
  case 'sf-smile':case 'sf-kind':{
    const word=id==='sf-kind'?'K ND':'SM LE';
    const strokes={K:'00 04/02 34/02 30',N:'00 04 30 34',D:'00 04 24 33 31 20 00',S:'34 04 02 32 30 00',
      M:'00 04 1.52 34 30',L:'04 00 30',E:'34 04 00 30/02 22'};
    for(let i=0;i<word.length;i++){
      const c=word[i];
      if(c===' ')continue;
      const first=vertices.length,center=(i-(word.length-1)/2)*1.79;
      frame(center,0,0);
      for(const part of strokes[c].split('/')){
        const p=part.split(' ').map(s=>[(Number(s.slice(0,-1))-1.5)*.394,Number(s.at(-1))*.442+.176]);
        for(let j=1;j<p.length;j++){
          const [a,y]=p[j-1],[b,h]=p[j],l=Math.hypot(b-a,h-y),t=Math.atan2(h-y,b-a);
          block((a+b)/2,(y+h)/2,0,l+.335,.347,.55,0x997456,0,t);
          block((a+b)/2,(y+h)/2,.282,l+.305,.324,.02,0xe0c19a,0,t);
        }
      }
      if(id==='sf-kind')contact(0,0,1.49,.59,2.14);
      else if(store){
        // The sloping M projects into the walk-through i gap. Bound each
        // letter separately using its framed strokes and front facing.
        let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity,top=-Infinity;
        for(let k=first;k<vertices.length;k+=3){
          left=Math.min(left,vertices[k]);right=Math.max(right,vertices[k]);
          top=Math.max(top,vertices[k+1]);
          back=Math.min(back,vertices[k+2]);front=Math.max(front,vertices[k+2]);
        }
        contact((left+right)/2-center,(back+front)/2,right-left,front-back,top);
      }
    }break;
  }
  case 'sf-naga':{
    const col=0x71979a;
    // Three separate crests suggest the underwater length of the body.
    for(let i=0;i<3;i++){
      const a=7.55-i*7.84,r=3.78-i*.28;
      const spine=t=>[a-r*cos(t),-.35+(3.58-i*.56)*sin(t),.68*sin(2*t)];
      tube(path(19,u=>spine(u*PI*19/18)),.91-i*.14,col,false,12,24);
      for(let j=1;j<14;j++){
        const t=j*PI/14,p=spine(t),h=.91-i*.14;
        beam(p,[p[0]+.42,p[1]+h+.66,p[2]],.37,silver,.016,6);
        for(const s of pair)oval(p[0],p[1]+.1,p[2]+s*h*.87,.43,.48,.11,j%2?silver:0x58898a,-.4);
      }
    }
    tube([[-10,0,0],[-11.8,2,.2],[-11.56,4.3,0],[-12.32,5.73,.2]],1.12,col);
    oval(-12.41,5.77,0,1.55,1.13,1.23,silver);
    oval(-13.82,5.38,0,1.29,.64,.93,col,.18);
    for(const s of pair){
      beam([-12,6,s*.64],[-10.99,7.62,s*1.16],.29,bright,.03);
      oval(-13,5.95,s*.96,.35,.29,.2,gold);
      oval(-13.07,5.95,s*1.12,.12,.18,.09,ink);
      tube([[-14.6,5.29,s*.66],[-15,4.3,s*1.28],[-13.6,3.62,s*2.08]],.069,gold);
    }
    break;
  }
  case 'sf-spinner':{
    baseRing(.78,.24);disk(0,0,.21,.24,.34,ink);
    const g=new T.DodecahedronGeometry(1,1),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const a=v.getX(i),h=v.getY(i),b=v.getZ(i),s=1+.091*sin(a*8+b*6+h*3.3);
      v.setXYZ(i,(a*1.36-.34*h)*s,Math.max(.41,Math.min(3.05,1.69+1.47*h*s)),b*1.14*s);
    }
    shape(g,0x90867c);post(0,0,1.08,3.02);break;
  }
  case 'sf-seed':
    for(const s of pair){
      frame(.57*s,0);
      function seed(u,v){
        const a=u*PI,h=4.53*v,r=1.81*Math.pow(sin(PI*v),.58)*(1.26-v*.64);
        return [s*r*sin(a),h,r*cos(a)];
      }
      for(let j=0;j<=14;j++)tube(path(18,u=>seed(j/14,u*18/17)),.039,silver);
      for(let j=1;j<14;j++){
        const rib=path(17,u=>seed(u*17/16,j/14)),r=.038;
        tube(rib,r,0xe2c68f);
        // Follow the two torso-height ribs on the sloped lawn, leaving the central aisle clear.
        if(store&&(j===4||j===5))for(let i=1;i<rib.length;i++){
          const [a,h,b]=point(...rib[i-1]),[u,,v]=point(...rib[i]),y=offset.y+base+h;
          const t=Math.atan2(b-v,u-a);
          store.add({x:x+offset.x+(a+u)/2,z:z+offset.z+(b+v)/2,
            hx:Math.hypot(u-a,v-b)/2,hz:r,c:cos(t),s:sin(t),lo:y-r,top:y+r,
            kind:'thing',fixed:true,crossbar:true});
        }
      }
      oval(.48*s,.46,0,.71,.11,1.23,cream);contact(s*.56,0,1.03,2.4,.52);
    }break;
  case 'sf-axis':{
    // Planes at |x|=2 and |x|+|y|+|z|=3 cut the exact truncated octahedron.
    const verts=[];
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)
      if(a*a+b*b+c*c===5)verts.push(new T.Vector3(a,b,c));
    for(const v of verts)for(const u of verts)if(v.distanceToSquared(u)===2&&verts.indexOf(v)<verts.indexOf(u)){
      const at=t=>[1.21*t.x,2.46+1.21*t.y,1.21*t.z];
      rod(at(v),at(u),.073,bronze);
      const mid=v.clone().lerp(u,.5);
      for(const n of [new T.Vector3(Math.sign(mid.x),Math.sign(mid.y),Math.sign(mid.z)),new T.Vector3(...mid.toArray().map(x=>Math.abs(x)===2?Math.sign(x):0))]){
        if(!n.lengthSq())continue;
        const a=at(v),b=at(u),o=at(n.multiplyScalar(n.lengthSq()===1?2:1));
        const A=k=>o.map((v,i)=>v+(a[i]-v)*k),B=k=>o.map((v,i)=>v+(b[i]-v)*k);
        face([a,b,B(.82),A(.82)],0xbb8841);rod(o,a,.026,gold);
        face([A(.3),B(.3),B(.46),A(.46)],bronze);
        rod(A(.52),B(.88),.029,bronze);rod(B(.52),A(.88),.029,bronze);
      }
    }
    // The four low side vertices extend beyond the central collider.
    if(store)for(const v of verts)if(v.y===-1){
      const [u,h,w]=point(1.21*v.x,2.46+1.21*v.y,1.21*v.z),y=offset.y+base+h,r=.073;
      store.add({x:x+offset.x+u,z:z+offset.z+w,r,lo:y-r,top:y+r,
        kind:'thing',fixed:true,crossbar:true});
    }
    post(0,0,2.23,4.84);break;
  }
  case 'sf-octavius':{
    const palette=[0xde713a,0x2396a2,0x289fae,0x523976,0xe9b04f];
    oval(0,1.16,-.51,1,1.02,1.27,palette[1],0,.33);
    around(8,(a,j)=>{
      frame(0,0,a);
      const line=path(24,u=>[.79*sin(5*u+.66)+.42*sin(10*u),.24+.27*cos(6*u)+.4*u,.41+(4.19-.81*Math.abs(sin(a)))*u]);
      tube(line,.246,palette[j%2?1:3],false,9,34);
      line.forEach(([x,h,z],i)=>{
        oval(x,h+.202,z,.158,.059,.129,palette[(j+i)%5],0,0,6);
        if(i%2===0)oval(x+.201,h,z,.069,.105,.083,cream,0,0,6);
      });
    });
    frame();
    for(const s of pair){
      oval(.58*s,1.22,.43,.33,.32,.21,gold);
      eye(.58*s,1.23,.59,.174);
    }
    around(16,(a,i)=>{for(let j=0;j<4;j++){
      const b=.28*j;
      oval(cos(a)*cos(b),1.23+.97*sin(b),-.51+1.25*sin(a)*cos(b),.145,.113,.099,palette[(i+j)%5],0,0,6);
    }});
    post(0,0,1.04,2.1);break;
  }
  case 'sf-whispers':
    baseRing(.74,.52);
    disk(0,0,.5,.93,.22,ink);
    oval(0,2.36,0,.76,1.34,.48,0x634f40);
    for(let i=-5;i<=5;i++)beam([.13*i,1.43+.04*Math.abs(i),.15],[.14*i,3.88-.14*Math.abs(i),.07],.086,i%2?bronze:edge,.063,6);
    for(const s of pair){
      hoop(.32*s,2.65,.48,.22,.066,bronze);
      oval(.31*s,2.65,.46,.19,.078,.1,ink);
      rod([0,3.1,.5],[.7*s,2.83,.32],.065,gold);
      tube([[.4*s,2.86,0],[.75*s,3.53,.12],[.48*s,3.96,0]],.076,edge);
    }
    beam([0,2.19,.78],[0,3.24,.51],.16,bronze,.06,6);
    oval(0,1.8,.44,.34,.078,.1,ink);post(0,0,.68,3.92);break;
  case 'sf-archeology':head(false);break;
  case 'sf-neural':{
    // NewClear Neural at Bayview Gateway. Face toward the open end of the quay.
    frame(0,0,1.496);
    const frost=0xc1cbe7, ice=0xd6e2f2, lilac=0x99a3c7, slate=0x727fa4,
      violet=0x606886, shade=0x474a69, deep=0x383d56, seam=0x212638;
    // The outer edge of each half profile meets five folds around the nape.
    // Each row goes from the centreline to the temple, then gives rear depth.
    const skin=[
      [[0,.07,1.14],[.33,.07,1.14],[.67,.07,.99],[.95,.07,.73],[1.13,.07,.39],[1.19,.07,0],1.13],
      [[0,.54,1.06],[.44,.54,1.01],[.68,.55,.86],[.97,.58,.61],[1.09,.57,.29],[1.13,.55,0],1.08],
      [[0,.88,1.04],[.32,.89,1.02],[.65,.94,.86],[.93,.98,.54],[1.01,1.01,.28],[1.04,1.02,0],1.06],
      [[0,.99,1.31],[.31,.99,1.305],[.56,1.03,1.15],[.89,1.10,.84],[.99,1.18,.49],[1.05,1.24,0],1.09],
      [[0,1.21,1.46],[.25,1.21,1.46],[.58,1.40,1.18],[.83,1.53,1],[1.00,1.47,.59],[1.05,1.48,0],1.13],
      [[0,1.51,1.34],[.29,1.51,1.34],[.54,1.56,1.25],[.79,1.59,1.13],[.98,1.7,.66],[1.06,1.73,0],1.16],
      [[0,1.68,1.51],[.36,1.68,1.48],[.55,1.72,1.31],[.80,1.84,1.09],[1,1.87,.76],[1.08,1.92,0],1.19],
      [[0,1.79,1.455],[.32,1.8,1.43],[.52,1.81,1.295],[.80,1.84,1.09],[1.01,1.98,.74],[1.11,2.06,0],1.23],
      [[0,1.88,1.39],[.29,1.97,1.39],[.53,1.93,1.25],[.80,1.84,1.09],[1.06,2.16,.78],[1.15,2.20,0],1.26],
      [[0,2.26,1.38],[.13,2.26,1.38],[.42,2.32,1.28],[.84,2.35,1.22],[1.08,2.35,.87],[1.17,2.4,0],1.29],
      [[0,2.415,1.73],[.16,2.415,1.69],[.49,2.37,1.45],[.80,2.46,1.22],[1.14,2.57,.84],[1.22,2.62,0],1.32],
      [[0,3.02,1.49],[.16,3.04,1.42],[.52,3.04,1.24],[.93,2.85,1.16],[1.23,2.95,.75],[1.28,3.0,0],1.36],
      [[0,3.43,1.295],[.27,3.33,1.29],[.54,3.115,1.18],[.94,3.05,1.04],[1.185,3.08,.82],[1.33,3.20,0],1.39],
      [[0,3.43,1.295],[.27,3.33,1.29],[.54,3.30,1.32],[.94,3.20,1.12],[1.185,3.08,.82],[1.33,3.20,0],1.39],
      [[0,3.46,1.31],[.26,3.36,1.34],[.52,3.49,1.37],[.88,3.57,1.17],[1.125,3.45,.87],[1.38,3.53,0],1.42],
      [[0,3.81,1.36],[.30,3.81,1.35],[.58,3.85,1.26],[.82,3.91,1.15],[1.16,3.80,.84],[1.42,3.73,0],1.45],
      [[0,3.87,1.34],[.31,3.87,1.31],[.57,4.01,1.22],[.81,4.18,1.08],[1.18,4.02,.77],[1.43,3.86,0],1.45]
    ];
    const planes=[
      [slate,lilac,slate,violet,slate],[deep,shade,violet,slate,violet],
      [shade,shade,violet,lilac,slate],[slate,slate,violet,slate,lilac],
      [frost,lilac,slate,shade,violet],[shade,deep,violet,slate,slate],
      [slate,lilac,violet,shade,violet],[deep,shade,shade,slate,slate],
      [lilac,lilac,shade,violet,slate],[deep,seam,violet,slate,violet],
      [ice,frost,lilac,lilac,slate],[frost,lilac,lilac,frost,slate],
      [],[shade,frost,ice,frost,violet],[deep,deep,shade,shade,violet],
      [slate,lilac,slate,lilac,slate]
    ];
    const ring=skin.map(r=>{
      const pts=r.slice(0,5);
      for(let i=0;i<6;i++){
        const a=i*PI/10;
        pts.push([i===5?0:r[5][0]*cos(a),r[5][1],-r[6]*sin(a)]);
      }
      for(let i=9;i>0;i--)pts.push([-pts[i][0],pts[i][1],pts[i][2]]);
      return pts;
    });
    const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
    for(let j=0;j<ring.length-1;j++){
      if(j===12)continue; // The slit between the eyelids is open to the lattice.
      for(let i=0;i<20;i++){
        const k=(i+1)%20,f=i<10?i:19-i;
        const a=ring[j][i],b=ring[j][k],c=ring[j+1][k],d=ring[j+1][i];
        const col=f<5?planes[j][f]:[slate,violet,slate,lilac][(i+3*j)%4];
        const alt=col+((j+f)%3===0?0x0b090a:0x060709);
        if(((f+j)%2===0)===(i<10)){
          if(!same(b,c))triangle(a,b,c,col);
          if(!same(a,d))triangle(a,c,d,alt);
        }else{
          if(!same(a,d))triangle(a,b,d,alt);
          if(!same(b,c))triangle(b,c,d,col);
        }
      }
    }
    for(const s of pair){
      // Fold the thin cut edges into the mask, leaving the sky visible through both eyes.
      for(const row of [12,13])for(let i=1;i<4;i++){
        const v=skin[row][i],w=skin[row][i+1];
        const edgeAt=(p,t)=>[s*p[0],p[1]+t*(row===12?-.018:.015),p[2]-.073*t];
        face([edgeAt(v,0),edgeAt(w,0),edgeAt(w,1),edgeAt(v,1)],row===13?deep:0x586588);
      }
      for(let i=0;i<3;i++){
        const a=skin[7][i],b=skin[7][i+1];
        face([[a[0]*s,a[1],a[2]+.006],[b[0]*s,b[1],b[2]+.006],
              [b[0]*s,b[1]-.011,b[2]+.015],[a[0]*s,a[1]-.011,a[2]+.015]],seam);
      }
    }
    // Thin open triangulated shell with a cold strip along the metal channels.
    const rail=(p,q,r,c)=>{
      const axis=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
      const out=new T.Vector3(p[0]+q[0],p[1]+q[1]-7.75,p[2]+q[2]);
      const side=out.cross(axis).normalize();
      const n=axis.clone().cross(side).normalize();
      const at=(o,a,b)=>[o[0]+r*(side.x*a+n.x*b),o[1]+r*(side.y*a+n.y*b),o[2]+r*(side.z*a+n.z*b)];
      const P=[at(p,-1,0),at(p,-.45,1),at(p,.45,1),at(p,1,0),at(p,0,-1)];
      const Q=[at(q,-1,0),at(q,-.45,1),at(q,.45,1),at(q,1,0),at(q,0,-1)];
      for(let i=0;i<5;i++){
        const j=(i+1)%5;
        face([P[i],Q[i],Q[j],P[j]],i===1?c:i<3?0x8ba6b1:0x536674);
      }
    };
    let lower=ring[16];
    for(const [y,r,d] of [[4.34,1.36,1.38],[4.79,1.14,1.20],[5.18,.79,.86],[5.394,.39,.42]]){
      const upper=path(20,u=>[r*sin(u*tau),y,-.05+d*cos(u*tau)]);
      for(let i=0;i<20;i++){
        const k=(i+1)%20;
        rail(lower[i],lower[k],.014,0xc0deec);
        rail(lower[i],upper[i],.016,0xd3f6ff);
        rail(lower[i%2?k:i],upper[i%2?i:k],.012,0x92e1fa);
      }
      lower=upper;
    }
    for(let i=0;i<20;i++){
      rail(lower[i],lower[(i+1)%20],.012,0xc0deec);
      rail(lower[i],[0,5.47,-.05],.012,0xbdefff);
    }
    disk(0,-.05,5.455,.031,.057,0x94b6c3,.041,10);
    const floor=Math.min(-.09,...ring[0].map(([a,,b])=>grade(a,b)-.04));
    disk(0,0,floor,.048-floor,1.24,deep,1.24,16);
    disk(0,0,.048,.027,1.257,slate,1.257,16);
    around(12,t=>{
      const a=1.365*sin(t),b=1.365*cos(t),y=grade(a,b);
      disk(a,b,y-.047,.058,.126,0x778290,.118,10);
      oval(a,y+.01,b,.115,.072,.115,0xc8d5df,0,0,8);
    });
    post(0,0,1.18,1.43);
    post(0,0,1.365,4.43,1.43);
    post(0,-.05,1.09,5.05,4.43);
    post(0,-.05,.54,5.486,5.05);
    break;
  }
  case 'sf-launch':{
    const tip=[3.94,3.86,0],heel=[-3.2,.12,0];
    for(const s of pair){
      const ridge=[-3,1.41,.37*s],corner=[-3.84,1.35,2.94*s];
      triangle(tip,ridge,corner,s===1?bright:silver);triangle(tip,ridge,heel,s===1?edge:silver);
      loop([tip,ridge,corner],.048,silver);rod(ridge,heel,.048,silver);
    }
    rod(tip,heel,.063,edge);contact(-2.6,0,1.26,.56,1.56);break;
  }
  case 'sf-unsafe':{
    const fin=[[-2.06,-.2],[-1.6,.68],[-1.26,1.77],[-.58,2.66],[.09,3.19],[1.2,3.86],[.85,2.98],[.69,2.03],[.82,1.35],[1.49,.31],[1.83,-.2]];
    profile(fin,.48,silver);
    for(let j=0;j<8;j++)beam([-1.58+.298*j,.05,.24],[1.03,3.65,.24],.015,bright,.007,5);
    // Follow the fin's taper above the broad foot, including the swept tip.
    for(const [lo,hi] of [[0,.68],[.68,1.35],[1.35,1.77],[1.77,2.03],[2.03,2.66],[2.66,3.19],[3.19,3.86]]){
      const xs=[];
      for(let i=1;i<fin.length;i++){
        const [a,h]=fin[i-1],[b,k]=fin[i];
        for(const y of [lo,hi])if((y-h)*(y-k)<=0)xs.push(a+(b-a)*(y-h)/(k-h));
        if(h>lo&&h<hi)xs.push(a);
      }
      const left=Math.min(...xs),right=Math.max(...xs);
      contact((left+right)/2,0,right-left,.5,hi,0,lo||-Infinity);
    }
    break;
  }
  case 'sf-penny':{
    const penny=0xb0683e,coin=0xdb9761,dark=0x694637;
    pair.forEach(s=>{
      beam([s*.43,0,0],[s*.4,1.64,0],.18,dark,.215);
      oval(s*.52,.085,.23,.35,.12,.61,dark);
    });
    oval(0,1.69,0,1.29,.91,1.54,penny);
    tube([[0,2,.84],[0,2.78,1.21],[0,3.95,.99],[0,4.48,1.46]],.297,dark);
    oval(0,4.45,1.52,.45,.42,.63,dark);
    oval(0,4.36,2.17,.288,.153,.52,ink);
    for(const s of pair){
      oval(.36*s,4.36,1.51,.105,.19,.32,cream);
      oval(.362*s,4.59,1.77,.061,.064,.071,ink);
      oval(1.67*s,2.78,0,.62,1.8,.38,penny,-s*.74);
      for(let i=0;i<7;i++)oval((1.39+i*.184)*s,3.18+.68*sin(.54*i),-.74+.235*i,.164,.85,.21,i%2?penny:coin,-s*(.36+i*.093));
      for(let j=0;j<6;j++)for(let i=0;i<7;i++)oval((.87+.207*i+.124*j)*s,1.84+.19*i+.34*j,.38,.166,.193,.04,(i+j)%2?coin:penny,0,0,7);
    }
    post(0,0,.92,2.5);break;
  }
  case 'sf-desert':{
    const colors=[0x34859f,0x62b6c3,0x4673a7,0xe68b3c,0x64c8b9,cream];
    function skin(u,v){
      const a=tau*v,r=Math.pow(Math.max(.001,sin(PI*u)),.58)*(1.35-.95*u);
      return [-3.49+u*6.17,1.42+cos(a)*r+.29*sin(4*u),sin(a)*r+.58*sin(u*6)];
    }
    for(let j=0;j<24;j++)for(let k=0;k<16;k++){
      const at=(a,b)=>skin((j+a)/24,(k+b)/16);
      face([at(0,0),at(1,0),at(1,1),at(0,1)],colors[k>=5&&k<=10?5:(k+2*j)%5]);
    }
    profile([[-1.16,2.22],[.14,3.61],[.18,2.81],[.67,2.12]],.15,blue);
    profile([[2.2,1.39],[3.86,2.89],[3.16,1.31],[3.71,.14],[2.17,1.11]],.28,0x288e9c);
    for(const s of pair){
      triangle([-.91,1.44,.4+.8*s],[.17,1.4,.53+.68*s],[.87,.45,.38+2.04*s],blue);
      oval(-2.54,1.96,.46+.74*s,.136,.12,.07,ink);
      for(let j=0;j<4;j++)rod([-1.87+.17*j,1.56,.63+s*.96],[-1.78+.17*j,2.09,.63+s*.96],.026,ink);
    }
    for(const a of [-1,.99])disk(a,0,0,1.55,.13,edge);
    contact(0,0,4.4,1.22,2.12);break;
  }
  case 'sf-pulse':{
    const tint=[0x00b1d6,0x6c54d3,0xf4914a,0xf74899,0x60dcc6,0xb288fa];
    for(let j=0;j<12;j++){
      const a=j*PI/12,b=(j+1)*PI/12;
      function p(t,k,s){return [cos(t)*(2.5+k*1.18),-.12+sin(t)*(4.28+k*1.44),s*(.46+.4*k)]}
      const peak=[3.94*cos((a+b)/2),6.1*sin((a+b)/2),0];
      for(const s of pair){
        const v=[p(a,0,s),p(a,1,s),p(b,1,s),p(b,0,s)];
        v.forEach((q,i)=>triangle(q,v[(i+1)%4],peak,tint[(j+i+(s===1?0:2))%6]));
        loop(v,.044,silver);rod(v[0],peak,.035,bright);
        triangle(v[0],v[3],p(a,0,-s),tint[j%6]);
      }
    }
    // Bound the faceted opening and outer points in horizontal bands.
    for(let i=0;i<25;i++){
      const lo=i*.25,hi=lo+.25;
      const inner=Math.max(0,2.5*sqrt(Math.max(0,cos(PI/24)**2-((hi+.164)/4.28)**2))-.044);
      const outer=3.94*sqrt(1-(Math.max(0,lo-.044)/6.1)**2)+.044;
      if(inner)for(const s of pair)contact(s*(inner+outer)/2,0,outer-inner,1.81,hi,0,i?lo:-Infinity);
      else contact(0,0,2*outer,1.81,hi,0,lo);
    }
    break;
  }
  case 'sf-frame':
    for(const s of pair){
      for(let i=0;i<5;i++){
        const c=[0xb37a20,0xefbe51,0x9f6220,0xffdf8a,0xe7a633][i],r=i*.081;
        block(s*(2.23-r),1.83,0,.1,3.66-2*r,i%2?.41:.31,c);
        block(0,1.83+s*(1.78-r),0,4.44-2*r,.1,i%2?.41:.31,c);
      }
      for(const t of pair)for(let j=0;j<6;j++)oval(s*(2.06+.15*cos(j*PI/3)),1.83+t*1.59+.15*sin(j*PI/3),.22,.117,.116,.066,gold);
      contact(s*2.06,0,.46,.44,3.66);
    }
    contact(0,0,4.46,.46,.424);
    contact(0,0,3.72,.41,3.66,0,3.236);break;
  case 'sf-atabey':
    oval(.1,2.72,0,1.33,2.64,.92,silver,-.37);
    for(const s of pair){
      for(let j=0;j<10;j++){
        const t=-1+j*.22,r=cos(t),m=1+Math.floor(3*r);
        for(let i=-m;i<=m;i++){
          const u=i/(m+.5),a=1.33*r*u,h=2.64*sin(t);
          oval(.1+.934*a+.358*h,2.72+.934*h-.358*a,s*.926*r*sqrt(1-u*u),.22,.233,.066,(i+j)%2?bright:silver,-.37,0,7);
        }
      }
      oval(1.4,4.45,s*.61,.22,.209,.084,gold);oval(1.4,4.45,s*.675,.123,.109,.076,ink);
      triangle([0,3,s*.92],[.7,2.81,s*.82],[-.6,1.75,s*2.16],edge);
    }
    hoop(1.04,5.03,0,.41,.115,silver,PI/2-.34);
    triangle([-1.19,.15,0],[-2.04,2.92,0],[-.82,2.17,0],edge);
    post(-.45,0,.87,3.91);
    // Thin tail extends past the body at pedestrian height.
    contact(-1.31,0,.72,.04,2.17,0,.15);break;
  case 'sf-louis':
    for(let j=0;j<5;j++){
      const radius=[3.24,3.03,2.6,1.93,.92][j],n=[13,13,12,9,5][j];
      around(n,(a,i)=>{
        if(j<3&&i===0)return;
        const t=a+j*.08;
        frame(radius*sin(t),radius*cos(t),t);
        const w=radius*PI/n+.031,h=.44+.03*sin(13*i);
        const rim=(v,b)=>[w*cos(v),.39+j*.842+h*sin(v),b-.21*j*sin(v)];
        grid(16,1,(u,v)=>rim(tau*u,v*1.1-.55),i%2?0xa25030:0x8e422d);
        for(const s of pair)loop(path(16,u=>rim(tau*u,s*.55)),.025,0xbd7548);
        if(!j)contact(0,0,w*2,1.03,2.32);
      });
    }break;
  case 'sf-lips':
    for(const s of pair)grid(32,10,(u,v)=>{
      const a=Math.abs(2*u-1),t=v*tau;
      const r=(1-a*a)*(s===1?.53+.17*sin(a*PI*1.78):.64);
      return [(2*u-1)*3.26,1.35+s*(.029+r*(1.06+sin(t))+.14*a*a),r*cos(t)];
    },s===1?0xe9273f:0xc51332);
    block(0,.078,0,3.8,.21,1.11,ink);
    // Follow the taper beyond the plinth. Both tips are at head height.
    contact(0,0,3.8,1.31,2.71);
    for(const s of pair){
      contact(s*2.25,0,.7,.85,2.14);
      contact(s*2.93,0,.66,.47,1.8);
    }
    break;
  case 'sf-cupids-span':{
    // USGS CA_SanFrancisco_1_B23. The limbs meet the berm at very
    // different angles. Use measured centerlines, not a mirrored arc.
    const limbs=[
      [[-3.97,-.54,-8],[-4.12,3.1,-10.31],[-4.37,7.5,-11.8],[-4.76,11.1,-14.51],[-4.91,13.5,-17.1],[-5.7,14.6,-19.54]],
      [[2.21,-.5,8.32],[3.38,2.43,11.42],[4.74,4.27,14.2],[6.05,4.33,16.7],[7.29,3.56,19.3]]
    ];
    const knock=[2.45,18.2,1.18];
    for(const limb of limbs){
      const curve=new T.CatmullRomCurve3(limb.map(p=>new T.Vector3(...p)));
      for(let i=0;i<22;i++){
        const a=curve.getPoint(i/22).toArray(),b=curve.getPoint((i+1)/22).toArray();
        const r=i=>.97-.59*(i/22);
        beam(a,b,r(i),i===18||i===20?0x583529:0xbb6331,r(i+1),12);
      }
      rod(limb.at(-1),knock,.122,0x433b31);
      post(limb[0][0],limb[0][2],1.1,2.45);
    }
    const start=[-3.65,-.58,-2.04],tip=[3.02,20.1,1.45];
    beam(start,tip,.51,0xe7bd73,.46,16);
    function feather(h,w,a){return [start[0]+(h+.58)*.322+w*cos(a),h,start[2]+(h+.58)*.169+w*sin(a)]}
    around(3,a=>{
      a+=PI/2;
      for(let j=0;j<12;j++){
        const h=11.85+j*.62;
        face([feather(h,.36,a),feather(h-1.33,2.84,a),feather(h-.78,2.84,a),feather(h+.57,.36,a)],j%2?0xc52c26:0xe73726);
      }
      triangle(feather(19.19,.35,a),feather(17.94,2.84,a),feather(20.12,.36,a),red);
    });
    post(-3.32,-1.82,.7,3.68);
    break;
  }
  case 'sf-aurora':{
    // A strip of 120 creased triangles closes into an upright wheel.
    // Its plane follows the high returns over the Bayside Plaza basin.
    const pool=0x37808b,teal=0x296677;
    disk(0,0,-.46,.68,3.32,0x64676d,3.33,64);
    disk(0,0,.22,.11,3.28,teal,3.28,64);
    disk(0,0,.33,.035,3.1,pool,3.1,64);
    hoop(0,.318,0,3.19,.095,0xa0a8ad,PI/2,0,64);
    for(const r of [2.3,2.78])hoop(0,.369,0,r,.006,0x78bcc0,PI/2,0,53);
    frame(0,0,1.963);
    const radii=[1.9812,1.414,.827,1.414],depth=[0,.617,0,-.617];
    const point=(j,i)=>{
      const t=tau*(i+(j%2)*.5)/15;
      return [radii[j]*sin(t),2.133+radii[j]*cos(t),depth[j]];
    };
    const colors=[bright,0xc1d1d2,0x859499,silver,0x9baeb3,0xcad7de];
    for(let j=0;j<4;j++)for(let i=0;i<15;i++){
      const k=(j+1)%4,m=i+j%2;
      const a=point(j,i),b=point(j,i+1),c=point(k,m),d=point(k,m-1);
      triangle(a,b,c,colors[(i+2*j)%6]);
      triangle(a,c,d,colors[(i+2*j+3)%6]);
      rod(a,c,.008,0x839297);
    }
    // Thin falling threads break into rings in the tiled pool.
    for(const side of pair)for(let i=0;i<5;i++){
      const a=side*(1.69+i*.066),b=.15*sin(i*1.63);
      beam([a,.367,b],[a,2.14-.12*i,b],.012,0x9fd3dc,.006,5);
      if(i%2===0)hoop(a,.37,b,.093+.011*i,.007,0xa0e3ed,PI/2,0,16);
    }
    post(0,0,3.27,.39);
    contact(0,0,3.96,1.18,4.11);
    break;
  }
  case 'sf-buckyball':{
    if(store){
      // The tidal mask runs over the pier. Drape only the plaza apron
      // within Pier 15 (way 1390720125), outside the rotating miniature.
      const panel=(u,v)=>{
        const a=-15.68+u*38+v*12.8,b=-4.49-u*12.48+v*18.44;
        return [a,grade(a,b)+.088,b];
      };
      for(let i=0;i<20;i++)for(let j=0;j<12;j++){
        const u=i/20,v=j/12,r=(i+1)/20,t=(j+1)/12;
        const a=panel(u,v),b=panel(u,t),c=panel(r,t),d=panel(r,v);
        face([a,b,c,d],[0xb4b1a8,0xb9b5ac,0xafaead,0xb4b0a9][(i*3+j*7)%4]);
        if(j===0){
          face([a,d,[d[0],d[1]-.76,d[2]],[a[0],a[1]-.76,a[2]]],0x514f48);
          const above=(p,h)=>[p[0],p[1]+h,p[2]];
          for(const h of [.54,1.13])rod(above(a,h),above(d,h),.033,edge);
          rod(a,above(a,1.14),.051,edge);
        }
      }
    }
    const raw=new T.IcosahedronGeometry(1,0),q=raw.attributes.position,pts=[];
    for(let j=0;j<q.count;j++){
      const p=new T.Vector3().fromBufferAttribute(q,j);
      if(!pts.some(v=>v.distanceTo(p)<.001))pts.push(p);
    }
    raw.dispose();
    const cut=[];
    for(const v of pts)for(const w of pts)if(v.distanceTo(w)>0&&v.distanceTo(w)<1.1)cut.push(v.clone().lerp(w,1/3).normalize());
    for(const r of [2.19,3.74]){
      const at=p=>[r*p.x,3.87+r*p.y,r*p.z];
      cut.forEach((a,i)=>{
        for(let j=0;j<i;j++){
          const b=cut[j];if(a.distanceTo(b)>.43)continue;
          const c=[0x6ee5fb,0xbd9ffb,0x60cddb,0x506df6,0xf2c7ff][(i+j)%5];
          rod(at(a),at(b),.073,c);
        }
        oval(...at(a),.089,.089,.089,ink,0,0,5);
      });
    }
    baseRing(1.34,.386);
    for(const p of cut)if(p.y<-.925)rod([p.x*3.74,.337,p.z*3.74],[p.x*3.74,3.87+p.y*3.74,p.z*3.74],.09,ink);
    post(0,0,3.29,7.62);break;
  }
  case 'sf-skygate':{
    // SFAC 1985.25. Follow one strip from the lower western leg to the
    // eastern one. The middle turn passes in front of the lower curl.
    // The crown is well sampled. The mirrored feet return very few points.
    frame(0,0,.185);
    const steel=0xb9c3cc,lip=0xf0f5f9,shadow=0x75838d;
    const V=(x,y,z)=>new T.Vector3(x,y,z);
    const route=[
      [-1.78,5.47,-.73],[-1.66,5.79,-.66],[-1.11,6.04,-.4],
      [-.51,5.8,-.11],[-.33,5.15,.12],[-.69,4.42,.17],
      [-1.03,4.34,.59],[-1.04,4.81,1.17],[-.83,5.55,1.48],
      [-.41,6.18,1.49],[.07,6.52,1.15],[.51,6.46,.37],
      [.4,6.16,-.42],[-.13,5.86,-.97],[-.43,5.94,-1.34],
      [-.45,6.55,-1.46],[-.18,7.29,-1.16],[.45,7.68,-.51],
      [.95,7.29,.19],[1.05,6.61,.67],[1.27,6.25,1.14],
      [1.53,6.53,1.47],[1.69,7.04,1.34],[1.78,7.22,.96]
    ];
    const curve=new T.CatmullRomCurve3(route.map(p=>V(...p)));
    // Carry the width vector along the bends without a world-up flip.
    const guides=[[0,1,0,-.08],[2,0,-1,.14],[4,-1,0,.3],[6,-1,-.6,.1],
      [8,-1,.45,0],[10,-.54,1,0],[12,.22,1,.3],[14,.95,.36,-.15],
      [16,.83,-.48,-.33],[17,.01,-1,0],[19,-1,-.35,-.22],
      [21,-1,0,.15],[23,-1,0,.1]];
    const target=new T.CatmullRomCurve3(guides.map(([,x,y,z])=>V(x,y,z)));
    const sections=[];
    function cut(mid,across,normal,half,t){
      sections.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
        mid.clone().addScaledVector(across,half*u).addScaledVector(normal,t*v).toArray()));
    }
    function leg(k,h,t){
      const dx=2.704-.93*t,dz=1.58-(k>0?.62:.85)*t;
      const p=V(k*dx,h,k*dz);
      const a=V(-k,0,.12-k*.05).normalize(),n=V(a.z,0,-a.x).multiplyScalar(-k);
      cut(p,a,n,.502-.225*t,.158-.111*t);
    }
    leg(-1,Math.min(-.09,grade(-2.7,-1.69)-.1),0);
    leg(-1,1.19,.045);leg(-1,4.52,.76);
    for(let i=0;i<=184;i++){
      const u=i/184,h=23*u,j=Math.min(11,Math.max(1,guides.findIndex(g=>g[0]>=h))-1);
      const goal=target.getPoint((j+(h-guides[j][0])/(guides[j+1][0]-guides[j][0]))/12);
      const dir=curve.getTangent(u);
      const across=goal.addScaledVector(dir,-goal.dot(dir)).normalize();
      const normal=V(0,0,0).crossVectors(dir,across).normalize();
      cut(curve.getPoint(u),across,normal,.276+.036*sin(PI*u),.046);
    }
    leg(1,5.907,.81);leg(1,1.27,.042);
    leg(1,Math.min(-.09,grade(2.7,1.69)-.1),0);
    // Fit the documented overall depth along the local axis of the feet.
    for(const section of sections)for(const p of section)p[2]*=1.067;
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      grid(sections.length-1,1,(u,v)=>sections[Math.round(u*(sections.length-1))][v?k:j],
        [steel,lip,0xd1d7d9,shadow][j]);
    }
    // Contacts follow each lean independently. The turf under the curls
    // stays walkable. Only the two feet reach the grass.
    for(const k of pair){
      const h=k<0?5.47:7.22;
      for(let i=0;i<6;i++){
        const t=(i+.5)/6,v=Math.max(0,(t-.19)/.81);
        contact(k*(2.704-.93*v),1.067*k*(1.58-(k>0?.62:.85)*v),
          1.06-.43*t,.37-.16*t,h*(i+1)/6,.12*k,i?h*i/6:-Infinity);
      }
    }
    break;
  }
  case 'sf-seeing':
    // Centers fitted to 133 survey returns across the five mirror caps.
    for(const [east,south] of seeingCenters){
      frame(east,south,Math.atan2(east,south));
      // Mirror plane faces the center, truncating the inward pole.
      grid(32,18,(u,v)=>{
        const t=2.08*v,r=2.4*sin(t);
        return [r*cos(tau*u),2.4+r*sin(tau*u),2.4*cos(t)];
      },0x849eae);
      const p=path(48,u=>[2.1*sin(tau*u),2.4+2.1*cos(tau*u),-1.17]);
      face(p,0xd2e8ef);hoop(0,2.4,-1.18,2.09,.066,bright);
      post(0,0,2.31,4.8);
    }break;
  case 'sf-barnacles':{
    // Pier 9. Local +x points across the apron toward the rail, +z down the pier frontage.
    // Individual surveyed offsets, off-centre wells and uneven crests, north to south.
    const yaw=apronYaw, c=cos(yaw), s=sin(yaw);
    const deck=art?.view?pierNine({frame,grade,block,contact}):0;
    if(art?.view)art.viewBase=base+deck;
    const seats=[
      [3.20,-8.04,-.18,-.16,[
        [-.84,-1.81,.52],[.74,-1.73,.65],[1.63,-1.12,.77],[2.01,-.08,.83],
        [1.69,.98,.82],[.66,1.79,.81],[-.42,1.86,.71],[-1.77,.85,.49],[-2.01,-.59,.45]]],
      [.65,-2.27,.16,-.30,[
        [-.83,-2.04,.47],[.60,-1.91,.45],[1.45,-1.17,.46],[1.83,-.26,.49],
        [1.78,.82,.60],[1.07,1.88,.72],[-.07,1.97,.81],[-1.29,1.39,.84],[-1.80,.54,.79],[-1.73,-.91,.64]]],
      [1.90,.85,-.08,-.17,[
        [-.60,-1.07,.38],[.48,-1.19,.39],[1.13,-.61,.41],[1.25,.20,.42],
        [.84,1.00,.53],[-.23,1.22,.66],[-1.01,.74,.59],[-1.20,-.31,.41]]],
      [4.23,11.36,-.29,-.14,[
        [-1.14,-1.61,.50],[.39,-1.91,.59],[1.26,-1.72,.72],[1.94,-.81,.82],
        [1.91,.47,.86],[1.18,1.47,.83],[-.14,1.85,.75],[-1.46,1.34,.59],[-1.95,.32,.50],[-1.87,-.81,.47]]],
      [1.05,17.91,.16,.24,[
        [-.82,-1.72,.81],[.36,-1.77,.82],[1.52,-1.26,.79],[2.02,-.21,.67],
        [1.90,.94,.53],[.50,1.94,.47],[-.76,1.58,.48],[-1.68,.74,.58],[-2.05,-.49,.74]]],
      [-1.49,20.92,.13,.05,[
        [-1.18,-.49,.56],[-.27,-1.15,.43],[.51,-1.18,.39],[1.03,-.49,.38],
        [1.03,.47,.41],[.34,1.18,.48],[-.50,1.24,.58],[-1.15,.63,.62]]],
      [3.25,22.52,.08,.09,[
        [-.88,-.92,.50],[.07,-1.19,.61],[.92,-.72,.64],[1.17,.33,.57],
        [.96,1.10,.47],[.04,1.23,.40],[-.88,.64,.39],[-1.22,-.05,.41]]]
    ];
    const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
    const shadow=0x5d5a58,reveal=0xc6bba7,groove=0xb6b3b1;
    const hues=[0xebe7e1,0xe6e4e5,0xf1eee9,0xeae8e7];
    for(const [across,along,dx,dz,outline] of seats){
      frame(c*across+s*along,c*along-s*across,yaw);
      const seat=deck,small=outline.length===8;
      const sections=outline.map(([x,z,h])=>{
        const low=seat-.085,r=Math.hypot(x,z);
        const eave=small?.374:.451;
        const ledge=eave+Math.max(-.022,(h-eave)*.105);
        const p=(k,y,u=0)=>[x*k+dx*u,seat+y,z*k+dz*u];
        return [
          [x*(1-.085/r),low,z*(1-.085/r)],
          p(1-.085/r,.053),p(1,.066),p(1-.118/r,ledge-.021),
          p(1-.145/r,ledge),p(small?.49:.535,h,.58),
          p(small?.30:.379,h-.088,.98),p(small?.264:.327,.16,1),
          [x*.264+dx,low,z*.264+dz]
        ];
      });
      for(let i=0;i<sections.length;i++){
        const a=sections[i],b=sections[(i+1)%sections.length];
        const vx=b[2][0]-a[2][0],vz=b[2][2]-a[2][2],len=Math.hypot(vx,vz);
        const panels=Math.max(2,Math.round(len/.37));
        // Recessed foot and warm strip beneath the cast panels. Leave the well open.
        face([a[0],b[0],b[1],a[1]],shadow);
        face([a[1],b[1],b[2],a[2]],reveal);
        face([a[7],b[7],b[8],a[8]],shadow);
        for(let j=0;j<panels;j++){
          const t=j/panels,u=(j+1)/panels,v=t+.012/len;
          const col=hues[(j+3*i)%4];
          for(let k=2;k<7;k++){
            const A=mix(a[k],b[k],t),B=mix(a[k+1],b[k+1],t);
            const C=mix(a[k],b[k],v),D=mix(a[k+1],b[k+1],v);
            const E=mix(a[k],b[k],u),F=mix(a[k+1],b[k+1],u);
            face([A,C,D,B],k===6?0xa6a4a3:groove);
            face([C,E,F,D],k===3?0xfbf8f2:k===6?0xd5d1cf:col);
          }
        }
        // Approximate each wedge separately so the interior and spaces between benches stay open.
        const f=mix(a[2],b[2],.5),m=mix(a[7],b[7],.5);
        const dep=Math.abs((f[0]-m[0])*vz-(f[2]-m[2])*vx)/len;
        const angle=Math.atan2(-vz,vx),seamTop=(a[5][1]+b[5][1])/2;
        const rim=mix(f,m,.23),back=mix(f,m,.71);
        contact(rim[0],rim[2],len*.91,dep*.46,Math.max(a[4][1],b[4][1]),angle);
        contact(back[0],back[2],len*.59,dep*.54,seamTop,angle);
      }
    }
    break;
  }
  case 'sf-islais':{
    // Bayview Gateway. Profile stations in m from the west bank.
    // The blue flutes counterturn against a separate, open wire wrap.
    frame(0,0,.352);
    const seat=.493,low=Math.min(-.09,...path(16,u=>grade(2.04*sin(tau*u),2.04*cos(tau*u))-.09));
    disk(0,0,low,seat-low-.045,2.08,0xc6c3b6,2.08,56);
    disk(0,0,seat-.045,.045,2.08,0xe0dccb,2.041,56);
    post(0,0,2.08,seat);
    around(5,a=>{
      const x=1.478*sin(a+.21),z=1.478*cos(a+.21);
      disk(x,z,seat,.012,.192,edge,.192,16);
      disk(x,z,seat+.012,.009,.146,0xd2dfdc,.146,16);
      hoop(x,seat+.023,z,.143,.009,silver,PI/2,0,16);
    });
    // x, z, height, half span, axis bearing and cross-section curvature.
    const bands=[
      [.08,.01,0,.928,-.63,.2],[-.215,.057,.49,.727,-.29,.29],
      [-.367,.037,1.04,.605,.225,.28],[-.271,-.033,1.6,.557,.69,.22],
      [-.082,-.07,2.15,.553,1.15,.183],[.103,-.052,2.72,.555,1.58,.17],
      [.119,.045,3.33,.562,1.96,.187],[.201,.105,3.89,.598,2.33,.225],
      [.151,.151,4.48,.644,2.69,.27],[.087,.074,4.921,.773,3.02,.27],
      [.001,.016,5.354,1.004,3.28,.352]
    ];
    function sample(table,t){
      const s=t*(table.length-1),i=Math.min(table.length-2,Math.floor(s)),f=s-i;
      return table[i].map((b,j)=>{
        const a=table[Math.max(0,i-1)][j],c=table[i+1][j],d=table[Math.min(i+2,table.length-1)][j];
        return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
      });
    }
    const profile=Array.from({length:25},(_,i)=>sample(bands,i/24));
    function flute(i,j){
      const [x,z,h,w,a,depth]=profile[j];
      const q=i*tau/108,s=cos(q),t=j/24;
      const ridge=.016*cos(q*36),u=(w+ridge)*s;
      const v=(.135+ridge)*sin(q)+depth*sin(s*3.06);
      return [x+u*cos(a)+v*sin(a),seat+h+(.095-.19*s+.047*sin(6*s))*t**8,z-u*sin(a)+v*cos(a)];
    }
    grid(108,24,(u,v)=>flute(Math.round(108*u),Math.round(24*v)),0x0b88a5);
    grid(54,1,(u,v)=>{
      const i=Math.round(u*54);
      return flute(v?108-i:i,24);
    },0x107289);
    // The stainless rods fan across one face at mid-height. Five
    // transverse stays keep their spacing legible against the patina.
    const wrap=[
      [.34,-.544,0,.51,-.563], [.706,-.314,.874,.497,.736],
      [.768,.319,1.524,.456,1.955],[.479,.643,2.119,.446,2.458],
      [-.041,.665,2.676,.469,2.946],[-.565,.48,3.162,.503,3.538],
      [-.657,-.136,3.644,.483,4.855],[-.281,-.548,4.126,.458,5.75],
      [.35,-.456,4.756,.49,6.53],[.735,-.31,5.456,.531,7.3]
    ];
    function strand(row,u){
      const [x,z,h,w,a]=row,q=(u-.5)*2*w,s=.063*sin(q*6.2);
      return [x+q*cos(a)+s*sin(a),seat+h+.09*q*(h/5.45),z-q*sin(a)+s*cos(a)];
    }
    const turns=Array.from({length:21},(_,i)=>sample(wrap,i/20));
    for(let i=0;i<=36;i++){
      const c=i%3?0xcbd6da:0xf3f8fb;
      const spine=turns.map(row=>strand(row,i/36));
      // Three-sided rods, no end caps hidden under the stays.
      grid(3,20,(u,v)=>{
        const [x,h,z]=spine[Math.round(v*20)];
        return [x+.012*cos(tau*u),h,z+.012*sin(tau*u)];
      },c);
    }
    for(let j=0;j<=10;j++)tube(path(11,u=>strand(turns[j*2],u*1.1)),.014,silver,false,4,8);
    post(.071,0,.937,seat+.65,seat);
    post(0,0,.792,seat+3.9,seat+.65);
    break;
  }
  case 'sf-hilltop':{
    // The nominal 70 ft dimension runs up the incline. 3DEP measures
    // the high lip about 14.17 m vertically over the stage (95.63−81.46).
    // See Miller Company’s Hilltop Park plan for the west seating sector.
    const H=.07,slab=0xbebbaf;
    const edgeY=path(48,u=>grade(9.39*sin(u*tau),9.39*cos(u*tau)));
    const low=Math.min(-.11,...edgeY)-.055;
    disk(0,0,low,H-low,9.39,slab,9.39,64);
    post(0,0,9.39,H);
    const radial=(r,a,y)=>[-r*sin(a),H+y,r*cos(a)];
    function strip(r,t,y,h,a,b,c,n=36){
      grid(n,1,(u,v)=>radial(r+(t-r)*v,a+(b-a)*u,y+(h-y)*v),c);
    }
    // Jacques Overhoff's archive, Sundial Plaza, PA_3_498 and PA_3_496.
    // https://www.jacquesoverhoff.com/sundial
    // Original line studies suggest the etched bands. No transcriptions.
    // All inlays share the slab draw and have no separate collision.
    const ink=0x353434,etch=0x746858;
    for(const r of [2.59,4.18,5.14,7.23,9.29])strip(r,r+.027,.004,.004,0,tau,0x938d83,80);
    for(const [r,t,c] of [[.001,.21,0xa68952],[.33,.69,ink],[.83,.855,ink]])
      strip(r,t,.008,.008,0,tau,c,48);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      face([radial(.86,a-.16,.009),radial(2.46,a,.009),radial(.86,a+.16,.009)],ink);
    }
    // The top of each drawing faces inward when read from the rim.
    function pen(r,a,w,color){
      const xy=(u,v)=>radial(r-v,a-u/r,.012);
      return points=>{
        for(let i=1;i<points.length;i++){
          const [x,y]=points[i-1],[b,d]=points[i];
          const k=.5*w/Math.max(.0001,Math.hypot(b-x,d-y)),s=(y-d)*k,t=(b-x)*k;
          face([xy(x+s,y+t),xy(b+s,d+t),xy(b-s,d-t),xy(x-s,y-t)],color);
        }
      };
    }
    pen(1.95,PI+.127,.038,ink)([[-.11,-.14],[-.11,.14],[.11,-.14],[.11,.14]]);
    // Project hour lines onto the horizontal paving at the park latitude.
    // The two sides of each marker differ by an hour for daylight time.
    const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
    const lines=[[-1,2,1,2],[1,2,1,0],[1,0,1,-2],[-1,-2,1,-2],[-1,0,-1,-2],[-1,2,-1,0],[-1,0,1,0]];
    function numeral(value,a){
      const draw=pen(7.65,a,.045,ink),label=String(value);
      for(let i=0;i<label.length;i++)for(const ch of digits[+label[i]]){
        const [x,y,b,d]=lines[ch.charCodeAt(0)-97],u=(i-(label.length-1)/2)*.245;
        draw([[u+x*.083,y*.096],[u+b*.083,d*.096]]);
      }
    }
    for(let i=-30;i<=36;i++){
      const h=i*PI/72,a=PI+Math.atan2(.612*sin(h),cos(h));
      if(a<PI-.417)continue; // clear of the raised seating
      face([radial(9.26,a-.008,.008),radial(i%3?8.77:8.49,a,.008),radial(9.26,a+.008,.008)],ink);
      if(i%6)continue;
      face([radial(7.4,a-.013,.009),radial(8.42,a,.009),radial(7.4,a+.013,.009)],ink);
      numeral((i/6+11)%12+1,a+.036);
      numeral((i/6+12)%12+1,a-.036);
    }
    for(let i=0;i<24;i++){
      const a=(i+.5)*PI/12;
      if(a<PI-.39&&a>.39)continue;
      const line=pen(6.16,a,.023,etch);
      const circle=(x,y,r)=>line(Array.from({length:17},(_,j)=>
        [x+r*cos(j*PI/8),y+r*sin(j*PI/8)]));
      // Sun, a bird, a hill, a star and a sail on the bay.
      circle(-.39,.54,.14);
      for(let j=0;j<8;j++){
        const t=j*PI/4;
        line([[-.39+.19*cos(t),.54+.19*sin(t)],[-.39+.287*cos(t),.54+.287*sin(t)]]);
      }
      line([[.12,.55],[.21,.59],[.32,.52],[.43,.63],[.56,.61]]);
      if(i%2){
        line([[-.48,-.12],[.5,-.12],[.29,-.39],[-.26,-.39],[-.48,-.12]]);
        line([[0,-.11],[0,.41],[.35,-.02],[.01,-.02]]);
        line([[-.06,.31],[-.35,-.02],[-.06,-.02]]);
      }else{
        line([[-.59,-.38],[-.29,.07],[.06,-.28],[.34,.23],[.62,-.4]]);
        line([[-.09,-.12],[.07,.24],[.18,.02]]);
      }
      for(let j=0;j<2;j++)
        line(Array.from({length:14},(_,m)=>[(m-6.5)*.092,-.57-j*.16+.048*sin(1.35*m+i)]));
      const star=pen(3.4,a,.021,etch);
      star(Array.from({length:11},(_,m)=>{
        const t=m*PI/5+.12*i,r=m%2?.174:.34;
        return [r*sin(t),r*cos(t)];
      }));
    }
    for(let j=0;j<24;j++){
      const a=j*PI/12;
      face([radial(2.61,a,.003),radial(9.37,a,.003),radial(9.37,a+.0019,.003),radial(2.61,a+.006,.003)],0x9c998d);
    }
    // Five risers, a stone parapet and a sloping back. Separate short
    // contacts follow each step so the center remains a flat stage.
    const step=(PI-.86)/18;
    for(let n=0;n<5;n++){
      const r=2.867+.73*n,t=r+.73,h=.307*(n+1);
      strip(r,r,h-.307,h,.43,PI-.43,0x9a9489);
      strip(r,t,h,h,.43,PI-.43,n%2?0xc7beaf:0xd0c6b7);
      strip(r,r+.065,h+.009,h+.009,.43,PI-.43,0xe4dac8);
      for(const q of [.43,PI-.43])face([radial(r,q,h-.307),radial(r,q,h),radial(t,q,h),radial(t,q,0),radial(r,q,0)],0x91887d);
      for(let j=0;j<18;j++){
        const a=.43+step*(j+.5),[x,,z]=radial(r+.365,a,0);
        contact(x,z,2*t*Math.tan(step/2),.734,H+h,-a);
      }
    }
    const rim=6.517;
    strip(rim,rim,1.522,2.552,.43,PI-.43,0x837b70);
    strip(rim,7.39,2.552,2.552,.43,PI-.43,0x9e9381);
    for(let j=0;j<18;j++){
      const a=.43+step*(j+.5);
      const [x,,z]=radial(6.95,a,0);
      contact(x,z,1.91,.89,H+2.552,-a);
      for(let i=0;i<9;i++){
        const b=a-step*.5+i*step/9;
        strip(7.39,8.88,2.552,0,b,b+step/9,[0x978c7b,0x857665,0xa69b85,0x9a9086][(j+3*i)%4],1);
      }
      for(let i=0;i<4;i++){
        const [a0,,b0]=radial(7.57+.373*i,a,0);
        contact(a0,b0,2.22,.38,H+2.552*(.875-.25*i),-a);
      }
    }
    for(const a of [.43,PI-.43])face([radial(rim,a,0),radial(rim,a,2.552),radial(7.39,a,2.552),radial(8.88,a,0)],0x877b6b);
    // The folded steel is cantilevered above the plaza. The blade has
    // a broad, hollow-looking ridge and tapers down to a narrow chisel.
    const heel=[0,H,10.06],tip=[0,H+14.17,-8.47];
    function cross(t){
      const z=10.06-18.53*t,y=H+14.17*t,w=1.659-1.384*t;
      return [[-.135,y,z],[.135,y,z],[w,Math.max(H,y-(3.0-2.66*t)),z-.59*(1-t)],
        [0,Math.max(H,y-(3.297-2.75*t)),z-.667*(1-t)],[-w,Math.max(H,y-(3.0-2.66*t)),z-.59*(1-t)]];
    }
    const sections=[0,.078,.14,.175,.205,.31,.54,.73,.91,1].map(cross);
    for(let i=0;i<5;i++){
      const j=(i+1)%5;
      grid(sections.length-1,1,(u,v)=>sections[Math.round(u*(sections.length-1))][v?i:j],
        [0xffd13c,0xffbe13,0xd88a08,0xc5770c,0xf9ac10][i]);
    }
    face(sections.at(-1),0xffd555);
    for(const sign of pair)beam([sign*.12,heel[1],heel[2]],[sign*.12,tip[1],tip[2]],.019,0xffdc59,.019,5);
    for(let j=0;j<25;j++){
      const t=(j+.5)/25,[,p,,q]=cross(t);
      contact(0,(p[2]+q[2])*.5,Math.max(.5,2.68-2.2*t),.81,p[1]+.1,0,Math.max(H,q[1]-.18));
    }
    break;
  }
  case 'sf-ingleside':{
    // SF Landmark 293. The 28-foot measurement follows the sloping
    // gnomon. Its arch is open and the north end projects past the pier.
    const h=.263,stone=0xcdbaac,cap=0xf3e3cd,trim=0xe0c8b3;
    const low=Math.min(-.145,...path(32,u=>grade(5.16*sin(u*tau),5.16*cos(u*tau))-.1));
    disk(0,0,low,h-low,5.182,trim,5.182,72);
    disk(0,0,h,.011,5.14,0x999c90,5.14,72);
    disk(0,0,h+.011,.012,3.31,cap,3.31,64);
    disk(0,0,h+.023,.008,2.95,0x73887a,2.95,64);
    post(0,0,5.182,h+.031);
    // Inlaid numerals on the outer course. Lay out the hour lines
    // for a horizontal dial at the latitude of Entrada Court.
    const numerals=['VI','VII','VIII','IX','X','XI','XII','I','II','III','IV','V','VI'];
    for(let i=-6;i<=6;i++){
      const a=Math.atan2(.612*sin(i*PI/12),cos(i*PI/12));
      frame(0,0,-a);
      block(0,h+.026,-3.577,.026,.008,.534,0xddc6b6);
      const t=numerals[i+6];
      for(let q=0;q<t.length;q++){
        const x=(q-(t.length-1)/2)*.276;
        const line=(u,v)=>{
          for(const [w,k,y] of [[.105,cap,.021],[.065,0x954737,.026]])
            face([[x+u-w/2,h+y,-4.824],[x+u+w/2,h+y,-4.824],[x+v+w/2,h+y,-3.97],[x+v-w/2,h+y,-3.97]],k);
        };
        if(t[q]==='I')line(0,0);
        else for(const k of pair)line(.097*k,t[q]==='X'?-.097*k:0);
      }
    }
    frame();
    const H=h+.033;
    function stoneFace(poly,w,c){
      const side=k=>poly.map(([z,y])=>[k*w,H+y,z]);
      const p=side(-1),q=side(1);
      face(p,c);face(q.slice().reverse(),c);
      for(let i=0;i<p.length;i++){
        const j=(i+1)%p.length;
        face([p[i],q[i],q[j],p[j]],c);
      }
    }
    const line=z=>5.18*(1.745-z)/6.76;
    stoneFace([[1.745,0],[-5.015,5.18],[-4.95,4.85],[-4.68,4.56],[1.134,0]],.296,stone);
    stoneFace([[1.745,0],[-5.015,5.18],[-5.015,5.041],[1.561,0]],.363,cap);
    stoneFace([[-2.59,0],[-1.975,0],[-1.975,2.78],[-2.59,3.322]],.337,stone);
    for(let j=0;j<13;j++){
      const arch=u=>[-2.59-.018*u-.894*u*u,1.921+1.376*u-.004*u*u];
      const p=arch(j/13),q=arch((j+1)/13);
      stoneFace([p,q,[q[0],line(q[0])-.091],[p[0],line(p[0])-.091]],.307,trim);
    }
    // Rounded cutout at the foot and triangular void above it.
    const arch=(a,r)=>[-.532+r*cos(a),r*sin(a)];
    for(let i=0;i<28;i++){
      const a=i*PI/28,b=(i+1)*PI/28;
      const top=t=>{
        const [z,y]=arch(t,1.579);
        return [z,Math.min(line(z)-.04,y)];
      };
      stoneFace([arch(a,1.096),arch(b,1.096),top(b),top(a)],.308,stone);
    }
    stoneFace([[.428,.345],[1.13,0],[.516,0]],.306,stone);
    block(0,H+1.03,-2.603,.388,1.024,.031,0x49392f);
    for(let j=0;j<14;j++)block(0,H+.658+.052*j,-2.623,.214+.067*(j%2),.011,.008,0xbc9c70);
    contact(0,-2.282,.67,.614,H+2.995);
    for(let i=0;i<21;i++){
      const z=1.64-i*.319;
      const h0=Math.sqrt(Math.max(0,1.096**2-(z+.532)**2));
      const lo=Math.abs(z+.532)<1.096?h0:z< -2.59?line(z)-.72:0;
      contact(0,z,.626,.323,H+line(z)+.065,0,H+lo);
    }
    break;
  }
  default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  const metal=['sf-skygate','sf-seeing','sf-aurora','sf-islais','sf-atabey'].includes(id);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:metal?.26:.62,metalness:metal?.49:.14});
  if(id==='sf-seeing'){
    // The five mirrors share one draw. Reflect the other surveyed spheres
    // analytically and approximate the surrounding plaza, avoiding five
    // secondary cameras. The journal turns the entire group, so use the
    // object's local axes throughout.
    mat.onBeforeCompile=shader=>{
      shader.uniforms.plazaCenters={value:seeingCenters.map(([a,b])=>new T.Vector3(a,2.4,b))};
      const vs='varying vec3 plazaPosition,plazaNormal,plazaEye;\n';
      shader.vertexShader=vs+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        plazaPosition=position;
        plazaNormal=normal;
        vec3 sight=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        plazaEye=sight*mat3(modelMatrix);
      `);
      shader.fragmentShader=vs+'uniform vec3 plazaCenters[5];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 incident=-normalize(plazaEye);
        vec3 ray=reflect(incident,normalize(plazaNormal));
        float heading=ray.x*4.5+ray.z*2.7;
        float roof=0.08+0.19*step(0.2,sin(heading))+0.24*step(0.45,cos(heading*1.7));
        vec3 glass=mix(vec3(0.106,0.136,0.16),vec3(0.59,0.52,0.46),smoothstep(-0.4,0.47,sin(heading*3.)));
        vec3 tile=mix(vec3(0.20,0.21,0.24),vec3(0.58,0.52,0.43),smoothstep(-1.,-0.08,ray.y));
        vec3 reflected=mix(tile,glass,smoothstep(-0.1,0.01,ray.y));
        vec3 sky=mix(vec3(0.85,0.92,1.),vec3(0.12,0.38,0.70),max(0.,ray.y));
        reflected=mix(reflected,sky,smoothstep(roof-0.06,roof+0.06,ray.y));
        // The inward circular panes have a sharper reflection than the shell.
        float pane=step(0.52,diffuseColor.r);
        if(pane>0.5){
          for(int i=0;i<5;i++){
            vec3 delta=plazaCenters[i]-plazaPosition;
            float depth=dot(delta,ray);
            float r2=dot(delta,delta)-depth*depth;
            float hit=step(2.5,depth)*(1.-smoothstep(5.42,5.9,r2));
            vec3 shell=mix(vec3(0.13,0.18,0.23),vec3(0.63,0.78,0.86),smoothstep(-0.55,1.2,depth*ray.y-delta.y));
            reflected=mix(reflected,mix(shell,vec3(.93,.98,1.),smoothstep(4.6,5.42,r2)),hit);
          }
        }
        float light=clamp(.32+dot(outgoingLight,vec3(.57,1.14,.19)),.32,1.);
        outgoingLight=mix(outgoingLight,reflected*light,.68+.21*pane);
        if(diffuseColor.r>.83)outgoingLight+=vec3(.75,.82,.88);
        #include <opaque_fragment>
      `);
    };
  }
  const mesh=new T.Mesh(g,mat);
  mesh.position.set(x,base,z);mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>mat.dispose());parent.add(mesh);
}
