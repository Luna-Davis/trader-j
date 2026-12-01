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

/** Typical pip size for a metal. */
const METAL_PIP_SIZES: Record<string, number> = {
  XAU: 0.01,
  XAG: 0.001,
  XPT: 0.01,
  XPD: 0.01,
};

const STANDARD_FX_LOT = 100_000;

/**
 * Lot-size categories. The multiplier is the fraction of one standard lot,
 * so `contractSize = standardContractSize × multiplier`.
 */
export type LotType = "Standard" | "Mini" | "Micro" | "Nano";

export const LOT_TYPES: { value: LotType; label: string; multiplier: number }[] = [
  { value: "Standard", label: "Standard (1.00 lot)", multiplier: 1 },
  { value: "Mini", label: "Mini (0.10 lot)", multiplier: 0.1 },
  { value: "Micro", label: "Micro (0.01 lot)", multiplier: 0.01 },
  { value: "Nano", label: "Nano (0.001 lot)", multiplier: 0.001 },
];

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

/** Units represented by one standard lot of the symbol. */
export function inferContractSize(symbol: string): number {
  const instrument = instrumentPair(symbol);
  if (!instrument) return 1; // stocks, crypto, futures: one unit per size
  return METAL_CONTRACT_SIZES[instrument.base] ?? STANDARD_FX_LOT;
}

/** Units represented by one lot of the chosen category. */
export function contractSizeForLotType(symbol: string, lotType: LotType): number {
  const standard = inferContractSize(symbol);
  const entry = LOT_TYPES.find((t) => t.value === lotType) ?? LOT_TYPES[0];
  return standard * entry.multiplier;
}

/** Closest lot category for a stored contract size. */
export function lotTypeFor(symbol: string, contractSize?: number): LotType {
  const standard = inferContractSize(symbol);
  const ratio = (contractSize && contractSize > 0 ? contractSize : standard) / standard;
  let best = LOT_TYPES[0];
  let bestDiff = Infinity;
  for (const entry of LOT_TYPES) {
    const diff = Math.abs(ratio - entry.multiplier);
    if (diff < bestDiff) {
      best = entry;
      bestDiff = diff;
    }
  }
  return best.value;
}

export interface ConversionInput {
  symbol: string;
  /** Account (base) currency, e.g. "USD". */
  accountCurrency: string;
  /** Price used for the conversion (close for P&L, entry for risk). */
  price: number;
  /** Explicit quote -> account rate, if already known. */
  fxRate?: number;
  /** Optional pair used for a cross-currency conversion, e.g. "AUDUSD". */
  conversionPair?: string;
  /** Price of `conversionPair` at the same moment. */
  conversionPrice?: number;
}

/**
 * Rate that converts quote-currency P&L into the account currency.
 *
 * 1. Quote == account: no conversion.
 * 2. Account == base: divide by the close price (e.g. USDJPY 159.765 ->
 *    1 / 159.765 USD per JPY).
 * 3. Otherwise use an explicit rate, or a relevant conversion pair:
 *    - `AUDUSD` converts AUD profit into USD (multiply).
 *    - `USDAUD` converts AUD profit into USD (divide).
 * 4. Unknown cross rates fall back to 1; the trade form lets the user
 *    override the rate.
 */
export function quoteToAccountRate(input: ConversionInput): number {
  const instrument = instrumentPair(input.symbol);
  const account = input.accountCurrency.toUpperCase();
  if (!instrument) return input.fxRate && input.fxRate > 0 ? input.fxRate : 1;

  // Quote currency is already the account currency.
  if (instrument.quote === account) return 1;

  // Account currency is the pair's base: the symbol itself is the rate.
  if (instrument.base === account && input.price > 0) return 1 / input.price;

  // Explicit quote -> account rate.
  if (input.fxRate && input.fxRate > 0) return input.fxRate;

  // Derive the rate from a relevant conversion pair.
  if (input.conversionPair && input.conversionPrice && input.conversionPrice > 0) {
    const conversion = instrumentPair(input.conversionPair);
    if (conversion) {
      // quote/account (e.g. AUDUSD) -> multiply by the pair price.
      if (conversion.base === instrument.quote && conversion.quote === account) {
        return input.conversionPrice;
      }
      // account/quote (e.g. USDAUD) -> divide by the pair price.
      if (conversion.base === account && conversion.quote === instrument.quote) {
        return 1 / input.conversionPrice;
      }
    }
  }

  // Unknown cross; only correct when the quote is already the account currency.
  return 1;
}

/** Smallest price increment for one pip. */
export function pipSize(symbol: string): number {
  const instrument = instrumentPair(symbol);
  // Non-FX instruments are quoted in decimals; treat 0.01 as one pip.
  if (!instrument) return 0.01;
  if (instrument.base in METAL_PIP_SIZES) return METAL_PIP_SIZES[instrument.base];
  return instrument.quote === "JPY" ? 0.01 : 0.0001;
}
