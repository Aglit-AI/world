// Pure gear and damage arithmetic, shared by the game and the co-op server.
// No game state, no randomness: every roll is passed in, so the server can
// check a reported hit by calling the same function with the same numbers.
// These mirror src/combat.js (damageEnemy, the enemy strike) and core.js defFactor.
// If combat.js changes its formula, change it here too (GEAR.md, "Co-op").

/** Share of damage that gets through a defence. Mirrors core.js defFactor. */
export function defFactor(def, attackerLevel = 1) {
  return 1 - def / (def + 150 + 10 * attackerLevel);
}

/** Weapon attack from how well it is made (gearparts.js uses the same rule). */
export const atkOfMake = (make) => Math.round(15 + 1.1 * make);

/** Rarity from make: 3/7/12/18/24 and up give rarity 1..5. */
export function rarityOfMake(make) {
  const steps = [3, 7, 12, 18, 24];
  let r = 1;
  for (let i = 0; i < steps.length; i++) if (make >= steps[i]) r = i + 1;
  return r;
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/**
 * Damage a hero deals to an enemy, before shields.
 * o: { atk, mult=1, scale=1, amount?, bonus=0, crit=false, critDmg=0.5,
 *      enemyDef=0, defDown=0, level=1, resist=0, roll=1, reaction=1 }
 * roll is the 0.95..1.05 spread the client rolled; reaction the aura reaction multiplier.
 */
export function heroHit(o) {
  const raw = o.amount != null ? o.amount : o.atk * (o.mult ?? 1) * (o.scale ?? 1);
  const defDown = clamp(o.defDown || 0, 0, 0.9);
  const roll = clamp(o.roll ?? 1, 0.95, 1.05);
  let dmg = raw * (1 + (o.bonus || 0)) * (o.crit ? 1 + (o.critDmg ?? 0.5) : 1)
    * defFactor((o.enemyDef || 0) * (1 - defDown), o.level || 1)
    * (1 - (o.resist || 0)) * roll;
  dmg *= o.reaction ?? 1;
  return Math.max(1, Math.round(dmg));
}

/** Largest damage heroHit can give for these numbers (best roll, crit): a server ceiling. */
export function heroHitMax(o) {
  return heroHit({ ...o, roll: 1.05, crit: true });
}

/** Damage to an elemental shield: dmg times the element-versus-shield multiplier. */
export const shieldHit = (dmg, mult = 1) => dmg * mult;

/**
 * Damage an enemy strike deals to a hero, before the ward.
 * o: { atk, dmg=1, atkDown=0, heroDef=0, level=1, roll=1 }
 */
export function enemyHit(o) {
  const roll = clamp(o.roll ?? 1, 0.95, 1.05);
  return (o.atk || 0) * (o.dmg ?? 1) * (1 - (o.atkDown || 0)) * defFactor(o.heroDef || 0, o.level || 1) * roll;
}

/** The party ward soaks damage first; the rest is lost health (at least 1). */
export function heroTaken(amount, ward = 0) {
  const absorbed = Math.min(Math.max(0, ward), amount);
  const left = amount - absorbed;
  return { absorbed, lost: left > 0 ? Math.max(1, Math.round(left)) : 0 };
}

/** Wear: landed hits a weapon of this rarity takes before it is worn out. Same as gearwear.js. */
export const wearBudget = (rarity) => 1500 + 500 * rarity;

/** Wear share (0..1) after landing more hits. */
export const wearAfter = (wear, hits, rarity) => Math.min(1, (wear || 0) + hits / wearBudget(rarity));
