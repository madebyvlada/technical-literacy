export const progressCopy = {
  empty: "Копить ещё не начали, впереди вся сумма.",
  started: "Начало положено, до половины цели ещё есть путь.",
  halfway: "Половина пути уже пройдена, цель впереди.",
  close: "До цели осталось немного.",
  reached: "Цель достигнута.",
  exceeded: "В кармашке уже больше, чем нужно для цели.",
} as const;

export type ProgressStage = keyof typeof progressCopy;

export function isProgressStage(value: string | null): value is ProgressStage {
  return value !== null && Object.hasOwn(progressCopy, value);
}

export function pocketProgress(amount: number, target: number) {
  let stage: ProgressStage = "started";
  if (amount > target) stage = "exceeded";
  else if (amount === target) stage = "reached";
  else if (amount === 0) stage = "empty";
  else if (amount / target >= 0.8) stage = "close";
  else if (amount / target >= 0.5) stage = "halfway";

  return { stage, remaining: Math.max(target - amount, 0) };
}
