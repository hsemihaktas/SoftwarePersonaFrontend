import { useState, useEffect, useCallback } from 'react';
import { readStoredBoard } from '../utils/storage';
export function useLocalStorage(key, initialValue, validate = value => value) {
  const [loaded] = useState(() => { try { return readStoredBoard(window.localStorage, key, initialValue, validate); } catch { return {value:initialValue, blocked:true, error:"Tarayıcı depolamasına erişilemiyor; JSON yedeği alın."}; } });
  const [blocked,setBlocked] = useState(loaded.blocked);
  const resumeSaving = useCallback(() => setBlocked(false), []);
  const [state, setState] = useState(loaded.value);
  const [error, setError] = useState(loaded.error);
  useEffect(() => {
    if (blocked) return;
    try { localStorage.setItem(key, JSON.stringify(state)); setError(''); }
    catch { setError('Değişiklikler tarayıcıya kaydedilemedi. Verilerini JSON olarak dışa aktar.'); }
  }, [key, state, blocked]);
  return [state, setState, error, resumeSaving];
}
