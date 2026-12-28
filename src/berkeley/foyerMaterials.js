// Tag the five fitted arrivals only. GPU draw count stays unchanged.
// miniature(false) uses indexed boxes, 8-sided capped rods and detail-0 beads.
export function foyerMaterials(kit,name){
  if(!['North Gate Hall','Anthony Hall','Alumni House','Blum Hall','South Hall'].includes(name))return kit;
  let start=0;
  const parts=[],counts=new Map();
  function add(kind,count,lightSource=false,position=null){
    const serial=counts.get(kind)??0;
    counts.set(kind,serial+1);
    const part={key:kind+'/'+serial,start,count,glass:false,lightSource};
    if(position)part.position=position;
    parts.push(part);
    start+=count;
  }
  function tagged(kind,fn,count,unknown=false){
    return (...args)=>{
      add(kind,count,unknown?null:false,unknown?args.slice(1,4):null);
      return fn(...args);
    };
  }
  return {
    box:tagged('solid',kit.box,36),rod:tagged('rod',kit.rod,96),bead:tagged('trim',kit.bead,60),
    panel:tagged('panel',kit.box,36,true),globe:tagged('globe',kit.bead,60,true),
    sign:tagged('exit',kit.box,36,true),inset:tagged('opaque-inset',kit.box,36),
    bind(mesh,estimate){
      if(mesh.geometry.index?.count!==start)return;
      mesh.userData.foyerMaterials={id:estimate.id,revision:estimate.revision,parts};
    }
  };
}
