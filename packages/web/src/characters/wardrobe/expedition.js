import * as T from 'three';

// Both rigs use metres relative to the eyes or the backpack centre.
export function equipment(id,add,low=false){
  const ink='#152c43', gold='#ffb739', white='#ecf5ff', blue='#225075', ice='#74e9ee';
  const ball=(x,y,z,a,b,c,color)=>add(new T.SphereGeometry(1,low?10:20,low?6:12).scale(a,b,c),color,x,y,z);
  const band=(y,r,h,color)=>add(new T.CylinderGeometry(r,r,h,16),color,0,y,0);
  const box=(y,z,w,h,d,color)=>add(new T.BoxGeometry(w,h,d),color,0,y,z);
  if(id==='diveMask'){
    ball(0,0,0,.135,.023,.126,ink);
    for(const s of [-1,1]){
      ball(.044*s,0,.091,.057,.047,.029,ink);
      ball(.044*s,0,.099,.051,.041,.026,ice);
      ball(.044*s,0,.105,.046,.036,.023,blue);
      ball(.044*s-.013,.014,.127,.014,.005,.002,white);
    }
    const path=[[0,-.058,.112],[.09,-.08,.114],[.15,-.103,.038],[.122,-.068,-.09],[.067,-.079,-.167],[0,-.084,-.19]];
    add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),12,.009,6),ink,0,0,0);
    ball(0,-.057,.108,.034,.031,.023,ink);
    ball(0,-.057,.125,.022,.021,.011,gold);
  }
  if(id==='orbitHelmet'){
    ball(0,.026,-.018,.168,.18,.177,white);
    ball(0,.017,.081,.156,.133,.13,ink);
    ball(0,.017,.108,.143,.12,.116,gold);
    ball(0,.017,.127,.13,.107,.109,blue);
    ball(-.052,.073,.211,.035,.008,.008,ice);
    for(const s of [-1,1]){
      ball(.154*s,0,-.025,.031,.065,.067,ink);
      ball(.17*s,0,-.025,.021,.045,.05,gold);
    }
    band(-.119,.132,.03,ink);
    band(-.14,.136,.021,white);
  }
  if(id==='airTank'){
    band(0,.064,.314,gold);
    for(const s of [-1,1]){
      ball(0,.157*s,0,.064,.051,.064,gold);
      band(.102*s,.067,.033,ink);
    }
    band(.205,.022,.041,ink);
    ball(0,.224,0,.041,.01,.018,ice);
  }
  if(id==='lifeSupport'){
    box(0,0,.24,.33,.122,white);
    for(const s of [-1,1])ball(s*.114,0,0,.036,.165,.061,blue);
    for(let i=0;i<4;i++)box(.101-i*.03,-.062,.156,.014,.012,ink);
    box(-.091,0,.24,.036,.13,gold);
  }
}
