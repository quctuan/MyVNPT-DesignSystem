import SwiftUI

/// Thay cho `V5PillTab`. Tắt bằng `.disabled(...)`.
enum SUIPillTabSize {
    case large, medium, small
    case other(height: CGFloat, horizontalPadding: CGFloat, iconSize: CGFloat)

    var height: CGFloat {
        switch self {
        case .large: return 40
        case .medium: return 36
        case .small: return 32
        case .other(let height, _, _): return height
        }
    }

    var horizontalPadding: CGFloat {
        switch self {
        case .large: return 24
        case .medium: return 16
        case .small: return 12
        case .other(_, let padding, _): return padding
        }
    }

    var iconSize: CGFloat {
        switch self {
        case .large: return 24
        case .medium: return 20
        case .small: return 16
        case .other(_, _, let iconSize): return iconSize
        }
    }
}

struct SUIPillTabButton: View {
    @Environment(\.isEnabled) private var isEnabled

    let title: String
    var isSelected = false
    var size: SUIPillTabSize = .medium
    var iconLeft = ""
    var iconRight = ""
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: SUISpacing.x4.value) {
                SUIIcon(name: iconLeft, size: size.iconSize, tint: iconColor)
                if !title.isEmpty {
                    Text(verbatim: title)
                        .suiFont(.regular, size: .sm)
                        .foregroundColor(titleColor)
                        .lineLimit(1)
                }
                SUIIcon(name: iconRight, size: size.iconSize, tint: iconColor)
            }
            .padding(.horizontal, size.horizontalPadding)
            .frame(height: size.height)
            .background(Capsule().fill(backgroundColor))
            .suiGradientBorder(colors: borderColors, cornerRadius: size.height / 2)
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }

    private var isActive: Bool { isSelected && isEnabled }

    private var backgroundColor: Color {
        isActive ? Color(hex: "0x34404B") : Color(hex: "0xFFFFFF")
    }

    private var titleColor: Color {
        if !isEnabled { return Color(hex: "0xA3ABB2") }
        return isSelected ? Color(hex: "0xFFFFFF") : Color(hex: "0x34404B")
    }

    private var iconColor: Color {
        if !isEnabled { return Color(hex: "0xA3ABB2") }
        return isSelected ? Color(hex: "0xFFFFFF") : Color(hex: "0x747D86")
    }

    private var borderColors: [Color] {
        let hexes = isActive ? ["0xFFFFFFCC", "0xFFFFFF00"] : ["0xEDEDED", "0xDBDBDB"]
        return hexes.map { Color(hex: $0) }
    }
}

/// Một hàng `SUIPillTabButton` cuộn ngang, chọn đúng một mục.
struct SUIPillTabs: View {
    let titles: [String]
    @Binding var selection: Int
    var size: SUIPillTabSize = .medium

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: SUISpacing.x8.value) {
                ForEach(Array(titles.enumerated()), id: \.offset) { index, title in
                    SUIPillTabButton(title: title, isSelected: index == selection, size: size) {
                        selection = index
                    }
                }
            }
        }
    }
}

/// Thay cho `V5SegmentedControl`: nền chọn dạng glass trượt giữa các mục.
struct SUISegmentedTabs: View {
    @Namespace private var selectionNamespace

    let titles: [String]
    @Binding var selection: Int
    var height: CGFloat = 44

    private let inset = SUISpacing.x4.value

    var body: some View {
        HStack(spacing: 0) {
            ForEach(Array(titles.enumerated()), id: \.offset) { index, title in
                Button {
                    withAnimation(.easeInOut(duration: 0.25)) { selection = index }
                } label: {
                    Text(verbatim: title)
                        .suiFont(.medium, size: .md)
                        .foregroundColor(SUIColor.Content.neutral_strong.color)
                        .lineLimit(1)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .background(selectedBackground(isSelected: index == selection))
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(index == selection ? .isSelected : [])
            }
        }
        .padding(inset)
        .frame(height: height)
        .background(Capsule().fill(SUIColor.Background.neutral_light.color))
    }

    @ViewBuilder
    private func selectedBackground(isSelected: Bool) -> some View {
        if isSelected {
            Capsule()
                .fill(Color.white)
                .suiGlass(cornerRadius: (height - inset * 2) / 2, showsShadow: false)
                .shadow(color: Color.black.opacity(0.14), radius: 10, x: 0, y: 5)
                .matchedGeometryEffect(id: "selection", in: selectionNamespace)
        }
    }
}

/// Thay cho `V5StandardListTab`. Từ 3 tab trở xuống chia đều, nhiều hơn thì cuộn ngang.
struct SUIStandardTabs: View {
    let titles: [String]
    @Binding var selection: Int

