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
