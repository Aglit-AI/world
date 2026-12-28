// Golden Bear Center, not the campus Chávez building. 
// © OpenStreetMap contributors, ODbL. OpenFreeMap 14/2627/6327, 20261220.
// r2, CBRE 1995 University plates 3–7. See Extensions+Addresses.
// Only the public setback is walkable. The four glazed leaves are the stop.
import * as T from 'three';
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';

let finish;
function limestone(mesh){
  if(!finish){
    const data=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const u=i%64,v=i>>6,t=u===0||v%32===0?206:242+7*Math.sin(7*u+11*v)*Math.cos(3*u-4*v);
      data.set([t,t,t,255],4*i);
    }
    finish=new T.DataTexture(data,64,64);
    finish.wrapS=finish.wrapT=T.RepeatWrapping;
    finish.generateMipmaps=true;finish.minFilter=T.LinearMipmapLinearFilter;
    finish.magFilter=T.LinearFilter;finish.needsUpdate=true;
  }
  const {position:p,normal:n}=mesh.geometry.attributes,uv=[];
  for(let i=0;i<p.count;i++)uv.push((Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/1.44,
    (Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i))/1.44);
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.material.map=finish;
}

const corners=[[37.8721603,-122.2718239],[37.8722873,-122.2707885],[37.8719866,-122.2707296],[37.8718596,-122.2717917]];
const revision='university-3',id='1995-university-entry-r2';
export function universitySetback(h,frame,ground){
  if(!h.rim||h.rim.length!==1||h.rim[0].length!==4||h.height<16||h.height>22||
    h.part||h.lift||h.model||h.authored||h.campusArt||h.protected||h.tiered||h.steps||
    h.residence||h.profile||h.entryId||h.edited||h.draw)return h;
  const [px,pz]=frame.position(37.87199,-122.27127);
  if(Math.hypot(px-h.x,pz-h.z)>18)return h;
  const rim=h.rim[0],ordered=corners.map(pair=>{
    const [a,b]=frame.position(...pair);
    return rim.find(([x,z])=>Math.hypot(x-a,z-b)<1.25);
  });
  if(ordered.some(p=>!p)||new Set(ordered).size!==4)return h;
  const [nw,ne,se,sw]=ordered;
  const yaw=Math.atan2(sw[1]-se[1],se[0]-sw[0]),c=Math.cos(yaw),s=Math.sin(yaw);
  const x=(sw[0]+se[0])/2-4.25*s,z=(sw[1]+se[1])/2-4.25*c;
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v],y=ground(x,z);
  if(!Number.isFinite(y)||[-3,0,3].some(u=>[0,2,4.25].some(v=>
    !(Math.abs(ground(...at(u,v))-y)<.65))))return h;
  // Re-triangulate this streamed copy before roof, walls and solid volume.
  // Leave the source tile and both office tenants untouched.
  return {...h,...handmade,shape:'flat',name:'Golden Bear Center',fittings:null,
    university:{id,revision,x,z,y,yaw,at,estimated:true},
    rim:[[nw,ne,se,at(3.2,4.25),at(3.2,0),at(-3.2,0),at(-3.2,4.25),sw]]};
}

