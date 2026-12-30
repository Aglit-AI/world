import * as T from 'three';
import {handmade} from './handmade.js';

// Original study of the Doe north transom. Dimensions and finish estimated
// from Berkeley's Doe-Entrance.jpg and Inspire's Athena portrait.
export function doeAthena(parent){
  const positions=[],normals=[],colors=[],indices=[];
  const dark=0x203d3b,mid=0x426961,rim=0x65887a,high=0x87a391;
  function add(g,tint){
    const n=positions.length/3,c=new T.Color(tint);
    positions.push(...g.attributes.position.array);
    normals.push(...g.attributes.normal.array);
    for(let i=n;i<positions.length/3;i++)colors.push(c.r,c.g,c.b);
    for(const i of g.index.array)indices.push(n+i);
    g.dispose();
  }
  const bar=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
  const bud=(x,y,z,a,b,d,c,r=0,m=8)=>add(new T.SphereGeometry(1,m,m/2+1)
    .scale(a,b,d).rotateZ(r).translate(x,y,z),c);
  const stem=(points,r,c)=>add(new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),points.length*3,r,6),c);
  bar(0,0,0,2.36,.94,.052,dark);
  // Close the reveal down to the stone sill at 2.915 m.
  bar(0,-.491,-.008,2.36,.052,.046,mid);
  for(const s of [-1,1]){
    for(const [inset,size,z,c] of [[0,.057,.035,mid],[.065,.015,.046,rim],[.13,.036,.034,mid]]){
      bar(0,s*(.47-inset-size/2),z,2.36-inset*2,size,.046,c);
      bar(s*(1.18-inset-size/2),0,z,size,.94-inset*2-size*2,.046,c);
    }
    for(let i=-14;i<=14;i++)bud(i*.075,s*.372,.04,.019,.019,.02,rim);
    for(const t of [-1,1]){
      const curve=[[.23,-.15],[.44,-.17],[.75,.24],[.97,.11],[.92,-.07],[.81,.01],[.86,.06]];
      stem(curve.map(([x,y])=>[s*x,t*y,.065]),.021,mid);
      for(let i=0;i<5;i++)bud(s*(.46+i*.057),t*(i*.076-.14),.065,.037,.098,.032,
        i%2?mid:rim,s*t*(i%2?-1.24:.08));
    }
  }
  bud(0,0,.065,.345,.345,.048,dark,0,24);
  add(new T.TorusGeometry(.305,.035,8,40).translate(0,0,.102),mid);
  for(const s of [-1,1])for(let i=0;i<15;i++){
    const a=.11+i*.205;
    bud(s*.307*Math.sin(a),-.307*Math.cos(a),.136,.074,.031,.022,i%2?mid:rim,s*(a+.37));
  }
  bud(0,-.183,.129,.157,.05,.073,mid);
  bud(0,-.105,.16,.063,.082,.055,mid);
  bud(0,-.02,.17,.113,.148,.102,rim,0,24);
  bud(0,-.091,.182,.079,.072,.075,rim,0,16);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)bud(s*(.088+i*.009),.039-i*.039,.177,.032,.049,.049,mid,s*.53);
    bud(s*.048,.001,.262,.039,.019,.008,mid);
    bud(s*.048,-.004,.267,.027,.011,.008,high);
    stem([[s*.013,.012,.267],[s*.045,.027,.268],[s*.087,.019,.244]],.009,rim);
    stem([[0,-.094,.262],[s*.013,-.09,.261],[s*.035,-.095,.249]],.005,mid);
  }
  bud(0,-.032,.269,.015,.045,.021,high);
  bud(0,-.059,.276,.021,.013,.019,rim);
  bud(0,-.103,.253,.03,.009,.009,high);
  // Peaked helmet brim, ridged cap and swept crest.
  bud(0,.148,.159,.15,.121,.107,mid,0,24);
  for(const s of [-1,1]){
    stem([[0,.121,.264],[s*.06,.097,.264],[s*.124,.051,.223],[s*.155,.152,.16]],.013,high);
    for(let i=1;i<=3;i++)stem([[s*.034*i,.126-.012*i,.26-.01*i],
      [s*.03*i,.19,.26-.012*i],[s*.018*i,.242,.214]],.006,rim);
  }
  stem([[0,.13,.264],[0,.248,.254],[0,.329,.195],[0,.337,.125]],.03,rim);
  bud(0,.327,.154,.064,.044,.084,mid);
  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',positions],['normal',normals],['color',colors]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(indices);
  const panel=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.67,metalness:.24}));
  panel.name='berkeley-doe-athena';
  panel.userData={...handmade,id:panel.name,glass:false,lightSource:false,estimated:true,trainingEligible:false};
  parent.add(panel);
  return panel;
}
