"use client";

import { useMemo } from "react";
import { Star, ChevronRight } from "lucide-react";
import { generateCandles, formatPrice, type InstrumentDef } from "../trading/ohlc-data";
import { ChartWatermark } from "../trading/ChartWatermark";

interface MarketWatchlistItemProps {
  instrument: InstrumentDef;
  selected: boolean;
  onSelect: (key: string) => void;
  onToggleWatch: (key: string) => void;
  watching: boolean;
  price?: number;
  change?: number;
  percent?: number;
  flashing?: boolean;
}

export function MarketWatchlistItem({
  instrument,
  selected,
  onSelect,
  onToggleWatch,
  watching,
  price,
  change,
  percent,
  flashing = false,
}: MarketWatchlistItemProps) {
  const up = (change ?? 0) >= 0;
  const color = up ? "#16A36A" : "#E05265";
  const points = useMemo(() => {
    const closes = generateCandles(instrument, "5m").slice(-20).map((c) => c.close);
    const minC = Math.min(...closes);
    const maxC = Math.max(...closes);
    const range = maxC - minC || 1;
    return closes
      .map((close, index) => `${(index / (closes.length - 1)) * 56},${20 - ((close - minC) / range) * 18}`)
      .join(" ");
  }, [instrument]);

  const handleSelect = () => onSelect(instrument.key);
  const handleWatch = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onToggleWatch(instrument.key);
  };

  return (
    <div className={`gp-wl-row ${selected ? "gp-wl-row-active" : ""} ${flashing ? "gp-wl-flash" : ""}`}>
      <button
        type="button"
        className="gp-wl-select"
        onClick={handleSelect}
        aria-pressed={selected}
        aria-label={`Select ${instrument.label}`}
      >
        <div className="gp-wl-symbol">
          <strong className="gp-wl-name">{instrument.label}</strong>
          <span className="gp-wl-exchange">{instrument.exchange}</span>
        </div>

        <div className="gp-wl-spark-wrap">
          <svg className="gp-wl-spark" width="56" height="22" viewBox="0 0 56 22" fill="none" role="img" aria-label={`Mini chart for ${instrument.label}`}>
            <polyline points={points} stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <ChartWatermark size="micro" />
        </div>

        <div className="gp-wl-price">
          <strong className="gp-wl-ltp">{formatPrice(price ?? 0, instrument.decimals)}</strong>
        </div>
        <div className="gp-wl-change">
          <span className={`gp-wl-change-val ${up ? "gp-wl-up" : "gp-wl-down"}`}>{up ? "+" : ""}{formatPrice(Math.abs(change ?? 0), instrument.decimals)}</span>
          <span className={`gp-wl-change-pct ${up ? "gp-wl-up" : "gp-wl-down"}`}>{up ? "+" : ""}{(percent ?? 0).toFixed(2)}%</span>
        </div>
        <span className="gp-wl-arrow"><ChevronRight size={10} color="#C9D2E0" /></span>
      </button>
      <div className="gp-wl-star-wrap">
        <button
          type="button"
          className={`gp-wl-star ${watching ? "gp-wl-star-active" : ""}`}
          onClick={handleWatch}
          aria-label={watching ? "Remove from watchlist" : "Add to watchlist"}
          aria-pressed={watching}
        >
          <Star size={12} fill={watching ? "#F28C28" : "none"} stroke={watching ? "none" : "currentColor"} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
