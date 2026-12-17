import { useEffect, useRef, type CSSProperties } from 'react';
import { useBoundValue } from './hooks';
import { SUIIcon } from './icons';
import { SUIGlass } from './SUIGlass';
import { SUIGradientBorderOverlay } from './gradient';
import { SUIColor, SUISpacing, suiFont } from './tokens';

export type SUIPillTabSize =
  | 'large' | 'medium' | 'small'
  | { height: number; horizontalPadding: number; iconSize: number };

function pillMetrics(size: SUIPillTabSize) {
  switch (size) {
    case 'large': return { height: 40, horizontalPadding: 24, iconSize: 24 };
    case 'medium': return { height: 36, horizontalPadding: 16, iconSize: 20 };
    case 'small': return { height: 32, horizontalPadding: 12, iconSize: 16 };
    default: return size;
  }
}

/** SUIPillTabButton — thay V5PillTab. Tắt bằng prop disabled. */
export function SUIPillTabButton(props: {
  title: string;
  isSelected?: boolean;
  size?: SUIPillTabSize;
  iconLeft?: string;
  iconRight?: string;
  disabled?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  const { title, isSelected = false, size = 'medium', iconLeft = '', iconRight = '', disabled = false, onClick, style } = props;
  const m = pillMetrics(size);
  const isActive = isSelected && !disabled;
  const titleColor = disabled ? '#A3ABB2' : isSelected ? '#FFFFFF' : '#34404B';
  const iconColor = disabled ? '#A3ABB2' : isSelected ? '#FFFFFF' : '#747D86';
  const borderColors = isActive ? ['#FFFFFFCC', '#FFFFFF00'] : ['#EDEDED', '#DBDBDB'];

  return (
    <span style={{ position: 'relative', display: 'inline-flex', flexShrink: 0, ...style }}>
      <button
        type="button" disabled={disabled} onClick={onClick} aria-pressed={isSelected}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: SUISpacing.x4,
          height: m.height, paddingInline: m.horizontalPadding, borderRadius: m.height / 2,
          background: isActive ? '#34404B' : '#FFFFFF', border: 'none',
          cursor: disabled ? 'default' : 'pointer', fontFamily: 'inherit',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <SUIIcon name={iconLeft} size={m.iconSize} tint={iconColor} />
        {title && (
          <span style={{
            ...suiFont('regular', 'sm'), color: titleColor, whiteSpace: 'nowrap',
          }}>
            {title}
          </span>
        )}
        <SUIIcon name={iconRight} size={m.iconSize} tint={iconColor} />
      </button>
      <SUIGradientBorderOverlay colors={borderColors} cornerRadius={m.height / 2} />
    </span>
  );
}

export interface SUITabsBindingProps {
  titles: string[];
  selection?: number;
  onSelectionChange?: (index: number) => void;
}

/** SUIPillTabs: một hàng SUIPillTabButton cuộn ngang, chọn đúng một mục. */
export function SUIPillTabs(props: SUITabsBindingProps & { size?: SUIPillTabSize; style?: CSSProperties }) {
  const { titles, size = 'medium', style } = props;
  const [selection, setSelection] = useBoundValue(props.selection, props.onSelectionChange, 0);
  return (
    <div style={{ overflowX: 'auto', scrollbarWidth: 'none', width: '100%', ...style }}>
      <div style={{ display: 'flex', gap: SUISpacing.x8, width: 'max-content' }}>
        {titles.map((title, index) => (
          <SUIPillTabButton
            key={index} title={title} size={size}
            isSelected={index === selection}
            onClick={() => setSelection(index)} />
        ))}
      </div>
    </div>
  );
}

/**
 * SUISegmentedTabs — thay V5SegmentedControl: nền chọn dạng pill trắng trượt giữa các mục.
 * Nền chọn mô phỏng glass bằng lớp trắng mờ + bóng như Swift (SUIGlass không đổ bóng + shadow đen 14%).
 */
export function SUISegmentedTabs(props: SUITabsBindingProps & { height?: number; style?: CSSProperties }) {
  const { titles, height = 44, style } = props;
  const [selection, setSelection] = useBoundValue(props.selection, props.onSelectionChange, 0);
  const count = Math.max(1, titles.length);
  const inset = SUISpacing.x4;

  return (
    <div style={{
      position: 'relative', height, borderRadius: height / 2, padding: inset,
      background: SUIColor.Background.neutral_light, boxSizing: 'border-box', width: '100%',
      display: 'flex', ...style,
    }}>
      <div style={{
        position: 'absolute', top: inset, bottom: inset,
        left: `calc(${inset}px + ${(Math.min(Math.max(selection, 0), count - 1) / count) * 100}% - ${(Math.min(Math.max(selection, 0), count - 1) * inset * 2) / count}px)`,
        width: `calc((100% - ${inset * 2}px) / ${count})`,
        borderRadius: (height - inset * 2) / 2,
        transition: 'left 0.25s ease-in-out',
        pointerEvents: 'none',
      }}>
        <SUIGlass cornerRadius={(height - inset * 2) / 2} showsShadow={false} />
        <div style={{
          position: 'absolute', inset: 0, borderRadius: (height - inset * 2) / 2,
          boxShadow: '0 5px 10px 0 rgba(0,0,0,0.14)',
        }} />
      </div>
      {titles.map((title, index) => (
        <button
          key={index} type="button" aria-pressed={index === selection}
          onClick={() => setSelection(index)}
          style={{
            flex: 1, position: 'relative', zIndex: 1, background: 'none', border: 'none',
            cursor: 'pointer', fontFamily: 'inherit', padding: 0,
            WebkitTapHighlightColor: 'transparent',
            ...suiFont('medium', 'md'), color: SUIColor.Content.neutral_strong,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}
        >
          {title}
        </button>
      ))}
    </div>
  );
}

function StandardTabCorner({ side }: { side: 'left' | 'right' }) {
  // Mảnh bo 12px ở hai góc trên của tab đang chọn (standard_tab_states_left/right trong xcassets).
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style={{ flexShrink: 0, alignSelf: 'flex-end' }}>
      {side === 'left'
        ? <path d="M12 0 V12 H0 A12 12 0 0 1 12 0 Z" fill="#FFFFFF" />
        : <path d="M0 0 V12 H12 A12 12 0 0 0 0 0 Z" fill="#FFFFFF" />}
    </svg>
  );
}

function StandardTabItem(props: {
  title: string;
  isSelected: boolean;
  isFirst: boolean;
  isLast: boolean;
  equalWidth: boolean;
  onClick: () => void;
  registerRef?: (el: HTMLButtonElement | null) => void;
}) {
  const { title, isSelected, isFirst, isLast, equalWidth, onClick, registerRef } = props;
  return (
    <button
      ref={registerRef}
      type="button" onClick={onClick} aria-pressed={isSelected}
      style={{
        display: 'flex', alignItems: 'stretch', height: 44, padding: 0,
        background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
        flex: equalWidth ? 1 : undefined, WebkitTapHighlightColor: 'transparent',
      }}
    >
      <span style={{ opacity: isSelected && !isFirst ? 1 : 0, display: 'inline-flex' }}>
        <StandardTabCorner side="left" />
      </span>
      <span style={{
        ...suiFont(isSelected ? 'bold' : 'medium', 'sm', 'sm'),
        color: isSelected ? SUIColor.Content.brand_default : SUIColor.Content.neutral_medium,
        paddingInline: SUISpacing.x8, display: 'flex', alignItems: 'center', justifyContent: 'center',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        background: isSelected ? '#FFFFFF' : undefined,
        borderRadius: isSelected ? '20px 20px 0 0' : undefined,
        height: 44,
      }}>
        {title}
      </span>
      <span style={{ opacity: isSelected && !isLast ? 1 : 0, display: 'inline-flex' }}>
        <StandardTabCorner side="right" />
      </span>
    </button>
  );
}

/**
 * SUIStandardTabs — thay V5StandardListTab: từ 3 tab trở xuống chia đều,
 * nhiều hơn thì cuộn ngang và tự cuộn tới tab đang chọn.
 */
export function SUIStandardTabs(props: SUITabsBindingProps & { style?: CSSProperties }) {
  const { titles, style } = props;
  const [selection, setSelection] = useBoundValue(props.selection, props.onSelectionChange, 0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const equalWidths = titles.length <= 3;

  useEffect(() => {
    if (equalWidths) return;
    const container = scrollRef.current;
    const item = itemRefs.current[selection];
    if (!container || !item) return;
    const target = item.offsetLeft - (container.clientWidth - item.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [selection, equalWidths]);

  const row = (
    <div style={{ display: 'flex', width: equalWidths ? '100%' : 'max-content' }}>
      {titles.map((title, index) => (
        <StandardTabItem
          key={index} title={title} equalWidth={equalWidths}
          isSelected={index === selection}
          isFirst={index === 0} isLast={index === titles.length - 1}
          onClick={() => setSelection(index)}
          registerRef={(el) => { itemRefs.current[index] = el; }} />
      ))}
    </div>
  );

  return (
    <div style={{ height: 48, display: 'flex', alignItems: 'flex-end', width: '100%', ...style }}>
      {equalWidths ? row : (
        <div ref={scrollRef} style={{ overflowX: 'auto', scrollbarWidth: 'none', width: '100%' }}>
          {row}
        </div>
      )}
    </div>
  );
}
