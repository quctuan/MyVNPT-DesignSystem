import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SUIIcon } from './icons';
import {
  SUIEnvironment, SUIColor,
  type SUIFontSizeKey, type SUIFontWeight,
} from './tokens';

/** Biểu tượng của một bước: tên asset hoặc SF Symbol (system). */
export type SUIStepIcon =
  | { kind: 'asset'; name: string }
  | { kind: 'system'; name: string };

export const suiStepIconAsset = (name: string): SUIStepIcon => ({ kind: 'asset', name });
export const suiStepIconSystem = (name: string): SUIStepIcon => ({ kind: 'system', name: name });

export type SUIStepProgressStyle = 'stepBar' | 'tracking';
export type SUIStepProgressState = 'completed' | 'current' | 'upcoming';

export interface SUIStepProgressItem {
  title?: string;
  icon?: SUIStepIcon;
  completedIcon?: SUIStepIcon;
  currentIcon?: SUIStepIcon;
  upcomingIcon?: SUIStepIcon;
  accessibilityLabel?: string;
}

export interface SUIStepProgressAppearance {
  backgroundColor: string;
  borderColor?: string;
  borderWidth?: number;
  iconTintColor: string;
  titleColor: string;
  dotColor: string;
  nodeSize?: number;
}

export interface SUIStepProgressConfig {
  style: SUIStepProgressStyle;
  contentInsets: { top: number; leading: number; bottom: number; trailing: number };
  nodeSize: number;
  iconSize: number;
  dotSize: number;
  nodeSpacing?: number | null;
  lineHeight: number;
  completedLineColor: string;
  upcomingLineColor: string;
  showsTitles: boolean;
  titleWeight: SUIFontWeight;
  titleSize: SUIFontSizeKey;
  titleTopSpacing: number;
  titleHeight: number;
  titleWidth: number;
  titleNumberOfLines: number;
  titleAlignment: 'leading' | 'center' | 'trailing';
  completedAppearance: SUIStepProgressAppearance;
  currentAppearance: SUIStepProgressAppearance;
  upcomingAppearance: SUIStepProgressAppearance;
  defaultCompletedIcon?: SUIStepIcon | null;
  defaultCurrentIcon?: SUIStepIcon | null;
  defaultUpcomingIcon?: SUIStepIcon | null;
  allowsStepSelection: boolean;
  animationDuration: number;
}

// SUIStepProgressConfig.stepBar() / .tracking() trong SUIStepProgress.swift.
export function suiStepProgressStepBarConfig(): SUIStepProgressConfig {
  const primary = SUIColor.Background.brand_strong;
  const titleColor = SUIColor.Content.neutral_strong;
  const upcoming = SUIColor.Background.neutral_disabled;
  return {
    style: 'stepBar',
    contentInsets: { top: 0, leading: 12, bottom: 0, trailing: 12 },
    nodeSize: 26, iconSize: 12, dotSize: 8, nodeSpacing: 86, lineHeight: 3,
    completedLineColor: primary, upcomingLineColor: upcoming,
    showsTitles: true, titleWeight: 'medium', titleSize: 'xs',
    titleTopSpacing: 8, titleHeight: 32, titleWidth: 80, titleNumberOfLines: 2, titleAlignment: 'center',
    completedAppearance: {
      backgroundColor: primary, borderColor: primary, iconTintColor: '#FFFFFF',
      titleColor, dotColor: primary, nodeSize: 24,
    },
    currentAppearance: {
      backgroundColor: primary, borderColor: '#FFFFFF', borderWidth: 2, iconTintColor: '#FFFFFF',
      titleColor: primary, dotColor: '#FFFFFF', nodeSize: 24,
    },
    upcomingAppearance: {
      backgroundColor: '#FFFFFF', borderColor: upcoming, borderWidth: 1,
      iconTintColor: SUIColor.Content.neutral_medium, titleColor, dotColor: upcoming, nodeSize: 24,
    },
    defaultCompletedIcon: suiStepIconSystem('checkmark'),
    defaultCurrentIcon: null,
    defaultUpcomingIcon: null,
    allowsStepSelection: false,
    animationDuration: 0.25,
  };
}

