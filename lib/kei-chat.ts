import {formatRubles as rub} from "./demo-pockets";
import type {AccountPocket} from "./account-pockets";
import {intent} from "./kei-purchase";

export const situations = {
  keiExpense:"Обсуждается неожиданная трата. Покажи, что можно пересмотреть дневной ориентир без автоматических списаний.",
  keiCompare:"Покупка по сниженной цене оставляет больше денег или уменьшает недостающую сумму. Решать можно позже.",
  keiClarify:"Пока непонятно, о чём вопрос. Мягко предложи уточнить, речь о покупке или об остатке.",
  keiPrice:"Для сравнения вариантов покупки нужна цена в рублях. Спроси только цену.",
  keiDiscount:"Человек хочет сравнить цену со скидкой. Уточни размер скидки в процентах.",
  keiFree:"На покупку хватает свободных средств. Дневной запас уменьшится, обязательные платежи защищены.",
  keiPersonal:"На покупку хватает личного кармашка. Свободный дневной запас не изменится.",
  keiTight:"После покупки на день останется мало. Можно подождать, выбор за человеком.",
  keiShort:"Без денег на обязательные расходы и цели не хватает. Можно вернуться к покупке позже.",
  keiSalary:"Дневной ориентир получается делением свободного остатка на дни до зарплаты.",
  keiWait:"Покупка только обсуждается. Можно спокойно взять паузу, деньги на месте.",
  keiSave:"Можно откладывать частями с будущих зарплат, сейчас ничего не меняется.",
  keiPocket:"Просмотр остатка кармашка ничего не меняет. Деньги в других кармашках остаются на месте.",
};
export type Situation=keyof typeof situations;
export function isSituation(s:string|null):s is Situation {return !!s && Object.hasOwn(situations,s)}
export type Turn={question:string; answer:string; price?:number; stage?:Situation; prior?:Situation; shoes?:boolean;
  details?:string[]; hints?:string[]; pending?:"price"|"discount"|"expense"; freeOnly?:boolean};
type Plan={available:number;personal:number;daily:number};
const daily=(sum:number)=>rub(Math.floor(sum/15));
const normalize=(s:string)=>s.toLowerCase().replace(/ё/g,"е").replace(/\s+/gu," ").trim();

