// =============================================================================
// Lumenreach — look/hooks.js
// Installs the ONE light and ONE air of ART.md into three r160's shader chunks. Import this before anything renders.
// After installLook():
//  - every MeshToonMaterial (toonMat, the beasts) shades with lkShade(albedo, lkAutoShade(albedo), band): no edits needed
//  - every material with fog on (toon, basic, lambert, standard, sprites, points, MToon and its outlines) gets the same air
//  - every shadow lookup uses one soft filter that costs five reads away from an edge, faded out before the map ends
// Needs scene.fog set (any Fog; its own numbers are ignored), ONE DirectionalLight, and a linear HalfFloat render target.
// =============================================================================
import * as THREE from 'three';
import { PACK, GLSL, SHADOW, BANDS } from './palette.js';

/** Bind as shader.uniforms.uLK = LOOK in any onBeforeCompile / ShaderMaterial. */
export const LOOK = { value: PACK };
import { worldStyle, onWorldStyle } from '../../ui/worldStyle.js';
export { worldStyle };
// Three clones ordinary uniforms. The typed array keeps live materials in sync.
const lighting = id => id==='default'?0:id==='anime'?5:id==='clay'?1:id==='storybook'?2:
  ['pastel','watercolor','diorama'].includes(id)?3:4;
export const styleLight = {value:new Float32Array([lighting(worldStyle)])};
onWorldStyle(id=>{styleLight.value[0]=lighting(id);});
let done = false;
const swap = (chunk, from, to) => { const s = THREE.ShaderChunk[chunk]; if (!s.includes(from)) throw new Error('look/hooks: ' + chunk + ' does not match r160'); THREE.ShaderChunk[chunk] = s.replace(from, to); };

