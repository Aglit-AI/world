// OSM 406923908 and USC Leavey tour, p2. The front projection is an
// open canopy in both USC Annenberg and Daily Trojan entrance photos.
import {parkedEntry} from './uscDoor.js';
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {surface} from './campusMasonry.js';
import {wallDetail} from './wallDetail.js';

const brick='#b9745b',stone='#ecd7b6',frameColor='#9d947f';
export function leavey(h,frame){
  const [ox,oz]=frame.position(34.02178,-118.28296);
  if(Math.hypot(h.x-ox,h.z-oz)>40||h.rim.length!==1)return;
  const ring=h.rim[0];
  const nearest=(a,d)=>ring.findIndex(([x,z])=>Math.hypot(x-ox-.884*a+.467*d,z-oz-.467*a-.884*d)<1.55);
  // Require both jambs, the canopy corners and the distant stair turret.
  const ids=[[4,8.4],[4.1,14.9],[-1.7,14.8],[-1.7,8.4]].map(p=>nearest(...p));
  if(ids.includes(-1)||nearest(.1,-21.4)<0||nearest(45.7,-15.6)<0)return;
  const step=(ids[1]-ids[0]+ring.length)%ring.length;
  if((step!==1&&step!==ring.length-1)||ids.some((i,j)=>i!==(ids[0]+j*step)%ring.length))return;
  const rim=ring.filter((_,i)=>i!==ids[1]&&i!==ids[2]);
  const [a,b]=ring[ids[0]],[c,d]=ring[ids[3]],x=(a+c)/2,z=(b+d)/2;
  const l=Math.hypot(a-c,b-d),dx=(a-c)/l,dz=(b-d)/l;
  if(l<5||l>7||dx*.884+dz*.467<.98)return;
  const normal=Math.atan2(-dz,dx);
  const campusArt={id:'usc-leavey',entryId:'usc-leavey-front',approach:8,
    drawElevation(building,kit){
      if(Math.hypot((kit.x+kit.u)/2-x,(kit.z+kit.v)/2-z)>.1||Math.abs(kit.l-l)>.1)return false;
      const {base,top,parent,T}=kit;
      if(!Number.isFinite(top)||top-base<21)return false;
      const entry={id:'usc-leavey-front',x,z,normal,length:2.4,estimated:true,primary:true,uscSill:base};
      building.doors.push(entry);
      parkedEntry(parent,entry,base,true);
      const shell=miniature(),glass=miniature(),components=[];
      const p=(v,y,out)=>[x-dx*v-dz*out,base+y,z-dz*v+dx*out];
      const box=(v,y,out,w,h,t,color)=>shell.box(color,...p(v,y,out),w,h,t,0,normal);
      function pane(id,v,y,w,h){
        const first=components.length*6;
        components.push({id:'usc-leavey/front/'+id,glass:true,lightSource:false,estimated:true,
          first,count:6,collision:'solid',revision:'leavey-6'});
        glass.surface(1,1,(u,r)=>[...p(v+(u-.5)*w,y+(r-.5)*h,-.1),'#90acbc'],false);
      }
      // Door aperture remains available for openThreshold. Fixed side
      // lights start outside its clip planes. No wall behind either.
      box(0,-4.5,0,l,9,.34,brick);
      for(const side of [-1,1]){
        box(side*(l/2+1.85)/2,2,0,l/2-1.85,4,.34,brick);
        box(side*1.25,1.38,0,.1,2.76,.32,frameColor);
        box(side*1.575,.15,0,.55,.3,.32,stone);
        pane('side-'+side,side*1.575,1.53,.55,2.46);
        box(side*2.16,2.18,5.55,.6,4.36,.62,brick);
        for(const y of [.3,1.4,2.55,3.7])box(side*2.16,y,5.55,.62,.18,.64,stone);
        box(side*2.16,4.15,2.83,.64,.4,5.84,stone);
        shell.box(stone,...p(side*1.45,4.86,3),3.22,.22,6.2,0,normal,side*.39);
      }
      box(0,3.38,0,3.7,1.24,.34,stone);
      box(0,4.14,5.55,4.94,.47,.65,stone);
      let start=4;
      for(let row=0;row<3;row++){
        const foot=6.3+row*5.1;
        box(0,(start+foot)/2,0,l,foot-start,.34,stone);
        for(const side of [-1,1])box(side*(l/2+1.6)/2,foot+1.3,0,l/2-1.6,2.6,.34,stone);
        for(let i=0;i<4;i++)pane('level-'+(row+2)+'-'+i,(i-1.5)*.8,foot+1.3,.8,2.6);
        for(let i=-2;i<=2;i++)box(i*.8,foot+1.3,0,.075,2.6,.25,frameColor);
        box(0,foot+2,0,3.2,.09,.25,frameColor);
        box(0,foot-.11,.1,3.8,.22,.62,stone);
        start=foot+2.6;
      }
      box(0,(start+top-base)/2,0,l,top-base-start,.34,stone);
      const mesh=shell.mesh(parent);
      mesh.name='Leavey · entrance pavilion';
      mesh.userData.glazing={id:'usc-leavey/front/trim',glass:false,lightSource:false};
      const pos=mesh.geometry.attributes.position,uv=[];
      for(let i=0;i<pos.count;i++)uv.push((pos.getX(i)*dx+pos.getZ(i)*dz)/1.92,pos.getY(i)/1.28);
      mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      mesh.material.map=wallDetail();
      mesh.material.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
          'if(diffuseColor.g < .25) diffuseColor.rgb *= .48 + texture2D(map,vMapUv).g * 1.04;');
      };
      mesh.material.customProgramCacheKey=()=> 'leavey-1';
      const panes=sheet(glass,parent,components);
      Object.assign(panes.userData.glazing,{revision:'leavey-6',lightSource:false,evidence:'USC Leavey Library entrance and turret photographs'});
      return true;
    },
    wall(b,k){
      if(k.l<3)return;
      const {band}=surface(k.x,k.z,(k.u-k.x)/k.l,(k.v-k.z)/k.l,k);
      for(const y of [1,3.8,6.1,9.1,11.2,14.2,16.3,19.3])
        band(k.l/2,k.base+y,0,k.l,.23,.32,stone);
    }};
  return {...h,...handmade,name:'Leavey Library',rim:[rim],campusArt,anchor:{x,z},
    height:25.2,shape:'flat',model:null,profile:null,roofHeight:0,colour:brick,tile:'#995244',fittings:null};
}