    var body: some View {
        Group {
            if titles.count <= 3 {
                tabRow(equalWidths: true)
            } else {
                ScrollViewReader { proxy in
                    ScrollView(.horizontal, showsIndicators: false) {
                        tabRow(equalWidths: false)
                    }
                    .onChange(of: selection) { newValue in
                        withAnimation { proxy.scrollTo(newValue, anchor: .center) }
                    }
                }
            }
        }
        .frame(height: 48, alignment: .bottom)
    }

    private func tabRow(equalWidths: Bool) -> some View {
        HStack(spacing: 0) {
            ForEach(Array(titles.enumerated()), id: \.offset) { index, title in
                SUIStandardTabItem(
                    title: title,
                    isSelected: index == selection,
                    isFirst: index == 0,
                    isLast: index == titles.count - 1
                ) {
                    selection = index
                }
                .frame(maxWidth: equalWidths ? .infinity : nil)
                .id(index)
            }
        }
    }
}

private struct SUIStandardTabItem: View {
    let title: String
    let isSelected: Bool
    let isFirst: Bool
    let isLast: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(alignment: .bottom, spacing: 0) {
                corner("standard_tab_states_left", isVisible: isSelected && !isFirst)
                Text(verbatim: title)
                    .suiFont(isSelected ? .bold : .medium, size: .sm, lineHeight: .sm)
                    .foregroundColor((isSelected ? SUIColor.Content.brand_default.color : SUIColor.Content.neutral_medium.color))
                    .lineLimit(1)
                    .padding(.horizontal, SUISpacing.x8.value)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(isSelected ? SUITopRoundedShape(radius: 20).fill(Color.white) : nil)
                corner("standard_tab_states_right", isVisible: isSelected && !isLast)
            }
            .frame(height: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }

    private func corner(_ name: String, isVisible: Bool) -> some View {
        Image(name)
            .resizable()
            .frame(width: 12, height: 12)
            .opacity(isVisible ? 1 : 0)
    }
}

/// Bo hai góc trên (iOS 15 chưa có `UnevenRoundedRectangle`).
private struct SUITopRoundedShape: Shape {
    let radius: CGFloat

    func path(in rect: CGRect) -> Path {
        let r = min(radius, rect.width / 2, rect.height)
        var path = Path()
        path.move(to: CGPoint(x: rect.minX, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.minX, y: rect.minY + r))
        path.addArc(center: CGPoint(x: rect.minX + r, y: rect.minY + r), radius: r,
                    startAngle: .degrees(180), endAngle: .degrees(270), clockwise: false)
        path.addLine(to: CGPoint(x: rect.maxX - r, y: rect.minY))
        path.addArc(center: CGPoint(x: rect.maxX - r, y: rect.minY + r), radius: r,
                    startAngle: .degrees(270), endAngle: .degrees(0), clockwise: false)
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
        path.closeSubpath()
        return path
    }
}

struct SUITabs_Previews: PreviewProvider {
    private static let titles = ["Di động", "Internet", "Truyền hình"]
    private static let manyTitles = titles + ["Hoá đơn", "Ưu đãi", "Khác"]

    static var previews: some View {
        VStack(alignment: .leading, spacing: SUISpacing.x16.value) {
            HStack(spacing: SUISpacing.x8.value) {
                SUIPillTabButton(title: "Chọn", isSelected: true, action: {})
                SUIPillTabButton(title: "Thường", action: {})
                SUIPillTabButton(title: "Tắt", action: {}).disabled(true)
                SUIPillTabButton(title: "Tắt, đang chọn", isSelected: true, action: {}).disabled(true)
            }
            HStack(spacing: SUISpacing.x8.value) {
                SUIPillTabButton(title: "Lớn", isSelected: true, size: .large, action: {})
                SUIPillTabButton(title: "Nhỏ", size: .small, action: {})
                SUIPillTabButton(title: "Icon", isSelected: true, iconLeft: "ic_plus_line", iconRight: "ic_chevron_right_line", action: {})
            }
            SUIPreviewState(0) { SUIPillTabs(titles: titles, selection: $0) }
            SUIPreviewState(3) { SUIPillTabs(titles: manyTitles, selection: $0) }
            SUIPreviewState(0) { SUISegmentedTabs(titles: ["Cá nhân", "Roaming"], selection: $0) }
            SUIPreviewState(1) { SUISegmentedTabs(titles: titles, selection: $0) }
            SUIPreviewState(0) { SUIStandardTabs(titles: ["Một", "Hai"], selection: $0) }
            SUIPreviewState(1) { SUIStandardTabs(titles: titles, selection: $0) }
            SUIPreviewState(3) { SUIStandardTabs(titles: manyTitles, selection: $0) }
        }
        .padding(SUISpacing.x16.value)
        .background(SUIGradientFill(gradient: .linearBG02))
        .previewLayout(.sizeThatFits)
    }
}
