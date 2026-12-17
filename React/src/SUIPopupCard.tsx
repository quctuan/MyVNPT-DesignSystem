import type { CSSProperties } from 'react';
import { SUIGradientBorderOverlay } from './gradient';
import { SUIIcon, SUIIconRegistry, resolveSUIAsset, useSUIIconResolver } from './icons';
import { SUIButton, type SUIButtonStyle } from './SUIButton';
import { SUIHighlightText, type SUITextHighlight } from './SUIText';
import { SUIColor, SUISpacing, suiFont } from './tokens';

/** Dữ liệu popup. topIcon là tên asset (ảnh trang trí cao 80, không đóng được). */
export interface SUIPopupData {
  iconClose?: string;
  title?: string;
  message?: string;
  imgContent?: string;
  topIcon?: string;
  actionLeft?: string;
  actionRight?: string;
  highlightTexts?: string[];
  highlightColors?: string[];
  borderColorsLeft?: string[];
  borderColorsRight?: string[];
}

export interface SUIPopupCardProps {
  data: SUIPopupData;
  leftStyle?: SUIButtonStyle;
  rightStyle?: SUIButtonStyle;
  onClose?: () => void;
  onLeft?: () => void;
  onRight?: () => void;
  style?: CSSProperties;
}

/** SUIPopupCard: nội dung popup (trình bày/overlay do nơi gắn lo). */
export function SUIPopupCard(props: SUIPopupCardProps) {
  const {
    data, leftStyle = 'defaultTertiary', rightStyle = 'defaultPrimary',
    onClose, onLeft, onRight, style,
  } = props;
  const resolver = useSUIIconResolver();
  const hasText = !!data.title || !!data.message;
  const hasLeft = !!data.actionLeft;
  const hasRight = !!data.actionRight;

  const renderMessage = (message: string) => {
    if (!data.highlightTexts || data.highlightTexts.length === 0) {
      return (
        <div style={{
          ...suiFont('regular', 'md', 'md'), color: SUIColor.Content.neutral_medium,
          textAlign: 'center',
        }}>
          {message}
        </div>
      );
    }
    const highlights: SUITextHighlight[] = data.highlightTexts.map((text, index) => ({
      text,
      color: data.highlightColors && index < data.highlightColors.length
        ? data.highlightColors[index] : SUIColor.Content.neutral_strong,
      weight: 'bold',
    }));
    return (
      <div style={{ textAlign: 'center' }}>
        <SUIHighlightText
          text={message} textStyle="bodyMdRegular"
          color={SUIColor.Content.neutral_medium} highlights={highlights} />
      </div>
    );
  };

  const topIconNode = (() => {
    if (!data.topIcon) return null;
    const resolved = resolveSUIAsset(data.topIcon, resolver);
    if (typeof resolved === 'string') {
      return (
        <img src={resolved} alt="" draggable={false}
          style={{ height: 80, width: 'auto', maxWidth: '100%', objectFit: 'contain', display: 'block' }} />
      );
    }
    if (resolved !== undefined) return resolved;
    if (SUIIconRegistry[data.topIcon]) return <SUIIcon name={data.topIcon} size={80} />;
    return null;
  })();

  const popupButton = (title: string, btnStyle: SUIButtonStyle, border: string[], onClick?: () => void) => (
    <div style={{ flex: 1, position: 'relative' }}>
      <SUIButton title={title} style={btnStyle} size="large" onClick={onClick} />
      {border.length > 0 && (
        <SUIGradientBorderOverlay colors={border} cornerRadius={24} />
      )}
    </div>
  );

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SUISpacing.x16,
      padding: SUISpacing.x20, background: '#FFFFFF', borderRadius: 20,
      width: '100%', boxSizing: 'border-box', ...style,
    }}>
      {data.topIcon ? topIconNode : (data.iconClose ? (
        <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} aria-label="Đóng" style={{
            display: 'inline-flex', padding: 0, border: 'none', background: 'none',
            cursor: 'pointer', lineHeight: 0,
          }}>
            <SUIIcon name={data.iconClose} size={24} />
          </button>
        </div>
      ) : null)}
      {hasText && (
        <div style={{
          display: 'flex', flexDirection: 'column', gap: SUISpacing.x8, alignItems: 'center',
          width: '100%',
        }}>
          {data.title && (
            <div style={{
              ...suiFont('bold', 'lg', 'lg'), color: SUIColor.Content.neutral_strong,
              textAlign: 'center',
            }}>
              {data.title}
            </div>
          )}
          {data.message && renderMessage(data.message)}
        </div>
      )}
      {data.imgContent && (
        <div style={{ width: '100%', aspectRatio: '16 / 9' }}>
          <SUIPopupRemoteImage urlString={data.imgContent} />
        </div>
      )}
      {(hasLeft || hasRight) && (
        <div style={{ display: 'flex', gap: SUISpacing.x12, width: '100%' }}>
          {hasLeft && popupButton(data.actionLeft!, leftStyle, data.borderColorsLeft ?? [], onLeft)}
          {hasRight && popupButton(data.actionRight!, rightStyle, data.borderColorsRight ?? [], onRight)}
        </div>
      )}
    </div>
  );
}

function SUIPopupRemoteImage({ urlString }: { urlString: string }) {
  const resolver = useSUIIconResolver();
  const resolved = resolveSUIAsset(urlString, resolver);
  const src = typeof resolved === 'string' ? resolved : urlString;
  return (
    <img src={src} alt="" draggable={false}
      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
  );
}
