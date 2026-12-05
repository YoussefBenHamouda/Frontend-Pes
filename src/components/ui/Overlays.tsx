import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/cn';
import { Button, IconButton } from './Button';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/** Esc to close, focus moved inside on open, Tab kept inside, focus restored on close. */
function useModalBehaviour(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || panel === null) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (firstItem === undefined || lastItem === undefined) return;
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus();
    };
  }, [open]);

  return panelRef;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Keeps an overlay mounted for `exitMs` after `open` turns false so it can animate out.
 * With `prefers-reduced-motion` the overlay unmounts immediately.
 */
function usePresence(open: boolean, exitMs: number): { readonly mounted: boolean; readonly closing: boolean } {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return undefined;
    }
    if (!mounted) return undefined;
    const reduced = typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (reduced) {
      setMounted(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setMounted(false), exitMs);
    return () => window.clearTimeout(timer);
  }, [open, mounted, exitMs]);
  return { mounted: open || mounted, closing: !open && mounted };
}

interface DrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: ReactNode;
  readonly subtitle?: ReactNode;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

type DrawerContent = Pick<DrawerProps, 'title' | 'subtitle' | 'children' | 'footer'>;

/** Right-side drawer on desktop, bottom sheet on mobile. Slides in and out on one easing curve. */
export function Drawer({ open, onClose, title, subtitle, children, footer }: DrawerProps) {
  const { t } = useT();
  const titleId = useId();
  const panelRef = useModalBehaviour(open, onClose);
  const { mounted, closing } = usePresence(open, 220);

  // While sliding out, keep showing what was on screen (callers clear their data as soon as `open` flips).
  const lastContent = useRef<DrawerContent>({ title, subtitle, children, footer });
  if (open) lastContent.current = { title, subtitle, children, footer };
  const shown = open ? { title, subtitle, children, footer } : lastContent.current;

  if (!mounted) return null;
  return (
    <div className={cn('fixed inset-0 z-50 flex items-end justify-end md:items-stretch', closing && 'pointer-events-none')}>
      <div
        className={cn('absolute inset-0 bg-scrim', closing ? 'animate-fade-out' : 'animate-fade-in')}
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex w-full flex-col bg-surface shadow-overlay outline-none',
          'max-h-[88dvh] rounded-t-xl border-t border-line',
          'md:h-full md:max-h-none md:w-[26rem] md:rounded-none md:border-l md:border-t-0',
          closing
            ? 'animate-drawer-out-bottom md:animate-drawer-out-right'
            : 'animate-drawer-in-bottom md:animate-drawer-in-right',
        )}
      >
        <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-line-strong md:hidden" aria-hidden="true" />
        <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-base font-semibold tracking-heading text-ink">
              {shown.title}
            </h2>
            {shown.subtitle !== undefined && <div className="mt-0.5 text-[0.8125rem] text-ink-muted">{shown.subtitle}</div>}
          </div>
          <IconButton label={t('common.close')} icon={X} onClick={onClose} className="-mr-1.5 -mt-1" />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{shown.children}</div>
        {shown.footer !== undefined && <footer className="border-t border-line px-4 py-3 pb-safe">{shown.footer}</footer>}
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly tone?: 'danger' | 'primary';
  readonly busy?: boolean;
}

export function ConfirmDialog({ open, title, description, confirmLabel, onConfirm, onCancel, tone = 'primary', busy = false }: ConfirmDialogProps) {
  const { t } = useT();
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useModalBehaviour(open, onCancel);
  const { mounted, closing } = usePresence(open, 140);
  if (!mounted) return null;
  return (
    <div className={cn('fixed inset-0 z-[60] flex items-center justify-center p-4', closing && 'pointer-events-none')}>
      <div
        className={cn('absolute inset-0 bg-scrim', closing ? 'animate-fade-out' : 'animate-fade-in')}
        aria-hidden="true"
        onClick={onCancel}
      />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className={cn('card relative w-full max-w-md p-5 shadow-overlay outline-none', closing ? 'animate-pop-out' : 'animate-pop-in')}
      >
        <h2 id={titleId} className="text-base font-semibold tracking-heading text-ink">
          {title}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm text-ink-muted">
          {description}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
