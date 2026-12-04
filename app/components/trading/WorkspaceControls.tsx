"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookmarkPlus,
  ChevronRight,
  Clock3,
  Maximize2,
  RotateCcw,
  Redo2,
  Settings2,
  Undo2,
} from "lucide-react";
import {
  INSTRUMENTS,
  TIMEFRAMES,
  type Timeframe,
} from "./ohlc-data";
import type { ChartLayout } from "./ChartGrid";

export type MarketSegment = "NSE" | "BSE" | "MCX";

export interface WorkspaceState {
  segment: MarketSegment;
  symbol: string;
  timeframe: Timeframe;
  layout: ChartLayout;
  sync: boolean;
}

interface SavedWorkspace {
  id: string;
  label: string;
  workspace: WorkspaceState;
}

interface WorkspaceControlsProps {
  workspace: WorkspaceState;
  canUndo: boolean;
  canRedo: boolean;
  onChange: (update: Partial<WorkspaceState>) => void;
  onReset: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onShowWatchlist: () => void;
  onShowIndicators: () => void;
  onApplyPreset: (workspace: WorkspaceState) => void;
}

const STORAGE_KEY = "gopocket-workspace-presets-v1";

const PRESETS: { label: string; caption: string; workspace: WorkspaceState }[] = [
  {
    label: "Index overview",
    caption: "4 charts · NSE",
    workspace: { segment: "NSE", symbol: "NIFTY50", timeframe: "5m", layout: "4x", sync: true },
  },
  {
    label: "Banking focus",
    caption: "Single chart · 15m",
    workspace: { segment: "NSE", symbol: "BANKNIFTY", timeframe: "15m", layout: "1x", sync: false },
  },
  {
    label: "BSE session",
    caption: "SENSEX · Daily",
    workspace: { segment: "BSE", symbol: "SENSEX", timeframe: "1D", layout: "1x", sync: true },
  },
];

function isWorkspaceState(value: unknown): value is WorkspaceState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<WorkspaceState>;
  return (
    (candidate.segment === "NSE" || candidate.segment === "BSE" || candidate.segment === "MCX") &&
    typeof candidate.symbol === "string" &&
    TIMEFRAMES.some((item) => item.id === candidate.timeframe) &&
    (candidate.layout === "4x" || candidate.layout === "2x" || candidate.layout === "1x") &&
    typeof candidate.sync === "boolean"
  );
}

function isSavedWorkspace(value: unknown): value is SavedWorkspace {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<SavedWorkspace>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.label === "string" &&
    isWorkspaceState(candidate.workspace)
  );
}

