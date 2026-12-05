"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Activity, Layers, SlidersHorizontal, TrendingUp } from "lucide-react";
import { ChartWatermark } from "./trading/ChartWatermark";

type SymbolKey = "NIFTY" | "BANKNIFTY" | "SENSEX" | "NIFTYIT" | "INDIAVIX";
type Timeframe = "1m" | "5m" | "15m" | "1D";
type Segment = "NSE" | "BSE" | "MCX";
export type TerminalPreset = "workspace" | "scalper" | "watchlist";

interface InteractiveTerminalProps {
  preset?: TerminalPreset;
}

interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

interface InstrumentData {
  key: SymbolKey;
  label: string;
  fullName: string;
  segment: Segment;
  price: string;
  change: string;
  percent: string;
  up: boolean;
  candles: Record<Timeframe, Candle[]>;
}

const INSTRUMENTS: InstrumentData[] = [
  {
    key: "NIFTY",
    label: "NIFTY",
    fullName: "Nifty 50 Index",
    segment: "NSE",
    price: "25,675.35",
    change: "+26.85",
    percent: "+0.10%",
    up: true,
    candles: {
      "1m": [
        { o: 25610, h: 25624, l: 25598, c: 25618, v: 42 },
        { o: 25618, h: 25632, l: 25608, c: 25612, v: 36 },
        { o: 25612, h: 25620, l: 25590, c: 25596, v: 58 },
        { o: 25596, h: 25614, l: 25588, c: 25610, v: 49 },
        { o: 25610, h: 25629, l: 25604, c: 25626, v: 64 },
        { o: 25626, h: 25641, l: 25620, c: 25638, v: 71 },
        { o: 25638, h: 25644, l: 25622, c: 25628, v: 45 },
        { o: 25628, h: 25652, l: 25625, c: 25649, v: 77 },
        { o: 25649, h: 25660, l: 25640, c: 25654, v: 62 },
        { o: 25654, h: 25666, l: 25646, c: 25648, v: 53 },
        { o: 25648, h: 25672, l: 25645, c: 25668, v: 83 },
        { o: 25668, h: 25684, l: 25660, c: 25675, v: 92 }
      ],
      "5m": [
        { o: 25545, h: 25568, l: 25532, c: 25562, v: 54 },
        { o: 25562, h: 25580, l: 25550, c: 25556, v: 48 },
        { o: 25556, h: 25575, l: 25540, c: 25548, v: 62 },
        { o: 25548, h: 25592, l: 25542, c: 25586, v: 78 },
        { o: 25586, h: 25612, l: 25579, c: 25605, v: 85 },
        { o: 25605, h: 25618, l: 25590, c: 25595, v: 52 },
        { o: 25595, h: 25628, l: 25592, c: 25624, v: 70 },
        { o: 25624, h: 25648, l: 25618, c: 25640, v: 81 },
        { o: 25640, h: 25655, l: 25625, c: 25632, v: 57 },
        { o: 25632, h: 25670, l: 25628, c: 25662, v: 88 },
        { o: 25662, h: 25695, l: 25654, c: 25688, v: 96 },
        { o: 25688, h: 25692, l: 25664, c: 25675, v: 74 }
      ],
      "15m": [
        { o: 25490, h: 25525, l: 25478, c: 25518, v: 64 },
        { o: 25518, h: 25548, l: 25505, c: 25540, v: 72 },
        { o: 25540, h: 25552, l: 25516, c: 25522, v: 58 },
        { o: 25522, h: 25568, l: 25519, c: 25560, v: 79 },
        { o: 25560, h: 25598, l: 25552, c: 25590, v: 84 },
        { o: 25590, h: 25614, l: 25575, c: 25582, v: 61 },
        { o: 25582, h: 25625, l: 25578, c: 25620, v: 88 },
        { o: 25620, h: 25652, l: 25610, c: 25644, v: 91 },
        { o: 25644, h: 25660, l: 25628, c: 25638, v: 59 },
        { o: 25638, h: 25682, l: 25634, c: 25674, v: 94 },
        { o: 25674, h: 25710, l: 25666, c: 25695, v: 89 },
        { o: 25695, h: 25702, l: 25660, c: 25675, v: 76 }
      ],
      "1D": [
        { o: 25210, h: 25290, l: 25180, c: 25265, v: 60 },
        { o: 25265, h: 25340, l: 25240, c: 25318, v: 68 },
        { o: 25318, h: 25365, l: 25270, c: 25295, v: 55 },
        { o: 25295, h: 25410, l: 25285, c: 25392, v: 79 },
        { o: 25392, h: 25465, l: 25360, c: 25448, v: 84 },
        { o: 25448, h: 25490, l: 25410, c: 25425, v: 59 },
        { o: 25425, h: 25540, l: 25415, c: 25525, v: 88 },
        { o: 25525, h: 25595, l: 25505, c: 25578, v: 92 },
        { o: 25578, h: 25620, l: 25545, c: 25565, v: 67 },
        { o: 25565, h: 25660, l: 25550, c: 25645, v: 94 },
        { o: 25645, h: 25718, l: 25620, c: 25698, v: 90 },
        { o: 25698, h: 25725, l: 25640, c: 25675, v: 81 }
      ]
    }
  },
  {
    key: "BANKNIFTY",
    label: "BANKNIFTY",
    fullName: "Nifty Bank Index",
    segment: "NSE",
    price: "63,795.50",
    change: "+519.80",
    percent: "+0.82%",
    up: true,
    candles: {
      "1m": [
        { o: 63410, h: 63445, l: 63390, c: 63438, v: 48 },
        { o: 63438, h: 63490, l: 63420, c: 63475, v: 61 },
        { o: 63475, h: 63510, l: 63455, c: 63462, v: 43 },
        { o: 63462, h: 63540, l: 63458, c: 63528, v: 74 },
        { o: 63528, h: 63575, l: 63512, c: 63560, v: 69 },
        { o: 63560, h: 63612, l: 63545, c: 63598, v: 82 },
        { o: 63598, h: 63625, l: 63570, c: 63584, v: 55 },
        { o: 63584, h: 63665, l: 63580, c: 63652, v: 87 },
        { o: 63652, h: 63710, l: 63640, c: 63695, v: 78 },
        { o: 63695, h: 63740, l: 63680, c: 63722, v: 72 },
        { o: 63722, h: 63790, l: 63715, c: 63774, v: 91 },
        { o: 63774, h: 63820, l: 63760, c: 63795, v: 95 }
      ],
      "5m": [
        { o: 63280, h: 63345, l: 63260, c: 63330, v: 54 },
        { o: 63330, h: 63395, l: 63315, c: 63382, v: 68 },
        { o: 63382, h: 63410, l: 63350, c: 63368, v: 49 },
        { o: 63368, h: 63455, l: 63360, c: 63440, v: 77 },
        { o: 63440, h: 63520, l: 63432, c: 63505, v: 83 },
        { o: 63505, h: 63548, l: 63480, c: 63495, v: 58 },
        { o: 63495, h: 63590, l: 63490, c: 63582, v: 86 },
        { o: 63582, h: 63645, l: 63568, c: 63630, v: 79 },
        { o: 63630, h: 63695, l: 63612, c: 63680, v: 88 },
        { o: 63680, h: 63745, l: 63665, c: 63732, v: 92 },
        { o: 63732, h: 63810, l: 63720, c: 63788, v: 96 },
        { o: 63788, h: 63830, l: 63765, c: 63795, v: 84 }
      ],
      "15m": [
        { o: 63120, h: 63210, l: 63095, c: 63190, v: 63 },
        { o: 63190, h: 63285, l: 63175, c: 63268, v: 71 },
        { o: 63268, h: 63340, l: 63240, c: 63315, v: 66 },
        { o: 63315, h: 63415, l: 63305, c: 63398, v: 81 },
        { o: 63398, h: 63460, l: 63370, c: 63430, v: 59 },
        { o: 63430, h: 63535, l: 63420, c: 63520, v: 85 },
        { o: 63520, h: 63595, l: 63500, c: 63578, v: 77 },
        { o: 63578, h: 63655, l: 63560, c: 63640, v: 89 },
        { o: 63640, h: 63725, l: 63628, c: 63710, v: 92 },
        { o: 63710, h: 63775, l: 63690, c: 63758, v: 86 },
        { o: 63758, h: 63820, l: 63740, c: 63802, v: 94 },
        { o: 63802, h: 63835, l: 63770, c: 63795, v: 82 }
      ],
      "1D": [
        { o: 62650, h: 62840, l: 62610, c: 62810, v: 64 },
        { o: 62810, h: 62990, l: 62770, c: 62950, v: 72 },
        { o: 62950, h: 63060, l: 62880, c: 62910, v: 58 },
        { o: 62910, h: 63180, l: 62895, c: 63145, v: 80 },
        { o: 63145, h: 63320, l: 63110, c: 63290, v: 85 },
        { o: 63290, h: 63410, l: 63220, c: 63260, v: 62 },
        { o: 63260, h: 63480, l: 63240, c: 63445, v: 88 },
        { o: 63445, h: 63590, l: 63410, c: 63560, v: 90 },
        { o: 63560, h: 63690, l: 63520, c: 63655, v: 83 },
        { o: 63655, h: 63760, l: 63620, c: 63740, v: 91 },
        { o: 63740, h: 63845, l: 63710, c: 63815, v: 94 },
        { o: 63815, h: 63860, l: 63750, c: 63795, v: 86 }
      ]
    }
  },
  {
    key: "SENSEX",
    label: "SENSEX",
    fullName: "BSE Sensex 30",
    segment: "BSE",
    price: "83,723.97",
    change: "+356.60",
    percent: "+0.43%",
    up: true,
    candles: {
      "1m": [
        { o: 83390, h: 83430, l: 83370, c: 83420, v: 46 },
        { o: 83420, h: 83468, l: 83405, c: 83455, v: 58 },
        { o: 83455, h: 83482, l: 83430, c: 83440, v: 41 },
        { o: 83440, h: 83515, l: 83432, c: 83502, v: 69 },
        { o: 83502, h: 83550, l: 83488, c: 83538, v: 74 },
        { o: 83538, h: 83585, l: 83520, c: 83570, v: 66 },
        { o: 83570, h: 83598, l: 83545, c: 83556, v: 52 },
        { o: 83556, h: 83635, l: 83550, c: 83622, v: 81 },
        { o: 83622, h: 83675, l: 83610, c: 83660, v: 75 },
        { o: 83660, h: 83705, l: 83645, c: 83690, v: 84 },
        { o: 83690, h: 83748, l: 83680, c: 83735, v: 90 },
        { o: 83735, h: 83760, l: 83708, c: 83724, v: 78 }
      ],
      "5m": [
        { o: 83310, h: 83365, l: 83295, c: 83350, v: 55 },
        { o: 83350, h: 83420, l: 83340, c: 83405, v: 64 },
        { o: 83405, h: 83450, l: 83380, c: 83392, v: 51 },
        { o: 83392, h: 83480, l: 83388, c: 83468, v: 72 },
        { o: 83468, h: 83530, l: 83455, c: 83518, v: 79 },
        { o: 83518, h: 83560, l: 83495, c: 83510, v: 56 },
        { o: 83510, h: 83595, l: 83502, c: 83584, v: 83 },
        { o: 83584, h: 83645, l: 83570, c: 83630, v: 80 },
        { o: 83630, h: 83688, l: 83618, c: 83672, v: 85 },
        { o: 83672, h: 83720, l: 83658, c: 83705, v: 88 },
        { o: 83705, h: 83755, l: 83695, c: 83740, v: 92 },
        { o: 83740, h: 83768, l: 83710, c: 83724, v: 76 }
      ],
      "15m": [
        { o: 83180, h: 83260, l: 83160, c: 83245, v: 60 },
        { o: 83245, h: 83330, l: 83230, c: 83315, v: 67 },
        { o: 83315, h: 83380, l: 83285, c: 83300, v: 54 },
        { o: 83300, h: 83420, l: 83295, c: 83408, v: 78 },
        { o: 83408, h: 83495, l: 83395, c: 83482, v: 82 },
        { o: 83482, h: 83540, l: 83460, c: 83525, v: 70 },
        { o: 83525, h: 83605, l: 83515, c: 83592, v: 84 },
        { o: 83592, h: 83660, l: 83575, c: 83648, v: 87 },
        { o: 83648, h: 83710, l: 83630, c: 83694, v: 91 },
        { o: 83694, h: 83745, l: 83675, c: 83718, v: 83 },
        { o: 83718, h: 83770, l: 83705, c: 83752, v: 93 },
        { o: 83752, h: 83780, l: 83712, c: 83724, v: 79 }
      ],
      "1D": [
        { o: 82750, h: 82920, l: 82710, c: 82890, v: 62 },
        { o: 82890, h: 83060, l: 82850, c: 83020, v: 71 },
        { o: 83020, h: 83120, l: 82960, c: 82990, v: 58 },
        { o: 82990, h: 83240, l: 82975, c: 83210, v: 80 },
        { o: 83210, h: 83380, l: 83180, c: 83345, v: 84 },
        { o: 83345, h: 83440, l: 83290, c: 83320, v: 61 },
        { o: 83320, h: 83510, l: 83300, c: 83485, v: 86 },
        { o: 83485, h: 83610, l: 83460, c: 83580, v: 88 },
        { o: 83580, h: 83680, l: 83540, c: 83650, v: 82 },
        { o: 83650, h: 83740, l: 83620, c: 83715, v: 90 },
        { o: 83715, h: 83785, l: 83690, c: 83758, v: 94 },
        { o: 83758, h: 83795, l: 83700, c: 83724, v: 85 }
      ]
    }
  },
  {
    key: "NIFTYIT",
    label: "NIFTYIT",
    fullName: "Nifty IT Index",
    segment: "NSE",
    price: "32,824.70",
    change: "+527.75",
    percent: "+1.63%",
    up: true,
    candles: {
      "1m": [
        { o: 32340, h: 32390, l: 32320, c: 32380, v: 52 },
        { o: 32380, h: 32440, l: 32370, c: 32430, v: 63 },
        { o: 32430, h: 32495, l: 32415, c: 32482, v: 70 },
        { o: 32482, h: 32510, l: 32450, c: 32468, v: 49 },
        { o: 32468, h: 32565, l: 32462, c: 32550, v: 82 },
        { o: 32550, h: 32620, l: 32538, c: 32605, v: 88 },
        { o: 32605, h: 32665, l: 32590, c: 32648, v: 79 },
        { o: 32648, h: 32710, l: 32635, c: 32695, v: 86 },
        { o: 32695, h: 32740, l: 32675, c: 32718, v: 73 },
        { o: 32718, h: 32785, l: 32710, c: 32770, v: 91 },
        { o: 32770, h: 32840, l: 32758, c: 32818, v: 96 },
        { o: 32818, h: 32852, l: 32795, c: 32825, v: 88 }
      ],
      "5m": [
        { o: 32290, h: 32360, l: 32275, c: 32345, v: 58 },
        { o: 32345, h: 32425, l: 32330, c: 32410, v: 69 },
        { o: 32410, h: 32480, l: 32395, c: 32465, v: 74 },
        { o: 32465, h: 32530, l: 32445, c: 32515, v: 77 },
        { o: 32515, h: 32595, l: 32505, c: 32580, v: 85 },
        { o: 32580, h: 32615, l: 32545, c: 32565, v: 60 },
        { o: 32565, h: 32670, l: 32555, c: 32655, v: 89 },
        { o: 32655, h: 32725, l: 32640, c: 32710, v: 84 },
        { o: 32710, h: 32765, l: 32690, c: 32748, v: 81 },
        { o: 32748, h: 32810, l: 32735, c: 32792, v: 92 },
        { o: 32792, h: 32845, l: 32780, c: 32830, v: 95 },
        { o: 32830, h: 32860, l: 32802, c: 32825, v: 86 }
      ],
      "15m": [
        { o: 32180, h: 32280, l: 32165, c: 32265, v: 62 },
        { o: 32265, h: 32365, l: 32250, c: 32350, v: 73 },
        { o: 32350, h: 32445, l: 32330, c: 32430, v: 78 },
        { o: 32430, h: 32510, l: 32415, c: 32495, v: 75 },
        { o: 32495, h: 32585, l: 32480, c: 32570, v: 84 },
        { o: 32570, h: 32645, l: 32550, c: 32625, v: 79 },
        { o: 32625, h: 32705, l: 32610, c: 32690, v: 88 },
        { o: 32690, h: 32745, l: 32665, c: 32720, v: 76 },
        { o: 32720, h: 32790, l: 32710, c: 32775, v: 90 },
        { o: 32775, h: 32830, l: 32760, c: 32812, v: 93 },
        { o: 32812, h: 32858, l: 32795, c: 32840, v: 95 },
        { o: 32840, h: 32865, l: 32808, c: 32825, v: 84 }
      ],
      "1D": [
        { o: 31750, h: 31920, l: 31720, c: 31890, v: 64 },
        { o: 31890, h: 32060, l: 31860, c: 32025, v: 72 },
        { o: 32025, h: 32140, l: 31980, c: 32110, v: 68 },
        { o: 32110, h: 32290, l: 32090, c: 32265, v: 82 },
        { o: 32265, h: 32410, l: 32240, c: 32380, v: 86 },
        { o: 32380, h: 32460, l: 32310, c: 32350, v: 63 },
        { o: 32350, h: 32550, l: 32335, c: 32520, v: 89 },
        { o: 32520, h: 32645, l: 32490, c: 32618, v: 91 },
        { o: 32618, h: 32735, l: 32590, c: 32705, v: 87 },
        { o: 32705, h: 32810, l: 32680, c: 32785, v: 94 },
        { o: 32785, h: 32865, l: 32760, c: 32845, v: 96 },
        { o: 32845, h: 32880, l: 32790, c: 32825, v: 85 }
      ]
    }
  },
  {
    key: "INDIAVIX",
    label: "INDIAVIX",
    fullName: "India Volatility Index",
    segment: "NSE",
    price: "15.51",
    change: "+0.20",
    percent: "+1.31%",
    up: true,
    candles: {
      "1m": [
        { o: 15.22, h: 15.30, l: 15.18, c: 15.28, v: 42 },
        { o: 15.28, h: 15.35, l: 15.24, c: 15.26, v: 38 },
        { o: 15.26, h: 15.39, l: 15.23, c: 15.36, v: 55 },
        { o: 15.36, h: 15.42, l: 15.31, c: 15.34, v: 49 },
        { o: 15.34, h: 15.44, l: 15.30, c: 15.41, v: 61 },
        { o: 15.41, h: 15.48, l: 15.36, c: 15.39, v: 52 },
        { o: 15.39, h: 15.49, l: 15.37, c: 15.46, v: 64 },
        { o: 15.46, h: 15.54, l: 15.43, c: 15.50, v: 70 },
        { o: 15.50, h: 15.53, l: 15.42, c: 15.45, v: 56 },
        { o: 15.45, h: 15.56, l: 15.44, c: 15.53, v: 73 },
        { o: 15.53, h: 15.58, l: 15.48, c: 15.49, v: 68 },
        { o: 15.49, h: 15.55, l: 15.46, c: 15.51, v: 62 }
      ],
      "5m": [
        { o: 15.18, h: 15.28, l: 15.14, c: 15.25, v: 46 },
        { o: 15.25, h: 15.33, l: 15.20, c: 15.30, v: 54 },
        { o: 15.30, h: 15.38, l: 15.26, c: 15.29, v: 48 },
        { o: 15.29, h: 15.41, l: 15.27, c: 15.39, v: 61 },
        { o: 15.39, h: 15.45, l: 15.34, c: 15.37, v: 52 },
        { o: 15.37, h: 15.47, l: 15.35, c: 15.44, v: 66 },
        { o: 15.44, h: 15.52, l: 15.41, c: 15.49, v: 71 },
        { o: 15.49, h: 15.53, l: 15.40, c: 15.43, v: 59 },
        { o: 15.43, h: 15.54, l: 15.42, c: 15.51, v: 74 },
        { o: 15.51, h: 15.57, l: 15.47, c: 15.54, v: 79 },
        { o: 15.54, h: 15.59, l: 15.48, c: 15.50, v: 65 },
        { o: 15.50, h: 15.55, l: 15.47, c: 15.51, v: 60 }
      ],
      "15m": [
        { o: 15.10, h: 15.22, l: 15.05, c: 15.19, v: 44 },
        { o: 15.19, h: 15.29, l: 15.16, c: 15.27, v: 52 },
        { o: 15.27, h: 15.34, l: 15.22, c: 15.31, v: 57 },
        { o: 15.31, h: 15.40, l: 15.28, c: 15.38, v: 63 },
        { o: 15.38, h: 15.43, l: 15.33, c: 15.36, v: 55 },
        { o: 15.36, h: 15.46, l: 15.34, c: 15.43, v: 68 },
        { o: 15.43, h: 15.51, l: 15.40, c: 15.48, v: 72 },
        { o: 15.48, h: 15.54, l: 15.44, c: 15.46, v: 60 },
        { o: 15.46, h: 15.55, l: 15.43, c: 15.52, v: 74 },
        { o: 15.52, h: 15.58, l: 15.49, c: 15.55, v: 77 },
        { o: 15.55, h: 15.59, l: 15.47, c: 15.49, v: 65 },
        { o: 15.49, h: 15.54, l: 15.46, c: 15.51, v: 61 }
      ],
      "1D": [
        { o: 14.85, h: 15.05, l: 14.80, c: 15.01, v: 50 },
        { o: 15.01, h: 15.18, l: 14.95, c: 15.14, v: 58 },
        { o: 15.14, h: 15.26, l: 15.08, c: 15.20, v: 61 },
        { o: 15.20, h: 15.32, l: 15.16, c: 15.28, v: 65 },
        { o: 15.28, h: 15.36, l: 15.22, c: 15.25, v: 54 },
        { o: 15.25, h: 15.40, l: 15.23, c: 15.37, v: 70 },
        { o: 15.37, h: 15.46, l: 15.33, c: 15.43, v: 74 },
        { o: 15.43, h: 15.50, l: 15.39, c: 15.41, v: 63 },
        { o: 15.41, h: 15.52, l: 15.38, c: 15.48, v: 76 },
        { o: 15.48, h: 15.56, l: 15.44, c: 15.53, v: 80 },
        { o: 15.53, h: 15.60, l: 15.47, c: 15.49, v: 69 },
        { o: 15.49, h: 15.55, l: 15.45, c: 15.51, v: 64 }
      ]
    }
  }
];