export function suiStepProgressTrackingConfig(): SUIStepProgressConfig {
  const primary = SUIColor.Background.brand_strong;
  const neutral = SUIColor.Background.neutral_disabled;
  return {
    style: 'tracking',
    contentInsets: { top: 0, leading: 0, bottom: 0, trailing: 0 },
    nodeSize: 32, iconSize: 20, dotSize: 0, nodeSpacing: null, lineHeight: 5,
    completedLineColor: primary, upcomingLineColor: neutral,
    showsTitles: false, titleWeight: 'medium', titleSize: 'xs',
    titleTopSpacing: 6, titleHeight: 0, titleWidth: 64, titleNumberOfLines: 1, titleAlignment: 'center',
    completedAppearance: {
      backgroundColor: primary, iconTintColor: '#FFFFFF', titleColor: primary, dotColor: '#FFFFFF',
    },
    currentAppearance: {
      backgroundColor: primary, iconTintColor: '#FFFFFF', titleColor: primary, dotColor: '#FFFFFF',
    },
    upcomingAppearance: {
      backgroundColor: neutral, iconTintColor: primary, titleColor: neutral, dotColor: neutral,
    },
    defaultCompletedIcon: null,
    defaultCurrentIcon: null,
    defaultUpcomingIcon: null,
    allowsStepSelection: false,
    animationDuration: 0.25,
  };
}

export interface SUIStepProgressProps {
  /** Dùng một trong hai dạng khởi tạo của SwiftUI: items + currentIndex, hoặc totalSteps + icons. */
  items?: SUIStepProgressItem[];
  totalSteps?: number;
  icons?: (SUIStepIcon | null)[];
  currentIndex: number;
  config?: SUIStepProgressConfig;
  onSelectStep?: (index: number) => void;
  style?: CSSProperties;
}

const TITLE_MIN_WIDTH = 80;
const TITLE_MAX_HEIGHT = 32;
const TITLE_SINGLE_LINE_OFFSET_Y = 8;

function stepIconNode(icon: SUIStepIcon, size: number, tint: string) {
  // asset và system đều giải quyết qua SUIIcon; system hiện hỗ trợ các tên trong registry (checkmark...).
  return <SUIIcon name={icon.name} size={size} tint={tint} />;
}

/**
 * SUIStepProgress: tiến trình theo bước. currentIndex bắt đầu từ 0; kiểu tracking không có tiêu đề.
 * Dạng totalSteps ép kiểu tracking + ẩn tiêu đề + không cho chọn bước, như initializer thứ hai trong Swift.
 */
