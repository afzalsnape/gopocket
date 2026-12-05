export interface EquityDetails {
  open: number;
  high: number;
  low: number;
  previousClose: number;
  weekHigh: number;
  weekLow: number;
  volume: string;
  marketCap: string;
  delivery: string;
  sector: string;
}

export const EQUITY_DETAILS: Record<string, EquityDetails> = {
  NIFTY50: {
    open: 25610,
    high: 25748,
    low: 25544,
    previousClose: 25592,
    weekHigh: 26277,
    weekLow: 24890,
    volume: "34.8M",
    marketCap: "—",
    delivery: "—",
    sector: "Index",
  },
  RELIANCE: {
    open: 1321.2,
    high: 1342.7,
    low: 1315.4,
    previousClose: 1324.6,
    weekHigh: 1608,
    weekLow: 1114,
    volume: "5.2M",
    marketCap: "₹17.9T",
    delivery: "48.6%",
    sector: "Energy",
  },
  HDFCBANK: {
    open: 1668.5,
    high: 1692.8,
    low: 1657.3,
    previousClose: 1671.4,
    weekHigh: 1880,
    weekLow: 1420,
    volume: "8.7M",
    marketCap: "₹12.8T",
    delivery: "52.1%",
    sector: "Banking",
  },
  ICICIBANK: {
    open: 1239.5,
    high: 1264.8,
    low: 1234.2,
    previousClose: 1242.3,
    weekHigh: 1362,
    weekLow: 1005,
    volume: "6.4M",
    marketCap: "₹8.9T",
    delivery: "49.7%",
    sector: "Banking",
  },
  TCS: {
    open: 4094,
    high: 4148.5,
    low: 4076,
    previousClose: 4102.7,
    weekHigh: 4592,
    weekLow: 3310,
    volume: "1.1M",
    marketCap: "₹14.9T",
    delivery: "61.4%",
    sector: "IT Services",
  },
  INFY: {
    open: 1772,
    high: 1805.4,
    low: 1763.1,
    previousClose: 1779.6,
    weekHigh: 2030,
    weekLow: 1358,
    volume: "3.6M",
    marketCap: "₹7.4T",
    delivery: "57.8%",
    sector: "IT Services",
  },
  SENSEX: {
    open: 83620,
    high: 83940,
    low: 83302,
    previousClose: 83520,
    weekHigh: 86160,
    weekLow: 78450,
    volume: "—",
    marketCap: "—",
    delivery: "—",
    sector: "Index",
  },
};

export const EQUITY_MOVERS = [
  { symbol: "TCS", name: "Tata Consultancy Services", change: 2.34 },
  { symbol: "RELIANCE", name: "Reliance Industries", change: 1.86 },
  { symbol: "INFY", name: "Infosys", change: 1.28 },
  { symbol: "HDFCBANK", name: "HDFC Bank", change: -1.42 },
  { symbol: "ICICIBANK", name: "ICICI Bank", change: -0.94 },
];

export const COMMODITY_CONTRACTS = [
  { key: "GOLD", label: "Gold", unit: "₹ / 10 g", lot: "1 kg", tick: "₹1 / 10 g", expiry: "FEB 2027" },
  { key: "GOLDMINI", label: "Gold Mini", unit: "₹ / 10 g", lot: "100 g", tick: "₹1 / 10 g", expiry: "FEB 2027" },
  { key: "SILVER", label: "Silver", unit: "₹ / kg", lot: "30 kg", tick: "₹1 / kg", expiry: "MAR 2027" },
  { key: "SILVERMINI", label: "Silver Mini", unit: "₹ / kg", lot: "5 kg", tick: "₹1 / kg", expiry: "MAR 2027" },
  { key: "CRUDEOIL", label: "Crude Oil", unit: "₹ / barrel", lot: "100 barrels", tick: "₹1 / barrel", expiry: "JAN 2027" },
  { key: "NATURALGAS", label: "Natural Gas", unit: "₹ / mmBtu", lot: "1,250 mmBtu", tick: "₹0.10 / mmBtu", expiry: "JAN 2027" },
  { key: "COPPER", label: "Copper", unit: "₹ / kg", lot: "2.5 tonnes", tick: "₹0.05 / kg", expiry: "FEB 2027" },
  { key: "ZINC", label: "Zinc", unit: "₹ / kg", lot: "5 tonnes", tick: "₹0.05 / kg", expiry: "FEB 2027" },
] as const;

export const FUTURES_EXPIRIES = ["29 JAN 2027", "26 FEB 2027", "26 MAR 2027"];
