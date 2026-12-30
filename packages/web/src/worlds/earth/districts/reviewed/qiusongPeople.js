// Qiusong Hall, 127 Jianshe Road. Fictional guides. Names, walks and jobs
// are original. Historical references were consulted 28 December 2026.
// https://www.sohu.com/a/984158625_121106832
// https://www.ezhejiang.gov.cn/2021-11/02/c_676550.htm
// https://wxnews.zjol.com.cn/ch104/system/2014/11/24/018724564.shtml
// https://you.ctrip.com/sight/huzhou68/56956.html
// https://epmap.zjol.com.cn/jsb0523/201901/t20190107_9182405.shtml
import {lots} from './qiusongLots.js';
import {G,C} from '../../../../core.js';
import {NPCS,DIALOGUES} from '../../../dwamptopia/content/data.js';
import {retireVisitor} from '../residents.js';
import {dressStudent} from '../studentLooks.js';
// School history https://www.sohu.com/a/251133327_726577
const stories=[
 ['Meilin','Hall guide','Look up at the three stones above the door. Read from right to left.','Qiusong Hall was Wang Lümo’s home. He settled in Huzhou in 1920 and wrote poetry here.'],
 ['Jian','Woodworker','The shadows change before the room does. Watch the lattice as you walk.','Light passes through the open fretwork. The carved panels below the upstairs windows are solid.'],
 ['Lan','Tea host','Do you know pingtan? It’s storytelling with singing and instruments.','Wang Lümo wrote for that tradition. The house has hosted tea and storytelling gatherings too.'],
 ['Wen','Bookseller','Some visitors recognize the house before they know its name.','In the 2023 drama Hou Lang, Qiusong Hall played the part of a clinic.'],
 ['Fang','Brush maker','Try writing a hairline, then press down and draw a broad stroke.','Here in Huzhou, making a traditional writing brush can involve more than a hundred steps.'],
 ['Bo','Garden walker','Look out for the two pavilions joined along the lake.','Lianhuazhuang is associated with the painter and calligrapher Zhao Mengfu. He and Guan Daosheng were both artists.'],
 ['Qin','Teacher','The school entrance is just across Jianshe Road.','The Dongfeng school traces its history to 1909. The school group formed in 2018.'],
 ['Rui','Arborist','Can you pick out the camphor trees? Their broad crowns shade the path. A fallen leaf still carries their scent.','There are mature rows on nearby Lianhuazhuang Road. Look for the forked trunks.'],
 ['Shu','Textile seller','Yishang Street means Clothing Street. People used to come here for secondhand garments.','There were shops for wedding goods and silver, too. I like imagining all the competing sales calls.'],
 ['Wei','Gallery attendant','Zhao Mengfu was a painter and calligrapher of the Yuan dynasty.','The memorial gallery recalls his studio, Songxue Zhai. Look at the different weights of each brush line.'],
 ['Min','Art student','A brush is a good souvenir, but don’t let it dry full of ink.','The writing brush is one of the Four Treasures of the Study, along with paper, ink and inkstone.'],
 ['Jun','Photographer','I like the view from the crossing. You can see how the roofs step up.','The white plaster and dark roof tiles are a familiar pairing in Jiangnan. Look for the same contrast at Qiusong Hall.']
];
stories.push(
 ['Yu','Baker','I keep the small cakes by the window. They’re easier to spot from the lane.','Take a seat if you’re tired. The road west takes you back to Qiusong Hall.'],
 ['Zhen','Cloth merchant','Hold the cloth up to the window. See the light between the threads?','The old clothing trade gave Yishang Street its name. Today I’m showing the difference between a plain weave and a twill.'],
 ['Nan','Walker','This stretch runs between the old market and Jianshe Road.','I follow the water to get my bearings. Look for the next bridge before you turn into a lane.'],
 ['Ting','Calligraphy student','Guan Daosheng painted bamboo. Her husband Zhao Mengfu was also an artist.','I like practicing the leaves with just one brushstroke apiece. Try looking at the bamboo by the hall first.']
);
// https://m.thepaper.cn/newsDetail_forward_34015320
// https://www.sohu.com/a/459848728_120206275
stories.push(
 ['Yan','Park gardener','The old trees here include trident maples, Buddhist pines and camphors. The maples change colour in autumn.','The garden also has soapberry, Chinese honey locust, purple nanmu and Chinese hackberry.'],
 ['Su','Park volunteer','In 2021 three pairs of black swans came from Xishanyang to live in this park.','They had their own keeper and a little fenced area leading to the water. Please give them space and leave feeding to the keeper.']
);
// Local history https://m.thepaper.cn/newsDetail_forward_34015320
// Street trees https://epmap.zjol.com.cn/jsb0523/201901/t20190107_9182405.shtml
stories.push(
 ['Gu','Tree keeper','Look up where the crowns meet. This is one of the streets where Huzhou planted rows of camphor trees.','A 2019 report said many along Lianhuazhuang Road were already over forty years old.'],
 ['Qing','Reader','Qianyuan was once the garden of Lu Xinyuan, a book collector. Imagine coming here to borrow a book.','His library welcomed visiting scholars. The old garden became part of Lianhuazhuang Park.'],
 ['Hai','Walker','At the fork, Qianyuan Road bends around the park. Hengtang Road takes you out toward the ring road.','To reach the hall, take Qianyuan back to Jianshe Road and turn toward the school.'],
 ['Zhu','Potter','Some of the garden rocks look almost weightless because of all the holes through them.','When I make a vase I leave room for a single branch. The space around it is part of the shape.']
);
// https://k.sina.com.cn/article_1428745131_v5528ebab019010i5h.html
stories.push(['Jin','Runner','This is Xingzhi Middle School, near Chaoyin Bridge. The school opened under that name in 2022.','In summer 2026 the school set aside hours for neighbours to exercise. Check the gate notice if you visit in person.']);
const stops=[
 [2.98,11.92,0,0],[ -5.6,11.88,1,2.4],[-14.95,-1.56,2,0,1],[14.92,-1.54,3,0,1],
 [-2.8,2.63,10,0,1],[17,11.6,3,1.4],[-32,11.82,7,4.7],[29.9,23.35,6,2.85],
 [-141,98,4,1.6],[-80,177,5,4.8],[-477,182,9,1.44],[-792,163,8,3],
 [-828,155,8,2.1],[-610,131,11,3],[-349,99,14,1.3],[-218,78,7,2],
 [-92,19,10,3],[58,15.5,11,4],[153,20,7,3],[302,28,10,3],
 [398,50,11,2],[528,98,4,3],[800,191,7,2],[917,236,10,2]
];
// Fixed work stations behind counters. Keep the doorway and central aisle clear.
for(const [i,story] of [[743,12],[578,13],[682,10],[734,12],[500,15]]){
 const [x,z,w,d,a]=lots[i],v=-d/2+(story===15?3.6:.63),u=story===15?-2.3:-.27;
 stops.push([x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),story,0,1]);
}
stops.push([-729,169,14,1.4],[-514,122,11,1.1],[697,167,14,1.5],[-33,172,15,1.9]);
stops.push([-54,177,16,.7],[-41,171,17,.7]);
stops.push([-205,436,18,.78],[-181,513,14,.48],[-358,693,18,.78],
 [-114,535,19,.8],[-26,478,20,1],[27,538,20,.7],[130,580,10,.35],[209,627,11,.32],[-78,516,19,.52]);
