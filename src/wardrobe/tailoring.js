// Contemporary combinations inspired by local clothing. Each ID names a
// reusable top, independent of the city, palette, hairstyle and lower garment.
// Base mesh, detail pattern, extra length, torso ease, sleeve ease.
export const tailoring={
  haori:['FieldDay',1,.105,.10,.24],
  happi:['Studio',2,.035,.09,.18],
  jeogori:['Dawn',3,0,.035,.15],
  tang:['Studio',4,.028,.035,.04],
  kurta:['FieldDay',5,.165,.08,.06],
  guayabera:['Studio',6,.04,.055,.02],
  andean:['Dawn',7,.05,.12,.20],
  nordic:['Studio',8,.015,.085,.13],
  breton:['Studio',9,.01,.04,.035],
  alpine:['Track',10,0,.02,.02],
  tunic:['FieldDay',11,.135,.09,.12],
  denim:['Track',12,0,.06,.08],
  bomber:['Track',13,0,.10,.25],
  cardigan:['Studio',14,.035,.04,.05]
};
export const topNames={
  haori:'Haori jacket',happi:'Happi coat',jeogori:'Jeogori wrap',tang:'Tang jacket',
  kurta:'Kurta',guayabera:'Guayabera',andean:'Andean knit',nordic:'Yoke sweater',
  breton:'Breton shirt',alpine:'Alpine jacket',tunic:'Banded tunic',
  denim:'Denim jacket',bomber:'Bomber jacket',cardigan:'Cardigan'
};
export const bottomNames={cargo:'Cargo pants',flareleg:'Flared pants',joggers:'Joggers',aline:'A-line skirt'};

// Each entry is also available directly from Outfit, without browsing cities.
export const cityOutfits=[
  ['kyoto','haori','indigo','cream','wide','night','bell'],
  ['osaka','happi','night','white','tapered','indigo','cuff'],
  ['seoul','jeogori','mint','maroon','aline','rose','puff','maxi'],
  ['hangzhou','tang','maroon','gold','wide','ink','cuff'],
  ['jaipur','kurta','clay','sand','tapered','cream'],
  ['havana','guayabera','cream','oak','wide','slate'],
  ['cusco','andean','maroon','butter','aline','indigo','cuff','midi'],
  ['reykjavik','nordic','slate','cream','tapered','ink','cuff'],
  ['marseille','breton','white','indigo','flareleg','indigo'],
  ['innsbruck','alpine','pine','sand','tapered','walnut'],
  ['marrakesh','tunic','teal','gold','wide','cream','bell'],
  ['sydney','denim','indigo','sand','cargo','sage'],
  ['london','bomber','pine','cream','joggers','night','cuff'],
  ['dublin','cardigan','cream','walnut','pleats','pine',null,'knee']
].map(([city,coat,main,trim,lower,legs,sleeve,hem])=>[city,{
  coat,main,trim,lower,legs,accent:trim,shoes:coat==='bomber'?'white':'walnut',
  boot:'laced',...(sleeve?{sleeve}:{}),...(hem?{hem}:{})
}]);
