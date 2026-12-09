"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  createChart,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  type ChartOptions,
  type DeepPartial,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
  PriceLineSource,
  type Time,
} from "lightweight-charts";
import { ChartWatermark } from "./ChartWatermark";
import {
  generateCandles,
  ema,
  rsi,
  macd,
  bollinger,
  supertrend,
  vwap,
  formatPrice,
  type Candle,
  type InstrumentDef,
  type IndicatorOverlay,
  type Timeframe,
  instrumentByKey,
} from "./ohlc-data";

const PANE_VOLUME = "volume";
const PANE_STUDY = "study";

const CANDLE_UP = "#22C55E";
const CANDLE_DOWN = "#FF5A36";
const PURPLE = "#FF6A2B";
const GRID_COLOR = "#1E1E24";
const NO_SUBPANES: string[] = [];
type ChartTheme = "light" | "dark";

interface CandlestickChartProps {
  instrumentKey: string;
  timeframe: Timeframe;
  overlays: IndicatorOverlay[];
  theme?: ChartTheme;
  subPanes?: string[]; // "volume" | "study"
  selected?: boolean;
  isActive?: boolean;
  heightPx?: number;
  cursor?: string;
  crosshairEnabled?: boolean;
  disableResizeHandles?: boolean;
  readOnly?: boolean;
  syncTime?: number | null;
  onBarHover?: (candle: Candle | null) => void;
  onCrosshairTimeChange?: (time: number | null) => void;
  onChartClick?: (point: { x: number; y: number; time: number; price: number }) => void;
  onReady?: (api: {
    chart: IChartApi;
    timeScale: any;
    priceScale: any;
  }) => void;
  children?: React.ReactNode;
  className?: string;
}

function chartOptions(
  theme: ChartTheme,
  crosshairEnabled: boolean,
  disableResizeHandles: boolean,
  readOnly: boolean,
): DeepPartial<ChartOptions> {
  const dark = theme === "dark";
  return {
    autoSize: true,
    layout: {
      background: { type: ColorType.Solid, color: dark ? "#09090B" : "#111115" },
      textColor: dark ? "#A1A1AA" : "#A1A1AA",
      fontSize: 11,
      fontFamily: '"IBM Plex Mono", "Inter", system-ui, sans-serif',
      panes: { enableResize: !disableResizeHandles },
      attributionLogo: false,
    },
    grid: {
      vertLines: { visible: false },
      horzLines: { visible: true, color: dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.06)" },
    },
    crosshair: {
      mode: crosshairEnabled ? CrosshairMode.Normal : CrosshairMode.Hidden,
      vertLine: { visible: crosshairEnabled, color: "#FF6A2B", width: 1, style: 2 },
      horzLine: { visible: crosshairEnabled, color: "#FF6A2B", width: 1, style: 2 },
    },
    rightPriceScale: {
      borderVisible: true,
      borderColor: dark ? "#29283A" : undefined,
      scaleMargins: { top: 0.26, bottom: 0.14 },
      minimumWidth: 74,
    },
    leftPriceScale: { visible: false, scaleMargins: { top: 0.26, bottom: 0.14 } },
    timeScale: {
      borderVisible: true,
      borderColor: dark ? "#29283A" : undefined,
      timeVisible: true,
      secondsVisible: false,
      rightOffset: 16,
      barSpacing: 10,
      minBarSpacing: 4,
    },
    handleScale: readOnly ? false : { axisPressedMouseMove: !disableResizeHandles },
    handleScroll: readOnly ? false : { vertTouchDrag: false, horzTouchDrag: false },
    localization: { priceFormatter: (p: number) => formatPrice(p, 2) },
  };
}

