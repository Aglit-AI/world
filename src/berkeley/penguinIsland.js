import * as T from 'three';

// SF Zoo Penguin Island. OpenFreeMap 56959983 pool, 289421382 island.
// https://www.sfzoo.org/animals-exhibits/a-to-z/magellanic-penguin/
// https://www.sfzoodocents.org/notebook/StudyGuides/Enrichment_WellnessStudyGuide.pdf
// Local axes along and across the pool. Numbers and nest layout estimated.
// Pairs at burrow mouths and loose groups at the water's edge.
const shore=[
  [-11.6,.54,1.4],[-10.7,.83,-.9],[-8.4,.33,2.3],[-7.7,1.18,.6],
  [-5.5,.85,-.3],[-2.4,1.15,1.9],[-1.65,1.36,-1.4],[.27,.64,.1],
  [2.32,1.48,-.7],[4.3,.5,-1.8],[5.1,1.36,.13],[7.9,.75,1.5],
  [8.78,1.05,-1.1],[11.35,.41,.62]
];
const center=frame=>frame.position(37.732469,-122.501817);
const c=.9606,s=.2779;
export function penguinMask(frame,line,left,top,right,bottom){
  const [x,z]=center(frame);
  if(x<left-32||x>right+32||z<top-16||z>bottom+16)return;
  line([[-30,-6.6],[30,-6.6],[30,6.6],[-30,6.6]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]),0);
}

// Captive birds stay out of regional wildlife records.
export function penguinIsland(frame,ground,root){
  let mesh,last=-1;
  const pose=new T.Object3D(),tint=new T.Color();
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
    mesh=null;last=-1;
  }
  function follow(px,pz,time){
    const [x,z]=center(frame);
    if(Math.abs(px-x)>90||Math.abs(pz-z)>90){reset();return}
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({roughness:.8}),512);
      mesh.name='Penguin Island · Magellanic colony';
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      root.add(mesh);
    }
    mesh.visible=true;
    if(time>=last&&time-last<.05)return;
    last=time;
    let n=0;
    function ell(a,h,b,w,r,d,yaw,color,lean=0,roll=0){
      pose.position.set(a,h,b);pose.rotation.set(lean,yaw,roll,'YXZ');pose.scale.set(w,r,d);
      pose.updateMatrix();mesh.setMatrixAt(n,pose.matrix);mesh.setColorAt(n++,tint.set(color));
    }
    for(let i=-3;i<=3;i++){
      const u=i*3.3,v=-.56+.23*Math.sin(i*4);
      const a=x+c*u+s*v,b=z-s*u+c*v,h=ground(a,b);
      ell(a,h-.03,b,1.44,.59,.88,.282,i%2?'#998674':'#ad9982');
      ell(a+.16,h+.14,b+.58,.41,.32,.24,.282,'#393335');
      for(let j=0;j<5;j++){
        const q=j*Math.PI/4,w=.48*Math.cos(q);
        ell(a+.18+c*w,h+.1+.39*Math.sin(q),b+.64-s*w,.19,.14,.18,.282,j%2?'#bfae94':'#958875');
      }
    }
    const black='#17212c',white='#faf5e6';
    for(let i=0;i<19;i++){
      const swim=i>=14,t=time*(.92+i%3*.12)+i*2.4;
      const phase=time*.19+i*1.25664;
      const u=swim?19*Math.sin(phase):shore[i][0];
      const v=swim?4.15*Math.cos(phase):shore[i][1];
      const a=x+c*u+s*v,b=z-s*u+c*v;
      const yaw=.282+(swim?Math.atan2(19*Math.cos(phase),-4.15*Math.sin(phase)):shore[i][2]);
      const h=ground(a,b)+(swim?.095+.017*Math.sin(t*3):.345);
      const lean=swim?1.38:.1+.045*Math.cos(t),co=Math.cos(yaw),si=Math.sin(yaw);
      function shape(side,lift,forward,w,r,d,color,roll=0){
        const f=forward*Math.cos(lean)+lift*Math.sin(lean);
        ell(a+co*side+si*f,h+lift*Math.cos(lean)-forward*Math.sin(lean),b-si*side+co*f,w,r,d,yaw,color,lean,roll);
      }
      shape(0,0,0,.153,.294,.173,black);
      shape(0,-.025,.074,.128,.239,.122,white);
      shape(0,.092,.075,.14,.039,.126,black);
      for(const j of [-1,1]){
        shape(j*.158,.003,-.015,.036,.188,.068,black,j*(swim?1+.43*Math.sin(t*4):.29));
        if(!swim)shape(j*.075,-.302,.095,.059,.027,.093,'#685452');
      }
      const bow=!swim&&i%4===2?.5+.5*Math.sin(t):0;
      const head=h+(swim?.123:.269-.10*bow),f=swim?.288:.063+.077*bow,turn=yaw+.31*Math.sin(t);
      function face(side,up,out,w,r,d,color){
        ell(a+si*f+side*Math.cos(turn)+out*Math.sin(turn),head+up,b+co*f-side*Math.sin(turn)+out*Math.cos(turn),w,r,d,turn,color);
      }
      face(0,0,0,.114,.132,.126,black);
      face(0,-.055,0,.117,.043,.13,white);
      face(0,.015,.018,.116,.094,.124,black);
      face(0,-.001,.167,.035,.029,.081,'#312a2a');
      for(const j of [-1,1]){
        face(j*.094,.005,-.04,.021,.067,.034,white);
        face(j*.092,.049,.012,.022,.021,.073,white);
        face(j*.091,.025,.076,.017,.019,.022,'#dc9380');
        face(j*.097,.026,.081,.015,.013,.014,'#101116');
      }
    }
    mesh.count=n;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
