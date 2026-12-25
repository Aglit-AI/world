// A bounded four-second trail for each local machine, recorded at 15 Hz.
// Samples contain only transforms. Oil, ownership, riders and inventory never roll back.
const COUNT = 61, INTERVAL = 1 / 15;
export function remember(it, now) {
  const m=it.M;
  if (m.asleep || it.replaying) return;
  const trail=it.trail ||= { frames:[], head:0, n:0, next:0 };
  if (now<trail.next) return;
  trail.next=now+INTERVAL-0.002;
  const f=trail.frames[trail.head] ||= { time:0, rows:[] };
  f.time=now;
  for(let i=0;i<m.all.length;i++){
    const b=m.all[i], x=b.origin(), a=f.rows[i] ||= new Float64Array(7);
    a[0]=x[0]*100; a[1]=x[1]*100; a[2]=x[2]*100;
    a.set(b.q,3);
  }
  trail.head=(trail.head+1)%COUNT;
  trail.n=Math.min(COUNT,trail.n+1);
}
function fromEnd(trail,n) { return trail.frames[(trail.head+COUNT-1-n)%COUNT]; }
export function begin(it) {
  const trail=it.trail;
  if (!trail || trail.n<3 || it.replaying) return false;
  const last=fromEnd(trail,0);
  it.replaying={ time:last.time, end:Math.max(last.time-4,fromEnd(trail,trail.n-1).time), index:1,
    rows:last.rows.map(()=>new Float64Array(7)) };
  it.M.rest();
  it.old.fill(null);
  return true;
}
export function cancel(it) {
  if (it.replaying) it.M.wake();
  it.replaying=null; it.trail=null;
}
export function reverse(it,dt) {
  const r=it.replaying, trail=it.trail;
  r.time=Math.max(r.end,r.time-Math.min(dt,0.1));
  while (r.index<trail.n-1 && fromEnd(trail,r.index).time>r.time) r.index++;
  const a=fromEnd(trail,r.index), b=fromEnd(trail,r.index-1);
  const mix=(r.time-a.time)/Math.max(0.0001,b.time-a.time);
  for(let i=0;i<r.rows.length;i++) {
    const x=a.rows[i], y=b.rows[i], out=r.rows[i];
    const sign=x[3]*y[3]+x[4]*y[4]+x[5]*y[5]+x[6]*y[6]<0 ? -1 : 1;
    for(let j=0;j<7;j++) out[j]=x[j]*(1-mix)+y[j]*mix*(j<3 ? 1 : sign);
  }
  it.M.setPoses(r.rows);
  if (r.time<=r.end) { cancel(it); it.sendT=0; }
}
