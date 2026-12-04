import { expect, test } from "vitest";
import { pocketFormFields } from "@/lib/live-pockets";

test("название из 80 эмодзи проходит ту же границу длины, что и обычный текст", () => {
  const name = "🌿".repeat(80);
  const fields = pocketFormFields(name, "500", "");
  expect(fields.errors.name).toBeUndefined();
  expect(fields.values.name).toBe(name);
});

test("название длиннее 80 символов остаётся недопустимым", () => {
  const name = "🌿".repeat(81);
  expect(pocketFormFields(name, "500", "").errors.name).toBeDefined();
});
