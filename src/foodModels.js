import {classic} from './foodBasics.js';
import {recipe} from './foodCatalog.js';
import {plateRecipe} from './foodRecipes.js';
import {makeDish,foodViewer as createViewer} from './foodBase.js';

export function dish(kind){
  if(kind.endsWith('/plain/none'))return classic(kind);
  return makeDish(kind,recipe(kind),plateRecipe);
}

export function foodViewer(host,items,label){
  return createViewer(host,items,label,dish);
}
