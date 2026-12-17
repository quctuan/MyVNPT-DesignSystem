import type { CSSProperties } from 'react';
import { SUIGradientBorderOverlay } from './gradient';
import { SUIIcon } from './icons';
import { SUIColor, SUISpacing, suiFont, suiGradientCSS } from './tokens';

export type SUIAlertType = 'neutral' | 'positive' | 'destructive' | 'warning' | 'multiple';

const alertDefaultIcon: Record<SUIAlertType, { name: string; tint: string }> = {
  neutral: { name: 'ic_exclamation_circle_filled', tint: SUIColor.Brand.s500 },
  multiple: { name: 'ic_exclamation_circle_filled', tint: SUIColor.Brand.s500 },
  positive: { name: 'ic_check_circle_filled', tint: SUIColor.Green.s500 },
  destructive: { name: 'ic_xmark_circle_filled', tint: SUIColor.Red.s500 },
  warning: { name: 'ic_exclamation_triangle_filled', tint: SUIColor.Yellow.s500 },
};

export interface SUIAlertCardProps {
  type: SUIAlertType;
  message: string;
  /** `undefined` dùng icon mặc định của type, chuỗi rỗng thì ẩn icon. */
  icon?: string;
  /** `undefined` thì chỉ type `multiple` có chevron. */
  showsChevron?: boolean;
  onTap?: () => void;
  style?: CSSProperties;
}

/** SUIAlertCard: khối cảnh báo. Có onTap thì cả khối bấm được. */
export function SUIAlertCard({ type, message, icon, showsChevron, onTap, style }: SUIAlertCardProps) {
  const resolvedIcon = icon ?? alertDefaultIcon[type].name;
  const iconTint = icon === undefined ? alertDefaultIcon[type].tint : undefined;
  const chevronVisible = showsChevron ?? type === 'multiple';

  const card = (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SUISpacing.x16, padding: SUISpacing.x16,
      borderRadius: SUISpacing.x16, position: 'relative',
      background: suiGradientCSS(['#F4F4F4', '#EDEDED'], 180),
      border: `1px solid ${SUIColor.Border.neutral_light}`,
      boxSizing: 'border-box', width: '100%',
    }}>
      {resolvedIcon && <SUIIcon name={resolvedIcon} size={32} tint={iconTint} />}
      <span style={{
        ...suiFont(type === 'multiple' ? 'bold' : 'regular', 'md', 'md'),
        color: SUIColor.Content.neutral_strong, flex: 1,
      }}>
        {message}
      </span>
      {chevronVisible && <SUIIcon name="ic_chevron_right_line" size={24} />}
    </div>
  );

  if (!onTap) return <div style={style}>{card}</div>;
  return (
    <button type="button" onClick={onTap} style={{
      display: 'block', width: '100%', padding: 0, background: 'none', border: 'none',
      cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
      WebkitTapHighlightColor: 'transparent', ...style,
    }}>
      {card}
    </button>
  );
}

export type SUINudgeType = 'guideline' | 'infor';

export interface SUINudgeCardProps {
  type?: SUINudgeType;
  image?: string;
  title?: string;
  subTitle?: string;
  buttonTitle?: string;
  buttonIcon?: string;
  onTap?: () => void;
  style?: CSSProperties;
}

