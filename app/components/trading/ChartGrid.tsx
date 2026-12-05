"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { ChevronDown, Layers, LayoutGrid, Monitor, Wifi } from "lucide-react";
import { CandlestickChart } from "./CandlestickChart";
import {
  formatPrice,
  INDICATOR_OPTIONS,
  instrumentByKey,
  INSTRUMENTS,
  TIMEFRAMES,
  watchlistSnapshot,
  type IndicatorOverlay,
  type Timeframe,
} from "./ohlc-data";

export type ChartLayout = "4x" | "2x" | "1x";

const VOLUME_PANE = ["volume"];
const STUDY_AND_VOLUME_PANES = ["study", "volume"];
const GRID_4X: { key: string; tf: Timeframe }[] = [
  { key: "NIFTY50", tf: "5m" },
  { key: "BANKNIFTY", tf: "15m" },
  { key: "SENSEX", tf: "1D" },
  { key: "NIFTYIT", tf: "5m" },
];
const GRID_2X: { key: string; tf: Timeframe }[] = [
  { key: "NIFTY50", tf: "5m" },
  { key: "BANKNIFTY", tf: "15m" },
];

interface ChartGridProps {
  layout?: ChartLayout;
  onLayoutChange?: (layout: ChartLayout) => void;
  focusSymbol?: string;
  onFocusSymbolChange?: (symbol: string) => void;
  focusTimeframe?: Timeframe;
  onFocusTimeframeChange?: (timeframe: Timeframe) => void;
  selectedSymbol?: string;
  onInstrumentSelect?: (symbol: string) => void;
  overlays?: IndicatorOverlay[];
  onOverlaysChange?: (overlays: IndicatorOverlay[]) => void;
  sync?: boolean;
  onSyncChange?: (sync: boolean) => void;
}

interface ChartPanelProps {
  symbol: string;
  timeframe: Timeframe;
  selected: boolean;
  height: number;
  overlays: IndicatorOverlay[];
  subPanes: string[];
  syncTime: number | null;
  onCrosshairTimeChange: (time: number | null) => void;
  onSelect: () => void;
}

function ChartPanel({
  symbol,
  timeframe,
  selected,
  height,
  overlays,
  subPanes,
  syncTime,
  onCrosshairTimeChange,
  onSelect,
}: ChartPanelProps) {
  const instrument = instrumentByKey(symbol);
  const snapshot = useMemo(
    () => (instrument ? watchlistSnapshot(instrument) : null),
    [instrument]
  );
  const change = snapshot?.percent ?? 0;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <article
      className={`gp-chart-panel ${selected ? "is-selected" : ""}`}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`Select ${instrument?.label ?? symbol} ${timeframe} chart`}
    >
      <div className="gp-chart-toolbar">
        <div className="gp-toolbar-lead">
          <span className="gp-symbol">{instrument?.label ?? symbol}</span>
          <span className="gp-sep">·</span>
          <span className="gp-timeframe">{timeframe}</span>
          {snapshot && (
            <span className={change >= 0 ? "gp-chart-change positive" : "gp-chart-change negative"}>
              {change >= 0 ? "+" : ""}{change.toFixed(2)}%
            </span>
          )}
          <span className="gp-badge-demo">DEMO</span>
        </div>
        <span className="gp-chart-price">
          {instrument && snapshot ? formatPrice(snapshot.price, instrument.decimals) : ""}
        </span>
        <span className="gp-icon-btn" aria-hidden="true">
          <Monitor size={13} />
        </span>
      </div>
      <div className="gp-chart-wrap">
        <CandlestickChart
          instrumentKey={symbol}
          timeframe={timeframe}
          overlays={overlays}
          subPanes={subPanes}
          selected={selected}
          isActive={selected}
          heightPx={height}
          syncTime={syncTime}
          onCrosshairTimeChange={onCrosshairTimeChange}
        />
      </div>
    </article>
  );
}

