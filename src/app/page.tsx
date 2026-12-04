import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Globe2,
  Repeat2,
} from "lucide-react";
import { OverviewRates } from "@/features/overview-rates";

const features = [
  {
    href: "/converter",
    number: "01",
    icon: Repeat2,
    title: "Currency converter",
    detail: "Clear conversions with the latest available reference rates.",
  },
  {
    href: "/rates",
    number: "02",
    icon: Globe2,
    title: "Global rates",
    detail: "Browse and compare currencies in one simple view.",
  },
  {
    href: "/history",
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Rate history",
    detail: "Explore how a currency pair has moved over time.",
  },
];

export default function Home() {
  return (
    <div className="space-y-14 pb-12 sm:space-y-20">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_80%_10%,#225347_0%,#102522_42%,#0a191b_100%)] px-6 py-10 text-white shadow-2xl shadow-teal-950/15 sm:px-10 sm:py-14 lg:px-16 lg:py-20">
        <div
          className="pointer-events-none absolute -right-20 -top-32 size-[34rem] rounded-full bg-teal-400/15 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-32 top-1/2 size-[36rem] -translate-y-1/2 rounded-full border border-white/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-12 top-1/2 size-[26rem] -translate-y-1/2 rounded-full border border-white/10"
          aria-hidden
        />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <div className="animate-rise-in">
            <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium tracking-wide text-teal-100 backdrop-blur">
              <span className="animate-pulse-ring size-2 rounded-full bg-emerald-300" />{" "}
              Explore currencies with clarity
            </p>
            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-.055em] sm:text-6xl lg:text-7xl">
              Exchange with more{" "}
              <span className="text-[#a4e8c0]">perspective.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">
              From dollars to riel and beyond. Compare reference rates,
              calculate conversions, and understand how currencies move.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/converter"
                className="group inline-flex items-center gap-2 rounded-full bg-[#b7efcc] px-6 py-3 font-semibold text-[#102522] shadow-lg shadow-emerald-950/20 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Start converting{" "}
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
              <Link
                href="/rates"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 font-medium backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore rates <ArrowUpRight size={18} aria-hidden />
              </Link>
            </div>
          </div>
          <div
            className="animate-rise-in-delayed relative mx-auto w-full max-w-md"
            aria-hidden="true"
          >
            <div className="absolute inset-8 rotate-6 rounded-[2.5rem] border border-white/10 bg-white/5" />
            <div className="animate-float-soft relative rounded-[2rem] border border-white/20 bg-white/10 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <span className="text-sm text-slate-300">
                  A world of currencies
                </span>
                <Globe2 size={20} className="text-[#b7efcc]" />
              </div>
              <div className="relative space-y-4 py-7">
                <div className="flex items-center justify-between rounded-2xl bg-white/10 p-5">
                  <span className="text-3xl font-semibold">$</span>
                  <span className="text-right">
                    <strong className="block">USD</strong>
                    <small className="text-slate-300">US Dollar</small>
                  </span>
                </div>
                <div className="absolute left-1/2 top-1/2 z-10 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-[#15332d] bg-white text-teal-800 shadow-lg">
                  <Repeat2 size={18} />
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-[#b7efcc] p-5 text-[#102522]">
                  <span className="text-3xl font-semibold">៛</span>
                  <span className="text-right">
                    <strong className="block">KHR</strong>
                    <small>Cambodian Riel</small>
                  </span>
                </div>
              </div>
              <div className="border-t border-white/15 pt-5 text-xs text-slate-300">
                Built for everyday exploration
              </div>
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="explore-title">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[.2em] text-teal-700 dark:text-teal-300">
              Your toolkit
            </p>
            <h2
              id="explore-title"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Explore with confidence
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
            Simple tools for the currencies that matter to you.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map(({ href, number, icon: Icon, title, detail }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-3xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-950/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
            >
              <div className="mb-12 flex items-start justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 dark:bg-teal-900/40 dark:text-teal-300">
                  <Icon size={23} aria-hidden />
                </span>
                <span className="text-xs font-medium text-slate-400">
                  {number}
                </span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {detail}
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 dark:text-teal-300">
                Open tool <ArrowUpRight size={16} aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <OverviewRates />
      <p className="border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Exchange rates are for reference and may differ from actual quotes.
      </p>
    </div>
  );
}
