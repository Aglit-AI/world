// Tier 3 v1. Refit the streetfront screen, stepped cornice and eave
// examples to ordinary low-rise footprints. All dimensions in metres.
const forms=new Map();
function form(names,cap,step,sill,overhang,accent){
  for(const name of names)forms.set(name,{cap,step,sill,overhang,accent});
}
form(['Accra','Lagos','Abidjan','Dakar','Kumasi','Abuja','Douala'],.69,.31,.36,.29,'dark');
form(['Cape Town','Durban','Johannesburg','Pretoria','Soweto'],.52,.32,.32,.27,'light');
form(['Nairobi','Kigali','Kampala','Addis Ababa','Lusaka','Harare'],.57,.28,.34,.31,'tone');
form(['Marrakesh','Casablanca','Rabat','Cairo','Alexandria','Algiers'],.53,.41,.37,.36,'light');
form(['Dubai','Riyadh','Jeddah','Baghdad','Tehran'],.58,.35,.4,.33,'tone');
form(['Delhi','Jaipur','Agra','Lahore','Ahmedabad','Lucknow'],.65,.38,.4,.32,'light');
form(['Chennai','Mumbai','Dhaka','Kolkata','Colombo','Karachi'],.74,.34,.41,.33,'dark');
form(['Bengaluru','Pune','Hyderabad','Kathmandu','Indore'],.61,.32,.36,.3,'tone');

export function southernTrim(name,seed,b){
  const profile=forms.get(name);
  if(!profile||!b||b.size<25||b.height<4||b.height>25)return;
  const narrow=b.size<85,upper=b.height>13;
  const shift=((seed>>>9&3)-1.5)*.016;
  return {...profile,cap:profile.cap+(narrow?-.07:upper?.03:0)+shift,
    step:profile.step+shift/2,overhang:profile.overhang-(narrow?.05:0)};
}
