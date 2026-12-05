"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CandlestickChart as CandlestickIcon,
  ChevronDown,
  CircleDollarSign,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { CandlestickChart } from "./trading/CandlestickChart";
import { ChartWatermark } from "./trading/ChartWatermark";
import {
  INSTRUMENTS,
  TIMEFRAMES,
  formatPrice,
  generateCandles,
  instrumentByKey,
  watchlistSnapshot,
  type IndicatorOverlay,
  type Timeframe,
} from "./trading/ohlc-data";
import { MarketWatchlist } from "./watchlist/MarketWatchlist";
import {
  COMMODITY_CONTRACTS,
  EQUITY_DETAILS,
  EQUITY_MOVERS,
  FUTURES_EXPIRIES,
} from "./market-segments-data";

export const MARKET_SEGMENTS = [
  { id: "equity", label: "Equity", code: "NSE · BSE", icon: TrendingUp },
  { id: "fno", label: "Futures & Options", code: "NFO · BFO", icon: CandlestickIcon },
  { id: "commodities", label: "Commodities", code: "MCX", icon: CircleDollarSign },
] as const;

export type MarketSegmentId = (typeof MARKET_SEGMENTS)[number]["id"];

interface MarketSegmentTabsProps {
  activeId: MarketSegmentId;
  onChange: (id: MarketSegmentId) => void;
}

