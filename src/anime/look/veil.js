// =============================================================================
// Lumenreach — anime/look/veil.js
// Soft painted edges for the see-through effect shapes of fx.js (burst shells, light pillars, beams), so a big spell glows around
// the hero instead of covering the hero with a flat slab of colour.
//   veil(mat)           patches a MeshBasicMaterial; call once, when the pooled mesh is made
//   mat.userData.veil   { value }: 0 = hollow (bright rim, drifting brush streaks, nearly clear middle), 1 = glow (bright middle, soft edge)
// =============================================================================
const TIME = { value: 0 };
const VERT = 'varying vec3 vVeilN, vVeilV, vVeilO;\n', FRAG = VERT + 'uniform float uVeil, uVeilT;\n';
const BODY = `
  { float f = abs( dot( normalize( vVeilN ), normalize( vVeilV ) ) ), a = atan( vVeilO.x, vVeilO.z );
    float s = sin( a * 5. + 1.7 * sin( vVeilO.y * 5. - uVeilT * 5. ) ) * .5 + .5, s2 = sin( a * 11. - vVeilO.y * 7. + uVeilT * 7. ) * .5 + .5;
    float rim = pow( 1. - f, 1.8 ), hollow = .1 + .75 * rim + .3 * smoothstep( .62, .9, s * .6 + s2 * .4 ) * ( .35 + rim );
    float glow = f * f * ( 3. - 2. * f ); glow *= glow * .8;
    diffuseColor.a *= mix( min( hollow, 1. ), glow, uVeil ); }
`;
export function veil(mat) {
  const u = { value: 0 }; mat.userData.veil = u;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uVeil = u; sh.uniforms.uVeilT = TIME;
    sh.vertexShader = VERT + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vVeilN = normalMatrix * normal; vVeilV = - mvPosition.xyz; vVeilO = position;');
    sh.fragmentShader = FRAG + sh.fragmentShader.replace('#include <opaque_fragment>', BODY + '#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'veil';
  mat.onBeforeRender = () => { TIME.value = (performance.now() / 1000) % 600; };
  return mat;
}
