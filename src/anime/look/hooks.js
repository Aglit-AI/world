// =============================================================================
// Lumenreach — look/hooks.js
// Installs the ONE light and ONE air of ART.md into three r160's shader chunks. Import this before anything renders.
// After installLook():
//  - every MeshToonMaterial (toonMat, the beasts) shades with lkShade(albedo, lkAutoShade(albedo), band): no edits needed
//  - every material with fog on (toon, basic, lambert, standard, sprites, points, MToon and its outlines) gets the same air
//  - every shadow lookup uses one cheap, firm, edge-faded filter
// Needs scene.fog set (any Fog; its own numbers are ignored), ONE DirectionalLight, and a linear HalfFloat render target.
// =============================================================================
import * as THREE from 'three';
import { PACK, GLSL, SHADOW, BANDS } from './palette.js';

/** Bind as shader.uniforms.uLK = LOOK in any onBeforeCompile / ShaderMaterial. */
export const LOOK = { value: PACK };
let done = false;
const swap = (chunk, from, to) => { const s = THREE.ShaderChunk[chunk]; if (!s.includes(from)) throw new Error('look/hooks: ' + chunk + ' does not match r160'); THREE.ShaderChunk[chunk] = s.replace(from, to); };

export function installLook({ shadowTaps = 9 } = {}) {
  if (done) return LOOK; done = true;
  const C = THREE.ShaderChunk, F = (n) => Number(n).toFixed(4);

  // ---- uniforms: typed array, so UniformsUtils.clone keeps the reference
  THREE.UniformsLib.fog.uLK = LOOK;                                             // MToon merges UniformsLib.fog
  for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; if (u && u.fogColor) u.uLK = LOOK; }

  // ---- air
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vLkRay;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\n vLkRay = mvPosition.xyz * mat3( viewMatrix );\n#endif';   // v * M = transpose(M) * v
  C.fog_pars_fragment = '#ifdef USE_FOG\n varying vec3 vLkRay;\n' + GLSL.common + '\n#endif';
  C.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb = lkAir( gl_FragColor.rgb, vLkRay, cameraPosition.y + vLkRay.y );\n#endif';

  // ---- toon light: form and cast shade meet on the same authored shade colour
  swap('lights_fragment_begin', 'IncidentLight directLight;', 'IncidentLight directLight;\n#ifndef LK_CAST\n#define LK_CAST directLight.color\n#endif');
  swap('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#ifdef LK_TOON\n lkSun = 1.0; lkCast = 1.0;\n#endif');
  swap('lights_fragment_begin', 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', 'LK_CAST *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]');
  swap('lights_toon_pars_fragment', 'varying vec3 vViewPosition;', 'varying vec3 vViewPosition;\n' + GLSL.common + '\n#define LK_TOON\nfloat lkSun = 0.0;\nfloat lkCast = 1.0;\n#define LK_CAST lkCast');
  const B = BANDS.beast;
  swap('lights_toon_pars_fragment', 'vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;', `if ( lkSun > 0.5 ) {
    float t = lkBand( dot( geometryNormal, directLight.direction ), lkFirm( lkCast ), ${F(B.T)}, ${F(B.W)}, 0.0 );
    reflectedLight.directDiffuse += lkShade( material.diffuseColor, lkAutoShade( material.diffuseColor ), t );
    return;
  }
  vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;`);
  swap('lights_toon_pars_fragment', 'reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', '');   // ambient already lives in the shade colour

  // ---- shadow filter (PCFShadowMap branch): tent over 4 or 9 texels, faded out before the edge of the map
  const a = C.shadowmap_pars_fragment, i0 = a.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), i1 = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if (i0 < 0 || i1 < 0) throw new Error('look/hooks: shadowmap_pars_fragment does not match r160');
  const T = (x, y) => `texture2DCompare( shadowMap, ( b + vec2( ${F(x)}, ${F(y)} ) ) * ts, shadowCoord.z )`;
  const tent = shadowTaps <= 4
    ? `vec2 p = shadowCoord.xy * shadowMapSize - 0.5, q = fract( p ), b = floor( p ) + 0.5;
       shadow = mix( mix( ${T(0, 0)}, ${T(1, 0)}, q.x ), mix( ${T(0, 1)}, ${T(1, 1)}, q.x ), q.y );`
    : `vec2 p = shadowCoord.xy * shadowMapSize, q = fract( p ), b = floor( p ) + 0.5;
       vec3 wx = vec3( 1.0 - q.x, 1.0, q.x ) * 0.5, wy = vec3( 1.0 - q.y, 1.0, q.y ) * 0.5;
       shadow = wy.x * ( wx.x * ${T(-1, -1)} + wx.y * ${T(0, -1)} + wx.z * ${T(1, -1)} )
              + wy.y * ( wx.x * ${T(-1, 0)} + wx.y * ${T(0, 0)} + wx.z * ${T(1, 0)} )
              + wy.z * ( wx.x * ${T(-1, 1)} + wx.y * ${T(0, 1)} + wx.z * ${T(1, 1)} );`;
  C.shadowmap_pars_fragment = a.slice(0, i0) + `#if defined( SHADOWMAP_TYPE_PCF )
    { vec2 ts = 1.0 / shadowMapSize; ${tent}
      vec2 e = abs( shadowCoord.xy - 0.5 );
      shadow = mix( shadow, 1.0, smoothstep( ${F(SHADOW.fadeFrom / SHADOW.box)}, ${F(SHADOW.fadeTo / SHADOW.box)}, max( e.x, e.y ) ) ); }
    ` + a.slice(i1);
  return LOOK;
}
