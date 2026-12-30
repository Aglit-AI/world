// The selected animal owns one temporary figure. Reuse the game renderer and
// draw only when the user turns it or the panel changes size.
import * as T from 'three';
import { G } from '../core.js';
import { number } from '../i18n.js';
import { dogs,dimensions } from './animalScale.js';
import { nativeSpecies } from '../wildlife/nativeSpecies.js';
import { fieldFigure } from './fieldPortrait.js';

export function creatureView(stage, entry, failure, makeFigure) {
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
  // An orthographic portrait fits each subject independently. A short
  // ruler preserves its physical size at every angle and window width.
  const measured=entry.kind==='fossil'||entry.id?.startsWith?.('catalog_')||dogs.has(entry.id)||dimensions(nativeSpecies.get(entry.id)?.taxon)||
    (entry.kind==='plant'&&['Cork Oak','Magnolia','Saucer magnolia','Manzanita','Fortnight Lily','Yellow fortnight lily'].includes(entry.id));
  function ruler(w,h){
    if(resource.obj.userData.illustrative||!measured||w<120||h<100)return;
    const pixelsPerCm=w/(camera.right-camera.left)/100;
    const cm=[200,100,50,20,10,5,2,1,.5].find(n=>n*pixelsPerCm<=Math.min(84,w*.24));
    if(!cm)return;
    const length=cm*pixelsPerCm;
    const label=cm>=100?number(cm/100)+' m':number(cm)+' cm';
    context.save();
    // WebGL readback rows display bottom up on this canvas.
    context.setTransform(canvas.width/w,0,0,-canvas.height/h,0,canvas.height);
    context.font='600 13px system-ui';context.textAlign='center';
    context.fillStyle='rgba(255,253,246,.86)';
    const box=Math.max(length,context.measureText(label).width)+16;
    context.beginPath();context.roundRect(8,8,box,34,7);context.fill();
    context.translate(8+box*.5,0);
    context.fillStyle=context.strokeStyle='#29433d';
    context.fillText(label,0,24);
    context.lineWidth=1.6;context.beginPath();
    context.moveTo(-length/2,30);context.lineTo(-length/2,35);
    context.lineTo(length/2,35);context.lineTo(length/2,30);context.stroke();
    context.restore();
  }
  const previous = new T.Color();
  const observer = new ResizeObserver(request);
  // A suspended skeleton is very shallow from the edge of the wing.
  // Start along the body axis so both wingtips and the beak are visible.
  const spread=entry.id==='ucmp-wallace';
  // Look down at plates so their toppings stay visible through a full turn.
  const elevation=entry.kind==='food'?3.4:spread?2.36:1.15;
  let fossilHeight=0;
  let yaw = spread ? Math.PI*.47 : entry.closeUp ? .32 : entry.kind === 'fish' || entry.kind === 'fossil' ? .12 : .62;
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
    const extent = fossilHeight ? Math.max(fossilHeight,radius*h/w) : radius * Math.max(1,h/w);
    camera.top = extent; camera.bottom = -extent;
    camera.right = extent*w/h; camera.left = -camera.right;
    camera.position.set(Math.sin(yaw)*radius*4, radius*elevation, Math.cos(yaw)*radius*4);
    camera.near = radius*.1; camera.far = radius*10;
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
      ruler(w,h);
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
  const load = new AbortController();
  Promise.resolve().then(()=>makeFigure?makeFigure():fieldFigure(entry,load.signal)).then(figure => {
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
      if (part.max.y-part.min.y > (makeFigure||entry.closeUp||entry.row?0:.001)) box.union(part);
    });
    if (box.isEmpty()) return failed('Empty model');
    box.getCenter(center);
    pivot.position.copy(center).negate();
    const dimensions = box.getSize(new T.Vector3());
    radius = Math.max((makeFigure||entry.closeUp||entry.row)?.0000001:.02,dimensions.y*.64,Math.hypot(dimensions.x,dimensions.z)*.56);
    // Retain framing at every yaw and let long, low mounts use the width
    // of the page. The scale bar reads back the resulting camera width.
    if(entry.kind==='fossil'||entry.closeUp){
      const pitch=Math.atan(elevation/4);
      fossilHeight=.56*(dimensions.y*Math.cos(pitch)+Math.hypot(dimensions.x,dimensions.z)*Math.sin(pitch));
    }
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
      load.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      resource?.free(); target?.dispose();
    }
  };
}
