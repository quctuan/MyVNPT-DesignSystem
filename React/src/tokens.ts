import type { CSSProperties } from 'react';

// Token V5 — port 1:1 từ Sources/DesignSystem/Core (SUIColor, SUILayout, SUIGradient, SUIEnvironment).
// Giá trị giữ nguyên hex/pt của bản SwiftUI; pt được dùng trực tiếp làm px trên web.

export const SUIFontFamily =
  '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

type Scale = {
  s50: string; s100: string; s200: string; s300: string; s400: string;
  s500: string; s600: string; s700: string; s800: string; s900: string;
};

export const SUIColor = {
  Brand: {
    s50: '#F5F8FF', s100: '#EAF1FF', s200: '#ACC9FF', s300: '#83AFFF', s400: '#4788FF',
    s500: '#3079FF', s600: '#2661CC', s700: '#2255B3', s800: '#183D80', s900: '#133066',
  } satisfies Scale,
  Gray: {
    s50: '#F4F4F4', s100: '#EDEDED', s200: '#E0E0E0', s300: '#D6D9DB', s400: '#C2C6C9',
    s500: '#9AA0A5', s600: '#858C93', s700: '#717981', s800: '#5D666F', s900: '#34404B',
  } satisfies Scale,
  Cyan: {
    s50: '#F0FAFF', s100: '#DCF3FF', s200: '#B9E8FF', s300: '#95DCFF', s400: '#72D1FF',
    s500: '#4FC5FF', s600: '#3F9ECC', s700: '#2F7699', s800: '#204F66', s900: '#102733',
  } satisfies Scale,
  BlueSky: {
    s50: '#EEF7FF', s100: '#DAECFF', s200: '#BDDEFF', s300: '#90CAFF', s400: '#5CACFF',
    s500: '#358AFC', s600: '#1F6AF1', s700: '#1754DE', s800: '#1A3D8E', s900: '#152756',
  } satisfies Scale,
  Sunset: {
    s50: '#FEF3EE', s100: '#FEE3D6', s200: '#FBC4AD', s300: '#F89B79', s400: '#F56F4C',
    s500: '#F1411E', s600: '#E22814', s700: '#BC1A12', s800: '#951817', s900: '#41090A',
  } satisfies Scale,
  Warm: {
    s50: '#FFF7F2', s100: '#F4E9E0', s200: '#E8D1C0', s300: '#D9B298', s400: '#C98D6E',
    s500: '#BD7252', s600: '#B05F46', s700: '#924B3C', s800: '#763F36', s900: '#331A17',
  } satisfies Scale,
  Green: {
    s50: '#ECFDF5', s100: '#D5FCE9', s200: '#A8F0CC', s300: '#81F1B9', s400: '#60E4A2',
    s500: '#33CC80', s600: '#23B56C', s700: '#189758', s800: '#0F7A45', s900: '#096537',
  } satisfies Scale,
  Yellow: {
    s50: '#FFF8EB', s100: '#FFF2D7', s200: '#FFE4AF', s300: '#FFD787', s400: '#FFCD69',
    s500: '#FFBE40', s600: '#DB9F28', s700: '#B7831C', s800: '#936811', s900: '#7A550A',
  } satisfies Scale,
  Red: {
    s50: '#FEF3F2', s100: '#FFDAD7', s200: '#FFB6AF', s300: '#FF9187', s400: '#FF7669',
    s500: '#FF5040', s600: '#DB3728', s700: '#B7291C', s800: '#80180F', s900: '#4B0C06',
  } satisfies Scale,
  // SUIColor.Content.*.color trong Swift.
  Content: {
    neutral_strong: '#34404B',
    neutral_medium: '#717981',
    neutral_light: '#9AA0A5',
    neutral_white: '#FFFFFF',
    neutral_disabled: '#9AA0A5',
    neutral_placeholder: '#C2C6C9',
    brand_default: '#3079FF',
    brand_high_contrast: '#183D80',
    danger_default: '#FF5040',
    danger_high_contrast: '#80180F',
    warning_default: '#FFBE40',
    warning_high_contrast: '#936811',
    success_default: '#33CC80',
    success_high_contrast: '#0F7A45',
  },
  // SUIColor.Border.*.color trong Swift.
  Border: {
    neutral_strong: '#9AA0A5',
    neutral_medium: '#E0E0E0',
    neutral_light: '#EDEDED',
    neutral_white: '#FFFFFF',
    brand_default: '#3079FF',
    brand_light: '#ACC9FF',
    danger_default: '#FF5040',
    danger_light: '#FFB6AF',
    warning_default: '#FFBE40',
    warning_light: '#FFE4AF',
    success_default: '#33CC80',
    success_light: '#A8F0CC',
  },
  // SUIColor.Background.*.color trong Swift.
  Background: {
    neutral_contrast: '#34404B',
    neutral_white: '#FFFFFF',
    neutral_strong: '#E0E0E0',
    neutral_medium: '#EDEDED',
    neutral_light: '#F4F4F4',
    neutral_disabled: '#E0E0E0',
    brand_strong: '#3079FF',
    brand_medium: '#EAF1FF',
    brand_light: '#F5F8FF',
    danger_strong: '#FF5040',
    danger_medium: '#FFDAD7',
    danger_light: '#FEF3F2',
    warning_strong: '#FFBE40',
    warning_medium: '#FFF2D7',
    warning_light: '#FFF8EB',
    package_feed: '#FDF1C3',
    package_feed_title: '#FCD994',
    success_strong: '#33CC80',
    success_medium: '#D5FCE9',
    success_light: '#ECFDF5',
  },
} as const;

