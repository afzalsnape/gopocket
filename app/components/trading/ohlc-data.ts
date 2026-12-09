/**
 * GoPocket Trading Terminal — illustrative demo market data.
 *
 * Every series below is generated client-side with a seeded PRNG so it is
 * stable across reloads. It is NOT live market data and must never be
 * presented as real quotes. Use only for UI previews on this landing page.
 */

export type Timeframe = "1m" | "3m" | "5m" | "15m" | "30m" | "1H" | "1D" | "1W" | "1M";

export interface Candle {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndicatorOverlay {
  id: string;
  type:
    | "EMA"
    | "SMA"
    | "VWAP"
    | "BB"
    | "RSI"
    | "MACD"
    | "Supertrend"
    | "Volume";
  params: Record<string, number | string | boolean>;
  color?: string;
  enabled: boolean;
}

export interface IndicatorDefinition {
  label: string;
  type: IndicatorOverlay["type"];
  params: Record<string, number | string | boolean>;
  color: string;
}

export const INDICATOR_OPTIONS: IndicatorDefinition[] = [
  { label: "EMA 9", type: "EMA", params: { period: 9 }, color: "#FF6A2B" },
  { label: "EMA 20", type: "EMA", params: { period: 20 }, color: "#FF9E5E" },
  { label: "EMA 50", type: "EMA", params: { period: 50 }, color: "#F59E0B" },
  { label: "EMA 200", type: "EMA", params: { period: 200 }, color: "#A1A1AA" },
  { label: "SMA", type: "SMA", params: { period: 20 }, color: "#FF4500" },
  { label: "VWAP", type: "VWAP", params: {}, color: "#38BDF8" },
  { label: "RSI", type: "RSI", params: { period: 14 }, color: "#FF6A2B" },
  { label: "MACD", type: "MACD", params: { fast: 12, slow: 26, signal: 9 }, color: "#FF9E5E" },
  { label: "Bollinger Bands", type: "BB", params: { period: 20, stdDev: 2 }, color: "#71717A" },
  { label: "Supertrend", type: "Supertrend", params: { period: 10, multiplier: 3 }, color: "#22C55E" },
  { label: "Volume", type: "Volume", params: {}, color: "#22C55E" },
];

export interface InstrumentDef {
  key: string;
  label: string;
  exchange: "NSE" | "BSE" | "MCX";
  base: number;
  decimals: number;
  volatility: number;
}

export const INSTRUMENTS: InstrumentDef[] = [
  { key: "NIFTY50", label: "NIFTY 50", exchange: "NSE", base: 25675.35, decimals: 2, volatility: 0.0045 },
  { key: "BANKNIFTY", label: "BANKNIFTY", exchange: "NSE", base: 63795.50, decimals: 2, volatility: 0.006 },
  { key: "SENSEX", label: "SENSEX", exchange: "BSE", base: 83723.97, decimals: 2, volatility: 0.004 },
  { key: "NIFTYIT", label: "NIFTY IT", exchange: "NSE", base: 32824.70, decimals: 2, volatility: 0.0055 },
  { key: "INDIAVIX", label: "INDIA VIX", exchange: "NSE", base: 15.51, decimals: 2, volatility: 0.025 },
  { key: "RELIANCE", label: "RELIANCE", exchange: "NSE", base: 1329.50, decimals: 2, volatility: 0.007 },
  { key: "HDFCBANK", label: "HDFCBANK", exchange: "NSE", base: 1678.40, decimals: 2, volatility: 0.0065 },
  { key: "ICICIBANK", label: "ICICIBANK", exchange: "NSE", base: 1247.30, decimals: 2, volatility: 0.007 },
  { key: "TCS", label: "TCS", exchange: "NSE", base: 4112.60, decimals: 2, volatility: 0.005 },
  { key: "INFY", label: "INFY", exchange: "NSE", base: 1784.90, decimals: 2, volatility: 0.006 },
  { key: "GOLD", label: "GOLD", exchange: "MCX", base: 72450, decimals: 2, volatility: 0.005 },
  { key: "GOLDMINI", label: "GOLD MINI", exchange: "MCX", base: 72450, decimals: 2, volatility: 0.005 },
  { key: "SILVER", label: "SILVER", exchange: "MCX", base: 87200, decimals: 2, volatility: 0.008 },
  { key: "SILVERMINI", label: "SILVER MINI", exchange: "MCX", base: 87200, decimals: 2, volatility: 0.008 },
  { key: "CRUDEOIL", label: "CRUDE OIL", exchange: "MCX", base: 6180, decimals: 2, volatility: 0.012 },
  { key: "NATURALGAS", label: "NATURAL GAS", exchange: "MCX", base: 238, decimals: 2, volatility: 0.018 },
  { key: "COPPER", label: "COPPER", exchange: "MCX", base: 824, decimals: 2, volatility: 0.009 },
  { key: "ZINC", label: "ZINC", exchange: "MCX", base: 252, decimals: 2, volatility: 0.008 },
];

export const TIMEFRAMES: { id: Timeframe; label: string; minutes: number }[] = [
  { id: "1m", label: "1m", minutes: 1 },
  { id: "3m", label: "3m", minutes: 3 },
  { id: "5m", label: "5m", minutes: 5 },
  { id: "15m", label: "15m", minutes: 15 },
  { id: "30m", label: "30m", minutes: 30 },
  { id: "1H", label: "1H", minutes: 60 },
  { id: "1D", label: "1D", minutes: 1440 },
  { id: "1W", label: "1W", minutes: 10080 },
  { id: "1M", label: "1M", minutes: 43200 },
];

export const SEGMENTS: readonly string[] = ["NSE", "BSE", "MCX"];

const WATCHLIST_ORDER: string[] = [
  "NIFTY50",
  "BANKNIFTY",
  "SENSEX",
  "NIFTYIT",
  "INDIAVIX",
  "RELIANCE",
  "HDFCBANK",
  "ICICIBANK",
  "TCS",
  "INFY",
];

export function instrumentByKey(key: string): InstrumentDef | undefined {
  return INSTRUMENTS.find((i) => i.key === key);
}

export function watchlistInstruments(): InstrumentDef[] {
  return WATCHLIST_ORDER.map((k) => instrumentByKey(k)!).filter(Boolean);
}

export function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

const MINUTE = 60;

function generateWalk(
  base: number,
  count: number,
  stepSec: number,
  seed: number,
  volatility: number,
  startTime: number
): Candle[] {
  const rand = createSeededRandom(seed);
  const candles: Candle[] = [];
  let time = startTime;
  let close = base;
  for (let i = 0; i < count; i++) {
    const open = close;
    const ret = (rand() - 0.5) * volatility;
    const c = Math.max(open * Math.exp(ret), open * 0.5);
    const wickUp = 1 + rand() * volatility * 0.65;
    const wickDown = 1 - rand() * volatility * 0.65;
    const high = Math.max(open, c) * wickUp;
    const low = Math.min(open, c) * wickDown;
    const volume = Math.floor(12 + rand() * 220);
    candles.push({ time, open, high, low, close: c, volume });
    close = c;
    time += stepSec;
  }
  return candles;
}

function barCountFor(tf: Timeframe): number {
  switch (tf) {
    case "1m": return 480;
    case "3m": return 300;
    case "5m": return 300;
    case "15m": return 240;
    case "30m": return 200;
    case "1H": return 200;
    case "1D": return 200;
    case "1W": return 104;
    case "1M": return 60;
  }
}

export function generateCandles(instrument: InstrumentDef, tf: Timeframe): Candle[] {
  const timeframe = TIMEFRAMES.find((item) => item.id === tf)!;
  const stepSec = timeframe.minutes * MINUTE;
  const count = barCountFor(tf);
  const endTime = Math.floor(Date.now() / 1000 / stepSec) * stepSec;
  return generateWalk(
    instrument.base,
    count,
    stepSec,
    instrument.key.length,
    instrument.volatility * Math.sqrt(timeframe.minutes / 390),
    endTime - (count - 1) * stepSec
  );
}

export function sma(values: number[], period: number): number[] {
  const out: number[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    out.push(i >= period - 1 ? sum / period : NaN);
  }
  return out;
}

export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = values.map(() => null);
  if (values.length < period) return out;
  let smaVal = 0;
  for (let i = 0; i < period; i++) smaVal += values[i];
  smaVal /= period;
  out[period - 1] = smaVal;
  const k = 2 / (period + 1);
  let prev = smaVal;
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

export function rsi(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = values.map(() => null);
  if (values.length <= period) return out;
  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const ch = values[i] - values[i - 1];
    avgGain += Math.max(ch, 0);
    avgLoss += Math.max(-ch, 0);
  }
  avgGain /= period;
  avgLoss /= period;
  const first = avgLoss === 0
    ? avgGain === 0 ? 50 : 100
    : 100 - 100 / (1 + avgGain / avgLoss);
  out[period] = first;
  for (let i = period + 1; i < values.length; i++) {
    const ch = values[i] - values[i - 1];
    avgGain = (avgGain * (period - 1) + Math.max(ch, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-ch, 0)) / period;
    out[i] = avgLoss === 0
      ? avgGain === 0 ? 50 : 100
      : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export function macd(
  values: number[],
  opts: { fast?: number; slow?: number; signal?: number } = {}
): { macd: (number | null)[]; signal: (number | null)[]; hist: (number | null)[] } {
  const fast = opts.fast ?? 12;
  const slow = opts.slow ?? 26;
  const signalP = opts.signal ?? 9;
  const emaFast = ema(values, fast);
  const emaSlow = ema(values, slow);
  const macdLine: (number | null)[] = values.map(() => null);
  const start = slow - 1;
  for (let i = start; i < values.length; i++) {
    if (emaFast[i] != null && emaSlow[i] != null) macdLine[i] = emaFast[i]! - emaSlow[i]!;
  }
  const signal: (number | null)[] = values.map(() => null);
  const hist: (number | null)[] = values.map(() => null);
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (macdLine[i] == null) continue;
    if (prev == null) prev = macdLine[i]!;
    else prev = macdLine[i]! * (2 / (signalP + 1)) + prev * (1 - 2 / (signalP + 1));
    signal[i] = prev;
    hist[i] = macdLine[i]! - prev;
  }
  return { macd: macdLine, signal, hist };
}

export function bollinger(values: number[], period: number, stdDev: number) {
  const means = sma(values, period);
  const bands: { upper: (number | null)[]; lower: (number | null)[] } = {
    upper: values.map(() => null),
    lower: values.map(() => null),
  };
  for (let i = period - 1; i < values.length; i++) {
    const window = values.slice(i - period + 1, i + 1);
    const mean = means[i]!;
    let sq = 0;
    for (const v of window) sq += (v - mean) ** 2;
    const sd = Math.sqrt(sq / period);
    bands.upper[i] = mean + stdDev * sd;
    bands.lower[i] = mean - stdDev * sd;
  }
  return bands;
}

export function supertrend(
  candles: Candle[],
  period: number,
  multiplier: number
): (number | null)[] {
  const out: (number | null)[] = candles.map(() => null);
  if (candles.length < period + 1) return out;
  const hl2 = candles.map((c) => (c.high + c.low) / 2);
  const tr: number[] = [0];
  for (let i = 1; i < candles.length; i++) {
    const prevClose = candles[i - 1].close;
    tr.push(
      Math.max(candles[i].high - candles[i].low, Math.abs(candles[i].high - prevClose), Math.abs(candles[i].low - prevClose))
    );
  }
  const atr: (number | null)[] = candles.map(() => null);
  for (let i = 1; i <= period; i++) atr[period] = (atr[period] ?? 0) + tr[i] / period;
  for (let i = period + 1; i < candles.length; i++) {
    atr[i] = ((atr[i - 1] ?? 0) * (period - 1) + tr[i]) / period;
  }
  const basicUpper = hl2.map((value, i) => value + multiplier * (atr[i] ?? 0));
  const basicLower = hl2.map((value, i) => value - multiplier * (atr[i] ?? 0));
  const upper: number[] = [...basicUpper];
  const lower: number[] = [...basicLower];
  for (let i = period + 1; i < candles.length; i++) {
    if (
      basicUpper[i] < upper[i - 1] ||
      candles[i - 1].close > upper[i - 1]
    ) {
      upper[i] = basicUpper[i];
    } else {
      upper[i] = upper[i - 1];
    }
    if (
      basicLower[i] > lower[i - 1] ||
      candles[i - 1].close < lower[i - 1]
    ) {
      lower[i] = basicLower[i];
    } else {
      lower[i] = lower[i - 1];
    }
  }
  let dir = 1;
  for (let i = period; i < candles.length; i++) {
    if (dir === 1 && candles[i].close <= upper[i]) dir = -1;
    if (dir === -1 && candles[i].close >= lower[i]) dir = 1;
    out[i] = dir === 1 ? lower[i] : upper[i];
  }
  return out;
}

export function vwap(candles: Candle[]): (number | null)[] {
  const out: (number | null)[] = candles.map(() => null);
  let tpVol = 0;
  let vol = 0;
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const typical = (c.high + c.low + c.close) / 3;
    tpVol += typical * c.volume;
    vol += c.volume;
    out[i] = tpVol / Math.max(vol, 1);
  }
  return out;
}

export function formatPrice(value: number, decimals: number): string {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function watchlistSnapshot(instrument: InstrumentDef): {
  price: number;
  change: number;
  percent: number;
} {
  const candles = generateCandles(instrument, "5m");
  const first = candles[0];
  const last = candles[candles.length - 1];
  const change = last.close - first.open;
  const percent = (change / first.open) * 100;
  return { price: last.close, change, percent };
}
