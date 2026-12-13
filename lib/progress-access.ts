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

// Reserve almost all of the confirmed 250M Lite freemium package.
// The provider reports a balance, not a billing plan. Fail closed on changes.
export function withinDemoBudget(payload: unknown, now = Date.now()) {
  if (now >= Date.UTC(2026,11,19) || !payload || typeof payload !== "object" || !("balance" in payload)) return false;
  const rows=payload.balance;
  if (!Array.isArray(rows)) return false;
  const value=rows.find(row=>row?.usage==="GigaChat")?.value;
  return Number.isSafeInteger(value) && value>=249_980_000 && value<=250_000_000;
}