export function ChartGrid({
  layout: controlledLayout,
  onLayoutChange,
  focusSymbol: controlledSymbol,
  onFocusSymbolChange,
  focusTimeframe: controlledTimeframe,
  onFocusTimeframeChange,
  selectedSymbol,
  onInstrumentSelect,
  overlays = [],
  onOverlaysChange,
  sync: controlledSync,
  onSyncChange,
}: ChartGridProps) {
  const [localLayout, setLocalLayout] = useState<ChartLayout>("4x");
  const [localFocusSymbol, setLocalFocusSymbol] = useState("NIFTY50");
  const [localFocusTimeframe, setLocalFocusTimeframe] = useState<Timeframe>("5m");
  const [localSync, setLocalSync] = useState(true);
  const [selectedPanel, setSelectedPanel] = useState(0);
  const [synchronizedTime, setSynchronizedTime] = useState<number | null>(null);

  const layout = controlledLayout ?? localLayout;
  const focusSymbol = controlledSymbol ?? localFocusSymbol;
  const focusTimeframe = controlledTimeframe ?? localFocusTimeframe;
  const sync = controlledSync ?? localSync;
  const panels = useMemo(() => {
    if (layout === "1x") return [{ key: focusSymbol, tf: focusTimeframe }];
    return layout === "2x" ? GRID_2X : GRID_4X;
  }, [layout, focusSymbol, focusTimeframe]);
  const matchingPanel = panels.findIndex((panel) => panel.key === selectedSymbol);
  const activePanel = layout === "1x" ? 0 : matchingPanel >= 0 ? matchingPanel : selectedPanel;
  const subPanes = overlays.some((overlay) => overlay.enabled && (overlay.type === "RSI" || overlay.type === "MACD"))
    ? STUDY_AND_VOLUME_PANES
    : VOLUME_PANE;

  const changeLayout = (next: ChartLayout) => {
    setLocalLayout(next);
    onLayoutChange?.(next);
    setSelectedPanel(0);
  };
  const changeSymbol = (symbol: string) => {
    setLocalFocusSymbol(symbol);
    onFocusSymbolChange?.(symbol);
    onInstrumentSelect?.(symbol);
  };
  const changeTimeframe = (timeframe: Timeframe) => {
    setLocalFocusTimeframe(timeframe);
    onFocusTimeframeChange?.(timeframe);
  };
  const changeSync = () => {
    setLocalSync(!sync);
    onSyncChange?.(!sync);
    if (sync) setSynchronizedTime(null);
  };
  const toggleOverlay = (label: string) => {
    const option = INDICATOR_OPTIONS.find((item) => item.label === label);
    if (!option || !onOverlaysChange) return;
    const existing = overlays.find((overlay) => overlay.id === label);
    onOverlaysChange(
      existing
        ? overlays.filter((overlay) => overlay.id !== label)
        : [...overlays, {
            id: label,
            type: option.type,
            params: { ...option.params },
            color: option.color,
            enabled: true,
          }],
    );
  };

  return (
    <div className="gp-grid-section">
      <div className="gp-grid-toolbar">
        <div className="gp-grid-layout-select">
          <span className="gp-grid-layout-label"><LayoutGrid size={13} /> Layout</span>
          <div className="gp-grid-layout-buttons" role="group" aria-label="Chart layout">
            {(["4x", "2x", "1x"] as ChartLayout[]).map((value) => (
              <button
                key={value}
                type="button"
                className={layout === value ? "gp-grid-layout-btn active" : "gp-grid-layout-btn"}
                onClick={() => changeLayout(value)}
                aria-pressed={layout === value}
              >
                {value === "4x" ? "4× Grid" : value === "2x" ? "2× Split" : "1× Focus"}
              </button>
            ))}
          </div>
        </div>

        <details className="gp-grid-overlay-menu">
          <summary className="gp-grid-overlay-trigger" aria-label="Choose chart overlays">
            <Layers size={13} />
            <span>Overlays</span>
            <span className="gp-grid-overlay-count">{overlays.filter((overlay) => overlay.enabled).length}</span>
            <ChevronDown className="gp-grid-overlay-chevron" size={12} />
          </summary>
          <div className="gp-grid-overlay-dropdown" role="group" aria-label="Chart overlays">
            <span className="gp-grid-layout-label">Add to charts</span>
            {INDICATOR_OPTIONS.filter((item) => item.type !== "Volume").map((option) => {
              const active = overlays.some((overlay) => overlay.id === option.label && overlay.enabled);
              return (
                <label key={option.label} className="gp-grid-overlay-option">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleOverlay(option.label)}
                    disabled={!onOverlaysChange}
                  />
                  <span className="gp-grid-overlay-color" style={{ backgroundColor: option.color }} />
                  <span className="gp-grid-overlay-option-label">{option.label}</span>
                </label>
              );
            })}
            <span className="gp-grid-overlay-note">Volume remains visible in its chart pane.</span>
          </div>
        </details>

        {layout === "1x" && (
          <div className="gp-grid-selectors">
            <label className="gp-grid-select-wrap">
              <span className="gp-grid-select-label">Symbol</span>
              <select className="gp-grid-select" value={focusSymbol} onChange={(event) => changeSymbol(event.target.value)}>
                {INSTRUMENTS.map((item) => (
                  <option key={item.key} value={item.key}>{item.label} ({item.exchange})</option>
                ))}
              </select>
            </label>
            <label className="gp-grid-select-wrap">
              <span className="gp-grid-select-label">Timeframe</span>
              <select
                className="gp-grid-select"
                value={focusTimeframe}
                onChange={(event) => changeTimeframe(event.target.value as Timeframe)}
              >
                {TIMEFRAMES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
          </div>
        )}

        <span className="gp-grid-spacer" aria-hidden="true" />
        <button
          type="button"
          className={`gp-grid-toggle-btn ${sync ? "active" : ""}`}
          onClick={changeSync}
          title="Toggle chart synchronization"
          aria-pressed={sync}
        >
          <Wifi size={13} />
          <span>Sync {sync ? "On" : "Off"}</span>
        </button>
      </div>

      <div className={`gp-charts-wrap gp-grid-${layout}`}>
        {panels.map((panel, index) => (
          <ChartPanel
            key={`${layout}-${index}-${panel.key}-${panel.tf}`}
            symbol={panel.key}
            timeframe={panel.tf}
            selected={activePanel === index}
            height={layout === "4x" ? 210 : layout === "2x" ? 280 : 360}
            overlays={overlays}
            subPanes={subPanes}
            syncTime={sync ? synchronizedTime : null}
            onCrosshairTimeChange={(time) => {
              if (sync) setSynchronizedTime(time);
            }}
            onSelect={() => {
              setSelectedPanel(index);
              onInstrumentSelect?.(panel.key);
            }}
          />
        ))}
      </div>
      <div className="gp-grid-footnote">
        <span><span className="gp-status-dot" /> DEMO · Illustrative market data</span>
        <span>{panels.length} {panels.length === 1 ? "chart" : "charts"} · Candlesticks · Volume</span>
      </div>
    </div>
  );
}
