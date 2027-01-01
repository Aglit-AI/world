// Delaware, OSM merged footprints and heights. Openings, colors, planting and paving inferred.
const lots=[["2e1f10b8-8e9c-45ac-9650-b21ece2394b0",[[679,837],[663,842],[665,852],[668,851],[674,874],[672,874],[672,876],[661,877],[662,879],[656,880],[655,878],[654,879],[647,848],[645,849],[637,815],[671,806]],5.499495029449463],["a9b4ea3c-392b-4c54-b6aa-7a28bb359553",[[680,818],[681,818],[679,813],[689,810],[690,816],[701,813],[711,853],[689,858],[682,829],[679,829],[677,820]],6.129150390625],["790dcfa0-fcd2-47ec-bf64-bb766d0d9acd",[[735,816],[738,828],[736,829],[739,845],[722,849],[716,821]],6.473318099975586],["5329e237-ace7-49bb-9b63-296cd7296446",[[754,803],[763,801],[765,803],[772,834],[755,839],[747,807],[754,805]],5.2334113121032715],["fce755b3-a1ce-4344-99f4-9a7b96dc4bfc",[[804,819],[811,817],[816,836],[803,839],[803,837],[783,842],[777,820],[803,814]],5.2542643547058105],["81c46574-24b3-4c7f-8b43-157be0ab945c",[[682,932],[691,930],[698,960],[682,963],[677,939],[684,937]],4.800000190734863],["0c78560a-4e19-4013-87d7-68715ab57c2e",[[713,924],[732,920],[734,929],[736,928],[738,938],[736,938],[739,950],[730,952],[730,955],[721,957],[718,942],[715,943],[713,934],[715,933]],6.728151798248291],["397504cc-20ce-4beb-adbc-2c23a638be24",[[760,920],[764,919],[766,928],[762,928],[766,942],[748,946],[741,917],[759,913]],6.44936990737915],["efff2997-db5a-4e01-8c30-218987cd262b",[[775,907],[786,905],[787,908],[794,906],[796,915],[794,916],[795,924],[797,933],[800,932],[802,940],[778,946],[776,938],[779,938],[776,928],[774,921],[771,921],[769,913],[775,911]],5.3602776527404785],["5faa7f8b-bbe7-4901-8f47-8c5b8a747e2d",[[807,899],[824,895],[825,898],[827,897],[828,901],[826,902],[831,923],[833,922],[834,926],[832,927],[833,930],[816,934],[816,932],[812,933],[811,928],[814,927],[809,905],[806,906],[805,902],[808,901]],3.8195173740386963]];
export function apply(data,frame,key,i,j){
  if(i!==2626||j!==6327)return;
  const unit=frame.span/4096, point=([x,z])=>[(i-frame.ox)*frame.span+x*unit,(j-frame.oz)*frame.span+z*unit];
  const cells=[...data.cells.values()];
  const houses=cells.flatMap(c=>c.houses.map(h=>[c,h]));
  for(const [n,[id,ring]] of lots.entries()){
    const rim=ring.map(point);
    const matches=houses.filter(([,h])=>h.rim?.length===1&&h.rim[0].length===rim.length&&rim.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-x,b-z)<.001)));
    if(matches.length!==1||cells.some(c=>c.sites.some(s=>s.id===id)))continue;
    const [cell,h]=matches[0];
    if(h.authored||h.protected||h.locked||h.name||h.detailTier<3||h.coverageTier<3||h.owner||h.claimed||h.reserved||h.handmade||h.edited||h.model||h.reviewedShell||h.part||h.hidden||h.tiered||h.plan||h.draw||h.styleInfo?.spec||h.entryId||h.campusArt)continue;
    const side=n<5?1:-1;
    const edges=rim.map(([x,z],k)=>{
      const [a,b]=rim[(k+1)%rim.length],w=Math.hypot(a-x,b-z);
      return {x:(x+a)/2,z:(z+b)/2,w,yaw:Math.atan2(z-b,a-x),score:side*((z+b)+.255*(x+a))/2+w*.16};
    }).filter(e=>e.w>2.7&&Math.abs(Math.sin(e.yaw-.25))<.32).sort((a,b)=>b.score-a.score);
    if(!edges.length)continue;
    const {x,z,w,yaw}=edges[0],ang=Math.cos(yaw)<0?yaw+Math.PI:yaw;
    cell.sites.push({id,type:'delawarefront',kind:'monument',x,z,draw(site,ground,{box}){
      if(!cell.houses.includes(h)||h.authored||h.protected||h.locked)return;
      const c=Math.cos(ang),s=Math.sin(ang),base=ground(x,z);
      function trim(t,y,out,width,height,depth,color){
        box(x+t*c+side*s*out,base+y,z-t*s+side*c*out,width,height,depth,ang,color);
      }
      // July 2024 Street View, facing 340 and 165 degrees, and Airbus aerial.
      // Dimensions are approximations. Keep the original shell and collision rim.
      const paint=['#757578','#965f50','#444451','#53596a','#bc6853',
        '#818591','#91977d','#674636','#716267','#ece3d5'][n];
      const roof=['#918987','#888895','#434559','#878991','#976666',
        '#626779','#575c6c','#634b49','#bd8068','#c1bec0'][n];
      const white='#f0e9dc', glass='#334356';
      const hip=[2,3,6,7].includes(n);
      const depth=[0,17,13,15,0,0,14,13,0,14][n];
      if(hip){
        // Narrow courses step back from all four eaves toward the ridge.
        // Seat the eave on the shell even where the existing cap is recessed.
        trim(0,h.height-.32,-depth/2,w+.06,.88,depth,paint);
        trim(0,h.height+.12,-depth/2,w+.65,.32,depth+.68,white);
        for(let k=0;k<18;k++){
          const inset=k*w/18;
          trim(0,h.height+.34+k*.09,-depth/2,w+.74-inset,.105,depth+.76-inset,roof);
        }
        if(n===3||n===7){
          trim(0,h.height+.77,-1.55,2.65,1.05,2.35,paint);
          for(const t of [-.53,.53]){
            trim(t,h.height+.88,-.34,.94,.68,.12,white);
            trim(t,h.height+.88,-.26,.79,.53,.06,glass);
          }
          trim(0,h.height+1.37,-1.43,3.04,.16,2.8,roof);
        }
      }else{
        trim(0,h.height,-.08,w,.26,.56,roof);
        if(depth)trim(0,h.height+.16,-depth/2,w,.14,depth,roof);
      }
      // Panel banks on the flat rear wing and apartment roof.
      if(n===0||n===1){
        for(const [px,pz] of (n===0?[[656,818],[664,816]]:[[692,823],[697,841]])){
          const [X,Z]=point([px,pz]);
          for(let k=-1;k<=1;k++)box(X+k*c*1.08,base+h.height+.36,Z-k*s*1.08,1.02,.14,3.45,ang,'#364663');
        }
      }
      const bays=Math.max(2,Math.floor(w/1.9)),pitch=w/bays,door=n===3?bays-1:n===1?0:n%2?0:bays-1;
      function windowTrim(t,y,b,height){
        trim(t,y,.28,b,height,.13,white);
        trim(t,y,.37,b-.14,height-.14,.07,glass);
        trim(t,y+.14,.42,b-.1,.055,.05,white);
        trim(t,y-height/2,.38,b+.1,.09,.29,white);
      }
      if([1,3,4,6,7,8].includes(n)){
        trim(0,h.height/2,.095,w,h.height,.28,n===1?'#ad998a':n===4?white:paint);
        if(n===1){
          trim(.15*w,3,.26,w*.44,5.7,.15,paint);
          for(let k=0;k<22;k++)trim(.15*w,.34+k*.25,.36,w*.44,.038,.06,'#c39178');
          for(const y of [1.45,4.85])windowTrim(-.27*w,y,1.88,.8);
        }else if(n===8){
          for(const t of [-w/4,w/4]){
            trim(t,1.13,.3,w*.44,2.26,.18,'#c9bbb0');
            windowTrim(t,3.84,1.06,1.45);
          }
        }else if(n===3){
          trim(w*.29,2.7,.25,w*.37,3.3,.1,'#272532');
          for(const [t,b] of [[-2.92,.82],[-1.45,1.88],[-.04,.77]])windowTrim(t,2.95,b,1.95);
          trim(w*.46,2.58,.54,.42,3.65,.68,paint);
          trim(0,4.43,.68,w+.5,.24,1.6,white);
        }else if(n===6){
          for(const t of [-.46,0,.46])trim(t*w,3.99,.97,.18,2.85,.2,white);
          for(const y of [2.51,3.39,5.37])trim(0,y,.98,w,.14,.22,white);
          for(let k=-16;k<=16;k++)trim(k*w/35,2.95,.98,.06,.85,.08,white);
          for(const t of [-2,2])windowTrim(t,4.2,1.32,1.77);
        }else for(const t of [-w*.3,w*.3])windowTrim(t,2.56,1.22,1.47);
      }
      // Continuous public paving in the measured street frame.
      const [ax,az]=point([626,912]), angle=Math.atan(.257);
      const ex=Math.cos(angle),ez=-Math.sin(angle);
      const offset=(x-ax)*ex+(z-az)*ez;
      const dist=side*((x-ax)*ez-(z-az)*ex);
      const paving=(u,v,width,depth,color,rise=.025)=>{
        const X=ax+u*ex+v*ez,Z=az+u*ez-v*ex;
        box(X,ground(X,Z)+rise/2,Z,width,rise,depth,angle,color);
      };
      const length=228*unit;
      const start=7+(length-14)*(n%5)/5,step=(length-14)/60;
      for(let k=0;k<12;k++){
        const u=start+(k+.5)*step;
        paving(u,side*7.6,step+.01,1.95,'#cbbfae');
        paving(u,side*6.57,step+.01,.15,'#a69f92',.06);
      }
      // Red apron at the paired garages, narrow garden walks elsewhere.
      const t=n===8?0:(door+.5)*pitch-w/2;
      const entry=offset+t*(c*ex-s*ez);
      const reach=dist+side*t*(c*ez+s*ex)-8.55;
      const count=Math.ceil(reach/1.25);
      for(let k=0;k<count;k++)
        paving(entry,side*(8.55+(k+.5)*reach/count),n===8?w:1.25,reach/count+.04,n===8?'#ac6355':'#b7ad9b');
      if([1,2,3,6,7].includes(n)&&reach>1.8){
        const garden=offset+(t>0?-1:1)*w*.24;
        for(let k=-2;k<=2;k++)
          paving(garden+.52*k,side*(9.55+.16*Math.abs(k)),.58,.72,k%2?'#798052':'#566637',n===7?1.18-.16*Math.abs(k):.48);
        if(n===2||n===3)paving(garden,9.08,w*.45,.11,'#755540',1.14);
      }
      if(n===0||n===4)for(let k=0;k<8;k++)
        paving(n%5?length-7:7,k*1.64-5.74,1.95,.47,'#e6e1d5',.02);
    }});
  }
}
