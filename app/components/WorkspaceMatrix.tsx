"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import {
  Activity,
  ArrowRight,
  ChartCandlestick,
  Info,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  X
} from "lucide-react";
import { Reveal } from "./Reveal";
import { ChartGrid, type ChartLayout } from "./trading/ChartGrid";
import { IndicatorPanel } from "./trading/IndicatorPanel";
import { MarketWatchlist } from "./watchlist/MarketWatchlist";
import { instrumentByKey, type IndicatorOverlay, type Timeframe } from "./trading/ohlc-data";
import {
  WorkspaceControls,
  type WorkspaceState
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
    cardDescription: "1, 2 & 4-panel chart grids with timeframe selection and overlays.",
    details: [
      "Switch between four synchronized charts, a two-chart split, or a single-symbol focus view.",
      "Add or remove supported indicators from the chart toolbar; enabled studies are shared with Technical Analysis.",
      "Candles, prices, and volume are illustrative DEMO data, not live quotes."
    ],
    badge: "CHART ENGINE"
  },
  {
    id: "watchlist",
    num: "02",
    icon: Activity,
    title: "Unified Market Watchlist",
    description:
      "Filter NSE, BSE and MCX, sort by price movement, and curate your watchlist from one compact market panel.",
    cardDescription: "Search, filter NSE/BSE/MCX, sort and organize instruments.",
    details: [
      "Search instruments, filter by exchange, and sort by last price or percentage change.",
      "Select a row to synchronize the workspace symbol, or use the watchlist controls to add and remove instruments.",
      "Prices and sparklines are illustrative DEMO data, not live quotes."
    ],
    badge: "WATCHLIST"
  },
  {
    id: "indicators",
    num: "03",
    icon: SlidersHorizontal,
    title: "Technical Analysis",
    description:
      "Layer EMA, VWAP, RSI and MACD studies, configure values and annotate price action with chart drawing tools.",
    cardDescription: "EMA, VWAP, RSI, MACD studies and interactive drawing tools.",
    details: [
      "Enable or remove technical studies and edit supported parameters and colors.",
      "Choose a drawing tool, place it on the chart, then use Undo or Clear to manage annotations.",
      "Indicator settings are shared with the chart-grid overlay picker."
    ],
    badge: "STUDIES & TOOLS"
  },
  {
    id: "controls",
    num: "04",
    icon: Terminal,
    title: "Workspace Command",
    description:
      "Manage segments, symbols and timeframes, save layouts locally, apply presets and step through undo/redo history.",
    cardDescription: "Saved layouts, presets, segment switching and workspace controls.",
    details: [
      "Change the market segment, symbol, timeframe, and chart layout from one control panel.",
      "Apply presets, save or reset the workspace, and use Undo or Redo to move through changes.",
      "Saved workspace state is stored in this browser; displayed market values remain illustrative DEMO data."
    ],
    badge: "COMMAND"
  }
];

const AREA_CURVES: Record<string, string> = {
  "1D": "M 0 118 C 35 112, 60 88, 95 96 C 130 104, 155 62, 195 72 C 235 82, 265 36, 305 44 C 335 50, 355 24, 380 28",
  "1W": "M 0 105 C 40 120, 75 74, 115 80 C 155 86, 190 42, 230 56 C 270 70, 315 22, 350 34 C 365 38, 372 26, 380 22",
  "1M": "M 0 124 C 45 96, 85 102, 125 68 C 165 34, 210 74, 250 48 C 290 22, 330 40, 380 16",
  "3M": "M 0 128 C 50 116, 95 84, 145 90 C 195 96, 235 44, 285 52 C 325 58, 355 24, 380 18",
  "1Y": "M 0 132 C 60 122, 110 96, 165 82 C 220 68, 265 44, 320 34 C 345 28, 365 18, 380 14",
  ALL: "M 0 136 C 70 128, 130 104, 190 78 C 250 52, 310 38, 380 12"
};

const CASCADING_ROWS = [
  { name: "NIFTY 50", sub: "NSE · +0.10%", price: "₹ 25,675.35", offset: "left" },
  { name: "BANKNIFTY", sub: "NSE · +0.82%", price: "₹ 63,795.50", offset: "right" },
  { name: "SENSEX", sub: "BSE · +0.43%", price: "₹ 83,723.97", offset: "left" },
  { name: "GOLD", sub: "MCX · +0.43%", price: "₹ 72,450.00", offset: "right" }
];