export type SUIColorScale = keyof typeof SUIColor;

export const SUISpacing: Record<string, number> = {
  x0: 0, x2: 2, x4: 4, x6: 6, x8: 8, x10: 10, x12: 12, x14: 14, x16: 16, x18: 18, x20: 20,
  x24: 24, x26: 26, x28: 28, x30: 30, x32: 32, x36: 36, x40: 40, x44: 44, x48: 48,
  x52: 52, x56: 56, x60: 60, x64: 64, x80: 80, x96: 96, x128: 128, x160: 160,
};

export const SUIRadius: Record<string, number> = {
  none: 0, x2: 2, x4: 4, x6: 6, x8: 8, x10: 10, x12: 12, x16: 16, x20: 20, x24: 24, x32: 32, x999: 999,
};

export type SUIShadowName = 'above' | 'sm' | 'md' | 'lg' | 'xl' | 'x2l';

// Màu bóng gốc #0A0D12 với opacity theo SUIShadow trong SUILayout.swift.
const shadowBase = 'rgba(10,13,18,';
export const SUIShadow: Record<SUIShadowName, { color: string; offsetY: number; radius: number; css: string }> = {
  above: { color: `${shadowBase}0.059)`, offsetY: -4, radius: 12, css: `0 -4px 12px 0 ${shadowBase}0.059)` },
  sm: { color: `${shadowBase}0.071)`, offsetY: 1, radius: 1, css: `0 1px 1px 0 ${shadowBase}0.071)` },
  md: { color: `${shadowBase}0.102)`, offsetY: 2, radius: 4, css: `0 2px 4px 0 ${shadowBase}0.102)` },
  lg: { color: `${shadowBase}0.078)`, offsetY: 4, radius: 16, css: `0 4px 16px 0 ${shadowBase}0.078)` },
  xl: { color: `${shadowBase}0.078)`, offsetY: 20, radius: 12, css: `0 20px 12px 0 ${shadowBase}0.078)` },
  x2l: { color: `${shadowBase}0.180)`, offsetY: 24, radius: 24, css: `0 24px 24px 0 ${shadowBase}0.180)` },
};

export type SUIFontWeight = 'regular' | 'medium' | 'bold';

export const SUIFontWeightValue: Record<SUIFontWeight, number> = {
  regular: 400,
  medium: 500,
  bold: 700,
};

