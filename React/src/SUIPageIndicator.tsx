import type { CSSProperties } from 'react';
import { SUIGlass } from './SUIGlass';
import { SUIColor } from './tokens';

export type SUIPageIndicatorType = 'dot' | 'slider';

export interface SUIPageIndicatorConfig {
  dotSize?: { width: number; height: number };
  sliderSize?: { width: number; height: number };
  dotCornerRadius?: number;
  activeColor?: string;
  inactiveColor?: string;
  backgroundColor?: string;
  backgroundCornerRadius?: number;
  stackSpacing?: number;
  contentInsets?: { top: number; leading: number; bottom: number; trailing: number };
  hidesForSinglePage?: boolean;
  glassOverlayColor?: string;
}

export const SUIPageIndicatorDefaultConfig: Required<Omit<SUIPageIndicatorConfig, 'glassOverlayColor'>> = {
  dotSize: { width: 6, height: 6 },
  sliderSize: { width: 40, height: 4 },
  dotCornerRadius: 3,
  activeColor: SUIColor.Background.brand_strong,
  inactiveColor: SUIColor.Background.neutral_disabled,
  backgroundColor: 'transparent',
  backgroundCornerRadius: 11,
  stackSpacing: 4,
  contentInsets: { top: 8, leading: 8, bottom: 8, trailing: 8 },
  hidesForSinglePage: true,
};

function preferredSize(numberOfPages: number, type: SUIPageIndicatorType, config: SUIPageIndicatorConfig) {
  const dotSize = config.dotSize ?? SUIPageIndicatorDefaultConfig.dotSize;
  const sliderSize = config.sliderSize ?? SUIPageIndicatorDefaultConfig.sliderSize;
  const insets = config.contentInsets ?? SUIPageIndicatorDefaultConfig.contentInsets;
  const spacing = config.stackSpacing ?? SUIPageIndicatorDefaultConfig.stackSpacing;
  if (numberOfPages <= 0) return { width: 0, height: 0 };
  const horizontal = insets.leading + insets.trailing;
  const vertical = insets.top + insets.bottom;
  if (type === 'slider') {
    return { width: Math.ceil(horizontal + sliderSize.width), height: Math.ceil(vertical + sliderSize.height) };
  }
  const width = horizontal + numberOfPages * dotSize.width + Math.max(0, numberOfPages - 1) * spacing;
  return { width: Math.ceil(width), height: Math.ceil(vertical + dotSize.height) };
}

/** SUIPageIndicator: chấm hoặc thanh trượt báo trang. */
export function SUIPageIndicator(props: {
  numberOfPages: number;
  currentIndex: number;
  type?: SUIPageIndicatorType;
  config?: SUIPageIndicatorConfig;
  showsGlassBackground?: boolean;
  style?: CSSProperties;
}) {
  const { numberOfPages, currentIndex, type = 'dot', showsGlassBackground = false, style } = props;
  const config = { ...SUIPageIndicatorDefaultConfig, ...props.config };
  const hidesForSinglePage = config.hidesForSinglePage;

  if (numberOfPages <= 0 || (hidesForSinglePage && numberOfPages <= 1)) return null;

  const selected = Math.min(Math.max(currentIndex, 0), Math.max(0, numberOfPages - 1));
  const size = preferredSize(numberOfPages, type, config);
  const insets = config.contentInsets;

  return (
    <div
      role="img"
      aria-label={`Page ${selected + 1} of ${numberOfPages}`}
      style={{
        position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: size.width, height: size.height, flexShrink: 0,
        padding: `${insets.top}px ${insets.trailing}px ${insets.bottom}px ${insets.leading}px`,
        boxSizing: 'border-box', borderRadius: config.backgroundCornerRadius,
        overflow: 'hidden', ...style,
      }}
    >
      {showsGlassBackground ? (
        <span style={{ position: 'absolute', inset: 0 }}>
          <SUIGlass cornerRadius={config.backgroundCornerRadius} showsShadow={false}
            overlayColor={config.glassOverlayColor} />
        </span>
      ) : (
        <span style={{ position: 'absolute', inset: 0, background: config.backgroundColor, borderRadius: config.backgroundCornerRadius }} />
      )}
      <span style={{ position: 'relative' }}>
        {type === 'dot' ? (
          <span style={{ display: 'flex', gap: config.stackSpacing }}>
            {Array.from({ length: numberOfPages }, (_, index) => (
              <span key={index} style={{
                width: config.dotSize.width, height: config.dotSize.height,
                borderRadius: config.dotCornerRadius,
                background: index === selected ? config.activeColor : config.inactiveColor,
                transition: 'background-color 0.2s ease',
              }} />
            ))}
          </span>
        ) : (() => {
          const track = config.sliderSize;
          const thumbWidth = Math.max(track.height, track.width / Math.max(1, numberOfPages));
          const travel = Math.max(0, track.width - thumbWidth);
          const progress = numberOfPages > 1 ? selected / (numberOfPages - 1) : 0;
          return (
            <span style={{
              position: 'relative', display: 'block', width: track.width, height: track.height,
              borderRadius: track.height / 2, background: config.inactiveColor,
            }}>
              <span style={{
                position: 'absolute', left: progress * travel, top: 0,
                width: thumbWidth, height: track.height, borderRadius: track.height / 2,
                background: config.activeColor, transition: 'left 0.25s ease-in-out',
              }} />
            </span>
          );
        })()}
      </span>
    </div>
  );
}
