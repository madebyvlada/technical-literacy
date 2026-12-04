import { defineConfig, devices } from "@playwright/test";

const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "KT4_TEST_USER_EMAIL",
  "KT4_TEST_USER_PASSWORD",
  "KT4_TEST_SECOND_USER_EMAIL",
  "KT4_TEST_SECOND_USER_PASSWORD",
];
for (const name of required) {
  if (!process.env[name]) throw new Error(`Укажи ${name} для проверки учебной базы КТ-4.`);
}

const url = "http://127.0.0.1:3107";
export default defineConfig({
  testDir: "tests/kt-4",
  workers: 1,
  reporter: "list",
  timeout: 90_000,
  use: { baseURL: url, ...devices["Desktop Chrome"] },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3107",
    url,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
