// Survey vertex 13. Local u follows the north retaining wall, v heads uphill.
export const X=(u,v)=>-116.6+.96*u+.28*v,Z=(u,v)=>-84.6-.28*u+.96*v;
export const angle=Math.atan2(.28,.96),deck=-.7;
export function stacksSurface(ground){
  const grade=(u,v)=>ground(X(u,v),Z(u,v));
  const east=grade(37.5,1.65),north=grade(34.7,-5.6),west=grade(-.15,16.95);
  const ramp=u=>deck+(gradeEnd-deck)*Math.max(0,Math.min(1,(u+6.05)/32.25));
  const gradeEnd=grade(26.2,38.22);
  // [axis, start, end, cross centre, width, first level, last level, risers]
  const flights=[
    [0,31.85,33.65,1.65,2.4,deck,deck-1.12,7],
    [0,35.75,37.5,1.65,2.4,deck-1.12,east,Math.ceil((deck-1.12-east)/.18)],
    [1,.45,-5.6,34.7,2.1,deck-1.12,north,Math.ceil((deck-1.12-north)/.17)],
    [1,13.2,20.6,2.35,2.42,deck,west+1.71,20],
    [1,21,16.95,-.11,2.5,west+1.71,west,11]
  ];
  function surface(x,z,treads=false){
    const a=x+116.6,b=z+84.6,u=.96*a-.28*b,v=.28*a+.96*b;
    if(v>=37.25&&v<=39.14&&u>=-7.7&&u<=26.2)return ramp(u);
    if(u>3.9&&u<11.9&&v>2.45&&v<10.45){
      const radius=Math.hypot(u-7.9,v-6.45);
      if(radius<=4)return deck+.94-radius*.1475;
    }
    if(u< -1.5||u>37.6||v< -5.7||v>23.81)return;
    if(u>=33.65&&u<=35.75&&v>=.45&&v<=2.85)return deck-1.12;
    if(u>=-1.36&&u<=3.56&&v>=(u>=1.14?20.6:21)&&v<=23.8)return west+1.71;
    if(u>=-.4&&u<1.14&&v>13.18&&v<16.95)return grade(u,v);
    for(const [axis,start,end,center,width,from,to,n] of flights){
      const k=((axis?v:u)-start)/(end-start);
      if(k>=0&&k<=1&&Math.abs((axis?u:v)-center)<=width/2+.001)
        return from+(to-from)*(treads?(Math.min(n-1,Math.floor(k*n))+1)/n:k);
    }
  }
  return {surface,flights,west,ramp};
}

