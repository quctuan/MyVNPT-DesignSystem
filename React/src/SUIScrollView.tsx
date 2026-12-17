import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export interface SUIScrollViewProps {
  /** Vị trí cuộn hiện tại (contentOffset.y) khi controlled; đổi qua onOffsetChange. */
  offsetY?: number;
  onOffsetChange?: (offsetY: number) => void;
  showsIndicators?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
}

let scrollbarStyleInjected = false;

/**
 * SUIScrollView: khung cuộn dọc báo vị trí cuộn qua onOffsetChange (offsetY ~ contentOffset.y,
 * kéo quá đỉnh thì âm trên iOS — trình duyệt kẹp ở 0).
 */
export function SUIScrollView(props: SUIScrollViewProps) {
  const { onOffsetChange, showsIndicators = false, children, style } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [internalOffset, setInternalOffset] = useState(0);
  void internalOffset;

  useEffect(() => {
    if (showsIndicators || scrollbarStyleInjected || typeof document === 'undefined') return;
    const el = document.createElement('style');
    el.id = 'sui-scrollview-hide-scrollbar';
    el.textContent = '.sui-scrollview::-webkit-scrollbar{display:none}';
    document.head.appendChild(el);
    scrollbarStyleInjected = true;
  }, [showsIndicators]);

  return (
    <div
      ref={ref}
      className={showsIndicators ? undefined : 'sui-scrollview'}
      onScroll={(e) => {
        const y = e.currentTarget.scrollTop;
        setInternalOffset(y);
        onOffsetChange?.(y);
      }}
      style={{
        overflowY: 'auto', height: '100%', width: '100%',
        scrollbarWidth: showsIndicators ? undefined : 'none',
        WebkitOverflowScrolling: 'touch',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** suiStretchyHeader: kéo quá đỉnh thì đứng yên, cuộn xuống thì trôi chậm hơn nội dung. */
export function suiStretchyHeaderStyle(
  offsetY: number,
  height: number,
  parallaxRatio = 0.5,
): CSSProperties {
  const y = height > 0 && offsetY > 0 ? Math.min(offsetY, height) * parallaxRatio : 0;
  return { transform: `translateY(${y}px)` };
}

/** suiPinnedHeaderBackground: kéo quá đỉnh thì giãn lên trên, giữ nguyên mép dưới. */
export function suiPinnedHeaderStyle(offsetY: number, height: number): CSSProperties {
  const scale = height > 0 && offsetY < 0 ? (height - offsetY) / height : 1;
  const stretch = suiStretchyHeaderStyle(offsetY, height);
  return { ...stretch, transform: `${stretch.transform} scaleY(${scale})`, transformOrigin: 'bottom center' };
}
