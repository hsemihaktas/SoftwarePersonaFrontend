import { X, Clock3 } from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { formatDate } from '../utils/dates';
export default function ActivityPanel({ activity, onClose }) {
 const ref=useDialog(onClose);
 return <div className="fixed inset-0 z-40 bg-black/30" onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section ref={ref} role="dialog" aria-modal="true" aria-labelledby="activity-heading" className="fixed right-0 top-0 h-full w-80 max-w-full bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-xl flex flex-col">
 <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800"><h2 id="activity-heading" className="font-semibold text-gray-900 dark:text-white">Aktivite geçmişi</h2><button aria-label="Aktivite geçmişini kapat" onClick={onClose} className="p-2 text-gray-500"><X size={18}/></button></div>
 <div className="flex-1 overflow-y-auto p-4 space-y-4">{!activity.length&&<p className="text-sm text-gray-500 text-center py-8">Henüz aktivite yok.</p>}{activity.map(item=><div key={item.id} className="flex gap-3"><Clock3 size={16} className="text-blue-500 shrink-0 mt-1"/><div><p className="text-sm text-gray-700 dark:text-gray-300">{item.text}</p><time dateTime={item.at} className="text-xs text-gray-500">{formatDate(item.at)} · {new Date(item.at).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</time></div></div>)}</div>
 </section></div>;
}
