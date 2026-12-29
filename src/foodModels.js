import {classic} from './foodBasics.js';
import {recipe} from './foodCatalog.js';
import {plateRecipe} from './foodRecipes.js';
import {makeDish,disposeDish,batchToppings,foodViewer as createViewer} from './foodBase.js';

export function dish(kind){
  if(kind.endsWith('/plain/none'))return classic(kind);
  return makeDish(kind,recipe(kind),plateRecipe);
}

export function foodFigure(id,batch=false){
  const obj=dish(id);
  if(batch)batchToppings(obj);
  return {obj,free:()=>disposeDish(obj)};
}

export function foodViewer(host,items,label){
  return createViewer(host,items,label,dish);
}
