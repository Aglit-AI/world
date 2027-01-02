// Spend only measured GPU headroom. The first tier keeps the normal
// mobile budget. A promotion is temporary and never enters saved quality.
export function detailBudget(){
  let limited=false, slow=0, good=0, bad=0, retry=0, boosted=false;
  return {
    get limited(){return limited},
    get boosted(){return boosted},
    reset(){ boosted=false; slow=good=bad=0; },
    sample(now,ms,p95){
      const valid=Number.isFinite(ms)&&ms>0;
      if(boosted){
        bad=(!valid||ms>15||p95>45)?bad+1:0;
        if(bad<2)return false;
        boosted=false; slow=good=bad=0; retry=now+60000;
        return true;
      }
      // Frame pacing also works on browsers without timer queries.
      slow=!limited&&((valid&&ms>19)||p95>48)?slow+1:0;
      if(slow>=2){
        limited=true; slow=good=0; retry=now+60000;
        return true;
      }
      good=now>=retry&&valid&&ms<=11&&p95<38?good+1:0;
      if(good<3)return false;
      if(limited)limited=false;else boosted=true;
      good=slow=0;
      return true;
    }
  };
}
