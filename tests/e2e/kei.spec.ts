import { test, expect } from "@playwright/test";
for(const width of [320,393]){
  test("Кэи · покупка, смена плана и история "+width,async ({page})=>{
    await page.setViewportSize({width,height:800});
    await page.goto("/demo");
    const button=(name:string)=>page.getByRole("button",{name,exact:true});
    const nav=(name:string)=>page.getByRole("link",{name,exact:true});
    await expect(button("Можно мне…?")).toBeVisible();
    const field=await page.getByLabel("Спроси Кэи").boundingBox();
    const tabs=await page.getByRole("navigation").boundingBox();
    expect(field!.y+field!.height).toBeLessThan(tabs!.y);
    await button("Можно мне…?").click();
    await button("Беру").click();
    await button("Оплатить телефоном").click();
    await button("Закрыть").click();
    await button("Оплатить телефоном").click();
    await button("Списать иначе").click();
    await page.getByText("3 000 из «Отпуска»").click();
    await button("Готово").click();
    await button("Готово").click();
    await expect(page.getByText("Записала кроссовки")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Из «На себя» и «Отпуска»")).toBeVisible();
    await nav("История").click();
    await expect(page.getByText("Записала кроссовки")).toHaveCount(1);
    await nav("Счета").click();
    await expect(page.getByRole("button",{name:/3\s*000\s*₽ Отпуск/})).toBeVisible();
    await nav("Кэи").click();
    await expect(button("Можно мне…?")).toBeVisible();
  });
}
