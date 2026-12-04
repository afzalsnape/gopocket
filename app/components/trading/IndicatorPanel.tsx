"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  Crosshair,
  Minus,
  MoveUpRight,
  Ruler,
  Square,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { CandlestickChart } from "./CandlestickChart";
import {
  INDICATOR_OPTIONS,
  type IndicatorOverlay,
  type Timeframe,
} from "./ohlc-data";

type DrawingTool = "trendline" | "horizontal" | "vertical" | "rectangle" | "fibonacci" | "range" | "crosshair";

interface ChartPoint {
  x: number;
  y: number;
  time: number;
  price: number;
}

interface Drawing {
  id: number;
  tool: Exclude<DrawingTool, "crosshair">;
  points: ChartPoint[];
}

interface IndicatorPanelProps {
  symbol: string;
  timeframe: Timeframe;
  overlays: IndicatorOverlay[];
  onOverlaysChange: (overlays: IndicatorOverlay[]) => void;
}

const DRAWING_OPTIONS: {
  id: DrawingTool;
  label: string;
  icon: typeof MoveUpRight;
  cursor: string;
}[] = [
  { id: "trendline", label: "Trendline", icon: MoveUpRight, cursor: "crosshair" },
  { id: "horizontal", label: "Horizontal line", icon: Minus, cursor: "row-resize" },
  { id: "vertical", label: "Vertical line", icon: ArrowDownToLine, cursor: "col-resize" },
  { id: "rectangle", label: "Rectangle", icon: Square, cursor: "crosshair" },
  { id: "fibonacci", label: "Fibonacci retracement", icon: Activity, cursor: "crosshair" },
  { id: "range", label: "Price range", icon: Ruler, cursor: "crosshair" },
  { id: "crosshair", label: "Crosshair", icon: Crosshair, cursor: "crosshair" },
];

const ANALYSIS_PANES: string[] = [];

function isSubPaneIndicator(overlay: IndicatorOverlay) {
  return overlay.enabled && (overlay.type === "RSI" || overlay.type === "MACD" || overlay.type === "Volume");
}

