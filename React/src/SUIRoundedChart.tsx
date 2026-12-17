import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { SUIIconRegistry, resolveSUIAsset, useSUIIconResolver } from './icons';

export interface SUIRoundedChartConfig {
  backgroundColor?: string;
  backgroundCircleFillColor?: string;
  backgroundCircleStrokeColor?: string;
  backgroundCircleLineWidth?: number;
  trackGradientColors?: string[];
  trackGradientLocations?: number[];
  arcBorderColor?: string;
  arcBorderWidth?: number;
  progressRedThreshold?: number;
  progressGradientZero?: string[];
  progressGradientRed?: string[];
  progressGradientBlue?: string[];
  progressGradientLocations?: number[];
  outerRadiusWidthRatio?: number;
  outerRadiusHeightRatio?: number;
  lineWidthRatio?: number;
  centerYOffset?: number;
  innerRingImageName?: string;
  innerRingRadiusOffset?: number;
  innerRingBottomOffset?: number;
  animationDuration?: number;
  heightRatio?: number;
}

export const SUIRoundedChartDefaultConfig: Required<SUIRoundedChartConfig> = {
  backgroundColor: '#EAF6FF',
  backgroundCircleFillColor: 'rgba(221,234,244,0.55)',
  backgroundCircleStrokeColor: 'rgba(200,214,227,0.45)',
  backgroundCircleLineWidth: 2,
  trackGradientColors: ['#F5FAFE', '#B0C4D8'],
  trackGradientLocations: [0, 0.93],
  arcBorderColor: 'rgba(118,116,116,0.1)',
  arcBorderWidth: 1,
  progressRedThreshold: 0.15,
  progressGradientZero: ['#F5FAFE', '#B0C4D8'],
  progressGradientRed: ['#EA6060', '#F77878', '#F9C9C9'],
  progressGradientBlue: ['#3079FF', '#78B8F7', '#C9E1F9'],
  progressGradientLocations: [0, 0.55, 1],
  outerRadiusWidthRatio: 0.47,
  outerRadiusHeightRatio: 1.17,
  lineWidthRatio: 0.32,
  centerYOffset: 18,
  innerRingImageName: 'ic_chart_inner_ring',
  innerRingRadiusOffset: 0.58,
  innerRingBottomOffset: 0.14,
  animationDuration: 0.55,
  heightRatio: 0.43,
};

function stops(colors: string[], locations: number[]) {
  return colors.map((color, i) => (
    <stop key={i} offset={locations[i] ?? (colors.length === 1 ? 0 : i / (colors.length - 1))} stopColor={color} />
  ));
}

/**
 * SUIRoundedChart: biểu đồ vòng cung nửa trên, vẽ lại bằng SVG theo đúng hình học của SUIRoundedChart.swift.
 * Tâm vòng nằm dưới đáy khung (centerYOffset), tiến độ chuyển màu đỏ khi <= progressRedThreshold.
 * Viền band được vẽ bằng hai cung trong/ngoài thay cho stroke của hình band khép kín.
 */
