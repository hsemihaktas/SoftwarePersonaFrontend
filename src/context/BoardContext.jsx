import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
} from "react";
import { seedData } from "../utils/seedData";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { validateBoard } from "../utils/validateBoard";

// ─────────────────────────────────────────────
// Board state Context — Route değişimlerinden
// bağımsız olarak canlı kalır, undo history korunur
// ─────────────────────────────────────────────

const BoardContext = createContext(null);
import { boardReducer, createInitialState } from "../utils/boardReducer";

export function BoardProvider({ children }) {
  const [stored, persist, storageError, resumeSaving] = useLocalStorage("jobtrack:board", seedData, validateBoard);
  const [state, dispatch] = useReducer(boardReducer, stored, createInitialState);
  useEffect(() => { persist(state.board); }, [state.board, persist]);

  // dispatch stable olduğu için useCallback ile sabit referans — stale closure yok
  const undo = useCallback(() => dispatch({ type: "UNDO" }), []);
  const redo = useCallback(() => dispatch({ type: "REDO" }), []);
  const addCard = useCallback(
    (columnId, cardData) => dispatch({ type: "ADD_CARD", columnId, cardData }),
    [],
  );
  const updateCard = useCallback(
    (cardId, updates) => dispatch({ type: "UPDATE_CARD", cardId, updates }),
    [],
  );
  const deleteCard = useCallback(
    (cardId) => dispatch({ type: "DELETE_CARD", cardId }),
    [],
  );
  const moveCard = useCallback(
    (cardId, sourceColId, targetColId, newIndex) =>
      dispatch({
        type: "MOVE_CARD",
        cardId,
        sourceColId,
        targetColId,
        newIndex,
      }),
    [],
  );
  const toggleSubtask = useCallback(
    (cardId, subtaskId) =>
      dispatch({ type: "TOGGLE_SUBTASK", cardId, subtaskId }),
    [],
  );
  const addColumn = useCallback(
    (title, options) => dispatch({ type: "ADD_COLUMN", title, options }),
    [],
  );
  const updateColumn = useCallback((columnId, updates) => dispatch({type:"UPDATE_COLUMN", columnId, updates}), []);
  const renameColumn = useCallback(
    (columnId, title) => dispatch({ type: "RENAME_COLUMN", columnId, title }),
    [],
  );
  const setWipLimit = useCallback(
    (columnId, limit) => dispatch({ type: "SET_WIP_LIMIT", columnId, limit }),
    [],
  );
  const deleteColumn = useCallback(
    (columnId) => dispatch({ type: "DELETE_COLUMN", columnId }),
    [],
  );
  const importBoard = useCallback(
    (board) => { validateBoard(board); resumeSaving(); dispatch({ type: "IMPORT_BOARD", board }); },
    [resumeSaving],
  );
  const resetBoard = useCallback(() => dispatch({ type: "RESET_BOARD" }), []);

  const value = {
    board: state.board,
    storageError,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    undo,
    redo,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
    toggleSubtask,
    addColumn,
    updateColumn,
    renameColumn,
    setWipLimit,
    deleteColumn,
    importBoard,
    resetBoard,
  };

  return (
    <BoardContext.Provider value={value}>{children}</BoardContext.Provider>
  );
}

export function useBoard() {
  const context = useContext(BoardContext);
  if (!context) throw new Error("useBoard must be used within BoardProvider");
  return context;
}
