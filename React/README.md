# MyVNPT Design System — React

Bản React của toàn bộ thư viện SwiftUI trong `Sources/DesignSystem`, chuyển đổi 1:1:
cùng tên component, tên enum giữ nguyên case của Swift (`defaultPrimary`, `glassDefault`, …),
token lấy nguyên giá trị hex/pt từ `SUIColor` / `SUILayout` / `SUIGradient`.
Mục đích: đưa vào Proto (hoặc bất kỳ app web nào) để dựng prototype bằng đúng component của My VNPT
mà không phải đọc lại source SwiftUI mỗi lần.

## Chạy thử

```bash
pnpm install
pnpm typecheck   # kiểm tra kiểu toàn bộ thư viện + trang showcase
pnpm smoke       # render toàn bộ showcase ở server, bắt lỗi runtime lúc render

# Xem trực quan: đóng gói trang showcase rồi mở bằng trình duyệt
pnpm exec esbuild examples/main.tsx --bundle --format=iife --jsx=automatic \
  --define:process.env.NODE_ENV='"production"' --outfile=examples/preview/preview.js
cp examples/index.html examples/preview/index.html
# mở examples/preview/index.html
```

## Dùng trong app

Cần React >= 18 (peer dependency). Package xuất thẳng source TypeScript (`src/index.ts`)
để bundler của app tự xử lý, giống cách Proto nạp `@open-design/components`.

```tsx
import { SUIButton, SUILineProgress, SUIStatusChip } from 'myvnpt-design-system-react';

<SUIStatusChip title="Đang sử dụng" style="brand" />
<SUILineProgress progress={0.65} label="Data còn lại" />
<SUIButton title="Mua thêm data" onClick={buyMore} />
```

## Quy ước chuyển đổi SwiftUI → React

| SwiftUI | React |
|---|---|
| `@Binding var isSelected` | `isSelected` + `onIsSelectedChange` (controlled). Không truyền `onChange` thì component tự giữ state để prototype dùng ngay. Tương tự: `selection`/`onSelectionChange`, `selectedIndex`/`onSelectedIndexChange`, `value`/`onValueChange` (MoneyField, TimePicker) |
| `action: () -> Void` | `onClick` (nút), `onTap` (khối bấm được: AlertCard, NudgeCard), `onSelect` (BottomSheetList, BarChart), `onToggle`-tương-đương qua `onIsSelectedChange` |
| `Color` (vd `SUIColor.Content.brand_default.color`) | `string` hex. Token đã export sẵn ở `src/tokens.ts` (`SUIColor`, `SUISpacing`, `SUIRadius`, `SUIShadow`, `SUIFontSize`, `SUILineHeight`, map 36 `SUITextStyle`) |
| `Image("ic_xmark_line")`, `SUIIcon(name:size:tint:)` | Chuỗi tên asset truyền cho `SUIIcon`. Tên được giải quyết qua `SUIImageResolverContext` (app chủ map sang URL thật đã xuất từ xcassets) → URL/path → bộ SVG nội bộ vẽ lại đúng tên asset của thư viện |
| `SUINavigator` qua environment | `SUINavigatorContext` + hook `useSUINavigator()` |
| `SUIEnvironment.localize/isEnglish/msisdn/baseURL` | Export nguyên cơ chế ở `src/tokens.ts`; app chủ gán lại khi cần |
| `.frame(width:height:)`, `.padding(...)` | CSS width/height/padding theo đúng pt (1pt = 1px); nhiều component nhận `style`/`cssStyle` để nơi dùng tự căn vị trí như modifier trong SwiftUI |
| Enum `SUIButtonStyle`, `SUITabbar`… | String union giữ nguyên tên case Swift |

## Bảng ánh xạ component

Mỗi file Swift trong `Sources/DesignSystem/Components` và `Core` có một file tương ứng trong `src/`:

