import * as T from 'three';
import {miniature} from './miniatures.js';

// An original canvas study of Leutze's public-domain 1854 composition.
// Visual reference https://commons.wikimedia.org/wiki/File:Washington_Rallying_the_Troops_at_Monmouth_1854_Emanuel_Leutze.jpg
// Each viewer owns its texture. Nothing is painted until an inspection.
function monmouthCanvas(){
  const canvas=document.createElement('canvas');
  canvas.width=1204;canvas.height=720;
  const g=canvas.getContext('2d');
  g.scale(2,1.8);
  let seed=1854;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const p=(ink,path)=>{g.fillStyle=ink;g.fill(new Path2D(path))};
  const stroke=(ink,w,path)=>{
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=ink;g.lineWidth=w;g.stroke(new Path2D(path));
  };
  const oval=(ink,x,y,w,h,r=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);g.fillStyle=ink;g.fill();
  };
  const ramp=(x,y,u,v,...colors)=>{
    const t=g.createLinearGradient(x,y,u,v);
    colors.forEach((ink,i)=>t.addColorStop(i/(colors.length-1),ink));return t;
  };
  const ink='#231c23',ochre='#bb8045',ivory='#ffedc3',clay='#a4542e',rust='#743b2d';
  const smoke=ramp(255,-25,300,185,'#443f55','#978593','#f3cd98','#b58461','#653d38');
  g.fillStyle=smoke;g.fillRect(0,0,602,400);
  const light=g.createRadialGradient(340,86,4,340,86,208);
  light.addColorStop(0,'#ffe6b7');light.addColorStop(1,'#fff2d800');
  oval(light,340,86,216,216);
  p('#665746','M0 93L107 122 218 91 266 81 346 95 431 151 602 121V320H0Z');
  p('#967657','M147 141L268 81 324 93 289 95 379 166Z');
  for(let i=0;i<120;i++){
    const x=222+rand()*380,y=30+rand()*100+Math.sin(x*.033)*12;
    oval(x>445?'#b8885b30':'#fde4cf1f',x,y,8+rand()*38,3+rand()*16,-.26);
  }
  for(let i=0;i<28;i++){
    const x=275+rand()*145,y=79+rand()*22;
    oval('#483037a6',x,y,6,3);oval('#39232c',x,y-6,1.4,2.3);
    stroke('#53332a',1.1,'M'+x+' '+y+'l-2 -6 3 -2');
  }
  for(const [u,v,s] of [[10,106,.8],[51,118,.42],[114,89,1.2],[160,111,1.35],[203,108,.88],[556,123,.65]]){
    stroke('#362524',s*4,'M'+(u+17)+' 178L'+u+' '+(v-24));
    for(let i=0;i<178;i++){
      const x=(rand()+rand()-1)*43,y=(rand()+rand()-1)*41;
      oval(x+y>20?'#75573f93':i%3?'#302934b8':'#221e29aa',u+x*s,v+(y-8)*s,rand()*10*s,rand()*8*s);
    }
  }
  p(ramp(250,220,340,403,'#76634c','#867048','#43402b','#2e2a21'),'M0 174Q205 223 360 200T604 190V403H0Z');
  for(let i=0;i<1250;i++){
    const x=rand()*602,y=190+rand()*214;
    oval(i%3?'#e7ba6533':'#21162844',x,y,rand()*6,rand()*1.8,-.47);
  }
  stroke('#3d261d',2,'M139 196L56 106');
  p('#863622','M69 118Q83 137 118 135L88 145 102 164 74 148Z');
  function head(x,y,s,facing=1){
    g.save();g.translate(x,y);g.scale(s*facing,s);
    p('#3b2523','M-6 -2L7 -6 12 5 10 16 2 12 -3 7Z');
    p(ramp(-6,1,7,8,'#f9c77b','#ac5c37','#49232a'),'M-8 -4L5 -6 8 1 4 6 2 12 -5 10 -6 6 -10 5 -7 1Z');
    p('#eac18d','M-7 1L-9 5 -7 5 -3 3 -5 3Z');
    stroke('#442220',1,'M-6 1l4 -.5M-6 7l4 1');
    p(ink,'M-15 -10L-5 -7Q1 -16 9 -11L14 -13 11 -2Q4 -5 -5 -2L-11 -3Z');
    stroke('#cea365',.85,'M-14 -9L-8 -4Q4 -8 10 -3L14 -12');
    oval('#b19261',7,-6,2,2);g.restore();
  }
  // Ranks receding towards the crest of the hill.
  function rank(x,y,s,color,side){
    g.save();g.translate(x,y);g.scale(side*s,s);
    stroke('#332523',2,'M19 58L-14 -53');stroke('#cbbaa0',1,'M-14 -53l-5 -21');
    p(color,'M-14 16Q-6 6 6 9L17 16 13 47 21 69 2 58 -19 72 -13 44Z');
    p('#b3a178','M-9 10L11 46 8 48 -12 13Z');
    p('#2d2531','M8 14L16 19 12 39 1 42 6 36Z');
    stroke('#e8c084',3,'M-1 27L10 36');head(0,0,.84);g.restore();
  }
  for(let i=0;i<54;i++){
    const x=rand()*602,y=119+rand()*63,s=.25+(y-109)/100;
    rank(x,y,s,[rust,'#43404a','#80503b','#ac8455'][i%4],x>310?1:-1);
  }
  for(let i=0;i<52;i++)oval('#e8c69c13',180+rand()*310,110+rand()*126,4+rand()*65,6+rand()*25,-.3);
  // The officers closing in from the two sides.
  for(const [x,y,s,col,d] of [[532,147,1.52,'#481f22',1],[78,175,1.38,'#655036',-1],[122,171,1.06,'#253142',-1],[213,142,1.2,'#342c2c',-1],[20,199,1.65,'#342c3c',-1]]){
    for(const j of [-1,1])stroke('#3e3130',s*7,'M'+x+' '+(y+55*s)+'l'+(j*s*12)+' '+(51*s));
    rank(x,y,s,col,d);
  }
  p(ramp(231,172,265,215,'#fff0c5','#8f8371','#dbc39b','#4b4039'),'M165 245Q169 194 201 202Q236 218 241 149L248 158 256 146 256 164 279 182 274 194 262 191 249 184Q298 245 263 265L232 280 213 255Z');
  stroke('#40281d',2,'M209 197Q288 228 269 181L256 166M248 177L253 167');
  oval('#302020',261,172,2,2);
  p('#624333','M445 187L457 162 493 151 506 143 505 156Q553 168 574 263L551 287 502 193Z');
  p('#835032','M448 219Q495 166 535 202L556 265 522 246 510 281 462 247 471 215Z');
  stroke('#c79650',4,'M454 213Q489 177 519 199');
  p('#332129','M448 218L477 214 490 229 475 227 468 236Z');
  // Chestnut horse, forelegs tucked and reins drawn taut.
  const bay=ramp(337,178,368,285,'#553030','#231820','#6b3625','#30171a','#130f18');
  p('#28191b','M415 230Q462 209 482 306L478 337 464 312 462 284 431 253Z');
  p(bay,'M392 218Q444 210 455 280L473 286 485 329 473 334 465 303 438 293 418 274Q421 292 454 315L451 326 420 305 392 276 332 283 298 300 270 332 263 345 251 340 278 299 293 285 262 265 245 287 251 304 241 310 235 288 250 256 265 256 298 267Q324 211 347 178L322 181 311 164Q321 146 351 147L348 136 360 143 380 136 371 151Q395 170 392 218Z');
  p('#381d1b','M313 156L339 145 360 146 349 158 322 168Z');
  stroke('#ac6241',2,'M316 158L344 147 356 148M299 262Q311 232 320 219M278 312L294 297 319 285');
  stroke('#100e18',4,'M321 179Q342 205 402 198M351 145L340 172 319 172 315 162M363 150Q388 166 377 200');
  stroke('#ac8149',1.4,'M321 181Q342 207 402 200M350 147L340 171 319 172');
  oval('#f1b565',342,157,2,1.3);oval('#1e1720',318,166,2.6,2.2);
  p('#29212a','M350 217L410 213 438 267 398 275 366 251 315 248Z');
  stroke('#bc8949',3,'M314 248L366 251 398 275 438 267');
  for(let i=0;i<18;i++)oval(ochre,319+2.6*i,244+i*.15,1.1,1.4);
  // Saber, sleeve, buff waistcoat and deep blue riding coat.
  stroke('#655450',2.1,'M386 95Q373 44 346 16');
  stroke('#f8deac',1,'M383 81Q369 37 345 16');
  stroke('#f5c369',4,'M378 96L392 91');
  p('#322533','M388 151L379 98 391 97 403 145 425 151 438 178 433 204 416 216 455 250 414 238 384 216 365 217Z');
  p('#f1c078','M382 98L381 89 388 84 393 96 391 106Z');
  p(ramp(376,172,413,194,ivory,'#e3b267','#855035'),'M401 142L414 152 399 205 382 212 368 211 384 183 391 154Z');
  for(let j=0;j<6;j++)stroke('#8a502c',1.7,'M'+(391-j*2)+' '+(162+6*j)+'l13 4');
  p('#db974a','M412 159L417 149 439 161 435 169 423 164Z');
  p('#52404b','M421 165L435 168 438 197 427 206 407 207 404 194 422 191Z');
  p('#ecbd75','M416 194L414 207 392 205 385 198 391 194 396 199 404 195Z');
  p('#ffedcd','M396 144L413 146 407 157 396 166 400 153 388 159Z');
  head(411,130,1.28);
  p('#d0a57e','M421 132Q433 128 431 145L436 151 425 147 418 143Z');
  p(ramp(371,218,401,237,'#9c6d39','#e3b96c','#624231'),'M407 209L409 231 396 243 400 255 384 260 375 242 386 222 370 211Z');
  p('#1c1820','M378 248L403 243 398 266 393 294 403 303 394 311 371 298 385 291Z');
  stroke('#f1c688',2,'M380 292L392 287 401 263');
  // Foreground drummer and the running infantryman in a buckskin coat.
  rank(552,272,1.52,'#474254',1);
  oval('#433132',520,311,39,31,-.49);oval('#593738',503,319,29,30);
  oval('#a28257',503,319,26,27);oval('#806446',506,319,23,24);
  stroke('#eed59a',2,'M510 282l32 13 -10 14 16 7M527 268l-19 -22');
  p('#271e20','M183 264L161 319 107 350 80 393 123 364 166 339 204 375 230 379 198 342 180 314Z');
  p(ramp(135,249,199,301,'#f1d08a','#775132','#4f3429','#ad7c44'),'M122 274L157 235 175 225 209 237 194 272 176 315 145 330 129 313 142 294Z');
  stroke('#e1ac60',4,'M127 279L160 245 148 279 161 270M139 319L174 304 159 288');
  stroke('#38282a',6,'M15 401L149 312 183 300');
  stroke('#ad8957',1.4,'M45 378L144 312');
  head(190,226,1.24,-1);
  oval('#57402c',184,221,16,11,-.5);
  for(const [x,y] of [[125,365],[259,390],[547,366]]){
    head(x,y,1.74,-1);oval('#30212a',x-6,y+37,49,31,.33);
  }
  for(let i=0;i<4600;i++){
    const x=rand()*602,y=rand()*400;
    oval(i%2?'#ffcf9125':'#180e2020',x,y,rand()*2+.35,.25+rand()*.62,-.75);
  }
  const vignette=g.createRadialGradient(348,176,75,308,190,348);
  vignette.addColorStop(0,'#21182000');vignette.addColorStop(1,'#150c1a91');
  g.fillStyle=vignette;g.fillRect(0,0,602,400);
  return canvas;
}

