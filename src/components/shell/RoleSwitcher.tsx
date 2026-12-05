import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, LogOut, RotateCcw } from 'lucide-react';
import type { DemoUser } from '@/types';
import { useDataQuery } from '@/hooks/useDataQuery';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/cn';
import { useDemoStore } from '@/store/useDemoStore';

interface RoleSwitcherProps {
  readonly currentUser: DemoUser;
  readonly onRequestReset: () => void;
}

export function RoleSwitcher({ currentUser, onRequestReset }: RoleSwitcherProps) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const signIn = useDemoStore((state) => state.signIn);
  const signOut = useDemoStore((state) => state.signOut);
  const users = useDataQuery('demo-users', (service) => service.listDemoUsers());

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current !== null && event.target instanceof Node && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    const first = rootRef.current?.querySelector<HTMLElement>('[role="menuitemradio"], [role="menuitem"]');
    first?.focus();
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (action: () => void) => {
    setOpen(false);
    action();
    buttonRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-9 items-center gap-2 rounded-md border border-line bg-surface py-0.5 pl-0.5 pr-1.5 text-left transition hover:border-line-strong hover:bg-surface-muted focus-ring max-md:min-h-11"
      >
        <span aria-hidden="true" className="inline-flex size-7 items-center justify-center rounded-[0.3125rem] bg-primary-soft text-[0.6875rem] font-semibold tracking-wide text-primary">
          {currentUser.initials}
        </span>
        <span className="hidden min-w-0 leading-tight xl:block">
          <span className="block max-w-36 truncate text-[0.8125rem] font-medium text-ink">{currentUser.fullName}</span>
          <span className="block text-[0.6875rem] text-ink-muted">{t(`role.${currentUser.role}`)}</span>
        </span>
        <span className="sr-only xl:hidden">{t('shell.switchRole')}</span>
        <ChevronDown aria-hidden="true" className={cn('size-3.5 text-ink-subtle transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={t('shell.switchRole')}
          className="card absolute right-0 top-full z-40 mt-1.5 w-72 origin-top-right animate-pop-in overflow-hidden p-1 shadow-raised"
          onKeyDown={(event) => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            const items = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"], [role="menuitem"]') ?? []);
            const index = items.findIndex((item) => item === document.activeElement);
            const next = items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
            next?.focus();
          }}
        >
          <div className="flex items-center justify-between gap-2 px-2.5 pb-1.5 pt-2">
            <p className="eyebrow">{t('shell.demoAccounts')}</p>
            <span data-tone="simulated" className="tone-badge" title={t('shell.demoBadgeHint')}>
              {t('shell.demoBadge')}
            </span>
          </div>
          {(users.data ?? []).map((user) => {
            const active = user.id === currentUser.id;
            return (
              <button
                key={user.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(() => signIn(user.id))}
                className={cn(
                  'flex min-h-10 w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition focus-ring max-md:min-h-11',
                  active ? 'bg-surface-muted' : 'hover:bg-surface-muted',
                )}
              >
                <span aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-[0.3125rem] border border-line bg-surface text-[0.6875rem] font-semibold tracking-wide text-ink">
                  {user.initials}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[0.8125rem] font-medium text-ink">{user.fullName}</span>
                  <span className="block text-[0.6875rem] text-ink-muted">{t(`role.${user.role}`)}</span>
                </span>
                {active && <Check aria-hidden="true" className="size-4 text-primary" />}
              </button>
            );
          })}
          <div className="my-1 border-t border-line" />
          <button
            type="button"
            role="menuitem"
            onClick={() => choose(onRequestReset)}
            className="flex min-h-10 w-full items-center gap-2.5 rounded-md px-2 text-left text-[0.8125rem] font-medium text-ink transition hover:bg-surface-muted focus-ring max-md:min-h-11"
          >
            <RotateCcw aria-hidden="true" className="size-4 text-ink-muted" />
            {t('shell.resetDemo')}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => choose(signOut)}
            className="flex min-h-10 w-full items-center gap-2.5 rounded-md px-2 text-left text-[0.8125rem] font-medium text-ink transition hover:bg-surface-muted focus-ring max-md:min-h-11"
          >
            <LogOut aria-hidden="true" className="size-4 text-ink-muted" />
            {t('shell.signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
