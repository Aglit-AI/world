// Goodman Theatre, Dearborn Street. OSM / OpenFreeMap 20261227_080001_pt.
// goodmantheatre.org/visit/ (day marquee) and /tickets/accessibility/mobility/.
// The left-hand bank is automatic. Section and trim dimensions are estimates.
import {G} from '../../../../core.js';
import {preserved} from '../handmade.js';
import {mountArrival} from '../foyerVenues.js';
import {savedPaint} from '../roofArchive.js';

const outline='3589,194;3601,194;3602,224;3596,224;3595,206;3589,206';
const id='goodman-dearborn';

function available(h){
  return h.height===10 && !h.lift && h.rim?.length===1 && h.rim[0].length===6 &&
    !(h.detailTier<3 || h.coverageTier<3) && !h.claimed && !h.owner && !h.reserved &&
    !h.handmade && !h.plan && !h.mappedEntry && !h.landmark && !h.profile &&
    !preserved(h) && !h.authored && !h.edited && !h.model && !h.campusArt &&
    !h.entry && !h.entryId && !h.arrivalDoor && !h.draw && !h.reviewedShell &&
    !h.roofEvidence && !h.roofPhoto && !h.roofHeight && !h.shape && !savedPaint(h) &&
    !h.measured && !h.surveyHeight && !h.tagged && !h.styleInfo && !h.structureKind &&
    !h.metadata?.historic && !h.metadata?.wikidata && !h.heritage && !h.part &&
    !h.fittings?.length && !h.tenants?.length && !h.previewPart && !h.tiered && !h.stepped;
}

export function apply(data,frame,key,i,j){
  if(i!==4203 || j!==6089)return;
  const unit=frame.span/4096;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!available(h) || data.authoredSpans?.some(s=>s.matchesSpan?.(h)))continue;
    const ring=h.rim[0];
    const signature=ring.map(([x,z])=>[Math.round(x/unit+(frame.ox-i)*4096),
      Math.round(z/unit+(frame.oz-j)*4096)]).join(';');
    if(signature!==outline || cell.sites.some(s=>s.id===id))continue;
    const [a,b]=ring[1], [c,d]=ring[2];
    const length=Math.hypot(c-a,d-b), nx=(d-b)/length, nz=(a-c)/length;
    if(!(length>12 && length<15))continue;
    // Positive u runs south along the entry. Leave the north return intact.
    const centre=length*.70;
    const point=(u,v)=>[a-nz*(centre+u)+nx*v,b+nx*(centre+u)+nz*v];
    const [x,z]=point(0,0);
    const yaw=Math.atan2(nx,nz);
    const lintel=3.5, depth=1.85;
    const notch=[...ring.slice(0,2),point(-1.24,0),point(-1.24,-depth),
      point(1.24,-depth),point(1.24,0),...ring.slice(2)];
    // One concave ground shell leaves the actual threshold open in both
    // collision indices. Keep the upper footprint and roof at mapped grade.
    const flags={authored:true,protected:true,detailTier:3,shape:'flat',pitched:false,unknown:false};
    const lower={...flags,x:h.x,z:h.z,rim:[notch],lift:0,height:lintel,
      size:h.size-2.48*depth,levels:1,colour:h.colour};
    Object.assign(h,flags,{lift:lintel,mappedCanopy:true});
    cell.houses.push(lower);
    cell.sites.push({id,kind:'monument',x,z,detailTier:3,
      draw(site,ground,{parent,box},store,offset){
        const y=ground(x,z), top=ground(h.x,h.z)+h.height;
        const door={id,x,z,y,normal:yaw,cut:{nx,nz}};
        mountArrival(door,parent,offset,store);
        automate(door,parent,offset);
        const trim=(u,v,cy,w,height,t,colour)=>{
          const [px,pz]=point(u,v);
          box(px,cy,pz,w,height,t,yaw,colour);
        };
        const bronze='#433a36', stone='#c3b39e', red='#a52432';
        const mid=length/2-centre;
        // Projecting canopy and folded coping along the surveyed low roof.
        trim(mid,.59,y+3.16,length,.24,1.32,bronze);
        trim(mid,1.23,y+3.25,length,.19,.10,stone);
        trim(mid,.05,top-.18,length,.31,.28,stone);
        trim(mid,.08,top+.02,length,.10,.43,bronze);
        for(const side of [-1,1])trim(side*1.4,.08,y+1.5,.17,3,.25,stone);
        // Double-faced vertical marquee at the junction with the north wall.
        const edge=.55-centre;
        for(const level of [4.4,8.6])trim(edge,.44,y+level,.2,.22,1,bronze);
        trim(edge,1.36,y+7.39,.36,7.84,1.18,bronze);
        for(let n=0;n<7;n++){
          const cy=y+4.1+n*1.1;
          trim(edge,1.36,cy,.39,1.04,1.1,red);
          trim(edge,1.36,cy-.53,.42,.045,1.15,stone);
        }
      }});
    return;
  }
}

// Drive the same hinges and contact boxes from either approach. A detached
// cell must not retain a frame callback or keep referencing the player.
function automate(door,parent,offset){
  if(!offset){door.setEntranceProgress(1);return}
  let open=0,last=performance.now(),handle;
  function tick(now){
    const p=G.player?.pos;
    const near=p && Math.hypot(p.x-offset.x-door.x,p.z-offset.z-door.z)<4.6;
    const step=Math.min(.1,Math.max(0,(now-last)/1000))*3;
    last=now;
    const next=Math.max(0,Math.min(1,open+(near?step:-step)));
    if(next!==open)door.setEntranceProgress(open=next);
    handle=requestAnimationFrame(tick);
  }
  function stop(){cancelAnimationFrame(handle);parent.removeEventListener('removed',stop)}
  parent.addEventListener('removed',stop);
  handle=requestAnimationFrame(tick);
}
