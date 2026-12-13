import {demoPockets,formatRubles,type DemoPocket} from "./demo-pockets";
import {budget,type Source} from "./kei-purchase";
import type {LivePocket} from "./live-pockets";

export type AccountPocket = DemoPocket & {saved?:boolean};

export function accountPockets(source:Source|null,saved:readonly LivePocket[]=[]):AccountPocket[]{
  const plan=budget(source);
  const examples=demoPockets.map(pocket=>{
    if(pocket.id==="free") return {...pocket,amountRubles:plan.available,meta:"сегодня ~"+new Intl.NumberFormat("ru-RU").format(plan.daily)};
    if(pocket.id==="personal") return {...pocket,amountRubles:plan.personal};
    if(pocket.id==="vacation") return {...pocket,amountRubles:plan.vacation};
    return pocket;
  });
  const own=saved.map(row=>({
    id:row.id, name:row.name, amountRubles:row.amount_rubles,
    meta:"Цель · "+formatRubles(row.target_rubles), saved:true,
  }));
  return [examples[0],...own,...examples.slice(1)];
}
