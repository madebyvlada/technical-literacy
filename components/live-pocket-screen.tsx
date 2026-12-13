"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { KeiFlow, PlanBalances } from "./kei-flow";
import { MozhnoNavigation } from "./mozhno-navigation";
import { isSource, type Source } from "@/lib/kei-purchase";
import { PocketCard } from "@/components/pocket-card";
import { PocketProgress } from "@/components/pocket-progress";
import { EmptyNote, Field, MozhnoButton } from "@/components/ui/mozhno-controls";
import { formatRubles } from "@/lib/demo-pockets";
import { createPocketClient, pocketFields, pocketFormFields, type LivePocket, type PocketClient, type PocketRole } from "@/lib/live-pockets";

type Screen = "list" | "detail" | "new" | "edit";
type Loaded = { role: PocketRole; pockets: LivePocket[] };
type LoadState = { kind: "loading" } | { kind: "error" } | ({ kind: "ready" } & Loaded);

export function LivePocketScreen({ screen, id }: { screen: Screen; id?: string }) {
  const [client] = useState(createPocketClient);
  const [source, setSource] = useState<Source | null>(null);
  const [userId, setUserId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      const saved = session?.user.user_metadata?.kei_shoes_v1;
      setSource(isSource(saved) ? saved : null);
      setUserId(session?.user.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, [client]);

  if (!client) return <main className="accounts-page">
    <h1 className="type-title-l">Счета</h1>
    <p role="alert">Подключение к учебной базе не настроено. Проверь адрес и публичный ключ Supabase.</p>
  </main>;

  if (userId === undefined) return <main className="accounts-page"><p role="status">Проверяем вход…</p></main>;
  if (!userId) return <SignIn client={client} />;

  return <AuthenticatedPockets source={source} key={JSON.stringify([userId, screen, id])} client={client} userId={userId} screen={screen} id={id} />;
}

function SignIn({ client }: { client: PocketClient }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await client.auth.signInWithPassword({
        email: String(values.get("email") ?? "").trim(),
        password: String(values.get("password") ?? ""),
      });
      if (result.error) {
        setError(result.error.status === 400
          ? "Не удалось войти. Проверь почту и пароль."
          : "Сервис входа недоступен. Попробуй ещё раз.");
      }
    } catch {
      setError("Сервис входа недоступен. Попробуй ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="accounts-page pocket-form">
    <header className="pocket-form__heading">
      <h1 className="type-title-l">Вход в «Можно»</h1>
      <p className="accounts-page__note">Войди с учебным аккаунтом, чтобы открыть кармашки.</p>
    </header>
    <form className="pocket-form__fields" onSubmit={signIn}>
      <Field label="Почта" name="email" type="email" autoComplete="username" required />
      <Field label="Пароль" name="password" type="password" autoComplete="current-password" required />
      {error && <p role="alert">{error}</p>}
      <MozhnoButton type="submit" size="l" disabled={busy}>{busy ? "Входим…" : "Войти"}</MozhnoButton>
    </form>
  </main>;
}

function AuthenticatedPockets({ client, userId, screen, id, source }: {
  source: Source | null;
  client: PocketClient;
  userId: string;
  screen: Screen;
  id?: string;
}) {
  const view = useSearchParams().get("view");
  const [load, setLoad] = useState<LoadState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    let current = true;
    async function read() {
      const profile = client.from("profiles").select("role").eq("id", userId).single();
      const pockets = client.from("pockets").select(pocketFields);
      const shouldReadDetails = Boolean(id && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id));
      const request = screen === "list"
        ? pockets.order("created_at", { ascending: false }).order("id")
        : shouldReadDetails ? pockets.eq("id", id) : Promise.resolve({ data: [], error: null });

      try {
        const [profileResult, pocketResult] = await Promise.all([profile, request]);
        if (!current) return;
        const role = profileResult.data?.role;
        if (profileResult.error || pocketResult.error || (role !== "client" && role !== "admin")) {
          setLoad({ kind: "error" });
        } else {
          setLoad({ kind: "ready", role, pockets: pocketResult.data ?? [] });
        }
      } catch {
        if (current) setLoad({ kind: "error" });
      }
    }

    void read();
    return () => { current = false; };
  }, [client, userId, screen, id, attempt]);

  async function signOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      const result = await client.auth.signOut({ scope: "local" });
      if (result.error) setSignOutError("Не удалось выйти. Попробуй ещё раз.");
    } catch {
      setSignOutError("Не удалось выйти. Попробуй ещё раз.");
    } finally {
      setSigningOut(false);
    }
  }

  const isClient = load.kind === "ready" && load.role === "client";
  if (isClient && screen === "list" && view !== "accounts") {
    return <KeiFlow key={view} view={view} client={client} source={source}
      onExit={signOut} exiting={signingOut} exitError={signOutError} />;
  }
  const pocket = load.kind === "ready" ? load.pockets[0] : undefined;

  return <main className="accounts-page">
    <header className="accounts-page__header">
      {screen !== "list" && <Link href={isClient ? "/?view=accounts" : "/"}>Назад к счетам</Link>}
      <h1 className="type-title-l">{
        screen === "list" ? (load.kind === "ready" && load.role === "admin" ? "Все учебные кармашки" : "Счета")
          : screen === "new" ? "Новый кармашек"
          : screen === "edit" ? "Настройки кармашка" : pocket?.name ?? "Кармашек"
      }</h1>
      {load.kind === "ready" && <p className="accounts-page__note">
        {isClient ? "Клиент · только свои кармашки" : "Учебный администратор · только просмотр"}
      </p>}
      <MozhnoButton variant="text" onClick={signOut} disabled={signingOut}>Выйти</MozhnoButton>
      {signOutError && <p role="alert">{signOutError}</p>}
    </header>
    {load.kind === "loading" && <p role="status">Загружаем данные…</p>}
    {load.kind === "error" && <section className="product-panel accounts-page__header">
      <h2 className="type-title-s">Не удалось загрузить кармашки</h2>
      <p role="alert">Проверь подключение и повтори загрузку.</p>
      <MozhnoButton variant="secondary" onClick={() => {
        setLoad({ kind: "loading" });
        setAttempt((value) => value + 1);
      }}>Повторить</MozhnoButton>
    </section>}
    {load.kind === "ready" && screen === "list" && <>
      {isClient && <MozhnoNavigation current="/?view=accounts" />}
      {isClient && <PlanBalances source={source}/>}
      {isClient && <Link href="/pockets/new" className="mozhno-button" data-variant="primary" data-size="l">Новый кармашек</Link>}
      {load.pockets.length === 0 ? <section className="product-panel">
        <EmptyNote title="Кармашков пока нет">
          {isClient ? "Создай первый кармашек, чтобы выбрать цель." : "Здесь появятся созданные кармашки."}
        </EmptyNote>
      </section> : <ul className="accounts-pockets__grid">
        {load.pockets.map((entry) => <li key={entry.id}><Link className="pocket-link" href={`/pockets/${entry.id}`}>
          <PocketCard name={entry.name} amount={formatRubles(entry.amount_rubles)} meta={`Цель · ${formatRubles(entry.target_rubles)}`} />
        </Link></li>)}
      </ul>}
    </>}
    {load.kind === "ready" && screen === "detail" && (pocket
      ? <PocketSummary client={client} pocket={pocket} allowEdit={isClient} />
      : <EmptyNote title="Кармашек не найден">Вернись к счетам и открой доступный кармашек.</EmptyNote>)}
    {load.kind === "ready" && (screen === "new" || screen === "edit") && (
      !isClient ? <p role="alert">Эта роль может только просматривать кармашки.</p>
        : screen === "edit" && !pocket ? <EmptyNote title="Кармашек не найден">Вернись к списку и выбери кармашек.</EmptyNote>
          : <PocketForm client={client} pocket={pocket} />
    )}
  </main>;
}