export function WorkspaceControls({
  workspace,
  canUndo,
  canRedo,
  onChange,
  onReset,
  onUndo,
  onRedo,
  onShowWatchlist,
  onShowIndicators,
  onApplyPreset,
}: WorkspaceControlsProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [saved, setSaved] = useState<SavedWorkspace[]>([]);
  const [message, setMessage] = useState("");

  const segmentInstruments = INSTRUMENTS.filter((item) => item.exchange === workspace.segment);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed) || !parsed.every(isSavedWorkspace)) {
        setMessage("Saved workspace data could not be read.");
        return;
      }
      setSaved(parsed);
    } catch (error) {
      setMessage(error instanceof Error ? `Could not load saved workspaces: ${error.message}` : "Could not load saved workspaces.");
    }
  }, []);

  useEffect(() => {
    const updateFullscreen = () => setFullscreen(document.fullscreenElement === panelRef.current);
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => document.removeEventListener("fullscreenchange", updateFullscreen);
  }, []);

  const persist = (items: SavedWorkspace[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setSaved(items);
      setMessage("Workspace saved on this device.");
    } catch (error) {
      setMessage(error instanceof Error ? `Could not save workspace: ${error.message}` : "Could not save workspace.");
    }
  };

  const saveWorkspace = () => {
    const label = `${workspace.segment} · ${workspace.symbol} · ${workspace.timeframe}`;
    const next = [
      { id: `${Date.now()}`, label, workspace: { ...workspace } },
      ...saved.filter((item) => item.label !== label),
    ].slice(0, 5);
    persist(next);
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await panelRef.current?.requestFullscreen();
      }
    } catch (error) {
      setMessage(error instanceof Error ? `Fullscreen unavailable: ${error.message}` : "Fullscreen is unavailable in this browser.");
    }
  };

  const changeSegment = (segment: MarketSegment) => {
    const firstInstrument = INSTRUMENTS.find((item) => item.exchange === segment);
    onChange({
      segment,
      ...(firstInstrument ? { symbol: firstInstrument.key } : {}),
    });
  };

  return (
    <div className="gp-workspace-controls" ref={panelRef}>
      <div className="gp-control-topline">
        <div className="gp-account-demo">
          <span className="gp-demo-chip"><span className="gp-status-dot" /> DEMO ACCOUNT</span>
          <span className="gp-balance-label">Available balance</span>
          <strong>₹ 2,50,000.00</strong>
          <small>Illustrative preview balance</small>
        </div>
        <div className="gp-control-actions">
          <button type="button" className="gp-action-btn" onClick={onUndo} disabled={!canUndo} title="Undo">
            <Undo2 size={14} /><span>Undo</span>
          </button>
          <button type="button" className="gp-action-btn" onClick={onRedo} disabled={!canRedo} title="Redo">
            <Redo2 size={14} /><span>Redo</span>
          </button>
          <button type="button" className="gp-action-btn" onClick={toggleFullscreen} title={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
            <Maximize2 size={14} /><span>{fullscreen ? "Exit" : "Fullscreen"}</span>
          </button>
          <button type="button" className="gp-action-btn" onClick={() => setQuickSettingsOpen((open) => !open)} aria-expanded={quickSettingsOpen}>
            <Settings2 size={14} /><span>Quick settings</span>
          </button>
        </div>
      </div>

      <div className="gp-control-card">
        <div className="gp-control-card-head">
          <div>
            <span className="gp-label">Workspace controls</span>
            <h5>Configure your market view</h5>
          </div>
          <span className="gp-market-status"><span className="gp-status-dot" /> DEMO DATA</span>
        </div>

        <div className="gp-segment-control" role="group" aria-label="Market segment">
          {(["NSE", "BSE", "MCX"] as MarketSegment[]).map((segment) => (
            <button
              key={segment}
              type="button"
              className={workspace.segment === segment ? "active" : ""}
              onClick={() => changeSegment(segment)}
              aria-pressed={workspace.segment === segment}
            >
              {segment}
            </button>
          ))}
        </div>

        <div className="gp-control-fields">
          <label>
            <span>Symbol</span>
            <select
              value={segmentInstruments.some((item) => item.key === workspace.symbol) ? workspace.symbol : ""}
              disabled={segmentInstruments.length === 0}
              onChange={(event) => onChange({ symbol: event.target.value })}
            >
              {segmentInstruments.length === 0
                ? <option value="">No demo symbols for {workspace.segment}</option>
                : segmentInstruments.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </label>
          <label>
            <span>Timeframe</span>
            <select
              value={workspace.timeframe}
              onChange={(event) => onChange({ timeframe: event.target.value as Timeframe })}
            >
              {TIMEFRAMES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <label>
            <span>Chart layout</span>
            <select
              value={workspace.layout}
              onChange={(event) => onChange({ layout: event.target.value as ChartLayout })}
            >
              <option value="4x">4× Grid</option>
              <option value="2x">2× Split</option>
              <option value="1x">1× Focus</option>
            </select>
          </label>
        </div>

        {workspace.segment === "MCX" && (
          <p className="gp-control-note">MCX is available as a segment option; no MCX demo instruments are included in this preview.</p>
        )}

        {quickSettingsOpen && (
          <div className="gp-quick-settings">
            <label>
              <input
                type="checkbox"
                checked={workspace.sync}
                onChange={(event) => onChange({ sync: event.target.checked })}
              />
              Synchronize chart crosshairs
            </label>
            <button type="button" onClick={onShowWatchlist}>Open watchlist <ChevronRight size={13} /></button>
            <button type="button" onClick={onShowIndicators}>Indicator settings <ChevronRight size={13} /></button>
          </div>
        )}

        <div className="gp-control-footer">
          <button type="button" className="gp-save-btn" onClick={saveWorkspace}>
            <BookmarkPlus size={14} /> Save workspace
          </button>
          <button type="button" className="gp-reset-btn" onClick={onReset}>
            <RotateCcw size={13} /> Reset
          </button>
          <span className="gp-time-label"><Clock3 size={12} /> Layouts stay on this device</span>
        </div>
      </div>

      <div className="gp-preset-section">
        <div className="gp-preset-heading">
          <span className="gp-label">Workspace presets</span>
          <span>Choose a starting view</span>
        </div>
        <div className="gp-preset-cards">
          {PRESETS.map((preset) => (
            <button key={preset.label} type="button" className="gp-preset-card" onClick={() => onApplyPreset(preset.workspace)}>
              <strong>{preset.label}</strong>
              <span>{preset.caption}</span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
      </div>

      {saved.length > 0 && (
        <div className="gp-saved-section">
          <span className="gp-label">Saved workspaces</span>
          {saved.map((item) => (
            <div className="gp-saved-row" key={item.id}>
              <button type="button" onClick={() => onApplyPreset(item.workspace)}>{item.label}</button>
              <button
                type="button"
                aria-label={`Remove saved workspace ${item.label}`}
                onClick={() => persist(saved.filter((savedItem) => savedItem.id !== item.id))}
              >Remove</button>
            </div>
          ))}
        </div>
      )}

      <p className="gp-control-message" aria-live="polite">{message}</p>
    </div>
  );
}
