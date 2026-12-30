// World server — csp.mjs
// The content policy for the game page. Scripts only from this address; each inline <script> in index.html (the import map and
// the boot watchdog) is allowed by its own sha256, worked out from the file when the server starts, so editing one never
// silently switches the policy off: the changed script is simply blocked and the watchdog's absence shows at once.
// Shared by server/hosted.mjs and tools/dev-server.mjs so Dev and Production send the same policy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** 'sha256-…' for every inline <script> (no src attribute) in the page, in order. */
export function inlineHashes(html) {
  const out = [];
  for (const m of String(html).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/i.test(m[1])) continue;
    out.push("'sha256-" + createHash('sha256').update(m[2], 'utf8').digest('base64') + "'");
  }
  return out;
}

/** The full policy string. frame: exact origins that may show the game in a frame, besides this one. */
export function policy(root, frame = [], campus = false, publicWorld = false) {
  if (campus && !existsSync(path.join(root, 'src/worlds/earth/districts/index.html'))) campus = false;
  const hashes = inlineHashes(readFileSync(path.join(root, campus ? 'src/worlds/earth/districts/index.html' : 'index.html'), 'utf8'));
  return [
    "default-src 'self'",
    "script-src 'self' " + hashes.join(' '),
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    // the interface sets element styles from script (and three.js / the watchdog write style attributes)
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://tile.openstreetmap.org https://api.gbif.org/v2/map/occurrence/density/",
    "font-src 'self'",
    "media-src 'self' data: blob:",
    "worker-src 'self' blob:",
    // blob: the model loader fetches the textures packed inside a figure from memory; without it every hero is drawn bare
    // Keep connect-src aligned with roofServices.js and the z16 USGS fallback in ortho.js.
    // Safari may match HTTPS 'self' without matching the corresponding WebSocket.
    "connect-src 'self' blob:" + (publicWorld ? ' wss://world.aglit.ai/ws' : '') + " https://mars.nasa.gov/mmgis-maps/M20/Layers/json/M20_waypoints.json https://mars.nasa.gov/mmgis-maps/MSL/Layers/json/MSL_waypoints.json https://overpass-api.de/api/interpreter https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com https://en.wikipedia.org/w/api.php https://api.inaturalist.org/v1/observations/species_counts https://photon.komoot.io/api/ https://photon.komoot.io/reverse https://api.weather.gov/points/ https://api.weather.gov/gridpoints/ https://api.weather.gov/stations/ https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/16/ https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/ https://cyberjapandata.gsi.go.jp/xyz/dem_png/14/ https://data.geopf.fr/wms-r/wms https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0 https://www.ign.es/wms-inspire/pnoa-ma https://wms.geo.admin.ch https://www.gmrt.org/services/GridServer https://s3.amazonaws.com/elevation-tiles-prod/terrarium/ https://tiles.openfreemap.org/planet https://tiles.openfreemap.org/planet/ https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress https://api.plateauview.mlit.go.jp/datacatalog/3dtiles/ https://assets.cms.plateau.reearth.io/assets/",
    "frame-ancestors 'self'" + frame.map((f) => ' ' + f).join(''),
  ].join('; ');
}

// Only this isolated data worker needs arbitrary user-selected HTTPS hosts.
// Keep the document's restricted connect-src intact.
export const avatarPolicy = "default-src 'none'; connect-src https: http://localhost:* http://127.0.0.1:* http://[::1]:*";
export const avatarWorker = path => /^(?:\/r\/[0-9a-f]{24})?\/src\/characters\/wardrobe\/avatar-download\.js$/.test(path);

// Only the isolated, opt-in analytics page may load the tag.
export const metricsPolicy = "default-src 'none'; script-src 'self' https://www.googletagmanager.com; connect-src https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; img-src https://*.google-analytics.com https://www.googletagmanager.com; frame-ancestors 'self'; base-uri 'none'; form-action 'none'";
