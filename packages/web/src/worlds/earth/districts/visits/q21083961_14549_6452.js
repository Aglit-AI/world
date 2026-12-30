// SHIBU HACHI BOX, Hachikō Square, Shibuya. OSM way 1315939856,
// node 14135355522. © OpenStreetMap contributors, ODbL.
// Bay dimensions from the 2024 station-area promotion plan. Floor level,
// deck, ramp, partitions and fittings estimated from the front elevation.
// https://note-pr.casio.co.jp/n/n848d1c101d53
// https://www.tokyu-renewal.co.jp/results/shibu-hachi-box
import {stationA8} from './shibuyaA8.js';
import {G} from '../../../../core.js';
import {handmade} from '../handmade.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

const source='https://shibuyaplusfun.pictona.jp/scc-admin/asset/shibuyaplusfun/000002/000002/d58a90d1.pdf';
const id='shibu-hachi-box',name='Shibu Hachi Box';
const width=12.559,bay=3.853,depth=2.222,step=bay+.35;
const front=-.325,back=front-depth,mid=width/2,landing=8.235;
const openings=[mid-.813,mid+.813];

export function apply(data,frame,key,i,j){
  if(i!==14549||j!==6452)return;
  stationA8(data,frame);
  const [a,b]=frame.position(35.659133,139.700761);
  const [p,q]=frame.position(35.6590209,139.7007825);
  const length=Math.hypot(p-a,q-b);
  if(Math.abs(length-width)>.14)return;
  const c=(p-a)/length,s=(b-q)/length,yaw=Math.atan2(s,c);
  const margin=(length-width)/2;
  const world=(u,v)=>[a+(u+margin)*c+v*s,b-(u+margin)*s+v*c];
  const local=(x,z)=>[(x-a)*c-(z-b)*s-margin,(x-a)*s+(z-b)*c];
  const [x,z]=world(mid,-1.565);
  const part=data.cells.get(key(x,z));
  if(!part)return;
  // Separate 4 m station structure at local z=-3.53 and beyond.
  // Do not alter that shell or draw over a future authored replacement.
  for(const cell of data.cells.values()){
    for(const h of cell.houses){
      if(h.buildingId===id)return;
      const points=h.rim?.[0]?.map(([x,z])=>local(x,z));
      if(!points?.length)continue;
      if(points.some(([u,v])=>u>0&&u<width&&v> -3.12&&v<0))return;
      let prev=points.at(-1),inside=false;
      for(const [u,v] of points){
        const [l,t]=prev;
        if((v> -1.565)!==(t> -1.565)&&mid<u+(-1.565-v)*(l-u)/(t-v))inside=!inside;
        prev=[u,v];
      }
      if(inside)return;
    }
  }
  const rim=[[world(0,0),world(0,-3.13),world(width,-3.13),world(width,0)]];
  const [dx,dz]=world(mid,front);
  const door={id:id+'-entry',x:dx,z:dz,normal:yaw,length:1.626,width:1.626,primary:true,glazedEntry:true};
  const rooms=['Clock display','Tourist information','Exhibition'].map((name,i)=>({
    name,id:id+'-'+i,kind:'hall',x:.15+i*step,z:back,w:bay,d:depth
  }));
  const plan={building:id,id:'G',floorLabel:'1F',revision:2,y:0,estimated:true,partial:true,source,
    rooms,doors:[[mid,front,1.626,0]],windows:[],glazingLines:[],footprints:[],furniture:[],
    features:[{id:door.id,name:'Hachikō Square',kind:'exit',x:mid,z:front,outdoors:true,publicEntry:true,to:[]},
      {id:id+'-counter',name:'Tourist information',kind:'service',x:mid,z:-1.68,to:[]},
      {id:id+'-clock',name:'Giant clock',kind:'display',x:.46,z:-1.497,to:[]}]};
  const plans=[plan],obstacles=[],parts=[];
  function piece(u,v,w,d,lo,hi,color,material){
    parts.push({u,v,w,d,lo,hi,color,material});
    if(!material||hi<=0||lo>=1.98||v>0)return;
    obstacles.push([u,lo,v,w,hi-lo,d]);
    plan.footprints.push({kind:hi>2?'partition':'furniture',points:[
      [u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]]});
  }
  const trim='#d7d4ca',edge='#595c5b',white='#eee9df',ink='#302e2d';
  piece(mid,-2.83,width,.566,0,2.36,trim,'metal');
  piece(mid,-1.565,width,3.13,2.354,2.593,trim);
  piece(mid,-.03,width,.153,2.407,2.695,ink);
  for(const x of [.075,width-.075,step-.025,2*step-.025]){
    const w=x<.1||x>width-.1?.15:.35;
    if(x>.1)piece(x,(front+back)/2,w,depth,0,2.354,trim,'metal');
    piece(x,-.165,w,.33,0,2.354,white,'metal');
  }
  // Fixed glazing beside the two sliding leaves.
  plan.glazingLines.push([.075,-2.518,.075,-.398]);
  for(const r of rooms){
    const m=r.x+r.w/2;
    piece(m,front,r.w,.094,2.199,2.354,edge);
    for(const sign of [-1,1]){
      const x=m+sign*r.w/4;
      piece(x,-1.321,.648,.203,2.325,2.352,'#fff1c9');
      piece(x,back+.073,.778,.139,2.013,2.261,'#666860');
      for(let i=0;i<7;i++)piece(x,back+.149,.753,.022,2.031+.031*i,2.043+.031*i,'#969991');
    }
    if(r===rooms[1])continue;
    plan.windows.push({x:m,z:front,width:r.w});
    piece(m,front,r.w,.027,.032,2.201,'glass','glass');
    piece(m,front,.058,.086,0,2.23,trim);
    piece(m,front,r.w,.081,0,.063,edge);
  }
  for(const [k,x] of openings.entries()){
    const dir=k?1:-1;
    piece(x+dir*.556,front,1.112,.026,0,2.204,'glass','glass');
    plan.windows.push({x:x+dir*.556,z:front,width:1.112});
    piece(x+dir*.021,front,.042,.041,0,2.165,edge,'metal');
  }
  piece(mid,front,3.846,.136,2.165,2.354,white);
  // Glazed north end, opaque south return. Trim above and below the watch.
  piece(.075,-1.458,.151,2.12,.107,2.212,'glass','glass');
  for(const v of [-.364,-2.513])piece(.078,v,.163,.105,0,2.354,trim,'metal');
  for(const lo of [0,2.212])piece(.072,-1.443,.171,2.168,lo,lo+.141,trim,'metal');
  piece(10.485,-2.463,3.832,.158,0,2.333,'#b2a893');
  piece(11.978,-1.942,.672,.479,0,2.271,white,'metal');
  piece(11.978,-1.692,.491,.032,1.069,1.855,'#262a2d');
  // Counter, working ledge, literature stand and two terminals.
  piece(mid,-1.956,3.66,.452,0,.863,'#b1a28d','wood');
  piece(mid,-1.925,3.755,.602,.86,.922,white,'wood');
  for(const x of [5.353,7.051]){
    piece(x,-1.954,.252,.159,.92,.954,edge);
    piece(x,-1.968,.055,.046,.953,1.174,edge);
    piece(x,-1.987,.446,.061,1.049,1.338,'#444649');
  }
  for(let j=0;j<6;j++)piece(7.61+j*.061,-1.768,.05,.11,.922,1.099+.011*(j%3),
    ['#64778e','#b89764','#915847'][j%3]);
  let floor,ground,foot,stair;
  // The paired leaves run behind the sidelights. Keep the travel,
  // contact centres and plan obstacles on one horizontal track.
  const track=front-.069,leafWidth=.84,halfOpen=.832;
  const opened=obstacles.slice();
  const leaves=[-1,1].map(side=>{
    const row=[mid+side*leafWidth/2,0,track,leafWidth,2.165,.048];
    obstacles.push(row);
    opened.push([mid+side*(halfOpen+leafWidth/2),...row.slice(1)]);
    return {side,row};
  });
  let slide=-1,origin;
  function tickEntry(px,pz){
    const [u,v]=local(px,pz);
    // Keep the entrance clear across the full depth of the small lobby.
    const distance=Math.hypot(Math.max(0,Math.abs(u-mid)-.851),v-track);
    const t=Math.max(0,Math.min(1,(2.61-distance)/1.21));
    const next=t*t*(3-2*t);
    if(slide===next)return;
    slide=next;
    for(const leaf of leaves){
      const x=leaf.row[0]=mid+leaf.side*(leafWidth/2+halfOpen*next);
      const [a,b]=world(x,track);
      if(leaf.group)leaf.group.position.set(a,floor,b);
      if(leaf.hit){
        leaf.hit.x=origin.x+a;
        leaf.hit.z=origin.z+b;
      }
    }
  }
  function mountEntry({parent,T,store,offset}){
    origin=offset;
    const frame=new T.MeshLambertMaterial({color:'#565859'});
    const glass=new T.MeshLambertMaterial({color:'#b6d1d4',transparent:true,opacity:.153,depthWrite:false});
    for(const leaf of leaves){
      const group=leaf.group=new T.Group();
      group.rotation.y=yaw;
      group.name=name+' sliding door';
      parent.add(group);
      function strip(x,y,w,h,d,material){
        const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
        mesh.position.set(x,y,0);
        mesh.receiveShadow=true;
        if(material===glass)mesh.userData.glass=true;
        group.add(mesh);
        return mesh;
      }
      const pane=strip(0,1.088,leafWidth-.044,2.069,.018,glass);
      for(const sign of [-1,1])strip(sign*(leafWidth-.026)/2,1.0825,.026,2.165,.048,frame);
      strip(0,.038,leafWidth,.076,.048,frame);
      strip(0,2.145,leafWidth,.04,.048,frame);
      if(leaf.side<0)pane.geometry.addEventListener('dispose',()=>{glass.dispose();frame.dispose()});
      leaf.hit=null;
      if(store&&offset){
        const [a,b]=world(mid+leaf.side*leafWidth/2,track);
        leaf.hit=store.add(solid(a+offset.x,b+offset.z,leafWidth/2,.024,yaw,
          floor+offset.y,floor+offset.y+2.165,'smooth',{noGrip:true,sweepRadius:1.31,material:'glass'}));
      }
    }
    slide=-1;
    const pos=G.player?.pos;
    if(pos&&origin)tickEntry(pos.x-origin.x,pos.z-origin.z);
    else tickEntry(dx,dz);
  }

  const onWalk=(u,v)=>u>=0&&u<=width&&v>=front&&v<=1.237;
  const pathHeight=u=>floor+(foot-floor)*Math.max(0,(u-landing)/(width-landing));
  const art={id,door,tickEntry,entryId:door.id,approach:2.48,pitch:-.06,wall(){},splitContact(){return true},
    drawElevation(){return true},
    components:[{id:id+'-windows',glass:true,lightSource:false},
      {id:id+'-entry-glass',glass:true,lightSource:false},
      {id:id+'-rail-glass',glass:true,lightSource:false}],
    blockedAt(x,z){
      const [u,v]=local(x,z);
      if(u<0||u>width||v< -3.13||v>1.24)return false;
      if(v>=0)return v>1.17&&u>.047;
      if(Math.abs(v-track)<.025&&leaves.some(p=>Math.abs(u-p.row[0])<leafWidth/2))return true;
      return u<rooms[1].x||u>rooms[1].x+bay||v< -1.623||Math.abs(v-front)<.11&&Math.abs(u-mid)>.813;
    },
    walkAt(x,z){
      if(floor==null)return;
      const [u,v]=local(x,z);
      if(u<0&&u>=-.404&&v>=-.316&&v<=1.22)return stair;
      if(onWalk(u,v))return pathHeight(u);
      if(u>=rooms[1].x&&u<=rooms[1].x+bay&&v>=back&&v<front)return floor;
    },
    mapAt(x,z,h){
      if(floor==null)return;
      const [u,v]=local(x,z),height=h+ground(dx,dz)-floor;
      if(v>front||v<back||u<rooms[1].x||u>rooms[1].x+bay||height<-.35||height>2.354)return;
      return {name,plans,id:'G',room:rooms[1].name,x:u,z:v,planAngle:-yaw,obstacles,reviewObstacles:()=>leaves.every(p=>p.hit&&p.group?.parent)?opened:obstacles,outline:true};
    },
    roof(b,cap,{quad}){
      const corners=rim[0].map(([x,z])=>[x,cap,z]);
      quad(...corners.reverse(),'#8f9291');
      return {clipped:true,height:()=>cap,contactBounds:{underside:floor==null?cap-.3:floor+2.354,top:cap}};
    },
    interior(b,kit){
      ground=kit.ground;
      const grade=(u,v)=>(ground.pavingBase??ground)(...world(u,v))+.082;
      foot=Math.max(grade(width,-.30),grade(width,.456),grade(width,1.197))+.008;
      floor=Math.max(grade(mid,0)+.366,foot+.274);
      stair=(floor+grade(-.404,.452))/2;
      b.doors.push({...door,y:floor,thresholdDepth:1.562});
      drawBox(kit,world,yaw,floor,foot,stair,parts);
      mountEntry(kit);
    }
  };
  part.houses.push({...handmade,x,z,rim,size:width*3.13,height:3.217,lift:0,name,buildingId:id,levels:1,
    pitched:false,shape:'flat',unknown:false,colour:trim,tile:'#929698',metadata:{},campusArt:art});
}

