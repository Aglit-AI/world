import {koretRamp} from './koretApproachDetail.js';
import {stacksTerrace} from './stacksTerrace.js';
import {doeNorth} from './doeNorth.js';
import {corySteps,onCorySteps} from './corySteps.js';
import {hallApproaches} from './fittedHall.js';
import {winding} from './shops.js';
import {box as obstacle,createStore} from '../../../mechanics/climb/solids.js';

// Width of the flight, upper apron, step count, tread depth, landing lift.
// The survey includes terrain, but it doesn't resolve individual stone courses.
const plan={
  // McLaughlin east steps and flanking column bases. Estimated from
  // Berkeley Engineering's Facilities east view. F2 accessible entry
  // remains on the north O'Brien Breezeway, not this ceremonial flight.
  mclaughlin:[4.45,1.86,6,.33,1.16],
  doe:[13.4,4.6,9,.42,.98],wheeler:[30,2.75,9,.49,1.02],
  sproul:[18.5,3.25,12,.52,1.68],bancroft:[6,2.3,6,.42,.66],
  south:[5.1,3.9,12,.39,2.12]
};
export function entranceSteps(list,ground,city,offset,group,box,quad,brass,signs,compact){
  const routes=[],store=offset&&(city.userData.climb??=createStore());
  let terrace;
  if(list.some(b=>b.steps?.stacksTerrace)){
    group(-99,-70);
    terrace=stacksTerrace({box,quad,ground,city,store,offset,brass});
  }
  for(const b of list){
    const spec=b.name==='McLaughlin Hall'&&b.rim[0].length===9?
      ['mclaughlin',5,7]:b.styleInfo?.spec;
    if(!spec||!plan[spec[0]])continue;
    const [kind,start,end]=spec,[width,apron,count,depth,lift]=plan[kind];
    const r=b.rim[0],[x,z]=r[start],[a,c]=r[end%r.length],length=Math.hypot(a-x,c-z);
    const sign=winding(r),nx=sign*(c-z)/length,nz=sign*(x-a)/length;
    const mx=(a+x)/2,mz=(c+z)/2,angle=Math.atan2(nx,nz),half=width/2;
    const X=(u,v)=>mx+nz*u+nx*v,Z=(u,v)=>mz-nx*u+nz*v;
    const grade=(u,v)=>ground(X(u,v),Z(u,v));
    const landing=grade(0,0)+lift;
    b.landing=landing;
    // Retain the threshold even before this facade streams in. These are
    // modeled portal centers, not measurements of real accessible entrances.
    b.entry={id:'cal-'+kind+'-main',x:mx,z:mz,normal:angle,approach:Math.max(7,apron+count*depth+2),
      side:'Entrance',evidence:'modeled facade',primary:true};
    group(mx,mz);
    const doe=kind==='doe',pale='#ede1c9';
    const stone=kind==='south'?'#c39772':'#c2b8aa',metal=doe?'#416b60':'#364449';
    function slab(u,v,y,w,h,d,color,solid=false){
      box(X(u,v),y,Z(u,v),w,h,d,angle,color);
      if(solid&&store)store.add(obstacle(offset.x+X(u,v),offset.z+Z(u,v),w/2,d/2,angle,-Infinity,offset.y+y+h/2));
    }
    function lantern(u,v,y){
      slab(u,v,y+.2,.53,.4,.53,metal);
      slab(u,v,y+1.43,.15,2.52,.15,metal,true);
      slab(u,v,y+2.59,.55,.14,.55,metal);
      slab(u,v,y+2.97,.46,.64,.46,brass);
      slab(u,v,y+3.36,.66,.14,.66,metal);
      slab(u,v,y+3.5,.26,.19,.26,metal);
    }
    // South Hall has two flights parallel to the facade, meeting at a balcony.
    const split=kind==='south',run=count*depth;
    const far=split?half+run:apron+run;
    const bottom=split?Math.max(grade(-far,apron*.5),grade(far,apron*.5)):
      Math.max(grade(-half,far),grade(0,far),grade(half,far));
    const rise=(landing-bottom-.04)/count;
    if(doe){
      const wing=doeNorth({X,Z,grade,landing,half,apron,run,slab,quad,lantern,city,store,offset,angle});
      routes.push({mx,mz,nx,nz,half,apron,run,depth,landing,rise,split,wing});
      continue;
    }
    slab(0,apron/2,landing-1.67,width,3.06,apron,stone);
    slab(0,apron/2,landing-.07,width+.04,.14,apron,pale);
    for(let k=0;k<count;k++){
      const v=(k+.5)*depth,y=landing-rise*(k+1);
      if(split){
        for(const side of [-1,1]){
          slab(side*(half+v),apron*.5,y-1.45,depth,2.7,apron,stone);
          slab(side*(half+v),apron*.5,y-.05,depth+.014,.1,apron,pale);
          slab(side*(half+v),apron,y-.74,depth,2.58,.32,stone,true);
          slab(side*(half+v),apron,y+.58,depth,.1,.42,pale);
        }
      }else{
        slab(0,apron+v,y-1.486,width,2.828,depth,stone);
        slab(0,apron+v,y-.036,width,.072,depth+.012,k%2?'#ded4c5':'#e6daca');
        slab(0,apron+v+depth/2,y-.026,width,.074,.053,pale);
        for(const side of [-1,1]){
          const u=side*(half+.22);
          slab(u,apron+v,y-1,.46,2.29,depth,stone,true);
          slab(u,apron+v,y+.185,.52,.08,depth,pale);
          if(kind==='bancroft'){
            if(k%3===0)slab(u,apron+v,y+.6,.076,.98,.076,metal);

          }
        }
      }
    }
    if(kind==='bancroft'){
      for(const side of [-1,1])lantern(side*(half+.94),far+.7,grade(side*(half+.94),far+.7));
      for(let j=0;j<count;j+=3)slab(0,apron+j*depth,landing+.42-rise*j,.077,1.06,.077,metal);
      for(const side of [-1,1]){
        const u=side*(half+.22);
        const corners=(v,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([du,dy])=>
          [X(u+du*.05,v),h+dy*.05,Z(u+du*.05,v)]);
        const upper=corners(apron,landing+.99),lower=corners(far,bottom+1.03);
        for(let j=0;j<4;j++){
          const k=(j+1)%4;
          quad(upper[j],lower[j],lower[k],upper[k],metal);
        }
        slab(u,far,bottom+.54,.076,1.05,.076,metal);
      }
    }
    if(kind==='bancroft'){
      for(let j=0;j<count;j++){
        const v=apron+j*depth,h=landing+.95-j*rise;
        if(store)store.add(obstacle(offset.x+X(0,v+depth/2),offset.z+Z(0,v+depth/2),
          .047,depth/2,angle,offset.y+h-rise-1.1,offset.y+h,'smooth',{noGrip:true}));
        quad([X(-.047,v),h,Z(-.047,v)],[X(.047,v),h,Z(.047,v)],
          [X(.047,v+depth),h-rise,Z(.047,v+depth)],[X(-.047,v+depth),h-rise,Z(-.047,v+depth)],metal);
      }
    }
    if(split){
      for(let j=-6;j<=6;j++)slab(j*.38,apron,landing+.46,.14,.92,.2,stone);
      slab(0,apron,landing+.96,width,.21,.44,pale,true);
    }else for(const side of [-1,1]){
      // The rising east ramp meets the apron flush from the south.
      if(kind==='bancroft'&&side===-1)continue;
      if(kind==='mclaughlin')continue; // fitted to both column seats below
      const u=side*(half+.23);
      slab(u,apron/2,landing-1,.58,2.5,apron,stone,true);
      slab(u,apron/2,landing+.32,.7,.15,apron,pale);
      if(kind==='bancroft')lantern(u,apron-.45,landing+.4);
    }
    let eastCourt;
    if(kind==='wheeler'){
      // South flight, QA 2a4c6d0e39. Its level bottom course clears the
      // east end but stands .48 m above the centre and 1.04 m above the
      // west lawn. Estimated stone apron, tied into the existing terrain.
      // Keep all nine treads, the landing and the surveyed facade fixed.
      const cols=30,rows=8,runout=4,foot=landing-count*rise;
      const grid=Array.from({length:cols+1},(_,i)=>{
        const u=width*(i/cols-.5);
        return Array.from({length:rows+1},(_,j)=>{
          const t=j/rows,v=far+t*runout;
          const y=foot+t*(grade(u,v)-foot);
          return [X(u,v),y,Z(u,v)];
        });
      });
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const a=grid[i],b=grid[i+1];
        quad(a[j],a[j+1],b[j+1],b[j],(i+j)%2?'#d7cdbd':'#dcd2c2');
      }
      for(const i of [0,cols]){
        const u=i?half:-half,edge=grid[i];
        const toe=j=>[edge[j][0],grade(u,far+j*runout/rows),edge[j][2]];
        for(let j=0;j<rows;j++){
          const a=i?j:j+1,b=i?j+1:j;
          quad(edge[a],edge[b],toe(b),toe(a),stone);
        }
      }
      // Use the a-c diagonal from district.quad for both foot and terrain
      // queries. The existing onSteps mask also removes grass on this apron.
      eastCourt=(across,v)=>{
        if(Math.abs(across)>half||v<far||v>far+runout)return;
        const x=(across+half)*cols/width,z=(v-far)*rows/runout;
        const i=Math.min(cols-1,Math.floor(x)),j=Math.min(rows-1,Math.floor(z));
        const p=x-i,q=z-j,a=grid[i],b=grid[i+1];
        return a[j][1]*(1-Math.max(p,q))+a[j+1][1]*Math.max(0,q-p)
          +b[j+1][1]*Math.min(p,q)+b[j][1]*Math.max(0,p-q);
      };
    }
    if(kind==='mclaughlin'){
      // East elevation (Berkeley Engineering, July 2020). The fluted
      // shafts stand outside the stair cheeks. Seat both bases on stone
      // rather than leaving the outer portions suspended over the slope.
      for(const side of [-1,1]){
        const inner=half+.02,outer=3.68,u=side*(inner+outer)/2;
        const foot=Math.min(landing-.35,grade(u,0),grade(u,apron),
          grade(side*outer,0),grade(side*outer,apron))-.24;
        slab(u,apron/2,(foot+landing)/2,outer-inner,landing-foot,apron,stone);
        // Cut the apron cheek at the plinth instead of passing its
        // coping through the first 40 cm of the limestone base.
        const cheek=(a,b,start,end)=>{
          const d=side*(a+b)/2,p=(start+end)/2;
          slab(d,p,landing+.125,b-a,.25,end-start,stone);
          slab(d,p,landing+.3225,b-a,.145,end-start,pale);
          if(store)store.add(obstacle(offset.x+X(d,p),offset.z+Z(d,p),
            (b-a)/2,(end-start)/2,angle,offset.y+foot,offset.y+landing+.395));
        };
        cheek(inner,2.43,0,1.38);
        cheek(inner,half+.58,1.38,apron);
        if(store)store.add(obstacle(offset.x+X(u,apron/2),offset.z+Z(u,apron/2),
          (outer-inner)/2,apron/2,angle,offset.y+foot,offset.y+landing));
        if(store)store.add(obstacle(offset.x+X(side*3.02,.79),offset.z+Z(side*3.02,.79),
          .59,.59,angle,offset.y+foot,offset.y+landing+7.8));
      }
      // A compact upright tree in the soil pocket south of the portico.
      // Its root is independent of the stair lift and of the downhill
      // planting strip around the corner. Retain the full landing width.
      const U=-5.25,V=1.27,soil=grade(U,V);
      const ring=(k,r,h)=>{
        const a=k*Math.PI/5,drift=1+.08*Math.sin(3*a+h);
        const u=U+r*drift*Math.cos(a),v=V+.84*r*drift*Math.sin(a);
        return [X(u,v),soil+h,Z(u,v)];
      };
      const shell=(lo,r,hi,R,tones)=>{
        for(let i=0;i<10;i++)quad(ring(i,r,lo),ring(i,R,hi),
          ring(i+1,R,hi),ring(i+1,r,lo),tones[i%tones.length]);
      };
      shell(-.19,.17,.23,.093,['#67513c','#604932','#786148']);
      shell(.23,.093,2.31,.056,['#715641','#5c4937','#827057']);
      shell(.92,.04,1.5,.88,['#415339','#495939']);
      shell(1.5,.88,2.43,.8,['#536d40','#5e7444','#495f38']);
      shell(2.43,.8,3.19,.54,['#617944','#60723a','#738849']);
      shell(3.19,.54,3.62,.018,['#899951','#758744']);
      for(let i=0;i<5;i++)quad(ring(2*i,.018,3.62),ring(0,0,3.635),
        ring(2*i+2,.018,3.62),ring(2*i+1,.018,3.62),'#81904b');
      if(store)store.add(obstacle(offset.x+X(U,V),offset.z+Z(U,V),.15,.15,angle,
        offset.y+soil-.19,offset.y+soil+2.31));
      // Keep all six courses on their original axes. The outer two
      // granite margins return to grade, with a flush far-edge transition.
      const edge=half+.43;
      const lanes=[-edge,-half,-width/3,-width/6,0,width/6,width/3,half,edge];
      const grid=lanes.map((u,i)=>Array.from({length:10},(_,j)=>{
        const v=far+j*.6,h=grade(u,v);
        const blend=Math.max(0,1-j/3);
        const lift=(i===0||i===8||j===9) ? .003 : blend*Math.max(0,bottom+.04-h)+.025*(1-blend);
        return [X(u,v),h+lift,Z(u,v)];
      }));
      for(let i=0;i<8;i++)for(let j=0;j<9;j++){
        const a=grid[i],b=grid[i+1],trim=i===0||i===7||j===8;
        const tone=trim?(j%2?'#938c82':'#8c877e'):(i+j)%2?'#d6cfc1':'#a37867';
        quad(a[j],a[j+1],b[j+1],b[j],tone);
      }
      eastCourt=(across,v)=>{
        if(Math.abs(across)>edge||v<far||v>far+5.4)return;
        let i=0;
        while(i<7&&across>lanes[i+1])i++;
        const t=(v-far)/.6,j=Math.min(8,Math.floor(t));
        const p=(across-lanes[i])/(lanes[i+1]-lanes[i]),q=t-j,a=grid[i],b=grid[i+1];
        return a[j][1]*(1-Math.max(p,q))+a[j+1][1]*Math.max(0,q-p)
          +b[j+1][1]*Math.min(p,q)+b[j][1]*Math.max(0,p-q);
      };
    }
    const ramp=kind==='bancroft'?koretRamp(length,landing,grade):null;
    routes.push({mx,mz,nx,nz,half,apron,run,depth,landing,rise,split,ramp,kind,eastCourt});
  }
  const cory=list.some(b=>b.name==='Cory Hall')?corySteps(ground,group,box,quad):null;
  const hall=list.some(b=>b.name==='Evans Hall')?hallApproaches(ground,group,box,quad,store,offset,signs,compact):null;
  return (x,z,y,treads)=>{
    const patio=terrace?.(x,z,treads);
    // Keep the full outline for planting masks. During play use the
    // height-limited climb contacts, never an unconditional overhead deck.
    if(patio!=null)return store&&y!==-1000?y:patio;
    if(cory&&onCorySteps(x,z))return cory(x,z,treads);
    if(hall)y=hall(x,z,y,treads);
    for(const s of routes){
      const dx=x-s.mx,dz=z-s.mz;
      const extent=s.wing||s.ramp?33:22;
      if(Math.abs(dx)>extent||Math.abs(dz)>extent)continue;
      const across=dx*s.nz-dz*s.nx,u=Math.abs(across),v=dx*s.nx+dz*s.nz;
      const ramp=s.ramp?.surface(across,v);
      if(ramp!=null)return ramp;
      if(s.wing)return s.wing(across,v,y,treads);
      // Include the complete rendered court in the planting mask too.
      if(s.eastCourt){
        // Only the planting query uses the sentinel. Keep generated
        // stems out of the new crown and the existing portico masonry.
        if(s.kind==='mclaughlin'&&y===-1000&&((across+5.25)**2+(v-1.27)**2<1.65**2||
          (v>=0&&v<=s.apron+s.run&&u<=(v<s.apron?3.68:s.half+.5))))return s.landing;
        const h=s.eastCourt(across,v);
        if(h!=null)return h;
      }
      if(v<0||u>s.half+(s.split?s.run:0)||v>s.apron+(s.split?0:s.run))continue;
      const k=Math.max(0,(s.split?u-s.half:v-s.apron)/s.depth);
      return Math.max(y,s.landing-s.rise*(treads?Math.ceil(k):k));
    }
    return y;
  };
}
