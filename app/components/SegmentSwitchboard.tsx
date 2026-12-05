"use client";

import { useState } from "react";
import { Layers } from "lucide-react";
import { Reveal } from "./Reveal";
import {
  MarketSegmentDashboard,
  MarketSegmentTabs,
  type MarketSegmentId,
} from "./MarketSegmentDashboards";

interface SegmentSwitchboardProps {
  terminalUrl: string;
}

/**
 * Market segment selector backed by dedicated, illustrative demo dashboards.
 */
export function SegmentSwitchboard({ terminalUrl }: SegmentSwitchboardProps) {
  const [activeId, setActiveId] = useState<MarketSegmentId>("equity");

  return (
    <section className="section segments-switch-section" id="segments">
      <div className="section-shell">
        <Reveal direction="up" className="switchboard-header">
          <div>
            <span className="eyebrow-chip">
              <Layers size={12} /> MARKET ARCHITECTURE
            </span>
            <h2>
              One terminal across <span>every market segment.</span>
            </h2>
          </div>
          <p>
            Explore equity, derivatives and commodity markets through one workspace for
            NSE, BSE and MCX.
          </p>
        </Reveal>

        <Reveal direction="up" delay={100} className="switchboard-shell">
          <MarketSegmentTabs activeId={activeId} onChange={setActiveId} />
          <div className="market-segment-content">
            <MarketSegmentDashboard activeId={activeId} terminalUrl={terminalUrl} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
