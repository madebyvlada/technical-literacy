"use client";
import {useEffect,useRef,type ReactNode} from "react";
import {MozhnoButton} from "./ui/mozhno-controls";

export function TabSheet({title,children,close}:{title:string;children:ReactNode;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal()},[]);
  return <dialog ref={dialog} className="kei-sheet" aria-label={title} onCancel={close}>
    <div className="kei-stack">
      <h2 className="type-title-s">{title}</h2>
      {children}
      <MozhnoButton size="l" onClick={close}>Готово</MozhnoButton>
    </div>
  </dialog>
}
