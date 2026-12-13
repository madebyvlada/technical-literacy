import Link from "next/link";

const tabs = [
  { name: "Счета", href: "/?view=accounts", icon: "/mozhno/tab-wallet.svg", activeIcon: "/accounts/accounts.svg" },
  { name: "Платежи", href: "/?view=payments", icon: "/accounts/payments.svg", activeIcon: "/mozhno/tab-payments.svg" },
  { name: "Кэи", href: "/", icon: "/accounts/kei.svg", activeIcon: "/accounts/kei.svg" },
  { name: "История", href: "/?view=history", icon: "/accounts/history.svg", activeIcon: "/mozhno/tab-history.svg" },
  { name: "Ещё", href: "/?view=more", icon: "/accounts/more.svg", activeIcon: "/mozhno/tab-more.svg" },
] as const;

export function MozhnoNavigation({ current }: { current: typeof tabs[number]["href"] }) {
  return (
    <nav className="accounts-nav" aria-label="Основная навигация">
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href === "/" ? "?view=home" : tab.href.slice(1)} aria-label={tab.name} aria-current={current === tab.href ? "page" : undefined} data-kei={tab.href === "/" || undefined}>
          <img src={current === tab.href ? tab.activeIcon : tab.icon} alt="" />
          {tab.href === "/" && <span>Кэи</span>}
        </Link>
      ))}
    </nav>
  );
}
