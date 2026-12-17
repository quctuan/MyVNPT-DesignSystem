import type { CSSProperties } from 'react';
import { SUIShadow, type SUIShadowName } from './tokens';

export interface SUIGlassProps {
  cornerRadius?: number;
  showsShadow?: boolean;
  shadowStyle?: SUIShadowName;
  overlayColor?: string;
  usesClearGlass?: boolean;
  style?: CSSProperties;
}

/**
 * SUIGlass trong SUIGlass.swift. iOS 26 dùng Liquid Glass hệ thống; trên web mô phỏng bằng
 * nền mờ trắng + backdrop blur (thinMaterial ~ trắng 0.4 + blur, ultraThinMaterial nhạt hơn),
 * phủ thêm lớp overlayColor (mặc định trắng 20%) và viền sáng trong 1px như bản fallback.
 */
export function SUIGlass({
  cornerRadius = 20,
  showsShadow = true,
  shadowStyle = 'lg',
  overlayColor,
  usesClearGlass = false,
  style,
}: SUIGlassProps) {
  const overlay = overlayColor ?? 'rgba(255,255,255,0.2)';
  const base = usesClearGlass ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.42)';
  const blur = usesClearGlass ? 'blur(6px) saturate(1.2)' : 'blur(18px) saturate(1.5)';
  const outer = showsShadow ? SUIShadow[shadowStyle].css : undefined;
  const inset = usesClearGlass ? undefined : 'inset 0 0 0 1px rgba(255,255,255,0.5)';
  return (
    <div aria-hidden="true" style={{
      width: '100%', height: '100%', borderRadius: cornerRadius,
      background: `linear-gradient(${overlay}, ${overlay}), ${base}`,
      backdropFilter: blur, WebkitBackdropFilter: blur,
      boxShadow: [outer, inset].filter(Boolean).join(', ') || undefined,
      pointerEvents: 'none',
      ...style,
    }} />
  );
}

/** Lớp glass phủ kín một khung relative (thay cho modifier suiGlass). */
export function SUIGlassBackground(props: SUIGlassProps & { children?: React.ReactNode }) {
  const { children, style, ...glass } = props;
  return (
    <div style={{ position: 'relative', ...style }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <SUIGlass {...glass} />
      </div>
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}
