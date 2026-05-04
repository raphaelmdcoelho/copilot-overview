import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-2xl text-sm font-medium transition duration-200 ease-swift disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-accent text-white shadow-glow hover:bg-accentSoft',
        ghost: 'bg-white/5 text-slate-200 hover:bg-white/10',
        secondary: 'bg-white/10 text-white hover:bg-white/15',
        danger: 'bg-high/90 text-white hover:bg-high',
        outline: 'border border-white/10 bg-transparent text-slate-100 hover:border-accent/50 hover:bg-accent/10',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 px-3',
        lg: 'h-12 px-6',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export function Button({ className, variant, size, asChild = false, ...props }) {
  const Component = asChild ? 'span' : 'button';
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
