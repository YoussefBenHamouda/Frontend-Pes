import { Children, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

interface CardProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly icon?: LucideIcon;
  readonly actions?: ReactNode;
  readonly as?: 'section' | 'article' | 'div';
  readonly bodyClassName?: string;
}

const TITLE_CLASS = 'text-sm font-semibold leading-5 tracking-heading text-ink';

/** Flat panel: hairline border, one divider under the header, no tinted icon chips. */
export function Card({ children, className, title, description, icon: Icon, actions, as = 'section', bodyClassName }: CardProps) {
  const Tag = as;
  const hasHeader = title !== undefined || actions !== undefined;
  return (
    <Tag className={cn('card min-w-0', className)}>
      {hasHeader && (
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-4 py-3">
          <div className="flex min-w-0 items-start gap-2">
            {Icon !== undefined && <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-subtle" />}
            <div className="min-w-0">
              {typeof title === 'string' ? (
                <h2 className={TITLE_CLASS}>{title}</h2>
              ) : (
                title !== undefined && <div className={TITLE_CLASS}>{title}</div>
              )}
              {description !== undefined && <p className="mt-0.5 text-[0.8125rem] leading-snug text-ink-muted">{description}</p>}
            </div>
          </div>
          {actions !== undefined && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('p-4', bodyClassName)}>{children}</div>
    </Tag>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  readonly title: string;
  readonly description?: string;
  readonly actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[1.375rem] font-semibold leading-tight tracking-heading text-ink sm:text-2xl">{title}</h1>
        {description !== undefined && <p className="mt-1 max-w-3xl text-sm text-ink-muted">{description}</p>}
      </div>
      {actions !== undefined && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

interface KpiTileProps {
  readonly label: string;
  readonly value: string | null;
  readonly unit?: string;
  readonly hint?: ReactNode;
  readonly badge?: ReactNode;
  readonly icon?: LucideIcon;
  readonly emptyLabel: string;
  /** Render without the card frame (when nested inside another card or a <KpiGroup>). */
  readonly bare?: boolean;
}

/** One operational signal: micro-label, dominant tabular value, quiet unit. */
export function KpiTile({ label, value, unit, hint, badge, icon: Icon, emptyLabel, bare = false }: KpiTileProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', bare ? 'px-5 py-4' : 'card p-4')}>
      <div className="flex items-start justify-between gap-2">
        <p className="eyebrow flex items-center gap-1.5">
          {Icon !== undefined && <Icon aria-hidden="true" className="size-3.5 shrink-0" />}
          {label}
        </p>
        {badge}
      </div>
      {value === null ? (
        <p className="text-sm text-ink-subtle">{emptyLabel}</p>
      ) : (
        <p className="flex items-baseline gap-1.5">
          <span className="text-[1.625rem] font-semibold leading-none tracking-heading tabular-nums text-ink">{value}</span>
          {unit !== undefined && <span className="text-[0.8125rem] font-medium text-ink-muted">{unit}</span>}
        </p>
      )}
      {hint !== undefined && <div className="text-xs text-ink-muted">{hint}</div>}
    </div>
  );
}

/**
 * Several metrics in ONE framed panel separated by hairlines (instead of N boxed cards).
 * Children should be `<KpiTile bare … />`. Collapses to a single column on narrow screens.
 */
export function KpiGroup({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return (
    <div className={cn('card overflow-hidden', className)}>
      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col">
        {Children.toArray(children).map((child, index) => (
          <div key={index} className="bg-surface">
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
