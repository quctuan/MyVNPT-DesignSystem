import { useMemo, type CSSProperties, type ReactNode } from 'react';
import {
  SUIColor, SUIFontSize, suiTextStyle, suiTextStyleInfo,
  type SUIFontWeight, type SUITextStyleName,
} from './tokens';

/** Một đoạn chữ cần nhấn mạnh trong SUIHighlightText; có action thì bấm được. */
export interface SUITextHighlight {
  text: string;
  color?: string;
  weight?: SUIFontWeight;
  underline?: boolean;
  action?: () => void;
}

interface Segment {
  text: string;
  highlight?: SUITextHighlight;
}

/**
 * SUIHighlightText: chữ có đoạn nhấn mạnh hoặc bấm được.
 * Khác bản iOS 15 (mọi link dùng chung một màu tint), trên web mỗi đoạn giữ màu riêng của nó.
 */
export function SUIHighlightText(props: {
  text: string;
  textStyle?: SUITextStyleName;
  color?: string;
  highlights: SUITextHighlight[];
  style?: CSSProperties;
}) {
  const {
    text, textStyle = 'bodyDefaultRegular',
    color = SUIColor.Content.neutral_strong, highlights, style,
  } = props;

  const segments = useMemo<Segment[]>(() => {
    if (!text || highlights.length === 0) return [{ text }];
    // Thu thập mọi occurrence không chồng nhau của từng highlight, rồi cắt theo các mốc biên.
    interface Span { start: number; end: number; highlight: SUITextHighlight; order: number }
    const spans: Span[] = [];
    highlights.forEach((highlight, order) => {
      if (!highlight.text) return;
      let from = 0;
      for (;;) {
        const found = text.indexOf(highlight.text, from);
        if (found < 0) break;
        spans.push({ start: found, end: found + highlight.text.length, highlight, order });
        from = found + highlight.text.length;
      }
    });
    if (spans.length === 0) return [{ text }];
    const cuts = Array.from(new Set([0, text.length, ...spans.flatMap((s) => [s.start, s.end])])).sort((a, b) => a - b);
    const result: Segment[] = [];
    for (let i = 0; i < cuts.length - 1; i += 1) {
      const start = cuts[i];
      const end = cuts[i + 1];
      if (start === end) continue;
      // Highlight áp dụng sau (order lớn hơn) thắng khi chồng nhau, như vòng lặp attributed của Swift.
      const covering = spans
        .filter((s) => s.start <= start && s.end >= end)
        .sort((a, b) => a.order - b.order)
        .pop();
      result.push({ text: text.slice(start, end), highlight: covering?.highlight });
    }
    return result;
  }, [text, highlights]);

  return (
    <span style={{ ...suiTextStyle(textStyle), color, ...style }}>
      {segments.map((segment, i) => {
        const h = segment.highlight;
        if (!h) return <span key={i}>{segment.text}</span>;
        const segStyle: CSSProperties = {
          color: h.color ?? color,
          fontWeight: h.weight ? (h.weight === 'bold' ? 700 : h.weight === 'medium' ? 500 : 400) : undefined,
          textDecoration: h.underline ? 'underline' : undefined,
        };
        if (h.action) {
          return (
            <button
              key={i} type="button"
              onClick={(e) => { e.preventDefault(); h.action?.(); }}
              style={{
                ...segStyle, background: 'none', border: 'none', padding: 0,
                font: 'inherit', cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
              }}
            >
              {segment.text}
            </button>
          );
        }
        return <span key={i} style={segStyle}>{segment.text}</span>;
      })}
    </span>
  );
}

// MARK: - SUIHTMLText (port Core/SUIHTML.swift)

