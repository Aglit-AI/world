import {locale} from '../../../i18n.js';
import * as T from 'three';

// Metres, +X along the aisle. The floor, windows, trim and seats remain
// attached to the same carriage when a passenger steps through a doorway.
export function saloon(id,line,diesel=false,stock=null,destination=''){
  const express=id==='CT',street=id==='F',cable=!stock&&!express&&!street,cal=id==='CA';
  const count=stock?stock.count:diesel?5:express?7:1,half=stock?stock.half:express?12.5:street?7:cal?4.65:4.1;
  const pitch=half*2+.54,w=stock?stock.w:express?1.48:street?1.24:1.19;
  const deck=stock?stock.deck:express?.68:street?.8:.6,ceiling=deck+(express?2.1:2.26);
  const door=stock?stock.door:express?6.3:street?4.8:half-1.15;
  const muni=stock?.muni,ferry=stock?.ferry;
  const portals=muni||ferry?[-door,door]:stock?.four?[-door,-door/3,door/3,door]:stock?[-door,0,door]:[-door,door];
  const electric=express&&!diesel;
  const ink='#26323b',cream=electric?'#f7f6ef':express?'#e8edef':'#ffe7b0',brass='#efb950';
  const paint=stock?stock.paint:diesel?'#697787':express?'#e62632':street?(destination.startsWith('Jones')?'#e18c20':'#2b7256'):cal?'#733527':'#942d27';
  const wood=cable?'#ab6035':'#546574',seat=stock?stock.seat:express?'#29678d':street?'#9c5539':'#c48447';
  const group=new T.Group(),doors=[],materials=new Set(),geometries=new Set();
  const solid=new T.MeshStandardMaterial({roughness:.68});
  const pane=new T.MeshBasicMaterial({color:electric?'#1e3445':'#8fd1e6',transparent:true,opacity:electric?.54:.095,depthWrite:false});
  const light=new T.MeshBasicMaterial();
  const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(1,1,1,20);
  wheel.rotateX(Math.PI/2);
  group.name=line;
  const pose=new T.Object3D();
  function batch(parent,rows,material,geometry=cube){
    if(!rows.length)return;
    const mesh=new T.InstancedMesh(geometry,material,rows.length);
    materials.add(material);geometries.add(geometry);
    rows.forEach(([x,y,z,a,b,c,color,tilt=0],i)=>{
      pose.position.set(x,y,z);pose.scale.set(a,b,c);pose.rotation.z=tilt;pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(color));
    });
    parent.add(mesh);
    return mesh;
  }
  // A single shared LED card per train, generated only at dispatch.
  let board,screen,signMap;
  function writeSign(text){
    const canvas=signMap.image,ctx=canvas.getContext('2d');
    ctx.fillStyle='#101b23';ctx.fillRect(0,0,512,64);
    ctx.fillStyle='#ffbe57';ctx.font='bold 40px sans-serif';ctx.textAlign='center';
    ctx.fillText(muni?muni+"   "+text:text,256,47,492);signMap.needsUpdate=true;
  }
  if(destination){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=64;
    signMap=new T.CanvasTexture(canvas);signMap.colorSpace=T.SRGBColorSpace;
    writeSign(destination);
    board=new T.PlaneGeometry(1.94,.245);screen=new T.MeshBasicMaterial({map:signMap});
    geometries.add(board);materials.add(screen);
  }
  // One atlas for the consist, one merged detail mesh per car.
  let trim,atlas;
  if(express){
    const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=512;
    const c=sheet.getContext('2d');
    c.fillStyle='#34424c';c.fillRect(0,0,1024,128);
    let seed=85;
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<6700;i++){
      c.fillStyle=i%2?'#52616b':'#26333e';c.fillRect(noise()*1024,noise()*128,2,1.6);
    }
    c.fillStyle='#e8b952';
    for(const y of [6,118])c.fillRect(0,y,1024,3);
    c.fillStyle='#184871';c.fillRect(0,128,256,256);
    for(let j=0;j<23;j++)for(let i=0;i<20;i++){
      c.fillStyle=(i+j)%7?'#35749b':'#74acbe';c.fillRect(i*14+j%2*7,129+j*11,8,3);
    }
    c.fillStyle='#172936';c.fillRect(256,128,768,128);
    c.fillStyle='#ed3a45';c.fillRect(256,128,13,128);
    c.fillStyle='#ffffff';c.font='bold 68px sans-serif';c.textAlign='center';
    c.fillText('Caltrain  /  '+(locale.startsWith('es')?'HORARIO':'TIMETABLE'),644,216,700);
    for(let j=0;j<128;j++){
      const k=Math.round(230-22*Math.sin(j*.025)+noise()*7);
      c.fillStyle='rgb('+k+','+(k+3)+','+(k+6)+')';c.fillRect(256,256+j,768,1);
    }
    c.fillStyle='#e62839';c.beginPath();c.arc(634,320,61,0,2*Math.PI);c.fill();
    c.fillStyle='#131c22';c.font='italic bold 96px Arial';c.fillText('Caltrain',635,353);
    if(electric){
      c.clearRect(256,256,768,128);
      c.fillStyle=paint;c.beginPath();c.arc(640,320,61,0,Math.PI*2);c.fill();
      c.font='italic 900 57px Arial';c.textAlign='right';
      c.fillStyle='#141e23';c.fillText('Cal',605,342);
      c.textAlign='left';c.fillStyle='white';c.fillText('train',605,342,108);
      c.save();c.beginPath();c.rect(700,256,140,128);c.clip();
      c.fillStyle='#141e23';c.fillText('train',605,342,108);c.restore();
    }
    atlas=new T.CanvasTexture(sheet);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
    trim=new T.MeshBasicMaterial({map:atlas,alphaTest:electric?.4:0,side:T.DoubleSide});
    materials.add(trim);
  }
  function detail(car,nose,cab){
    const pos=[],uv=[];
    function face(x,y,z,a,b,d,h,u,v,w,t){
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        pos.push(x+(i-.5)*a,y+(j-.5)*h,z+(i-.5)*b+(j-.5)*d);
        uv.push((u+2+i*(w-4))/1024,1-(v+2+(1-j)*(t-4))/512);
      }
    }
    for(let i=-6;i<=6;i++){
      if(nose&&i*cab===6)continue;
      face(i*1.9,deck+.008,0,1.9,0,1.02,0,0,0,1024,128);
      if(Math.abs(i)<3)face(i*1.9,ceiling+.108,0,1.9,0,.99,0,0,0,1024,128);
    }
    for(const {row,across,upper,dir} of car.userData.places){
      const y=upper?ceiling+.581:deck+.516;
      face(row,y,across,.51,0,upper?.79:.59,0,0,128,256,256);
      face(row-dir*(upper?.216:.176),y+.255,across,0,upper?.80:.59,0,.48,0,128,256,256);
    }
    for(const k of [-1,1]){
      if(nose&&k===cab){
        face(k*13.14,2.226,0,0,-k*1.06,0,.435,484,256,312,128);
      }
      face(0,ceiling+.39,k*(w+.05),k*3.66,0,0,.60,256,256,768,128);
      for(const side of [-1,1]){
        face(k*door,ceiling-.155,side*(w-.09),-side*1.44,0,0,.24,256,128,768,128);
        // Separate exterior face masks the reverse of the interior placard.
        if(electric)face(k*door,ceiling-.155,side*(w-.078),side*1.45,0,0,.245,256,128,768,128);
        else face(k*door,ceiling-.155,side*(w-.078),side*1.45,0,0,.245,256,256,768,128);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometries.add(geo);car.add(new T.Mesh(geo,trim));
  }
  for(let index=0;index<count;index++){
    const car=new T.Group(),body=[],glass=[],lamps=[],wheels=[],leaves=[],doorGlass=[];
    group.add(car);car.userData.places=[];
    const bikes=express&&!diesel&&(index===2||index===5);
    const nose=express&&!diesel&&(index===0||index===count-1);
    const cab=index===0?1:-1;
    if(board&&(index===0||index===count-1)){
      const sign=new T.Mesh(board,screen);
      sign.rotation.y=cab*Math.PI/2;
      if(nose){
        sign.rotation.order='YXZ';sign.rotation.x=-.47;
        sign.position.set(cab*12.33,4.21,0);
      }else sign.position.set(cab*(half+(muni?.245:.095)),ceiling-.135,0);
      car.add(sign);
    }
    const box=(...args)=>body.push(args);
    if(muni){
      // Articulated pair, pleated joint and single-arm roof collector.
      for(let j=0;j<5;j++)for(const side of [-1,1])
        box(-cab*(half+.056*j),deck+1.05,side*(w-.09),.052,2.4,.12,j%2?ink:wood);
      box(0,ceiling+.27,0,4,.31,1.68,'#778089');
      if(!index){
        for(const side of [-1,1]){
          box(-2,ceiling+.74,side*.35,1.52,.07,.07,ink,.44);
          box(-2,ceiling+1.39,side*.35,1.52,.065,.065,ink,-.44);
        }
        box(-2.68,ceiling+1.72,0,.16,.064,1.97,ink);
      }
    }
    box(0,deck-.15,0,2*half,.28,2*w,ink);
    box(0,deck-.025,0,2*half,.05,2*w-.03,wood);
    if(express){
      // Side stairs connect the two saloons. The lower aisle is continuous.
      box(0,ceiling+.05,-.49,2*half,.1,2*w-.98,cream);
      box(0,ceiling+.05,.99,12,.1,.98,cream);
      for(const k of [-1,1]){
        box(k*(10+half)/2,ceiling+.05,.99,half-10,.1,.98,cream);
        for(let j=0;j<13;j++){
          const x=k*(10-(j+.5)*4/13),y=deck+(j+1)*2.2/13;
          box(x,y-.084,.99,4/13,.168,.97,wood);
          box(x+k*.139,y,.99,.035,.012,.94,brass);
        }
        box(k*8,deck+2.1,.54,4.56,.053,.05,brass,-k*.503);
        for(const z of [-.94,.94])for(let j=0;j<=4;j++){
          const x=k*(j+.5);
          car.userData.places.push({row:x,across:z,upper:true,dir:-k});
          box(x,ceiling+.51,z,.59,.13,.82,seat);
          box(x+k*.27,ceiling+.84,z,.095,.68,.84,seat);
          box(x+k*.27,ceiling+1.16,z,.12,.12,.67,cream);
        }
      }
    }else{
      box(0,ceiling+.095,0,2*half+.12,.19,2*w+.08,cream);
      box(0,ceiling+.215,0,2*half-.24,.07,2*w-.24,paint);
    }
    lamps.push([0,ceiling-.025,0,2*half-.5,.05,.15,'#fff2cb']);
    if(bikes){
      for(const sign of [-1,1]){
        // Low wheel channels, dividers and a retaining rail on each wall.
        for(let i=-3;i<=3;i++){
          box(i*1.31,deck+.47,sign*1.1,.052,.94,.61,ink);
          box(i*1.31,deck+.94,sign*1.1,.075,.06,.61,brass);
          box(i*1.31,deck+.057,sign*1.07,1.22,.053,.08,ink);
        }
        box(0,deck+.69,sign*1.29,8.52,.05,.055,brass);
        box(0,deck+.4,sign*(w+.048),8.9,.39,.024,'#137aa5');
        for(const x of [-3,0,3])for(const k of [-1,1]){
          for(let j=0;j<12;j++){
            const a=j*Math.PI/6;
            box(x+k*.21+.119*Math.cos(a),deck+.36+.119*Math.sin(a),sign*(w+.07),.027,.067,.02,cream,a);
          }
          box(x+k*.103,deck+.438,sign*(w+.07),.255,.027,.02,cream,-k*.64);
        }
      }
    }
    if(ferry){
      // Raked bow, flared hull and broad aft boarding deck. Sections run
      // from the keel to the rub rail and meet the cabin at deck height.
      const hull=[],colors=[],rings=[];
      for(const [x,b] of [[-13,3.35],[-11,3.8],[9.7,3.8],[12,3.53],[14.6,2.42],[17,.04]]){
        const ring=[];
        for(const [y,scale] of [[-.94,.65],[.21,.91],[deck-.32,1],[deck-.035,1]]){
          for(const k of [-1,1])ring.push([x-(x>11?(deck-y)*.46:0),y,b*scale*k]);
        }
        rings.push(ring);
      }
      function quad(a,b,c,d,paint){
        const color=new T.Color(paint);
        for(const p of [a,b,c,c,d,a]){hull.push(...p);colors.push(color.r,color.g,color.b)}
      }
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j];
        for(let i=0;i<6;i++)quad(a[i],b[i],b[i+2],a[i+2],i<2?'#223343':i<4?stock.band:ink);
        quad(a[6],a[7],b[7],b[6],'#879499');
      }
      for(const r of [rings[0],rings.at(-1)])quad(r[0],r[1],r[7],r[6],ink);
      const geo=new T.BufferGeometry(),mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
      geo.setAttribute('position',new T.Float32BufferAttribute(hull,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
      geometries.add(geo);materials.add(mat);car.add(new T.Mesh(geo,mat));
      const roof=ceiling+.3;
      box(1,roof+.44,0,15,.94,5.65,paint);
      box(1,roof+1.38,0,15,1.02,5.54,'#24445a');
      box(1,roof+2,0,15.55,.22,5.94,paint);
      box(5.3,roof+2.62,0,4.45,1.12,4.7,ink);
      box(5.3,roof+3.24,0,5,.18,5.15,paint);
      box(3,roof+4.24,0,.09,2.4,.09,cream);
      box(3,roof+5.12,0,.24,.13,2.15,paint);
      for(const k of [-1,1]){
        for(let x=-6.5;x<=8.5;x+=1.5)box(x,roof+1.37,k*2.79,.1,1.08,.11,paint);
        box(-4,roof+2.72,k*1.56,2,1.4,.81,stock.band);
        box(-4,roof+3.44,k*1.56,2.15,.18,.85,ink);
        box(12,deck+.92,k*2.24,3,.06,.06,cream);
        for(const x of [10.7,12,13.4])box(x,deck+.46,k*2.24,.05,.92,.05,cream);
        lamps.push([7,roof+3.42,k*2.44,.25,.2,.18,k<0?'#ff452c':'#21d997']);
      }
    }
    if(cable){
      box(0,ceiling+.38,0,half*1.68,.32,1.12,wood);
      box(0,ceiling+.56,0,half*1.74,.09,1.3,cream);
      for(let x=-half*.72;x<half*.78;x+=.52)
        box(x,ceiling+.39,0,.38,.17,1.135,'#52666b');
    }
    if(street){
      box(0,ceiling+.32,0,half*1.72,.18,1.85,cream);
      box(-2.45,ceiling+1.03,0,4.5,.055,.055,ink,-.31);
    }
    if(express){
      // Upper window band, rooftop equipment and paired pantograph arms.
      box(0,ceiling+2.12,0,2*half,.23,2*w,'#8695a2');
      lamps.push([0,ceiling+1.99,0,2*half-.2,.04,.16,'#fff6db']);
      for(const k of [-1,1]){
        if(!nose||k!==cab)box(k*half,ceiling+1,0,.12,2,2*w,cream);
        box(k*6.1,ceiling+1,-.53,.12,2,1.91,cream);
      }
      if(!diesel&&(index===1||index===5)){
        box(0,ceiling+2.27,0,2,.08,1.54,'#606d76');
        for(const k of [-1,1]){
          box(0,ceiling+2.59,k*.36,1.64,.08,.09,ink,.42);
          box(0,ceiling+3.25,k*.36,1.64,.065,.07,ink,-.42);
        }
        box(-.75,ceiling+3.59,0,.1,.06,1.82,ink);
      }
    }
    for(const sign of [-1,1]){
      const z=sign*w;
      if(stock?.bus){
        const axle=sign*(half-2.3);
        for(const side of [-1,1]){
          wheels.push([axle,.44,side*(w-.15),.44,.44,.32,ink],
            [axle,.44,side*(w+.014),.245,.245,.036,'#a7b2bc']);
          box(axle,.91,side*(w-.04),1.16,.09,.19,ink);
          box(sign*(half+.1),.52,side*(w-.19),.1,.26,.2,sign>0?'#fff2da':'#cf182b');
        }
        box(0,.35,sign*(w-.05),half*2,.39,.11,stock.band);
        if(sign>0){
          box(half-.76,deck+.94,-.72,.4,.19,.92,ink);
          box(half-.49,deck+1.61,-.68,.055,.028,.84,ink,-.14);
        }
      }else if(!ferry)for(const dx of [-.58,.58]){
        const r=express?.39:.29;
        if(electric){
          const axle=sign*9.14+dx*1.86;
          for(const k of [-1,1]){
            wheels.push([axle,r,k*.74,r,r,.18,ink],[axle,r,k*.845,.27,.27,.06,'#707982']);
            box(axle,.43,k*1.04,.34,.28,.37,ink);
            box(axle,.43,k*1.24,.21,.16,.05,'#76808a');
            if(dx<0)box(sign*9.14,.49,k*1.08,3.1,.22,.16,'#38404a');
          }
        }else wheels.push([sign*half*.65+dx,r,0,r,r,2*w-.37,ink]);
      }
      if(express){
        box(0,ceiling+.395,z,2*half,.66,.085,cream);
        box(0,ceiling+1.9,z,2*half,.22,.08,paint);
        if(electric){
          box(0,4.89,z,2*half,.25,.085,paint);
          box(0,4.53,z,2*half,.09,.091,ink);
          box(0,3.53,z,2*half,.1,.091,ink);
          for(const k of [-1,1]){
            box(k*10.15,3.99,z,4.7,1.14,.103,cream);
            box(k*8.38,2.05,sign*1.54,2.62,1.47,.04,cream);
            if(!nose||k!==cab){
              box(k*10.55,2.58,sign*1.544,1.64,1.03,.03,ink);
              for(let j=0;j<6;j++)box(k*11.72,4.39-j*.127,sign*1.545,1.19,.058,.03,ink);
            }
          }
        }
        for(let j=0;j<16;j++){
          const x=-half+(j+.5)*half/8;
          box(x-half/16,ceiling+1.24,z,.12,1.12,.08,ink);
          glass.push([x,ceiling+1.24,z,half/8,1.09,.018,'#ffffff']);
        }
        if(!diesel&&index===1&&sign===-1){
          box(0,deck+1,-.94,2.6,2,.97,cream);
          box(0,deck+.94,-.44,1.09,1.86,.03,'#758692');
          box(.36,deck+.94,-.39,.17,.04,.06,ink);
        }
      }
      const sections=[-half,...portals.flatMap(x=>[x-.72,x+.72]),half];
      if(stock){
        box(0,ceiling+.12,z,half*2,.21,.085,stock.band);
        box(0,deck+.22,z+sign*.05,half*2,.145,.028,stock.band);
        if(muni){
          box(cab*(half-.63),deck+1.06,z+sign*.056,1.25,2.42,.045,stock.band);
          box(cab*(half-.62),deck+1.41,z+sign*.085,1.06,1.18,.028,ink);
          box(0,deck-.17,z,half*2,.29,.11,'#565d62');
          if(board){
            const led=new T.Mesh(board,screen);
            led.rotation.y=sign>0?0:Math.PI;
            led.position.set(0,ceiling-.125,z+sign*.07);car.add(led);
          }
        }
      }
      for(let j=0;j<sections.length;j+=2){
        const left=sections[j],right=sections[j+1],span=right-left;
        const n=Math.ceil(span/(cable?.83:1.45)),bay=span/n;
        for(let i=0;i<n;i++){
          const x=left+(i+.5)*bay;
          const open=cable&&(cal?Math.abs(x)>1.45:x>0);
          if(!open){
            box(x,deck+.4,z,bay,.8,.08,electric?cream:paint);
            if(electric){
              box(x,deck+.65,sign*(w+.055),bay,.105,.026,paint);
              box(x,deck+.14,sign*(w+.049),bay,.23,.022,'#737b80');
              box(x,deck+1.92,z,bay,.13,.104,ink);
            }
            box(x,deck+.78,z,bay,.09,.13,cable?brass:muni||electric?ink:cream);
            glass.push([x,deck+1.41,z,bay,1.18,.018,'#ffffff']);
          }else{
            box(x,deck-.16,sign*(w+.13),bay,.1,.32,wood);
            box(x,deck+.71,z,bay,.044,.044,brass);
          }
          if(electric)box(x-bay/2,deck+1.35,z,.095,1.14,.086,ink);
          else box(x-bay/2,deck+1.03,z,.083,2.06,.086,cable?wood:muni?ink:cream);
          box(x,ceiling-.125,z,bay,.25,.095,muni?ink:cream);
          if(cable&&!open)box(x,deck+.42,z*1.05,bay-.13,.42,.032,wood);
        }
      }
      for(const x of portals){
        for(const edge of [-1,1]){
          box(x+edge*.73,deck+1,z,.075,2.02,.105,cream);
          box(x+edge*.85,deck+1,sign*(w-.22),.045,2,.045,brass);
        }
        box(x,deck-.1,z,1.48,.08,.38,brass);
        if(!cable){
          if(electric){
            for(const k of [-1,1]){
              leaves.push([x+k*.66,deck+1.44,z,.12,1.23,.078,cream],
                [x+k*.355,deck+1.95,z,.71,.23,.08,cream]);
            }
          }
          leaves.push([x,deck+.42,z,1.43,.84,.075,electric?cream:stock?.doors||paint],[x,deck+1.43,z,.064,1.2,.08,ink]);
          doorGlass.push([x,deck+1.45,z,1.42,1.22,.025,'#ffffff']);
        }
      }
      // Leave clear vestibules at doors and a continuous centre aisle.
      const offset=w-.39;
      for(let x=-Math.floor(half-1);x<=half-1;x++){
        if(portals.some(p=>Math.abs(x-p)<1.23)||bikes&&Math.abs(x)<5)continue;
        if(ferry){
          const a=sign*(w-.64);
          car.userData.places.push({row:x,across:a,upper:false,dir:1});
          box(x,deck+.42,a,.61,.13,1.04,seat);
          box(x-.28,deck+.74,a,.12,.68,1.04,seat,.11);
          box(x,deck+.18,a,.14,.37,.75,ink);
          continue;
        }
        if(stock){
          car.userData.places.push({row:x,across:sign*offset,upper:false,dir:0});
          box(x,deck+.43,sign*offset,.97,.13,.57,seat);
          box(x,deck+.77,sign*(w-.12),.97,.62,.11,seat);
          if(x%3===0)box(x,deck+1,sign*(w-.72),.041,2,.041,brass);
          continue;
        }
        if(nose&&x*cab>=11)continue;
        if(express&&sign===1&&Math.abs(x)>=6)continue;
        if(express&&!diesel&&index===1&&sign===-1&&Math.abs(x)<2)continue;
        car.userData.places.push({row:x,across:sign*offset,upper:false,dir:cable?0:1});
        box(x,deck+.21,sign*offset,.14,.42,.42,ink);
        box(x,deck+.45,sign*offset,cable?.97:.55,.12,.61,seat);
        if(cable)box(x,deck+.7,sign*(w-.12),.98,.47,.08,wood);
        else{
          box(x-.28,deck+.79,sign*offset,.115,.74,.63,seat,.095);
          box(x-.306,deck+1.12,sign*offset,.13,.14,.53,cream);
        }
      }
      box(0,ceiling-.19,sign*.42,2*half-.36,.044,.044,brass);
      const end=sign*half,gangway=sign>0?index>0:index<count-1;
      if(gangway){
        for(const s of [-1,1])box(end,deck+1.01,s*.99,.12,2.02,.99,ink);
        box(end+sign*.18,deck-.04,0,.65,.08,1.04,wood);
        box(end+sign*.18,ceiling,0,.65,.1,1.04,ink);
        for(const s of [-1,1])box(end+sign*.15,deck+1,s*.53,.45,2,.06,ink);
      }else if(!nose){
        box(end,deck+.44,0,.11,.88,2*w,paint);
        box(end,ceiling-.14,0,.14,.28,2*w,cream);
        for(const s of [-1,0,1])box(end,deck+1.4,s*w,.12,1.13,.067,ink);
        glass.push([end,deck+1.41,0,.025,1.07,2*w,'#ffffff']);
        box(end+.12*sign,deck+.29,0,.21,.15,2*w+.08,ink);
        for(const s of [-1,1])lamps.push([end+.08*sign,deck+.6,s*.73,.1,.14,.22,'#fff6ce']);
        if(muni){
          box(end+sign*.29,deck+.36,0,.58,.9,2*w,stock.band);
          box(end+sign*.345,deck+1.4,0,.075,1.31,2*w-.17,'#1b2d39',sign*.29);
          box(end+sign*.118,ceiling-.112,0,.215,.34,2*w,ink);
          box(end+sign*.49,deck-.09,0,.38,.22,2*w-.14,ink);
          for(const side of [-1,1]){
            box(end+sign*.34,deck+1.39,side*(w-.06),.16,1.37,.136,stock.band,sign*.29);
            box(end+sign*.59,deck+.44,side*.91,.04,.24,.47,ink);
            lamps.push([end+sign*.624,deck+.46,side*.91,.046,.115,.32,index?'#ff4035':'#fff9dc']);
          }
        }else if(stock&&!ferry){
          const tokyo=id==='JY',london=id==='V'||id.startsWith('Europe_London_'),ny=id==='NY'||id.startsWith('NYC_');
          const frame=london?'#cd2438':tokyo?'#8bc832':ny?'#333f48':stock.band;
          for(const s of [-1,1]){
            box(end+sign*.076,deck+1.19,s*(w-.083),.18,1.93,.17,frame);
            box(end+sign*.165,deck+.49,s*w*.68,.1,.26,.42,ink);
            lamps.push([end+sign*.221,deck+.49,s*w*.68,.03,.12,.29,'#fffae9']);
          }
          if(london||ny){
            box(end+sign*.13,deck+1,0,.09,1.94,.76,frame);
            box(end+sign*.19,deck+1.32,0,.045,.78,.56,ink);
          }
          if(id==='NY'){
            box(end+sign*.16,deck+1.55,-.87,.09,.41,.39,'#aa41a4');
            lamps.push([end+sign*.22,deck+1.65,-.87,.03,.042,.18,cream],
              [end+sign*.22,deck+1.54,-.91,.03,.25,.045,cream,.28]);
          }
          box(end+sign*.08,deck+.4,0,.11,.8,w*2,london?frame:stock.band);
          box(end+sign*.064,ceiling-.14,0,.05,.29,2*w,ink);
        }
        if(express){
          box(end,ceiling+.88,0,.16,1.76,2*w,paint);
          box(end+.1*sign,ceiling+.8,0,.22,1.02,2*w-.23,ink);
        }
      }
    }
    if(express){
      // Aim at clear glazing within the seat's own bay. The upstairs
      // window spacing differs from the bays between lower doorways.
      for(const place of car.userData.places){
        const {row,upper,across,dir}=place;
        const inner=door-.72,outer=door+.72;
        const left=upper||row< -outer?-half:row>outer?outer:-inner;
        const right=upper||row>outer?half:row< -outer?-outer:inner;
        const bay=upper?half/8:(right-left)/Math.ceil((right-left)/1.45);
        const edge=left+Math.floor((row-left)/bay)*bay;
        const target=T.MathUtils.clamp(row+dir*.12,edge+.34,edge+bay-.34);
        place.windowAngle=Math.atan2(-Math.sign(across)*(w-Math.abs(across)),target-row);
      }
      detail(car,nose,cab);
    }
    if(nose){
      // End the rectangular shell at the cab bulkhead, beyond the stairs.
      for(const rows of [body,glass,lamps])for(let i=rows.length-1;i>=0;i--){
        const r=rows[i],over=cab*r[0]+r[3]/2-11.2;
        if(over>=r[3])rows.splice(i,1);
        else if(over>0){r[0]-=cab*over/2;r[3]-=over}
      }
      box(cab*11.19,2.7,0,.08,4.6,2.96,cream);
      electricCab(car,cab,box,lamps,materials,geometries);
    }
    batch(car,body,solid);batch(car,glass,pane);batch(car,lamps,light);batch(car,wheels,solid,wheel);
    if(leaves.length)doors.push([batch(car,leaves,solid),batch(car,doorGlass,pane)]);
    if(diesel&&index===count-1){
      // South County locomotive at the southern end, outside the walkable cars.
      const motor=[],axles=[];
      motor.push([-half-10.5,2.04,0,20,3.18,2.94,'#8d979f'],
        [-half-10.5,3.71,0,19.85,.23,2.91,ink],[-half-19.7,2,0,2.05,2.96,3,paint],
        [-half-20.8,2.92,0,.19,.82,2.59,ink],[-half-10.4,1.17,0,20.12,.52,3.03,'#d33437']);
      for(const k of [-1,1]){
        for(let i=0;i<22;i++)motor.push([-half-4-i*.45,2.7,k*1.48,.32,1.21,.052,ink]);
        for(let j=0;j<3;j++)axles.push([-half-10.5+k*(6+j),.46,0,.46,.46,2.65,ink]);
      }
      batch(car,motor,solid);batch(car,axles,solid,wheel);
    }
  }
  group.userData={cabLimit:electric?10.8:null,writeSign,count,half,pitch,w,door,portals,deck,doubleLevel:express,roof:ceiling+(express?2.235:cable?.6:.41),
    open(value,limit=count){doors.forEach((pair,i)=>{for(const mesh of pair)mesh.visible=!value||i>=limit})},
    dispose(){
      atlas?.dispose();signMap?.dispose();group.removeFromParent();group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
      for(const m of materials)m.dispose();
      for(const g of geometries)g.dispose();
    }};
  return group;
}

