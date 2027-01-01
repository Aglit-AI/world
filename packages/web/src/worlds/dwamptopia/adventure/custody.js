// Stolen loot is granted only on escape. On capture the player also
// forfeits one matching item, or up to the stolen amount from the wallet.
export function captureLoss({loot},{removeItem,losePocketAgles,t}){
  if(loot==='agles'){
    const lost=losePocketAgles();
    if(lost===2)return t('theft.lostTwo','Caught! You lost the loot and 2 Agles.');
    if(lost===1)return t('theft.lostOne','Caught! You lost the loot and 1 Agle.');
  }else if(removeItem(loot,1)){
    return loot==='sunberry'?t('theft.lostBerry','Caught! You lost the loot and a Sunberry.')
      :t('theft.lostFlower','Caught! You lost the loot and a Wild Daisy.');
  }
  return t('theft.lostLoot','Caught! You lost the stolen loot.');
}
