import { isDeepStrictEqual } from 'node:util';
import { gzipSync } from 'node:zlib';
import { readFile, writeFile, unlink, readdir } from 'node:fs/promises';
import path from 'node:path';
import { readDistrict } from '../src/worlds/earth/districts/districtCodec.js';
import { createHash } from 'node:crypto';

export function geometry(model, campus) {
  const blocks = [];
  const buildings = model.buildings.map(b => {
    // Keep low and high bytes together so the CDN payload compresses well.
    const words = b.points.length + b.faces.length;
    const bytes = Buffer.alloc(words * 2);
    let j = 0;
    function delta(current, previous) {
      const d = current - previous;
      const value = (d << 1) ^ (d >> 31);
      if (value > 65535) throw Error('Geometry delta out of range');
      bytes[j] = value;
      bytes[words + j++] = value >> 8;
    }
    for (let axis = 0; axis < 3; axis++) {
      let last = Math.round([b.x,0,b.z][axis] * 100);
      for (let i = axis; i < b.points.length; i += 3) {
        const current = Math.round(b.points[i] * 100);
        delta(current, last);
        last = current;
      }
    }
    b.faces.forEach((v, i) => delta(v, i ? b.faces[i-1] : 0));
    blocks.push(bytes);
    return {...b, points:b.points.length, faces:b.faces.length};
  });
  const survey = {...campus};
  if (JSON.stringify(model.paths) === JSON.stringify(survey.paths)) delete survey.paths;
  // Leave compression to the CDN and the browser's HTTP stack. No second
  // inflate on the rendering thread. Only the numeric planes need base64.
  const packed = Buffer.from(JSON.stringify([{...model, buildings},survey,Buffer.concat(blocks).toString('base64')]));
  // Fail the build on precision loss, bad sizes or a future incompatible survey.
  const [decoded, restored] = readDistrict(JSON.parse(packed));
  for (const b of decoded.buildings) {
    b.points = [...b.points];
    b.faces = [...b.faces];
  }
  if (!isDeepStrictEqual(decoded, model) || !isDeepStrictEqual(restored, campus)) {
    throw Error('District round trip failed');
  }
  return packed;
}

// Only copy the dimensions and colours used by the renderer. Exclude training
// evidence, confidence scores, provenance, study notes and experimental fits.
function displayRows(rows) {
  return rows.filter(([, ,p]) => p.experimental === undefined || p.experimental === 0)
    .map(([x,z,p]) => [x,z,p.wall,p.glass,p.top,p.finish?.slice(0,2),
      (p.surfaceRGB || []).map(([r,i,c]) => [r,i,c]),
      p.learned.map(([r,i,panes]) => [r,i,panes.map(a => a.slice(0,4))]),
      (p.openings || []).map(a => a.slice(0,5))]);
}

async function substitute(file, token, value) {
  const text = await readFile(file,'utf8');
  if (text.split(token).length !== 2) throw Error('Missing unique map slot in ' + file);
  await writeFile(file,text.replace(token, () => value));
}

export async function compileMap(out, encode) {
  const src = path.join(out,'src'), dir = path.join(src,'worlds/earth/districts');
  const load = async name => JSON.parse(await readFile(path.join(dir,name+'.json'),'utf8'));
  const [model,campus,places] = await Promise.all(['model','campus','places'].map(load));
  const rows = await load('generatedFacades').catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const mesh = geometry(model,campus);
  const file = createHash('sha256').update(mesh).digest('hex').slice(0,32)+'.json';
  await writeFile(path.join(dir,file),mesh,{flag:'wx'});
  // Unrestricted parallel distribution of the two ODbL databases only.
  const database = gzipSync(JSON.stringify({model,campus}),{level:9});
  await writeFile(path.join(dir,'odbl.bin'),database,{flag:'wx'});
  // Inline the small visual layer in the release loader. No extra trip to
  // the CDN, and no anonymous fallback to an unversioned server endpoint.
  const [bytes,entry] = encode('district', Buffer.from(JSON.stringify([places,displayRows(rows)])));
  const data = [file,bytes.toString('base64'),entry];
  await substitute(path.join(dir,'surveyAssets.js'),'const packaged = null;', 'const packaged = '+JSON.stringify(data)+';');
  await substitute(path.join(src,'offline.js'), "'src/worlds/earth/districts/model.json',\n    'src/worlds/earth/districts/places.json','src/worlds/earth/districts/campus.json'", "'src/worlds/earth/districts/"+file+"'");
  await substitute(path.join(src,'legal/terms.html'),'<!-- district-download -->',
    '<a href="../worlds/earth/districts/odbl.bin" download="berkeley.json.gz">Download the Berkeley map databases (gzip JSON)</a>');
  for (const name of ['model.json','campus.json','places.json']) await unlink(path.join(dir,name));
  // The standalone survey viewer and inference tools are for local development.
  for (const name of ['generatedFacades.json','scan.bin','view.js','index.html','fieldModelVersion.json','modelHud.js','fieldRenderer.js','fieldInputs.js','../../../worldPreview.js','dives/review.html','dives/review.js']) {
    await unlink(path.join(dir,name)).catch(e=>{if(e.code!=='ENOENT')throw e});
  }
  // visit.js loads one reviewed depth and wildlife file for each dive site.
  const dives = [
    'azores','davidson','epr','galapagos','kelp','keys','kona','lostcity',
    'maldives','mariana','monterey','ningaloo','raja','redsea','reef','ross','socorro',
  ];
  const publicData = new Set([file,'odbl.bin','bright-stars.json',...dives.map(id=>path.join('dives',id+'.json'))]);
  // Reviewed 400 m height averages and sampled roof colours only. Bind
  // the sorted filenames and bytes so new or changed packs require review.
  const tileDigests = {
    heightGrid: '3b7eaf783b17f370277356d011fcb156503d5793268207f8bd13fc25bc238659',
    roofColors: '48f2c699bc11b03009384d5ddf4cc97788aaee23982db8cec376db14a96ca99b',
  };
  for (const [folder, expected] of Object.entries(tileDigests)) {
    const digest = createHash('sha256');
    const names = (await readdir(path.join(dir, folder))).filter(n => n.endsWith('.bin')).sort();
    for (const name of names) {
      const bytes = await readFile(path.join(dir, folder, name));
      digest.update(name).update('\0').update(createHash('sha256').update(bytes).digest());
    }
    if (digest.digest('hex') !== expected) throw Error('Review changed map tiles in ' + folder);
    for (const name of names) publicData.add(path.join(folder, name));
  }
  for (const name of await readdir(dir,{recursive:true})) {
    if (/\.(bin|json)$/i.test(name) && !publicData.has(name)) {
      throw Error('Review new district data before publishing: '+name);
    }
  }
}
