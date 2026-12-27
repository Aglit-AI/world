// Illustrative substrate, never an input to chart soundings or species ranges.
// One batch within camera range, anchored to cells rather than the swimmer.
export function outcrops(T,scene,bottom,site,mobile){
  const radius=mobile?23:34,cap=mobile?96:180;
  const stone=new T.Object3D(),color=new T.Color();
  const carbonate=['reef','keys','raja','redsea','maldives','ningaloo'].includes(site.dive);
  const ledges=['kelp','epr','davidson'].includes(site.dive);
  const salt=site.loc[0]*19+(site.loc[1]||0)*11;
  function noise(i,j,s){
    const v=Math.sin(i*127.1+j*311.7+salt+s*79.4)*43758.545;
    return v-Math.floor(v);
  }
  // Keep collision proxies next to the resident batch. No mesh raycasts.
  const stones=[];
  function top(x,z){
    let height=-Infinity;
    for(const rock of stones){
      const dx=x-rock.x,dz=z-rock.z;
      const q=(dx*rock.c+dz*rock.s)**2+((dz*rock.c-dx*rock.s)/.61)**2;
      if(q<rock.r2)height=Math.max(height,rock.y+rock.h*Math.sqrt(1-q/rock.r2));
    }
    return height;
  }
  function blocked(a,b){
    const u=b.x-a.x,v=b.y-a.y,w=b.z-a.z;
    for(const rock of stones){
      if(rock.y+rock.h<Math.min(a.y,b.y))continue;
      const t=Math.max(0,Math.min(1,((rock.x-a.x)*u+(rock.z-a.z)*w)/(u*u+w*w||1)));
      const x=a.x+t*u-rock.x,z=a.z+t*w-rock.z;
      const q=(x*rock.c+z*rock.s)**2+((z*rock.c-x*rock.s)/.61)**2;
      if(q<rock.r2&&a.y+t*v<rock.y+rock.h*Math.sqrt(1-q/rock.r2))return true;
    }
    return false;
  }
  let mesh,lastX,lastZ;
  function clear(){
    stones.length=0;
    if(!mesh)return;
    scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
    mesh=null;lastX=lastZ=undefined;
  }
  function follow(x,z,above){
    if(above>48){clear();return}
    const a=Math.floor(x/4),b=Math.floor(z/4);
    if(lastX===a&&lastZ===b)return;
    lastX=a;lastZ=b;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),
        new T.MeshLambertMaterial({flatShading:true}),cap);
      mesh.frustumCulled=false;scene.add(mesh);
    }
    const n=Math.ceil(radius/5),cx=Math.floor(x/5),cz=Math.floor(z/5);
    stones.length=0;
    let count=0;
    for(let ring=0;ring<=n&&count<cap;ring++)
    for(let i=cx-ring;i<=cx+ring;i++)for(let j=cz-ring;j<=cz+ring;j++){
      if(Math.max(Math.abs(i-cx),Math.abs(j-cz))!==ring)continue;
      const u=(i+noise(i,j,0))*5,v=(j+noise(i,j,1))*5;
      if((u-x)**2+(v-z)**2>radius*radius)continue;
      const d=bottom(u,v);
      if(d<2)continue;
      const slope=Math.hypot(bottom(u+5,v)-bottom(u-5,v),bottom(u,v+5)-bottom(u,v-5))/10;
      const hard=Math.min(1,(ledges?.62:carbonate&&d<35?.46:.08)+slope*2.8);
      if(noise(i,j,2)>.38+hard*.55){
        // Low gravel fans in the gaps share the stone batch and instance cap.
        // These centimetre-scale details never affect walking or chart depth.
        if(ring<=2&&noise(i,j,37)<.55){
          for(let k=0;k<5&&count<cap;k++){
            const px=u+1.6*noise(i,j,41+k)-.8,pz=v+.8*noise(i,j,51+k)-.4;
            const r=.028+.081*noise(i,j,61+k);
            stone.position.set(px,-bottom(px,pz),pz);
            stone.rotation.set(.12,noise(i,j,71+k)*6.28,.07);
            stone.scale.set(r,.37*r,.72*r);stone.updateMatrix();mesh.setMatrixAt(count,stone.matrix);
            color.setHex(d<40?0xbca886:0x657072);
            mesh.setColorAt(count++,color.multiplyScalar(.48+noise(i,j,81+k)));
          }
        }
        continue;
      }
      const ridge=noise(i,j,3)*Math.PI,scale=(.13+hard*1.55)*(.48+noise(i,j,4));
      for(let k=0;k<5&&count<cap;k++){
        const r=scale/(1+k*.68),along=scale*(noise(i,j,5+k)-.5)*3;
        const px=u+Math.cos(ridge)*along,pz=v+Math.sin(ridge)*along+noise(i,j,10+k)-.5;
        const h=Math.min(1.15,r*(.22+.57*noise(i,j,15+k)));
        stone.position.set(px,-bottom(px,pz)-.12*h,pz);
        stones.push({x:px,y:stone.position.y,z:pz,h,r2:r*r,c:Math.cos(ridge),s:Math.sin(ridge)});
        stone.rotation.set(noise(i,j,20+k)*.3,-ridge,noise(i,j,25+k)*.28);
        stone.scale.set(r,h,.61*r);stone.updateMatrix();mesh.setMatrixAt(count,stone.matrix);
        color.setHex(carbonate&&d<35?0xb1a582:ledges?0x495655:0x626665);
        mesh.setColorAt(count++,color.multiplyScalar(.55+.82*noise(i,j,30+k)));
      }
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return Object.assign(follow,{top,blocked});
}
