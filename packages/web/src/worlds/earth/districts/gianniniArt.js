import {credit} from './artCredits.js';
// Giannini Hall, William C. Hays, 1930. Campus coordinates are metres.
// Hays' two entrances, square loggia piers, urns and Ellah Hays' figures:
// https://npgallery.nps.gov/NRHP/GetAsset/f57a5eaf-5772-449f-8f05-0252c204b52c#page=23
// https://odac.berkeley.edu/wayfinding/campus-buildings/giannini-hall
// Southeast forecourt, USDA historical photograph, figure 35:
// https://www.govinfo.gov/content/pkg/GOVPUB-A13-PURL-gpo74039/pdf/GOVPUB-A13-PURL-gpo74039.pdf#page=131
// The mapped shell, path ends and roof remain authoritative. Secondary bays,
// ornament, proportions, stair profiles and planting are visual estimates.
import {box as solid} from '../../../mechanics/climb/solids.js';

const marble='#efe2c9',stucco='#d9c6a9',sand='#c0a787',ochre='#b78859';
const iron='#373f42',glass='#496372',bronze='#936536',shade='#786652';
const sides=[-1,1];
const artId='berkeley-giannini-harvest';
export const gianniniWorks={
  [artId]:{
    name:'Agricultural figures at Giannini Hall',artist:'Ellah Hays',material:'Cast concrete',
    place:'Giannini Hall, UC Berkeley',type:'relief',
    tags:['sculpture','grain','harvest','agriculture','window','farm','stone','east facade'],
    year:1930,
    credits:[credit('ellah-hays','designer')],
    hint:'Follow the east wall of Giannini Hall.',
    fact:'Ellah Hays brought the harvest all the way up to the top floor of Giannini Hall. Beside the east windows, her figures lift bags of grain high above the ground.',
    source:'https://npgallery.nps.gov/NRHP/GetAsset/f57a5eaf-5772-449f-8f05-0252c204b52c#page=23'
  }
};

// At this scale each cast figure reads as a tapered robe, a head,
// two lifted arms and the bound neck of a grain sack.
export function harvest(a,base,{slab,point,quad,stroke}){
  slab(a,base+1.28,.16,.74,2.67,.31,sand);
  slab(a,base-.08,.25,.9,.16,.53,marble);
  function form(profile){
    for(let j=1;j<profile.length;j++){
      const [y0,w0,d0]=profile[j-1],[y1,w1,d1]=profile[j];
      for(const s of sides){
        const p=point(a+s*w0,base+y0,.33),q=point(a+s*w1,base+y1,.33);
        const r=point(a,base+y1,d1),t=point(a,base+y0,d0);
        if(s===1)quad(t,p,q,r,stucco);
        else quad(p,t,r,q,marble);
      }
    }
  }
  form([[0,.28,.48],[.83,.16,.56],[1.28,.25,.53],[1.37,.08,.48],
        [1.5,.13,.61],[1.64,.12,.57],[1.71,.06,.41]]);
  for(const s of sides){
    stroke(a+s*.18,base+1.25,a+s*.32,base+1.51,.49,.14,marble);
    stroke(a+s*.32,base+1.51,a+s*.22,base+1.91,.49,.12,marble);
  }
  form([[1.81,.21,.52],[1.97,.29,.61],[2.27,.22,.57],[2.41,.09,.46],[2.55,.17,.55]]);
  slab(a,base+2.398,.46,.25,.05,.13,ochre);
}

export function gianniniStyle(b,style){
  if(!style||b.name!=='Giannini Hall'||b.model||b.campusArt||b.authored||
     style.spec||style.north||style.west||b.rim.length!==1)return style;
  const r=b.rim[0];
  if(r.length!==15||Math.hypot(r[2][0]+406,r[2][1]+162.1)>.25||
      Math.hypot(r[9][0]+379.7,r[9][1]+134.2)>.25)return style;
  return {...style,giannini:true,type:'classical',mode:'scan',coat:stucco,tile:'#b46440',frame:sand};
}

