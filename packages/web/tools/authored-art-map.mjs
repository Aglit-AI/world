
// Tier 1 describes authorship, independent of whether a guest visit passed.
// Use real installation points. A travel point is often across the street.
import {outdoorArt,attachedStops} from '../src/worlds/earth/districts/outdoorArt.js';
const unit=2**31;
function position([lat,lon]){
 const x=Math.round((lon+180)/360*unit);
 const y=Math.round((1-Math.asinh(Math.tan(Math.max(-85,Math.min(85,lat))*Math.PI/180))/Math.PI)/2*unit);
 // Eight levels, each separating up to 8 by 8 occupied cells.
 let path='';
 for(let bit=28;bit>=7;bit-=3)path+=String.fromCharCode(48+((x>>>bit)&7)+8*((y>>>bit)&7));
 return [path,x,y];
}
export function authoredArt(db){
 db.exec('CREATE TABLE artDetail(cell TEXT,id TEXT UNIQUE,x INTEGER,y INTEGER,PRIMARY KEY(cell,id)) WITHOUT ROWID');
 const add=db.prepare('INSERT INTO artDetail VALUES(?,?,?,?)');
 let count=0;
 function insert(id,center){
  const [cell,x,y]=position(center);
  add.run(cell,id,x,y);
  count++;
 }
 for(const [id,w] of Object.entries(outdoorArt))insert(id,w.center);
 for(const [id,[,center]] of Object.entries(attachedStops))insert(id,center);
 // Tile summaries contain an actual work as a representative, never an
 // invented point between sites. No titles, stories or geometry in this tree.
 function emit(save){
  const group=db.prepare('SELECT substr(cell,1,?) k,COUNT(*) n,MIN(x) l,MIN(y) t,MAX(x) r,MAX(y) b FROM artDetail WHERE cell>=? AND cell<? GROUP BY k ORDER BY k');
  const sites=db.prepare('SELECT x,y,id FROM artDetail WHERE cell>=? AND cell<? ORDER BY cell,id LIMIT 96');
  const representative=db.prepare('SELECT x,y,id FROM artDetail WHERE cell>=? AND cell<? ORDER BY cell,id LIMIT 1');
  let files=0;
  function write(prefix,n){
   const key='a'+files++;
   if(n<=96||prefix.length===8){
    const rows=sites.all(prefix,prefix+'~');
    // A sub-pixel cluster at maximum zoom only needs one visible ring.
    save(key,{points:rows.map(({x,y,id})=>[x,y,id]),count:n});
   }else{
    const branches=[];
    for(const {k,n,l,t,r,b} of group.all(prefix.length+1,prefix,prefix+'~')){
     const {x,y,id}=representative.get(k,k+'~');
     branches.push([x,y,id,l,t,r,b,n===1?null:write(k,n),n]);
    }
    save(key,{branches,count:n});
   }
   return key;
  }
  const root=write('',count);
  return {tier:1,source:'authored',root,count,files};
 }
 return {insert,emit};
}
