import {roomPitch} from '../../../buildings/architecture/roomAlignment.js';
import {stockForm} from '../regions/stockForms.js';
import {regionalTrim} from './regionalTrim.js';
import * as T from 'three';
import {preserved} from '../districts/handmade.js';
import {strips} from '../../../buildings/architecture/glassOpenings.js';
import {windowRows} from '../../../buildings/architecture/facades.js';

// Tints repeat across many panes. Cache linear colours, never meshes
// or per-building data. Bound the cache for long flights.
const tones=new Map(),scratch=new T.Color();
function tone(hex){
  let c=tones.get(hex);
  if(!c){
    if(tones.size>=512)tones.clear();
    c=new T.Color(hex);tones.set(hex,c);
  }
  return c;
}
const shade=(hex,n)=>'#'+scratch.copy(tone(hex)).multiplyScalar(n).getHexString();
const mix=(a,b,t)=>'#'+scratch.copy(tone(a)).lerp(tone(b),t).getHexString();
// Material hints never override explicit OSM colours. All dimensions
// are metres, including the threshold, head height and sill on a sloped street.
export function streetfront(b,{x,z,u,v,l,sign,wall,base,levels,box,ground,yaw,glazedBay,glassSheet,returnPane,light,coat,sheet,signs,localFrame,localPaint}){
  const dx=(u-x)/l,dz=(v-z)/l,nx=sign*dz,nz=-sign*dx;
  const height=wall-base;
  if(l<1.45||height<2.4)return false;
  const lobby=b.entryEdge===b.edgeIndex;
  const sharedTop=b.outerEdge===false?undefined:b.shared?.get(b.edgeIndex);
  // The continuous structural wall is already drawn by district. Skip
  // invisible cladding only when a neighbour covers the complete rise.
  if(!lobby&&sharedTop>=wall&&b.outerEdge&&b.rim[0].length>2)return true;
  const seed=b.seed||0;
  const fabric=b.streetscape?.fabric;
  const raw=b.metadata?.['building:material']?.trim().toLowerCase(),year=b.metadata?.year;
  const use=b.metadata?.use,style=String(b.metadata?.architecture||'').toLowerCase();
  const attached=!!b.shared?.size||use==='terrace'||b.design==='rowhouse';
  const multi=b.residential||b.kind==='residential'||use==='apartments'||use==='dormitory';
  const cottage=/^(house|bungalow|detached|semidetached_house|cabin)$/.test(use);
  const warehouse=b.kind==='industry'||!b.kind&&!cottage&&!attached&&!multi&&b.height<7&&height<7&&b.size>420&&!b.stepped;
  const stone=/^(limestone|granite|sandstone|stone|natural_stone|stonework|masonry)$/.test(raw)||!raw&&b.design==='limestone';
  const treatment=!raw&&!style&&!year&&!warehouse&&!b.stepped&&localPaint?.facade;
  const classical=stone||treatment==='stone'&&height<=22&&!b.design||/victorian|georgian|baroque|renaissance|classical|haussmann/.test(style);
  const brick=/^(brick|brickwork|bricks|clay_brick|red_brick|yellow_brick|buff_brick)$/.test(raw)||!raw&&(b.design==='brick'||treatment==='brick'&&height<20&&!b.design);
  // A footprint alone gives no evidence of exposed wood.
  const timber=/^(wood|timber|wooden|wood_cladding|wood_panels|clapboard)$/.test(raw);
  const modern=!warehouse&&!brick&&!timber&&!classical&&(b.stepped||raw==='glass'||year>1995||
    b.design==='glass'||/modernist|international_style/.test(style)||
    b.size>370&&height>9&&!multi&&!attached&&b.design!=='masonry'&&!(year>0&&year<1945));
  const kp=localPaint?.kp;
  const town=kp&&localPaint.town;
  const paired=town==='rajin'||town==='manpo';
  const nearLobby=!kp&&modern&&lobby&&!multi&&!cottage;
  const house=lobby&&!b.lift&&!b.kind&&!modern&&!warehouse&&b.size>=55&&b.size<=350&&
    b.height<=13&&height>2.95&&!b.outlets?.length&&l>5&&l<18&&(!b.design||b.design==='rowhouse');
  const narrow=house&&attached&&l<=10.5;
  const compact=b.design==='compact';
  const painted=!raw&&!modern&&!warehouse&&!classical&&!brick&&!timber;
  // Reuse the existing sill, cornice and pane budget. Never change
  // door bays or window counts to express a neighbourhood estimate.
  const context=b.streetscape;
  const local=context&&!b.styleInfo&&!b.model&&!b.authored&&!b.profile&&!b.campusArt&&
    !b.part&&!b.lift&&!b.tiered&&!b.outlets?.length&&!modern&&!warehouse&&!style&&
    !b.metadata?.historic&&(!b.kind||b.kind==='residential')&&height<=25;
  const family=local&&painted?(context.joinery||
    (treatment==='screen'?'screen':treatment==='shutter'?'shutter':null)):null;
  const older=local&&(year>0?year<1945:context.old);
  const terraceSash=local&&!(year>=1960)&&(older||family==='sash'&&(attached||cottage||height<=10)||
    family==='canal'&&attached||painted&&context.brick);
  const shadeFront=family==='shutter'&&lobby&&height>4.5&&!(year>=1980);
  const plasterFront=!(year>=1960)&&(family==='render'||family==='stone');
  const screen=family==='screen'||family==='panel';
  const spandrel=screen&&!compact&&height>5&&lobby&&((seed>>>10)&3)!==0;
  const courtyard=painted&&(fabric==='plaza'||fabric==='terracotta');
  const terraceRow=painted&&attached&&fabric==='canal';
  const panel=painted&&(compact||fabric==='compact'||fabric==='compactLots');
  const wideHouse=house&&!attached&&l>=9&&height<=8&&!brick&&!classical&&!compact;
  const walkup=lobby&&multi&&!modern&&height>6&&height<=28;
  const ribbon=!kp&&modern&&!multi&&!cottage&&(treatment==='ribbon'||b.kind==='office'||use==='office'||raw==='glass');
  const stucco=!modern&&!brick&&!timber&&!warehouse&&b.size<450;
  const slate=treatment?localPaint.trim:localPaint?.slate?localPaint.slate:terraceSash?['#384742','#433833','#303f50','#504744'][(seed>>>12)&3]:
    plasterFront?'#515453':courtyard?['#334f51','#516655','#745040','#385570'][(seed>>>9)&3]:
    terraceRow?'#31453d':panel?'#474544':['#364554','#394452','#433e42','#45535d'][seed%4];
  const surface=b.colour||b.nearCoat||coat;
  const glass=b.glass||localPaint?.glass||['#82aabb','#749497','#89a9ce','#7c8e9b','#9dada8'][seed%5];
  const dark=b.colour||(modern?mix(slate,surface,.16):slate);
  const paper=['#efe7d7','#ccd9d9','#e1c6aa','#dbdbd9'][seed%4];
  const rows=windowRows(height,levels);
  let floor=height/rows;
  // Estimate bay spacing from use and construction. A colour seed should
  // never decide how many openings a wall has.
  const period=classical||year>0&&year<1945;
  const domestic=house||b.residential||b.kind==='residential';
  const periodSash=!modern&&!warehouse&&(period||narrow||domestic&&(brick||timber));
  const pitch=kp?(localPaint.small?3.05:paired?3.2:town==='wonsan'?3:3.45):warehouse?5.2:wideHouse?4.25:compact?2.75:ribbon?3.8:b.kind==='hotel'?3.65:periodSash?Math.min(3.1,Math.max(2.4,floor*.83)):domestic?3.45:
    raw==='glass'||brick?2.65:timber&&raw?3:b.stepped||year>1995||b.size>370&&height>9?3.2:3.45;
  const cols=Math.max(1,Math.round(l/pitch)),step=l/cols;
  const put=(t,y,w,h,d,o,color)=>box(x+dx*t+nx*o,y,z+dz*t+nz*o,w,h,d,yaw,color);
  // Batch all finishes into one vertex-coloured atlas mesh per block.
  let shopGlass;
  function finish(id,t,y,w,h,d,tint,portion=1,leftU=0,rightU=1,topV=0){
    const a=x+dx*t+nx*d,c=z+dz*t+nz*d,p=dx*w*.5,q=dz*w*.5;
    const left=a-p,right=a+p,lo=y-h/2,hi=y+h/2,z0=c-q,z1=c+q;
    sheet.v.push(left,lo,z0,right,lo,z1,right,hi,z1,left,lo,z0,right,hi,z1,left,hi,z0);
    const i=4/1024,size=.25-2*i,s=(id%4)/4+i,r=1-(id>>2)/4-i;
    const start=s+leftU*size,end=s+rightU*size,top=r-topV*size,bottom=top-size*portion;
    sheet.uv.push(start,bottom,end,bottom,end,top,start,bottom,end,top,start,top);
    const col=tone(tint);
    for(let k=0;k<6;k++)sheet.c.push(col.r,col.g,col.b);
  }
  const ordinary=!b.model&&!b.authored&&!b.campusArt&&!b.profile&&!b.part&&!b.tiered&&!b.lift&&!b.outlets?.length;
  const hasEntry=lobby&&(l>4.5||ordinary&&l>=3.2);
  // Use only a mapped point on this street-facing wall. Preserve the
  // other bays, including the continuous upper rows and all shop fronts.
  let doorIndex=modern?Math.floor(cols*.48):seed%cols,doorAt;
  if(hasEntry&&b.mappedEntry&&!b.model&&!b.authored&&!b.campusArt&&!b.outlets?.length){
    const [a,c]=b.mappedEntry,d=(a-x)*dx+(c-z)*dz;
    const j=Math.floor(d/step);
    if(Math.abs((a-x)*nx+(c-z)*nz)<=.75&&d>1.25&&d<l-1.25&&
       Math.abs(d-step*(j+.5))<step*.37&&step>2.45){
      doorAt=d;doorIndex=j;
    }
  }
  if(hasEntry&&ordinary&&b.front?.entrance!=null&&b.front.i===b.edgeIndex){
    doorAt=b.front.entrance;
    doorIndex=Math.min(cols-1,Math.floor(doorAt/step));
  }
  // Choose a clear central bay facing the path, never a party wall.
  // A guessed entrance stays separate from the mapped entrance record.
  let inferredEntry=false;
  if(hasEntry&&ordinary&&b.inferEntry&&b.outerEdge&&b.front?.i===b.edgeIndex&&
     !b.doors.length&&doorAt==null&&!b.mappedEntry&&step>=2.4&&sharedTop==null){
    // Match the existing 2.25 m door head plus clearance for the hood.
    // Try the central bay first, then its neighbours if the pavement slopes.
    const middle=Math.floor(cols/2);
    for(let n=0;n<3;n++){
      const j=middle+(n===0?0:n===1?-1:1);
      if(j<0||j>=cols)continue;
      const t=step*(j+.5),a=x+dx*t,c=z+dz*t,g=ground(a,c);
      if(Math.min(t,l-t)<1.2||base+floor-g<2.5)continue;
      if(![-1,0,1].every(v=>Math.abs(ground(a+nx*1.1+dx*v,c+nz*1.1+dz*v)-g)<.19))continue;
      doorIndex=j;doorAt=t;inferredEntry=true;
      break;
    }
  }
  // Use the same elevation as the fitted room, even where the street
  // falls away. Preserve the measured door and clip buried openings.
  const sill=ordinary&&doorAt!=null?ground(x+dx*doorAt,z+dz*doorAt):undefined;
  const aligned=rows===b.drawnLevels&&Number.isFinite(sill)&&wall===b.eave&&roomPitch(sill,wall,rows);
  if(aligned){base=sill;floor=aligned}
  // Closed leaf on an anonymous street elevation. Keep it out of the
  // opening, collision, room and map registries. A surveyed door always wins.
  const closedFront=hasEntry&&ordinary&&local&&b.outerEdge&&b.front?.nearPath&&
    b.front.i===b.edgeIndex&&sharedTop==null&&doorAt==null&&!b.mappedEntry&&
    (b.detailTier==null||b.detailTier===4)&&!b.name&&!b.edited&&!b.protected&&
    !b.doorType&&!b.entryId&&!b.interiorDoors&&!b.doors?.length&&!b.tenants?.length&&
    !b.reviewedShell&&!b.measured&&!b.steps&&!b.colonnade&&!b.mappedCanopy&&
    !b.heritage&&!b.stepped&&!b.listing&&!b.residence&&!b.booked&&!b.draw&&
    (!use||cottage||multi||use==='yes'||use==='terrace')&&raw!=='glass'&&
    b.size>=35&&b.size<=600&&step>=2.1&&height<=18;
  // Only retain ground-level bays reachable by this door's room (half
  // width at most 7 m). The room axis runs along the signed wall tangent.
  const record=doorAt!=null&&!b.model&&!b.campusArt&&!b.authored&&!b.outlets?.length;
  const threshold=doorAt??(doorIndex+.5)*step;
  const clearEntry=record&&!/^(garage|overhead|loading|service|solid|wood|metal|emergency|exit)$/i.test(b.doorType||'')&&
    (raw==='glass'||/^(glass|glazed|sliding)$/i.test(b.doorType||'')||
      lobby&&!cottage&&!warehouse&&(modern||multi||b.kind==='office'||b.kind==='retail'));
  let panes,streetDoor;
  // A district estimate can tint existing joinery and render. Keep the
  // exact original glazing, holes and door registration.
  const cladding=localFrame?(localPaint?.cladding??15):brick||terraceRow?12:timber?13:panel?14:stucco?15:14;
  const trim=localPaint?.trim?localPaint.trim:terraceSash?['#f5efdd','#e3decf','#d7d3c6','#f2e7ce'][(seed>>>8)&3]:
    plasterFront?'#f0e9db':brick||stucco||classical?paper:slate;
  const accent=localFrame?(localPaint?.iron||localFrame):timber||compact?'#594334':lobby?mix(slate,surface,.17):slate;
  const belt=classical||walkup||period&&attached;
  const sillTone=classical?mix(surface,'#fff6df',.48):trim;
  const sashTrim=localPaint?.trim?localPaint.trim:localFrame?localFrame:terraceSash||plasterFront?trim:courtyard||panel?slate:!modern&&!warehouse&&(brick||timber||stucco||year>0&&year<1945)?mix(trim,'#fff9e8',.55):trim;
  // Only the ordinary stock skin participates. Keep authored atlas crops,
  // surveyed finishes and special district overrides in their original UVs.
  const stockSkin=ordinary&&!b.mappedCanopy&&!b.mappedPost&&!b.east&&!b.colonnade&&!b.steps&&!preserved(b)&&!b.edited&&!b.draw&&!b.heritage&&
    !b.reviewedShell&&!b.styleInfo&&!b.measured&&!b.stepped&&!b.residence&&
    !b.houseDistrict&&!b.profile&&!b.theme&&!b.kp&&!b.entryId&&!b.booked&&
    !b.metadata?.historic&&!style&&!raw&&!b.listing&&!b.tenants?.length&&
    (b.detailTier==null||b.detailTier===4)&&(b.coverageTier==null||b.coverageTier===4)&&
    (!localPaint||treatment&&localPaint.cladding==null);
  // Follow the existing district treatment even on a broad facade where
  // the area heuristic would otherwise give shuttered render panel joints.
  const stockTile=stockSkin&&treatment==='shutter'&&painted?15:
    stockSkin&&treatment==='brick'&&brick?12:cladding;
  const span=stockSkin&&stockTile===12?2.04:brick||localPaint?.inariFacing&&cladding===12?2.04:3.45;
  // Eight stretchers by sixteen courses. Cast panels use three modules.
  // Plaster varies its wash by block palette and the stable building seed.
  const repeat=stockTile===12?2.04:stockTile===14?3.6:
    (courtyard||shadeFront?4.2:3.6)+.18*((seed>>>12)&3);
  const paneFamily=localPaint?.paneFamily??(modern||warehouse?0:period||terraceRow||brick||terraceSash?3:screen?0:panel||cottage?2:1);
  const tallPane=terraceRow||courtyard&&multi||terraceSash||plasterFront||shadeFront;
  const faceSeed=seed^Math.imul(b.edgeIndex+1,0x9e3779b1);
  const cornice=terraceSash||plasterFront;
  // Reuse both cap pieces. Keep the clear bays and all entrance hardware.
  const jp=localPaint?.japan,north=localPaint?.northLane;
  const detail=stockSkin&&local&&treatment&&
    !context.nearbyHandmade&&!b.plan&&!b.claimed&&!b.landmark&&!b.metadata?.wikidata&&
    !kp&&!jp&&!north&&height>=4&&l>=3&&regionalTrim(localPaint.name,seed,b);
  if(kp){
    // Pale corner returns and projecting concrete coping. Restrict the
    // second belt to apartment blocks, leaving low roof edges legible.
    put(l/2,wall-.13,l+.15,.22,.53,.16,trim);
    if(localPaint.slab&&l>5){
      put(l/2,wall-.34,l,.16,.31,.1,slate);
      for(const end of [.26,l-.26])put(end,base+height/2,.5,height-.4,.16,.25,trim);
      if(rows>2)put(l/2,base+floor-.12,l,.23,.48,.19,trim);
      if(town==='chongjin'||town==='wonsan'){
        for(let k=2;k<rows;k++)put(l/2,base+k*floor-.09,l,.17,.36,.13,trim);
      }
      if(town==='sinuiju'||town==='samjiyon'){
        const colour=town==='sinuiju'?'#c48d7c':'#917969';
        for(let j=3;j<cols;j+=5)put(step*j,base+height/2,.31,height-.7,.12,.17,colour);
      }
    }
  }else if(jp==='kyoto'){
    put(l/2,wall-.1,l+.13,.16,north?.95:.74,north?.36:.26,slate);
    // A shallow band at the floor line stays above the lower openings.
    if(north&&rows>1&&floor>=2.65&&l>=3.2&&!lobby&&sharedTop==null)
      put(l/2,base+floor-.12,l,.13,.68,.25,trim);
    put(l/2,wall-.25,l+.06,.14,.46,.17,trim);
  }else if(jp==='tokyo'){
    put(l/2,wall-.075,l+.13,.11,.51,.18,trim);
    put(l/2,wall-.24,l+.06,.22,.42,.14,slate);
  }else if(detail){
    const fascia=detail.accent==='dark'?slate:detail.accent==='light'?paper:trim;
    put(l/2,wall-.12,l+.13,screen?.12:.19,detail.cap,.1,fascia);
    put(l/2,wall-.29,l+.06,cornice?.17:.12,detail.step,.1,detail.accent==='dark'?trim:slate);
  }else{
    put(l/2,wall-.12,l+.13,screen?.12:.19,cornice?.58:.44,.1,screen?slate:nearLobby?paper:trim);
    put(l/2,wall-.29,l+.06,cornice?.17:.12,cornice?.36:.24,.1,plasterFront?trim:slate);
  }
  // Use only the street-facing edge. Keep trim above pedestrian height,
  // clear of party walls and glazing. At most four extra boxes per front.
  const form=stockSkin&&local&&treatment&&!kp&&!jp&&!north&&
    (!b.shared?.size||localPaint.frontTreatment&&b.shared.has?.(b.edgeIndex)===false)&&
    b.outerEdge&&b.edgeIndex!=null&&(b.front?.i??b.entryEdge)===b.edgeIndex&&l>=5&&height>=5&&stockForm(b,localPaint);
  // Evaluate the actual street edge, never the axis-aligned footprint width.
  const fitted=form&&localPaint.frontTreatment;
  const wide=fitted?fitted==='pilasters':form?.wideFrom!=null&&l>=form.wideFrom;
  const frontage=fitted||(wide?form.wideFrontage:form?.frontage);
  // A single-storey front has no upper sill for the sunshade.
  if(fitted==='bands'&&(rows===1||floor<2.7||belt))put(l/2,wall-.26,l-.12,.16,.28,.12,trim);
  if(fitted==='shades'&&rows===1)put(l/2,wall-.55,l-.12,.11,.86,.32,slate);
  if(wide&&frontage==='pilasters'&&step>2.4&&!classical&&!ribbon){
    // Keep the central span open. Paired returns sit on the end piers.
    for(const side of [.10,l-.10]){
      put(side,wall-(height-3)/2,.17,height-3,.34,.13,sillTone);
      put(side,wall-.42,.20,.16,.46,.18,trim);
    }
  }else if(frontage==='eaves'){
    put(l/2,wall-.17,(b.shared?.size?l-.12:l+.22),.14,1.08,.38,slate);
    put(l/2,wall-.29,(b.shared?.size?l-.12:l+.15),.11,.15,.83,trim);
  }else if(frontage==='bands'&&floor>=2.7&&!belt){
    for(let k=1;k<Math.min(rows,5);k++)put(l/2,base+k*floor-.14,l,.15,.48,.18,trim);
  }
  let framed=false,shades=0;
  // Architectural lines belong to the whole elevation, not each pane.
  if(!kp&&lobby&&l>4&&!b.lift&&ordinary){
    if(belt){
      for(let k=1;k<Math.min(7,rows);k++){
        const y=base+k*floor;
        put(l/2,y-.15,l,.19,.46,.13,sillTone);
        if(k===1||k===rows-1)put(l/2,y-.31,l,.1,.32,.11,accent);
      }
      for(const end of [.15,l-.15])put(end,base+height/2,.27,height-.38,.27,.11,sillTone);
    }else if(wideHouse||compact){
      put(l/2,wall-.28,l+.22,.24,.65,.23,accent);
      if(compact&&rows>1)put(l/2,base+floor-.16,l,.16,.58,.22,accent);
    }
    if(ribbon)for(let k=1;k<Math.min(rows,10);k++)
      put(l/2,base+k*floor+.36,l,.53,.38,.13,accent);
  }
  const neighbourSkins=[];
  let entryCut;
  function skinPanels(j,wallH,floorBase,texture,plane,skin,cuts){
    cuts.sort((a,b)=>a.lo-b.lo);
    const lifts=Math.min(72,Math.ceil(wallH/span)),left=j*step,right=(j+1)*step;
    // Walk the sorted windows once from the roof down. A shifted doorway
    // can overlap another bay, so keep the general clipper for that case.
    let ordered=true,end=cuts.length,first=end,top;
    for(let k=1;k<end;k++)if(cuts[k].hi<cuts[k-1].hi){ordered=false;break}
    function draw(a,b,lo,hi){
      if(!stockSkin){
        finish(texture,(a+b)/2,(lo+hi)/2,b-a,hi-lo,plane+.01,skin,
          (hi-lo)/span,a/step-j,b/step-j,(top-hi)/span);
        return;
      }
      // Anchor U at the wall corner, independent of bay widths and cutouts.
      // Split only at atlas boundaries; wrapping the whole sheet samples glass.
      for(let n=Math.floor(a/repeat);n*repeat<b;n++){
        const start=n*repeat,left=Math.max(a,start),right=Math.min(b,(n+1)*repeat);
        if(right-left<.00001)continue;
        finish(texture,(left+right)/2,(lo+hi)/2,right-left,hi-lo,plane+.01,skin,
          (hi-lo)/span,(left-start)/repeat,Math.min(1,(right-start)/repeat),(top-hi)/span);
      }
    }
    for(let i=0;i<lifts;i++){
      top=wall-i*span;
      const bottom=i===lifts-1?floorBase:top-span;
      if(!cuts.length){draw(left,right,bottom,top);continue}
      if(ordered){
        while(end&&cuts[end-1].lo>=top)end--;
        while(first&&cuts[first-1].hi>bottom)first--;
        if(first===end){
          if(right-left>=.0001&&top>bottom+.0001)draw(left,right,bottom,top);
          continue;
        }
        // Same left, lower, upper, right order and tolerances as strips().
        if(first+1===end){
          const p=cuts[first],a=Math.max(left,p.l),b=Math.min(right,p.r);
          if(b>a){
            if(a-left>=.0001&&top>bottom+.0001)draw(left,a,bottom,top);
            if(b-a>=.0001){
              if(p.lo>bottom+.0001)draw(a,b,bottom,p.lo);
              if(top>p.hi+.0001)draw(a,b,p.hi,top);
            }
            if(right-b>=.0001&&top>bottom+.0001)draw(b,right,bottom,top);
            continue;
          }
        }
      }
      strips(left,right,bottom,top,cuts,draw);
    }
  }
  for(let j=0;j<cols;j++){
    const t=step*(j+.5),grade=ground(x+dx*t,z+dz*t);
    const floorY=b.lift?base:grade;
    if(wall-floorY<.3)continue;
    const stack=kp&&localPaint.slab&&cols>=5&&step>2.45&&
      (paired?j%6===1||j%6===2:town==='wonsan'?j%2===1:j%5===1||cols>=8&&j%5===3)&&j!==cols-1;
    const stair=kp&&localPaint.slab&&cols>=4&&j===doorIndex&&!stack;
    const inset=kp?stack:modern&&!lobby&&j%5===1&&cols>=3;
    const plane=inset?.045:modern?.23:stucco?.065:brick?.07:.12;
    const skin=kp?(stack?mix(slate,surface,.23):stair?mix(trim,surface,.32):surface):localPaint?.inariFacing?surface:b.colour||b.nearCoat||(modern?(nearLobby||inset||multi?surface:dark):surface);
    const texture=stockTile===14&&inset?15:stockTile;
    const floorBase=b.lift?base:Math.min(base,grade)-.45;
    const wallH=wall-floorBase;
    const cuts=[];
    if(doorAt!=null&&clearEntry&&Math.abs(j-doorIndex)===1&&Math.abs(t-doorAt)<step/2+1)
      neighbourSkins.push({j,wallH,floorBase,texture,plane,skin,cuts});
    const darkStrip=!kp&&modern&&j%4!==2;
    if(!b.lift)put(t,grade+.12,step,.31,.19,plane,slate);
    for(let k=0;k<rows;k++){
      const moved=k===0&&j===doorIndex&&doorAt!=null;
      const t=moved?doorAt:step*(j+.5),grade=moved?ground(x+dx*t,z+dz*t):floorY;
      const y=base+k*floor,level=k||b.lift||aligned?y:grade;
      if(k>0&&!b.lift&&y<grade+.15)continue;
      const available=y+floor-level;
      if(available<1.1)continue;
      if(closedFront&&!k&&j===doorIndex&&available>=2.65){
        // Swap one window for a painted panel, with a shadow reveal,
        // transom and a shallow hood. The plinth projects .095 m.
        const slope=side=>ground(x+dx*(t+side*.68),z+dz*(t+side*.68));
        if(Math.max(Math.abs(slope(-1)-grade),Math.abs(slope(1)-grade))<.15){
          const wide=multi&&step>=2.65,w=wide?1.48:1.02;
          const ink=['#365d59','#834939','#364960','#62533b'][(seed>>>9)&3];
          const enamel=mix(localFrame||accent,ink,localFrame?.22:.68);
          const depth=plane+.12;
          put(t,grade+1.16,w+.22,2.38,.15,depth,slate);
          put(t,grade+1.06,w,2.04,.055,depth+.09,enamel);
          put(t,grade+2.21,w,.18,.04,depth+.09,glass);
          if(wide)put(t,grade+1.06,.05,2.04,.05,depth+.13,slate);
          else put(t,grade+1.54,.64,.56,.025,depth+.13,mix(glass,slate,.36));
          put(t+(wide?.09:.36),grade+1.04,.045,.32,.075,depth+.17,'#deb978');
          put(t,grade+.025,w+.28,.095,.32,depth+.1,sillTone);
          put(t,grade+2.4,w+.54,.13,.62,depth+.22,enamel);
          put(t,grade+2.44,w+.55,.045,.055,depth+.53,sillTone);
          continue;
        }
      }
      const entry=doorAt!=null&&j===doorIndex&&k===0&&available>2.48;
      if(!entry&&sharedTop!=null&&level<sharedTop-.1)continue;
      const shop=!k&&!b.lift&&(nearLobby||raw==='glass');
      const terrace=kp?k>0&&stack:(k>0||b.lift)&&step>2.3&&(inset||lobby&&modern&&multi&&
        (treatment==='balcony'?j%2===1:j%3===1)&&k<=6&&!b.lift&&ordinary);
      const picture=wideHouse&&!entry&&!k&&j===(doorIndex<cols/2?cols-1:0);
      const traditional=!warehouse&&!modern&&!shop&&!entry&&!terrace&&
        (brick||timber||period||attached);
      const high=Math.max(entry?grade+2.25:-Infinity,Math.min(y+floor-.48,level+(entry||shop?3.5:traditional||tallPane?Math.min(3.4,floor*.87):panel?2.49:2.72)));
      const low=entry?grade+.04:shop?level+.16:level+Math.min(warehouse?1.56:terrace?.28:picture?.49:ribbon?.68:tallPane?.52:panel?1.04:.79,available*.34);
      const h=high-low;
      if(h<.6||aligned&&!entry&&low<grade+.1)continue;
      const pane=faceSeed^Math.imul(j+1,0x85ebca6b)^Math.imul(k+1,0xc2b2ae35);
      const pattern=(Math.imul(pane^(pane>>>16),0x27d4eb2d)>>>0)%23;
      const cy=(high+low)/2;
      if(kp&&!entry&&localPaint.slab&&cols<=4&&!lobby&&k>0&&
        (cols>=3?j!==Math.floor(cols/2):j!==0))continue;
      // Feed the same width into wall cutouts, glazing and pane records.
      const w=entry?Math.min(step-.16,shop?1.78:1.02):shop?step-.15:
        north?Math.min(step-.25,k?1.52:1.72,step*(k?.46:.54)):
        kp?Math.min(step-.25,step*(stack?.79:stair?.35:localPaint.small?.53:.59)):
        Math.min(step-.25,step*(ribbon?.96:terrace?.89:picture?.83:terraceRow?.47:terraceSash?Math.min(.54,Math.max(.39,h*.55/step)):
          plasterFront?.50:screen?.76:courtyard?.48:walkup?.53:panel?.74:periodSash?Math.min(.61,Math.max(.4,h*.59/step)):brick?.51:warehouse?.83:modern?.82:timber?.56:stucco?.57:.69));
      // A wall split at a surveyed entrance must not put a window
      // across the door leaf on the neighbouring segment.
      if(!k&&!entry&&ordinary&&b.front?.entrance!=null&&b.mappedEntry&&
         Math.hypot(x+dx*t-b.mappedEntry[0],z+dz*t-b.mappedEntry[1])<w/2+1.27)continue;
      // One street-facing bay per narrow home. Use the same pane sheet
      // and batch as flat windows, with shallow returns, sill and mullions.
      const bay=!kp&&narrow&&cols>=2&&step>2.25&&j===(doorIndex===0?1:0)&&!entry;
      const offset=plane+(bay?.40:.058);
      if(bay){
        for(const s of [-1,1])put(t+s*(w+.155)/2,cy,.155,h+.35,.40,plane+.19,trim);
        put(t,high+.175,w+.44,.11,.55,plane+.22,slate);
        put(t,low-.17,w+.43,.11,.55,plane+.22,trim);
        for(const s of [-1,1])put(t+s*w*.287,cy,.064,h+.10,.085,offset+.085,trim);
      }
      if(darkStrip&&!terrace&&!shop&&!entry&&(!glazedBay||w<=.38)){
        finish(14,t,cy,step-.03,h+.15,plane+.026,dark);
      }
      const style=shop||entry?4+pattern%4:pattern===17?2:paneFamily;
      const tint=shop?(shopGlass??=mix(glass,'#ffffff',.28)):glass;
      const sash=(traditional||stucco&&!modern&&!warehouse&&!shop&&!entry&&!terrace)&&
        !bay&&k<4&&h>1.2&&w>1.02;
      const clear=glazedBay&&w>.38&&(!entry||clearEntry);
      if(!clear)put(t,cy,w+.12,h+.12,.079,offset,sash?sashTrim:slate);
      // Painted shutter leaves sit outside the clear glazing.
      // Keep clear of the next opening and record the actual glazing.
      const shutters=shadeFront&&sash&&k<2&&step-w>.86&&((seed>>>7)&3)!==0;
      if(clear){
        const margin=(sash||entry)?.065:0,span=w-2*margin;
        const lo=low+margin,hi=high-margin;
        const cut={l:t-span/2,r:t+span/2,lo,hi};
        cuts.push(cut);
        if(entry)entryCut=cut;
        glazedBay(x+dx*t,cy,z+dz*t,nx,nz,span,hi-lo,offset+.067);
        if(!entry&&sash&&!shutters){
          if(north&&k>0&&w>=1.22){
            for(const side of [-1,1])put(t+side*w/6,cy,.052,h,.065,offset+.08,sashTrim);
          }else{
            if(w>=1.65&&w/h>.8)put(t,cy,.065,h,.065,offset+.08,sashTrim);
            if(jp==='kyoto'&&!(w>=1.65&&w/h>.8))put(t,cy,.062,h,.065,offset+.08,sashTrim);
            else put(t,low+h*.62,w,.065,.065,offset+.08,sashTrim);
          }
        }
        if(shutters)for(const side of [-1,1])
          finish(13,t+side*((w+Math.min(.52,(step-w)*.4))/2+.055),cy,Math.min(.52,(step-w)*.4),h,offset+.055,slate);
      }else if(shutters){
        const leaf=Math.min(.52,(step-w)*.4);
        for(const side of [-1,1])finish(13,t+side*((w+leaf)/2+.055),cy,leaf,h,offset+.055,slate);
        finish(style,t,cy,w-.13,h-.13,offset+.067,tint);
      }else if(sash){
        const pair=w>=1.65&&w/h>.8,trimW=.065;
        if(pair){
          const paneW=(w-3*trimW)/2;
          for(const side of [-1,1])finish(style,t+side*(paneW+trimW)/2,cy,paneW,h-.13,offset+.067,tint);
        }else finish(style,t,cy,w-.13,h-.13,offset+.067,tint);
        if(k<2)finish(15,t,low+h*.62,w,.064,offset+.079,sashTrim);
      }else finish(style,t,cy,w,h,offset+.05,tint);
      if(returnPane&&!k&&!entry&&!b.lift)
        returnPane(t,cy,w-.13,h-.13,sash&&!shutters&&w>=1.65&&w/h>.8,sash&&!shutters?low+h*.62:null,false);
      if(record&&!k&&!entry&&!b.lift&&Math.abs(t-threshold)+w/2<=7){
        const margin=(sash||shutters) ? .065 : 0;
        (panes??=[]).push({id:j,v:sign*(t-threshold),lo:low+margin,hi:high-margin,
          width:w-2*margin,bay,pair:sash&&!shutters&&w>=1.65&&w/h>.8,rail:sash&&!shutters?low+h*.62:null});
      }
      if(entry){
        // Independent door leaf and transom. Never stretch a handle to fit a facade.
        put(t,grade+2.21,w+.12,.095,.12,offset+.09,slate);
        if(w>1.45)put(t,grade+1.13,.052,2.14,.12,offset+.09,slate);
        for(const side of w>1.45?[-1,1]:[1])put(t+side*(w>1.45?.115:.34),grade+1.08,.038,.47,.066,offset+.17,'#cfbc8c');
        put(t,grade+.06,w+.56,.12,.78,.44,'#c6bcb1');
        put(t,Math.min(high+.08,grade+2.85),w+(panel?1.03:.65),courtyard?.24:.14,panel?1.42:1.2,.62,slate);
        put(t,Math.min(high-.01,grade+2.76),w+.45,.034,.12,1.1,light);
        // Detached homes get a small timber portico if the entrance
        // has room. Keep posts off the walking line and out of the road.
        if(house&&!narrow&&!moved&&step>2.52&&available>=3.05&&(seed%4)!==0){
          const cap=Math.min(high+.14,grade+2.86);
          put(t,cap,2.32,.16,1.1,.63,trim);
          put(t,cap+.10,2.46,.09,1.18,.65,b.tile||slate);
          for(const side of [-1,1]){
            const a=t+.92*side,bottom=ground(x+dx*a+nx*.98,z+dz*a+nz*.98);
            if(cap-bottom<1.7||cap-bottom>3.6)continue;
            put(a,(bottom+cap)/2,.125,cap-bottom,.125,.98,trim);
            put(a,bottom+.25,.24,.55,.24,.98,slate);
          }
        }
        streetDoor={x:x+dx*t,z:z+dz*t,normal:Math.atan2(nx,nz),length:w,stockSill:grade,inferredEntry};
        b.doors.push(streetDoor);
        // The fascia sits on the outside edge of the existing canopy.
        // Reuse its exact doorway, ground and orientation. No invented tenants.
        const number=String(b.metadata?.number??'').trim();
        const title=typeof b.name==='string'?b.name.trim():'';
        const text=title||number;
        if(text&&signs&&ordinary&&record&&b.outerEdge&&b.front?.i===b.edgeIndex&&
           !preserved(b)&&!b.theme&&!b.styleInfo&&!b.edited&&!b.heritage&&!b.draw&&
           !b.reviewedShell&&!b.entryId&&!b.booked&&!b.stepped&&!b.residence&&
           !['hotel','bank','clinic'].includes(b.kind)&&!/[\r\n]/.test(text)&&
           !(house&&!narrow&&!moved)&&!b.listing&&!b.tenants?.length){
          const width=Math.min(w+(panel?1.03:.65),step-.08,2*Math.min(t,l-t)-.08);
          const edge=panel?1.33:1.22,center=Math.min(high+.08,grade+2.85);
          const tall=title ? .34 : .26;
          if(width>=1&&center-tall/2>grade+2.35&&center+tall/2<wall&&
             Array.from(text).length<=width*12){
            const ink=modern?'#253945':'#423f39';
            put(t,center,width,tall,.09,edge,ink);
            signs.push({name:text,theme:{tint:ink},engraved:true,plaque:center,
              letterHeight:tall,projection:edge+.054,
              front:{a:streetDoor.x,c:streetDoor.z,nx,nz,l:width},
              paint(ctx){
                ctx.fillStyle='#fbf5df';
                const count=Array.from(text).length;
                const size=Math.min(43,Math.round(64*width/tall/(Math.min(count,10)+1)));
                ctx.font='600 '+Math.max(25,size)+'px system-ui, sans-serif';
                const bound=Math.min(470,512*tall/width*count*.78);
                const scale=Math.min(bound/Math.max(1,ctx.measureText(text).width),8*tall/width);
                ctx.translate(256,32);ctx.scale(scale,1);
                ctx.fillText(text,0,0);
              }});
          }
        }
      }else if(terrace&&kp){
        // Repeated inset stacks on long elevations. Solid aprons, a thin
        // handrail and side cheeks reuse the existing trim batches.
        put(t,y+.11,step,.19,1.01,.49,trim);
        put(t,y+.52,step-.08,.69,.13,.92,trim);
        if(town==='rajin'||town==='sariwon'||town==='sinuiju'){
          const infill=town==='rajin'?'#86a6a0':town==='sariwon'?'#cf9e96':'#c48d7c';
          put(t,y+.53,step-.33,.45,.04,1,infill);
        }
        put(t,y+1.01,step,.065,.085,.94,slate);
        for(const side of [-1,1])put(t+side*(step/2-.07),y+floor/2,.14,floor,.95,.5,trim);
      }else if(terrace){
        put(t,y+.11,step,.19,1.04,.52,paper);
        put(t,y+1.15,step,.065,.09,1,slate);
        // Balcony glass is detached. It must never cut a second opening.
        if(glassSheet){
          const edge=s=>[x+dx*s+nx*.98,y+.24,z+dz*s+nz*.98];
          glassSheet(edge(t-step/2+.04),edge(t+step/2-.04),.88);
        }else finish(14,t,y+.68,step-.08,.88,.98,shade(glass,.55));
        for(const side of [-1,1])put(t+side*(step/2-.06),y+.66,.07,1,.09,1.02,slate);
      }else if(!shop){
        if(jp==='tokyo'&&k>0&&!bay&&!ribbon&&!belt)
          put(t,low-.17,step,.24,.34,offset+.1,slate);
        else if(spandrel&&k>0)put(t,high+.18,step,.29,.48,offset+.13,slate);
        else if(screen&&k>0&&!(compact&&lobby&&k<2))put(t,high+.105,Math.min(step,w+.38),.115,.48,offset+.13,slate);
        else if(detail)put(t,low-.095,Math.min(step,w+detail.overhang),plasterFront?.17:.115,detail.sill,offset+.04,detail.accent==='light'?paper:trim);
        else put(t,low-.095,w+(cornice?.41:.26),plasterFront?.17:.115,.29,offset+.04,trim);
        if(frontage&&k>0&&high-base>3.3&&!bay&&!ribbon&&!spandrel&&!screen&&w<step-.5){
          if(frontage==='shades'&&shades<4&&k===1){
            put(t,high+.16,w+.42,.1,.86,offset+.36,slate);
            shades++;
          }else if(frontage==='bays'&&!framed&&j===Math.floor(cols/2)){
            for(const side of [-1,1])put(t+side*(w/2+.1),cy,.16,h+.16,.46,offset+.16,trim);
            put(t,high+.12,w+.4,.14,.56,offset+.19,trim);
            put(t,low-.18,w+.4,.12,.56,offset+.19,slate);
            framed=true;
          }else if(frontage==='pilasters'&&!wide&&!framed&&!classical){
            for(const side of [-1,1])put(t+side*(w/2+.13),cy,.19,h+.27,.36,offset+.12,sillTone);
            framed=true;
          }
        }
        if(brick||timber||classical)put(t,high+.12,w+.31,.15,.22,offset,sillTone);
        if(!kp&&ordinary&&lobby&&!bay&&k<5){
          if(walkup&&k>0&&j%2===0&&w>1.1){
            // Shallow guards rather than an extra walkable slab.
            put(t,low+.64,w+.26,.065,.16,offset+.29,accent);
            for(const s of [-1,0,1])put(t+s*w*.52,low+.29,.048,.72,.08,offset+.29,accent);
          }else if(classical&&w<step-.64){
            for(const s of [-1,1])put(t+s*(w/2+.135),cy,.14,h+.29,.18,offset,sillTone);
          }else if(picture||compact&&k<2){
            put(t,high+.17,w+.48,.13,.68,offset+.22,accent);
            if(picture)for(const s of [-1,1])put(t+s*w*.29,cy,.071,h,.065,offset+.11,trim);
          }
        }
      }
    }
    if(neighbourSkins[neighbourSkins.length-1]?.j!==j)skinPanels(j,wallH,floorBase,texture,plane,skin,cuts);
  }
  // A mapped entrance may cross a cladding seam.
  for(const {j,wallH,floorBase,texture,plane,skin,cuts} of neighbourSkins){
    if(entryCut)cuts.push(entryCut);
    skinPanels(j,wallH,floorBase,texture,plane,skin,cuts);
  }
  // Where no upper pane accepts a shade, shelter the front from the
  // roof edge instead. Stop inside the side walls of attached buildings.
  if(fitted==='shades'&&rows>1&&!shades&&!ribbon&&!screen&&!spandrel){
    put(l/2,wall-.16,l-.16,.12,.88,.36,slate);
  }
  // An empty registry is meaningful. A narrow plain front must not
  // receive imitation panes on the room's interior side partitions.
  if(record&&streetDoor){
    streetDoor.streetPanes=panes??[];
    streetDoor.glazedEntry=clearEntry;
  }
  return true;
}