// The west gallery, south wing and southeast steps each span a path vertex.
// Center the entrance on that vertex, even on the asymmetric west gallery.
export function gianniniArt(b,{i,ring,sign,ground,box,tri,quad,signs,store,offset,parent,registerCampusArt}){
  if(ring!==b.rim[0]||!b.styleInfo?.giannini)return false;
  if(i===2||i===6||i===9)return true;
  const west=i===1,portal=i===8,wing=i===5||i===13,east=i===10;
  const split=west||i===5||portal;
  const [x,z]=ring[i],[u,v]=ring[(i+(split?2:1))%ring.length];
  const L=Math.hypot(u-x,v-z),nx=sign*(v-z)/L,nz=sign*(x-u)/L,yaw=Math.atan2(nx,nz);
  const [cx,cz]=split?ring[i+1]:[(x+u)/2,(z+v)/2];
  const point=(a,y,d)=>[cx+nz*a+nx*d,y,cz-nx*a+nz*d];
  const grade=(a,d)=>ground(cx+nz*a+nx*d,cz-nx*a+nz*d);
  const low=b.base+1.46,top=b.eave;
  function slab(a,y,d,w,h,t,c,contact=false){
    const p=point(a,y,d);
    box(...p,w,h,t,yaw,c,c===glass?'pane':undefined);
    if(store&&contact)store.add(solid(p[0]+offset.x,p[2]+offset.z,w/2,t/2,yaw,
      contact==='foot'?-Infinity:offset.y+y-h/2,offset.y+y+h/2,'wall'));
  }
  // Narrow fillets, grille diagonals and raised stems share the facade mesh.
  function stroke(a,y,c,h,d,width,ink){
    const k=width*.5/Math.hypot(c-a,h-y),dx=(h-y)*k,dy=(a-c)*k;
    quad(point(a+dx,y+dy,d),point(c+dx,h+dy,d),point(c-dx,h-dy,d),point(a-dx,y-dy,d),ink);
  }
  function urn(a,y,d,size){
    const profile=[[0,.28],[.12,.28],[.18,.13],[.29,.12],[.47,.33],[.68,.39],[.9,.27],[.95,.32],[1,.32]];
    const lathe=(j,h,r)=>point(a+size*r*Math.cos(j*Math.PI/5),y+h*size,d+size*r*Math.sin(j*Math.PI/5));
    for(let j=0;j<10;j++){
      for(let k=1;k<profile.length;k++){
        const bottom=profile[k-1],upper=profile[k];
        quad(lathe(j,...bottom),lathe(j,...upper),lathe(j+1,...upper),lathe(j+1,...bottom),k===2||k===7?sand:marble);
      }
      tri(lathe(j+1,1,.32),lathe(j,1,.32),point(a,y+size,d),shade);
    }
  }
  function window(a,y,w,h,d=.17){
    const mid=y+h/2;
    slab(a,mid,d,w+.23,h+.21,.19,shade);
    slab(a,mid,d+.104,w,h,.05,glass);
    slab(a,mid,d+.158,.073,h,.072,iron);
    slab(a,y+h*.68,d+.158,w,.068,.072,iron);
    slab(a,y-.13,d+.06,w+.44,.14,.48,marble);
  }
  function gate(a,y,w,h,primary=false){
    const [px,,pz]=point(a,y,0);
    const door={x:px,y,z:pz,normal:yaw,length:w,primary};
    b.doors.push(door);
    // Map arrivals sample bare terrain before the climb store can support
    // the player. Start on the path beyond the lower flight (7.2–10.4 m).
    if(primary)b.entry={...door,id:'cal-giannini-main',side:'southeast',approach:11.8,evidence:'modeled facade'};
    slab(a,y+h/2,.23,w+.46,h+.3,.36,shade);
    slab(a,y+h/2,.43,w,h,.075,'#283942');
    for(let j=-4;j<=4;j++){
      const p=a+j*w/8;
      slab(p,y+h/2,.51,j%4 ? .043 : .1,h,.065,iron);
      if(j<4){
        const q=p+w/8,m=(p+q)/2;
        for(const [base,dy] of [[.17,.5],[h-.76,.57]]){
          stroke(p,y+base,m,y+base+dy,.554,.04,bronze);
          stroke(m,y+base+dy,q,y+base,.554,.04,bronze);
        }
      }
    }
    for(const h0 of [.15,.75,h-.78,h-.12])slab(a,y+h0,.517,w,.09,.086,iron);
    for(const s of sides)slab(a+s*.13,y+1.19,.59,.053,.48,.092,'#d4aa58');
  }
  function railing(a,y,d,w){
    const count=Math.ceil(w/.25);
    for(let j=0;j<=count;j++)slab(a+w*(j/count-.5),y+.49,d,.043,.98,.055,iron);
    for(const Y of [.16,.85,1.01])slab(a,y+Y,d,w+.12,.056,.1,iron);
  }
  function shrub(a,d,r,h){
    const y=grade(a,d);
    const pt=(j,k,t)=>point(a+r*t*Math.cos(j*Math.PI/4),y+k*h,d+r*t*.74*Math.sin(j*Math.PI/4));
    for(let j=0;j<8;j++){
      const m=pt(j,.36,1),n=pt(j+1,.36,1),q=pt(j,.8,.72),p=pt(j+1,.8,.72);
      tri(point(a,y-.12,d),m,n,'#394832');
      quad(m,q,p,n,j%2?'#516b3c':'#5d733d');
      tri(q,pt(0,1,0),p,j%3?'#798b4f':'#839158');
    }
  }
  const center=(x+u-2*cx)*nz/2-(z+v-2*cz)*nx/2;
  slab(center,top-.33,.25,L+.12,.24,.61,shade);
  slab(center,top-.16,.32,L+.25,.18,.84,marble);
  slab(center,top-.024,.27,L+.28,.12,.97,'#974b34');
  function plinth(a,w){
    slab(a,low-.24,.16,w,.39,.38,sand);
    slab(a,low-.035,.24,w+.04,.095,.56,marble);
  }
  if(wing){
    for(const s of sides){
      const width=L/2+s*center-1.19;
      plinth(s*(1.19+width/2),width);
    }
  }else plinth(center,L);

  if(west){
    // Four urns sit between the square piers. The center bay stays open.
    const pitch=4.02,deck=low+.03;
    slab(0,deck-.68,1.09,36.85,1.36,2.35,sand,'foot');
    slab(0,deck-.07,1.13,36.9,.14,2.4,marble);
    slab(0,low+8.34,1.09,36.9,.39,2.36,stucco,true);
    slab(0,low+8.62,1.21,37.1,.16,2.66,marble);
    for(let k=-4;k<=4;k++){
      const a=k*pitch;
      if(k===0)gate(a,deck,2.65,3.64);
      else window(a,low+.61,2.17,2.61);
      window(a,low+4.54,2.17,2.67);
      window(a,low+9.17,1.86,1.97);
      if(Math.abs(k)===1||Math.abs(k)===3){
        slab(a,deck+.45,1.92,1,.9,.93,sand,'foot');
        slab(a,deck+.92,1.92,1.14,.14,1.04,marble);
        urn(a,deck+.99,1.92,1.37);
      }
    }
    for(let k=-4.5;k<=4.5;k++){
      const a=k*pitch;
      slab(a,low+4.1,1.84,.64,8.2,.68,stucco,true);
      slab(a,low+.36,1.84,.94,.72,1,marble);
      slab(a,low+7.88,1.84,.92,.54,.94,sand);
      slab(a,low+8.03,1.84,1.11,.19,1.05,marble);
      slab(a,low+4.26,2.185,.36,6.87,.044,marble);
    }
    const rise=(deck-grade(0,5.56)-.06)/8;
    for(let j=0;j<8;j++){
      const d=2.33+(j+.5)*.4,y=deck-(j+1)*rise;
      slab(0,y-.61,d,6.9,1.22,.4,sand,'foot');
      slab(0,y-.044,d,6.95,.089,.428,marble);
      for(const s of sides)slab(s*3.62,y-.19,d,.37,1.08,.4,stucco,'foot');
    }
    for(const s of sides)for(let k=0;k<6;k++)shrub(s*(5.6+1.96*k),3.3,.99,.74+.12*(k%3));
    return true;
  }

  if(portal){
    // Broad scalloped treads from the doors to a brick landing. The two
    // lateral flights meet the path at the existing survey grade.
    const deck=low,landing=deck-1.51,half=4.6;
    // Keep the scalloped render mesh. Support each flight continuously
    // from its landing down to the terrain at the player's lateral position.
    if(store){
      const flight=(a,d,w,t,top,gradeAt)=>{
        const [x,,z]=point(a,0,d);
        store.add(solid(x+offset.x,z+offset.z,w/2,t/2,yaw,-Infinity,top+offset.y,'wall',{
          noGrip:true,
          sampleTop(px,pz){
            const dx=px-offset.x-cx,dz=pz-offset.z-cz;
            return offset.y+gradeAt(dx*nz-dz*nx,dx*nx+dz*nz);
          }
        }));
      };
      flight(0,2.32,6.56,4.64,deck,(_,d)=>deck-1.51*Math.max(0,Math.min(1,(d-1.49)/3.15)));
      // Split the landing along the lower flight edges so each descent
      // starts on a flat section of the same continuous solid.
      const outer=half+2.8,inner=1.61;
      for(const s of sides)flight(s*(outer+inner)/2,5.92,outer-inner,2.56,landing,(a,d)=>{
        const run=Math.abs(a)-half;
        return run<=0?landing:landing+(grade(s*outer,d)-landing)*run/2.8;
      });
      flight(0,7.52,2*inner,5.76,landing,(a,d)=>
        d<=7.2?landing:landing+(grade(a,10.4)-landing)*(d-7.2)/3.2);
    }
    slab(0,deck-1.49,.73,6.56,2.98,1.52,sand);
    slab(0,deck-.05,.73,6.57,.1,1.53,marble);
    for(let j=0;j<10;j++){
      const d=1.49+j*.325,y=deck-(j+1)*.151;
      for(let k=-3;k<=3;k++){
        const a=k*1.08,depth=d+.1625+.28*(1-k*k/9);
        // The inner tread extends under the previous one to close the curve.
        slab(a,y-.89,depth-.17,1.08,1.78,.67,sand);
        slab(a,y-.046,depth,1.08,.093,.333,marble);
      }
    }
    slab(0,landing-.75,5.92,2*half,1.5,2.56,'#9f5840');
    for(let j=-2;j<=2;j++)slab(j*2,landing+.006,5.92,.095,.02,2.54,marble);
    for(const d of [5.16,6.99])slab(0,landing+.012,d,2*half,.022,.11,marble);
    for(const s of sides){
      const rise=(landing-grade(s*(half+2.8),6)-.05)/7;
      for(let k=0;k<7;k++){
        const a=s*(half+.2+k*.4),y=landing-rise*(k+1);
        slab(a,y-.85,5.92,.4,1.7,2.53,sand);
        slab(a,y-.054,5.92,.41,.108,2.57,marble);
      }
      for(let j=0;j<3;j++)shrub(s*(5.45+j*1.86),2.4,.93,1.12-.13*j);
    }
    // Keep the axis of the mapped walk open. A short lower run takes up
    // the terrain drop at the front of the apron.
    const rise=(landing-grade(0,10.43)-.04)/8;
    for(let j=0;j<8;j++){
      const d=7.2+(j+.5)*.4,y=landing-rise*(j+1);
      slab(0,y-.72,d,3.22,1.44,.4,sand);
      slab(0,y-.046,d,3.26,.092,.42,marble);
    }
    for(const s of sides){
      slab(s*3.17,landing+.22,7.11,2.91,.72,.26,stucco,'foot');
      slab(s*3.17,landing+.62,7.11,3,.11,.36,marble);
      slab(s*4.09,deck-1.12,2.25,.5,2.7,4.52,sand,'foot');
      railing(s*3.16,landing+.68,7.11,2.93);
    }
    const y=grade(-8.45,4.22);
    slab(-8.45,y+1.93,4.22,.115,3.89,.115,iron,'foot');
    slab(-8.45,y+3.92,4.22,.44,.52,.44,'#ffe8af');
    for(const h of [3.61,4.22])slab(-8.45,y+h,4.22,.54,.1,.54,iron);

    if(b.arrivalDoor){
      for(const s of sides)slab(s*3.315,low+1.345,.16,4.23,2.83,.31,marble);
      slab(0,low+6.195,.16,10.86,6.87,.31,marble);
    }else slab(0,low+4.78,.16,10.86,9.7,.31,marble);
    slab(0,low+9.66,.4,11.48,.31,.95,sand);
    slab(0,low+9.94,.46,11.72,.22,1.08,marble);
    if(!b.arrivalDoor)gate(0,deck,2.84,3.58,true);
    for(const s of sides){
      window(s*3.55,low+.48,1.55,2.82,.4);
      for(const a of [2.36,4.8]){
        slab(s*a,low+4.51,.43,.55,9.02,.35,stucco);
        slab(s*a,low+9.15,.51,.8,.29,.61,marble);
      }
      urn(s*3.55,low+5.82,.59,1.51);
      slab(s*3.55,low+5.66,.51,1.66,.32,.7,sand);
    }
    for(let n=-2;n<=2;n++){
      for(let k=0;k<8;k++){
        const t=k*Math.PI/4;
        stroke(n*.75,low+8.64,n*.75+.29*Math.cos(t),low+8.64+.32*Math.sin(t),.389,.084,ochre);
      }
    }
    window(0,low+5.04,3.65,2.99,.41);
    slab(0,low+4.19,.44,7.18,.67,.45,sand);
    signs.push({name:'GIANNINI HALL',engraved:true,theme:{tint:'#4f402e'},plaque:low+4.2,
      projection:.69,letterHeight:.34,front:{a:cx,c:cz,nx,nz,l:6.8}});
    for(const s of sides)for(let k=0;k<3;k++){
      const a=s*(7.21+1.76*k);
      window(a,low+.69,1.23,2.49);
      window(a,low+4.97,1.23,2.42);
      window(a,low+9.09,1.23,1.78);
    }
    return true;
  }

  if(wing){
    // Short brackets under the iron balconies above the two wing doors.
    const y=grade(0,.48)+.05,balcony=low+4.03;
    gate(0,y,1.86,2.84);
    slab(0,y-.052,.44,2.47,.105,1.01,marble,'foot');
    slab(0,y+3.14,.28,2.68,.22,.71,marble);
    slab(0,balcony-.11,.65,3.31,.22,1.36,marble,true);
    for(const s of sides){
      slab(s*1.08,balcony-.37,.34,.32,.54,.75,sand);
      slab(s*1.08,balcony-.25,.45,.38,.15,.9,marble);
      for(const h of [.16,.85,1.01])slab(s*1.52,balcony+h,.73,.062,.066,1.12,iron);
      for(let j=0;j<4;j++)slab(s*1.52,balcony+.49,.35+.23*j,.045,.98,.045,iron);
    }
    railing(0,balcony,1.25,3.04);
  }

  const count=east?15:wing?5:Math.max(1,Math.round(L/3.6));
  const pitch=L/count;
  for(let k=0;k<count;k++){
    const a=center+pitch*(k-(count-1)/2),door=wing&&k===2;
    if(!door){
      if(grade(a,.6)<low-1.58)window(a,low-1.37,1.31,.68);
      window(a,low+.64,1.75,2.56);
    }
    window(a,door?low+4.17:low+4.65,1.75,door?3.02:2.54);
    window(a,low+8.98,1.63,2.17);
    if(east&&k%3===1)for(const s of sides)harvest(a+s*1.43,low+8.73,{slab,point,quad,stroke});
  }
  if(east&&parent&&registerCampusArt){
    const [ax,,az]=point(0,0,7);
    registerCampusArt(parent,artId,[[ax,az,5]]);
  }
  return true;
}