export function installLook() {
  if (done) return LOOK; done = true;
  const C = THREE.ShaderChunk, F = (n) => Number(n).toFixed(4);

  // ---- uniforms: typed array, so UniformsUtils.clone keeps the reference
  THREE.ShaderLib.toon.uniforms.uWorldLight = styleLight;
  THREE.UniformsLib.fog.uLK = LOOK;                                             // MToon merges UniformsLib.fog
  for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; if (u && u.fogColor) u.uLK = LOOK; }

  // ---- air
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vLkRay;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\n vLkRay = mvPosition.xyz * mat3( viewMatrix );\n#endif';   // v * M = transpose(M) * v
  C.fog_pars_fragment = `#ifdef USE_FOG
    varying vec3 vLkRay;
    #ifdef FOG_EXP2
      uniform float fogDensity;
      uniform vec3 fogColor;
    #endif
    ` + GLSL.common + '\n#endif';
  // World air uses linear Fog. Underwater, exponential extinction removes
  // red first and scatters daylight from above, independent of land weather.
  C.fog_fragment = `#ifdef USE_FOG
    #ifdef FOG_EXP2
    if(fogDensity == 0.063){
      float range=length(vLkRay);
      vec3 dir=vLkRay/max(.001,range);
      float sky=clamp(.56+dir.y,0.,1.);
      float shafts=sin(dir.x*28.+dir.z*18.+cameraPosition.x*.2+sin(dir.z*35.));
      vec3 scatter=fogColor*(.44+sky*.87+shafts*.065);
      vec3 tr=exp(-range*fogDensity*vec3(2.5,1.1,.95));
      gl_FragColor.rgb=mix(scatter,gl_FragColor.rgb,tr);
    }else
    #endif
    gl_FragColor.rgb = lkAir( gl_FragColor.rgb, vLkRay, cameraPosition.y + vLkRay.y );
  #endif`;

  // Empty slots stabilize program keys. A uniform branch skips the entire
  // per-pixel lighting calculation when a fixture contributes no light.
  const point = 'pointLight = pointLights[ i ];';
  const direct = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const start = C.lights_fragment_begin.indexOf(point);
  const end = C.lights_fragment_begin.indexOf(direct, start);
  if (start >= 0 && end > start) {
    const block = C.lights_fragment_begin.slice(start, end + direct.length);
    swap('lights_fragment_begin', block, point + '\nif (any(notEqual(pointLight.color, vec3(0.0)))) {' + block.slice(point.length) + '\n}');
  }

  // ---- toon light: form and cast shade meet on the same authored shade colour
  swap('lights_fragment_begin', 'IncidentLight directLight;', 'IncidentLight directLight;\n#ifndef LK_CAST\n#define LK_CAST directLight.color\n#endif');
  swap('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#ifdef LK_TOON\n lkSun = 1.0; lkCast = 1.0;\n#endif');
  swap('lights_fragment_begin', 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', 'LK_CAST *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]');
  swap('lights_toon_pars_fragment', 'varying vec3 vViewPosition;', 'varying vec3 vViewPosition;\n' + GLSL.common + '\n#define LK_TOON\nuniform float uWorldLight[1];\nfloat lkSun = 0.0;\nfloat lkCast = 1.0;\n#define LK_CAST lkCast');
  const B = BANDS.beast;
  swap('lights_toon_pars_fragment', 'vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;', `if ( lkSun > 0.5 ) {
    float t = lkBand( dot( geometryNormal, directLight.direction ), lkFirm( lkCast ), ${F(B.T)}, ${F(B.W)}, 0.0 );
    // Soft sky bounce in shade and a narrow sunward rim. No additional light or texture lookup.
    vec3 base = material.diffuseColor;
    float edge = 1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
    float rim = edge * edge * edge * t * uLK[0].w;
    vec3 shade = lkAutoShade(base) + lkLum(base) * vec3(0.018, 0.014, 0.032);
    if(uWorldLight[0]==5.){
      // A single cel shadow with a cool reflected colour.
      vec3 shadowPaint = base * vec3(.53,.58,.76);
      reflectedLight.directDiffuse += lkShade(base, shadowPaint, smoothstep(.43,.55,t));
    }else if(uWorldLight[0]==1.){
    float wrap = smoothstep(-.62,1.,dot(geometryNormal,directLight.direction));
    reflectedLight.directDiffuse += lkShade(base,shade*.78,wrap*(.42+.58*lkFirm(lkCast)));
    reflectedLight.directDiffuse += .085*edge*edge*(base+.14);
    }else if(uWorldLight[0]==2.){
    // A flat local colour plus one soft shadow. Keep weather and time of day.
    reflectedLight.directDiffuse += lkShade(base, mix(shade,base,.58), smoothstep(.28,.72,t));
    }else{
    reflectedLight.directDiffuse += lkShade(base, shade, t) + rim * vec3(0.15, 0.085, 0.032) * (base + 0.12);
    }
    return;
  }
  vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;`);
  swap('lights_toon_pars_fragment', 'reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', '');   // ambient already lives in the shade colour

  // ---- shadow filter (PCFShadowMap branch): a smooth bump over 4 x 4 texels, so an edge that creeps along with the sun never shows steps.
  // The four corners and the middle first: all alike means no edge here. The fade follows the view, not the map (uLK[10].xy, daylight/shadows.js).
  const a = C.shadowmap_pars_fragment, i0 = a.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), i1 = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if (i0 < 0 || i1 < 0) throw new Error('look/hooks: shadowmap_pars_fragment does not match r160');
  const T = (x, y) => `texture2DCompare( shadowMap, ( b + vec2( ${F(x)}, ${F(y)} ) ) * ts, shadowCoord.z )`, row = (y, l, r) => `dot( wx, vec4( ${l}, ${T(0, y)}, ${T(1, y)}, ${r} ) )`;
  const soft = `vec2 p = shadowCoord.xy * shadowMapSize - 0.5, q = fract( p ), b = floor( p ) + 0.5, o = 1.0 - q;
       float c0 = ${T(-1, -1)}, c1 = ${T(2, -1)}, c2 = ${T(-1, 2)}, c3 = ${T(2, 2)}, sum = c0 + c1 + c2 + c3 + ${T(0, 0)};
       if ( sum < 0.5 ) shadow = 0.0; else if ( sum < 4.5 ) {
         vec4 wx = vec4( o.x*o.x*o.x, 4.0 - 6.0*q.x*q.x + 3.0*q.x*q.x*q.x, 4.0 - 6.0*o.x*o.x + 3.0*o.x*o.x*o.x, q.x*q.x*q.x ) / 6.0;
         vec4 wy = vec4( o.y*o.y*o.y, 4.0 - 6.0*q.y*q.y + 3.0*q.y*q.y*q.y, 4.0 - 6.0*o.y*o.y + 3.0*o.y*o.y*o.y, q.y*q.y*q.y ) / 6.0;
         shadow = dot( wy, vec4( ${row(-1, 'c0', 'c1')}, ${row(0, T(-1, 0), T(2, 0))}, ${row(1, T(-1, 1), T(2, 1))}, ${row(2, 'c2', 'c3')} ) ); }`;
  C.shadowmap_pars_fragment = GLSL.common + a.slice(0, i0) + `#if defined( SHADOWMAP_TYPE_PCF )
    { vec2 ts = 1.0 / shadowMapSize; ${soft}
      vec2 e = abs( shadowCoord.xy - 0.5 - uLK[10].xy );
      shadow = mix( shadow, 1.0, smoothstep( ${F(SHADOW.fadeFrom / SHADOW.box)}, ${F(SHADOW.fadeTo / SHADOW.box)}, max( e.x, e.y ) ) ); }
    ` + a.slice(i1);
  return LOOK;
}
