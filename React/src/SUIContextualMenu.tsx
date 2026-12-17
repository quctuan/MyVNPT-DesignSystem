import { useState, type CSSProperties, type ReactNode } from 'react';
import { SUICircularButton } from './SUIControls';
import { SUIIcon } from './icons';
import { SUIShadow, SUIColor, SUISpacing, suiFont, suiTextStyle, type SUITextStyleName } from './tokens';

export interface SUIMenuItem {
  title: string;
  icon: string;
}

export type SUIMenuSection =
  | { kind: 'selection'; title?: string | null; items: SUIMenuItem[]; selectedIndex?: number | null }
  | { kind: 'navigation'; title?: string | null; items: SUIMenuItem[] }
  | { kind: 'quickActions'; items: SUIMenuItem[] };

/** SUIMenuEvent của SwiftUI; case được đặt thành `kind` trên web. */
export type SUIMenuEvent =
  | { kind: 'selection'; sectionIndex: number; itemIndex: number; item: SUIMenuItem }
  | { kind: 'navigation'; sectionIndex: number; itemIndex: number; item: SUIMenuItem }
  | { kind: 'quickAction'; sectionIndex: number; itemIndex: number; item: SUIMenuItem };

export interface SUIMenuConfig {
  sections: SUIMenuSection[];
  dismissesOnAction?: boolean;
  preferredWidth?: number;
  maximumHeight?: number;
  cornerRadius?: number;
  selectionIconSize?: number;
  selectionItemSpacing?: number;
  sectionTitleSpacing?: number;
  sectionTitleTextStyle?: SUITextStyleName;
}

function RadioGlyph({ selected, size }: { selected: boolean; size: number }) {
  return selected ? (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={SUIColor.Brand.s500} />
      <circle cx="12" cy="12" r="4" fill="#FFFFFF" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.3" fill="none" stroke={SUIColor.Gray.s400} strokeWidth="1.6" />
    </svg>
  );
}

/**
 * SUIContextualMenu: nội dung menu ngữ cảnh (định vị, overlay và chạm ngoài để đóng do nơi gắn lo).
 * Chỉ số đã chọn theo từng section khởi tạo từ config và đổi ngay khi bấm, như bản SwiftUI.
 */
export function SUIContextualMenu(props: {
  config: SUIMenuConfig;
  onAction?: (event: SUIMenuEvent) => void;
  onDismiss?: () => void;
  style?: CSSProperties;
}) {
  const { config, onAction, onDismiss, style } = props;
  const [selected, setSelected] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    config.sections.forEach((section, index) => {
      if (section.kind === 'selection'
        && section.selectedIndex !== null && section.selectedIndex !== undefined
        && section.selectedIndex >= 0 && section.selectedIndex < section.items.length) {
        initial[index] = section.selectedIndex;
      }
    });
    return initial;
  });

  const fire = (event: SUIMenuEvent) => {
    onAction?.(event);
    if (config.dismissesOnAction ?? true) onDismiss?.();
  };

  const titled = (title: string | null | undefined, content: ReactNode): ReactNode => (
    <div style={{
      display: 'flex', flexDirection: 'column',
      gap: config.sectionTitleSpacing ?? SUISpacing.x8,
    }}>
      {title?.trim() && (
        <div style={{
          ...suiTextStyle(config.sectionTitleTextStyle ?? 'bodyDefaultMedium'),
          color: SUIColor.Content.neutral_medium,
        }}>
          {title.trim()}
        </div>
      )}
      {content}
    </div>
  );

  const selectionRow = (item: SUIMenuItem, sectionIndex: number, itemIndex: number) => {
    const isSelected = selected[sectionIndex] === itemIndex;
    const iconSize = config.selectionIconSize ?? 24;
    return (
      <button
        key={itemIndex} type="button" aria-pressed={isSelected}
        onClick={() => {
          setSelected((prev) => ({ ...prev, [sectionIndex]: itemIndex }));
          fire({ kind: 'selection', sectionIndex, itemIndex, item });
        }}
        style={{
          display: 'flex', alignItems: 'center',
          gap: config.selectionItemSpacing ?? SUISpacing.x8,
          minHeight: 48, width: '100%', padding: 0, background: 'none', border: 'none',
          cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <SUIIcon name={item.icon.trim()} size={iconSize} />
        <span style={{
          ...suiFont('medium', 'md', 'md'), color: SUIColor.Content.neutral_strong, flex: 1,
        }}>
          {item.title}
        </span>
        <RadioGlyph selected={isSelected} size={iconSize} />
      </button>
    );
  };

  const navigationRow = (item: SUIMenuItem, sectionIndex: number, itemIndex: number) => (
    <button
      key={itemIndex} type="button"
      onClick={() => fire({ kind: 'navigation', sectionIndex, itemIndex, item })}
      style={{
        display: 'flex', alignItems: 'center', gap: SUISpacing.x8,
        minHeight: 48, width: '100%', padding: 0, background: 'none', border: 'none',
        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <SUIIcon name={item.icon.trim()} size={24} />
      <span style={{
        ...suiFont('medium', 'md', 'md'), color: SUIColor.Content.neutral_strong, flex: 1,
      }}>
        {item.title}
      </span>
      <SUIIcon name="ic_chevron_right_line" size={24} tint={SUIColor.Content.neutral_medium} />
    </button>
  );

  const sectionNode = (section: SUIMenuSection, sectionIndex: number): ReactNode => {
    switch (section.kind) {
      case 'selection':
        return titled(section.title, (
          <div>{section.items.map((item, i) => selectionRow(item, sectionIndex, i))}</div>
        ));
      case 'navigation':
        return titled(section.title, (
          <div>{section.items.map((item, i) => navigationRow(item, sectionIndex, i))}</div>
        ));
      case 'quickActions':
        return (
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: SUISpacing.x12, minHeight: 80,
          }}>
            {section.items.map((item, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                <SUICircularButton
                  icon={item.icon} title={item.title}
                  onClick={() => fire({ kind: 'quickAction', sectionIndex, itemIndex: i, item })} />
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <div
      role="menu"
      style={{
        width: config.preferredWidth ?? 280,
        maxHeight: config.maximumHeight,
        overflowY: 'auto', background: '#FFFFFF',
        borderRadius: config.cornerRadius ?? 16,
        boxShadow: SUIShadow.lg.css,
        padding: SUISpacing.x16, boxSizing: 'border-box',
        ...style,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {config.sections.map((section, index) => (
          <div key={index}>
            {index > 0 && (
              <div style={{
                height: 1, background: SUIColor.Border.neutral_light,
                marginBlock: SUISpacing.x8,
              }} />
            )}
            {sectionNode(section, index)}
          </div>
        ))}
      </div>
    </div>
  );
}
