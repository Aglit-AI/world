import {account} from '../account.js';
import {isPremium,petsFree} from './catalog.js';

let owner='',owned=new Set(),request;
const identity=()=>account.state==='in'?account.who:'';
export const ownsPet=id=>petsFree?isPremium(id):!!owner&&identity()===owner&&owned.has(id);

// Purchases live outside player-editable journey data. A reply for a previous
// account must never populate the current account's stable.
export async function refreshPets(){
  if(petsFree)return false;
  const who=identity();
  if(!who){owner='';owned.clear();return false}
  if(request?.who===who)return request.result;
  const result=(async()=>{
    try{
      const response=await fetch('/pet-shop',{cache:'no-store',signal:AbortSignal.timeout(6000)});
      if(!response.ok&&response.status!==401)return false;
      const data=response.ok?await response.json():{owner:who,owned:[]};
      if(data.owner!==who||identity()!==who)return false;
      const next=new Set(data.owned.filter(isPremium));
      const changed=owner!==who||next.size!==owned.size||[...next].some(id=>!owned.has(id));
      owner=who;owned=next;
      return changed;
    }catch{return false}
  })();
  request={who,result};
  try{return await result}finally{if(request?.result===result)request=null}
}

export async function checkout(id){
  if(petsFree)return {owned:ownsPet(id)};
  const who=identity();
  if(!who)return {signIn:true};
  if(!isPremium(id)||ownsPet(id))return {owned:ownsPet(id)};
  try{
    const response=await fetch('/pet-shop/checkout/'+id,{
      method:'POST',headers:{'X-Journey-Owner':who},cache:'no-store',signal:AbortSignal.timeout(8000)
    });
    if(response.status===401)return {signIn:true};
    if(response.status===409){await refreshPets();return {owned:ownsPet(id)}}
    if(response.ok&&identity()===who){
      const {url}=await response.json();
      if(new URL(url).origin==='https://buy.stripe.com')return {url};
    }
  }catch{}
  return {};
}
