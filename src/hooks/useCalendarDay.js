import { useEffect, useState } from 'react';
// Re-render date-based badges and statistics after local midnight or returning to the tab.
export function useCalendarDay() {
 const [day,setDay]=useState(() => new Date().toDateString());
 useEffect(()=>{const refresh=()=>setDay(new Date().toDateString());const timer=setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh);};},[]);
 return day;
}
