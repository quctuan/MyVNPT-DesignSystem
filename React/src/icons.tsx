import { createContext, useContext, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { SUIColor } from './tokens';

/**
 * Ảnh asset trong SwiftUI được gọi bằng tên (Image("ic_xmark_line")).
 * Trên web, tên đó được giải quyết theo thứ tự:
 * 1. `SUIImageResolverContext` do app chủ cấp (map sang URL thật trong xcassets đã xuất ra web),
 * 2. URL/path nếu tên trông như đường dẫn,
 * 3. Bộ SVG nội bộ vẽ lại theo đúng tên asset của thư viện (xem registry bên dưới).
 * Không giải quyết được thì không vẽ gì — giống SUIIcon với tên rỗng.
 */
export type SUIImageResolver = (name: string) => ReactNode | string | undefined;

export const SUIImageResolverContext = createContext<SUIImageResolver | undefined>(undefined);

export function useSUIIconResolver(): SUIImageResolver | undefined {
  return useContext(SUIImageResolverContext);
}

// MARK: - Registry SVG vẽ lại theo tên asset

type IconProps = { size?: number };

function StrokeIcon({ size = 24, children, strokeWidth = 1.7 }: IconProps & {
  children: ReactNode; strokeWidth?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

/** Icon filled kiểu template: hình khối màu chữ, chi tiết bên trong là khoảng trống (mask). */
function FilledIcon({ size = 24, shape, cutout }: IconProps & { shape: ReactNode; cutout: ReactNode }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <mask id={id}>
        <g fill="white">{shape}</g>
        <g stroke="black" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{cutout}</g>
      </mask>
      <rect width="24" height="24" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}

const circleShape = <circle cx="12" cy="12" r="10" />;

export const SUIIconRegistry: Record<string, (props: IconProps) => ReactNode> = {
  ic_xmark_line: ({ size }) => (
    <StrokeIcon size={size}><path d="M6 6l12 12M18 6L6 18" /></StrokeIcon>
  ),
  ic_xmark_small_line: ({ size }) => (
    <StrokeIcon size={size} strokeWidth={1.5}><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></StrokeIcon>
  ),
  ic_chevron_right_line: ({ size }) => (
    <StrokeIcon size={size}><path d="M9 5l7 7-7 7" /></StrokeIcon>
  ),
  ic_arrow_left_line: ({ size }) => (
    <StrokeIcon size={size}><path d="M21 12H3M9 5l-7 7 7 7" /></StrokeIcon>
  ),
  ic_arrow_right_line: ({ size }) => (
    <StrokeIcon size={size}><path d="M3 12h18M15 5l7 7-7 7" /></StrokeIcon>
  ),
  ic_arrow_curve_up_right_line: ({ size }) => (
    <StrokeIcon size={size}><path d="M20 4h-6m6 0v6m0-6L10 14M9 20H6a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h4" /></StrokeIcon>
  ),
  ic_arrow_up_filled: ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3.5L19 10h-4.2v9.5H9.2V10H5z" />
    </svg>
  ),
  ic_ellipsis_horizontal_line: ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" />
    </svg>
  ),
  ic_house_line: ({ size }) => (
    <StrokeIcon size={size}>
      <path d="M4 11l8-7 8 7M6.5 9.3V20h11V9.3M10 20v-5h4v5" />
    </StrokeIcon>
  ),
  ic_headphone_mic_line: ({ size }) => (
    <StrokeIcon size={size}>
      <path d="M4.5 18v-3a7.5 7.5 0 0 1 15 0v3" />
      <rect x="3.5" y="14" width="4" height="7" rx="2" />
      <rect x="16.5" y="14" width="4" height="7" rx="2" />
      <path d="M19.5 21h-3a4 4 0 0 1-4-4v-1" />
    </StrokeIcon>
  ),
  ic_plus_line: ({ size }) => (
    <StrokeIcon size={size}><path d="M12 5v14M5 12h14" /></StrokeIcon>
  ),
  ic_copy_line: ({ size }) => (
    <StrokeIcon size={size}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" transform="translate(2 2)" />
    </StrokeIcon>
  ),
  ic_arrow_right_arrow_left_line: ({ size }) => (
    <StrokeIcon size={size}>
      <path d="M3 8h13M13 4l4 4-4 4M21 16H8M11 12l-4 4 4 4" />
    </StrokeIcon>
  ),
  ic_check_circle_filled: ({ size }) => (
    <FilledIcon size={size} shape={circleShape} cutout={<path d="M8 12.4l2.6 2.6L16.2 9.4" />} />
  ),
  ic_badge_check_filled: ({ size }) => (
    <FilledIcon size={size} shape={circleShape} cutout={<path d="M8 12.4l2.6 2.6L16.2 9.4" />} />
  ),
  ic_xmark_circle_filled: ({ size }) => (
    <FilledIcon size={size} shape={circleShape} cutout={<path d="M9 9l6 6M15 9l-6 6" />} />
  ),
  ic_exclamation_circle_filled: ({ size }) => (
    <FilledIcon size={size} shape={circleShape} cutout={<path d="M12 7v6" />} />
  ),
  ic_exclamation_triangle_filled: ({ size }) => (
    <FilledIcon size={size}
      shape={<path d="M12 3.6L22 20.4H2z" stroke="none" fill="white" strokeWidth={0} />}
      cutout={<><path d="M12 10v4.6" /><circle cx="12" cy="17.2" r="0.6" fill="black" stroke="none" /></>} />
  ),
  v5_home_pull_refresh: ({ size }) => (
    <StrokeIcon size={size} strokeWidth={2}>
      <path d="M20 12a8 8 0 1 1-2.34-5.66M20.5 3v4.8h-4.8" />
    </StrokeIcon>
  ),
  checkmark: ({ size }) => (
    <StrokeIcon size={size} strokeWidth={2.2}><path d="M5 12.5l4.5 4.5L19 7.5" /></StrokeIcon>
  ),
};

function isPathLike(name: string): boolean {
  return /^(https?:|data:|blob:|\/|\.\.?\/)/.test(name) || /\.(png|jpe?g|svg|webp|gif|avif)(\?.*)?$/i.test(name);
}

/** Giải quyết một tên asset thành node/URL, chưa tính tint. */
export function resolveSUIAsset(
  name: string,
  resolver: SUIImageResolver | undefined,
): ReactNode | string | undefined {
  const resolved = resolver?.(name);
  if (resolved !== undefined) return resolved;
  if (isPathLike(name)) return name;
  return undefined;
}

// MARK: - SUIIcon / SUIRemoteImage (port Core/SUIImage.swift)

export interface SUIIconProps {
  name: string;
  size: number;
  tint?: string;
  style?: CSSProperties;
}

export function SUIIcon({ name, size, tint, style }: SUIIconProps) {
  const resolver = useSUIIconResolver();
  if (!name) return null;

  const resolved = resolveSUIAsset(name, resolver);
  let content: ReactNode;
  if (typeof resolved === 'string') {
    content = (
      <img src={resolved} alt="" draggable={false}
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
    );
  } else if (resolved !== undefined) {
    content = resolved;
  } else if (SUIIconRegistry[name]) {
    content = SUIIconRegistry[name]({ size });
  } else {
    return null;
  }

  return (
    <span aria-hidden="true" style={{
      display: 'inline-flex', flexShrink: 0, width: size, height: size,
      color: tint, lineHeight: 0, ...style,
    }}>
      {content}
    </span>
  );
}

export type SUIImageRatioName =
  | 'square' | 'wide' | 'portrait' | 'landscape' | 'avatar' | 'voucherThumb' | 'voucherLine';

// SUIImageRatio.assetName trong SUIImage.swift.
export const SUIImageRatio: Record<SUIImageRatioName, string> = {
  square: 'popup_default_ratio11',
  wide: 'popup_default_ratio21',
  portrait: 'popup_default_ratio34',
  landscape: 'popup_default_ratio43',
  avatar: 'ic_avatar_default_user',
  voucherThumb: 'Thumb_Voucher_Default_List',
  voucherLine: 'ic_voucher_line_default',
};

export interface SUIRemoteImageProps {
  urlString: string;
  placeholder?: string;
  fallback?: SUIImageRatioName;
  tint?: string;
  contentMode?: 'fill' | 'fit';
  style?: CSSProperties;
}

export function SUIRemoteImage({
  urlString, placeholder, fallback, tint, contentMode = 'fill', style,
}: SUIRemoteImageProps) {
  const resolver = useSUIIconResolver();
  const [failed, setFailed] = useState(false);
  const trimmed = urlString.trim();
  const isRemote = /^https?:/i.test(trimmed);

  const renderAsset = (name: string): ReactNode => {
    const resolved = resolveSUIAsset(name, resolver);
    if (typeof resolved === 'string') {
      return (
        <img src={resolved} alt="" draggable={false}
          style={{ width: '100%', height: '100%', objectFit: contentMode === 'fit' ? 'contain' : 'cover', display: 'block' }} />
      );
    }
    if (resolved !== undefined) return resolved;
    if (SUIIconRegistry[name]) {
      return (
        <span style={{ display: 'inline-flex', width: '100%', height: '100%', color: tint }}>
          <span style={{ width: '100%', height: '100%', display: 'inline-flex' }}>
            {SUIIconRegistry[name]({ size: 24 })}
          </span>
        </span>
      );
    }
    return null;
  };

  let content: ReactNode = null;
  if (isRemote && !failed) {
    content = (
      <img src={trimmed} alt="" draggable={false} onError={() => setFailed(true)}
        style={{
          width: '100%', height: '100%', display: 'block',
          objectFit: contentMode === 'fit' ? 'contain' : 'cover',
          ...(tint ? { filter: 'brightness(0) saturate(100%)' } : {}),
        }} />
    );
  } else if (!isRemote && trimmed && !failed) {
    content = renderAsset(trimmed);
  } else if (failed && fallback) {
    content = renderAsset(SUIImageRatio[fallback]);
  } else if (placeholder) {
    content = renderAsset(placeholder);
  }

  return (
    <span style={{
      display: 'block', overflow: 'hidden', width: '100%', height: '100%',
      background: content ? undefined : SUIColor.Gray.s100, ...style,
    }}>
      {content}
    </span>
  );
}
