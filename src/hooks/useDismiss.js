import { useEffect, useRef } from 'react';
export function useDismiss(open, close) {
 const ref=useRef(null); const closeRef=useRef(close);closeRef.current=close;
 useEffect(()=>{if(!open)return;const click=e=>{if(!ref.current?.contains(e.target))closeRef.current();};const key=e=>{if(e.key==='Escape')closeRef.current();};document.addEventListener('pointerdown',click);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',click);document.removeEventListener('keydown',key);};},[open]);
 return ref;
}