export function universityPortal(b,parent,ground){
  const {x,z,y,yaw,at}=b.university,top=b.eave-y;
  const root=new T.Group(),stone=miniature(),glass=miniature(),parts=[],panes=[];
  root.name=id;root.position.set(x,y,z);root.rotation.y=yaw;
  Object.assign(root.userData,handmade,{revision,estimated:true,verifiedArea:0,trainingEligible:false,parts});
  const sand=0xd6caba,bronze=0x423938,metal=0xb9aba0,ivory=0xeee5d7;
  function record(key,plate,clear,collision){
    const p={id:id+'/'+key,revision,source:'CBRE-'+plate,estimated:true,
      next:'Check '+key+' against current University Avenue survey and lobby access line',
      glass:clear,kind:clear?'clear':'opaque',visibility:clear?.885:0,transmission:clear?null:0,
      trainingEligible:false,verifiedArea:0,collision};
    parts.push(p);return p;
  }
  function piece(key,plate,color,u,h,v,w,t,d,collision='detail'){
    record(key,plate,false,collision).bounds=[u,h,v,w,t,d];
    stone.box(color,u,h,v,w,t,d);
  }
  function pane(key,u,lo,hi,w){
    const p=record(key,4,true,'closed shell');
    p.bounds=[u,(hi+lo)/2,0,w,hi-lo,0];
    panes.push({...p,first:6*panes.length,count:6});
    glass.surface(1,1,(i,j)=>[u+w*(i-.5),lo+j*(hi-lo),0,0x99c2ce],false);
  }
  // CBRE 4. One physical plane per leaf and fixed light, no facade behind it.
  for(const sign of [-1,1]){
    pane('fixed'+sign,sign*2.56,.02,2.44,1.28);
    for(let n=0;n<2;n++){
      const u=sign*(.48+n*.96),key='leaf'+sign+'-'+n;
      pane(key,u,.15,2.44,.952);
      piece(key+'-rail',4,metal,u,.075,0,.96,.15,.045);
      piece(key+'-pull',4,metal,sign*(n?1.05:.87),1.16,.059,.037,.38,.04);
    }
    for(let n=0;n<2;n++){
      const u=sign*(.8+1.6*n);
      pane('upper'+sign+'-'+n,u,2.74,6.77,1.59);
      piece('post'+sign+'-'+n,4,bronze,sign*(1.6+n*1.58),4.75,0,.055,4.04,.092);
    }
    piece('return'+sign,4,sand,sign*3.26,top/2-1,2.125,.12,top+2,4.25,'rim');
    piece('pier'+sign,3,sand,sign*3.72,3.16,4.19,1.03,7.46,.32,'rim');
    for(let n=0;n<9;n++)piece('joint'+sign+'/'+n,5,0x96897c,sign*3.72,.69+n*.72,4.36,1.03,.015,.018);
    piece('border'+sign,6,sand,sign*2.94,.005,-4.98,.5,.012,9.96);
    piece('fascia'+sign,6,bronze,sign*3.14,3.22,-3.26,.15,.59,5.92);
    piece('lining'+sign,6,0x806755,sign*3.24,1.85,-5,.11,3.74,10);
    piece('urn'+sign,6,0x432427,sign*2.78,.29,-.88,.54,.58,.54);
    for(let j=-2;j<=2;j++)piece('plant'+sign+'/'+j,6,j%2?0x486432:0x314e2b,
      sign*2.78+j*.094,.86-Math.abs(j)*.055,-.88,.13,.74-Math.abs(j)*.12,.28);
    for(let j=0;j<3;j++)piece('light'+sign+'/'+j,6,0xfff2cf,sign*1.64,3.54,-1.6-1.86*j,.17,.034,.17);
  }
  piece('center',4,bronze,0,4.75,0,.06,4.04,.09);
  piece('track',4,bronze,0,2.59,0,6.4,.30,.16);
  piece('transom',4,bronze,0,4.91,0,6.4,.072,.09);
  piece('head',3,sand,0,7.51,4.2,8.4,1.25,.42);
  for(let row=0;row<2;row++)for(let col=0;col<4;col++)
    piece('soffit/'+row+'/'+col,4,0xffefd1,(col-1.5)*.86,6.75,1.65+row*.94,.13,.04,.13);
  piece('portico',4,ivory,0,6.86,2.12,6.4,.18,4.25);
  piece('clerestory',4,0xbcb4a3,0,5.25,-.68,6.4,3.45,.09);
  piece('parapet',3,sand,0,(top+6.9)/2,-.12,6.4,top-6.9,.24);
  piece('runner',6,0xaa8964,0,-.08,-5,6.4,.16,10);
  piece('ceiling',6,ivory,0,3.64,-5,6.4,.17,10);
  piece('rear',7,0x704637,0,1.8,-10,6.4,3.7,.16);
  piece('rim',7,ivory,0,3.33,-6.22,6.4,.48,.21);
  piece('bowl',7,0x432427,0,.45,-8.76,1.32,.9,1.32);
  for(let n=-3;n<=3;n++)piece('frond'+n,7,n%2?0x567437:0x314e2b,n*.16,1.57,-8.76,.22,2-Math.abs(n)*.32,.24);
  // Ground remains authoritative. Resample both sides of each slope break.
  record('paving',5,false,'terrain');
  stone.surface(16,12,(i,j)=>{
    const u=6.37*(i-.5),v=4.24*j;
    return [u,ground(...at(u,v))-y+.016,v,j>.1&&j<.57&&Math.abs(u)<2.94?0x503932:0xc8beb2];
  },false);
  const mesh=stone.mesh(root);
  mesh.material.side=T.DoubleSide;
  limestone(mesh);
  const paneMesh=sheet(glass,root,panes);
  Object.assign(paneMesh.userData.glazing,{revision,evidence:'CBRE 1995 University plate 4',kind:'clear'});
  parent.add(root);
}
