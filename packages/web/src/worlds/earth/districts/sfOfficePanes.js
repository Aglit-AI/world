import {supportGrid} from '../../../mechanics/climb/solids.js';
// Office exterior components, local wall coordinates in metres. Keep glass
// out of the opaque district batch. One draw per elevation and finish.
export function finishBatch({T,parent,night,indexedPanes=false},group,bulbs=false,kind='downlight',color='#ffdcaa'){
  const vertices=[],components=[];
  // Opt in only for planar panes. Keep independent edges and two triangles per ID.
  const indices=indexedPanes&&!bulbs?[]:null;
  function face(id,a,b,c,d){
    if(indices){
      const i=vertices.length/3;
      vertices.push(...a,...b,...c,...d);
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }else vertices.push(...a,...b,...c,...a,...c,...d);
    const feature={id:group+'/'+id,glass:!bulbs,lightSource:bulbs};
    if(bulbs)Object.assign(feature,{kind,scope:'outdoor',control:'dusk',
      group,color,position:a.map((v,i)=>(v+c[i])/2)});
    components.push(feature);
  }
  function mount(){
    if(!vertices.length)return;
    const geo=new T.BufferGeometry();
    if(indices)geo.setIndex(indices);
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    const mat=new T.MeshLambertMaterial(bulbs?
      {color:'#ddd1bb',emissive:color,side:T.DoubleSide}:
      {color:'#a4ccd2',side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false});
    if(bulbs){
      mat.customProgramCacheKey=()=>'sf-office-dusk-1';
      mat.onBeforeCompile=shader=>{
        shader.uniforms.officeDusk=night;
        shader.fragmentShader='uniform float officeDusk;\n'+shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance*=1.6*officeDusk;');
      };
    }else mat.forceSinglePass=true;
    const mesh=new T.Mesh(geo,mat);
    mesh.name=group;
    mesh.userData.components=components;
    geo.addEventListener('dispose',()=>mat.dispose());
    parent.add(mesh);
    return components;
  }
  return {face,mount};
}

// A single grade-following concrete receiver under the entrance soffit.
// Evaluate direct diffuse from each actual lens at the surface vertices.
// The cosine cone and output are estimates. The shared night factor drives
// both this response and the lenses, with no extra scene lights.
export function entrancePaving({T,parent,night,store,offset},p,mid,ground,lamps,walk=null){
  const positions=[],uv=[],indices=[],flux=[],accent=[];
  const pavers=walk?.pavers;
  // Quarter-metre rows give both sides of the L the same vertices at
  // every shared edge, even where the pavement crosses a grade change.
  const cols=walk?Math.ceil(walk.width/.5):48;
  const rows=pavers?Math.round(walk.depth*4):walk?14:17;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const a=walk?walk.start+walk.width*i/cols:(i-cols/2)*.25;
    const d=walk?(walk.inset??0)+walk.depth*j/rows:j*.25;
    const [x,,z]=p(mid+a,0,d),y=ground(x,z)+(pavers ? .088 : .093);
    if(!Number.isFinite(y))return;
    positions.push(x,y,z);
    uv.push(a,d);
    let sum=0,white=0;
    for(const {position:[u,h,v],color} of lamps){
      const rise=h-y,r2=(u-x)**2+(v-z)**2+rise**2;
      if(rise<=0)continue;
      const cosine=rise/Math.sqrt(r2);
      const cone=T.MathUtils.smoothstep(cosine,.71,.97);
      if(color==='#fff4df')white+=14*cone*cosine/r2;
      else sum+=(walk?.output??(walk?48:3.2))*cone*cosine/r2;
    }
    // This slab covers the district ground. Carry the same existing
    // door wash across it without placing a second fixture at the door.
    if(walk&&!pavers)sum+=.55*Math.max(0,1-Math.hypot(a,d-(walk.doorDepth??.55)-1)/3.15);
    flux.push(sum);
    accent.push(white);
    if(i&&j){
      const k=j*(cols+1)+i;
      indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [id,values,size] of [['position',positions,3],['uv',uv,2],['officeFlux',flux,1],['officeAccent',accent,1]])
    geo.setAttribute(id,new T.Float32BufferAttribute(values,size));
  supportGrid(store,offset,geo.attributes.position.array,cols,rows);
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({color:'#bdbab2'});
  mat.customProgramCacheKey=()=>pavers?'sf-office-pavers-2':'sf-office-paving-2';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.officeDusk=night;
    const varying='varying vec4 officeSurface;\n';
    shader.vertexShader='attribute float officeFlux,officeAccent;\n'+varying+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n officeSurface=vec4(uv,officeFlux,officeAccent);');
    shader.fragmentShader='uniform float officeDusk;\n'+varying+shader.fragmentShader.replace(
      '#include <color_fragment>',`
      #include <color_fragment>
      vec2 metres=officeSurface.xy;
      vec2 unitSize=${pavers?'vec2(.61,.203)':'vec2(1.5,1.2)'};
      vec2 joint=abs(fract(metres/unitSize+.5)-.5)*unitSize;
      float grain=fract(sin(dot(floor(metres*110.),vec2(12.9898,78.233)))*43758.5453);
      float aa=max(.002,length(fwidth(metres)));
      float seam=1.-smoothstep(.002,.005+aa,min(joint.x,joint.y));
      diffuseColor.rgb*=1.-.18*seam*(1.-smoothstep(.015,.08,aa))
        +.09*(grain-.5)*(1.-smoothstep(.009,.03,aa));`).replace(
      '#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.4)*officeSurface.z*officeDusk;
      outgoingLight+=diffuseColor.rgb*vec3(1.,.91,.74)*officeSurface.w*officeDusk;
      #include <opaque_fragment>`);
  };
  const mesh=new T.Mesh(geo,mat);
  mesh.name=walk?walk.id:'1515/threshold';
  mesh.userData.components=[{id:mesh.name,glass:false,lightSource:false}];
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
