// 180 Townsend, San Francisco. SapphireDreamer, 10 October 2024, CC0 1.0.
// https://commons.wikimedia.org/wiki/File:Andreessen_Horowitz_building_at_night.jpg
// © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/way/129176903
// OSM v8 (2026), high confidence address and edge, not door position.
// OpenFreeMap 14/2621/6332 simplifies the long side walls. The same two
// Townsend endpoints survive. Snap only the finish to this existing edge.
export function townsendFront(b,frame){
  if(b.part||b.model||b.lift||b.campusArt||b.height<8||b.height>16)return;
  const [lat,lon]=frame.coords(b.x,b.z);
  if(Math.abs(lat-37.77937)>.00016||Math.abs(lon+122.39265)>.00018)return;
  const [ax,az]=frame.position(37.7791651,-122.3925989);
  const [bx,bz]=frame.position(37.7793300,-122.3923884);
  const r=b.rim[0];
  for(let i=0;i<r.length;i++){
    const p=r[i],q=r[(i+1)%r.length];
    const [[x,z],[u,v]]=p[0]<q[0]?[p,q]:[q,p];
    if(Math.hypot(x-ax,z-az)<1.6&&Math.hypot(u-bx,v-bz)<1.6)return {i,x,z,u,v};
  }
}

// Estimate bay intervals and relief from the street photo. No texture,
// text, separate lights or frame update. Positive depth faces southeast.
export function townsendWall(b,{wall,ground,box,quad,tri,light}){
  const {x,z,u,v}=b.townsend;
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const at=(s,y,d)=>[x+s*dx-d*dz,y,z+s*dz+d*dx];
  const grade=s=>ground(x+s*dx,z+s*dz);
  const block=(s,y,d,w,h,t,tint)=>box(...at(s,y,d),w,h,t,yaw,tint);
  function panel(s,y,d,w,h,tint){
    const a=s-w/2,c=s+w/2;
    quad(at(a,y,d),at(c,y,d),at(c,y+h,d),at(a,y+h,d),tint);
  }
  const mid=l/2,base=grade(mid),belt=base+(wall-base)*.47;
  const brick='#813c31',clay='#994c38',iron='#191e22',stone='#e5d4b4',trim='#a69a86';
  const low=Math.min(grade(0),grade(l),base)-1;
  panel(mid,low,.025,l,belt-low,'#353437');
  panel(mid,belt,.025,l,wall-belt,brick);
  block(mid,belt-.11,.115,l,.15,.23,trim);
  block(mid,belt+.045,.17,l,.19,.34,stone);
  block(mid,wall-.49,.115,l,.19,.23,clay);
  for(let j=0;j<58;j++)block((j+.5)*l/58,wall-.29,.17,.22,.25,.34,'#ab6048');
  block(mid,wall-.11,.25,l+.14,.17,.5,'#733b33');
  block(mid,wall+.015,.28,l+.22,.095,.56,'#b27d62');

  function arch(s,low,high,r,upper,door=false){
    const spring=high-r,h=spring-low,w=2*r,edge=upper ? .13 : .18;
    const glass=door?'#5d6260':upper?'#35404a':'#29333b';
    const curve=(j,t,d)=>at(s+(r+t)*Math.cos(j*Math.PI/16),spring+(r+t)*Math.sin(j*Math.PI/16),d);
    panel(s,low,.061,w,h,glass);
    for(let j=0;j<16;j++){
      tri(at(s,spring,.061),curve(j,0,.061),curve(j+1,0,.061),glass);
      quad(curve(j,0,.065),curve(j,0,.158),curve(j+1,0,.158),curve(j+1,0,.065),iron);
      quad(curve(j,0,.158),curve(j,edge,.158),curve(j+1,edge,.158),curve(j+1,0,.158),
        upper?(j%3?clay:'#ab583f'):iron);
    }
    for(const dir of [-1,1]){
      block(s+dir*r,low+h/2,.115,.105,h,.11,iron);
      if(door)continue;
      const offset=r/3;
      panel(s+dir*offset,low,.088,.062,h+Math.sqrt(r*r-offset*offset),iron);
    }
    panel(s,spring-.05,.096,w,.105,iron);
    if(door){
      // 2024 Commons photo above: dark paired frames and narrow sidelights
      // (high confidence). Estimated 150/200 px span, medium confidence.
      // Keep the head below the spring even on a short mapped shell.
      const half=.75*r,head=Math.min(low+2.35,spring-.06);
      const leafH=head-low,centerY=low+leafH/2;
      const frameDepth=.126;
      for(const dir of [-1,1]){
        const leaf=s+dir*half/2;
        panel(leaf,low,.078,half,leafH,'#485459');
        block(s+dir*half,centerY,frameDepth,.13,leafH,.12,iron);
        block(leaf,head-.13,frameDepth,half,.22,.12,iron);
        block(leaf,low+.09,frameDepth,half,.18,.12,iron);
        block(s+dir*.15,low+1.16,.16,.045,.57,.075,trim);
      }
      block(s,centerY,frameDepth,.18,leafH,.12,iron);
      block(s,head,.12,w,.09,.11,iron);
      // Fanlight bars are independent of the wider door stiles.
      for(const k of [-.5,0,.5]){
        const top=spring+r*Math.sqrt(1-k*k);
        panel(s+k*r,head,.105,.044,top-head,iron);
      }
      const chord=Math.sqrt(.75)*r;
      panel(s,spring+.5*r,.109,2*chord,.044,iron);
      const [doorX,,doorZ]=at(s,low,frameDepth);
      b.doors.push({x:doorX,z:doorZ,normal:yaw,length:2*half,primary:true,glazedEntry:true});
    }else{
      for(let j=1;j<4;j++)panel(s,low+j*h/4,.091,w,.052,iron);
      block(s,low-.06,.135,w+.32,.13,.27,upper?trim:iron);
    }
  }
  for(let j=0;j<9;j++)arch((j+.5)*l/9,belt+.58,wall-.93,l*.037,true);
  for(let j=0;j<5;j++){
    const s=(j+.5)*l/5,door=j===2;
    arch(s,grade(s)+(door?0:.39),belt-.51,l*.073,false,door);
  }
  for(const dir of [-1,1]){
    const s=mid+dir*l/10,y=grade(s)+2.17;
    block(s,y,.145,.24,1.14,.18,iron);
    block(s,y,.256,.135,.94,.085,light);
  }
}