/** SUINudgeCard — thay V5NudgeView. Có onTap (action) thì cả khối bấm được. */
export function SUINudgeCard(props: SUINudgeCardProps) {
  const {
    type = 'guideline', image = '', title = '', subTitle = '',
    buttonTitle = '', buttonIcon = '', onTap, style,
  } = props;
  const background = type === 'guideline'
    ? SUIColor.Background.warning_medium : SUIColor.Background.brand_medium;
  const borderColors = type === 'guideline'
    ? ['#FAEAD1', '#FCD992'] : ['#4788FF', '#EBF1FF', '#33ADFF'];

  const card = (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: SUISpacing.x12, padding: SUISpacing.x16,
      borderRadius: 20, background, position: 'relative', boxSizing: 'border-box', width: '100%',
    }}>
      <SUIGradientBorderOverlay colors={borderColors} cornerRadius={20} />
      <SUIIcon name={image} size={32} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SUISpacing.x12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SUISpacing.x4 }}>
          {title && (
            <div style={{ ...suiFont('bold', 'md', 'md'), color: SUIColor.Content.neutral_strong }}>{title}</div>
          )}
          {subTitle && (
            <div style={{ ...suiFont('regular', 'md', 'md'), color: SUIColor.Content.neutral_strong }}>{subTitle}</div>
          )}
        </div>
        {(buttonTitle || buttonIcon) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: SUISpacing.x4 }}>
            {buttonTitle && (
              <span style={{ ...suiFont('bold', 'sm', 'sm'), color: SUIColor.Content.brand_default }}>
                {buttonTitle}
              </span>
            )}
            <SUIIcon name={buttonIcon} size={16} tint={SUIColor.Content.brand_default} />
          </div>
        )}
      </div>
    </div>
  );

  if (!onTap) return <div style={style}>{card}</div>;
  return (
    <button type="button" onClick={onTap} style={{
      display: 'block', width: '100%', padding: 0, background: 'none', border: 'none',
      cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
      WebkitTapHighlightColor: 'transparent', ...style,
    }}>
      {card}
    </button>
  );
}

export interface SUIInfoMessageProps {
  image: string;
  text: string;
  tintColor?: string;
  /** Gradient tô lên icon; trên web chỉ áp dụng màu đầu tiên (giới hạn đã ghi trong README). */
  gradientColors?: string[];
  background?: string;
  cornerRadius?: number;
  style?: CSSProperties;
}

/** SUIInfoMessage — thay V5InfomationMessage. */
export function SUIInfoMessage({
  image, text, tintColor, gradientColors,
  background = SUIColor.Background.brand_light, cornerRadius = 16, style,
}: SUIInfoMessageProps) {
  const iconTint = gradientColors && gradientColors.length > 0 ? gradientColors[0] : tintColor;
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: SUISpacing.x8, padding: SUISpacing.x12,
      background, borderRadius: cornerRadius, boxSizing: 'border-box', width: '100%', ...style,
    }}>
      <SUIIcon name={image} size={20} tint={iconTint} />
      <span style={{
        ...suiFont('regular', 'sm', 'sm'), color: SUIColor.Content.neutral_strong, flex: 1,
      }}>
        {text}
      </span>
    </div>
  );
}

/** SUISectionTitle — thay V5SectionHeader. */
export function SUISectionTitle(props: {
  title: string;
  buttonTitle?: string;
  showsLine?: boolean;
  verticalPadding?: number;
  onButtonTap?: () => void;
  style?: CSSProperties;
}) {
  const { title, buttonTitle = '', showsLine = false, verticalPadding = 8, onButtonTap, style } = props;
  const textStyle = { ...suiFont('bold', 'lg', 'lg'), color: SUIColor.Content.neutral_strong };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SUISpacing.x8, paddingBlock: verticalPadding, ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SUISpacing.x16 }}>
        <span style={{ ...textStyle, flex: 1 }}>{title}</span>
        {buttonTitle && (
          <button type="button" onClick={onButtonTap} style={{
            ...textStyle, background: 'none', border: 'none', padding: 0, cursor: 'pointer',
            fontFamily: 'inherit', flexShrink: 0, WebkitTapHighlightColor: 'transparent',
          }}>
            {buttonTitle}
          </button>
        )}
      </div>
      {showsLine && <div style={{ height: 1, background: SUIColor.Border.neutral_light }} />}
    </div>
  );
}

/** SUIIntroductionRow — thay V5IntroductionView. */
export function SUIIntroductionRow(props: {
  image?: string;
  title?: string;
  subTitle?: string;
  style?: CSSProperties;
}) {
  const { image = '', title = '', subTitle = '', style } = props;
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: SUISpacing.x12,
      paddingBlock: SUISpacing.x8, ...style,
    }}>
      <SUIIcon name={image} size={24} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: SUISpacing.x4 }}>
        {title && (
          <div style={{ ...suiFont('bold', 'md', 'md'), color: SUIColor.Content.neutral_strong }}>{title}</div>
        )}
        {subTitle && (
          <div style={{ ...suiFont('regular', 'md', 'md'), color: SUIColor.Content.neutral_medium }}>{subTitle}</div>
        )}
      </div>
    </div>
  );
}
