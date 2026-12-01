import { useState } from 'react';
import { X } from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { getStageKind, STAGE_KINDS } from '../utils/stages';
export default function ColumnModal({ column, onSave, onClose }) {
 const ref=useDialog(onClose);
 const [title,setTitle]=useState(column?.title || '');
 const [limit,setLimit]=useState(column?.wipLimit ?? '');
 const [kind,setKind]=useState(column ? getStageKind(column) : 'active');
 const [error,setError]=useState('');
 const submit=e=>{e.preventDefault();if(!title.trim()){setError('Sütun adı zorunludur.');return;}onSave({title:title.trim(),wipLimit:limit===''?null:Number(limit),kind});};
 return <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"><section ref={ref} role="dialog" aria-modal="true" aria-labelledby="column-title" className="settings-dialog">
 <div className="settings-title"><h2 id="column-title">{column?'Sütun ayarları':'Yeni sütun'}</h2><button onClick={onClose} aria-label="Pencereyi kapat"><X size={20}/></button></div>
 <form onSubmit={submit}><label htmlFor="column-name">Sütun adı</label><input id="column-name" value={title} maxLength={80} onChange={e=>setTitle(e.target.value)} placeholder="Örn. Teknik görüşme"/>
 {error&&<p role="alert" className="text-red-600 text-sm">{error}</p>}
 <label htmlFor="column-kind">Süreç türü</label><select id="column-kind" value={kind} onChange={e=>setKind(e.target.value)}>{Object.entries(STAGE_KINDS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><p className="field-help">Özet sayıları ve istatistikler bu türe göre hesaplanır; sütun adı serbesttir.</p>
 <label htmlFor="column-limit">WIP limiti</label><input id="column-limit" type="number" min="1" step="1" value={limit} onChange={e=>setLimit(e.target.value)} placeholder="Sınırsız"/><p className="field-help">Boş bırakırsan sınırsızdır. Limit aşılırsa uyarı gösterilir; kart taşıma engellenmez.</p>
 <div className="settings-actions"><button type="button" onClick={onClose}>İptal</button><button type="submit">{column?'Kaydet':'Sütun ekle'}</button></div></form></section></div>;
}
