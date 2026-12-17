import type { CSSProperties } from 'react';
import { useBoundValue } from './hooks';
import { SUIColor, SUISpacing, suiFont } from './tokens';

export type SUIControlSide = 'left' | 'right';

export interface SUISelectionControlProps {
  title: string;
  /** Binding isSelected trong SwiftUI; bỏ trống thì component tự giữ state. */
  isSelected?: boolean;
  onIsSelectedChange?: (isSelected: boolean) => void;
  side?: SUIControlSide;
  isDisabled?: boolean;
  cornerRadius?: number;
  background?: string;
  border?: string | null;
  style?: CSSProperties;
}

// Icon checkbox/radio vẽ lại bằng SVG (bản gốc là asset checkbox_active/base, radio_option_*...).
// App chủ muốn dùng ảnh gốc thì thay bằng SUIIconResolver cho SUIIcon — hai icon này giữ SVG nội bộ.
function CheckboxGlyph({ selected, disabled }: { selected: boolean; disabled: boolean }) {
  if (disabled) {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="#EDEDED" stroke="#D6D9DB" strokeWidth="1.5" />
        {selected && (
          <path d="M7.5 12.3l3 3 6-6.2" fill="none" stroke="#C2C6C9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    );
  }
  return selected ? (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="6" fill={SUIColor.Brand.s500} />
      <path d="M7.5 12.3l3 3 6-6.2" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="#FFFFFF" stroke={SUIColor.Gray.s400} strokeWidth="1.6" />
    </svg>
  );
}

function RadioGlyph({ selected, disabled }: { selected: boolean; disabled: boolean }) {
  if (disabled) {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill={selected ? '#E0E0E0' : '#F4F4F4'} stroke="#D6D9DB" strokeWidth="1.5" />
        {selected && <circle cx="12" cy="12" r="4" fill="#C2C6C9" />}
      </svg>
    );
  }
  return selected ? (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={SUIColor.Brand.s500} />
      <circle cx="12" cy="12" r="4" fill="#FFFFFF" />
    </svg>
  ) : (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.3" fill="#FFFFFF" stroke={SUIColor.Gray.s400} strokeWidth="1.6" />
    </svg>
  );
}

function SelectionRow({
  title, side, isSelected, isDisabled, cornerRadius, background, border, role, glyph, onToggle, style,
}: SUISelectionControlProps & {
  role: 'checkbox' | 'radio';
  glyph: React.ReactNode;
  onToggle: () => void;
}) {
  const icon = <span style={{ display: 'inline-flex', flexShrink: 0, lineHeight: 0 }}>{glyph}</span>;
  return (
    <button
      type="button"
      role={role}
      aria-checked={isSelected}
      disabled={isDisabled}
      onClick={onToggle}
      style={{
        display: 'flex', alignItems: 'center', gap: SUISpacing.x8, width: '100%',
        paddingTop: SUISpacing.x4, paddingBottom: SUISpacing.x4, paddingInline: 0,
        background, border: border ? `1px solid ${border}` : 'none', borderRadius: cornerRadius,
        cursor: isDisabled ? 'default' : 'pointer', fontFamily: 'inherit',
        WebkitTapHighlightColor: 'transparent', textAlign: 'left', ...style,
      }}
    >
      {side === 'left' && icon}
      <span style={{
        ...suiFont('medium', 'md', 'md'), color: SUIColor.Content.neutral_strong, flex: 1,
      }}>
        {title}
      </span>
      {side === 'right' && icon}
    </button>
  );
}

/** SUICheckbox — thay V5CheckboxView. Bấm vào sẽ toggle isSelected như binding gốc. */
export function SUICheckbox(props: SUISelectionControlProps) {
  const {
    side = 'right', isDisabled = false, cornerRadius = 0,
    background = 'transparent', border = null,
  } = props;
  const [isSelected, setIsSelected] = useBoundValue(props.isSelected, props.onIsSelectedChange, false);
  return (
    <SelectionRow
      {...props}
      role="checkbox"
      side={side} cornerRadius={cornerRadius} background={background} border={border}
      isSelected={isSelected} isDisabled={isDisabled}
      glyph={<CheckboxGlyph selected={isSelected} disabled={isDisabled} />}
      onToggle={() => setIsSelected(!isSelected)} />
  );
}

/** SUIRadioOption — thay V5RadioOptionView. Giữ nguyên hành vi gốc: bấm vào mục đã chọn sẽ bỏ chọn. */
export function SUIRadioOption(props: SUISelectionControlProps) {
  const {
    side = 'right', isDisabled = false, cornerRadius = 0,
    background = 'transparent', border = null,
  } = props;
  const [isSelected, setIsSelected] = useBoundValue(props.isSelected, props.onIsSelectedChange, false);
  return (
    <SelectionRow
      {...props}
      role="radio"
      side={side} cornerRadius={cornerRadius} background={background} border={border}
      isSelected={isSelected} isDisabled={isDisabled}
      glyph={<RadioGlyph selected={isSelected} disabled={isDisabled} />}
      onToggle={() => setIsSelected(!isSelected)} />
  );
}
