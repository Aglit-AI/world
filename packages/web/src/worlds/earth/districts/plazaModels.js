import * as T from 'three';
import {box as steelBox} from '../../../mechanics/climb/solids.js';
import {sculpture} from './artGeometry.js';

// Original studies, local metres. Profiles, section thicknesses and compass
// angles are estimates. Keep each work in a single disposable indexed mesh.
export function plaza({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,contact,post,block,oval,beam,disk,tube,hoop,path,grid,face}=g;
  const {sin,cos,PI:P}=Math, tau=P*2;
  const black='#25272c',iron='#414347',rust='#924c30',red='#df3521',white='#eeeae0',
    bronze='#456059',gold='#b18846',stone='#bab5ac',dark='#54413a',silver='#b7c6ce';
  const sides=[-1,1];
  function line(a,b,w,color,d=w){
    const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p);
    const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());
    g.shape(new T.BoxGeometry(w,dir.length(),d).applyQuaternion(rot).translate(...p.lerp(q,.5).toArray()),color);
  }
  function plate(points,z,depth,color){
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
    g.shape(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).translate(0,0,z-depth/2),color);
  }
  function chain(points,r,color){
    for(let j=1;j<points.length;j++)beam(points[j-1],points[j],r,color);
  }
  switch(id){
    case 'plaza-big-sail':{
      plate([[-5.3,0],[-4,4],[-2,7],[.1,9],[2,10.7],[2.7,12.19],[3,8],[2.7,5.5],[1,5.9],[-1,5.35],[-3,3.2],[-4.7,0]],0,.13,black);
      for(const s of sides){
        frame(0,0,s*.93);
        plate([[-1.9,7.3],[.5,10.1],[4.72,0],[4,0],[2.4,3],[.3,4.8],[-1.2,5.1]],0,.14,black);
        contact(4,0,1.7,.14,2.6);
        for(let i=0;i<10;i++)beam([.3+i*.24,7.2-i*.46,-.1],[.3+i*.24,7.2-i*.46,.1],.055,iron);
      }
      frame();contact(-4.55,0,1.5,.13,2.8);
      grid(18,2,(u,v)=>[2.65-5*u,12.17-4*u-v*(2+u),-2.5*sin(P*u)*v],black);
      break;
    }
    case 'plaza-trinity':{
      for(const [x,z,w,h,a] of [[-.9,-.8,4.7,.914,.18],[.9,.7,3.9,.72,-.28],[1.7,2,2.45,.49,.12]]){
        frame(x,z,a);
        const q=path(4,t=>[w*.69*cos(t*tau+P/4),-.04,w*.69*sin(t*tau+P/4)]);
        q.forEach((p,i)=>face([p,q[(i+1)%4],[w*.27,h,-w*.28]],['#89472f','#a65e41','#713928','#c27650'][i]));
        contact(0,0,w*.94,w*.94,h*.62);
      }
      break;
    }
    case 'plaza-aesop':{
      function girder(a,b){
        line(a,b,.06,red,.32);
        for(const s of sides)line([a[0],a[1],a[2]+s*.16],[b[0],b[1],b[2]+s*.16],.29,'#c42819',.04);
      }
      girder([-5.2,2.42,0],[5.2,2.42,0]);
      for(const p of [[-5,0,.4],[-1.6,0,1.9],[-2,0,-1.8]]){
        girder(p,[-3.3,3.48,0]);post(p[0],p[2],.56,2);
      }
      for(const s of sides)girder([-3.3,.78,.32],[-3.3+s*1.4,2.58,.32]);
      contact(-3.3,.32,1.7,.5,2,.0,.7);
      girder([1.6,0,-1.2],[4.3,3.45,.4]);girder([2,3.1,-.4],[5.17,0,1]);
      grid(20,1,(u,v)=>[3.4+1.65*cos(u*4),1.65+1.6*sin(u*4),v*2.9-1.4],red);
      contact(3.4,0,3.5,3,2.2);
      break;
    }
    case 'plaza-ring-stone':{
      for(let i=0;i<12;i++){
        const x=(i-5.5)*.756, standing=i%2===0;
        const y=standing?1.19:.42;
        hoop(x,y,0,1.004,.2,i%3?white:'#ddd9ce',standing?0:P/2);
        if(standing)contact(x,0,2.38,.42,2.4);
        else post(x,0,1.2,.62);
      }
      break;
    }
    case 'plaza-elmo-mit':{
      for(const s of sides)for(const t of sides){
        const foot=g.grade(.42*s,t*.42);
        beam([.43*s,foot+.05,t*.42],[s*.35,1,t*.32],.075,bronze,.155,7);
        oval(.42*s,foot+.08,t*.42,.13,.08,.17,dark);
      }
      oval(0,1.12,0,.6666,.48,.7115,bronze,.14,0,24);
      for(const s of sides)oval(s*.38,.94,.29,.21,.47,.39,'#374a41',s*-.23);
      tube([[0,1.16,-.64],[0,1.525,-.29],[0,1.565,.22],[0,1.22,.63]],.061,dark);
      beam([0,1.43,.53],[0,.89,.68],.11,bronze,.045);
      post(0,0,.69,1.651);
      break;
    }
    case 'plaza-guennette':{
      disk(0,0,-.06,.48,3.16,'#b78478');post(0,0,3.16,.42);
      for(let k=0;k<3;k++){
        frame(0,0,k*tau/3);
        for(let i=0;i<3;i++){
          const r=3.1-.24*i,lo=.42+.49*i;
          // The three arcs share a radius and leave seams narrower than a walker.
          if(k===0)post(0,0,r,lo+.48);
          g.shape(new T.CylinderGeometry(r,r,.48,18,1,false,-.93,1.86).translate(0,lo+.24,0),['#bc9083','#d5a698','#bd8a80'][i]);
        }
      }
      disk(0,0,1.88,.66,2.14,'#dcaa99',2.14,3);post(0,0,1.75,2.54);
      break;
    }
    case 'plaza-transparent-horizon':{
      // MIT List Center overall envelope, 252 × 97 × 240 inches.
      block(0,.115,0,6.4008,.23,2.4638,black);contact(0,0,6.4008,2.4638,.23);
      for(const [a,h,b] of [[-2.25,2.75,.3],[-1.1,3.35,-.4],[.35,4.85,0],[1.45,5.475,.33],[2.33,4.54,-.4]]){
        beam([a,0,b],[a,h,b],.17,black);post(a,b,.4,h);
        for(let j=0;j<6;j++){
          const s=j%2?1:-1,y=h*(.18+j*.115);
          plate([[a,y],[a+s*.87,y+.63],[a+s*.21,y+.47]],b+j*.024,.09,black);
          // Bound the projecting steel beyond each post in three rising strips.
          if(store)for(let k=0;k<3;k++){
            const u=.4+k*.47/3,v=u+.47/3,base=offset.y+g.base+y;
            store.add(steelBox(offset.x+x+a+s*(u+v)/2,offset.z+z+b+j*.024,
              (v-u)/2,.045,0,base+.63*u/.87,base+.47+.16*(v-.21)/.66,'thing',{fixed:true,crossbar:true}));
          }
        }
        if(a>0)for(const s of sides)oval(a+s*.21,h,b+s*.13,.32,.69,.09,black,-s*.51);
      }
      break;
    }
    case 'plaza-marjorie':{
      const rings=[[[-4.75,0,2],[-2.6,0,2],[-3.3,2.2,2],[-4.74,.03,2]],[[-3.9,0,-1.1],[-2,0,-1.1],[-2.1,1.75,-2.7],[-4,1.75,-2.7]],[[-.55,3.3,-1.15],[.55,3.3,.9],[.8,5.18,0],[-.8,5.18,-1.65]],[[2.5,0,.6],[4.75,0,1.44],[4.1,2.08,2.73],[2.66,1.77,2.13]]];
      for(let i=1;i<4;i++)rings[i].forEach((v,j)=>{const k=(j+1)%4;face([v,rings[i][k],rings[i-1][k],rings[i-1][j]],j===2?iron:black)});
      face(rings[0],iron);face(rings[3],iron);
      contact(-3.3,-.3,2.8,4.6,2);contact(3.1,1.4,3.2,2.5,2.35);contact(0,0,3,2,5.18,0,2.4);
      break;
    }
    case 'plaza-indeterminate':{
      for(const s of sides){
        frame(.11*s,0,.5*s);
        const pts=path(65,t=>[.97*cos(15*t+s)+.09*sin(29*t),1.095+1.01*sin(15*t+s),s*(1.82*t-.91)+.14*cos(21*t)]);
        for(let j=1;j<pts.length;j++)line(pts[j-1],pts[j],.135,s>0?rust:'#683f32');
      }
      post(0,0,1.29,2.2);
      break;
    }
    case 'plaza-against-run':{
      // Use catalogue inches. Its printed metric height disagrees. Static instant.
      disk(0,0,0,.13,.21,black,.15);disk(0,0,.13,3.94,.078,iron,.063);
      beam([0,4.25,-.21],[0,4.25,.21],.264,black,.264,40);
      for(const s of sides){
        frame(0,0,s<0?P:0);
        beam([0,4.25,.21],[0,4.25,.22],.242,white,.242,40);
        for(let i=0;i<60;i++){
          const t=tau*i/60+.21;
          block(.205*sin(t),4.25+.205*cos(t),.2225,i%5?.004:.013,i%5?.018:.049,.005,black,0,-t);
        }
        for(const [a,b] of [[-.1,.08],[.09,.16],[0,.195]]){
          const depth=a?.2216:.2256;
          line([0,4.25,depth],[a,4.25+b,depth],a?.014:.006,a?black:red);
        }
      }
      post(0,0,.21,4.51);
      break;
    }
    case 'plaza-moore-draped':{
      block(0,.085,0,4.8,.17,2.64,iron);contact(0,0,4.8,2.64,.17);
      oval(-1.36,.62,0,.97,.51,1.08,bronze);
      oval(-1.69,1.52,-.2,.59,1.06,.63,bronze,.32);
      oval(-1.84,2.38,-.19,.28,.28,.36,bronze,-.32);
      tube([[-2,.45,.61],[-1.98,1.76,.38],[-1.39,1.9,.3],[-1.21,1.05,.75],[-.65,.65,.67]],.2,bronze);
      post(-1.36,0,1.08,1.13);
      post(-1.51,0,.91,2.52);
      for(const s of sides){
        const u=s*.45+.97,h=s>0?1.08:1.38;
        tube([[u-.73,.48,s*.56],[u,h,s*.61],[u+.51,.67,s*.56],[u+.65,.43,s*.45]],.276,bronze);
        oval(u-.4,.46,s*.57,.62,.29,.51,bronze,.1);
        for(let j=0;j<3;j++)oval(u-.3+j*.1,h-.25,s*.83,.12,.48,.12,'#587066',-.43);
        contact(u,s*.58,1.76,1,h+.23);
      }
      break;
    }
    case 'plaza-figure-decoupee':{
      plate([[-1.21,1.25],[-.62,1.46],[-1.04,3.1],[-.29,2.67],[.03,1.97],[.55,3.5],[1,3.19],[.53,2.14],[.91,2.28],[1.22,1.93],[.85,1.86],[.37,.88],[.61,0],[-.62,0],[-.36,.93]],0,.135,white);
      for(const s of sides){
        const ink=pts=>chain(pts.map(([x,y])=>[x,y,s*.069]),.029,iron);
        ink([[-1.08,1.28],[-.17,1.12],[.41,1.52],[.63,1.95],[1.12,1.95]]);
        ink([[-.83,2.91],[-.27,1.52],[.14,1.93],[.61,3.22]]);
        ink([[-.39,.11],[-.1,1.06],[.32,.14]]);
        hoop(.8,2.07,s*.069,.069,.032,iron);
      }
      contact(0,0,1.35,.23,2.12);
      break;
    }
    case 'plaza-alchemist':{
      // Bent symbol lattice. Leave the front of the seated torso open.
      frame(0,0,P/2);
      function glyph(a,y,b,r,t,k){
        frame(b,-a,t+P/2);
        if(k%3===0)chain([[-r,-r,0],[r,-r,0],[0,r,0],[-r,-r,0]].map(([x,h,z])=>[x,h+y,z]),.03,white);
        else if(k%3===1){
          hoop(0,y-r*.3,0,r*.69,.031,white,0,0,10);
          beam([-r*.64,y,0],[r*.3,y+r,0],.032,white);
        }else{
          block(0,y,0,2*r,.055,.055,white);
          block(0,y,0,.055,r*2,.055,white);
        }
      }
      for(const [a,y,b,w,h,d,n,m] of [[0,1.7,-.61,1.14,1.7,.9,15,10],[0,3.97,-.4,.77,.91,.79,12,6],...sides.flatMap(s=>[[s*1.08,1.29,.87,.56,1.28,.62,10,8],[s*1.34,2.44,.12,.3,.42,1.04,9,4]])]){
        for(let i=0;i<m;i++)for(let j=0;j<n;j++){
          const t=tau*(j+.24*(i%2))/n,v=P*((i+.5)/m-.5);
          if(!a&&cos(t)>.56)continue;
          glyph(a+w*sin(t)*cos(v),y+h*sin(v),b+d*cos(t)*cos(v),.22-.065*Math.abs(sin(v)),t,j+i);
        }
      }
      // Cover the outer glyphs while keeping the gap between knees clear.
      frame(0,0,P/2);contact(0,-.7975,2.28,1.525,3.33);
      for(const s of sides)contact(1.12*s,.84,1.18,1.4,2.65);
      break;
    }
    case 'plaza-angola':{
      for(const s of sides){
        const a=.58*s;
        for(const p of [[[a-.53,0,-.72],[a+.54,0,-.72]],[[a+.54,0,-.72],[a,0,.89]],[[a,0,.89],[a-.53,0,-.72]]]){
          face([...p,...p.reverse().map(([x,,z])=>[x,1.54,z])],dark);
        }
        // Match the full depth and side overhang of each rolled steel shell.
        contact(a-.14,0,1.16,1.8,2.15);
        grid(16,1,(t,v)=>[a-.14+.58*cos(P*t),1.55+.6*sin(P*t),1.8*v-.9],dark);
      }
      contact(1.07,0,.10,1.61,1.54); // Exposed edge of the right prism.
      contact(1.17,0,.28,1.8,1.56,0,1.34);
      grid(12,1,(t,v)=>[1.17+.14*cos(P*t),1.56-.22*sin(P*t),1.8*v-.9],'#684738');
      break;
    }
    case 'plaza-scientia':{
      function bark(i,j){
        i%=22; // Share the first bark sample at the closing edge.
        const a=tau*i/22,h=j/34,r=.97+.76*h+.11*sin(i*7+j*.34)+.12*cos(a*5+h*8);
        return [r*cos(a)+.13*sin(h*8),h*(7.47+.15*sin(4*a)),r*.82*sin(a)];
      }
      for(let j=0;j<34;j++)for(let i=0;i<22;i++){
        if(j>26&&sin(j*52+i*33)>.38)continue;
        const a=bark(i,j),b=bark(i+1,j),c=bark(i+1,j+1),d=bark(i,j+1);
        face([a,b,c,d],['#775137','#855339','#935939','#a97843','#6d6250'][(j*3+i*7)%5]);
        line(a,b,.045,dark);
        if(j>24)line(a,d,.063,bronze);
      }
      post(0,0,1.18,7.4);
      break;
    }
    case 'plaza-collier':{
      for(let j=0;j<5;j++){
        frame(0,0,tau*j/5);
        const n=j<2?7:6,end=[12.7,10.4,11.9,9.2,10.9][j];
        function section(i){
          const t=i/n,u=.49+t*(end-.49),y=.16+3.54*(1-t)**1.13;
          return [u,Math.max(-.08,2.91-.234*u*u),y];
        }
        for(let i=0;i<n;i++){
          const [a,b,c]=section(i),[d,e,f]=section(i+1);
          plate([[a,b],[a,c],[d-.016,f],[d-.016,e]],0,1.14,i%2?'#b3ada5':'#c5bfb7');
          contact((a+d)/2,0,d-a,1.14,c,0,e);
        }
      }
      break;
    }
    case 'plaza-twisted-house':{
      const wood='#995b35';
      for(let i=0;i<26;i++){
        const a=P*(i+.5)/26;
        block(-2.65*cos(a),2.65*sin(a),0,1.92,.46,1.83,i%2?wood:'#ab6940',0,-a);
        if(i%5===2){
          const u=-2.67*cos(a),h=2.67*sin(a);
          block(u,h,.95,.79,.76,.11,white,0,-a);block(u,h,1.02,.66,.64,.06,'#324749',0,-a);
          block(u,h,1.06,.045,.67,.05,white,0,-a);
          block(u,h-.39,1.08,.84,.18,.32,wood);
          for(const k of [-.24,0,.24])oval(u+k,h-.21,1.19,.08,.12,.06,'#eaac43');
        }
      }
      for(const s of sides){
        block(2.66+s*.58,.45,0,.15,1.54,2.07,iron,0,-s*.87);
        contact(2.53*s,0,2.22,1.98,2.62);
      }
      contact(0,0,3.1,1.88,3.66,0,1.63);
      block(-2.12,.84,1.04,.86,1.67,.12,dark,.84);
      break;
    }
    case 'plaza-dawnsong':{
      disk(0,0,0,2.14,.32,iron,.16,4);
      for(const s of sides){
        tube([[s*.14,.9,0],[s*1.07,.87,0],[s*1.07,.15,0],[s*.19,.14,0]],.045,silver);
        block(s*.46,3.53,0,1.09,.1,1.25,iron,0,-s*.41);
      }
      for(let j=0;j<3;j++){
        block(0,2.26+.41*j,0,1.56,.38,1.02,white);
        block(0,2.05+.41*j,0,1.7,.07,1.1,silver);
        for(const s of sides)for(const a of [-.52,0,.52])beam([a,2.26+.41*j,.48*s],[a,2.26+.41*j,.53*s],.11,black);
      }
      chain([[0,1.49,0],[0,1.49,.46],[.24,1.33,.46],[.24,1.33,.64]],.044,rust);
      contact(0,0,2.22,.56,1.03);post(0,0,.43,3.62);
      break;
    }
    case 'plaza-imploding':{
      disk(0,0,0,1.01,.104,iron);disk(0,0,.94,.16,.17,silver);
      function corner(axis,s,u,v,k){
        const p=[s*k,u*k,v*k];
        const q=new T.Vector3(p[axis],p[(axis+1)%3],p[(axis+2)%3]).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,1,1).normalize(),new T.Vector3(0,1,0)));
        return [q.x,q.y+2.35,q.z];
      }
      for(let i=0;i<3;i++)for(const s of sides){
        const ring=r=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>corner(i,s,u,v,r)),a=ring(.75),b=ring(.23);
        face(b,iron);
        a.forEach((p,j)=>{const k=(j+1)%4;face([p,a[k],b[k],b[j]],j%2?silver:'#8496a0');beam(p,a[k],.026,white)});
      }
      post(0,0,.18,1.22);post(0,0,1.18,3.64,1.24);
      break;
    }
    case 'plaza-confluence':{
      for(const s of sides)for(let i=0;i<22;i++){
        const t=(i+.5)/22,a=10.66*(2*t-1),b=s*(.21+2.45*sin(P*t)),h=.46+1.99*t*t;
        frame(a,b,-s*.35*cos(P*t));
        block(0,h/2,0,.91,h,.42,i%3?'#d8cbb3':'#cabb9e');
        contact(0,0,.92,.44,h);
        for(let j=0;j<4;j++)block(0,h*.73-j*.065,.215*s,.56+.18*sin(j*5+i),.012,.01,'#998972');
      }
      break;
    }
    case 'plaza-bronze-discs':{
      for(const [a,b,y,t] of [[-.46,.26,.8,.35],[.46,-.24,1.51,-.57],[-.21,.04,2.28,.18]]){
        frame(a,b,t);
        beam([0,y,-.14],[0,y,.14],.762,bronze,.762,38);
        for(const s of sides)for(const r of [.69,.728])hoop(0,y,s*.14,r,.018,dark);
        post(0,0,.65,y+.7);
      }
      break;
    }
    case 'plaza-argo':{
      for(const [a,b,r] of [[[-3.4,1,-4],[-3.4,1,4],1],[[2.4,1.25,-4.1],[2.4,1.25,4],1.25],[[-4.6,2.94,1],[4.46,3.63,1],.92],[[-4,2.72,-2.44],[3.42,3.22,-2.44],.71],[[-1.2,1,-4.8],[-1.2,1,5],.66]]){
        beam(a,b,r,white,r,26);
        for(const v of [a,b]){
          const w=v.map((p,i)=>p+(v[i]-(v===a?b:a)[i])*.002);
          beam(v,w,r*.91,'#798795',r*.91,26);
        }
        // Lower cylinders run along Z with flat end caps extending .002 of the span.
        if(a[0]===b[0]){
          contact(a[0],(a[2]+b[2])/2,2*r,Math.abs(a[2]-b[2])*1.004,b[1]+r,0,a[1]-r);
          continue;
        }
        contact((a[0]+b[0])/2,(a[2]+b[2])/2,Math.abs(a[0]-b[0])+r*1.65,Math.abs(a[2]-b[2])+r*1.65,b[1]+r,0,Math.min(a[1],b[1])-r);
      }
      break;
    }
    case 'plaza-calling':{
      const orange='#f14c19';
      for(const [a,h,z] of [[-6,0,2],[5,0,3],[.6,0,-5.4],[-6.8,6.3,0],[-5.6,9.7,-1],[-2.35,11.8,.7],[1,12,0],[4.22,10.45,-.6],[6.57,7.28,1.25]]){
        for(const f of [-.34,0,.34])line([0,5,f],[a,h,z+f],f?.65:.14,orange,f?.09:.61);
        if(!h){
          // Pull the innermost contact 14 cm toward the foot to clear the overhead span.
          for(let j=0;j<4;j++){
            const t=1-j*.14+(j===3?.14/Math.hypot(a,z):0);
            post(a*t,z*t,.68,.76+j*.7);
          }
        }
      }
      beam([0,5,-.89],[0,5,.89],.83,'#cd3a13');
      break;
    }
    case 'plaza-lieberman':{
      disk(0,0,-.05,.1,3.01,'#955e4d');
      for(const s of sides)for(let j=0;j<11;j++){
        const t=s*(.27+j*.249),x=3.17*sin(t),z=2.91*cos(t);
        frame(x,z,t);
        block(0,.26,0,.73,.52,.53,stone);
        const h=2.67-.17*j;
        plate([[-.31,.48],[.31,.48],[.35,h-.06*s],[-.35,h+.06*s]],0,.068,'#704339');
        block(0,h-.22,-.041,.43,.053,.012,dark);
        contact(0,0,.75,.55,h);
      }
      frame();block(0,1.52,-2.91,.72,3.05,.48,stone);block(0,2.28,-2.91,.74,.22,.5,'#ebbe26');contact(0,-2.91,.74,.5,3.05);
      break;
    }
    case 'plaza-deflected-jets':{
      for(let i=0;i<13;i++)block(0,i*.09+.045,0,.89,.086,.89,i%2?'#a35542':'#904939');
      plate([[-.42,2.14],[-.34,2.75],[.43,2.56],[.29,1.99]],0,.11,silver);
      for(let j=-3;j<=3;j++){
        const s=j<0?-1:1;
        tube([[j*.041,1.13,.04],[j*.074,1.85,.06],[j*.082,2.34,.1],[j*.13,j%2?2.42:3.44-.09*j*j,j%2?.41*s:.13]],.036,j%2?white:silver);
      }
      block(0,.84,.45,.45,.21,.02,gold);contact(0,0,.9,.9,3.4);
      break;
    }
    case 'plaza-gear-23':{
      for(const y of [.1,1.91,2.4])block(0,y,0,2.84,.1,1.06,silver);
      for(const s of sides)block(s*1.36,1.22,0,.09,2.44,1.05,silver);
      beam([-1.36,1.77,0],[1.36,1.77,0],.04,gold);
      for(const a of [-.96,-.32,.32,.96]){
        disk(a,0,1.99,.04,.28,black);oval(a,2.03,0,.22,.24,.24,iron);
        block(a,2.13,.235,.16,.13,.03,gold);
        hoop(a,1.72,0,.089,.017,gold,0,P/2);
        block(a,1.24,0,.38,.83,.29,iron);
        for(const s of sides){
          block(a+s*.22,1.31,0,.14,.64,.23,black,0,.13*s);
          disk(a+s*.12,0,.17,.4,.101,black);oval(a+s*.12,.22,.09,.115,.09,.23,black);
        }
        for(const h of [.94,1.04])block(a,h,.15,.39,.046,.018,'#e7b846');
      }
      contact(0,0,2.84,1.1,2.44);
      break;
    }
    case 'plaza-cleopatras-wedge':{
      const a=[-.19,0,-.27],b=[.23,0,-.27],c=[0,0,.39],d=[-.92,5.49,-.36],e=[1.04,5.31,-.36],f=[.07,4.69,.36];
      face([a,b,e,d],rust);face([c,a,d,f],'#733824');face([c,b,e,f],'#b16139');face([d,e,f],dark);face([a,b,c],dark);post(0,0,.45,5.4);
      break;
    }
    case 'plaza-stone-bracelet':{
      g.shape(new T.DodecahedronGeometry(1).scale(1.15,2.03,1.22).translate(0,1.68,0),stone);
      hoop(0,2.77,0,1.4,.06,silver,P/2);
      for(let j=0;j<4;j++){
        frame(0,0,j*P/2);
        hoop(0,2.31,1.38,.49,.043,silver,0,P/2);
        g.shape(new T.IcosahedronGeometry(.54).scale(.86,1.26,.69).rotateY(j).translate(0,1.69,1.4),'#998376');
        post(0,1.4,.47,2.69,1);
      }
      post(0,0,1.14,3.65);
      break;
    }
    case 'plaza-sentinels':{
      for(let j=0;j<3;j++){
        const h=[3.5,4.57,2.93][j];
        frame((j-1)*1.85,j===1?-.81:.34,j*.32);
        block(0,h/2,0,1.06,h,1.06,'#92534d');contact(0,0,1.06,1.06,h);
        for(const s of sides)for(let k=0;k<5;k++){
          const y=h*(k+.49)/5;
          if(!j)hoop(0,y,s*.53,.26,.045,dark);
          else if(j===1)block(0,y,s*.53,.7,.07,.04,dark,0,k%2?.61:-.61);
          else for(const a of sides)block(a*.18,y,s*.53,.06,.44,.05,dark);
        }
        disk(0,0,h,.012,.34,dark);
      }
      break;
    }
    case 'plaza-hudson-compass':{
      for(const s of sides)hoop(0,1.83,.21*s,1.34,.082,silver);
      for(let j=0;j<4;j++){
        const a=j*P/2,u=1.34*sin(a),h=1.83+1.34*cos(a);
        block(u,h,0,.64,.98,.86,['#853b38','#bb8582','#aaa8a2','#39383c'][j],0,-a);
        contact(u,0,.9,.86,h+.49,0,h-.49);
      }
      for(const s of sides)post(s*1.04,0,.24,2.9,.7);
      break;
    }
    case 'plaza-wind-leaves':{
      for(let i=-3;i<=3;i++){
        frame(4.23*i,2.55*cos(i*.81),i*.37);
        // Seat each foot on its own grade with a short skirt for crossfall.
        const y=g.grade(0,0);
        disk(0,0,y-.02,.25,.48,iron,.38);
        disk(0,0,y+.21,8.83,.137,silver,.08);
        hoop(0,y+1.1,.23,.34,.034,iron);
        for(const s of sides)line([0,y+1.1,.22],[.31*s,y+1.1,.22],.026,silver);
        grid(18,1,(u,v)=>[2.04*sin(P*u)*v,y+7.08+2.04*cos(P*u)*v,0],silver);
        for(let j=-6;j<=6;j++)for(let k=0;k<7;k++){
          if((k+.5)**2+j*j>46)continue;
          const a=(k+.5)*.29,h=y+7.08+j*.29;
          beam([a,h,-.041],[a,h,.046],.133,[white,'#7fa2bb','#d0dce5'][(j+k+6+i*i)%3],.133,7);
        }
        post(0,0,.48,y+.23);
        post(0,0,.137,y+9.04);
        contact(0,.23,.748,.068,y+1.474);
      }
      break;
    }
    case 'plaza-uptown-triangles':{
      for(const s of sides){
        line([-s*.93,0,s*.17],[s*.93,6.08,s*.17],.32,silver);
        contact(-s*.61,s*.17,.95,.7,2.7);
      }
      for(let j=0;j<7;j++){
        frame(0,0,1.14*j);
        const h=1.9+j*.58;
        grid(9,1,(u,v)=>[-.84+u*(2.3+.32*sin(j)),h+.28*sin(P*u)-.06*v,(v-.5)*(1-u)*2.2],j%2?white:silver);
        if(j===0)contact(0,0,2.65,1.92,2.14,0,1.83);
      }
      break;
    }
    case 'plaza-tip':{
      disk(-5,0,0,4.31,.82,iron,.65,7);post(-5,0,.83,4.4);
      for(let i=0;i<6;i++)tube(path(18,t=>[-5+(.13+.064*i)*cos(t*tau),3.38+(.21+.092*i)*sin(t*tau),.68]),.021,gold,true);
      g.shape(new T.IcosahedronGeometry(1,0).scale(1.3,2.42,1.36).translate(4.8,1.28,0),white);
      post(4.8,0,1.31,4.49);
      plate([[4,3.22],[5.48,3.22],[5,3.7],[5.28,4],[5.95,4.32],[3.73,4.32],[3.85,3.96],[4.55,3.76]],0,.7,black);
      chain([[4.8,4.31,0],[5.12,5,.1],[4.86,5.53,.08],[5.43,6.1,0]],.055,bronze);
      beam([5.12,5,.1],[5.77,5.48,0],.051,bronze,.018);
      for(let j=0;j<3;j++)tube(path(11,t=>[-5+10.75*t,4.16+.67*sin(t*3.4)+j*.33,.1*j]),.048,bronze);
      for(let i=-4;i<=4;i++){
        const y=4.5+.67*cos(i*.32);
        hoop(i,y,.12,.31,.05,bronze);
        line([i-.48,y-.28,0],[i+.48,y+.28,.21],.065,bronze);
      }
      break;
    }
    case 'plaza-float':{
      g.shape(new T.DodecahedronGeometry(1).scale(.54,1.19,.51).translate(0,.92,0),stone);
      for(const s of sides){
        beam([s*.33,1.28,0],[s*.27,4.03,0],.058,bronze);
        tube(path(13,t=>[1.97*t-.92,4.55-.29*sin(3.4*t),s*.41*sin(3.4*t)]),.044,bronze);
      }
      tube([[-.92,4.55,0],[-.62,3.99,0],[0,3.91,0],[.62,3.99,0],[.92,4.55,0]],.06,bronze);
      for(let j=-4;j<=4;j++){
        const r=.4*cos(.29*j);
        tube([[j*.17,4.36,-r],[j*.17,4.02,0],[j*.17,4.36,r]],.027,bronze);
      }
      post(0,0,.59,4.42);
      break;
    }
    case 'plaza-stratiformis':{
      for(const s of sides){
        for(let i=-4;i<=4;i++)beam([i*.29,0,s*.51],[i*.29,3.57,s*.51],.023,rust);
        for(let i=0;i<13;i++)beam([-1.19,.29*i,s*.51],[1.19,.29*i,s*.51],.021,rust);
      }
      for(let i=0;i<16;i++){
        const a=.81*sin(i*5),h=.32+.193*i;
        beam([a,h,-.56],[a,h,.56],.057,iron);
        hoop(a,h,.18*cos(i),.214,.05,i%2?gold:dark);
        block(a,h,.16,.62,.09,.45,iron,0,i);
        tube(path(15,t=>[a+.26*sin(18*t),h+.24*cos(18*t),t-.5]),.016,'#bf7747');
      }
      contact(0,0,2.43,1.2,3.6);
      break;
    }
    case 'plaza-workers':{
      // Central sculptural bandstand, excluding park paths and planting.
      disk(0,0,-.1,.34,4.2,stone,4.2,8);post(0,0,4.2,.24);
      disk(0,0,3.59,1.91,4.55,bronze,.33,8);
      disk(0,0,3.53,.16,4.56,dark,4.56,8);
      for(let i=0;i<8;i++){
        frame(0,0,i*P/4);
        disk(0,3.83,.24,3.36,.106,iron);post(0,3.83,.13,3.6);
        frame(0,0,(i+.5)*P/4);
        hoop(0,3.05,3.55,.41,.067,iron);
        for(let j=0;j<10;j++)block(.47*sin(j*tau/10),3.05+.47*cos(j*tau/10),3.55,.13,.17,.12,iron,0,-j*tau/10);
        for(const s of sides){
          line([s*.56,2.7,3.55],[s*1.21,3.49,3.55],.063,dark);
          block(s*.68,2.83,3.55,.41,.12,.13,iron,0,-s*.65);
        }
      }
      frame();disk(0,0,3.4,.13,1.66,white);
      for(let i=0;i<12;i++)block(1.37*sin(i*P/6),3.38,1.37*cos(i*P/6),.072,.04,.28,black,i*P/6);
      for(const a of [-1.1,.64])line([0,3.35,0],[sin(a),3.35,cos(a)],.081,black);
      break;
    }
    case 'plaza-red-flower':{
      disk(0,0,-.02,.18,.45,iron); // Seat the downhill rim while keeping the top at 16 cm.
      tube([[0,.13,0],[-.14,1.1,-.09],[.13,2.05,0],[0,3.63,0]],.11,red);
      for(let i=0;i<7;i++){
        frame(0,0,i*tau/7);
        const h=3.12+.15*sin(i);
        grid(10,3,(u,v)=>[.83*sin(u*2.17),h+u*(4.26-h),.64*(v-.5)*sin(P*u)],i%2?red:'#b8201e');
        if(i%2)plate([[0,1+i*.16],[.78,1.96+i*.15],[.19,1.72+i*.16]],0,.09,red);
      }
      post(0,0,.5,3.43);
      break;
    }
    case 'plaza-pylon':{
      for(let j=0;j<4;j++){
        const edge=(u,v)=>{
          const a=(j+v)*P/2,k=(2*u-1)*1.067;
          return [k*cos(a)+1.067*sin(a),36.576*v,1.067*cos(a)-k*sin(a)];
        };
        grid(2,40,edge,j%2?silver:'#95a5b0');
        tube(path(26,t=>edge(0,t*26/25)),.025,white);
        for(let i=1;i<12;i++)beam(edge(0,i/12),edge(1,i/12),.009,iron);
      }
      block(0,36.565,0,2.13,.02,2.13,silver);contact(0,0,2.18,2.18,36.576);
      break;
    }
    case 'plaza-dodge':{
      disk(0,0,0,.34,11.9,black);disk(0,0,.34,.04,11.45,'#477784');hoop(0,.42,0,11.67,.19,iron,P/2);
      post(0,0,11.9,.53);
      for(const s of sides){
        disk(s*5.15,0,.34,8.14,.64,silver);post(s*5.15,0,.68,8.4);
      }
      hoop(0,8.38,0,5.15,.76,silver,P/2);
      hoop(0,7.75,0,5.15,.18,iron,P/2);
      for(let i=0;i<48;i++){
        const t=i*tau/48,a=cos(t),b=sin(t);
        disk(a*5.15,b*5.15,7.42,.24,.082,black);
        beam([a*5.15,7.44,b*5.15],[a*5.23,.38,b*5.23],.024,'#92c2d6',.058,5);
        if(i%2===0)tube(path(11,u=>[a*(9.4-4*u),.36+3.9*sin(1.1*P*u),b*(9.4-4*u)]),.047,'#a0cadb');
      }
      break;
    }
    case 'plaza-transcending':{
      for(const s of sides){
        const arc=t=>[s*9.56*sin(t),9.35+9.56*cos(t),.26*s];
        for(let i=0;i<36;i++){
          const t=.035+2.99*i/36,a=arc(t),b=arc(t+.0831);
          line(a,b,.62,silver,.76);
          if(i%2===1)line([a[0],a[1],a[2]-.42],[a[0],a[1],a[2]+.42],.052,iron);
          if(a[1]<2.8)post(a[0],a[2],.66,a[1]+.4);
        }
        for(let j=0;j<7;j++){
          frame(0,0,s*(.59+j*.327));
          g.shape(new T.DodecahedronGeometry(1).scale(.84,1.12,.73).translate(0,.74,10.6),stone);
          block(0,1,10.01,.78,.87,.11,bronze);
          oval(.1,1.22,9.93,.12,.15,.065,gold);
          plate([[-.25,.71],[-.08,1.07],[.15,1.11],[.29,.79]],9.93,.04,dark);
          post(0,10.6,.82,1.81);
        }
      }
      break;
    }
    case 'plaza-bagley':{
      const pink='#bd9582',edge='#946d5b';
      disk(0,0,0,.19,1.94,pink);
      disk(0,0,.18,.77,.67,edge,.48);
      disk(0,0,.92,.29,.76,pink,1.07);
      disk(0,0,1.21,.04,.96,'#58757b');
      disk(0,0,1.22,.93,.31,edge);
      for(let i=0;i<4;i++){
        frame(0,0,i*P/2);
        disk(1.2,1.2,.13,3.51,.23,pink,.18);
        for(const h of [.25,.5,3.19,3.37])disk(1.2,1.2,h,.13,.29,edge);
        post(1.2,1.2,.28,3.54);
        oval(0,1.75,.32,.22,.25,.14,dark);
        oval(0,1.69,.44,.13,.11,.1,gold);
        for(const s of sides)oval(s*.1,1.84,.442,.031,.03,.023,black);
        grid(20,1,(u,v)=>[1.08*cos(P*u),3.15+.89*sin(P*u)+v*(1.1-.86*sin(P*u)),1.2],pink);
        block(0,4.35,1.19,2.85,.25,.49,edge);
      }
      block(0,4.53,0,3.01,.22,3.01,pink);
      disk(0,0,4.64,1.57,2.08,pink,.22,4);
      oval(0,6.24,0,.17,.16,.17,edge);post(0,0,1.07,2.2);
      break;
    }
    case 'plaza-free-stamp':{
      const paint='#c33726',wood='#ac7751';
      block(0,4.27,5.3,7.91,8.54,1.22,wood);
      block(0,4.27,6.02,7.67,8.32,.26,dark);
      for(const s of sides){
        block(0,4.27+s*3.98,6.32,7.64,.22,.43,paint);
        block(3.72*s,4.27,6.32,.22,8.11,.43,paint);
      }
      for(let i=0;i<4;i++){
        const a=-2.65+i*1.76;
        block(a-.59,4.29,6.63,.33,5.82,1,paint);
        for(const h of i>1?[1.55,4.37,7.01]:[4.37,7.01])block(a,h,6.63,1.46,.36,1,paint);
        if(i===1){
          block(a+.54,5.71,6.63,.35,2.93,1,paint);
          line([a-.44,4.31,6.63],[a+.7,1.36,6.63],.38,paint,1);
        }
      }
      const profile=[[4.7,3.55],[4.1,3.55],[3.85,2.72],[3.41,2.7],[2.92,1.86],[1,1.34],[-1,1.65],[-3,2.89],[-4.7,3.53],[-6,3.19],[-7.12,2.35],[-7.82,.37]];
      profile.slice(1).forEach(([z,r],i)=>beam([0,4.28,profile[i][0]],[0,4.28,z],profile[i][1],wood,r,32));
      contact(0,5.92,7.92,2.52,8.55);contact(0,-4.8,5.97,5.33,7.62,0,.61);
      contact(0,1.2,3.26,6.14,6.25,0,2.31);
      break;
    }
    case 'plaza-gavel':{
      const profile=[[-2.29,1.47],[-2.13,1.81],[-1.81,1.81],[-1.64,1.53],[-1.45,1.54],[-1.35,1.73],[1.35,1.73],[1.45,1.54],[1.64,1.53],[1.81,1.81],[2.13,1.81],[2.29,1.47]];
      profile.slice(1).forEach(([z,r],i)=>beam([-2.68,1.82,profile[i][0]],[-2.68,1.82,z],profile[i][1],i%3?silver:'#8094a4',r,32));
      beam([-1.15,1.82,0],[3.85,.54,0],.27,silver,.47,20);
      beam([3.84,.54,0],[4.53,.42,0],.52,iron,.38,20);
      contact(-2.68,0,3.53,4.55,3.64);
      for(let j=0;j<5;j++)post(-.57+j*1.12,0,.65,2.03-.26*j);
      break;
    }
    case 'plaza-ex-stasis':{
      block(0,.63,0,.79,1.26,.79,stone);contact(0,0,.82,.82,1.3);
      beam([0,1.22,0],[0,3.65,0],.067,iron,.021);
      for(let j=0;j<5;j++){
        frame(0,0,j*tau/5);
        const h=1.89+j*.36;
        face([[0,1.28,0],[.75,h,.12],[0,3.24,0]],j%2?silver:'#8b9aa5');
        line([0,1.27,0],[.76,h,.12],.038,white);
        for(let i=0;i<8;i++)beam([.75*i/8,1.28+(h-1.28)*i/8,.12*i/8],[.15,3.65-i*.12,-.54*i/8],.009,gold,.009,5);
      }
      post(0,0,.73,3.64,1.25);
      break;
    }
    case 'plaza-bay-view':{
      const outline=new T.Shape([[-.93,0],[-.99,.79],[-.73,1.49],[-.21,1.73],[.58,1.49],[.98,.64],[.83,0]].map(p=>new T.Vector2(...p)));
      const hole=new T.Path();hole.absarc(0,.93,.254,0,tau,false);outline.holes.push(hole);
      g.shape(new T.ExtrudeGeometry(outline,{depth:.59,bevelSegments:1,bevelSize:.049,bevelThickness:.06}).translate(0,0,-.295),'#714839');
      contact(0,0,2,.74,1.74);
      for(const [a,b,h] of [[-3.7,1,.72],[3.58,-1.1,.96],[.61,-4.2,.81]]){
        g.shape(new T.DodecahedronGeometry(1).scale(.78,h,.53).rotateY(a).translate(a,.24,b),stone);
        post(a,b,.74,h+.21);
        for(let i=0;i<5;i++)block(a-.23+i*.105,.52,b+.52,.04,.11,.016,dark,0,i*.57);
      }
      break;
    }
    case 'plaza-funky-bones':{
      // Twenty benches. Local u runs head to foot, v across the body.
      const ink='#222126';
      function bone(u,v,L,W,a,profile,marks){
        frame(u,v,a);
        const outline=profile.map(([p,q])=>new T.Vector2(p*L,-q*W));
        const slab=new T.ExtrudeGeometry(new T.Shape(outline),{depth:.46,bevelSegments:1,bevelSize:.035,bevelThickness:.035});
        g.shape(slab.rotateX(-P/2).translate(0,.16,0),white);
        block(0,.07,0,L*.62,.15,W*.34,stone);
        contact(0,0,L,W,.66);
        for(const mark of marks)chain(mark.map(([p,q])=>[p*L,.658,q*W]),.018,ink);
      }
      const long=[[-.49,-.36],[-.31,-.48],[-.18,-.23],[.25,-.2],[.39,-.5],[.5,-.27],[.46,.04],[.5,.32],[.35,.47],[.21,.22],[-.22,.18],[-.39,.5],[-.5,.33],[-.44,0]];
      const dash=[[[-.42,-.18],[-.29,-.28],[-.2,-.07],[.29,-.08],[.4,-.27]],[[.4,.23],[.26,.07],[-.26,.08],[-.39,.24]]];
      bone(-9,0,2.6,2.26,0,[[-.5,-.16],[-.34,-.43],[0,-.5],[.26,-.36],[.31,-.23],[.5,-.2],[.5,.2],[.31,.23],[.26,.36],[0,.5],[-.34,.43],[-.5,.16]],[
        ...sides.map(s=>Array.from({length:13},(_,i)=>[.04+.127*cos(i*P/6),s*.21+.115*sin(i*P/6)])),
        [[.24,-.06],[.15,0],[.24,.06]],[[.38,-.17],[.38,.17]],...[-1,0,1].map(i=>[[.32,.09*i],[.46,.09*i]])]);
      bone(-4.55,0,5.5,.68,0,long,dash);
      for(const s of sides){
        for(let j=0;j<2;j++)bone(-6+j*2.24,1.39*s,2.07,1.78,0,[[-.5,-.33],[-.31,-.5],[.47,-.36],[.44,.32],[.1,.5],[-.4,.4]],[-.29,0,.29].map(t=>[[t,-s*.34],[t-.09,s*.02],[t+.03,s*.29],[t+.17,s*.33]]));
        bone(-.42,s*1.04,2.54,1.85,s*.13,[[-.5,-.21],[-.4,-.48],[.18,-.32],[.5,-.1],[.31,.37],[-.12,.5],[-.43,.28]],[Array.from({length:15},(_,i)=>[.12+.18*cos(i*P/7),.02+.2*sin(i*P/7)])]);
        for(const [u,v,l,w,a] of [[-5.1,3.28,3.58,.93,-.37],[-1.55,4.44,3.16,.85,-.24],[2.92,1.12,3.74,1,-.04],[7.04,1.33,3.9,.85,-.06]])bone(u,s*v,l,w,s*a,long,dash);
        for(const [u,v,a] of [[1.08,5,-.15],[9.86,1.73,-.62]])bone(u,s*v,1.54,1.32,a*s,[[-.5,-.2],[-.06,-.48],[.4,-.34],[.5,.16],[.27,.44],[-.27,.33]],[-2,-1,0,1,2].map(i=>[[-.24,i*.05],[.04,i*.1],[.31,i*.139]]));
      }
      break;
    }
    case 'plaza-free-basket':{
      const chalk='#fff8da';
      block(0,.01,0,30.3,.04,16.8,black);
      block(0,.034,0,28,.015,15,'#e4b435');
      block(0,.05,0,.075,.018,15,chalk);
      hoop(0,.06,0,1.8,.037,chalk,P/2);
      for(const s of sides){
        block(0,.06,s*7.48,28,.014,.082,chalk);
        block(s*11.1,.05,0,5.8,.014,4.9,s>0?'#398568':black);
        block(14*s,.06,0,.08,.014,15,chalk);
        for(const t of sides)block(11.1*s,.06,t*2.45,5.8,.015,.07,chalk);
        hoop(8.2*s,.066,0,1.8,.038,chalk,P/2);
        const c=s>0?'#da2c26':'#175bad';
        // Adjacent parabolas share their ground points.
        const nodes=[[-14.7,0],[-10,1],[-6,5],[-2,6.7],[2,4],[5,-1],[8,-6],[11,-7.6],[14,-5],[11,-3],[7,2],[10,5],[14.7,2.6]];
        for(let j=0;j<12;j++){
          const [a,b]=nodes[j],[u,v]=nodes[j+1],h=[4.5,5.4,4,2.9,2.1,1.6,1.1,.78,1.54,2.67,3.7,4.5][j];
          tube(Array.from({length:13},(_,i)=>{const t=i/12;return [s*(a+(u-a)*t),.06+4*h*t*(1-t),s*(b+(v-b)*t)];}),.065,c);
          post(a*s,b*s,.13,1.7);
        if(j===11)post(u*s,v*s,.13,1.7);
        }
        // Board brackets run back to the opening arc.
        beam([-12.35*s,4.56,.5*s],[-12.8*s,3.56,0],.055,c);
        block(-12.8*s,3.5,0,.09,1.05,1.8,white);
        for(const t of sides){
          block(-12.744*s,3.28,.29*t,.03,.46,.035,c);
          block(-12.744*s,3.28+.22*t,0,.03,.034,.61,c);
        }
        const X=-12.42*s;
        beam([-12.8*s,3.05,0],[X,3.05,0],.032,red);
        hoop(X,3.05,0,.23,.023,'#f66614',P/2);
        for(let i=0;i<10;i++){
          const a=i*tau/10;
          for(const t of sides)beam([X+.22*cos(a),3.05,.22*sin(a)],[X+.14*cos(a+t*.61),2.65,.14*sin(a+t*.61)],.007,white);
        }
      }
      break;
    }
    case 'plaza-team-building-align':{
      for(let i=0;i<4;i++){
        const a=P*.25+i*P/2,u=7.65*cos(a),v=7.65*sin(a);
        disk(u,v,0,7.6,.18,'#825635',.117);
        post(u,v,.18,7.6);
        for(const s of sides){
          const y=5.1+s*1.25,z=-s*.37;
          disk(u,v,7.15+s*.26,.09,.142,iron);
          for(const t of sides){
            const b=a+t*.39;
            beam([u,7.2+s*.26,v],[4.55*cos(b),y,z+4.55*sin(b)],.014,iron);
          }
        }
      }
      for(const s of sides){
        const y=5.1+s*1.25,z=-s*.37;
        hoop(0,y,z,4.55,.098,silver,P/2,0,64);
        for(let i=0;i<12;i++){
          const a=tau*i/12;
          beam([4.55*cos(a),y,z+4.55*sin(a)],[4.55*cos(a+.018),y,z+4.55*sin(a+.018)],.107,iron);
        }
      }
      break;
    }
    case 'plaza-ann-dancing':{
      // A still frame, with the weight on one heel.
      block(0,.42,0,.87,.84,.87,iron);
      block(0,1.785,0,.94,1.89,.94,'#17191a');
      contact(0,0,.96,.96,2.75);
      for(let j=0;j<4;j++){
        frame(0,0,j*P/2);
        block(0,1.785,.475,.86,1.89,.014,'#211d1b');
        const amber='#ff8b19';
        function trace(points){chain(points.map(([x,y])=>[x,y,.495]),.018,amber);}
        hoop(.035,2.445,.495,.116,.019,amber);
        trace([[-.025,2.32],[-.03,2.25],[-.166,2.21],[-.205,2.14],[-.26,1.89],[-.325,1.65],[-.285,1.6],[-.245,1.69],[-.135,2.02]]);
        trace([[.096,2.32],[.094,2.26],[.228,2.19],[.245,1.98],[.324,1.75],[.297,1.67],[.244,1.73],[.14,2.03]]);
        trace([[-.139,2.115],[-.128,1.94],[-.212,1.77],[-.233,1.52],[.115,1.52],[.132,1.7],[.087,1.92],[.149,2.12]]);
        trace([[-.19,1.51],[-.15,1.29],[-.206,1.02],[-.212,.92],[-.185,.92],[-.164,.98],[-.108,.92],[.008,.92],[-.132,1.03],[-.048,1.32],[-.052,1.51]]);
        trace([[-.02,1.51],[.099,1.29],[.07,1.02],[.068,.92],[.094,.92],[.12,.99],[.168,.92],[.303,.92],[.145,1.035],[.192,1.33],[.08,1.51]]);
      }
      break;
    }
    case 'plaza-grande-vitesse':{
      const vermilion='#ed361e',seam='#ca321d';
      plate([[-8.23,0],[-7.48,3.6],[-6.41,6.64],[-5.1,9.15],[-3.54,11.24],[-1.64,13.1],[-1.04,11.48],[.07,10.09],[1.69,8.89],[3.9,7.88],[6.19,7.43],[8.23,7.49],[6.44,6.01],[4.18,5.28],[2.44,5.35],[.65,5.93],[-1.4,6.17],[-3.03,5.86],[-4.4,4.96],[-5.57,3.48],[-6.52,1.67],[-6.99,0]],0,.115,vermilion);
      contact(-7.21,0,2,.23,2.6);
      function rivets(a,b,n){
        for(const s of sides){
          const p=[...a,s*.066],q=[...b,s*.066];
          line(p,q,.042,seam);
          for(let i=0;i<n;i++){
            const t=(i+.5)/n;
            diskBolt(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),s);
          }
        }
      }
      function diskBolt(u,y,s){beam([u,y,.06*s],[u,y,.124*s],.059,vermilion,.059,6);}
      rivets([-4.7,5.14],[-4.7,9.58],14);
      rivets([.42,6.14],[.42,9.6],11);
      rivets([4.18,5.42],[4.18,7.63],8);
      for(const s of sides){
        frame(-1.53,0,s*.676);
        plate([[-.37,11.92],[.58,11.06],[2.15,9.24],[3.54,7.06],[4.56,5.69],[5.68,4.98],[6.72,4.87],[7.28,0],[6.21,0],[5.63,1.56],[4.81,3.12],[3.79,4.36],[2.65,5.26],[1.08,5.94],[-.33,6.07]],0,.12,vermilion);
        rivets([2.26,5.62],[2.26,8.91],10);
        rivets([6.29,.25],[6.29,4.74],14);
        contact(6.5,0,1.57,.28,2.56);
        frame(3.48,-s*4.02,-s*1.11);
        plate([[-.54,0],[.17,4.91],[1.66,4.34],[1.32,3.6],[.98,2.62],[.67,1.4],[.61,0]],0,.12,vermilion);
        contact(0,0,1.35,.24,2.6);
      }
      break;
    }
    default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.63});
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(x,g.base,z);
  mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  geo.addEventListener('dispose',()=>mat.dispose());
}
