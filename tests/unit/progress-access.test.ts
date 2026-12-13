import { it, expect, vi } from "vitest";
import { createProgressGate } from "../../lib/progress-access";
it("blocks anonymous, wrong user, concurrent and excess calls", async () => {
  const gate = createProgressGate();
  const verify = vi.fn(async (id: string) => id);
  expect(await gate(null, "client", verify)).toBe(false);
  expect(await gate("Bearer admin", "client", verify)).toBe(false);
  const call = (now: number) => gate("Bearer client", "client", verify, now);
  expect(await Promise.all([call(1),call(1)])).toEqual([true,false]);
  for (let i=1;i<10;i++) expect(await call(1+i*10000)).toBe(true);
  expect(await call(200000)).toBe(false);
});

import { withinDemoBudget } from "../../lib/progress-access";
it("only accepts the bounded Lite balance before the defense cutoff",()=>{
  const now=Date.UTC(2026,11,13);
  const balance=(value:unknown)=>({balance:[{usage:"GigaChat",value}]});
  expect(withinDemoBudget(balance(249997989),now)).toBe(true);
  for(const n of [undefined,0,"249997989",249979999,250000001])
    expect(withinDemoBudget(balance(n),now)).toBe(false);
  expect(withinDemoBudget(balance(249997989),Date.UTC(2026,11,19))).toBe(false);
  expect(withinDemoBudget({balance:[{usage:"GigaChat-Pro",value:250000000}]},now)).toBe(false);
});
