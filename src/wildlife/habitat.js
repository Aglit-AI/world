// These are placement constraints, not additional range evidence. Never infer
// habitat from the player's language, the name of a model, or another species.
// Additional substrates only. The population picker still requires a
// current record in this cell, local activity and a clear footprint.
const snowMammals=new Set(['Ursus maritimus','Vulpes lagopus','Lepus arcticus']);
const iceBirds=new Set(['Aptenodytes forsteri','Pygoscelis adeliae','Pygoscelis antarcticus',
  'Pygoscelis papua','Pagophila eburnea','Pagodroma nivea']);
export function snowSite(name){
  if(snowMammals.has(name))return 'snow';
  if(iceBirds.has(name))return 'iceCoast';
}
const land=new Set(['grass','scrub','woods','field','grounds']);
const oceanMammal=/^(Balaenopteridae|Eschrichtiidae|Delphinidae|Phocoenidae|Otariidae|Phocidae)$/;
const freshwaterFish=/^(Cyprinidae|Leuciscidae|Gobionidae|Nemacheilidae|Siluridae|Prochilodontidae|Channidae|Centrarchidae|Salmonidae|Percidae|Ictaluridae|Cichlidae|Catostomidae|Esocidae|Cottidae|Fundulidae|Poeciliidae|Osmeridae|Acipenseridae|Gasterosteidae|Anguillidae)$/;
const shoreBird=/^(Scolopacidae|Charadriidae|Recurvirostridae|Ardeidae|Threskiornithidae|Rallidae|Haematopodidae)$/;
// Survey and grid IDs differ. Use scientific names for aquatic species
// in mixed families so weasels, badgers and voles retain their land sites.
const bankMammals=new Set(['Lontra canadensis','Ondatra zibethicus']);
export function niche({name,cl,habitat,order,family,places}){
  let site='green',motion='still';
  if(cl==='Aves'){
    motion='bird';
    // Coarse reports of commensals must not populate open wilderness.
    if(places?.[0]?.city?.birdCell!=null&&habitat==='Human Modified')site='urban';
    else if(family==='Spheniscidae'||/^(Procellariiformes|Phaethontiformes|Suliformes)$/.test(order)||
       (family==='Laridae'&&!habitat))site='coast';
    else if(shoreBird.test(family)||habitat==='Wetland'||habitat==='Riverine'||
       (!habitat&&/^(Anseriformes|Podicipediformes|Gaviiformes)$/.test(order)))site='bank';
    else if(habitat==='Coastal'||habitat==='Marine')site='coast';
    else if(habitat==='Forest'||habitat==='Woodland')site='woods';
    else if(habitat==='Shrubland')site='scrub';
    else if(habitat==='Grassland')site='grass';
    else if(habitat==='Rock')site='stone';
  }else if(name==='Enhydra lutris'||oceanMammal.test(family)){
    site='sea';motion='swim';
  }else if(cl==='Actinopterygii'||/^(Carcharhiniformes|Myliobatiformes|Heterodontiformes|Rhinopristiformes|Orectolobiformes)$/.test(order)){
    site=freshwaterFish.test(family)?'fresh':'sea';motion='swim';
  }else if(bankMammals.has(name)||cl==='Amphibia'||order==='Crocodylia'||/^(Emydidae|Chelydridae|Trionychidae|Geoemydidae|Castoridae|Ornithorhynchidae)$/.test(family)){
    site='bank';
  }else if(cl==='Reptilia'){
    site=/^(Cheloniidae|Dermochelyidae)$/.test(family)?'coast':'dry';
  }else if(cl==='Insecta'){
    if(/^(Lepidoptera|Odonata|Hymenoptera|Diptera)$/.test(order))motion='flutter';
    if(order==='Odonata')site='bank';
  }else if(cl==='Mollusca'||cl==='Animalia'){
    if(/^(Unionida|Sphaeriida)$/.test(order)||/^(Cambaridae|Astacidae|Parastacidae|Lymnaeidae)$/.test(family))site='fresh';
    else if(!/^(Stylommatophora|Polydesmida|Scolopendromorpha|Scutigeromorpha|Julida|Spirobolida)$/.test(order)&&!/^(Armadillidiidae|Oniscidae|Philosciidae|Porcellionidae)$/.test(family))site='sea';
  }else if(name==='Puma concolor'||name==='Lynx rufus')site='cover';
  else if(name==='Mephitis mephitis')site='edge';
  else if(order==='Chiroptera')motion='bat';
  else if(order==='Primates'||family==='Sciuridae')site='woods';
  if(site==='sea'&&motion==='still'){
    if(/^(Myopsida|Oegopsida|Sepiida|Octopoda)$/.test(order))motion='swim';
    else site='shallows';
  }
  return {site,motion};
}
export function terrain(roads,x,z){
  const surface=roads.surface(x,z);
  // A narrow stream can be a vector centreline with no raster water cell.
  const kind=roads.fishingWater(x,z,true);
  if(kind||surface==='water'){
    if(kind==='ocean'){
      // Nearshore proxy until bathymetry is available. Require mapped dry ground nearby.
      for(const [dx,dz] of [[9,0],[-9,0],[0,9],[0,-9]]){
        const edge=roads.surface(x+dx,z+dz);
        if((land.has(edge)||edge==='sand'||edge==='stone'||edge==='snow')&&!roads.fishingWater(x+dx,z+dz,true))return ['sea','shallows'];
      }
      return ['sea'];
    }
    if(kind==='lake'||kind==='stream')return ['fresh'];
    return [];
  }
  if(surface==='snow'){
    // Keep penguins and ice-associated seabirds by the ocean, never
    // beside inland lakes or across the Antarctic plateau.
    for(const [dx,dz] of [[16,0],[-16,0],[0,16],[0,-16]]){
      if(roads.fishingWater(x+dx,z+dz,true)==='ocean')return ['snow','iceCoast'];
    }
    return ['snow'];
  }
  if(surface==='urban'||surface==='hard')return ['urban'];
  if(!land.has(surface)&&surface!=='sand'&&surface!=='stone')return [];
  const out=[];
  if(land.has(surface))out.push('green');
  if(surface==='woods')out.push('woods');
  if(surface==='woods'||surface==='scrub')out.push('cover');
  if(land.has(surface)&&surface!=='grounds')out.push('edge');
  if(surface==='scrub'||surface==='woods'||surface==='grass')out.push('scrub');
  if(surface==='grass'||surface==='field')out.push('grass');
  if(surface==='stone')out.push('stone');
  if(surface!=='grounds')out.push('dry');
  for(const [dx,dz] of [[6,0],[-6,0],[0,6],[0,-6]]){
    const type=roads.fishingWater(x+dx,z+dz,true);
    if(type)out.push('bank');
    if(type==='ocean')out.push('coast');
    if(type)break;
  }
  return out;
}
