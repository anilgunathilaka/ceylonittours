"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { cn, formatCurrency, formatLkr } from "@/lib/utils";

type Currency = "USD" | "LKR";

const STORAGE_KEY = "currency";
const CHANGE_EVENT = "currency-change";

/** Rupees per US dollar; null means only USD can be shown */
const RateContext = createContext<number | null>(null);

export function CurrencyProvider({ lkrRate, children }: { lkrRate: number | null; children: ReactNode }) {
  return <RateContext.Provider value={lkrRate}>{children}</RateContext.Provider>;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // changed in another tab
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Used when the browser blocks storage: the choice then lasts until the page is reloaded
let unsaved: Currency = "USD";

function read(): Currency {
  try {
    return localStorage.getItem(STORAGE_KEY) === "LKR" ? "LKR" : "USD";
  } catch {
    return unsaved;
  }
}

function choose(currency: Currency) {
  unsaved = currency;
  try {
    localStorage.setItem(STORAGE_KEY, currency);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Formats a US dollar amount in the visitor's currency. LKR amounts are only a guide. */
export function useCurrency() {
  const rate = useContext(RateContext);
  const chosen = useSyncExternalStore(subscribe, read, () => "USD" as const);
  const showLkr = chosen === "LKR" && rate !== null;
  return { rate, showLkr, format: (usd: number) => (showLkr ? formatLkr(usd * rate) : formatCurrency(usd)) };
}

export function Price({ usd }: { usd: number }) {
  return <>{useCurrency().format(usd)}</>;
}

/** The real booking price, under a total shown in LKR */
export function UsdPriceNote({ usd, className }: { usd: number; className?: string }) {
  const { showLkr } = useCurrency();
  if (!showLkr) return null;
  return <span className={cn("block text-xs text-slate", className)}>Booking price: {formatCurrency(usd)}. The LKR amount is a guide.</span>;
}

export function CurrencySwitch({ className }: { className?: string }) {
  const { rate, showLkr } = useCurrency();
  if (rate === null) return null;
  return (
    <div role="group" aria-label="Currency" className={cn("inline-flex h-10 items-center rounded-full border border-black/10 p-1", className)}>
      {(["USD", "LKR"] as const).map((currency) => {
        const active = (currency === "LKR") === showLkr;
        return (
          <button
            key={currency}
            type="button"
            aria-pressed={active}
            onClick={() => choose(currency)}
            className={cn(
              "h-full cursor-pointer rounded-full px-3 text-[13px] font-semibold transition-colors",
              active ? "bg-primary text-white" : "text-black/70 hover:text-black",
            )}
          >
            {currency}
          </button>
        );
      })}
    </div>
  );
}

/** Footer line shown with LKR prices: the rate used, and the credit its provider asks for */
export function CurrencyNote({ className }: { className?: string }) {
  const { rate, showLkr } = useCurrency();
  if (!showLkr || rate === null) return null;
  return (
    <p className={className}>
      LKR prices are a guide, at about LKR {rate.toFixed(2)} to 1 USD. Booking prices are in USD.{" "}
      <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        Rates By Exchange Rate API
      </a>
    </p>
  );
}
