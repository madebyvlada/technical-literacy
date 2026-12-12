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
