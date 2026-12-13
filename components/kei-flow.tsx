"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { budget, intent, sources, isSource, type Source } from "@/lib/kei-purchase";
import type { PocketClient } from "@/lib/live-pockets";
import { formatRubles as money } from "@/lib/demo-pockets";
import { MozhnoButton as Button } from "./ui/mozhno-controls";
import { MessageComposer } from "./ui/message-composer";
import { MozhnoNavigation as Tabs } from "./mozhno-navigation";

const question = "Можно мне кроссовки за 5 000?";
export function PlanBalances({source}:{source:Source|null}){
  const values=budget(source);
  return <section className="kei-plan kei-stack product-panel">
    <h2 className="type-title-s">План Кэи</h2>
    {(["На себя","Свободно","Отпуск"]).map((label,i)=>
      <div className="kei-row" key={label}><span>{label}</span>
        <strong>{money([values.personal,values.available,values.vacation][i])}</strong>
      </div>)}
    <p className="accounts-page__note type-caption">Учебные остатки {source?"после покупки":"до покупки"}. Личные цели ниже считаются отдельно.</p>
  </section>;
}

const note = "type-caption accounts-page__note";
type SavePlan = (value: Source | "start") => Promise<void>;
type Props = {
  source: Source | null; client?: PocketClient; persist?: SavePlan; view: string | null;
  onExit: () => void; exiting: boolean; exitError: string;
};

function Row({ title, meta, amount, children }: {
  title: string; meta: string; amount: string; children?: React.ReactNode;
}) {
  return <article className="product-panel kei-feed__card">
    <div className="kei-feed__card-body">
      <div><p className="type-label-l">{title}</p><p className={note}>{meta}</p></div>
      <p className="type-label-l kei-feed__amount">{amount}</p>
    </div>{children}
  </article>;
}