// Canvas size from the Smithsonian catalogue, NPG CA470066. The mouldings,
// wall panel and hanging elevation are estimates, not a room survey.
export function monmouthFigure(parent,room=false){
  const W=6.629,H=3.962;
  const art=miniature(),wood='#573827',shadow='#392519',gold='#d6a94f';
  const slab=(x,y,z,w,h,d,color)=>art.box(color,x,y,z,w,h,d);
  if(room){
    // A short section of the south wall. Keep the camera inside Doe's shell.
    slab(0,0,-.54,19,11,.3,'#bfa477');
    for(const side of [-1,1]){
      slab(4.12*side,0,-.26,.47,11,.26,wood);
      for(let i=-2;i<=2;i++)slab(4.12*side+i*.072,0,-.108,.032,11,.055,'#865c37');
      slab(6.55*side,0,-.28,4.33,11,.2,'#aa8966');
      slab(4.12*side,2.96,-.19,.75,.31,.38,'#936032');
    }
    for(const y of [-2.64,2.76,3.22])slab(0,y,-.25,18,.15,.33,wood);
    slab(0,-3.92,-.25,18,2.45,.23,wood);
    for(let i=-7;i<=7;i++)slab(i*1.15,-3.92,-.1,.07,2.45,.08,'#936333');
  }
  slab(0,0,-.175,W+.51,H+.51,.31,shadow);
  let gap=0;
  for(const [r,z,color] of [[.028,.04,'#ffdb87'],[.04,.03,'#926323'],[.08,.058,gold],[.034,.022,'#563217'],[.06,.074,'#d6a041'],[.024,.084,'#ffe49b']]){
    for(const side of [-1,1]){
      slab(0,(H/2+gap+r/2)*side,z-.042,W+2*(gap+r),r,.084,color);
      slab((W/2+gap+r/2)*side,0,z-.042,r,H+2*gap,.084,color);
    }
    gap+=r;
  }
  const frame=art.mesh(parent);
  if(room){
    frame.material.dispose();
    frame.material=new T.MeshBasicMaterial({vertexColors:true});
  }
  const map=new T.CanvasTexture(monmouthCanvas());
  map.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map}));
  face.name='Washington Rallying the Troops at Monmouth';
  parent.add(face);
}
