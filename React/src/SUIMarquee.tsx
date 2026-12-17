import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { SUIFontSize, SUIColor, suiFont, suiReduceMotion, type SUIFontSizeKey, type SUIFontWeight } from './tokens';

export interface SUIMarqueeProps {
  text: string;
  weight?: SUIFontWeight;
  size?: SUIFontSizeKey | number;
  color?: string;
  alignment?: 'leading' | 'center' | 'trailing';
  style?: CSSProperties;
}

// Tốc độ 36pt/s, khoảng cách vòng lặp 48pt, dừng 1s ở đầu — như SUIMarquee.swift.
const SPEED = 36;
const GAP = 48;
const PAUSE = 1;

/**
 * SUIMarquee: chữ vừa khung thì đứng yên (căn theo `alignment`), dài hơn thì chạy vòng liên tục.
 * Chạy bằng Web Animations API để pause ở đầu như bản native; tôn trọng prefers-reduced-motion.
 */
export function SUIMarquee({
  text,
  weight = 'regular',
  size = 'sm',
  color = SUIColor.Content.neutral_strong,
  alignment = 'leading',
  style,
}: SUIMarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [cycle, setCycle] = useState(0);
  const fontSize = typeof size === 'number' ? size : SUIFontSize[size];
  const fontStyle = suiFont(weight, size);
  const reduceMotion = suiReduceMotion();

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const label = measureRef.current;
      if (!container || !label) return;
      const textWidth = label.offsetWidth;
      setOverflow(textWidth > container.clientWidth);
      setCycle(textWidth + GAP);
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    if (containerRef.current) observer?.observe(containerRef.current);
    return () => observer?.disconnect();
  }, [text, weight, size]);

  useEffect(() => {
    const track = trackRef.current;
    if (!overflow || !cycle || !track || reduceMotion) return;
    const period = PAUSE + cycle / SPEED;
    const pauseFraction = PAUSE / period;
    const anim = track.animate(
      [
        { transform: 'translateX(0px)', offset: 0 },
        { transform: 'translateX(0px)', offset: pauseFraction },
        { transform: `translateX(${-cycle}px)`, offset: 1 },
      ],
      { duration: period * 1000, iterations: Infinity, easing: 'linear' },
    );
    return () => anim.cancel();
  }, [overflow, cycle, reduceMotion]);

  const height = (fontSize ?? 14) * 1.2;
  const justify = alignment === 'center' ? 'center' : alignment === 'trailing' ? 'flex-end' : 'flex-start';

  return (
    <div
      ref={containerRef}
      aria-label={text}
      style={{
        position: 'relative', overflow: 'hidden', height,
        display: 'flex', alignItems: 'center', width: '100%',
        ...style,
      }}
    >
      {/* Đo bề rộng chữ thật để quyết định chạy vòng hay đứng yên. */}
      <span ref={measureRef} aria-hidden="true" style={{
        position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', pointerEvents: 'none',
        ...fontStyle,
      }}>
        {text}
      </span>
      {overflow && !reduceMotion ? (
        <div ref={trackRef} style={{ display: 'flex', gap: GAP, width: 'max-content', willChange: 'transform' }}>
          <span style={{ whiteSpace: 'nowrap', color, ...fontStyle }}>{text}</span>
          <span style={{ whiteSpace: 'nowrap', color, ...fontStyle }} aria-hidden="true">{text}</span>
        </div>
      ) : (
        <div style={{ display: 'flex', justifyContent: justify, width: '100%', minWidth: 0 }}>
          <span style={{ whiteSpace: 'nowrap', color, overflow: 'hidden', textOverflow: overflow ? 'clip' : undefined, ...fontStyle }}>
            {text}
          </span>
        </div>
      )}
    </div>
  );
}
