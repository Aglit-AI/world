import { G, emit } from '../../core.js';
import { t, number } from '../../i18n.js';
import {summitSamples} from '../../worlds/earth/districts/summitSites.js';
import { samplesAt,sitesReady,sampleRadius } from './materialDistribution.js';

export const materials = new Map([
  ['ice','Glacial ice','H₂O','80dafa','ice','Layers of snow compress into ice. Tiny bubbles trapped inside can preserve air from long ago.'],
  ['glassfiber','Volcanic glass fibers','', 'ecc272','fibers','Molten lava can stretch into thin strands of volcanic glass as it flies through the air.'],
  ['quartz','Quartz','SiO₂','b1e7ff','crystal','Six-sided crystals with pointed tips. Quartz is a source of silicon for electronics.'],
  ['sand','Sand','','e9bd73','grain','Loose grains worn from rocks and shells. Silica-rich sand can be melted into glass.'],
  ['clay','Clay','','bf6948','rock','Fine particles that hold a shape when wet. Firing turns shaped clay into ceramics.'],
  ['granite','Granite','','ac9b96','fleck','Look for interlocking grains of light feldspar, glassy quartz and dark minerals.'],
  ['feldspar','Feldspar','','eeaf91','block','Blocky crystals with two directions of cleavage. Used in glass and glazes.'],
  ['diatomite','Diatomite','','fff1cd','rock','Light, porous rock made of microscopic silica shells. Its tiny pores help filter liquids.'],
  ['gold','Gold','Au','ffc03b','metal','Dense yellow nuggets keep their color and can be hammered into thin sheets.'],
  ['silver','Silver','Ag','d5e3ec','metal','A bright metal that tarnishes dark and conducts electricity exceptionally well.'],
  ['copper','Copper','Cu','e7814c','metal','Reddish metal that can develop a green patina. It bends into conducting wire.'],
  ['oil','Crude oil','','382533','vial','A dark mixture of hydrocarbons from underground reservoirs. Refineries separate it into fuels and other products.'],
  ['brine','Lithium brine','','61cfca','vial','Salty water containing dissolved lithium. Lithium compounds are used in rechargeable batteries.'],
  ['salt','Halite','NaCl','f3c2cd','block','Rock salt forms cubes as salty water evaporates.'],
  ['borax','Borax','Na₂B₄O₇·10H₂O','d9f8ff','block','Pale crystals from evaporating lakes. A source of boron for heat-resistant glass.'],
  ['pumice','Pumice','','cfbfb5','fleck','Gas bubbles trapped in cooling lava leave holes. Some pieces float.'],
  ['basalt','Basalt','','494959','rock','Dark, fine-grained rock formed when lava cools quickly at the surface.'],
  ['obsidian','Obsidian','','302c4a','glass','Volcanic glass with curved fracture surfaces and sharp edges.'],
  ['peridot','Peridot','(Mg,Fe)₂SiO₄','afdb48','crystal','The transparent olive-green gem variety of olivine, sometimes found in basalt.'],
  ['barite','Barite','BaSO₄','d3b5eb','block','Unusually heavy for a pale mineral. Its density helps weight drilling fluids.'],
  ['gypsum','Gypsum','CaSO₄·2H₂O','f5efdf','crystal','A soft mineral that can form clear blades. Heating drives off water to make plaster.'],
  ['kaolin','Kaolin','','fffaf0','rock','A pale clay rich in kaolinite, used in porcelain.'],
  ['magnesite','Magnesite','MgCO₃','ece1bc','fleck','A chalky magnesium carbonate used to make heat-resistant linings.'],
  ['perlite','Perlite','','aaa8be','glass','Volcanic glass containing water. Heating makes it expand into light grains for potting soil.'],
  ['bentonite','Bentonite','','bbb28a','rock','Clay formed from altered volcanic ash. Some varieties swell in water.'],
  ['molybdenite','Molybdenite','MoS₂','7487a6','metal','Soft metallic flakes slide over one another. A source of molybdenum for strong steels.'],
  ['hematite','Hematite','Fe₂O₃','943e30','metal','Even a steel-gray piece leaves a red-brown streak. A major iron ore.'],
  ["garnet","Garnet","","982043","gem","Deep red crystals often have twelve faces. Some garnets are green."],
  ["tourmaline","Tourmaline","","29ad83","crystal","Long, grooved prisms can change color along their length."],
  ["diamond","Diamond","C","bdf4ff","octa","Carbon atoms form a rigid lattice. Rough diamonds often resemble two pyramids joined at the base."],
  ["opal","Opal","SiO₂·nH₂O","83ede7","opal","Tiny silica spheres in precious opal scatter light into shifting flashes of color."],
  ["topaz","Topaz","Al₂SiO₄(F,OH)₂","ffb957","crystal","These hard prisms can split cleanly across their length."],
  ["turquoise","Turquoise","","35cdc5","fleck","Copper gives this opaque gem its blue tones. Dark veins often cross the stone."],
  ["amethyst","Amethyst","SiO₂","9f65ed","crystal","This violet quartz often grows in clusters lining hollow rocks."],
  ["sapphire","Sapphire","Al₂O₃","376ae5","gem","Iron and titanium give many blue sapphires their color. Sapphire is a variety of corundum."],
  ["ruby","Ruby","Al₂O₃","ed2655","gem","Traces of chromium turn corundum red."],
  ["jade","Jade","","58b780","stone","Jade can be jadeite or nephrite. Both resist breaking and take a smooth polish."],
  ["emerald","Emerald","Be₃Al₂Si₆O₁₈","13bc74","crystal","Green beryl forms six-sided prisms, often with tiny inclusions inside."],
  ["lead","Lead ore","Pb","646881","block","Galena, a common lead ore, breaks into heavy cubes with a metallic shine."],
  ["zinc","Zinc ore","Zn","99764b","ore","Sphalerite is a major source of zinc. Its crystals can have a resinous shine."],
  ["manganese","Manganese ore","Mn","614c64","ore","Dark manganese oxides can leave black streaks. Manganese helps strengthen steel."],
  ["tungsten","Tungsten ore","W","88737c","ore","Scheelite and wolframite are unusually dense minerals that yield tungsten."],
  ["chromium","Chromium ore","Cr","454442","ore","Chromite is a dark source of the chromium used in stainless steel."],
  ["tin","Tin ore","Sn","985737","ore","Dense cassiterite grains can accumulate in stream gravel."],
  ["nickel","Nickel ore","Ni","93b27d","ore","Nickel occurs in sulfides and in deeply weathered rocks. It is used in alloys."],
  ["platinum","Platinum","Pt","ddd9d0","metal","Heavy, silvery grains can survive erosion and settle in river deposits."],
  ["titanium","Titanium ore","Ti","77464d","ore","Rutile and ilmenite are sources of titanium. Both can collect in heavy mineral sands."],
  ["cobalt","Cobalt ore","Co","9d739c","ore","Cobalt often occurs alongside copper or nickel. Its compounds can color ceramics blue."],
  ["graphite","Graphite","C","464e61","sheets","Sheets of carbon slide apart easily, leaving the dark lines of a pencil."],
  ["palladium","Palladium ore","Pd","ddd8bc","ore","This platinum-group metal often accompanies nickel and copper sulfides."],
  ["iridium","Iridium ore","Ir","b6c5e2","ore","A very dense metal associated with other platinum-group elements."],
  ["pyrite","Pyrite","FeS₂","e5b951","block","Brassy cubes with fine parallel grooves give fool’s gold away."],
  ["calcite","Calcite","CaCO₃","ffedbc","block","Clear crystals can make a line seen through them appear double."],
  ["malachite","Malachite","Cu₂CO₃(OH)₂","199261","bands","Curving bands of light and dark green form as copper minerals weather."],
  ["mica","Mica","","dec396","sheets","Shiny layers peel into thin, flexible sheets."],
  ["magnetite","Magnetite","Fe₃O₄","353545","octa","A black iron oxide attracted to magnets. Some pieces are natural magnets themselves."],
  ["limestone","Limestone","","d9c8a9","rock","Calcite from shells and other marine remains often makes up this sedimentary rock."],
  ["fluorite","Fluorite","CaF₂","9e8ce3","block","Colorful cubes can break along planes that produce eight-sided fragments."],
  ["sulfur","Sulfur","S","f7dd25","gem","Bright yellow, brittle crystals can form near volcanic vents."],
  ["marble","Marble","","efebe4","bands","Heat and pressure recrystallize carbonate rock. Impurities can form colored veins."],
  ["sandstone","Sandstone","","d49160","bands","Cemented sand grains preserve layers left by wind or water."],
  ["coal","Coal","","292737","rock","Buried plant matter changes under heat and pressure into a dark, carbon-rich rock."],
  ["pottery","Pottery clay","","c58a69","clay","Ball clay bends without cracking when wet. Potters blend it into clay bodies for shaping and firing."],
  ["lava","Cooled lava","","373445","fleck","The lava lake at Kīlauea Iki cooled into a solid floor of dark rock."],
  ["ash","Volcanic ash","","9c9290","grain","Tiny fragments of volcanic glass and rock preserved footprints in the Kaʻū Desert."],
  ["hotwater","Hot spring water","H₂O","6fddea","vial","Water heated underground can carry dissolved minerals to the surface."],
  ["pearl","Cultured pearl","","fff1df","pearl","A mollusk coats a nucleus in layers of nacre. Pearl cultivation began here in Toba in the 1890s."],
  ["shell","Seashell","","ffd8b0","shell","The ribs of this shell fan outward as the mollusk grows. Waves bring empty shells to the beach."],
  ["seasalt","Sea salt","NaCl","f6fbff","grain","Seawater evaporates in shallow ponds at Guérande, leaving crystals behind."],
  ["nodule","Fossil manganese nodule","","4e3c35","nodule","Layers of manganese and iron oxides grew on an ancient seafloor now exposed in Sicily."],
  ["amber","Amber","","f69e1e","stone","Fossil tree resin can wash ashore along the North Sea coast."],
  ["resin","Pine resin","","dc8126","drop","Sticky resin helps a pine seal damaged bark. It can harden into golden beads."],
  ["rubber","Natural rubber","","e8d8b5","sheets","The milky latex of the rubber tree yields an elastic material when it coagulates."],
  ["beeswax","Beeswax","","ffc653","wax","Honey bees shape wax scales into six-sided cells for honey and brood."],
  ["dinosaur","Dinosaur bone fossil","","c19c70","bone","Minerals fill tiny spaces in buried bone. Jurassic skeletons remain in the rock at Carnegie Quarry."],
  ["ammonite","Ammonite","","bb9066","spiral","Curved ribs mark the coiled shell of an extinct marine relative of squid."],
  ["woodfossil","Petrified wood","","a34b32","log","Minerals replace or fill wood cells, sometimes preserving growth rings."],
  ["meteorite","Meteorite","","514b47","meteor","A space rock that reached the ground. A dark fusion crust may survive its passage through the atmosphere."],
  ["moonrock","Lunar meteorite","","aaa9a2","fleck","An impact launched this rock from the Moon. Only confirmed lunar meteorite localities appear here."],
  ["tektite","Tektite","","4a5734","drop","Natural glass from terrestrial rock melted and thrown into the air by an impact."],
  ["neodymium","Neodymium ore","Nd","b38aaf","ore","Bastnäsite at Mountain Pass contains neodymium, used in powerful permanent magnets."],
  ["dysprosium","Dysprosium ore","Dy","8c9868","ore","Xenotime at Browns Range contains dysprosium, which helps some magnets work at high temperatures."],
  ["cerium","Cerium ore","Ce","d39554","ore","Cerium occurs in minerals such as bastnäsite. Its oxide is used to polish glass."],
  ["lanthanum","Lanthanum ore","La","d8ac8a","ore","Lanthanum occurs alongside cerium at Mountain Pass. Its compounds are used in optical glass."],
].map(([id,name,scientific,color,shape,description]) => [id,{id,name,scientific,color:'#'+color,shape,description}]));

