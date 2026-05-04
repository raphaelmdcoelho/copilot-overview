import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '../../lib/utils';

export function Avatar({ className, children }) {
  return <AvatarPrimitive.Root className={cn('relative inline-flex h-10 w-10 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/5', className)}>{children}</AvatarPrimitive.Root>;
}

export function AvatarImage(props) {
  return <AvatarPrimitive.Image className="h-full w-full object-cover" {...props} />;
}

export function AvatarFallback({ className, ...props }) {
  return <AvatarPrimitive.Fallback className={cn('flex h-full w-full items-center justify-center bg-accent/15 text-sm font-semibold text-accentSoft', className)} {...props} />;
}