function Sheet({ initial, persist, close }: {
  initial: Source | null; persist: SavePlan; close: (saved?: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [selecting,setSelecting] = useState(Boolean(initial));
  const [choice,setChoice] = useState<Source>(initial ?? "split");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  const plan = budget(choice);
  async function save() {
    if (busy) return;
    if (selecting) { setSelecting(false); return; }
    setBusy(true);
    setError(false);
    try {
      await persist(choice);
      close(true);
    } catch { setBusy(false); setError(true); }
  }
  return <dialog ref={ref} className="kei-sheet" aria-labelledby="sheet-title"
    onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
    <div className="kei-stack">
      <div>
        <div className="kei-row"><h2 className="type-title-s" id="sheet-title">{selecting ? "Откуда списать 5 000 ₽" : "Оплачено 5 000 ₽"}</h2>
          <Button variant="text" aria-label="Закрыть" disabled={busy} onClick={()=>close()}>✕</Button></div>
        <p className={note}>{selecting ? "Кэи пересчитает план под твой выбор" : "Спортмастер · одежда и обувь · учебная покупка"}</p>
      </div>
      {selecting ? <div>{(["split","free","vacation"] as const).map(key =>
        <label key={key} className="kei-source">
          <input type="radio" name="source" checked={key===choice} onChange={()=>setChoice(key)} />
          <span><strong>{key==="split" ? "Из двух кармашков" : sources[key].title}</strong><br/>
            <span className={note}>{key==="split" ? "2 000 из «На себя» и 3 000 из «Свободно»" : key==="free" ? "В «На себя» останется 2 000" : "Ещё 2 000 из «На себя»"} · сегодня ~{money(budget(key).daily)}</span>
          </span>
        </label>)}</div> : <>
        <div className="kei-chat__options">{sources[choice].parts.map((amount,i)=>amount>0 &&
          <button key={i} className="kei-row" disabled={busy} onClick={()=>setSelecting(true)}>
            <span>Из «{["На себя","Свободно","Отпуск"][i]}»<br/><span className={note}>Останется {money([plan.personal,plan.available,plan.vacation][i])}</span></span>
            <strong>−{money(amount)} ›</strong>
          </button>)}</div>
        <p className="accounts-page__note">Сегодня можно ещё ~{money(plan.daily)}</p>
      </>}
      {error && <p role="alert">Не удалось сохранить. Проверь связь и повтори.</p>}
      <footer>
        {!selecting && <Button size="l" variant="secondary" disabled={busy} onClick={()=>setSelecting(true)}>Списать иначе</Button>}
        <Button size="l" disabled={busy} onClick={save}>{busy ? "Сохраняю…" : "Готово"}</Button>
      </footer>
    </div>
  </dialog>;
}

function Explanation({client}: {client:PocketClient}) {
  const [text,setText]=useState("");
  const [status,setStatus]=useState("Кэи думает…");
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    async function run(){
      setStatus("Кэи думает…");
      setText("");
      try {
        const session=(await client.auth.getSession()).data.session;
        if (controller.signal.aborted) return;
        if (!session) throw Error();
        const response=await fetch("/api/pocket-progress?stage=shoes", {
          method:"POST", headers:{Authorization:"Bearer "+session.access_token},
          redirect:"error", signal:AbortSignal.any([controller.signal,AbortSignal.timeout(9000)]),
        });
        if (!response.ok) throw Error();
        const result=await response.json();
        if (controller.signal.aborted) return;
        setText(result.text);
        setStatus(result.source==="model" ? "Объяснение ИИ" : result.source==="fixture" ? "Учебная заглушка · без вызова ИИ"
          : result.reason==="timeout" ? "Время ожидания истекло" : "Обычный расчёт · ИИ недоступен");
      } catch {
        if (controller.signal.aborted) return;
        setText("Из свободных денег уйдут 3 000 ₽, поэтому дневной остаток уменьшится на 200 ₽.");
        setStatus("Обычный расчёт · ИИ недоступен");
      }
    }
    void run();
    return ()=>controller.abort();
  },[client,attempt]);
  return <div role="status"><p>{text}</p><p className={note}>{status}</p>
    {/недоступен|истекло/.test(status) && <Button variant="secondary" onClick={()=>retry(n=>n+1)}>Повторить</Button>}</div>;
}

export function KeiPreview({view}:{view:string}){
  const [source,setSource]=useState<Source|null>(null);
  useEffect(()=>{
    try {
      const value=localStorage.getItem("kei-demo-v1");
      setSource(isSource(value) ? value : null);
    } catch { /* The sheet will report a storage error if saving fails. */ }
  },[]);
  const persist: SavePlan=async value=>{
    localStorage.setItem("kei-demo-v1",value);
    setSource(isSource(value) ? value : null);
  };
  if(view==="accounts") return <main className="accounts-page">
    <h1 className="type-title-l">Счета</h1><PlanBalances source={source}/>
    <Link href="/?view=accounts" className="mozhno-button" data-variant="primary">Открыть личные кармашки</Link>
    <Tabs current="/?view=accounts"/>
  </main>;
  return <KeiFlow key={view} view={view} source={source} persist={persist}
    onExit={()=>location.assign("/")} exitError="" exiting={false}/>;
}

