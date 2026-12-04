"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  watchlistInstruments,
  watchlistSnapshot,
  type InstrumentDef,
} from "../trading/ohlc-data";
import { Search } from "lucide-react";
import { MarketWatchlistItem } from "./MarketWatchlistItem";

interface MarketWatchlistProps {
  className?: string;
  title?: string;
  onSelectInstrument?: (key: string) => void;
}

const instruments = watchlistInstruments();

export function MarketWatchlist({
  className,
  title = "Market Watchlist",
  onSelectInstrument,
}: MarketWatchlistProps = {}) {
  const data = useMemo(
    () =>
      new Map(
        instruments.map((i) => {
          const snap = watchlistSnapshot(i);
          return [i.key, { instrument: i, ...snap }];
        })
      ),
    []
  );

  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<"ALL" | "NSE" | "BSE" | "MCX">("ALL");
  const [sortKey, setSortKey] = useState<"price" | "percent" | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedId, setSelectedId] = useState<string>(instruments[0]?.key ?? "");
  const [watching, setWatching] = useState<Set<string>>(new Set(instruments.map((i) => i.key)));
  const [flashingId, setFlashingId] = useState<string | null>(null);
  const flashTimeoutRef = useRef<number | null>(null);

  // Simulated price pulse on one random instrument every few ticks (DEMO only — illustrative data)
  useEffect(() => {
    const t = setInterval(() => {
      const key = instruments[Math.floor(Math.random() * instruments.length)].key;
      setFlashingId(key);
      if (flashTimeoutRef.current != null) window.clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = window.setTimeout(() => setFlashingId(null), 900);
    }, 4000);
    return () => {
      clearInterval(t);
      if (flashTimeoutRef.current != null) window.clearTimeout(flashTimeoutRef.current);
    };
  }, [instruments]);

  let rows = instruments.filter((i) => {
    const text = (i.label + " " + i.exchange).toLowerCase();
    const matchSearch = !search || text.includes(search.toLowerCase());
    const matchSeg = segment === "ALL" || i.exchange === segment;
    return matchSearch && matchSeg && watching.has(i.key);
  });

  if (sortKey) {
    rows = [...rows].sort((a, b) => {
      const da = data.get(a.key)!;
      const db = data.get(b.key)!;
      const va = sortKey === "price" ? da.price : da.percent;
      const vb = sortKey === "price" ? db.price : db.percent;
      return sortDir === "asc" ? va - vb : vb - va;
    });
  }

  const handleToggleWatch = (key: string) => {
    setWatching((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    if (selectedId === key && watching.has(key)) {
      setSelectedId(instruments.find((item) => item.key !== key && watching.has(item.key))?.key ?? "");
    }
  };

  const filteredCount = instruments.filter((i) => {
    const text = (i.label + " " + i.exchange).toLowerCase();
    return (!search || text.includes(search.toLowerCase())) && (segment === "ALL" || i.exchange === segment);
  }).length;

  return (
    <section className={`gp-watchlist ${className ?? ""}`}>
      <div className="gp-wl-head">
        <div className="gp-wl-title">
          <span className="gp-wl-kicker">WATCHLIST</span>
          <h3>{title}</h3>
        </div>
        <div className="gp-wl-status">
          <span className="gp-status-pill gp-status-demo">
            <span className="gp-status-dot" aria-hidden="true" />
            DEMO · illustrative data
          </span>
        </div>
      </div>

      <div className="gp-wl-controls">
        <div className="gp-search-wrap">
          <Search className="gp-search-icon" size={14} aria-hidden="true" />
          <input
            className="gp-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search instruments…"
            aria-label="Search watchlist"
          />
        </div>
        <div className="gp-segment-chips" role="group" aria-label="Exchange filter">
          {(["ALL", "NSE", "BSE", "MCX"] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`gp-seg-chip ${segment === s ? "gp-seg-chip-active" : ""}`}
              onClick={() => setSegment(s)}
              aria-pressed={segment === s}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="gp-sort-wrap">
          <button
            type="button"
            className={`gp-sort-btn ${sortKey === "price" ? "gp-sort-btn-active" : ""}`}
            aria-pressed={sortKey === "price"}
            onClick={() => {
              if (sortKey === "price") setSortDir(sortDir === "asc" ? "desc" : "asc");
              else setSortKey("price");
            }}
          >
            Price <span className="gp-sort-dir">{sortKey === "price" ? (sortDir === "asc" ? "↑" : "↓") : ""}</span>
          </button>
          <button
            type="button"
            className={`gp-sort-btn ${sortKey === "percent" ? "gp-sort-btn-active" : ""}`}
            aria-pressed={sortKey === "percent"}
            onClick={() => {
              if (sortKey === "percent") setSortDir(sortDir === "asc" ? "desc" : "asc");
              else setSortKey("percent");
            }}
          >
            % Change <span className="gp-sort-dir">{sortKey === "percent" ? (sortDir === "asc" ? "↑" : "↓") : ""}</span>
          </button>
        </div>
        <button
          type="button"
          className="gp-wl-toggle"
          onClick={() =>
            setWatching((prev) => (prev.size === instruments.length ? new Set() : new Set(instruments.map((i) => i.key))))
          }
        >
          {watching.size === instruments.length ? "Clear all" : "All"}
        </button>
      </div>

      <div className="gp-wl-list">
        {rows.map((i) => {
          const d = data.get(i.key)!;
          return (
            <MarketWatchlistItem
              key={i.key}
              instrument={i}
              selected={selectedId === i.key}
              onSelect={(key) => {
                setSelectedId(key);
                onSelectInstrument?.(key);
              }}
              onToggleWatch={handleToggleWatch}
              watching={watching.has(i.key)}
              price={d.price}
              change={d.change}
              percent={d.percent}
              flashing={flashingId === i.key}
            />
          );
        })}
        {rows.length === 0 && (
          <div className="gp-wl-empty">No instruments match your filters.</div>
        )}
      </div>
      <div className="gp-wl-foot">
        <span className="gp-wl-foot-text">{filteredCount} of {instruments.length} instruments</span>
        <span className="gp-wl-foot-text">All values are illustrative demo data</span>
      </div>
    </section>
  );
}
