// Native 16 samples/degree grids. MOLA elevations reference the Mars
// areoid, LOLA the lunar reference sphere. Units are metres per count.
export const elevationSources={
  Moon:{folder:'lola',unit:.5},
  Mars:{folder:'mola',unit:1}
};

// Monotone cubic Hermite interpolation. Shared slopes remove the creases at
// DEM cell edges without inventing peaks or pits outside the measured range.
function cubic(a,b,c,d,t){
  const l=b-a,m=c-b,r=d-c;
  const u=l*m>0?2*l*m/(l+m):0,v=m*r>0?2*m*r/(m+r):0;
  return b+t*(u+t*(3*m-2*u-v+t*(u+v-2*m)));
}
function row(g,j,w,i,t){
  const k=j*w,global=w===720;
  const a=i?i-1:global?w-1:0,b=i+1<w?i+1:global?0:w-1;
  const c=b+1<w?b+1:global?0:w-1;
  return cubic(g[k+a],g[k+i],g[k+b],g[k+c],t);
}
export function sample(g,x,y,w){
  const i=Math.floor(x),j=Math.floor(y),t=x-i,end=g.length/w-1;
  return cubic(row(g,Math.max(0,j-1),w,i,t),row(g,j,w,i,t),
    row(g,Math.min(end,j+1),w,i,t),row(g,Math.min(end,j+2),w,i,t),y-j);
}