export function reply(question:string,previous:Turn|undefined,plan:Plan,cards:AccountPocket[],recorded:boolean):Turn {
  const q=normalize(question);
  const say=(answer:string,extra:Partial<Turn>={}):Turn=>({question,answer,prior:previous?.stage,...extra});
  const old=previous?.price;
  const again={price:old,shoes:previous?.shoes,freeOnly:previous?.freeOnly};
  const balance="Хватит до зарплаты?";
  const options=["Можно мне…?",balance,"Сколько в кармашках?"];
  if(/^(привет|здравствуй|что ты умеешь|помоги)[!?. ]*$/.test(q))return say("Я Кэи. Могу прикинуть, сколько останется после покупки, или посмотреть кармашки. Что обсудим?",{hints:options});
  if(/^(спасибо|понятно|окей|ясно)[.! ]*$/.test(q))return say("Я рядом, если захочешь ещё что-то прикинуть.",{...again,hints:options});
  if(/^(случилось|план поехал)|непредвиденн|внепланов|пришлось потратить|потратил[аи]? /.test(q)||previous?.pending==="expense"&&/^\d/.test(q)){
    const amounts=q.match(/\d+(?: \d{3})*/g)??[];
    const cost=Number(amounts[0]?.replaceAll(" ",""));
    if(amounts.length!==1||!Number.isSafeInteger(cost)||cost<1||/[-−.,]\d|тыс|\dк/.test(q))
      return say("Давай пересчитаем план. Сколько ушло из «Свободно»? Напиши сумму в целых рублях.",{pending:"expense"});
    const rest=plan.available-cost;
    return say(rest<0?`В «Свободно» не хватает ${rub(-rest)}. Проверь, из какого кармашка прошла трата. Я ничего не меняла.`:
      `Если учесть расход ${rub(cost)}, останется ${rub(rest)} на 15 дней, примерно ${daily(rest)} в день. Это расчёт, расход не записан.`,{stage:rest<0?"keiShort":"keiExpense",hints:options});
  }
  if(/не сейчас|отмен[аи]|передумал|не беру|не покупа/.test(q))return say("Хорошо, ничего не меняю.",{hints:options});
  if(/страш|боюсь|тревож|сомнева/.test(q))return say("Можно взять паузу. Я ничего не списала. Хочешь сравнить с вариантом подешевле?",{...again,stage:"keiWait",hints:old?["А если скидка 20%?","Отложить","Не сейчас"]:options});
  if(/в день|ежедневно|каждый день/.test(q)&&/\d/.test(q)&&!/куп|после/.test(q)){
    const amount=q.match(/\d+(?: \d{3})*/g)??[];
    const perDay=Number(amount[0]?.replaceAll(" ",""));
    if(amount.length!==1||perDay<1||perDay>99999999||/[-−.,]\d|тыс|\dк/.test(q))
      return say("Сколько в день? Напиши одну сумму в целых рублях.");
    const rest=plan.available-perDay*15;
    return say(`За 15 дней уйдёт ${rub(perDay*15)}. `+(rest<0?`Не хватит ${rub(-rest)}. Чтобы уложиться, ориентируйся на ${daily(plan.available)} в день.`:`Хватит. К зарплате останется ${rub(rest)}.`),{...again,stage:"keiSalary",hints:options});
  }
  if(/зарплат|в день|сегодня можно/.test(q)&&!/[0-9]/.test(q)&&!(/после|если/.test(q)&&old)){
    return say(`В «Свободно» ${rub(plan.available)} на 15 дней. ${plan.available?"Если тратить до "+daily(plan.available)+" в день, хватит до зарплаты.":"Свободных денег до зарплаты нет."}`,{...again,stage:"keiSalary",hints:old?["А после покупки?","Не сейчас"]:options});
  }
  if(/скок|сколько|остаток|баланс|что в |кармашк/.test(q)&&(!/[0-9]/.test(q)||q.includes("«"))&&!/после|покупк|будет/.test(q)){
    const found=cards.filter(c=>q.includes(normalize(c.name)) || (c.id==="gifts"&&/подарк|др мам/.test(q)) || (c.id==="vacation"&&/отпуск/.test(q)));
    if(!found.length&&!/кармашк/.test(q))return say("Какой кармашек посмотреть?",{...again,hints:cards.map(c=>"Сколько в «"+c.name+"»?")});
    return say("Вот что сейчас в кармашках.",{...again,stage:"keiPocket",details:(found.length?found:cards).map(c=>c.name+" · "+rub(c.amountRubles)),hints:[balance,"Можно мне…?"]});
  }
  if(/отложить|копить|подождать/.test(q)&&old&&!/скид|\d/.test(q))
    return say(`Если разделить ${rub(old)} на три зарплаты, получится примерно по ${rub(Math.ceil(old/3))}. Пока ничего не откладывала.`,{...again,stage:"keiSave",hints:["А если скидка 20%?","Не сейчас"]});
  if(old&&/почему|объясни/.test(q)){
    const fromFree=Math.max(0,old-(previous?.freeOnly?0:plan.personal));
    return say(fromFree>plan.available?"Свободных денег недостаточно, а брать из целей без твоего решения я не буду.":fromFree?
      `На покупку из «Свободно» уйдёт ${rub(fromFree)}. Делю оставшиеся ${rub(plan.available-fromFree)} на 15 дней. Получается примерно ${daily(plan.available-fromFree)} в день вместо ${daily(plan.available)}.`:
      "Покупка целиком помещается в «На себя». Запас на каждый день останется прежним.",{...again,stage:fromFree>plan.available?"keiShort":fromFree===0?"keiPersonal":fromFree*2>plan.available?"keiTight":"keiFree",hints:["Мне страшно тратить","А если со скидкой?","Не сейчас"]});
  }
  if(old&&/за \d+ (месяц|зарплат)|за \d+ (дн|недел)/.test(q)&&/коп|отлож|накоп/.test(q)){
    const count=Number(q.match(/за (\d+)/)?.[1]);
    if(count>=1&&count<=365)return say(`Разделим ${rub(old)} на ${count} взносов. Откладывай примерно по ${rub(Math.ceil(old/count))}. Последний взнос можно уменьшить на разницу. Деньги пока на месте.`,{...again,stage:"keiSave",hints:["Не сейчас",balance]});
  }
  const discount=/%|скид|дешевле/.test(q)||(previous?.pending==="discount"&&!/руб|₽|за /.test(q));
  const values=q.match(/\d+(?: \d{3})*(?:[.,]\d+)?/g)??[];
  const buying=/позволить|возьму|взять|можно|куп|стоит|хочу|потрат|хватит|за |руб|₽|цена|кофе|куртк|кроссов|если|беру/.test(q);
  const follow=!!old&&/почему|после|объясни|все равно|беру|из .?свободно|а если|выйдет/.test(q);
  if(values.length>1||/[-−]\s*\d/.test(q))return say("Назови одну цену в целых рублях.",{pending:"price"});
  if(discount&&/руб|₽/.test(q))return say("Напиши уже сниженную цену без слова «скидка».",{pending:"price"});
  if(discount&&!old)return say("Сколько стоит покупка без скидки?",{pending:"price"});
  if(discount&&!values.length)return say("Какая скидка в процентах?",{...again,stage:"keiDiscount",pending:"discount",hints:["10%","20%","30%"]});
  if(!buying&&!follow&&!discount&&!previous?.pending&&!/^\d[\d .,]*(?:тыс|к)?[?]?$/.test(q))
    return say("Не до конца поняла. Ты про что-то из этого?",{...again,stage:"keiClarify",hints:options});
  if(!values.length&&!follow)return say("Сколько стоит покупка? Напиши цену в рублях.",{stage:"keiPrice",pending:"price"});
  const n=Number(values[0]?.replaceAll(" ","").replace(",", "."))*(/тыс|\d\s*к(?:\s|$|\?)/.test(q)?1000:1);
  if(discount&&!(n>0&&n<100))return say("Напиши скидку больше 0 и меньше 100%.",{...again,pending:"discount"});
  const price=discount?Math.round(old!*(100-n)/100):values.length?n:old!;
  if(!Number.isSafeInteger(price)||price<1||price>99999999)return say("Нужна цена в целых рублях от 1 до 99 999 999.",{pending:"price"});
  const freeOnly=/из .?свободно/.test(q)|| (!!previous?.freeOnly&&(!values.length||discount));
  const shoes=intent(question)==="shoes"|| (!!previous?.shoes&&!values.length&&!freeOnly);
  if(shoes&&recorded)return say("Покупка уже записана. Второй раз не списываю.",{shoes:true,hints:options});
  const personal=freeOnly?0:Math.min(plan.personal,price);
  const free=price-personal;
  const left=plan.available-free;
  const base={price,freeOnly,shoes:shoes&&personal===2000&&left>=0};
  if(left<0)return say(`Для покупки за ${rub(price)} не хватает ${rub(-left)}. Аренду и цели не трогаю.`,{...base,stage:"keiShort",hints:["Отложить","А если со скидкой?","Не сейчас"]});
  const comparison=discount&&old&&old>price?[`Со скидкой дешевле на ${rub(old-price)}.`]:[];
  const tight=free>0&&left*2<plan.available;
  const parts=[personal&&rub(personal)+" из «На себя»",free&&rub(free)+" из «Свободно»"].filter(Boolean).join(" + ");
  return say(tight?"Пока не советую. На каждый день останется меньше половины прежнего запаса.":free?"Можно. Аренда и отпуск не пострадают.":"Хватит из «На себя». В этом кармашке останется "+rub(plan.personal-personal)+".",{
    ...base,stage:comparison.length?"keiCompare":tight?"keiTight":free?"keiFree":"keiPersonal",
    details:[...comparison,`Если взять за ${rub(price)} · ${parts}`,`В «Свободно» останется ${rub(left)} на 15 дней, примерно ${daily(left)} в день.`,`Если подождать, останется ${daily(plan.available)} в день.`],
    hints:[tight?"Почему?":"Почему можно?","Мне страшно тратить","А если подождать скидку?","Всё из «Свободно»",balance]
  });
}
