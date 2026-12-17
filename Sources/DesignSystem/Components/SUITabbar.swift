import SwiftUI

/// Thay cho `V5Tabbar`: thanh glass nổi, pill chọn trượt theo tab, nút quick action tròn bên phải.
/// Kéo pill để đổi tab; tab ở `upArrowIndex` (đang được chọn) đổi thành mũi tên "lên đầu trang" và bấm thì gọi `onScrollToTop`.
struct SUITabbar: View {
    struct Tab {
        let title: String
        let icon: String
    }

    let tabs: [Tab]
    @Binding var selectedIndex: Int
    var quickActionIcon: String? = nil
    var upArrowIndex: Int? = nil
    var onScrollToTop: (Int) -> Void = { _ in }
    var onQuickAction: () -> Void = {}

    @State private var dragProgress: CGFloat? = nil

    private let barHeight: CGFloat = 64
    private let inset: CGFloat = 4

    var body: some View {
        HStack(spacing: SUISpacing.x16.value) {
            bar
            if let quickActionIcon {
                Button(action: onQuickAction) {
                    Image(quickActionIcon)
                        .renderingMode(.template)
                        .resizable().scaledToFit()
                        .frame(width: 28, height: 28)
                        .foregroundColor(SUIColor.Content.neutral_strong.color)
                        .frame(width: barHeight, height: barHeight)
                        .suiGlass(cornerRadius: barHeight / 2, showsShadow: true)
                }
                .buttonStyle(.plain)
            }
        }
        .frame(height: barHeight)
    }

    private var bar: some View {
        GeometryReader { proxy in
            let count = max(tabs.count, 1)
            let itemWidth = (proxy.size.width - inset * 2) / CGFloat(count)
            ZStack(alignment: .leading) {
                Capsule()
                    .fill(SUIColor.Background.brand_strong.color)
                    .frame(width: min(itemWidth, 100), height: barHeight - inset * 2)
                    .offset(x: inset + itemWidth * (dragProgress ?? CGFloat(selectedIndex)) + (itemWidth - min(itemWidth, 100)) / 2)
                    .animation(dragProgress == nil ? .spring(response: 0.34, dampingFraction: 0.8) : nil, value: dragProgress ?? CGFloat(selectedIndex))
                HStack(spacing: 0) {
                    ForEach(tabs.indices, id: \.self) { index in
                        item(tabs[index], isSelected: index == selectedIndex, isUpArrow: upArrowIndex == index && index == selectedIndex)
                            .frame(width: itemWidth)
                            .contentShape(Rectangle())
                            .onTapGesture {
                                SUIHaptics.light()
                                if upArrowIndex == index, selectedIndex == index {
                                    onScrollToTop(index)
                                } else {
                                    selectedIndex = index
                                }
                            }
                            .accessibilityElement(children: .combine)
                            .accessibilityAddTraits(index == selectedIndex ? [.isButton, .isSelected] : .isButton)
                    }
                }
                .padding(.horizontal, inset)
            }
            .frame(height: barHeight)
            .suiGlass(cornerRadius: barHeight / 2, showsShadow: true)
            .gesture(
                DragGesture(minimumDistance: 8)
                    .onChanged { value in
                        let raw = (value.location.x - inset) / itemWidth - 0.5
                        dragProgress = min(max(raw, 0), CGFloat(count - 1))
                    }
                    .onEnded { value in
                        let raw = (value.predictedEndLocation.x - inset) / itemWidth - 0.5
                        let target = Int(min(max(raw.rounded(), 0), CGFloat(count - 1)))
                        dragProgress = nil
                        if target != selectedIndex { selectedIndex = target }
                    }
            )
        }
        .frame(height: barHeight)
    }

    private func item(_ tab: Tab, isSelected: Bool, isUpArrow: Bool) -> some View {
        VStack(spacing: SUISpacing.x4.value) {
            Image(isUpArrow ? "ic_arrow_up_filled" : tab.icon)
                .renderingMode(.template)
                .resizable().scaledToFit()
                .frame(width: isUpArrow ? 28 : (isSelected ? 25 : 24), height: isUpArrow ? 28 : (isSelected ? 25 : 24))
            if !isUpArrow {
                Text(verbatim: tab.title)
                    .suiFont(isSelected ? .bold : .medium, size: .xxs)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            }
        }
        .foregroundColor(isSelected ? SUIColor.Content.neutral_white.color : SUIColor.Content.neutral_strong.color)
        .scaleEffect(isSelected ? 1.04 : 1)
        .animation(.easeOut(duration: 0.26), value: isSelected)
    }
}

struct SUITabbar_Previews: PreviewProvider {
    static var previews: some View {
        SUIPreviewState(0) { selected in
            SUITabbar(
                tabs: [
                    .init(title: "Trang chủ", icon: "ic_tabbar_vnpt_black"),
                    .init(title: "Dịch vụ", icon: "ic_tabbar_service_black"),
                    .init(title: "Cửa hàng", icon: "ic_tabbar_shop_black"),
                    .init(title: "Thêm", icon: "ic_vinaphone_plus_black")
                ],
                selectedIndex: selected,
                quickActionIcon: "ic_vinaphone_plus_black"
            )
            .padding(16)
        }
        .previewLayout(.sizeThatFits)
    }
}
