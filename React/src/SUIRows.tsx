import type { CSSProperties } from 'react';
import { SUIIcon } from './icons';
import { SUIColor, SUISpacing, suiFont } from './tokens';

/** SUINavigationOptionRow — dòng có ảnh, tiêu đề và mô tả, thay V5NavigationOption. Chuỗi rỗng thì phần đó tự ẩn. */
export function SUINavigationOptionRow(props: {
  title: string;
  subTitle?: string;
  leftImage?: string;
  rightImage?: string;
  style?: CSSProperties;
}) {
  const { title, subTitle = '', leftImage = '', rightImage = '', style } = props;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SUISpacing.x12,
      paddingBlock: SUISpacing.x8, ...style,
    }}>
      {leftImage && <SUIIcon name={leftImage} size={48} />}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SUISpacing.x4 }}>
        {title && (
          <div style={{ ...suiFont('bold', 'md', 'md'), color: SUIColor.Content.neutral_strong }}>{title}</div>
        )}
        {subTitle && (
          <div style={{ ...suiFont('regular', 'sm', 'sm'), color: SUIColor.Content.neutral_medium }}>{subTitle}</div>
        )}
      </div>
      {rightImage && <SUIIcon name={rightImage} size={20} />}
    </div>
  );
}

export interface SUICellItemRowProps {
  title: string;
  content: string;
  icon?: string;
  /** `undefined` dùng màu thương hiệu mặc định; `null` giữ màu gốc của icon. */
  iconTint?: string | null;
  maxContentLines?: number;
  onTapIcon?: () => void;
  style?: CSSProperties;
}

/** SUICellItemRow — dòng nhãn và giá trị, thay V5CellItemView. `icon: ""` thì ẩn icon. */
export function SUICellItemRow(props: SUICellItemRowProps) {
  const { title, content, icon = 'ic_copy_line', iconTint, maxContentLines, onTapIcon, style } = props;
  const resolvedTint = iconTint === null ? undefined : (iconTint ?? SUIColor.Content.brand_default);

  const iconImage = <SUIIcon name={icon} size={20} tint={resolvedTint} />;

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: SUISpacing.x24,
      paddingBlock: SUISpacing.x8, ...style,
    }}>
      {title && (
        <span style={{
          ...suiFont('regular', 'sm', 'sm'), color: SUIColor.Content.neutral_medium, flex: 1,
        }}>
          {title}
        </span>
      )}
      {(content || icon) && (
        <span style={{
          flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start', gap: SUISpacing.x4,
          minWidth: 0,
        }}>
          {content && (
            <span style={{
              ...suiFont('medium', 'sm', 'sm'), color: SUIColor.Content.neutral_strong,
              textAlign: 'right',
              ...(maxContentLines ? {
                display: '-webkit-box', WebkitLineClamp: maxContentLines,
                WebkitBoxOrient: 'vertical' as const, overflow: 'hidden',
              } : {}),
            }}>
              {content}
            </span>
          )}
          {icon && (onTapIcon ? (
            <button type="button" onClick={onTapIcon} aria-label="Sao chép" style={{
              display: 'inline-flex', padding: 0, border: 'none', background: 'none',
              cursor: 'pointer', lineHeight: 0, flexShrink: 0,
            }}>
              {iconImage}
            </button>
          ) : iconImage)}
        </span>
      )}
    </div>
  );
}

export type SUIStatusChipStyle = 'brand' | 'success' | 'warning' | 'danger' | 'cancel';

/** SUIStatusChip: chip trạng thái dạng capsule tối thiểu cao 20. */
export function SUIStatusChip(props: {
  title: string;
  style?: SUIStatusChipStyle;
  cssStyle?: CSSProperties;
}) {
  const { title, style = 'brand', cssStyle } = props;
  const background = (() => {
    switch (style) {
      case 'cancel': return SUIColor.Background.neutral_strong;
      case 'brand': return SUIColor.Background.brand_strong;
      case 'danger': return SUIColor.Background.danger_strong;
      case 'warning': return SUIColor.Background.warning_strong;
      case 'success': return SUIColor.Background.success_strong;
    }
  })();
  return (
    <span style={{
      ...suiFont('bold', 'xs', 'xs'),
      color: style === 'cancel' ? SUIColor.Content.neutral_light : SUIColor.Content.neutral_white,
      display: 'inline-flex', alignItems: 'center',
      paddingInline: SUISpacing.x8, paddingBlock: SUISpacing.x2, minHeight: 20,
      boxSizing: 'border-box', borderRadius: 999, background,
      ...cssStyle,
    }}>
      {title}
    </span>
  );
}

/** SUIStatusDot — chấm và nhãn trạng thái, thay SUIStatusDotView. */
export function SUIStatusDot(props: {
  title: string;
  color?: string;
  style?: CSSProperties;
}) {
  const { title, color = SUIColor.Content.success_default, style } = props;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: SUISpacing.x8, minHeight: 32, ...style,
    }}>
      <span aria-hidden="true" style={{
        width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0,
      }} />
      <span style={{ ...suiFont('medium', 'sm', 'sm'), color }}>{title}</span>
    </span>
  );
}
