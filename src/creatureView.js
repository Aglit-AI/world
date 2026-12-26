// The selected animal owns one temporary figure. Reuse the game renderer and
// draw only when the user turns it or the panel changes size.
import * as T from 'three';
import { G } from './core.js';
import { fieldFigure } from './fieldPortrait.js';

export function creatureView(stage, entry, failure) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',entry.name + ' · 3D');
  stage.prepend(canvas);
  const context = canvas.getContext('2d');
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.01,80);
  const sun = new T.DirectionalLight('#fff4df',2.3);
  sun.position.set(-1,2,2);
  scene.add(sun,sun.target,new T.HemisphereLight('#fff','#d6d3ef',1.65));
  const renderer = G.three.renderer;
  const pivot = new T.Group();
  scene.add(pivot);
  let resource, radius, target, frame, pixels, error = false, closed = false;
  const previous = new T.Color();
  const observer = new ResizeObserver(request);
  let yaw = entry.kind === 'fish' ? .12 : .62;
  function request() {
    if (!closed && resource && !frame) frame = requestAnimationFrame(draw);
  }
  function draw() {
    frame = 0;
    if (closed || !stage.isConnected || !resource) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(2,devicePixelRatio || 1,640/Math.max(w,h));
    const width = Math.max(1,Math.round(scale*w)), height = Math.max(1,Math.round(scale*h));
    if (!target) {
      target = new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace, samples:2});
    }
    if (!pixels || width !== canvas.width || height !== canvas.height) {
      canvas.width = width; canvas.height = height;
      target.setSize(width,height);
      pixels = context.createImageData(width,height);
    }
    const extent = radius * Math.max(1,h/w);
    camera.top = extent; camera.bottom = -extent;
    camera.right = extent*w/h; camera.left = -camera.right;
    camera.position.set(Math.sin(yaw)*radius*4, radius*1.15, Math.cos(yaw)*radius*4);
    camera.lookAt(0,0,0);
    camera.updateProjectionMatrix();
    const old = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
    const shadows = renderer.shadowMap.autoUpdate, auto = renderer.autoClear;
    renderer.getClearColor(previous);
    try {
      renderer.autoClear = true; renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(target); renderer.setClearColor(0,0);
      renderer.render(scene,camera);
      renderer.readRenderTargetPixels(target,0,0,width,height,new Uint8Array(pixels.data.buffer));
      context.putImageData(pixels,0,0);
    } catch (err) { failed(err); }
    finally {
      renderer.setRenderTarget(old); renderer.setClearColor(previous,alpha);
      renderer.autoClear = auto; renderer.shadowMap.autoUpdate = shadows;
    }
  }
  function failed(err) {
    if (closed || error) return;
    error = true;
    console.warn('Journal model unavailable',entry.id,err);
    failure();
  }
  fieldFigure(entry).then(figure => {
    if (closed || !stage.isConnected) { figure?.free(); return; }
    if (!figure) return failed('No model for this species');
    resource = figure;
    pivot.add(figure.obj);
    figure.obj.updateMatrixWorld(true);
    const box = new T.Box3(), part = new T.Box3(), center = new T.Vector3();
    figure.obj.traverseVisible(o => {
      if (!o.isMesh || o.userData.isOutline) return;
      const bounds = o.isInstancedMesh ? o : o.geometry;
      if (!bounds.boundingBox) bounds.computeBoundingBox();
      part.copy(bounds.boundingBox).applyMatrix4(o.matrixWorld);
      if (part.max.y-part.min.y > .001) box.union(part);
    });
    if (box.isEmpty()) return failed('Empty model');
    box.getCenter(center);
    pivot.position.copy(center).negate();
    const dimensions = box.getSize(new T.Vector3());
    radius = Math.max(.02,dimensions.y*.64,Math.hypot(dimensions.x,dimensions.z)*.56);
    observer.observe(stage); request();
  }).catch(failed);
  let anchor;
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    anchor = {x:e.clientX, yaw};
  };
  canvas.onpointermove = e => {
    if (!anchor || !canvas.hasPointerCapture(e.pointerId)) return;
    yaw = anchor.yaw + (e.clientX-anchor.x)/Math.max(1,stage.clientWidth)*Math.PI*2;
    request();
  };
  canvas.onlostpointercapture = () => { anchor = null; };
  return {
    rotate(by) { yaw += by; request(); },
    dispose() {
      closed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      resource?.free(); target?.dispose();
    }
  };
}