// Electric cab shell, mirrored at the south end. Cross sections run from
// centreline through the white windscreen surround to the rounded cheeks.
function electricCab(car,cab,box,lamps,materials,geometries){
  const red='#e62632',white='#f7f6ef',glass='#142536',black='#111820',steel='#65717b';
  const positions=[],colors=[];
  function quad(a,b,c,d,t){
    const color=new T.Color(t);
    for(const [x,y,z] of [a,b,c,a,c,d]){
      positions.push(x*cab,y,z);colors.push(color.r,color.g,color.b);
    }
  }
  // Height at centre and edge, reach, half width, centre finish below.
  const rings=[
    [5.015,5.015,11.2,1.48,steel],[4.95,4.95,11.57,1.46,steel],
    [4.75,4.75,11.95,1.45,steel],[4.41,4.41,12.19,1.44,black],
    [4.02,4.02,12.39,1.43,glass],[3.19,3.24,12.76,1.42,'#101e30'],
    [2.68,2.81,12.94,1.42,black],[2.49,2.66,13,1.42,white],
    [1.86,2.21,13.12,1.42,red],[1.5,1.5,13.15,1.41,white],
    [.64,.64,13.06,1.31,white],[.42,.42,12.83,1.22,black]
  ];
  for(const side of [-1,1]){
    const rows=rings.map(([y,h,x,w],i)=>{
      const r=Math.min(.48,(x-11.2)*.7);
      return [[x,y,0],[x-r*.14,h,side*w*.76],[x-r*.35,h,side*w*.88],
        [x-r,h,side*w],[11.2,h,side*1.48]];
    });
    for(let i=0;i<rows.length-1;i++){
      const a=rows[i],b=rows[i+1];
      for(let j=0;j<4;j++){
        const tone=j===0?rings[i][4]:i>=9?white:i===8?red:j===1?white:red;
        quad(a[j],a[j+1],b[j+1],b[j],tone);
      }
    }
    const p=(x,y)=>[x,y,side*1.565];
    quad(p(8.4,4.79),p(11.24,4.79),p(11.24,1.5),p(9.59,1.5),red);
    quad(p(8.4,4.79),p(9.59,1.5),p(9.25,1.74),p(8.15,4.79),red);
    // Return the side paint around the cab joint so it stays continuous at grazing angles.
    for(const [top,bottom,color] of [[5.015,1.5,red],[1.5,.64,white]]){
      quad(p(11.24,top),[11.24,top,side*1.46],[11.24,bottom,side*1.46],p(11.24,bottom),color);
    }
    quad(p(9.25,1.51),p(11.24,1.51),p(11.24,.64),p(9.25,.64),white);
    const q=(x,y)=>[x,y,side*(1.579-Math.max(0,x-11.24)*.095)];
    quad(q(10.01,3.77),q(11.19,3.77),q(11.19,2.84),q(10.01,2.84),glass);
    quad(q(11.19,3.77),q(11.68,3.7),q(12.06,2.91),q(11.19,2.84),glass);
    const f=(y,z)=>[13.17-Math.max(0,z-.55)*.18,y,side*z];
    quad(f(1.94,.48),f(2.09,1.18),f(1.6,1.17),f(1.57,.42),black);
    for(const z of [.65,.81,1.06]){
      lamps.push([cab*(13.19-(z-.55)*.18),1.78+(z-.64)*.19,side*z,.036,.115,.125,'#fff4dc']);
    }
    box(cab*13.16,1.03,side*1.01,.36,.59,.46,black);
    for(let i=0;i<6;i++)box(cab*13.35,.81+i*.084,side*1.01,.035,.027,.43,steel);
    quad([12.48,3.94,side*.92],[12.48,3.94,side*.89],
      [12.99,2.81,side*.59],[12.99,2.81,side*.63],black);
  }
  box(cab*13.17,1,0,.26,.89,1.38,black);
  box(cab*13.44,.97,0,.58,.39,.44,steel);
  box(cab*13.77,.96,0,.18,.56,.67,'#414b50');
  box(cab*13.87,.99,0,.06,.28,.42,black);
  const geo=new T.BufferGeometry(),mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  geometries.add(geo);materials.add(mat);car.add(new T.Mesh(geo,mat));
}
