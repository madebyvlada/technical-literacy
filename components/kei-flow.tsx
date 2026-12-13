"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import {adjusted,canPay,readMoves,type Move} from "@/lib/moves";
import {accountPockets,type AccountPocket} from "@/lib/account-pockets";
import {reply,type Turn,type Situation} from "@/lib/kei-chat";
import { applyMoves } from "@/lib/moves";
import { sources, isSource, type Source } from "@/lib/kei-purchase";
import type { PocketClient } from "@/lib/live-pockets";
import { formatRubles as money } from "@/lib/demo-pockets";
import { MozhnoButton as Button } from "./ui/mozhno-controls";
import { MessageComposer } from "./ui/message-composer";
import { MozhnoNavigation as Tabs } from "./mozhno-navigation";

import { AccountsScreen } from "./accounts-screen";
import { PaymentsScreen, HistoryScreen, MoreScreen } from "./mozhno-tabs";

const question = "Можно мне кроссовки за 5 000?";
const note = "type-caption accounts-page__note";
type SavePlan = (value: Source | "start") => Promise<void>;
type Props = {
  moves?:Move[];cards?:AccountPocket[];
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

function Sheet({ initial, persist, close,moves }: {moves:Move[];
  initial: Source | null; persist: SavePlan; close: (saved?: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [selecting,setSelecting] = useState(Boolean(initial));
  const [choice,setChoice] = useState<Source>(initial ?? "split");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  const plan = adjusted(choice,moves);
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
          <input type="radio" name="source" disabled={!canPay(key,moves)} checked={key===choice} onChange={()=>setChoice(key)} />
          <span><strong>{key==="split" ? "Из двух кармашков" : sources[key].title}</strong><br/>
            <span className={note}>{key==="split" ? "2 000 из «На себя» и 3 000 из «Свободно»" : key==="free" ? "Вся сумма из свободных денег" : "Ещё 2 000 из «На себя»"} · сегодня ~{money(adjusted(key,moves).daily)}</span>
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
        <Button size="l" disabled={busy||!canPay(choice,moves)} onClick={save}>{busy ? "Сохраняю…" : "Готово"}</Button>
      </footer>
    </div>
  </dialog>;
}

function Explanation({client,stage,prior,active}: {client:PocketClient;stage:Situation;prior?:Situation;active:boolean}) {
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
        const response=await fetch("/api/pocket-progress?stage="+stage+(prior?"&prior="+prior:""), {
          method:"POST", headers:{Authorization:"Bearer "+session.access_token},
          redirect:"error", signal:AbortSignal.any([controller.signal,AbortSignal.timeout(9000)]),
        });
        if(response.status===403){setStatus("Расчёт без ИИ · проверь доступ или повтори через 10 секунд");return;}
        if (!response.ok) throw Error();
        const result=await response.json();
        if (controller.signal.aborted) return;
        setText(result.source==="model" ? result.text : "");
        setStatus(result.source==="model" ? "Объяснение ИИ" : result.source==="fixture" ? "Учебная заглушка · без вызова ИИ"
          : result.reason==="mismatch" ? "Показываю расчёт без ИИ" : result.reason==="timeout" ? "Время ожидания истекло" : "Обычный расчёт · ИИ недоступен");
      } catch {
        if (controller.signal.aborted) return;
        setText("");
        setStatus("Обычный расчёт · ИИ недоступен");
      }
    }
    void run();
    return ()=>controller.abort();
  },[client,stage,prior,attempt]);
  return <div role="status"><p>{text}</p><p className={note}>{status}</p>
    {active && /недоступен|истекло|повтори через/.test(status) && <Button variant="secondary" onClick={()=>retry(n=>n+1)}>Повторить</Button>}</div>;
}

export function KeiPreview({view}:{view:string}){
  const [moves,setMoves]=useState<Move[]>([]);
  const [source,setSource]=useState<Source|null>(null);
  useEffect(()=>{
    try {
      setMoves(readMoves("mozhno-demo"));
      const value=localStorage.getItem("kei-demo-v1");
      setSource(isSource(value) ? value : null);
    } catch { /* The sheet will report a storage error if saving fails. */ }
  },[]);
  const persist: SavePlan=async value=>{
    localStorage.setItem("kei-demo-v1",value);
    setSource(isSource(value) ? value : null);
  };
  if(view==="accounts") return <AccountsScreen source={source}/>;
  return <KeiFlow moves={moves} key={view} view={view} source={source} persist={persist}
    onExit={()=>location.assign("/")} exitError="" exiting={false}/>;
}