| SwiftUI | React |
|---|---|
| `SUIButton` (+ `SUIButtonStyle`, `SUIButtonSize`) | `SUIButton.tsx` |
| `SUICheckbox`, `SUIRadioOption` | `SUISelectionControls.tsx` |
| `SUICircularButton`, `SUIFilterChip`, `SUIMoneyField` | `SUIControls.tsx` |
| `SUIBottomSheetList` | `SUIBottomSheetList.tsx` |
| `SUIToastView`, `SUISnackbar` | `SUIFeedback.tsx` |
| `SUIAlertCard`, `SUINudgeCard`, `SUIInfoMessage`, `SUISectionTitle`, `SUIIntroductionRow` | `SUIMessages.tsx` |
| `SUIGlass` | `SUIGlass.tsx` |
| `SUILineProgress`, `SUICircleProgress`, `SUIProgressConfig` | `SUIProgress.tsx` |
| `SUIProgressTracking` | `SUIProgressTracking.tsx` |
| `SUIStepProgress` (cả hai initializer) | `SUIStepProgress.tsx` |
| `SUIMarquee` | `SUIMarquee.tsx` |
| `SUIPageIndicator` | `SUIPageIndicator.tsx` |
| `SUINavigationOptionRow`, `SUICellItemRow`, `SUIStatusChip`, `SUIStatusDot` | `SUIRows.tsx` |
| `SUITag` | `SUITag.tsx` |
| `SUIPaddingLabel` | `SUIPaddingLabel.tsx` (prop `style` của Swift đổi tên thành `textStyle`) |
| `SUIPopupCard` (+ `SUIPopupData`) | `SUIPopupCard.tsx` |
| `SUIPillTabButton`, `SUIPillTabs`, `SUISegmentedTabs`, `SUIStandardTabs` | `SUITabs.tsx` |
| `SUITabbar` (kéo pill đổi tab, quick action, up-arrow) | `SUITabbar.tsx` |
| `SUITopNavigation`, `SUIScaffold` | `SUITopNavigation.tsx` |
| `SUIContextualMenu` | `SUIContextualMenu.tsx` (enum event của Swift thành `{ kind, sectionIndex, itemIndex, item }`) |
| `SUIBarChart` | `SUIBarChart.tsx` |
| `SUIRoundedChart` | `SUIRoundedChart.tsx` (SVG theo đúng hình học gốc) |
| `SUISkeleton` + `.suiSkeleton` / `.suiSection` | `SUISkeleton.tsx` (`SUISkeleton`, `SUISection`) |
| `SUITimePickerPanel` | `SUITimePickerPanel.tsx` |
| `SUIPullRefreshScrollView`, `.suiPullRefresh` | `SUIPullRefresh.tsx` |
| `SUIScrollView`, `.suiStretchyHeader`, `.suiPinnedHeaderBackground` | `SUIScrollView.tsx` (+ helper `suiStretchyHeaderStyle`, `suiPinnedHeaderStyle`) |
| `SUIIcon`, `SUIRemoteImage`, `SUIImageRatio` | `icons.tsx` |
| `SUIHighlightText`, `SUIHTMLText`, `SUIHTML` | `SUIText.tsx` |
| `SUIEnvironment`, `SUINavigator`, `SUIFormat` | `tokens.ts` + `environment.tsx` |
| `SUIGradientFill`, `.suiGradientBorder` | `gradient.tsx` (`SUIGradientFill`, `SUIGradientBorderOverlay`) |
| `SUIFontWeight`, `SUIFontSize`, `SUILineHeight`, `SUITextStyle`, `.suiFont`, `.suiTextStyle` | `tokens.ts` (`suiFont()`, `suiTextStyle()`) |

## Giới hạn đã biết (khác bản native)

Chuyển đổi sang web không thể giống hệt 100% với SwiftUI gốc. Các điểm khác biệt đã kiểm chứng:

- **Font**: SF Pro Display không kèm theo (bản quyền Apple, giống bản Swift); trình duyệt rơi về font hệ thống.
- **Glass**: Liquid Glass/material được mô phỏng bằng nền mờ + `backdrop-filter`.
- **Vòng tiến độ tròn**: gradient góc (angular) của SwiftUI được xấp xỉ bằng gradient tuyến tính chéo trên SVG.
- **TimePicker**: dùng ô nhập native của trình duyệt (`date`/`time`/`datetime-local`) thay cho wheel picker; các `displayStyle` wheels/inline/compact về cùng một kiểu nhập liệu.
- **Pull-to-refresh**: phát hiện kéo bằng pointer khi ở đầu cuộn; cảm giác cảm ứng khác rubber-band của iOS và không có overscroll thật.
- **Icon vẽ lại**: checkbox, radio và các icon trong registry (`ic_xmark_line`, `ic_check_circle_filled`, …) là SVG vẽ lại, không phải ảnh gốc trong xcassets. Muốn dùng ảnh gốc, cấp `SUIImageResolverContext` trỏ về các file đã xuất từ `Assets.xcassets`.
- **Tint ảnh URL**: `tint` chỉ áp dụng cho SVG nội bộ/node do resolver trả; ảnh raster tải từ URL không tô màu lại được như template mode của SwiftUI.
- **`SUIInfoMessage` gradient icon**: chỉ áp dụng màu đầu tiên của `gradientColors`.
- **`SUIRoundedChart`**: inner ring chỉ vẽ khi resolver trả URL cho `ic_chart_inner_ring`; viền band vẽ bằng hai cung trong/ngoài.
- **`SUIStepProgress` icon `.system`**: chỉ hỗ trợ các tên có trong registry (hiện đăng ký `checkmark`).

Khi FE cập nhật thư viện SwiftUI, chỉ cần chuyển lại những file component thay đổi trong `src/` này
theo đúng bảng ánh xạ ở trên — token và props giữ nguyên tên nên nơi dùng gần như không phải sửa.
