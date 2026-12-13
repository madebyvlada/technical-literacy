"use client";
import Link from "next/link";
import {useState,type ReactNode} from "react";
import {Field,MozhnoButton as Button} from "./ui/mozhno-controls";
import {formatRubles as money} from "@/lib/demo-pockets";
import {applyMoves,readMoves,type Move} from "@/lib/moves";
import type {AccountPocket} from "@/lib/account-pockets";
import {readStyle} from "@/lib/pocket-symbols";
import {SymbolIcon} from "./pocket-appearance";

type Props={initial?:"out";cards:AccountPocket[];id:string;moves:Move[];storage:string;update:(moves:Move[])=>void;back?:()=>void;children?:ReactNode};
export function MoveScreen({initial,cards,id,moves,storage,update,back,children}:Props){
  const [mode,setMode]=useState<"in"|"out"|undefined>(initial);
  const [other,choose]=useState("");
  const [typing,focus]=useState(false);
  const [value,enter]=useState("");
  const [step,go]=useState<"amount"|"select"|"check">("amount");
  const [error,fail]=useState("");
  const [done,notify]=useState("");
  const [saving,setSaving]=useState(false);
  const card=cards.find(p=>p.id===id)!;
  const incoming=mode==="in";
  const choices=cards.filter(p=>p.id!==id);
  const peer=choices.find(p=>p.id===other)??choices.find(p=>!incoming||p.amountRubles>0)??choices[0];
  const [from,to]=incoming?[peer,card]:[card,peer];
  const amount=Number(value);
  const valid=/^\d+$/.test(value)&&amount>0&&amount<=from.amountRubles;
  const history=moves.filter(m=>m.from===id||m.to===id).reverse();
  function open(next?:"in"|"out"){
    if(initial&&!next)window.history.replaceState(null,"",location.pathname);
    setMode(next);focus(false);choose("");enter("");fail("");notify("");go("amount");window.scrollTo(0,0);
  }
  async function save(){
    if(!valid||saving)return;
    setSaving(true);
    try{
      const commit=()=>{
        if(JSON.stringify(readMoves(storage))!==JSON.stringify(moves)){
          fail("Остатки изменились. Обнови страницу и проверь сумму.");return;
        }
        const move={from:from.id,to:to.id,amount,at:Date.now()};
        if(!applyMoves(cards,[move]))return;
        const next=[...moves,move];
        localStorage.setItem(storage,JSON.stringify(next));
        update(next);open();notify("Переложено "+money(amount));
      };
      if(navigator.locks)await navigator.locks.request(storage,commit);
      else commit();
    }catch{fail("Не удалось сохранить в браузере. Проверь доступ к хранилищу.")}
    finally{setSaving(false)}
  }
  const arrow=<img src="/accounts/back.svg" alt=""/>;
  if(mode)return <main className="accounts-page pocket-form goal-editor move-form">
    <button className="goal-back" aria-label="Назад" disabled={saving} onClick={()=>step==="amount"?open():go("amount")}>{arrow}</button>
    {step==="select"?<>
      <h1 className="type-title-l">{incoming?"Откуда переложить":"Куда переложить"}</h1>
      <div>{choices.map(p=><button className="move-choice" key={p.id} onClick={()=>{choose(p.id);go("amount")}}>
        <span>{p.name}</span><small>{money(p.amountRubles)}</small></button>)}</div>
    </>:step==="check"?<>
      <h1 className="type-title-l">Проверь перевод</h1>
      <p className="accounts-page__note">Из «{from.name}» в «{to.name}»<br/>После перевода в «{from.name}» останется {money(from.amountRubles-amount)}.<br/>В «{to.name}» будет {money(to.amountRubles+amount)}.</p>
      {error&&<p role="alert">{error}</p>}
      <Button size="l" disabled={saving||!valid} onClick={save}>Переложить {money(amount)}</Button>
    </>:<>
      <h1 className="type-title-l">{incoming?"Пополнить кармашек":"Переложить деньги"}</h1>
      {[from,to].map((p,i)=><div key={p.id} className="move-field">
        <small>{i?"Куда":"Откуда"}</small>
        <button disabled={p.id===id} onClick={()=>go("select")}>{p.name}{p.id!==id&&<img src="/mozhno/field-chevron.svg" alt=""/>}</button>
      </div>)}
      <div><Field label="Сумма" onFocus={()=>focus(true)} onBlur={()=>focus(false)} value={!typing&&valid?money(amount):value} inputMode="numeric" placeholder="0 ₽" onChange={e=>enter(e.target.value.replace(/[\s₽]/g,""))}
        error={value&&!valid?(amount>from.amountRubles?"Недостаточно денег":"Введи целую сумму больше нуля"):undefined}/>
        <small>Доступно {money(from.amountRubles)}</small></div>
      <Button className="goal-done" size="l" disabled={!valid} onClick={()=>go("check")}>{incoming?"Пополнить":"Переложить"}</Button>
    </>}
  </main>;
  return <main className="accounts-page goal-detail move-form">
    <nav>{back?<button aria-label="Назад к счетам" onClick={back}>{arrow}</button>:<Link aria-label="Назад к счетам" href="/?view=accounts">{arrow}</Link>}
      {card.saved&&<Link aria-label="Настройки кармашка" href={"/pockets/"+id+"/settings"}><img src="/accounts/settings.svg" alt=""/></Link>}</nav>
    <h1 className="type-title-l">{card.name}{card.saved?<SymbolIcon value={readStyle(id)}/>:<img src={"/accounts/"+id+".svg"} alt=""/>}</h1>
    <section className={card.saved?"":"product-panel"} aria-label="Баланс">
      <p className="type-caption accounts-page__note">В кармашке</p>
      <p className="type-display-amount">{money(card.amountRubles)}</p>
    </section>
    <div className="move-actions"><Button size="l" onClick={()=>open("in")}>Пополнить</Button>
      <Button variant="on-app" size="l" disabled={!card.amountRubles} onClick={()=>open("out")}>Переложить</Button></div>
    {done&&<p role="status">{done}</p>}
    {!card.saved&&<section className="product-panel"><h2 className="type-label-l">{id==="food"?"План на продукты":card.name}</h2><p className="accounts-page__note">{card.meta}</p></section>}
    {children}
    <section className="product-panel"><h2 className="type-title-s">История</h2>
      {!history.length&&id!=="food"&&<p className="accounts-page__note">Здесь появятся пополнения, списания и перекладывания.</p>}
      {history.map((m,i)=>{
        const out=m.from===id;
        const name=cards.find(p=>p.id===(out?m.to:m.from))?.name;
        return <div key={i} className="move-choice"><span>{out?"Переложено в":"Из"} «{name}»<small>{new Date(m.at).toLocaleString("ru-RU",{dateStyle:"short",timeStyle:"short"})}</small></span><strong>{out?"−":"+"}{money(m.amount)}</strong></div>;
      })}
      {id==="food"&&<div className="move-choice"><span>Пятёрочка<small>Вчера · Продукты</small></span><strong>−640 ₽</strong></div>}
    </section>
    <p className="type-caption accounts-page__note">Учебные перемещения сохраняются в этом браузере. Реальные деньги не списываются.</p>
  </main>;
}
