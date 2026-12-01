import { Search, X } from "lucide-react";

export default function SearchFilterBar({
  search,
  onSearch,
  priority,
  onPriority,
}) {
  return (
    <div className="search-filters flex items-center gap-3">
      <div className="relative">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          aria-label="Başvuru ara"
          placeholder="Şirket veya pozisyon ara…"
          className="pl-9 pr-8 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 bg-white dark:bg-gray-800 dark:text-white"
        />
        {search && (
          <button
            aria-label="Aramayı temizle"
            onClick={() => onSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={14} />
          </button>
        )}
      </div>
      <select
        aria-label="Öncelik filtresi"
        value={priority}
        onChange={(e) => onPriority(e.target.value)}
        className="py-2 px-3 text-sm border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800"
      >
        <option value="">Tüm öncelikler</option>
        <option value="high">Yüksek</option>
        <option value="medium">Orta</option>
        <option value="low">Düşük</option>
      </select>
    </div>
  );
}
