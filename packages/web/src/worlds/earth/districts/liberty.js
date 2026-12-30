// Richard Morris Hunt's granite pedestal and eleven-point Fort Wood.
// Layers based on NPS dimensions and the visible gallery and quoins in
// the harbour elevation. Individual joints and coves are approximations.
// https://www.nps.gov/stli/learn/historyculture/places_pedestal.htm
import {box as solid} from '../../../mechanics/climb/solids.js';
import {libertyFigure} from './libertyFigure.js';
import {fortWood} from './fortWood.js';
import {fort,fortWall,fortDistance} from './fortPlan.js';
export {fort,fortWall,fortDistance};

export function liberty({x,z},ground,{parent,box,quad,tri},store,offset){
  // New Jersey 2014 lidar. Opposite faces of the pedestal at several
  // heights agree to half a degree. Local +Z faces the harbor.
  const {yaw,terrace,entry}=fort,base=ground(x,z),C=Math.cos(yaw),S=Math.sin(yaw);
  const cream='#e2d1b8',stone='#bcae9e',shade='#857970',dark='#554e4e';
  const tones=['#bdb1a0','#afa293','#c7b9a7','#b5ab9e','#cebeab','#bfb0a2'];
  const p=(a,h,b,t=yaw)=>[x+a*Math.cos(t)+b*Math.sin(t),base+h,z+b*Math.cos(t)-a*Math.sin(t)];
  const step=(r,h,d)=>{
    if(store)store.add(solid(offset.x+x,offset.z+z,r,d,yaw,-Infinity,offset.y+base+h,'wall',{material:'stone'}));
  };
  const ring=(a,h,b,w,r,d,c,t=yaw)=>box(...p(a,h,b,t),w,r,d,t,c);
  // NPS Liberty Island CLI (2025), site plan p.10 and figs. 31, 33.
  // Fit the South Lawn edge to the fort nose and flanking bastions.
  // Keep the viewing walk outside the fence. Stop short of the postern path.
  // Heights and bay spacing estimated from OCLP 2019 photographs.
  const lawn=[[-28.9,69.05],[.07,80],[19.95,79.4]];
  const width=6.1,steel='#787e7b',iron='#414744';
  // Offset the two runs to a common miter at the change of direction.
  const sea=lawn.map(([u,v],i)=>{
    const [du,dv]=[[-.354,.935],[-.168,1.006],[.03,1]][i];
    return [u+du*width,v+dv*width];
  });
  const onGrade=([u,v])=>{
    const [a,,b]=p(u,0,v);
    return [a,ground(a,b),b];
  };
  const mix=([a,b],[c,d],t)=>[a+(c-a)*t,b+(d-b)*t];
  for(let side=0;side<2;side++){
    const row=t=>[lawn,sea].map(line=>onGrade(mix(line[side],line[side+1],t)));
    const count=Math.ceil(Math.hypot(sea[side+1][0]-sea[side][0],sea[side+1][1]-sea[side][1])/2.35);
    let left=row(0);
    for(let j=0;j<count;j++){
      const right=row((j+1)/count);
      // Follow the existing walking grade across the promenade.
      const top=([[a,,b],[c,,d]],t)=>{
        const u=a+(c-a)*t,v=b+(d-b)*t;
        return [u,ground(u,v)+.035,v];
      };
      const seams=[0,.08,.36,.64,.92,1];
      for(let n=1;n<seams.length;n++){
        const lo=seams[n-1],hi=seams[n];
        quad(top(left,lo),top(left,hi),top(right,hi),top(right,lo),
          n===1||n===5?'#935f50':'#ac7966');
      }
      for(let k=0;k<2;k++){
        const [a,h,b]=left[k],[c,r,d]=right[k],dx=c-a,dz=d-b;
        const span=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx),y=(h+r)/2;
        const member=(rise,height,depth,color,length=span,t=.5)=>
          box(a+dx*t,y+rise,b+dz*t,length,height,depth,angle,color);
        const sill=k ? .17:.46,head=k?1.15:1.21,metal=k?iron:steel;
        member(sill/2-.14,sill+.16,k ? .34:.43,k?shade:'#834d3e');
        member(sill-.06,.12,k ? .38:.51,k?stone:cream);
        if(!k)for(let course=1;course<4;course++)
          member(.08*course,.012,.436,'#ae8270');
        member(head,.052,.055,metal,span+.04);
        member(sill+.06,.03,.032,metal);
        if(k)member(.92,.048,.05,metal);
        const post=t=>member((head+sill)/2,head-sill,.054,metal,.054,t);
        post(0);
        if(j===count-1)post(1);
        for(let wire=1;wire<12;wire++)
          member((head+sill)/2,.98*(head-sill),.009,metal,.009,wire/12);
        for(let wire=1;wire<5;wire++)
          member(sill+(head-sill)*wire/5,.009,.009,metal);
        if(store)store.add(solid(offset.x+(a+c)/2,offset.z+(b+d)/2,span/2,
          k ? .19:.255,angle,offset.y+y-.22,offset.y+y+head+.026,'wall'));
      }
      left=right;
    }
  }
  // NPS Liberty Island CLI 2025, site plan p10, fig 33. Continue the
  // perimeter toward the east pier, then the Wing Walk to screening.
  // Paired estimated edge stations in fort metres, tied to the old seam.
  // https://irma.nps.gov/DataStore/FileSource/Get/2188771
  // OpenFreeMap z14 4822/6161 paving 172301883 and path 329654720.
  // Keep the pier branch beyond the diagonal return open. A short fan
  // turns the inner corner without a transverse lip across the path.
  const walk=[
    [lawn[2],sea[2]],
    [[23.3,78.6],[23.6,85.35]],
    [[26.6,78.6],[27.1,85.16]],
    [[37.3,73.7],[36.1,84.7]],
    [[65.2,46.5],[70.2,50.3]],
    [[92.4,10.3],[99.7,12.4]],
    [[93.4,-3],[100.34,-3]],
    [[93.4,-3],[93.4,-12.1]],
    [[66,-30.4],[66,-39.95]],
    // Forecourt meets the mapped outside face of 8887585600.
    [[63.6,-30.4],[63.6,-42.4]],
    [[61.2,-32.8],[61.2,-44.9]],
    [[48.8,-45.2],[53.35,-52.15]],
    [[42.3,-51.7],[46.8,-58.6]]
  ];
  for(let i=1;i<walk.length;i++){
    const prev=walk[i-1],next=walk[i];
    const span=k=>Math.hypot(next[k][0]-prev[k][0],next[k][1]-prev[k][1]);
    const n=Math.ceil(Math.max(span(0),span(1))/2.3);
    const row=t=>{
      const a=mix(prev[0],next[0],t),b=mix(prev[1],next[1],t);
      return [0,.08,.36,.64,.92,1].map(f=>{
        const [u,h,v]=onGrade(mix(a,b,f));
        return [u,h+.035,v];
      });
    };
    let A=row(0);
    for(let j=1;j<=n;j++){
      const B=row(j/n);
      for(let t=0;t<5;t++){
        const hue=t===0||t===4?'#935f50':'#ac7966';
        if(i===7&&t===0)tri(A[t],A[t+1],B[t+1],hue);
        else quad(A[t],A[t+1],B[t+1],B[t],hue);
      }
      // Leave the locker and screening frontages free of fence.
      // The pier intersects the seaward run. The last leg turns inland.
      for(const k of [0,5]){
        if((k&&i>=6)||(!k&&(i===7||i>=9)))continue;
        const [u,h,v]=A[k],[a,r,b]=B[k],w=Math.hypot(a-u,b-v);
        const theta=-Math.atan2(b-v,a-u),X=(u+a)/2,Z=(v+b)/2,Y=(h+r)/2;
        const cap=k ? .135:.425,head=k?1.115:1.175,metal=k?iron:steel;
        const bar=(bottom,top,depth,color)=>{
          box(X,Y+(bottom+top)/2,Z,w,top-bottom,depth,theta,color);
        };
        bar(-.20,cap-.12,k ? .34:.43,k?shade:'#834d3e');
        bar(cap-.12,cap,k ? .38:.51,k?stone:cream);
        bar(head-.026,head+.026,.055,metal);
        bar(cap+.045,cap+.075,.032,metal);
        if(k)bar(.86,.91,.05,metal);
        for(let m=1;m<5;m++){
          const y=cap+(head-cap)*m/5;
          bar(y-.005,y+.005,.01,metal);
        }
        box(a,r+(cap+head)/2,b,.054,head-cap,.054,theta,metal);
        if(store){
          const add=(half,lo,hi,material)=>store.add(solid(offset.x+X,offset.z+Z,w/2,half,
            theta,offset.y+Y+lo,offset.y+Y+hi,'wall',{material}));
          add(k ? .19:.255,-.20,cap,'stone');
          add(.028,cap,head+.026,'metal');
        }
      }
      A=B;
    }
  }
  // Alternating salient and re-entrant angles. Give each face its own
  // masonry panels, dressed coping and continuous walking surface.
  const lobby=store&&fortWood({parent,store,offset,ground,p,tri,yaw,base});
  const star=fortWall.map(([u,v])=>p(u,terrace,v));
  for(let i=0;i<star.length;i++){
    const a=star[i],b=star[(i+1)%star.length];
    if(lobby)lobby.deck(a,b);
    else tri(p(0,terrace,0),a,b,'#c4b6a3');
    // The lobby owns this whole short return, including both masonry jambs,
    // the sliding panels and the glazing above. Never span it with a wall.
    if(lobby&&fortWall[i][1]===-entry&&fortWall[(i+1)%star.length][1]===-entry)continue;
    const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
    const point=(u,h,v)=>[a[0]+(dx*u-dz*v)/w,base+h,a[2]+(dz*u+dx*v)/w];
    const band=(h,k,r,color)=>quad(point(0,h,r),point(w,h,r),point(w,k,r),point(0,k,r),color);
    band(-5,terrace,0,shade);
    for(let j=0;j<18;j++){
      const h=terrace-(18-j)*.45;
      for(let f=j%2?-.5:0;f<8;f++){
        const u=w*Math.max(0,f)/8+.02,v=w*Math.min(f+1,8)/8-.02;
        quad(point(u,h,.03),point(v,h,.03),point(v,h+.418,.03),point(u,h+.418,.03),tones[(i+f*2+j*5+3)%6]);
      }
    }
    for(const [h,r,d,c] of [[terrace+.02,.38,.62,cream],[terrace+.56,.75,.4,stone],[terrace+1,.14,.58,cream]])
      box(...point(w/2,h,0),w+.21,r,d,Math.atan2(-dz,dx),c);
    if(store){
      const [u,,v]=point(w/2,0,0);
      store.add(solid(offset.x+u,offset.z+v,w*.5,.26,-Math.atan2(dz,dx),-Infinity,offset.y+base+terrace+1.07,'wall'));
    }
  }
  if(store)store.add(solid(offset.x+x,offset.z+z,53,53,0,-Infinity,base+offset.y+terrace,'roof',{
    footprint:(u,v)=>{
      if(lobby.voidAt(u-offset.x,v-offset.z))return false;
      const dx=u-offset.x-x,dz=v-offset.z-z;
      return fortDistance(dx*C-dz*S,dx*S+dz*C)===0;
    }
  }));
  // Lidar plateaus ~12.1, 16.05 and 19.1 m relative to ~4.35 m at the
  // entrance. The two lowest stages have rectangular, not square, plans.
  const levels=[[terrace-.08,11.7,20.2,20,22.5,22.3],[11.68,14.75,13,12.7,14.8,14.5],
    [14.7,27.6,11.65,9.13],[27.5,31,9.01,8.8],[31,37.6,7.42,7.42],[37.6,40.7,8.87,9.43],
    [40.7,44.53,7.73,7.51],[44.5,46.94,6.68,6.68]];
  for(const [,hi,r,,d=r] of levels)step(r,hi,d);
  for(let face=0;face<4;face++){
    const t=yaw+face*Math.PI/2,pt=(u,h,v)=>p(u,h,v,t);
    const block=(a,h,d,w,k,q,c)=>ring(a,h,d,w,k,q,c,t);
    for(const [lo,hi,rx,sx,rz=rx,sz=sx] of levels){
      const [r,s,d0,d1]=face%2?[rz,sz,rx,sx]:[rx,sx,rz,sz];
      const rows=Math.ceil((hi-lo)/.67),cols=Math.ceil(r*.85);
      const corner=(i,j)=>{const f=j/rows,d=r+(s-r)*f;return pt(d*(2*i/cols-1),lo+(hi-lo)*f,d0+(d1-d0)*f)};
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const c=lo===31?shade:lo===44.5?'#749d91':tones[(j*31+i*5+Math.floor(lo))%6];
        quad(corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1),c);
      }
      for(let j=1;j<rows;j++){
        // Shallow bed joints only need the visible face.
        const f=j/rows,w=r+(s-r)*f,d=d0+(d1-d0)*f+.016,y=lo+(hi-lo)*f;
        quad(pt(-w,y-.016,d),pt(w,y-.016,d),pt(w,y+.016,d),pt(-w,y+.016,d),shade);
      }
    }
    for(const [h,r,k,c] of [[26.7,9.63,.44,shade],[27.25,9.87,.65,cream],[30.6,9.15,.27,cream],[37.63,8.96,.64,shade],[38,9.25,.33,cream],[39.6,9.66,.33,stone],[40.12,9.67,.38,cream],[44.2,7.67,.53,cream]]){
      block(0,h,r-.35,2*r,k,.7,c);
    }
    // Four deeply fluted piers and three shaded openings on every face.
    for(let j=-1;j<=1;j++){
      block(j*3.04,34.25,7.49,2.38,5.91,.2,'#686164');
      block(j*3.04,32.61,7.65,1.03,1.42,.14,dark);
      block(j*3.04,32.65,7.77,.79,1.18,.14,'#738289');
      block(j*3.04,32.63,7.85,.08,1.23,.1,stone);
      block(j*3.04,32.63,7.85,.92,.08,.1,stone);
    }
    for(const a of [-4.56,-1.52,1.52,4.56]){
      block(a,34.22,8.02,1.03,6.33,1.44,stone);
      for(let j=-2;j<=2;j++)block(a+j*.19,34.22,8.76,.116,5.71,.12,cream);
      for(const h of [31.21,37.28])block(a,h,8.14,1.38,.41,1.47,cream);
    }
    for(const s of [-1,1]){
      for(let j=0;j<13;j++)block(s*6.92,31.12+j*.504,8,3.53,.459,1.64,tones[(j*7+4)%6]);
      block(s*6.72,40.9,9,4.87,1.16,.71,stone);
      block(s*6.72,41.55,9.07,5.03,.18,.81,cream);
    }
    block(0,41.22,9.04,8.96,.1,.11,dark);
    for(let j=-11;j<=11;j++)block(j*.39,40.77,9.04,.061,.92,.072,dark);
    block(0,41.69,7.78,1.69,2.3,.17,dark);
    // Lower entry and deep triangular pediment.
    block(0,18.21,11.35,3.83,7.3,.82,dark);
    for(const s of [-1,1])block(2.29*s,18.39,11.47,.76,7.58,.92,cream);
    block(0,22.2,11.47,6.46,.55,1.51,stone);
    tri(pt(-3.33,22.46,12.14),pt(3.33,22.46,12.14),pt(0,24.15,12.14),cream);
    tri(pt(-2.58,22.59,12.17),pt(2.58,22.59,12.17),pt(0,23.82,12.17),shade);
  }
  for(const [lo,hi,r,,d=r] of levels)ring(0,hi-.16,0,2*r,.32,2*d,lo===44.5?'#719b8a':stone);
  libertyFigure(parent,x,base+46.94,z,yaw);
}
