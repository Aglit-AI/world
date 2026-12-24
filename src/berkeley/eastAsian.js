// C.V. Starr East Asian Library. South elevation and close-ups of the bronze
// screens and east entry: www.ruthchek.com/projects/uc-berkeley-cv-starr-east-asian-library
// Use one static batch with the rest of campus, including the grille linework.
const deck=-3.48,half=5.7,landing=3.7,tread=.35,riser=.153,count=14;
const foot=landing+tread*count,toe=deck-count*riser;
const eastLength=Math.hypot(7.6,26);
const along=-7.6/eastLength,across=-26/eastLength;
const centerX=-188.8-.49*7.6,centerZ=-159.4-.49*26;

// Match the surveyed east face. Feet land on the exact treads while the
// controller climbs a continuous incline, as on the west Campanile steps.
export function eastAsianSurface(x,z,y,treads=false){
  if(x< -195||x> -179||z< -183||z> -164)return y;
  const dx=x-centerX,dz=z-centerZ;
  const sideways=Math.abs(dx*along+dz*across),out=dz*along-dx*across;
  if(sideways>half+.22||out<-.2||out>foot+1.1)return y;
  const step=Math.max(0,Math.min(count,(out-landing)/tread));
  const top=out>foot?toe:deck-riser*(treads?Math.ceil(step):Math.min(count,step));
  const amount=Math.min(1,(foot+1.1-out)/1.1,(half+.22-sideways)/.22);
  return y+Math.max(0,top-y)*amount;
}

// Build a full-depth stair from the same constants used for contact. The
// apron follows the hillside at the toe, keeping the outer edge flush.
function approach(t,block,point,ground,quad){
  const light='#eadbc3',concrete='#c7bcaa',dark='#857761',steel='#6a7478';
  const depth=3.5;
  block(t,deck-depth/2,2*half,depth,landing+.1,landing/2-.05,concrete);
  for(let j=0;j<count;j++){
    const y=deck-(j+1)*riser,run=landing+(j+.5)*tread;
    block(t,y-depth/2,2*half,depth,tread,run,j%2?'#d9cfbf':'#d5caba');
    block(t,y-.017,2*half,.054,.065,run+tread*.5-.015,light);
    for(const side of [-1,1])block(t+side*(half-.12),y+.045,.24,.18,tread,run,dark);
  }
  for(let k=-2;k<=2;k++)block(t+k*2.12,deck+.005,.019,.015,landing,landing/2,dark);
  const outer=s=>{
    const [x,,z]=point(t+s,0,foot+1.1);
    return [x,ground(x,z)+.08,z];
  };
  for(let j=0;j<8;j++){
    const a=-half+j*half/4,b=a+half/4;
    quad(point(t+a,toe,foot),outer(a),outer(b),point(t+b,toe,foot),concrete);
  }
  // Steel handrails return horizontally at either end. A rectangular
  // section gives each long inclined grip a highlight and a shaded side.
  for(const s of [-5.24,-1.95,1.95,5.24]){
    const d=t+s;
    for(const k of [0,4,9,count]){
      const y=deck-k*riser;
      block(d,y+.45,.073,1,.073,landing+k*tread,steel);
    }
    const near=deck+.94,far=toe+.94;
    block(d,near,.082,.082,.63,landing-.315,steel);
    block(d,far,.082,.082,.42,foot+.21,steel);
    const corners=(out,y)=>[point(d-.045,y+.045,out),point(d+.045,y+.045,out),
      point(d+.045,y-.045,out),point(d-.045,y-.045,out)];
    const a=corners(landing,near),b=corners(foot,far);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(a[j],b[j],b[k],a[k],j?'#667073':'#e0ddd0');
    }
  }
  for(const side of [-1,1]){
    const d=t+side*(half+.27);
    block(d,deck-1.29,.55,4.13,landing+.62,landing/2+.21,'#aea395');
    block(d,deck+.81,.62,.095,landing+.68,landing/2+.21,light);
  }
}

