import { useCallback, useState } from 'react';

/**
 * Binding của SwiftUI luôn do nơi dùng giữ state. Trên web, component nhận giá trị + onChange
 * (controlled) như thường lệ; chưa truyền onChange thì tự giữ state nội bộ (uncontrolled)
 * để dùng được ngay trong prototype/demo.
 */
export function useBoundValue<T>(
  value: T | undefined,
  onChange: ((value: T) => void) | undefined,
  fallback: T,
): [T, (value: T) => void] {
  const [internal, setInternal] = useState(fallback);
  const current = value !== undefined ? value : internal;
  const set = useCallback((next: T) => {
    if (onChange) onChange(next);
    else setInternal(next);
  }, [onChange]);
  return [current, set];
}