const htmlNamedEntities: Record<string, string> = {
  nbsp: '\u00A0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", copy: '©', reg: '®',
  agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', egrave: 'è', eacute: 'é', ecirc: 'ê',
  igrave: 'ì', iacute: 'í', ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ',
  ugrave: 'ù', uacute: 'ú', yacute: 'ý', Agrave: 'À', Aacute: 'Á', Acirc: 'Â', Atilde: 'Ã',
  Egrave: 'È', Eacute: 'É', Ecirc: 'Ê', Igrave: 'Ì', Iacute: 'Í', Ograve: 'Ò', Oacute: 'Ó',
  Ugrave: 'Ù', Uacute: 'Ú', Yacute: 'Ý', ndash: '–', mdash: '—',
  hellip: '…', bull: '•', laquo: '«', raquo: '»',
};

export function suiHTMLDecode(text: string): string {
  if (!text.includes('&')) return text;
  return text.replace(/&(#x[0-9a-fA-F]+|#X[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (entity.startsWith('#')) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return htmlNamedEntities[entity] ?? match;
  });
}

export function suiContainsHTML(text: string): boolean {
  return /<[^>]+>|&#?[a-zA-Z0-9]+;/.test(text);
}

type HTMLNode =
  | { type: 'text'; text: string }
  | { type: 'element'; tag: string; attrs: Record<string, string>; children: HTMLNode[] };

const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let m: RegExpExecArray | null;
  // eslint-disable-next-line no-cond-assign
  while ((m = re.exec(raw)) !== null) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return attrs;
}

function parseHTMLTree(html: string): HTMLNode[] {
  const root: HTMLNode[] = [];
  const stack: { tag: string; attrs: Record<string, string>; children: HTMLNode[] }[] = [
    { tag: '#root', attrs: {}, children: root },
  ];
  const pushText = (raw: string) => {
    const text = suiHTMLDecode(raw.replace(/\n/g, ' '));
    if (text) stack[stack.length - 1].children.push({ type: 'text', text });
  };

  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt < 0) { pushText(html.slice(i)); break; }
    if (lt > i) pushText(html.slice(i, lt));
    const gt = html.indexOf('>', lt);
    if (gt < 0) { pushText(html.slice(lt)); break; }
    const raw = html.slice(lt + 1, gt);
    i = gt + 1;
    const isClosing = raw.trimStart().startsWith('/');
    const body = raw.trim().replace(/^\//, '');
    const tagMatch = body.match(/^([a-zA-Z][a-zA-Z0-9]*)/);
    if (!tagMatch) continue;
    const tag = tagMatch[1].toLowerCase();

    if (isClosing) {
      for (let s = stack.length - 1; s >= 1; s -= 1) {
        if (stack[s].tag === tag) { stack.length = s; break; }
      }
      continue;
    }
    if (tag === 'br') {
      stack[stack.length - 1].children.push({ type: 'element', tag, attrs: {}, children: [] });
      continue;
    }
    const selfClosing = raw.trimEnd().endsWith('/') || VOID_TAGS.has(tag);
    const node: HTMLNode = { type: 'element', tag, attrs: parseAttrs(raw), children: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node as { tag: string; attrs: Record<string, string>; children: HTMLNode[] });
  }
  return root;
}

function cssValue(name: string, css: string): string | undefined {
  for (const declaration of css.split(';')) {
    const parts = declaration.split(':').map((p) => p.trim());
    if (parts.length >= 2 && parts[0].toLowerCase() === name) return parts.slice(1).join(':');
  }
  return undefined;
}

/** Cỡ chữ CMS khai báo → bậc gần nhất của V5; 12px coi như không khai báo (giữ cỡ của style). */
function nearestFontSize(px: number, preferred: number): number {
  if (px === 12) return preferred;
  const all = Object.values(SUIFontSize);
  return all.reduce((best, v) => (Math.abs(v - px) < Math.abs(best - px) ? v : best), all[0]);
}

function parseCSSColor(value: string): string | undefined {
  const v = value.trim();
  if (v.startsWith('#')) return v;
  if (v.startsWith('rgb')) {
    const numbers = (v.match(/[\d.]+/g) ?? []).map(Number);
    if (numbers.length >= 3) {
      return numbers.length > 3 && numbers[3] < 1
        ? `rgba(${numbers[0]}, ${numbers[1]}, ${numbers[2]}, ${numbers[3]})`
        : `rgb(${numbers[0]}, ${numbers[1]}, ${numbers[2]})`;
    }
  }
  return undefined;
}

