// Historic EECS drawings. Rectangle bounds are in source pixels.
// Keep these reference excerpts separate from collision and routing.
export function addSodaPlans(plans,p){
 const axis=p.entrances[0].v;
 for(const level of [1,2,3,4,5,6,7]){
  const lower=level<3,scale=p.width/(lower?660:490);
  const [col,row]=[[272,420],[272,438],[276,249],[275,264],[275,272],[279,271],[279,265]][level-1];
  const rooms=[],features=[];
  function room(name,l,t,r,b,kind='room'){
   const x=p.cx+(t-row)*scale,z=axis+(col-r)*scale,w=(b-t)*scale,d=(r-l)*scale;
   rooms.push({name,x,z,w,d,kind,estimated:true});
   if(['stairs','elevator','restroom'].includes(kind))
    features.push({id:'soda-'+level+'-'+features.length,kind,name,x:x+w/2,z:z+d/2,estimated:true,planOnly:true,to:[]});
  }
  function rowOfRooms(names,cuts,t,b){
   names.split(' ').forEach((name,i)=>room(name,cuts[i],t,cuts[i+1],b));
  }
  if(lower){
   room('East stair',244,609,289,667,'stairs');
   room('Elevators',257,393,290,482,'elevator');
   if(level===1){
    room('187A',58,8,136,128);room('187',58,128,136,196);
    room('190B',170,8,293,128);room('183',58,205,229,342);
    room('191',58,342,229,582);room('179',58,583,243,669);
    room('180',230,205,253,578,'hall');
    room('182',254,295,290,343,'restroom');room('178',254,487,290,535,'restroom');
   }else{
    room('287',58,8,188,117);room('290',213,8,290,195);
    room('288',213,203,290,318);room('293',101,205,157,250);
    room('279',58,299,188,435);room('275',58,438,188,574);
    room('271',58,593,241,666);room('280',189,35,212,592,'hall');
    room('282',218,335,254,422,'restroom');room('276',218,482,254,551,'restroom');
   }
  }else{
   const y=row-265,x=col-275;
   if(level>3)room('West stair',195+x,25+y,246+x,92+y,'stairs');
   room('East stair',195+x,437+y,246+x,504+y,'stairs');
   room('Elevators',207+x,222+y,250+x,307+y,'elevator');
   if(level>=5){
    room('Central hall',251+x,119+y,300+x,411+y,'hall');
    room('West corridor',77,94+y,level===5?536:level===6?485:422,119+y,'hall');
    room('East corridor',77,411+y,level===5?536:level===6?485:422,437+y,'hall');
    room('South corridor',76,119+y,99,411+y,'hall');
   }
   if(level===3){
    rowOfRooms('311 313 315 317 319 321 323 325',[308,398,442,485,528,569,612,683,730],5,76);
    room('320',416,122,514,191);room('330',542,166,633,283);
    room('304',351,312,410,388,'restroom');
   }else if(level===4){
    rowOfRooms('411 413 415 417 419 421',[249,302,352,404,455,505,638],23,93);
    room('410',338,119,402,259);room('420',403,119,547,209);
    room('430',548,119,637,207);room('434',548,208,637,319);room('438',548,320,637,410);
    room('404',303,120,335,207,'restroom');room('402',303,310,335,409,'restroom');
   }else if(level===5){
    rowOfRooms('587 593 595',[6,102,142,194],31,101);
    rowOfRooms('511 513 515 521 523',[251,302,351,403,472,548],31,101);
    rowOfRooms('573 567 565',[6,102,143,194],445,513);
    rowOfRooms('551 547 545 543 541',[251,302,351,403,455,548],445,513);
    room('505',103,230,193,319);room('514',342,128,412,228);
    room('530',360,229,445,320);room('540',301,355,411,414);
    room('512',303,128,336,225,'restroom');room('502',303,319,336,353,'restroom');
   }else if(level===6){
    rowOfRooms('611 617 621',[255,308,363,488],29,98);
    rowOfRooms('651 643 639',[255,308,363,488],444,511);
    room('606',308,238,391,314);room('625',348,124,392,221);
    room('631',417,270,488,313);room('633',417,314,488,405);
    room('608',309,125,344,169,'restroom');room('604',309,345,344,416,'restroom');
   }else{
    rowOfRooms('711 717 721',[255,308,363,425],23,92);
    rowOfRooms('751 745 741',[255,308,363,425],438,506);
    for(const [i,name] of ['727','729','731','733'].entries())room(name,354,172+i*46,424,218+i*46);
    room('702',169,200,204,251,'restroom');room('704',169,279,204,331,'restroom');
   }
  }
  const live=plans.find(f=>f.id===String(level));
  if(live){
   live.rooms.push(...rooms);live.features.push(...features);live.floorOrder=level;
  }else plans.push({building:'cal-soda',id:String(level),revision:3,floorOrder:level,
   y:plans[0].y+(level-3)*p.floorSpacing,floorLabel:'L'+level+' · Historical map only',
   source:'https://people.eecs.berkeley.edu/~sequin/soda/f'+level+'.flpl.gif',
   estimated:true,excerpt:true,trainingEligible:false,rooms,features,doors:[],windows:[],furniture:[]});
 }
}
