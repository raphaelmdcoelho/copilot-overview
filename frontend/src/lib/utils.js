import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(value, options = {}) {
  if (!value) {
    return 'No date';
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  }).format(new Date(value));
}

export function priorityTone(priority) {
  return {
    low: 'bg-low/15 text-low border-low/30',
    medium: 'bg-medium/15 text-medium border-medium/30',
    high: 'bg-high/15 text-high border-high/30',
  }[priority] || 'bg-slate-500/15 text-slate-200 border-slate-500/30';
}
