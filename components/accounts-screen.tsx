"use client";

import Link from "next/link";
import { useState,useEffect } from "react";
import { TabSheet } from "./tab-sheet";
import {MoveScreen} from "./move-screen";
import {adjusted,applyMoves,readMoves,type Move} from "@/lib/moves";
import { type Source } from "@/lib/kei-purchase";
import { MozhnoNavigation } from "@/components/mozhno-navigation";
import { PocketCarousel } from "@/components/pocket-carousel";
import { formatRubles } from "@/lib/demo-pockets";
import { accountPockets } from "@/lib/account-pockets";
import {saveStyle} from "@/lib/pocket-symbols";
import type { LivePocket,PocketClient } from "@/lib/live-pockets";


const actions = [
  ["Оплатить", "pay"], ["QR", "qr"], ["Перевести", "send"], ["Добавить", "add"],
] as const;

const scheduled = [
  { name: "Подписки", icon: "music", meta: "5-го · музыка, кино, облако", pocketId: "subscriptions" },
  { name: "Аренда", icon: "house", meta: "1 ноября · уже отложена", pocketId: "rent" },
];

const numberFormat = new Intl.NumberFormat("ru-RU");

export function AccountsScreen({source,saved,client,storage="mozhno-demo",moves,update}:{storage?:string;moves?:Move[];update?:(m:Move[])=>void;client?:PocketClient;source:Source|null; saved?:LivePocket[]}){
  const [preview,setPreview]=useState<Move[]>([]);
  useEffect(()=>{if(!client)setPreview(readMoves(storage))},[client,storage]);
  const [selected,select]=useState("");
  const ledger=moves??preview;
  const plan=adjusted(source,ledger);
  const [detail,setDetail]=useState<{title:string;body:string}>();
  const [created,show]=useState(()=>{
    try{return saved?.find(row=>row.id===sessionStorage.getItem("goal-created"))}catch{return undefined}
  });
  const [removed,hide]=useState("");
  const [busy,wait]=useState(false);
  const [failed,fail]=useState(false);
  useEffect(()=>{
    if(!created || busy || failed)return;
    try{sessionStorage.removeItem("goal-created")}catch{}
    const timer=setTimeout(()=>show(undefined),9000);
    return ()=>clearTimeout(timer);
  },[created,busy,failed]);
  async function undo(){
    if(!client||!created||busy)return;
    wait(true);
    try{
      const result=await client.from("pockets").delete().eq("id",created.id).eq("amount_rubles",0).select("id").single();
      if(result.error||!result.data)throw Error();
      saveStyle(created.id);
      hide(created.id);
      show(undefined);
    }catch{fail(true)}finally{wait(false)}
  }
  const base=accountPockets(source,saved?.filter(row=>row.id!==removed));
  const pockets=applyMoves(base,ledger)??base;
  const free=pockets.find(p=>p.id==="free");
  if(free)free.meta="сегодня ~"+numberFormat.format(plan.daily);
  if(selected)return <MoveScreen cards={pockets} moves={ledger} update={update??setPreview} storage={storage} id={selected} back={()=>select("")}/>;
  if(created){
    const index=pockets.findIndex(p=>p.id===created.id);
    if(index>0)pockets.unshift(...pockets.splice(index,1));
  }
  const total=pockets.reduce((sum,pocket)=>sum+pocket.amountRubles,0);
  const create="/pockets/new";
  return <main className="accounts-page accounts-overview mozhno-tab">
    <h1 className="type-title-l">Счета</h1>
    <section className="product-panel accounts-balance" aria-label="Баланс">
      <p className="type-caption accounts-page__note">Всего на счетах</p>
      <p className="type-display-amount">{numberFormat.format(total)} <span className="type-display-currency">₽</span></p>
      <p className="type-caption accounts-page__note">Карта •• 4417 · свободно {numberFormat.format(plan.available)}, <span className="accounts-balance__estimate">сегодня ~{formatRubles(plan.daily)}</span></p>
    </section>
          <div className="accounts-actions" aria-label="Быстрые действия">
            {actions.map(([name, icon]) => {
              const content = <><span><img src={`/accounts/${icon}.svg`} alt="" /></span>{name}</>;
              if(icon==="send"&&client)return <Link key={icon} href="/pockets/free?action=move">{content}</Link>;
              if(icon==="send")return <button key={icon} onClick={()=>select("free")}>{content}</button>;
              if(icon==="add" || icon==="pay") return <Link key={icon} href={icon==="add"?create:"?view=payments"}>{content}</Link>;
              return <button key={icon} onClick={()=>setDetail({title:name,body:"Учебная версия. Платежи по QR не выполняются."})}>{content}</button>;
            })}
          </div>
          <section className="accounts-pockets" aria-labelledby="pockets-heading">
            <header className="accounts-section-header">
              <h2 id="pockets-heading" className="type-title-s">Кармашки · {pockets.length}</h2>
              <Link aria-label="Новый кармашек" href={create}>Новый <img src="/accounts/section-chevron.svg" alt="" /></Link>
            </header>
            <PocketCarousel pockets={pockets} onSelect={client?undefined:pocket=>select(pocket.id)} />
          </section>
          <section className="accounts-pockets" aria-labelledby="scheduled-heading">
            <header className="accounts-section-header">
              <h2 id="scheduled-heading" className="type-title-s">Скоро спишется</h2>
              <Link href="?view=payments#scheduled">Календарь <img src="/accounts/section-chevron.svg" alt="" /></Link>
            </header>
            <ul className="product-panel accounts-schedule">
              {scheduled.map((item) => (
                <li key={item.icon}>
                  <span className="accounts-schedule__icon"><img src={`/accounts/${item.icon}.svg`} alt="" /></span>
                  <div><p className="type-label-l">{item.name}</p><p className="type-caption accounts-page__note">{item.meta}</p></div>
                  <span className="type-label-l">{formatRubles(pockets.find((pocket) => pocket.id === item.pocketId)?.amountRubles ?? 0)}</span>
                </li>
              ))}
            </ul>
          </section>
    {detail && <TabSheet title={detail.title} close={()=>setDetail(undefined)}><p>{detail.body}</p></TabSheet>}
    {created && <div role="status" className="goal-toast"><span>{failed?"Не удалось отменить создание":"Кармашек «"+created.name+"» создан"}</span>
      <button disabled={busy} onClick={failed?()=>show(undefined):undo}>{failed?"Закрыть":"Отменить"}</button></div>}
    <MozhnoNavigation current="/?view=accounts" />
  </main>;
}
