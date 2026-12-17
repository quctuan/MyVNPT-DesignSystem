import type { CSSProperties } from 'react';
import { SUIMarquee } from './SUIMarquee';
import { SUIColor } from './tokens';

/**
 * SUITag — thay V5TagView: nhãn cao 20, ba góc bo 12 và góc dưới trái bo 4;
 * chữ dài hơn khung thì chạy qua lại (SUIMarquee).
 * `type`: "red", "yellow", còn lại là xanh (success) — giữ nguyên quy ước chuỗi của Swift.
 */
export function SUITag(props: { text: string; type?: string; style?: CSSProperties }) {
  const { text, type = '', style } = props;
  if (!text) return null;

  const colors = (() => {
    switch (type.toLowerCase()) {
      case 'red': return { fill: SUIColor.Background.danger_strong, border: SUIColor.Border.danger_light };
      case 'yellow': return { fill: SUIColor.Background.warning_strong, border: SUIColor.Border.warning_light };
      default: return { fill: SUIColor.Background.success_strong, border: SUIColor.Border.success_light };
    }
  })();

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', height: 20,
      paddingInline: 6, boxSizing: 'border-box',
      borderRadius: '12px 12px 12px 4px',
      background: colors.fill, border: `1px solid ${colors.border}`,
      overflow: 'hidden', ...style,
    }}>
      <SUIMarquee
        text={text} weight="bold" size="xs"
        color={SUIColor.Content.neutral_white} alignment="center" />
    </span>
  );
}
