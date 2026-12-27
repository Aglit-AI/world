import {osborn,boneMesh} from './deepTime.js';
import {carvedStone} from './carvedStone.js';
import {collectSpecimen,berkeleySpecimens} from './specimens.js';

// The wing spar ends in the extended fourth finger. Three short digits
// remain free at each wrist. Keep the spaces between the bones open.
function pteranodon(g){
  const ash=0x665e59,pale=0x94857a;
  const rod=(a,b,r,c=ash,end=r*.75)=>g.beam(a,b,r,c,end,6);
  const joint=(p,r)=>g.oval(...p,r,r*.82,r*.92,pale,0,0,6);
  function path(points,r,c){
    for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,r);
  }
  for(let i=0;i<25;i++){
    const a=i/24,x=.58-1.14*a,y=.015+.23*a*a,r=.047-.028*a;
    rod([x,y,0],[x-.047,y+.02*a,0],r,i%2?ash:pale,r*.8);
    joint([x,y,0],r*1.05);
  }
  for(const s of [-1,1]){
    const P=(x,y,z)=>[x,y,s*z];
    for(let i=0;i<9;i++){
      const x=-.18+.052*i,w=.062+.09*Math.sin(.21+i*.34);
      path([P(x,.112-.009*i,.022),P(x+.022,.05,w),P(x+.045,-.071,w*.9),P(x+.05,-.116,.02)],.011,i%2?pale:ash);
    }
    const shoulder=P(-.16,.039,.096),elbow=P(.032,.16,.49),wrist=P(-.26,.19,.876);
    path([P(.086,.088,.026),shoulder,P(-.17,-.117,.018)],.026,pale);
    rod(shoulder,elbow,.046,ash,.033);
    rod(elbow,wrist,.032,pale,.024);
    rod(P(-.02,.164,.5),P(-.31,.187,.853),.018,ash);
    const spar=[wrist,P(-.191,.244,1.253),P(.072,.304,2.018),P(.286,.324,2.638),P(.48,.272,3.089),P(.663,.224,3.353)];
    for(let i=1;i<spar.length;i++){
      const r=.038-.0056*i;
      rod(spar[i-1],spar[i],r,i%2?ash:pale,r*.65);
      joint(spar[i-1],r*1.17);
    }
    for(let i=0;i<3;i++){
      const a=P(-.316,.192,.926+.089*i),b=P(-.382-.058*i,.18,.9+.104*i);
      path([wrist,a,b,P(b[0]-.052,.118,.948+i*.097)],.011,ash);
    }
    const hip=P(.318,.04,.068),knee=P(.58,-.025,.26),ankle=P(.893,-.112,.363);
    path([P(.19,.056,.018),hip,P(.425,.041,.023)],.032,ash);
    rod(hip,knee,.022,pale);rod(knee,ankle,.016,ash);
    for(let i=0;i<4;i++)rod(ankle,P(1.002+.013*i,-.146,.312+.031*i),.01,pale);
    for(const p of [shoulder,elbow,knee])joint(p,.037);
    // Open orbit, toothless beak and swept crest.
    const rear=P(-.525,.255,.054),eye=P(-.659,.299,.049),beak=P(-1.59,.055,.002);
    path([rear,P(-.546,.349,.046),eye,P(-.741,.246,.041),rear],.021,pale);
    path([P(-.65,.27,.063),P(-.815,.19,.046),P(-1.13,.132,.028),beak],.014,ash);
    rod(P(-.772,.214,.044),beak,.031,pale,.002);
    rod(P(-.565,.19,.045),P(-1.57,.018,.004),.023,ash,.004);
    rod(rear,P(-.57,.188,.043),.022,0x4b4646);
    rod(P(-.576,.328,.026),P(.029,.611,0),.063,pale,.006);
  }
  rod([-.162,-.12,0],[.154,-.143,0],.057,pale);
}

export function specimenFigure(id){
  const g=carvedStone(0,0,()=>0,null,null);
  if(id==='ucmp-osborn')osborn(g);
  else if(id==='ucmp-wallace')pteranodon(g);
  else return;
  const obj=boneMesh(g);
  return {obj,free(){obj.geometry.dispose();obj.material.dispose()}};
}

