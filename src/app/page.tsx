import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-slate-900 px-7 py-12 text-white md:px-12 md:py-16">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-teal-300">
          Currency Explorer
        </p>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">
          Exchange rates, made easier to explore.
        </h1>
        <p className="mt-5 max-w-xl text-slate-300">
          Convert, compare, and understand global reference rates in one place.
        </p>
        <Link
          className="mt-8 inline-block rounded-xl bg-teal-400 px-5 py-3 font-semibold text-slate-950 hover:bg-teal-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
          href="/converter"
        >
          Open converter →
        </Link>
      </section>
      <section>
        <h2 className="mb-5 text-2xl font-semibold">Explore</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              href: "/converter",
              title: "Convert currencies",
              description: "Calculate conversions from reference rates.",
            },
            {
              href: "/rates",
              title: "Explore rates",
              description: "Search and compare currencies.",
            },
            {
              href: "/history",
              title: "View history",
              description: "See how rates change over time.",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-teal-500 focus-visible:outline-2 focus-visible:outline-teal-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Live rates will appear as the data layer is built. Rates are for
        reference only.
      </p>
    </div>
  );
}
