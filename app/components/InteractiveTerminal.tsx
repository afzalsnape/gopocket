"use client";

import { useCallback, useMemo, useState, type MouseEvent } from "react";
import {
  Activity,
  ArrowUpDown,
  BarChart2,
  TrendingUp
} from "lucide-react";
import { CandlestickChart } from "./trading/CandlestickChart";
import {
  formatPrice,
  instrumentByKey,
  watchlistSnapshot,
  type IndicatorOverlay,
  type Timeframe
} from "./trading/ohlc-data";

type SymbolKey = "NIFTY50" | "BANKNIFTY" | "SENSEX" | "NIFTYIT" | "INDIAVIX";
type Segment = "NSE" | "BSE" | "MCX";

const WATCHLIST_KEYS: SymbolKey[] = [
  "NIFTY50",
  "BANKNIFTY",
  "SENSEX",
  "NIFTYIT",
  "INDIAVIX"
];

const SPARK_PATHS: Record<SymbolKey, string> = {
  NIFTY50: "M1 14 L8 15 L15 11 L22 12 L29 8 L36 9 L43 5 L50 4",
  BANKNIFTY: "M1 17 L8 14 L15 12 L22 13 L29 7 L36 6 L43 3 L50 2",
  SENSEX: "M1 16 L8 13 L15 14 L22 9 L29 10 L36 5 L43 7 L50 2",
  NIFTYIT: "M1 18 L8 15 L15 13 L22 10 L29 9 L36 5 L43 4 L50 1",
  INDIAVIX: "M1 12 L8 10 L15 13 L22 9 L29 11 L36 7 L43 8 L50 6"
};

