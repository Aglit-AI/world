// Templo Principal, Plaza Sagrada. OpenStreetMap contributors, way
// 844865406. Heights and masonry joints estimated from the plaza.
import {draw} from '../machuPicchuAshlar.js';
import {handmade,preserved} from '../handmade.js';

const id='w844865406',name='Templo Principal';
const bearing=-.5288,C=Math.cos(bearing),S=Math.sin(bearing);
const entries=[[0,4.47,7.86]];
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);

export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [X,Z]=frame.position(-13.16359317,-72.54537954);
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
  // Match all eight corners of the U, including both inside returns.
  const corners=[[-5.4,-4.6],[5.4,-4.6],[5.4,4.5],[2.65,4.5],
    [2.65,-.18],[-2.55,-.18],[-2.55,4.55],[-5.4,4.55]];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-X,b.z-Z)>1.4||b.rim?.length!==1||b.rim[0].length!==8||
       preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
    const rim=b.rim[0].map(p=>local(...p));
    if(!corners.every(([x,z])=>rim.some(([a,c])=>Math.hypot(a-x,c-z)<.75)))continue;
    // The bare court connects the three halls. Follow the splayed wall
    // of the window hall and the opposite edge of the priest's house.
    const west=z=>-5.42+.17*(z-4.5);
    const east=z=>Math.min(9.35,7.25+.22*(z-4.31));
    const south=x=>19.37-.134*x;
    function court(u,v){
      if(Math.abs(u-X)>21||Math.abs(v-Z)>23)return false;
      const [x,z]=local(u,v);
      if(z>=4.44&&z<=south(x)&&x>=west(z)&&x<=east(z))return true;
      if(x>=-5.45&&x<=5.45&&z>=-9.58&&z<4.44)return true;
      // Window hall, on its own axis. Leave the east slope unpaved.
      const a=x-10.35,c=z-9.08;
      return Math.abs(a*.175+c*.985)<5.46&&Math.abs(c*.175-a*.985)<2.8;
    }
    if(data.mask){
      const prior=data.mask.paving;
      data.mask.paving=(u,v,...args)=>court(u,v)||prior?.(u,v,...args);
    }
    for(const group of data.cells.values()){
      const keep=([x,z,kind])=>kind==='mapped'||!court(x,z);
      if(group.trees?.some(p=>!keep(p)))group.trees=group.trees.filter(keep);
      (group.artTreeChecks??=[]).push(keep);
    }
    // Drape compacted earth just above the same walking surface. Share
    // border vertices across rows to avoid cracks on sloping triangles.
    let elevation;
    function yard(){
      const rows=[];
      for(let j=0;j<=16;j++){
        const points=[];
        for(let k=0;k<=16;k++){
          const t=k/16;
          const end=south(-2.9+12.25*t);
          const z=4.46+(end-4.46)*j/16;
          const x=west(z)+(east(z)-west(z))*t;
          points.push([x,elevation(...world(x,z))+.026-floor,z]);
        }
        rows.push(points);
      }
      return rows;
    }
    const doors=entries.map(([x,z,width],n)=>{
      const [u,v]=world(x,z);
      return {id:id+'-plaza-'+n,x:u,z:v,length:width,width,normal:-bearing,thresholdDepth:.1,primary:n===0};
    });
    const hit=[],blocks=[],footprints=[];
    // Each block owns its visual outline and a contact at its own height.
    let alongSide=false;
    function stone(l,r,z,d,bottom,top,left=l,right=r,shade=1){
      blocks.push({l,r,z,d,bottom,top,left,right,shade,alongSide});
      const lo=Math.min(l,left),hi=Math.max(r,right);
      const [u,v,w,depth]=alongSide?[z,(lo+hi)/2,d,hi-lo]:[(lo+hi)/2,z,hi-lo,d];
      hit.push([u,bottom,v,w,top-bottom,depth]);
      if(bottom<.35)footprints.push({kind:top<1?'furniture':'partition',points:rect(u,v,w,depth)});
    }
    function row(xs,z,d,y,h){
      for(let n=1;n<xs.length;n++)stone(xs[n-1],xs[n],z,d,y,h);
    }
    // The broken east joint descends through several courses. Each
    // succeeding block steps back from the fracture towards the west.
    const back=-3.87,depth=1.46;
    row([-5.4,-3.35,-2.04,.85,2.16],back,depth,-.36,1.05);
    row([-5.4,-3.36,-2.01,-.66,.87,2.16],back,depth,1.05,1.61);
    stone(2.36,4.21,back,depth,-.36,.84,2.42,4.21);
    stone(2.42,4.21,back,depth,.84,1.47,2.47,4.21);
    stone(4.21,5.4,back,depth,-.36,1.47);
    for(const [k,end] of [2.16,1.69,1.11].entries()){
      const y=1.61+.34*k;
      row([-3.98,-3.35,-2.41+k*.15,-1.46,-.45+k*.21,.51,end],back,depth,y,y+.34);
      const seam=end+.07,mid=seam+1.02;
      stone(seam,mid,back+.06,depth,y-.09,y+.23,seam+.04,mid+.06);
      stone(mid+.1,k===2?mid+1.12:3.98,back+.1,depth,y-.15,y+.17,mid+.16,k===2?mid+1.23:3.98);
      if(k===2)stone(mid+1.19,3.98,back+.09,depth,y-.19,y+.15,mid+1.29,3.98);
    }
    // Deep blind niches. The six projecting pegs sit between openings.
    const niches=[];
    function nicheRun(count,spacing,lo,hi,center,thick,y,side=0){
      let a=lo,b=lo;
      for(let k=0;k<count;k++){
        const x=(lo+hi)/2+(k-(count-1)/2)*spacing;
        const drop=side?0:k===6 ? .2 : k===5 ? .07 : 0;
        const base=y-drop;
        stone(a,x-.245,center,thick,base,base+.7,b,x-.185);
        const sign=side||-1;
        stone(x-.245,x+.245,center+sign*.24,thick-.48,base,base+.7,x-.185,x+.185,.57);
        const l=k?x-spacing/2:lo,r=k===count-1?hi:x+spacing/2;
        stone(l,r,center,thick,base+.7,base+.91);
        if(k&&!side)stone(l-.075,l+.075,center+thick/2+.1,.26,base+.7,base+.84);
        niches.push({id:id+'-n'+niches.length,name:'Hornacina '+(niches.length+1),
          kind:'landmark',x:side?center-side*thick/2:x,z:side?x:center+thick/2});
        a=x+.245;b=x+.185;
      }
      stone(a,hi,center,thick,y-(side?0:.2),y+.7-(side?0:.2),b,hi);
    }
    nicheRun(7,1.07,-3.94,3.94,back,depth,2.63);
    for(const side of [-1,1]){
      alongSide=true;
      const x=side*4.69;
      stone(-3.14,1.02,x,1.42,-.34,1.84,-3.14,.91);
      stone(1.02,4.55,x,1.42,-.34,1.84,.91,4.49);
      stone(-3.14,.4,x,1.54,1.84,2.12);
      stone(.4,4.52,x,1.54,1.84,2.12);
      nicheRun(5,1.18,-3.14,4.47,x,1.29,2.12,side);
      row([-3.14,-1.82,-.56,.62,2.35,3.43,4.38],x,1.24,3.03,3.28);
      row([-4.6,-3.14,-1.31,.13,1.92,3.13,4.28],x,1.16,3.28,3.53);
      const low=side<0?1.61:1.47;
      for(let k=0;k<5;k++){
        const step=(3.28-low)/5;
        stone(-4.6,-3.14,x,1.42,low+k*step,low+(k+1)*step);
      }
      alongSide=false;
    }
    stone(-2.38,2.01,-2.53,1.18,-.09,1.32,-2.41,1.95);
    stone(-3.52,-2.43,-2.64,.95,-.09,.92);
    stone(2.27,3.44,-2.64,.96,-.09,.79,2.39,3.44);
    stone(-.59,.66,-1.72,.41,-.09,.12);
    const plan={id:'G',building:id,revision:1,floorLabel:'G',y:0,estimated:true,trainingEligible:false,
      rooms:[{id:id+'-hall',name,kind:'hall',x:-5.4,z:-4.6,w:10.8,d:9.2}],
      doors:entries.map(([x,z,w])=>[x,z,w,0]),links:[],furniture:[],footprints,
      windows:[],glazingLines:[],
      features:[...entries.map(([x,z],n)=>({id:doors[n].id,name:'Plaza Sagrada',kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})),
        ...niches,{id:id+'-stone',name:'Bloque central',x:-.2,z:-2.53,kind:'landmark'}]};
    // Freestanding stones visible from the court. Positions and worn
    // edges are estimates. No assumption about their ceremonial uses.
    const finds=[
      {name:'Losa de piedra',x:4.42,z:14.48,angle:.14,h:.49,shade:1.25,
        rim:[[-1.78,-.22],[-1.32,-.62],[.84,-.73],[1.53,-.42],[1.79,.22],[1.17,.72],[-.97,.59],[-1.66,.36]],
        levels:[.43,.47,.49,.46,.39,.37,.39,.42],contacts:[[-1.39,0,.54,.69],[0,-.02,2.26,1.22],[1.38,.02,.47,.84]]},
      {name:'Bloque de piedra',x:-2.45,z:7.75,angle:-.12,h:1.05,shade:.97,
        rim:[[-.84,-.23],[-.62,-.39],[.69,-.36],[.86,-.24],[.82,.28],[.58,.4],[-.71,.36],[-.87,.23]],
        levels:[.68,.79,1.05,1.04,1.02,1,.76,.66],contacts:[[0,0,1.63,.71]]}
    ];
    const objects=[],outlines=[];
    for(const item of finds){
      const ca=Math.cos(item.angle),sa=Math.sin(item.angle);
      const point=([x,z])=>[item.x+x*ca-z*sa,item.z+x*sa+z*ca];
      const rim=item.rim.map(point);
      blocks.push({...item,rim});
      outlines.push({kind:'furniture',points:rim});
      for(const [dx,dz,w,d] of item.contacts){
        const [x,z]=point([dx,dz]);
        objects.push([x,-.09,z,w,item.h+.09,d,item.angle]);
      }
    }
    const plazaName='Plaza Sagrada';
    const plazaPlan={id:'G',building:'w844865406-court',revision:1,floorLabel:'G',y:0,
      estimated:true,trainingEligible:false,doors:[],links:[],furniture:[],windows:[],
      glazingLines:[],footprints:outlines,
      rooms:[{id:id+'-court',name:plazaName,kind:'hall',x:-5.42,z:4.6,w:14.77,d:15.18,
        polygon:[[-5.4,4.6],[7.31,4.6],[9.35,13.86],[9.35,18.12],[-2.82,19.75]]}],
      features:[...finds.map(({name,x,z},k)=>({id:id+'-rock-'+k,kind:'landmark',name,x,z})),
        ...[[0,4.64,name],[7.17,5.72,'Templo de las Tres Ventanas'],
          [8.5,12.67,'Templo de las Tres Ventanas'],[5.84,18.3,'Casa del Sacerdote'],
          [1.5,18.86,'Casa del Sacerdote']].map(([x,z,label],k)=>({
            id:id+'-approach-'+k,kind:'exit',name:label,x,z,publicEntry:true,outdoors:true,to:[]}))]};
    const courtPlans=[plazaPlan],courtObstacles=objects.map(o=>o.slice(0,6));
    const inCourt=(x,z)=>z>4.6&&x>=west(z)&&x<east(z)-.27&&z<south(x)-.26;
    const plans=[plan],obstacles=hit.filter(p=>p[1]<1.8);
    let floor;
    const inside=(x,z)=>Math.abs(x)<=5.4&&Math.abs(z)<=4.6;
    const art={...handmade,id,door:doors[0],plans,entryId:doors[0].id,approach:5,
      wall(){},splitContact:()=>true,
      roof(h){
        h.faces.length=0;
        const y=h.base-12;
        return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
      },
      blockedAt(u,v){
        const [x,z]=local(u,v);
        if(inCourt(x,z))return objects.some(([a,,c,w,,d,r])=>{
          const dx=x-a,dz=z-c;
          return Math.abs(dx*Math.cos(r)+dz*Math.sin(r))<=w/2&&Math.abs(dz*Math.cos(r)-dx*Math.sin(r))<=d/2;
        });
        return inside(x,z)&&obstacles.some(([a,,c,w,,d])=>Math.abs(a-x)<=w/2&&Math.abs(c-z)<=d/2);
      },
      walkAt(u,v){if(floor!=null&&inside(...local(u,v)))return floor},
      mapAt(u,v,y){
        const [x,z]=local(u,v);
        if(floor==null||y<-.65||y>3.8)return;
        if(inCourt(x,z))return {id:'G',name:plazaName,room:plazaName,x,z,plans:courtPlans,
          planAngle:bearing,obstacles:courtObstacles,outline:true};
        if(!inside(x,z))return;
        return {id:'G',name,room:name,x,z,plans,planAngle:bearing,obstacles,outline:true};
      },
      interior(h,{ground,offset,solid,store}){
        elevation=ground;
        floor=ground(X,Z)+.045;
        for(const door of doors)h.doors.push({...door,y:floor});
        if(!offset||!store)return;
        for(const [x,y,z,w,rise,d,angle=0] of [...hit,...objects]){
          const [u,v]=world(x,z),bottom=offset.y+floor+y;
          store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-bearing-angle,bottom,bottom+rise,'smooth',{noGrip:true}));
        }
      },
      drawElevation(h,{i,parent,T}){
        if(i===0)draw(id,bearing,5.39,4.58,T,parent,X,Z,floor??h.base,blocks,elevation&&yard());
        return true;
      }
    };
    Object.assign(b,handmade,{campusArt:art,name,anchor:doors[0],height:3.56,levels:1,
      pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
    return;
  }
}

