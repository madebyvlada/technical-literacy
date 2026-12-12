import { PocketProgress } from "@/components/pocket-progress";

export default async function Demo({ searchParams }: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;
  const demo = state === "timeout" || state === "error" ? state : "loading";
  return <main className="accounts-page">
    <h1 className="type-title-l">Проверка объяснения</h1>
    <p>Учебная имитация без вызова ИИ. Накоплено 600 ₽ из 1 000 ₽.</p>
    <nav aria-label="Сценарии проверки">
      <a href="?state=loading">Ожидание</a> · <a href="?state=error">Ошибка</a> · <a href="?state=timeout">Таймаут</a>
    </nav>
    <PocketProgress key={demo} amount={600} target={1000} demo={demo} />
  </main>;
}
