'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Download, LayoutDashboard, SlidersHorizontal, Ticket } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t, canInstall, triggerInstall } = useLanguage();

  const navItems = [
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
    {
      href: '/admin',
      label: t('navAdmin'),
      icon: LayoutDashboard,
      active: pathname.startsWith('/admin'),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#161E1D] flex flex-col">
      {/* Minimal Responsive Website Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E8E2D6] bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#0A3D39] text-[#F3DFAF] flex items-center justify-center font-bold text-base shrink-0">
              ഉ
            </div>
            <div className="min-w-0">
              <span className="block font-bold text-base tracking-tight text-[#161E1D] leading-tight">
                {t('brandName')}
              </span>
              <span className="block text-[11px] text-[#6B7875] leading-tight">
                {t('brandSub')}
              </span>
            </div>
          </Link>

          {/* Desktop Center Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-1 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] p-1"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  item.active
                    ? 'bg-[#0A3D39] text-white'
                    : 'text-[#6B7875] hover:text-[#161E1D]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {canInstall ? (
              <button
                type="button"
                onClick={triggerInstall}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D6] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#161E1D] hover:border-[#0A3D39] transition"
              >
                <Download className="h-3.5 w-3.5 text-[#0A3D39]" />
                <span>App</span>
              </button>
            ) : null}

            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex items-center rounded-full bg-[#F3EFE7] p-0.5 border border-[#E8E2D6]"
            >
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                  locale === 'en'
                    ? 'bg-[#0A3D39] text-white'
                    : 'text-[#6B7875] hover:text-[#161E1D]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale('ml')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                  locale === 'ml'
                    ? 'bg-[#0A3D39] text-white'
                    : 'text-[#6B7875] hover:text-[#161E1D]'
                }`}
              >
                മലയാളം
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full pb-20 md:pb-8">{children}</main>

      {/* Desktop Minimal Footer */}
      <footer className="hidden md:block border-t border-[#E8E2D6] bg-white">
        <div className="mx-auto max-w-6xl px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7875]">
          <p>
            <strong className="text-[#161E1D]">Ullaasam (ഉല്ലാസം)</strong> —{' '}
            {locale === 'ml'
              ? 'കോഴിക്കോട് ടൂറിസം • 14 ജില്ലകളിൽ നിന്നും പിക്കപ്പ് & ഡ്രോപ്പ്'
              : 'Kozhikode Tourism • All 14 Kerala Districts Pickup • Bike to 49-Seater Coaches'}
          </p>
          <p>
            {locale === 'ml'
              ? 'സോളോ, കുടുംബം, കോളേജ് ടൂർ & ഓഫീസ് ട്രിപ്പുകൾ'
              : 'Solo • Family • Friends • Campus IV • Corporate'}
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E8E2D6] bg-white/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-4 h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl my-1 transition ${
                  item.active
                    ? 'text-[#0A3D39] bg-[#F0F5F4] font-semibold'
                    : 'text-[#6B7875]'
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
