"use client";

import {MoveScreen} from "./move-screen";
import {accountPockets} from "@/lib/account-pockets";
import {nextDeposit,readMoves,applyMoves,adjusted} from "@/lib/moves";
import {Appearance, SymbolIcon} from "./pocket-appearance";
import {initial,readStyle,saveStyle} from "@/lib/pocket-symbols";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { KeiFlow } from "./kei-flow";
import { AccountsScreen } from "./accounts-screen";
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
  const storage="mozhno-moves:"+userId;
  const [moves,update]=useState(()=>readMoves(storage));
  const params=useSearchParams();
  const view=params.get("view");
  const llm=params.get("llm");
  const demo=llm==="loading"||llm==="timeout"||llm==="error"?llm:undefined;
  const [load, setLoad] = useState<LoadState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    let current = true;
    async function read() {
      const profile = client.from("profiles").select("role").eq("id", userId).single();
      const pockets = client.from("pockets").select(pocketFields);
      const request = screen==="new" ? Promise.resolve({data:[],error:null})
        : pockets.order("created_at", { ascending: false }).order("id");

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
  const rows=load.kind==="ready"?load.pockets:[];
  const base=accountPockets(source,rows);
  const cards=applyMoves(base,moves);
  if(isClient&&screen!=="new"&&!cards)return <main className="accounts-page">
    <p role="alert">Состав кармашков изменился. Учебные перемещения не совпадают с текущими остатками.</p>
    <MozhnoButton onClick={()=>{if(confirm("Сбросить только учебные перемещения в этом браузере?")){localStorage.removeItem(storage);update([])}}}>Сбросить учебные перемещения</MozhnoButton>
  </main>;
  if (isClient && screen === "list" && view !== "accounts") {
    return <KeiFlow moves={moves} cards={cards??base} key={view} view={view} client={client} source={source}
      onExit={signOut} exiting={signingOut} exitError={signOutError} />;
  }
  if (isClient && screen==="list" && load.kind==="ready") {
    return <AccountsScreen storage={storage} moves={moves} update={update} source={source} saved={load.pockets} client={client}/>;
  }
  const free=cards?.find(p=>p.id==="free");
  if(free)free.meta="сегодня ~"+formatRubles(adjusted(source,moves).daily);
  const row=rows.find(p=>p.id===id);
  const card=cards?.find(p=>p.id===id);
  const pocket=row&&isClient&&card?{...row,amount_rubles:card.amountRubles}:row;

  if(load.kind==="loading") return <main className="accounts-page"><p role="status">Загружаем данные…</p></main>;
  if(isClient && (screen==="new" || (screen==="edit" && pocket))){
    return <main className="accounts-page pocket-form goal-editor"><PocketForm client={client} pocket={pocket} hasHistory={moves.some(m=>m.from===id||m.to===id)}/></main>;
  }
  if(isClient && screen==="detail" && cards && card){
    return <MoveScreen initial={params.get("action")==="move"?"out":undefined} storage={storage} moves={moves} update={update} cards={cards} id={card.id}>
      {pocket&&<PocketSummary demo={demo} pocket={pocket} client={client} allowEdit/>}
    </MoveScreen>;
  }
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

    {load.kind === "error" && <section className="product-panel accounts-page__header">
      <h2 className="type-title-s">Не удалось загрузить кармашки</h2>
      <p role="alert">Проверь подключение и повтори загрузку.</p>
      <MozhnoButton variant="secondary" onClick={() => {
        setLoad({ kind: "loading" });
        setAttempt((value) => value + 1);
      }}>Повторить</MozhnoButton>
    </section>}
    {load.kind === "ready" && screen === "list" && <>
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

function installments(sum:number){
  if(sum===1) return "Из зарплаты 1 ₽";
  return sum%2 ? "С двух зарплат "+formatRubles(Math.ceil(sum/2))+" и "+formatRubles(Math.floor(sum/2)) : "С двух зарплат по "+formatRubles(sum/2);
}

function PocketSummary({ pocket, allowEdit, client,demo }: {demo?:"loading"|"timeout"|"error"; client: PocketClient; pocket: LivePocket; allowEdit: boolean }) {
  return <>
    {!allowEdit&&<section className="product-panel accounts-page__header" aria-label="Баланс">
      <p className="type-caption accounts-page__note">В кармашке</p>
      <p className="type-display-amount">{formatRubles(pocket.amount_rubles)}</p>
    </section>}
    <section className="product-panel goal-next">
      {allowEdit&&<img src="/accounts/plan.svg" alt=""/>}
      <div>
        <h2 className="type-label-l">{!allowEdit?"Цель":pocket.amount_rubles>=pocket.target_rubles?"Цель достигнута":"Следующее пополнение"}</h2>
        <p className="type-caption accounts-page__note">{allowEdit&&pocket.amount_rubles<pocket.target_rubles
          ? formatRubles(nextDeposit(pocket.target_rubles,pocket.amount_rubles,readStyle(pocket.id).split))+" · цель "+formatRubles(pocket.target_rubles)
          : formatRubles(pocket.target_rubles)}</p>
      {pocket.target_date && <p className="type-caption accounts-page__note">
        К <time dateTime={pocket.target_date}>{new Intl.DateTimeFormat("ru", {
          dateStyle: "long", timeZone: "UTC",
        }).format(new Date(pocket.target_date))}</time>
      </p>}
      </div>
    </section>
    {allowEdit && <PocketProgress key={demo??"normal"} demo={demo} client={client} amount={pocket.amount_rubles} target={pocket.target_rubles} />}
  </>;
}

function PocketForm({ client, pocket,hasHistory }: {hasHistory?:boolean; client: PocketClient; pocket?: LivePocket }) {
  const router = useRouter();
  const [name, setName] = useState(pocket?.name ?? "");
  const [target, setTarget] = useState(pocket?.target_rubles.toString() ?? "");
  const [date, setDate] = useState(pocket?.target_date ?? "");
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [typing,setTyping]=useState(false);
  const [appearance,setAppearance]=useState(false);
  const [style,setStyle]=useState(()=>pocket?readStyle(pocket.id):initial);
  const [words,setWords]=useState(false);
  const [message,setMessage]=useState("");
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
      saveStyle(result.data.id,style);
      if(!pocket) try {sessionStorage.setItem("goal-created",result.data.id)} catch {}
      router.replace(pocket ? `/pockets/${result.data.id}` : "/?view=accounts");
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
      saveStyle(pocket.id);
      router.replace("/?view=accounts");
    } catch {
      setError("Не удалось удалить кармашек. Проверь подключение и попробуй ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  const invalid=Object.values(errors).some(Boolean);
  const remaining=Math.max(0,Number(target)-(pocket?.amount_rubles??0));
  const filled=!invalid && !pocket;
  if(appearance) return <Appearance value={style} name={name} amount={formatRubles(pocket?.amount_rubles??0)}
    close={next=>{if(next)setStyle(next);setAppearance(false)}}/>;
  if(words) return <>
    <button className="goal-back" onClick={()=>{setWords(false);setError("")}}>Назад</button>
    <h1 className="type-title-l">Расскажи Кэи о цели</h1>
    <p>Напиши название и сумму через пробел. Дату можно выбрать на следующем шаге.</p>
    <Field label="На что откладываем?" placeholder="Концерт 4 500 ₽" value={message} onChange={e=>setMessage(e.target.value)}/>
    <MozhnoButton onClick={()=>{
      const match=message.trim().match(/^(.+?)\s+(\d[\d\s]*)\s*₽?$/);
      if(!match){setError("Напиши, например, «Концерт 4 500 ₽».");return}
      setName(match[1]);setTarget(match[2].replace(/\s/g,""));
      if(/концерт/i.test(match[1])) setStyle({...style,symbol:"music",color:"#875af3"});
      setError("");setWords(false);
    }}>Заполнить поля</MozhnoButton>
    {error && <p role="alert">{error}</p>}
  </>;
  return <>
    <Link className="goal-back" aria-label={pocket?"Назад к кармашку":"Назад к счетам"} href={pocket?"/pockets/"+pocket.id:"/?view=accounts"}><img src="/mozhno/item-chevron.svg" alt=""/></Link>
    <header className="pocket-form__heading">
      <h1 className="type-title-l">{pocket?"Настройки кармашка":"Новый кармашек"}</h1>
      {!pocket&&!filled&&<p className="accounts-page__note">На что откладываем? Заполни поля или просто напиши мне словами, остальное посчитаю.</p>}
    </header>
    {!pocket&&!filled&&<div className="goal-ideas">{["Подарок","Поездка","Техника","Подушка","Просто копить"].map((item,i)=>
      <button key={item} onClick={()=>{setName(item);setStyle({...style,symbol:["heart","suitcase","laptop","star","coins"][i]})}}>{item}</button>)}</div>}
    <form className="pocket-form__fields" onSubmit={save} noValidate>
      <Field label="Название" placeholder="Например, концерт" value={name} onChange={e=>setName(e.target.value)} error={attempted||name?errors.name:undefined}/>
      <button type="button" className="goal-row" onClick={()=>setAppearance(true)}><SymbolIcon value={style}/><span>Иконка и цвет<small>Выбрать оформление</small></span></button>
      <Field label="Сколько нужно, ₽" placeholder="0 ₽" onFocus={()=>setTyping(true)} onBlur={()=>setTyping(false)} value={!typing && target && !errors.target ? formatRubles(Number(target)) : target} inputMode="numeric" onChange={e=>setTarget(e.target.value.replace(/[ ₽\u00a0]/g,""))} error={attempted||target?errors.target:undefined}/>
      <div className="goal-date" data-caption={date?new Intl.DateTimeFormat("ru",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(date)):"Не обязательно"}><Field label="К какой дате" value={date} type="date" onChange={e=>setDate(e.target.value)} error={errors.date}/></div>
      {!invalid&&remaining>0&&<fieldset className="goal-plan">
        <legend className="type-title-s">Откуда класть</legend>
        {[true,false].map(split=><label key={String(split)}>
          <input type="radio" name="strategy" checked={style.split===split} onChange={()=>setStyle({...style,split})}/>
          <span>{split?(pocket?.amount_rubles?"Следующий взнос "+formatRubles(nextDeposit(Number(target),pocket.amount_rubles,true)):installments(remaining)):"Сразу из «Свободно»"}<small>{split?"Два взноса по половине цели":"Отложить "+formatRubles(remaining)+" за один раз"}</small></span>
        </label>)}
        <small>Это план. Деньги автоматически не спишутся.</small>
      </fieldset>}
      <MozhnoButton type="submit" size="l" disabled={busy || confirmDelete || invalid}>{busy?"Сохраняю…":pocket?"Сохранить":"Создать кармашек"}</MozhnoButton>
      {!pocket&&!filled&&<MozhnoButton variant="text" onClick={()=>{setError("");setWords(true)}}>Рассказать Кэи словами</MozhnoButton>}
    </form>
    {!hasHistory && pocket?.amount_rubles === 0 && (confirmDelete
      ? <section className="product-panel accounts-page__header" aria-label="Удаление кармашка">
        <p>Удалить «{pocket.name}»? Восстановить кармашек будет нельзя.</p>
        <MozhnoButton variant="secondary" onClick={() => setConfirmDelete(false)} disabled={busy}>Отмена</MozhnoButton>
        <MozhnoButton onClick={remove} disabled={busy}>Подтвердить удаление</MozhnoButton>
      </section>
      : <MozhnoButton variant="text" onClick={() => setConfirmDelete(true)} disabled={busy}>Удалить кармашек</MozhnoButton>)}
    {error && <p role="alert">{error}</p>}
  </>;
}
