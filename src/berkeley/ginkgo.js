// Ginkgo biloba. Branch habit and leaf lobes: NC State Extension Plant Toolbox.
// November canopy palette: KCTV footage reported by MITV, 14 Nov 2025.
// A street fan represents a spray of leaves. The guide resolves smaller fans.
export function ginkgo(x,y,z,tri,trunk,tree,detail=false,wood=tri){
  const {spread,rise,phase=0,gold=false}=tree;
  const colors=gold?['#ae7923','#cf9225','#e9b52c','#f6d349','#ffe479']:
    ['#587531','#77932f','#95af3d','#afc942','#cade65'];
  const at=(a,r,h,t=0)=>[x+spread*(r*Math.cos(a)-t*Math.sin(a)),y+h*rise,z+spread*(r*Math.sin(a)+t*Math.cos(a))];
  function limb(a,b,lo,hi,sides){
    const ring=(p,j,w)=>[p[0]+w*spread*Math.cos(j*6.2831853/sides),p[1],p[2]+w*spread*Math.sin(j*6.2831853/sides)];
    for(let i=0;i<sides;i++){
      const tint=['#645444','#856d55','#76624d','#54493f'][i%4];
      wood(ring(a,i,lo),ring(b,i,hi),ring(a,i+1,lo),tint);
      wood(ring(b,i,hi),ring(b,i+1,hi),ring(a,i+1,lo),tint);
    }
  }
  trunk?.(x,y,z,.235*spread,8.85*rise,'Ginkgo','tree');
  limb(at(0,0,-.18),at(0,0,2.25),.30,.204,10);
  limb(at(0,0,2.25),at(0,0,8.48),.204,.036,10);
  for(let i=0;i<23;i++){
    const a=phase+i*2.39996,u=i/23,h=2.27+5.46*u;
    const r=(1.81+.19*Math.sin(7*i))*(1-u*u*.86);
    const tip=h+1.16+.26*Math.sin(4*i)-.45*u;
    const base=at(a,0,h),bend=at(a,r*.64,h+.55),end=at(a,r,tip);
    limb(base,bend,.105,.067,4);limb(bend,end,.067,.025,4);
    const radius=.91-.39*u*u;
    // Uneven shell around each short shoot. Light upper faces, shaded skirt.
    const offset=(b,d,h,t=0)=>[
      end[0]+spread*(d*Math.cos(b)-t*Math.sin(b)),end[1]+rise*h,
      end[2]+spread*(d*Math.sin(b)+t*Math.cos(b))
    ];
    const ring=(j,upper)=>{
      const b=a+j*Math.PI/3+(upper?.32:0);
      return offset(b,radius*(.71+.09*Math.sin(3*b+i)),
        radius*((upper?.52:-.23)+.11*Math.cos(2*b)));
    };
    const top=offset(a,0,.83*radius),bottom=offset(a,0,-.58*radius);
    for(let j=0;j<6;j++){
      const l=ring(j,false),r=ring(j+1,false),u=ring(j,true),v=ring(j+1,true);
      tri(top,v,u,colors[3+(j+i)%2]);
      tri(l,u,r,colors[1+(j+i)%2]);tri(r,u,v,colors[2+(j+i)%2]);
      tri(bottom,l,r,colors[(j+i)%2]);
    }
    const count=detail?96:13;
    for(let j=0;j<count;j++){
      const b=a+j*2.4,v=(j+.5)/count*2-1;
      const d=.85*radius*Math.sqrt(1-v*v),size=(detail?.218:.365)*radius;
      const fan=(t,l)=>offset(b,d+size*l,radius*(.12+.76*v)+size*(l*.33-.31*t*t),size*t);
      const stem=fan(0,-.22),tint=colors[Math.min(4,Math.floor(2.5+v*1.55+(i%3-1)*.55))];
      for(const side of [-1,1]){
        const notch=fan(0,.58),lobe=fan(side*.44,1),edge=fan(side*.87,.63);
        if(side<0){tri(stem,notch,lobe,tint);tri(stem,lobe,edge,tint)}
        else{tri(stem,lobe,notch,tint);tri(stem,edge,lobe,tint)}
        if(detail)tri(stem,edge,fan(side*.9,.34),tint);
      }
    }
  }
}
// Use the same fans and limbs in the street and guide. Split the street
// batches so winter can drop the fans without changing the wood or collider.
export function ginkgoParts(T){
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  const collector=(leaves)=>{
    const pos=[],rgb=[],color=new T.Color();
    function draw(a,b,c,tint){
      pos.push(...a,...b,...c);
      color.set(tint);
      if(leaves)color.setScalar(.3+color.g*.85);
      for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
    }
    function part(){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.computeVertexNormals();
      return {slot:leaves?'Fans':'Wood',leaves,material,lods:[geo,geo,geo]};
    }
    return {draw,part};
  };
  const leaves=collector(true),wood=collector(false);
  ginkgo(0,0,0,leaves.draw,null,{spread:1,rise:1},false,wood.draw);
  return [wood.part(),leaves.part()];
}
export function ginkgoFigure(T,compact=false){
  const pos=[],rgb=[],color=new T.Color();
  ginkgo(0,0,0,(a,b,c,tint)=>{
    pos.push(...a,...b,...c);color.set(tint);
    for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
  },null,{spread:1,rise:1,gold:true},!compact);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.computeVertexNormals();
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  const obj=new T.Mesh(geometry,material);
  obj.name='Ginkgo biloba';obj.userData.illustrative=true;
  return {obj,free(){geometry.dispose();material.dispose()}};
}
