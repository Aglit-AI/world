// USC Leavey tour pp2–6. Diagram coordinates at 525 px page height.
// Register each page on the octagonal stair and core, not paper margins.
// Neither the diagram heights nor matching stair marks imply a working route.
import {t} from '../../../i18n.js';

// p2 enlarged crop. Lobby edge at px 100, turret throat at px 86,
// with the near edge of the split flights at px 72. Keep F1 level.
export const leaveyLanding={start:22.4,throat:(378-86)*.081,end:(378-72)*.081,half:1.35};
export function leaveyDirectory(live){
  const list=[],source=live.source.split('#')[0];
  const study=t('usc.study','Study area'),group=t('usc.group','Group study rooms');
  const women=t('usc.women','Women'),men=t('usc.men','Men');
  function level(id,label,page,y,cx,cy,rects,pins){
    const X=py=>(py-cy)*.252,Z=px=>(cx-px)*.255;
    const flags={estimated:true,planOnly:true,trainingEligible:false};
    list.push({...flags,building:live.building,revision:live.revision,id,y,source:source+'#page='+page,
      floorLabel:label+' · '+t('floor.planOnly','Plan only'),doors:[],links:[],furniture:[],
      rooms:rects.map(([l,a,r,b,name='',kind='room'])=>({...flags,x:X(a),z:Z(r),w:X(b)-X(a),d:Z(l)-Z(r),name,kind})),
      features:pins.map(([kind,x,z,name=''],i)=>({...flags,id:'usc-leavey-'+id+'-'+i,kind,x:X(z),z:Z(x),name,to:[]}))});
  }
  level('1-guide','F1',2,0,148,379,[
    [157,205,205,350,t('usc.pavilion','Entrance Pavilion'),'hall'],
    [56,233,92,292,t('usc.workrooms','Study and instruction rooms')],
    [56,373,148,386,'','hall'],[113,386,133,439,t('usc.circulation','Circulation'),'hall'],
    [148,422,207,483,t('usc.weingart','Weingart Reading Room · Wall of Scholars')],
    [77,440,106,469,study],[106,470,147,490,t('usc.assistive','Periodicals and assistive technology')]
  ],[['entrance',148,379,t('usc.entry','Main Entrance')],['service',112,419,t('usc.circulation','Circulation')],
    ['stairs',60,379],['stairs',124,366],['lift',86,398],['restroom',64,360,women],
    ['restroom',105,360,men],['printer',64,341]]);
  level('2','F2',3,5,148,381,[
    [56,200,68,231,group],[56,232,105,337,study],[106,232,118,337,group],
    [65,372,118,392,'McNaughton Collection','hall'],[56,428,68,470,group],
    [69,412,105,470,study],[106,428,118,470,group]
  ],[['stairs',60,381],['lift',86,400],['restroom',75,356,women],['restroom',98,356,men],['printer',86,341]]);
  level('3','F3',4,10,145,381,[
    [53,200,66,230,group],[102,200,115,230,group],[53,232,115,349,study],
    [54,371,115,392,'','hall'],[71,418,96,444,group],[53,445,115,470,'Ahmanson Lab']
  ],[['stairs',58,381],['lift',84,400],['restroom',73,357,women],['restroom',93,357,men]]);
  level('4','F4',5,15,145,381,[
    [66,372,115,395,'USC Shoah Foundation','hall']
  ],[['stairs',56,381],['lift',84,400]]);
  // Lower sheet lacks the octagonal stair. Use the elevator as the datum.
  level('B1','B1',6,-5,160,392,[
    [74,248,111,295,t('usc.auditorium','Auditorium')],[119,257,137,294,t('usc.classroom','Classroom')],
    [138,296,186,407,'Ahmanson Information Commons'],[187,256,205,408,group],
    [138,408,186,489,t('usc.collection','Collection')],[187,438,205,489,t('usc.classroom','Classroom')]
  ],[['stairs',129,323],['lift',98,411],['restroom',92,344,women],['restroom',92,359,men]]);
  // The core elevator is indicated on all five plans. Only the four
  // above-grade sheets show the octagonal stair. Link diagrams, never
  // offer an in-game ride or assume a connection through the other stairs.
  for(const floor of list)for(const p of floor.features){
    const lift=p.kind==='lift',stair=p.kind==='stairs'&&p.z>20&&floor.id!=='B1';
    if(!lift&&!stair)continue;
    p.id=lift?'usc-leavey-core-lift':'usc-leavey-octagon';
    // The S symbol is in the corridor. Register the threshold of the
    // turret instead. Leave the separate basement stair unconnected.
    if(stair){
      p.x=0;p.z=leaveyLanding.throat;
      p.name=t('floor.stairs','Stairs');
    }else{
      p.name=t('floor.lift','Elevator');
      // Record the shaft center separately from its public-facing edge.
      p.shaftCenter=[p.x,p.z];
      // Use the modeled leaf only on F1. The basement faces a
      // different corridor. Other floors retain their printed E pin.
      if(floor.id==='1-guide'){p.x=2.38;p.z=15.85}
    }
    p.to=list.filter(f=>f!==floor&&(lift||f.id!=='B1')).map(f=>f.id);
  }
  return list;
}