export const SUIFontSize = {
  xl6: 40, xl5: 36, xl4: 32, xl3: 28, xl2: 24, xl: 20, lg: 18, md: 16, sm: 14, xs: 12, xxs: 10,
} as const;
export type SUIFontSizeKey = keyof typeof SUIFontSize;

export const SUILineHeight = {
  xl6: 52, xl5: 44, xl4: 40, xl3: 36, xl2: 32, xl: 30, lg: 26, md: 24, sm: 20, xs: 16, xxs: 12,
} as const;
export type SUILineHeightKey = keyof typeof SUILineHeight;

export type SUITextStyleName =
  | 'displayXlRegular' | 'displayXlMedium' | 'displayXlBold'
  | 'displayLgRegular' | 'displayLgMedium' | 'displayLgBold'
  | 'displayMdRegular' | 'displayMdMedium' | 'displayMdBold'
  | 'displaySmRegular' | 'displaySmMedium' | 'displaySmBold'
  | 'titleXlRegular' | 'titleXlMedium' | 'titleXlBold'
  | 'titleLgRegular' | 'titleLgMedium' | 'titleLgBold'
  | 'titleMdRegular' | 'titleMdMedium' | 'titleMdBold'
  | 'bodyLgRegular' | 'bodyLgMedium' | 'bodyLgBold'
  | 'bodyMdRegular' | 'bodyMdMedium' | 'bodyMdBold'
  | 'bodyDefaultRegular' | 'bodyDefaultMedium' | 'bodyDefaultBold'
  | 'captionDefaultRegular' | 'captionDefaultMedium' | 'captionDefaultBold'
  | 'captionSmRegular' | 'captionSmMedium' | 'captionSmBold';

// Theo bảng ánh xạ size/lineHeight trong SUILayout.swift (size và lineHeight dùng cùng bậc).
const textStyleSizeKey: Record<string, SUIFontSizeKey> = {
  displayXl: 'xl6', displayLg: 'xl5', displayMd: 'xl4', displaySm: 'xl3',
  titleXl: 'xl3', titleLg: 'xl2', titleMd: 'xl',
  bodyLg: 'lg', bodyMd: 'md', bodyDefault: 'sm', captionDefault: 'xs', captionSm: 'xxs',
};

export function suiTextStyleInfo(name: SUITextStyleName): {
  weight: SUIFontWeight; size: number; lineHeight: number;
} {
  const weight: SUIFontWeight = name.endsWith('Bold') ? 'bold' : name.endsWith('Medium') ? 'medium' : 'regular';
  const family = name.replace(/(Regular|Medium|Bold)$/, '');
  const key = textStyleSizeKey[family];
  const size = SUIFontSize[key];
  return { weight, size, lineHeight: SUILineHeight[key] };
}

/** CSSProperties cho một SUITextStyle (font SF Pro Display, fallback hệ thống). */
export function suiTextStyle(name: SUITextStyleName): CSSProperties {
  const info = suiTextStyleInfo(name);
  return {
    fontFamily: SUIFontFamily,
    fontSize: info.size,
    fontWeight: SUIFontWeightValue[info.weight],
    lineHeight: `${info.lineHeight}px`,
  };
}

/** CSSProperties cho suiFont(weight, size, lineHeight?) trong SUILayout.swift. */
export function suiFont(
  weight: SUIFontWeight,
  size: number | SUIFontSizeKey,
  lineHeight?: number | SUILineHeightKey,
): CSSProperties {
  const fontSize = typeof size === 'number' ? size : SUIFontSize[size];
  const lh = lineHeight === undefined
    ? fontSize * 1.2
    : typeof lineHeight === 'number' ? lineHeight : SUILineHeight[lineHeight];
  return {
    fontFamily: SUIFontFamily,
    fontSize,
    fontWeight: SUIFontWeightValue[weight],
    lineHeight: `${lh}px`,
  };
}

