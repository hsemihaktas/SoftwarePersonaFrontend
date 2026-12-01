import { Plus } from "lucide-react";

export default function EmptyState({ onAdd }) {
  return (
    <button
      onClick={onAdd}
      className="w-full border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center text-sm text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"
    >
      <Plus size={16} />
      Kart ekle
    </button>
  );
}
