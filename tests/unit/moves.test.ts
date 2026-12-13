import {it,expect} from "vitest";
import {applyMoves,adjusted,canPay} from "../../lib/moves";
import {accountPockets} from "../../lib/account-pockets";
const cards=accountPockets(null);
const move={from:"food",to:"free",amount:500,at:0};
it("Еда → Свободно по Figma, сумма неизменна",()=>{
  const after=applyMoves(cards,[move])!;
  expect(after.find(p=>p.id==="food")?.amountRubles).toBe(6800);
  expect(after[0].amountRubles).toBe(18500);
  expect(after.reduce((n,p)=>n+p.amountRubles,0)).toBe(63190);
  expect(cards[0].amountRubles).toBe(18000);
});
it("не позволяет потратить одни деньги повторно",()=>{
  for(const amount of [0,-5,1.5,7301,NaN])expect(applyMoves(cards,[{...move,amount}])).toBeNull();
  expect(applyMoves(cards,[move,{...move,amount:6900}])).toBeNull();
  for(const to of ["food","missing"])expect(applyMoves(cards,[{...move,to}])).toBeNull();
});
it("Кэи учитывает перемещения",()=>{
  const moves=[{...move,from:"personal"}];
  expect(canPay("split",moves)).toBe(false);
  expect(canPay("free",moves)).toBe(true);
  expect(adjusted("free",moves).available).toBe(13500);
});