import {glazing} from './glazing.js';
// Across the west wing of the reconstructed hall the open court
// begins at x = -12.42 - .033*z. Return the reveals to the sloping wall.
// The lower level is below the court, so keep its skirting intact.
export function windows(group){
  const w=glazing(group,`
    if(p.x< -10.69&&p.x> -13.22&&abs(abs(p.z)-2.95)<2.12 &&
        abs(abs(p.y-8.965)-2.275)<1.36)discard;`);
  const {box}=w.frame;
  w.limit([-13.28,5.25,-5.14],[-10.6,12.68,5.14]);
  const metal=0x4f5856,pale=0xe8e5dc;
  for(const z of [-2.95,2.95])for(const y of [6.69,11.24]){
    w.pane("court/"+z+"/"+y,-12.28,y-1.37,y+1.37,z,4.27,true);
    for(const sign of [-1,1]){
      const side=z+sign*2.12,l=1.74+.033*side;
      box(pale,-10.72-l/2,y,side,l,2.91,.127);
      box(pale,-11.59-.0165*z,y+sign*1.36,z,1.82+.033*z,.13,4.36);
      box(metal,-12.27,y,side,.12,2.78,.099);
      box(metal,-12.27,y+sign*1.36,z,.12,.091,4.26);
      box(0xbebdb6,-10.74,y,side,.14,2.86,.088);
    }
    box(0xb7af9f,-10.65,y-1.33,z,.41,.12,4.53);
    for(let i=-1;i<=1;i++)box(metal,-12.24,y,z+i*1.06,.107,2.73,.056);
    box(metal,-12.23,y+.58,z,.095,.053,4.24);
  }
  return w;
}

