import { useEffect, useRef } from 'react';
export function useDialog(onClose) {
  const ref = useRef(null);
  const closeRef=useRef(onClose);closeRef.current=onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const items = () => [...ref.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]')].filter(el => el.offsetParent !== null);
    items()[0]?.focus();
    const keydown = e => {
      if (e.key === 'Escape') {e.preventDefault(); closeRef.current();}
      if (e.key === 'Tab') {
        if (!ref.current?.contains(document.activeElement)) {e.preventDefault();items()[0]?.focus();return;}
        const list = items(), first = list[0], last = list.at(-1);
        if (e.shiftKey && document.activeElement === first) {e.preventDefault();last?.focus();}
        if (!e.shiftKey && document.activeElement === last) {e.preventDefault();first?.focus();}
      }
    };
    document.addEventListener('keydown', keydown);
    return () => {document.body.style.overflow = overflow; document.removeEventListener('keydown',keydown);previous?.focus();};
  }, []);
  return ref;
}
