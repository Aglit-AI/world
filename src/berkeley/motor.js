// Four-stroke firing impulses, intake and contact noise share the effects bus.
// The gain envelope expires even if the next simulation tick never arrives.
export function motor({ac,out},type){
  const gt=type===18,utility=type===4||type===10;
  const cylinders=gt||type===10?6:4;
  const master=ac.createGain(),nodes=[];
  master.gain.value=0;master.connect(out);
  function band(kind,hz,q){
    const filter=ac.createBiquadFilter(),level=ac.createGain();
    filter.type=kind;filter.frequency.value=hz;filter.Q.value=q;
    level.gain.value=0;filter.connect(level);level.connect(master);
    return {input:filter,hz:filter.frequency,volume:level.gain};
  }
  function run(source,port){
    source.connect(port.input);source.start();nodes.push(source);
  }
  const exhaust=band('lowpass',460,.8),intake=band('bandpass',360,1.4);
  const tyres=band('bandpass',980,6),air=band('lowpass',620,.6);
  const crank=ac.createOscillator(),pulse=ac.createOscillator();
  crank.type='triangle';
  const real=new Float32Array(18),imag=new Float32Array(18);
  for(let i=1;i<imag.length;i++){
    real[i]=Math.cos(.22*i)*Math.exp(-.21*i);
    imag[i]=Math.sin(.22*i)*Math.exp(-.21*i);
  }
  pulse.setPeriodicWave(ac.createPeriodicWave(real,imag));
  run(pulse,exhaust);run(crank,intake);
  const buffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=buffer.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const noise=ac.createBufferSource();noise.buffer=buffer;noise.loop=true;
  run(noise,tyres);noise.connect(air.input);
  let last=-1;
  function tick(r,speed){
    const t=ac.currentTime;
    if(t-last<.025)return;
    last=t;
    const hz=r.rpm*cylinders/120,load=r.shift>0?0:r.throttle;
    const set=(param,target)=>param.setTargetAtTime(target,t,.039);
    set(pulse.frequency,hz);set(crank.frequency,hz*.503);
    set(exhaust.hz,(utility?235:380)+load*510+hz*1.95);
    set(exhaust.volume,.052+.092*load+.024*r.rpm/r.redline);
    set(intake.hz,115+hz*.8);set(intake.volume,.048+.062*load);
    set(tyres.hz,r.loose?440:890+350*r.scrub+speed*3);
    set(tyres.volume,r.scrub*(r.loose?.19:.52));
    set(air.hz,(r.loose?1080:320)+speed*19);
    set(air.volume,Math.min(.24,speed*(r.loose?.009:.0025)));
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(r.view===1?.68:.84,t,.025);
    master.gain.setTargetAtTime(0,t+.16,.055);
  }
  return {tick,dispose(){
    const t=ac.currentTime;
    master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(0,t,.012);
    for(const source of nodes)source.stop(t+.07);
    noise.onended=()=>master.disconnect();
  }};
}