function formatNumber(n: number, decimals: number) {
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function ChartPanel({
  instrument,
  timeframe,
  showEma,
  compact = false
}: {
  instrument: InstrumentData;
  timeframe: Timeframe;
  showEma: boolean;
  compact?: boolean;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const candles = instrument.candles[timeframe];
  const decimals = instrument.key === "INDIAVIX" ? 2 : 2;

  const { minVal, maxVal, emaPath, lastCandle } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const c of candles) {
      if (c.l < min) min = c.l;
      if (c.h > max) max = c.h;
    }
    const pad = (max - min) * 0.14 || 1;
    min -= pad;
    max += pad;

    const w = 360;
    const h = 165;
    const stepX = w / candles.length;

    const pts = candles.map((c, idx) => {
      const avg = (c.o + c.c) / 2;
      const x = idx * stepX + stepX / 2;
      const y = h - ((avg - min) / (max - min)) * (h - 28) - 18;
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    });

    return {
      minVal: min,
      maxVal: max,
      emaPath: pts.join(" "),
      lastCandle: candles[candles.length - 1]
    };
  }, [candles]);

  const activeCandle = hoverIdx !== null ? candles[hoverIdx] : lastCandle;
const chartW = 490;
const chartH = 230;
  const stepX = chartW / candles.length;

  const priceToY = (p: number) =>
    chartH - ((p - minVal) / (maxVal - minVal)) * (chartH - 28) - 18;

  const lastY = priceToY(lastCandle.c);

  return (
    <div className={`term-chart-pane ${compact ? "compact" : ""}`}>
      <div className="term-chart-meta">
        <div className="term-chart-title">
          <strong>{instrument.fullName}</strong>
          <span>· {timeframe} · {instrument.segment}</span>
        </div>
        <div className="term-ohlc">
          <span>O <b>{formatNumber(activeCandle.o, decimals)}</b></span>
          <span>H <b>{formatNumber(activeCandle.h, decimals)}</b></span>
          <span>L <b>{formatNumber(activeCandle.l, decimals)}</b></span>
          <span className={activeCandle.c >= activeCandle.o ? "pos" : "neg"}>
            C <b>{formatNumber(activeCandle.c, decimals)}</b>
          </span>
        </div>
      </div>

      <div className="term-svg-wrap" onMouseLeave={() => setHoverIdx(null)}>
        <svg
          key={`${instrument.key}-${timeframe}`}
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="term-svg"
          role="img"
          aria-label={`Illustrative candlestick chart for ${instrument.fullName}`}
        >
          {/* Horizontal grid lines */}
          {[0.2, 0.45, 0.7, 0.9].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              x2={chartW}
              y1={chartH * ratio}
              y2={chartH * ratio}
              stroke="#eef1f6"
              strokeWidth="1"
            />
          ))}

          {/* Volume histogram */}
          {candles.map((c, idx) => {
            const x = idx * stepX + stepX * 0.25;
            const barW = stepX * 0.5;
            const barH = (c.v / 100) * 24;
            const isUp = c.c >= c.o;
            return (
              <rect
                key={`v-${idx}`}
                x={x}
                y={chartH - barH}
                width={barW}
                height={barH}
                rx="1.5"
                fill={isUp ? "rgba(22, 163, 74, 0.16)" : "rgba(225, 29, 72, 0.16)"}
              />
            );
          })}

          {/* EMA curve */}
          {showEma && (
            <path
              d={emaPath}
              fill="none"
              stroke="#8b35c9"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ema-line"
            />
          )}

          {/* Dotted last price guide */}
          <line
            x1="0"
            x2={chartW}
            y1={lastY}
            y2={lastY}
            stroke="#8b35c9"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.55"
          />

          {/* Candlesticks */}
          {candles.map((c, idx) => {
            const cx = idx * stepX + stepX / 2;
            const yHigh = priceToY(c.h);
            const yLow = priceToY(c.l);
            const yOpen = priceToY(c.o);
            const yClose = priceToY(c.c);
            const isUp = c.c >= c.o;
            const bodyTop = Math.min(yOpen, yClose);
            const bodyH = Math.max(Math.abs(yClose - yOpen), 2.5);
            const color = isUp ? "#129e63" : "#e13654";
            const isHovered = hoverIdx === idx;
            const isLast = idx === candles.length - 1;

            return (
              <g
                key={`c-${idx}`}
                className={`candle-group ${isLast ? "candle-live" : ""}`}
                style={{ animationDelay: `${idx * 24}ms` }}
                onMouseEnter={() => setHoverIdx(idx)}
              >
                {isHovered && (
                  <line
                    x1={cx}
                    x2={cx}
                    y1={4}
                    y2={chartH}
                    stroke="#753ed7"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity="0.45"
                  />
                )}
                <line
                  x1={cx}
                  x2={cx}
                  y1={yHigh}
                  y2={yLow}
                  stroke={color}
                  strokeWidth={isHovered ? "1.8" : "1.25"}
                />
                <rect
                  x={cx - stepX * 0.24}
                  y={bodyTop}
                  width={stepX * 0.48}
                  height={bodyH}
                  rx="1.5"
                  fill={color}
                  opacity={isHovered ? 1 : 0.92}
                />
                <rect
                  x={idx * stepX}
                  y={0}
                  width={stepX}
                  height={chartH}
                  fill="transparent"
                  style={{ cursor: "crosshair" }}
                />
              </g>
            );
          })}
        </svg>

        <ChartWatermark />
        <div className="term-price-pill" style={{ top: `${(lastY / chartH) * 100}%` }}>
          {instrument.price}
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive 3D-tilting GoPocket Terminal showcase with dual-mode toggle
 * (Live Interactive Simulation vs. Cropped Product Screenshot).
 */
