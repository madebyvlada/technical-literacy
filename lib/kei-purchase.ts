export const sources = {
  split: { title: "Как сейчас", label: "Из «На себя» и «Свободно»", parts: [2000,3000,0] },
  free: { title: "Всё из «Свободно»", label: "Из «Свободно»", parts: [0,5000,0] },
  vacation: { title: "3 000 из «Отпуска»", label: "Из «На себя» и «Отпуска»", parts: [2000,0,3000] },
} as const;
export type Source = keyof typeof sources;
export function isSource(value: unknown): value is Source {
  return typeof value === "string" && Object.hasOwn(sources, value);
}
export function budget(source: Source | null) {
  const [personal, free, vacation] = source ? sources[source].parts : [0,0,0];
  const available = 18000 - free;
  return { personal: 2000-personal, available, vacation: 25000-vacation,
    daily: Math.round(available / 15 / 10) * 10 };
}
export function intent(value: string) {
  const text = value.toLowerCase().replace(/\s+/gu, " ").trim();
  if (/^хватит до зарплаты[?]?$/u.test(text)) return "salary";
  if (/^(можно мне )?(купить )?кроссовки за 5 ?000( ₽| рублей)?[?]?$/u.test(text)) return "shoes";
  return "unknown";
}
