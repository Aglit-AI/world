// Standalone unit checks for authored geometry. Nothing here runs at startup.
import assert from 'node:assert/strict';
import {replaceDefault,authoredParts,blocksHouse,installed} from '../src/worlds/earth/districts/outline.js';
import {finishGrades} from '../src/worlds/earth/districts/finishGrades.js';

function inside(x,z,ring){
  let hit=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [u,v]=ring[i],[a,b]=ring[j];
    if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit;
  }
  return hit;
}
const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
const house=(x,z,w,d,fields={})=>({x:x+w/2,z:z+d/2,radius:Math.hypot(w,d),rim:[rect(x,z,w,d)],...fields});
const bulk=house(119,2,18,16,{source:'Overture'});
const inferred=house(117,1,7,8,{inferred:true});
const attached=house(138,0,6,20);
const courtyard=house(126,7,4,4);
{
  const anchor={x:10,z:10},owner={houses:[house(0,0,20,20,{authored:true})]};
  const podium=house(0,0,20,20,{anchor,tiered:true});
  const upper=house(3,3,14,14,{anchor,tiered:true,lift:12});
  const deck=house(3,3,14,14,{lift:12});
  const row={houses:[upper,podium,deck]};
  assert.deepEqual(authoredParts([row,owner],inside).get(row).houses,[deck]);
  assert.equal(authoredParts([row],inside).size,0);
  for(const extra of [{authored:true},{mappedCanopy:true},{coverageTier:2},{rim:[rect(9,3,18,14)]}]){
    const mixed={houses:[podium,{...upper,...extra}]};
    assert.equal(authoredParts([owner,mixed],inside).size,0);
  }
}
const bridge=house(120,0,12,18,{lift:5});
const part=house(120,0,2,2,{part:'post'});
const street={houses:[bulk,inferred,attached,courtyard,bridge,part]};
const art=house(118,0,20,20,{detailTier:0,campusArt:{blockedAt:(x,z)=>x<124&&z<5}});
art.rim.push(rect(124,6,8,8));
const site={houses:[art]};
assert.equal(authoredParts([street],inside).size,0);
const filtered=authoredParts([street,site],inside);
assert.deepEqual(filtered.get(street).houses,[attached,courtyard,bridge,part]);
assert.ok(!filtered.has(site));
assert.equal(street.houses.length,6);
assert.equal(authoredParts([site,street],inside,filtered).get(street),filtered.get(street));
assert.equal(authoredParts([street],inside,filtered).size,0);
for(const flags of [{detailTier:1},{coverageTier:0},{coverageTier:1},{protected:true},{authored:true}]){
  const owner=house(118,0,20,20,flags);
  assert.ok(installed(owner));
  const cell={houses:[owner,bulk]};
  assert.deepEqual(authoredParts([cell],inside).get(cell).houses,[owner]);
}
assert.ok(!installed({tier:1}));
assert.ok(blocksHouse(art,120,2,{},inside));
assert.ok(!blocksHouse(art,127,2,{},inside));
assert.ok(![art,...filtered.get(street).houses].some(h=>blocksHouse(h,127,3,{},inside)));
assert.ok(!blocksHouse(bridge,125,3,{},inside));
assert.ok(!blocksHouse(art,128,8,{},inside));
assert.ok(!blocksHouse(bulk,127,3,{surveyCovers:()=>true},inside));
const grid=new Float32Array(256*256).fill(-90);
const k=128*256+128;
const original=grid.slice();
grid[k]=-84;
assert.equal(finishGrades(grid,original)[k],-84);
assert.ok(finishGrades(grid)[k]<-84);
grid[k]=-103;
assert.equal(finishGrades(grid)[k],-103);
grid[k]=-80;grid[k+1]=-97;
assert.equal(finishGrades(grid)[k],-80);

{
  const h=house(0,0,10,10),owner={houses:[h]};
  const drawing={id:'block',height:12,draw(){},blockedAt:(x,z)=>x<4};
  assert.throws(()=>replaceDefault(owner,h,{...drawing,draw:null}));
  assert.equal(owner.houses[0],h);
  const built=replaceDefault(owner,h,drawing);
  assert.equal(installed(h),false);
  assert.equal(blocksHouse(built,5,3,null,inside),false);
  assert.throws(()=>replaceDefault(owner,built,drawing));
  const wall=house(10,0,5,5),kept=house(1,0,5,5,{detailTier:1});
  const row={houses:[wall,house(9.999,0,5,5),kept]};
  assert.deepEqual(authoredParts([owner,row],inside).get(row).houses,[wall,kept]);
  assert.equal(authoredParts([row],inside).size,0);
}