export function CandlestickChart({
  instrumentKey,
  timeframe,
  overlays,
  theme = "dark",
  subPanes = NO_SUBPANES,
  selected = false,
  isActive = false,
  heightPx = 300,
  syncTime = null,
  crosshairEnabled = true,
  disableResizeHandles = false,
  readOnly = false,
  onBarHover,
  onCrosshairTimeChange,
  onChartClick,
  onReady,
  cursor,
  children,
  className,
}: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const paneRefs = useRef<Map<string, any>>(new Map());
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const lineSeriesRefs = useRef<Map<string, ISeriesApi<"Line">>>(new Map());
  const lastBarRef = useRef<Candle | null>(null);
  const crosshairHandlerRef = useRef<((param: MouseEventParams<Time>) => void) | null>(null);
  const onChartClickRef = useRef(onChartClick);
  onChartClickRef.current = onChartClick;
  const onCrosshairTimeChangeRef = useRef(onCrosshairTimeChange);
  onCrosshairTimeChangeRef.current = onCrosshairTimeChange;
  const randomRef = useRef<(() => number) | null>(null);
  if (!randomRef.current) randomRef.current = createSeededRandom(87);

  const instrument = instrumentByKey(instrumentKey);
  const candles = useMemo(
    () => (instrument ? generateCandles(instrument, timeframe) : []),
    [instrumentKey, timeframe]
  );
  const closes = useMemo(() => candles.map((c) => c.close), [candles]);
  const dec = instrument?.decimals ?? 2;

  const overlaysByType = useMemo(() => {
    const map = new Map<string, IndicatorOverlay>();
    for (const o of overlays) map.set(o.type, o);
    return map;
  }, [overlays]);

  const ema9 = useMemo(() => ema(closes, 9), [closes]);
  const ema20 = useMemo(() => ema(closes, 20), [closes]);
  const ema50 = useMemo(() => ema(closes, 50), [closes]);
  const rsi14 = useMemo(() => rsi(closes, 14), [closes]);
  const macdRes = useMemo(() => macd(closes), [closes]);
  const bb = useMemo(() => bollinger(closes, 20, 2), [closes]);
  const st = useMemo(() => supertrend(candles, 10, 3), [candles]);
  const vwapRes = useMemo(() => vwap(candles), [candles]);

  // ----- chart creation -----
  useEffect(() => {
    const container = containerRef.current;
    if (!container || chartRef.current) return;

    const chart = createChart(
      container,
      chartOptions(theme, crosshairEnabled, disableResizeHandles, readOnly)
    );
    chartRef.current = chart;

    const panes = chart.panes();
    const pricePane = panes[0];
    let volumePane: any = pricePane;
    let studyPane: any = null;

    if (subPanes.includes(PANE_STUDY)) {
      studyPane = chart.addPane();
    }
    if (subPanes.includes(PANE_VOLUME)) {
      volumePane = chart.addPane();
    }

    paneRefs.current.set("price", pricePane);
    paneRefs.current.set(PANE_STUDY, studyPane ?? pricePane);
    paneRefs.current.set(PANE_VOLUME, volumePane);

    const candleSeries = chart.addSeries(
      CandlestickSeries,
      {
        upColor: CANDLE_UP,
        downColor: CANDLE_DOWN,
        wickUpColor: CANDLE_UP,
        wickDownColor: CANDLE_DOWN,
        borderVisible: false,
        priceLineVisible: true,
        priceLineColor: PURPLE,
        priceLineWidth: 1,
        priceLineStyle: 2,
        priceLineSource: PriceLineSource.LastBar,
      },
      0,
    );
    candleSeriesRef.current = candleSeries;
    candleSeries.setData(candles as any);
    lastBarRef.current = candles[candles.length - 1] ?? null;

    if (subPanes.includes(PANE_VOLUME)) {
      const volumeSeries = chart.addSeries(
        HistogramSeries,
        {
          color: "#949BB3",
          priceFormat: { type: "volume" },
          priceScaleId: "volume",
        },
        chart.panes().indexOf(volumePane),
      );
      volumeSeriesRef.current = volumeSeries;
      chart.priceScale("volume", chart.panes().indexOf(volumePane)).applyOptions({ visible: false });
      volumeSeries.setData(
        candles.map((c) => ({ time: c.time, value: c.volume, color: c.close >= c.open ? CANDLE_UP : CANDLE_DOWN })) as any
      );
    }

    if (crosshairEnabled) {
      crosshairHandlerRef.current = (param: MouseEventParams<Time>) => {
        const tooltip = tooltipRef.current;
        if (!tooltip) return;
        if (param.time == null || !param.point) {
          tooltip.style.opacity = "0";
          onBarHover?.(null);
          onCrosshairTimeChangeRef.current?.(null);
          return;
        }
        const timeValue = param.time as unknown as number;
        onCrosshairTimeChangeRef.current?.(timeValue);
        let idx = -1;
        for (let i = 0; i < candles.length; i++) {
          if (candles[i].time <= timeValue) idx = i;
          else break;
        }
        const bar = idx >= 0 ? candles[idx] : null;
        onBarHover?.(bar ?? null);
        if (!bar) {
          tooltip.style.opacity = "0";
          return;
        }
        const up = bar.close >= bar.open;
        tooltip.innerHTML = `
          <div class="gp-tt-title">${formatTime(bar.time)}</div>
          <div class="gp-tt-row"><span class="gp-tt-label">O</span><b>${formatPrice(bar.open, dec)}</b></div>
          <div class="gp-tt-row"><span class="gp-tt-label">H</span><b>${formatPrice(bar.high, dec)}</b></div>
          <div class="gp-tt-row"><span class="gp-tt-label">L</span><b>${formatPrice(bar.low, dec)}</b></div>
          <div class="gp-tt-row"><span class="gp-tt-label">C</span><b style="color:${up ? CANDLE_UP : CANDLE_DOWN}">${formatPrice(bar.close, dec)}</b></div>
          <div class="gp-tt-row"><span class="gp-tt-label">V</span><b>${bar.volume.toLocaleString()}</b></div>
        `;
        const rect = container.getBoundingClientRect();
        const x = Math.min(Math.max(param.point.x + 10, 8), rect.width - 132);
        const y = Math.max(param.point.y - 130, 6);
        tooltip.style.left = `${x}px`;
        tooltip.style.top = `${y}px`;
        tooltip.style.opacity = "1";
      };
      chart.subscribeCrosshairMove(crosshairHandlerRef.current);
    } else {
      crosshairHandlerRef.current = null;
    }

    const onContainerClick = (e: MouseEvent) => {
      const handleChartClick = onChartClickRef.current;
      if (!handleChartClick) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const time = chart.timeScale().coordinateToTime(x);
      const price = candleSeries.coordinateToPrice(y);
      if (time == null || price == null) return;
      handleChartClick({ x, y, time: time as unknown as number, price: Number(price) });
    };
    container.addEventListener("click", onContainerClick);

    if (typeof onReady === "function") {
      onReady({
        chart,
        timeScale: chart.timeScale(),
        priceScale: chart.priceScale("right"),
      });
    }

    const rebalancePanes = () => {
      const height = container.clientHeight;
      let priceH: number, studyH: number, volumeH: number;
      const hasStudy = subPanes.includes(PANE_STUDY);
      const hasVolume = subPanes.includes(PANE_VOLUME);
      if (hasStudy && hasVolume) { priceH = height * 0.5; studyH = height * 0.26; volumeH = height * 0.24; }
      else if (hasStudy) { priceH = height * 0.8; studyH = height * 0.2; volumeH = 0; }
      else if (hasVolume) { priceH = height * 0.76; volumeH = height * 0.24; studyH = 0; }
      else { priceH = height; studyH = 0; volumeH = 0; }
      pricePane.setHeight(Math.round(priceH));
      if (studyPane) studyPane.setHeight(Math.round(studyH));
      if (hasVolume) volumePane.setHeight(Math.round(volumeH));
    };

    rebalancePanes();
    const ro = new ResizeObserver(rebalancePanes);
    ro.observe(container);

    return () => {
      container.removeEventListener("click", onContainerClick);
      ro.disconnect();
      if (crosshairHandlerRef.current) chart.unsubscribeCrosshairMove(crosshairHandlerRef.current);
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
      lineSeriesRefs.current.clear();
      paneRefs.current.clear();
    };
  }, [instrumentKey, timeframe, subPanes, theme, crosshairEnabled, disableResizeHandles, readOnly]);

  useEffect(() => {
    const chart = chartRef.current;
    const series = candleSeriesRef.current;
    if (!chart || !series) return;
    if (!crosshairEnabled || syncTime == null) {
      chart.clearCrosshairPosition();
      return;
    }

    const matchingCandle = candles.reduce<Candle | null>((nearest, candle) => {
      if (!nearest || Math.abs(candle.time - syncTime) < Math.abs(nearest.time - syncTime)) {
        return candle;
      }
      return nearest;
    }, null);
    if (matchingCandle) {
      chart.setCrosshairPosition(matchingCandle.close, matchingCandle.time as Time, series);
    }
  }, [syncTime, candles, crosshairEnabled]);

  // ----- low-frequency demo price animation (not a market data feed) -----
  useEffect(() => {
    if (!isActive || !instrument) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const updateDemoCandle = () => {
      if (document.visibilityState !== "visible") return;
      const series = candleSeriesRef.current;
      const bar = lastBarRef.current;
      if (!series || !bar || !randomRef.current) return;

      const drift = (randomRef.current() - 0.48) * 0.00035;
      const close = Math.max(bar.close * (1 + drift), bar.low * 1.0001);
      const high = Math.max(bar.high, close);
      const low = Math.min(bar.low, close);
      const volume = Math.max(1, bar.volume + Math.floor(randomRef.current() * 5));
      const updatedBar = { ...bar, high, low, close, volume };

      series.update(updatedBar as any, false);
      volumeSeriesRef.current?.update({
        time: updatedBar.time,
        value: volume,
        color: close >= bar.open ? CANDLE_UP : CANDLE_DOWN,
      } as any, false);
      lastBarRef.current = updatedBar;
    };

    const intervalId = window.setInterval(updateDemoCandle, 1400);
    return () => window.clearInterval(intervalId);
  }, [isActive, instrumentKey, timeframe]);

  // ----- overlays -----
  useEffect(() => {
    const chart = chartRef.current;
    const candleSeries = candleSeriesRef.current;
    if (!chart || !candleSeries) return;

    const getPaneIndex = (paneKey: string) => {
      const panes = chart.panes();
      if (paneKey === PANE_STUDY) return panes.findIndex((p) => p === paneRefs.current.get(PANE_STUDY));
      return 0;
    };

    const helpers: Record<string, { data: (number | null)[]; color: string; pane: "price" | "study" }> = {};

    const addHelper = (id: string, data: (number | null)[], color: string, pane: "price" | "study") => {
      helpers[id] = { data, color, pane };
    };

    const getOrCreateLine = (id: string, color: string, paneIndex: number, chart: IChartApi) => {
      let series = lineSeriesRefs.current.get(id);
      if (!series) {
        series = chart.addSeries(
          LineSeries,
          {
            color,
            lineWidth: 1,
            crosshairMarkerVisible: false,
            lastValueVisible: true,
            priceLineVisible: false,
          },
          paneIndex,
        );
        lineSeriesRefs.current.set(id, series);
      }
      series.applyOptions({ color });
      return series;
    };

    for (const overlay of overlays.filter((item) => item.type === "EMA" && item.enabled)) {
      const period = Number(overlay.params.period ?? 20);
      const data =
        period === 9 ? ema9 : period === 20 ? ema20 : period === 50 ? ema50 : ema(closes, period);
      addHelper(`ema-${period}`, data, String(overlay.color ?? PURPLE), "price");
    }
    if (overlaysByType.get("SMA")?.enabled) {
      const period = Number(overlaysByType.get("SMA")!.params.period ?? 20);
      addHelper(`sma-${period}`, smaArray(closes, period), String(overlaysByType.get("SMA")!.color ?? "#F28C28"), "price");
    }
    if (overlaysByType.get("VWAP")?.enabled) {
      addHelper("vwap", vwapRes, String(overlaysByType.get("VWAP")!.color ?? "#63209C"), "price");
    }
    if (overlaysByType.get("BB")?.enabled) {
      const p = overlaysByType.get("BB")!.params;
      const bands = bollinger(closes, Number(p.period ?? 20), Number(p.stdDev ?? 2));
      addHelper("bb-upper", bands.upper, String(overlaysByType.get("BB")!.color ?? "#C4B5FD"), "price");
      addHelper("bb-lower", bands.lower, String(overlaysByType.get("BB")!.color ?? "#C4B5FD"), "price");
    }
    if (overlaysByType.get("Supertrend")?.enabled) {
      const p = overlaysByType.get("Supertrend")!.params;
      addHelper(
        "supertrend",
        supertrend(candles, Number(p.period ?? 10), Number(p.multiplier ?? 3)),
        String(overlaysByType.get("Supertrend")!.color ?? "#16A36A"),
        "price"
      );
    }

    const activeIds = new Set(Object.keys(helpers));
    for (const [id, series] of lineSeriesRefs.current.entries()) {
      if (!activeIds.has(id)) series.applyOptions({ visible: false });
    }

    for (const [id, h] of Object.entries(helpers)) {
      let series = lineSeriesRefs.current.get(id);
      if (!series) {
        series = chart.addSeries(
          LineSeries,
          {
            color: h.color,
            lineWidth: 2,
            crosshairMarkerVisible: false,
            lastValueVisible: true,
            priceLineVisible: false,
          },
          h.pane === "study" ? getPaneIndex(PANE_STUDY) : 0,
        );
        lineSeriesRefs.current.set(id, series);
      }
      series.applyOptions({ color: h.color, visible: true });
      series.setData(
        h.data
          .map((v, i) => (v == null || Number.isNaN(v) ? null : ({ time: candles[i].time, value: v } as any)))
          .filter((d): d is { time: number; value: number } => d != null) as any
      );
    }

    // RSI / MACD on study pane
    const rsiEnabled = overlaysByType.get("RSI")?.enabled;
    const macdEnabled = overlaysByType.get("MACD")?.enabled;
    const studyPaneIndex = subPanes.includes(PANE_STUDY) ? getPaneIndex(PANE_STUDY) : 0;

    if (rsiEnabled) {
      const p = overlaysByType.get("RSI")!.params;
      const rsiData = rsi(closes, Number(p.period ?? 14));
      const ref70 = candles.map((_, i) => ({ time: candles[i].time, value: 70 } as any));
      const ref30 = candles.map((_, i) => ({ time: candles[i].time, value: 30 } as any));
      const rsiSeries = getOrCreateLine("study-rsi", "#6366F1", studyPaneIndex, chart);
      const refHi = getOrCreateLine("rsi-ref-70", "#9CA3AF", studyPaneIndex, chart);
      const refLo = getOrCreateLine("rsi-ref-30", "#9CA3AF", studyPaneIndex, chart);
      rsiSeries.applyOptions({ visible: true, lineWidth: 1 });
      rsiSeries.setData(
        rsiData
          .map((v, i) => (v == null ? null : ({ time: candles[i].time, value: v } as any)))
          .filter((d): d is { time: number; value: number } => d != null) as any
      );
      refHi.applyOptions({ visible: true, lineWidth: 1, lineStyle: LineStyle.Dashed });
      refHi.setData(ref70);
      refLo.applyOptions({ visible: true, lineWidth: 1, lineStyle: LineStyle.Dashed });
      refLo.setData(ref30);
    } else {
      lineSeriesRefs.current.get("study-rsi")?.applyOptions({ visible: false });
      lineSeriesRefs.current.get("rsi-ref-70")?.applyOptions({ visible: false });
      lineSeriesRefs.current.get("rsi-ref-30")?.applyOptions({ visible: false });
    }

    if (macdEnabled) {
      const p = overlaysByType.get("MACD")!.params;
      const macdData = macd(closes, { fast: Number(p.fast ?? 12), slow: Number(p.slow ?? 26), signal: Number(p.signal ?? 9) });
      const macdSeries = getOrCreateLine("study-macd", PURPLE, studyPaneIndex, chart);
      const sigSeries = getOrCreateLine("study-signal", "#F28C28", studyPaneIndex, chart);
      macdSeries.applyOptions({ visible: true, lineWidth: 1 });
      macdSeries.setData(
        macdData.macd
          .map((v, i) => (v == null ? null : ({ time: candles[i].time, value: v } as any)))
          .filter((d): d is { time: number; value: number } => d != null) as any
      );
      sigSeries.applyOptions({ visible: true, lineWidth: 1 });
      sigSeries.setData(
        macdData.signal
          .map((v, i) => (v == null ? null : ({ time: candles[i].time, value: v } as any)))
          .filter((d): d is { time: number; value: number } => d != null) as any
      );
    } else {
      lineSeriesRefs.current.get("study-macd")?.applyOptions({ visible: false });
      lineSeriesRefs.current.get("study-signal")?.applyOptions({ visible: false });
    }
  }, [overlays, closes, candles, subPanes]);

  const formatTime = (t: number) => {
    const d = new Date(t * 1000);
    if (timeframe === "1D" || timeframe === "1W" || timeframe === "1M") {
      return d.toLocaleDateString([], { month: "short", day: "2-digit", year: "numeric" });
    }
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  function smaArray(values: number[], period: number): (number | null)[] {
    const out: (number | null)[] = values.map(() => null);
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      sum += values[i];
      if (i >= period) sum -= values[i - period];
      if (i >= period - 1) out[i] = sum / period;
    }
    return out;
  }

  const containerStyle: React.CSSProperties = {
    boxSizing: "border-box",
    width: "100%",
    minWidth: 0,
    maxWidth: "100%",
    height: heightPx,
    minHeight: Math.min(200, heightPx),
    position: "relative",
    borderRadius: 10,
    overflow: "hidden",
    border: selected
      ? `2px solid ${PURPLE}`
      : `1px solid ${theme === "dark" ? "#29283A" : "#E4E7EC"}`,
    boxShadow: selected
      ? `0 0 0 4px rgba(118, 41, 183, 0.18), 0 18px 36px rgba(0,0,0,0.07)`
      : theme === "dark" ? "0 8px 26px rgba(0,0,0,0.22)" : "0 1px 3px rgba(0,0,0,0.05)",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    background: theme === "dark" ? "#11111F" : "#ffffff",
    cursor: cursor ?? "crosshair",
  };

  return (
    <div className={className} style={containerStyle} ref={containerRef}>
      <div ref={tooltipRef} className="gp-tooltip" aria-hidden="true" />
      <div className="gp-chart-overlay" aria-hidden="true">
        {children}
        <ChartWatermark />
      </div>
    </div>
  );
}

function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}
