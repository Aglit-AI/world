// Tier 1 is the installed work, not its city block. A mount is allowed
// to unload with its cell. Reapply the same identity when it returns.
export const handmade=Object.freeze({detailTier:1,protected:true,authored:true});
export const preserved=item=>item.detailTier===1||item.protected===true;
