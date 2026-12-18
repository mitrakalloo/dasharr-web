import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/cn'

const buttonVariants = cva(
  'inline-flex min-h-[var(--tap)] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] px-4 text-sm font-semibold tracking-tight transition-[background-color,border-color,color,opacity,filter] duration-[var(--duration-fast)] ease-[var(--ease-out-expo)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[var(--elevation-xs)] hover:brightness-105 active:brightness-95',
        secondary:
          'border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-card-elevated)] active:bg-[var(--color-active)]',
        ghost:
          'bg-transparent text-[var(--color-muted-foreground)] hover:bg-[var(--color-hover)] hover:text-[var(--color-foreground)] active:bg-[var(--color-active)]',
        danger:
          'bg-[var(--color-destructive)] text-white shadow-[var(--elevation-xs)] hover:brightness-105 active:brightness-95',
        soft:
          'border border-[var(--color-primary)]/28 bg-[var(--color-primary-muted)] text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]',
        accent:
          'bg-[var(--color-accent)] text-[var(--color-on-accent)] shadow-[var(--elevation-xs)] hover:brightness-105 active:brightness-95',
      },
      size: {
        default: 'min-h-[var(--tap)] px-4',
        sm: 'min-h-9 rounded-[var(--radius-md)] px-3 text-xs',
        lg: 'min-h-12 rounded-[var(--radius-lg)] px-6 text-[15px]',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
}

export function Button({
  className,
  variant,
  size,
  type = 'button',
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? (
        <span
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </button>
  )
}
