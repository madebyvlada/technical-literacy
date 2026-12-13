export const pocketSymbols = [
  "baby",
  "bank",
  "barbell",
  "bicycle",
  "boat",
  "book-open",
  "briefcase",
  "camera",
  "coffee",
  "coins",
  "device-mobile",
  "diamond",
  "film-strip",
  "first-aid",
  "game-controller",
  "graduation-cap",
  "hand-coins",
  "headphones",
  "heart",
  "laptop",
  "lightning",
  "monitor",
  "mountains",
  "paint-brush",
  "paw-print",
  "pizza",
  "plant",
  "rocket",
  "shopping-cart",
  "sneaker",
  "star",
  "suitcase",
  "t-shirt",
  "tent",
  "ticket",
  "train",
];

export const icons = ["music", ...pocketSymbols];
export const names = "Музыка,Ребёнок,Банк,Спорт,Велосипед,Лодка,Книга,Работа,Камера,Кофе,Монеты,Телефон,Бриллиант,Кино,Аптечка,Игры,Учёба,Помощь,Наушники,Сердце,Ноутбук,Молния,Монитор,Горы,Рисование,Питомец,Пицца,Растение,Ракета,Покупки,Кроссовки,Звезда,Чемодан,Футболка,Палатка,Билет,Поезд".split(",");
export type Style = {symbol:string; color:string; split:boolean};
export const initial:Style={symbol:"",color:"#737379",split:true};
export function symbolPath(symbol:string){
  return icons.includes(symbol) ? "/mozhno/pocket-symbols/"+symbol+".svg" : "/mozhno/pocket-sample.svg";
}
export function readStyle(id:string):Style{
  try {
    const value=JSON.parse(localStorage.getItem("pocket-style:"+id) || "null");
    if(value && /^#[0-9a-f]{6}$/i.test(value.color)) return value;
  } catch { /* Optional local preferences */ }
  return initial;
}
export function saveStyle(id:string,value?:Style){
  try {
    if(value) localStorage.setItem("pocket-style:"+id,JSON.stringify(value));
    else localStorage.removeItem("pocket-style:"+id);
  } catch { /* Keep the saved goal accessible even without storage. */ }
}
