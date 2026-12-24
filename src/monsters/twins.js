// Shared with the room referee. The third and fourth moves introduce the
// signatures at 65% and 30% health, just like the other giant encounters.
export function registerTwins(giant) {
  giant('alx','Alx','Keeper of the Snowdrifts',-936,-2944,31,12100,4.3,'rime','cragwhistle',
    ['sweep','orb','quake','storm'],['Glacier Crack','Avalanche Choir'],
    'A shaggy yeti northwest of Nightwatch. Jump the ice ring, then keep moving through the avalanche.','rolls fresh snowballs');
  giant('elon2x','El-On-2x','The Twin Dynamo',4588,-472,34,13700,4.8,'volt','dondolo',
    ['wheel','rush','blast','quake'],['Arc Welder','Double Overload'],
    'A giant robot east of Shellbridge. Evade its charge, cross the targeting lane, then jump its discharge.','polishes two brass flywheels');
}
