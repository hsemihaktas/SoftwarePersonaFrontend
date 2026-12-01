import ActivityPanel from "../components/ActivityPanel";
import { useCalendarDay } from "../hooks/useCalendarDay";
import ColumnModal from "../components/ColumnModal";
import { useDismiss } from "../hooks/useDismiss";
import { calculateStats } from "../utils/stats";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  BarChart2,
  Plus,
  Download,
  Upload,
  RotateCcw,
  RotateCw,
  Clock,
  MoreHorizontal,
} from "lucide-react";
import { useBoard } from "../hooks/useBoard";
import { useTheme } from "../hooks/useTheme";
import { exportBoard, importBoard } from "../utils/exportImport";
import Column from "../components/Column";
import JobCard from "../components/JobCard";
import CardModal from "../components/CardModal";
import ConfirmDialog from "../components/ConfirmDialog";
import SearchFilterBar from "../components/SearchFilterBar";
import ThemeToggle from "../components/ThemeToggle";
import UndoToast from "../components/UndoToast";
import CommandPalette from "../components/CommandPalette";

export default function BoardPage() {
  useCalendarDay();
  const {
    board,
    storageError,
    canUndo,
    canRedo,
    undo,
    redo,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
    addColumn,
    updateColumn,
    renameColumn,
    setWipLimit,
    deleteColumn,
    importBoard: importBoardState,
    resetBoard,
  } = useBoard();

  const { theme, toggle: toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [columnModal,setColumnModal] = useState(null);
  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [toast, setToast] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useDismiss(menuOpen, () => setMenuOpen(false));
  const importRef = useRef(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const activeCard = activeId ? board.cards[activeId] : null;
  const { total: totalCards, interviews, offered } = calculateStats(board);
  useEffect(() => { setToast(t => t?.onUndo ? (t.board ? null : {...t,board}) : t); }, [board]);

  // Ref'ler ile stale closure sorununu önlüyoruz
  const undoRef = useRef(null);
  const redoRef = useRef(null);
  const toastRef = useRef(null);
  undoRef.current = canUndo ? undo : null;
  redoRef.current = canRedo ? redo : null;
  toastRef.current = setToast;

  // Klavye kısayolları — deps array boş, ref'ler sayesinde her zaman güncel
  useEffect(() => {
    const handler = (e) => {
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
      if (e.target.matches('input, textarea, select, [contenteditable="true"]')) return;
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (undoRef.current) {
          undoRef.current();
          toastRef.current({ message: "İşlem geri alındı." });
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (redoRef.current) redoRef.current();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // handleUndo — undo() direkt çağrılır, canUndo kontrolü reducer'da var
  const handleUndo = () => {
    undo();
    setToast({ message: "İşlem geri alındı." });
  };

  const handleDragStart = ({ active }) => setActiveId(active.id);

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const sourceCard = board.cards[active.id];
    if (!sourceCard) return;
    const sourceColId = sourceCard.columnId;
    const targetColId = board.cards[over.id]
      ? board.cards[over.id].columnId
      : over.id;
    if (sourceColId === targetColId) {
      const col = board.columns.find((c) => c.id === sourceColId);
      const newIndex = col.cardIds.indexOf(over.id);
      if (newIndex !== -1)
        moveCard(active.id, sourceColId, targetColId, newIndex);
    } else {
      const target = board.columns.find(c => c.id === targetColId);
      if (!target) return;
      const index = target.cardIds.indexOf(over.id);
      moveCard(active.id, sourceColId, targetColId, index < 0 ? undefined : index);
      setToast({
        message: `"${sourceCard.company}" taşındı.`,
        onUndo: undo,
      });
    }
  };

  const handleSave = (formData, columnId) => {
    if (modal.mode === "edit") {
      updateCard(formData.id, {...formData, columnId});
    } else {
      addCard(columnId, formData);
    }
    setModal(null);
  };

  const handleConfirm = () => {
    if (!confirm) return;
    if (confirm.type === "card") {
      deleteCard(confirm.id);
      setToast({ message: "Kart silindi.", onUndo: undo });
    }
    if (confirm.type === "import") {importBoardState(confirm.data);setToast({message:"Pano içe aktarıldı.",onUndo:undo});}
    if (confirm.type === "reset") resetBoard();
    if (confirm.type === "column") deleteColumn(confirm.id);
    setConfirm(null);
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = await importBoard(file);
      setConfirm({type:"import",data});
    } catch (err) {
      setToast({message:String(err)});
    }
    e.target.value = "";
  };

  const getFilteredCards = (cardIds) =>
    cardIds
      .map((id) => board.cards[id])
      .filter((card) => {
        if (!card) return false;
        const matchSearch =
          !search ||
          card.company.toLocaleLowerCase("tr-TR").includes(search.trim().toLocaleLowerCase("tr-TR")) ||
          card.position.toLocaleLowerCase("tr-TR").includes(search.trim().toLocaleLowerCase("tr-TR"));
        const matchPriority =
          !filterPriority || card.priority === filterPriority;
        return matchSearch && matchPriority;
      });

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 md:px-6 py-4 sticky top-0 z-20">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-3 flex-wrap">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">J</span>
            </div>
            <div className="brand-name">
              <h1 className="font-bold text-gray-900 dark:text-white text-lg leading-none">
                JobTrack
              </h1>
              <p className="text-xs text-gray-400">{totalCards} başvuru</p>
            </div>
          </div>

          {/* Aksiyonlar */}
          <div className="header-actions flex items-center gap-2">
            {/* Undo/Redo */}
            <button
              onClick={handleUndo}
              disabled={!canUndo}
              title="Geri al (Ctrl+Z)"
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 transition-colors"
            >
              <RotateCcw size={16} />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              title="Yinele (Ctrl+Shift+Z)"
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 transition-colors"
            >
              <RotateCw size={16} />
            </button>

            <ThemeToggle theme={theme} toggle={toggleTheme} />

            {/* Aktivite */}
            <button
              onClick={() => setActivityOpen((o) => !o)}
              title="Aktivite geçmişi"
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <Clock size={16} />
            </button>

            {/* Menü */}
            <div ref={menuRef} className="relative">
              <button
                aria-expanded={menuOpen} aria-label="Pano seçenekleri"
                onClick={() => setMenuOpen((o) => !o)}
                className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <MoreHorizontal size={16} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-11 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl shadow-lg z-30 py-1 w-48">
                  <button
                    onClick={() => {
                      exportBoard(board);
                      setMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
                  >
                    <Download size={13} /> Dışa Aktar (JSON)
                  </button>
                  <button
                    onClick={() => {
                      importRef.current?.click();
                      setMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
                  >
                    <Upload size={13} /> İçe Aktar (JSON)
                  </button>
                  <hr className="my-1 border-gray-100 dark:border-gray-800" />
                  <button
                    onClick={() => {
                      setConfirm({type: "reset"});
                      setMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-sm text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                  >
                    Demo Veriye Sıfırla
                  </button>
                </div>
              )}
            </div>

            <input
              ref={importRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleImport}
            />

            <Link
              to="/stats"
              aria-label="İstatistikler"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700"
            >
              <BarChart2 size={16} />
              <span className="hidden md:inline">İstatistikler</span>
            </Link>

            <button
              aria-label="Yeni Başvuru"
              disabled={!board.columns.length}
              onClick={() => setModal({ mode: "add" })}
              className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              <Plus size={16} />
              <span>Yeni Başvuru</span>
            </button>
          </div>
        </div>

      </header>

      <section className="workspace-intro">
        <div className="intro-heading"><div><p className="eyebrow">KARİYER ÇALIŞMA ALANIN</p><h1>Bir sonraki adımın, burada.</h1><p>Başvurularını düzenle, sürecini takip et, fırsatları kaçırma.</p></div><span className="local-badge">Tarayıcında saklanır · Sana özel</span></div>
        <div className="board-summary">
          <div><span>Toplam başvuru</span><strong>{totalCards}<small>başvuru</small></strong></div>
          <div><span>Görüşme aşamasında</span><strong>{interviews}<small>süreç</small></strong></div>
          <div><span>Alınan teklifler</span><strong>{offered}<small>fırsat</small></strong></div>
        </div>
        {storageError && <div role="alert" className="storage-alert"><p>{storageError}</p><button onClick={() => {try {const raw=localStorage.getItem('jobtrack:board');const blob=new Blob([raw || ''],{type:'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='jobtrack-kurtarma.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{setToast({message:'Kayıt okunamadı. Geçerli panoyu JSON olarak dışa aktarabilirsiniz.'});}}}>Kurtarma dosyasını indir</button></div>}
        <div className="board-toolbar"><div><h2>Başvuru panosu <span>{board.columns.length} aşama</span></h2><p>Kartları sürükleyerek veya düzenleyerek aşama değiştir.</p></div><SearchFilterBar search={search} onSearch={setSearch} priority={filterPriority} onPriority={setFilterPriority}/></div>
        {(search || filterPriority) && <p className="filter-result" role="status">{board.columns.reduce((n,c) => n+getFilteredCards(c.cardIds).length,0)} başvuru gösteriliyor <button onClick={() => {setSearch('');setFilterPriority('');}}>Filtreleri temizle</button></p>}
      </section>
      {/* Pano */}
      <main className="board-scroll">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragCancel={() => setActiveId(null)}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="board-columns">
            {board.columns.map((column) => (
              <Column
                key={column.id}
                column={column}
                cards={getFilteredCards(column.cardIds)}
                onAddCard={(colId) =>
                  setModal({ mode: "add", defaultColId: colId })
                }
                onEditCard={(card) => setModal({ mode: "edit", card })}
                onDeleteCard={(id) => setConfirm({ type: "card", id })}
                onRename={renameColumn}
                onDelete={(id) => setConfirm({ type: "column", id })}
                onSetWipLimit={setWipLimit}
                onSettings={column => setColumnModal({column})}
                filtered={Boolean(search || filterPriority)}
              />
            ))}

            {/* Sütun ekle */}
            <div className="add-column">
              <button
                onClick={() => setColumnModal({})}
                className="w-full h-12 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl text-sm text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={16} /> Sütun Ekle
              </button>
            </div>
          </div>

          <DragOverlay>
            {activeCard && (
              <div className="rotate-2 opacity-90 shadow-2xl">
                <JobCard
                  overlay
                  card={activeCard}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </main>

      {activityOpen && <ActivityPanel activity={board.activity || []} onClose={() => setActivityOpen(false)}/>}

      {/* Modaller */}
      {columnModal && <ColumnModal column={columnModal.column} onClose={() => setColumnModal(null)} onSave={data => {if(columnModal.column) updateColumn(columnModal.column.id,data);else addColumn(data.title,data);setColumnModal(null);}}/>}
      {modal && (
        <CardModal
          defaultColId={modal.defaultColId}
          card={modal.card}
          columns={board.columns}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
      {confirm && (
        <ConfirmDialog
          confirmLabel={confirm.type === "reset" ? "Sıfırla" : confirm.type === "import" ? "İçe aktar" : "Sil"}
          message={
            confirm.type === "import" ? "Dosyadaki pano mevcut başvuruların yerini alacak. Önce JSON yedeği almanız önerilir. Devam edilsin mi?" : confirm.type === "reset" ? "Mevcut pano demo verileriyle değiştirilecek. Devam edilsin mi?" : confirm.type === "card"
              ? "Bu başvuru kartı silinecek. Bu oturumda geri alabilirsiniz."
              : "Bu sütun ve içindeki tüm kartlar silinecek."
          }
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
      {toast && (
        <UndoToast
          message={toast.message}
          onUndo={toast.onUndo}
          onClose={() => setToast(null)}
        />
      )}
      {paletteOpen && (
        <CommandPalette
          board={board}
          onClose={() => setPaletteOpen(false)}
          onEditCard={(card) => {
            setModal({ mode: "edit", card });
          }}
          onAddCard={() => setModal({ mode: "add" })}
          onNavigate={navigate}
          onToggleTheme={toggleTheme}
          theme={theme}
          canUndo={canUndo}
          onUndo={handleUndo}
        />
      )}
    </div>
  );
}
