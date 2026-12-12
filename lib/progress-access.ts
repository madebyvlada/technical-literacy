// One allowed demo user per server process. A hosting-level quota is still required.
export function createProgressGate() {
  let next = 0;
  let remaining = 10;
  return async (header: string | null, allowed: string | undefined,
    verify: (token: string) => Promise<string | undefined>, now = Date.now()) => {
    if (!allowed || !header?.startsWith("Bearer ") || now < next || !remaining) return false;
    const id = await verify(header.slice(7)).catch(() => undefined);
    if (id !== allowed || now < next || !remaining) return false;
    next = now + 10000;
    remaining--;
    return true;
  };
}
