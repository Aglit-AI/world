// DataSF 188158–63, 190021–26, 197326. Fitted, illustrative dimensions.
// Each species shares three meshes. Instance yaw exposes different profiles.
export function thirdParts(T,id){
  const palm=id==='Mediterranean fan palm',oak=id==='Southern live oak';
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const at=([x,y,z],a,r,h,w=0)=>[x+r*Math.cos(a)-w*Math.sin(a),y+h,z+r*Math.sin(a)+w*Math.cos(a)];
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const jitter=i=>Math.sin(i*71.33+Math.sin(i*12.91)*32.18);
  function shape(level){
    const p=[],rgb=[],color=new T.Color();
    function tri(a,b,c,t,shade=1){
      p.push(...a,...b,...c);
      color.set(t).multiplyScalar(shade);
      for(const f of [.79,.96,1.06])rgb.push(color.r*f,color.g*f,color.b*f);
    }
    // Uneven tapered rings make old leaf scars, peeling plates and fissures.
    function limb(a,b,r,s,seed,stem=false){
      const axis=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize();
      const u=new T.Vector3(0,0,1);
      if(Math.abs(axis.z)>.9)u.set(1,0,0);
      u.cross(axis).normalize();
      const v=new T.Vector3().crossVectors(axis,u);
      const n=stem?[11,7,5][level]:[6,4,3][level],steps=stem?[8,4,1][level]:1;
      const bark=palm?['#674532','#956640','#785234']:oak?['#675d50','#473d36','#807565']:['#ae5333','#cb7750','#d69364'];
      let prev;
      for(let k=0;k<=steps;k++){
        const t=k/steps,o=mix(a,b,t),ring=[];
        for(let i=0;i<n;i++){
          const f=i*6.283185/n+.065*jitter(k+i);
          const w=(r+(s-r)*t)*(1+.07*jitter(i+seed)+(palm&&k%2?.11:0));
          ring.push(o.map((x,j)=>x+w*(Math.cos(f)*u.getComponent(j)+Math.sin(f)*v.getComponent(j))));
        }
        if(prev)for(let i=0;i<n;i++){
          const j=(i+1)%n,shade=.82+.19*jitter(i+seed);
          const tint=bark[Math.floor(1.48+1.45*jitter(seed+i+(palm?k:k*.07)))];
          tri(prev[i],ring[i],ring[j],tint,shade);
          tri(prev[i],ring[j],prev[j],tint,shade+.07);
        }
        prev=ring;
      }
    }
    const base=[0,-.16,0];
    if(palm){
      for(let k=0;k<3;k++){
        const dir=[.34,2.7,4.62][k],height=[2.74,1.86,.93][k];
        let start=base;
        for(let j=1;j<=3;j++){
          const t=j/3,end=at(base,dir,[.19,.62,.39][k]*Math.sin(t*1.64),height*t,.09*Math.sin(t*4));
          limb(start,end,(k?.095:.15)+.012*j,(k?.095:.15)+.012*(j+1),k*9+j,true);
          start=end;
        }
        const count=[24,15,9][level]-k*2;
        for(let i=0;i<count;i++){
          const key=i+53*k,a=i*2.4+dir+.25*jitter(key),age=(i+.35)/count;
          const tilt=1.44-2.15*age+.19*jitter(key+8),size=(.75+.18*jitter(key+5))*(k===2?.79:1);
          const joint=at(start,a,size*Math.cos(tilt),size*Math.sin(tilt));
          const tint=age>.90?'#aa9257':age>.65?'#557955':age<.2?'#91ad66':'#729978';
          const arc=.58+age*.92+.15*jitter(key+12);
          const fan=(b,t,w=0)=>at(joint,a,t*size*Math.cos(b)*Math.cos(tilt),
            t*size*Math.cos(b)*Math.sin(tilt)-age*.34*t*t+.08*Math.sin(b*4)+w,t*size*Math.sin(b));
          tri(at(start,a,0,0,-.037),joint,at(start,a,0,0,.037),'#82844d');
          const n=[22,12,7][level];
          for(let j=0;j<n;j++){
            const step=arc*2/n,b=j*step-arc,l=1.08+.15*jitter(j+key);
            const ridge=fan(b+.48*step,l,.025),shade=.94+.17*jitter(j*3+key);
            tri(joint,fan(b,l*.89),ridge,tint,shade);
            tri(joint,ridge,fan(b+.94*step,l*.92),tint,shade*.77);
          }
        }
      }
    }else{
      const fork=at(base,1.1,oak?.11:.19,oak?1.93:2.06);
      const knee=at(base,oak?.37:2.12,.09,.87);
      limb(base,knee,oak?.108:.185,oak?.096:.154,2,true);
      limb(knee,fork,oak?.096:.154,oak?.085:.142,3,true);
      for(let i=0;i<8;i++){
        const a=i*2.4+.34*jitter(i),k=i/8;
        const root=mix(knee,fork,.68+.32*k);
        const elbow=at(root,a,(oak?1.18:.52)*(1-k)+.14,.34+k*1.74,.19*jitter(i+4));
        const bend=at(mix(root,elbow,.49),a,.04,.13,.16*jitter(i+11));
        limb(root,bend,.083,.068,i);
        limb(bend,elbow,.068,.048,i+3);
        for(let j=0;j<3;j++){
          const seed=i*3+j,dir=a+.62*(j-1)+.27*jitter(seed);
          const tip=at(elbow,dir,(oak?1.14:.65)*(1-k)+.27,.56+k*(oak?.51:1.52)+.34*jitter(seed+8));
          const joint=at(mix(elbow,tip,.58),dir,.14,.12,.15*jitter(seed+3));
          limb(elbow,joint,.047,.034,seed);
          limb(joint,tip,.034,.014,seed+1);
          const count=[11,7,5][level],size=(oak?1.04:.86)+.18*jitter(seed+42);
          for(let q=0;q<count;q++){
            const key=seed*31+q,b=q*2.4+dir,h=jitter(key+4)*.62;
            const end=at(tip,b,size*(.64+.18*jitter(key)),size*h);
            const tone=oak?['#33543e','#577445','#718654']:['#295941','#447854','#76a067'];
            const tint=tone[(q+i)%3],w=[.29,.41,.49][level]*size;
            // Folded inner foliage carries mass behind individual terminal leaves.
            for(const sign of [-1,1]){
              const mid=at(mix(tip,end,.6),b,0,.16,w*sign);
              tri(tip,mid,end,tint,.88+.18*jitter(key+17));
            }
            if(level===2)continue;
            const leaves=level?3:8;
            for(let m=0;m<leaves;m++){
              const t=.36+.62*m/leaves,axis=b+(m%2?1:-1)*(.51+.6*jitter(key+m));
              const stem=mix(tip,end,t),length=(oak?.19:.23)+.05*jitter(m+key);
              const apex=at(stem,axis,length,.095*jitter(key+m+2));
              const mid=at(stem,axis,length*.57,.044);
              for(const sign of [-1,1]){
                const edge=at(mid,axis,0,-.027,sign*length*(oak?.29:.22));
                tri(stem,edge,mid,tint,1.1);
                tri(mid,edge,apex,tint,1.18);
              }
            }
            if(!oak&&!level&&q===2&&i%2===0){
              for(let m=0;m<6;m++){
                const fruit=at(end,b,0,-.045*m,.065*Math.sin(m*3));
                tri(at(fruit,b,0,.045),at(fruit,b,0,-.034,.035),at(fruit,b,0,-.034,-.035),m<3?'#f3c1b1':'#dc622e');
              }
            }
          }
        }
      }
    }
    let r=0,h=0;
    for(let i=0;i<p.length;i+=3){r=Math.max(r,Math.hypot(p[i],p[i+2]));h=Math.max(h,p[i+1])}
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    const width=(palm?2.85:oak?3.37:3.27)/r;
    geo.scale(width,(palm?4.2:oak?5.8:9.18)/h,width);
    geo.computeVertexNormals();
    return geo;
  }
  return [{slot:'ThirdEvergreen',leaves:true,material,lods:[0,1,2].map(shape)}];
}
export function thirdFigure(T,id,width,rise){
  const [{material,lods}]=thirdParts(T,id);
  const obj=new T.Mesh(lods[0],material);
  obj.scale.set(width,rise,width);
  return {obj,free(){for(const geo of lods)geo.dispose();material.dispose()}};
}