export function eastAsian(b,{i,ring,sign,ground,box,quad,signs}){
  if(ring!==b.rim[0]||ring.length!==9)return false;
  // Four elevations, each composed of one or more collinear survey edges.
  const end=({0:3,3:4,4:7,7:0})[i];
  if(end===undefined)return true;
  const [x,z]=ring[i],[a,c]=ring[end],length=Math.hypot(a-x,c-z);
  const u=(a-x)/length,v=(c-z)/length,nx=sign*v,nz=-sign*u,yaw=-Math.atan2(v,u);
  const point=(t,h,out)=>[x+u*t+nx*out,h,z+v*t+nz*out];
  const block=(t,y,w,h,d,out,color)=>box(...point(t,y,out),w,h,d,yaw,color);
  const east=i===4,south=i===3,top=b.eave;
  const stone='#e5dfd2',joint='#aca498',rim='#4a3832',bronze='#b78649',gold='#e3b875';
  // An uninterrupted dark roof lip and a grid of honed stone panels.
  block(length/2,top-.07,length+.64,.24,.78,.24,rim);
  block(length/2,top-.26,length,.09,.35,.14,'#896042');
  block(length/2,top-6.35,length,12.05,.28,.08,stone);
  const bays=Math.round(length/2.42);
  for(let k=1;k<bays;k++)block(length*k/bays,top-6.35,.034,12.02,.05,.23,joint);
  for(let k=1;k<=4;k++)block(length/2,top-.34-3*k,length,.04,.05,.23,joint);
  block(length/2,top-12.65,length,.53,.48,.13,'#897e70');

  function screen(start,width,base,count){
    const cap=top-.34,mid=base+(cap-base)*.5,w=width/count;
    // Flat ribbons avoid hundreds of tiny shadow-casting solids. The lower
    // tracery changes direction at each joint, the upper rails stay straight.
    function bar(t,y,s,h,thick,tint,depth){
      const scale=thick*.5/Math.hypot(s-t,h-y),dx=(y-h)*scale,dy=(s-t)*scale;
      quad(point(t-dx,y-dy,depth),point(s-dx,h-dy,depth),
           point(s+dx,h+dy,depth),point(t+dx,y+dy,depth),tint);
    }
    block(start+width/2,mid,width+.22,cap-base+.12,.33,.41,'#493728');
    for(const y of [base,mid,cap])block(start+width/2,y,width+.26,.17,.47,.6,bronze);
    for(let k=0;k<=count;k++){
      const left=start+k*w;
      block(left,mid,.133,cap-base,.36,.67,k%3?bronze:gold);
      if(k===count)break;
      const center=left+w*.5;
      for(let j=0;j<2;j++){
        const cy=base+(j+.5)*(mid-base);
        block(center,cy,w-.08,mid-base-.17,.07,.59,j?'#314357':'#3f474c');
        block(center,cy+.1,w-.08,.25,.04,.65,'#815633');
        block(center,cy-.77,w-.08,.085,.04,.65,'#cea067');
      }
      for(let j=1;j<7;j++){
        const t=left+w*j/7;
        bar(t,mid,t,cap,.063,j%2?gold:bronze,.72);
        const y=mid+(cap-mid)*(.2+.2*((j+2*k)%4));
        bar(t,y,t+w/7,y,.064,bronze,.73);
      }
      const rows=5,dy=(mid-base)/rows,dx=w/4;
      const jointX=(col,row)=>left+dx*(col+(col===0||col===4?0:.25*Math.sin(col*5+row*2+k)));
      for(let row=0;row<rows;row++){
        const y=base+row*dy;
        for(let col=0;col<4;col++){
          const l=jointX(col,row),r=jointX(col+1,row),a=jointX(col,row+1),b=jointX(col+1,row+1);
          if(col)bar(l,y,a,y+dy,.057,bronze,.73);
          if(row)bar(l,y,r,y,.056,bronze,.74);
          const flip=(col+row+k)%2;
          bar(flip?l:r,y,flip?b:a,y+dy,.064,flip?gold:bronze,.75);
        }
      }
    }
  }
  function slit(t){
    block(t,top-6,.92,8.65,.15,.32,'#1c2e40');
    block(t-.53,top-6,.13,8.95,.89,.6,rim);
    block(t+.43,top-6,.085,8.65,.12,.43,'#cca15e');
  }
  if(south){
    screen(length*.145,length*.60,top-12.26,11);
    slit(length-5.5);
    for(const t of [3,6,9,12,15,18]){
      const [px,,pz]=point(t,0,0),floor=ground(px,pz);
      block(t,(floor+top-13.25)/2,1.28,top-13.25-floor,.2,.2,'#354459');
    }
  }else if(east){
    const t=length*.49,[px,,pz]=point(t,0,0),floor=deck;
    approach(t,block,point,ground,quad);
    const bridge=floor+4.18;
    screen(t-5.7,11.4,bridge+3.9,4);
    // The glass entrance bridge sits above the doors. Keep its supports
    // near the wall so the path in front stays unobstructed.
    block(t,floor+3.94,11.6,8.06,.55,.46,'#1e2c35');
    for(let k=-3;k<=3;k++){
      block(t+k*1.6,floor+1.98,1.48,3.84,.16,.78,'#324d5b');
      block(t+k*1.6,bridge+1.8,1.49,3.5,.16,.78,'#536b72');
      block(t+k*1.6+.77,floor+3.88,.083,7.76,.13,.94,bronze);
    }
    for(const side of [-1,1]){
      block(t+side*.16,floor+1.44,.075,1.01,.16,.98,gold);
      block(t+side*5.64,floor+2.01,.46,4.15,1.27,.86,joint);
    }
    block(t,bridge,12.15,.54,3.35,1.55,'#a19b89');
    block(t,bridge+.78,12,1.02,.12,3.07,'#74939a');
    block(t,bridge+1.33,12,.11,.15,3.08,rim);
    block(t,bridge+3.57,12.14,.22,3.52,1.68,'#45666b');
    for(let k=-3;k<=3;k++)block(t+k*1.91,bridge+.8,.055,1.08,.13,3.16,rim);
    // Above the right-hand cheek, the projecting concrete volume and
    // its pier frame the open bridge below the small east grille.
    block(t+4.57,floor+2.09,1.77,4.18,2.45,2.21,'#bcb4a9');
    block(t+3.02,bridge+.38,5.48,1.55,3.53,1.82,'#d1c8bc');
    block(t+3.02,bridge+.41,5.18,1.34,.12,3.66,'#a39d94');
    block(t+3.02,bridge+1.17,5.53,.1,3.67,1.87,stone);
    block(3.24,top-4.82,.35,5.31,.5,.72,rim);
    for(let j=0;j<4;j++)block(3.24,top-2.54-j*1.49,.23,.11,.77,.44,rim);
    const [sx,,sz]=point(3.34,0,0);
    signs.push({name:'C.V. STARR EAST ASIAN LIBRARY',engraved:true,theme:{tint:stone},
      front:{a:sx,c:sz,nx,nz,l:6.48},plaque:top-8.04,letterHeight:.66,projection:.33});
    b.doors.push({x:px,z:pz,normal:Math.atan2(nx,nz),primary:true,length:11.6});
  }else{
    // Uphill side and short west return use the same cladding and deep fins.
    slit(4.1);slit(length-4.1);
    screen(length*.33,length*.34,top-9.64,i===0?3:6);
  }
  return true;
}
