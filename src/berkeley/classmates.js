// Local students join the same pedestrian and dialogue systems as the
// clubs. The two Alexes have different IDs and answer to the same name.
export function classmates(student,circuit,routes,discCourt){
  // Follow a surveyed sidewalk in each direction with a half-turn at
  // the ends. The two lanes keep groups from walking through each other.
  function sidewalk(path){
    const side=(p,i,s)=>{
      const [x,z]=p,[a,b]=path[Math.max(0,i-1)],[u,v]=path[Math.min(i+1,path.length-1)];
      const d=s*.46/(Math.hypot(u-a,v-b)||1);
      return [x+(v-b)*d,z-(u-a)*d];
    };
    return circuit([...path.map((p,i)=>side(p,i,1)),...path.map((p,i)=>side(p,i,-1)).reverse()]);
  }
  const gate=sidewalk([[-158,144],[-153,169],[-147.6,202],[-142.4,232.8]]);
  const library=sidewalk([[-190,-47.4],[-159,-56.6],[-128,-65.5],[-113,-69.8]]);
  const sproul=sidewalk([[-137,262.7],[-183.4,270.2],[-216.3,275.5],[-236,279]]);
  const grove=sidewalk([[-483,114],[-491,109],[-504.5,76.3],[-507.7,47.9],[-511.6,36.6]]);
  const creek=sidewalk([[-312,85],[-296,60],[-300,35],[-318,9],[-339,-1],[-355,-15]]);
  const east=sidewalk([[152,107],[140,109],[118,107],[107,109],[89,105],[83,98],[76,82]]);
  const north=sidewalk([[203,-109],[182,-104],[156,-96],[139,-91]]);
  const {south,west,glade,green}=routes;
  // Eye, hair, clothing and personal details are authored independently.
  const roster=[
    ['Andrea',creek,36,'F',1.7,'#da9468','#462534','#623427','#406b97','ponytail','satchel','I saw a crayfish under the bridge. It put both claws up like this.'],
    ['Jeremy',north,52,'M',1.76,'#ebad79','#251d29','#634122','#91513b','spiky','backpack','I’m writing a puzzle for my friends. They’re still stuck on last week’s.'],
    ['Justin',green,79,'M',1.8,'#dfa170','#2c2130','#543532','#3a6c62','short','satchel','That runner just lapped me again. Good thing I’m walking.'],
    ['Kathy',glade,207,'G',1.64,'#f6cba2','#28263a','#653c28','#a3455c','long','backpack','I promised I’d keep score. They didn’t say what counts as a point.'],
    ['Serena',south,13,'F',1.69,'#efc09e','#211e32','#774439','#547eac','long','satchel','I’m trying to sketch the tower from all four sides.'],
    ['Olivia',glade,59,'G',1.61,'#f1c8a8','#402539','#69412c','#a74454','ponytail','backpack','My picnic blanket keeps becoming a goalpost.'],
    ['Lana',library,37,'F',1.72,'#dca078','#272238','#704331','#397d76','bun','satchel','I know a window seat where you can watch the whole lawn.'],
    ['Tiffany',gate,27,'S',1.65,'#f0be99','#402834','#693c36','#71579e','short','backpack','I’m saving the last doughnut for my lab partner.'],
    ['Riley',discCourt,3,'G',1.66,'#ebba97','#282038','#764b31','#388694','messy',null,'Hannah always cuts toward Doe when I fake a forehand. Watch this!'],
    ['Joseph',west,8,'M',1.78,'#dca16d','#221f34','#6b3d2f','#2b5584','short','backpack','I’m rehearsing my presentation on the walk to class.'],
    ['Toby',glade,143,'M',1.72,'#efb685','#783b2c','#533632','#1c529a','messy','backpack','I’m taking a breather after that last set.'],
    ['Mina',sproul,41,'F',1.78,'#d8946e','#34293c','#663b2b','#23807a','ponytail','satchel','We’re taking the long way to dance practice.'],
    ['Sebasina',south,84,'S',1.64,'#f1be9c','#322133','#744623','#ad426b','long','backpack','I’m hunting for a spot to read in the sun.'],
    ['Sebastian',glade,56.3,'M',1.81,'#e4aa78','#232033','#643c32','#206467','spiky','glasses','Cynthia says it’s a casual ride. She’s already lapped the running club.',null,-1],
    ['Cynthia',glade,55,'F',1.7,'#efc5aa','#3c2530','#543323','#505a9c','bun','satchel','One more lap of the Glade, then Sebastian owes me a doughnut.',null,1],
    ['Carmel',glade,10,'F',1.68,'#96583d','#27182a','#503323','#af5447','curly','satchel','I’ve got next throw if they need a fourth.'],
    ['Shiv',green,4,'M',1.83,'#83472e','#241a2c','#523022','#4c5879','messy','backpack','One lap before class. Two if the band’s out.'],
    ['Alex',sproul,130,'M',1.77,'#bd784f','#39232a','#61362a','#953f43','curly','satchel','I’m the Alex with the sketchbook. The other Alex takes photos.','sketchbook'],
    ['Alex',south,68,'M',1.72,'#e9ad82','#1c1b2b','#5a382a','#2d638b','short','backpack','I’m trying to get a photo of the band as it turns the corner.','photography']
  ];
  for(const [name,route,delay,base,height,skin,color,eye,top,style,extra,line,key,bike] of roster){
    if(route===discCourt){
      student(name,'Ultimate Frisbee · Memorial Glade','disc',...discCourt[delay],0,top,style,[],[line],delay,
        {base,height,skin,color,eye,search:name+' · Ultimate Frisbee',place:'Memorial Glade, UC Berkeley'});
      continue;
    }
    if(bike){
      student(name,'Glade cycling club','cycle',0,0,0,top,style,[extra],[line],delay,
        {route,base,height,skin,color,eye,bike,search:name+' · Cycling at Memorial Glade',place:'Memorial Glade, UC Berkeley'});
      continue;
    }
    student(name,'Berkeley student','walk',0,0,0,top,style,[extra],[line],delay,
      {route,base,height,skin,color,eye,key,search:key?name+' · '+key:name});
  }
  // Bagel Street Cafe (OSM node 10969667019), east side of Telegraph.
  // From Durant toward Channing the road runs (16.02,99.46). The painted
  // walk spans 5.25–6.95 m from its centerline. Approach from the north.
  const cafeApproach=[-88.418,525.615];
  student('Zea','Southside','meet',-87.299,528.534,-.248,'#983e5d','bun',['satchel'],
    ['Elliot says we can split one bagel. He means two halves each.'],0,
    {base:'F',approach:cafeApproach,search:'Zea · Bagel Street Cafe',place:'Bagel Street Cafe · Telegraph Ave'});
  student('Elliot','Southside','meet',-87.696,530.097,2.893,'#285f72','messy',['backpack'],
    ['Bagel Street Café first. Then a lap of the food court on Durant, just in case.'],0,
    {base:'M',approach:cafeApproach,search:'Elliot · Bagel Street Cafe',place:'Bagel Street Cafe · Telegraph Ave'});
  student('Mike',"La Val's Pizza",'meet',-238.2,-385.2,-2.84,'#355188','messy',['backpack'],
    ["We fixed the bug. Now we’re trying to figure out who ordered pineapple.", "Save a slice for Fliex and Vikas. They’re still up at Soda."],0,
    {base:'M',skin:'#f0bb90',color:'#281f30',eye:'#653722',search:"Mike · La Val's Pizza",place:"La Val's Pizza",approach:[-238.9,-389]});
  const soda=[
    ['Fliex',-80.1,-365.3,-1.42,'#486a51','#dca277','short','Mike owes me a coffee for every missing bracket.'],
    ['Vikas',-81.2,-367.4,-.05,'#924632','#975535','curly','I found the missing bracket. It was on the whiteboard.']
  ];
  for(const [name,x,z,yaw,top,skin,style,line] of soda)
    student(name,'Soda Hall','meet',x,z,yaw,top,style,['backpack'],[line],0,
      {base:'M',skin,color:'#281f30',eye:'#653722',search:name+' · Soda Hall'});
  const walks=[
    [grove,'Robin','Sasha','Ian'],[creek,'Cam','Malik','Elise'],[east,'Ana','Jamie','Priya'],
    [north,'Chris','Leah','Sam'],[sproul,'Jordan','Maya'],[gate,'Nell','Owen']
  ];
  const lines=[
    'I picked the scenic route. I should have picked the shorter one.',
    'I’m counting how many squirrels I pass on my way to class.',
    'I’m meeting my roommate for lunch. Neither of us packed lunch.',
    'Any chance you’ve seen a notebook with a little star on it?',
    'I like this walk best when the paths are quiet.',
    'I’m waiting for a friend. We agreed on a tree and forgot which one.',
    'One more lecture and I’m off to the library.',
    'I’ve been carrying this umbrella for a week. Still dry.',
    'If I can make it back in ten minutes I’ll have time for tea.',
    'I’m reading my notes out loud. It helps me remember.',
    'I left my bike near class. I walked halfway home before I remembered.',
    'I swear I can hear the band all the way out here.',
    'My friend drew me a map. It’s mostly pictures of pastries.',
    'I’m looking for a patch of sunlight and a bench.',
    'I only signed up for one club. So why do I have four meetings?',
    'I’m about to find out how far a paper plane can fly.'
  ];
  let i=0;
  for(const [route,...names] of walks)names.forEach((name,j)=>{
    student(name,'Berkeley student','walk',0,0,0,['#8b5344','#264578','#396657','#855395','#c27033'][i%5],
      ['short','long','spiky','ponytail'][i%4],[i%2?'satchel':'backpack'],[lines[i]],15+j*38+i%7,
      {route,base:['M','F','M','G','S'][i%5]});
    i++;
  });
}
