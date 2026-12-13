import {expect, it} from "vitest";
import {accountPockets} from "../../lib/account-pockets";
it("новый кармашек виден рядом со Свободно, цель не увеличивает баланс",()=>{
  const saved=[{id:"fixture",name:"Поездка",target_date:null,amount_rubles:300,target_rubles:7000}];
  const cards=accountPockets(null,saved);
  expect(cards).toHaveLength(8);
  expect(cards[1]).toMatchObject({name:"Поездка",saved:true,amountRubles:300});
  expect(cards.reduce((n,p)=>n+p.amountRubles,0)).toBe(63490);
  for(const source of ["split","free","vacation"] as const){
    const after=accountPockets(source,saved);
    expect(after.reduce((n,p)=>n+p.amountRubles,0)).toBe(58490);
    expect(after[1]).toEqual(cards[1]);
  }
});
