// Keep menus lazy. A failed module URL can stay rejected for the page lifetime.
function menuLoader(load,path){
  let pending;
  return ()=>pending??=load()
    .catch(()=>import(path+'?retry='+Date.now()))
    .then(module=>module.default)
    .catch(error=>{pending=null;throw error;});
}

// Location-specific excerpts, checked against the linked sources Dec 26, 2026.
// Location and time zone belong to each listing, never to the game world.
export const branches = [
  {
    // OpenFreeMap way 55954317. Name and location match only.
    name:'Playfield Cafe',displayName:'Café Playfield',aliases:['Café Playfield'],city:'San Francisco',region:'CA',
    number:'Sloat Blvd at',street:'The Great Highway',lat:37.73403,lon:-122.50335,
    menu:'https://www.sfzoo.org/dining-shopping/',
    loadItems:menuLoader(()=>import('./playfieldMenu.js'),'./playfieldMenu.js')
  },
  {
    node:318886206,city:'Berkeley',region:'CA',
    name:'La Burrita',lat:37.8755667,lon:-122.2606291,number:'1832',street:'Euclid Ave',
    menu:'https://www.grubhub.com/restaurant/la-burrita-1832-euclid-ave-berkeley/8601928',
    listing:true,
    loadItems:menuLoader(()=>import('./burritaMenu.js'),'./burritaMenu.js')
  },
  {
    node:2195112047,city:'Berkeley',region:'CA',
    name:'Impression of Lanzhou',aliases:['Lanzhou'],lat:37.8751784,lon:-122.260309,number:'1878',street:'Euclid Ave',
    menu:'https://www.lanzhouberkeley.com/',
    hours:'https://www.lanzhouberkeley.com/contact-us/',
    timeZone:'America/Los_Angeles',schedule:day=>[11,day===0?21:21.5],
    loadItems:menuLoader(()=>import('./lanzhouMenu.js'),'./lanzhouMenu.js')
  },
  {
    node:318886222,city:'Berkeley',region:'CA',
    name:'Bongo Burger',lat:37.8756116,lon:-122.2601289,number:'1839',street:'Euclid Ave',
    menu:'https://eatdr.ink/us/menu/bongo-burger-northside',
    listing:true,
    loadItems:menuLoader(()=>import('./bongoMenu.js'),'./bongoMenu.js')
  },
  {
    node:2195112504,city:'Berkeley',region:'CA',
    name:'Abe’s Cafe',lat:37.8754788,lon:-122.2603679,number:'1842',street:'Euclid Ave',
    menu:'https://www.allmenus.com/ca/berkeley/713829-abes-cafe/menu/',
    listing:true,
    loadItems:menuLoader(()=>import('./abesMenu.js'),'./abesMenu.js')
  },
  {
    node:282388068,city:'Berkeley',region:'CA',
    name:'Caffé Strada',lat:37.8691109,lon:-122.2548636,number:'2300',street:'College Ave',
    hours:'https://caffestrada.com/pages/visit-us',
    menu:'https://caffestrada.com/pages/menu',
    timeZone:'America/Los_Angeles',schedule:day=>[day===0?7:6,24],
    loadItems:menuLoader(()=>import('./stradaMenu.js'),'./stradaMenu.js')
  },
  {
    node:2195112579,city:'Berkeley',region:'CA',
    name:'La Val’s Pizza',lat:37.8754816,lon:-122.2605508,number:'1834',street:'Euclid Ave',
    hours:'https://lavals.com/location-hours/',
    menu:'https://lavals.com/food/',
    timeZone:'America/Los_Angeles',schedule:()=>[11,21],
    loadItems:menuLoader(()=>import('./lavalsMenu.js'),'./lavalsMenu.js')
  }
];

for(const b of branches)b.address=[b.number+' '+b.street,b.city].filter(Boolean).join(', ');
