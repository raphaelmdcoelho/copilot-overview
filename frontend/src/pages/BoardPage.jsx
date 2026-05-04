import { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import CardDialog from '../components/CardDialog';
import KanbanBoard from '../components/KanbanBoard';
import { Button } from '../components/ui/button';
import { createCard, deleteCard, fetchAssignees, fetchBoard, moveCard, updateCard } from '../api/client';

const BOARD_ID = 1;

function findCardLocation(columns, cardId) {
  const normalizedId = Number(cardId);
  for (const column of columns) {
    const index = column.cards.findIndex((card) => card.id === normalizedId);
    if (index !== -1) {
      return { columnId: column.id, index, card: column.cards[index] };
    }
  }
  return null;
}

function moveCardLocally(columns, activeId, overId) {
  const source = findCardLocation(columns, activeId);
  if (!source) {
    return columns;
  }

  let targetColumnId = source.columnId;
  let targetIndex = source.index;

  if (typeof overId === 'string' && overId.startsWith('column-')) {
    targetColumnId = Number(overId.replace('column-', ''));
    const targetColumn = columns.find((column) => column.id === targetColumnId);
    targetIndex = targetColumn ? targetColumn.cards.length : 0;
  } else {
    const target = findCardLocation(columns, overId);
    if (!target) {
      return columns;
    }

    targetColumnId = target.columnId;
    targetIndex = target.index;
  }

  if (source.columnId === targetColumnId && source.index === targetIndex) {
    return columns;
  }

  const nextColumns = columns.map((column) => ({ ...column, cards: [...column.cards] }));
  const sourceColumn = nextColumns.find((column) => column.id === source.columnId);
  const [movedCard] = sourceColumn.cards.splice(source.index, 1);
  const targetColumn = nextColumns.find((column) => column.id === targetColumnId);

  if (!targetColumn) {
    return columns;
  }

  const adjustedIndex =
    source.columnId === targetColumnId && source.index < targetIndex ? targetIndex - 1 : targetIndex;

  targetColumn.cards.splice(adjustedIndex, 0, { ...movedCard, column_id: targetColumnId });

  return nextColumns.map((column) => ({
    ...column,
    cards: column.cards.map((card, index) => ({ ...card, position: index, column_id: column.id })),
  }));
}

export default function BoardPage() {
  const [columns, setColumns] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCard, setActiveCard] = useState(null);
  const [dialogState, setDialogState] = useState({ open: false, mode: 'create', card: null, columnId: null });

  useEffect(() => {
    async function loadBoard() {
      try {
        const [boardColumns, assignees] = await Promise.all([fetchBoard(BOARD_ID), fetchAssignees()]);
        setColumns(boardColumns);
        setUsers(assignees);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadBoard();
  }, []);

  function openCreateDialog(columnId) {
    setDialogState({ open: true, mode: 'create', card: null, columnId });
  }

  function openEditDialog(card, columnId) {
    setDialogState({ open: true, mode: 'edit', card, columnId });
  }

  function closeDialog() {
    setDialogState({ open: false, mode: 'create', card: null, columnId: null });
  }

  async function handleSaveCard(payload) {
    if (!payload.title) {
      toast.error('Title is required.');
      return;
    }

    try {
      if (dialogState.mode === 'create') {
        const created = await createCard(payload);
        setColumns((current) =>
          current.map((column) =>
            column.id === payload.column_id ? { ...column, cards: [...column.cards, created] } : column,
          ),
        );
        toast.success('Card created.');
      } else if (dialogState.card) {
        const updated = await updateCard(dialogState.card.id, payload);
        setColumns((current) =>
          current.map((column) => ({
            ...column,
            cards: column.cards.map((card) => (card.id === updated.id ? updated : card)),
          })),
        );
        toast.success('Card updated.');
      }

      closeDialog();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function handleDeleteCard(cardId) {
    try {
      await deleteCard(cardId);
      setColumns((current) =>
        current.map((column) => ({
          ...column,
          cards: column.cards.filter((card) => card.id !== cardId).map((card, index) => ({ ...card, position: index })),
        })),
      );
      toast.success('Card deleted.');
      closeDialog();
    } catch (error) {
      toast.error(error.message);
    }
  }

  function handleDragStart(event) {
    const location = findCardLocation(columns, event.active.id);
    setActiveCard(location?.card || null);
  }

  async function handleDragEnd(event) {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) {
      return;
    }

    const source = findCardLocation(columns, active.id);
    if (!source) {
      return;
    }

    const nextColumns = moveCardLocally(columns, active.id, over.id);
    const destination = findCardLocation(nextColumns, active.id);

    if (!destination) {
      return;
    }

    setColumns(nextColumns);

    try {
      await moveCard(active.id, {
        column_id: destination.columnId,
        position: destination.index,
      });
    } catch (error) {
      toast.error(error.message);
      try {
        const refreshed = await fetchBoard(BOARD_ID);
        setColumns(refreshed);
      } catch (refreshError) {
        toast.error(refreshError.message);
      }
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-[32px] border border-white/10 bg-noise p-6 shadow-card lg:flex-row lg:items-end lg:justify-between lg:p-8">
        <div>
          <div className="text-xs uppercase tracking-[0.35em] text-accentSoft">Board</div>
          <h1 className="mt-3 text-4xl font-semibold text-white">Studio Launch Board</h1>
          <p className="mt-3 max-w-2xl text-slate-400">Track the seeded workflow across four classic stages, edit tasks in-place, and move cards between columns with optimistic updates.</p>
        </div>
        <Button className="shrink-0" onClick={() => openCreateDialog(columns[0]?.id)} disabled={!columns.length}>
          <PlusCircle className="h-4 w-4" />
          New task
        </Button>
      </section>

      {loading ? (
        <div className="rounded-[30px] border border-white/10 bg-[#121520]/90 p-10 text-center text-slate-400 shadow-card">Loading board...</div>
      ) : (
        <KanbanBoard
          columns={columns}
          activeCard={activeCard}
          onCardClick={openEditDialog}
          onAddCard={openCreateDialog}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        />
      )}

      <CardDialog
        open={dialogState.open}
        onOpenChange={(open) => (open ? null : closeDialog())}
        mode={dialogState.mode}
        card={dialogState.card}
        defaultColumnId={dialogState.columnId}
        users={users}
        onSave={handleSaveCard}
        onDelete={handleDeleteCard}
      />
    </div>
  );
}
