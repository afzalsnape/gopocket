"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  ChartCandlestick,
  Info,
  Layers,
  SlidersHorizontal,
  Wallet,
  X,
} from "lucide-react";
import { Reveal } from "./Reveal";
import { ChartGrid, type ChartLayout } from "./trading/ChartGrid";
import { IndicatorPanel } from "./trading/IndicatorPanel";
import {
  MarketWatchlist,
} from "./watchlist/MarketWatchlist";
import {
  instrumentByKey,
  type IndicatorOverlay,
  type Timeframe,
} from "./trading/ohlc-data";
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
    subtitle: "Candlesticks · volume · synchronized views",
    description: "Compare four market charts, split into two views or focus on a single symbol with real OHLC candles and volume.",
    details: [
      "Switch between four synchronized charts, a two-chart split, or a single-symbol focus view.",
      "Add or remove supported indicators from the chart toolbar; enabled studies are shared with the Indicators panel.",
      "Candles, prices, and volume are illustrative DEMO data, not live quotes.",
    ],
  },
  {
    id: "watchlist",
    num: "02",
    icon: Activity,
    title: "Unified Market Watchlist",
    subtitle: "Search, sort & monitor 10 demo instruments",
    description: "Filter NSE, BSE and MCX, sort by price movement, and curate your watchlist from one compact market panel.",
    details: [
      "Search instruments, filter by exchange, and sort by last price or percentage change.",
      "Select a row to synchronize the workspace symbol, or use the watchlist controls to add and remove instruments.",
      "Prices and sparklines are illustrative DEMO data, not live quotes.",
    ],
  },
  {
    id: "indicators",
    num: "03",
    icon: SlidersHorizontal,
    title: "Indicators & Drawing Tools",
    subtitle: "Technical studies with editable parameters",
    description: "Layer supported indicators, configure their values and annotate price action with chart-native drawing interactions.",
    details: [
      "Enable or remove technical studies and edit supported parameters and colors.",
      "Choose a drawing tool, place it on the chart, then use Undo or Clear to manage annotations.",
      "Indicator settings are shared with the chart-grid overlay picker.",
    ],
  },
  {
    id: "controls",
    num: "04",
    icon: Wallet,
    title: "Rapid Workspace Controls",
    subtitle: "Segments, presets & saved workspace states",
    description: "Set your segment, symbol and timeframe, switch layouts, save views locally and quickly return to a preset.",
    details: [
      "Change the market segment, symbol, timeframe, and chart layout from one control panel.",
      "Apply presets, save or reset the workspace, and use Undo or Redo to move through changes.",
      "Saved workspace state is stored in this browser; displayed market values remain illustrative DEMO data.",
    ],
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
 * Four-module workspace preview backed by the same chart and watchlist components
 * used throughout the trading UI.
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
    <section className="section matrix-section" id="workspace">
      <div className="section-shell">
        <Reveal direction="up" className="matrix-header">
          <div>
            <span className="eyebrow-chip dark">
              <Layers size={12} /> LAYERED WORKSPACE MATRIX
            </span>
            <h2>
              Engineered around <span>interactive clarity.</span>
            </h2>
            <p className="matrix-intro">
              Explore four connected tools in a working demo workspace. All displayed market values are illustrative, not live quotes.
            </p>
          </div>
        </Reveal>

        <div className="matrix-grid">
          <Reveal direction="left" className="matrix-rail">
            {MODULES.map((module) => {
              const Icon = module.icon;
              const isActive = module.id === activeId;
              return (
                <button
                  key={module.id}
                  type="button"
                  aria-pressed={isActive}
                  className={`matrix-rail-item ${isActive ? "active" : ""}`}
                  onClick={() => {
                    setActiveId(module.id);
                    setDetailsOpen(false);
                  }}
                >
                  <div className="mri-top">
                    <span className="mri-num">{module.num}</span>
                    <span className="mri-icon"><Icon size={17} /></span>
                  </div>
                  <h3>{module.title}</h3>
                  <p>{isActive ? module.description : module.subtitle}</p>
                  <span className="mri-progress" aria-hidden="true" />
                </button>
              );
            })}
          </Reveal>

          <Reveal direction="right" delay={100} className="matrix-stage-wrap">
            <div className="matrix-stage">
              <div className="matrix-lab" key={activeModule.id}>
                <div className="lab-header">
                  <div>
                    <span className="lab-kicker">MODULE {activeModule.num} · INTERACTIVE PREVIEW</span>
                    <h4>{activeModule.title}</h4>
                  </div>
                  <div className="lab-header-actions">
                    <button
                      type="button"
                      className="lab-details-trigger"
                      onClick={() => setDetailsOpen(true)}
                      aria-haspopup="dialog"
                      aria-label={`Details about ${activeModule.title}`}
                    >
                      <Info size={14} /> Details
                    </button>
                    <a href={terminalUrl} className="lab-open-link">
                      Launch <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>

                {activeModule.id === "charts" && (
                  <div className="lab-body">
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
                  <div className="lab-body gp-watchlist-preview">
                    <MarketWatchlist
                      title="Market Watchlist"
                      onSelectInstrument={selectSymbol}
                    />
                  </div>
                )}

                {activeModule.id === "indicators" && (
                  <div className="lab-body">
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
                  <div className="lab-body">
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
        </div>

        <dialog
          ref={detailsDialogRef}
          className="matrix-details-dialog"
          aria-labelledby="matrix-details-title"
          onClose={() => setDetailsOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="matrix-details-head">
            <span className="lab-kicker">MODULE {activeModule.num} · FEATURE DETAILS</span>
            <button
              type="button"
              className="matrix-details-close"
              onClick={() => setDetailsOpen(false)}
              aria-label="Close feature details"
              autoFocus
            >
              <X size={16} />
            </button>
          </div>
          <h3 id="matrix-details-title">{activeModule.title}</h3>
          <p className="matrix-details-description">{activeModule.description}</p>
          <ul className="matrix-details-list">
            {activeModule.details.map((detail) => <li key={detail}>{detail}</li>)}
          </ul>
          <p className="matrix-details-note">GoPocket workspace preview · DEMO data only</p>
        </dialog>
      </div>
    </section>
  );
}
