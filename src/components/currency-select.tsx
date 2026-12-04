"use client";
import type { Currency } from "@/lib/api-client";

export function CurrencySelect({
  id,
  label,
  value,
  onChange,
  currencies,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (code: string) => void;
  currencies: Currency[];
}) {
  const current = currencies.find((item) => item.code === value);
  const display = current ? `${current.code} — ${current.name}` : value;
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="text-sm font-medium text-slate-600 dark:text-slate-300"
      >
        {label}
      </label>
      <input
        key={value + display}
        id={id}
        list={`${id}-options`}
        defaultValue={display}
        autoComplete="off"
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          const text = event.target.value.trim().toUpperCase();
          const match = currencies.find(
            (item) =>
              text === item.code ||
              text === `${item.code} — ${item.name}`.toUpperCase(),
          );
          if (match) onChange(match.code);
        }}
        onBlur={(event) => {
          event.currentTarget.value = display;
        }}
        placeholder="Search code or name"
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900"
      />
      <datalist id={`${id}-options`}>
        {currencies.map(({ code, name }) => (
          <option key={code} value={`${code} — ${name}`} />
        ))}
      </datalist>
    </div>
  );
}
