import type { CSSProperties, ReactNode } from 'react';
import {
  suiGradientBackground, suiGradientCSS, type SUIGradientName, type SUIGradientStyle,
} from './tokens';

/** SUIGradientFill trong SUIGradient.swift: một khối tô gradient thuần. */
export function SUIGradientFill(props: {
  gradient?: SUIGradientName;
  colors?: string[];
  gradientStyle?: SUIGradientStyle | number;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const background = props.colors
    ? suiGradientCSS(props.colors, props.gradientStyle ?? 180)
    : props.gradient ? suiGradientBackground(props.gradient) : undefined;
  return <div style={{ width: '100%', height: '100%', background, ...props.style }}>{props.children}</div>;
}

/**
 * suiGradientBorder: viền gradient chạy sát mép trong (strokeBorder) của hình bo góc.
 * Dùng mask composite để chỉ tô phần viền `lineWidth`px.
 */
export function SUIGradientBorderOverlay(props: {
  colors: string[];
  cornerRadius: number;
  lineWidth?: number;
  /** Độ của SUIGradientStyle.linear; mặc định 135 như suiGradientBorder. */
  degree?: number;
  style?: CSSProperties;
}) {
  const { colors, cornerRadius, lineWidth = 1, degree = 135 } = props;
  const mask = 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)';
  return (
    <div aria-hidden="true" style={{
      position: 'absolute', inset: 0, borderRadius: cornerRadius, padding: lineWidth,
      background: suiGradientCSS(colors, degree),
      WebkitMask: mask, WebkitMaskComposite: 'xor',
      mask, maskComposite: 'exclude',
      pointerEvents: 'none', ...props.style,
    }} />
  );
}

/** Bọc nội dung trong khung relative đã gắn sẵn viền gradient. */
export function SUIWithGradientBorder(props: {
  colors: string[];
  cornerRadius: number;
  lineWidth?: number;
  degree?: number;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div style={{ position: 'relative', ...props.style }}>
      {props.children}
      <SUIGradientBorderOverlay
        colors={props.colors} cornerRadius={props.cornerRadius}
        lineWidth={props.lineWidth} degree={props.degree} />
    </div>
  );
}