export function KeiFlow({client,source,moves=[],cards=applyMoves(accountPockets(source),moves)??accountPockets(source),view,onExit,exiting,exitError,persist}:Props) {
  const savePlan: SavePlan=persist ?? (async value=>{
    if(!client) throw Error();
    const result=await client.auth.updateUser({data:{kei_shoes_v1:value}});
    if(result.error || result.data.user?.user_metadata.kei_shoes_v1!==value) throw Error();
  });
  const [thread,setThread]=useState<Turn[]>([]);
  const last=thread.at(-1);
  const [taking,setTaking]=useState(false);
  const latest=useRef<HTMLParagraphElement>(null);
  useEffect(()=>{
    latest.current?.scrollIntoView({block:"start"});
  },[last,taking]);
  const [sheet,setSheet]=useState(false);
  const [resetting,setResetting]=useState(false);
  const [resetError,setResetError]=useState(false);
  const [undone,setUndone]=useState(false);
  const plan=adjusted(source,moves);
  async function restart(){
    setResetting(true);
    setResetError(false);
    try {
      await savePlan("start");
    } catch {setResetError(true);}
    finally {setResetting(false);}
  }
  const buying=last?.shoes && last.price===5000 && !source && canPay("split",moves)
    && (last.stage==="keiFree" || last.stage==="keiTight");
  function ask(value:string){
    setTaking(false);
    if(!value){setThread([]);window.scrollTo(0,0);return;}
    if(buying && /^(беру|беру сейчас)$/i.test(value)){setTaking(true);return;}
    setThread(history=>[...history,reply(value,history.at(-1),plan,cards,!!source)]);
  }
  const sheetView=sheet && <Sheet moves={moves} initial={source} persist={savePlan} close={saved=>{setSheet(false);if(saved) ask("");}}/>;
  const purchase=source && <Row title="Записала кроссовки" amount="−5 000 ₽" meta={sources[source].label}>
    <Button variant="secondary" onClick={()=>setSheet(true)}>Списать иначе</Button>
  </Row>;
  const past=<>
    <Row title="Записала в «Свободно»" amount="−1 890 ₽" meta="Wildberries, 9:12"><Button variant="secondary" disabled>Другой кармашек</Button></Row>
    <Row title="Записала в «Еду»" amount="−640 ₽" meta="Пятёрочка, вчера в 19:40"><Button variant="secondary" disabled>Другой кармашек</Button></Row>
  </>;
  if(last){

    return <main className="accounts-page kei-chat">
      <header className="kei-chat__header">
        <button className="pocket-details__icon-button" aria-label="Назад" onClick={()=>ask("")}><img src="/accounts/back.svg" alt="" /></button>
        <img src="/mozhno/kei-chat.svg" alt="" />
        <div className="kei-chat__identity"><h1 className="type-label-l">Кэи</h1><p className={note}>на связи</p></div>
        <span className="kei-chat__available type-label-l">~{money(plan.daily)}</span>
      </header>
      <div className="kei-thread" role="log" aria-label="Диалог с Кэи">
        {thread.map((turn,index)=>{
          const active=turn===last;
          return <div key={index} className="kei-turn">
            <p ref={active&&!taking?latest:null} className="kei-chat__message">{turn.question}</p>
            <section className="product-panel kei-chat__reply" aria-label="Ответ Кэи">
              <p>{turn.answer}</p>
              {turn.details && <div className="kei-chat__options">
                {turn.details.map((line,i)=><p key={i}>{line}</p>)}
              </div>}
              {turn.stage && (client ? <Explanation client={client} stage={turn.stage} prior={turn.prior} active={active}/> :
                <p className={note}>Учебный расчёт без ИИ</p>)}
              {active && source && last.shoes && <Button variant="secondary" onClick={()=>setSheet(true)}>Списать иначе</Button>}
              {active && !taking && (buying || (last.details && last.price && last.stage!=="keiPocket")) && <>
                {!buying && <p className={note}>Только расчёт. Деньги на месте.</p>}
                <div className="kei-chat__actions">
                  {buying && <Button onClick={()=>ask("Беру")}>Беру</Button>}
                  <Button variant="secondary" onClick={()=>ask("Отложить")}>Отложить</Button>
                  <Button variant="text" onClick={()=>ask("Не сейчас")}>Не сейчас</Button>
                </div>
              </>}
            </section>
          </div>;
        })}
        {buying && taking && <>
          <p ref={latest} className="kei-chat__message">Беру</p>
          <section className="product-panel kei-chat__reply">
            <p>Спишу 2 000 из «На себя» и 3 000 из «Свободно». Если захочешь иначе, поменяешь после оплаты.</p>
            <Button variant="secondary" onClick={()=>setSheet(true)}>Оплатить телефоном</Button>
            <p className={note}>Учебная покупка без настоящего платежа</p>
          </section>
        </>}
      </div>
      <div className="kei-dock">
        <div className="kei-dock__hints">
          {(taking?["Не сейчас"]:last.hints??[]).map((hint,i)=>
            <Button key={i} variant="on-app" onClick={()=>ask(hint)}>{hint}</Button>)}
        </div>
        <MessageComposer onSend={ask}/>
      </div>{sheetView}
    </main>;
  }
  if(view==="history") return <><HistoryScreen moves={moves} cards={cards} source={source} onPurchase={()=>setSheet(true)}/>{sheetView}</>;
  if(view==="payments") return <PaymentsScreen empty={false}/>;
  if(view==="more") return <MoreScreen>
    <section className="kei-stack">
      <p className={note}>{client ? "Клиент · учебный профиль" : "Демо · сохранение в этом браузере"}</p>
      {source && <Button disabled={resetting} onClick={restart}>Начать учебную покупку заново</Button>}
      {resetError && <p role="alert">Не удалось начать заново. Повтори попытку.</p>}
      <Button disabled={exiting || resetting} variant="on-app" onClick={onExit}>{client ? "Выйти" : "Открыть приложение"}</Button>
      {exitError && <p role="alert">{exitError}</p>}
    </section>
  </MoreScreen>;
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
        <Button variant="on-app" onClick={()=>ask("Случилось")}>Случилось</Button>
        <Link className="mozhno-button" data-variant="on-app" href="?view=accounts">Кармашки</Link>
      </div>
      <MessageComposer label="Спроси Кэи" onSend={ask}/>
    </div><Tabs current="/"/>{sheetView}
  </main>;
}
