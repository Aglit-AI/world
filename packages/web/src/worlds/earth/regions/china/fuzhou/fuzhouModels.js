import {glazing} from '../../../../../berkeley/monumentGlazing.js';
import {Matrix4,Vector3,BufferGeometry,Float32BufferAttribute,Mesh,MeshPhongMaterial,
  DoubleSide,PlaneGeometry,CanvasTexture} from 'three';
import {box as solid} from '../../../../../mechanics/climb/solids.js';

// Wuyi Square. North is -Z. The 23.8 m overall height is documented.
// Profiles, fence spacing and folded sections are photo estimates.
export function fuzhou({x,z},ground,{box,quad,tri,parent,addBench},store,offset){
  const base=ground(x,z),tau=2*Math.PI;
  const point=(a,h,b)=>[x+a,base+h,z+b];
  const block=(a,h,b,w,t,d,c,r=0)=>box(...point(a,h,b),w,t,d,r,c);
  function contact(a,b,w,d,lo,hi,r=0){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,w/2,d/2,r,
      offset.y+base+lo,offset.y+base+hi,'wall'));
  }
  // Join successive horizontal contours, each wound from east toward south.
  function join(low,high,colors){
    for(let i=0;i<low.length;i++){
      const j=(i+1)%low.length;
      quad(low[i],high[i],high[j],low[j],colors[i%colors.length]);
    }
  }
  const square=(r,h)=>[[r,r],[-r,r],[-r,-r],[r,-r]].map(([a,b])=>point(a,h,b));
  block(0,.26,0,5.8,.6,5.8,'#70413d');
  join(square(2.7,.56),square(2.15,3.65),['#964c45','#78403e','#a25951','#884544']);
  block(0,3.7,0,4.4,.14,4.4,'#aa675c');
  contact(0,0,5.4,5.4,-1,3.77);
  block(0,2,-2.51,1.85,1,.12,'#252729');
  // North-facing physical inscriptions, independent of map labels.
  function inscription(name,a,h,b,width,height){
    if(!parent||typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.width=1024;
    canvas.height=Math.round(canvas.width*height/width);
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.fillStyle='#fff';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='bold '+Math.floor(Math.min(canvas.height*.9,960/name.length))+'px KaiTi, STKaiti, serif';
    for(let i=0;i<name.length;i++){
      ctx.fillText(name[i],(i+.5)*canvas.width/name.length,canvas.height*.51);
    }
    const map=new CanvasTexture(canvas);
    const g=new PlaneGeometry(width,height);
    const mat=new MeshPhongMaterial({map,color:0xefc477,specular:0xb48a42,alphaTest:.42});
    const face=new Mesh(g,mat);
    face.rotation.y=Math.PI;
    face.position.set(...point(a,h,b));
    parent.add(face);
    g.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  }
  inscription('三山一水',0,2,-2.58,1.66,.58);

  // Weld along each sheet but keep the four folded edges sharp. One
  // light-responsive mesh shares the original district coordinate frame.
  const sheets=[],indices=[];
  function sheet(rows){
    for(let j=0;j<4;j++){
      for(let i=0;i<rows.length;i++){
        const n=sheets.length/3;
        sheets.push(...rows[i][j],...rows[i][(j+1)%4]);
        if(i)indices.push(n-2,n,n+1,n-2,n+1,n-1);
      }
    }
  }

  // Three asymmetric fins flare at different heights around the open core.
  for(const [angle,shoulder,tip] of [[-.95,8,23.8],[1.2,11.6,21.2],[3.3,11,18.4]]){
    const c=Math.cos(angle),s=Math.sin(angle);
    function section(h,r,w){
      return [[.86,-w],[r,0],[.86,w],[.73,0]].map(([u,v])=>point(u*c-v*s,h,u*s+v*c));
    }
    const rows=[section(3.76,1.5,.33)];
    for(let i=1;i<=32;i++){
      const t=i/16;
      const h=t<=1?3.76+(shoulder-3.76)*t:shoulder+(tip-shoulder)*(t-1);
      const flare=t<=1?t**3:(2-t)**5;
      const next=section(h,1.5+5.6*flare-.63*Math.max(0,t-1),(.33+.92*flare)*Math.min(1,2-t+.01));
      rows.push(next);
    }
    sheet(rows);
  }
  // The Min River folds back around the peaks. Use a closed diamond
  // cross section to keep both the bright lip and darker underside visible.
  const ribbon=[];
  for(let i=0;i<=80;i++){
    const t=i/80,theta=1.2+(tau+2.1)*t,r=1+8.2*Math.sin(Math.PI*t)**.68;
    const h=4.65+7.25*t,w=.07+1.45*Math.sin(Math.PI*t);
    const ring=[[w,0],[0,.38*w],[-w,0],[0,-.24*w]].map(([dr,dh])=>
      point((r+dr)*Math.cos(theta),h+dh,(r+dr)*Math.sin(theta)));
    ribbon.push(ring);
  }
  sheet(ribbon);
  if(parent){
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(sheets,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const steelSkin=new MeshPhongMaterial({color:0xbac5ca,specular:0xd7e1e6,
      shininess:36,side:DoubleSide});
    const sculpture=new Mesh(g,steelSkin);
    sculpture.castShadow=sculpture.receiveShadow=true;
    parent.add(sculpture);
    g.addEventListener('dispose',()=>steelSkin.dispose());
  }

  // Follow grade around the scalloped lawn. The outer paving stays walkable.
  const rim=i=>{
    const t=tau*i/64,r=18.55+1.15*Math.cos(8*t);
    const a=r*Math.cos(t),b=r*Math.sin(t);
    return [a,ground(x+a,z+b)-base,b];
  };
  // Wuyi Square's octagonal walk. The east and west garden paths and
  // the north approach meet on pale seams between rose granite fields.
  // Keep the paving on terrain, without a second collision floor.
  const granite=['#d2b9aa','#cfb5a5','#d6bdaf','#d3b8a8'];
  // West garden walk. Continue the octagon's actual boundary vertices
  // so the joints at the mouth stay flush on sloping terrain.
  const west=[],east=[];
  function westWalk(){
    const at=(a,b)=>[x+a,ground(x+a,z+b)+.045,z+b];
    let prev=west;
    for(let i=1;i<=24;i++){
      const a=-38.4-i*1.5;
      const next=west.map(([,,pz])=>at(a,pz-z));
      for(let j=1;j<next.length;j++){
        const tint=j===1||j===next.length-1?'#b7a393':
          j===4||j===5?'#e2d7c6':granite[(i*3+j)%4];
        // The west edge runs from south to north.
        quad(prev[j-1],prev[j],next[j],next[j-1],tint);
      }
      prev=next;
    }
    // A single dressed-stone seat on the south margin. The exact bay
    // and dimensions are inferred. Leave both ends and the axial path open.
    const a=-56.4,b=4.15,w=2.78,d=.58,top=.46;
    const y=ground(x+a,z+b)-base+.045;
    block(a,y+.135,b,w-.18,.35,d-.12,'#958779');
    block(a,y+.31,b,w-.08,.045,d-.06,'#796f66');
    block(a,y+.39,b,w,.14,d,'#c1b6a6');
    block(a,y+.433,b-d/2,.01+w,.028,.012,'#ded4c5');
    contact(a,b,w,d,y-.1,y+top);
    if(parent&&offset&&addBench){
      const matrix=new Matrix4().makeRotationY(Math.PI)
        .scale(new Vector3(w/2.78,top/.52,1))
        .setPosition(x+a,base+y,z+b);
      addBench(parent,matrix,offset);
    }
  }
  function paveSector(i){
    const [a,,b]=rim(i),[u,,v]=rim(i+1);
    const station=f=>{
      // Interpolate along the actual railing chord so the curb covers
      // the join even at the inward bends of the lawn.
      const dx=a+(u-a)*f,dz=b+(v-b)*f,r=Math.hypot(dx,dz);
      const c=dx/r,s=dz/r;
      const edge=38.4/Math.max(Math.abs(c),Math.abs(s),(Math.abs(c)+Math.abs(s))*Math.SQRT1_2);
      const inner=r+1.35,outer=edge-1.05;
      return [r,r+.48,inner,...[1,2,3,4,5,6].map(k=>inner+(outer-inner)*k/6),edge-.72,edge].map(d=>{
        const px=x+d*c,pz=z+d*s;
        return [px,ground(px,pz)+.045,pz];
      });
    };
    const cuts=i%8===0?[0,.24,.62,1]:i%8===7?[0,.38,.76,1]:[0,.5,1];
    let left=station(0);
    for(let j=1;j<cuts.length;j++){
      const right=station(cuts[j]);
      // The east edge straddles sector zero. Keep the original sampled
      // vertices at the join, ordered north to south for the outward run.
      if(i===62||i===63||i===0||(i===1&&j===1))east.push(right[right.length-1]);
      if(i===30&&j===1)west.push(right[right.length-1]);
      if((i===30&&j===2)||i===31||i===32||(i===33&&j===1))west.push(right[right.length-1]);
      const spoke=(i%8===0&&j===1)||(i%8===7&&j===cuts.length-1);
      for(let k=0;k<left.length-1;k++){
        const tint=k===0||k===9?'#99877d':k===1||k===8||spoke?'#e1d6c5':
          granite[(i*13+j*7+k*3)%granite.length];
        quad(left[k],right[k],right[k+1],left[k+1],tint);
      }
      left=right;
    }
  }
  for(let i=0;i<64;i++){
    paveSector(i);
    const [a,h,b]=rim(i),[u,k,v]=rim(i+1);
    const cx=(a+u)/2,cz=(b+v)/2,y=(h+k)/2,len=Math.hypot(u-a,v-b),yaw=Math.atan2(b-v,u-a);
    tri(point(0,.08,0),point(u,k+.08,v),point(a,h+.08,b),'#70894f');
    block(cx,y+.09,cz,len+.03,.23,.35,'#afa79a',yaw);
    for(const height of [.27,1.08,1.28])block(cx,y+height,cz,len+.03,.055,.055,'#ced0c9',yaw);
    for(let j=0;j<8;j++){
      const f=j/8,d=j?.026:.075;
      block(a+(u-a)*f,h+(k-h)*f+.72,b+(v-b)*f,d,j?.8:1.19,d,'#aeb4b0');
    }
    contact(cx,cz,len+.05,.32,y-.25,y+1.32,yaw);
  }
  westWalk();
  east.sort((a,b)=>a[2]-b[2]);
  let eastRow=east;
  for(let i=1;i<=31;i++){
    const px=x+38.4+1.5*i;
    const row=east.map(([,,pz])=>[px,ground(px,pz)+.045,pz]);
    for(let j=1;j<row.length;j++){
      const tint=j===1||j===row.length-1?'#b7a393':
        j===4||j===5?'#e2d7c6':granite[(i+2*j)%4];
      quad(eastRow[j-1],eastRow[j],row[j],row[j-1],tint);
    }
    eastRow=row;
  }
  // The east walk opens northwards at the end of the paving.
  // Carry the actual nine joints through the turn on the existing grade.
  const northEdge=eastRow[0][2],southEdge=eastRow.at(-1)[2];
  const fractions=eastRow.map(p=>(p[2]-northEdge)/(southEdge-northEdge));
  const eastEnd=eastRow[0][0];
  for(const [run,north,south] of [
    [1.5,-6.9,5.1],[3,-8.2,4.8],[4.5,-9.5,4.5],
    [6,-10.1,4.2],[7.5,-9.7,3.6],[9,-8.5,2.5],[10.5,-6.8,1.2]
  ]){
    const px=eastEnd+run;
    const next=fractions.map(f=>{
      const pz=z+north+f*(south-north);
      return [px,ground(px,pz)+.045,pz];
    });
    for(let j=1;j<next.length;j++){
      const tint=j===1||j===next.length-1?'#b7a393':
        j===4||j===5?'#e2d7c6':granite[(31+run/1.5+2*j)%4];
      quad(eastRow[j-1],eastRow[j],next[j],next[j-1],tint);
    }
    eastRow=next;
  }
  // Planted islands in the east promenade. Keep the central break
  // and the full length of both pedestrian lanes clear.
  for(const a of [46.3,51.1,60.4,65.2,70]){
    const y=ground(x+a,z)-base+.045;
    block(a,y+.1,0,3.35,.26,3.54,'#b7ab98');
    block(a,y+.23,0,3.04,.08,3.21,'#63503e');
    contact(a,0,3.35,3.54,y-.1,y+.65);
    for(let j=-1;j<=1;j++){
      const h=.54+.13*Math.cos(a+j);
      const row=(r,t)=>[[r,.49],[-r,.49],[-r,-.49],[r,-.49]].map(([u,v])=>
        point(a+u,y+t,j+v));
      const top=row(1.23,h);
      join(row(1.47,.24),top,['#486042','#607b46']);
      quad(top[0],top[3],top[2],top[1],j?'#809653':'#708445');
    }
  }

  // The two clipped lawns run beside the diagonal faces of the
  // octagon. The same grade samples carry the paths and planting.
  function lawnPoint(a,b,h=.052){
    return point(a,ground(x+a,z+b)-base+h,b);
  }
  for(const side of [-1,1]){
    const limit=side<0?66:67;
    const grassRow=b=>{
      const inside=Math.min(38.4,38.4*Math.SQRT2-b);
      return Array.from({length:25},(_,j)=>lawnPoint(side*(inside+(limit-inside)*j/24),b));
    };
    let row=grassRow(Math.abs(east[0][2]-z));
    for(let k=1;k<=20;k++){
      const b=k<=6?Math.abs(east[0][2]-z)+(38.4*(Math.SQRT2-1)-Math.abs(east[0][2]-z))*k/6:
        38.4*(Math.SQRT2-1)+(37-38.4*(Math.SQRT2-1))*(k-6)/14;
      const next=grassRow(b);
      for(let j=0;j<24;j++){
        const corners=[row[j],next[j],next[j+1],row[j+1]];
        if(side<0)corners.reverse();
        quad(...corners,k===1||k===20||j===0||j===23?'#647947':
          ['#909754','#919c5b','#919955'][(j+2*k)%3]);
      }
      row=next;
    }
    // Five lobes follow the plan view of the low parterre. The loops
    // are planted ground cover, with no collision across the lawn.
    const cx=side<0?-56.2:55.4,cz=side<0?22.4:21;
    for(let petal=0;petal<5;petal++){
      const angle=petal*tau/5-.5,cs=Math.cos(angle),sn=Math.sin(angle);
      const leaf=(k,scale)=>{
        const t=tau*k/16;
        const u=4.3+3.77*scale*Math.cos(t),v=2.38*scale*Math.sin(t);
        return lawnPoint(cx+u*cs-v*sn,cz+u*sn+v*cs,.105);
      };
      const core=lawnPoint(cx+4.3*cs,cz+4.3*sn,.135);
      for(let k=0;k<16;k++){
        const a=leaf(k,.72),b=leaf(k+1,.72);
        quad(a,b,leaf(k+1,1),leaf(k,1),'#455e35');
        tri(core,b,a,petal%2?'#7d9953':'#819b5c');
      }
    }
  }

  // Fujian Grand Theatre, north frontage only. Local coordinates in metres
  // from the Wuyi Square art anchor. Leave the crossing at street grade.
  const axis=4,foot=80,landing=94,datum=ground(x+axis,z+foot)-base;
  // Two side paths stop short of the theatre service lane. Preserve
  // the existing road surface and the central planting island.
  for(const side of [-1,1]){
    const a=axis+side*14;
    const p=(u,v)=>[x+u,ground(x+u,z+v)+.045,z+v];
    for(let i=0;i<16;i++){
      const b=38.4+1.85*i;
      for(let j=0;j<4;j++){
        const u=a-1.8+j*.9;
        quad(p(u,b),p(u,b+1.85),p(u+.9,b+1.85),p(u+.9,b),
          j===0||j===3?'#efe0ce':granite[(i+j)%4]);
      }
    }
  }
  // South garden. Join the two path margins on the same 1.85 m
  // stations. The pale crosswalk ends before the service carriageway.
  const gardenRow=j=>{
    const b=38.4+j*1.85;
    return [-12.2,-10.1,-9.65,-6,-3,0,3,6,9.65,10.1,12.2].map(u=>{
      const a=axis+u;
      return point(a,ground(x+a,z+b)-base+.045,b);
    });
  };
  let prior=gardenRow(0);
  for(let j=1;j<=16;j++){
    const next=gardenRow(j);
    for(let i=0;i<10;i++){
      const lawn=j>=3&&j<=13&&i>=2&&i<=7;
      const edgeCourse=(j===2||j===14||i===1||i===8)&&j<=14;
      const tint=lawn?['#839454','#819350','#869758'][(i+j)%3]:
        edgeCourse?'#c8b8a0':granite[(j+i)%4];
      quad(prior[i],next[i],next[i+1],prior[i+1],tint);
    }
    prior=next;
  }
  // Return along the south edge of each parterre. The first strip
  // follows the diagonal until it meets the south face of the octagon.
  const pavingPoint=(a,b)=>point(a,ground(x+a,z+b)-base+.045,b);
  for(const side of [-1,1]){
    const end=side<0?-66:67;
    const row=(start,b,n)=>Array.from({length:n+1},(_,i)=>
      pavingPoint(start+(end-start)*i/n,b));
    function course(p,q,tint){
      for(let j=1;j<p.length;j++){
        const panel=[p[j-1],q[j-1],q[j],p[j]];
        if(side<0)panel.reverse();
        quad(...panel,tint||granite[(j+2)%4]);
      }
    }
    const corner=b=>side*(38.4*Math.SQRT2-b);
    course(row(corner(37),37,24),row(corner(38.4),38.4,24),'#cbbca8');
    const mouth=axis+side*15.8;
    const count=Math.ceil(Math.abs(end-mouth)/1.65);
    let previous=row(mouth,38.4,count);
    for(const b of [38.72,40.25,41.78,42.1]){
      const next=row(mouth,b,count);
      course(previous,next,b===38.72||b===42.1?'#ad9c8d':null);
      previous=next;
    }
  }
  // Low clipped planting on either margin keeps the central sightline.
  for(const side of [-1,1]){
    for(let j=0;j<22;j++){
      const b=42.6+j*.92,a=axis+side*9.18;
      const y=ground(x+a,z+b)-base;
      const crown=.48+.09*Math.sin(j*1.7+side);
      const row=(h,w)=>[[w,.49],[-w,.49],[-w,-.49],[w,-.49]].map(([u,v])=>point(a+u,y+h,b+v));
      const top=row(crown,.27);
      join(row(.035,.43),top,['#58723e','#48683c']);
      quad(top[0],top[3],top[2],top[1],j%2?'#78954c':'#718f46');
      contact(a,b,.81,.92,y-.08,y+crown);
    }
  }
  // Broad trees frame the service crossing. Keep trunks away from
  // the axial paving, the east and west paths and the carriageway.
  function gardenTree(a,b,rise,spread,phase){
    const y=ground(x+a,z+b)-base;
    const bark=['#685443','#796953','#5f5345','#8a7456'];
    const foliage=['#406049','#52724b','#66804f','#768c58'];
    const loop=(u,h,v,rx,rz,twist=0)=>Array.from({length:10},(_,i)=>{
      const t=tau*i/10+phase,k=1+twist*Math.sin(t*3+phase);
      return point(a+u+rx*k*Math.cos(t),y+h,b+v+rz*k*Math.sin(t));
    });
    const fork=loop(0,3.1,0,.37,.33);
    join(loop(0,-.3,0,.72,.63),fork,bark);
    contact(a,b,1.02,.96,y-.25,y+3.5);
    for(let j=0;j<6;j++){
      const t=phase+tau*j/5;
      const rad=j===5?0:spread*.48;
      const u=rad*Math.cos(t),v=.86*rad*Math.sin(t);
      const high=rise-(j===5?0:1.2+.55*Math.cos(3*t));
      const w=spread*(j===5?.66:.54),h=rise*.34;
      join(fork,loop(.88*u,high-h*.78,.88*v,.14,.14),bark);
      const lower=loop(u,high-h*1.25,v,.4*w,.36*w,.15);
      const waist=loop(u,high-h*.79,v,w,w*.9,.19);
      const upper=loop(u,high-h*.28,v,.78*w,.69*w,.12);
      join(lower,waist,['#304c3b','#3a5842']);
      join(waist,upper,foliage);
      const cap=point(a+u,y+high,b+v);
      const root=point(a+u,y+high-h*1.38,b+v);
      for(let k=0;k<10;k++){
        const next=(k+1)%10;
        tri(upper[k],cap,upper[next],foliage[2+(k+j)%2]);
        tri(lower[k],lower[next],root,'#314936');
      }
    }
  }
  gardenTree(-30,51,11.8,7.6,.36);
  gardenTree(-38,57,14.2,9.1,1.28);
  gardenTree(-31,62,10.5,6.7,2.1);
  gardenTree(35,52,10.8,6.9,1.51);
  gardenTree(41,59,13.6,8.8,.73);
  gardenTree(33,62,9.7,6.1,2.74);
  // West diagonal through the grove. Track both sides to the bend
  // and stop at the verge rather than laying stone across the lane.
  const bend=[[-64.4,42.1],[-63.4,48],[-59,54.7],[-51.8,61.9],[-56.2,66.8]];
  const walkRow=(a,b)=>[-1.55,-1.3,0,1.3,1.55].map(dx=>pavingPoint(a+dx,b));
  let lastRow=walkRow(...bend[0]);
  for(let i=1;i<bend.length;i++){
    const [ax,az]=bend[i-1],[bx,bz]=bend[i];
    const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.4);
    for(let j=1;j<=n;j++){
      const t=j/n,next=walkRow(ax+(bx-ax)*t,az+(bz-az)*t);
      for(let k=0;k<4;k++){
        quad(lastRow[k],next[k],next[k+1],lastRow[k+1],
          k===0||k===3?'#ab9986':granite[(j+k)%4]);
      }
      lastRow=next;
    }
  }
  // Outer crowns flank the approach, with clear trunks at walking height.
  for(const tree of [
    [-55.8,47.3,12.2,7.3,.22],[-46.5,51.6,13.6,8.5,2.15],
    [-66,59,11.9,6.5,1.86],[48.7,48.8,12.5,7.8,1.2],
    [57,54,13.2,8.4,.46],[67,48.6,11.6,6.2,2.51]
  ])gardenTree(...tree);
  // Paved shoulders of the northern court follow the existing grade.
  function fieldRows(width,count,from,to,rows,side,colorAt){
    const row=k=>{
      const b=from+(to-from)*k/rows;
      const [inner,outer]=width(b);
      return Array.from({length:count+1},(_,i)=>pavingPoint(side*(inner+(outer-inner)*i/count),b));
    };
    let start=row(0);
    for(let k=1;k<=rows;k++){
      const end=row(k);
      for(let j=0;j<count;j++){
        const shape=[start[j],end[j],end[j+1],start[j+1]];
        if(side<0)shape.reverse();
        quad(...shape,colorAt(j,k));
      }
      start=end;
    }
  }
  // North court: red paving with pale bands turning around the mast.
  // Each row spans half the court. Continue the existing tile joints
  // out to the footway without covering the road beyond the court.
  const redStone=['#bc7263','#bc7467','#c07868','#b87063'];
  const neck=38.4*(Math.SQRT2-1);
  const northRuns=[[38.4,neck,8.8,14],[44,neck,8.8,14],
    [49,34,8.8,14],[58,34,8.8,19],[68,34,16,27],
    [90,34,16,27],[100,34,8.8,19],[116,34,8.8,19]];
  for(const side of [-1,1]){
    const course=([d,w,m,n])=>{
      const seams=[0,1,m-1,m+1,n-.95,n+.95,w];
      const xs=[0];
      for(let j=1;j<seams.length;j++){
        const divisions=[0,1,6,1,5,1,6][j];
        for(let k=1;k<=divisions;k++)
          xs.push(seams[j-1]+(seams[j]-seams[j-1])*k/divisions);
      }
      return xs.map(u=>pavingPoint(side*u,-d));
    };
    let last=course(northRuns[0]);
    for(let j=1;j<northRuns.length;j++){
      const start=northRuns[j-1],end=northRuns[j];
      const count=Math.ceil(Math.max(end[0]-start[0],end[1]-start[1])/2);
      for(let k=1;k<=count;k++){
        const next=course(start.map((v,i)=>v+(end[i]-v)*k/count));
        for(let i=1;i<next.length;i++){
          const corners=[last[i-1],last[i],next[i],next[i-1]];
          if(side<0)corners.reverse();
          quad(...corners,i===1||i===8||i===14?'#e0cdb1':redStone[(i+j+k)%4]);
        }
        last=next;
      }
    }
    fieldRows(b=>[neck+(34-neck)*(-b-44)/5,104],36,-49,-44,3,side,
      (j,k)=>k===2?'#ddc5ab':'#c5ab95');
    fieldRows(()=>[0,104],42,-122,-116,3,side,(j,k)=>granite[(j+k)%4]);
  }

  // Two white stone stages share a single flagstaff and datum.
  const flagZ=-80,flagGrade=ground(x,z+flagZ)-base+.045;
  for(let tier=0;tier<2;tier++){
    const w=tier?9.8:15.6,y=flagGrade+.16*(tier+1);
    block(0,y-.29,flagZ,w,.58,w,tier?'#e6e2d8':'#cecbbb');
    contact(0,flagZ,w,w,y-.58,y);
  }
  const poleBase=flagGrade+.32;
  const hoop=(h,r)=>Array.from({length:16},(_,i)=>
    point(r*Math.cos(tau*i/16),poleBase+h,flagZ+r*Math.sin(tau*i/16)));
  join(hoop(0,.25),hoop(30,.12),['#b0bdc0','#cdd3d2','#acb8bb']);
  contact(0,flagZ,.45,.45,poleBase,poleBase+30);
  for(let j=0;j<8;j++){
    const ball=i=>hoop(30.26-.31*Math.cos(i*Math.PI/8),.31*Math.sin(i*Math.PI/8));
    join(ball(j),ball(j+1),['#cb9a48','#dbaf5c']);
  }
  if(parent&&typeof document!=='undefined'){
    const cloth=document.createElement('canvas');
    cloth.width=600;cloth.height=400;
    const ctx=cloth.getContext('2d');
    if(ctx){
      ctx.scale(20,20);
      ctx.fillStyle='#de2910';ctx.fillRect(0,0,30,20);
      ctx.fillStyle='#ffde00';
      for(const [a,b,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
        const start=r===3?-Math.PI/2:Math.atan2(5-b,5-a);
        ctx.beginPath();
        for(let j=0;j<10;j++){
          const t=start+j*Math.PI/5,d=j%2?r*.381966:r;
          ctx.lineTo(a+d*Math.cos(t),b+d*Math.sin(t));
        }
        ctx.closePath();ctx.fill();
      }
      const map=new CanvasTexture(cloth);
      map.colorSpace='srgb';
      const geo=new PlaneGeometry(4.8,3.2,32,8),pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const u=(pos.getX(i)+2.4)/4.8,v=pos.getY(i);
        pos.setXYZ(i,.12+4.8*u,v-.55*u*u,u*.46*Math.sin(8*u+v*.28));
      }
      geo.computeVertexNormals();
      const fabric=new MeshPhongMaterial({map,side:DoubleSide,shininess:3});
      const flag=new Mesh(geo,fabric);
      flag.position.set(...point(0,poleBase+28.1,flagZ));
      parent.add(flag);
      geo.addEventListener('dispose',()=>{map.dispose();fabric.dispose()});
    }
  }

  const rise=4.62,deck=datum+rise,steel='#556570',rimMetal='#bac3c2';
  const graniteSteps=['#cbbba9','#c6b6a6','#d3c3b2'];
  function mass(a,b,w,d,low,high,tint,yaw=0){
    block(axis+a,(low+high)/2,b,w,high-low,d,tint,yaw);
    contact(axis+a,b,w,d,low,high,yaw);
  }
  // Two flights split by a continuous rest landing. Visual risers
  // share their start, run and rise with the swept climbing surface.
  function flight(start,n,run,lo){
    const step=rise/33,depth=run/n;
    for(let j=0;j<n;j++){
      const top=lo+(j+1)*step,b=start+(j+.5)*depth;
      for(const side of [-1,0,1]){
        const w=side?15:26,tint=side||start===foot?graniteSteps[j%3]:'#625f5c';
        const bottom=datum-1;
        block(axis+side*20.5,(top+bottom)/2,b,w,top-bottom,depth,tint);
        block(axis+side*20.5,top-.025,b-depth/2,w,.035,.035,side?'#e2d5c5':'#928c84');
      }
    }
    if(store)store.add(solid(offset.x+x+axis,offset.z+z+start+run/2,28,run/2,0,
      offset.y+base+datum-1,offset.y+base+lo,'wall',{tilt:n*step,thick:rise+2,stair:true}));
  }
  flight(foot,9,3.15,datum);
  const mid=datum+9*rise/33;
  mass(0,84.375,56,2.45,datum-1,mid,'#b4a899');
  flight(85.6,24,8.4,mid);
  mass(0,(landing+116)/2,56,116-landing,datum-1,deck,'#bcad9e');

  for(const side of [-1,1]){
    mass(side*30,108.5,4,15,datum-1,deck,'#ada394');
  }

  // Join the forecourt to each lateral walk below the main flight.
  // Stop at the foot of the stone stair cheeks, clear of the rails.
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const u=28+1.75*i;
      for(let j=0;j<3;j++){
        const b=80+j*1.8;
        const at=(r,t)=>pavingPoint(axis+side*r,t);
        const q=[at(u,b),at(u,b+1.8),at(u+1.75,b+1.8),at(u+1.75,b)];
        if(side<0)q.reverse();
        quad(...q,graniteSteps[(i+j)%3]);
      }
    }
    // Four six-riser terraces, each based on its actual adjacent tread.
    for(let i=0;i<4;i++){
      const b=85.6+2.1*i+1.05,top=mid+(deck-mid)*(i+1)/4;
      const a=side*29.6;
      const floor=Math.min(datum,ground(x+axis+a,z+b)-base)-.55;
      mass(a,b,3.1,2.1,floor,top,'#95867a');
      mass(a,b,3.16,2.1,top,top+.15,'#d1bda2');
    }
  }

  // The central stone name wall sits on the landing in front of the
  // bowed lobby. Keep the two door pairs and the side paths open.
  mass(0,95.15,15.8,.72,deck,deck+1.47,'#976959');
  mass(0,95.15,16,.81,deck,deck+.16,'#644944');
  block(axis,deck+1.5,95.15,15.9,.06,.76,'#bb8e7c');
  inscription('福建大剧院',axis,deck+.83,94.765,13.7,1.18);

  // Silver rail groups follow the existing 24 risers. Both ends stop
  // on the flight, leaving the full width of the two landings free.
  for(const side of [-1,1])for(const distance of [13,20.5,27.86]){
    const a=axis+side*distance;
    const rail=(dz,h,dx)=>point(a+dx,mid+dz*(deck-mid)/8.4+h,85.6+dz);
    for(let i=0;i<=6;i++){
      const b=1.4*i;
      block(a,mid+b*(deck-mid)/8.4+.53,85.6+b,.085,1.06,.085,'#c0c4bd');
    }
    for(const h of [.58,1.03]){
      const section=b=>[rail(b,h,-.04),rail(b,h,.04),rail(b,h+.07,.04),rail(b,h+.07,-.04)];
      const p=section(0),q=section(8.4);
      for(let k=0;k<4;k++){
        const n=(k+1)%4;
        quad(p[k],p[n],q[n],q[k],k===2?'#e1dfce':'#939b9c');
      }
    }
    if(store)store.add(solid(offset.x+x+a,offset.z+z+89.8,.055,4.2,0,
      offset.y+base+mid,offset.y+base+mid+1.1,'wall',
      {tilt:deck-mid,thick:1.14,noGrip:true}));
  }
  // Bowed curtain wall. The front glass and the recessed slab edges
  // have separate depths. Keep the two outer entrance pairs open.
  const windows=glazing(parent);
  const edge=(u,b,h)=>[x+axis+u,base+h,z+b];
  function spanBetween(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1];
    const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,w=Math.hypot(dx,dz);
    const yaw=Math.atan2(-dz,dx);
    function strip(y,h,d,tint,setback=0,physical=false){
      const u=cx+Math.sin(yaw)*setback,v=cz+Math.cos(yaw)*setback;
      block(axis+u,deck+y,v,w+.015,h,d,tint,yaw);
      if(physical)contact(axis+u,v,w,d,deck+y-h/2,deck+y+h/2,yaw);
    }
    function pane(low,high){
      const p=edge(...a,deck+low),q=edge(...b,deck+low);
      const r=edge(...a,deck+high),s=edge(...b,deck+high);
      windows.pane(p,r,s,q);
      contact(axis+cx,cz,w,.12,deck+low,deck+high,yaw);
    }
    return {strip,pane};
  }
  // Short glass returns flank the stone name wall. Stop before the
  // rail lines, leaving access to the landing on both sides.
  for(const side of [-1,1]){
    const start=side*7.92,end=side*11.04;
    for(let i=0;i<2;i++){
      const a=start+(end-start)*i/2,b=start+(end-start)*(i+1)/2;
      const guard=spanBetween([a,95.1],[b,95.1]);
      guard.pane(.1,1.08);
      guard.strip(.075,.15,.18,steel,0,true);
      guard.strip(1.1,.065,.12,rimMetal,0,true);
      mass(b,95.1,.078,.11,deck,deck+1.12,rimMetal);
    }
  }

  const arc=i=>{
    const t=(i-8)*Math.PI/32;
    return [30*Math.sin(t),127-30*Math.cos(t)];
  };
  for(let i=0;i<16;i++){
    const a=arc(i),b=arc(i+1),{strip,pane}=spanBetween(a,b);
    const entry=i===2||i===3||i===12||i===13;
    pane(entry?3.5:0,18.4);
    for(let j=0;j<=9;j++){
      const h=3.5+j*1.65;
      strip(h,.072,.16,steel);
      if(j===3||j===6)strip(h-.18,.32,1.5,'#54626a',1.25);
    }
    for(const [u,v] of i===15?[a,b]:[a]){
      mass(u,v,.14,.21,deck,deck+18.5,steel);
      // Project each support along its local radius, including the
      // end bays where a straight north beam would miss the fascia.
      const angle=Math.atan2(u,127-v);
      block(axis+u*1.08,deck+4.29,127+(v-127)*1.08,.13,.23,4.8,steel,-angle);
    }
    const radial=([u,v],j)=>[u*(1+.04*j),127+(v-127)*(1+.04*j)];
    const outerA=radial(a,4),outerB=radial(b,4);
    if(store)slabShape([outerA,outerB,b,a])(deck+4.175,deck+4.515);
    for(let j=1;j<=4;j++){
      const left=radial(a,j),right=radial(b,j);
      const at=p=>edge(...p,deck+4.48);
      windows.pane(at(left),at(radial(a,j-1)),at(radial(b,j-1)),at(right));
      const rib=spanBetween(left,right);
      if(j===4)rib.strip(4.365,.3,.16,rimMetal);
      else rib.strip(4.37,.14,.075,steel);
    }
    strip(18.85,.94,.36,'#3d474f');
    strip(19.6,.59,3.45,rimMetal,.22,true);
    strip(19.23,.12,.24,steel,-1.48);
  }
  // Structural members on the public face. Section corners share
  // a perpendicular frame so even the diagonal struts have real depth.
  function strut(a,b,r,tint){
    const d=new Vector3(...b).sub(new Vector3(...a)).normalize();
    const u=new Vector3(-d.z,0,d.x).normalize();
    const v=new Vector3().crossVectors(d,u);
    const section=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([h,k])=>
      new Vector3(...p).addScaledVector(u,r*h).addScaledVector(v,r*k).toArray());
    const start=section(a),end=section(b);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(start[i],start[j],end[j],end[i],tint);
    }
  }
  // Clear the doors beneath the canopy. On the upper glass, transfer
  // each suspension point to the two adjacent projecting roof ribs.
  for(const i of [2,6,10,14]){
    const [a,b]=arc(i),high=edge(a,b,deck+6.1);
    for(const j of [i-1,i+1]){
      const [u,v]=arc(j);
      strut(high,edge(1.16*u,127+(v-127)*1.16,deck+4.51),.068,rimMetal);
    }
  }
  for(let i=0;i<16;i++){
    const {strip}=spanBetween(arc(i),arc(i+1));
    // Transom at the ticket level, only on the fixed lights.
    if(i!==2&&i!==3&&i!==12&&i!==13){
      strip(1.18,.09,.15,steel);
      strip(2.36,.09,.15,steel);
    }
    // Recessed ventilation band below the curved roof.
    for(let j=0;j<5;j++)strip(18.49+j*.17,.06,.28,'#282f34',-.19);
  }
  // Open triangular braces above the horizontal wing screens.
  for(const side of [-1,1]){
    const heel=edge(side*32,101,deck+17.54);
    const peak=edge(side*32,101,deck+24.72);
    const knee=edge(side*28,102.82,deck+20.62);
    const seat=edge(side*25.2,104.08,deck+17.54);
    strut(heel,knee,.093,rimMetal);
    strut(knee,peak,.104,steel);
    strut(seat,knee,.085,steel);
    strut(knee,edge(side*29.6,102.1,deck+17.54),.068,rimMetal);
  }
  // Curved roof plate behind the projecting lip. Leave the back of
  // this frontage open for the eventual auditorium and fly tower.
  for(let i=0;i<16;i++){
    const [a,b]=arc(i),[u,v]=arc(i+1);
    const h=deck+19.84;
    quad(edge(a,b,h),edge(a,116,h),edge(u,116,h),edge(u,v,h),'#d3d0c4');
    quad(edge(a,b,h-.32),edge(u,v,h-.32),edge(u,116,h-.32),edge(a,116,h-.32),'#939a9b');
    if(store)slabShape([[a,b],[u,v],[u,116],[a,116]])(h-.32,h);
  }
  for(const side of [-1,1]){
    const [u,v]=arc(side<0?0:16);
    const {strip,pane}=spanBetween([u,v],[side*32,101]);
    pane(0,17);
    for(let j=0;j<=22;j++)strip(j*.77,.105,.38,steel);
    strip(17.3,.48,1.35,rimMetal,0,true);
    for(let j=0;j<5;j++){
      const a=side*(32+.32*j),b=101+2.4*j;
      mass(a,b,.36,.55,datum-.75,deck+25-j*.92,rimMetal);
      if(j)mass(a,b-1.2,.23,2.15,deck+16,deck+16.25,steel);
    }
    // Raked glass sails between the five exposed steel fins. Their
    // lower edge clears the entry court and the deck approach.
    for(let j=0;j<4;j++){
      const left=[side*(32+.32*j),101+2.4*j];
      const right=[side*(32+.32*(j+1)),101+2.4*(j+1)];
      const high=deck+25-.92*j,low=deck+4.1;
      const A=edge(...left,low),B=edge(...right,low);
      const C=edge(...right,high-.92),D=edge(...left,high);
      windows.pane(A,B,C,D);
      const yaw=Math.atan2(-2.4,side*.32);
      const cx=axis+(left[0]+right[0])/2,cz=left[1]+1.2;
      const width=Math.hypot(.32,2.4);
      // Quarter chords keep the collision cap within 12 cm of the rake.
      for(let k=0;k<4;k++){
        const t=(k+.5)/4;
        contact(axis+left[0]+side*.32*t,left[1]+2.4*t,width/4,.14,
          low,high-.92*t,yaw);
      }
      for(let row=0;row<8;row++){
        block(cx,low+row*2.28,cz,width,.105,.19,steel,yaw);
      }
      const inside=edge(left[0]-side*(5.2-.45*j),left[1]+1.1,deck+17.5);
      // Steel cross-brace running back to the wing roof.
      const tip=edge(...left,high-.3);
      const up=([a,h,b])=>[a,h+.18,b];
      const back=([a,h,b])=>[a,h,b+.16];
      quad(inside,tip,up(tip),up(inside),steel);
      quad(up(inside),up(tip),back(up(tip)),back(up(inside)),rimMetal);
      quad(back(inside),back(up(inside)),back(up(tip)),back(tip),steel);
      quad(inside,back(inside),back(tip),tip,steel);
    }
    // Paved side walks taper into the stepped frontage at grade.
    for(let j=0;j<18;j++){
      const b=foot+2*j;
      const p=(u,v)=>[x+axis+side*u,ground(x+axis+side*u,z+v)+.045,z+v];
      const row=[p(35,b),p(35,b+2),p(40,b+2),p(40,b)];
      if(side<0)row.reverse();
      quad(...row,graniteSteps[j%3]);
    }
  }
  // Continue the two louvred returns around the opera hall. Stations
  // are [south, half width] in the same frame as the entrance landing.
  const stations=[[101,32],[116,32],[127,36],[139,38.5],[150,39],
    [161,38],[173,34],[182,28],[189,21],[194,13],[196,6],[196,0]];
  const crown=deck+19.84;
  // Convex ring, east along the north edge. Only the broad phase uses
  // a box. Project disks onto the true rim, never an internal bay seam.
  function slabShape(ring){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const left=Math.min(...xs),right=Math.max(...xs);
    const north=Math.min(...zs),south=Math.max(...zs);
    const cx=(left+right)/2,cz=(north+south)/2;
    const ox=offset.x+x+axis,oz=offset.z+z;
    const sides=ring.map(([a,b],i)=>{
      const [u,v]=ring[(i+1)%ring.length],dx=u-a,dz=v-b;
      const len=Math.hypot(dx,dz);
      return {a,b,dx,dz,nx:dz/len,nz:-dx/len,inv:1/(len*len)};
    });
    function closest(px,pz,out,force=false){
      const h=px-ox,k=pz-oz;
      let best=Infinity,inside=true;
      for(const e of sides){
        const da=h-e.a,db=k-e.b;
        if(da*e.nx+db*e.nz>1e-8)inside=false;
        const f=Math.max(0,Math.min(1,(da*e.dx+db*e.dz)*e.inv));
        const u=e.a+e.dx*f,v=e.b+e.dz*f;
        const d=(h-u)**2+(k-v)**2;
        if(d<best){
          best=d;
          out.x=ox+u;out.z=oz+v;
          if(force){out.nx=e.nx;out.nz=e.nz}
        }
      }
      if(inside&&!force){out.x=px;out.z=pz}
      out.u=out.x-ox-cx;out.v=out.z-oz-cz;
      return inside?0:Math.sqrt(best);
    }
    function boundary(px,pz){
      const out={};
      closest(px,pz,out,true);
      return out;
    }
    return (low,high,sampleTop)=>store.add(solid(ox+cx,oz+cz,(right-left)/2,(south-north)/2,0,
      offset.y+base+low,offset.y+base+high,'wall',{fixedDeck:true,project:closest,boundary,sampleTop}));
  }
  if(store){
    const east=stations.slice(1,-1).map(([b,w])=>[w,b]);
    const slab=slabShape([...east,...east.slice().reverse().map(([w,b])=>[-w,b])]);
    slab(datum-1,deck);
    slab(crown-.32,crown);
  }
  for(let i=1;i<stations.length;i++){
    const [b,w]=stations[i-1],[v,r]=stations[i];
    const count=Math.ceil(Math.hypot(v-b,r-w)/3.35);
    const knot=(side,j)=>[side*(w+(r-w)*j/count),b+(v-b)*j/count];
    for(let j=0;j<count;j++){
      const [l,t]=knot(1,j),[m,u]=knot(1,j+1);
      if(i>1&&u>t){
        const bottom=datum-1;
        quad(edge(-l,t,deck),edge(-m,u,deck),edge(m,u,deck),edge(l,t,deck),'#b7aaa0');
        quad(edge(l,t,bottom),edge(m,u,bottom),edge(-m,u,bottom),edge(-l,t,bottom),'#93897e');
        for(const side of [-1,1]){
          const face=[edge(side*l,t,bottom),edge(side*l,t,deck),
            edge(side*m,u,deck),edge(side*m,u,bottom)];
          if(side<0)face.reverse();
          quad(...face,'#b7aaa0');
        }
        if(i===stations.length-2&&j===count-1){
          quad(edge(-m,u,bottom),edge(m,u,bottom),edge(m,u,deck),edge(-m,u,deck),'#b7aaa0');
        }
        // End each roof course on its own chord. No solid volume under it.
        quad(edge(-l,t,crown),edge(-m,u,crown),edge(m,u,crown),edge(l,t,crown),'#d3d0c4');
        quad(edge(l,t,crown-.32),edge(m,u,crown-.32),edge(-m,u,crown-.32),
          edge(-l,t,crown-.32),'#939a9b');
      }
      for(const side of [-1,1]){
        const a=knot(side,j),c=knot(side,j+1);
        const {strip,pane}=spanBetween(a,c);
        const low=Math.min(ground(x+axis+a[0],z+t),ground(x+axis+c[0],z+u))-base-deck-.65;
        // Keep the lower stone apron on grade. The back lane stays
        // outside the wall and the upper glazing remains a separate skin.
        strip(low/2,-low,.42,'#8a8780',0,true);
        pane(0,18.4);
        for(let row=0;row<=5;row++){
          strip(row*3.58,.28,.48,steel);
          strip(row*3.58+.21,.1,.63,rimMetal);
        }
        mass(a[0],t,.19,.24,deck,deck+18.5,steel);
        strip(18.94,1.08,.57,'#536069',0,true);
        strip(19.66,.36,1.75,rimMetal,0,true);
      }
    }
  }
  // Close the two short roof shoulders between the existing bow and
  // the parallel side returns. The entrance itself stays untouched.
  for(const side of [-1,1]){
    const [u,v]=arc(side<0?0:16);
    const patch=[edge(u,v,crown),edge(u,116,crown),edge(side*32,116,crown),edge(side*32,101,crown)];
    if(side<0)patch.reverse();
    quad(...patch,'#d3d0c4');
    quad(...patch.slice().reverse().map(([a,h,b])=>[a,h-.32,b]),'#939a9b');
    if(store){
      const shoulder=[[u,v],[side*32,101],[side*32,116],[u,116]];
      if(side<0)shoulder.reverse();
      slabShape(shoulder)(crown-.32,crown);
    }
  }
  // The central stage roof steps above two low service shoulders.
  // Keep the roof envelope hollow and its footprint off the lane.
  function roofHouse(cx,cz,width,depth,riseAbove){
    const top=crown+riseAbove;
    for(const side of [-1,1]){
      const front=cz+side*depth/2;
      mass(cx,front,width,.32,crown,top,'#7d8585');
      mass(cx+side*width/2,cz,.32,depth,crown,top,'#909690');
      const count=Math.ceil(width/2.4);
      for(let i=0;i<=count;i++){
        block(axis+cx+width*(i/count-.5),crown+riseAbove/2,front+side*.18,
          .085,riseAbove,.12,'#b6b9b5');
      }
      block(axis+cx,top-.45,front+side*.23,width,.3,.18,steel);
    }
    mass(cx,cz,width+.8,depth+.8,top,top+.32,'#656d73');
    for(let i=1;i<width;i+=1.6){
      block(axis+cx-width/2+i,top+.35,cz,.055,.07,depth+.5,'#919995');
    }
  }
  roofHouse(0,162,34,20,9.6);
  for(const side of [-1,1])roofHouse(side*23,162,10.6,15,2.4);

  // Extend the two stone footways from their exact z=116 seams to the
  // rear apron. End before the south lane, outside the swept wall.
  for(const side of [-1,1]){
    const curb=[ [116,35],[127,39],[139,41.5],[150,42],[161,41],
      [173,37],[182,31],[188,25] ];
    const surface=(a,b)=>[x+axis+side*a,ground(x+axis+side*a,z+b)+.045,z+b];
    for(let j=1;j<curb.length;j++){
      const [start,a]=curb[j-1],[end,b]=curb[j];
      const count=Math.ceil((end-start)/1.8);
      const row=i=>{
        const t=i/count;
        return [0,.28,2.5,4.72,5].map(d=>surface(a+(b-a)*t+d,start+(end-start)*t));
      };
      let previous=row(0);
      for(let i=1;i<=count;i++){
        const next=row(i);
        for(let k=0;k<4;k++){
          const tile=[previous[k],next[k],next[k+1],previous[k+1]];
          if(side<0)tile.reverse();
          quad(...tile,k===0||k===3?'#978f84':graniteSteps[(j+i+k)%3]);
        }
        previous=next;
      }
    }
  }
  // The two smaller halls share the opera house's metal courses and
  // glass system. Use one convex ring for each floor, skin and roof.
  function flankHall(side,centre,south,long,short,height,levels){
    const n=40;
    const ring=Array.from({length:n},(_,i)=>{
      const t=tau*i/n,a=long*Math.cos(t),b=short*Math.sin(t);
      return [side*(centre+.8*a-.6*b),south+.6*a+.8*b];
    });
    const grade=([a,b])=>ground(x+axis+a,z+b)-base;
    const portal=17;
    const gradeA=grade(ring[portal]),gradeB=grade(ring[portal+1]);
    const level=(gradeA+gradeB)/2+.05,top=level+height;
    // Join the existing outer footway edge to the actual open chord.
    // Use the same diagonal for rendered stone and underfoot height.
    const [southEdge,northEdge]=[ring[portal],ring[portal+1]];
    const pathAt=b=>[side*(40+4*(b-116)/11),b];
    const nearN=pathAt(northEdge[1]),nearS=pathAt(southEdge[1]);
    const hN=grade(nearN)+.045,hS=grade(nearS)+.045;
    const path=[nearN,northEdge,southEdge,nearS];
    const heights=[hN,level,level,hS];
    const points=path.map(([a,b],i)=>edge(a,b,heights[i]));
    const [A,B,C,D]=points;
    if(side>0)quad(A,D,C,B,'#cabbac');
    else quad(A,B,C,D,'#cabbac');
    if(store){
      const floorAt=(px,pz)=>{
        const u=side*(px-offset.x-x-axis),v=pz-offset.z-z;
        const f=Math.max(0,Math.min(1,(v-nearN[1])/(nearS[1]-nearN[1])));
        const diagonal=side*(nearN[0]*(1-f)+southEdge[0]*f);
        const delta=u-diagonal;
        const h=hN*(1-f)+level*f+delta*(delta>0?
          (level-hN)/(side*(northEdge[0]-nearN[0])):
          (level-hS)/(side*(southEdge[0]-nearS[0])));
        return offset.y+base+h;
      };
      const join=slabShape(side>0?path:path.slice().reverse());
      join(Math.min(...heights)-.12,Math.max(...heights),floorAt);
    }
    const plinth=Math.min(level,...ring.map(grade))-.55;
    if(store){
      const slab=slabShape(side<0?ring.slice().reverse():ring);
      slab(plinth,level);
      slab(top-.4,top);
    }
    const centreAt=y=>edge(side*centre,south,y);
    for(let i=0;i<n;i++){
      const a=ring[i],b=ring[(i+1)%n];
      const [p,q]=side<0?[b,a]:[a,b];
      const {strip,pane}=spanBetween(p,q);
      const entrance=i===portal;
      // The plinth ends at the landing, including across the open bay.
      tri(centreAt(level),edge(...q,level),edge(...p,level),'#c0b29e');
      quad(edge(...p,plinth),edge(...p,level),edge(...q,level),edge(...q,plinth),'#877c73');
      tri(centreAt(top),edge(...q,top),edge(...p,top),i%4?'#d3d0c4':'#cbc9c0');
      tri(centreAt(top-.4),edge(...p,top-.4),edge(...q,top-.4),'#868f90');
      strip(top-deck-.2,.4,.72,rimMetal);
      strip(top-deck-.82,.84,.34,steel,0,true);
      const sill=level-deck,clear=height-1.24;
      // The pale drum faces have tall recessed window slots. Keep the
      // underlying pane plane and leave the path-facing entrance clear.
      if(i>=20&&i<=30){
        const dx=q[0]-p[0],dz=q[1]-p[1],width=Math.hypot(dx,dz);
        const yaw=Math.atan2(-dz,dx);
        const stone=['#b9b1a2','#c9c1b0','#c1b9ab','#d1c9bb'];
        const slot=(i-21)%3===0;
        const rows=12,step=clear/rows;
        const bands=slot?[[0,2],[10,12]]:[[0,12]];
        for(const [first,last] of bands){
          const lo=level+step*first,hi=level+step*last;
          const cx=axis+(p[0]+q[0])/2-.32*Math.sin(yaw);
          const cz=(p[1]+q[1])/2-.32*Math.cos(yaw);
          contact(cx,cz,width,.32,lo,hi,yaw);
          for(let k=first;k<last;k++){
            strip(sill+step*(k+.5),step-.022,.32,stone[(i*3+k)%4],-.32);
          }
        }
        if(slot){
          for(const [a,b] of [p,q]){
            mass(a-.29*Math.sin(yaw),b-.29*Math.cos(yaw),.21,.52,
              level+2*step,level+10*step,steel,yaw);
          }
        }
        strip(sill+clear+.24,.48,1.54,'#494f54',-.28,true);
      }
      pane(sill+(entrance?3.35:0),sill+clear);
      mass(a[0],a[1],.16,.22,level,top-.4,steel);
      for(let row=1;row<levels;row++){
        const h=sill+clear*row/levels;
        strip(h,.34,.48,'#4d626a');
        strip(h+.2,.08,.59,rimMetal);
        strip(h-.18,.29,1.24,'#657176',.83,true);
      }
      // The lower glazed approach bays step back from the pale drum.
      // Continue the wing's horizontal shades around the curved return.
      if(i===18||i===19||i===31||i===32){
        for(let k=1;k<=12;k++){
          const h=sill+k*clear/13;
          if(k%3!==0)strip(h,.105,.41,steel,-.14);
        }
      }
      if(entrance){
        strip(sill+3.49,.28,2.55,rimMetal,-1.02,true);
        strip(sill+3.4,.1,.16,steel,-2.29);
      }
    }
  }
  flankHall(-1,69.5,135,30,12.5,18.7,4);
  flankHall(1,69,135,29,12,16.4,4);
  windows.finish();
}
