import {botanicalNames} from '../worlds/earth/districts/berkleafNames.js';
import {formOf,treeForm} from '../worlds/earth/districts/treeForms.js';
import {planeFigure} from '../worlds/earth/districts/planes.js';
import {miniature} from '../worlds/earth/districts/miniatures.js';
import * as T from 'three';
export function hasPlantFigure(id){
 return id==='London plane'||botanicalNames.has(id);
}
export function plantFigure({id,form}){
 if(id==='London plane')return planeFigure();
 const b=botanicalNames.get(id);
 let obj;
 if(b||form==='pine'||form==='tree'||/^(Pine|Broadleaf tree|Coast redwood)$/.test(id)){
  obj=treeForm(b?formOf(b):form==='pine'||id==='Pine'?'pine':id==='Coast redwood'?'redwood':'broadleaf');
 }else{
  // Uncatalogued low plants use a leaf sprig as a journal symbol.
  const m=miniature();
  m.rod(0x557447,[0,0,0],[.14,1,0],.024,true);
  for(let i=0;i<7;i++){
   const y=.21+i*.113;
   m.bead(i%2?0x679549:0x568441,.14*y+(i%2?-.18:.18),y,0,.215,.115,.069,i*.12);
  }
  obj=m.mesh(new T.Group());
 }
 obj.removeFromParent();
 return {obj,free(){obj.geometry.dispose();obj.material.dispose()}};
}
