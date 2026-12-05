"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  ChartCandlestick,
  Info,
  SlidersHorizontal,
  Wallet,
  X,
  Sparkles,
} from "lucide-react";
import { Reveal } from "./Reveal";
import { ChartGrid, type ChartLayout } from "./trading/ChartGrid";
import { IndicatorPanel } from "./trading/IndicatorPanel";
import { MarketWatchlist } from "./watchlist/MarketWatchlist";
import { instrumentByKey, type IndicatorOverlay, type Timeframe } from "./trading/ohlc-data";
import {
  WorkspaceControls,
  type WorkspaceState,
} from "./trading/WorkspaceControls";

interface WorkspaceMatrixProps {
  terminalUrl: string;
}

const MODULES = [
  {
    id: "charts",
    num: "01",
    icon: ChartCandlestick,
    title: "Multi-Layout Chart Grids",
    description:
      "Compare four market charts, split into two views or focus on a single symbol with real OHLC candles and volume.",
    cardDescription:
      "Compare 1, 2 or 4 candlestick charts in one unified workspace.",
    details: [
      "Switch between four synchronized charts, a two-chart split, or a single-symbol focus view.",
      "Add or remove supported indicators from the chart toolbar; enabled studies are shared with the Indicators panel.",
      "Candles, prices, and volume are illustrative DEMO data, not live quotes.",
    ],
    badge: "REAL-TIME GRIDS",
  },
  {
    id: "watchlist",
    num: "02",
    icon: Activity,
    title: "Unified Market Watchlist",
    description:
      "Filter NSE, BSE and MCX, sort by price movement, and curate your watchlist from one compact market panel.",
    cardDescription:
      "Search, sort and monitor NSE, BSE and MCX instruments.",
    details: [
      "Search instruments, filter by exchange, and sort by last price or percentage change.",
      "Select a row to synchronize the workspace symbol, or use the watchlist controls to add and remove instruments.",
      "Prices and sparklines are illustrative DEMO data, not live quotes.",
    ],
    badge: "MARKET MONITOR",
  },
  {
    id: "indicators",
    num: "03",
    icon: SlidersHorizontal,
    title: "Indicators & Drawing Tools",
    description:
      "Layer supported indicators, configure their values and annotate price action with chart-native drawing interactions.",
    cardDescription:
      "Explore EMA, VWAP, RSI, MACD and professional chart drawing tools.",
    details: [
      "Enable or remove technical studies and edit supported parameters and colors.",
      "Choose a drawing tool, place it on the chart, then use Undo or Clear to manage annotations.",
      "Indicator settings are shared with the chart-grid overlay picker.",
    ],
    badge: "TECHNICAL ANALYSIS",
  },
  {
    id: "controls",
    num: "04",
    icon: Wallet,
    title: "Rapid Workspace Controls",
    description:
      "Set your segment, symbol and timeframe, switch layouts, save views locally and quickly return to a preset.",
    cardDescription:
      "Manage segments, timeframes, saved layouts and workspace settings.",
    details: [
      "Change the market segment, symbol, timeframe, and chart layout from one control panel.",
      "Apply presets, save or reset the workspace, and use Undo or Redo to move through changes.",
      "Saved workspace state is stored in this browser; displayed market values remain illustrative DEMO data.",
    ],
    badge: "WORKSPACE COMMAND",
  },
];

const DEFAULT_WORKSPACE: WorkspaceState = {
  segment: "NSE",
  symbol: "NIFTY50",
  timeframe: "5m",
  layout: "4x",
  sync: true,
};

const DEFAULT_OVERLAYS: IndicatorOverlay[] = [
  { id: "EMA 20", type: "EMA", params: { period: 20 }, color: "#7629B7", enabled: true },
];

interface WorkspaceSnapshot {
  state: WorkspaceState;
  message: string;
}

/**
 * Premium interactive trading workspace with four connected modules.
 * All displayed market values are illustrative DEMO data, not live quotes.
 */
