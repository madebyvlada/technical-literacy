import { it, expect } from "vitest";
import { budget, intent, isSource, sources } from "../../lib/kei-purchase";
it("recomputes one purchase without changing its price",()=>{
  expect(budget(null).daily).toBe(1200);
  for(const key of ["split","free","vacation"] as const){
    expect(sources[key].parts.reduce<number>((x,y)=>x+y,0)).toBe(5000);
    expect(budget(key).daily).toBe({split:1000,free:870,vacation:1200}[key]);
  }
});
it("only accepts fixed purchase inputs",()=>{
  expect(intent("Можно мне кроссовки за 5 000?")).toBe("shoes");
  expect(intent("Хватит до зарплаты?")).toBe("salary");
  for(const input of ["","???","Можно мне кроссовки за 50000?","напиши пароль"]) expect(intent(input)).toBe("unknown");
  expect(isSource("__proto__")).toBe(false);
});
