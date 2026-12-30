// OSM 406923908 and USC Leavey tour, p2. The front projection is an
// open canopy in both USC Annenberg and Daily Trojan entrance photos.
import {parkedEntry} from './uscDoor.js';
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {wallDetail} from '../worlds/earth/architecture/wallDetail.js';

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
  // Open projection on the SW entrance. Local v is across, out faces
  // the approach. The outermost stone courses set the contact extents.
  const post=2.16,front=5.55,span=.62,thick=.64,beam=4.15;
  const point=(v,out)=>[x-dx*v-dz*out,z-dz*v+dx*out];
  // Sample the published surface once per block build. The two bases
  // may have different grades. Retain those samples on visual refresh.
  let feet=[-.3,-.3],terrain;
  const campusArt={id:'usc-leavey',entryId:'usc-leavey-front',approach:8,
    interior(building,{store,offset,solid,ground}){
      terrain=ground;
      feet=[-1,1].map(side=>{
        let low=building.base;
        for(const a of [-.5,.5])for(const b of [-.5,.5]){
          const h=ground(...point(side*post+a*span,front+b*thick));
          if(Number.isFinite(h))low=Math.min(low,h);
        }
        return low-building.base-.1;
      });
      if(!store||!offset||building.eave-building.base<21)return;
      const base=offset.y+building.base;
      function contact(v,out,w,d,lo,top){
        const [a,b]=point(v,out);
        store.add(solid(offset.x+a,offset.z+b,w/2,d/2,normal,base+lo,base+top,'smooth',{noGrip:true}));
      }
      for(const side of [-1,1]){
        contact(side*post,front,span,thick,feet[side<0?0:1],4.36);
        contact(side*post,2.83,.64,5.84,beam-.2,beam+.38);
      }
      contact(0,front,4.94,.65,4.14-.235,4.14+.235);
    },
    drawElevation(building,kit){
      if(Math.hypot((kit.x+kit.u)/2-x,(kit.z+kit.v)/2-z)>.1||Math.abs(kit.l-l)>.1)return false;
      const {base,top,parent,T}=kit;
      if(!Number.isFinite(top)||top-base<21)return false;
      const entry={id:'usc-leavey-front',x,z,normal,length:2.4,estimated:true,primary:true,uscSill:base};
      // Local only: keep terrain functions out of the public map entry.
      if(terrain)Object.defineProperty(entry,'leaveyGround',{value:terrain});
      building.doors.push(entry);
      parkedEntry(parent,entry,base,true);
      const shell=miniature(),glass=miniature(),components=[];
      const p=(v,y,out)=>{const [a,b]=point(v,out);return [a,base+y,b]};
      const box=(v,y,out,w,h,t,color)=>shell.box(color,...p(v,y,out),w,h,t,0,normal);
      function pane(id,v,y,w,h){
        const first=components.length*6;
        components.push({id:'usc-leavey/front/'+id,glass:true,lightSource:false,estimated:true,
          first,count:6,collision:'solid',revision:'leavey-front-2'});
        glass.surface(1,1,(u,r)=>[...p(v+(u-.5)*w,y+(r-.5)*h,-.1),'#90acbc'],false);
      }
      // Door aperture remains available for openThreshold. Fixed side
      // lights start outside its clip planes. No wall behind either.
      box(0,-4.5,0,l,9,.34,brick);
      for(const side of [-1,1]){
        box(side*(l/2+1.85)/2,2,0,l/2-1.85,4,.34,brick);
        box(side*1.27,1.38,0,.14,2.76,.32,frameColor);
        box(side*1.595,.15,0,.51,.3,.32,stone);
        pane('side-'+side,side*1.595,1.53,.51,2.46);
        const foot=feet[side<0?0:1];
        box(side*post,(4.36+foot)/2,front,.6,4.36-foot,.62,brick);
        for(const y of [.3,1.4,2.55,3.7])box(side*post,y,front,span,.18,thick,stone);
        box(side*post,beam,2.83,.64,.4,5.84,stone);
        // Narrow bearing strip meets the underside of the pitched panel.
        box(side*post,beam+.28,2.83,.18,.2,5.84,stone);
        shell.box(stone,...p(side*1.45,4.86,3),3.22,.22,6.2,0,normal,side*.39);
      }
      box(0,3.38,0,3.7,1.24,.34,stone);
      box(0,4.14,front,4.94,.47,.65,stone);
      // Daily Trojan (Entin, 2014) and Annenberg Media (April 2021):
      // engraved lintel over the approach, light/dark square paving below.
      // Use the existing stone faces and the district's shared sign atlas.
      function inscription(name,y,width,height,out){
        kit.signs.push({name,engraved:true,theme:{tint:stone},
          plaque:base+y,letterHeight:height,projection:out+.012,
          front:{a:x,c:z,nx:-dz,nz:dx,l:width},
          paint(ctx){
            // Both stone faces use the same 512 × 62 atlas crop.
            const stretch=512*height/(62*width);
            ctx.translate(256,33);
            ctx.scale(stretch,1);
            ctx.font='40px Georgia, serif';
            ctx.fillStyle='#fff6de';ctx.fillText(name,1,1.5,480/stretch);
            ctx.fillStyle='#504438';ctx.fillText(name,0,0,480/stretch);
          }});
      }
      inscription('LEAVEY LIBRARY',4.14,3.58,.43,front+.325);
      // The room owns the first 1.1 m and blends into the live ground
      // there. Dress only the apron up to the posts. No new walking plane.
      if(terrain){
        const near=1.1,run=front+thick/2-near,half=post+span/2;
        const grid=[0,.018,.982,1];
        for(let row=0;row<8;row++)for(let col=0;col<8;col++){
          const shade=(row%4===0||col%4===0)?'#bda992':'#d9cbb5';
          shell.surface(3,3,(s,r)=>{
            const [a,b]=point(half*(1-(col+grid[s*3])/4),near+run*(row+grid[r*3])/8);
            const edge=s===0||s===1||r===0||r===1;
            const h=terrain(a,b,true);
            return [a,(Number.isFinite(h)?h:base)+(edge ? .009 : .012),b,edge?'#847666':shade];
          },false);
        }
      }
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
      // McCarthy Quad view: two lines above the highest glazed bay.
      // Fit them to the actual solid spandrel, clear of the upper panes.
      if(top-base-start>2.2){
        inscription('LEAVEY',start+1.57,3.16,.68,.17);
        inscription('LIBRARY',start+.89,3.16,.68,.17);
      }
      const mesh=shell.mesh(parent);
      mesh.name='Leavey · entrance pavilion';
      mesh.userData.glazing={id:'usc-leavey/front/trim',revision:'leavey-front-4',glass:false,lightSource:false};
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
      Object.assign(panes.userData.glazing,{revision:'leavey-front-2',lightSource:false,evidence:'USC Leavey Library entrance and turret photographs'});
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