export function SUIRoundedChart(props: {
  progress: number;
  configuration?: SUIRoundedChartConfig;
  style?: CSSProperties;
}) {
  const c = { ...SUIRoundedChartDefaultConfig, ...props.configuration };
  const value = Math.max(0, Math.min(1, Number.isFinite(props.progress) ? props.progress : 0));
  const colors = value <= 0 ? c.progressGradientZero
    : value <= c.progressRedThreshold ? c.progressGradientRed : c.progressGradientBlue;

  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const resolver = useSUIIconResolver();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const resolvedInnerRing = resolveSUIAsset(c.innerRingImageName, resolver);
  const innerRingSrc = typeof resolvedInnerRing === 'string' ? resolvedInnerRing : undefined;
  const hasInnerRingGlyph = resolvedInnerRing === undefined && SUIIconRegistry[c.innerRingImageName];

  if (width === 0) {
    return (
      <div ref={containerRef} style={{ width: '100%', aspectRatio: `1 / ${c.heightRatio}`, ...props.style }} />
    );
  }

  const height = width * c.heightRatio;
  const cx = width / 2;
  const cy = height + c.centerYOffset;
  const outer = Math.min(width * c.outerRadiusWidthRatio, height * c.outerRadiusHeightRatio);
  const lineWidth = outer * c.lineWidthRatio;
  const arcRadius = outer - lineWidth / 2;

  const arcPath = (radius: number, fraction: number) => {
    const startX = cx - radius;
    const endAngle = Math.PI + fraction * Math.PI;
    const endX = cx + radius * Math.cos(endAngle);
    const endY = cy + radius * Math.sin(endAngle);
    const largeArc = fraction > 0.5 ? 1 : 0;
    return `M ${startX} ${cy} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY}`;
  };
  const semicircle = (radius: number) => arcPath(radius, 1);
  const wedgePath = `M ${cx - outer} ${cy} A ${outer} ${outer} 0 0 1 ${cx + outer} ${cy} L ${cx} ${cy} Z`;
  const innerRingWidth = (arcRadius - lineWidth * c.innerRingRadiusOffset) * 2;
  const innerRingBottom = cy - lineWidth * c.innerRingBottomOffset;

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`${Math.round(value * 100)}%`}
      style={{ width: '100%', height, position: 'relative', overflow: 'hidden', ...props.style }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block' }}>
        <defs>
          <linearGradient id={`${uid}-track`} x1="0" y1={cy - arcRadius} x2="0" y2={cy}
            gradientUnits="userSpaceOnUse">
            {stops(c.trackGradientColors, c.trackGradientLocations)}
          </linearGradient>
          <linearGradient id={`${uid}-progress`} x1="0" y1="0" x2="0" y2="1">
            {stops(colors, c.progressGradientLocations)}
          </linearGradient>
        </defs>
        <rect x="0" y="0" width={width} height={height} fill={c.backgroundColor} />
        <path d={wedgePath} fill={c.backgroundCircleFillColor} />
        <path d={wedgePath} fill="none" stroke={c.backgroundCircleStrokeColor}
          strokeWidth={c.backgroundCircleLineWidth} />
        {c.arcBorderWidth > 0 && (
          <>
            <path d={semicircle(outer)} fill="none" stroke={c.arcBorderColor} strokeWidth={c.arcBorderWidth} />
            <path d={semicircle(outer - lineWidth)} fill="none" stroke={c.arcBorderColor} strokeWidth={c.arcBorderWidth} />
          </>
        )}
        <path d={semicircle(arcRadius)} fill="none" stroke={`url(#${uid}-track)`}
          strokeWidth={lineWidth} strokeLinecap="butt" />
        <path
          d={semicircle(arcRadius)} fill="none" stroke={`url(#${uid}-progress)`}
          strokeWidth={lineWidth} strokeLinecap="butt"
          pathLength={1}
          strokeDasharray={`${value <= 0 ? 0.001 : value} 1`}
          style={{ transition: `stroke-dasharray ${c.animationDuration}s ease-in-out` }} />
      </svg>
      {(innerRingSrc || hasInnerRingGlyph) && (
        <div style={{
          position: 'absolute', left: cx - innerRingWidth / 2,
          bottom: Math.max(0, height - innerRingBottom),
          width: innerRingWidth, display: 'flex', justifyContent: 'center', pointerEvents: 'none',
        }}>
          {innerRingSrc
            ? <img src={innerRingSrc} alt="" draggable={false} style={{ width: '100%', height: 'auto', display: 'block' }} />
            : <span style={{ lineHeight: 0 }}>{SUIIconRegistry[c.innerRingImageName]({ size: innerRingWidth })}</span>}
        </div>
      )}
    </div>
  );
}
