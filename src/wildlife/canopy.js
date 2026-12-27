// Geometry is generated once per specimen. Y is up. The close and district
// levels use the same skeleton. Compact crowns omit the outer sprays of leaves.
const {sin,cos,PI}=Math,TAU=2*PI,step=2.39996323,origin=[0,0,0];
const polar=(p,a,r,h=0)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r];
const lerp=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x));
const unit=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const tint=(c,k)=>Math.min(255,k*(c>>16))<<16|Math.min(255,k*(c>>8&255))<<8|Math.min(255,k*(c&255))|0;
const blend=(a,b,t)=>[16,8,0].reduce((c,n)=>c|(Math.round((a>>n&255)*(1-t)+(b>>n&255)*t)<<n),0);
function random(s){
 let h=2166136261;
 for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);
 return ()=>((h=Math.imul(h,1664525)+1013904223)>>>0)/4294967296;
}
export function canopy(name,tri,{height,green,bark,flower,shrub=false,narrow=false,pendulous=false,umbrella=false,seed=0,stems=1,diameter=0}={},compact=false){
 const genus=name.split(' ')[0],oak=genus==='Quercus',cork=name==='Quercus suber',live=name==='Quercus agrifolia';
 const magnolia=genus==='Magnolia',saucer=name.includes('soulangeana'),southern=name==='Magnolia grandiflora';
 const conifer=genus==='Sequoia'||genus==='Sequoiadendron';
 const blooms=/^(Magnolia|Prunus|Malus|Rhododendron|Jacaranda|Cercis)$/.test(genus);
 const cloud=/^(Ceanothus|Baccharis|Ribes|Arctostaphylos)$/.test(genus),fruit=/^(Heteromeles|Frangula)$/.test(genus);
 const rand=random(name+':'+seed),detail=random('bud'+name+seed);
 const angle=rand()*TAU;
 const leafColor=southern?0x376a43:cork?0x577344:live?0x4c733e:green;
 const wood=cork?0x897467:live?0x67564b:magnolia?0x806c5f:bark;
 const cream=southern?0xfff6db:saucer?0xf8c3d5:flower;
 // Work on the unit tree. Scale once, after the crown silhouette is known.
 let peak=0;
 const mesh=[];
 function face(p,q,r,c){
   peak=Math.max(peak,p[1],q[1],r[1]);mesh.push([p,q,r,c]);
 }
 // Sweep adjacent rings with a transported frame. Irregular radii make
 // longitudinal furrows run continuously through bends and the root flare.
 function branch(path,radii,n,base=wood,ridged=false){
   let prior,axis;
   const grooves=Array.from({length:n},(_,j)=>ridged?(j%2?.84:1.09)+detail()*.06:.95+detail()*.10);
   for(let i=0;i<path.length;i++){
     const p=path[i],q=path[Math.min(i+1,path.length-1)],b=path[Math.max(0,i-1)];
     const normal=unit(q.map((v,k)=>v-b[k]));
     if(!axis)axis=Math.abs(normal[0])<.9?[1,0,0]:[0,0,1];
     const right=unit(cross(normal,axis));axis=unit(cross(right,normal));
     const ring=grooves.map((factor,j)=>{
       const a=j*TAU/n+i*.092,r=radii[i]*factor;
       return p.map((x,k)=>x+r*(cos(a)*axis[k]+sin(a)*right[k]));
     });
     if(i)for(let j=0;j<n;j++){
       const k=(j+1)%n;
       const tone=tint(base,(ridged?(j%2?.78:1.08):.94)+detail()*.09);
       face(prior[j],prior[k],ring[j],tone);
       face(ring[j],prior[k],ring[k],tone);
     }
     prior=ring;
   }
 }
 function blade(p,a,r,h,w,c){
   const m=polar(p,a,r*.48,h*.56+r*.12),q=polar(p,a,r,h);
   const l=polar(m,a+PI/2,w,-.35*w),b=polar(m,a-PI/2,w,-.35*w);
   face(p,l,m,c);face(m,l,q,tint(c,1.1));face(p,m,b,tint(c,.81));face(m,q,b,c);
 }
 function blossom(p,a,r,col,cup){
   const count=compact?5:cup?9:5;
   for(let i=0;i<count;i++){
     const yaw=a+i*(cup?step:TAU/count),inner=cup&&i>=5;
     const depth=inner?.53:1,up=(inner?1.27:cup?.78:.26)+.24*detail();
     const bud=saucer?0xb04478:cup?0xe8b975:tint(col,.74);
     const end=polar(p,yaw,r*depth,r*up);
     const knee=polar(p,yaw,r*depth*.82,r*up*.51);
     const edge=j=>polar(knee,yaw+j*PI/2,r*(inner?.32:.46),r*.14);
     const tip=blend(col,0xfffcf4,inner?.8:.43);
     if(compact){face(p,edge(1),end,col);face(p,end,edge(-1),tip);continue}
     for(const side of [-1,1]){
       const b=edge(side),m=polar(end,yaw+side*PI/2,r*.25,-r*.08);
       face(p,knee,b,blend(bud,col,.3));face(knee,b,m,col);face(knee,m,end,tip);
     }
   }
   if(!compact)branch([p,polar(p,a,r*.07,r*(cup?1.12:.54))],[r*.17,r*.085],4,0xe7ab39);
 }
 // A broken, scalloped volume plus individual folded leaves at exposed edges.
 // Sunlit tops lean yellow-green. Interior and lower foliage stay cool.
 function spray(p,r,h,a,c,phase,small=false){
   const n=compact?6:small?7:9;
   const band=compact?2:3,depth=.8+.23*detail();
   const rings=[];
   for(let i=0;i<band;i++){
     const y=compact?[-.42,.47][i]:[-.54,.04,.59][i];
     const size=compact?.88:[.78,1,.80][i];
     const row=[];
     for(let j=0;j<n;j++){
       const b=a+TAU*(j+.41*i)/n,f=size*(.79+.36*detail());
       row.push(polar(polar(p,a,r*f*cos(b),h*(y+.36*(detail()-.5))),a+PI/2,r*depth*f*sin(b)));
     }
     rings.push(row);
   }
   const up=polar(p,a,.13*r,h),down=polar(p,a,-.05*r,-.86*h);
   for(let j=0;j<n;j++){
     const k=(j+1)%n,first=rings[0],last=rings[band-1];
     const shade=blend(c,0x153836,.46),lit=blend(c,0xbaca57,.27);
     face(first[j],first[k],down,tint(shade,.86+.14*detail()));
     face(last[k],last[j],up,tint(lit,.92+.16*detail()));
     for(let i=1;i<band;i++){
       const lo=rings[i-1],hi=rings[i],mid=blend(shade,lit,(i-.1)/band);
       face(lo[j],hi[j],lo[k],tint(mid,.86+.21*detail()));
       face(hi[j],hi[k],lo[k],tint(mid,.96+.21*detail()));
     }
   }
   const N=compact?2:small?12:23;
   for(let j=0;j<N;j++){
     const b=phase+j*step,side=j%4===0?-1:1;
     const reach=j%3===1?.49:.84,
           v=polar(polar(p,a,reach*r*cos(b),side*h*((reach<.5?.72:.35)+.24*detail())),a+PI/2,reach*r*depth*sin(b));
     const color=side<0?blend(c,0x163e36,.27):blend(c,0xc7d466,.12+detail()*.21);
     const dir=a+b,len=r*(.36+detail()*.31);
     if(!compact){
       const mid=polar(v,dir,len*.44,len*.12);
       for(let k=-1;k<=1;k++){
         const leaf=side<0&&southern&&detail()<.16?0xa16b41:tint(color,.81+.4*detail());
         blade(k===0?v:mid,dir+k*.74,len*(k?.65:1),len*(detail()-.45)-(pendulous?len*.88:0),len*(k?.2:.26),leaf);
       }
     }else blade(v,dir,len*1.22,len*(pendulous?-1.1:.08),len*.45,color);
   }
   if(pendulous)for(let j=0;j<(compact?2:7);j++){
     const b=a+j*step,v=polar(p,b,r*.75);
     blade(v,b,r*.34,-h*(1.1+detail()),r*.096,c);
   }
 }
 const radius=diameter?diameter/(2*height):shrub?.021:conifer?.028:oak?.048:.026;
 const wide=shrub?.41:live?.54:cork?.45:oak?.5:umbrella?.48:magnolia?.34:narrow?.19:.31+rand()*.105;
 const fork=shrub?.06:oak?.22:southern?.21:.32;
 const shift=oak?.053:.023;
 const root=polar(origin,angle,shift*.52,.092),joint=polar(origin,angle-.71,shift,fork);
 if(!shrub&&!saucer){
   const start=conifer?[0,.09,0]:root;
   const base=conifer?[0,.25,0]:joint;
   branch([origin,polar(start,angle,0,-.062),start,base],[radius*1.56,radius*1.2,radius,radius*.86],compact?8:18,wood,true);
   for(let i=0;i<(compact?5:8);i++){
     const a=angle+step*i;
     branch([polar(origin,a,radius*(2+detail()),.004),polar(origin,a+.12,radius*1.11,.028),start],[radius*.11,radius*.36,radius*.55],compact?3:5);
   }
 }
 if(saucer){
   // Spring flowers open on the bare forks of a low vase-shaped tree.
   const starts=[];
   for(let i=0;i<stems;i++){
     const a=angle+i*TAU/stems,start=polar(origin,a,stems>1?.046:0);
     const tip=polar(origin,a,stems>1?.125:.028,.24+.055*rand());
     branch([start,polar(start,a+.42,.025,.12),tip],[radius*1.32,radius,radius*.82],compact?5:8);
     starts.push(tip);
   }
   for(let i=0;i<10;i++){
     const a=angle+i%stems*TAU/stems+Math.floor(i/stems)*(stems===1?step:1.26);
     const p=starts[i%stems],r=.17+.19*rand(),y=.72+.25*rand()-.34*r;
     const b=polar(p,a-.2,r*.41,.18),q=polar(p,a,r,y-p[1]);
     branch([p,b,lerp(b,q,.67),q],[radius*.85,radius*.6,radius*.38,.004],compact?3:5);
     for(let j=-1;j<=1;j++){
       const dir=a+j*1.42,source=j?lerp(b,q,.5):q;
       const k=polar(source,dir,.045+rand()*.071,.07+rand()*.055);
       const bud=polar(k,dir+.35,.044,.09+.081*rand());
       branch([source,k,bud],[.0055,.0037,.0016],3);
       blossom(bud,dir,.059+detail()*.015,cream,true);
       const tip=polar(k,dir-.91,.068,.084);
       branch([k,tip],[.003,.0019],3);
       for(let z=0;z<3;z++)blade(tip,dir+z*step,.018,.052,.018,z?0xebacc2:0xd25b87);
     }
   }
 }else if(conifer){
   const count=compact?40:85;
   branch([[0,.24,0],[0,.55,0],[.002,.77,0],[0,1,0]],[radius*.88,.016,.009,.001],compact?7:12,wood,true);
   for(let j=0;j<count;j++){
     const t=j/count,a=angle+j*step,h=.235+.761*t;
     const p=[0,h,0],span=(.129-.112*t*t)*(.78+rand()*.38),k=polar(p,a,span*.64,-span*.21),tip=polar(p,a+.08,span,span*.07);
     branch([p,k,tip],[.005*(1-t*.85),.002*(1-t*.85),.0003],3);
     const color=tint(leafColor,.95+t*.28+detail()*.22);
     // Overlapping, drooping branchlets hold the mass together from below.
     const end=polar(tip,a,-span*.09,span*.12),crest=polar(k,a,-span*.21,span*.39);
     for(const side of [-1,1]){
       const l=polar(k,a+side*1.86,span*.41,-span*.14);
       const r=polar(tip,a+side*2.61,span*.45,-span*.18);
       face(p,l,crest,tint(color,.91));face(crest,l,r,color);face(crest,r,end,tint(color,1.1));
       face(l,r,k,tint(color,.7));face(l,k,p,tint(color,.76));
       if(!compact)for(let i=0;i<5;i++){
         const v=lerp(l,r,i/5);
         blade(v,a+side*(1.28-.11*i),span*.21,-span*(.15+detail()*.16),span*.085,tint(color,.9+detail()*.23));
       }
     }
     for(let i=0;i<(compact?2:7);i++){
       const u=(i+.5)/(compact?2:7),base=u<.64?lerp(p,k,u/.64):lerp(k,tip,(u-.64)/.36);
       for(const s of [-1,1])blade(base,a+s*(1-u*.6),(.6-.36*u)*span,(detail()-.55)*span*.39,span*(compact?.26:.15),tint(color,.8+detail()*.45));
     }
   }
   for(let k=0;k<16;k++)blade([0,.918+k*.005,0],k*step,.025-k*.0013,.02,.01,tint(leafColor,1.22));
 }else{
   const boughs=shrub?10:southern?16:12;
   const high=polar(joint,angle-1.2,shift,.67-fork);
   const spine=lerp(joint,high,.49);
   if(!shrub)branch([joint,spine,high],[radius*.9,radius*.65,radius*.29],compact?5:9);
   for(let i=0;i<boughs;i++){
     const t=i/(boughs-1),a=angle+i*step+(rand()-.5)*.5;
     const start=shrub?polar(origin,a,.023):lerp(joint,high,t*(southern?.99:.83));
     const r=wide*(southern?.87-.78*t:.97-.89*t*t)*(.76+.25*rand());
     const y=(umbrella?.77+.082*t:southern?.34+.61*t:shrub?.5+.37*t:.48+.38*t)+.088*(rand()-.5);
     const end=polar(start,a,r,y-start[1]);
     const elbow=polar(lerp(start,end,.38),a-1.16,r*.19,oak?-.051:-.015);
     const bend=polar(lerp(start,end,.74),a+1.39,r*.105,.043*rand());
     const thick=radius*(shrub?.67:oak?.62:.48)*(1-.46*t);
     branch([start,elbow,bend,end],[thick,thick*.76,thick*.52,thick*.21],compact?3:6);
     const w=(shrub?.21:southern?.146:wide*.374)*(.85+.27*rand())*(southern?1-.51*t:1);
     const h=umbrella?.092:shrub?.178:southern?w*.92:narrow?.197:.154;
     const tone=blend(leafColor,0xb4c55c,.23*t);
     const center=polar(lerp(bend,end,.42),a,w*.08,h*.14);
     spray(center,w,h,a,tint(tone,.97+detail()*.22),a,false);
     // Forked terminal sprays break the silhouette. Keep their centers
     // identical between levels so that switching detail doesn't move a limb.
     for(const sign of [-1,1]){
       const dir=a+sign*(.74+rand()*.64);
       const tip=polar(end,dir,w*.71,h*(rand()-.54)*.84);
       if(!compact)branch([bend,tip],[thick*.38,.002],3);
       const color=tint(tone,.96+detail()*.17);
       if(!compact||sign>0)spray(tip,w*.71,h*.68,dir,color,dir,true);
       if(cork&&sign>0&&i%2===0&&seed!==1706){
         const cap=polar(tip,dir,w*.48,-.63*h),s=Math.min(.008,.013/height);
         branch([tip,cap],[.002,.001],3);
         branch([cap,polar(cap,0,0,-s)],[s*.93,s],6,0x66452a);
         branch([polar(cap,0,0,-s),polar(cap,0,0,-s*2.1),polar(cap,0,0,-s*2.5)],[s*.92,s*.77,.0001],6,0xb17937);
       }
       if(blooms||fruit||cloud){
         const p=polar(tip,dir,w*.55,.26*h);
         const outer=polar(p,dir,.16*w,.14*h);
         if(!compact)branch([tip,p,outer],[.0023,.0018,.0009],3);
         if(magnolia){
           const size=(southern?.021:.031)*(.94+detail()*.27);
           blossom(outer,a,size,cream,true);
           if(!compact)for(let j=-1;j<=1;j++)blade(p,dir+j*1.17,size*1.28,size*.12,size*.36,j?0x67863d:0x38613a);
         }else for(let j=0;j<(compact?2:6);j++){
           const m=polar(outer,dir+j*step,.032*detail(),(detail()-.5)*.048);
           if(fruit||cloud)branch([m,polar(m,a,0,.022)],[.014,.006],4,cream);
           else blossom(m,dir+j,.016,cream,false);
         }
       }
     }
   }
 }
 const scale=height/peak,fit=p=>[p[0]*scale,Math.max(0,p[1]*scale),p[2]*scale];
 for(const [p,q,r,c] of mesh)tri(fit(p),fit(q),fit(r),c);
 return conifer?'redwood':saucer?'vase magnolia':southern?'evergreen magnolia':oak?'spreading oak':shrub?'branching shrub':umbrella?'umbrella crown':pendulous?'pendulous crown':narrow?'narrow hardwood':'branching tree';
}