export type SUIGradientStyle =
  | { kind: 'linear'; degree: number }
  | { kind: 'radial' }
  | { kind: 'angular' };

export const SUIGradientStyle = {
  linear: (degree: number): SUIGradientStyle => ({ kind: 'linear', degree }),
  radial: { kind: 'radial' } as SUIGradientStyle,
  angular: { kind: 'angular' } as SUIGradientStyle,
};

/**
 * CSS tương đương Linear/Radial/AngularGradient của SwiftUI.
 * Góc linear của SwiftUI (0 = lên trên, quay theo chiều kim đồng hồ) trùng với quy ước của CSS.
 */
export function suiGradientCSS(colors: string[], style: SUIGradientStyle | number = 180): string {
  const stops = colors.join(', ');
  if (typeof style === 'number') return `linear-gradient(${style}deg, ${stops})`;
  switch (style.kind) {
    case 'linear': return `linear-gradient(${style.degree}deg, ${stops})`;
    case 'radial': return `radial-gradient(circle, ${stops})`;
    case 'angular': return `conic-gradient(from 0deg, ${stops})`;
  }
}

export type SUIGradientName = 'brand01' | 'borderAI' | 'linearBG02' | 'gray50toWhite' | 'gray50to100';

// SUIGradient trong SUIGradient.swift: màu + hướng mặc định.
export const SUIGradient: Record<SUIGradientName, { colors: string[]; degree: number }> = {
  brand01: { colors: ['#3079FF', '#00A3F4'], degree: 45 },
  borderAI: { colors: ['#4788FF', '#EBF1FF', '#33ADFF'], degree: 45 },
  linearBG02: { colors: ['#E2F1FB', '#F2F8FD', '#EFF6FA'], degree: 180 },
  gray50toWhite: { colors: ['#FFFFFF', '#F4F4F4'], degree: 180 },
  gray50to100: { colors: ['#F4F4F4', '#EDEDED'], degree: 180 },
};

export function suiGradientBackground(name: SUIGradientName): string {
  const g = SUIGradient[name];
  return suiGradientCSS(g.colors, g.degree);
}

// MARK: - SUIEnvironment / SUIFormat (port từ Core/SUIEnvironment.swift)

/** Điểm nối duy nhất với app chủ, dùng lại đúng cơ chế của SwiftUI. App chủ gán lại các hàm này khi cần. */
export const SUIEnvironment = {
  localize: (key: string): string => key,
  isEnglish: (): boolean => false,
  msisdn: (): string | undefined => undefined,
  baseURL: (): string => '',
  get currencySuffix(): string {
    return SUIEnvironment.isEnglish() ? 'VND' : 'đ';
  },
};

/** Hành động điều hướng mà component cần từ app chủ (SUINavigator trong SwiftUI). */
export interface SUINavigator {
  pop: () => void;
  backToHome: () => void;
  showSupport: () => void;
  pushUIKit: (id: string) => void;
  presentUIKit: (id: string) => void;
}

export const defaultNavigator: SUINavigator = {
  pop: () => {},
  backToHome: () => {},
  showSupport: () => {},
  pushUIKit: () => {},
  presentUIKit: () => {},
};

const viCurrency = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 0,
});

export const SUIFormat = {
  /** `1000000` → `1.000.000đ` (port SUIFormat.currencyText). */
  currencyText(value: number | string | null | undefined, suffix?: string): string {
    if (value === null || value === undefined) return '';
    const text = typeof value === 'string' ? value.trim() : value;
    if (text === '') return '';
    const num = typeof text === 'number' ? text : Number(text);
    const formatted = Number.isFinite(num) ? viCurrency.format(Math.round(num)) : String(text);
    return `${formatted}${suffix ?? SUIEnvironment.currencySuffix}`;
  },
};

/** `prefers-reduced-motion` — SwiftUI dùng accessibilityReduceMotion cho các hiệu ứng tương tự. */
export function suiReduceMotion(): boolean {
  return typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