function useCardGlow() {
  return useCallback((e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);
}

/**
 * 3-card Cryptox-style dark-glass hero terminal showcase backed by live
 * TradingView Lightweight Charts and illustrative DEMO market data.
 */
export function InteractiveTerminal() {
  const [selectedSymbol, setSelectedSymbol] = useState<SymbolKey>("NIFTY50");
  const [compareSymbol, setCompareSymbol] = useState<SymbolKey>("BANKNIFTY");
  const timeframe: Timeframe = "5m";
  const [segment, setSegment] = useState<Segment>("NSE");
  const handleGlow = useCardGlow();

  const rows = useMemo(
    () =>
      WATCHLIST_KEYS.map((key) => {
        const inst = instrumentByKey(key)!;
        const snap = watchlistSnapshot(inst);
        return { inst, ...snap };
      }),
    []
  );

  const activeRow = rows.find((r) => r.inst.key === selectedSymbol) ?? rows[0];
  const compareRow = rows.find((r) => r.inst.key === compareSymbol) ?? rows[1];

  const overlays: IndicatorOverlay[] = useMemo(
    () => [
      {
        id: "EMA 20",
        type: "EMA",
        params: { period: 20 },
        color: "#FF6A2B",
        enabled: true
      }
    ],
    []
  );

  const handleSwapInstruments = () => {
    const prevPrimary = selectedSymbol;
    setSelectedSymbol(compareSymbol);
    setCompareSymbol(prevPrimary);
  };

  const dayHigh = activeRow.price * 1.0054;
  const dayLow = activeRow.price * 0.9938;
  const openPrice = activeRow.price - activeRow.change * 0.65;
  const prevClose = activeRow.price - activeRow.change;

  return (
    <div className="hero-trio-wrap" id="platform">
      {/* LEFT GLASS CARD — Markets Watchlist */}
      <article className="glass-card hero-card-side" onMouseMove={handleGlow}>
        <div className="hc-head">
          <h3>Markets</h3>
          <a href="#workspace" className="hc-see-all">
            See all
          </a>
        </div>

        <div className="hc-market-list" role="listbox" aria-label="Illustrative market watchlist">
          {rows.map(({ inst, price, percent }) => {
            const active = inst.key === selectedSymbol;
            const up = percent >= 0;
            return (
              <button
                key={inst.key}
                type="button"
                role="option"
                aria-selected={active}
                className={`hc-market-row ${active ? "active" : ""}`}
                onClick={() => {
                  setSelectedSymbol(inst.key as SymbolKey);
                  setSegment(inst.exchange);
                }}
              >
                <span className="hc-coin-badge" aria-hidden="true">
                  {inst.label.slice(0, 2)}
                </span>
                <span className="hc-sym-col">
                  <strong>{inst.label}</strong>
                  <small>{inst.exchange}</small>
                </span>
                <svg
                  className={`hc-mini-spark ${up ? "up" : "down"}`}
                  width="44"
                  height="16"
                  viewBox="0 0 52 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d={SPARK_PATHS[inst.key as SymbolKey]}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="hc-price-col">
                  <strong>{formatPrice(price, inst.decimals)}</strong>
                  <small className={up ? "pos" : "neg"}>
                    {up ? "+" : ""}
                    {percent.toFixed(2)}%
                  </small>
                </span>
              </button>
            );
          })}
        </div>

        <div className="hc-side-foot">
          <span>ILLUSTRATIVE DEMO</span>
          <span>Click row to inspect</span>
        </div>
      </article>

      {/* CENTER ELEVATED CARD — Phone/Terminal Showcase */}
      <article className="glass-card hero-card-center" onMouseMove={handleGlow}>
        <div className="hc-center-topbar">
          <div className="hc-center-brand">
            <span className="hc-status-dot" aria-hidden="true" />
            <span>zap.gopocket.in</span>
          </div>
          <div className="hc-center-actions">
            <span className="hc-segment-readout">{segment}</span>
            <span className="hc-demo-pill">DEMO</span>
          </div>
        </div>

        {/* Demo chart readout */}
        <div className="hc-balance-row">
          <div>
            <span className="hc-balance-kicker">
              {activeRow.inst.label} · {activeRow.inst.exchange} · {timeframe}
            </span>
            <div className="hc-balance-num">
              {formatPrice(activeRow.price, activeRow.inst.decimals)}
              <span>INR</span>
            </div>
          </div>
          <span className="hc-chart-readout">5m · EMA 20</span>
        </div>

        {/* Live Lightweight Charts Canvas */}
        <div className="hc-chart-stage">
          <div className="hc-chart-pane">
            <CandlestickChart
              key={`${selectedSymbol}-${timeframe}`}
              instrumentKey={selectedSymbol}
              timeframe={timeframe}
              overlays={overlays}
              theme="dark"
              subPanes={["volume"]}
              isActive
              readOnly
              crosshairEnabled={false}
              cursor="default"
              heightPx={205}
              disableResizeHandles
            />
          </div>
        </div>

        <div className="hc-center-footer">
          <span className="hc-cf-label">Session delta · Illustrative data</span>
          <span className={activeRow.percent >= 0 ? "hc-cf-gain pos" : "hc-cf-gain neg"}>
            {activeRow.change >= 0 ? "+" : ""}
            {formatPrice(activeRow.change, activeRow.inst.decimals)} (
            {activeRow.percent >= 0 ? "+" : ""}
            {activeRow.percent.toFixed(2)}%)
          </span>
        </div>
      </article>

      {/* RIGHT GLASS CARD — Instrument Desk & Swap */}
      <article className="glass-card hero-card-side" onMouseMove={handleGlow}>
        <div className="hc-head">
          <h3>Instrument Desk</h3>
          <BarChart2 size={15} className="hc-head-icon" />
        </div>

        <div className="hc-pair-meta">
          <span className="hc-pair-pill">
            {activeRow.inst.label} / {compareRow.inst.label}
          </span>
          <span className="hc-pair-sub">
            {segment} · {timeframe}
          </span>
        </div>

        <div className="hc-swap-stack">
          <div className="hc-swap-box">
            <div className="hc-swap-left">
              <span className="hc-coin-badge orange" aria-hidden="true">
                <TrendingUp size={13} />
              </span>
              <div>
                <strong>{activeRow.inst.label}</strong>
                <small>{activeRow.inst.exchange} Primary</small>
              </div>
            </div>
            <div className="hc-swap-right">
              <strong>{formatPrice(activeRow.price, activeRow.inst.decimals)}</strong>
              <small className={activeRow.percent >= 0 ? "pos" : "neg"}>
                {activeRow.percent >= 0 ? "+" : ""}
                {activeRow.percent.toFixed(2)}%
              </small>
            </div>
          </div>

          <button
            type="button"
            className="hc-swap-trigger"
            onClick={handleSwapInstruments}
            aria-label="Swap primary and comparison instruments"
            title="Swap primary & comparison instrument"
          >
            <ArrowUpDown size={13} />
          </button>

          <div className="hc-swap-box">
            <div className="hc-swap-left">
              <span className="hc-coin-badge" aria-hidden="true">
                <Activity size={13} />
              </span>
              <div>
                <strong>{compareRow.inst.label}</strong>
                <small>{compareRow.inst.exchange} Benchmark</small>
              </div>
            </div>
            <div className="hc-swap-right">
              <strong>{formatPrice(compareRow.price, compareRow.inst.decimals)}</strong>
              <small className={compareRow.percent >= 0 ? "pos" : "neg"}>
                {compareRow.percent >= 0 ? "+" : ""}
                {compareRow.percent.toFixed(2)}%
              </small>
            </div>
          </div>
        </div>

        {/* Market Statistics Grid */}
        <div className="hc-stats-grid">
          <div>
            <span>OPEN</span>
            <strong>{formatPrice(openPrice, activeRow.inst.decimals)}</strong>
          </div>
          <div>
            <span>HIGH</span>
            <strong>{formatPrice(dayHigh, activeRow.inst.decimals)}</strong>
          </div>
          <div>
            <span>LOW</span>
            <strong>{formatPrice(dayLow, activeRow.inst.decimals)}</strong>
          </div>
          <div>
            <span>PREV CLOSE</span>
            <strong>{formatPrice(prevClose, activeRow.inst.decimals)}</strong>
          </div>
        </div>
      </article>
    </div>
  );
}
