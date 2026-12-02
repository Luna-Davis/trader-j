import { describe, expect, it } from "vitest";
import {
  contractSizeForLotType,
  inferContractSize,
  instrumentPair,
  lotTypeFor,
  pipSize,
  quoteToAccountRate,
} from "./instruments";

describe("instrumentPair", () => {
  it("parses plain, separated and suffixed broker symbols", () => {
    expect(instrumentPair("EURUSD")).toEqual({ base: "EUR", quote: "USD", pair: "EURUSD" });
    expect(instrumentPair("eur/usd")).toEqual({ base: "EUR", quote: "USD", pair: "EURUSD" });
    expect(instrumentPair("XAUUSD_raw")).toEqual({ base: "XAU", quote: "USD", pair: "XAUUSD" });
  });

  it("rejects symbols that are not FX or metal pairs", () => {
    expect(instrumentPair("AAPL")).toBeNull();
    expect(instrumentPair("BTCUSD")).toBeNull();
    expect(instrumentPair("EUR")).toBeNull();
  });
});

describe("contract sizes", () => {
  it("uses a standard FX lot and metal-specific sizes", () => {
    expect(inferContractSize("EURUSD")).toBe(100_000);
    expect(inferContractSize("XAUUSD")).toBe(100);
    expect(inferContractSize("XAGUSD")).toBe(5_000);
    expect(inferContractSize("AAPL")).toBe(1);
  });

  it("scales the standard lot by the selected lot type", () => {
    expect(contractSizeForLotType("EURUSD", "Standard")).toBe(100_000);
    expect(contractSizeForLotType("EURUSD", "Mini")).toBe(10_000);
    expect(contractSizeForLotType("EURUSD", "Micro")).toBe(1_000);
    expect(contractSizeForLotType("EURUSD", "Nano")).toBe(100);
    expect(contractSizeForLotType("XAUUSD", "Mini")).toBe(10);
  });

  it("recovers the closest lot type from a stored contract size", () => {
    expect(lotTypeFor("EURUSD", 100_000)).toBe("Standard");
    expect(lotTypeFor("EURUSD", 10_000)).toBe("Mini");
    expect(lotTypeFor("EURUSD", 1_000)).toBe("Micro");
    expect(lotTypeFor("EURUSD", 100)).toBe("Nano");
    expect(lotTypeFor("EURUSD")).toBe("Standard");
    expect(lotTypeFor("EURUSD", 12_000)).toBe("Mini");
  });
});

describe("quoteToAccountRate", () => {
  it("does not convert when the quote currency is the account currency", () => {
    expect(quoteToAccountRate({ symbol: "EURUSD", accountCurrency: "USD", price: 1.1 })).toBe(1);
  });

  it("inverts the pair when the account currency is the base", () => {
    expect(quoteToAccountRate({ symbol: "USDJPY", accountCurrency: "USD", price: 150 })).toBeCloseTo(1 / 150);
    expect(quoteToAccountRate({ symbol: "EURUSD", accountCurrency: "EUR", price: 1.1 })).toBeCloseTo(1 / 1.1);
  });

  it("uses an explicit quote-to-account rate", () => {
    expect(
      quoteToAccountRate({ symbol: "EURJPY", accountCurrency: "USD", price: 160, fxRate: 0.0067 }),
    ).toBeCloseTo(0.0067);
  });

  it("derives the rate from either orientation of a conversion pair", () => {
    expect(
      quoteToAccountRate({
        symbol: "EURJPY",
        accountCurrency: "USD",
        price: 160,
        conversionPair: "JPYUSD",
        conversionPrice: 0.0067,
      }),
    ).toBeCloseTo(0.0067);

    expect(
      quoteToAccountRate({
        symbol: "EURJPY",
        accountCurrency: "USD",
        price: 160,
        conversionPair: "USDJPY",
        conversionPrice: 150,
      }),
    ).toBeCloseTo(1 / 150);
  });

  it("falls back to 1 for unknown crosses", () => {
    expect(quoteToAccountRate({ symbol: "EURJPY", accountCurrency: "GBP", price: 160 })).toBe(1);
    expect(quoteToAccountRate({ symbol: "EURJPY", accountCurrency: "USD", price: 160, fxRate: 0 })).toBe(1);
  });
});

describe("pipSize", () => {
  it("uses the conventional pip size per instrument", () => {
    expect(pipSize("EURUSD")).toBe(0.0001);
    expect(pipSize("USDJPY")).toBe(0.01);
    expect(pipSize("XAUUSD")).toBe(0.01);
    expect(pipSize("XAGUSD")).toBe(0.001);
    expect(pipSize("AAPL")).toBe(0.01);
  });
});
