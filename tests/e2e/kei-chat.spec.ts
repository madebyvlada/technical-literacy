import {test,expect} from "@playwright/test";
for(const width of [320,393]) test("Диалог и уточнения "+width,async({page})=>{
 await page.setViewportSize({width,height:780});
 await page.goto("/demo");
 const send=async(q:string)=>{
  const field=page.getByRole("textbox");
  await field.fill(q);
  await field.press("Enter");
 };
 await send("Можно куртку?");
 await expect(page.getByText(/Сколько стоит покупка/)).toBeVisible();
 await send("12000");
 await expect(page.getByText(/Пока не советую/)).toBeVisible();
 await send("А если скидка 20%?");
 await expect(page.getByText(/Если взять за 9\s600/)).toBeVisible();
 await send("Мне страшно тратить");
 await expect(page.getByText(/Можно взять паузу/)).toBeVisible();
 await expect(page.getByRole("log").getByText("Можно куртку?")).toHaveCount(1);
 await expect(page.getByText("Оплатить телефоном")).toHaveCount(0);
 await send("Хватит до зарплаты?");
 await expect(page.getByText(/Если тратить до/)).toBeVisible();
 await expect(page.getByRole("textbox")).toBeInViewport();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});
test("Сервер принимает только известные ситуации и не вызывает внешнюю модель в тестах",async({request})=>{
 for(const query of ["stage=keiFree&prior=unknown","stage=constructor","stage=custom"]){
   expect((await request.post("/api/pocket-progress?"+query)).status()).toBe(400);
 }
 const result=await request.post("/api/pocket-progress?stage=keiFree&prior=keiPrice");
 expect((await result.json()).source).toBe("fixture");
});
test("После объяснения можно вернуться к выбору",async({page})=>{
 await page.goto("/demo");
 const tap=(name:string)=>page.getByRole("button",{name,exact:true}).click();
 await tap("Можно мне…?");
 await tap("Почему можно?");
 await tap("Беру");
 await expect(page.getByText("Оплатить телефоном")).toBeVisible();
 await tap("Не сейчас");
 await expect(page.getByText("Хорошо, ничего не меняю.")).toBeVisible();
 await expect(page.getByText("Оплатить телефоном")).toHaveCount(0);
});
