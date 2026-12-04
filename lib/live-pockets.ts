import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const livePocketsEnabled = Boolean(url?.trim() || key?.trim());

export function createPocketClient() {
  if (!url?.trim() || !key?.startsWith("sb_publishable_")) return null;

  try {
    return createClient(url, key);
  } catch {
    return null;
  }
}

export type PocketClient = NonNullable<ReturnType<typeof createPocketClient>>;
export type PocketRole = "client" | "admin";
export const pocketFields = "id,name,target_rubles,target_date,amount_rubles";

export type LivePocket = {
  id: string;
  name: string;
  target_rubles: number;
  target_date: string | null;
  amount_rubles: number;
};

export function pocketFormFields(name: string, target: string, date: string, previousDate?: string | null) {
  const cleanName = name.trim();
  const amount = Number(target);
  const today = new Date().toISOString().slice(0, 10);
  return {
    values: { name: cleanName, target_rubles: amount, target_date: date || null },
    errors: {
      name: !cleanName || Array.from(cleanName).length > 80 ? "Введи название от 1 до 80 символов." : undefined,
      target: !/^\d+$/.test(target.trim()) || !Number.isSafeInteger(amount) || amount < 1 || amount > 1_000_000_000
        ? "Введи целую сумму от 1 до 1 000 000 000 ₽." : undefined,
      date: date && date !== previousDate && date < today ? "Выбери сегодня или будущую дату." : undefined,
    },
  };
}
