import { useState, type CSSProperties } from 'react';
import { SUIIcon } from './icons';
import { SUIGlass } from './SUIGlass';
import { SUIGradientBorderOverlay } from './gradient';
import { SUIColor, SUISpacing, suiFont, suiGradientCSS } from './tokens';

export type SUIButtonStyle =
  | 'defaultPrimary' | 'defaultSecondary' | 'defaultTertiary' | 'defaultText'
  | 'dangerPrimary' | 'dangerSecondary' | 'successPrimary' | 'successSecondary'
  | 'glassDefault' | 'glassHighContrast';

export type SUIButtonSize =
  | 'large' | 'medium' | 'small'
  | { height: number; horizontalPadding: number };

export interface SUIButtonProps {
  title?: string;
  style?: SUIButtonStyle;
  size?: SUIButtonSize;
  /** Tên asset (hoặc URL) — giải quyết qua SUIIcon như Image(name) trong SwiftUI. */
  iconLeft?: string;
  iconRight?: string;
  iconTint?: string;
  showsGlassShadow?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  /** Ghi đè độ rộng mặc định (SwiftUI: nút tràn đầy chiều ngang bằng frame maxWidth .infinity). */
  width?: CSSProperties['width'];
  cssStyle?: CSSProperties;
  'aria-label'?: string;
}

function sizeMetrics(size: SUIButtonSize) {
  switch (size) {
    case 'large': return { height: 48, horizontalPadding: 24, iconSize: 24 };
    case 'medium': return { height: 40, horizontalPadding: 20, iconSize: 20 };
    case 'small': return { height: 32, horizontalPadding: 16, iconSize: 16 };
    default: return { height: size.height, horizontalPadding: size.horizontalPadding, iconSize: Math.min(size.height, 24) };
  }
}

function titleColor(style: SUIButtonStyle, disabled: boolean): string {
  if (disabled) return SUIColor.Content.neutral_disabled;
  switch (style) {
    case 'defaultPrimary': case 'dangerPrimary': case 'successPrimary': case 'glassHighContrast':
      return SUIColor.Content.neutral_white;
    case 'defaultSecondary': case 'defaultText':
      return SUIColor.Content.brand_default;
    case 'defaultTertiary': case 'glassDefault':
      return SUIColor.Content.neutral_strong;
    case 'dangerSecondary':
      return SUIColor.Content.danger_default;
    case 'successSecondary':
      return SUIColor.Content.success_default;
  }
}

function fillBackground(style: SUIButtonStyle, disabled: boolean): string | undefined {
  if (disabled) {
    switch (style) {
      case 'defaultTertiary': case 'defaultText': return SUIColor.Background.neutral_white;
      default: return SUIColor.Background.neutral_disabled;
    }
  }
  switch (style) {
    case 'defaultPrimary': return SUIColor.Background.brand_strong;
    case 'defaultSecondary': return SUIColor.Background.brand_medium;
    case 'defaultTertiary': return suiGradientCSS(['#FFFFFF', '#F4F4F4'], 180);
    case 'dangerPrimary': return SUIColor.Background.danger_strong;
    case 'dangerSecondary': return SUIColor.Background.danger_medium;
    case 'successPrimary': return SUIColor.Background.success_strong;
    case 'successSecondary': return SUIColor.Background.success_medium;
    case 'defaultText': case 'glassDefault': case 'glassHighContrast': return undefined;
  }
}

function borderColors(style: SUIButtonStyle, disabled: boolean): string[] {
  if (style === 'defaultTertiary') return ['#EDEDED', '#DBDBDB'];
  if (disabled) return [];
  switch (style) {
    case 'defaultPrimary': return ['#6ED7FF', '#6ED7FF00', '#6ED7FF'];
    case 'defaultSecondary': return ['#C6D9FF', '#E7EFFF66', '#C6D9FF'];
    case 'dangerPrimary': case 'dangerSecondary': case 'successPrimary': case 'successSecondary':
      return ['#FFFFFFCC', '#FFFFFF00'];
    default: return [];
  }
}

/**
 * SUIButton (SUIButton.swift): nút chuẩn V5. Mặc định tràn đầy chiều ngang như
 * frame(maxWidth: .infinity) — truyền `width="auto"` để nút hẹp theo nội dung (giống .fixedSize()).
 * Icon chỉ có tint riêng thì khi disabled tint chuyển sang màu disabled, như V5Button gốc.
 */
export function SUIButton({
  title = '',
  style = 'defaultPrimary',
  size = 'large',
  iconLeft = '',
  iconRight = '',
  iconTint,
  showsGlassShadow = true,
  disabled = false,
  onClick,
  width,
  cssStyle,
  'aria-label': ariaLabel,
}: SUIButtonProps) {
  const { height, horizontalPadding, iconSize } = sizeMetrics(size);
  const isIconOnly = !title && !!iconLeft && !iconRight;
  const isGlass = style === 'glassDefault' || style === 'glassHighContrast';
  const radius = height / 2;
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const resolvedIconTint = iconTint === undefined ? undefined
    : disabled ? SUIColor.Content.neutral_disabled : iconTint;
  const borders = borderColors(style, disabled);

  return (
    <span style={{
      position: 'relative', display: 'flex', flexShrink: 0,
      width: width ?? '100%', alignSelf: 'stretch', ...cssStyle,
    }}>
      {isGlass && !disabled && (
        <span style={{ position: 'absolute', inset: 0 }}>
          <SUIGlass
            cornerRadius={radius}
            showsShadow={showsGlassShadow}
            shadowStyle="md"
            overlayColor={style === 'glassHighContrast' ? 'rgba(255,255,255,0.1)' : undefined}
            usesClearGlass={style === 'glassHighContrast'} />
        </span>
      )}
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        onClick={onClick}
        onPointerDown={() => !disabled && setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        style={{
          position: 'relative', flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          gap: SUISpacing.x4, height, minWidth: isIconOnly ? height : undefined,
          paddingInline: isIconOnly ? 0 : horizontalPadding,
          borderRadius: radius, border: 'none', cursor: disabled ? 'default' : 'pointer',
          background: fillBackground(style, disabled),
          color: titleColor(style, disabled),
          opacity: pressed ? 0.7 : 1,
          fontFamily: 'inherit', paddingTop: 0, paddingBottom: 0,
          boxShadow: focused ? '0 0 0 2px #FFFFFF, 0 0 0 4px #3079FF' : undefined,
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <SUIIcon name={iconLeft} size={iconSize} tint={resolvedIconTint} />
        {title && (
          <span style={{
            ...suiFont('bold', size === 'large' ? 'md' : 'sm'),
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {title}
          </span>
        )}
        <SUIIcon name={iconRight} size={iconSize} tint={resolvedIconTint} />
      </button>
      {borders.length > 0 && (
        <SUIGradientBorderOverlay colors={borders} cornerRadius={radius} degree={135} />
      )}
    </span>
  );
}
