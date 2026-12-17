import type { CSSProperties } from 'react';
import { SUIColor, suiTextStyle, type SUITextStyleName } from './tokens';

export interface SUIPaddingLabelProps {
  text: string;
  /** SUITextStyle của Swift (prop `style`); đặt tên textStyle để khỏi trùng CSSProperties. */
  textStyle?: SUITextStyleName;
  color?: string;
  insets?: { top: number; leading: number; bottom: number; trailing: number };
  cssStyle?: CSSProperties;
}

/** SUIPaddingLabel — chữ có đệm (mặc định 2/8 như V5PaddingLabel). Nền, bo góc do nơi dùng gắn thêm. */
export function SUIPaddingLabel({
  text,
  textStyle = 'captionDefaultRegular',
  color = SUIColor.Content.neutral_strong,
  insets = { top: 2, leading: 8, bottom: 2, trailing: 8 },
  cssStyle,
}: SUIPaddingLabelProps) {
  return (
    <span style={{
      ...suiTextStyle(textStyle), color, display: 'inline-block',
      paddingTop: insets.top, paddingBottom: insets.bottom,
      paddingLeft: insets.leading, paddingRight: insets.trailing,
      ...cssStyle,
    }}>
      {text}
    </span>
  );
}
