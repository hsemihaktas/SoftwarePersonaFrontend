import { useDialog } from "../hooks/useDialog";
import { useState, useEffect, useRef } from 'react'
import { Search, Plus, BarChart2, RotateCcw, Sun, Moon, Download, Upload } from 'lucide-react'

// Ctrl+K ile açılan komut paleti
export default function CommandPalette({ board, onClose, onEditCard, onAddCard, onNavigate, onToggleTheme, theme, canUndo, onUndo }) {
  const dialogRef = useDialog(onClose);
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const cards = Object.values(board.cards).filter(c => {
    if (!query.trim()) return false
    const q = query.trim().toLocaleLowerCase("tr-TR")
    return c.company.toLocaleLowerCase("tr-TR").includes(q) || c.position.toLocaleLowerCase("tr-TR").includes(q)
  })

  const staticActions = [
    ...(board.columns.length ? [{ icon: <Plus size={16} />, label: 'Yeni başvuru ekle', color: 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400', action: () => { onAddCard(); onClose() } }] : []),
    { icon: <BarChart2 size={16} />, label: 'İstatistiklere git', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400', action: () => { onNavigate('/stats'); onClose() } },
    { icon: theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />, label: `${theme === 'dark' ? 'Aydınlık' : 'Karanlık'} temaya geç`, color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400', action: () => { onToggleTheme(); onClose() } },
    ...(canUndo ? [{ icon: <RotateCcw size={16} />, label: 'Son işlemi geri al', color: 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400', action: () => { onUndo(); onClose() } }] : []),
  ]

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-start justify-center pt-24 z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Komut paleti" className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* Arama */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800">
          <Search size={18} className="text-gray-400 flex-shrink-0" />
          <input
            aria-label="Kart veya komut ara" ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Kart ara veya komut çalıştır..."
            className="flex-1 text-sm focus:outline-none bg-transparent text-gray-900 dark:text-white placeholder-gray-400"
          />
          <kbd className="text-xs text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 px-1.5 py-0.5 rounded">esc</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {/* Kart arama sonuçları */}
          {cards.length > 0 && (
            <div className="mb-2">
              <p className="text-xs text-gray-400 dark:text-gray-500 px-3 py-1 font-medium">Başvurular</p>
              {cards.map(card => (
                <button
                  key={card.id}
                  onClick={() => { onEditCard(card); onClose() }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-left transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold flex-shrink-0">
                    {card.company[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{card.company}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{card.position}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {query && cards.length === 0 && !staticActions.some(a => a.label.toLocaleLowerCase("tr-TR").includes(query.trim().toLocaleLowerCase("tr-TR"))) && (
            <p className="text-sm text-gray-400 text-center py-6">Sonuç bulunamadı</p>
          )}

          {/* Statik aksiyonlar */}
          <div>
            {!query && <p className="text-xs text-gray-400 dark:text-gray-500 px-3 py-1 font-medium">Hızlı Aksiyonlar</p>}
            {staticActions.filter(a => !query.trim() || a.label.toLocaleLowerCase("tr-TR").includes(query.trim().toLocaleLowerCase("tr-TR"))).map((action, i) => (
              <button
                key={i}
                onClick={action.action}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-left transition-colors"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${action.color}`}>
                  {action.icon}
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
