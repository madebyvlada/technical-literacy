"use client";


import { useState, type ReactNode } from "react";
import { TabSheet } from "./tab-sheet";
import { MozhnoNavigation } from "@/components/mozhno-navigation";
import { EmptyNote, ItemRow, MozhnoButton, SearchField } from "@/components/ui/mozhno-controls";
import {formatRubles} from "@/lib/demo-pockets";
import type {Move} from "@/lib/moves";
import type {AccountPocket} from "@/lib/account-pockets";
import { sources, type Source } from "@/lib/kei-purchase";


const subscriptionRows = [
  ["Аренда", "1 ноября · деньги отложены", "/accounts/house.svg", "25 000 ₽"],
  ["Музыка", "5-го · из «Подписок»", "/accounts/music.svg", "299 ₽"],
  ["Кино", "5-го · не открывала месяц", "/mozhno/subscription-film.svg", "399 ₽"],
  ["Облако", "5-го · из «Подписок»", "/mozhno/subscription-cloud.svg", "592 ₽"],
] as const;

export function PaymentsScreen({ empty }: { empty: boolean }) {
  const [query, setQuery] = useState("");
  const [info,setInfo]=useState("");
  const [choice, setChoice] = useState<"cancel" | "keep">();
  const rows = subscriptionRows.filter(([title]) => (!empty || title === "Аренда") && (choice !== "cancel" || title !== "Кино") && title.toLowerCase().includes(query.toLowerCase().trim()));

  return (
    <main className="accounts-page mozhno-tab payments-tab">
      <h1 className="type-title-l">Платежи</h1>
      <SearchField aria-label="Поиск по платежам" placeholder="Услуга, компания или телефон" value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="accounts-actions" aria-label="Быстрые платежи">
        {([["По номеру", "pay-phone"], ["Между своими", "pay-own"], ["QR-код", "qr"], ["ЖКХ", "pay-bills"]] as const).map(([label, icon]) => {
          const content = <><span><img src={icon === "qr" ? "/accounts/qr.svg" : `/mozhno/${icon}.svg`} alt="" /></span>{label}</>;
          return <button key={icon} type="button" onClick={()=>setInfo(label)}>{content}</button>;
        })}
      </div>
      {!empty && !choice && !query && <article className="product-panel payments-offer">
        <p className="type-label-m"><span aria-hidden="true">● </span>Ждёт ответа</p>
        <div><h2 className="type-label-l">Кино ты не открывала месяц</h2>
          <p className="type-caption accounts-page__note">Отключить подписку и вернуть 399 ₽ в «Свободно»?</p></div>
        <div className="payments-offer__actions">
          <MozhnoButton onClick={() => setChoice("cancel")}>Отключить</MozhnoButton>
          <MozhnoButton variant="secondary" onClick={() => setChoice("keep")}>Оставить</MozhnoButton>
        </div>
      </article>}
      <section className="mozhno-tab__section" id="scheduled">
        <header className="accounts-section-header">
          <h2 className="type-title-s">Автоплатежи и подписки</h2>
          <button onClick={()=>setInfo("Календарь")}>Календарь <img src="/accounts/section-chevron.svg" alt="" /></button>
        </header>
        {choice === "cancel" && <p role="status">Кино скрыто из демонстрационного списка.</p>}
        {rows.length ? <div className="product-panel pocket-history mozhno-tab__rows">
          {rows.map(([title, description, icon, amount]) => <ItemRow key={title} {...{ title, description, icon, amount }} />)}
        </div> : <EmptyNote title="Ничего не найдено">Попробуй изменить запрос.</EmptyNote>}
        {empty && <EmptyNote title="Подписок нет">Новые подписки появятся здесь.</EmptyNote>}
      </section>
      {info && <TabSheet title={info} close={()=>setInfo("")}>
        {info==="Календарь" ? rows.map(([title,description,,amount])=><p key={title}>{title} · {description} · {amount}</p>) :
         <p>В учебной версии платежи не проводятся. Пример покупки можно открыть на вкладке Кэи.</p>}
      </TabSheet>}
      <MozhnoNavigation current="/?view=payments" />
    </main>
  );
}