export function SUIStepProgress(props: SUIStepProgressProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);

  const isTrackingInit = props.totalSteps !== undefined;
  const baseConfig = props.config
    ?? (isTrackingInit ? suiStepProgressTrackingConfig() : suiStepProgressStepBarConfig());
  const config: SUIStepProgressConfig = isTrackingInit
    ? { ...baseConfig, style: 'tracking', showsTitles: false, allowsStepSelection: false }
    : baseConfig;
  const items = props.items ?? [];
  const trackingIcons = props.icons ?? [];
  const trackingCount = Math.max(0, props.totalSteps ?? 0);

  const isTracking = config.style === 'tracking';
  const count = isTracking ? trackingCount : items.length;
  const showsTitles = config.style === 'stepBar' && config.showsTitles;
  const current = count === 0 ? -1 : Math.min(Math.max(props.currentIndex, 0), count - 1);

  const maxNode = Math.max(
    config.nodeSize,
    config.completedAppearance.nodeSize ?? config.nodeSize,
    config.currentAppearance.nodeSize ?? config.nodeSize,
    config.upcomingAppearance.nodeSize ?? config.nodeSize,
  );
  const titleWidth = Math.max(config.titleWidth, TITLE_MIN_WIDTH);
  const titleHeight = showsTitles ? Math.min(Math.max(config.titleHeight, 0), TITLE_MAX_HEIGHT) : 0;
  const titleTop = Math.max(config.titleTopSpacing, TITLE_SINGLE_LINE_OFFSET_Y);
  const totalHeight = config.contentInsets.top + maxNode
    + (showsTitles ? titleTop + titleHeight : 0) + config.contentInsets.bottom;

  const progress = (() => {
    if (count <= 1 || current < 0) return 0;
    const last = count - 1;
    if (!isTracking) return current / last;
    // Tracking: vạch hoàn thành chạy qua node hiện tại và nửa khoảng tới node kế; node cuối thì đầy.
    return current === count - 1 ? 1 : (current + 0.5) / last;
  })();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const stateAt = (index: number): SUIStepProgressState =>
    (index < current ? 'completed' : index === current ? 'current' : 'upcoming');
  const appearanceAt = (state: SUIStepProgressState): SUIStepProgressAppearance =>
    state === 'completed' ? config.completedAppearance
      : state === 'current' ? config.currentAppearance : config.upcomingAppearance;

  const iconAt = (index: number, state: SUIStepProgressState): SUIStepIcon | null | undefined => {
    if (!isTracking && index >= 0 && index < items.length) {
      const item = items[index];
      const own = state === 'completed' ? (item.completedIcon ?? item.icon)
        : state === 'current' ? (item.currentIcon ?? item.icon) : (item.upcomingIcon ?? item.icon);
      if (own) return own;
    }
    if (isTracking && index >= 0 && index < trackingIcons.length && trackingIcons[index]) {
      return trackingIcons[index];
    }
    return state === 'completed' ? config.defaultCompletedIcon
      : state === 'current' ? config.defaultCurrentIcon : config.defaultUpcomingIcon;
  };

  const titleAt = (index: number): string =>
    (!isTracking && index >= 0 && index < items.length ? (items[index].title ?? '') : '');

  const centers = (): number[] => {
    if (count === 0) return [];
    const inset = config.contentInsets;
    const available = Math.max(0, width - inset.leading - inset.trailing);
    if (count === 1) return [inset.leading + available / 2];
    if (config.nodeSpacing !== undefined && config.nodeSpacing !== null) {
      const content = count * maxNode + (count - 1) * config.nodeSpacing;
      const start = inset.leading + Math.max(0, (available - content) / 2) + maxNode / 2;
      return Array.from({ length: count }, (_, i) => start + i * (maxNode + config.nodeSpacing!));
    }
    const first = inset.leading + maxNode / 2;
    const last = width - inset.trailing - maxNode / 2;
    const step = Math.max(0, last - first) / (count - 1);
    return Array.from({ length: count }, (_, i) => first + i * step);
  };

  const isSingleLine = (text: string): boolean => {
    if (!showsTitles || !text) return false;
    if (config.titleNumberOfLines === 1) return true;
    // Ước lượng bề rộng ≈ 0.55 × cỡ chữ mỗi ký tự, như bản Swift (không đo chữ qua UIKit).
    const sizePx = { xxs: 10, xs: 12, sm: 14, md: 16, lg: 18, xl: 20, xl2: 24, xl3: 28, xl4: 32, xl5: 36, xl6: 40 }[config.titleSize];
    return text.length * sizePx * 0.55 <= titleWidth;
  };

  const xs = centers();
  const lineY = config.contentInsets.top + maxNode / 2;
  const lineLeft = xs[0] ?? 0;
  const lineWidth = xs.length > 1 ? (xs[xs.length - 1] - xs[0]) : 0;

  return (
    <div ref={containerRef} style={{ position: 'relative', height: totalHeight, width: '100%', ...props.style }}>
      {xs.length > 1 && (
        <>
          <div style={{
            position: 'absolute', left: lineLeft, top: lineY - config.lineHeight / 2,
            width: lineWidth, height: config.lineHeight,
            borderRadius: config.lineHeight / 2, background: config.upcomingLineColor,
          }} />
          <div style={{
            position: 'absolute', left: lineLeft, top: lineY - config.lineHeight / 2,
            width: lineWidth * progress, height: config.lineHeight,
            borderRadius: config.lineHeight / 2, background: config.completedLineColor,
            transition: `width ${config.animationDuration}s ease-in-out`,
          }} />
        </>
      )}
      {xs.map((x, index) => {
        const state = stateAt(index);
        const look = appearanceAt(state);
        const size = look.nodeSize ?? config.nodeSize;
        const icon = iconAt(index, state);
        const showsRing = config.style === 'stepBar' && state === 'current';
        const showsDot = config.style === 'stepBar' && !icon && state !== 'completed' && config.dotSize > 0;
        const selectable = config.style === 'stepBar' && config.allowsStepSelection;
        const label = !isTracking && items[index]
          ? (items[index].accessibilityLabel ?? items[index].title ?? `Step ${index + 1}`)
          : `Step ${index + 1}`;
        const valueText = state === 'completed'
          ? SUIEnvironment.localize('completed_order') : state === 'current' ? 'Current' : 'Upcoming';

        const node = (
          <span style={{
            position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: size, height: size, flexShrink: 0,
          }}>
            <span style={{
              width: size, height: size, borderRadius: '50%',
              background: look.backgroundColor,
              border: (look.borderWidth ?? 0) > 0 ? `${look.borderWidth}px solid ${look.borderColor ?? 'transparent'}` : undefined,
              boxSizing: 'border-box',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              ...(showsRing ? { boxShadow: `0 0 0 3px #FFFFFF, 0 0 0 4px ${SUIColor.Border.brand_default}` } : {}),
            }}>
              {icon && stepIconNode(icon, config.iconSize, look.iconTintColor)}
              {showsDot && (
                <span style={{ width: config.dotSize, height: config.dotSize, borderRadius: '50%', background: look.dotColor }} />
              )}
            </span>
          </span>
        );

        return (
          <div key={index}>
            {selectable ? (
              <button
                type="button"
                aria-label={label}
                aria-current={state === 'current' ? 'step' : undefined}
                data-state={valueText}
                onClick={() => props.onSelectStep?.(index)}
                style={{
                  position: 'absolute', left: x - size / 2, top: lineY - size / 2,
                  padding: 0, border: 'none', background: 'none', cursor: 'pointer', lineHeight: 0,
                }}
              >
                {node}
              </button>
            ) : (
              <span
                role="img"
                aria-label={label}
                data-state={valueText}
                style={{
                  position: 'absolute', left: x - size / 2, top: lineY - size / 2, lineHeight: 0,
                }}
              >
                {node}
              </span>
            )}
            {showsTitles && (
              <div style={{
                position: 'absolute',
                left: x - titleWidth / 2,
                top: config.contentInsets.top + maxNode + titleTop
                  - (isSingleLine(titleAt(index)) ? TITLE_SINGLE_LINE_OFFSET_Y : 0),
                width: titleWidth, height: titleHeight,
                fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                fontSize: { xxs: 10, xs: 12, sm: 14, md: 16, lg: 18, xl: 20, xl2: 24, xl3: 28, xl4: 32, xl5: 36, xl6: 40 }[config.titleSize],
                fontWeight: config.titleWeight === 'bold' ? 700 : config.titleWeight === 'medium' ? 500 : 400,
                color: look.titleColor,
                textAlign: config.titleAlignment === 'center' ? 'center'
                  : config.titleAlignment === 'trailing' ? 'right' : 'left',
                overflow: 'hidden',
                display: '-webkit-box', WebkitBoxOrient: 'vertical',
                WebkitLineClamp: config.titleNumberOfLines === 0 ? undefined : config.titleNumberOfLines,
              }}>
                {titleAt(index)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
