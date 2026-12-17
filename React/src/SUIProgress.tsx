import { useId, type CSSProperties } from 'react';
import { SUIIcon } from './icons';
import { suiGradientCSS } from './tokens';

export interface SUIProgressColorRule {
  minimumPercentage: number;
  colors: string[];
}

export interface SUIProgressConfig {
  trackColor?: string;
  progressColors?: string[];
  lowProgressColors?: string[];
  /** Dưới hoặc bằng ngưỡng này (và > 0) thì dùng lowProgressColors. Đơn vị phần trăm. */
  lowProgressThreshold?: number;
  colorRules?: SUIProgressColorRule[];
  trackImage?: string;
  progressImage?: string;
  centerImage?: string | null;
  centerImageTint?: string;
  lineHeight?: number;
  lineCornerRadius?: number;
  circleLineWidth?: number;
  /** Radian, mặc định -π/2 (12 giờ). */
  circleStartAngle?: number;
  circleClockwise?: boolean;
  centerImageSize?: { width: number; height: number };
  animationDuration?: number;
}

export const SUIProgressConfigStandard: Required<
  Pick<SUIProgressConfig, 'trackColor' | 'progressColors' | 'lowProgressColors' | 'lowProgressThreshold' | 'lineHeight' | 'circleLineWidth' | 'circleStartAngle' | 'circleClockwise' | 'animationDuration'>
> = {
  trackColor: '#EDEDED',
  progressColors: ['#3079FF', '#83AFFF'],
  lowProgressColors: ['#FF5040', '#FF9187'],
  lowProgressThreshold: 20,
  lineHeight: 12,
  circleLineWidth: 12,
  circleStartAngle: -Math.PI / 2,
  circleClockwise: false,
  animationDuration: 0.25,
};

export const SUIProgressConfigCircle: SUIProgressConfig = { trackColor: '#FFFFFF' };

/** SUIProgressConfig.colors(forPercentage:) — rule >= ngưỡng thắng, rồi tới ngưỡng thấp, rồi mặc định. */
export function suiProgressColors(config: SUIProgressConfig, percentage: number): string[] {
  const value = Math.max(0, Math.min(100, Number.isFinite(percentage) ? percentage : 0));
  const rules = (config.colorRules ?? []).filter((r) => value >= r.minimumPercentage && r.colors.length > 0);
  if (rules.length > 0) {
    return rules.reduce((best, r) => (r.minimumPercentage > best.minimumPercentage ? r : best)).colors;
  }
  const low = config.lowProgressColors ?? SUIProgressConfigStandard.lowProgressColors;
  const threshold = config.lowProgressThreshold ?? SUIProgressConfigStandard.lowProgressThreshold;
  if (value > 0 && value <= threshold && low.length > 0) return low;
  return config.progressColors ?? SUIProgressConfigStandard.progressColors;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

/** SUILineProgress — thanh tiến độ ngang; progress từ 0 đến 1. */
export function SUILineProgress(props: {
  progress: number;
  config?: SUIProgressConfig;
  label?: string;
  style?: CSSProperties;
}) {
  const { progress, config = {}, label, style } = props;
  const value = clamp01(progress);
  const height = Math.max(1, config.lineHeight ?? SUIProgressConfigStandard.lineHeight);
  const radius = Math.min(config.lineCornerRadius ?? height / 2, height / 2);
  const colors = suiProgressColors(config, value * 100);
  const fill = colors.length > 0 ? colors : [config.trackColor ?? SUIProgressConfigStandard.trackColor];
  const duration = config.animationDuration ?? SUIProgressConfigStandard.animationDuration;
  const trackColor = config.trackColor ?? SUIProgressConfigStandard.trackColor;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      style={{
        position: 'relative', height, borderRadius: radius, overflow: 'hidden',
        background: config.trackImage ? undefined : trackColor, width: '100%', ...style,
      }}
    >
      {config.trackImage && (
        <img src={config.trackImage} alt="" draggable={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      )}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: `${value * 100}%`,
        overflow: 'hidden', borderRadius: radius,
        transition: `width ${duration}s ease-in-out`,
      }}>
        {config.progressImage ? (
          <img src={config.progressImage} alt="" draggable={false}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{
            position: 'absolute', inset: 0,
            background: suiGradientCSS(fill, 90),
          }} />
        )}
      </div>
    </div>
  );
}

/**
 * SUICircleProgress — vòng tiến độ; đặt kích thước bằng prop `size` (mặc định 96 như Preview).
 * Gradient góc của SwiftUI được mô phỏng bằng gradient tuyến tính chéo trên SVG.
 */
export function SUICircleProgress(props: {
  progress: number;
  config?: SUIProgressConfig;
  size?: number;
  label?: string;
  style?: CSSProperties;
}) {
  const { progress, config = SUIProgressConfigCircle, size = 96, label, style } = props;
  const value = clamp01(progress);
  const lineWidth = config.circleLineWidth ?? SUIProgressConfigStandard.circleLineWidth;
  const startAngleDeg = ((config.circleStartAngle ?? SUIProgressConfigStandard.circleStartAngle) * 180) / Math.PI;
  const clockwise = config.circleClockwise ?? SUIProgressConfigStandard.circleClockwise;
  const duration = config.animationDuration ?? SUIProgressConfigStandard.animationDuration;
  const colors = suiProgressColors(config, value * 100);
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const inner = size - lineWidth;
  const r = Math.max(0, (inner - lineWidth) / 2);
  const cx = inner / 2;
  const centerImage = config.centerImage === undefined ? 'ic_arrow_right_arrow_left_line' : config.centerImage;
  const centerSize = config.centerImageSize ?? { width: 24, height: 24 };

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.trunc(value * 100)}
      style={{
        position: 'relative', width: size, height: size, flexShrink: 0,
        padding: lineWidth / 2, boxSizing: 'border-box', ...style,
      }}
    >
      <svg width={inner} height={inner} viewBox={`0 0 ${inner} ${inner}`} style={{ display: 'block' }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            {colors.map((c, i) => (
              <stop key={i} offset={colors.length === 1 ? 0 : i / (colors.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cx} r={r} fill="none"
          stroke={config.trackColor ?? '#FFFFFF'} strokeWidth={lineWidth} />
        <g transform={`rotate(${startAngleDeg} ${cx} ${cx})${clockwise ? '' : ` translate(${inner} 0) scale(-1 1)`}`}>
          <circle
            cx={cx} cy={cx} r={r} fill="none"
            stroke={`url(#${gradientId})`} strokeWidth={lineWidth} strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${value * 100} 100`}
            style={{ transition: `stroke-dasharray ${duration}s ease-in-out` }} />
        </g>
      </svg>
      {centerImage && (
        <span style={{
          position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
          display: 'inline-flex', lineHeight: 0,
        }}>
          <SUIIcon name={centerImage} size={centerSize.width} tint={config.centerImageTint} />
        </span>
      )}
    </div>
  );
}
