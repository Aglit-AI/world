import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Dimensions in metres. Local +Z faces the principal view. Moving works
// are fixed at a single phase so the contact volumes stay predictable.
export function oslo({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,post,contact,grid,face,block,oval,beam,disk,tube,hoop,path}=g;
  const {sin,cos,PI,exp,pow,abs,sqrt}=Math,tau=2*PI;
  const steel=0xabb9c2,light=0xdfe4de,dark=0x414951,stone=0x98958a,
    black=0x202327,green=0x49685f,bronze=0x514139,gold=0xb69358;
  frame(0,0,work.orientation??work.yaw??0);
  function loft(rings,c){
    face([...rings[0]].reverse(),c);
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      a.forEach((p,j)=>{const k=(j+1)%a.length;face([p,a[k],b[k],b[j]],c)});
    }
    face(rings[rings.length-1],c);
  }
  function slab(w,h,d,c){
    const foot=Math.min(-.08,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(i*w/2,j*d/2))));
    block(0,(foot+h)/2,0,w,h-foot,d,c);
    contact(0,0,w,d,h);
  }
  switch(id){
    case 'oslo-mobius-trippel':{
      slab(1.54,.2,1.32,stone);
      // Three half turns exchange the two edges at the seam.
      function strip(t,u,v){
        const a=t*1.5+.36,r=u*cos(a)-v*sin(a);
        return [(.50+r)*cos(t),.675+.278*sin(2*t)+u*sin(a)+v*cos(a),(.427+r)*sin(t)];
      }
      for(const s of [-1,1]){
        grid(112,5,(t,u)=>strip(t*tau,(u-.5)*.39,s*.053),black);
        grid(112,2,(t,v)=>strip(t*tau,s*.195,(v-.5)*.106),0x363838);
      }
      contact(0,0,1.35,1.18,1.15);
      break;
    }
    case 'oslo-konkavt-ansikt':{
      const marble=0xe1dece;
      // A recessed portrait, with a deep nose and raised negative sockets.
      function relief(a,h){
        const lump=(u,v,w,d)=>exp(-(((a-u)/w)**2+((h-v)/d)**2));
        let depth=.51+.24*lump(0,1.71,.52,.94)+.26*lump(0,1.78,.097,.27)
          +.145*lump(0,1.61,.127,.09)+.08*lump(0,1.31,.2,.05)
          +.074*lump(0,1.22,.16,.05)+.11*lump(0,.97,.22,.14);
        for(const s of [-1,1])depth+=.095*lump(s*.24,2.22,.21,.068)
          -.116*lump(s*.235,2.03,.164,.082)+.072*lump(s*.235,2,.14,.034)
          +.082*lump(s*.32,1.73,.18,.2)-.08*lump(s*.095,1.55,.04,.034);
        const r=(a/.56)**2+((h-1.85)/1.11)**2;
        return .62-depth/(1+exp((r-.955)*26));
      }
      // Kvaal's full view shows a falling crown and a chipped lower flank.
      // Share the boundary samples so the rough shell meets the hollow.
      const front=(u,v)=>{
        const t=2*u-1;
        const crown=3-.18*u*u-.042*sin(PI*u)**2+.012*sin(37*u)*sin(PI*u);
        const h=v*crown;
        const ankle=Math.max(0,1-h/1.05);
        const a=t*(.68+.046*ankle-.056*v**6+.016*sin(39*v+4*t)+.008*cos(83*v));
        const rough=Math.min(1,Math.max(0,((a/.56)**2+((h-1.85)/1.11)**2-.89)*4));
        const chip=.018*sin(102*u+31*v)*cos(93*v)-.105*ankle*u;
        return [a,h,relief(a,h)+rough*chip];
      };
      const flank=(u,v,d)=>{
        const [a,h,b]=front(u,v);
        const X=a*(1-.13*d), Z=b-(b+.64)*d;
        return [X,v===0?Math.min(0,grade(X,Z)):h,Z];
      };
      grid(46,64,(u,v)=>flank(u,v,0),marble);
      grid(46,64,(u,v)=>flank(1-u,v,1),0xcdcabb);
      grid(1,64,(d,v)=>flank(0,v,1-d),0xc7c4b7);
      grid(1,64,(d,v)=>flank(1,v,d),0xbdbbab);
      grid(46,1,(u,d)=>flank(u,1,d),0xe6e3d6);
      grid(46,1,(u,d)=>flank(u,0,1-d),0xc7c4b7);
      contact(0,0,1.42,1.28,3);
      break;
    }
    case 'oslo-the-dance':{
      for(const s of [-1,1]){
        const a=s*.43,b=.1*s,root=grade(a,b);
        disk(a,b,root-.13,.21,.15,dark,.12,12);
        const stem=t=>[a+(.45+.12*s)*sin(t*6.55+s*.63)-(.45+.12*s)*sin(s*.63),root+.05+(6.95-root)*t,b+.077*sin(7*t)];
        grid(60,10,(t,u)=>{const [p,h,q]=stem(t),r=.061-.052*t**3;
          return [p+r*cos(tau*u),h,q+r*sin(tau*u)]},steel);
        tube(path(32,t=>{const [p,h,q]=stem(t);return [p,h,q+.06-.052*t**3]}),.006,light,false,4,38);
        post(a,b,.2,2.1);
      }
      break;
    }
    case 'oslo-cast-glances':{
      slab(1.23,.07,1.14,stone);
      const layers=[[0,.35],[.08,.43],[.31,.41],[.35,.46],[.39,.32],[.54,.34],[.62,.27],[.69,.46],[.76,.47],[.82,.26],[.93,.21],[1.01,.39],[1.1,.55],[1.2,.49],[1.33,.77],[1.45,.82],[1.52,.94],[1.61,.87],[1.67,.97],[1.81,.99],[2,.93],[2.18,.71],[2.29,.49],[2.36,.26],[2.38,.01]];
      loft(layers.map(([h,r])=>path(44,t=>{
        const a=t*tau,phase=a-3.8*h,lip=.095*exp(-12*(1-cos(phase)));
        return [.097*sin(h*7)+(r+lip)*cos(a),.07+h+.054*sin(a+h*4)*r,.78*r*sin(a)+.06*cos(6*h)];
      })),0x302c30);
      post(0,0,.86,2.45);
      break;
    }
    case 'oslo-ace-of-diamonds':{
      // Near-closed wind position. The rotating diamond and the cut steel leaf
      // turn on separate bearings. Keep the narrow daylight gap on both slopes.
      const spindle=-1.55,notch=.65;
      const y0=Math.max(.15,grade(spindle,0)-.07,grade(notch,0)+.05,grade(2.08,0)+.04,grade(3.5,0)+.04);
      const middle=y0+1.25,top=y0+2.5;
      const edgeOf=(a,b,color)=>{
        face([a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]]],color);
      };
      for(const side of [-1,1]){
        const west=[-3.5,middle,.017*side],east=[.49,middle,.017*side];
        const bottom=[spindle,y0+.151,.18*side],peak=[spindle,top-.151,.18*side];
        face([west,bottom,peak],side>0?0xbac4c7:0xe1e4de);
        face([bottom,east,peak],side>0?0xd8dfdd:0xaebcc1);
        if(side>0){
          edgeOf(west,bottom,0x58626a);edgeOf(bottom,east,0x687377);
          edgeOf(peak,west,light);edgeOf(east,peak,light);
        }
        // Each broad outer panel has a crease in line with the point of the opening.
        const l=[spindle-.09,y0,.029*side],r=[spindle-.09,top,.029*side];
        const m=[notch,middle,.126*side],a=[notch,y0,.126*side],b=[notch,top,.126*side];
        const u=[3.5,y0,.138*side],v=[3.5,top,.138*side];
        face([l,a,m],0x94a3a8);face([r,m,b],0xb8c5c7);
        face([a,u,v,b],side>0?0x8e9da3:0x959f9e);
        if(side>0){
          edgeOf(l,a,dark);edgeOf(a,u,dark);edgeOf(u,v,steel);
          edgeOf(v,b,light);edgeOf(b,r,light);edgeOf(r,m,0x66767e);edgeOf(m,l,0x728086);
        }
      }
      for(const [a,cap,w] of [[spindle,y0+.151,.105],[notch+.16,y0,.162]]){
        const root=Math.min(grade(a,0)-.132,cap-.137);
        disk(a,0,root,cap-.064-root,w*1.28,0x525c5c,w*.76,16);
        disk(a,0,cap-.066,.043,w,0xa8b2af,w*.68,16);
        disk(a,0,cap-.028,.056,w*.43,dark,w*.34,12);
        post(a,0,w*1.2,cap+.029);
      }
      // Split the low nibs and high end faces. Do not fill the air under the left tip.
      contact(-2.995,0,1.01,.22,middle+.48,0,middle-.48);
      contact(-2.02,0,.94,.35,middle+1,0,middle-1);
      contact(-.54,0,2.04,.36,top-.15,0,y0+.15);
      contact(-.495,0,2.29,.23,y0+.24,0,y0);
      contact(-.495,0,2.29,.23,top,0,top-.24);
      contact(2.075,0,2.85,.276,top,0,y0);
      break;
    }
    case 'oslo-drommersken':{
      const c=0xe5dfd0;
      slab(.56,.09,.45,stone);
      disk(0,0,.09,1.4,.17,c,.149,18);
      block(0,1.53,0,.65,.22,.31,c);
      grid(36,15,(u,v)=>{
        const a=(u-.5)*1.73+.28*(v-.5),h=1.66+.57*v+.26*u*u-.12*sin(u*PI);
        return [a,h,.04+.1*sin(PI*v)+.044*cos(16*a+2*v)]},c);
      const rim=path(36,t=>[(t-.5)*1.73-.14,1.66+.26*t*t-.12*sin(t*PI),.04]);
      tube(rim,.034,0xc2b8a2);
      oval(-.13,1.91,.12,.19,.23,.077,c,-.42);
      for(const s of [-1,1])beam([-.13+s*.02,1.95,.197],[-.13+s*.12,1.94,.19],.012,stone);
      beam([-.13,1.95,.19],[-.15,1.86,.23],.018,c,.035);
      contact(0,0,1.73,.46,2.5,0,1.54);
      break;
    }
    case 'oslo-chloe':{
      // One continuous brushed-steel casting. Profile stations are height,
      // half-width, nape and front. The chin turns back into the throat.
      // Keep the thin mounting plate clear on the uphill side. Foundation
      // depth is local to the slope and does not change the portrait scale.
      const grades=[];
      for(const a of [-.62,0,.62])for(const b of [-.86,0,.86])grades.push(grade(a,b));
      const lift=Math.max(0,...grades)+.012,foot=Math.min(0,...grades)-.14;
      block(0,(foot+lift)/2,0,1.24,lift-foot,1.72,0x817d75);
      contact(0,0,1.24,1.72,lift);
      block(0,lift+.035,0,1.10,.07,1.58,0x869092);
      contact(0,0,1.10,1.58,lift+.07,0,lift);
      const profile=[
        [.062,.166,-.356,.124],[.126,.164,-.354,.127],[.251,.159,-.349,.137],
        [.361,.16,-.375,.148],[.438,.165,-.437,.167],[.476,.174,-.497,.199],
        [.494,.18,-.521,.251],[.501,.185,-.535,.33],[.515,.192,-.55,.394],
        [.548,.203,-.566,.438],[.613,.217,-.581,.467],[.694,.227,-.599,.482],
        [.77,.24,-.615,.484],[.846,.251,-.626,.478],[.9,.262,-.634,.469],
        [.954,.274,-.641,.478],[.992,.283,-.645,.485],[1.033,.29,-.648,.481],
        [1.067,.294,-.65,.477],[1.108,.30,-.652,.488],[1.154,.306,-.655,.497],
        [1.21,.314,-.657,.501],[1.266,.323,-.659,.511],[1.322,.332,-.66,.517],
        [1.363,.34,-.66,.527],[1.407,.347,-.659,.54],[1.458,.354,-.657,.546],
        [1.525,.362,-.654,.551],[1.598,.367,-.653,.554],[1.675,.37,-.65,.555],
        [1.731,.373,-.647,.55],[1.769,.375,-.644,.545],[1.805,.377,-.642,.542],
        [1.848,.378,-.64,.543],[1.905,.381,-.637,.549],[1.961,.382,-.635,.558],
        [2.029,.385,-.632,.568],[2.114,.388,-.628,.574],[2.208,.39,-.621,.574],
        [2.322,.387,-.609,.566],[2.444,.38,-.592,.544],[2.562,.365,-.569,.509],
        [2.685,.343,-.541,.465],[2.792,.311,-.50,.415],[2.903,.271,-.454,.354],
        [2.993,.224,-.401,.29],[3.067,.171,-.338,.212],[3.124,.119,-.266,.124],
        [3.154,.071,-.199,.055],[3.168,.026,-.139,-.021],[3.17,.004,-.091,-.064]
      ];
      // Work the bridge, eyelids, cheek and mouth into the same surface.
      function portrait(row,angle){
        const [h,width,rear,front]=row;
        let a=width*sin(angle),b=(front+rear+(front-rear)*cos(angle))*.5;
        const gauss=(u,v,w,d)=>exp(-((u/w)**2+(v/d)**2));
        const lateral=abs(a);
        if(cos(angle)>0){
          const eye=lateral-.143,arc=1.775+1.51*eye*eye;
          const mouth=1.05+1.94*a*a;
          const falloff=Math.min(1,cos(angle)*3.6);
          b+=falloff*(
             .102*gauss(a,h-1.607,.048,.294)+.089*gauss(a,h-1.415,.057,.091)
            +.041*gauss(lateral-.061,h-1.36,.032,.048)-.025*gauss(a,h-1.294,.063,.048)
            +.042*gauss(eye,h-1.99,.142,.111)-.055*gauss(eye,h-1.818,.125,.126)
            +.024*gauss(eye,h-arc-.034,.093,.041)-.012*gauss(eye,h-arc,.088,.015)
            +.032*gauss(lateral-.21,h-1.518,.105,.202)
            +.042*gauss(lateral-.033,h-mouth-.043,.073,.043)
            +.045*gauss(a,h-mouth+.052,.098,.045)-.016*gauss(a,h-mouth,.094,.018)
            +.019*gauss(a,h-.705,.138,.143));
        }
        // Narrow helix and recessed concha, swept hair merging into the nape.
        const s=a<0?-1:1;
        const ear=((b+.054+.086*(h-1.51))/.107)**2+((h-1.51)/.281)**2;
        a+=s*(.022*exp(-((ear-.76)**2)/.19)-.043*exp(-ear*2.3)
          +.015*gauss(b+.036,h-1.297,.074,.083));
        if(b<-.125)b-=.014*gauss(b+.36,h-.834,.152,.39)*sin(19*b-5*h);
        return [a,lift+h,b];
      }
      const n=64;
      grid(n,profile.length-1,(u,v)=>{
        const a=tau*(u-.5);
        return portrait(profile[Math.round(v*(profile.length-1))],a-.44*sin(a));
      },0xa8adaf);
      face(path(n,t=>portrait(profile[profile.length-1],t*tau)),0xa8adaf);
      function onFace(a,h){
        const i=profile.findIndex(r=>r[0]>=h),p=profile[i-1],q=profile[i];
        const u=(h-p[0])/(q[0]-p[0]);
        const at=r=>portrait(r,Math.asin(a/r[1]));
        return [a,lift+h,at(p)[2]*(1-u)+at(q)[2]*u+.001];
      }
      for(const side of [-1,1]){
        const lid=path(13,t=>{
          const a=.057+t*.199;
          return onFace(side*a,1.775+1.51*(a-.143)**2);
        });
        tube(lid,.0058,0x656b70,false,5,13);
        tube(path(6,t=>onFace(side*(.029+t*.042),1.348-.006*sin(PI*t))),.006,0x6c7275,false,5,6);
      }
      tube(path(17,t=>{const a=(t*17/16-.5)*.222;return onFace(a,1.05+1.94*a*a)}),.005,0x676e71,false,5,16);
      contact(0,-.116,.338,.495,lift+.503,0,lift+.07);
      contact(0,-.038,.748,1.19,lift+2.76,0,lift+.503);
      contact(0,-.047,.498,.83,lift+3.17,0,lift+2.76);
      break;
    }
    case 'oslo-oiseau-amoureux':{
      const blue=0x1543ab,red=0xd62035,lime=0x41aa44,yellow=0xffca17;
      slab(2.09,.09,1.44,dark);
      for(const s of [-1,1]){
        const a=s*.58;
        oval(a,.29,.11,.39,.22,.54,s>0?blue:red,0,0,9);
        for(let k=0;k<4;k++)oval(a+.15*sin(k*2),.43,.42-.15*k,.11,.075,.09,[black,lime,yellow,black][k],0,0,6);
        beam([a,.39,0],[s*.4,1.69,0],.15,lime,.214);
        for(let k=0;k<5;k++)oval(a-s*k*.034,.56+k*.205,.15,.073,.086,.041,[black,red,blue,yellow,red][k],0,0,6);
        oval(s*.34,1.68,0,.42,.38,.31,light);
        hoop(s*.34,1.68,.29,.247,.069,red,0,0,18);
        oval(s*.34,1.68,.32,.148,.148,.05,s>0?light:yellow,0,0,8);
        oval(s*1.08,2.37,0,.72,.373,.14,s>0?black:red,s*.43);
      }
      for(let j=0;j<9;j++){
        const a=j*tau/9;oval(-1.13+.22*cos(a),2.4+.2*sin(a),.16,.102,.058,.036,yellow,a,0,6);
      }
      oval(-1.13,2.4,.18,.141,.14,.06,lime);
      for(let j=0;j<3;j++)tube(path(19,t=>[1.1+(.53-j*.117)*cos(t*tau),2.4+(.22-j*.058)*sin(t*tau)+.2*cos(t*tau),.15+j*.025]),.047,[lime,red,blue][j],true,5,22);
      oval(0,2.24,0,.57,.4,.34,blue);
      for(const s of [-1,1])oval(.29*s,2.28,.266,.094,.21,.08,yellow,.22*s);
      oval(0,2.76,0,.223,.33,.245,blue);
      beam([0,2.7,.17],[0,2.63,.58],.157,red,.03);
      for(const s of [-1,1])oval(s*.114,2.853,.196,.044,.051,.037,black);
      contact(0,0,1.6,1.22,2);contact(0,0,3.5,.6,2.9,0,1.86);
      break;
    }
    case 'oslo-spectral-power':{
      const c=0x252b29;
      for(const [y,h,r,t] of [[-.06,.14,.25,.25],[.08,.27,.214,.193],[.35,.09,.2,.124],[.44,.145,.123,.067],[.585,1.45,.066,.043],[2.035,.09,.047,.13],[2.125,.04,.14,.14]]){
        disk(0,0,y,h,r,c,t,14);
      }
      for(let j=0;j<12;j++)beam([.205*cos(j*PI/6),.09,.205*sin(j*PI/6)],[.18*cos(j*PI/6),.35,.18*sin(j*PI/6)],.015,dark,.012,5);
      oval(0,2.317,0,.16,.183,.16,0xffebbc);
      post(0,0,.25,2.5);
      break;
    }
    case 'oslo-air-burial':{
      disk(0,0,-.08,1.38,.71,0xc3d1ce,.711,48);
      for(let j=0;j<17;j++)disk(0,0,1.301+j*.00075,.001,.703-j*.039,
        new T.Color(0xdbe3df).lerp(new T.Color(0x718897),j/17).getHex(),.703-j*.039,44);
      hoop(0,1.297,0,.694,.017,light,PI/2);
      tube(path(20,t=>[.52*cos(3*t),1.314,.52*sin(3*t)]),.009,light);
      post(0,0,.711,1.314);
      break;
    }
    case 'oslo-marilyn-monroe':{
      const profile=[[0,.29],[.08,.25],[.53,.164],[1,.19],[1.21,.296],[1.37,.18],[1.48,.149],[1.68,.31],[1.88,.46],[2.19,.51],[2.4,.37],[2.49,.15],[2.5,.01]];
      loft(profile.map(([y,r])=>path(36,t=>{
        const a=t*tau+.9*y,k=r*(1+.145*cos(2*a+4*y));
        return [.09*sin(5*y)+k*cos(a),y,k*sin(a)]})),steel);
      for(const s of [-1,1])tube(profile.map(([y,r])=>[.09*sin(5*y)+s*r*.46,y,.85*r]),.014,light);
      post(0,0,.34,2.5);
      break;
    }
    case 'oslo-deep-cream':{
      const c=0xe8bf58;
      tube([[.33,.19,1.46],[.65,.2,.92],[.21,.94,.4],[0,1.57,0],[-.07,2.54,0],[.06,3.88,-.08],[.18,4.29,-.02]],.158,c,false,11,52);
      oval(.18,4.29,-.02,.159,.16,.16,c);
      for(const s of [-1,1]){
        const a=1.39*s,b=-.52+s*.47,h=grade(a,b);
        tube([[0,1.47,0],[a*.36,1.33,b*.55],[a*.79,1.19,b],[a,h+.116,b]],.141,c);
        oval(a,h+.09,b,.187,.113,.14,c);post(a,b,.24,1.25);
      }
      tube([[.31,.19,1.46],[-.07,.17,1.5],[-.53,.25,1.36],[-.68,.54,1.25]],.138,c);
      contact(0,.25,2.9,1.38,1.51);post(0,0,.25,4.45);contact(0,1.27,1.67,.72,.84);
      break;
    }
    case 'oslo-santa':{
      const c=0xc22026,hot=0xe63831,r=0x92111b;
      slab(3.5,.2,3.42,stone);
      for(const s of [-1,1]){
        oval(.53*s,.59,.29,.52,.4,.81,c);
        disk(.53*s,0,.59,1.13,.414,c,.47);
        disk(.53*s,0,1.04,.17,.492,r);
      }
      oval(.16,2.34,0,1.13,1.45,1.13,c);
      disk(.16,0,1.53,.2,1.03,r);disk(.16,0,2.26,.27,1.15,r);
      block(.13,2.39,1.145,.43,.32,.13,hot);
      oval(.22,4,.02,.96,1.04,.93,c);
      oval(.29,4.88,0,.92,.27,.98,hot);
      oval(.53,5.13,-.03,.76,.53,.79,c,-.37);
      oval(1.15,4.94,0,.26,.27,.25,hot);
      for(const s of [-1,1]){
        oval(.18+s*.29,4.44,.84,.116,.087,.088,r);
        oval(.18+s*.28,4.04,.93,.374,.16,.17,hot,s*.28);
      }
      oval(.16,4.26,1,.216,.17,.16,hot);
      for(let j=-3;j<=3;j++)oval(.2+j*.19,3.62+.052*j*j,.89-.034*j*j,.23,.61,.21,hot,.13*j,0,8);
      tube([[.93,3.51,.07],[1.36,2.91,.4],[1,2.28,.87]],.31,c);
      oval(.96,2.21,.9,.36,.39,.34,hot);
      tube([[-.61,3.47,0],[-1.16,3,.2],[-1.14,3.41,.86]],.32,c);
      disk(-1.14,.91,2.54,1.52,.182,r);
      oval(-1.14,3.42,.93,.39,.37,.36,hot);
      for(let j=0;j<4;j++)oval(-1.14,4.04+.533*j,.91,.61-j*.105,.34,.61-j*.105,c);
      oval(-1.14,5.98,.91,.24,.42,.24,c);
      contact(0,0,3,2.8,6.4);
      break;
    }
  // Joint centres are measured in each pose, including asymmetric shoulder lines.
  function head(a,y,b,r,c,turn=0,nod=0,hair=c,style=0){
    const at=(u,v,w)=>{
      const d=w*cos(nod)+v*sin(nod);
      return [a+r*(u*cos(turn)+d*sin(turn)),y+r*(v*cos(nod)-w*sin(nod)),b+r*(d*cos(turn)-u*sin(turn))];
    };
    oval(a,y,b,.81*r,r,.88*r,c,0,nod,10);
    oval(...at(0,-.48,.29),.61*r,.53*r,.53*r,c,0,nod,8);
    const recess=new T.Color(c).multiplyScalar(.44).getHex();
    for(const s of [-1,1]){
      oval(...at(.77*s,-.08,0),.113*r,.207*r,.126*r,c,0,nod,6);
      beam(at(.12*s,.08,.87),at(.54*s,.12,.68),r*.083,c,.05*r,6);
      beam(at(.16*s,-.024,.86),at(.49*s,.013,.71),r*.034,recess,.019*r,5);
      if(style===2)oval(...at(s*.49,-.32,-.48),.37*r,1.04*r,.54*r,hair,0,nod,7);
    }
    beam(at(0,.074,.78),at(.02,-.32,1.04),r*.075,c,r*(style===1?.164:.119),6);
    beam(at(-.206,-.56,.803),at(.206,-.55,.803),r*.029,recess,.024*r,6);
    if(style!==3)oval(...at(0,.52,-.14),.849*r,.59*r,.86*r,hair,0,nod,9);
    if(style===1)for(let j=-2;j<=2;j++)oval(...at(.296*j,.67,.34),.22*r,.33*r,.29*r,hair,0,nod,6);
  }
  function body(sections,c,n=14){
    loft(sections.map(([a,y,b,w,d,tw=0])=>path(n,t=>{
      const u=w*cos(t*tau),v=d*sin(t*tau);
      return [a+u*cos(tw)+v*sin(tw),y,b+v*cos(tw)-u*sin(tw)]})),c);
  }
  function limb(points,radii,c,n=8){
    points.forEach((p,i)=>{
      if(i)beam(points[i-1],p,radii[i-1],c,radii[i],n);
      if(i&&i<points.length-1)oval(...p,radii[i],radii[i],radii[i],c,0,0,6);
    });
  }
  function arm(p,q,h,r,c,end){
    limb([p,q,h],[r,r*.73,r*.44],c);
    const dir=end||h.map((v,i)=>v+(v-q[i])*.32);
    beam(h,dir,r*.55,c,r*.4,7);
    for(let k=-1;k<=2;k++){
      const a=dir.map((v,i)=>v+(i===0?(k-.5)*r*.18:0));
      beam(a,a.map((v,i)=>v+(dir[i]-h[i])*.51-(i===2?.11*r:0)),r*.109,c,r*.075,5);
    }
  }
  function leg(p,q,h,r,c,facing=1){
    const mid=q.map((v,i)=>v*.61+h[i]*.39);
    limb([p,q,mid,h],[r,r*.61,r*.66,r*.36],c);
    oval(h[0],h[1]-.24*r,h[2]+.41*r*facing,.49*r,.39*r,.99*r,c,0,0,7);
  }
  function folds(p,q,bow,count,c,r){
    for(let j=0;j<count;j++){
      const t=j/(count-1)-.5;
      tube([p,[p[0]+t*bow,p[1]-bow*.57,p[2]+t*.11],
        [(p[0]+q[0])/2+t*bow,(p[1]+q[1])/2-bow,q[2]+.13+t*.15],
        [q[0]+t*bow,q[1],q[2]]],r,c,false,5,10);
    }
  }
    case 'oslo-traveler':{
      // Two runners balanced sole to sole. The birds lean out over the upper
      // figure, the lower jacket and forearms disappear into the earth.
      const verdigris=0x60716d,cloth=0x536360,twill=0x465451,shine=0x76837a,
        crease=0x333e3c,sole=0x394441,pack=0x44524f,edge=0x687570;
      const datum=2.055,axis=.052;
      // Uneven setting stone flush with the clearing.
      const rim=[[-.43,-.24],[-.27,-.39],[.18,-.39],[.41,-.16],
        [.435,.133],[.26,.363],[-.08,.392],[-.42,.236]];
      const foot=Math.min(-.09,...rim.map(([a,b])=>grade(a,b)-.052));
      loft([rim.map(([a,b])=>[a,foot,b]),rim.map(([a,b])=>[a,.026,b])],0x7c7c71);

      // A continuous sleeve or trouser leg. The extra rings at elbow and
      // ankle give the cloth its bunched folds without a separate mesh.
      const dress=(rows,color,n=10)=>{
        const shapes=rows.map(([a,y,b,w,d=w],i)=>{
          const p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+1)];
          const t=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
          const f=new T.Vector3(1,0,0).cross(t).normalize(),s=t.clone().cross(f);
          return path(n,u=>{
            const v=tau*u,lobe=1+.044*cos(3*v+.91*i);
            const l=w*cos(v)*lobe,r=d*sin(v)*lobe;
            return [a+s.x*l+f.x*r,y+s.y*l+f.y*r,b+s.z*l+f.z*r];
          });
        });
        loft(shapes,color);
      };
      // Shared tread geometry with the ankle axis turned for each raised foot.
      const shoe=(a,y,b,turn,sign)=>{
        const co=cos(turn),si=sin(turn);
        const pt=(x,h,z)=>[a+x,y+sign*h*co+z*si,b-sign*h*si+z*co];
        const soleEdge=[[-.055,-.085],[.055,-.085],[.067,.027],[.073,.196],
          [.062,.261],[.022,.286],[-.045,.278],[-.078,.212],[-.064,.067]];
        const layer=(h,k)=>soleEdge.map(([x,z])=>pt(x*k,h,z*k));
        loft([layer(0,1),layer(.029,1.015),layer(.044,.978)],sole);
        loft([layer(.043,.97),layer(.053,.96)],edge);
        loft([[.047,.069,-.078,.267],[.095,.068,-.074,.254],[.124,.06,-.066,.148],
          [.172,.059,-.059,.092],[.19,.067,-.071,.082]].map(([h,w,back,toe])=>
          path(10,u=>pt(w*cos(tau*u),h,back+(toe-back)*(.5+.5*sin(tau*u))))),cloth);
        for(let i=0;i<4;i++){
          const z=.079+.032*i,h=.157-.016*i;
          beam(pt(-.039,h,z),pt(.039,h-.01,z+.016),.006,shine,.005,5);
        }
        // Only the two free feet expose their tread. Leave the meeting
        // soles planar at the balance point. Split lugs flank a worn channel.
        if(turn){
          for(const s of [-1,1]){
            for(const z of [-.061,-.026,.011,.093,.13,.167,.204,.239]){
              const w=z<.02?.049:z>.22?.052:.061;
              const lug=(h,k)=>[[.009,.003],[w,-.012],[w,.011],[.009,.025]]
                .map(([x,d])=>pt(s*x*k,h,z+d*k));
              loft([lug(.002,1),lug(-.009,.93)],sole);
            }
            // Raised patina along the heel counter and the curved toe seam.
            tube([pt(s*.054,.069,-.065),pt(s*.069,.084,.002),
              pt(s*.061,.13,.047),pt(s*.053,.15,.067)],.006,edge,false,5,6);
            tube([pt(s*.061,.063,.17),pt(s*.056,.074,.209),
              pt(s*.031,.078,.244),pt(0,.078,.259)],.006,shine,false,5,6);
          }
        }
      };
      shoe(axis,datum,.005,0,-1);shoe(axis,datum,.005,0,1);
      shoe(-.227,1.548,-.298,1.96,-1);shoe(-.288,2.516,-.329,-.78,1);

      // Inverted traveller. A folded leg clears the upright one behind the knee.
      body([[0,-.05,-.054,.157,.158],[0,.13,-.047,.258,.219],
        [0,.294,-.047,.307,.241],[.015,.426,-.065,.29,.22],[.014,.464,-.06,.25,.212],
        [.018,.514,-.059,.266,.206],[.015,.613,-.053,.216,.171]],cloth,14);
      body([[.014,.549,-.062,.209,.161],[.017,.6,-.064,.215,.166],
        [.003,.708,-.066,.208,.163],[-.042,.82,-.047,.188,.151],
        [-.045,.889,-.054,.171,.145]],twill,14);
      for(const s of [-1,1]){
        dress([[s*.194,.26,.007,.098],[s*.278,.251,.093,.098],
          [s*.327,.193,.146,.098],[s*.335,.169,.161,.084],
          [s*.318,.062,.193,.078],[s*.302,.041,.21,.065],
          [s*.283,.016,.239,.056]],verdigris);
        beam([s*.29,.039,.213],[s*.24,.027,.282],.053,twill,.034,7);
      }
      dress([[.047,.77,-.07,.129,.15],[.041,.959,-.046,.126,.115],
        [.033,1.17,.011,.11],[.038,1.237,.025,.097],[.051,1.28,.042,.106],
        [.056,1.358,.022,.083],[.054,1.414,.005,.094],[.052,1.615,.005,.087],
        [.051,1.771,0,.075],[.052,1.802,.006,.08],[axis,1.846,.005,.066],
        [axis,1.916,.012,.064]],twill);
      dress([[-.124,.778,-.061,.117],[-.16,1.025,.025,.121],
        [-.176,1.21,.108,.09],[-.185,1.27,.127,.102],[-.198,1.325,.103,.104],
        [-.218,1.39,.041,.079],[-.233,1.473,-.011,.093],
        [-.23,1.563,-.127,.067],[-.227,1.598,-.172,.058]],twill);
      for(const y of [.492,.569,.613]){
        tube([[-.187,y,-.145],[-.116,y+.026,-.238],[.113,y,-.237],[.20,y-.027,-.11]],
          .012,edge,false,5,8);
      }

      // The upper runner presses one trainer flat and throws the other back.
      dress([[axis,2.196,.016,.063],[.055,2.271,.017,.071],
        [.05,2.314,.019,.083],[.049,2.342,.035,.077],
        [.05,2.402,.046,.095],[.05,2.486,.066,.101],
        [.046,2.555,.089,.092],[.043,2.605,.098,.11],
        [.034,2.654,.074,.096],[.028,2.71,.044,.113],
        [.048,2.872,-.055,.134],[.054,3.046,-.074,.146]],twill);
      dress([[-.126,3.065,-.07,.133],[-.16,2.918,.013,.136],
        [-.175,2.762,.095,.117],[-.184,2.701,.136,.101],
        [-.205,2.637,.113,.106],[-.214,2.598,.042,.091],
        [-.24,2.587,-.054,.107],[-.27,2.606,-.143,.083],
        [-.28,2.631,-.176,.069],[-.288,2.638,-.223,.059]],twill);
      body([[-.025,2.916,-.067,.214,.157],[-.019,3.05,-.075,.223,.173],
        [-.006,3.108,-.054,.20,.17]],twill);
      body([[-.015,3.023,-.056,.20,.171],[-.016,3.072,-.036,.216,.181],
        [-.012,3.104,-.032,.201,.166],[0,3.152,.002,.25,.201],
        [.01,3.26,.042,.265,.213],[.016,3.388,.096,.25,.221],
        [.017,3.495,.126,.283,.208],[.024,3.579,.165,.211,.146],
        [.032,3.62,.172,.142,.12]],verdigris,16);
      body([[0,3.065,-.176,.135,.094],[0,3.139,-.229,.19,.154],
        [0,3.293,-.231,.222,.172],[0,3.544,-.178,.231,.179],
        [0,3.682,-.124,.219,.135],[0,3.736,-.103,.147,.131]],pack,12);
      tube([[-.183,3.674,-.173],[0,3.703,-.282],[.166,3.672,-.207]],
        .022,edge,false,6,9);
      for(const s of [-1,1]){
        const strap=[[s*.172,3.69,-.107],[s*.18,3.63,.145],
          [s*.171,3.515,.28],[s*.137,3.332,.252],[s*.19,3.212,.155],[s*.202,3.127,-.11]];
        tube(strap,.032,pack,false,6,12);
        tube(strap.map(([a,y,b])=>[a+s*.024,y+.008,b+.013]),.006,shine,false,4,12);
        dress([[s*.214,3.499,.137,.101],[s*.274,3.422,.095,.11],
          [s*.318,3.356,.06,.109],[s*.33,3.3,.086,.101],
          [s*.308,3.282,.17,.095],[s*.253,3.3,.235,.089],
          [s*.226,3.319,.262,.071],[s*.209,3.326,.277,.074],
          [s*.193,3.342,.286,.055]],cloth);
        oval(s*.166,3.356,.288,.066,.068,.052,verdigris,0,0,7);
        for(let i=0;i<4;i++)beam([s*.187,3.323+i*.017,.312],
          [s*.133,3.32+i*.017,.337],.012,edge,.009,5);
        beam([s*.185,3.392,.31],[s*.136,3.378,.344],.017,verdigris,.014,6);
        tube([[s*.123,3.579,.182],[s*.151,3.583,.29],[s*.072,3.532,.333]],
          .031,cloth,false,6,6);
      }
      tube([[.005,3.12,.17],[.01,3.266,.252],[.021,3.427,.317],[.022,3.55,.308]],
        .009,crease,false,5,10);

      // Two separate long-necked birds. Their swept feather fans open in opposite directions.
      dress([[.02,3.535,.184,.109],[.014,3.638,.227,.12],
        [-.02,3.711,.302,.132],[-.02,3.767,.398,.092]],verdigris);
      for(const upper of [false,true]){
        const a=upper?.02:-.021,h=upper?3.92:3.756,b=upper?.514:.379;
        const chest=upper?edge:cloth;
        oval(a,h,b,.097,.105,.225,chest,0,-.24,10);
        dress([[a,h+.018,b+.098,.067],[a,h+.054,b+.196,.049],
          [a,h+.096,b+.289,.038],[a,h+.114,b+.347,.044]],chest,8);
        oval(a,h+.112,b+.36,.05,.052,.082,verdigris,0,0,8);
        beam([a,h+.11,b+.409],[a,h+.079,b+.526],.033,pack,.005,7);
        for(const s of [-1,1]){
          oval(a+s*.043,h+.127,b+.39,.01,.01,.011,crease,0,0,6);
          const left=s<0;
          const tipX=upper?(left?-.355:.37):(left?-.421:.421);
          const tipH=upper?(left?4.495:4.44):(left?3.587:3.38);
          const tipZ=upper?(left?.362:.283):(left?.488:.21);
          const root=[a+s*.048,h+.034,b+.104];
          const elbow=[a+s*.178,h+(upper?.203:.036),b+.083];
          const base=[a+s*.057,h-.026,b-.128];
          const wrist=[tipX*.77,(h+tipH)*.5+(upper?.029:.076),tipZ+.126];
          const rear=[tipX*.68,wrist[1]-(upper?.089:.034),wrist[2]-.22];
          face([root,elbow,wrist,rear,base],chest);
          for(let i=0;i<8;i++){
            const u=i/7;
            const p=wrist.map((v,j)=>v+(rear[j]-v)*u);
            const q=[tipX*(1-.233*u),tipH+(upper?-.186:.099)*u*u,tipZ-.213*u];
            const creaseY=upper?.014:-.013;
            const m=[(p[0]+q[0])*.5,(p[1]+q[1])*.5+creaseY,(p[2]+q[2])*.5];
            const feather=(r,w)=>[r[0],r[1]+w*.28,r[2]+w];
            face([feather(p,.024),feather(m,.021),q,feather(m,-.021),feather(p,-.024)],i%2?chest:verdigris);
            beam(p,q,.0075,pack,.002,4);
          }
        }
      }
      contact(0,0,.81,.73,.024);
      post(0,0,.36,.83);
      contact(-.086,-.033,.531,.632,1.91,0,.76);
      contact(axis,.076,.211,.465,2.29,0,1.91);
      contact(-.062,-.032,.675,.728,3.138,0,2.29);
      contact(0,-.022,.811,.728,3.67,0,3.115);
      contact(0,.494,.806,.976,4.129,0,3.593);
      contact(0,.289,.691,.429,4.495,0,4.129);
      break;
    }
    case 'oslo-the-couple':{
      beam([0,4.59,0],[0,5.1,0],.018,dark);
      for(const s of [-1,1]){
        for(const j of [-1,1])leg([s*.26+j*.099,2.89,0],[s*.24+j*.117,2.19,j*.08],[s*.25+.117*j,1.557,.02],.163,steel);
        oval(s*.26,3.21,0,.295,.68,.29,steel);
        head(s*.208,4,.03,.2,steel,-s*1.14,.19,steel,3);
        tube(path(73,t=>[s*(.24+.37*cos(t*tau*3)),2.43+t*1.92,.39*sin(t*tau*3)]),.131,steel,false,8,80);
      }
      tube(path(92,t=>[.64*cos(t*tau*3),2.81+t*1.84,.49*sin(t*tau*3)]),.113,steel,false,8,85);
      contact(0,0,1.51,1.1,4.68,0,1.45);break;
    }
    case 'oslo-anatomy':{
      const c=0xe7e1d4;
      slab(.93,.15,.81,stone);
      leg([-.08,1.07,0],[-.16,.666,.14],[-.093,.24,0],.139,c);
      leg([.111,1.06,0],[.158,.68,0],[.14,.24,-.06],.141,c);
      body([[0,.91,0,.17,.113],[.05,1.08,0,.206,.151],[.014,1.27,0,.14,.112],[-.04,1.51,.064,.224,.148],[-.063,1.61,.064,.151,.106]],c);
      head(-.104,1.741,.132,.144,c,-.36,.36,c,1);
      arm([-.222,1.52,.05],[-.31,1.21,.108],[-.26,.97,.147],.076,c);
      arm([.155,1.52,.05],[.26,1.22,-.044],[.23,.99,-.089],.071,c);
      oval(-.199,1.75,.199,.049,.056,.035,stone);
      for(let j=0;j<6;j++)tube([[-.032,1.51-.039*j,.198],[-.131,1.49-.039*j,.173],[-.203,1.45-.038*j,.08]],.013,stone);
      for(const s of [-1,1])for(let j=0;j<12;j++){
        const t=j/11;
        beam([s*.115,1.48-.35*t,-.09],[s*(.35+.124*sin(t*PI)),2.011-.99*t,-.19-.19*t],.069,c,.012,7);
      }
      contact(0,0,.9,.72,2.02);break;
    }
    case 'oslo-huldra':{
      slab(.86,.11,1.51,stone);
      leg([-.092,1.21,0],[-.127,.701,.121],[-.16,.212,.03],.158,green);
      leg([.112,1.19,0],[.121,.697,-.027],[.16,.214,-.12],.153,green);
      body([[0,1.05,0,.173,.137],[.034,1.2,0,.236,.164],[.016,1.48,0,.145,.12],[0,1.77,.01,.221,.159],[.01,1.91,0,.244,.128],[.03,2.03,0,.084,.082]],green);
      head(.044,2.127,0,.165,green,.68,-.09,dark,2);
      arm([-.21,1.85,0],[-.27,1.48,.08],[-.28,1.166,.17],.084,green);
      arm([.212,1.88,0],[.284,1.6,-.066],[.299,1.31,.059],.081,green);
      tube([[.04,1.19,-.09],[.09,.72,-.39],[-.089,.22,-.59],[-.379,.142,-.67],[-.71,.147,-.46]],.044,green);
      oval(-.706,.15,-.453,.163,.058,.081,dark);
      contact(0,0,.72,.6,2.31);break;
    }
    case 'oslo-dilemma':{
      // The board projects over the slope. Keep the walk beneath it open.
      const patina=0x414842,c=0x536054,hair=0x343933;
      const toe=Math.min(-.08,...[-1,1].flatMap(i=>[-1,1].map(j=>grade(.289*i,.285*j)-.06)));
      const levels=[[toe,.291,-.27,.31],[1.13,.278,-.215,.241],[2.83,.272,-.163,.185]];
      for(let j=1;j<=12;j++){
        const theta=j*PI/24;
        levels.push([2.83+.683*sin(theta),.272+.02*(1-cos(theta)),-.163-.233*(1-cos(theta)),.185+.73*(1-cos(theta))]);
      }
      loft(levels.map(([y,w,a,b])=>[[-w,y,a],[-w,y,b],[w,y,b],[w,y,a]]),patina);
      loft([[3.51,-.397,1.87],[3.575,-.408,1.92]].map(([y,a,b])=>
        [[-.292,y,a],[-.292,y,b],[.292,y,b],[.292,y,a]]),0x464e48);
      for(const s of [-1,1]){
        const a=s*.254;
        tube([[a,3.55,-.31],[a,3.99,-.31],[a,4.052,-.274],[a,4.066,-.16],
          [a,4.066,.63],[a,4.053,.73],[a,3.992,.77],[a,3.55,.77]],.016,0x3a443d,false,7,24);
        for(const z of [-.31,.77])disk(a,z,3.574,.016,.026,patina,.026,8);
        leg([s*.058,3.986,1.69],[s*.06,3.81,1.736],[s*.057,3.614,1.721],.063,c);
        beam([s*.056,4.035,1.69],[s*.062,3.94,1.697],.07,hair,.071,9);
      }
      body([[0,3.963,1.688,.107,.071],[0,4.047,1.69,.104,.069]],hair);
      body([[0,4.04,1.69,.098,.067],[0,4.24,1.71,.127,.072],[0,4.29,1.733,.05,.047]],c);
      // One hand rises to the face while the other hangs by the hip.
      arm([-.097,4.238,1.71],[-.133,4.107,1.783],[-.069,4.24,1.842],.039,c,[-.047,4.286,1.852]);
      arm([.106,4.238,1.711],[.125,4.093,1.681],[.132,3.973,1.738],.038,c,[.123,3.928,1.759]);
      head(0,4.389,1.777,.104,c,-.16,.62,hair,1);
      contact(0,0,.604,.619,3.575);
      contact(0,.757,.616,2.36,4.5,0,2.83);
      break;
    }
    case 'oslo-mor-og-barn':{
      slab(.93,.11,.85,dark);
      leg([.113,1.27,0],[.205,.72,.167],[.213,.219,.225],.17,bronze);
      leg([-.153,1.3,0],[-.22,.753,-.07],[-.309,.22,-.263],.17,bronze);
      body([[-.11,.4,-.092,.43,.34],[-.01,1.02,.02,.33,.26],[.02,1.51,0,.212,.185],[.04,1.99,.03,.324,.186],[.05,2.17,.028,.159,.14]],bronze);
      head(.076,2.355,.045,.224,bronze,.48,.041,dark,2);
      for(let j=-4;j<=4;j++)tube([[.03+j*.042,1.59,.16],[j*.07,1.05,.277-.011*j*j],[j*.104-.11,.37+.033*j,.26-.014*j*j]],.052,bronze);
      oval(-.196,1.81,.247,.204,.326,.181,bronze,-.25);
      head(-.253,2.075,.304,.119,bronze,1.03,-.23,dark,1);
      arm([.28,2.06,.04],[.29,1.746,.27],[-.165,1.923,.44],.111,bronze);
      arm([-.246,2,.023],[-.391,1.657,.194],[-.153,1.579,.337],.103,bronze);
      folds([.302,2.107,.17],[-.27,1.33,.21],.154,4,bronze,.039);
      contact(0,0,1,.93,2.61);break;
    }
    case 'oslo-fideicommissum':{
      body([[0,.255,-.123,.194,.129],[0,.48,-.045,.161,.13],[0,.693,.09,.219,.117],[0,.747,.09,.119,.108]],dark);
      head(.008,.856,.118,.119,bronze,.52,.139,bronze,1);
      for(const s of [-1,1]){
        const a=s*.242;
        leg([s*.116,.305,-.114],[a,.484,.164],[a,.069,.027],.103,dark);
        arm([s*.189,.689,.094],[a,.497,.235],[-.023*s,.438+.043*s,.282],.067,bronze);
        beam([s*.181,.706,.087],[a,.584,.184],.093,dark,.085);
        post(a,.03,.139,.55);
      }
      contact(0,0,.71,.56,.99,0,.25);break;
    }
    case 'oslo-judith':{
      const c=0x507271;
      slab(1.4,.12,1.39,stone);
      leg([-.146,1.39,0],[-.213,.843,.102],[-.25,.237,.145],.188,c);
      leg([.132,1.425,0],[.22,.891,-.12],[.217,.249,-.192],.205,c);
      body([[0,1.239,0,.241,.21],[0,1.42,0,.299,.22],[.028,1.647,0,.191,.161],[.036,1.97,.035,.311,.224],[0,2.093,.02,.253,.164]],c,9);
      beam([0,2,0],[.035,2.693,.021],.127,c,.084);
      head(.051,2.831,.029,.222,0xbfb79e,-.2,-.12,dark,1);
      beam([.206,2.019,0],[.554,1.954,.036],.144,c,.126);
      arm([-.236,2.03,0],[-.36,1.65,.045],[-.391,1.381,.218],.112,c);
      beam([-.421,.12,.24],[-.422,2.64,.228],.033,dark,.019);
      for(let j=0;j<15;j++)oval(.193*sin(j*41),1.42+.042*j,.179+.025*cos(j),.052,.077,.033,j%2?green:dark,.52*j,0,6);
      contact(0,0,1.13,.7,3.08);break;
    }
    case 'oslo-reclining-woman':{
      const c=0x393632;
      slab(3.74,.1,1.55,stone);
      oval(-.23,.777,0,.986,.563,.621,c,-.24);
      oval(.392,.68,-.013,.693,.578,.626,c);
      head(-1.083,1.154,.046,.423,c,.388,.11,black,2);
      oval(-1.45,1.243,-.14,.28,.294,.31,black);
      for(const s of [-1,1]){
        limb([[.42,.646,s*.253],[1.067,.49+.24*(1-s),s*.29],[1.64,.234,s*.237]],[.35,.244,.116],c,11);
        oval(1.68,.196,s*.24,.179,.094,.14,c);
      }
      arm([-.816,.946,.35],[-1.381,.324,.516],[-1.36,.87,.263],.217,c);
      arm([-.736,1.064,-.381],[-.19,1.25,-.354],[.237,1.213,.063],.214,c);
      contact(0,0,3.68,1.47,1.64);break;
    }
    case 'oslo-laveuse':{
      slab(1.42,.29,1.02,stone);
      block(-.294,.47,-.124,.59,.39,.51,bronze);
      body([[-.281,.58,-.125,.231,.183],[-.294,.88,-.09,.157,.15],[-.212,1.128,.007,.229,.139],[-.185,1.228,.064,.113,.105]],bronze);
      head(-.173,1.346,.14,.145,bronze,.36,.476,dark,1);
      for(const s of [-1,1])leg([-.29+s*.102,.709,-.067],[-.25+.162*s,.708,.269],[-.206+s*.159,.369,.328],.119,bronze);
      arm([-.406,1.129,.052],[-.384,.926,.303],[-.045,1.013,.381],.087,bronze);
      arm([-.022,1.13,.047],[.199,.991,.129],[.505,1.144,.11],.083,bronze);
      for(let j=0;j<8;j++){
        const k=j*.025;
        tube([[-.059,1.04,.375],[.017+k,.45,.416-k],[.24,.327,.35-k],[.42+k,.447,.247-k],[.495,1.168,.102]],.022,j%2?bronze:dark);
      }
      contact(0,0,1.31,1,1.51);break;
    }
    case 'oslo-nue-sans-draperie':{
      slab(.54,.4,.56,stone);
      disk(0,0,.4,.047,.267,green);
      leg([-.089,1.315,0],[-.091,.948,.034],[-.103,.529,-.073],.136,green);
      leg([.134,1.367,0],[.107,.932,.099],[.109,.535,.062],.144,green);
      body([[.006,1.25,0,.163,.126],[.042,1.399,0,.231,.159],[.018,1.624,0,.157,.132],[-.006,1.818,0,.205,.143],[0,1.956,0,.225,.106],[0,2.044,0,.09,.088]],green);
      head(-.009,2.166,.014,.14,green,-.18,-.166,dark,1);
      arm([-.201,1.89,0],[-.355,1.616,.102],[-.374,1.887,.22],.077,green,[-.31,1.971,.177]);
      arm([.202,1.91,0],[.284,1.594,0],[.27,1.285,.067],.079,green);
      contact(0,0,.82,.59,2.32);break;
    }
    case 'oslo-venus-tiroirs':{
      const c=0x527971;
      slab(.89,.27,.81,stone);
      body([[0,.27,0,.32,.279],[-.038,.716,.061,.281,.241],[0,1.242,0,.256,.153],[.076,1.422,0,.237,.164],[.032,1.64,0,.153,.119],[-.012,1.904,.027,.242,.171],[-.029,2.037,0,.219,.125],[-.028,2.12,0,.098,.087]],c);
      head(-.061,2.286,.041,.165,c,-.31,.055,dark,1);
      for(const s of [-1,1])beam([s*.171,1.963,0],[s*.296,1.869+.052*s,-.02],.096,c,.079);
      for(let j=-4;j<=4;j++)tube([[.059*j,1.384+.034*j,.176-.007*j*j],[-.11+.063*j,.84,.273-.007*j*j],[.068*j,.284,.27-.008*j*j]],.039,c);
      for(const [a,y,b,w] of [[-.08,2.345,.174,.147],[-.124,1.885,.166,.179],[.101,1.885,.161,.184],[.023,1.615,.14,.269],[.061,1.404,.165,.341],[-.12,.749,.321,.169]]){
        block(a,y,b,w,.116,.085,dark);
        block(a,y,b+.049,w-.015,.104,.02,c);
        oval(a,y,b+.082,.038,.038,.035,bronze);
      }
      contact(0,0,.86,.78,2.47);break;
    }
    case 'oslo-cariatide':{
      disk(0,0,-.08,.44,.579,stone);
      oval(.02,.479,0,.51,.137,.4,bronze);
      for(const s of [-1,1])limb([[.113,.709,s*.138],[.351,.555,s*.202],[-.121,.498,s*.238]],[.15,.11,.078],bronze);
      body([[.116,.604,0,.21,.149],[.054,.801,0,.163,.147],[-.11,1.037,0,.241,.144],[-.164,1.105,.01,.181,.11]],bronze);
      head(-.268,1.158,.149,.139,bronze,.96,.65,dark,1);
      arm([-.307,1.013,0],[-.326,.895,.249],[.089,1.122,.21],.088,bronze);
      arm([.084,1.033,0],[.269,.9,.119],[.296,1.271,.013],.083,bronze);
      body([[.064,1.066,-.035,.127,.118],[.062,1.258,-.034,.291,.263],[.057,1.448,-.041,.229,.211],[.048,1.507,-.041,.16,.163],[.041,1.59,-.04,.214,.187]],dark);
      hoop(.045,1.555,-.04,.197,.022,bronze,PI/2);
      post(0,0,.561,1.59);break;
    }
    case 'oslo-mann-og-kvinne':{
      slab(.89,.35,1.08,stone);
      body([[0,.988,-.189,.121,.103],[.014,1.144,-.215,.179,.119],[0,1.311,-.222,.112,.09],[0,1.545,-.196,.177,.128],[0,1.687,-.143,.094,.08]],green);
      head(0,1.804,-.086,.132,green,0,.62,dark,2);
      body([[0,.541,.312,.155,.121],[0,.804,.353,.129,.109],[0,1.072,.258,.206,.129],[0,1.136,.219,.09,.086]],bronze);
      head(0,1.221,.161,.114,bronze,PI,-.349,dark,1);
      for(const s of [-1,1]){
        leg([s*.079,1.113,-.236],[s*.097,.748,-.127],[s*.109,.42,-.198],.112,green);
        arm([s*.166,1.557,-.186],[s*.228,1.28,-.167],[s*.132,1.079,-.048],.062,green);
        limb([[s*.089,.641,.322],[s*.177,.439,.084],[s*.203,.412,.499]],[.126,.084,.046],bronze);
        arm([s*.165,1.07,.241],[s*.249,.911,.065],[s*.159,1.086,-.142],.079,bronze);
      }
      contact(0,0,.72,1,1.95);break;
    }
    case 'oslo-eve':{
      slab(.47,.74,.419,stone);
      block(0,.761,0,.349,.042,.343,dark);
      leg([-.049,1.112,0],[-.033,.962,.044],[-.06,.82,0],.061,bronze);
      leg([.05,1.131,0],[.044,.954,.001],[.062,.817,-.05],.063,bronze);
      body([[0,1.086,0,.083,.059],[.009,1.168,0,.099,.068],[0,1.257,0,.068,.057],[0,1.39,.038,.106,.062],[0,1.468,.046,.07,.057]],bronze);
      head(-.02,1.498,.088,.073,bronze,-.62,.65,dark,1);
      arm([.098,1.414,.037],[.092,1.306,.128],[-.067,1.426,.154],.042,bronze);
      arm([-.085,1.403,.029],[-.094,1.257,.06],[.074,1.284,.11],.038,bronze);
      post(0,0,.214,1.58);break;
    }
    case 'oslo-kvinne':{
      const c=0xd2c8b5;
      slab(.68,.398,.59,stone);
      block(0,.439,0,.559,.082,.498,c);
      leg([-.104,1.318,0],[-.126,.94,.024],[-.132,.551,-.04],.131,c);
      leg([.094,1.301,0],[.072,.961,.109],[.113,.552,.06],.122,c);
      body([[0,1.213,0,.166,.119],[-.033,1.375,0,.212,.152],[-.019,1.598,0,.156,.129],[0,1.785,.026,.196,.128],[0,1.906,0,.223,.092],[0,2.014,0,.095,.084]],c);
      head(0,2.108,0,.127,c,.152,.06,0xbfb8a9,2);
      for(const s of [-1,1])arm([s*.199,1.848,0],[s*.254,1.57,.056],[s*.244,1.292,.007],.071,c,[s*.244,1.197,.017]);
      contact(0,0,.61,.46,2.25);break;
    }
    case 'oslo-amaldus-nielsen':{
      slab(.532,1.272,.47,0xae9481);
      body([[0,1.272,0,.235,.182],[0,1.411,0,.201,.158],[0,1.586,0,.161,.14]],bronze);
      head(.019,1.808,.015,.247,bronze,.16,.012,dark,3);
      for(let j=-6;j<=6;j++)beam([j*.028,1.759,.213-.002*j*j],[j*.022,1.441+.003*j*j,.209-.002*j*j],.033,bronze,.013,6);
      oval(0,1.983,0,.341,.046,.292,bronze,.119);
      oval(-.027,2.018,-.02,.249,.17,.243,dark,.117);
      for(const s of [-1,1])beam([s*.171,1.428,.074],[s*.078,1.29,.176],.039,bronze,.022);
      post(0,0,.338,2.19);break;
    }
    case 'oslo-merkur':{
      disk(0,0,-.13,.41,.67,stone,.51);
      disk(0,0,.28,1.05,.47,stone,.326);
      disk(0,0,1.33,.349,.354,stone,1.38);
      disk(0,0,1.679,.101,1.38,bronze);
      disk(0,0,1.78,.007,1.31,0x71918e);
      disk(0,0,1.785,.234,.31,bronze,.113);
      head(0,2.053,0,.093,green,0,-.84,dark,1);
      limb([[0,2.13,0],[-.042,2.294,0],[.04,2.641,0],[.107,3.001,0]],[.038,.063,.092,.116],green);
      leg([.211,3.007,0],[.392,2.767,-.146],[.565,2.991,-.408],.121,green,-1);
      body([[.087,2.934,0,.127,.086],[.149,3.118,0,.139,.108],[.111,3.411,.135,.202,.124],[.071,3.55,.141,.094,.08]],green);
      head(.047,3.671,.176,.135,green,-.39,.23,dark,1);
      arm([-.036,3.417,.133],[-.235,3.67,.157],[-.267,4.013,.164],.071,green,[-.28,4.09,.167]);
      beam([-.28,4.09,.167],[-.269,4.19,.169],.018,green,.011);
      arm([.278,3.437,.123],[.458,3.261,.081],[.523,3.049,.12],.068,green);
      for(const s of [-1,1])for(let k=0;k<4;k++){
        beam([.05+s*.095,3.734,.148],[.05+s*(.217-.022*k),3.811+.043*k,.029],.027,green,.006,5);
        beam([s*.04,2.286,0],[s*.123,2.37+k*.023,-.114],.023,green,.005,5);
      }
      post(0,0,1.38,1.81);post(0,0,.4,4.19);break;
    }
    case 'oslo-solen-og-jorden':{
      disk(0,0,-.28,.76,7,stone,7,60);
      disk(0,0,.48,.015,6.71,0x83a3a1,6.71,60);
      disk(0,0,.49,.4,1.3,stone,1.05);
      disk(0,0,.89,5.315,.961,0xc1ae92,.897);
      for(let j=0;j<5;j++)disk(0,0,1.43+j*1.042,.033,.967-.012*j,stone);
      disk(0,0,6.205,.34,.9,stone,1.403);
      disk(0,0,6.545,.75,1.36,0x978168);
      disk(0,0,7.295,.46,1.408,stone,.55);
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        oval(1.362*sin(a),6.916,1.362*cos(a),.212,.244,.21,bronze,0,0,7);
        beam([1.54*sin(a),6.972,1.54*cos(a)],[1.61*sin(a),6.864,1.61*cos(a)],.059,dark,.038,5);
      }
      for(const s of [-1,1]){
        const a=.192*s;
        for(const j of [-1,1])leg([a+.068*j,8.528,0],[a+.079*j,8.178,.034],[a+.092*j,7.82,0],.094,bronze);
        body([[a,8.461,0,.136,.098],[a,8.728,0,.099,.086],[a,8.991,0,.173,.105],[a,9.136,0,.075,.064]],bronze,9);
        head(a,9.267,0,.119,bronze,s*.16,0,dark,1);
        arm([a+s*.14,8.991,0],[a+s*.219,8.736,0],[a+s*.177,8.51,.086],.061,bronze);
      }
      post(0,0,7,.56);post(0,0,1.42,9.4);break;
    }
    case 'oslo-holgersson-gasen':{
      slab(.794,.248,.82,stone);
      disk(0,0,.248,.096,.216,dark);
      body([[0,.344,0,.099,.115],[0,.506,-.05,.146,.168],[0,.617,-.08,.269,.335],[0,.768,-.013,.298,.408],[0,.94,.081,.242,.318],[0,1.031,.192,.123,.146]],bronze,23);
      tube([[0,.91,.212],[0,1.12,.226],[0,1.38,.096],[0,1.558,.14]],.109,bronze);
      oval(0,1.567,.182,.141,.144,.168,bronze);
      beam([0,1.565,.262],[0,1.523,.521],.089,bronze,.038);
      for(const s of [-1,1]){
        oval(.128*s,1.607,.218,.021,.022,.022,black);
        oval(.236*s,.762,-.082,.08,.139,.316,bronze,0,.28);
      }
      post(0,0,.42,1.71);break;
    }
    case 'oslo-frondi':{
      for(let j=0;j<3;j++){
        const a=(j-1)*.49,z=j===1?-.277:.144,side=j===0?-1:1;
        const c=0x363331,h=[3.38,3.11,3.29][j],d=[0xf1b521,0xd32b20,0x1950b7][j];
        oval(a*.72,.864,z,.349,.709,.314,c,-.27*(j-1));
        head(a,1.547,z,.213,c,(j-1)*.61,-.474,c,3);
        oval(a,1.503,z+.153,.145,.102,.183,bronze);
        const b=a*1.29;
        arm([a,1.249,z],[b,1.708,z-.091],[b,2.132,z],.129,c,[b,2.242,z]);
        arm([a,1.272,z],[a-side*.322,.949,z+.241],[a-side*.53,.682,z+.353],.117,c);
        for(const s of [-1,1]){
          const x0=a*1.31+s*.189,z0=z+.573*s;
          limb([[a,.578,z],[a+s*.267,.381,z+.17*s],[x0,.088+grade(x0,z0),z0]],[.167,.141,.088],c);
        }
        beam([b,2.153,z],[b,h-.04,z],.022,d,.041);
        for(let k=0;k<9;k++)oval(b+.044*sin(k*6.7),2.281+(h-2.38)*k/8,z+.056*cos(k*5),.084+.028*sin(3*k),.115,.083,d,k,0,7);
      }
      post(0,0,.956,2.19);break;
    }
    case 'oslo-johan-halvorsen':{
      disk(0,0,-.13,1.028,.6,stone,.536);
      disk(0,0,.898,.088,.493,dark);
      for(const s of [-1,1]){
        leg([.12*s,1.929,0],[.17*s,1.504,-.066*s],[.253*s,1.076,.072*s],.143,dark);
        arm([s*.247,2.464,0],[s*.286,2.149,-.196],[s*.046,2.014,-.242],.097,dark);
        face([[s*.235,2.461,.133],[s*.094,2.575,.151],[0,2.244,.191]],bronze);
      }
      body([[0,1.723,-.075,.265,.165],[0,1.939,0,.242,.176],[0,2.208,0,.212,.168],[0,2.475,0,.286,.151],[0,2.565,0,.129,.108]],dark);
      head(.031,2.748,.032,.154,bronze,.52,-.256,dark,1);
      beam([-.083,2.712,.157],[.139,2.708,.137],.029,dark);
      for(let j=0;j<4;j++)oval(.017,2.227-j*.086,.175,.016,.016,.018,bronze,0,0,6);
      post(0,0,.6,2.92);break;
    }
    case 'oslo-wenche-foss':{
      disk(0,0,-.082,.227,.586,stone);
      body([[0,.145,0,.508,.431],[.052,.717,.01,.316,.269],[.061,1.157,0,.248,.184],[.041,1.454,0,.184,.144],[0,1.789,.017,.258,.168],[0,1.929,0,.14,.097]],bronze);
      for(let j=0;j<17;j++){
        const a=tau*j/17;
        tube([[.04+.183*cos(a),1.477,.144*sin(a)],[.059+.29*cos(a+.12),.876,.23*sin(a+.12)],[.511*cos(a+.26),.162,.442*sin(a+.26)]],.026,bronze,false,5,9);
      }
      head(-.013,2.111,.028,.181,bronze,-.31,-.186,dark,1);
      oval(.017,2.177,-.139,.146,.141,.126,dark);
      arm([-.222,1.804,0],[-.52,1.626,.071],[-.771,1.917,.162],.089,bronze,[-.848,2.02,.206]);
      arm([.224,1.808,0],[.52,1.661,.026],[.764,1.796,.207],.09,bronze,[.871,1.842,.244]);
      for(const s of [-1,1])beam([.042,1.454,.152],[.214*s,1.78,.119],.037,bronze,.074);
      post(0,0,.584,2.32);contact(0,0,1.84,.53,2.12,0,1.54);break;
    }
    case 'oslo-olav-selvaag':{
      for(const s of [-1,1]){
        const a=s*.996,b=grade(a,0)-.12;
        block(a,(2.97+b)/2,0,.373,2.97-b,.422,stone);contact(a,0,.373,.422,2.97);
      }
      block(0,2.785,0,1.62,.37,.422,stone);contact(0,0,1.62,.422,2.97,0,2.6);
      disk(.296,0,-.07,.159,.389,green);
      leg([.179,1.16,0],[.176,.68,.045],[.133,.18,.106],.146,green);
      leg([.388,1.16,0],[.444,.65,-.058],[.455,.18,-.083],.151,green);
      body([[.291,.915,-.021,.306,.19],[.271,1.364,0,.246,.166],[.293,1.763,0,.302,.169],[.303,1.875,0,.109,.106]],green);
      head(.298,2.021,0,.162,green,-.67,-.162,dark,1);
      arm([.037,1.709,0],[-.016,1.382,-.068],[.008,1.092,0],.099,green);
      arm([.528,1.779,0],[.636,2.145,.036],[.631,2.487,.031],.096,green,[.59,2.567,.018]);
      for(const s of [-1,1])face([[.281,1.363,.191],[.298+s*.179,1.735,.142],[.3+s*.081,1.84,.122]],dark);
      post(.28,0,.399,2.52);break;
    }
    case 'oslo-hjortegruppen':{
      oval(0,.097,0,1.55,.179,.843,stone);
      for(const s of [-1,1]){
        const a=.627*s,k=s>0?1:.706,z=-.128*s;
        oval(a,.265+.844*k,z,.617*k,.296*k,.228*k,bronze);
        for(const j of [-1,1])for(const side of [-1,1]){
          const b=a+.406*j*k,d=z+side*.138*k;
          limb([[b,.27+.867*k,d],[b+.049*j,.259+.43*k,d],[b-.108*side,.205,d]],[.092*k,.044*k,.03*k],bronze);
        }
        const p=a-.451*s*k,h=.266+1.51*k;
        beam([a-.349*s*k,.27+.89*k,z],[p,h,z],.183*k,bronze,.092*k);
        oval(p,h,z,.206*k,.121*k,.104*k,bronze);
        beam([p,h,z],[p-.316*s*k,h-.062,z],.101*k,bronze,.056*k);
        for(const side of [-1,1]){
          oval(p+.066*s,h+.089,z+.093*side,.06*k,.148*k,.032*k,bronze,-.59*s);
          oval(p-.092*s,h+.027,z+.093*side,.023,.021,.019,black,0,0,6);
          if(s>0){
            tube([[p,h+.075,z],[p+.135,2.044,z+side*.176],[p+.405,2.286,z+side*.255],[p+.635,2.549,z+side*.366]],.022,bronze);
            for(let j=0;j<4;j++)beam([p+.149*j,1.89+.158*j,z+side*(.077+j*.066)],[p+.135*j-.105,2.14+.139*j,z+side*(.14+j*.061)],.024,bronze,.003,6);
          }
        }
      }
      contact(0,0,2.82,1.28,2.57);break;
    }
    case 'oslo-jordas-hand':{
      // The tree belongs to the site. Keep its planting aperture open.
      for(const s of [-1,1])grid(50,7,(u,v)=>{
        const a=tau*u;
        return [(.29+v*.672)*cos(a),s>0?.361-.123*v+.079*sin(a*3)*v:-.12,(.29+v*.527)*sin(a)]},0xd9c8ae);
      for(const t of [0,1])grid(50,1,(u,v)=>{
        const a=u*tau;return [(.29+t*.672)*cos(a),-.12+v*(.481-.123*t+.079*sin(a*3)*t),(.29+t*.527)*sin(a)]},stone);
      for(let j=0;j<4;j++){
        const b=-.54+j*.34,a=.68-.065*abs(j-1);
        limb([[a,.194,b],[1.16-.069*abs(j-1),.366,b],[1.235-.073*abs(j-1),.764-.084*abs(j-1),b]],[.189,.184,.155],0xd9c8ae);
        oval(1.235-.073*abs(j-1),.764-.084*abs(j-1),b,.164,.155,.156,0xd9c8ae);
      }
      limb([[-.543,.19,.313],[-.193,.267,.795],[.104,.618,.943]],[.246,.19,.159],0xd9c8ae);
      oval(.104,.618,.943,.159,.169,.161,0xd9c8ae);
      oval(-.934,.049,0,.457,.221,.55,0xd9c8ae);
      contact(0,0,2.78,1.92,.94);break;
    }
    case 'oslo-the-landing':{
      const c=0x4a544f;
      oval(0,1.948,0,1.204,.437,.369,c,.18);
      oval(.747,2.126,0,.469,.483,.432,c,.21);
      oval(-.768,1.821,0,.433,.49,.398,c,-.32);
      limb([[-.699,1.849,0],[-1.15,2.348,0],[-1.566,2.568,0]],[.384,.29,.216],c,12);
      limb([[-1.529,2.563,0],[-1.716,2.391,0],[-1.949,2.106,0]],[.218,.169,.118],c);
      for(const s of [-1,1]){
        oval(-1.94,2.121,.092*s,.061,.074,.028,black);
        oval(-1.657,2.487,.177*s,.036,.042,.023,black);
        beam([-1.47,2.688,.107*s],[-1.49,2.934,.138*s],.072,c,.007);
        const x0=s>0?-1.28:-.51,z0=s*.237,y0=s>0?grade(x0,z0)+.075:.329;
        limb([[-.804,1.756,z0],[-.878-.216*s,.96+.1*s,z0],[x0,y0,z0]],[.196,.088,.052],c);
        oval(x0,y0,z0,.119,.085,.089,dark,.136);
        limb([[.708,2.13,z0],[.989,1.687,z0],[1.498,1.92+.109*s,z0],[1.378,1.525+.117*s,z0]],[.247,.139,.071,.058],c);
        oval(1.35,1.512+.117*s,z0,.121,.077,.074,dark);
        limb([[.1,2.33,s*.155],[-.33,2.148,s*.421],[-.19,1.594,s*.432]],[.121,.092,.053],c);
        arm([.264,3.23,s*.166],[.008,2.961,s*.233],[-.369,2.949,s*.165],.081,c);
        tube([[-.386,2.931,s*.161],[-.92,2.482,s*.274],[-1.849,2.143,s*.137]],.014,dark);
      }
      for(let j=0;j<11;j++)beam([-1.488+.078*j,2.746-.046*j,0],[-1.354+.086*j,2.783-.062*j,.132],.054,dark,.016,6);
      tube([[1.057,2.288,0],[1.542,2.261,-.103],[1.775,1.83,-.169],[1.926,1.443,-.252]],.088,c);
      body([[.093,2.227,0,.169,.189],[.185,2.683,0,.132,.157],[.286,3.245,0,.16,.216],[.32,3.399,0,.088,.082]],c);
      head(.348,3.573,0,.166,c,-1.431,.19,dark,1);
      disk(.151,0,grade(.151,0)-.16,1.859,.062,dark,.069,9);
      contact(0,0,3.96,1.04,3.76);break;
    }
    case 'oslo-freya':{
      const c=0x337c7d,edge=0x549796;
      slab(2.66,.116,1.31,stone);
      oval(.019,.511,-.037,.982,.448,.527,c,.024);
      oval(-.674,.491,.058,.517,.371,.438,c,.195);
      oval(-.967,.37,.165,.306,.243,.324,c);
      for(let j=0;j<6;j++){
        const a=-.854+.079*j;
        tube([[a,.513,-.289],[a-.014,.738+.027*j,-.029],[a+.033,.668,.347],[a+.014,.382,.471]],.028,edge);
      }
      for(const s of [-1,1]){
        oval(-1.056,.338,.222+s*.126,.214,.143,.163,c);
        oval(-1.021,.546,.163+s*.205,.031,.018,.022,black);
        for(let j=0;j<10;j++)beam([-1.154-j*.009,.398-j*.011,.21+s*.172],[-1.202-j*.007,.234-j*.006,.216+s*(.205+.006*j)],.009,edge,.004,5);
        oval(.945,.235,.231*s,.344,.106,.207,c,.219*s);
      }
      for(let j=0;j<5;j++){
        tube([[.257,.579,.383],[.111,.304,.519],[-.189-.031*j,.209+.033*j,.537]],.043,c);
        beam([.818,.386,.21],[1.177,.209,.152+j*.061],.059,edge,.026,6);
      }
      contact(0,0,2.57,1.19,.96);break;
    }
    case 'oslo-piperen':{
      slab(.819,.42,.732,stone);
      const c=0x52836a;
      for(const s of [-1,1]){
        leg([s*.126,1.367,0],[s*.181,.946,0],[s*.252,.524,.061*s],.128,green);
        disk(s*.226,.042*s,.502,.387,.074,dark,.092,10);
        for(let j=0;j<9;j++)oval(s*(.06+j*.01),1.949-j*.094,.189,.019,.019,.019,gold,0,0,6);
      }
      body([[0,1.005,0,.328,.193],[0,1.342,0,.282,.174],[0,1.624,0,.192,.161],[0,1.934,0,.273,.158],[0,2.076,0,.13,.116]],c);
      head(0,2.252,0,.154,green,-.374,.094,dark,1);
      oval(.01,2.394,0,.321,.048,.249,dark,-.196);
      loft([[[.254,2.344,.151],[-.237,2.438,.18],[0,2.389,-.221]],[[.232,2.583,.099],[-.148,2.631,.127],[.041,2.559,-.137]]],dark);
      arm([-.198,1.931,0],[-.489,2.042,.121],[-.369,2.184,.201],.092,c);
      arm([.217,1.943,0],[.361,1.872,.263],[-.076,2.173,.193],.095,c);
      beam([-.754,2.178,.247],[.107,2.181,.134],.026,dark,.02);
      for(let j=0;j<4;j++)beam([-.414+j*.031,2.214,.244],[-.423+j*.031,2.159,.257],.011,green);
      contact(-.126,0,1.213,.7,2.63);break;
    }
    case 'oslo-whats-next':{
      const c=0x2658b3,ink=0x82a9ed,orange=0xff771a;
      slab(1.398,.16,1.188,orange);
      limb([[-.217,1.66,0],[-.387,.992,.211],[-.276,.384,.152]],[.252,.218,.142],c);
      limb([[.175,1.651,0],[.319,1.091,-.047],[.429,.453,-.311]],[.245,.215,.143],c);
      oval(-.27,.326,.284,.213,.176,.383,c);
      oval(.421,.378,-.184,.214,.18,.317,c,0,.389);
      body([[0,1.479,0,.365,.261],[0,1.732,0,.447,.346],[.021,2.288,.041,.438,.352],[.067,2.595,.037,.48,.302],[.052,2.722,0,.313,.257]],c);
      block(.033,2.19,-.371,.661,.954,.26,c);
      for(const s of [-1,1]){
        arm([.418*s,2.49,0],[.581*s,1.986,.125*s],[.683*s,1.612,.157*s],.162,c);
        oval(.693*s,1.546,.16*s,.108,.159,.119,c);
        for(let j=0;j<9;j++){
          const y=.565+.109*j;
          hoop(.327*s,y,s<0?.187:-.24+j*.028,.174+j*.007,.014,ink,PI/2+.151*sin(j),0,12);
        }
      }
      for(let j=0;j<19;j++)tube(path(13,t=>[(t-.5)*.72,1.65+j*.05+.028*sin(t*28+j),.371-.125*(2*t-1)**2]),.012,ink,false,4,15);
      disk(.066,0,2.644,.093,.348,dark);
      oval(.062,3.046,0,.482,.484,.443,c);
      oval(.071,3.047,.159,.446,.409,.351,orange);
      tube([[-.26,3.211,.34],[-.159,3.329,.346],[.021,3.371,.369]],.027,0xffcf6c);
      contact(0,0,1.58,1.17,3.53);break;
    }
    case 'oslo-william-farre':{
      slab(.566,1.14,.478,0x938574);
      body([[0,1.14,0,.322,.167],[0,1.38,0,.341,.161],[0,1.512,0,.266,.121],[0,1.53,0,.131,.119]],bronze,12);
      for(const s of [-1,1]){
        face([[.031*s,1.16,.176],[.215*s,1.48,.133],[.124*s,1.551,.119]],dark);
        face([[.012*s,1.402,.18],[.113*s,1.566,.139],[.017*s,1.534,.173]],stone);
      }
      block(0,1.294,.177,.047,.238,.019,dark);
      oval(0,1.422,.175,.041,.054,.023,bronze);
      head(0,1.732,.016,.205,bronze,-.116,-.05,dark,1);
      tube([[-.147,1.858,.072],[-.05,1.919,.152],[.121,1.889,.094]],.034,dark);
      post(0,0,.335,1.96);break;
    }
    case 'oslo-september-torso':{
      slab(2.673,.488,1.256,stone);
      const c=0x725b4a;
      loft([[[-.802,.488,.33],[.525,.488,.269],[.65,.488,-.246],[-.658,.488,-.364]],
        [[-.893,1.274,.379],[.549,1.274,.21],[.457,1.274,-.262],[-.827,1.274,-.38]],
        [[-1.255,1.821,.359],[.674,1.872,.238],[.688,1.871,-.247],[-1.229,1.824,-.34]],
        [[-1.22,2.002,.33],[.63,2.067,.201],[.652,2.045,-.22],[-1.181,1.997,-.331]]],dark);
      grid(29,17,(u,v)=>[-.782-.442*v*v+u*(1.28+.611*v*v),.489+v*(1.509+.072*u),.38-.097*u+.092*sin(u*17+v*3)+.039*sin(86*u+v*14)+.016*cos(v*72)],c);
      for(let j=0;j<5;j++)beam([-.458+j*.12,.53,.379],[-.838+j*.179,1.98,.361],.018,bronze,.031,5);
      block(.839,1.151,0,.437,1.434,.492,c,.178,.348);
      contact(0,0,2.56,1,2.07);break;
    }
    case 'oslo-seven-shells':{
      const c=0x343a40;
      for(let j=0;j<7;j++){
        const r=1.19-j*.131,a=.976+j*.43;
        const arc=(u,v)=>{
          const t=a+u*4.79,k=r-.078*u+.046*cos(v*PI);
          return [k*cos(t)+.064*j/7,1.159+k*sin(t)-.033*j,.417-.898*v+.079*sin(t*2+j)]};
        grid(34,5,arc,c);
        for(const s of [0,1])tube(path(41,t=>arc(t*41/40,s)),.03,dark,false,5,32);
        for(const s of [0,1])beam(arc(s,0),arc(s,1),.04,c,.036,6);
      }
      contact(0,0,2.396,1.039,2.36);break;
    }
    case 'oslo-kirsten-flagstad':{
      const c=0x605647;
      slab(1.03,.094,.911,stone);
      block(0,.134,0,.76,.08,.651,dark);
      body([[0,.176,0,.349,.293],[0,.892,0,.32,.254],[0,1.327,0,.346,.236],[0,1.571,0,.272,.197],[0,1.866,.022,.354,.232],[0,2.118,0,.364,.169],[0,2.245,0,.137,.115]],c);
      for(let j=0;j<13;j++){
        const a=j*tau/13;
        tube([[.276*cos(a),1.571,.201*sin(a)],[.337*cos(a),1.238,.241*sin(a)],[.356*cos(a+.094),.186,.296*sin(a+.094)]],.026,c);
      }
      for(const s of [-1,1]){
        arm([.317*s,2.071,0],[.43*s,1.704,.009],[.508*s,1.337,.095],.097,c);
        folds([.424*s,1.709,.015],[.384*s,.981,-.111],.167,5,dark,.043);
        oval(.146*s,.203,.208,.108,.097,.184,dark);
      }
      grid(14,9,(u,v)=>[(u-.5)*.918,1.644-.538*v+.317*(2*u-1)**2,-.282+.172*(2*u-1)**2+.028*sin(u*32)],dark);
      head(.029,2.433,0,.201,c,-.214,-.136,dark,1);
      oval(.018,2.484,-.157,.16,.161,.123,dark);
      tube([[-.226,2.097,.13],[0,1.888,.276],[.234,2.102,.127]],.021,bronze);
      contact(0,0,1.16,.83,2.66);break;
    }
    case 'oslo-helhesten':{
      const c=0x638579;
      slab(2.5,.85,1.5,stone);
      for(let j=0;j<4;j++)for(let k=0;k<5;k++)block((k-2)*.49,.112+.203*j,.75,.479,.192,.023,(j+k)%3?stone:0x88877c);
      loft([[[-.563,.85,.602],[1.17,.85,.602],[1.17,.85,-.581],[-.563,.85,-.581]],
        [[-.235,2.37,.517],[1.125,2.37,.5],[1.119,2.37,-.41],[-.248,2.37,-.5]],
        [[.124,3.217,.404],[.909,2.919,.377],[.933,2.968,-.343],[.071,3.23,-.329]]],0x898a81);
      oval(.061,2.808,0,.953,.432,.407,c,.48);
      limb([[-.297,2.669,0],[-.82,2.303,.064],[-1.154,1.852,.022],[-1.342,1.363,.089]],[.403,.27,.214,.113],c,12);
      for(const s of [-1,1]){
        oval(-1.131,1.866,.198*s,.046,.048,.027,dark);
        beam([-1.109,1.943,.112*s],[-1.239,2.126,.127*s],.069,c,.01);
        limb([[-.446,2.407,.278*s],[-.434,1.784,.433*s],[-.884,1.581,.448*s]],[.13,.077,.054],c);
        limb([[.703,3.079,s*.156],[1.041,2.848,s*.237],[1.441,3.004,s*.278]],[.146,.086,.063],c);
      }
      for(let j=0;j<11;j++)beam([-.47-.065*j,2.832-.078*j,0],[-.753-.057*j,2.782-.081*j,.093],.073,c,.014,6);
      body([[.038,3.008,0,.18,.182],[.181,3.486,0,.151,.198],[.316,3.815,0,.158,.217],[.342,3.971,0,.083,.078]],c);
      head(.361,4.083,0,.149,c,-1.305,.329,green,1);
      oval(-.122,3.301,.234,.506,.158,.159,c,.48);
      head(-.539,3.113,.258,.129,c,-1.171,.414,green,2);
      for(const s of [-1,1]){
        arm([.258,3.799,.165*s],[.136,3.498,.268*s],[-.207,3.288,.21*s],.079,c);
        limb([[.083,3.108,.107*s],[-.246,2.832,s*.423],[-.159,2.334,s*.489]],[.123,.081,.056],c);
      }
      arm([-.308,3.216,.272],[-.55,2.927,.43],[-.682,2.571,.507],.074,c);
      contact(0,0,3,1.5,4.25);break;
    }
    case 'oslo-skapning':{
      const c=0xd1c7b5;
      // Broad off-centre arch and small upper aperture through solid granite.
      const sections=[[0,-2.262,2.312,.3,1.971],[.73,-2.327,2.31,.249,1.854],[1.56,-2.201,2.262,.159,1.713],[2.28,-1.964,2.212,.108,1.483],[2.83,-1.635,2.159,.166,1.278],[3.159,-1.259,2.109,.363,.932],[3.261,-1.113,2.094,.58,.58],[3.712,-.381,2.02,.738,.738],[4.182,.404,1.996,1.18,1.18],[4.476,.662,2.054,1.346,1.346],[4.635,.746,2.16,1.241,1.596],[4.938,.791,2.281,1.189,1.746],[5.19,.844,2.299,1.314,1.796],[5.422,.958,2.212,1.539,1.539],[5.603,1.151,2.081,1.62,1.62],[5.794,1.54,1.747,1.63,1.63]];
      for(const s of [-1,1]){
        loft(sections.map(([h,l,r,a,b])=>{
          const p=s<0?l:b,q=s<0?a:r,d=.76-.071*h;
          return [[p,h,-d*.74],[p+.072,h,-d],[q-.065,h,-d],[q,h,-d*.74],[q,h,d*.74],[q-.065,h,d],[p+.072,h,d],[p,h,d*.74]];
        }),c);
      }
      for(const [h,l,r,a,b] of sections.filter((_,i)=>[1,2,4,7,9].includes(i))){
        for(const [p,q] of [[l,a],[b,r]])beam([p+.09,h,.762-.071*h],[q-.08,h,.762-.071*h],.009,stone,.009,5);
      }
      contact(-.96,0,2.64,1.51,3.26);contact(2.015,0,.61,1.51,3.26);
      contact(0,0,4.636,1.11,5.8,0,2.7);break;
    }
    case 'oslo-moren':{
      const c=0x86563f,shadow=0x674335;
      oval(0,.283,0,3.211,.428,3.743,shadow);
      for(const s of [-1,1]){
        limb([[s*1.023,2.514,-.627],[s*1.57,1.176,2.023],[s*1.23,.752,-2.548]],[1.17,.846,.446],c,13);
        oval(s*1.182,.661,-2.824,.623,.461,.961,c);
      }
      body([[0,1.56,-.62,1.48,1.31],[-.211,2.689,-.757,1.877,1.219],[-.183,3.753,-.489,1.297,1.114],[.084,4.749,-.293,1.148,1.044],[.109,5.812,.024,1.481,1.063],[.053,6.646,.213,1.715,.895],[0,7.189,.41,.739,.678]],c,21);
      head(-.153,7.931,.953,.962,c,-.212,.636,shadow,2);
      for(const s of [-1,1]){
        const a=s*1.437,h=5.46+s*.18;
        limb([[a,6.43,.189],[s*1.769,4.926,.891],[s*.814,h,2.414]],[.641,.424,.262],c,12);
        oval(.657*s,h+.123,2.687,.429,.216,.608,c,0,-.261);
        for(let j=0;j<5;j++){
          const b=s*(.291+j*.164);
          limb([[b,h+.176,2.787],[b+.08*s,h+.307,3.241],[b+.091*s,h+.568-.033*j,3.519-.086*j]],[.113,.095,.061],c,7);
        }
        for(let j=0;j<9;j++)tube([[s*.167,8.738,.713],[s*(.468+.043*j),8.118,.344+.089*j],[s*.703,7.196,.592+j*.129],[s*.788,6.94-.144*sin(j),1.03+j*.075]],.085,shadow,false,5,10);
        for(let j=0;j<6;j++)beam([s*(.269+.13*j),3.96,.488],[s*(.439+.129*j),3.434,.486],.069,shadow,.01,6);
      }
      contact(0,0,5.09,7.41,6.76);post(0,.51,1.82,9);break;
    }
    default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.54,metalness:.17
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
