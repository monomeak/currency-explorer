"use client";
import { useEffect } from "react";

/**
 * Mirror state into the query string with `history.replaceState`, which
 * Next.js integrates with its router. Writes are debounced so typing does not
 * flood the history API (Safari throttles frequent calls). Empty values are
 * dropped to keep URLs short. Invalid values from the opening URL are
 * replaced by the normalized state.
 */
export function useSyncSearchParams(
  values: Record<string, string>,
  delay = 300,
) {
  const serialized = new URLSearchParams(
    Object.entries(values).filter(([, value]) => value !== ""),
  ).toString();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (window.location.search.slice(1) === serialized) return;
      const query = serialized ? `?${serialized}` : "";
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${query}`,
      );
    }, delay);
    return () => window.clearTimeout(timer);
  }, [serialized, delay]);
}
