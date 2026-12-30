import {kaesongFinish} from './kpKaesong.js';
// Visitor photos, sampled by town. Manpo Autohome 56770038 (2016),
// Wonsan 0063/0074, Hamhung and Chongjin (2015), Laika Rajin (2011),
// Christophe95 Sinuiju (2018), Sariwon 06/08 (2019), Nampho1/2 (2009),
// Samjiyon Newsis 2020 and Hyesan RFA 2024. Sonbong is an estimate
// for small houses only, based on the 2025 Rason approach (AWD 436896).
const towns={
  manpo:['#ead2c6','#eee1bd','#dbd6ce','#e9d9ca'],
  sinuiju:['#deb5a4','#d1c8b7','#e6c18f','#e0cead','#b9caba'],
  wonsan:['#d9d5c7','#b6c9bf','#d5cebd','#c0c1b3'],
  hamhung:['#c7b9a8','#d3cec0','#d7c09d','#bec5c5'],
  chongjin:['#d9b4a5','#c1c6c4','#9fadb4','#d3cfc6'],
  rajin:['#c4bdb0','#d4cebd','#c1c2bb'],
  samjiyon:['#efe5cf','#e5d4bb','#e9e3d5'],
  hyesan:['#aed1da','#e4b5a7','#e8e6d9','#b4d8c6'],
  sariwon:['#c0d5bc','#e5d8b8','#e4bcb6'],
  nampo:['#e9dfbf','#cad7b7','#ded1af']
};
// Ordinary stock only. Estimates from the 2018 Pyongyang apartment view
// with Ryugyong Hotel, 2015 Hamhung surroundings (0283), 2018 Village
// in South Pyongan. Never treat these examples as address-level surveys.
const render=['#a0bdae','#e5ba9e','#c7d6cb','#acc8cf','#ebd8ae','#d3d3c3','#dfb2a2','#b6caca'];
const walkup=['#d8bb97','#d9d0b9','#c5bfac','#eddbaf','#caa989','#c1cfbc'];
const house=['#ece4cd','#dfdfce','#e8e4d7','#d9d8c7'];
const roof=['#526370','#5e6970','#646973','#525e65','#607782','#59646a'];
export function kpFinish(b,seed){
  if(!b.kp||b.size<26||b.height<2.9||b.height>135||b.part||b.lift||b.tiered||b.model||
     b.authored||b.campusArt||b.protected||b.edited||b.stepped||b.profile||
     b.east||b.heritage||b.houseDistrict||b.reviewedShell||b.steps||b.colonnade||b.draw||
     b.residence||b.entryId||b.measured||b.styleInfo&&b.styleInfo.type!=='apartments'||
     b.detailTier!=null&&b.detailTier!==4||b.glass||b.streetscape?.nearbyHandmade)return;
  const m=b.metadata,use=m?.use;
  if(m?.historic||m?.architecture||m?.year&&m.year<1945||m?.['building:material']&&
    !/^(concrete|plaster|stucco|render|cement|concrete_panels)$/.test(m['building:material']))return;
  if(use&&!/^(yes|house|apartments|residential|dormitory|detached|terrace|mixed_use)$/.test(use)||
    b.kind&&b.kind!=='residential')return;
  const small=b.height<8.3&&b.size<290,slab=b.height>=13||b.height>=9&&b.size>390;
  if(!slab&&!small&&b.height<7&&b.size>420)return;
  if(small&&b.kaesong){
    const k=kaesongFinish(b,seed);
    if(k)return k;
  }
  const town=b.kpTown;
  const swatch=small?house:towns[town]||(slab?render:walkup);
  const cap=b.height<=16&&(small||b.size<=600)&&!b.shape&&!b.roofHeight&&!b.streetscape?.roof&&
    (town==='samjiyon'?((seed>>>12)%10?'#a24d40':'#547d67'):
      town==='manpo'?(small?'#53595e':'#989590'):town==='hyesan'?'#637e99':
      town==='nampo'?'#ab604a':town==='sonbong'&&small?'#65696b':null);
  const trim=town==='sonbong'&&small?'#628cac':'#f2eddb';
  const wall=b.colour||b.nearCoat||swatch[(seed>>>7)%swatch.length];
  const tile=b.tile||b.nearTile||cap||(slab?'#969996':roof[(seed>>>13)%roof.length]);
  return {kp:true,small,slab,wall,coat:wall,tile,trim,town,frame:'#e1e6df',
    iron:'#657579',slate:'#606c6e',glass:'#769497',paneFamily:2,cladding:15,
    mode:slab?'flat':undefined};
}
