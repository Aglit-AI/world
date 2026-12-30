// Casa del Inka, Conjunto 16. Alignment from OSM ways 844863621–22.
// Room numbers follow Bastante, Fernández and Astete, fig. 4.
// Both halves use metres from the centre of the northern hall.
// Estimated sections, lintels, gable heights and modern rope line.
import {roomContains} from '../../../maps/submaps/access.js';
import {draw} from './machuPicchuAshlar.js';
import {handmade,preserved} from './handmade.js';
import {machuPicchu} from './machuPicchu.js';

const bearing=-.526,C=Math.cos(bearing),S=Math.sin(bearing);
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);

export function palace(id,north){
  const name=north?'Casa del Inka':'Casa del Inka · Sala sur';
  const bounds=north?[-6.25,-3.06,4.46,6.67]:[-6.25,6.67,4.46,12.92];
  const [west,start,east,end]=bounds,mid=(end+start)/2;
  const corners=north?rect(0,0,8.92,6.12):rect(.08,9.78,7.04,6.24);
  return function apply(data,frame,key,i,j){
    if(i!==4890||j!==8796)return;
    const [ox,oz]=frame.position(...machuPicchu.loc),X=ox+10.53,Z=oz-199.08;
    const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S];
    const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C];
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(Math.hypot(b.x-X,b.z-Z)>11||b.rim?.length!==1||b.rim[0].length!==4||
        preserved(b)||b.model||b.profile||b.part||b.campusArt||b.lift)continue;
      const rim=b.rim[0].map(p=>local(...p));
      if(!corners.every(([x,z])=>rim.some(([u,v])=>Math.hypot(u-x,v-z)<.74)))continue;
      const inside=(x,z)=>x>=west&&x<=east&&z>=start&&z<=end;
      // Western margin of the grass garden and turn into the second court.
      // Follow existing terrain. Paver outlines and extent inferred.
      const flags=[];
      function run(x,z,count,across=false){
        for(let k=0;k<count;k++){
          const t=k*.54,split=.56+.14*Math.sin(k*4.7+z);
          const edges=k%3?[0,split,1.14]:[0,1.14];
          for(let n=1;n<edges.length;n++){
            const a=edges[n-1]+.009,b=edges[n]-.009;
            flags.push(across?[x+t+.009,x+t+.531,z+a,z+b]:[x+a,x+b,z+t+.009,z+t+.531]);
          }
        }
      }
      if(north){
        run(4.69,-5.38,22);
        run(-.71,-5.38,10,true);
        // Fit the last stones against the rotated south face of room 9.
        // The eastern sill sits 46 mm farther south in plan.
        for(const [x,z] of [[-.341,-6.992],[3.479,-6.946]]){
          flags.push([x-.56,x+.56,z+.017,-6.469]);
          run(x-.57,-6.46,2);
        }
      }else{
        run(4.69,6.50,14);
        run(2.53,12.92,4,true);
        // Main stair approach to the paved passage opposite the service entry.
        run(-3.92,12.92,3);
      }
      const clear=(u,v)=>{
        const [x,z]=local(u,v);
        return inside(x,z)||(x>-4.1&&x<6&&z>-7.15&&z<14.7&&
          flags.some(([l,r,a,b])=>x>l-.12&&x<r+.12&&z>a-.12&&z<b+.12));
      };
      const keep=([u,v,k])=>k==='mapped'||!clear(u,v);
      for(const g of data.cells.values()){
        if(g.trees?.some(p=>!keep(p)))g.trees=g.trees.filter(keep);
        (g.artTreeChecks??=[]).push(keep);
      }
      if(data.mask){
        const prior=data.mask.paving;
        data.mask.paving=(u,v,...args)=>clear(u,v)||prior?.(u,v,...args);
      }
      const entries=north?[[-1.03,2.73]]:[[-.13,7],[3.18,12.59]];
      const doors=entries.map(([x,z],n)=>{
        const [u,v]=world(x,z);
        return {id:id+'-patio-'+n,x:u,z:v,length:1.32,width:1.32,normal:(!north&&!n?Math.PI:0)-bearing,thresholdDepth:.66,primary:!n};
      });
      const hit=[],blocks=[],footprints=[],glazingLines=[];
      function contact(x,z,w,d,bottom,top){
        hit.push([x,bottom,z,w,top-bottom,d]);
        if(bottom<.15)footprints.push({kind:top<1?'furniture':'partition',points:rect(x,z,w,d)});
      }
      function slab(l,r,z,d,bottom,top,shade=1,alongSide=false){
        blocks.push({l,r,left:l,right:r,z,d,bottom,top,shade,alongSide});
      }
      // Blind niches retain a recessed back. Windows pass through.
      function wall(side,cross,min,max,sign,niches=[],door=null,windows=[],gable=false){
        const line=(a,b,lo,hi)=>side?contact(cross,(a+b)/2,.66,b-a,lo,hi):contact((a+b)/2,cross,b-a,.66,lo,hi);
        const cuts=[...niches.map(x=>[x,.48]),...windows.map(x=>[x,.51])];
        if(door!=null)cuts.push([door,1.32]);
        cuts.sort(([a],[b])=>a-b);
        const high=gable?4.72:2.92;
        if(door==null)line(min,max,-.31,high);
        else{
          line(min,door-.66,-.31,high);
          line(door+.66,max,-.31,high);
          line(door-.66,door+.66,2.25,high);
        }
        for(const x of windows)glazingLines.push(side?[cross,x-.255,cross,x+.255]:[x-.255,cross,x+.255,cross]);
        const heights=[-.31,.29,.76,1.18,1.54,1.9,2.25,2.61,2.92];
        for(let k=1;k<heights.length;k++){
          const bottom=heights[k-1],top=heights[k]-.004;
          function run(a,b,c=a,d=b){
            const n=Math.max(1,Math.round((b-a)/(k>6?.72:1.16)));
            let l=a,left=c;
            for(let j=1;j<=n;j++){
              const t=(j+(j===n?0:.16*Math.sin(k*7+j+cross)))/n;
              const r=a+t*(b-a),right=c+t*(d-c);
              if(Math.min(r-l,right-left)>.034)blocks.push({l,r,left,right,z:cross,d:.66,bottom,top,shade:1,alongSide:side,fieldstone:k>6});
              l=r;left=right;
            }
          }
          let a=min,b=min;
          for(const [x,w] of cuts){
            if(k>7||(k<4&&x!==door))continue;
            if(k===7){
              const edge=x-w/2-.094;
              run(a,edge);
              a=b=x+w/2+.094;
              slab(edge,a,cross,.66,bottom,top,1,side);
              continue;
            }
            const half=y=>w/2-.043*Math.max(0,y-(x===door?0:1.18));
            run(a,x-half(bottom),b,x-half(top));
            a=x+half(bottom);b=x+half(top);
          }
          run(a,max,b,max);
        }
        for(const x of niches)slab(x-.242,x+.242,cross+.164*sign,.332,1.18,2.25,.56,side);
        if(gable)for(let k=0;k<6;k++){
          const m=(min+max)/2,w=(max-min)*(.5-.077*k);
          const n=6-k;
          for(let j=0;j<n;j++)slab(m-w+j*2*w/n,m-w+(j+1)*2*w/n,cross,.66,2.92+k*.30,3.216+k*.30,.95,side);
        }
      }
      if(north){
        wall(false,-2.73,-4.46,4.46,-1,[-3.05,-1.75,-.45,.85,3.15]);
        wall(false,2.73,-4.46,2.32,1,[-2.74,.67],-1.03);
        wall(true,-4.13,-2.4,2.4,-1,[-1.47,0,1.47],null,[],true);
        wall(true,1.99,-2.4,2.4,1,[-1.47,0,1.47],null,[],true);
        wall(true,4.13,-2.4,6.67,1,[-1.74,-.44,.86,2.16,3.46,5.04,6.03]);
        wall(false,4.49,2.18,3.8,-1);
        wall(true,-5.92,3.79,6.67,-1,[],null,[4.52,5.91]);
        wall(false,3.46,-6.25,-3.94,-1,[-5.06]);
        slab(-5.59,-5.01,5.27,2.91,-.12,.38);
        contact(-5.3,5.27,.58,2.91,0,.38);
        contact(-1.49,4.94,2.54,1.22,0,.58);
      }else{
        wall(false,7,-2.72,4.46,-1,[-1.83,1.22,3.21],-.13);
        wall(false,12.59,-2.72,4.46,1,[-1.83,-.55,.73,1.83],3.18);
        wall(true,-2.39,7.33,12.26,-1,[8.18,9.73,11.31],null,[],true);
        wall(true,2.12,7.33,12.26,1,[8.18,9.73,11.31],null,[],true);
        wall(true,4.13,7.33,12.26,1,[8.27,10.99]);
        wall(true,-5.92,6.67,10.2,-1);
        wall(false,7.06,-5.59,-3.98,1,[-4.82]);
        wall(false,10.53,-6.25,-3.98,1);
        for(let k=0;k<4;k++)slab(-2.06+.96*k,-1.10+.96*k,11.68,1.16,-.08,.31);
        contact(-.14,11.68,3.84,1.16,0,.31);
      }
      let garden=[];
      function detail(T,face){
        const color=s=>new T.Color(s);
        const patch=(l,r,a,b,y,tint)=>face([l,y,a],[l,y,b],[r,y,b],[r,y,a],color(tint));
        patch(north?-4.46:-2.72,4.46,start,end,0,'#b29f7c');
        patch(-6.25,north?-4.46:-2.72,north?3.13:start,north?end:10.86,0,'#a49575');
        function rod(a,b,r,tint){
          const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u).normalize();
          const axis=new T.Vector3(0,Math.abs(dir.y)<.95?1:0,Math.abs(dir.y)<.95?0:1);
          const normal=dir.clone().cross(axis).normalize(),other=dir.clone().cross(normal);
          const at=(p,i)=>p.clone().addScaledVector(normal,r*Math.cos(i*Math.PI/4)).addScaledVector(other,r*Math.sin(i*Math.PI/4)).toArray();
          for(let i=0;i<8;i++){
            face(at(u,i),at(u,i+1),at(v,i+1),at(v,i),tint);
            const center=v.toArray();
            face(center,at(v,i),at(v,i+1),center,tint);
          }
        }
        const granite=['#aaa292','#958f81','#b2a896','#8c877c','#a59f93'];
        for(let i=0;i<garden.length;i++){
          const points=garden[i],tint=color(granite[i%5]);
          const [a,b,c,d]=points;
          const center=a.map((v,j)=>(v+b[j]+c[j]+d[j])/4);
          center[1]+=.006;
          for(let k=0;k<4;k++){
            const u=points[k],v=points[(k+1)%4];
            const low=([x,y,z])=>[x,y-.052,z];
            face(center,u,v,center,tint);
            face(u,low(u),low(v),v,tint.clone().multiplyScalar(.62));
          }
        }
        for(const [x,z] of entries)patch(x-.65,x+.65,z-.33,z+.33,.014,'#a39986');
        if(north){
          patch(-3.63,.64,-2.39,-2.24,.006,'#524e42');
          // Two cups cut into one continuous outcrop, with a shared seam.
          for(const sign of [-1,1]){
            const x=-1.49+sign*.50,z=4.94;
            const ring=(r,y)=>Array.from({length:32},(_,i)=>{
              const a=i*Math.PI/16,u=Math.cos(a),v=Math.sin(a);
              if(r)return [x+u*r,y,z+v*r];
              const t=.5/Math.max(Math.abs(u),Math.abs(v));
              const f=sign*u<-.999*Math.abs(v)?1:.92+.06*Math.sin(i*3);
              return [x+u*t*f,y+.025*Math.cos(v*7),z+v*t*f];
            });
            const rows=[ring(0,-.035),ring(0,.178),ring(.32,.249),ring(.188,.262),ring(.153,.246),ring(.109,.119),ring(.008,.079)];
            for(let i=0;i<32;i++){
              const j=(i+1)%32;
              for(let k=1;k<rows.length;k++){
                const a=rows[k-1],b=rows[k];
                // Both cups meet here. Omit the two buried sides.
                if(id==='w844863621'&&k===1&&[i,j].every(n=>Math.abs(a[n][0]+1.49)<1e-9))continue;
                face(a[i],a[j],b[j],b[i],color(['','#82796d','#928a79','#aba18c','#c0b6a4','#75695c','#50493e'][k]));
              }
            }
          }
        const posts=rect(-1.49,4.94,2.54,1.22);
        for(let i=0;i<4;i++){
          const [x,z]=posts[i],[a,b]=posts[(i+1)%4];
          rod([x,-.01,z],[x,.58,z],.028,color('#755032'));
          const pt=t=>[x+t*(a-x),.52-.028*Math.sin(Math.PI*t),z+t*(b-z)];
          for(let j=0;j<6;j++)rod(pt(j/6),pt((j+1)/6),.008,color('#e7d8bb'));
        }
        }else{
          patch(3.55,3.79,7.34,12.27,.006,'#514c44');
          for(const x of [3.53,3.78])rod([x,.026,7.33],[x,.026,12.26],.036,color('#858074'));
          const at=t=>[-4.79+.131*Math.cos(t),.74+.131*Math.sin(t),10.14];
          for(let k=0;k<16;k++)rod(at(k*Math.PI/8),at((k+1)*Math.PI/8),.042,color('#a69b89'));
          for(const x of [-4.92,-4.66])rod([x,.74,10.14],[x,.74,10.27],.056,color('#9c9081'));
          for(let k=0;k<13;k++)patch(-3.95,-2.76,6.68+k*.48,7.14+k*.48,.011,k%2?'#968c7d':'#a59d8d');
        }
      }
      const rooms=(north?[
        ['Sala norte',-3.8,-2.4,5.46,4.8],['Recinto 8',2.32,-2.4,1.48,6.56],
        ['Recinto 7',2.18,4.82,1.62,1.85],['Recinto 3',-5.59,3.79,1.65,2.88],
        ['Patio',-3.94,3.06,6.26,3.61]
      ]:[
        ['Sala sur',-2.06,7.33,3.85,4.93],['Recinto 6',2.45,7.33,1.35,4.93],
        ['Recinto 2',-5.59,7.39,1.61,2.81],['Pasaje',-3.98,6.67,1.26,6.25]
      ]).map(([name,x,z,w,d],i)=>({id:id+'-room-'+i,name,x,z,w,d,kind:'hall'}));
      // Only the opening into room 8 extends beyond the east edge.
      if(north)rooms.find(r=>r.name==='Patio').visitRings=[
        [[-3.94,3.06],[2.32,3.06],[2.32,4.16],[2.18,4.16],[2.18,6.67],[-3.94,6.67]]
      ];
      // Carry the named room through each jamb to its courtyard edge.
      for(const [i,[x,z]] of entries.entries()){
        rooms.push({id:id+'-sill-'+i,name:rooms[i].name,x:x-.66,z:z-.33,w:1.32,d:.66,kind:'hall'});
      }
      const plan={id:'G',building:id,revision:2,floorLabel:'G',y:0,estimated:true,trainingEligible:false,
        rooms,doorIds:doors.map(d=>d.id),doors:entries.map(([x,z])=>[x,z,1.32,0]),links:[],furniture:[],footprints,windows:[],glazingLines,
        features:[...entries.map(([x,z],n)=>({id:doors[n].id,name:n?'Jardín':'Patio',kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})),
          ...(north?[['Morteros',-1.49,4.94]]:[['Canal',3.67,9.78],['Argolla',-4.79,10.14]])
            .map(([name,x,z],n)=>({id:id+'-detail-'+n,name,x,z,kind:'landmark'}))]};
      const plans=[plan],obstacles=hit.filter(p=>p[1]<1.8);
      let floor;
      const art={...handmade,id,door:doors[0],plans,entryId:doors[0].id,approach:1,
        wall(){},splitContact:()=>true,
        roof(h){
          h.faces.length=0;
          const y=h.base-12;
          return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
        },
        blockedAt(u,v){
          const [x,z]=local(u,v);
          return inside(x,z)&&obstacles.some(([a,,c,w,,d])=>Math.abs(a-x)<=w/2&&Math.abs(c-z)<=d/2);
        },
        walkAt(u,v){if(floor!=null&&inside(...local(u,v)))return floor},
        mapAt(u,v,y){
          const [x,z]=local(u,v);
          if(floor==null||!inside(x,z)||y<-.65||y>3.6)return;
          return {id:'G',name,room:rooms.find(r=>roomContains(r,x,z))?.name??name,x,z,plans,planAngle:bearing,obstacles,outline:true};
        },
        interior(h,{ground,offset,solid,store}){
          floor=ground(X,Z)+.045;
          const at=(x,z)=>[x,ground(...world(x,z))-floor+.023,z];
          garden=flags.map(([l,r,a,b])=>[at(l,a),at(l,b),at(r,b),at(r,a)]);
          for(const door of doors)h.doors.push({...door,y:floor});
          if(!offset||!store)return;
          for(const [x,y,z,w,rise,d] of hit){
            const [u,v]=world(x,z),bottom=offset.y+floor+y;
            store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-bearing,bottom,bottom+rise,'smooth',{noGrip:true}));
          }
        },
        drawElevation(h,{i,parent,T}){
          if(i===0)draw(id,bearing,0,0,T,parent,X,Z,floor??h.base,blocks,null,detail);
          return true;
        }};
      Object.assign(b,handmade,{x:world(0,mid)[0],z:world(0,mid)[1],rim:[rect((east+west)/2,mid,east-west,end-start).map(p=>world(...p))],size:(east-west)*(end-start),radius:8.4,
        campusArt:art,name,anchor:doors[0],height:4.72,levels:1,pitched:false,unknown:false,
        shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
      return;
    }
  };
}
