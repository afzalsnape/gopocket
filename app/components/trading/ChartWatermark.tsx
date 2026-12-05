interface ChartWatermarkProps {
  size?: "standard" | "compact" | "micro";
  className?: string;
}

export function ChartWatermark({ size = "standard", className = "" }: ChartWatermarkProps) {
  return (
    <img
      src="/gopocket-logo.svg"
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`chart-watermark chart-watermark--${size} ${className}`.trim()}
    />
  );
}
