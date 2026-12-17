import { useEffect, type CSSProperties } from 'react';
import { SUIIcon } from './icons';
import { SUIColor, SUISpacing, suiFont, suiGradientCSS } from './tokens';

export type SUIToastState = 'success' | 'error';

/** SUIToastView: nội dung toast; việc trượt vào/ra do nơi gắn quyết định. */
export function SUIToastView(props: { message: string; state: SUIToastState; style?: CSSProperties }) {
  const { message, state, style } = props;
  const success = state === 'success';
  return (
    <div role="status" style={{
      display: 'flex', alignItems: 'center', gap: SUISpacing.x8, padding: SUISpacing.x16,
      borderRadius: 16,
      background: suiGradientCSS(
        success ? [SUIColor.Green.s500, SUIColor.Green.s300] : [SUIColor.Red.s500, SUIColor.Red.s300],
        success ? 144 : 148),
      ...style,
    }}>
      <SUIIcon
        name={success ? 'ic_check_circle_filled' : 'ic_xmark_circle_filled'}
        size={24} tint={SUIColor.Background.neutral_white} />
      <span style={{
        ...suiFont('medium', 'sm', 'sm'), color: SUIColor.Content.neutral_white, flex: 1,
      }}>
        {message}
      </span>
    </div>
  );
}

export interface SUISnackbarProps {
  title: string;
  iconName?: string;
  actionTitle?: string;
  /** Giây; kẹp trong 4...10 như bản UIKit. `null` thì không tự đóng. */
  duration?: number | null;
  dismissesOnAction?: boolean;
  onAction?: () => void;
  onDismiss?: () => void;
  style?: CSSProperties;
}

/** SUISnackbar — thay V5SnackbarView. onDismiss gọi khi bấm nút hành động (nếu dismissesOnAction) hoặc hết giờ. */
export function SUISnackbar(props: SUISnackbarProps) {
  const {
    title, iconName, actionTitle, duration = 4, dismissesOnAction = true,
    onAction, onDismiss, style,
  } = props;

  useEffect(() => {
    if (duration === null || duration === undefined) return;
    const ms = Math.min(Math.max(duration, 4), 10) * 1000;
    const timer = setTimeout(() => onDismiss?.(), ms);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trimmedAction = actionTitle?.trim();

  return (
    <div role="status" style={{
      display: 'flex', alignItems: 'center', gap: SUISpacing.x8, padding: SUISpacing.x12,
      background: SUIColor.Background.neutral_contrast, borderRadius: SUISpacing.x12, ...style,
    }}>
      {iconName && <SUIIcon name={iconName} size={24} tint="#FFFFFF" />}
      <span style={{ ...suiFont('regular', 'xs'), color: '#FFFFFF', flex: 1 }}>{title}</span>
      {trimmedAction && (
        <button
          type="button"
          onClick={() => { onAction?.(); if (dismissesOnAction) onDismiss?.(); }}
          style={{
            ...suiFont('medium', 'xs'), color: '#FFFFFF', background: 'none', border: 'none',
            padding: 0, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          {trimmedAction}
        </button>
      )}
    </div>
  );
}
