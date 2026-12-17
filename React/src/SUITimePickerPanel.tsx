import { useState, type CSSProperties } from 'react';
import { useBoundValue } from './hooks';
import { SUIButton } from './SUIButton';
import {
  SUIEnvironment, SUIColor, suiFont, suiTextStyle,
} from './tokens';

export type SUITimePickerVariant = 'floating' | 'bottom';
export type SUITimePickerMode = 'time' | 'date' | 'datetime';
export type SUITimePickerDisplayStyle = 'wheels' | 'inline' | 'compact' | 'auto';
export type SUITimePickerRangeField = 'start' | 'end';

export interface SUITimePickerRangeValue {
  start: Date;
  end: Date;
}

export interface SUITimePickerState {
  variant?: SUITimePickerVariant;
  mode?: SUITimePickerMode;
  displayStyle?: SUITimePickerDisplayStyle;
  isRange?: boolean;
  title?: string;
  confirmText?: string;
  minDate?: Date | null;
  maxDate?: Date | null;
  value?: Date;
  rangeValue?: SUITimePickerRangeValue;
  activeRangeField?: SUITimePickerRangeField;
}

/** Kết quả xác nhận: đúng một trong value / rangeValue có giá trị, tuỳ isRange. */
export interface SUITimePickerPayload {
  value?: Date;
  rangeValue?: SUITimePickerRangeValue;
  field?: SUITimePickerRangeField;
}

export interface SUITimePickerStateFull {
  variant: SUITimePickerVariant;
  mode: SUITimePickerMode;
  displayStyle: SUITimePickerDisplayStyle;
  isRange: boolean;
  title: string;
  confirmText: string;
  minDate?: Date | null;
  maxDate?: Date | null;
  value: Date;
  rangeValue: SUITimePickerRangeValue;
  activeRangeField: SUITimePickerRangeField;
}

export function createSUITimePickerState(overrides: SUITimePickerState = {}): SUITimePickerStateFull {
  const now = new Date();
  const base: SUITimePickerStateFull = {
    variant: 'bottom',
    mode: 'date',
    displayStyle: 'wheels',
    isRange: false,
    title: SUIEnvironment.localize('Chọn ngày'),
    confirmText: SUIEnvironment.localize('apply'),
    value: now,
    rangeValue: { start: now, end: new Date(now.getTime() + 3600_000) },
    activeRangeField: 'start',
  };
  return { ...base, ...overrides };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toInputValue(date: Date, mode: SUITimePickerMode): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  switch (mode) {
    case 'time': return `${hh}:${mm}`;
    case 'date': return `${y}-${m}-${d}`;
    case 'datetime': return `${y}-${m}-${d}T${hh}:${mm}`;
  }
}

