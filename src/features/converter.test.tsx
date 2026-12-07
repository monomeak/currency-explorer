// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Converter } from "./converter";

let search = "";
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));

const currencies = ["USD", "KHR", "EUR"].map((code) => ({
  code,
  name: code,
  latestSupported: true,
  historySupported: code !== "KHR",
}));
const rates = {
  base: "USD",
  rates: { USD: 1, KHR: 4000, EUR: 0.8 },
  updatedAt: "2026-12-07T00:00:00.000Z",
  nextUpdateAt: "2026-12-08T00:00:00.000Z",
  source: "ExchangeRate-API",
};

function renderConverter(query: string) {
  search = query;
  window.history.replaceState(null, "", `/converter?${query}`);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <Converter />
    </QueryClientProvider>,
  );
}

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn(async (url: string) =>
    Response.json(
      url.startsWith("/api/currencies") ? { data: currencies } : rates,
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("converter", () => {
  it("normalizes URL codes, accepts separators, and falls back for unknown codes", async () => {
    renderConverter("from=usd&to=zzz&amount=1,000");
    expect(await screen.findByText("KHR 4,000,000.00")).toBeTruthy();
    expect(screen.getByText(/1 USD = 4,000 KHR/)).toBeTruthy();
  });

  it("reverses with cross rates and no new rate request", async () => {
    renderConverter("from=EUR&to=KHR&amount=1");
    expect(await screen.findByText("KHR 5,000.00")).toBeTruthy();
    const requests = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /Reverse currencies/ }));
    expect(await screen.findByText("€0.0002")).toBeTruthy();
    expect(fetchMock.mock.calls.length).toBe(requests);
    expect(
      fetchMock.mock.calls.every(([url]) => !String(url).includes("base=EUR")),
    ).toBe(true);
  });

  it("flags invalid amounts", async () => {
    renderConverter("from=USD&to=KHR&amount=10");
    await screen.findByText("KHR 40,000.00");
    fireEvent.change(screen.getByLabelText("Amount"), {
      target: { value: "" },
    });
    expect(screen.getByRole("alert").textContent).toMatch(/Enter an amount/);
    expect(screen.getByRole("button", { name: /Copy result/ })).toHaveProperty(
      "disabled",
      true,
    );
  });

  it("copies the formatted result and confirms", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    renderConverter("from=USD&to=KHR&amount=2");
    await screen.findByText("KHR 8,000.00");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy result/ }));
    });
    // Intl separates the code with a non-breaking space.
    expect(writeText.mock.calls[0][0].replace(/\s/g, " ")).toBe("KHR 8,000.00");
    expect(screen.getByRole("button", { name: /Copied/ })).toBeTruthy();
  });

  it("adds thousands separators while typing", async () => {
    renderConverter("from=USD&to=KHR&amount=1");
    await screen.findByText("KHR 4,000.00");
    const input = screen.getByLabelText("Amount") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "100000" } });
    expect(input.value).toBe("100,000");
    expect(await screen.findByText("KHR 400,000,000.00")).toBeTruthy();
    fireEvent.change(input, { target: { value: "-1,2345.678" } });
    expect(input.value).toBe("12,345.678");
    await waitFor(() =>
      expect(window.location.search).toBe("?from=USD&to=KHR&amount=12345.678"),
    );
  });

  it("writes normalized state back to the URL", async () => {
    renderConverter("from=usd&to=KHR&amount=5");
    await screen.findByText("KHR 20,000.00");
    await waitFor(() =>
      expect(window.location.search).toBe("?from=USD&to=KHR&amount=5"),
    );
  });
});
