import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
  GripVertical,
} from "lucide-react";
import { getInterviewStatus, formatDate } from "../utils/dates";

const priorityConfig = {
  high: {
    label: "Yüksek",
    className: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  },
  medium: {
    label: "Orta",
    className:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  },
  low: {
    label: "Düşük",
    className:
      "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  },
};

const interviewBadge = {
  past: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  today:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
  soon: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  future: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
};

export default function JobCard({ card, onEdit, onDelete, overlay = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: overlay ? `overlay-${card.id}` : card.id, disabled: overlay });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const interviewStatus = getInterviewStatus(card.interviewDate);
  const priority = priorityConfig[card.priority] || priorityConfig.medium;

  // Alt görev ilerleme hesaplama
  const subtasks = card.subtasks || [];
  const doneCount = subtasks.filter((s) => s.done).length;
  const hasSubtasks = subtasks.length > 0;
  const progress = hasSubtasks
    ? Math.round((doneCount / subtasks.length) * 100)
    : 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="job-card bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4 group hover:shadow-md transition-all"
    >
      {/* Üst kısım */}
      <div className="flex items-start gap-2">
        <button
          aria-label={`${card.company} kartını taşı`}
          style={{touchAction: "none"}}
          {...attributes}
          {...listeners}
          className="mt-0.5 text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400 cursor-grab active:cursor-grabbing flex-shrink-0"
        >
          <GripVertical size={16} />
        </button>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 dark:text-white truncate">
            {card.company}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {card.position}
          </p>
        </div>

        <div className="flex gap-1 opacity-100 transition-opacity flex-shrink-0">
          <button
            aria-label={`${card.company} başvurusunu düzenle`}
            onClick={() => onEdit(card)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
          >
            <Pencil size={14} />
          </button>
          <button
            aria-label={`${card.company} başvurusunu sil`}
            onClick={() => onDelete(card.id)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Rozetler */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${priority.className}`}
        >
          {priority.label}
        </span>

        {card.interviewDate && interviewStatus && (
          <span
            className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${interviewBadge[interviewStatus]}`}
          >
            <Calendar size={11} />
            {interviewStatus === "today" ? "Bugün" : formatDate(card.interviewDate)}{interviewStatus === "past" ? " · Geçti" : ""}
          </span>
        )}

        {card.labels?.map((label) => (
          <span
            key={label}
            className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
          >
            {label}
          </span>
        ))}

        {card.link && (
          <a
            aria-label={`${card.company} iş ilanını aç`} href={card.link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:bg-blue-100 dark:hover:bg-blue-900/50"
          >
            <ExternalLink size={11} />
            İlan
          </a>
        )}
      </div>

      {/* Alt görev ilerleme çubuğu */}
      {hasSubtasks && (
        <div className="mt-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Alt Görevler
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {doneCount}/{subtasks.length}
            </span>
          </div>
          <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
            <div
              className="bg-blue-500 h-1.5 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Maaş */}
      {card.salary > 0 && (
        <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
          ₺{card.salary.toLocaleString("tr-TR")}
        </p>
      )}
    </div>
  );
}