export function InteractiveTerminal({ preset = "workspace" }: InteractiveTerminalProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<"interactive" | "screenshot">("interactive");
  const [selectedSymbol, setSelectedSymbol] = useState<SymbolKey>("NIFTY");
  const [timeframe, setTimeframe] = useState<Timeframe>("5m");
  const [segment, setSegment] = useState<Segment>("NSE");
  const [showEma, setShowEma] = useState(true);
  const [dualView, setDualView] = useState(false);
  const [tilt, setTilt] = useState({ rx: 1.5, ry: -4, gx: 50, gy: 30, active: false });

  useEffect(() => {
    setViewMode("interactive");
    if (preset === "workspace") {
      setSelectedSymbol("NIFTY");
      setTimeframe("5m");
      setSegment("NSE");
      setShowEma(true);
      setDualView(true);
    } else if (preset === "scalper") {
      setSelectedSymbol("BANKNIFTY");
      setTimeframe("1m");
      setSegment("NSE");
      setShowEma(true);
      setDualView(false);
    } else if (preset === "watchlist") {
      setSelectedSymbol("SENSEX");
      setTimeframe("15m");
      setSegment("BSE");
      setShowEma(false);
      setDualView(true);
    }
  }, [preset]);

  const activeInstrument =
    INSTRUMENTS.find((item) => item.key === selectedSymbol) ?? INSTRUMENTS[0];
  const secondaryInstrument =
    selectedSymbol === "BANKNIFTY" ? INSTRUMENTS[0] : INSTRUMENTS[1];

  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 8;
    const rx = (0.5 - py) * 6;
    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ rx: 1.5, ry: -4, gx: 50, gy: 30, active: false });
  }, []);

  const handleSegmentClick = (seg: Segment) => {
    setSegment(seg);
    if (seg === "BSE") setSelectedSymbol("SENSEX");
    else setSelectedSymbol("NIFTY");
  };

  return (
    <div className="hero-visual" id="platform">
      <div className="visual-glow" />
      <div className="visual-topline">
        <span>
          <i /> GOPOCKET TERMINAL
        </span>
        <span className="preview-label">INTERACTIVE WORKSPACE</span>
      </div>

      <div
        ref={frameRef}
        className={`dashboard-frame ${tilt.active ? "is-tilting" : ""}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1350px) rotateY(${tilt.ry.toFixed(2)}deg) rotateX(${tilt.rx.toFixed(2)}deg)`
        }}
      >
        <div
          className="frame-glare"
          style={{
            background: `radial-gradient(480px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 60%)`
          }}
        />

        <div className="browser-bar">
          <div className="browser-dots">
            <i />
            <i />
            <i />
          </div>
          <div className="browser-address">
            <span className="lock-dot" /> zap.gopocket.in
          </div>
          <div className="view-mode-switch" role="tablist" aria-label="Terminal view mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "interactive"}
              className={viewMode === "interactive" ? "active" : ""}
              onClick={() => setViewMode("interactive")}
            >
              Interactive
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "screenshot"}
              className={viewMode === "screenshot" ? "active" : ""}
              onClick={() => setViewMode("screenshot")}
            >
              Real UI
            </button>
          </div>
        </div>

        {viewMode === "interactive" ? (
          <div className="interactive-terminal">
            {/* Terminal Top App Bar */}
            <div className="term-appbar">
              <div className="term-brand-chip">
                <img src="/gopocket-logo.svg" alt="GoPocket" />
              </div>
              <div className="term-segments">
                {(["NSE", "BSE", "MCX"] as Segment[]).map((seg) => (
                  <button
                    key={seg}
                    type="button"
                    className={segment === seg ? "active" : ""}
                    onClick={() => handleSegmentClick(seg)}
                  >
                    {seg}
                  </button>
                ))}
              </div>
              <div className="term-toolbar-controls">
                <div className="term-tf-group">
                  {(["1m", "5m", "15m", "1D"] as Timeframe[]).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      className={timeframe === tf ? "active" : ""}
                      onClick={() => setTimeframe(tf)}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={`term-toggle-btn ${showEma ? "active" : ""}`}
                  onClick={() => setShowEma(!showEma)}
                  title="Toggle EMA indicator"
                >
                  <SlidersHorizontal size={11} />
                  <span>EMA</span>
                </button>
                <button
                  type="button"
                  className={`term-toggle-btn hide-sm ${dualView ? "active" : ""}`}
                  onClick={() => setDualView(!dualView)}
                  title="Toggle dual chart layout"
                >
                  <Layers size={11} />
                  <span>Dual</span>
                </button>
              </div>
            </div>

            {/* Terminal Body: Watchlist + Charts */}
            <div className="term-workspace">
              <aside className="term-watchlist" aria-label="Illustrative watchlist">
                <div className="term-wl-header">
                  <span>Watchlist</span>
                  <small>5/30</small>
                </div>
                <div className="term-wl-list">
                  {INSTRUMENTS.map((item) => {
                    const active = item.key === selectedSymbol;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className={`term-wl-row ${active ? "active" : ""}`}
                        onClick={() => {
                          setSelectedSymbol(item.key);
                          setSegment(item.segment);
                        }}
                      >
                        <div className="wl-sym">
                          <strong>{item.label}</strong>
                          <span>{item.segment}</span>
                        </div>
                        <div className="wl-price">
                          <strong>{item.price}</strong>
                          <span className="pos">{item.percent}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>

              <div className={`term-charts-area ${dualView ? "workspace" : "single"}`}>
                <ChartPanel
                  instrument={activeInstrument}
                  timeframe={timeframe}
                  showEma={showEma}
                />
                {dualView && (
                  <ChartPanel
                    instrument={secondaryInstrument}
                    timeframe={timeframe === "1D" ? "15m" : "1D"}
                    showEma={showEma}
                    compact
                  />
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="cropped-screenshot-wrap">
            <img
              src="/gopocket-terminal.webp"
              alt="GoPocket Terminal showing market watchlists and two NIFTY 50 chart panels"
              className="terminal-image cropped-terminal"
            />
          </div>
        )}
      </div>

      <div className="visual-caption">
        <span className="caption-pulse" />
        <span>Click instruments, timeframes or EMA to interact</span>
        <span className="caption-separator">·</span>
        <span>Illustrative values only</span>
      </div>

      <div className="floating-note floating-note-primary">
        <span className="floating-note-icon">
          <TrendingUp size={17} />
        </span>
        <span>
          <strong>Dual-chart workspace</strong>
          <small>Synced watchlists · Indicators</small>
        </span>
      </div>

      <div className="floating-note floating-note-secondary">
        <span className="floating-note-icon amber">
          <Activity size={16} />
        </span>
        <span>
          <strong>NSE · BSE · MCX</strong>
          <small>Unified terminal access</small>
        </span>
      </div>
    </div>
  );
}
