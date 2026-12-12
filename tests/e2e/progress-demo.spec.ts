import { test, expect } from "@playwright/test";

for (const [state, label] of Object.entries({
  loading: "Готовим объяснение", error: "ИИ недоступно", timeout: "не ответила вовремя",
})) {
  test("Учебный режим " + state, async ({ page }) => {
    let calls = 0;
    page.on("request", r => { if (r.url().includes("/api/pocket-progress")) calls++; });
    await page.goto("/progress-demo?state=" + state);
    await expect(page.getByRole("status")).toContainText(label);
    if (state !== "loading") {
      await page.getByText("Повторить объяснение").click();
      await expect(page.getByRole("status")).toContainText("Учебная заглушка");
    }
    expect(calls).toBe(0);
  });
}
