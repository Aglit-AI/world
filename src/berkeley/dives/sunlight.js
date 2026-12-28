// A sparse set of translucent light curtains. Project world coordinates
// toward the surface so each band stays put as the diver turns.
export function sunlight(T,scene,clock,mobile){
  const geometry=new T.PlaneGeometry(2,2,mobile?48:80,12);
  const material=new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock;
      varying float beam;
      void main(){
        vec3 eye=vec3(position.xy*vec2(16.,12.),-10.);
        vec3 p=cameraPosition+eye*mat3(viewMatrix);
        vec2 surface=p.xz+vec2(-.4,.6)*p.y;
        float u=dot(surface,vec2(.93,.37));
        float wave=sin(u*.92+clock*.21)+.38*sin(u*2.23-clock*.36);
        float narrow=sin(u*3.18+clock*.41);
        float fade=(1.-smoothstep(2.,35.,-p.y))*smoothstep(0.,1.8,-p.y);
        beam=(.105*smoothstep(.15,1.35,wave)+.055*smoothstep(.62,1.,narrow))*fade;
        beam*=1.-smoothstep(.75,1.,max(abs(position.x),abs(position.y)));
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader:`
      varying float beam;
      void main(){gl_FragColor=vec4(.53,.92,1.,beam);}`
  });
  const light=new T.Mesh(geometry,material);
  light.frustumCulled=false;
  scene.add(light);
  return light;
}
