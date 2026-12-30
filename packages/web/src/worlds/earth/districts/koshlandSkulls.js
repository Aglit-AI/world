import * as T from 'three';
import {miniature} from './miniatures.js';

// Koshland entrance. Original study in profile, dimensions and mount estimated.
// https://guides.lib.berkeley.edu/Bioscience-Tour
// https://newsarchive.berkeley.edu/news/media/releases/2006/03/06_triceratops.shtml
export function skullPair(){
  const kit=miniature(true);
  function skull(young,x,y,z,k){
    const bone=young?0xc39e72:0x795d48,edge=young?0xead2a7:0xa78769,dark=0x382922;
    const at=(a,b,c)=>[x+a*k,y+b*k,z+c*k];
    const lump=(color,a,b,c,w,h,d)=>kit.bead(color,...at(a,b,c),w*k,h*k,d*k);
    const link=(color,a,b,r)=>kit.rod(color,at(...a),at(...b),r*k,true);
    // A shallow cupped shield. The rim undulates more sharply in the calf.
    kit.surface(80,16,(u,v)=>{
      const t=u*2*Math.PI,p=v*Math.PI;
      const r=Math.sin(p)*(1+(young?.065:.022)*Math.cos(16*t));
      const a=r*Math.cos(t),b=r*Math.sin(t);
      return [...at(-.42-.35*a+.14*b*b+.065*Math.cos(p),.28+.46*a,.68*b),
        r>.93?edge:bone];
    });
    lump(bone,-.09,.02,0,.37,.32,.39);
    const tip=young?.68:1.04;
    link(bone,[.02,.02,0],[tip-.08,-.19,0],.22);
    link(edge,[tip-.13,-.15,0],[tip,-.35,0],.105);
    link(bone,[tip-.24,-.06,0],[tip-.15,young?.04:.22,0],.091);
    for(const s of [-1,1]){
      const orbit=young?.151:.102;
      lump(dark,.035,.046,s*.35,orbit,orbit,.045);
      kit.hoop(edge,...at(.035,.046,s*.387),orbit*k);
      lump(dark,tip-.23,-.15,s*.136,.085,.054,.036);
      link(edge,[-.25,-.03,s*.27],[-.07,-.27,s*.48],.1);
      link(bone,[-.1,-.27,s*.32],[tip-.08,-.36,s*.06],.091);
      const brow=[.005,.21,s*.237];
      if(young)link(edge,brow,[.025,.365,s*.26],.077);
      else{
        const bend=[.24,.57,s*.3];
        link(bone,brow,bend,.136);
        link(bone,bend,[.61,.85,s*.34],.09);
        link(edge,[.61,.85,s*.34],[.78,1,s*.36],.047);
      }
    }
  }
  skull(false,0,1.36,-.12,1.06);
  skull(true,.51,1.02,.53,.206);
  const obj=kit.mesh(new T.Group());
  obj.removeFromParent();
  return {obj,free(){obj.geometry.dispose();obj.material.dispose()}};
}
