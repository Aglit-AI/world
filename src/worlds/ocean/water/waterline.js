// Both sides share the live lens. Sample the current surface only within
// a swimmer's length of the waterline, including when reversing direction.
export function waterline(T){
  let phase=0,frame;
  const origin=new T.Vector2();
  function release(){
    if(!frame)return;
    frame.material.uniforms.air.value.dispose();
    frame.geometry.dispose();frame.material.dispose();
    frame=null;
  }
  function capture(renderer){
    const {width,height}=renderer.domElement;
    if(frame){
      const image=frame.material.uniforms.air.value;
      if(image.image.width===width&&image.image.height===height){
        renderer.copyFramebufferToTexture(origin,image);
        return;
      }
      release();
    }
    const air=new T.FramebufferTexture(width,height);
    renderer.copyFramebufferToTexture(origin,air);
    frame=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      transparent:true,depthTest:false,depthWrite:false,
      uniforms:{air:{value:air},amount:{value:0}},
      vertexShader:`varying vec2 v;
        void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`varying vec2 v;uniform sampler2D air;uniform float amount;
        void main(){
          float edge=v.y+.018*sin(v.x*9.+amount*4.)+.009*sin(v.x*21.-amount*6.);
          float cover=smoothstep(-.085,.085,edge-1.24*amount+.12);
          gl_FragColor=vec4(texture2D(air,v).rgb,cover);
        }`
    }));
    frame.frustumCulled=false;
  }
  return {
    prepare(renderer,drawSurface,depth){
      phase=T.MathUtils.smoothstep(depth,0,1.65);
      if(phase===1){release();return;}
      drawSurface(()=>capture(renderer));
    },
    overlay(renderer,camera){
      if(!frame)return;
      frame.material.uniforms.amount.value=phase;
      const clear=renderer.autoClear;
      renderer.autoClear=false;
      try{renderer.render(frame,camera)}finally{renderer.autoClear=clear}
    },
    release
  };
}