type HistoryRow = { title: string; description: string; icon: string; amount?: string; kei?: boolean; detail?: boolean };
const rentAction: HistoryRow = { title: "Кэи перевела «Аренду»", description: "На накопительный под 13% до 1 ноября", icon: "/mozhno/item-kei.svg", kei: true, detail: true };
const todayRows: HistoryRow[] = [
  { title: "Wildberries", description: "Покупки · из «Свободно»", icon: "/mozhno/item-purchase.svg", amount: "−1 890 ₽" },
  rentAction,
];
const yesterdayRows: HistoryRow[] = [
  { title: "Кофейня", description: "Кафе · из «Свободно»", icon: "/mozhno/history-coffee.svg", amount: "−320 ₽" },
  { title: "Кэи перевела «Отпуск»", description: "На накопительный под 13%", icon: "/mozhno/item-kei.svg", kei: true },
];
const salaryRows: HistoryRow[] = [
  { title: "Зарплата", description: "ООО «Компания»", icon: "/mozhno/history-salary.svg", amount: "+85 000 ₽" },
  { title: "Кэи разложила зарплату", description: "7 кармашков", icon: "/mozhno/item-kei.svg", kei: true },
];

export function HistoryScreen({ state,source,onPurchase,moves=[],cards=[] }: {moves?:Move[];cards?:AccountPocket[]; state?: string; source:Source|null; onPurchase:()=>void }) {
  const [query, setQuery] = useState(state === "no-results" ? "такси" : "");
  const [detail, setDetail] = useState(false);
  const [undone, setUndone] = useState(state === "undone");

  const filters = ["Всё", "Операции", "Кэи"] as const;
  const [filter, setFilter] = useState<typeof filters[number]>("Всё");
  const operations: HistoryRow[] = [
    { title:"Пятёрочка", description:"Продукты · из «Еды»", icon:"/mozhno/item-purchase.svg", amount:"−640 ₽" },
  ];
  if(source) operations.push({title:"Записала кроссовки",description:sources[source].label,icon:"/mozhno/item-purchase.svg",amount:"−5 000 ₽"});
  const name=(id:string)=>cards.find(p=>p.id===id)?.name??"Кармашек";
  const transfers:HistoryRow[]=moves.slice().reverse().map(m=>({title:name(m.from)+" → "+name(m.to),description:new Date(m.at).toLocaleString("ru-RU"),icon:"/accounts/send.svg",amount:formatRubles(m.amount)}));
  const groups = state === "empty" ? [] : [
    {day:"Между кармашками",rows:transfers},
    { day: "Сегодня", rows: [...operations.filter((row) => row.title !== "Пятёрочка"), ...todayRows.filter((row) => !undone || row !== rentAction)] },
    { day: "Вчера", rows: [yesterdayRows[0], ...operations.filter((row) => row.title === "Пятёрочка"), yesterdayRows[1]] },
    { day: "1 октября", rows: salaryRows },
  ].map(({ day, rows }) => ({
    day,
    rows: rows.filter((row) => (filter === "Всё" || Boolean(row.kei) === (filter === "Кэи")) &&
      `${row.title} ${row.description}`.toLowerCase().includes(query.trim().toLowerCase())),
  })).filter(({ rows }) => rows.length);

  return (
    <main className="accounts-page mozhno-tab">
      <h1 className="type-title-l">История</h1>
      <div className="history-controls">
        <div className="history-filter" role="group" aria-label="Тип операции">
          {filters.map((name) => <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}
        </div>
        <SearchField aria-label="Поиск по операциям" placeholder="Поиск по операциям" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      {undone && <p role="status">Действие Кэи отменено в демо.</p>}
      {groups.length ? groups.map(({ day, rows }) => <section key={day} className="mozhno-tab__section">
        <h2 className="type-title-s">{day}</h2>
        <div className="product-panel pocket-history mozhno-tab__rows">
          {rows.map((row, index) => row.title==="Записала кроссовки" ? <button className="mozhno-row-button" key="shoes" onClick={onPurchase}><ItemRow {...row}/></button> : row.detail ? (
            <button key={index} className="mozhno-row-button" type="button" onClick={() => setDetail(true)}><ItemRow {...row} chevron /></button>
          ) : <ItemRow key={index} {...row} chevron={row.kei} />)}
        </div>
      </section>) : <EmptyNote title={query ? "Ничего не найдено" : "Пока пусто"}>{query ? "Попробуй другой запрос." : "Как только что-то случится с деньгами, запишу сюда."}</EmptyNote>}
      {detail && (
        <TabSheet title="Действие Кэи" close={()=>setDetail(false)}>
          <h2 className="type-title-s">Кэи перевела «Аренду»</h2>
          <p>25 000 ₽ · На накопительный под 13% до 1 ноября</p>
          <MozhnoButton onClick={() => { setUndone(true); setDetail(false); }}>Отменить перевод</MozhnoButton>
        </TabSheet>
      )}
      <MozhnoNavigation current="/?view=history" />
    </main>
  );
}

const moreRows = [
  ["Аня", "Профиль и данные", "profile"], ["Уровень доверия", "Делает и рассказывает", "trust"],
  ["Характер Кэи", "Спокойная · на «ты»", "kei-character"], ["Режим «не хочу знать»", "Выключен", "mode"],
  ["Инвестиции", "Портфель 0 ₽", "invest"], ["Реквизиты и PIN", "", "pin"],
  ["Заблокировать карту", "", "lock"], ["Лимиты карты", "", "limits"],
] as const;

export function MoreScreen({children}:{children:ReactNode}) {
  const [selected, setSelected] = useState<string>();
  const trust = "Делает и рассказывает";
  const [character, setCharacter] = useState("Спокойная · на «ты»");
  const [mode, setMode] = useState(false);
  return (
    <main className="accounts-page mozhno-tab">
      <h1 className="type-title-l">Ещё</h1>
      {[
        { name: "", rows: moreRows.slice(0, 1) },
        { name: "Кэи", rows: moreRows.slice(1, 4) },
        { name: "Деньги", rows: moreRows.slice(4, 5) },
        { name: "Карта •• 4417", rows: moreRows.slice(5) },
      ].map(({ name, rows }) => <section className="mozhno-tab__section" key={name}>
        {name && <h2 className="type-title-s">{name}</h2>}
        <div className="product-panel pocket-history mozhno-tab__rows">
          {rows.map(([title, subtitle, icon]) => {
            const description = icon === "trust" ? trust : icon === "kei-character" ? character : icon === "mode" ? (mode ? "Включён" : "Выключен") : subtitle;
            const row = <ItemRow title={title} description={description} icon={`/mozhno/${icon}.svg`} chevron />;
            return <button className="mozhno-row-button" type="button" key={icon} onClick={() => setSelected(icon)}>{row}</button>;
          })}
        </div>
      </section>)}
      {children}
      {selected && <TabSheet title={moreRows.find(([, , icon]) => icon === selected)?.[0] ?? "Профиль"} close={()=>setSelected(undefined)}>
        {selected==="kei-character" ? ["Спокойная · на «ты»", "Спокойная · на «вы»"].map(value =>
          <MozhnoButton variant={character===value?"primary":"secondary"} key={value} onClick={()=>setCharacter(value)}>{value}</MozhnoButton>)
        : selected==="mode" ? <label><input type="checkbox" checked={mode} onChange={event=>setMode(event.target.checked)}/> Включить режим</label>
        : <p>{selected==="profile" ? "Аня · учебный профиль «Можно»" : selected==="trust" ? trust : selected==="invest" ? "В учебном портфеле пока нет активов." : "Учебная карта. Реальные операции с картой недоступны."}</p>}
      </TabSheet>}
      <MozhnoNavigation current="/?view=more" />
    </main>
  );
}
