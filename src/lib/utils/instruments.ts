/**
 * Instrument metadata used to turn a price move into account-currency P&L.
 *
 * A trade's `size` is in lots/contracts/shares. For FX, one standard lot is
 * 100,000 units of the base currency, and profit is denominated in the quote
 * currency, so it also needs converting to the journal's base currency.
 */

const FX_CURRENCIES = new Set([
  "USD", "EUR", "JPY", "GBP", "CHF", "CAD", "AUD", "NZD", "CNY", "CNH",
  "HKD", "SGD", "SEK", "NOK", "DKK", "PLN", "MXN", "ZAR", "TRY", "INR",
  "BRL", "RUB", "KRW", "CZK", "HUF", "ILS", "THB", "MYR", "PHP", "IDR",
  "SAR", "AED", "RON", "BGN", "HRK", "ISK", "CLP", "COP", "PEN", "ARS",
  "NGN", "EGP", "PKR", "BDT", "VND", "TWD",
]);

/** Contract size for a standard lot of the metal. */
const METAL_CONTRACT_SIZES: Record<string, number> = {
  XAU: 100, // 100 troy ounces
  XAG: 5000, // 5,000 troy ounces
  XPT: 100,
  XPD: 100,
};

const STANDARD_FX_LOT = 100_000;

export interface InstrumentPair {
  /** e.g. "USD" */
  base: string;
  /** e.g. "JPY" */
  quote: string;
  /** e.g. "USDJPY" */
  pair: string;
}

/**
 * Extract a 6-letter FX/metal pair from a broker symbol, ignoring separators
 * and suffixes such as `USDJPY.c`, `EUR/USD` or `XAUUSD_raw`.
 */
export function instrumentPair(symbol: string): InstrumentPair | null {
  const letters = symbol.toUpperCase().replace(/[^A-Z]/g, "");
  if (letters.length < 6) return null;

  const pair = letters.slice(0, 6);
  const base = pair.slice(0, 3);
  const quote = pair.slice(3);
  const knownBase = FX_CURRENCIES.has(base) || base in METAL_CONTRACT_SIZES;

  if (!knownBase || !FX_CURRENCIES.has(quote)) return null;
  return { base, quote, pair };
}

/** Units represented by one unit of the trade's `size` field. */
export function inferContractSize(symbol: string): number {
  const instrument = instrumentPair(symbol);
  if (!instrument) return 1; // stocks, crypto, futures: one unit per size
  return METAL_CONTRACT_SIZES[instrument.base] ?? STANDARD_FX_LOT;
}

/**
 * Rate that converts quote-currency P&L into the journal's base currency.
 * Handles the common account cases; cross pairs fall back to 1 and can be
 * overridden in the trade form.
 */
export function inferFxRate(symbol: string, price: number, baseCurrency: string): number {
  const instrument = instrumentPair(symbol);
  if (!instrument) return 1;

  const account = baseCurrency.toUpperCase();
  if (instrument.quote === account) return 1;
  // When the account currency is the pair's base, the symbol itself is the
  // conversion rate (e.g. USDJPY closes at 159.765 -> JPY / 159.765 = USD).
  if (instrument.base === account && price > 0) return 1 / price;
  return 1;
}
