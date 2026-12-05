import { ArrowRight, FlaskConical, Zap } from 'lucide-react';
import type { DemoUser } from '@/types';
import { useDataQuery } from '@/hooks/useDataQuery';
import { useT } from '@/i18n/useT';
import { useDemoStore } from '@/store/useDemoStore';
import { QueryBoundary } from '@/components/ui/Feedback';
import { LanguageToggle, ThemeToggle } from './Preferences';

function AccountRow({ user, index, onSelect }: { readonly user: DemoUser; readonly index: number; readonly onSelect: () => void }) {
  const { t } = useT();
  return (
    <li className="animate-rise-in" style={{ animationDelay: `${(index * 50).toString()}ms` }}>
      <button
        type="button"
        onClick={onSelect}
        className="group flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition hover:bg-surface-muted focus-ring focus-visible:-outline-offset-2"
      >
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-semibold tracking-wide text-primary"
        >
          {user.initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold tracking-heading text-ink">{user.fullName}</span>
          <span className="eyebrow mt-0.5 block text-primary">{t(`role.${user.role}`)}</span>
          <span className="mt-1 block text-[0.8125rem] leading-snug text-ink-muted">{t(`login.roleDescription.${user.role}`)}</span>
        </span>
        <ArrowRight
          aria-hidden="true"
          className="size-4 shrink-0 text-ink-subtle transition group-hover:translate-x-0.5 group-hover:text-primary"
        />
        <span className="sr-only">{t('login.continueAs', { name: user.fullName })}</span>
      </button>
    </li>
  );
}

export function LoginScreen() {
  const { t } = useT();
  const signIn = useDemoStore((state) => state.signIn);
  const users = useDataQuery('demo-users', (service) => service.listDemoUsers());

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="relative isolate flex flex-col justify-between gap-10 overflow-hidden bg-primary px-6 py-8 text-primary-fg sm:px-10 lg:w-[42%] lg:py-12">
        <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10 opacity-70 [mask-image:linear-gradient(to_bottom_right,black,transparent_75%)]" />
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-md bg-brand-mint text-brand-forest">
            <Zap aria-hidden="true" className="size-4" strokeWidth={2.5} />
          </span>
          <div className="leading-none">
            <p className="text-base font-semibold tracking-heading">{t('app.name')}</p>
            <p className="mt-1 text-xs opacity-80">{t('app.byline')}</p>
          </div>
        </div>
        <div className="max-w-md">
          <h1 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[2.5rem]">{t('login.headline')}</h1>
          <p className="mt-4 text-[0.9375rem] leading-relaxed opacity-85">{t('login.subheadline')}</p>
        </div>
        <p className="flex max-w-md items-start gap-2 text-[0.8125rem] leading-snug opacity-80">
          <FlaskConical aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          {t('login.demoNotice')}
        </p>
      </aside>

      <main className="flex flex-1 flex-col px-5 py-6 sm:px-10 lg:py-10">
        <div className="flex justify-end gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-8">
          <h2 className="text-xl font-semibold tracking-heading text-ink">{t('login.title')}</h2>
          <p className="mt-1.5 text-sm text-ink-muted">{t('login.description')}</p>
          <div className="mt-6">
            <QueryBoundary query={users}>
              {(list) => (
                <ul className="card divide-y divide-line overflow-hidden">
                  {list.map((user, index) => (
                    <AccountRow key={user.id} user={user} index={index} onSelect={() => signIn(user.id)} />
                  ))}
                </ul>
              )}
            </QueryBoundary>
          </div>
          <p className="mt-5 text-xs text-ink-subtle">{t('login.noPasswordNote')}</p>
        </div>
      </main>
    </div>
  );
}
