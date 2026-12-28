import {t} from '../i18n.js';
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
  const library=sidewalk(routes.doeWalk??[[-190,-55.4],[-159,-64.6],[-128,-73.5],[-113,-77.8]]);
  const sproul=sidewalk([[-137,262.7],[-183.4,270.2],[-216.3,275.5],[-236,279]]);
  const grove=sidewalk([[-483,114],[-491,109],[-504.5,76.3],[-507.7,47.9],[-511.6,36.6]]);
  const creek=sidewalk([[-312,85],[-296,60],[-300,35],[-318,9],[-339,-1],[-355,-15]]);
  const east=sidewalk([[152,107],[140,109],[118,107],[107,109],[89,105],[83,98],[76,82]]);
  const north=sidewalk([[203,-109],[182,-104],[156,-96],[139,-91]]);
  const {south,west,glade,green}=routes;
  // Eye, hair, clothing and personal details are authored independently.
  // East sidewalk of College Ave, Bancroft to the 2727 College frontage.
  // OSM contributors, ways 1305513155, 195430724 and 38059507.
  // South of the mapped footway the curb offset is an estimate.
  const livingWater=sidewalk([
    [294.2,313.6],[292.8,330.9],[292.8,338.2],[297.5,368.1],[304,408.8],
    [306.4,420.8],[320.7,509.2],[336.6,608],[345.6,663],[351.7,706],
    [363.1,851],[373.8,986.5],[382.2,1095.4],[386.6,1153.5],
    [389.5,1190.7],[390.8,1207],[392.6,1211],[398,1212],[405,1212],[412,1212],
    [415.07,1220.6],[418.03,1225.01],[422.4,1225.98],[429.43,1225.25],[440.1,1222.57],[446.89,1220.87],[449.44,1218.69],[448.94,1216.7]
  ]);
  const roster=[
    ['Andrea',creek,36,'F',1.7,'#da9468','#462534','#623427','#406b97','ponytail','satchel',[
      t('cal.walk.andrea.1',"At Dragon Boat practice, Jeremy yelled “one more ten!”"),
      t('cal.walk.andrea.2',"That was three tens ago.")
    ]],
    ['Jeremy',north,52,'M',1.76,'#ebad79','#251d29','#634122','#91513b','spiky','backpack',[
      t('cal.walk.jeremy.1',"Andrea says I can’t count to ten in a dragon boat."),
      t('cal.walk.jeremy.2',"I can. I just keep seeing boats we could pass.")
    ]],
    ['Justin',green,79,'M',1.8,'#dfa170','#2c2130','#543532','#3a6c62','short','satchel',[
      t('cal.walk.justin.1',"Kathy’s still mad I ate part of our organic chemistry model."),
      t('cal.walk.justin.2',"It was a six-carbon ring. I made it a four-carbon ring.")
    ]],
    ['Kathy',glade,207,'G',1.64,'#f6cba2','#28263a','#653c28','#a3455c','long','backpack',[
      t('cal.walk.kathy.1',"Organic chemistry study group is at the Glade today. Bring your model kit."),
      t('cal.walk.kathy.2',"Justin ate two of the carbons last time we used grapes.")
    ]],
    ['Serena',livingWater,0,'F',1.69,'#efc09e','#211e32','#774439','#547eac','long','satchel',[
      t('cal.walk.serena.1',"Olivia and I walk to Living Water together. We leave twenty minutes early."),
      t('cal.walk.serena.2',"You’ll see why the second she spots a dog.")
    ]],
    ['Olivia',livingWater,-1.45,'G',1.61,'#f1c8a8','#402539','#69412c','#a74454','ponytail','backpack',[
      t('cal.walk.olivia.1',"Serena says we could get to Living Water faster if I stopped saying hi to every dog."),
      t('cal.walk.olivia.2',"Okay, but that one remembers me.")
    ]],
    ['Lana',library,37,'F',1.72,'#dca078','#272238','#704331','#397d76','bun','satchel',[
      t('cal.walk.lana.1','I know a window seat where you can watch the whole lawn.'),
      t('cal.walk.lana.2','Inside Doe, look for Morrison Library on the first floor. Bring a paper book.'),
      t('cal.walk.lana.3','A tip I saw on r/berkeley says the armchairs are great for naps. I’m hoping to finish a chapter first.')
    ]],
    ['Tiffany',gate,27,'S',1.65,'#f0be99','#402834','#693c36','#71579e','short','backpack','I’m saving the last doughnut for my lab partner.'],
    ['Riley',discCourt,3,'G',1.66,'#ebba97','#282038','#764b31','#388694','messy',null,'Hannah always cuts toward Doe when I fake a forehand. Watch this!'],
    ['Joseph',west,8,'M',1.78,'#dca16d','#221f34','#6b3d2f','#2b5584','short','backpack','I’m rehearsing my presentation on the walk to class.'],
    ['Toby',glade,143,'M',1.72,'#efb685','#783b2c','#533632','#1c529a','messy','backpack',[
      t('cal.walk.toby.1','I’m taking a breather after that last set.'),
      t('cal.walk.toby.bowl','See how the Glade dips like a bowl? Back in the 1950s, Lawrence Halprin wanted to bring that shape back. There were buildings here then.'),
      t('cal.walk.toby.2','The Main Stacks run under Memorial Glade. Does lying here count as spending the afternoon at the library?')
    ]],
    ['Mina',sproul,41,'F',1.78,'#d8946e','#34293c','#663b2b','#23807a','ponytail','satchel','We’re taking the long way to dance practice.'],
    ['Sebasina',south,84,'S',1.64,'#f1be9c','#322133','#744623','#ad426b','long','backpack','I’m hunting for a spot to read in the sun.'],
    ['Sebastian',glade,56.3,'M',1.81,'#e4aa78','#232033','#643c32','#206467','spiky','glasses','Cynthia says it’s a casual ride. She’s already lapped the running club.',null,-1],
    ['Cynthia',glade,55,'F',1.7,'#efc5aa','#3c2530','#543323','#505a9c','bun','satchel','One more lap of the Glade, then Sebastian owes me a doughnut.',null,1],
    ['Carmel',glade,10,'F',1.68,'#96583d','#27182a','#503323','#af5447','curly','satchel',[
      t('cal.walk.carmel.1',"I finally got chair flips in organic chemistry."),
      t('cal.walk.carmel.2',"Now every time I sit down I hear Kathy going, “Axial or equatorial?”")
    ]],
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
    const church=route===livingWater;
    student(name,church?'Living Water':'Berkeley student','walk',0,0,0,top,style,[extra],
      Array.isArray(line)?line:[line],delay,
      {route,base,height,skin,color,eye,key,search:key?name+' · '+key:name,
        ...(church?{walkClock:routes.churchClock,place:'Living Water · College Ave'}:{})});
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
  student('Mike',"La Val's Pizza",'meet',-238.2,-385.2,-2.84,'#355188','messy',['backpack','kippah'],
    ["We fixed the bug. Now we’re trying to figure out who ordered pineapple.", "Save a slice for Fliex and Vikas. They’re still up at Soda."],0,
    {base:'M',skin:'#f0bb90',color:'#92542d',eye:'#653722',search:"Mike · La Val's Pizza",place:"La Val's Pizza",approach:[-238.9,-389]});
  // Berkeley EECS colloquium, 19 Oct 2016, Soda 306. The course figures
  // describe that term. https://eecs.berkeley.edu/research/colloquium/161019-2/
  const soda=[
    ['Fliex',-80.1,-365.3,-1.42,'#486a51','#dca277','short',[
      t('cal.walk.fliex.1','Mike owes me a coffee for every missing bracket.'),
      t('cal.walk.fliex.2','In 2016, John DeNero gave a talk right here in Soda 306 about teaching CS 61A to nearly 1,600 students.'),
      t('cal.walk.fliex.3','Imagine if Mike had made that bet with the whole class.')
    ]],
    ['Vikas',-81.2,-367.4,-.05,'#924632','#975535','curly',[
      t('cal.walk.vikas.1','I found the missing bracket. It was on the whiteboard.'),
      t('cal.walk.vikas.2','CS 61A had 47 sections back when DeNero gave that talk at Soda. I can barely get three people to agree on a study time.')
    ]]
  ];
  for(const [name,x,z,yaw,top,skin,style,line] of soda)
    student(name,'Soda Hall','meet',x,z,yaw,top,style,['backpack'],line,0,
      {base:'M',skin,color:'#281f30',eye:'#653722',search:name+' · Soda Hall'});
  const walks=[
    [grove,'Robin','Sasha','Ian'],[creek,'Cam','Malik','Elise'],[east,'Ana','Jamie','Priya'],
    [north,'Chris','Leah','Sam'],[sproul,'Jordan','Maya'],[gate,'Nell','Owen']
  ];
  // Original campus banter. Student lore and walking jokes from r/berkeley
  // threads 1kvyffv, 1ldczkt, ml4uis, w8xe2b, 1jc8yvx and 1gydigd.
  // The seal and the hill are superstitions. The Soda quip is a fictional joke.
  const lines=[
    t('cal.walk.shortcut',"I took a shortcut through Dwinelle once. I’d love to tell you where I came out."),
    t('cal.walk.squirrel',"That Berkeley squirrel just walked me halfway to class. Then I finished my burrito."),
    t('cal.walk.time',"My roommate said noon. I heard Berkeley time. Apparently lunch starts at noon."),
    'Any chance you’ve seen a notebook with a little star on it?',
    t('cal.walk.seal',"Do I think stepping on the Cal seal will ruin my grades? No. Am I walking around it? Absolutely."),
    'I’m waiting for a friend. We agreed on a tree and forgot which one.',
    t('cal.walk.falcons',"I opened the Campanile falcon cam for a study break. The chick took a nap. So did I."),
    'I’ve been carrying this umbrella for a week. Still dry.',
    t('cal.walk.hill',"They say rolling down Faculty Glade gets you a 4.0. I got grass in my ears."),
    t('cal.walk.evans',"The stairs by Evans save me two minutes. I spend both of them at the top trying to breathe."),
    t('cal.walk.soda',"You can tell it’s deadline week at Soda. Even the showers are getting extensions."),
    t('cal.walk.axe',"I don’t follow football. Anyway, how many days till we play Stanford for the Axe?"),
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
