import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Globe2,
  Repeat2,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = { title: "About | Currency Explorer" };

const sections = [
  {
    icon: Globe2,
    title: "Latest exchange rates",
    text: "The overview, converter, and rates table use ExchangeRate-API's free reference rates. This feed updates about once a day. We show its published update time and cache responses to respect its limits.",
    link: "https://www.exchangerate-api.com/docs/free",
    linkText: "ExchangeRate-API documentation",
  },
  {
    icon: BookOpen,
    title: "Historical trends",
    text: "Frankfurter provides the historical observations. Charts and statistics use dates it actually returns; missing dates are not filled in. Its rates can come from multiple official sources.",
    link: "https://frankfurter.dev/",
    linkText: "Frankfurter documentation",
  },
  {
    icon: Repeat2,
    title: "How conversion works",
    text: "The converter multiplies your amount by the latest rate for the selected pair. Changing the amount calculates locally from the already fetched rates. Exchange rates are rounded for display, not during the calculation.",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-10 pb-12">
      <header className="max-w-3xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-teal-700 dark:text-teal-300">
          About the app
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Currency clarity, without the noise.
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">
          Currency Explorer is a simple tool for comparing reference rates,
          converting amounts, and viewing historical trends. It does not
          exchange money or provide a bank quote.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {sections.map(({ icon: Icon, title, text, link, linkText }) => (
          <section
            key={title}
            className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="mb-6 inline-flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
              <Icon size={22} aria-hidden />
            </span>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
              {text}
            </p>
            {link && (
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 underline dark:text-teal-300"
              >
                {linkText}
                <ArrowUpRight size={14} aria-hidden />
              </a>
            )}
          </section>
        ))}
      </div>
      <section className="rounded-3xl bg-[#102522] p-7 text-white sm:p-10">
        <div className="flex items-start gap-4">
          <ShieldCheck className="mt-1 shrink-0 text-[#b7efcc]" aria-hidden />
          <div>
            <h2 className="text-2xl font-semibold">
              USD/KHR buy and sell estimates
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-slate-300">
              Cambodian exchange counters label buy and sell from the
              counter&apos;s perspective. When it buys USD (ទិញ USD), you sell
              USD and receive KHR. When it sells USD (លក់ USD), you pay KHR and
              receive USD. The two rates differ. The app estimates them from a
              spread you enter; its data source supplies only a reference rate.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-5">
                <p className="text-sm text-teal-200">
                  Counter buys USD · ទិញ USD
                </p>
                <p className="mt-2 text-lg font-semibold">
                  1 USD → KHR received
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-5">
                <p className="text-sm text-teal-200">
                  Counter sells USD · លក់ USD
                </p>
                <p className="mt-2 text-lg font-semibold">KHR paid → 1 USD</p>
              </div>
            </div>
            <p className="mt-5 text-sm text-slate-300">
              Actual exchange counters may use a different spread and charge
              additional fees. Confirm their posted rates before exchanging
              money.
            </p>
          </div>
        </div>
      </section>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Want to try it?{" "}
        <Link
          href="/converter?from=USD&to=KHR&amount=1"
          className="font-semibold text-teal-700 underline dark:text-teal-300"
        >
          Open the USD/KHR converter
        </Link>
        .
      </p>
    </div>
  );
}