export const sampleName = id => t('sample.'+id,materials.get(id).name);
export function sampleEntries(){
  const rows=G.world?.samples || {};
  return [...materials.keys()].filter(id=>rows[id]).map(id=>({
    id,kind:'material',name:sampleName(id),place:rows[id].place,count:rows[id].count
  }));
}
// Browsing the catalog never writes a record. Put locally eligible samples first.
export function sampleCatalog(point){
  const known=new Map(sampleEntries().map(row=>[row.id,row]));
  const local=new Set(sitesReady()?samplesAt(point.lat,point.lon):[]);
  for(const s of summitSamples){
    if(Math.hypot(s.lat-point.lat,(s.lon-point.lon)*Math.cos(point.lat*Math.PI/180))*111320<32)local.add(s.id);
  }
  return [...materials.keys()].map(id=>({
    id,kind:'material',name:sampleName(id),count:0,...known.get(id),
    nearby:local?.has(id),recorded:known.has(id)
  })).sort((a,b)=>Number(b.nearby)-Number(a.nearby));
}
export function sampleGuide(entry){
  const {id,count}=entry;
  const m=materials.get(id);
  return {scientific:m.scientific,description:t('sample.'+id+'.note',m.description),
    habitat:id==='ice'?t('sample.ice.where','Look beside the ice sculptures on snowy peaks.'):
      id==='glassfiber'?t('sample.glassfiber.where','Look on the rocky edge of the Kīlauea lava pool.'):
      t('sample.regional','Open ground within {meters} m of a reported location',{meters:sampleRadius(id)*1000}),
    stock:number(count)};
}
export function sampleRange({id,name}){
  const point=G.sys.real?.surveyPoint?.();
  if(point)return {name,id,taxon:id,places:[{...point,zoom:10}],distribution:true,material:true};
}
export function collectSample(id,key,place){
  const rows=G.world.samples??={};
  const name=sampleName(id);
  if(!rows[id]){
    rows[id]={place,count:0};
    emit('journal:recorded',{tab:'materials',name,record:{id,kind:'material',name}});
  }else{
    const taken=G.world.sampleSites??=[];
    if(taken.includes(key))return false;
    taken.push(key);
    if(taken.length>512)taken.shift();
    rows[id].count++;
    emit('inv:changed',{id});
    emit('toast',{text:t('sample.pick','Added {name} to your Bag.',{name}),kind:'good'});
  }
  emit('save:request',{});
  return true;
}