function PocketSummary({ pocket, allowEdit, client }: { client: PocketClient; pocket: LivePocket; allowEdit: boolean }) {
  return <>
    <section className="product-panel accounts-page__header" aria-label="Баланс">
      <p className="type-caption accounts-page__note">В кармашке</p>
      <p className="type-display-amount">{formatRubles(pocket.amount_rubles)}</p>
    </section>
    <section className="product-panel accounts-page__header">
      <h2 className="type-title-s">Цель</h2>
      <p>{formatRubles(pocket.target_rubles)}</p>
      {pocket.target_date && <p className="type-caption accounts-page__note">
        К <time dateTime={pocket.target_date}>{new Intl.DateTimeFormat("ru", {
          dateStyle: "long", timeZone: "UTC",
        }).format(new Date(pocket.target_date))}</time>
      </p>}
    </section>
    {allowEdit && <PocketProgress client={client} amount={pocket.amount_rubles} target={pocket.target_rubles} />}
    {allowEdit && <Link className="mozhno-button" data-variant="on-app" data-size="l" href={`/pockets/${pocket.id}/settings`}>
      Настройки кармашка
    </Link>}
  </>;
}

function PocketForm({ client, pocket }: { client: PocketClient; pocket?: LivePocket }) {
  const router = useRouter();
  const [name, setName] = useState(pocket?.name ?? "");
  const [target, setTarget] = useState(pocket?.target_rubles.toString() ?? "");
  const [date, setDate] = useState(pocket?.target_date ?? "");
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { values, errors } = pocketFormFields(name, target, date, pocket?.target_date);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setAttempted(true);
    if (Object.values(errors).some(Boolean)) return;

    setBusy(true);
    setError("");
    try {
      const request = pocket ? client.from("pockets").update(values).eq("id", pocket.id) : client.from("pockets").insert(values);
      const result = await request.select("id").single();
      if (result.error || !result.data) {
        setError("Не удалось сохранить кармашек. Проверь данные и попробуй ещё раз.");
        return;
      }
      router.replace(`/pockets/${result.data.id}`);
    } catch {
      setError("Не удалось сохранить кармашек. Проверь подключение и попробуй ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!pocket || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await client.from("pockets").delete().eq("id", pocket.id).select("id").single();
      if (result.error || !result.data) {
        setError("Не удалось удалить кармашек. Вернись к счетам и обнови список.");
        return;
      }
      router.replace("/?view=accounts");
    } catch {
      setError("Не удалось удалить кармашек. Проверь подключение и попробуй ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <form className="pocket-form__fields" onSubmit={save} noValidate>
      <Field id="live-pocket-name" label="Название" value={name} onChange={(event) => setName(event.target.value)} error={attempted ? errors.name : undefined} />
      <Field id="live-pocket-target" label="Сколько нужно, ₽" value={target} inputMode="numeric" onChange={(event) => setTarget(event.target.value)} error={attempted ? errors.target : undefined} />
      <Field id="live-pocket-date" label="К какой дате (необязательно)" value={date} type="date" onChange={(event) => setDate(event.target.value)} error={attempted ? errors.date : undefined} />
      <MozhnoButton type="submit" size="l" disabled={busy || confirmDelete}>{pocket ? "Сохранить" : "Создать кармашек"}</MozhnoButton>
    </form>
    {pocket?.amount_rubles === 0 && (confirmDelete
      ? <section className="product-panel accounts-page__header" aria-label="Удаление кармашка">
        <p>Удалить «{pocket.name}»? Восстановить кармашек будет нельзя.</p>
        <MozhnoButton variant="secondary" onClick={() => setConfirmDelete(false)} disabled={busy}>Отмена</MozhnoButton>
        <MozhnoButton onClick={remove} disabled={busy}>Подтвердить удаление</MozhnoButton>
      </section>
      : <MozhnoButton variant="text" onClick={() => setConfirmDelete(true)} disabled={busy}>Удалить кармашек</MozhnoButton>)}
    {error && <p role="alert">{error}</p>}
  </>;
}