export function WorkspaceMatrix({ terminalUrl }: WorkspaceMatrixProps) {
  const [activeId, setActiveId] = useState("charts");
  const [workspace, setWorkspace] = useState<WorkspaceState>(DEFAULT_WORKSPACE);
  const [history, setHistory] = useState<WorkspaceSnapshot[]>([
    { state: DEFAULT_WORKSPACE, message: "Initial workspace" },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [overlays, setOverlays] = useState<IndicatorOverlay[]>(DEFAULT_OVERLAYS);
  const [analysisRevision, setAnalysisRevision] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsDialogRef = useRef<HTMLDialogElement>(null);

  const activeModule = MODULES.find((module) => module.id === activeId) ?? MODULES[0];

  useEffect(() => {
    const dialog = detailsDialogRef.current;
    if (!dialog) return;
    if (detailsOpen && !dialog.open) dialog.showModal();
    if (!detailsOpen && dialog.open) dialog.close();
  }, [detailsOpen]);

  const updateWorkspace = (update: Partial<WorkspaceState>, message = "Workspace updated") => {
    const next = { ...workspace, ...update };
    const nextHistory = [
      ...history.slice(0, historyIndex + 1),
      { state: next, message },
    ];
    setWorkspace(next);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const selectSymbol = (symbol: string) => {
    const instrument = instrumentByKey(symbol);
    if (!instrument) return;
    updateWorkspace({ symbol, segment: instrument.exchange }, `Selected ${instrument.label}`);
  };

  const applyPreset = (preset: WorkspaceState) => {
    updateWorkspace(preset, "Preset applied");
  };

  const resetWorkspace = () => {
    updateWorkspace(DEFAULT_WORKSPACE, "Workspace reset");
    setOverlays(DEFAULT_OVERLAYS);
    setAnalysisRevision((revision) => revision + 1);
  };

  const undoWorkspace = () => {
    if (historyIndex <= 0) return;
    const previousIndex = historyIndex - 1;
    setHistoryIndex(previousIndex);
    setWorkspace(history[previousIndex].state);
  };

  const redoWorkspace = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIndex = historyIndex + 1;
    setHistoryIndex(nextIndex);
    setWorkspace(history[nextIndex].state);
  };

  const changeLayout = (layout: ChartLayout) => updateWorkspace({ layout }, `${layout} layout selected`);
  const changeTimeframe = (timeframe: Timeframe) => updateWorkspace({ timeframe }, `${timeframe} timeframe selected`);

  return (
    <section className="section premium-workspace" id="workspace">
      <div className="section-shell">
        <Reveal direction="up" className="premium-header">
          <div className="premium-badge">
            <Sparkles size={14} />
            <span>PREMIUM TRADING WORKSPACE</span>
          </div>
          <h2 className="premium-title">
            Engineered for <span className="gradient-text">Interactive Clarity.</span>
          </h2>
          <p className="premium-intro">
            Explore four connected tools in a fully interactive trading workspace. Monitor markets, analyze charts and
            manage your trading environment.
          </p>
        </Reveal>

        <Reveal direction="up" className="premium-grid">
          {MODULES.map((module) => {
            const Icon = module.icon;
            const isActive = module.id === activeId;
            return (
              <button
                key={module.id}
                type="button"
                aria-pressed={isActive}
                className={`premium-rail-item ${isActive ? "active" : ""}`}
                onClick={() => {
                  setActiveId(module.id);
                  setDetailsOpen(false);
                }}
              >
                <div className="premium-rail-top">
                  <span className="premium-rail-num">{module.num}</span>
                  <span className="premium-rail-badge">{module.badge}</span>
                </div>
                <span className="premium-rail-icon"><Icon size={18} /></span>
                <h3>{module.title}</h3>
                <p>{module.cardDescription}</p>
              </button>
            );
          })}
        </Reveal>

        <Reveal direction="up" delay={100} className="premium-stage-wrap">
          <div className="premium-stage">
            <div className="premium-lab" key={activeModule.id}>
              <div className="premium-lab-header">
                <div>
                  <span className="premium-lab-kicker">MODULE {activeModule.num} · INTERACTIVE PREVIEW</span>
                  <h4 className="premium-lab-title">{activeModule.title}</h4>
                </div>
                <div className="premium-lab-actions">
                  <button
                    type="button"
                    className="premium-lab-details-trigger"
                    onClick={() => setDetailsOpen(true)}
                    aria-haspopup="dialog"
                    aria-label={`Details about ${activeModule.title}`}
                  >
                    <Info size={14} /> Details
                  </button>
                  <a href={terminalUrl} className="premium-lab-open-link">
                    Launch <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              {activeModule.id === "charts" && (
                <div className="premium-lab-body">
                  <ChartGrid
                    layout={workspace.layout}
                    onLayoutChange={changeLayout}
                    focusSymbol={workspace.symbol}
                    onInstrumentSelect={selectSymbol}
                    focusTimeframe={workspace.timeframe}
                    onFocusTimeframeChange={changeTimeframe}
                    selectedSymbol={workspace.symbol}
                    overlays={overlays}
                    onOverlaysChange={setOverlays}
                    sync={workspace.sync}
                    onSyncChange={(sync) => updateWorkspace({ sync }, `Chart sync ${sync ? "enabled" : "disabled"}`)}
                  />
                </div>
              )}

              {activeModule.id === "watchlist" && (
                <div className="premium-lab-body premium-watchlist-preview">
                  <MarketWatchlist
                    title="Market Watchlist"
                    onSelectInstrument={selectSymbol}
                  />
                </div>
              )}

              {activeModule.id === "indicators" && (
                <div className="premium-lab-body">
                  <IndicatorPanel
                    key={analysisRevision}
                    symbol={workspace.symbol}
                    timeframe={workspace.timeframe}
                    overlays={overlays}
                    onOverlaysChange={setOverlays}
                  />
                </div>
              )}

              {activeModule.id === "controls" && (
                <div className="premium-lab-body">
                  <WorkspaceControls
                    workspace={workspace}
                    canUndo={historyIndex > 0}
                    canRedo={historyIndex < history.length - 1}
                    onChange={(update) => updateWorkspace(update)}
                    onReset={resetWorkspace}
                    onUndo={undoWorkspace}
                    onRedo={redoWorkspace}
                    onShowWatchlist={() => setActiveId("watchlist")}
                    onShowIndicators={() => setActiveId("indicators")}
                    onApplyPreset={applyPreset}
                  />
                </div>
              )}
            </div>
          </div>
        </Reveal>

        <dialog
          ref={detailsDialogRef}
          className="premium-details-dialog"
          aria-labelledby="premium-details-title"
          onClose={() => setDetailsOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="premium-details-head">
            <span className="premium-details-kicker">MODULE {activeModule.num} · FEATURE DETAILS</span>
            <button
              type="button"
              className="premium-details-close"
              onClick={() => setDetailsOpen(false)}
              aria-label="Close feature details"
              autoFocus
            >
              <X size={16} />
            </button>
          </div>
          <h3 id="premium-details-title">{activeModule.title}</h3>
          <p className="premium-details-description">{activeModule.description}</p>
          <ul className="premium-details-list">
            {activeModule.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
          <p className="premium-details-note">GoPocket workspace preview · DEMO data only</p>
        </dialog>
      </div>
    </section>
  );
}
