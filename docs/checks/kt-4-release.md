# КТ-4 · Проверка релиза 7 декабря 2026 года

## Тесты

- Для `47ca104aa0c44bd7441d98fe4eaaa2ac47ba507a` прошли 3 модульных теста и 11 браузерных тестов Chromium. На свежей копии этого коммита с подготовленными зависимостями прошли `npm run build` и `npm run typecheck`.
- Отдельный живой сценарий Supabase прошёл 4 декабря на [свежей копии `b864e6a`](kt-4-live-run.md) и на публичном деплое `a075aec` за 28,6 с. Повторный запуск в свежей копии `47ca104` остановился при загрузке конфигурации, где требовались учётные данные двух тестовых клиентов. Новый живой прогон пока не подтверждён.
- [PR №1 с исправлением](https://github.com/madebyvlada/technical-literacy/pull/1) отмечен GitHub как Merged. В журнале бага есть [падающий](kt-4-pocket-name-before.txt) и [успешный](kt-4-pocket-name-after.txt) прогоны теста.

## Production и откат

| Этап | Деплой | Проверка публичного `/api/health` |
| --- | --- | --- |
| Второй рабочий релиз | [`47ca104`](https://vercel.com/vlada18/technical-literacy/4RhWFyDBgBw42o26HSDnYf73o68E) | `ok: true`, `revision: 47ca104aa0c44bd7441d98fe4eaaa2ac47ba507a` |
| Instant Rollback | [`a075aec`](https://vercel.com/vlada18/technical-literacy/JApk745iUyprLARUM3xcn8QfeEai) | `ok: true`, ответ предыдущей сборки без поля `revision` |
| Manage Rollback → Promote Deployment | [`47ca104`](https://vercel.com/vlada18/technical-literacy/4RhWFyDBgBw42o26HSDnYf73o68E) | `ok: true`, хеш `47ca104` снова виден. В Vercel вернулась подсказка о публикации из `main`. |

Список деплоев снят во время повторной учебной проверки. Синяя стрелка у `a075aec` обозначает версию, на которую переключён публичный домен. После снимка Promote Deployment снова назначил `47ca104` на домен, что подтвердил ответ `/api/health`.

![Vercel Deployments, публичный домен откатан на a075aec](kt-4-rollback.png)

## Мониторинг

В Preview деплое [`47ca104`](https://vercel.com/vlada18/technical-literacy/D2yPTwjQvXnia3Tot1oo1RfCZPn7) запрос `GET /api/health?check=monitoring` вернул HTTP 503 и код `MONITORING_CHECK`. В Runtime Logs есть событие с маршрутом `/api/health`, уровнем `Error` и сообщением из обработчика маршрута.

![Vercel Runtime Logs, ошибка 503 на /api/health](kt-4-monitoring.png)
