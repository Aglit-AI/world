// A small independent sky while the game renderer compiles. No image, WebGL or module dependencies.
(() => {
  const screen = document.getElementById('boot-screen');
  const canvas = screen?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI, rad = Math.PI / 180;
  const {sin, cos} = Math;
  let seed = 73;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 480}, () => [rand(),rand(),rand(),rand()*tau]);

  // Hand sketched coastlines, longitude/latitude. Keep equal spacing towards the poles.
  const shores = [
    [-168,66,-155,71,-125,69,-96,74,-80,69,-94,57,-80,52,-63,61,-53,48,-71,44,-81,30,-81,25,-87,31,-97,27,-94,18,-84,21,-88,15,-78,8,-85,9,-105,20,-116,31,-125,48,-130,55,-144,61,-164,55],
    [-81,9,-70,12,-53,5,-49,-1,-35,-7,-41,-20,-52,-29,-59,-38,-68,-55,-74,-49,-72,-22,-81,-5],
    [-73,78,-47,84,-16,80,-22,70,-44,59,-54,67],
    [-17,15,-10,30,0,36,12,37,23,31,33,31,42,12,51,11,42,-3,40,-15,34,-23,27,-34,17,-35,12,-18,13,-5,8,5,-9,5],
    [-10,36,-9,44,1,44,-5,49,10,55,6,59,21,71,33,68,30,60,48,68,98,77,117,72,135,72,179,66,161,55,140,49,127,36,120,39,120,24,108,20,105,10,98,19,101,3,94,15,88,22,78,7,69,23,58,25,49,30,58,18,45,12,36,31,28,38,18,43,12,45,16,38,5,43],
    [112,-22,124,-14,136,-15,142,-10,154,-26,146,-39,133,-32,115,-35],
    [95,6,106,-6,122,-9,113,-9,101,-4],[109,1,117,7,120,-5,110,-4],
    [130,32,143,45,141,36],[47,-25,50,-13,44,-18],[-8,51,-5,59,2,51],
    [165,-46,178,-37,175,-43],[130,-3,151,-6,143,-10]
  ];
  function inside(poly,x,y) {
    let hit = false;
    for (let i=0,j=poly.length-2;i<poly.length;j=i,i+=2) {
      const a=poly[i+1], b=poly[j+1];
      if ((a>y)!==(b>y) && x<poly[i]+(y-a)*(poly[j]-poly[i])/(b-a)) hit=!hit;
    }
    return hit;
  }
  const land=[];
  for(let lat=-55;lat<84;lat+=2.35) {
    const r=cos(lat*rad);
    for(let lon=-180+rand()*2;lon<180;lon+=2.35/r) {
      if (shores.some(p=>inside(p,lon,lat))) land.push([r*sin(lon*rad),-sin(lat*rad),r*cos(lon*rad),rand()]);
    }
  }

  let w,h,R,last=-Infinity;
  const start=performance.now();
  function glow(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'transparent');
    ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function spark(x,y,r) {
    glow(x,y,r*3,'#ffc87499');
    ctx.fillStyle='#fff7d7';
    ctx.beginPath();
    for(let i=0;i<8;i++) {
      const k=i%2 ? .19*r : r;
      ctx.lineTo(x+cos(i*tau/8)*k,y+sin(i*tau/8)*k*1.35);
    }
    ctx.fill();
  }
  function orbit(t,angle,scale,speed) {
    ctx.save();
    ctx.rotate(angle);
    ctx.scale(scale,scale);
    const a=t*speed+angle;
    ctx.lineWidth=1/scale;
    ctx.strokeStyle='#fce6ad55';
    ctx.beginPath(); ctx.ellipse(0,0,R,R*.32,0,0,tau); ctx.stroke();
    for(let i=0;i<46;i++) {
      ctx.globalAlpha=(1-i/46)**2;
      ctx.beginPath(); ctx.ellipse(0,0,R,R*.32,0,a-(i+1)*.034,a-i*.034);
      ctx.strokeStyle='#ffe5a0'; ctx.lineWidth=2/scale; ctx.stroke();
    }
    ctx.globalAlpha=1;
    spark(R*cos(a),R*.32*sin(a),R*.062);
    ctx.restore();
  }
  function frame(now) {
    if (!screen.isConnected || screen.classList.contains('gone')) return;
    if (!motion.matches) requestAnimationFrame(frame);
    if (now-last<32) return;
    last=now;
    const t=motion.matches ? 4 : (now-start)/1000;
    if(w!==canvas.clientWidth || h!==canvas.clientHeight) {
      w=canvas.clientWidth; h=canvas.clientHeight;
      if (!w || !h) {w=0;return;}
      const d=Math.min(devicePixelRatio,1.6,Math.sqrt(1600000/(w*h)));
      canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
      ctx.setTransform(d,0,0,d,0,0);
      R=Math.min(h*.201,w*.275);
    }
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*.5,h*.56);
    ctx.fillStyle='#cef1ff';
    for(const [u,v,size,phase] of stars) {
      const z=(size+.017*t)%1, k=.46+.66*z;
      const x=(u-.5)*w*k*2, y=(v-.5)*h*k*2;
      const s=.6+1.6*z*z;
      ctx.globalAlpha=(.6+.34*sin(t*1.8+phase))*Math.min(1,10*z);
      ctx.fillRect(x,y,s,s);
    }
    ctx.globalAlpha=1;
    glow(0,0,R*1.92,'#2583c6aa');
    ctx.save();
    ctx.rotate(-.27);
    const sea=ctx.createRadialGradient(0,0,0,0,0,R);
    sea.addColorStop(0,'#06122f');sea.addColorStop(.82,'#0a3360');
    sea.addColorStop(.97,'#176a94');sea.addColorStop(1,'#83e4ff');
    ctx.fillStyle=sea; ctx.beginPath(); ctx.arc(0,0,R,0,tau);ctx.fill();
    ctx.lineWidth=.8; ctx.strokeStyle='#bcedff42';
    const a=t*.19-.32,c=cos(a),s=sin(a);
    for(let i=-3;i<=3;i++) {
      const y=R*sin(i*.39), x=R*cos(i*.39);
      ctx.beginPath();ctx.moveTo(-x,y);ctx.lineTo(x,y);ctx.stroke();
    }
    for(let i=0;i<12;i++) {
      const k=sin(a+i*Math.PI/12);
      ctx.beginPath();ctx.ellipse(0,0,R*Math.abs(k),R,0,k>0?-Math.PI/2:Math.PI/2,k>0?Math.PI/2:Math.PI*1.5);ctx.stroke();
    }
    ctx.fillStyle='#bcffff';
    for(const [x,y,z,l] of land) {
      const depth=z*c-x*s;
      if(depth<=0)continue;
      const r=R*(.004+.006*l)*(.55+.45*depth);
      ctx.globalAlpha=.48+.52*l;
      ctx.beginPath();ctx.arc(R*(x*c+z*s),R*y,r,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.restore();
    orbit(t,-.31,1.58,.83);
    orbit(t,.51,1.32,.58);
    // A travelling point stitches the outlying stars into two constellations.
    for(const side of [-1,1]) {
      const span=Math.min(w*.46,R*3.65);
      let x=side*span,y=-R*.98;
      for(let i=0;i<7;i++) {
        const nx=side*(span-(span-R*1.13)*(i+1)/7);
        const ny=R*(.65*sin(i*2.3+side)+.16*i-.51);
        const f=Math.min(1,Math.max(0,(t%8)*2.6-i));
        ctx.strokeStyle='#f9dc9388';ctx.lineWidth=.85;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(nx-x)*f,y+(ny-y)*f);ctx.stroke();
        spark(x,y,R*(.023+.014*sin(i*2+t)));
        if(f>0&&f<1)spark(x+(nx-x)*f,y+(ny-y)*f,R*.06);
        x=nx;y=ny;
      }
    }
    ctx.restore();
  }
  function refresh() {last=-Infinity; if(motion.matches) frame(performance.now());}
  const observer=new ResizeObserver(refresh);
  observer.observe(canvas);
  const change=()=>motion.matches ? refresh() : requestAnimationFrame(frame);
  motion.addEventListener('change',change);
  const done=new MutationObserver(()=>{
    if(!screen.classList.contains('gone'))return;
    observer.disconnect();motion.removeEventListener('change',change);done.disconnect();
  });
  done.observe(screen,{attributes:true,attributeFilter:['class']});
  change();
})();
