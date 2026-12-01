'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, SlidersHorizontal, Ticket } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();

  const mainLinks = [
    { href: '/', label: t('navExplore'), icon: Compass, active: pathname === '/' },
    {
      href: '/planner',
      label: t('navPlan'),
      icon: SlidersHorizontal,
      active: pathname.startsWith('/planner'),
    },
    {
      href: '/trips',
      label: t('navTrips'),
      icon: Ticket,
      active: pathname.startsWith('/trips'),
    },
  ];

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      {/* Clean Real Travel Site Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-baseline gap-2 min-w-0">
            <span className="font-display text-xl font-semibold tracking-tight text-[#113932]">
              {t('brandName')}
            </span>
            <span className="hidden sm:inline text-xs text-zinc-400 font-medium">
              · {locale === 'ml' ? 'കോഴിക്കോട്' : 'Kozhikode'}
            </span>
          </Link>

          {/* Clean Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7"
          >
            {mainLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition relative py-1 ${
                  item.active
                    ? 'text-[#113932] font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {item.label}
                {item.active ? (
                  <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#113932] rounded-full" />
                ) : null}
              </Link>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'ml' : 'en')}
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-200 transition"
            >
              {locale === 'en' ? 'മലയാളം' : 'English'}
            </button>

            <Link
              href="/planner"
              className="hidden sm:inline-flex items-center rounded-lg bg-[#113932] hover:bg-[#0B2823] text-white px-4 py-2 text-xs font-semibold transition"
            >
              {t('launchPlanner')}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 w-full pb-20 md:pb-0">{children}</main>

      {/* Grounded Real-Brand Footer */}
      <footer className="border-t border-zinc-200 bg-[#F7F5F0] text-zinc-600">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <p className="font-display text-lg font-semibold text-[#113932]">
              {t('brandName')}
            </p>
            <p className="leading-relaxed text-zinc-500 max-w-xs">
              {locale === 'ml'
                ? 'കേരളത്തിലെ 14 ജില്ലകളിൽ നിന്നും കോഴിക്കോട്ടേക്ക് പിക്കപ്പ് & ഡ്രോപ്പ്, വാഹനം, ഭക്ഷണം, താമസം എന്നിവ ഒന്നിച്ചൊരുക്കുന്ന യാത്രാ സഹായി.'
                : 'Local Kozhikode travel collective organizing Kerala-wide pickups, Bike-to-Bus transport, Malabar meals, and stays.'}
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-zinc-900">
              {locale === 'ml' ? 'യാത്രാ വിഭാഗങ്ങൾ' : 'Who We Host'}
            </p>
            <ul className="space-y-1 text-zinc-500">
              <li>Solo Riders & Backpackers</li>
              <li>Family Weekend Trips</li>
              <li>School & College IV Batches</li>
              <li>Corporate & Office Outings</li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-zinc-900">
              {locale === 'ml' ? 'ലിങ്കുകൾ' : 'Quick Links'}
            </p>
            <ul className="space-y-1.5 text-zinc-500">
              <li>
                <Link href="/planner" className="hover:text-zinc-900">
                  {t('navPlan')}
                </Link>
              </li>
              <li>
                <Link href="/trips" className="hover:text-zinc-900">
                  {t('navTrips')}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-zinc-900">
                  {t('navAdmin')}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-zinc-200/80 py-4 px-4 sm:px-6 text-center text-[11px] text-zinc-400">
          Kozhikode, Kerala · Beach Road · Beypore · Thusharagiri · SM Street
        </div>
      </footer>

      {/* Mobile Bottom Nav (3 Customer Tabs) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-3 h-15">
          {mainLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 transition ${
                  item.active ? 'text-[#113932] font-semibold' : 'text-zinc-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
