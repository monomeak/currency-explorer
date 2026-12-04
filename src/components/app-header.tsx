import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { ExchangeLogo } from "./exchange-logo";
const links = [
  { href: "/", label: "Overview" },
  { href: "/converter", label: "Converter" },
  { href: "/rates", label: "Rates" },
  { href: "/history", label: "History" },
  { href: "/about", label: "About" },
];
export function AppHeader() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-lg font-bold tracking-tight"
          >
            <ExchangeLogo />
            Currency{" "}
            <span className="text-teal-600 dark:text-teal-400">Explorer</span>
          </Link>
          <nav
            aria-label="Main navigation"
            className="order-3 w-full overflow-x-auto md:order-2 md:ml-auto md:w-auto"
          >
            <ul className="flex min-w-max gap-1">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-teal-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="order-2 md:order-3">
            <ThemeToggle />
          </div>
        </div>
      </header>
    </>
  );
}