export function KeiFlow({client,source,view,onExit,exiting,exitError,persist}:Props) {
  const savePlan: SavePlan=persist ?? (async value=>{
    if(!client) throw Error();
    const result=await client.auth.updateUser({data:{kei_shoes_v1:value}});
    if(result.error || result.data.user?.user_metadata.kei_shoes_v1!==value) throw Error();
  });
  const [message,setMessage]=useState("");
  const [step,setStep]=useState<"answer"|"why"|"take"|"later"|"cancel"|"afraid">("answer");
  const [sheet,setSheet]=useState(false);
  const [resetting,setResetting]=useState(false);
  const [resetError,setResetError]=useState(false);
  const [undone,setUndone]=useState(false);
  const plan=budget(source);
  async function restart(){
    setResetting(true);
    setResetError(false);
    try {
      await savePlan("start");
    } catch {setResetError(true);}
    finally {setResetting(false);}
  }
  const ask=(value:string)=>{setMessage(value);setStep("answer");window.scrollTo(0,0);};
  const sheetView=sheet && <Sheet initial={source} persist={savePlan} close={saved=>{setSheet(false);if(saved) ask("");}}/>;
  const purchase=source && <Row title="Записала кроссовки" amount="−5 000 ₽" meta={sources[source].label}>
    <Button variant="secondary" onClick={()=>setSheet(true)}>Списать иначе</Button>
  </Row>;
  const past=<>
    <Row title="Записала в «Свободно»" amount="−1 890 ₽" meta="Wildberries, 9:12" />
    <Row title="Записала в «Еду»" amount="−640 ₽" meta="Пятёрочка, вчера в 19:40" />
  </>;
  if(message){
    const kind=intent(message);
    const buying=kind==="shoes" && !source;
    return <main className="accounts-page kei-chat">
      <header className="kei-chat__header">
        <button className="pocket-details__icon-button" aria-label="Назад" onClick={()=>ask("")}><img src="/accounts/back.svg" alt="" /></button>
        <img src="/mozhno/kei-chat.svg" alt="" />
        <div className="kei-chat__identity"><h1 className="type-label-l">Кэи</h1><p className={note}>на связи</p></div>
        <span className="kei-chat__available type-label-l">~{money(plan.daily)}</span>
      </header>
      <p className="kei-chat__message">{message}</p>
      <section className="product-panel kei-chat__reply" aria-label="Ответ Кэи">
        {kind==="unknown" ? <>В учебном примере я могу разобрать покупку кроссовок или остаток до зарплаты.
          <Button onClick={()=>ask(question)}>{question}</Button></> :
          kind==="salary" ? <p>До зарплаты 15 дней. В «Свободно» {money(plan.available)}, это около {money(plan.daily)} в день.</p> :
          source ? <>Покупка уже записана. {sources[source].label}. <Button variant="secondary" onClick={()=>setSheet(true)}>Списать иначе</Button></> :
          step==="later" ? "Отложим покупку. Деньги остались в кармашках." :
          step==="cancel" ? "Хорошо, ничего не меняю." :
          step==="afraid" ? "Можно вернуться к решению позже. Я ничего не списала." :
          <p>Можно. Аренда и отпуск не пострадают. Взять сейчас или отложить?</p>}
        {buying && (step==="answer" || step==="why") && <>
          {step==="why" && (client ? <Explanation client={client}/> : <p role="status">Из свободных денег уйдут 3 000 ₽. За 15 дней это на 200 ₽ меньше в день. Учебный расчёт без ИИ.</p>)}
          <div className="kei-chat__options">
            <div><p className="type-label-m">Если взять сейчас</p><p className={note}>2 000 из «На себя» + 3 000 из «Свободно» · до 1‑го ~1 000 ₽ в день</p></div>
            <div><p className="type-label-m">Если отложить</p><p className={note}>по ~350 ₽ в день 2 недели · сегодня можно ~850 ₽</p></div>
          </div>
          <div className="kei-chat__actions">
            <Button onClick={()=>setStep("take")}>Беру</Button>
            <Button variant="secondary" onClick={()=>setStep("later")}>Отложить</Button>
            <Button variant="text" onClick={()=>setStep("cancel")}>Не сейчас</Button>
          </div>
        </>}
        {buying && ["later","cancel","afraid"].includes(step) && <Button onClick={()=>ask("")}>На главную</Button>}
      </section>
      {buying && step==="take" && <>
        <p className="kei-chat__message">Беру</p>
        <section className="product-panel kei-chat__reply">
          <p>Спишу 2 000 из «На себя» и 3 000 из «Свободно». Если захочешь иначе, поменяешь после оплаты.</p>
          <Button variant="secondary" onClick={()=>setSheet(true)}>Оплатить телефоном</Button>
          <p className={note}>Учебная покупка без настоящего платежа</p>
        </section>
      </>}
      <div className="kei-dock">
        {buying && <div className="kei-dock__hints">
          <Button variant="on-app" onClick={()=>setStep("why")}>Почему можно?</Button>
          <Button variant="on-app" onClick={()=>setStep("afraid")}>Мне страшно тратить</Button>
          <Button variant="on-app" onClick={()=>setStep("later")}>А если подождать скидку?</Button>
        </div>}
        <MessageComposer onSend={ask}/>
      </div>{sheetView}
    </main>;
  }
  if(view==="history" || view==="payments" || view==="more"){
    return <main className="accounts-page">
      {view==="history" ? <><h1 className="type-title-l">История</h1><div className="kei-feed__cards">{purchase}{past}</div></>
        : view==="payments" ? <><h1 className="type-title-l">Платежи</h1>
          <Row title="Спортмастер" meta="Учебная покупка · кроссовки" amount="5 000 ₽">
            <Button onClick={()=>ask(question)}>{source ? "Посмотреть покупку" : "Обсудить с Кэи"}</Button>
          </Row></>
        : <><h1 className="type-title-l">Ещё</h1><section className="product-panel kei-stack">
          <p>{client ? "Клиент · учебный профиль" : "Демо · сохранение в этом браузере"}</p><p className={note}>Покупка изменяет только учебный план. Личные цели во вкладке «Счета» сохраняются отдельно.</p>
          {source && <Button disabled={resetting} onClick={restart}>Начать учебную покупку заново</Button>}
          {resetError && <p role="alert">Не удалось начать заново. Повтори попытку.</p>}
          <Button disabled={exiting || resetting} variant="secondary" onClick={onExit}>{client ? "Выйти" : "Открыть приложение"}</Button>
          {exitError && <p role="alert">{exitError}</p>}</section></>}
      <Tabs current={view==="history" ? "/?view=history" : view==="payments" ? "/?view=payments" : "/?view=more"}/>{sheetView}
    </main>;
  }
  return <main className="accounts-page kei-home">
    <h1 className="sr-only">Кэи</h1>
    <section className="product-panel kei-today" aria-label="Сегодня можно">
      <div className="kei-today__content">
        <div><p className={note}>Сегодня можно</p>
          <p className="type-display-amount">{money(plan.daily).split("₽")[0]}<span className="type-display-currency">₽</span></p>
          <p className="type-body-m accounts-page__note">до зарплаты 15 дней</p></div>
        <div className="kei-today__dots" aria-hidden="true"><i/><i/><i/></div>
      </div><img src="/mozhno/kei-today.svg" alt=""/>
    </section>
    <section className="kei-feed">
      <header className="accounts-section-header"><h2 className="type-title-s">От Кэи</h2>
        <Link href="?view=history">Все действия <img src="/accounts/section-chevron.svg" alt=""/></Link></header>
      <div className="kei-feed__cards">
        {purchase || <Row title="Аренда приносит 13% до 1 ноября" amount="25 000 ₽" meta={undone?"Действие отменено в демо":"Перевела на накопительный, +134 ₽"}>
          <Button variant="secondary" onClick={()=>setUndone(!undone)}>{undone?"Вернуть":"Отменить"}</Button></Row>}
        {past}
      </div>
    </section>
    <div className="kei-dock">
      <div className="kei-dock__hints">
        <Button variant="on-app" onClick={()=>ask(question)}>Можно мне…?</Button>
        <Button variant="on-app" onClick={()=>ask("Хватит до зарплаты?")}>Хватит до зарплаты?</Button>
        <Link className="mozhno-button" data-variant="on-app" href="?view=accounts">Кармашки</Link>
      </div>
      <MessageComposer label="Спроси Кэи" onSend={ask}/>
    </div><Tabs current="/"/>{sheetView}
  </main>;
}
