import { useDialog } from "../hooks/useDialog";
import { useState } from "react";
import { X, Plus, Trash2, Check } from "lucide-react";

const LABELS = ["Remote", "Hybrid", "Onsite", "Startup", "Yurt Dışı", "Staj"];
const PRIORITIES = [
  { value: "high", label: "Yüksek" },
  { value: "medium", label: "Orta" },
  { value: "low", label: "Düşük" },
];

const emptyForm = {
  company: "",
  position: "",
  link: "",
  salary: "",
  priority: "medium",
  labels: [],
  interviewDate: "",
  notes: "",
  subtasks: [],
};

export default function CardModal({ card, columns, defaultColId, onSave, onClose }) {
  const dialogRef = useDialog(onClose);
  const isEdit = !!card;
  const [form, setForm] = useState(
    isEdit ? { ...card, salary: card.salary || "" } : emptyForm,
  );
  const [columnId, setColumnId] = useState(
    isEdit ? card.columnId : defaultColId || columns[0]?.id,
  );
  const [errors, setErrors] = useState({});
  const [newSubtask, setNewSubtask] = useState("");

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const toggleLabel = (label) => {
    set(
      "labels",
      form.labels?.includes(label)
        ? form.labels.filter((l) => l !== label)
        : [...(form.labels || []), label],
    );
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    set("subtasks", [
      ...(form.subtasks || []),
      { id: crypto.randomUUID(), text: newSubtask.trim(), done: false },
    ]);
    setNewSubtask("");
  };

  const toggleSubtask = (id) => {
    set(
      "subtasks",
      form.subtasks.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
    );
  };

  const deleteSubtask = (id) => {
    set(
      "subtasks",
      form.subtasks.filter((s) => s.id !== id),
    );
  };

  const validate = () => {
    const e = {};
    if (!form.company.trim()) e.company = "Şirket adı zorunludur.";
    if (!form.position.trim()) e.position = "Pozisyon zorunludur.";
    if (form.link && !/^https?:\/\//i.test(form.link)) e.link = "http veya https bağlantısı girin.";
    if (!columnId) e.column = "Önce panoya bir sütun ekleyin.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave(
      {
        ...form,
        company: form.company.trim(),
        position: form.position.trim(),
        salary: form.salary ? Number(form.salary) : 0,
        labels: form.labels || [],
        subtasks: form.subtasks || [],
      },
      columnId,
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="card-modal-title" className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-700">
        {/* Başlık */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 id="card-modal-title" className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEdit ? "Başvuruyu Düzenle" : "Yeni Başvuru Ekle"}
          </h2>
          <button
            aria-label="Pencereyi kapat"
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {(errors.link || errors.column) && <p role="alert" className="text-red-600">{errors.link || errors.column}</p>}
          {/* Sütun seçimi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Aşama
            </label>
            <select
              aria-label="Aşama" value={columnId}
              onChange={(e) => setColumnId(e.target.value)}
              className="w-full border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          {/* Şirket */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Şirket <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              aria-required="true" aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? "company-error" : undefined} aria-label="Şirket" value={form.company}
              onChange={(e) => set("company", e.target.value)}
              placeholder="Örn: Google"
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white ${errors.company ? "border-red-400" : "border-gray-200 dark:border-gray-700"}`}
            />
            {errors.company && (
              <p id="company-error" role="alert" className="text-xs text-red-500 mt-1">{errors.company}</p>
            )}
          </div>

          {/* Pozisyon */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Pozisyon <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              aria-required="true" aria-invalid={Boolean(errors.position)} aria-describedby={errors.position ? "position-error" : undefined} aria-label="Pozisyon" value={form.position}
              onChange={(e) => set("position", e.target.value)}
              placeholder="Örn: Frontend Developer"
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white ${errors.position ? "border-red-400" : "border-gray-200 dark:border-gray-700"}`}
            />
            {errors.position && (
              <p id="position-error" role="alert" className="text-xs text-red-500 mt-1">{errors.position}</p>
            )}
          </div>

          {/* Link + Maaş */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                İlan Linki
              </label>
              <input
                type="url"
                aria-label="İlan Linki" value={form.link}
                onChange={(e) => set("link", e.target.value)}
                placeholder="https://..."
                className="w-full border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Maaş Beklentisi (₺)
              </label>
              <input
                type="number" min="0"
                aria-label="Maaş Beklentisi" value={form.salary}
                onChange={(e) => set("salary", e.target.value)}
                placeholder="40000"
                className="w-full border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Öncelik */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Öncelik
            </label>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  aria-pressed={form.priority === p.value}
                  type="button"
                  onClick={() => set("priority", p.value)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${form.priority === p.value ? "bg-blue-600 text-white border-blue-600" : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Etiketler */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Etiketler
            </label>
            <div className="flex flex-wrap gap-2">
              {[...new Set([...LABELS,...(form.labels || [])])].map((label) => (
                <button
                  key={label}
                  aria-pressed={form.labels.includes(label)}
                  type="button"
                  onClick={() => toggleLabel(label)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${form.labels?.includes(label) ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700" : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Mülakat tarihi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Mülakat Tarihi
            </label>
            <input
              type="date"
              aria-label="Mülakat Tarihi" value={form.interviewDate}
              onChange={(e) => set("interviewDate", e.target.value)}
              className="w-full border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Alt Görevler */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Alt Görevler
            </label>
            <div className="space-y-2 mb-2">
              {(form.subtasks || []).map((s) => (
                <div key={s.id} className="flex items-center gap-2 group">
                  <button
                    type="button"
                    aria-label={`${s.text} tamamlandı`} role="checkbox" aria-checked={s.done}
                    onClick={() => toggleSubtask(s.id)}
                    className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${s.done ? "bg-blue-600 border-blue-600" : "border-gray-300 dark:border-gray-600"}`}
                  >
                    {s.done && <Check size={10} className="text-white" />}
                  </button>
                  <span
                    className={`text-sm flex-1 ${s.done ? "line-through text-gray-400 dark:text-gray-600" : "text-gray-700 dark:text-gray-300"}`}
                  >
                    {s.text}
                  </span>
                  <button
                    type="button"
                    aria-label={`${s.text} alt görevini sil`} onClick={() => deleteSubtask(s.id)}
                    className="opacity-100 text-gray-400 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Yeni alt görev" value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSubtask();
                  }
                }}
                placeholder="Yeni alt görev ekle..."
                className="min-w-0 flex-1 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                aria-label="Alt görev ekle" onClick={addSubtask}
                className="px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Notlar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notlar
            </label>
            <textarea
              aria-label="Notlar" value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Hatırlamak istediğin bir şey..."
              rows={3}
              className="w-full border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Butonlar */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              İptal
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              {isEdit ? "Kaydet" : "Ekle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
