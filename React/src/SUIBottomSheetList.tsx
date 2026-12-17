import type { CSSProperties } from 'react';
import { SUIButton } from './SUIButton';
import { SUIIcon } from './icons';
import { SUIColor, SUISpacing, suiFont } from './tokens';

export type SUIBottomSheetListItemType = 'default' | 'facebook';

export interface SUIBottomSheetListItem {
  title: string;
  subTitle?: string;
  icon?: string;
  type?: SUIBottomSheetListItemType;
}

export interface SUIBottomSheetListProps {
  title: string;
  items: SUIBottomSheetListItem[];
  onClose?: () => void;
  onSelect?: (item: SUIBottomSheetListItem) => void;
  style?: CSSProperties;
}

/**
 * SUIBottomSheetList: danh sách lựa chọn trong bottom sheet (nội dung sheet).
 * Việc present/đóng/mở sheet do nơi gắn lo, giống bản SwiftUI.
 */
export function SUIBottomSheetList({ title, items, onClose, onSelect, style }: SUIBottomSheetListProps) {
  return (
    <div style={{
      paddingTop: SUISpacing.x16, paddingBottom: SUISpacing.x12, paddingInline: SUISpacing.x20,
      background: SUIColor.Background.neutral_white, width: '100%', boxSizing: 'border-box',
      display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
      fontFamily: 'inherit', ...style,
    }}>
      <div style={{ marginBottom: SUISpacing.x24 }}>
        <SUIButton
          style="glassDefault" size="small" iconLeft="ic_xmark_line"
          width={32} onClick={onClose} aria-label="Đóng" />
      </div>
      <div style={{
        ...suiFont('bold', 'xl', 'xl'), color: SUIColor.Content.neutral_strong,
        marginBottom: SUISpacing.x16, display: '-webkit-box', WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>
        {title}
      </div>
      <div style={{ width: '100%' }}>
        {items.map((item, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onSelect?.(item)}
            style={{
              display: 'flex', alignItems: 'center', gap: SUISpacing.x12,
              width: '100%', height: 72, padding: 0, background: 'none', border: 'none',
              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {item.icon && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                width: 48, height: 48, padding: SUISpacing.x12, boxSizing: 'border-box',
                borderRadius: '50%', background: SUIColor.Background.neutral_light,
                border: `1px solid ${SUIColor.Border.neutral_light}`,
              }}>
                <SUIIcon name={item.icon} size={24} />
              </span>
            )}
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{
                display: 'flex', alignItems: 'center', gap: SUISpacing.x4,
                ...suiFont('medium', 'md', 'md'), color: SUIColor.Content.neutral_strong,
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</span>
                {item.type === 'facebook' && (
                  <SUIIcon name="ic_badge_check_filled" size={16} tint={SUIColor.Content.brand_default} />
                )}
              </span>
              {item.type !== 'facebook' && item.subTitle && (
                <span style={{
                  ...suiFont('regular', 'sm', 'sm'), color: SUIColor.Content.neutral_medium,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {item.subTitle}
                </span>
              )}
            </span>
            <SUIIcon name="ic_chevron_right_line" size={24} tint={SUIColor.Content.neutral_medium} />
          </button>
        ))}
      </div>
    </div>
  );
}
