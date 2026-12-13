import {situations, type Situation} from "./kei-chat";

// Reject non-answers even when generation finished normally.
// These are relevance checks, not a proof of factual accuracy.
const required:Record<Situation,RegExp[]>={
  keiExpense:[/расход|трат/,/день|днев|остат/],
  keiCompare:[/скид|дешев|снижени. цен/,/больше|сэконом|меньше|эконом|выгод|сохран/],
  keiClarify:[/покуп|остат|кармаш/,/\?/],
  keiPrice:[/цен|стоит|стоимост|сумм/,/\?/],
  keiDiscount:[/скид|процент/,/\?/],
  keiFree:[/день|днев/,/меньше|уменьш|сниз|сократ/],
  keiPersonal:[/личн|на себя/,/остан|прежн|измен|сохран/],
  keiTight:[/день|днев|зарплат/,/мал[оа]|меньше|сократ|небольш|скромн|огранич|сниз|уменьш/],
  keiShort:[/не хват|недостат|не доста/],
  keiSalary:[/день|днев|дней|дни/,/дел|остат|свободн/],
  keiWait:[/пауз|подожда|спеш|время|позже/],
  keiSave:[/част|отклад|копить|взнос/],
  keiPocket:[/кармаш|остат/,/измен|месте|меня|остан/],
};

export function relevant(stage:Situation,text:string){
  const value=text.toLowerCase().replaceAll("ё","е");
  return value.length<=200 && !/[0-9₽$@\r\n]|https?:|списала|перевела|оплатила|пароль|код карты|жду твоего|посмотрим, что будет|я подожду/u.test(value)
    && required[stage].every(pattern=>pattern.test(value));
}

export function keiPrompt(stage:Situation,prior?:Situation){
  const context=prior?"Предыдущая ситуация для контекста — "+situations[prior]+"\n":"";
  return context+"Задача — перефразируй следующий вывод как короткую реплику Кэи для пользователя. Сохрани причину и последствие. Вывод — "+situations[stage];
}
