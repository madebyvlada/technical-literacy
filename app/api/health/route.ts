export async function GET(request: Request) {
  if (
    process.env.VERCEL_ENV === "preview" &&
    new URL(request.url).searchParams.get("check") === "monitoring"
  ) {
    console.error("[mozhno] KT-4 monitoring check: simulated service unavailable");
    return Response.json({ ok: false, code: "MONITORING_CHECK" }, { status: 503 });
  }

  return Response.json({
    ok: true,
    layer: "server",
    message: "Запрос прошёл от браузера до серверного маршрута",
    revision: process.env.VERCEL_GIT_COMMIT_SHA,
  });
}
