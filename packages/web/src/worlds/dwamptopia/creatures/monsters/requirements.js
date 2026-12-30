// Full-fight requirements. Temporary shells and airborne windows still resolve
// separately. A teammate with a different loadout can always heal or shield.
const rules = new Map([
  ['basaltgolem', { weapon:'hammer', hint:'Hammer strikes only' }],
  ['ferryman', { elements:['tide','rime'], hint:'Tide or Rime damage only' }],
  ['rimewing', { weapon:'bow', elements:['ember'], hint:'Bow strikes or Ember damage' }],
  ['megalodon', { weapon:'glaive', elements:['volt'], hint:'Glaive strikes or Volt damage' }],
]);
const tactics = new Map([
  ['ashhorn','Break the armor with hammer strikes.'],
  ['gloomlily','Burn the briar shell with Ember.'],
  ['christcrane','Use Volt against the crown.'],
  ['creatorlucas','Break blue armor with three hammer strikes or a perfect parry.'],
  ['stormcoil','Shoot with a bow in flight or wait for the landing.'],
  ['pyredrake','Shoot with a bow in flight or wait for the landing.'],
]);
export const requirement = id => rules.get(id);
export function preparation(id) {
  const rule = rules.get(id);
  if (!rule) return tactics.get(id) || '';
  return rule.hint + (id==='rimewing' ? '. Only bows reach it in flight.' : '.') +
    ' Change gear at a waypoint before fighting.';
}
export function damageRoute(rule,weapon,kind,element) {
  if (rule.weapon && weapon===rule.weapon && ['normal','charged','plunge'].includes(kind)) return 'strike';
  return rule.elements?.includes(element) ? element : '';
}
