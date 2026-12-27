// Chelonia mydas. Metres, head toward +X, lateral axis Z.
// Four pairs of costal scutes, five vertebrals, pale plastron and long foreflippers.
export function greenTurtle(tri){
  const tau=Math.PI*2;
  function strip(a,b,color){
    for(let i=0;i<a.length;i++){
      const k=(i+1)%a.length;
      tri(a[i],a[k],b[i],color);tri(b[i],a[k],b[k],color);
    }
  }
  function oval(x,y,z,w,h,d,color,n=12){
    let prev;
    for(let j=0;j<=7;j++){
      const p=Math.PI*(j/7-.5);
      const ring=Array.from({length:n},(_,i)=>[x+w*Math.cos(p)*Math.cos(i*tau/n),y+h*Math.sin(p),z+d*Math.cos(p)*Math.sin(i*tau/n)]);
      if(prev)strip(prev,ring,color);
      prev=ring;
    }
  }
  oval(0,-.053,0,.527,.117,.377,0xe3c887,24);
  const dome=(x,z)=>[x,.006+.204*Math.sqrt(Math.max(0,1-(x/.55)**2-(z/.40)**2)),z];
  const edge=(i,r)=>dome(.55*r*Math.cos(i*tau/40),.40*r*Math.sin(i*tau/40));
  for(let j=0;j<8;j++){
    const ring=r=>Array.from({length:40},(_,i)=>edge(i,r));
    strip(ring(j/8),ring((j+1)/8),0x433f24);
  }
  function plate(x,z,w,d,n,c){
    const center=dome(x,z);center[1]+=.012;
    const ring=Array.from({length:n},(_,i)=>dome(x+w*Math.cos(i*tau/n),z+d*Math.sin(i*tau/n)));
    for(let i=0;i<n;i++)tri(center,ring[i],ring[(i+1)%n],i%3?c:0x93763a);
  }
  for(let i=-2;i<=2;i++)plate(i*.20,0,.123,.15-.012*i*i,6,0x79642d);
  oval(.51,-.025,0,.165,.09,.092,0x96865a);
  oval(.648,.002,0,.147,.103,.116,0x89925a);
  oval(.701,-.035,0,.102,.062,.099,0xf4dfa9);
  for(const s of [-1,1]){
    for(let i=-1.5;i<=1.5;i++)plate(i*.212,s*(.232-.016*i*i),.131,.14-.018*i*i,6,0x68622c);
    oval(.695,.03,s*.10,.032,.028,.016,0x171e1d,9);
    oval(.706,.04,s*.114,.008,.008,.005,0xffffff,6);
    oval(.78,.034,s*.036,.008,.006,.007,0x25271d,6);
    for(let i=0;i<4;i++)oval(.59+i*.029,-.016,s*.111,.012,.017,.005,0x4e552e,6);
    let prev;
    for(const [z,x,y,w,h] of [[.19,.30,-.05,.11,.052],[.41,.34,-.066,.14,.043],[.61,.235,-.10,.112,.03],[.76,.10,-.125,.073,.018],[.87,-.047,-.13,0,0]]){
      const ring=Array.from({length:12},(_,i)=>[x+w*Math.cos(i*tau/12),y+h*Math.sin(i*tau/12),s*z]);
      if(prev)strip(prev,ring,0x768351);
      prev=ring;
    }
    oval(-.404,-.074,s*.24,.177,.039,.092,0x777f4c);
  }
  return 'green sea turtle';
}