function renderHTMLNodes(
  nodes: HTMLNode[],
  inherited: { bold: boolean; underline: boolean; color?: string; size?: number; link?: string },
  baseSize: number,
): ReactNode[] {
  return nodes.map((node, index) => {
    if (node.type === 'text') {
      const style: CSSProperties = {
        color: inherited.color,
        fontWeight: inherited.bold ? 700 : undefined,
        fontSize: inherited.size,
        textDecoration: inherited.underline ? 'underline' : undefined,
      };
      const content = node.text;
      if (inherited.link && !inherited.bold && !inherited.underline && !inherited.color && !inherited.size) {
        return <a key={index} href={inherited.link} style={{ color: 'inherit' }}>{content}</a>;
      }
      if (inherited.link) {
        return <a key={index} href={inherited.link} style={style}>{content}</a>;
      }
      return <span key={index} style={style}>{content}</span>;
    }

    const { tag, attrs, children } = node;
    if (tag === 'br') return <br key={index} />;

    const next = { ...inherited };
    // Chữ nghiêng bị bỏ vì bộ phông V5 không có nghiêng — giữ nguyên như bản Swift.
    switch (tag) {
      case 'b': case 'strong': case 'h1': case 'h2': case 'h3': case 'h4':
        next.bold = true; break;
      case 'u': next.underline = true; break;
      case 'a': if (attrs.href) next.link = attrs.href; break;
      case 'span': case 'font': case 'p': case 'div': {
        const css = attrs.style ?? '';
        const color = cssValue('color', css);
        if (color) { const parsed = parseCSSColor(color); if (parsed) next.color = parsed; }
        const fontSize = cssValue('font-size', css);
        if (fontSize) {
          const px = Number(fontSize.replace(/[^0-9.]/g, ''));
          if (Number.isFinite(px) && px > 0) next.size = nearestFontSize(px, baseSize);
        }
        const weight = cssValue('font-weight', css);
        if (weight && (weight === 'bold' || (Number.parseInt(weight, 10) >= 600))) next.bold = true;
        break;
      }
      default: break;
    }

    const rendered = renderHTMLNodes(children, next, baseSize);
    if (tag === 'li') {
      return (
        <div key={index} style={{ margin: 0 }}>
          • {rendered}
        </div>
      );
    }
    if (['p', 'div', 'h1', 'h2', 'h3', 'h4'].includes(tag)) {
      return <div key={index} style={{ margin: 0 }}>{rendered}</div>;
    }
    return <span key={index}>{rendered}</span>;
  });
}

/**
 * SUIHTMLText: hiển thị HTML CMS. Hỗ trợ b/strong (đậm), u, br, p/div (xuống dòng),
 * li (•), a (link), span có color: và font-size: — port từ Core/SUIHTML.swift.
 */
export function SUIHTMLText(props: {
  html?: string | null;
  textStyle?: SUITextStyleName;
  color?: string;
  alignment?: 'leading' | 'center' | 'trailing';
  numberOfLines?: number;
  style?: CSSProperties;
}) {
  const {
    html, textStyle = 'bodyDefaultRegular',
    color = SUIColor.Content.neutral_strong,
    alignment = 'leading', numberOfLines = 0, style,
  } = props;

  const nodes = useMemo(() => (html ? parseHTMLTree(html) : []), [html]);
  if (!html) return null;

  const info = suiTextStyleInfo(textStyle);
  const rendered = renderHTMLNodes(
    nodes, { bold: false, underline: false }, info.size);

  return (
    <div style={{
      ...suiTextStyle(textStyle), color,
      textAlign: alignment === 'center' ? 'center' : alignment === 'trailing' ? 'right' : 'left',
      whiteSpace: 'pre-line',
      ...(numberOfLines > 0 ? {
        display: '-webkit-box', WebkitLineClamp: numberOfLines,
        WebkitBoxOrient: 'vertical' as const, overflow: 'hidden',
      } : {}),
      ...style,
    }}>
      {rendered}
    </div>
  );
}
