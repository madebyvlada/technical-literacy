import { expect, test } from "vitest";
import { pocketFormFields } from "@/lib/live-pockets";

const names = [
  ["только эмодзи", "🌿".repeat(80)],
  ["буквы и эмодзи", "Я🌿".repeat(40)],
] as const;

test.each(names)("%s — 80 символов сохраняются без изменений", (_, name) => {
  const fields = pocketFormFields(name, "500", "");
  expect(fields.errors.name).toBeUndefined();
  expect(fields.values.name).toBe(name);
});

test.each(names)("%s — для 81 символа показана точная граница", (_, name) => {
  const fields = pocketFormFields(name + "🌿", "500", "");
  expect(fields.errors.name).toBe("Введи название от 1 до 80 символов.");
});
