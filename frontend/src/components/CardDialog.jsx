import { useEffect, useState } from 'react';
import { CalendarDays, Trash2 } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  assignee_id: '',
  due_date: '',
};

export default function CardDialog({
  open,
  onOpenChange,
  mode,
  card,
  defaultColumnId,
  users,
  onSave,
  onDelete,
}) {
  const [form, setForm] = useState(emptyForm);
  const isEdit = mode === 'edit';

  useEffect(() => {
    if (open) {
      setForm({
        title: card?.title || '',
        description: card?.description || '',
        priority: card?.priority || 'medium',
        assignee_id: card?.assignee_id || '',
        due_date: card?.due_date || '',
      });
    }
  }, [card, open]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      column_id: defaultColumnId,
      assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
      due_date: form.due_date || null,
    });
  }

  async function handleDelete() {
    if (!card) {
      return;
    }

    if (!window.confirm(`Delete "${card.title}"?`)) {
      return;
    }

    await onDelete(card.id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Card Details' : 'Create Card'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the task details, assignee, and delivery timing.' : 'Add a new task to this column.'}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm text-slate-300 md:col-span-2">
              <span>Title</span>
              <input
                required
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="Refine launch notes"
              />
            </label>

            <label className="space-y-2 text-sm text-slate-300 md:col-span-2">
              <span>Description</span>
              <textarea
                rows={4}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="Context, acceptance criteria, and next steps."
              />
            </label>

            <label className="space-y-2 text-sm text-slate-300">
              <span>Priority</span>
              <select
                value={form.priority}
                onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value }))}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="space-y-2 text-sm text-slate-300">
              <span>Assignee</span>
              <select
                value={form.assignee_id}
                onChange={(event) => setForm((current) => ({ ...current, assignee_id: event.target.value }))}
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2 text-sm text-slate-300 md:col-span-2">
              <span>Due date</span>
              <input
                type="date"
                value={form.due_date || ''}
                onChange={(event) => setForm((current) => ({ ...current, due_date: event.target.value }))}
              />
            </label>
          </div>

          {isEdit && card ? (
            <div className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div>Created by {card.creator_name || 'Unknown creator'}</div>
                <div className="mt-1 flex items-center gap-2 text-slate-500">
                  <CalendarDays className="h-4 w-4" />
                  {formatDate(card.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
              <Button type="button" variant="danger" className="sm:w-auto" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
                Delete card
              </Button>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? 'Save changes' : 'Create card'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
