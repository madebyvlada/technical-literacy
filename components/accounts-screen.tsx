"use client";

import Link from "next/link";
import { useState } from "react";
import { TabSheet } from "./tab-sheet";
import { budget, type Source } from "@/lib/kei-purchase";
import { MozhnoNavigation } from "@/components/mozhno-navigation";
import { PocketCarousel } from "@/components/pocket-carousel";
import { formatRubles } from "@/lib/demo-pockets";
import { accountPockets } from "@/lib/account-pockets";
import type { LivePocket } from "@/lib/live-pockets";


const actions = [
  ["Оплатить", "pay"], ["QR", "qr"], ["Перевести", "send"], ["Добавить", "add"],
] as const;

const scheduled = [
  { name: "Подписки", icon: "music", meta: "5-го · музыка, кино, облако", pocketId: "subscriptions" },
  { name: "Аренда", icon: "house", meta: "1 ноября · уже отложена", pocketId: "rent" },
];

const numberFormat = new Intl.NumberFormat("ru-RU");

export function AccountsScreen({source,saved}:{source:Source|null; saved?:LivePocket[]}){
  const plan=budget(source);
  const [detail,setDetail]=useState<{title:string;body:string}>();
  const pockets=accountPockets(source,saved);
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
              if(icon==="add" || icon==="pay") return <Link key={icon} href={icon==="add"?create:"?view=payments"}>{content}</Link>;
              return <button key={icon} onClick={()=>setDetail({title:name,body:"Учебная версия. Переводы и платежи по QR не выполняются."})}>{content}</button>;
            })}
          </div>
          <section className="accounts-pockets" aria-labelledby="pockets-heading">
            <header className="accounts-section-header">
              <h2 id="pockets-heading" className="type-title-s">Кармашки · {pockets.length}</h2>
              <Link aria-label="Новый кармашек" href={create}>Новый <img src="/accounts/section-chevron.svg" alt="" /></Link>
            </header>
            <PocketCarousel pockets={pockets} onSelect={pocket=>setDetail({title:pocket.name,body:formatRubles(pocket.amountRubles)+" · "+pocket.meta})} />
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
    <MozhnoNavigation current="/?view=accounts" />
  </main>;
}
