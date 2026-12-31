// Old LeConte, now Physics South. Berkeley's space plan describes two oak
// doors facing Gilman, eight modified Ionic columns and hooded surrounds.
// https://digicoll.lib.berkeley.edu/record/265181/files/berkeley_space_plan_v2_2.pdf#page=31
// https://ls.berkeley.edu/sites/default/files/lecontehall750_1.jpg
// https://www.zyzzyva.org/2023/07/19/for-oppenheimer-bay-area-was-the-spark/
// The survey paths meet vertices 13 and 14. Bay spacing, trim and the
// threshold heights are illustrative. The paired hall owns roof and solids.
export function physicsSouth(b,{box,quad,tri,ground,signs,compactGraphics,wall,glaze}){
  const rim=b.rim[0],q=b.points;
  const ash=0xb6afa3,stone=0xd1cabc,light=0xebe3cf,shadow=0x82796d;
  const reveal=0x394452,oak=0x9b5529,gold=0xd6a554;
  let k=b.segments.slice(0,8).reduce((sum,n)=>sum+n,0);
  for(let i=8;i<=16;i++){
    // Follow the actual roof boundary, including its lower east run.
    const count=b.segments[i];
    for(let j=0;j<count;j++,k++){
      const p=k*3,x=q[p],z=q[p+2],u=q[p+3],v=q[p+5];
      wall([x,q[p+1],z],[u,q[p+4],v],-6,stone);
    }
    const [x,z]=rim[i],[u,v]=rim[i+1],l=Math.hypot(u-x,v-z);
    const dx=(u-x)/l,dz=(v-z)/l,nx=-dz,nz=dx,yaw=-Math.atan2(dz,dx);
    const at=(a,y,d)=>[x+a*dx+d*nx,y,z+a*dz+d*nz];
    const block=(a,y,d,w,h,t,c)=>box(...at(a,y,d),w,h,t,yaw,c);
    function face(a,y,d,w,h,c){
      const left=a-w/2,right=a+w/2;
      quad(at(left,y,d),at(right,y,d),at(right,y+h,d),at(left,y+h,d),c);
    }
    const east=i===13;
    wall(at(0,7.65,.018),at(l,7.65,.018),-5,ash);
    block(l/2,7.68,.08,l,.32,.34,light);
    block(l/2,16.03,.11,l,.18,.44,shadow);
    block(l/2,16.48,.17,l,.72,.54,stone);
    block(l/2,16.98,.32,l,.28,.86,light);
    if(!east){
      block(l/2,20.47,.12,l,.16,.42,ash);
      block(l/2,20.7,.24,l,.24,.68,light);
    }

    function sash(a,foot,w,h){
      glaze(at,a,foot+.11,w-.22,h-.22,.078);
      for(const dir of [-1,1]){
        face(a+dir*(w-.11)/2,foot,.055,.11,h,reveal);
        face(a,foot+(dir>0?h-.11:0),.055,w-.22,.11,reveal);
      }
      face(a,foot+.1,.094,.075,h-.2,light);
      face(a,foot+h*.65,.1,w-.17,.082,light);
      if(!compactGraphics)block(a,foot-.06,.11,w+.24,.12,.37,light);
    }
    function bay(a,w){
      const [px,,pz]=at(a,0,0);
      if(ground(px,pz)<5.35)sash(a,5.27,w*.87,1.81);
      sash(a,8.29,w,3.04);
      sash(a,12.44,w,2.96);
      if(!east)sash(a,17.89,w*.84,1.84);
    }
    if(!east){
      // Leave the half-bay on each side of the two paths for the door hoods.
      const start=i===14?2.65:0,end=i===12?l-2.65:l;
      const n=Math.max(1,Math.round((end-start)/3.73)),pitch=(end-start)/n;
      for(let j=0;j<n;j++)bay(start+(j+.5)*pitch,Math.min(2.15,pitch*.57));
      continue;
    }

    // Seven paired-height window bays between the eight engaged shafts.
    // The half-round faces use the hall's static triangle batch.
    const pitch=(l-6.4)/7,sides=compactGraphics?6:10;
    for(let j=0;j<8;j++){
      const a=3.2+j*pitch;
      if(j<7)bay(a+pitch*.5,2.19);
      block(a,7.98,.26,1.19,.35,1.03,ash);
      block(a,8.22,.28,1.05,.16,.97,light);
      const shaft=(k,y,r)=>at(a-r*Math.cos(k*Math.PI/sides),y,.15+r*Math.sin(k*Math.PI/sides));
      for(let k=0;k<sides;k++)quad(shaft(k,8.3,.46),shaft(k+1,8.3,.46),
        shaft(k+1,15.38,.37),shaft(k,15.38,.37),k%2?stone:light);
      block(a,15.43,.26,.95,.16,.92,light);
      block(a,15.71,.31,1.22,.42,1.03,stone);
      block(a,15.94,.33,1.32,.12,1.1,light);
      for(const side of [-1,1]){
        const center=a+side*.43;
        const scroll=k=>at(center+.205*Math.cos(k*Math.PI/4),15.69+.205*Math.sin(k*Math.PI/4),.84);
        for(let k=0;k<8;k++)tri(at(center,15.69,.93),scroll(k),scroll(k+1),k%2?light:ash);
      }
    }

    for(const a of [0,l]){
      const [px,,pz]=at(a,0,0),foot=ground(px,pz)-.06;
      const head=foot+4.05;
      if(a===0&&b.physicsDoors){
        block(a,foot+3.44,.23,3.44,1.22,.58,shadow);
        for(const side of [-1,1])block(a+side*1.55,foot+1.42,.32,.46,2.84,.93,light);
      }else{
      b.doors.push({x:px,z:pz,normal:Math.atan2(nx,nz),primary:a===0,interiorWing:a===0?'south':null,shellGlass:true,length:2.72});
      block(a,foot+2,.23,3.44,4.22,.58,shadow);
      for(const side of [-1,1]){
        const leaf=a+side*.685;
        block(leaf,foot+2,.49,1.34,4.08,.19,oak);
        for(const rise of [.81,2.55]){
          const h=rise<1?1.05:2.02;
          face(leaf,foot+rise-h/2,.6,1.05,h,0x6e381e);
          face(leaf,foot+rise-h/2+.09,.613,.9,h-.18,0xb87337);
        }
        block(a+side*.14,foot+1.24,.67,.06,.57,.1,gold);
        block(a+side*1.72,foot+2,.32,.56,4.24,.93,light);
        block(a+side*1.72,head-.18,.69,.69,.46,.75,ash);
      }
      }
      block(a,head+.39,.49,4.28,.84,1.08,stone);
      block(a,head+.87,.61,4.62,.16,1.38,shadow);
      block(a,head+1.04,.64,4.85,.2,1.51,light);
      if(!compactGraphics)for(let j=-7;j<=7;j++)block(a+j*.28,head+.74,1.08,.14,.14,.21,light);
      signs?.push({name:'P H Y S I C S',engraved:true,theme:{tint:'#d1cabc'},
        front:{a:px,c:pz,nx,nz,l:3.04},plaque:head+.38,letterHeight:.56,projection:1.05});
      // The downhill door has room for a tall stair window above its hood.
      if(head+1.3<12.45)sash(a,12.56,2.46,2.77);
    }
  }
}
