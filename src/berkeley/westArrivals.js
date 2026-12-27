// Tier 1 public arrival areas only. No lab, office or collection access.
// Coordinates in metres from the live door, +x out, +z along the frontage.
// Revision r2. Each row gives the survey centre, door ID, half width, depth,
// tread count, trim and inference basis. The renderer and contacts share it.
export const arrivals=[
 ['Giannini Hall',-403.4,-160.2,'cal-giannini-main',3.7,12,8,0x854d36,'Harvest relief palette, ceiling beams and split-level approach'],
 ['Hilgard Hall',-486,-139.2,'cal-hilgard-east',3.25,10,5,0x904e37,'East landing and classical bay rhythm'],
 ['Weill Hall',-478.2,72.5,'cal-weill-north',3.8,11,0,0x316668,'North door pairs, concrete grid and circular lighting'],
 ['Wellman Hall',-435.4,-118.2,'cal-wellman-north',3.4,11,6,0x685340,'North lanterns, deep plaster reveals and agricultural hall']
];
export function westArrivals(list,ground){
 const venues=[];
 for(const [i,row] of arrivals.entries()){
  const [name,x,z,id,half,depth,count]=row;
  const host=list.find(h=>h.name===name&&Math.hypot(h.x-x,h.z-z)<.2);
  if(!host)continue;
  const venue={id,name:name+' · estimated',host,authored:true,offset:.78,radius:1.75,
   site:()=>[x,z],yaw:0,depth,half,ceiling:3.55+count*.16,
   bind(){
    const door=host.doors?.find(d=>d.primary);
    if(!door||!Number.isFinite(door.x+door.z+door.normal))return false;
    if(door===this.threshold)return true;
    const nx=Math.sin(door.normal),nz=Math.cos(door.normal);
    const site=(u,v=0)=>[door.x+nx*u-nz*v,door.z+nz*u+nx*v];
    const inside=([a,b])=>{
     let hit=false;
     for(const ring of host.rim)for(let k=0,j=ring.length-1;k<ring.length;j=k++){
      const [p,q]=ring[j],[r,s]=ring[k];
      if((q>b)!==(s>b)&&a<(r-p)*(b-q)/(s-q)+p)hit=!hit;
     }
     return hit;
    };
    if(inside(site(.85)))return false;
    for(let d=.6;d<=depth+.01;d=Math.min(depth,d+.5)){
     for(const v of [-half,0,half])if(!inside(site(-d,v)))return false;
     if(d===depth)break;
    }
    const floor=door.y??ground(...site(i===3?.83:0),true);
    if(!Number.isFinite(floor))return false;
    Object.assign(this,{site,threshold:door,floor,outward:door.normal,yaw:door.normal-Math.PI/2,
     doorType:door.doorType??'unknown'});
    [this.x,this.z]=site(this.offset);
    return true;
   },
   async create(origin,floor,site,yaw,name,signal){
    const {arrivalHall}=await import('./westArrivalHall.js');
    signal?.throwIfAborted();
    return arrivalHall(origin,floor,site,yaw,row);
   }};
  venue.bind();
  venues.push(venue);
 }
 return venues;
}
