"use client";

import type { Currency } from "@/lib/api-client";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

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
  const items = currencies.map(({ code, name }) => `${code} — ${name}`);
  const selected = items.find((item) => item.startsWith(`${value} —`)) ?? null;
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="text-sm font-medium text-slate-600 dark:text-slate-300"
      >
        {label}
      </label>
      <Combobox
        items={items}
        value={selected}
        onValueChange={(item) => {
          if (typeof item === "string") onChange(item.slice(0, 3));
        }}
      >
        <ComboboxInput
          id={id}
          placeholder="Search code or name"
          className="w-full"
          aria-label={label}
        />
        <ComboboxContent>
          <ComboboxEmpty>No currencies found.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
