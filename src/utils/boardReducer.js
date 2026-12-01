import { seedData } from "./seedData.js";
export const createInitialState = (board) => ({ board, past: [], future: [] });

const withActivity = (board, text) => {
  if (!text) return board;
  return {
    ...board,
    activity: [
      { id: crypto.randomUUID(), text, at: new Date().toISOString() },
      ...(board.activity || []).slice(0, 49),
    ],
  };
};

export function boardReducer(state, action) {
  const mutate = (newBoard) => ({
    board: newBoard,
    past: [...state.past.slice(-19), state.board],
    future: [],
  });

  switch (action.type) {
    case "UNDO": {
      if (!state.past.length) return state;
      const previousBoard = state.past[state.past.length - 1];
      const undoneText = state.board.activity?.[0]?.text || "İşlem";
      return {
        board: {
          ...previousBoard,
          activity: [
            {
              id: crypto.randomUUID(),
              text: `↩ Geri alındı: ${undoneText}`,
              at: new Date().toISOString(),
            },
            ...(state.board.activity || []).slice(0,49),
          ],
        },
        past: state.past.slice(0, -1),
        future: [state.board, ...state.future.slice(0, 19)],
      };
    }

    case "REDO": {
      if (!state.future.length) return state;
      return {
        board: state.future[0],
        past: [...state.past, state.board],
        future: state.future.slice(1),
      };
    }

    case "ADD_CARD": {
      const { columnId, cardData } = action;
      if (!state.board.columns.some(c => c.id === columnId)) return state;
      const id = crypto.randomUUID();
      const newCard = {
        ...cardData,
        id,
        subtasks: cardData.subtasks || [],
        columnId,
        createdAt: new Date().toISOString(),
        columnEnteredAt: new Date().toISOString(),
      };
      return mutate(
        withActivity(
          {
            ...state.board,
            cards: { ...state.board.cards, [id]: newCard },
            columns: state.board.columns.map((col) =>
              col.id === columnId
                ? { ...col, cardIds: [...col.cardIds, id] }
                : col,
            ),
          },
          `${newCard.company} başvurusu eklendi.`,
        ),
      );
    }

    case "UPDATE_CARD": {
      const { cardId, updates } = action;
      const oldCard = state.board.cards[cardId];
      if (!oldCard) return state;
      const target = updates.columnId || oldCard.columnId;
      if (!state.board.columns.some(c => c.id === target)) return state;
      const changed = target !== oldCard.columnId;
      const company = oldCard.company;
      return mutate(
        withActivity(
          {
            ...state.board,
            columns: changed ? state.board.columns.map(col => ({...col, cardIds: col.id === target ? [...col.cardIds, cardId] : col.cardIds.filter(id => id !== cardId)})) : state.board.columns,
            cards: {
              ...state.board.cards,
              [cardId]: { ...oldCard, ...updates, createdAt: oldCard.createdAt, id: cardId, columnId: target,
                columnEnteredAt: changed ? new Date().toISOString() : oldCard.columnEnteredAt },
            },
          },
          `${company} başvurusu güncellendi.`,
        ),
      );
    }

    case "DELETE_CARD": {
      const { cardId } = action;
      const company = state.board.cards[cardId]?.company || "Kart";
      const { [cardId]: _, ...remainingCards } = state.board.cards;
      return mutate(
        withActivity(
          {
            ...state.board,
            cards: remainingCards,
            columns: state.board.columns.map((col) => ({
              ...col,
              cardIds: col.cardIds.filter((id) => id !== cardId),
            })),
          },
          `${company} başvurusu silindi.`,
        ),
      );
    }

    case "MOVE_CARD": {
      const { cardId, sourceColId, targetColId, newIndex } = action;
      const sourceCol = state.board.columns.find((c) => c.id === sourceColId);
      const targetCol = state.board.columns.find((c) => c.id === targetColId);
      if (!sourceCol || !targetCol || !sourceCol.cardIds.includes(cardId)) return state;

      const sourceCardIds = sourceCol.cardIds.filter((id) => id !== cardId);
      const targetCardIds =
        sourceColId === targetColId
          ? [...sourceCardIds]
          : [...targetCol.cardIds];

      const insertIndex = newIndex != null ? newIndex : targetCardIds.length;
      targetCardIds.splice(insertIndex, 0, cardId);

      const changed = sourceColId !== targetColId;
      const company = state.board.cards[cardId]?.company || "Kart";

      return mutate(
        withActivity(
          {
            ...state.board,
            cards: {
              ...state.board.cards,
              [cardId]: {
                ...state.board.cards[cardId],
                columnId: targetColId,
                columnEnteredAt: changed
                  ? new Date().toISOString()
                  : state.board.cards[cardId].columnEnteredAt,
              },
            },
            columns: state.board.columns.map((col) => {
              if (col.id === targetColId)
                return { ...col, cardIds: targetCardIds };
              if (col.id === sourceColId)
                return { ...col, cardIds: sourceCardIds };
              return col;
            }),
          },
          changed
            ? `${company} başvurusu "${targetCol.title}" aşamasına taşındı.`
            : "",
        ),
      );
    }

    case "TOGGLE_SUBTASK": {
      const card = state.board.cards[action.cardId];
      if (!card?.subtasks?.some(s => s.id === action.subtaskId)) return state;
      return mutate(withActivity({...state.board, cards: {...state.board.cards, [card.id]: {...card, subtasks: card.subtasks.map(s => s.id === action.subtaskId ? {...s, done: !s.done} : s)}}}, `${card.company} alt görevi güncellendi.`));
    }

    case "ADD_COLUMN": {
      const id = crypto.randomUUID();
      return mutate(
        withActivity(
          {
            ...state.board,
            columns: [
              ...state.board.columns,
              { id, title: action.title, wipLimit: action.options?.wipLimit ?? null, kind: action.options?.kind || "active", cardIds: [] },
            ],
          },
          `"${action.title}" sütunu eklendi.`,
        ),
      );
    }

    case "UPDATE_COLUMN": {
      const current = state.board.columns.find(c => c.id === action.columnId);
      if (!current) return state;
      return mutate(withActivity({...state.board, columns: state.board.columns.map(c => c.id === action.columnId ? {...c, ...action.updates, id:c.id, cardIds:c.cardIds} : c)}, `"${action.updates.title || current.title}" sütunu güncellendi.`));
    }

    case "RENAME_COLUMN":
      return mutate(withActivity({
        ...state.board,
        columns: state.board.columns.map((col) =>
          col.id === action.columnId ? { ...col, title: action.title } : col,
        ),
      }, `Sütun "${action.title}" olarak yeniden adlandırıldı.`));

    case "SET_WIP_LIMIT":
      return mutate({
        ...state.board,
        columns: state.board.columns.map((col) =>
          col.id === action.columnId ? { ...col, wipLimit: action.limit } : col,
        ),
      });

    case "DELETE_COLUMN": {
      const col = state.board.columns.find((c) => c.id === action.columnId);
      if (!col) return state;
      const remainingCards = { ...state.board.cards };
      col.cardIds.forEach((id) => delete remainingCards[id]);
      return mutate(
        withActivity(
          {
            ...state.board,
            cards: remainingCards,
            columns: state.board.columns.filter(
              (c) => c.id !== action.columnId,
            ),
          },
          `"${col.title}" sütunu silindi.`,
        ),
      );
    }

    case "IMPORT_BOARD":
      return mutate(action.board);

    case "RESET_BOARD":
      return mutate(seedData);

    default:
      return state;
  }
}

