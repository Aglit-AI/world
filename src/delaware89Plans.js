const lots=[{"id": "2e1f10b8-8e9c-45ac-9650-b21ece2394b0", "ring": [[679, 837], [663, 842], [665, 852], [668, 851], [674, 874], [672, 874], [672, 876], [661, 877], [662, 879], [656, 880], [655, 878], [654, 879], [647, 848], [645, 849], [637, 815], [671, 806]], "height": 5.499495029449463, "side": 1, "ang": 0.1651486774146269, "origin": [659.0, 879.5], "t": 0.7168501616268408, "fit": null}, {"id": "a9b4ea3c-392b-4c54-b6aa-7a28bb359553", "ring": [[680, 818], [681, 818], [679, 813], [689, 810], [690, 816], [701, 813], [711, 853], [689, 858], [682, 829], [679, 829], [677, 820]], "height": 6.129150390625, "side": 1, "ang": 0.22347660114063306, "origin": [700.0, 855.5], "t": -4.254087312540596, "fit": [-5.217609140675746, 4.826856452503703, 19.0]}, {"id": "790dcfa0-fcd2-47ec-bf64-bb766d0d9acd", "ring": [[735, 816], [738, 828], [736, 829], [739, 845], [722, 849], [716, 821]], "height": 6.473318099975586, "side": 1, "ang": 0.23109066719589677, "origin": [730.5, 847.0], "t": 3.0872279980263304, "fit": [-3.7693039973684446, 4.016303997368441, 13.25]}, {"id": "5329e237-ace7-49bb-9b63-296cd7296446", "ring": [[754, 803], [763, 801], [765, 803], [772, 834], [755, 839], [747, 807], [754, 805]], "height": 5.2334113121032715, "side": 1, "ang": 0.2860514417173179, "origin": [763.5, 836.5], "t": 3.1324461124743435, "fit": [-3.465772898824244, 4.076594816632459, 15.25]}, {"id": "fce755b3-a1ce-4344-99f4-9a7b96dc4bfc", "ring": [[804, 819], [811, 817], [816, 836], [803, 839], [803, 837], [783, 842], [777, 820], [803, 814]], "height": 5.2542643547058105, "side": 1, "ang": 0.22679884805388584, "origin": [809.5, 837.5], "t": 2.0964101958831707, "fit": [-2.852618757162413, 2.794386286191168, 8.75]}, {"id": "81c46574-24b3-4c7f-8b43-157be0ab945c", "ring": [[682, 932], [691, 930], [698, 960], [682, 963], [677, 939], [684, 937]], "height": 4.800000190734863, "side": -1, "ang": 0.21866894587394195, "origin": [686.5, 931.0], "t": -1.0865181570736462, "fit": [-1.6839941844254491, 2.0730363141472923, 14.25]}, {"id": "0c78560a-4e19-4013-87d7-68715ab57c2e", "ring": [[713, 924], [732, 920], [734, 929], [736, 928], [738, 938], [736, 938], [739, 950], [730, 952], [730, 955], [721, 957], [718, 942], [715, 943], [713, 934], [715, 933]], "height": 6.728151798248291, "side": -1, "ang": 0.20749622643520266, "origin": [722.5, 922.0], "t": 3.432333345970548, "fit": [-3.938045402356326, 4.476444461294064, 14.25]}, {"id": "397504cc-20ce-4beb-adbc-2c23a638be24", "ring": [[760, 920], [764, 919], [766, 928], [762, 928], [766, 942], [748, 946], [741, 917], [759, 913]], "height": 6.44936990737915, "side": -1, "ang": 0.21866894587394195, "origin": [750.0, 915.0], "t": -3.2595544712209383, "fit": [-4.014254446476403, 4.010421297218432, 13.75]}, {"id": "efff2997-db5a-4e01-8c30-218987cd262b", "ring": [[775, 907], [786, 905], [787, 908], [794, 906], [796, 915], [794, 916], [795, 924], [797, 933], [800, 932], [802, 940], [778, 946], [776, 938], [779, 938], [776, 928], [774, 921], [771, 921], [769, 913], [775, 911]], "height": 5.3602776527404785, "side": -1, "ang": 0.17985349979247828, "origin": [780.5, 906.0], "t": 0, "fit": [-2.535193603391814, 2.535193603391814, 17.75]}, {"id": "5faa7f8b-bbe7-4901-8f47-8c5b8a747e2d", "ring": [[807, 899], [824, 895], [825, 898], [827, 897], [828, 901], [826, 902], [831, 923], [833, 922], [834, 926], [832, 927], [833, 930], [816, 934], [816, 932], [812, 933], [811, 928], [814, 927], [809, 905], [806, 906], [805, 902], [808, 901]], "height": 3.8195173740386963, "side": -1, "ang": 0.23109066719589708, "origin": [815.5, 897.0], "t": -3.0872279980263304, "fit": [-3.7663824237705095, 4.016303997368441, 16.0]}];
// EFTO-4215. Plan-only estimates, never a travel destination.
// Tile 14/2626/6327, exterior snapshot from delaware89_2626_6327.js.
// Origin at frontage midpoint. x along street, z inward, metres.
const unit=40075016.686*Math.cos(37.871106*Math.PI/180)/2**26;
export function project({origin:[a,b],ang,side},x,z){
 const c=Math.cos(ang),s=Math.sin(ang);
 return [a+(x*c-side*z*s)/unit,b+(-x*s-side*z*c)/unit];
}
export const sites=lots.map((lot,n)=>{
 const {id:building,height,t}=lot;
 const [l,r,d]=lot.fit??[-1.32,1.03,14];
 const w=r-l,mid=(l+r)/2,split=mid+(t>mid?1:-1)*Math.max(0,w*.15-(n===0?.35:0));
 const count=height>=6||n===8?2:1;
 const plans=Array.from({length:count},(_,i)=>{
  const rooms=[],doors=[],features=[];
  function room(name,x,z,w,d,kind='room'){
   rooms.push({name,x,z,w,d,kind,estimated:true,planOnly:true});
  }
  function mark(kind,name,x,z,to=[]){
   features.push({id:kind,kind,name,x,z,to,estimated:true,planOnly:true,tile:project(lot,x,z)});
  }
  const front=Math.min(4,d*.28), back=d-3;
  room(i?'Landing':n===8?'Garage bay':'Entry',l,0,w,front);
  if(!i){
   mark('exit','Delaware St',t,0);
   doors.push([t,0,.9,0]);
  }
  const right=t>mid, hall=right?split:l, hw=right?r-split:split-l;
  const x=right?l:split, rw=w-hw;
  room('Hall',hall,front,hw,d-front,'passage');
  room(i?'Upper room':'Common room',x,front,rw,back-front);
  room('WC',x,back,rw,3);
  doors.push([hall+hw/2,front,1,0],[split,front+1,0,.95],[split,back+1,0,.9]);
  mark('restroom','WC',x+rw/2,back+1.5);
  if(count===2)mark('stairs',i?'Down':'Up',mid,front/2,[i?'1':'2']);
  return {building,id:String(i+1),revision:1,y:i*height/count,estimated:true,planOnly:true,
   trainingEligible:false,rooms,doors,features,links:[],source:'Inferred from exterior only'};
 });
 return {...lot,plans,name:'Delaware '+(n<5?'N':'S')+(1+n%5)+' · inferred',outline:true};
});