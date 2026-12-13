import { test, expect } from "@playwright/test";
for(const width of [320,393]){
  test("Вкладки «Можно» "+width,async ({page})=>{
    await page.setViewportSize({width,height:852});
    await page.goto("/demo");
    for(const name of ["Счета","Платежи","Кэи","История","Ещё"]){
      const tab=page.getByRole("navigation").getByRole("link",{name,exact:true});
      await tab.click();
      await expect(tab).toHaveAttribute("aria-current","page");
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all([...document.images].map(img=>img.decode()));
      });
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      await page.screenshot({path:"test-results/tabs/"+width+"-"+name+".png",fullPage:true});
      if(name==="Счета"){
        await expect(page.getByLabel("Баланс")).toContainText("63 190");
        await page.getByRole("button",{name:"Страница 2"}).click();
        await expect(page.getByText("Подарки")).toBeVisible();
      }
      if(name==="Платежи"){
        await page.getByRole("searchbox").fill("Музыка");
        await expect(page.getByText("Кино",{exact:true})).toHaveCount(0);
        await expect(page.getByText("Музыка",{exact:true})).toBeVisible();
      }
      if(name==="История"){
        await page.getByRole("button",{name:"Кэи",exact:true}).click();
        await expect(page.getByText("Wildberries")).toHaveCount(0);
      }
    }
  });
}
