import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useBoundValue } from './hooks';
import { SUIIcon } from './icons';
import { SUIGlass } from './SUIGlass';
import { SUIColor, SUISpacing, suiFont } from './tokens';

export interface SUITabbarTab {
  title: string;
  icon: string;
}

export interface SUITabbarProps {
  tabs: SUITabbarTab[];
  selectedIndex?: number;
  onSelectedIndexChange?: (index: number) => void;
  quickActionIcon?: string;
  upArrowIndex?: number;
  onScrollToTop?: (index: number) => void;
  onQuickAction?: () => void;
  style?: CSSProperties;
}

const BAR_HEIGHT = 64;
const INSET = 4;

/**
 * SUITabbar — thay V5Tabbar: thanh glass nổi, pill thương hiệu trượt theo tab, nút quick action tròn bên phải.
 * Kéo pill để đổi tab; tab ở upArrowIndex (đang được chọn) đổi thành mũi tên "lên đầu trang"
 * và bấm thì gọi onScrollToTop.
 */
export function SUITabbar(props: SUITabbarProps) {
  const {
    tabs, quickActionIcon, upArrowIndex, onScrollToTop, onQuickAction, style,
  } = props;
  const [selectedIndex, setSelectedIndex] = useBoundValue(
    props.selectedIndex, props.onSelectedIndexChange, 0);
  const [dragProgress, setDragProgress] = useState<number | null>(null);
  const [barWidth, setBarWidth] = useState(320);
  const barRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; lastX: number; lastT: number; velocity: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  const count = Math.max(tabs.length, 1);
  const itemWidth = (barWidth - INSET * 2) / count;
  const pillWidth = Math.min(itemWidth, 100);
  const progress = dragProgress ?? selectedIndex;

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const measure = () => setBarWidth(el.clientWidth);
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const progressFromX = (clientX: number) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || itemWidth <= 0) return selectedIndex;
    const raw = (clientX - rect.left - INSET) / itemWidth - 0.5;
    return Math.min(Math.max(raw, 0), count - 1);
  };

  const handleTap = (index: number) => {
    if (upArrowIndex === index && selectedIndex === index) onScrollToTop?.(index);
    else setSelectedIndex(index);
  };

  return (
    <div style={{
      display: 'flex', gap: SUISpacing.x16, height: BAR_HEIGHT, width: '100%', ...style,
    }}>
      <div
        ref={barRef}
        style={{
          position: 'relative', flex: 1, height: BAR_HEIGHT, borderRadius: BAR_HEIGHT / 2,
          touchAction: 'pan-y', userSelect: 'none',
        }}
        onPointerDown={(e) => {
          dragRef.current = { startX: e.clientX, lastX: e.clientX, lastT: performance.now(), velocity: 0, moved: false };
          (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const drag = dragRef.current;
          if (!drag) return;
          if (Math.abs(e.clientX - drag.startX) >= 8) drag.moved = true;
          const now = performance.now();
          const dt = Math.max(1, now - drag.lastT);
          drag.velocity = (e.clientX - drag.lastX) / dt;
          drag.lastX = e.clientX;
          drag.lastT = now;
          if (drag.moved) setDragProgress(progressFromX(e.clientX));
        }}
        onPointerUp={(e) => {
          const drag = dragRef.current;
          dragRef.current = null;
          if (!drag?.moved) return;
          suppressClickRef.current = true;
          const predicted = progressFromX(e.clientX + drag.velocity * 160);
          const target = Math.min(Math.max(Math.round(predicted), 0), count - 1);
          setDragProgress(null);
          if (target !== selectedIndex) setSelectedIndex(target);
        }}
        onPointerCancel={() => { dragRef.current = null; setDragProgress(null); }}
      >
        <span style={{ position: 'absolute', inset: 0 }}>
          <SUIGlass cornerRadius={BAR_HEIGHT / 2} showsShadow shadowStyle="lg" />
        </span>
        <span style={{
          position: 'absolute', top: INSET, height: BAR_HEIGHT - INSET * 2, borderRadius: 999,
          width: pillWidth, background: SUIColor.Background.brand_strong,
          left: INSET + itemWidth * progress + (itemWidth - pillWidth) / 2,
          transition: dragProgress === null ? 'left 0.34s cubic-bezier(0.3, 1.25, 0.4, 1)' : 'none',
        }} />
        <div style={{
          position: 'relative', zIndex: 1, display: 'flex', height: '100%',
          paddingInline: INSET, boxSizing: 'border-box',
        }}>
          {tabs.map((tab, index) => {
            const isSelected = index === selectedIndex;
            const isUpArrow = upArrowIndex === index && isSelected;
            const iconSize = isUpArrow ? 28 : isSelected ? 25 : 24;
            const color = isSelected ? SUIColor.Content.neutral_white : SUIColor.Content.neutral_strong;
            return (
              <button
                key={index}
                type="button"
                aria-pressed={isSelected}
                aria-label={tab.title}
                onClick={() => {
                  if (suppressClickRef.current) { suppressClickRef.current = false; return; }
                  handleTap(index);
                }}
                style={{
                  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  gap: SUISpacing.x4, background: 'none', border: 'none', padding: 0,
                  cursor: 'pointer', fontFamily: 'inherit', color,
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <span style={{
                  display: 'inline-flex', lineHeight: 0,
                  transform: isSelected ? 'scale(1.04)' : 'scale(1)',
                  transition: 'transform 0.26s ease-out',
                }}>
                  <SUIIcon name={isUpArrow ? 'ic_arrow_up_filled' : tab.icon} size={iconSize} tint={color} />
                </span>
                {!isUpArrow && (
                  <span style={{
                    ...suiFont(isSelected ? 'bold' : 'medium', 'xxs'),
                    color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    maxWidth: '100%',
                  }}>
                    {tab.title}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {quickActionIcon && (
        <button
          type="button" onClick={onQuickAction} aria-label="Quick action"
          style={{
            position: 'relative', flexShrink: 0, width: BAR_HEIGHT, height: BAR_HEIGHT,
            borderRadius: '50%', border: 'none', padding: 0, background: 'none',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
          }}
        >
          <span style={{ position: 'absolute', inset: 0 }}>
            <SUIGlass cornerRadius={BAR_HEIGHT / 2} showsShadow />
          </span>
          <span style={{ position: 'relative', display: 'inline-flex', lineHeight: 0 }}>
            <SUIIcon name={quickActionIcon} size={28} tint={SUIColor.Content.neutral_strong} />
          </span>
        </button>
      )}
    </div>
  );
}
