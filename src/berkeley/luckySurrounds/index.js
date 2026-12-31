// Load only the arrival matching the current zoom-14 tile.
const loaders=new Map([
  ['13666,7134',()=>import('./kaohsiung-pier-2.js')],
  ['14371,6491',()=>import('./kyoto-fushimi.js')],
  ['9510,6142',()=>import('./istanbul-109874498.js')],
  ['11642,6918',()=>import('./deccan-102878289.js')],
  ['8759,6088',()=>import('./italia-52332687.js')],
  ['4771,6205',()=>import('./fairmount-three-discs.js')],
  ['6069,9294',()=>import('./jacaranda-4985408721.js')],
  ['6227,9263',()=>import('./carioca-368659554.js')],
  ['4957,6060',()=>import('./boston-embrace.js')],
  ['2815,6536',()=>import('./recent-pasacity.js')],
  ['7907,5310',()=>import('./hibernia-obrien.js')],
  ['8024,6176',()=>import('./iberia-cascada.js')],
  ['4203,6086',()=>import('./prairie-sunform.js')],
  ['9333,4738',()=>import('./visit-itishelsinki.js')],
  ['4686,8744',()=>import('./lima-rodriguez.js')],
  ['2626,6329',()=>import('./pacific-two-figures.js')],
  ['13720,6694',()=>import('./shanghai-bund.js')],
]);
export function arrivalSurrounds(x,y){
  return loaders.get(x+','+y)?.();
}
