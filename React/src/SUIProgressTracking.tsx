import type { CSSProperties } from 'react';
import { SUIIcon } from './icons';
import { SUIColor, suiFont } from './tokens';

/**
 * SUIProgressTracking — các bước ngang; bước đã tới (index <= currentStep) tô màu thương hiệu.
 * Thiếu ảnh ở vị trí index thì dùng ảnh đầu tiên của mảng tương ứng, như updateSelectedView gốc.
 */
export function SUIProgressTracking(props: {
  titles: string[];
  currentStep: number;
  selectedImages: string[];
  normalImages: string[];
  style?: CSSProperties;
}) {
  const { titles, currentStep, selectedImages, normalImages, style } = props;

  const imageName = (index: number, selected: boolean): string => {
    const images = selected ? selectedImages : normalImages;
    return index >= 0 && index < images.length ? images[index] : (images[0] ?? '');
  };

  return (
    <div style={{ display: 'flex', width: '100%', ...style }}>
      {titles.map((title, index) => {
        const selected = index <= currentStep;
        const lineColor = selected ? SUIColor.Brand.s400 : '#D1D1D6';
        return (
          <div key={index} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', height: 24 }}>
              <span style={{ display: 'inline-flex', flexShrink: 0, lineHeight: 0 }}>
                <SUIIcon name={imageName(index, selected)} size={20} />
              </span>
              {index < titles.length - 1 && (
                <div style={{ flex: 1, height: 2, background: lineColor, marginLeft: 4 }} />
              )}
            </div>
            <span style={{
              ...suiFont('medium', 'xs'),
              color: selected ? SUIColor.Brand.s400 : SUIColor.Gray.s900,
              textAlign: 'center', width: '100%',
            }}>
              {title}
            </span>
          </div>
        );
      })}
    </div>
  );
}
