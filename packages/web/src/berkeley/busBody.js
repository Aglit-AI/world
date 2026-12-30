import {fittings} from './busTrim.js';
import {vehicles} from '../worlds/earth/streets/roadVehicles.js';
import {drawBus,liveries} from './busModel.js';

// Keep the fleet's wheelbase, paint mask and light shader. The same shell
// stays around the passenger at street level and from the inside.
export function busBody(type,box,face,open,style){
  const [l,w,,roof]=vehicles[type],double=type==='doubleDecker',mini=type==='minibus';
  const low=mini?.48:double?.51:.65,top=double?2.47:roof-.15,door=l-1.34;
  const rubber='#222c37',metal='#a4b4bc',rail='#ffbd32',white='#ebeee9',fabric='#246085';
  const [paint,stripe]=liveries[style.slice(0,-1)]||liveries.City;
  const {bar,chair}=fittings(box,face,rail,metal,rubber);
  const drive=style.endsWith('L')?-1:1;
  const cloth=style.startsWith('London')?'#394586':style.startsWith('EastBay')?'#176966':fabric;
  const last=Math.floor((door-.97)/.85);
  drawBus(type,style,true,vehicles[type],(x,y,z,a,b,c,color)=>{
    const bottom=y-b/2,end=Math.min(low,y+b/2);
    if(end>bottom)box(x,(bottom+end)/2,z,a,end-bottom,c,color);
  },(a,b,c,d,color)=>{if(Math.max(a[1],b[1],c[1],d[1])<=1.12)face(a,b,c,d,color)});
  box(0,low-.05,0,2*w,.1,2*l,'#485665');
  box(0,low+.003,0,.54,.006,l*2-.1,'#6c7b82');
  box(0,top+.06,0,w*2,.12,l*2,white);
  box(0,roof+.06,-.4,w*1.45,.14,l*.91,metal);
  // Ceiling service hatches, light diffusers, return grilles and non-slip flooring.
  for(let z=0;z<=door;z+=1.7)for(const sign of z?[1,-1]:[1]){
    box(0,top-.009,z*sign,.51,.018,.79,metal);
    box(0,top-.021,z*sign,.465,.011,.744,'#d4dfdf');
    for(let i=-4;i<=4;i++)box(0,top-.028,z*sign+i*.05,.31,.006,.016,'#506070');
  }
  for(const side of [-1,1]){
    box(side*.276,low+.005,0,.012,.005,2*l-.2,'#aab7bf');
    box(side*.54,top-.019,0,.204,.038,2*l-.16,'#81929d');
    for(let z=-l+.2;z<l;z+=1.22)box(side*.54,top-.05,z,.19,.021,.032,metal);
    box(side*(w-.15),top-.091,0,.23,.19,2*l-.32,'#ccd6d9');
    box(side*(w-.256),top-.173,0,.04,.044,2*l-.32,rubber);
    bar([side*(w-.105),low+.85,-door+.6],[side*(w-.105),low+.85,door-.6],.009,'#f7ad32');
    for(const z of [-door,door]){
      box(side*(w-.24),low+.008,z,.41,.013,1.09,'#263748');
      for(let i=0;i<6;i++)box(side*(w-.1-i*.055),low+.016,z,.012,.008,1.035,metal);
      box(side*(w-.461),low+.012,z,.044,.016,1.12,rail);
      box(side*(w-.07),top-.104,z,.155,.205,1.18,rubber);
      box(side*(w-.153),top-.17,z,.021,.021,.78,open?'#89fcb1':'#ffbd42');
    }
    const x=w*side;
    box(0,low+.34,side*l,2*w,.68,.085,paint);
    box(0,top-.14,side*l,2*w,.28,.12,rubber);
    box(0,top-.14,side*(l+.068),1.22,.119,.017,'#eeb661');
    box(side*.33,low+.93,l,.03,.56,.027,rubber);
    box(.72*side,low+.17,l,.33,.11,.11,'#fff6c5');
    box(.75*side,low+.17,-l,.26,.12,.11,'#ed4555');
    box(x,top-.1,0,.095,.2,2*l,paint);
    box(side*.54,top-.025,0,.14,.04,2*l-.25,'#fff8de');
    bar([side*.49,top-.19,-door],[side*.49,top-.19,door],.021);
    for(const z of [-door,0,door]){
      bar([side*.49,top-.19,z],[side*.49,top,z],.019,metal);
      box(side*.49,top-.19,z,.059,.059,.084,rubber);
    }
    for(const z of [-l,l,-door-.58,-door+.58,door-.58,door+.58]){
      box(x,(top+low)/2,z,.092,top-low,.085,rubber);
    }
    for(const z of [-door,door]){
      box(x,low-.045,z,.28,.09,1.19,rail);
      if(!open){
        box(x,low+.258,z,.076,.516,1.14,paint);
        box(x,low+.5,z,.093,.034,1.14,rubber);
        box(x,(top+low)/2,z,.08,top-low,.052,rubber);
      }
      const pole=side*(w-.36),at=z-Math.sign(z)*.67;
      bar([pole,low,at],[pole,top,at],.023);
      box(pole,low+.99,at,.084,.174,.082,rubber);
      box(pole-side*.048,low+1,at,.026,.085,.063,'#ed463d');
      bar([pole,low+.035,at],[pole,low+.08,at],.044,metal);
      bar([pole,top-.19,at],[side*.49,top-.19,at],.02);
    }
    for(const [a,b] of [[-l,-door-.58],[-door+.58,door-.58],[door+.58,l]]){
      const len=b-a,z=(a+b)/2,n=Math.ceil(len/1.45);
      box(x,low+.36,z,.09,.72,len,paint);
      box(x,low+.71,z,.127,.055,len,metal);
      box(x,top-.34,z,.059,.046,len,rubber);
      box(x,low+.14,z,.101,.093,len,stripe);
      for(let i=1;i<n;i++)box(x,(top+low)/2,a+i*len/n,.07,top-low,.072,rubber);
    }
    if(double){
      box(x,2.74,0,.1,.5,l*2,paint);box(x,4.19,0,.1,.31,l*2,paint);
      for(let i=-5;i<=5;i++)box(x,3.53,i*l/5,.09,1.15,.09,rubber);
      box(0,4.32,0,w*2,.08,2*l,white);
      box(0,2.74,side*l,w*2,.5,.1,paint);
    }
    for(let i=-last;i<=last;i++){
      const z=i*.85,a=side*(w-.43);
      chair(a,low,z,i===last?'#127c82':cloth);
      if(i%3===0){
        const x=side*(w-.145);
        bar([x,low+.72,z-.285],[x,top-.18,z-.285],.016,metal);
        box(x,low+.85,z-.285,.04,.05,.05,rubber);
      }
      if(double)box(a,3.06,z,.59,.78,.12,fabric);
    }
  }
  // Driver console, wheel, dash, fare reader, mirror and stop display.
  box(0,low+.61,l-.215,w*2-.18,.16,.39,rubber);
  const driver=.61*drive;
  chair(driver,low,l-1.02,'#354758',false);
  box(driver,low+.41,l-.315,.49,.77,.36,'#314151');
  box(driver,low+.835,l-.314,.47,.161,.29,rubber);
  for(let i=-3;i<=3;i++)box(driver+i*.057,low+.839,l-.464,.039,.047,.024,i===2?rail:'#77d5d3');
  for(let i=0;i<24;i++){
    const p=k=>[driver+.187*Math.cos(k*Math.PI/12),low+.88+.143*Math.sin(k*Math.PI/12),l-.575+.117*Math.sin(k*Math.PI/12)];
    bar(p(i),p(i+1),.018,rubber);
    if(i%8===0)bar([driver,low+.88,l-.575],p(i),.022,rubber);
  }
  box(driver,low+.88,l-.575,.1,.068,.082,rubber);
  const mirror=drive*(w-.24);
  box(mirror,top-.213,l-.236,.384,.173,.065,rubber);
  box(mirror,top-.213,l-.272,.347,.137,.01,'#94b0ba');
  box(mirror,top-.084,l-.23,.038,.135,.033,metal);
  const reader=-drive*.39;
  bar([reader,low,l-.59],[reader,low+1.17,l-.59],.035);
  box(reader,low+1.04,l-.607,.223,.315,.13,rubber);
  box(reader,low+1.18,l-.68,.14,.013,.021,'#8cffbe');
  box(0,top-.18,l-.13,1.09,.238,.14,rubber);
  box(0,top-.18,-l+.13,1.09,.238,.14,rubber);
}
