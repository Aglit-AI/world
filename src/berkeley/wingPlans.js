// Local X points right when looking out of each library. Interior Z is negative.
// Only the modeled public area is mapped, never the whole survey rectangle.
const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
const mark=(id,kind,name,x,z,to=[])=>({id,kind,name,x,z,to,estimated:true,planOnly:false,outdoors:kind==='exit'});
function floor(slot,id,y,rooms,doors,features,furniture=[]){
 const building='campus-slot-'+slot;
 return {building,id,y,revision:1,estimated:true,trainingEligible:false,rooms,doors,furniture,
  features:features.map(p=>({...p,building,floor:id})),frame:{unit:'m',origin:'public threshold',xScale:1}};
}
const door=[0,0,2.4,0];
export const wingPlans={
 29:[floor(29,'3',0,[room('Passage',-9.5,-3.2,12,3.2,'hall'),room('Café seating',-9.5,-10,5,6.8)],
  [door,[-7,-3.2,4.8,0]],[mark('south','exit','South',0,0)], [[-8.52,-4.65,1.24,.75],[-8.52,-7.65,1.24,.75],[-5.53,-6.35,1.24,.75]])],
 22:[floor(22,'2',0,[room('Koret Lobby',-4,-8.43,8,8.43,'hall')],[door],
  [mark('east','exit','East',0,0),mark('koret','service','Koret',0,-7.8)])],
 11:[floor(11,'3',3.24,[room('Reading area',-5.5,-18,11,8.88),room('',-1.4,-9.12,2.8,6.12,'stairs')],
  [[0,-9.12,2.8,0]],[mark('reading-stair','stairs','Lobby',0,-7,['2'])],
  [-2.94,2.94].flatMap(x=>[-11.5,-15.6].map(z=>[x,z,2.5,1.16]))),
  floor(11,'2',0,[room('East lobby',-1.4,-3,2.8,3,'hall'),room('',-1.4,-9.12,2.8,6.12,'stairs')],
  [door,[0,-3,2.8,0]],[mark('east','exit','East',0,0),mark('reading-stair','stairs','Reading area',0,-6,['3'])])]
};
