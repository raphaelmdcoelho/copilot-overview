import { cn } from '../../lib/utils';

export function Badge({ className, children }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.22em]', className)}>
      {children}
    </span>
  );
}
