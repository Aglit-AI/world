// Tier 1 is the installed work, not its city block. A mount is allowed
// to unload with its cell. Reapply the same identity when it returns.
export const handmade=Object.freeze({detailTier:1,protected:true,authored:true});
// On the matching object, either authored tier outranks all bulk inputs.
// A travel pin or draft tier label is never a geographic mask.
export const preserved=item=>item.detailTier===0||item.detailTier===1||item.protected===true||
  item.coverageTier===0||item.coverageTier===1;