export function plan(){
  return {h:10.8,r:8.75,ceiling:14.9,works:berkeleySpecimens(),collect:collectSpecimen,
    pitch:-.075,dist:3.06,draw({kit,group,barrier,walkIn=false,solid}){
      const {box,rod,bead}=kit;
      const white=0xf4f1eb,concrete=0xdddcd5,seam=0xbdb5a4,grey=0xbabbb9,steel=0x6b6c71,chrome=0x96979a;
      const trim=walkIn ? .25 : 0;
      box(0xe4dccb,0,-.08,-trim/2,22,.16,18-trim);
      for(let i=-11;i<=11;i++)box(seam,i*.9,.001,-trim/2,.009,.002,18-trim);
      for(let j=-9;j<=9;j++)box(seam,0,.001,j*.9,22,.002,.009);
      for(const s of [-1,1]){
        box(white,s*10.9,7,0,.2,15.7,18.3);
        const opening=walkIn&&s===1,left=-6.6,right=-4.2;
        // The adjacent timber panels and skirting reach slightly beyond
        // their own bays. Trim each layer to the same clear passage.
        function panel(ink,x,y,z,w,h,d){
          const lo=x-w/2,hi=x+w/2,bottom=y-h/2,top=y+h/2;
          if(!opening||bottom>=2.76||hi<=left||lo>=right){
            box(ink,x,y,z,w,h,d);
            return;
          }
          if(top>2.76)box(ink,x,(top+2.76)/2,z,w,top-2.76,d);
          const height=Math.min(2.76,top)-bottom;
          if(lo<left)box(ink,(lo+left)/2,bottom+height/2,z,left-lo,height,d);
          if(hi>right)box(ink,(hi+right)/2,bottom+height/2,z,hi-right,height,d);
        }
        panel(white,0,7,s*8.86,22,15.7,.21);
        for(let i=-4;i<=4;i++){
          const x=i*2.32;
          panel(i%3===0?0x634f41:0x875e45,x,1.98,s*8.7,2.31,3.96,.16);
          panel(0x383633,x,.12,s*8.54,2.34,.24,.15);
          for(let j=1;j<6;j++)panel(0xbba68d,x,.69*j,s*8.605,2.3,.016,.018);
          if(Math.abs(i)<=2&&(!opening||i!==-2)){
            panel(0x394450,x,1.92,s*8.51,2.29,3.84,.19);
            for(let n of [-1,1]){
              panel(0x849998,x+.56*n,1.44,s*8.4,1.04,2.65,.076);
              panel(0xc7cecb,x+.11*n,1.25,s*8.31,.03,.48,.09);
            }
            panel(0xc9d0bb,x,3.29,s*8.41,2.23,.73,.09);
          }
          for(const y of [6.31,10.83]){
            box(0x7d807a,x,y,s*8.61,2.31,3.58,.18);
            box(0xadb5ac,x,y,s*8.49,2.21,3.52,.09);
            box(0xe3c999,x,y+1.53,s*8.35,2.19,.32,.22);
          }
        }
        for(const z of [-5.9,0,5.9]){
          const x=s*8.14;
          rod(concrete,[x,0,z],[x,14.7,z],.38);
          barrier(x,z,.87,.87);
          box(0x62544c,s*10.67,1.94,z,.21,3.88,5.18);
          box(0x698286,s*10.53,1.72,z,.18,3.28,4.9);
        }
        if(opening){
          barrier((-10.8+left)/2,8.6,10.8+left,.77);
          barrier((right+10.8)/2,8.6,10.8-right,.77);
        }else barrier(0,8.6*s,21.6,.77);
      }
      // Three white oval balconies and the curved flight behind the mount.
      const oval=(a,y,k=0)=>[(6.94+k)*Math.cos(a),y,(4.41+k)*Math.sin(a)];
      const steelwork=(a,b,n,point)=>{
        for(let j=0;j<=n;j++){
          const t=a+(b-a)*j/n;
          if(j%2===0)rod(steel,point(t,0),point(t,1.05),.026);
          if(!j)continue;
          for(const h of [.18,.4,.62,.84,1.05])
            rod(h===1.05?0x71442c:chrome,point(t-(b-a)/n,h),point(t,h),h===1.05?.043:.018);
        }
      };
      // In the walk-in room the landing slots line up with the ends of
      // the stair rails. Keep both flights ascending left to right. A
      // reversed run would pass through the heads of people below it.
      const half=5.42,breadth=.85,start=-1.82,arc=1.50,storey=4.55;
      const near=start+breadth,far=start-breadth;
      const rim=z=>6.94*Math.sqrt(Math.max(0,1-(z/4.41)**2));
      function rail(a,b,lo,hi){
        const dx=b[0]-a[0],dz=b[2]-a[2];
        barrier((a[0]+b[0])/2,(a[2]+b[2])/2,Math.hypot(dx,dz)+.04,.085,
          Math.atan2(-dz,dx),lo,hi);
      }
      function deck(level,y){
        // Side strips fill the corners of the rectangular atrium exactly.
        // The narrow contact strips terminate under the rim guard.
        for(const s of [-1,1]){
          const outside=8.75;
          box(concrete,0,y-.145,s*(outside+4.41)/2,21.6,.29,outside-4.41);
          if(level<3)solid(0,s*(outside+4.41)/2,21.6,outside-4.41,0,y-.29,y);
          for(const side of [-1,1]){
            const band=(u,v,bottom)=>{
              const z=4.41*Math.sin(Math.PI*u/2);
              return [side*(rim(z)*(1-v)+10.8*v),y-(bottom ? .29 : 0),s*z,concrete];
            };
            for(const bottom of [false,true]){
              const flip=(side===s)!==bottom;
              kit.surface(20,1,(u,v)=>band(flip?1-u:u,v,bottom),false);
            }
            if(level>2)continue;
            for(let j=0;j<10;j++){
              const a=4.41*Math.sin(Math.PI*j/20),b=4.41*Math.sin(Math.PI*(j+1)/20);
              const x=rim(b);
              solid(side*(x+10.8)/2,s*(a+b)/2,10.8-x,b-a,0,y-.29,y);
            }
          }
        }
        if(level>2)return;
        // Split the original oval rail only where the stair actually lands.
        const cut0=Math.asin(-near/4.41),cut1=Math.asin(-far/4.41);
        const pi=Math.PI;
        const arcs=level===1
          ? [[-cut0,pi+cut0],[pi+cut1,2*pi-cut1]]
          : [[-cut0,2*pi-cut1]];
        for(const [a,b] of arcs){
          const count=2*Math.ceil((b-a)*10/pi);
          const edge=t=>oval(t,y);
          steelwork(a,b,count,(t,h)=>oval(t,y+h));
          for(let j=0;j<count;j++){
            rail(edge(a+(b-a)*j/count),edge(a+(b-a)*(j+1)/count),y-.08,y+2.62);
          }
        }
        for(const s of level===1?[-1,1]:[1]){
          // Bring the landing up to the curved slab, with two short
          // horizontal returns to meet the stair balusters.
          const x0=half,x1=7.04;
          solid(s*(x0+x1)/2,start,x1-x0,2*breadth,0,y-.29,y);
          kit.surface(1,6,(u,v)=>{
            const z=far+2*breadth*v;
            return [s*(x0+(s>0?u:1-u)*(rim(z)-x0+.04)),y+.003,z,white];
          },false);
          box(white,s*(x0+x1)/2,y-.155,start,x1-x0,.28,2*breadth);
          for(const z of [near,far]){
            const a=[s*x0,y,z],b=[s*rim(z),y,z];
            const p=(f,h)=>[a[0]+(b[0]-a[0])*f,y+h,z];
            steelwork(0,1,2,p);
            rail(a,b,y-.07,y+2.38);
          }
        }
      }
      function ascent(level){
        const n=32,run=2*half,base=storey*level;
        const zAt=x=>start-arc*(1-(x/half)**2);
        const top=x=>base+storey*Math.max(0,Math.min(1,(x+half)/run));
        const point=(t,h,d=0)=>{
          const x=run*t-half;
          return [x,top(x)+h,zAt(x)+d];
        };
        // Short, overlapping depth ranges carry one continuous height
        // function. Keep the underside of each segment above the lower run.
        for(let j=0;j<12;j++){
          const a=point(j/12,0),b=point((j+1)/12,0);
          solid((a[0]+b[0])/2,(a[2]+b[2])/2,run/12,Math.abs(b[2]-a[2])+2*breadth,
            0,a[1]-.49,b[1],top);
          for(const d of [-breadth,breadth])
            rail(point(j/12,0,d),point((j+1)/12,0,d),level?a[1]-.21:-.15,b[1]+2.28);
        }
        // Close each tread to both curved stringers. The stair rises along
        // X so that its full width stays level at the inside of the bend.
        for(let j=0;j<n;j++){
          const [x,y,z]=point((j+.5)/n,0);
          const a=point(j/n,0),b=point((j+1)/n,0);
          const pitch=Math.atan2(a[2]-b[2],b[0]-a[0]);
          const len=Math.hypot(b[2]-a[2],b[0]-a[0])+.014;
          box(0x4c4642,x,y-.069,z,run/n+.008,.153,2*breadth);
          box(white,x,y-.3,z,run/n+.01,.37,2*breadth-.032);
          box(0x958a79,a[0]+.025,y+.01,z,.032,.012,2*breadth-.06);
          for(const d of [-breadth,breadth])box(white,x,y-.238,z+d,len,.485,.10,0,pitch);
        }
        for(const d of [-breadth,breadth])steelwork(0,1,n,(t,h)=>point(t,h,d));
      }
      for(let level=1;level<=3;level++){
        const y=4.55*level;
        if(walkIn)deck(level,y);
        for(let j=0;j<40;j++){
          const a=(j+.5)*Math.PI/20,[x,,z]=oval(a,y,.28);
          const yaw=Math.atan2(-4.69*Math.cos(a),-7.22*Math.sin(a));
          const width=.158*Math.hypot(7.22*Math.sin(a),4.69*Math.cos(a))+.067;
          box(white,x,y-.29,z,width,.54,.63,0,yaw);
          box(grey,x,y-.572,z,width,.038,.64,0,yaw);
          if(!walkIn){
            const [xx,,zz]=oval(a,y,2.68);
            box(concrete,xx,y-.145,zz,width*1.65,.29,4.47,0,yaw);
          }
          if(!(j%3)){
            const [u,,v]=oval(a,y,1.4);
            rod(0xfffcea,[u,y-.31,v],[u,y-.344,v],.164);
          }
        }
        if(!walkIn||level===3)steelwork(0,Math.PI*2,40,(a,h)=>oval(a,y+h));
      }
      for(let level=0;level<2;level++){
        if(walkIn){ascent(level);continue}
        const a=level?-.11:-2.89,b=level?-2.89:-.11;
        const line=(f,h,d=0)=>oval(a+(b-a)*f,4.55*(level+f)+h,-1.04+d);
        for(let j=0;j<32;j++){
          const [x,y,z]=line((j+.5)/32,0),[u,,v]=line((j+1)/32,0);
          const yaw=Math.atan2(z-v,u-x),w=Math.hypot(x-u,z-v)*2+.09;
          box(0x4c4642,x,y-.056,z,w,.16,1.52,0,yaw);
          box(white,x,y-.37,z,w+.038,.51,1.6,0,yaw);
          if(!level)barrier(x,z,w,1.57,yaw);
        }
        for(const side of [-.72,.72])steelwork(0,1,32,(f,h)=>line(f,h,side));
      }
      box(0xf6faf5,0,14.86,0,22,.22,18);
      for(let i=-9;i<=9;i++)box(concrete,i,14.7,0,.061,.23,18);
      for(let i=-8;i<=8;i+=2)box(white,0,14.64,i,22,.31,.074);
      box(0x514b3e,-1.14,.11,0,4.57,.22,2.21);
      box(0x726955,-1.14,.24,0,4.61,.064,2.25);
      const mount=specimenFigure('ucmp-osborn').obj;
      mount.name='Wallace Atrium · Osborn';
      mount.position.y=.273;
      group.add(mount);
      const wings=specimenFigure('ucmp-wallace').obj;
      wings.name='Wallace Atrium · Pteranodon';
      wings.rotation.y=1.31;
      wings.position.set(-.88,6.52,.01);
      group.add(wings);
      for(const s of [-1,1]){
        rod(0x747575,[-.88+s*2.41,6.8,.01+s*.67],[-.88+s*2.41,14.65,.01+s*.67],.007);
        rod(0x292320,[-.96,.277,.17*s],[-.96,3.36,.17*s],.038);
      }
      const posts=[[-6.85,.25],[-5.99,1.49],[-3.36,1.94],[0,1.94],[3.19,1.73],[6.81,.71]];
      for(let i=0;i<posts.length;i++){
        const [x,z]=posts[i];
        rod(chrome,[x,0,z],[x,.91,z],.032);
        rod(steel,[x,0,z],[x,.037,z],.187);
        bead(0xc7c8ce,x,.94,z,.057);
        if(!i)continue;
        const [u,v]=posts[i-1];
        const knot=t=>[u+(x-u)*t,.87-.17*Math.sin(Math.PI*t),v+(z-v)*t];
        for(let j=0;j<9;j++)rod(0x294e91,knot(j/9),knot((j+1)/9),.025);
      }
      if(walkIn){
        // Leave a way in past the skull, beneath the west landing.
        // The raised tail curves behind the plinth below the east landing.
        barrier(-.49,.303,8.38,3.31,0,-.15,4.12);
        barrier(-5.33,.647,1.38,2.59,0,-.15,4.12);
        rail([-6.85,0,.25],[-5.99,0,1.49],-.15,4.12);
        barrier(-6.37,-.166,.9,.833,0,-.15,4.12);
        barrier(4.92,-.36,2.52,3.25,0,-.15,4.12);
        rail([3.19,0,1.73],[6.81,0,.71],-.15,4.12);
        // Close the underside of the last riser without obstructing the deck.
        barrier(half,start,.1,2*breadth,0,-.15,storey-.30);
      }else barrier(0,-.3,13.74,4.51);
    }};
}
