export type KeiMood = "calm" | "typing" | "listening" | "thinking" | "happy" | "undone";

export type TabId = "kei" | "accounts" | "history" | "profile";

export type PurchaseOption = {
  id: string;
  title: string;
  meta: string;
  daily: string;
  dailyNum: string;
  warn?: boolean;
  verdictTitle: string;
  verdictBody: string;
};

export type ChatMessage = {
  id: number;
  role: "user" | "kei";
  text: string;
};

export type ChatThread = {
  id: string;
  group: "Сегодня" | "Вчера" | "На прошлой неделе";
  title: string;
  preview: string;
  query: string;
  headline: string;
  body: string;
  interactivePurchase?: boolean;
};

export type ButterflyPalette = {
  core: string;
  inner: string;
  mid: string;
  edge: string;
  tip: string;
  body: string;
};