function drawBox({T,parent,box,tri,store,offset},world,yaw,floor,foot,stair,parts){
  const pt=(u,v,h)=>{const [x,z]=world(u,v);return [x,floor+h,z]};
  const glass=new T.MeshLambertMaterial({color:'#a7ccd8',side:T.DoubleSide,transparent:true,opacity:.126,depthWrite:false});
  const panes=[];
  function block(u,v,w,d,lo,hi,color,material){
    const [x,y,z]=pt(u,v,(lo+hi)/2);
    if(color==='glass'){
      const pane=new T.Mesh(new T.BoxGeometry(w,hi-lo,d),glass);
      pane.position.set(x,y,z);pane.rotation.y=yaw;
      pane.userData.glass=true;parent.add(pane);panes.push(pane);
    }else box(x,y,z,w,hi-lo,d,yaw,color);
    if(material&&store&&offset)store.add(solid(x+offset.x,z+offset.z,w/2,d/2,yaw,
      offset.y+floor+lo,offset.y+floor+hi,'wall',{material}));
  }
  for(const p of parts)block(p.u,p.v,p.w,p.d,p.lo,p.hi,p.color,p.material);
  panes[0].geometry.addEventListener('dispose',()=>glass.dispose());
  block(mid,-1.726,width,2.802,-.836,0,'#a59f97','stone');
  block(landing/2,.456,landing,1.562,-.779,0,'#b8b3ad','stone');
  const run=width-landing,drop=floor-foot;
  const slope=u=>-drop*Math.max(0,(u-landing)/run);
  function strip(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color)}
  const corners=[[landing,-.325],[landing,1.237],[width,1.237],[width,-.325]];
  const top=corners.map(([u,v])=>pt(u,v,slope(u)));
  strip(top[0],top[1],top[2],top[3],'#b2afa7');
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    strip(top[i],top[j],pt(...corners[j],-.836),pt(...corners[i],-.836),'#84847f');
  }
  if(store&&offset){
    const [x,z]=world(landing+run/2,.456);
    store.add(solid(x+offset.x,z+offset.z,.781,run/2,yaw-Math.PI/2,
      offset.y+foot-.68,offset.y+foot,'wall',{material:'stone',tilt:drop,thick:.68}));
  }
  // Short approach opposite the clock and the long ramp on the other end.
  block(-.202,.452,.403,1.536,-.723,stair-floor,'#a6a39c','stone');
  // Five fixed panels on the landing. The four ramp panels follow
  // the same rise as the handrail, including the low end.
  for(let i=0;i<=5;i++){
    const w=(landing-.06)/5,u=.06+w*i;
    if(i)block(u-w/2,1.197,w-.036,.016,.049,.83,'glass','glass');
    block(u,1.197,.033,.046,0,.841,'#464442','metal');
  }
  block(landing/2,1.197,landing,.05,.832,.874,'#444343','metal');
  for(let i=0;i<4;i++){
    const u=landing+i*run/4,v=u+run/4;
    block(v,1.197,.035,.049,slope(v),.862+slope(v),'#464442','metal');
    const row=x=>[pt(x,1.17,.83+slope(x)),pt(x,1.222,.83+slope(x)),pt(x,1.222,.875+slope(x)),pt(x,1.17,.875+slope(x))];
    const l=row(u),r=row(v);
    const pane=new T.PlaneGeometry(v-u-.038,.787);
    const pos=pane.attributes.position;
    for(let j=0;j<pos.count;j++)pos.setY(j,pos.getY(j)+slope((u+v)/2+pos.getX(j)));
    const mesh=new T.Mesh(pane,glass);
    mesh.userData.glass=true;
    mesh.position.set(...pt((u+v)/2,1.197,.436));
    mesh.rotation.y=yaw;
    parent.add(mesh);
    for(let k=0;k<4;k++)strip(l[k],r[k],r[(k+1)%4],l[(k+1)%4],'#444343');
    if(store&&offset){
      const [x,z]=world((u+v)/2,1.197);
      store.add(solid(x+offset.x,z+offset.z,run/8,.029,yaw,
        offset.y+floor+slope(v),offset.y+floor+slope(u)+.875,'wall',{material:'metal'}));
    }
  }
  function sign(label,u,v,h,w,d,rotation,bg,ink,ticking=false){
    const canvas=document.createElement('canvas');
    canvas.width=ticking?512:1024;canvas.height=ticking?224:128;
    const ctx=canvas.getContext('2d');
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshLambertMaterial({map});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),mat);
    mesh.name=label;mesh.position.set(...pt(u,v,h));mesh.rotation.y=rotation;
    mesh.geometry.addEventListener('dispose',()=>{mat.dispose();map.dispose()});
    let last=-1;
    function update(){
      const seconds=Math.floor(Date.now()/1000);
      if(last===seconds)return;
      last=seconds;
      ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
      if(ticking){
        const date=new Date((seconds+32400)*1000);
        ctx.font='bold 43px monospace';
        ctx.fillText(['SU','MO','TU','WE','TH','FR','SA'][date.getUTCDay()]+'   '+(date.getUTCMonth()+1)+'-'+date.getUTCDate(),256,46);
        ctx.font='bold 104px monospace';
        ctx.fillText(date.toISOString().slice(11,19),256,146,491);
      }else{
        ctx.font='bold 93px sans-serif';ctx.fillText(label,512,67,989);
      }
      map.needsUpdate=true;
    }
    update();
    if(ticking)mesh.onBeforeRender=update;
    parent.add(mesh);
  }
  block(mid,-.023,10.245,.143,2.692,3.227,'#262827');
  sign('ⓘ SHIBU HACHI BOX',3.961,.051,2.961,5.178,.481,yaw,'#262827','#f3f5ee');
  sign('SUPPORTED BY  G-SHOCK',8.976,.051,2.961,4.696,.412,yaw,'#262827','#e8906a');
  sign('Tourist Information & Souvenir Store',mid,-.252,2.266,3.709,.186,yaw,'#eee9df','#8d2420');
  // The north-facing watch is inside the showcase, not on the sidewalk.
  const v=-1.497,black='#191b1e';
  block(.473,v,.577,1.92,0,.047,black,'metal');
  for(const k of [-1,1])block(.468,v+k*.32,.113,.115,.045,.584,black,'metal');
  block(.477,v,.293,1.229,.422,2.172,black,'metal');
  block(.465,v,.379,1.56,.658,1.961,'#272729','metal');
  block(.465,v,.361,1.718,.813,1.803,black,'metal');
  block(.263,v,.036,1.394,.776,1.841,'#342b29');
  block(.239,v,.024,1.347,.799,1.815,'#1d2528');
  for(const k of [-1,1])for(const h of [1.042,1.539]){
    block(.477,v+.872*k,.21,.112,h,h+.139,'#565557');
  }
  const north=yaw-Math.PI/2;
  sign('PROTECTION',.27,v,1.913,1.054,.089,north,'#191b1e','#a6bfc2');
  sign('CASIO',.222,v,1.696,.64,.074,north,'#1d2528','#bdc5c5');
  sign('Tokyo time',.221,v,1.298,1.012,.499,north,'#adcdd0','#233845',true);
  sign('G-SHOCK',.269,v,.736,1.024,.111,north,'#272729','#adc8c8');
  const rim=(r,t,u)=>pt(u,v+r*Math.cos(t),1.308+r*Math.sin(t));
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18,b=(i+1)*Math.PI/18;
    strip(rim(.711,a,.654),rim(.711,b,.654),rim(.683,b,.708),rim(.683,a,.708),'#97948d');
    tri(rim(0,0,.708),rim(.683,b,.708),rim(.683,a,.708),'#b2afa6');
  }
}
