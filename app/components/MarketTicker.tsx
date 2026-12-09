"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface TickerItem {
  name: string;
  segment: string;
  value: string;
  change: string;
  percent: string;
  up: boolean;
  spark: string;
}

const TICKER_ITEMS: TickerItem[] = [
  {
    name: "NIFTY 50",
    segment: "NSE",
    value: "25,675.35",
    change: "+26.85",
    percent: "+0.10%",
    up: true,
    spark: "M1 14 L8 15 L15 11 L22 12 L29 8 L36 9 L43 5 L50 4"
  },
  {
    name: "BANKNIFTY",
    segment: "NSE",
    value: "63,795.50",
    change: "+519.80",
    percent: "+0.82%",
    up: true,
    spark: "M1 17 L8 14 L15 12 L22 13 L29 7 L36 6 L43 3 L50 2"
  },
  {
    name: "SENSEX",
    segment: "BSE",
    value: "83,723.97",
    change: "+356.60",
    percent: "+0.43%",
    up: true,
    spark: "M1 16 L8 13 L15 14 L22 9 L29 10 L36 5 L43 7 L50 2"
  },
  {
    name: "NIFTY IT",
    segment: "NSE",
    value: "32,824.70",
    change: "+527.75",
    percent: "+1.63%",
    up: true,
    spark: "M1 18 L8 15 L15 13 L22 10 L29 9 L36 5 L43 4 L50 1"
  },
  {
    name: "INDIA VIX",
    segment: "VOL",
    value: "15.51",
    change: "+0.20",
    percent: "+1.31%",
    up: true,
    spark: "M1 12 L8 10 L15 13 L22 9 L29 11 L36 7 L43 8 L50 6"
  },
  {
    name: "RELIANCE",
    segment: "EQ",
    value: "1,329.50",
    change: "-6.20",
    percent: "-0.46%",
    up: false,
    spark: "M1 4 L8 6 L15 5 L22 9 L29 11 L36 10 L43 14 L50 15"
  },
  {
    name: "HDFCBANK",
    segment: "EQ",
    value: "1,678.40",
    change: "+18.40",
    percent: "+1.11%",
    up: true,
    spark: "M1 15 L8 13 L15 14 L22 10 L29 8 L36 7 L43 4 L50 3"
  },
  {
    name: "GOLD",
    segment: "MCX",
    value: "72,450.00",
    change: "+310.00",
    percent: "+0.43%",
    up: true,
    spark: "M1 14 L8 12 L15 11 L22 10 L29 7 L36 8 L43 4 L50 3"
  }
];

function TickerCard({ item }: { item: TickerItem }) {
  return (
    <div className="trust-ticker-pill">
      <div className="ttp-meta">
        <span className="ttp-name">{item.name}</span>
        <span className="ttp-seg">{item.segment}</span>
      </div>
      <svg
        className={`ttp-spark ${item.up ? "up" : "down"}`}
        width="44"
        height="16"
        viewBox="0 0 52 20"
        fill="none"
        aria-hidden="true"
      >
        <path d={item.spark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="ttp-values">
        <strong>{item.value}</strong>
        <span className={`ttp-chg ${item.up ? "pos" : "neg"}`}>
          {item.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
          {item.percent}
        </span>
      </div>
    </div>
  );
}

/**
 * Cryptox-style centered trust line + slow infinite market snapshot marquee.
 */
export function MarketTicker() {
  return (
    <section className="trust-strip-section" aria-label="Illustrative market snapshot">
      <div className="section-shell">
        <p className="trust-strip-caption">
          Regulated multi-exchange access across <strong>NSE, BSE, MCX &amp; CDSL</strong> ·{" "}
          <span>Market Snapshot (Illustrative Demo Data)</span>
        </p>
      </div>

      <div className="ticker-viewport">
        <div className="ticker-track">
          {TICKER_ITEMS.map((item) => (
            <TickerCard key={`a-${item.name}`} item={item} />
          ))}
          {TICKER_ITEMS.map((item) => (
            <TickerCard key={`b-${item.name}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
