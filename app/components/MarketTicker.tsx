"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { ChartWatermark } from "./trading/ChartWatermark";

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
    name: "SENSEX",
    segment: "BSE",
    value: "83,723.97",
    change: "+356.60",
    percent: "+0.43%",
    up: true,
    spark: "M1 16 L8 13 L15 14 L22 9 L29 10 L36 5 L43 7 L50 2"
  },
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
    value: "1,859.25",
    change: "+18.40",
    percent: "+1.00%",
    up: true,
    spark: "M1 15 L8 13 L15 14 L22 10 L29 8 L36 7 L43 4 L50 3"
  }
];

function TickerCard({ item }: { item: TickerItem }) {
  return (
    <div className="ticker-card">
      <div className="ticker-meta">
        <span className="ticker-name">{item.name}</span>
        <span className="ticker-seg">{item.segment}</span>
      </div>
      <div className="ticker-spark-wrap">
        <svg
          className={`ticker-spark ${item.up ? "up" : "down"}`}
          width="52"
          height="20"
          viewBox="0 0 52 20"
          fill="none"
          aria-hidden="true"
        >
          <path d={item.spark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <ChartWatermark size="micro" />
      </div>
      <div className="ticker-values">
        <strong>{item.value}</strong>
        <span className={`market-change ${item.up ? "positive" : "negative"}`}>
          {item.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {item.percent}
        </span>
      </div>
    </div>
  );
}

/**
 * Infinite dual-track marquee displaying illustrative market snapshots.
 */
export function MarketTicker() {
  return (
    <section className="market-strip" aria-label="Illustrative market examples">
      <div className="market-strip-bar">
        <div className="market-strip-heading">
          <span className="live-indicator" />
          <span>MARKET SNAPSHOT</span>
          <small>Illustrative values</small>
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
      </div>
    </section>
  );
}
