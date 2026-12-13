import {it,expect,vi} from "vitest";
import {reply,isSituation,situations,type Turn} from "../../lib/kei-chat";
import {accountPockets} from "../../lib/account-pockets";
import {budget} from "../../lib/kei-purchase";
import {createGigaChatProgressClient} from "../../lib/gigachat-progress";
const ask=(q:string,t?:Turn)=>reply(q,t,budget(null),accountPockets(null),false);
it("Уточняет цену, пересчитывает скидку и объясняет последствия",()=>{
 const a=ask("Можно куртку?");
 expect(a.pending).toBe("price");
 const b=ask("12 тысяч",a);
 expect(b.stage).toBe("keiTight");
 const c=ask("Всё из «Свободно»",b);
 expect(c.details?.[1]).toContain("400");
 const d=ask("20%",ask("А если со скидкой?",c));
 expect(d.price).toBe(9600);
 expect(ask("почему?",d).answer).toContain("560");
 expect(ask("Не сейчас",d).price).toBeUndefined();
});
it("Ноль в свободных и недостаток средств",()=>{
 const plan={available:0,personal:600,daily:0};
 expect(reply("кофе за 300",undefined,plan,[],false).stage).toBe("keiPersonal");
 expect(reply("кофе за 700",undefined,plan,[],false).stage).toBe("keiShort");
});
it("Обязательные расходы и цели не участвуют",()=>{
 expect(ask("хочу велосипед за 20 001 ₽").stage).toBe("keiShort");
 expect(ask("ноутбук за 45к").price).toBe(45000);
 expect(ask("Сколько в подарках?").details).toHaveLength(1);
 expect(ask("Сколько в кармашках?").details).toHaveLength(7);
});
it("Не подменяет неизвестный запрос или некорректную сумму покупкой",()=>{
 for(const q of ["погода","-200","кофе 120 или 150","0","куртка за 1.5","оплати аренду"])expect(ask(q).price).toBeUndefined();
});
it("Прежняя операция остаётся отдельной",()=>{
 expect(ask("Можно мне кроссовки за 5 000?").shoes).toBe(true);
 expect(ask("Пальто за 5000").shoes).toBe(false);
 expect(reply("Можно мне кроссовки за 5 000?",undefined,budget("free"),[],true).answer).toContain("уже записана");
});
it("Провайдеру уходят только две стандартные ситуации",async()=>{
 const call=vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({access_token:"fixture",expires_at:Date.now()+100000})).mockResolvedValueOnce(Response.json({model:"test",choices:[{message:{content:"Можно подождать."},finish_reason:"stop"}]}));
 const turn=ask("Куртка за 12456",ask("Хватит до зарплаты?"));
 if(!turn.stage)throw Error();
 await createGigaChatProgressClient("test",call)(turn.stage,undefined,turn.prior);
 const body=String(call.mock.calls[1][1]?.body);
 expect(body).not.toMatch(/Куртка|12456/);
 expect(body).toContain(situations.keiSalary);
 expect(body).toContain(situations.keiTight);
 expect(isSituation("__proto__")).toBe(false);
});
it("Внеплановая трата и проверка дневного плана без списаний",()=>{
 expect(ask("1 500",ask("Случилось")).answer).toContain("1 100");
 expect(ask("Хватит по 1300 в день?").answer).toContain("Не хватит");
 expect(ask("Хватит по 900 в день?").answer).toContain("Хватит");
 expect(ask("Как накопить за 4 месяца?",ask("Куртка за 12000")).answer).toContain("3 000");
});

import {relevant,keiPrompt} from "../../lib/kei-explanation";
it("Отсекает обе пустые реплики, замеченные на сайте",()=>{
 expect(relevant("keiTight","Поняла, жду твоего решения.")).toBe(false);
 expect(relevant("keiCompare","Подожду, посмотрим, что будет дальше.")).toBe(false);
 expect(relevant("keiTight","После покупки на каждый день останется мало денег.")).toBe(true);
 expect(relevant("keiCompare","Скидка оставит больше свободных денег.")).toBe(true);
 expect(relevant("keiCompare","Скидка оставит на 2400 больше.")).toBe(false);
 expect(keiPrompt("keiTight")).toContain(situations.keiTight);
});
