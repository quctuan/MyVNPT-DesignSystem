import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { SUIColor, suiReduceMotion } from './tokens';

export type SUISkeletonStyle = 'shimmer' | 'pulse';

/** Cấu hình skeleton. shimmer: dải sáng chạy ngang; pulse: cả khối sáng/mờ tại chỗ. */
export interface SUISkeletonConfig {
  colors: string[];
  background: string;
  locations?: number[];
  cornerRadius?: number;
  animationDuration?: number;
  style?: SUISkeletonStyle;
}

export const SUISkeletonDefaultConfig: SUISkeletonConfig = {
  colors: ['#DEDEDE80', '#A2A2A2', '#DEDEDE80'],
  background: '#E6E6E6',
  locations: [0, 0.5, 1],
  cornerRadius: 8,
  animationDuration: 2,
  style: 'shimmer',
};

function makePulse(color: string): SUISkeletonConfig {
  return {
    colors: [color, color], background: color, locations: [0, 1],
    cornerRadius: 8, animationDuration: 1.8, style: 'pulse',
  };
}

/** Khối lớn (banner): nền nhạt sáng/mờ nhẹ, không có vệt chạy ngang. */
export const SUISkeletonPulseConfig: SUISkeletonConfig = makePulse(SUIColor.Background.neutral_medium);
/** Như pulse nhưng nền gần trắng, cho skeleton phủ cả một thẻ trắng. */
export const SUISkeletonSoftPulseConfig: SUISkeletonConfig = makePulse(SUIColor.Background.neutral_light);

function SUISkeletonFill(props: {
  config: SUISkeletonConfig;
  cornerRadius?: number;
  style?: CSSProperties;
}) {
  const { config, cornerRadius, style } = props;
  const ref = useRef<HTMLDivElement>(null);
  const radius = cornerRadius ?? config.cornerRadius ?? 8;
  const duration = (config.animationDuration ?? 1.2) * 1000;
  const isPulse = config.style === 'pulse';

  useEffect(() => {
    const el = ref.current;
    if (!el || suiReduceMotion()) return;
    let anim: Animation;
    if (isPulse) {
      // Sáng/mờ tại chỗ 0.65..1 theo cos như SUISkeletonFill gốc; keyframes xấp xỉ bằng 3 mốc.
      anim = el.animate(
        [{ opacity: 1 }, { opacity: 0.65, offset: 0.5 }, { opacity: 1 }],
        { duration, iterations: Infinity, easing: 'ease-in-out' });
    } else {
      anim = el.animate(
        [{ backgroundPositionX: '0%' }, { backgroundPositionX: '100%' }],
        { duration, iterations: Infinity, easing: 'linear' });
    }
    return () => anim.cancel();
  }, [isPulse, duration]);

  const locations = config.locations ?? config.colors.map((_, i) => (config.colors.length === 1 ? 0 : i / (config.colors.length - 1)));
  const gradientStops = config.colors
    .map((color, i) => `${color} ${(locations[i] ?? 0) * 100}%`)
    .join(', ');
  const backgroundImage = isPulse ? undefined : `linear-gradient(90deg, ${gradientStops})`;

  return (
    <div ref={ref} aria-hidden="true" style={{
      position: 'absolute', inset: 0, borderRadius: radius, overflow: 'hidden',
      background: config.background, backgroundImage, backgroundSize: isPulse ? undefined : '300% 100%',
      ...style,
    }} />
  );
}

/**
 * suiSkeleton: nội dung vẫn được layout nên skeleton đúng kích thước; khi loading thì không bấm được.
 * (Modifier trên View của SwiftUI; bản React là component bọc.)
 */
export function SUISkeleton(props: {
  isLoading: boolean;
  config?: SUISkeletonConfig;
  cornerRadius?: number;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const { isLoading, config = SUISkeletonDefaultConfig, cornerRadius, children, style } = props;
  return (
    <div style={{ position: 'relative', ...style }} aria-hidden={isLoading || undefined}>
      <div style={{
        opacity: isLoading ? 0 : 1,
        pointerEvents: isLoading ? 'none' : undefined,
      }}>
        {children}
      </div>
      {isLoading && <SUISkeletonFill config={config} cornerRadius={cornerRadius} />}
    </div>
  );
}

export type SUISectionState = 'loading' | 'hidden' | 'visible';

/** suiSection: loading hiện skeleton, hidden bỏ khỏi layout, visible hiện nội dung. */
export function SUISection(props: {
  state: SUISectionState;
  config?: SUISkeletonConfig;
  cornerRadius?: number;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const { state, config, cornerRadius, children, style } = props;
  if (state === 'hidden') return null;
  return (
    <SUISkeleton isLoading={state === 'loading'} config={config} cornerRadius={cornerRadius} style={style}>
      {children}
    </SUISkeleton>
  );
}