export function MarketSegmentTabs({ activeId, onChange }: MarketSegmentTabsProps) {
  return (
    <div className="switchboard-tabs market-segment-tabs" role="tablist" aria-label="GoPocket market segments">
      {MARKET_SEGMENTS.map(({ id, label, code, icon: Icon }, index) => {
        const active = activeId === id;
        return (
          <button
            key={id}
            id={`market-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="market-segment-panel"
            tabIndex={active ? 0 : -1}
            className={`switch-tab ${active ? "active" : ""}`}
            onClick={() => onChange(id)}
          >
            <span className="switch-tab-num">0{index + 1}</span>
            <span className="switch-tab-icon"><Icon size={18} /></span>
            <span className="switch-tab-meta">
              <strong>{label}</strong>
              <small>{code}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
interface MarketSegmentDashboardProps {
  activeId: MarketSegmentId;
  terminalUrl: string;
}

export function MarketSegmentDashboard({ activeId, terminalUrl }: MarketSegmentDashboardProps) {
  const dashboard = {
    equity: <EquityDashboard />,
    fno: <DerivativesDashboard />,
    commodities: <CommodityDashboard />,
  }[activeId];

  return (
    <div
      id="market-segment-panel"
      className="market-terminal-panel"
      role="tabpanel"
      aria-labelledby={`market-tab-${activeId}`}
      key={activeId}
    >
      <div className="market-terminal-topline">
        <span className="market-data-badge"><span /> Illustrative data – not live market quotes</span>
        <div className="market-terminal-actions">
          <span className="market-terminal-caption">GoPocket market workspace <span>·</span> DEMO</span>
          <a href={terminalUrl} className="ms-launch-terminal">Launch Terminal <ArrowUpRight size={14} /></a>
        </div>
      </div>
      {dashboard}
    </div>
  );
}

const CHART_TIMEFRAMES: Timeframe[] = ["1m", "5m", "15m", "30m", "1H", "1D", "1W", "1M"];
const VOLUME_PANE = ["volume"];
const MARKET_OVERLAYS: IndicatorOverlay[] = [
  { id: "EMA 9", type: "EMA", params: { period: 9 }, color: "#A56AF2", enabled: true },
  { id: "EMA 20", type: "EMA", params: { period: 20 }, color: "#7629B7", enabled: true },
  { id: "EMA 50", type: "EMA", params: { period: 50 }, color: "#B894E8", enabled: true },
  { id: "VWAP", type: "VWAP", params: {}, color: "#F28C28", enabled: true },
];

function formatCurrency(value: number, decimals = 2) {
  return `₹${formatPrice(value, decimals)}`;
}

function formatChange(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function MarketStatistics({ items }: { items: { label: string; value: string; note?: string; tone?: string }[] }) {
  return (
    <div className="ms-stat-grid">
      {items.map((item) => (
        <div className="ms-stat-card" key={item.label}>
          <span>{item.label}</span>
          <strong className={item.tone ?? ""}>{item.value}</strong>
          {item.note && <small>{item.note}</small>}
        </div>
      ))}
    </div>
  );
}

function SegmentTimeframes({
  value,
  onChange,
}: {
  value: Timeframe;
  onChange: (value: Timeframe) => void;
}) {
  return (
    <div className="ms-timeframes" role="group" aria-label="Chart timeframe">
      {CHART_TIMEFRAMES.map((timeframe) => (
        <button
          key={timeframe}
          type="button"
          className={value === timeframe ? "active" : ""}
          aria-pressed={value === timeframe}
          onClick={() => onChange(timeframe)}
        >
          {timeframe}
        </button>
      ))}
    </div>
  );
}

function ChartIndicatorLegend({ commodity = false }: { commodity?: boolean }) {
  return (
    <div className="ms-chart-legend">
      {[
        ["EMA 9", commodity ? "#F28C28" : "#A56AF2"],
        ["EMA 20", "#7629B7"],
        ["EMA 50", "#B894E8"],
        ["VWAP", commodity ? "#FFC15E" : "#F28C28"],
      ].map(([label, color]) => (
        <span key={label}><i style={{ backgroundColor: color }} />{label}</span>
      ))}
    </div>
  );
}

const EQUITY_KEYS: Record<"NSE" | "BSE", string[]> = {
  NSE: ["RELIANCE", "HDFCBANK", "ICICIBANK", "TCS", "INFY", "NIFTY50"],
  BSE: ["SENSEX"],
};

function EquityDashboard() {
  const [exchange, setExchange] = useState<"NSE" | "BSE">("NSE");
  const [symbol, setSymbol] = useState("RELIANCE");
  const [timeframe, setTimeframe] = useState<Timeframe>("5m");
  const availableKeys = EQUITY_KEYS[exchange];
  const selectedKey = availableKeys.includes(symbol) ? symbol : availableKeys[0];
  const instrument = instrumentByKey(selectedKey) ?? INSTRUMENTS[0];
  const snapshot = watchlistSnapshot(instrument);
  const details = EQUITY_DETAILS[selectedKey] ?? EQUITY_DETAILS.NIFTY50;
  const positive = snapshot.percent >= 0;
  const equityInstruments = INSTRUMENTS.filter((item) => item.exchange === exchange && EQUITY_KEYS[exchange].includes(item.key));

  return (
    <div className="ms-layout ms-equity-layout">
      <aside className="ms-sidebar">
        <section className="ms-panel ms-instrument-panel">
          <div className="ms-panel-heading">
            <div><span className="ms-kicker">CASH MARKET</span><h3>Equity desk</h3></div>
            <span className="ms-live-pill"><i /> Market closed</span>
          </div>
          <div className="ms-segment-switch" role="group" aria-label="Equity exchange">
            {(["NSE", "BSE"] as const).map((value) => (
              <button
                type="button"
                key={value}
                className={exchange === value ? "active" : ""}
                aria-pressed={exchange === value}
                onClick={() => {
                  setExchange(value);
                  setSymbol(EQUITY_KEYS[value][0]);
                }}
              >
                {value}
              </button>
            ))}
          </div>
          <label className="ms-select-label">
            <span>Instrument</span>
            <span className="ms-select-wrap">
              <select value={selectedKey} onChange={(event) => setSymbol(event.target.value)}>
                {equityInstruments.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
              </select>
              <ChevronDown size={14} />
            </span>
          </label>
          <div className="ms-status-row"><span>Market status</span><strong><i /> Closed · Demo session</strong></div>
          <div className="ms-breadth">
            <div className="ms-breadth-head"><span>Market breadth</span><strong>1,429 <b>/</b> 968</strong></div>
            <div className="ms-breadth-track"><i /></div>
            <div className="ms-breadth-foot"><span>Advancers</span><span>Decliners</span></div>
          </div>
        </section>

        <section className="ms-panel ms-movers-panel">
          <div className="ms-panel-heading">
            <div><span className="ms-kicker">SESSION LEADERS</span><h3>Top movers</h3></div>
            <Activity size={16} />
          </div>
          <div className="ms-movers-list">
            {([
              { label: "Top gainers", movers: EQUITY_MOVERS.filter((item) => item.change >= 0).slice(0, 2) },
              { label: "Top losers", movers: EQUITY_MOVERS.filter((item) => item.change < 0).slice(0, 2) },
            ]).map((group) => (
              <div className="ms-mover-group" key={group.label}>
                <span className="ms-mover-group-label">{group.label}</span>
                {group.movers.map((mover) => (
                  <button type="button" className="ms-mover-row" key={mover.symbol} onClick={() => {
                    if (EQUITY_KEYS.NSE.includes(mover.symbol)) {
                      setExchange("NSE");
                      setSymbol(mover.symbol);
                    }
                  }}>
                    <span><strong>{mover.symbol}</strong><small>{mover.name}</small></span>
                    <b className={mover.change >= 0 ? "ms-positive" : "ms-negative"}>
                      {mover.change >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                      {formatChange(mover.change)}
                    </b>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p className="ms-panel-note">Illustrative daily movers · Demo only</p>
        </section>

        <div className="ms-watchlist-wrap">
          <MarketWatchlist
            title="Equity watchlist"
            className="ms-watchlist"
            onSelectInstrument={(key) => {
              const nextExchange = key === "SENSEX" ? "BSE" : "NSE";
              if (EQUITY_KEYS[nextExchange].includes(key)) {
                setExchange(nextExchange);
                setSymbol(key);
              }
            }}
          />
        </div>
      </aside>

      <div className="ms-main-column">
        <section className="ms-panel ms-quote-panel">
          <div className="ms-quote-identity">
            <span className="ms-symbol-tile"><TrendingUp size={19} /></span>
            <div>
              <span className="ms-kicker">{instrument.exchange} · EQUITY</span>
              <h2>{instrument.label}</h2>
              <small>{details.sector} <i /> {instrument.key}</small>
            </div>
          </div>
          <div className="ms-quote-price">
            <strong>{formatCurrency(snapshot.price, instrument.decimals)}</strong>
            <span className={positive ? "ms-positive" : "ms-negative"}>
              {positive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
              {formatCurrency(Math.abs(snapshot.change), instrument.decimals)} ({formatChange(snapshot.percent)})
            </span>
          </div>
        </section>

        <section className="ms-panel ms-chart-panel">
          <div className="ms-chart-heading">
            <div><span className="ms-kicker">PRICE ACTION</span><h3>Interactive candlestick chart</h3></div>
            <span className="ms-chart-status"><i /> OHLC · Volume · Crosshair</span>
          </div>
          <div className="ms-chart-controls">
            <SegmentTimeframes value={timeframe} onChange={setTimeframe} />
            <ChartIndicatorLegend />
          </div>
          <CandlestickChart
            key={`${selectedKey}-${timeframe}`}
            instrumentKey={selectedKey}
            timeframe={timeframe}
            overlays={MARKET_OVERLAYS}
            subPanes={VOLUME_PANE}
            isActive
            heightPx={220}
            theme="dark"
          />
        </section>

        <MarketStatistics items={[
          { label: "Open", value: formatCurrency(details.open, instrument.decimals) },
          { label: "Day high", value: formatCurrency(details.high, instrument.decimals), tone: "ms-positive" },
          { label: "Day low", value: formatCurrency(details.low, instrument.decimals), tone: "ms-negative" },
          { label: "Previous close", value: formatCurrency(details.previousClose, instrument.decimals) },
          { label: "52-week high", value: formatCurrency(details.weekHigh, instrument.decimals) },
          { label: "52-week low", value: formatCurrency(details.weekLow, instrument.decimals) },
          { label: "Volume", value: details.volume },
          { label: "Market cap", value: details.marketCap },
          { label: "Delivery", value: details.delivery, note: "Where available" },
        ]} />
      </div>
    </div>
  );
}

interface OptionRow {
  strike: number;
  callStatus: "ITM" | "ATM" | "OTM";
  putStatus: "ITM" | "ATM" | "OTM";
  callOi: number;
  callOiChange: number;
  callVolume: number;
  callIv: number;
  callLtp: number;
  putLtp: number;
  putIv: number;
  putVolume: number;
  putOiChange: number;
  putOi: number;
}

function createOptionRows(spot: number): OptionRow[] {
  const atm = Math.round(spot / 100) * 100;
  return Array.from({ length: 9 }, (_, index) => {
    const strike = atm + (index - 4) * 100;
    const distance = Math.abs(index - 4);
    return {
      strike,
      callStatus: strike < atm ? "ITM" : strike === atm ? "ATM" : "OTM",
      putStatus: strike > atm ? "ITM" : strike === atm ? "ATM" : "OTM",
      callOi: 82500 + index * 9350,
      callOiChange: index * 620 - 1120,
      callVolume: 38600 + (8 - index) * 2080,
      callIv: 13.2 + distance * 0.65,
      callLtp: Math.max(12, 340 - distance * 56 + index * 4),
      putLtp: Math.max(12, 112 + distance * 47 - index * 3),
      putIv: 13.5 + distance * 0.7,
      putVolume: 29200 + index * 1840,
      putOiChange: 940 - index * 475,
      putOi: 79200 + (8 - index) * 8840,
    };
  });
}

function OptionsChain({ spot, expiry }: { spot: number; expiry: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"ALL" | "CALL_ITM" | "ATM" | "PUT_ITM">("ALL");
  const rows = useMemo(() => createOptionRows(spot), [spot]);
  const visibleRows = rows.filter((row) =>
    (!query || row.strike.toString().includes(query)) &&
    (filter === "ALL" ||
      (filter === "CALL_ITM" && row.callStatus === "ITM") ||
      (filter === "PUT_ITM" && row.putStatus === "ITM") ||
      (filter === "ATM" && row.callStatus === "ATM"))
  );

  return (
    <section className="ms-panel ms-options-panel">
      <div className="ms-panel-heading ms-options-heading">
        <div><span className="ms-kicker">OPTIONS · NFO</span><h3>Options chain</h3><small>{expiry} expiry</small></div>
        <div className="ms-options-filters">
          <label className="ms-search"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Strike" aria-label="Search strike price" /></label>
          <select aria-label="Filter moneyness" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
            {([
              ["ALL", "All strikes"],
              ["CALL_ITM", "Calls ITM"],
              ["ATM", "ATM"],
              ["PUT_ITM", "Puts ITM"],
            ] as const).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>
      <div className="ms-table-scroll" role="region" aria-label="Options chain contracts" tabIndex={0}>
        <table className="ms-options-table">
          <thead>
            <tr className="ms-option-groups"><th colSpan={4}>CALLS</th><th>STRIKE</th><th colSpan={4}>PUTS</th></tr>
            <tr>
              <th>Δ OI</th><th>Volume</th><th>IV</th><th>LTP</th>
              <th>PRICE</th>
              <th>LTP</th><th>IV</th><th>Volume</th><th>Δ OI</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.strike} className={row.callStatus === "ATM" ? "ms-atm-row" : ""}>
                <td className={row.callOiChange >= 0 ? "ms-positive" : "ms-negative"}>{row.callOiChange > 0 ? "+" : ""}{row.callOiChange.toLocaleString("en-IN")}</td>
                <td>{row.callVolume.toLocaleString("en-IN")}</td>
                <td>{row.callIv.toFixed(1)}%</td>
                <td className="ms-call-text">{row.callLtp.toFixed(2)}</td>
                <td className="ms-strike-cell"><strong>{row.strike.toLocaleString("en-IN")}</strong><small>{row.callStatus === "ATM" ? "ATM" : `C ${row.callStatus} · P ${row.putStatus}`}</small></td>
                <td className="ms-put-text">{row.putLtp.toFixed(2)}</td>
                <td>{row.putIv.toFixed(1)}%</td>
                <td>{row.putVolume.toLocaleString("en-IN")}</td>
                <td className={row.putOiChange >= 0 ? "ms-positive" : "ms-negative"}>{row.putOiChange > 0 ? "+" : ""}{row.putOiChange.toLocaleString("en-IN")}</td>
              </tr>
            ))}
            {visibleRows.length === 0 && <tr><td className="ms-empty-cell" colSpan={9}>No strikes match this filter.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="ms-table-note"><span>ATM strike highlighted</span><span>DEMO · Not for trading decisions</span></div>
    </section>
  );
}

function OpenInterestPanel() {
  const data = [
    { strike: "25,500", call: 64, put: 42 },
    { strike: "25,600", call: 48, put: 72 },
    { strike: "25,700", call: 85, put: 91 },
    { strike: "25,800", call: 74, put: 55 },
    { strike: "25,900", call: 39, put: 28 },
  ];
  return (
    <section className="ms-panel ms-mini-chart-panel">
      <div className="ms-panel-heading"><div><span className="ms-kicker">POSITIONING</span><h3>Call / put open interest</h3></div><span className="ms-mini-legend"><i className="call" />Calls <i className="put" />Puts</span></div>
      <div className="ms-oi-chart">
        {data.map((item) => (
          <div className="ms-oi-row" key={item.strike}>
            <span>{item.strike}</span>
            <div className="ms-oi-bars"><i className="call" style={{ width: `${item.call}%` }} /><i className="put" style={{ width: `${item.put}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="ms-panel-note">Illustrative open interest by strike</p>
      <ChartWatermark size="compact" className="chart-watermark--panel" />
    </section>
  );
}

function ImpliedVolatilityPanel() {
  const values = [42, 37, 45, 32, 38, 26, 34, 20, 28, 17, 25, 16];
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 300},${value}`).join(" ");
  return (
    <section className="ms-panel ms-mini-chart-panel">
      <div className="ms-panel-heading"><div><span className="ms-kicker">VOLATILITY SURFACE</span><h3>Implied volatility</h3></div><strong className="ms-iv-reading">14.2%</strong></div>
      <svg className="ms-iv-chart" viewBox="0 0 300 58" role="img" aria-label="Illustrative implied volatility trend">
        {[14, 29, 44].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} />)}
        <polyline points={points} />
      </svg>
      <div className="ms-chart-axis-labels"><span>09:30</span><span>12:00</span><span>15:30</span></div>
      <p className="ms-panel-note">Intraday IV trend · Illustrative</p>
      <ChartWatermark size="compact" className="chart-watermark--panel" />
    </section>
  );
}

function DerivativesDashboard() {
  const [underlying, setUnderlying] = useState<"NIFTY50" | "BANKNIFTY">("NIFTY50");
  const [expiry, setExpiry] = useState(FUTURES_EXPIRIES[0]);
  const [timeframe, setTimeframe] = useState<Timeframe>("5m");
  const instrument = instrumentByKey(underlying) ?? INSTRUMENTS[0];
  const snapshot = watchlistSnapshot(instrument);
  const isBank = underlying === "BANKNIFTY";
  const lotSize = isBank ? "15 (demo)" : "25 (demo)";
  const futurePrice = snapshot.price + (isBank ? 42.5 : 18.25);
  const basis = futurePrice - snapshot.price;

  return (
    <div className="ms-derivatives">
      <div className="ms-deriv-header">
        <div className="ms-quote-identity">
          <span className="ms-symbol-tile ms-orange-tile"><CandlestickIcon size={19} /></span>
          <div><span className="ms-kicker">DERIVATIVES · FUTURES</span><h2>{isBank ? "BANKNIFTY" : "NIFTY"} Futures</h2><small>NFO <i /> Illustrative contract</small></div>
        </div>
        <div className="ms-deriv-selectors">
          <label><span>Underlying</span><select value={underlying} onChange={(event) => setUnderlying(event.target.value as typeof underlying)}><option value="NIFTY50">NIFTY Futures</option><option value="BANKNIFTY">BANKNIFTY Futures</option></select></label>
          <label><span>Expiry</span><select value={expiry} onChange={(event) => setExpiry(event.target.value)}>{FUTURES_EXPIRIES.map((date) => <option key={date}>{date}</option>)}</select></label>
        </div>
        <div className="ms-quote-price"><strong>{formatCurrency(futurePrice)}</strong><span className="ms-positive"><ArrowUpRight size={15} />{formatChange(snapshot.percent)}</span></div>
      </div>

      <MarketStatistics items={[
        { label: "Open interest", value: isBank ? "2.84M" : "1.92M" },
        { label: "Change in OI", value: "+4.82%", tone: "ms-positive" },
        { label: "Volume", value: isBank ? "8.42M" : "12.68M" },
        { label: "Lot size", value: lotSize },
        { label: "Basis", value: formatCurrency(basis), tone: "ms-positive" },
      ]} />

      <div className="ms-deriv-grid">
        <section className="ms-panel ms-chart-panel">
          <div className="ms-chart-heading"><div><span className="ms-kicker">FUTURES PRICE</span><h3>Candlestick & volume</h3></div></div>
          <div className="ms-chart-controls">
            <SegmentTimeframes value={timeframe} onChange={setTimeframe} />
            <ChartIndicatorLegend />
          </div>
          <CandlestickChart
            key={`${underlying}-${timeframe}`}
            instrumentKey={underlying}
            timeframe={timeframe}
            overlays={MARKET_OVERLAYS}
            subPanes={VOLUME_PANE}
            isActive
            heightPx={130}
            theme="dark"
            crosshairEnabled={false}
            disableResizeHandles
            cursor="default"
          />
        </section>
        <div className="ms-deriv-side">
          <OpenInterestPanel />
          <ImpliedVolatilityPanel />
        </div>
      </div>

      <OptionsChain spot={snapshot.price} expiry={expiry} />
    </div>
  );
}

interface CommodityInstrumentSelectorProps {
  selectedKey: string;
  onChange: (key: string) => void;
}

export function CommodityInstrumentSelector({ selectedKey, onChange }: CommodityInstrumentSelectorProps) {
  const [query, setQuery] = useState("");
  const filtered = COMMODITY_CONTRACTS.filter((item) =>
    `${item.label} ${item.key}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="ms-panel ms-commodity-selector">
      <div className="ms-panel-heading"><div><span className="ms-kicker">MCX INSTRUMENTS</span><h3>Commodity watch</h3></div><span className="ms-count">{filtered.length} / 8</span></div>
      <label className="ms-search ms-commodity-search"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a contract" aria-label="Search commodities" /></label>
      <div className="ms-commodity-list">
        {filtered.map((item) => {
          const instrument = instrumentByKey(item.key);
          const snapshot = instrument ? watchlistSnapshot(instrument) : null;
          const active = selectedKey === item.key;
          return (
            <button type="button" key={item.key} className={`ms-commodity-row ${active ? "active" : ""}`} onClick={() => onChange(item.key)} aria-pressed={active}>
              <span><strong>{item.label}</strong><small>{item.unit}</small></span>
              <span className="ms-commodity-row-price">{snapshot ? formatCurrency(snapshot.price, instrument?.decimals ?? 2) : "—"}<small className={snapshot && snapshot.percent >= 0 ? "ms-positive" : "ms-negative"}>{snapshot ? formatChange(snapshot.percent) : ""}</small></span>
            </button>
          );
        })}
        {filtered.length === 0 && <p className="ms-empty-list">No matching contracts.</p>}
      </div>
      <p className="ms-panel-note">Contract specs and quotes are illustrative.</p>
    </section>
  );
}

function CommodityDashboard() {
  const [selectedKey, setSelectedKey] = useState<string>("GOLD");
  const [timeframe, setTimeframe] = useState<Timeframe>("15m");
  const details = COMMODITY_CONTRACTS.find((item) => item.key === selectedKey) ?? COMMODITY_CONTRACTS[0];
  const instrument = instrumentByKey(selectedKey) ?? INSTRUMENTS[0];
  const snapshot = watchlistSnapshot(instrument);
  const candles = generateCandles(instrument, "1D");
  const current = candles[candles.length - 1];
  const comparison = COMMODITY_CONTRACTS.slice(0, 5).map((item) => {
    const definition = instrumentByKey(item.key);
    return {
      label: item.label,
      percent: definition ? watchlistSnapshot(definition).percent : 0,
    };
  });
  const maxMove = Math.max(...comparison.map((item) => Math.abs(item.percent)), 1);
  const volumeComparison = COMMODITY_CONTRACTS.slice(0, 5).map((item) => {
    const definition = instrumentByKey(item.key);
    const latest = definition ? generateCandles(definition, "1D").slice(-1)[0] : undefined;
    return { label: item.label, volume: latest?.volume ?? 0 };
  });
  const maxVolume = Math.max(...volumeComparison.map((item) => item.volume), 1);

  return (
    <div className="ms-layout ms-commodity-layout">
      <aside className="ms-sidebar">
        <CommodityInstrumentSelector selectedKey={selectedKey} onChange={setSelectedKey} />
        <section className="ms-panel">
          <div className="ms-panel-heading"><div><span className="ms-kicker">CONTRACT PROFILE</span><h3>{details.label}</h3></div><span className="ms-exchange-tag">MCX</span></div>
          <MarketStatistics items={[
            { label: "Expiry", value: details.expiry },
            { label: "Lot size", value: details.lot },
            { label: "Tick size", value: details.tick },
            { label: "Price unit", value: details.unit },
          ]} />
          <p className="ms-panel-note">Always confirm current specifications with MCX before placing an order.</p>
        </section>
        <CommodityComparison data={comparison} maxMove={maxMove} />
        <CommodityVolumeComparison data={volumeComparison} maxVolume={maxVolume} />
      </aside>

      <div className="ms-main-column">
        <section className="ms-panel ms-quote-panel">
          <div className="ms-quote-identity">
            <span className="ms-symbol-tile ms-orange-tile"><CircleDollarSign size={19} /></span>
            <div><span className="ms-kicker">MCX · COMMODITY</span><h2>{details.label}</h2><small>{details.expiry} contract <i /> {details.unit}</small></div>
          </div>
          <div className="ms-quote-price">
            <strong>{formatCurrency(snapshot.price, instrument.decimals)}</strong>
            <span className={snapshot.percent >= 0 ? "ms-positive" : "ms-negative"}>
              {snapshot.percent >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
              {formatCurrency(Math.abs(snapshot.change), instrument.decimals)} ({formatChange(snapshot.percent)})
            </span>
          </div>
          <span className="ms-live-pill"><i /> Demo session</span>
        </section>
        <MarketStatistics items={[
          { label: "Day high", value: formatCurrency(current?.high ?? instrument.base, instrument.decimals), tone: "ms-positive" },
          { label: "Day low", value: formatCurrency(current?.low ?? instrument.base, instrument.decimals), tone: "ms-negative" },
          { label: "Previous close", value: formatCurrency(current?.open ?? instrument.base, instrument.decimals) },
          { label: "Volume", value: current?.volume.toLocaleString("en-IN") ?? "—" },
          { label: "Open interest", value: "68.4K", note: "Illustrative" },
          { label: "Trading range", value: `${formatCurrency(instrument.base * 0.985, instrument.decimals)} – ${formatCurrency(instrument.base * 1.015, instrument.decimals)}` },
        ]} />
        <section className="ms-panel ms-chart-panel">
          <div className="ms-chart-heading"><div><span className="ms-kicker">COMMODITY PRICE ACTION</span><h3>{details.label} · {timeframe}</h3></div><span className="ms-chart-status"><i /> MCX · DEMO</span></div>
          <div className="ms-chart-controls"><SegmentTimeframes value={timeframe} onChange={setTimeframe} /><ChartIndicatorLegend commodity /></div>
          <CandlestickChart
            key={`${selectedKey}-${timeframe}`}
            instrumentKey={selectedKey}
            timeframe={timeframe}
            overlays={MARKET_OVERLAYS.map((overlay, index) => ({
              ...overlay,
              color: ["#F28C28", "#7629B7", "#B894E8", "#FFC15E"][index],
            }))}
            subPanes={VOLUME_PANE}
            isActive
            heightPx={150}
            theme="dark"
          />
          <div className="ms-chart-footer"><span><i className="ms-status-dot" /> Illustrative data – not live market quotes</span><span>Contract values and specifications are demo estimates</span></div>
        </section>
        <section className="ms-panel ms-commodity-performance">
          <div className="ms-panel-heading"><div><span className="ms-kicker">RELATIVE MOVEMENT</span><h3>Gold & silver · commodity performance</h3></div><span className="ms-panel-note">Demo comparison</span></div>
          <div className="ms-performance-pair">
            {comparison.filter((item) => item.label === "Gold" || item.label === "Silver").map((item) => (
              <div className="ms-performance-row" key={item.label}>
                <span>{item.label}</span>
                <div className="ms-performance-track"><i className={item.percent >= 0 ? "positive" : "negative"} style={{ width: `${Math.min(Math.abs(item.percent) / maxMove * 100, 100)}%` }} /></div>
                <strong className={item.percent >= 0 ? "ms-positive" : "ms-negative"}>{formatChange(item.percent)}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function CommodityComparison({ data, maxMove }: { data: { label: string; percent: number }[]; maxMove: number }) {
  return (
    <section className="ms-panel ms-commodity-compare">
      <div className="ms-panel-heading"><div><span className="ms-kicker">MCX SNAPSHOT</span><h3>Commodity performance</h3></div></div>
      {data.map((item) => (
        <div className="ms-performance-row" key={item.label}>
          <span>{item.label}</span>
          <div className="ms-performance-track"><i className={item.percent >= 0 ? "positive" : "negative"} style={{ width: `${Math.max(4, Math.abs(item.percent) / maxMove * 100)}%` }} /></div>
          <strong className={item.percent >= 0 ? "ms-positive" : "ms-negative"}>{formatChange(item.percent)}</strong>
        </div>
      ))}
      <p className="ms-panel-note">Volume and performance comparisons use seeded demo series.</p>
    </section>
  );
}

function CommodityVolumeComparison({ data, maxVolume }: { data: { label: string; volume: number }[]; maxVolume: number }) {
  return (
    <section className="ms-panel ms-commodity-volume">
      <div className="ms-panel-heading"><div><span className="ms-kicker">INTRADAY ACTIVITY</span><h3>Commodity volume comparison</h3></div></div>
      {data.map((item) => (
        <div className="ms-volume-row" key={item.label}>
          <span>{item.label}</span>
          <div className="ms-performance-track"><i style={{ width: `${Math.max(4, item.volume / maxVolume * 100)}%` }} /></div>
          <strong>{item.volume.toLocaleString("en-IN")}</strong>
        </div>
      ))}
      <p className="ms-panel-note">Relative seeded demo volumes; contract units vary by instrument.</p>
    </section>
  );
}
