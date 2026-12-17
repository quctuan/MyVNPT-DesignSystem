import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useBoundValue } from './hooks';
import { SUIIcon } from './icons';
import { SUIGradientBorderOverlay } from './gradient';
import {
  SUIEnvironment, SUIFormat, SUIColor, SUIFontFamily, SUISpacing, suiFont, suiGradientCSS,
} from './tokens';

/** SUICircularButton — nút tròn 48px có nền gradient xám, tiêu đề (nếu có) nằm dưới. */
export function SUICircularButton(props: {
  icon: string;
  title?: string;
  iconSize?: number;
  disabled?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  const { icon, title = '', iconSize = 24, disabled = false, onClick, style } = props;
  return (
    <button
      type="button" disabled={disabled} onClick={onClick}
      style={{
        display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: SUISpacing.x8,
        background: 'none', border: 'none', padding: 0, cursor: disabled ? 'default' : 'pointer',
        fontFamily: 'inherit', WebkitTapHighlightColor: 'transparent', ...style,
      }}
    >
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 48, height: 48, borderRadius: '50%',
        background: suiGradientCSS(['#FFFFFF', '#F4F4F4'], 180),
        border: `1px solid ${SUIColor.Border.neutral_light}`,
        boxSizing: 'border-box',
      }}>
        <SUIIcon name={icon} size={iconSize} />
      </span>
      {title && (
        <span style={{ ...suiFont('medium', 'sm', 'sm'), color: SUIColor.Content.neutral_strong, textAlign: 'center' }}>
          {title}
        </span>
      )}
    </button>
  );
}

/** SUIFilterChip — chip lọc cao 56, đệm ngang 20, viền gradient. */
export function SUIFilterChip(props: {
  title: string;
  isActive?: boolean;
  iconLeft?: string;
  iconRight?: string;
  disabled?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  const { title, isActive = false, iconLeft = '', iconRight = '', disabled = false, onClick, style } = props;
  const iconColor = isActive ? SUIColor.Content.brand_high_contrast : SUIColor.Content.neutral_medium;
  const borderColors = isActive ? ['#4788FF', '#B8CDFF', '#3A5DFF'] : ['#EDEDED', '#DBDBDB'];
  return (
    <span style={{ position: 'relative', display: 'inline-flex', ...style }}>
      <button
        type="button" disabled={disabled} onClick={onClick} aria-pressed={isActive}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: SUISpacing.x8,
          height: 56, paddingInline: SUISpacing.x20, borderRadius: 999, border: 'none',
          background: isActive ? SUIColor.Background.brand_strong : '#FFFFFF',
          cursor: disabled ? 'default' : 'pointer', fontFamily: 'inherit',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <SUIIcon name={iconLeft} size={24} tint={iconColor} />
        {title && (
          <span style={{
            ...suiFont(isActive ? 'medium' : 'regular', 'sm'),
            color: isActive ? SUIColor.Content.brand_high_contrast : SUIColor.Content.neutral_strong,
            whiteSpace: 'nowrap',
          }}>
            {title}
          </span>
        )}
        <SUIIcon name={iconRight} size={24} tint={iconColor} />
      </button>
      <SUIGradientBorderOverlay colors={borderColors} cornerRadius={999} />
    </span>
  );
}

function formattedAmount(number: number): string {
  return number > 0 ? SUIFormat.currencyText(number, '') : '';
}

function digitsOf(text: string): number {
  const digits = text.replace(/\D/g, '');
  const parsed = digits === '' ? 0 : Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * SUIMoneyField — ô nhập tiền tự định dạng dấu chấm như V5MoneyInputView.
 * `value` là số tiền đã bỏ định dạng; gạch chân đổi màu theo trạng thái:
 * trống #D0D5DD, đang nhập #2F80ED, dưới tối thiểu #F04438, đạt #12B76A.
 */
export function SUIMoneyField(props: {
  value?: number;
  onValueChange?: (value: number) => void;
  placeholder?: string;
  header?: string;
  hint?: string;
  minAmount?: number;
  disabled?: boolean;
  style?: CSSProperties;
}) {
  const {
    placeholder = SUIEnvironment.localize('enter_amount'),
    header = '', hint = '', minAmount = 100_000, disabled = false, style,
  } = props;
  const [value, setValue] = useBoundValue(props.value, props.onValueChange, 0);
  const [display, setDisplay] = useState(() => formattedAmount(props.value ?? 0));
  const [focused, setFocused] = useState(false);
  const displayRef = useRef(display);
  displayRef.current = display;

  // Giá trị từ ngoài thay đổi thì đồng bộ lại chuỗi đã định dạng (như .onChange(of: value)).
  useEffect(() => {
    if (digitsOf(displayRef.current) !== value) setDisplay(formattedAmount(value));
  }, [value]);

  const statusColor = value === 0 ? '#D0D5DD'
    : focused ? '#2F80ED'
    : value < minAmount ? '#F04438' : '#12B76A';
  const hintColor = value === 0 ? '#98A2B3' : statusColor;

  const handleInput = (input: string) => {
    const number = digitsOf(input);
    if (value !== number) setValue(number);
    const output = formattedAmount(number);
    if (display !== output) setDisplay(output);
  };

  return (
    <div style={{ fontFamily: SUIFontFamily, ...style }}>
      {header && (
        <div style={{ fontSize: 12, color: '#344054', marginBottom: SUISpacing.x4 }}>{header}</div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: SUISpacing.x8 }}>
        <input
          value={display}
          disabled={disabled}
          placeholder={placeholder}
          inputMode="numeric"
          autoComplete="off"
          onChange={(e) => handleInput(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-label={header || placeholder}
          style={{
            flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent',
            fontFamily: 'inherit', fontSize: 24, fontWeight: 600, color: '#1D2939', padding: 0,
          }}
        />
        <span style={{ fontSize: 14, fontWeight: 600, color: '#344054', flexShrink: 0 }}>
          {SUIEnvironment.currencySuffix}
        </span>
        {value > 0 && !disabled && (
          <button
            type="button"
            aria-label="Xóa"
            onClick={() => { setValue(0); setDisplay(''); }}
            style={{
              display: 'inline-flex', flexShrink: 0, padding: 0, border: 'none', background: 'none',
              cursor: 'pointer', lineHeight: 0,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="#667085" />
              <path d="M9 9l6 6M15 9l-6 6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
      <div style={{ height: 1, background: statusColor, transition: 'background-color 0.2s ease' }} />
      {hint && <div style={{ fontSize: 11, color: hintColor, marginTop: SUISpacing.x4 }}>{hint}</div>}
    </div>
  );
}
