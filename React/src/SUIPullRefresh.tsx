import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { SUIIcon } from './icons';
import { SUIColor, suiReduceMotion } from './tokens';

// Ngưỡng và kích thước: 110 / 52 / 36 — như SUIPullRefreshOverlay.swift.
const TRIGGER = 110;
const AREA_HEIGHT = 52;
const DIAMETER = 36;

export interface SUIPullRefreshScrollViewProps {
  topSafeInset?: number;
  onRefresh: () => void | Promise<void>;
  children?: ReactNode;
  style?: CSSProperties;
}

/**
 * SUIPullRefreshScrollView: kéo xuống quá ngưỡng 110 thì thả ra gọi onRefresh;
 * vòng quay trượt xuống từ mép trên và quay trong lúc làm mới.
 * Trên web phát hiện kéo bằng pointer khi đang ở đầu cuộn (scrollTop = 0) —
 * cảm giác kéo trên cảm ứng khác rubber-band của iOS (giới hạn đã ghi trong README).
 */
export function SUIPullRefreshScrollView(props: SUIPullRefreshScrollViewProps) {
  const { topSafeInset = 0, onRefresh, children, style } = props;
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const dragRef = useRef<{ startY: number; pointerId: number } | null>(null);
  const reduceMotion = suiReduceMotion();

  useEffect(() => {
    const el = indicatorRef.current;
    if (!el || !refreshing || reduceMotion) return;
    const anim = el.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
      { duration: 900, iterations: Infinity, easing: 'linear' });
    return () => anim.cancel();
  }, [refreshing, reduceMotion]);

  const begin = () => {
    setRefreshing(true);
    Promise.resolve(onRefresh()).finally(() => setRefreshing(false));
  };

  const reveal = Math.max(AREA_HEIGHT, topSafeInset + DIAMETER / 2);
  const visible = refreshing || pull >= reveal;

  return (
    <div
      style={{
        position: 'relative', overflowY: 'auto', height: '100%', width: '100%',
        WebkitOverflowScrolling: 'touch', ...style,
      }}
      onPointerDown={(e) => {
        const el = e.currentTarget;
        if (refreshing || el.scrollTop > 0) return;
        dragRef.current = { startY: e.clientY, pointerId: e.pointerId };
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current;
        const el = e.currentTarget;
        if (!drag || drag.pointerId !== e.pointerId || refreshing) return;
        if (el.scrollTop > 0) { setPull(0); return; }
        const delta = e.clientY - drag.startY;
        setPull(delta > 0 ? Math.min(delta, TRIGGER + 60) : 0);
      }}
      onPointerUp={(e) => {
        const drag = dragRef.current;
        dragRef.current = null;
        if (!drag || refreshing) return;
        if (pull >= TRIGGER) begin();
        setPull(0);
        void e;
      }}
      onPointerCancel={() => { dragRef.current = null; setPull(0); }}
    >
      <div style={{
        paddingTop: refreshing ? AREA_HEIGHT : 0,
        transition: refreshing ? 'padding-top 0.25s ease-in-out' : undefined,
      }}>
        {children}
      </div>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 5,
        display: 'flex', justifyContent: 'center', pointerEvents: 'none',
        height: AREA_HEIGHT + topSafeInset,
      }}>
        <span
          ref={indicatorRef}
          style={{
            display: 'inline-flex', lineHeight: 0, marginTop: topSafeInset + 8,
            transform: visible ? 'translateY(0px)' : `translateY(${-(topSafeInset + DIAMETER + 16)}px)`,
            opacity: visible ? 1 : 0,
            transition: 'transform 0.25s ease-in-out, opacity 0.25s ease-in-out',
          }}
        >
          <SUIIcon name="v5_home_pull_refresh" size={DIAMETER} tint={SUIColor.Brand.s500} />
        </span>
      </div>
    </div>
  );
}

/**
 * suiPullRefresh của SwiftUI (.refreshable) không có tương đương trực tiếp trên web;
 * bản React dùng chung cơ chế kéo-thả của SUIPullRefreshScrollView không vòng chỉ thị riêng —
 * ở đây giữ nguyên vòng chỉ thị để trải nghiệm nhất quán với SUIPullRefreshScrollView.
 */
export function SUIPullRefresh(props: {
  onRefresh: () => void | Promise<void>;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return <SUIPullRefreshScrollView {...props} />;
}