export function IndicatorPanel({ symbol, timeframe, overlays, onOverlaysChange }: IndicatorPanelProps) {
  const [activeTool, setActiveTool] = useState<DrawingTool>("crosshair");
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [pendingPoints, setPendingPoints] = useState<ChartPoint[]>([]);
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string | null>(null);

  const subPanes = useMemo(() => {
    const panes = [...ANALYSIS_PANES];
    if (overlays.some((overlay) => overlay.enabled && (overlay.type === "RSI" || overlay.type === "MACD"))) {
      panes.push("study");
    }
    if (overlays.some((overlay) => overlay.enabled && overlay.type === "Volume")) {
      panes.push("volume");
    }
    return panes;
  }, [overlays]);

  const selectedIndicator = overlays.find((overlay) => overlay.id === selectedIndicatorId);
  const enabledCount = overlays.filter((overlay) => overlay.enabled).length;

  const toggleIndicator = (label: string) => {
    const option = INDICATOR_OPTIONS.find((item) => item.label === label);
    if (!option) return;
    const existing = overlays.find((overlay) => overlay.id === label);
    if (existing) {
      onOverlaysChange(overlays.filter((overlay) => overlay.id !== label));
      if (selectedIndicatorId === label) setSelectedIndicatorId(null);
      return;
    }
    const next: IndicatorOverlay = {
      id: label,
      type: option.type,
      params: { ...option.params },
      color: option.color,
      enabled: true,
    };
    onOverlaysChange([...overlays, next]);
    setSelectedIndicatorId(label);
  };

  const updateParameter = (name: string, value: number) => {
    onOverlaysChange(overlays.map((overlay) =>
      overlay.id === selectedIndicatorId
        ? { ...overlay, params: { ...overlay.params, [name]: value } }
        : overlay
    ));
  };

  const selectTool = (tool: DrawingTool) => {
    setActiveTool(tool);
    setPendingPoints([]);
  };

  const addChartPoint = (point: ChartPoint) => {
    if (activeTool === "crosshair") return;
    const isSinglePoint = activeTool === "horizontal" || activeTool === "vertical";
    if (isSinglePoint) {
      setDrawings((current) => [...current, { id: Date.now(), tool: activeTool, points: [point] }]);
      return;
    }
    if (pendingPoints.length === 0) {
      setPendingPoints([point]);
      return;
    }
    setDrawings((current) => [
      ...current,
      { id: Date.now(), tool: activeTool, points: [pendingPoints[0], point] },
    ]);
    setPendingPoints([]);
  };

  const undoDrawing = () => {
    if (pendingPoints.length) {
      setPendingPoints([]);
      return;
    }
    setDrawings((current) => current.slice(0, -1));
  };

  const changeOverlayColor = (color: string) => {
    onOverlaysChange(overlays.map((overlay) =>
      overlay.id === selectedIndicatorId ? { ...overlay, color } : overlay
    ));
  };

  const cursor = DRAWING_OPTIONS.find((tool) => tool.id === activeTool)?.cursor ?? "crosshair";

  return (
    <div className="gp-analysis">
      <section className="gp-analysis-card">
        <div className="gp-analysis-head">
          <div>
            <span className="gp-label">Technical indicators</span>
            <h5>Build your chart studies</h5>
          </div>
          <span className="gp-analysis-count">{enabledCount} enabled</span>
        </div>

        <div className="gp-indicator-list" role="group" aria-label="Available technical indicators">
          {INDICATOR_OPTIONS.map((option) => {
            const active = overlays.some((overlay) => overlay.id === option.label && overlay.enabled);
            return (
              <button
                type="button"
                key={option.label}
                className={`gp-indicator-chip ${active ? "active" : ""}`}
                onClick={() => toggleIndicator(option.label)}
                aria-pressed={active}
                title={`${active ? "Remove" : "Add"} ${option.label}`}
              >
                <span className="gp-indicator-dot" style={{ backgroundColor: active ? option.color : undefined }} />
                {option.label}
                {active && <span className="gp-indicator-remove" aria-hidden="true">×</span>}
              </button>
            );
          })}
        </div>

        {selectedIndicator && (
          <div className="gp-indicator-settings">
            <div className="gp-settings-title">
              <strong>{selectedIndicator.id} settings</strong>
              <button
                type="button"
                onClick={() => setSelectedIndicatorId(null)}
                aria-label="Close indicator settings"
              ><X size={14} /></button>
            </div>
            <div className="gp-settings-fields">
              {Object.entries(selectedIndicator.params).map(([name, value]) => (
                <label key={name}>
                  <span>{name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}</span>
                  <input
                    type="number"
                    min={1}
                    max={name === "period" ? 300 : 100}
                    step={name === "multiplier" || name === "stdDev" ? 0.1 : 1}
                    value={Number(value)}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      if (Number.isFinite(next) && next > 0) updateParameter(name, next);
                    }}
                  />
                </label>
              ))}
              <label>
                <span>Color</span>
                <input type="color" value={selectedIndicator.color ?? "#7629B7"} onChange={(event) => changeOverlayColor(event.target.value)} />
              </label>
              <button type="button" className="gp-remove-indicator" onClick={() => toggleIndicator(selectedIndicator.id)}>
                <Trash2 size={13} /> Remove
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="gp-analysis-card gp-drawing-card">
        <div className="gp-analysis-head">
          <div>
            <span className="gp-label">Drawing tools</span>
            <h5>Annotate price action</h5>
          </div>
          <div className="gp-drawing-actions">
            <button type="button" onClick={undoDrawing} disabled={!drawings.length && !pendingPoints.length} title="Undo last drawing">
              <Undo2 size={13} /> Undo
            </button>
            <button
              type="button"
              onClick={() => { setDrawings([]); setPendingPoints([]); }}
              disabled={!drawings.length && !pendingPoints.length}
              title="Clear drawings"
            >
              <Trash2 size={13} /> Clear
            </button>
          </div>
        </div>
        <div className="gp-drawing-toolbar" role="group" aria-label="Drawing tools">
          {DRAWING_OPTIONS.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={activeTool === id ? "active" : ""}
              onClick={() => selectTool(id)}
              aria-pressed={activeTool === id}
              title={label}
              aria-label={label}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <p className="gp-drawing-hint" aria-live="polite">
          {activeTool === "crosshair" ? "Crosshair selected · Choose a tool to annotate the chart." : pendingPoints.length ? "Select the second point on the chart." : `Select the chart to place a ${activeTool} annotation.`}
        </p>
        <div className="gp-analysis-chart">
          <CandlestickChart
            instrumentKey={symbol}
            timeframe={timeframe}
            overlays={overlays}
            subPanes={subPanes}
            selected
            isActive
            heightPx={340}
            cursor={cursor}
            onChartClick={addChartPoint}
          >
            <svg className="gp-drawing-layer" aria-hidden="true">
              {drawings.map((drawing) => {
                const [start, end] = drawing.points;
                if (!start) return null;
                if (drawing.tool === "horizontal") {
                  return <line key={drawing.id} x1={0} x2="100%" y1={start.y} y2={start.y} className="gp-drawing-line" />;
                }
                if (drawing.tool === "vertical") {
                  return <line key={drawing.id} x1={start.x} x2={start.x} y1={0} y2="100%" className="gp-drawing-line" />;
                }
                if (!end) return null;
                if (drawing.tool === "rectangle") {
                  return (
                    <rect
                      key={drawing.id}
                      x={Math.min(start.x, end.x)}
                      y={Math.min(start.y, end.y)}
                      width={Math.abs(end.x - start.x)}
                      height={Math.abs(end.y - start.y)}
                      className="gp-drawing-shape"
                    />
                  );
                }
                if (drawing.tool === "fibonacci") {
                  const ratios = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
                  return (
                    <g key={drawing.id}>
                      {ratios.map((ratio) => {
                        const y = start.y + (end.y - start.y) * ratio;
                        return <line key={ratio} x1={Math.min(start.x, end.x)} x2={Math.max(start.x, end.x)} y1={y} y2={y} className="gp-drawing-fib" />;
                      })}
                    </g>
                  );
                }
                if (drawing.tool === "range") {
                  const difference = end.price - start.price;
                  return (
                    <g key={drawing.id}>
                      <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} className="gp-drawing-line" />
                      <text x={end.x + 8} y={end.y - 8} className="gp-drawing-label">
                        {difference >= 0 ? "+" : ""}{difference.toFixed(2)}
                      </text>
                    </g>
                  );
                }
                return <line key={drawing.id} x1={start.x} y1={start.y} x2={end.x} y2={end.y} className="gp-drawing-line" />;
              })}
            </svg>
          </CandlestickChart>
        </div>
        <div className="gp-chart-legend">
          <span><i className="gp-legend-candle" /> OHLC · {symbol} · {timeframe}</span>
          <span>{enabledCount} indicators · {drawings.length} drawings</span>
        </div>
      </section>
    </div>
  );
}
