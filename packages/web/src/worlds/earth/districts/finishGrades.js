// Only adjust the unedited surface. A measured curb or step authored after
// import is allowed to disagree with all four neighbors.
export function finishGrades(raw,original){
  const out=raw.slice();
  for(let y=1;y<255;y++)for(let k=y*256+1,end=k+254;k<end;k++){
    const h=raw[k];
    if(original&&original[k]!==h)continue;
    const a=raw[k-1],b=raw[k+1],c=raw[k-256],d=raw[k+256];
    const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);
    if(lo<=-96||h<=-96||hi-lo>2||h>=lo&&h<=hi)continue;
    out[k]+=Math.max(-.9,Math.min(.9,((a+b+c+d)*.25-h)*.65));
  }
  return out;
}