const DEFAULT_WORKSPACE: WorkspaceState = {
  segment: "NSE",
  symbol: "NIFTY50",
  timeframe: "5m",
  layout: "4x",
  sync: true
};

const DEFAULT_OVERLAYS: IndicatorOverlay[] = [
  { id: "EMA 20", type: "EMA", params: { period: 20 }, color: "#FF6A2B", enabled: true }
];

interface WorkspaceSnapshot {
  state: WorkspaceState;
  message: string;
}

/**
 * Cryptox-style dark-glass Bento Showcase for GoPocket's 4 connected modules.
 * Preserves live ChartGrid, MarketWatchlist, IndicatorPanel, and WorkspaceControls.
 */
export function WorkspaceMatrix({ terminalUrl }: WorkspaceMatrixProps) {
  const [workbenchTab, setWorkbenchTab] = useState<"watchlist" | "indicators" | "controls">("watchlist");
  const [areaRange, setAreaRange] = useState<string>("1W");
  const [workspace, setWorkspace] = useState<WorkspaceState>(DEFAULT_WORKSPACE);
  const [history, setHistory] = useState<WorkspaceSnapshot[]>([
    { state: DEFAULT_WORKSPACE, message: "Initial workspace" }
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [overlays, setOverlays] = useState<IndicatorOverlay[]>(DEFAULT_OVERLAYS);
  const [analysisRevision, setAnalysisRevision] = useState(0);
  const [specModuleId, setSpecModuleId] = useState<string | null>(null);
  const detailsDialogRef = useRef<HTMLDialogElement>(null);
  const workbenchRef = useRef<HTMLDivElement>(null);

  const specModule = MODULES.find((m) => m.id === specModuleId) ?? MODULES[0];

  useEffect(() => {
    const dialog = detailsDialogRef.current;
    if (!dialog) return;
    if (specModuleId && !dialog.open) dialog.showModal();
    if (!specModuleId && dialog.open) dialog.close();
  }, [specModuleId]);

  const handleCardGlow = useCallback((e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  const updateWorkspace = (update: Partial<WorkspaceState>, message = "Workspace updated") => {
    const next = { ...workspace, ...update };
    const nextHistory = [
      ...history.slice(0, historyIndex + 1),
      { state: next, message }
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

  const focusWorkbench = (tab: "watchlist" | "indicators" | "controls") => {
    setWorkbenchTab(tab);
    workbenchRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const activeCurve = AREA_CURVES[areaRange] ?? AREA_CURVES["1W"];

  return (
    <section className="section bento-section" id="workspace">
      <div className="bento-edge-glow" aria-hidden="true" />
      <div className="section-shell">
        {/* Centered Features Heading (Cryptox Section 5) */}
        <Reveal direction="up" className="section-centered-head">
          <span className="eyebrow-tag">01 / PRODUCT MODULES</span>
          <h2>
            Four connected modules.
            <br />
            Built for disciplined execution.
          </h2>
          <p>
            Inspect multi-layout chart grids, exchange-filtered watchlists, technical studies
            and layout command controls in one unified terminal environment.
          </p>
        </Reveal>

        {/* FULL-WIDTH TOP BENTO CARD (Cryptox Section 6 + Live ChartGrid) */}
        <Reveal direction="up" delay={60}>
          <article className="glass-card bento-featured-card" onMouseMove={handleCardGlow}>
            <div className="bfc-top-split">
              <div className="bfc-copy">
                <span className="bento-num-tag">01 · CHART ENGINE</span>
                <h3>Multi-Layout Chart Grids</h3>
                <p>
                  Compare four market charts, split into two views or focus on a single
                  symbol with real OHLC candles, timeframes and overlays.
                </p>
                <div className="bfc-actions">
                  <a href={terminalUrl} className="btn-orange">
                    <span>Launch GoPocket</span>
                    <span className="btn-arrow-box" aria-hidden="true">
                      <ArrowRight size={13} />
                    </span>
                  </a>
                  <button
                    type="button"
                    className="btn-dark-pill"
                    onClick={() => setSpecModuleId("charts")}
                  >
                    <Info size={13} /> Module Spec
                  </button>
                </div>
              </div>

              {/* Smooth Orange Area Chart Preview (Cryptox Card 6 Visual) */}
              <div className="bfc-area-chart-card">
                <svg viewBox="0 0 380 148" className="bfc-area-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id="bentoOrangeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6A2B" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#FF4500" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`${activeCurve} L 380 148 L 0 148 Z`}
                    fill="url(#bentoOrangeFill)"
                  />
                  <path
                    key={areaRange}
                    d={activeCurve}
                    fill="none"
                    stroke="#FF6A2B"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    className="draw-curve-anim"
                  />
                </svg>

                <div className="bfc-axis-row" role="group" aria-label="Preview curve range">
                  {["1D", "1W", "1M", "3M", "1Y", "ALL"].map((rng) => (
                    <button
                      key={rng}
                      type="button"
                      className={areaRange === rng ? "active" : ""}
                      onClick={() => setAreaRange(rng)}
                    >
                      {rng}
                    </button>
                  ))}
                </div>

                <div className="bfc-balance-bar">
                  <span>Your balance · DEMO</span>
                  <span className="bfc-balance-pill">₹ 2,50,000.00 INR</span>
                </div>
              </div>
            </div>

            {/* Live Multi-Layout ChartGrid */}
            <div className="bfc-live-grid">
              <ChartGrid
                layout={workspace.layout}
                onLayoutChange={(layout: ChartLayout) =>
                  updateWorkspace({ layout }, `${layout} layout selected`)
                }
                focusSymbol={workspace.symbol}
                onInstrumentSelect={selectSymbol}
                focusTimeframe={workspace.timeframe}
                onFocusTimeframeChange={(timeframe: Timeframe) =>
                  updateWorkspace({ timeframe }, `${timeframe} timeframe selected`)
                }
                selectedSymbol={workspace.symbol}
                overlays={overlays}
                onOverlaysChange={setOverlays}
                sync={workspace.sync}
                onSyncChange={(sync) =>
                  updateWorkspace({ sync }, `Chart sync ${sync ? "enabled" : "disabled"}`)
                }
              />
            </div>
          </article>
        </Reveal>

        {/* TWO-COLUMN BENTO ROW (Cryptox Section 7: 02 Watchlist & 03 Technical Analysis) */}
        <div className="bento-two-col">
          {/* Left Card — 02. Unified Market Watchlist */}
          <Reveal direction="up" delay={90}>
            <article className="glass-card bento-half-card" onMouseMove={handleCardGlow}>
              <div className="bhc-visual">
                <div className="cascading-list" aria-hidden="true">
                  {CASCADING_ROWS.map((row) => (
                    <div className={`cascade-row offset-${row.offset}`} key={row.name}>
                      <span className="cr-avatar">{row.name.slice(0, 2)}</span>
                      <div className="cr-meta">
                        <strong>{row.name}</strong>
                        <small>{row.sub}</small>
                      </div>
                      <span className="cr-price">{row.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bhc-body">
                <span className="bento-num-tag">02 · WATCHLIST</span>
                <h3>Unified Market Watchlist</h3>
                <p>
                  Search instruments, filter NSE, BSE and MCX, sort by price movement,
                  and curate your watchlist from one compact market panel.
                </p>
                <div className="bhc-actions">
                  <button
                    type="button"
                    className="btn-dark-pill orange-tint"
                    onClick={() => focusWorkbench("watchlist")}
                  >
                    Open Interactive Watchlist
                  </button>
                  <button
                    type="button"
                    className="btn-dark-pill"
                    onClick={() => setSpecModuleId("watchlist")}
                  >
                    Spec
                  </button>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Right Card — 03. Technical Analysis */}
          <Reveal direction="up" delay={140}>
            <article className="glass-card bento-half-card" onMouseMove={handleCardGlow}>
              <div className="bhc-visual shield-stage">
                <div className="shield-toggles" aria-hidden="true">
                  <span className="st-pill">
                    <span className="st-icon">
                      <SlidersHorizontal size={11} />
                    </span>
                    EMA · VWAP
                  </span>
                  <span className="st-pill">
                    <span className="st-icon">
                      <Activity size={11} />
                    </span>
                    RSI · MACD
                  </span>
                </div>

                <div className="concentric-shield" aria-hidden="true">
                  <span className="cs-ring cs-ring-3" />
                  <span className="cs-ring cs-ring-2" />
                  <span className="cs-ring cs-ring-1" />
                  <span className="cs-core">
                    <ShieldCheck size={24} />
                  </span>
                </div>
              </div>

              <div className="bhc-body">
                <span className="bento-num-tag">03 · TECHNICAL ANALYSIS</span>
                <h3>Indicators &amp; Drawing Tools</h3>
                <p>
                  Layer EMA, VWAP, RSI and MACD studies, configure values and annotate
                  price action with trendlines, Fibonacci and range tools.
                </p>
                <div className="bhc-actions">
                  <button
                    type="button"
                    className="btn-dark-pill orange-tint"
                    onClick={() => focusWorkbench("indicators")}
                  >
                    Open Studies &amp; Drawings
                  </button>
                  <button
                    type="button"
                    className="btn-dark-pill"
                    onClick={() => setSpecModuleId("indicators")}
                  >
                    Spec
                  </button>
                </div>
              </div>
            </article>
          </Reveal>
        </div>

        {/* INTERACTIVE MODULE WORKBENCH (Live Watchlist, IndicatorPanel, WorkspaceControls) */}
        <Reveal direction="up" delay={120}>
          <article
            ref={workbenchRef}
            className="glass-card bento-workbench-card"
            onMouseMove={handleCardGlow}
          >
            <div className="bwc-header">
              <div>
                <span className="bento-num-tag">LIVE INTERACTIVE WORKBENCH</span>
                <h3>Explore Watchlist, Studies &amp; Workspace Command</h3>
              </div>

              <div className="bwc-tabs" role="tablist" aria-label="Interactive modules">
                <button
                  type="button"
                  role="tab"
                  aria-selected={workbenchTab === "watchlist"}
                  className={workbenchTab === "watchlist" ? "active" : ""}
                  onClick={() => setWorkbenchTab("watchlist")}
                >
                  02 · Market Watchlist
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workbenchTab === "indicators"}
                  className={workbenchTab === "indicators" ? "active" : ""}
                  onClick={() => setWorkbenchTab("indicators")}
                >
                  03 · Technical Analysis
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workbenchTab === "controls"}
                  className={workbenchTab === "controls" ? "active" : ""}
                  onClick={() => setWorkbenchTab("controls")}
                >
                  04 · Workspace Command
                </button>
              </div>

              <button
                type="button"
                className="btn-dark-pill"
                onClick={() => setSpecModuleId(workbenchTab)}
              >
                <Info size={13} /> Spec
              </button>
            </div>

            <div className="bwc-body" key={workbenchTab}>
              {workbenchTab === "watchlist" && (
                <MarketWatchlist
                  title="Market Watchlist"
                  onSelectInstrument={selectSymbol}
                />
              )}

              {workbenchTab === "indicators" && (
                <IndicatorPanel
                  key={analysisRevision}
                  symbol={workspace.symbol}
                  timeframe={workspace.timeframe}
                  overlays={overlays}
                  onOverlaysChange={setOverlays}
                />
              )}

              {workbenchTab === "controls" && (
                <WorkspaceControls
                  workspace={workspace}
                  canUndo={historyIndex > 0}
                  canRedo={historyIndex < history.length - 1}
                  onChange={(update) => updateWorkspace(update)}
                  onReset={resetWorkspace}
                  onUndo={undoWorkspace}
                  onRedo={redoWorkspace}
                  onShowWatchlist={() => setWorkbenchTab("watchlist")}
                  onShowIndicators={() => setWorkbenchTab("indicators")}
                  onApplyPreset={applyPreset}
                />
              )}
            </div>
          </article>
        </Reveal>

        <dialog
          ref={detailsDialogRef}
          className="premium-details-dialog"
          aria-labelledby="premium-details-title"
          onClose={() => setSpecModuleId(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="premium-details-head">
            <span className="premium-details-kicker">
              MODULE {specModule.num} · SPECIFICATION
            </span>
            <button
              type="button"
              className="premium-details-close"
              onClick={() => setSpecModuleId(null)}
              aria-label="Close feature details"
              autoFocus
            >
              <X size={16} />
            </button>
          </div>
          <h3 id="premium-details-title">{specModule.title}</h3>
          <p className="premium-details-description">{specModule.description}</p>
          <ul className="premium-details-list">
            {specModule.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
          <p className="premium-details-note">
            GoPocket workspace preview · Illustrative DEMO data only
          </p>
        </dialog>
      </div>
    </section>
  );
}