function parseInputValue(raw: string, mode: SUITimePickerMode, base: Date): Date | null {
  if (!raw) return null;
  if (mode === 'time') {
    const [h, m] = raw.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    const next = new Date(base);
    next.setHours(h, m, 0, 0);
    return next;
  }
  if (mode === 'date') {
    const [y, mo, d] = raw.split('-').map(Number);
    if (![y, mo, d].every(Number.isFinite)) return null;
    const next = new Date(base);
    next.setFullYear(y, mo - 1, d);
    return next;
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

interface ResolvedState {
  variant: SUITimePickerVariant;
  mode: SUITimePickerMode;
  isRange: boolean;
  title: string;
  confirmText: string;
  minDate?: Date | null;
  maxDate?: Date | null;
  value: Date;
  rangeValue: SUITimePickerRangeValue;
  activeRangeField: SUITimePickerRangeField;
}

function resolveState(state: SUITimePickerState): ResolvedState {
  const defaults = createSUITimePickerState();
  return {
    variant: state.variant ?? defaults.variant,
    mode: state.mode ?? defaults.mode,
    isRange: state.isRange ?? defaults.isRange,
    title: state.title ?? defaults.title,
    confirmText: state.confirmText ?? defaults.confirmText,
    minDate: state.minDate,
    maxDate: state.maxDate,
    value: state.value ?? defaults.value,
    rangeValue: state.rangeValue ?? defaults.rangeValue,
    activeRangeField: state.activeRangeField ?? defaults.activeRangeField,
  };
}

/**
 * SUITimePickerPanel: bảng chọn ngày giờ. Thay đổi trả qua onStateChange; nơi gắn tự giữ state.
 * Trên web dùng ô nhập native (type=date/time/datetime-local) — displayStyle wheels/inline/compact
 * không có tương đương web nên cùng về một kiểu nhập liệu (đã ghi trong README).
 */
export function SUITimePickerPanel(props: {
  state?: SUITimePickerState;
  onStateChange?: (state: SUITimePickerState) => void;
  onConfirm?: (payload: SUITimePickerPayload) => void;
  onClose?: () => void;
  style?: CSSProperties;
}) {
  const { onConfirm, onClose, style } = props;
  const [fallback] = useState<SUITimePickerState>(() => createSUITimePickerState());
  const [rawState, setRawState] = useBoundValue(props.state, props.onStateChange, fallback);
  const state = resolveState(rawState);

  const editedDate = state.isRange
    ? (state.activeRangeField === 'start' ? state.rangeValue.start : state.rangeValue.end)
    : state.value;

  const update = (patch: Partial<SUITimePickerState>) => {
    setRawState({ ...rawState, ...patch });
  };

  const setEditedDate = (next: Date) => {
    if (!state.isRange) {
      update({ value: next });
      return;
    }
    // Ô "Đến" không được nhỏ hơn "Từ" (dateRange trong Swift).
    if (state.activeRangeField === 'start') {
      update({
        rangeValue: {
          start: next,
          end: state.rangeValue.end.getTime() < next.getTime() ? next : state.rangeValue.end,
        },
      });
    } else {
      update({
        rangeValue: {
          start: state.rangeValue.start,
          end: next.getTime() < state.rangeValue.start.getTime() ? state.rangeValue.start : next,
        },
      });
    }
  };

  const payload: SUITimePickerPayload = state.isRange
    ? { rangeValue: state.rangeValue, field: state.activeRangeField }
    : { value: state.value };

  const radius = state.variant === 'bottom' ? 32 : 24;
  const inputType = state.mode === 'time' ? 'time' : state.mode === 'date' ? 'date' : 'datetime-local';
  const minDate = state.isRange && state.activeRangeField === 'end'
    ? (state.minDate && state.minDate.getTime() > state.rangeValue.start.getTime()
      ? state.minDate : state.rangeValue.start)
    : state.minDate;

  return (
    <div style={{
      position: 'relative', display: 'flex', flexDirection: 'column', gap: 24,
      paddingInline: 20, paddingTop: 64, paddingBottom: 20,
      background: '#FFFFFF', borderRadius: radius, overflow: 'hidden',
      width: '100%', boxSizing: 'border-box', ...style,
    }}>
      <div style={{ position: 'absolute', top: 16, left: 16 }}>
        <SUIButton
          style="glassDefault" size={{ height: 40, horizontalPadding: 0 }}
          iconLeft="ic_xmark_line" width={40} onClick={onClose} aria-label="Đóng" />
      </div>
      <div style={{
        ...suiTextStyle('titleLgBold'), color: SUIColor.Gray.s900,
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }}>
        {state.title}
      </div>
      {state.isRange && (
        <div role="tablist" aria-label="" style={{
          display: 'flex', height: 36, padding: 2, borderRadius: 9,
          background: '#F2F2F7', boxSizing: 'border-box',
        }}>
          {(['start', 'end'] as SUITimePickerRangeField[]).map((field) => {
            const active = state.activeRangeField === field;
            return (
              <button
                key={field} type="button" role="tab" aria-selected={active}
                onClick={() => update({ activeRangeField: field })}
                style={{
                  flex: 1, borderRadius: 7, border: 'none', cursor: 'pointer',
                  background: active ? '#FFFFFF' : 'transparent',
                  boxShadow: active ? '0 1px 3px rgba(0,0,0,0.12)' : undefined,
                  ...suiFont('medium', 'sm'), color: SUIColor.Content.neutral_strong,
                  fontFamily: 'inherit', WebkitTapHighlightColor: 'transparent',
                }}
              >
                {field === 'start' ? SUIEnvironment.localize('Từ') : SUIEnvironment.localize('Đến')}
              </button>
            );
          })}
        </div>
      )}
      <input
        type={inputType}
        aria-label={state.title}
        value={toInputValue(editedDate, state.mode)}
        min={minDate ? toInputValue(minDate, state.mode) : undefined}
        max={state.maxDate ? toInputValue(state.maxDate, state.mode) : undefined}
        step={state.mode === 'date' ? undefined : 60}
        onChange={(e) => {
          const next = parseInputValue(e.target.value, state.mode, editedDate);
          if (next) setEditedDate(next);
        }}
        style={{
          width: '100%', boxSizing: 'border-box', fontFamily: 'inherit',
          fontSize: 17, color: SUIColor.Content.neutral_strong,
          border: 'none', outline: 'none', background: '#F2F2F7',
          borderRadius: 10, padding: '10px 12px',
        }}
      />
      <SUIButton title={state.confirmText} style="defaultPrimary" size="large"
        onClick={() => onConfirm?.(payload)} />
    </div>
  );
}
