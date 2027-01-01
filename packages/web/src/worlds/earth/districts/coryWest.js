// CAAN 1325. Preserve the survey roof and both rings. Edges 2 and 3
// straddle the SW door. Heights are relative to its grade, v runs north.
// R+C 2018 pp.1,2,10,12 and March 2025 SW Street View, see coryHall.js.
import * as T from 'three';
import {coryNorth} from './visits/engineeringHearst.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {doorLeaf,box} from '../../../mechanics/climb/solids.js';

export const yaw=Math.atan2(-9.3,-32.5);
const c=Math.cos(yaw),s=Math.sin(yaw),owners=new WeakMap();
export const site=(u,v=0)=>[-7.8+c*u+s*v,-312.4-s*u+c*v];
export const westOf=host=>owners.get(host);
const bronze='#413c39',stone='#d8d4c8';

export function coryWest(b,parent,ground,offset,store){
  const floor=ground(...site(0),true),rise=ground(-.2,-356.6,true)-floor;
  if(!(rise>6&&rise<8)||!store)return;
  const root=new T.Group(),m=miniature(),glass=miniature(),parts=[],contacts=[];
  root.name='Cory Hall · SW1';
  root.position.set(-7.8,floor,-312.4);
  root.rotation.y=yaw;
  const door={id:'campus-slot-1',x:-7.8,z:-312.4,y:floor,primary:true,normal:yaw+Math.PI/2,
    length:2.4,openShell:true,glazedEntry:true,doorType:'hinged'};
  b.doors.push(door);
  const add=q=>{contacts.push(q);return store.add(q)};
  const X=offset.x-7.8,Y=offset.y+floor,Z=offset.z-312.4;
  function pane(kit,list,key,u,a,b,lo,hi){
    list.push({id:'campus-slot-1/'+key,first:list.length*6,count:6});
    kit.surface(1,1,(i,j)=>[u,lo+j*(hi-lo),a+i*(b-a),0x90abba],false);
  }
  // Thin frames sit between lights. No pane behind a bar or door leaf.
  function grid(key,a,b,lo,hi,n,rows){
    const t=.05;
    a+=t/2;b-=t/2;lo+=t/2;hi-=t/2;
    const w=(b-a)/n,h=(hi-lo)/rows;
    for(let j=0;j<=n;j++){
      const x=a+j*w;
      m.box(bronze,-.179,(lo+hi)/2,x,.09,hi-lo+t,t);
      if(j===n)break;
      for(let k=0;k<=rows;k++){
        const y=lo+k*h;
        m.box(bronze,-.179,y,x+w/2,.09,t,w-t);
        if(k<rows)pane(glass,parts,key+'/'+j+'/'+k,-.19,x+t/2,x+w-t/2,y+t/2,y+h-t/2);
      }
    }
  }
  const north=Math.hypot(9.3,32.5),south=2.9*s+9.1*c;
  const cap=rise+15.5;
  // Return to the actual south corner over the last few metres.
  const face=v=>v>=-5.6?0:(v+5.6)/(south+5.6)*(2.9*c-9.1*s);
  function panel(a,b,lo,hi){
    if(b<=a||hi<=lo)return;
    const u=face(a),v=face(b),len=Math.hypot(b-a,v-u),angle=Math.atan2(v-u,b-a);
    m.box(stone,(u+v)/2-.19*Math.cos(angle),(lo+hi)/2,(a+b)/2+.19*Math.sin(angle),
      .38,hi-lo,len,0,angle);
  }
  panel(south,-5.6,-8,cap);
  const bays=[-4.26,4.26,8.52,12.78,17.04,21.3,25.56,29.82];
  let last=-5.6;
  for(const v of bays){
    const a=v-1.18,b=v+1.18;
    if(v===4.26){
      panel(last,-1.2,-8,cap);
      panel(1.2,a,-8,cap);
      panel(-1.2,1.2,-8,-.02);
      panel(-1.2,1.2,4.15,cap);
      m.box(bronze,-.18,2.84,0,.22,.16,2.4);
      grid('transom',-1.2,1.2,2.92,4.15,3,1);
    }else panel(last,a,-8,cap);
    let low=-8;
    const bands=[[1.1,5.8,5],[rise+1.05,rise+3.12,3],[rise+7.1,rise+9.6,3],[rise+11.9,rise+14.3,3]];
    for(const [lo,hi,rows] of bands){
      if(v>5.6&&lo<rise)continue;
      panel(a,b,low,lo);
      grid('bay/'+v+'/'+lo,a,b,lo,hi,3,rows);
      low=hi;
    }
    panel(a,b,low,cap);
    last=b;
  }
  panel(last,north,-8,cap);
  aggregateFinish(m.mesh(root));
  sheet(glass,root,parts);
  // SW transom lettering, March 2025. One exterior inscription between
  // the two mullions. Keep its ink physically clear of the glass.
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=256;
  const ink=canvas.getContext('2d');
  if(ink){
    ink.textAlign='center';
    ink.fillStyle='#e4cd94';
    ink.font='68px serif';
    ink.fillText('C O R Y',192,109);
    ink.fillText('H A L L',192,193);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(.71,.47),
      new T.MeshLambertMaterial({map,alphaTest:.32}));
    label.position.set(-.182,3.515,0);
    label.rotation.y=Math.PI/2;
    label.name='Cory Hall · transom';
    label.geometry.addEventListener('dispose',()=>map.dispose());
    root.add(label);
  }
  // Hinge axes fixed inside the jambs. Rotate inwards so the leaves
  // never project across the approach. Swing direction is estimated.
  const moves=[-1,1].map(sign=>{
    const leaf=new T.Group(),frame=miniature(),panes=miniature(),ids=[];
    root.add(leaf);
    leaf.name=root.name+(sign<0?' south':' north');
    for(const z of [-.525,.525])frame.box(bronze,0,1.38,z,.084,2.72,.08);
    for(const [y,h] of [[.11,.18],[1.09,.08],[2.67,.14]])
      frame.box(bronze,0,y,0,.084,h,.97);
    for(const side of [-1,1]){
      frame.box('#bda37d',side*.069,1.09,-sign*.51,.054,.058,.045);
      frame.box('#bda37d',side*.109,1.09,-sign*.44,.026,.036,.17);
    }
    frame.mesh(leaf);
    pane(panes,ids,leaf.name+'/lower',0,-.485,.485,.2,1.05);
    pane(panes,ids,leaf.name+'/upper',0,-.485,.485,1.13,2.60);
    sheet(panes,leaf,ids);
    const contact=doorLeaf({add},X,Y,Z,yaw);
    contacts.at(-1).hz=.57;
    return t=>{
      const angle=sign*t*Math.PI/2;
      const u=-.20-sign*.57*Math.sin(angle),v=sign*(1.14-.57*Math.cos(angle));
      leaf.rotation.y=angle;
      leaf.position.set(u,0,v);
      contact(u,v,angle);
    };
  });
  const move=t=>{for(const apply of moves)apply(t)};
  move(0);
  // The entrance cuts only the bottom of the survey volume. Carry its
  // sampled roof over the recess, independent of the public store.
  const [rx,rz]=site(-.75);
  const lintel=add(box(offset.x+rx,offset.z+rz,.75,1.2,yaw,Y+2.76,Y+cap,'wall'));
  owners.set(b,{floor,rise,door,contacts,move});
  parent.add(root);
  coryNorth(parent,b);
  return {
    cover(top,sample){
      lintel.top=top;
      if(sample?.sampleTop)lintel.sampleTop=sample.sampleTop;
    },
    split(i,x,z,u,v,wall){
      if(i===2)wall(x,z,...site(0,-1.2));
      else if(i===3)wall(...site(0,1.2),u,v);
      else return false;
      return true;
    },
    throat(x,z){
      const u=(x+7.8)*c-(z+312.4)*s;
      return u>=-1.5&&u<=0&&Math.abs((x+7.8)*s+(z+312.4)*c)<1.2;
    },
    crown(a,b,quad){
      const foot=([x,,z])=>{
        const v=(x+7.8)*s+(z+312.4)*c,[u,w]=site(face(v),v);
        return [u,floor+cap,w];
      };
      quad(a,b,foot(b),foot(a),stone);
    }
  };
}

let aggregate;
export function aggregateFinish(mesh){
  if(!aggregate){
    const data=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const k=237+((i*71+(i>>6)*31+i*i*13)%19);
      data.set([k,k,k,255],4*i);
    }
    aggregate=new T.DataTexture(data,64,64);
    aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping;
    aggregate.generateMipmaps=true;
    aggregate.minFilter=T.LinearMipmapLinearFilter;
    aggregate.magFilter=T.LinearFilter;
    aggregate.needsUpdate=true;
  }
  const g=mesh.geometry,{position:p,normal:n}=g.attributes;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++)uv.setXY(i,Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),
    Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i));
  g.setAttribute('uv',uv);
  mesh.material.map=aggregate;
}

