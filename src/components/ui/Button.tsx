import type { MouseEvent, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md';

/*
 * Buttons stay quiet: only `primary` carries the brand fill; `danger` / `success` are reserved for
 * consequential actions. Press feedback is a 1px physical sink, not a colour flash.
 */
const VARIANTS: Readonly<Record<Variant, string>> = {
  primary: 'bg-primary text-primary-fg hover:bg-primary-hover border border-transparent shadow-card',
  secondary: 'bg-surface text-ink border border-line-strong hover:border-control hover:bg-surface-muted',
  ghost: 'bg-transparent text-ink-muted border border-transparent hover:bg-surface-muted hover:text-ink',
  danger: 'bg-danger text-danger-fg border border-transparent hover:brightness-95 shadow-card',
  success: 'bg-success text-surface border border-transparent hover:brightness-95 shadow-card',
};

const SIZES: Readonly<Record<Size, string>> = {
  sm: 'min-h-8 px-2.5 text-[0.8125rem] gap-1.5 max-md:min-h-11',
  md: 'min-h-9 px-3.5 text-sm gap-2 max-md:min-h-11',
};

interface ButtonProps {
  readonly children: ReactNode;
  readonly onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  readonly type?: 'button' | 'submit';
  readonly variant?: Variant;
  readonly size?: Size;
  readonly icon?: LucideIcon;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly className?: string;
  readonly 'aria-pressed'?: boolean;
  readonly 'aria-describedby'?: string;
}

export function Button({
  children,
  onClick,
  type = 'button',
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  disabled = false,
  loading = false,
  className,
  ...aria
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-md font-medium transition focus-ring',
        'active:translate-y-px disabled:opacity-50 disabled:active:translate-y-0',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...aria}
    >
      {loading ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        Icon !== undefined && <Icon aria-hidden="true" className="size-4 shrink-0" />
      )}
      {children}
    </button>
  );
}

interface IconButtonProps {
  readonly label: string;
  readonly icon: LucideIcon;
  readonly onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  readonly className?: string;
  readonly disabled?: boolean;
  readonly pressed?: boolean;
  readonly 'aria-expanded'?: boolean;
  readonly 'aria-controls'?: string;
}

export function IconButton({ label, icon: Icon, onClick, className, disabled = false, pressed, ...aria }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      aria-pressed={pressed}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-md border border-transparent text-ink-muted transition',
        'hover:bg-surface-muted hover:text-ink focus-ring active:scale-95 disabled:opacity-40 max-md:size-11',
        pressed === true && 'bg-primary-soft text-primary',
        className,
      )}
      {...aria}
    >
      <Icon aria-hidden="true" className="size-[1.125rem]" />
    </button>
  );
}
