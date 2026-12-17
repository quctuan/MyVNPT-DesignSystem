import type { CSSProperties } from 'react';
import { SUIColor, suiFont, suiGradientCSS, type SUIFontSizeKey, type SUIFontWeight } from './tokens';

export interface SUIBarChartItem {
  label: string;
  value: number;
}

export interface SUIBarChartConfig {
  barWidth?: number;
  barMinHeightRatio?: number;
  barMaxCornerRadius?: number;
  barMinColor?: string;
  /** Tên gradient của SUIGradient (mặc định brand01) hoặc mảng màu tuỳ ý. */
  barGradient?: import('./tokens').SUIGradientName | string[];
  labelWeight?: SUIFontWeight;
  labelSize?: SUIFontSizeKey;
  labelColor?: string;
  labelSelectedColor?: string;
  labelAreaHeight?: number;
  labelBarSpacing?: number;
  pillBackgroundColor?: string;
  pillCornerRadius?: number;
}

const defaultConfig: Required<Omit<SUIBarChartConfig, 'barGradient'>> & { barGradient: SUIBarChartConfig['barGradient'] } = {
  barWidth: 12,
  barMinHeightRatio: 0.08,
  barMaxCornerRadius: 12,
  barMinColor: SUIColor.Background.neutral_light,
  barGradient: 'brand01',
  labelWeight: 'regular',
  labelSize: 'xxs',
  labelColor: SUIColor.Content.neutral_light,
  labelSelectedColor: SUIColor.Content.neutral_strong,
  labelAreaHeight: 13,
  labelBarSpacing: 4,
  pillBackgroundColor: '#E5E5EA',
  pillCornerRadius: 4,
};

function barBackground(gradient: SUIBarChartConfig['barGradient']): string {
  if (Array.isArray(gradient)) return suiGradientCSS(gradient, 45);
  const known: Record<string, string[]> = {
    brand01: ['#3079FF', '#00A3F4'],
    borderAI: ['#4788FF', '#EBF1FF', '#33ADFF'],
    linearBG02: ['#E2F1FB', '#F2F8FD', '#EFF6FA'],
    gray50toWhite: ['#FFFFFF', '#F4F4F4'],
    gray50to100: ['#F4F4F4', '#EDEDED'],
  };
  return suiGradientCSS(known[gradient ?? 'brand01'] ?? known.brand01, 45);
}

/**
 * SUIBarChart: biểu đồ cột. onSelect để chạm chọn cột; không truyền thì không phản hồi.
 * Nhãn bên phải/trên của cột đã chọn trở nên đậm màu (labelSelectedColor) như bản gốc.
 */
export function SUIBarChart(props: {
  items: SUIBarChartItem[];
  selectedIndex?: number | null;
  config?: SUIBarChartConfig;
  height?: number;
  onSelect?: (index: number) => void;
  style?: CSSProperties;
}) {
  const { items, selectedIndex, height = 120, onSelect, style } = props;
  const c = { ...defaultConfig, ...props.config };
  const maxValue = items.reduce((max, item) => Math.max(max, item.value), Number.NEGATIVE_INFINITY);
  const safeMax = !Number.isFinite(maxValue) || maxValue === 0 ? 1 : maxValue;
  const barRadius = Math.min(c.barWidth / 2, c.barMaxCornerRadius);

  return (
    <div style={{ display: 'flex', height, width: '100%', ...style }}>
      {items.map((item, index) => {
        const ratio = Math.max(c.barMinHeightRatio, item.value / safeMax);
        const isMinBar = ratio <= c.barMinHeightRatio;
        const isSelected = selectedIndex === index;
        const labelColor = isSelected || (selectedIndex !== null && selectedIndex !== undefined && selectedIndex < index)
          ? c.labelSelectedColor : c.labelColor;
        return (
          <div
            key={index}
            role={onSelect ? 'button' : undefined}
            aria-pressed={onSelect ? isSelected : undefined}
            onClick={onSelect ? () => onSelect(index) : undefined}
            style={{
              flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
              gap: c.labelBarSpacing, cursor: onSelect ? 'pointer' : undefined,
            }}
          >
            <div style={{
              flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', minHeight: 0,
            }}>
              <div style={{
                width: c.barWidth, height: `${ratio * 100}%`,
                borderRadius: isMinBar ? c.barWidth / 2 : barRadius,
                background: isMinBar ? c.barMinColor : barBackground(c.barGradient),
              }} />
            </div>
            <div style={{
              height: c.labelAreaHeight, position: 'relative', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span aria-hidden="true" style={{
                position: 'absolute', inset: 0, borderRadius: c.pillCornerRadius,
                background: c.pillBackgroundColor, opacity: isSelected ? 1 : 0,
              }} />
              <span style={{
                position: 'relative', ...suiFont(c.labelWeight, c.labelSize),
                color: labelColor, whiteSpace: 'nowrap',
              }}>
                {item.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