for(const [i,story] of [[763,21],[749,19],[760,4],[765,20]]){
 const [x,z,w,d,a]=lots[i],v=.65-d/2;
 stops.push([x-.28*Math.cos(a)+v*Math.sin(a),z+.28*Math.sin(a)+v*Math.cos(a),story,0,1]);
}
stops.push([-258,675,22,1,0,true]);
const given=['Ning','Chao','Fen','Tao','Liang','Hui','Xiu','Yun','Ming','Chen','An','Qiao','Lu','Han','Yan','Hua','Ping','Yue','Le','Zhi','Lin','Dan','Ling','Shan','Yu','Zhen','Song','Xia','Ting','Gao','Hong','Fei','Nuo','Ying','Su','Gu','Shen','Lei','Qing','Hai','Yuqi','Hao','Xue','Lian','Zhu','Tian','Yi','Mo','Jin'];
export function streetLife(S,world,occupied){
 let datum,last=-1;
 const live=new Map(),looks=new Map();
 function drop(id,def){retireVisitor(id,def);live.delete(id)}
 S.addEventListener('removed',()=>{for(const [id,def] of live)drop(id,def)});
 const pose=(x,z,room)=>{
  const [u,v]=world(x,z);
  return [datum[0]+u,datum[1]+Math.min(5.25,Math.max(0,Math.hypot(x,z)-70)*.014)+(room?0:-.115),datum[2]+v];
 };
 function add(id,j,[x,z,index,reach,room,runner]){
  const [first,title,...line]=stories[index],name=j<4||j===8||j===9||j===10||j===11?first:given[j];
  const model=looks.get(id)||{height:1.57+(j*7%24)/100,skin:['#e7ae84','#db9f72','#efbd91','#c9885d'][j%4],
    hair:{style:['bun','short','ponytail','messy','long','short'][j%6],color:j%9===7?'#635752':'#261e1b'},
    outfit:{style:'jacket',top:['#12665f','#3d566e','#a03f31','#456347','#947953','#974d58','#405573'][j%7]},
    extras:room?['glasses']:j%3?['satchel']:['backpack']};
  if(!looks.has(id)){
   dressStudent(id,name,reach?'walk':'meet',model,j,{base:j%2?'M':'F',color:model.hair.color,trim:'#e2c292'});
   looks.set(id,model);
  }
  let phase=j*1.8,walking=false,chat=false,wave=0;
  // Parametrize the inside lane by arc length for uniform stride.
  function lap(t){
   const r=35.13,half=74+Math.PI*r,d=t%(2*half),k=d<half?1:-1,f=d%half;
   const a=Math.max(0,f-74)/r;
   const u=k*(Math.min(37,f-37)+r*Math.sin(a)),v=-k*r*Math.cos(a);
   return [x+.70385*u+.71035*v,z-.71035*u+.70385*v,
    k*Math.cos(a-.79),k*Math.sin(a-.79)];
  }
  const start=runner?pose(...lap(phase).slice(0,2),false):pose(x,z,room);
  const routine={ownDialogue:true,pedestrian:true,move(n){
    if(n.down||!datum)return;
    const p=G.player.pos,dx=p.x-n.x,dz=p.z-n.z,dt=G.time.dt;
    chat=G.dialogue.active&&(G.dialogue.npcId===id||G.dialogue.npc?.id===id);
    const looking=chat||Math.hypot(dx,dz)<3.2;
    if(!looking){
     const next=phase+dt*1.15/Math.max(.9,reach);
     phase=!runner&&reach&&occupied(x+reach*Math.sin(next),z)?Math.PI-phase:next;
    }
    const offset=reach*Math.sin(phase),dir=Math.sign(Math.cos(phase));
    walking=!!reach&&!looking&&(runner||Math.abs(Math.cos(phase))>.23);
    const [px,pz,du,dv]=runner?lap(phase):[x+offset,z,dir,0];
    const [X,Y,Z]=pose(px,pz,room),[u,v]=world(du,dv);
    const face=looking?Math.atan2(dx,dz):reach?Math.atan2(u,v):room?-.75:2.39;
    n.yaw+=Math.atan2(Math.sin(face-n.yaw),Math.cos(face-n.yaw))*Math.min(1,dt*7);
    n.x=n._it.x=X;n.y=n._it.y=Y;n.z=n._it.z=Z;
    n._it.enabled=Math.abs(p.y-Y)<1.45;
    if(n.humanoid){n.humanoid.root.position.set(X,Y,Z);n.humanoid.root.rotation.y=n.yaw}
    if(looking&&!chat&&wave===0)wave=G.time.playSec+1;
   },animate(h,dt){
    const anim=chat?'talk':walking?'walk':wave>G.time.playSec?'wave':'idle';
    if(h.anim!==anim)h.setAnim(anim);
    h.update(dt,walking?1.3/C.SPRINT_SPEED:0);
   }};
  const def={id,name,title,model,x:start[0],y:start[1],z:start[2],yaw:2.39,routine,services:[],
   talk:[{when:null,dialogue:id}],line,barks:[line[0]]};
  NPCS[id]=def;DIALOGUES[id]={lines:line.map(text=>[id,text])};live.set(id,def);
 }
 return (x,z,ref)=>{
  datum=ref;
  if(!datum||G.mode!=='play'||G.time.playSec-last<.45)return;
  last=G.time.playSec;
  stops.forEach((post,j)=>{
   const [u,v,,,inside]=post,id='huzhou_lanes_'+j,dist=Math.hypot(x-u,z-v),def=live.get(id);
   if(def){if(dist>(post[5]?150:80))drop(id,def);return}
   if(dist<(post[5]?120:58)&&!NPCS[id]&&(inside||!occupied(u,v)))add(id,j,post);
  });
 };
}
