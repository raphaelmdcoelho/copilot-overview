import { useMemo } from 'react';
import { DndContext, DragOverlay, PointerSensor, closestCorners, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CalendarDays, Plus } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { formatDate, priorityTone } from '../lib/utils';

function CardVisual({ card, dragging = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full rounded-[26px] border border-white/10 bg-surface/90 p-4 text-left shadow-card transition duration-200 ease-swift ${
        dragging ? 'scale-[1.03] shadow-glow opacity-90' : 'hover:border-accent/45 hover:shadow-glow'
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-base font-semibold text-white">{card.title}</h3>
        <Badge className={priorityTone(card.priority)}>{card.priority}</Badge>
      </div>
      <p className="line-clamp-3 text-sm text-slate-400">{card.description || 'No description yet.'}</p>
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8 rounded-xl">
            <AvatarFallback className="text-xs">{card.assignee_avatar || 'NA'}</AvatarFallback>
          </Avatar>
          <span className="max-w-[110px] truncate">{card.assignee_name || 'Unassigned'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" />
          <span>{card.due_date ? formatDate(card.due_date, { month: 'short', day: 'numeric' }) : 'No due date'}</span>
        </div>
      </div>
    </button>
  );
}

function SortableCard({ card, onClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <CardVisual card={card} dragging={isDragging} onClick={onClick} />
    </div>
  );
}

function Column({ column, onCardClick, onAddCard }) {
  const { setNodeRef, isOver } = useDroppable({ id: `column-${column.id}` });
  const itemIds = useMemo(() => column.cards.map((card) => card.id), [column.cards]);

  return (
    <section className="flex h-full min-h-[560px] min-w-[300px] flex-col rounded-[30px] border border-white/10 bg-[#11141d]/90 p-4 shadow-card sm:min-w-[340px] lg:min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3 border-l-2 border-accent pl-3">
        <div>
          <div className="text-xs uppercase tracking-[0.35em] text-slate-500">Column</div>
          <h2 className="text-lg font-semibold uppercase tracking-[0.18em] text-white">{column.title}</h2>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">{column.cards.length}</div>
      </div>

      <div
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-3 rounded-[24px] border border-dashed p-2 transition duration-200 ease-swift ${
          isOver ? 'border-accent/50 bg-accent/8' : 'border-transparent'
        }`}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {column.cards.length ? (
            column.cards.map((card) => (
              <SortableCard key={card.id} card={card} onClick={() => onCardClick(card, column.id)} />
            ))
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-[24px] border border-white/10 bg-white/5 px-5 py-8 text-center text-sm text-slate-500">
              Drop a card here or start a fresh task.
            </div>
          )}
        </SortableContext>
      </div>

      <Button variant="ghost" className="mt-4 w-full justify-center" onClick={() => onAddCard(column.id)}>
        <Plus className="h-4 w-4" />
        Add card
      </Button>
    </section>
  );
}

export default function KanbanBoard({ columns, activeCard, onCardClick, onAddCard, onDragStart, onDragEnd }) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="grid gap-4 lg:grid-cols-4">
        {columns.map((column) => (
          <Column key={column.id} column={column} onCardClick={onCardClick} onAddCard={onAddCard} />
        ))}
      </div>
      <DragOverlay>
        {activeCard ? <CardVisual card={activeCard} dragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
