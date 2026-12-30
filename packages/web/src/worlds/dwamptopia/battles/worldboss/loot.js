// Shared by Dream Land and the room referee when they load the arena list.
import { LOOT, row } from '../../equipment/loot/table.js';

Object.assign(LOOT, {
  treelliot: row('boss', 'treelliot_longgrain', 'gleam_dust', 'treelliot_heartknot', [['starsteel_ingot', 1, 3]]),
  sebowl: row('boss', 'sebowl_gloss', 'gleam_dust', 'sebowl_core', [['starsteel_ingot', 1, 3]]),
});
