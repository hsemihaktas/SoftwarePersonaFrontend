import { useDismiss } from "../hooks/useDismiss";
import { useState } from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import {
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  X,
  Gauge,
} from "lucide-react";
import JobCard from "./JobCard";
import EmptyState from "./EmptyState";

export default function Column({
  column,
  cards,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onRename,
  onDelete,
  onSetWipLimit,
  onSettings,
  filtered,
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useDismiss(menuOpen, () => setMenuOpen(false));
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  const saveTitle = () => {
    if (title.trim()) onRename(column.id, title.trim());
    setEditing(false);
  };

  const isWipExceeded = column.wipLimit && column.cardIds.length > column.wipLimit;

  return (
    <div className="kanban-column" data-stage={column.id}>
      {/* Başlık */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {editing ? (
            <div className="flex items-center gap-1 flex-1">
              <input
                autoFocus
                aria-label="Sütun adı"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveTitle();
                  if (e.key === "Escape") setEditing(false);
                }}
                className="min-w-0 flex-1 text-sm font-semibold border border-blue-400 rounded px-2 py-0.5 focus:outline-none dark:bg-gray-800 dark:text-white"
              />
              <button aria-label="Sütun adını kaydet" onClick={saveTitle} className="text-green-600">
                <Check size={14} />
              </button>
              <button
                aria-label="Yeniden adlandırmayı iptal et" onClick={() => setEditing(false)}
                className="text-gray-400"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <h2 className="font-semibold text-gray-700 dark:text-gray-300 text-sm truncate">
              {column.title}
            </h2>
          )}
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
              isWipExceeded
                ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"
                : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {column.cardIds.length}
            {column.wipLimit ? `/${column.wipLimit}` : ""}
          </span>
        </div>

        {/* Menü */}
        <div ref={menuRef} className="relative flex-shrink-0">
          <button
            aria-expanded={menuOpen} aria-label={`${column.title} sütun seçenekleri`}
            onClick={() => setMenuOpen((o) => !o)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
          >
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-7 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl shadow-lg z-10 py-1 w-48">
              <button
                onClick={() => {
                  setTitle(column.title);
                  setEditing(true);
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
              >
                <Pencil size={13} /> Yeniden Adlandır
              </button>
              <button
                onClick={() => {setMenuOpen(false);onSettings(column);}}
                className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
              >
                <Gauge size={13} /> Sütun Ayarları
              </button>
              <button
                onClick={() => {
                  onDelete(column.id);
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2 text-sm text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
              >
                <Trash2 size={13} /> Sütunu Sil
              </button>
            </div>
          )}
        </div>
      </div>

      {/* WIP limit uyarısı */}
      {isWipExceeded && (
        <div className="mb-2 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-600 dark:text-red-400">
          ⚠️ WIP limiti aşıldı ({column.cardIds.length}/{column.wipLimit})
        </div>
      )}

      {/* Kartlar */}
      <div
        ref={setNodeRef}
        className={`min-h-32 rounded-2xl p-3 space-y-2 transition-colors ${
          isOver
            ? "bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-200 dark:ring-blue-800"
            : "bg-gray-50 dark:bg-gray-800/50"
        }`}
      >
        <SortableContext
          items={cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <JobCard
              key={card.id}
              card={card}
              onEdit={onEditCard}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>
        {cards.length === 0 && (
          filtered ? <p className="text-sm text-gray-500 dark:text-gray-400 p-4 text-center">Filtreye uygun başvuru yok.</p> : <EmptyState onAdd={() => onAddCard(column.id)} />
        )}
      </div>

      {/* Kart ekle */}
      <button
        onClick={() => onAddCard(column.id)}
        className="mt-2 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <Plus size={15} /> Kart Ekle
      </button>
    </div>
  );
}
