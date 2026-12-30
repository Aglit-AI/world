
// -----------------------------------------------------------------------------
// LOOKUPS
// -----------------------------------------------------------------------------
function indexById(list) { const m = {}; for (const e of list) m[e.id] = e; return m; }
export const WAYPOINT_MAP = indexById(WAYPOINTS);
export const SHRINE_MAP = indexById(SHRINES);
export const CAMP_MAP = indexById(CAMPS);
export const CHEST_MAP = indexById(CHESTS);
export const SHARD_MAP = indexById(SHARDS);
export const QUEST_OBJECT_MAP = indexById(QUEST_OBJECTS);
export const STRUCTURE_MAP = indexById(STRUCTURES);
