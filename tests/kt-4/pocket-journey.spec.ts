import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

type TestAccount = { email: string; password: string };

async function signIn(page: Page, account: TestAccount) {
  await page.getByLabel("Почта", { exact: true }).fill(account.email);
  await page.getByLabel("Пароль", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page.getByRole("button", { name: "Войти", exact: true })).toBeHidden({ timeout: 20_000 });
}

test("клиент сохраняет свой кармашек, а другой клиент не видит его", async ({ page, browser }) => {
  const account = { email: process.env.KT4_TEST_USER_EMAIL!, password: process.env.KT4_TEST_USER_PASSWORD! };
  const secondAccount = { email: process.env.KT4_TEST_SECOND_USER_EMAIL!, password: process.env.KT4_TEST_SECOND_USER_PASSWORD! };
  const api = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const session = await api.auth.signInWithPassword(account);
  if (session.error) throw new Error("Проверка не смогла войти тестовым клиентом для очистки записи.");

  const name = `Поездка КТ-4 ${randomUUID()}`;
  const updatedName = `${name} +`;
  let ownPocketId: string | undefined;

  try {
    await page.goto("/?view=accounts");
    await signIn(page, account);
    await expect(page.getByRole("heading", { name: "Счета" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Новый кармашек" })).toBeVisible();
    await expect(page.getByText(name, { exact:true })).toHaveCount(0);
    await page.getByRole("link", { name: "Новый кармашек", exact: true }).click();
    await page.getByLabel("Название", { exact: true }).fill(name);
    await page.getByLabel("Сколько нужно, ₽", { exact: true }).fill("-500");
    const create = page.getByRole("button", { name: "Создать кармашек", exact: true });
    await expect(create).toBeDisabled();
    await expect(page.getByText("Введи целую сумму", { exact: false })).toBeVisible();
    const beforeCreate = await api.from("pockets").select("id").eq("name", name);
    expect(beforeCreate.error).toBeNull();
    expect(beforeCreate.data).toEqual([]);

    await page.getByLabel("Сколько нужно, ₽", { exact: true }).fill("500");
    const createdResponse = page.waitForResponse((response) =>
      new URL(response.url()).pathname === "/rest/v1/pockets" && response.request().method() === "POST",
    );
    await create.click();
    const created = await createdResponse;
    expect(created.status()).toBe(201);
    ownPocketId = (await created.json()).id;
    expect(ownPocketId).toBeTruthy();
    await page.getByRole("link", {name:new RegExp(name)}).click();
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    const detailUrl = page.url();
    await page.reload();
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(page.getByText(/500\s*₽/)).toBeVisible();
    await page.getByRole("link", { name: "Настройки кармашка" }).click();
    await page.getByLabel("Название", { exact: true }).fill(updatedName);
    await page.getByRole("button", { name: "Сохранить", exact: true }).click();
    await expect(page.getByRole("heading", { name: updatedName, exact: true })).toBeVisible();

    const secondContext = await browser.newContext();
    try {
      const secondPage = await secondContext.newPage();
      await secondPage.goto(detailUrl);
      await signIn(secondPage, secondAccount);
      await expect(secondPage.getByText("Кармашек не найден", { exact: true })).toBeVisible();
      await expect(secondPage.getByText(updatedName, { exact: true })).toHaveCount(0);
    } finally {
      await secondContext.close();
    }

    await page.getByRole("link",{name:"Назад к счетам"}).click();
    await page.getByRole("link",{name:"Ещё"}).click();
    await page.getByRole("button", { name: "Выйти", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Вход в «Можно»" })).toBeVisible();
  } finally {
    if (ownPocketId) {
      const result = await api.from("pockets").delete().eq("id", ownPocketId).select("id");
      expect(result.error).toBeNull();
      expect(result.data).toEqual([{ id: ownPocketId }]);
    }
    await api.auth.signOut({ scope: "local" });
  }
});
