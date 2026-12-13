import type {AccountPocket} from "./account-pockets";
import {budget,type Source} from "./kei-purchase";

export type Move={from:string;to:string;amount:number;at:number};
export function applyMoves(cards:AccountPocket[],moves:Move[]){
  const rows=cards.map(card=>({...card}));
  for(const move of moves){
    const from=rows.find(p=>p.id===move.from),to=rows.find(p=>p.id===move.to);
    if(!from||!to||from===to||!Number.isSafeInteger(move.amount)||move.amount<=0||move.amount>from.amountRubles) return null;
    from.amountRubles-=move.amount;
    to.amountRubles+=move.amount;
  }
  return rows;
}
export function net(moves:Move[],id:string){
  return moves.reduce((n,m)=>n+(m.to===id?m.amount:m.from===id?-m.amount:0),0);
}
export function adjusted(source:Source|null,moves:Move[]){
  const base=budget(source);
  const available=base.available+net(moves,"free");
  return {available,personal:base.personal+net(moves,"personal"),vacation:base.vacation+net(moves,"vacation"),daily:Math.round(available/150)*10};
}
export function canPay(source:Source,moves:Move[]){
  const p=adjusted(source,moves);
  return Math.min(p.available,p.personal,p.vacation)>=0;
}
export function readMoves(key:string):Move[]{
  try {
    const list=JSON.parse(localStorage.getItem(key)??"[]");
    if(Array.isArray(list)&&list.every(m=>m&&typeof m.from==="string"&&typeof m.to==="string"&&Number.isSafeInteger(m.at)&&Number.isSafeInteger(m.amount)&&m.amount>0))return list;
  }catch{}
  return [];
}

// Две части считаются от цели. Уже внесённые деньги сначала покрывают первую.
export function nextDeposit(target:number,balance:number,split:boolean){
  if(balance>=target)return 0;
  const first=Math.ceil(target/2);
  return (split&&balance<first?first:target)-balance;
}
