import {useState} from "react";
import {Field,MozhnoButton} from "./ui/mozhno-controls";
import {PocketCard} from "./pocket-card";
import {icons,names,symbolPath,type Style} from "@/lib/pocket-symbols";

export function SymbolIcon({value}:{value:Style}){
  return <span aria-hidden className="goal-icon" style={{background:value.color,mask:"url("+symbolPath(value.symbol)+") center/contain no-repeat"}}/>;
}
const colors=["#159961","#009ca0","#3272ef","#875af3","#e54594","#e66a1c"];
export function Appearance({value,amount,name,close}:{value:Style;amount:string;name:string;close:(v?:Style)=>void}){
  const [draft,set]=useState(value);
  const [catalog,open]=useState(false);
  const [query,search]=useState("");
  if(catalog) return <>
    <button className="goal-back" onClick={()=>open(false)}>Назад</button>
    <h1 className="type-title-l">Иконка</h1>
    <Field label="Поиск иконок" placeholder="Например, музыка" value={query} onChange={e=>search(e.target.value)}/>
    <div className="goal-icons">{icons.map((symbol,i)=>
      (names[i]+" "+symbol).toLowerCase().includes(query.trim().toLowerCase()) &&
      <button key={symbol} aria-label={names[i]} aria-pressed={draft.symbol===symbol}
        onClick={()=>{set({...draft,symbol});open(false)}}><SymbolIcon value={{...draft,symbol}}/></button>)}</div>
  </>;
  return <>
    <button className="goal-back" onClick={()=>close()}>Отмена</button>
    <h1 className="type-title-l">Иконка и цвет</h1>
    <div className="goal-preview"><PocketCard name={name||"Кармашек"} amount={amount} meta="Предпросмотр" icon={symbolPath(draft.symbol)} color={draft.color}/></div>
    <button className="goal-row" onClick={()=>open(true)}><SymbolIcon value={draft}/><span>Иконка<small>Выбрать из каталога</small></span></button>
    <div>Цвет<div className="goal-colors">{colors.map((color,i)=>
      <button key={color} aria-label={["Зелёный","Бирюзовый","Синий","Фиолетовый","Розовый","Оранжевый"][i]}
        aria-pressed={color===draft.color} style={{background:color}} onClick={()=>set({...draft,color})}/>)}
      <label><input type="color" aria-label="Свой цвет" value={draft.color} onChange={e=>set({...draft,color:e.target.value})}/>Свой</label>
    </div></div>
    <MozhnoButton size="l" className="goal-done" onClick={()=>close(draft)}>Сохранить</MozhnoButton>
  </>;
}
