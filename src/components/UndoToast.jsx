import { useEffect, useRef } from 'react'
import { X, RotateCcw } from 'lucide-react'

// Silme/taşıma sonrası gösterilen geri al bildirimi
export default function UndoToast({ message, onUndo, onClose }) {
  const closeRef=useRef(onClose); closeRef.current=onClose;
  useEffect(() => {
    const timer = setTimeout(() => closeRef.current(), 5000)
    return () => clearTimeout(timer)
  }, [message])

  return (
    <div role="status" className="undo-toast fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-700 text-white px-4 py-3 rounded-xl flex items-center gap-3 shadow-2xl z-50 animate-in slide-in-from-bottom-4">
      <span className="text-sm">{message}</span>
      {onUndo && (
        <button
          onClick={() => { onUndo(); onClose() }}
          className="flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
        >
          <RotateCcw size={13} />
          Geri Al
        </button>
      )}
      <button aria-label="Bildirimi kapat" onClick={onClose} className="text-gray-400 hover:text-white ml-1">
        <X size={14} />
      </button>
    </div>
  )
}
