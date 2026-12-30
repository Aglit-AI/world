// map-ref: cal-mccone-upper-detail
// UC Berkeley, inspected 2026-12-28. Room anchors from mcconePlan in the
// shared south-entry frame (0.095 m/px, +X west, +Z north, p28 normalized).
// https://geography.berkeley.edu/sites/default/files/mccone_bep_2023.pdf
// 2023-04-27 pp20/22/24/26/28, levels 1–5. Furniture positions estimated.
// https://classrooms.berkeley.edu/classroom-database/mccone-0141 (April 2026)
// https://files.constantcontact.com/10f429b6501/5f3bd3c3-32b6-43b0-a7a4-74198880c910.jpg (575, published spring 2019)
// https://facilities.berkeley.edu/home/inclusive-restrooms (single vs multi)
const steel=0x92999a, enamel=0xf3f1e7, charcoal=0x34353a;

export function mcconeDetail({plan,box,seat,stop}) {
  // u runs along the teaching wall, v from the corridor towards that wall.
  // Reverse v in the opposite bank of washrooms.
  function frame(room, reverse=false) {
    const {x,z,w,d}=room, y=plan.y, sign=reverse?1:-1;
    const at=v=>x+(reverse?0:w)+sign*v;
    function part(u,h,v,width,height,depth,color,kind) {
      box(at(v),y+h,z+u,depth,height,width,color,kind);
    }
    function block(u,v,width,depth,height) {
      stop(at(v),y,z+u,depth,height,width);
      plan.furniture.push([at(v),z+u,depth,width]);
    }
    function chair(u,v,dir=1) {
      const fixed=room.id==='141', paint=fixed?charcoal:0x243349;
      part(u,.435,v,.46,.065,.43,paint);
      part(u,.69,v-dir*.205,.45,.39,.046,paint);
      for(const side of [-1,1]) {
        const a=u+side*.19;
        part(a,.23,v,.039,.43,.07,fixed?0xd9d8ce:steel);
        part(a,.04,v,.05,.08,.41,fixed?0xd9d8ce:steel);
        part(a,.48,v-dir*.19,.027,.25,.04,steel);
      }
      block(u,v,.46,.45,.87);
      seat(at(v),y,z+u,-dir*Math.PI/2,.46,.47);
    }
    function table(u,v,width,depth) {
      part(u,.735,v,width,.046,depth,0xb28254,'oak');
      part(u,.763,v,width-.008,.014,depth-.008,room.id==='141'?0x49474a:0xe0bd8b,'oak');
      for(const side of [-1,1]) {
        const a=u+side*(width/2-.14);
        part(a,.37,v,.065,.7,.095,steel);
        part(a,.035,v,.08,.07,depth-.06,charcoal);
      }
      block(u,v,width,depth,.77);
    }
    return {part,block,chair,table,span:d,depth:w};
  }

  function classroom(room,banks,rows,pitch) {
    const {part,block,chair,table,span,depth}=frame(room);
    const fixed=room.id==='141', screen=fixed||room.id==='575'||room.id==='145';
    const mid=span/2, board=Math.min(span-1, fixed?8.2:6.4);
    part(mid,1.72,depth-.11,board,1.9,.09,steel);
    for(let i=-1;i<=1;i++) {
      part(mid+i*board/3,1.72,depth-.167,board/3-.06,1.8,.03,fixed?0x29292a:enamel);
    }
    part(mid,.81,depth-.205,board,.045,.14,steel);
    if(screen) {
      const width=Math.min(board*.64,3.55);
      part(mid,2.76,depth-.21,width+.2,.115,.15,charcoal);
      part(mid,1.85,depth-.239,width,1.76,.04,charcoal);
      part(mid,1.85,depth-.266,width-.09,1.67,.02,0xe4e3dc);
      const podium=mid-board*.34;
      part(podium,.51,depth-1.04,.82,1.02,.56,charcoal,'oak');
      part(podium,1.045,depth-1.04,.9,.05,.62,0x50494a,'oak');
      part(podium,1.19,depth-1.12,.42,.25,.055,0x222329);
      block(podium,depth-1.04,.9,.62,1.32);
    }
    if(room.id==='575'){
      // Suspended projector visible in the 2019 seminar photograph.
      // Stay below the ceiling finish and above both walking aisles.
      const v=depth*.57;
      part(mid,3.04,v,.27,.05,.22,steel);
      part(mid,2.925,v,.054,.22,.054,charcoal);
      part(mid,2.77,v,.43,.12,.32,enamel);
      part(mid,2.77,v+.17,.4,.082,.025,charcoal);
      part(mid+.12,2.77,v+.19,.066,.066,.026,0x82939a);
    }
    const aisle=1.05;
    const run=banks.reduce((sum,n)=>sum+n*pitch,0)+aisle*(banks.length-1);
    for(let row=0;row<rows;row++) {
      let left=(span-run)/2;
      const v=1.29+row*(depth-3.68)/(rows-1);
      for(const count of banks) {
        // Shorten the outside tables at the rear of 145 for the door approaches.
        const trim=room.id==='145' && !row && count===4 ? 2 : 0;
        const start=left+(left<mid?trim*pitch:0);
        const length=(count-trim)*pitch;
        table(start+length/2,v+.49,length-.05,.41);
        for(let i=0;i<count-trim;i++) chair(start+(i+.5)*pitch,v);
        left+=count*pitch+aisle;
      }
    }
  }

  // https://classrooms.berkeley.edu/mccone-365
  // EPS teaching space. Bench configuration estimated. The long gallery
  // return lies between the two openings, not against the east windows.
  function teachingLab(room) {
    const {part,block,chair,table,span,depth}=frame(room);
    const start=(237.75-216)*.095,end=(353-216)*.095;
    const run=end-start,mid=(start+end)/2;
    part(mid,.42,.29,run,.84,.44,0x96724e,'oak');
    part(mid,.865,.29,run,.05,.47,0x4c5053);
    block(mid,.305,run,.50,.89);
    for(let j=0;j<12;j++){
      const u=start+(j+.5)*run/12;
      part(u,.456,.518,run/12-.022,.73,.018,0xb78c5d,'oak');
      part(u,.74,.54,.16,.025,.03,steel);
    }
    // Clear north and south approaches and a through aisle at mid-depth.
    for(const u of [span*.2,span*.5,span*.8]){
      for(const v of [2.76,depth-2.2]){
        table(u,v,2.58,1.14);
        for(const side of [-1,1])for(const i of [-1,0,1])
          chair(u+i*.84,v-side*.89,side);
      }
    }
    // Writing surface on the solid short wall, clear of window bays.
    part(span-.105,1.625,depth/2,.09,1.73,5.1,steel);
    part(span-.16,1.625,depth/2,.025,1.64,5,enamel);
    part(span-.20,.785,depth/2,.15,.04,5,steel);
    stop(room.x+depth/2,plan.y+.765,room.z+span-.165,5.1,1.725,.22);
  }

  // 355. Fitted group tables, with two clear aisles linking both
  // gallery openings around the window end. Keep the pane stops free.
  function study355(room) {
    const {part,chair,table,span,depth}=frame(room);
    for(const v of [2.44,depth-2.475]){
      table(span/2,v,3,1.04);
      for(const side of [-1,1])for(const offset of [-.91,0,.91])
        chair(span/2+offset,v-side*.86,side);
    }
    // Writing board and tray on the shared solid partition with 365.
    const mid=depth/2;
    part(.095,1.55,mid,.09,1.52,3.68,steel);
    part(.15,1.55,mid,.02,1.44,3.6,enamel);
    part(.18,.81,mid,.16,.04,3.6,steel);
    stop(room.x+mid,plan.y+.79,room.z+.155,3.68,1.52,.21);
  }
  function meeting(room) {
    const {chair,table,span,depth}=frame(room);
    // Fit a smaller meeting configuration than the posted event limit.
    // Leave both ends clear of the north end of the 183 doorway.
    const pitch=room.id==='183'?.72:.84;
    const count=room.id==='183'?5:Math.floor((span-2.6)/pitch);
    table(span/2,depth/2,count*pitch,1.18);
    for(let i=0;i<count;i++) for(const dir of [-1,1])
      chair(span/2+(i-(count-1)/2)*pitch,depth/2-dir*.89,dir);
  }

  // Wet wall opposite the entrance. Leave the front aisle continuous and
  // return the open stall leaves against the side panels.
  function restroom(room,reverse) {
    const {part,block,span,depth}=frame(room,reverse);
    const single=['290','464','592'].includes(room.id);
    const back=depth-.11;
    part(span/2,1.06,back,span-.2,2.12,.055,0xd2dfda,'tile');
    part(span/2,2.14,back,span-.2,.05,.06,0x557572,'tile');
    const basins=span>10?4:span>4.8?2:1;
    const wash=Math.min(span*.46,basins*.94+.2);
    for(let i=0;i<basins;i++) {
      const u=.11+(i+.5)*wash/basins;
      part(u,1.49,back-.05,.65,.87,.05,steel);
      part(u,1.49,back-.082,.6,.82,.02,0xb1c8cd);
      part(u,.62,back-.24,.09,.33,.09,steel);
      part(u,.49,back-.13,.09,.09,.26,steel);
      part(u,.76,back-.3,.61,.12,.49,enamel);
      part(u,.824,back-.34,.43,.012,.29,0xabc2c1);
      for(const side of [-1,1]) part(u+side*.266,.835,back-.3,.08,.05,.5,enamel);
      part(u,.9,back-.12,.045,.16,.045,steel);
      part(u,.975,back-.18,.045,.04,.16,steel);
      block(u,back-.3,.61,.5,.86);
    }
    const start=wash+.25, available=span-start-.13;
    const count=single?1:Math.max(1,Math.floor(available/1.38));
    const bay=available/count;
    for(let i=0;i<count;i++) {
      const a=start+i*bay,u=a+bay/2;
      if(!single) {
        part(a,.997,back-.81,.045,1.69,1.62,0x71918f);
        part(a,1,back-1.58,.075,2,.075,steel);
        part(a+.049,.997,back-1.15,.043,1.69,.88,0x587978);
        part(a+.09,1.02,back-.8,.052,.095,.12,steel);
        block(a+.025,back-.81,.1,1.62,1.99);
      }
      part(u,.2,back-.32,.33,.4,.49,enamel);
      part(u,.405,back-.43,.41,.09,.55,enamel);
      part(u,.454,back-.45,.26,.012,.36,0x96aeaf);
      part(u,.69,back-.12,.055,.62,.055,steel);
      part(u,.92,back-.12,.19,.075,.09,steel);
      block(u,back-.38,.41,.67,.46);
    }
  }

  // BEP p26. Bench and file layouts inferred from the shop and lab
  // designations. Keep cross passages and both ends of the bays open.
  function eastWork(room) {
    const {part,block,chair,table,span,depth}=frame(room);
    const mid=span/2;
    function desk(u,v,n=1,dir=1) {
      table(u,v,n*.88+.38,.8);
      for(let i=0;i<n;i++){
        const a=u+(i-(n-1)/2)*.88;
        chair(a,v-dir*.76,dir);
        part(a,.79,v+dir*.12,.32,.04,.24,charcoal);
        part(a,.95,v+dir*.17,.044,.31,.04,steel);
        part(a,1.14,v+dir*.17,.54,.33,.052,charcoal);
        part(a,1.14,v+dir*.14,.506,.292,.012,0x3c5359);
        part(a,.785,v-dir*.19,.4,.03,.15,steel);
        block(a,v+dir*.165,.54,.07,1.305);
      }
    }
    function files(u,v,width,dir=1){
      part(u,.35,v,width,.70,.44,0x62716c);
      part(u,.721,v,width+.02,.042,.46,0xb18b61,'oak');
      const n=Math.ceil(width/.8);
      for(let i=0;i<n;i++)for(const y of [.21,.51]){
        const a=u-width/2+(i+.5)*width/n;
        part(a,y,v+dir*.23,width/n-.018,.282,.02,0x81918b);
        part(a,y+.05,v+dir*.26,.17,.026,.04,steel);
      }
      block(u,v+dir*.025,width+.02,.51,.742);
    }
    function bench(u,v,width) {
      table(u,v,width,1.06);
      for(const side of [-1,1]){
        const a=u+side*(width/2-.33);
        part(a,.42,v,.43,.58,.86,0x546466);
        for(const dir of [-1,1]){
          part(a,.43,v+dir*.44,.39,.49,.02,0x788887);
          part(a,.59,v+dir*.47,.18,.025,.04,steel);
        }
      }
      for(const dir of [-1,1])chair(u,v-dir*.86,dir);
    }
    switch(room.id){
      case '455': files(span-.47,1.08,.7); break;
      case '455A': desk(.94,.68,1,-1); break;
      case '455B': desk(mid,depth-1.32,2); break;
      case '453': case '451': desk(.85,depth/2); break;
      case '451A': files(mid,depth-.36,span-.44,-1); break;
      case '449': case '447':
        desk(mid,depth-1.45,2);
        files(.56,1.42,.8);
        break;
      case '445': bench(mid,3.54,3.1); break;
      case '445A': files(.57,.76,.8,-1); break;
      case '439': bench(mid,2.63,1.94); break;
      case '439A': desk(span-1.04,depth-.78); break;
      case '435': bench(mid,depth/2,3.18); break;
      case '435B': case '435A': files(mid,depth-.37,span-1.65,-1); break;
      case '427': desk(mid,depth-1.27,2); break;
      case '425': desk(.87,depth/2); break;
    }
  }

  for(const room of plan.rooms) {
    if(plan.id==='4'&&room.kind==='room')eastWork(room);
    // portal() records but does not return its tuple. Reconnect the
    // existing singleDoor hinge to the exact east jamb before Hall binds.
    if(room.id==='464'&&!plan.singleDoor){
      plan.singleDoor=plan.doors.find(([x,z,w,d])=>!w&&d>0&&
        Math.abs(x-room.x)<.001&&z-d/2>=room.z&&z+d/2<=room.z+room.d);
    }
    switch(room.id) {
      case '141': classroom(room,[6,6,6],5,.56); break;
      case '145': classroom(room,[4,7,4],5,.61); break;
      case '165': classroom(room,[3,4],4,.69); break;
      case '241': classroom(room,[4],4,.77); break;
      case '265': case '325': classroom(room,[5,5],4,.71); break;
      case '365': teachingLab(room); break;
      case '355': study355(room); break;
      case '575': classroom(room,[6],6,.74); break;
      case '183': case '220': case '369': meeting(room); break;
      case '196': case '290': case '390': case '490': case '592': case 'Women':
        restroom(room,false); break;
      case '146': case '258': case '366': case '464': case '560':
        restroom(room,true); break;
    }
  }
}
